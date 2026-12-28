import path from 'node:path';
import { SITE_URL } from '@/lib/seo';

/** Read-only access to the account's profile and its own media. Nothing else is ever requested. */
export const INSTAGRAM_SCOPE = 'instagram_business_basic';

export const GRAPH_VERSION = 'v27.0';
export const POSTS_PER_ARTIST = 12;

/** Persistent directory for tokens, manifests and downloaded images. Must survive deploys. */
export function dataDir(): string {
  return (
    process.env.INSTAGRAM_DATA_DIR ??
    path.join(process.cwd(), '.data', 'instagram')
  );
}

/** Must match the OAuth redirect URI registered in the Meta app exactly. */
export function redirectUri(): string {
  return (
    process.env.INSTAGRAM_REDIRECT_URI ?? `${SITE_URL}/api/instagram/callback`
  );
}

/** Origin the connect links and post-login redirects use. */
export function publicOrigin(): string {
  return new URL(redirectUri()).origin;
}

export type InstagramAppConfig = { appId: string; appSecret: string };

/** `null` until the Meta app credentials are configured. */
export function appConfig(): InstagramAppConfig | null {
  const appId = process.env.INSTAGRAM_APP_ID;
  const appSecret = process.env.INSTAGRAM_APP_SECRET;
  return appId && appSecret ? { appId, appSecret } : null;
}

export function cronSecret(): string | null {
  return process.env.CRON_SECRET || null;
}
