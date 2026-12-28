import { z } from 'zod';
import { GRAPH_VERSION, redirectUri, type InstagramAppConfig } from './config';

const GRAPH = 'https://graph.facebook.com';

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
    // 190: token invalid, expired or revoked. 10 / 200: permission or asset
    // access was removed. In each case the artist has to connect again.
    const authFailure =
      response.status === 401 ||
      (error?.code !== undefined && [190, 10, 200].includes(error.code));
    throw new InstagramApiError(
      error?.message ?? `Instagram API responded with ${response.status}`,
      authFailure,
    );
  }
  return body;
}

export function authorizeUrl(config: InstagramAppConfig, state: string): string {
  const url = new URL('https://www.facebook.com/dialog/oauth');
  url.searchParams.set('client_id', config.appId);
  // Permissions and assets come from the configuration; no scope is sent.
  url.searchParams.set('config_id', config.loginConfigId);
  url.searchParams.set('redirect_uri', redirectUri());
  url.searchParams.set('response_type', 'code');
  // Required for configurations that issue system-user tokens.
  url.searchParams.set('override_default_response_type', 'true');
  url.searchParams.set('state', state);
  return url.toString();
}

export type AccessToken = {
  accessToken: string;
  /** `null` for system-user tokens, which do not expire by default. */
  expiresInSeconds: number | null;
};

/** Authorisation code → business integration system-user access token. */
export async function exchangeCode(
  config: InstagramAppConfig,
  code: string,
): Promise<AccessToken> {
  const url = new URL(`${GRAPH}/${GRAPH_VERSION}/oauth/access_token`);
  url.searchParams.set('client_id', config.appId);
  url.searchParams.set('client_secret', config.appSecret);
  url.searchParams.set('redirect_uri', redirectUri());
  url.searchParams.set('code', code);

  const token = z
    .object({ access_token: z.string(), expires_in: z.number().optional() })
    .parse(await request(url.toString()));
  return {
    accessToken: token.access_token,
    expiresInSeconds: token.expires_in ?? null,
  };
}

export type InstagramAccount = { id: string; username: string };

/**
 * The Instagram accounts the person shared with the app during login. `/me`
 * is the system user for these tokens, so this is how the account id is found.
 */
export async function getAssignedAccounts(
  accessToken: string,
): Promise<Array<InstagramAccount>> {
  const url = new URL(`${GRAPH}/${GRAPH_VERSION}/me/assigned_instagram_accounts`);
  url.searchParams.set('fields', 'id,username');
  url.searchParams.set('access_token', accessToken);
  const body = z
    .object({
      data: z.array(z.object({ id: z.string(), username: z.string() })),
    })
    .parse(await request(url.toString()));
  return body.data;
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
