import { promises as fs } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { dataDir } from './config';

const postSchema = z.object({
  id: z.string(),
  permalink: z.string(),
  caption: z.string().nullable(),
  timestamp: z.string(),
  /** File name inside the artist's image directory. */
  file: z.string(),
});

const portfolioSchema = z.object({
  /**
   * not_connected   – the artist has not authorised the app (normal, not an error)
   * ok              – last sync succeeded
   * needs_reconnect – the token was revoked or expired; old posts are kept
   */
  status: z.enum(['not_connected', 'ok', 'needs_reconnect']),
  lastSyncedAt: z.string().nullable(),
  lastError: z.string().nullable(),
  posts: z.array(postSchema),
});

const tokenSchema = z.object({
  accessToken: z.string(),
  userId: z.string(),
  username: z.string(),
  /** ISO timestamp. */
  issuedAt: z.string(),
  /** ISO timestamp, or `null` for a token that does not expire. */
  expiresAt: z.string().nullable(),
});

const tokensSchema = z.record(z.string(), tokenSchema);

export type PortfolioPost = z.infer<typeof postSchema>;
export type Portfolio = z.infer<typeof portfolioSchema>;
export type StoredToken = z.infer<typeof tokenSchema>;

const EMPTY_PORTFOLIO: Portfolio = {
  status: 'not_connected',
  lastSyncedAt: null,
  lastError: null,
  posts: [],
};

const manifestPath = (slug: string) => path.join(dataDir(), `${slug}.json`);
const tokensPath = () => path.join(dataDir(), 'tokens.json');

export function imageDir(slug: string): string {
  return path.join(dataDir(), slug);
}

async function readJson(file: string): Promise<unknown> {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch {
    // Missing or unreadable file: callers fall back to their empty value.
    return null;
  }
}

/** Write via a temp file so a crash mid-write never leaves a truncated file. */
async function writeJson(file: string, value: unknown, mode: number) {
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), { mode });
  await fs.rename(tmp, file);
}

/** Never throws: a missing or corrupt manifest is an empty, not-connected portfolio. */
export async function readPortfolio(slug: string): Promise<Portfolio> {
  const parsed = portfolioSchema.safeParse(await readJson(manifestPath(slug)));
  return parsed.success ? parsed.data : EMPTY_PORTFOLIO;
}

export async function writePortfolio(slug: string, portfolio: Portfolio) {
  await writeJson(manifestPath(slug), portfolio, 0o644);
}

async function readTokens(): Promise<Record<string, StoredToken>> {
  const parsed = tokensSchema.safeParse(await readJson(tokensPath()));
  return parsed.success ? parsed.data : {};
}

export async function readToken(slug: string): Promise<StoredToken | null> {
  return (await readTokens())[slug] ?? null;
}

/** Tokens are readable by the server user only. */
export async function writeToken(slug: string, token: StoredToken) {
  const tokens = await readTokens();
  tokens[slug] = token;
  await writeJson(tokensPath(), tokens, 0o600);
}
