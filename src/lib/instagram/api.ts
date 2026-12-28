import { z } from 'zod';
import {
  GRAPH_VERSION,
  INSTAGRAM_SCOPE,
  redirectUri,
  type InstagramAppConfig,
} from './config';

const GRAPH = 'https://graph.instagram.com';

export class InstagramApiError extends Error {
  constructor(
    message: string,
    /** True when the token is no longer accepted and the artist must reconnect. */
    readonly authFailure: boolean,
  ) {
    super(message);
    this.name = 'InstagramApiError';
  }
}

const errorSchema = z.object({
  error: z.object({
    message: z.string().optional(),
    type: z.string().optional(),
    code: z.number().optional(),
  }),
});

async function request(url: string, init?: RequestInit): Promise<unknown> {
  const response = await fetch(url, { ...init, cache: 'no-store' });
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const parsed = errorSchema.safeParse(body);
    const error = parsed.success ? parsed.data.error : undefined;
    const authFailure =
      response.status === 401 ||
      error?.code === 190 ||
      error?.type === 'OAuthException';
    throw new InstagramApiError(
      error?.message ?? `Instagram API responded with ${response.status}`,
      authFailure,
    );
  }
  return body;
}

/** Some endpoints wrap their payload in `{ data: [ … ] }`, some do not. */
function unwrap(body: unknown): unknown {
  const wrapped = z.object({ data: z.array(z.unknown()).min(1) }).safeParse(body);
  return wrapped.success ? wrapped.data.data[0] : body;
}

export function authorizeUrl(config: InstagramAppConfig, state: string): string {
  const url = new URL('https://www.instagram.com/oauth/authorize');
  url.searchParams.set('client_id', config.appId);
  url.searchParams.set('redirect_uri', redirectUri());
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', INSTAGRAM_SCOPE);
  url.searchParams.set('state', state);
  return url.toString();
}

const longLivedSchema = z.object({
  access_token: z.string(),
  expires_in: z.number(),
});

export type LongLivedToken = { accessToken: string; expiresInSeconds: number };

function toLongLived(body: unknown): LongLivedToken {
  const parsed = longLivedSchema.parse(body);
  return {
    accessToken: parsed.access_token,
    expiresInSeconds: parsed.expires_in,
  };
}

/** Authorisation code → short-lived token → long-lived (60 day) token. */
export async function exchangeCode(
  config: InstagramAppConfig,
  code: string,
): Promise<LongLivedToken> {
  const form = new URLSearchParams({
    client_id: config.appId,
    client_secret: config.appSecret,
    grant_type: 'authorization_code',
    redirect_uri: redirectUri(),
    code,
  });
  const shortLived = z
    .object({ access_token: z.string() })
    .parse(
      unwrap(
        await request('https://api.instagram.com/oauth/access_token', {
          method: 'POST',
          body: form,
        }),
      ),
    );

  const url = new URL(`${GRAPH}/access_token`);
  url.searchParams.set('grant_type', 'ig_exchange_token');
  url.searchParams.set('client_secret', config.appSecret);
  url.searchParams.set('access_token', shortLived.access_token);
  return toLongLived(await request(url.toString()));
}

/** Only valid for tokens that are at least 24 hours old and not yet expired. */
export async function refreshToken(accessToken: string): Promise<LongLivedToken> {
  const url = new URL(`${GRAPH}/refresh_access_token`);
  url.searchParams.set('grant_type', 'ig_refresh_token');
  url.searchParams.set('access_token', accessToken);
  return toLongLived(await request(url.toString()));
}

export async function getProfile(
  accessToken: string,
): Promise<{ userId: string; username: string }> {
  const url = new URL(`${GRAPH}/${GRAPH_VERSION}/me`);
  url.searchParams.set('fields', 'user_id,username');
  url.searchParams.set('access_token', accessToken);
  const profile = z
    .object({ user_id: z.coerce.string(), username: z.string() })
    .parse(unwrap(await request(url.toString())));
  return { userId: profile.user_id, username: profile.username };
}

const mediaSchema = z.object({
  id: z.string(),
  caption: z.string().optional(),
  media_type: z.string().optional(),
  media_url: z.string().optional(),
  thumbnail_url: z.string().optional(),
  permalink: z.string(),
  timestamp: z.string(),
  children: z
    .object({
      data: z.array(
        z.object({
          media_url: z.string().optional(),
          thumbnail_url: z.string().optional(),
        }),
      ),
    })
    .optional(),
});

export type InstagramMedia = {
  id: string;
  caption: string | null;
  permalink: string;
  timestamp: string;
  /** A still image for the post, or `null` if Instagram does not expose one. */
  imageUrl: string | null;
};

export async function getRecentMedia(
  accessToken: string,
  userId: string,
  limit: number,
): Promise<Array<InstagramMedia>> {
  const url = new URL(`${GRAPH}/${GRAPH_VERSION}/${userId}/media`);
  url.searchParams.set(
    'fields',
    'id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{media_url,thumbnail_url}',
  );
  url.searchParams.set('limit', String(limit));
  url.searchParams.set('access_token', accessToken);

  const body = z
    .object({ data: z.array(mediaSchema) })
    .parse(await request(url.toString()));

  return body.data.map((media) => {
    const firstChild = media.children?.data[0];
    // Videos expose a still as `thumbnail_url`; albums fall back to their first item.
    const imageUrl =
      (media.media_type === 'VIDEO' ? media.thumbnail_url : media.media_url) ??
      media.thumbnail_url ??
      firstChild?.thumbnail_url ??
      firstChild?.media_url ??
      null;

    return {
      id: media.id,
      caption: media.caption ?? null,
      permalink: media.permalink,
      timestamp: media.timestamp,
      imageUrl,
    };
  });
}
