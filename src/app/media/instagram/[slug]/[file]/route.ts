import { promises as fs } from 'node:fs';
import path from 'node:path';
import { findArtist } from '@/lib/artists';
import { imageDir } from '@/lib/instagram/store';

const CONTENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

/**
 * Serves synced portfolio images. They live outside `public/` because Next.js
 * only serves public files that existed at build time.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string; file: string }> },
) {
  const { slug, file } = await params;
  // Strict allow-list: a known artist and a `<digits>.<ext>` name, so the path
  // can never leave the artist's image directory.
  const match = /^\d+\.(jpg|png|webp)$/.exec(file);
  if (!findArtist(slug) || !match) {
    return new Response('Not found', { status: 404 });
  }

  try {
    const bytes = await fs.readFile(path.join(imageDir(slug), file));
    return new Response(new Uint8Array(bytes), {
      headers: {
        'Content-Type': CONTENT_TYPES[match[1]],
        // File names are Instagram media ids, so content never changes.
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
