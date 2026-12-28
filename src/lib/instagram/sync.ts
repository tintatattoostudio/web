import { promises as fs } from 'node:fs';
import path from 'node:path';
import { ARTISTS } from '@/lib/artists';
import {
  InstagramApiError,
  getRecentMedia,
  refreshToken,
  type InstagramMedia,
} from './api';
import { POSTS_PER_ARTIST } from './config';
import {
  imageDir,
  readPortfolio,
  readToken,
  writePortfolio,
  writeToken,
  type Portfolio,
  type PortfolioPost,
  type StoredToken,
} from './store';

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export type SyncResult = {
  slug: string;
  status: Portfolio['status'];
  posts: number;
  error: string | null;
};

/** Instagram only refreshes tokens that are at least a day old. */
async function refreshIfDue(
  slug: string,
  token: StoredToken,
): Promise<StoredToken> {
  if (Date.now() - new Date(token.issuedAt).getTime() < DAY_MS) return token;

  const refreshed = await refreshToken(token.accessToken);
  const now = Date.now();
  const next: StoredToken = {
    ...token,
    accessToken: refreshed.accessToken,
    issuedAt: new Date(now).toISOString(),
    expiresAt: new Date(now + refreshed.expiresInSeconds * 1000).toISOString(),
  };
  await writeToken(slug, next);
  return next;
}

/** Returns the stored file name, reusing an image that was already downloaded. */
async function storeImage(
  slug: string,
  media: InstagramMedia,
  existing: Map<string, string>,
): Promise<string | null> {
  const known = existing.get(media.id);
  if (known) return known;
  // Media ids become file names, so accept nothing but digits.
  if (!media.imageUrl || !/^\d+$/.test(media.id)) return null;

  const response = await fetch(media.imageUrl, { cache: 'no-store' });
  if (!response.ok) return null;
  const contentType = response.headers.get('content-type')?.split(';')[0] ?? '';
  const extension = EXTENSIONS[contentType];
  if (!extension) return null;

  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.byteLength > MAX_IMAGE_BYTES) return null;

  const file = `${media.id}.${extension}`;
  await fs.mkdir(imageDir(slug), { recursive: true });
  await fs.writeFile(path.join(imageDir(slug), file), bytes);
  return file;
}

async function removeUnused(slug: string, keep: Set<string>) {
  const files = await fs.readdir(imageDir(slug)).catch(() => []);
  await Promise.all(
    files
      .filter((file) => !keep.has(file))
      .map((file) => fs.rm(path.join(imageDir(slug), file), { force: true })),
  );
}

/**
 * Syncs one artist. Never throws: an artist who has not connected is skipped,
 * and any failure keeps the posts from the last successful run.
 */
export async function syncArtist(slug: string): Promise<SyncResult> {
  const previous = await readPortfolio(slug);
  const stored = await readToken(slug);

  if (!stored) {
    return { slug, status: 'not_connected', posts: 0, error: null };
  }

  try {
    const token = await refreshIfDue(slug, stored);
    const media = await getRecentMedia(
      token.accessToken,
      token.userId,
      POSTS_PER_ARTIST,
    );

    const existing = new Map(previous.posts.map((post) => [post.id, post.file]));
    const posts: Array<PortfolioPost> = [];
    for (const item of media) {
      const file = await storeImage(slug, item, existing);
      if (!file) continue;
      posts.push({
        id: item.id,
        permalink: item.permalink,
        caption: item.caption,
        timestamp: item.timestamp,
        file,
      });
    }

    await writePortfolio(slug, {
      status: 'ok',
      lastSyncedAt: new Date().toISOString(),
      lastError: null,
      posts,
    });
    await removeUnused(slug, new Set(posts.map((post) => post.file)));
    return { slug, status: 'ok', posts: posts.length, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    const status: Portfolio['status'] =
      error instanceof InstagramApiError && error.authFailure
        ? 'needs_reconnect'
        : previous.status === 'not_connected'
          ? 'ok'
          : previous.status;

    await writePortfolio(slug, { ...previous, status, lastError: message });
    return { slug, status, posts: previous.posts.length, error: message };
  }
}

export async function syncAllArtists(): Promise<Array<SyncResult>> {
  const results: Array<SyncResult> = [];
  // Sequential on purpose: four accounts, and it keeps well inside rate limits.
  for (const artist of ARTISTS) {
    results.push(await syncArtist(artist.slug));
  }
  return results;
}
