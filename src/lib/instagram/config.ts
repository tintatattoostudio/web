import path from 'node:path';
import { SITE_URL } from '@/lib/seo';

/**
 * Meta "Unified login" (Facebook Login for Business). What the app may access
 * is fixed by the login configuration in the Meta dashboard, referenced by its
 * id: Instagram accounts only, with the single permission `instagram_basic`
 * (read profile and media). There is no scope parameter to widen it from here.
 */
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

export type InstagramAppConfig = {
  /** Meta app ID and secret (App settings > Basic), not an Instagram app ID. */
  appId: string;
  appSecret: string;
  /** Facebook Login for Business configuration ID. */
  loginConfigId: string;
};

/** `null` until the Meta app credentials are configured. */
export function appConfig(): InstagramAppConfig | null {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const loginConfigId = process.env.META_LOGIN_CONFIG_ID;
  return appId && appSecret && loginConfigId
    ? { appId, appSecret, loginConfigId }
    : null;
}

export function cronSecret(): string | null {
  return process.env.CRON_SECRET || null;
}
