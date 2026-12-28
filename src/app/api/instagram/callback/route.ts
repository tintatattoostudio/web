import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { artistPath, findArtist } from '@/lib/artists';
import { exchangeCode, getAssignedAccounts } from '@/lib/instagram/api';
import { appConfig, publicOrigin } from '@/lib/instagram/config';
import { verifyState } from '@/lib/instagram/state';
import { writeToken } from '@/lib/instagram/store';
import { syncArtist } from '@/lib/instagram/sync';

export const dynamic = 'force-dynamic';

function fail(message: string) {
  return new NextResponse(message, { status: 400 });
}

/** Meta redirects here after the artist approves (or declines) access. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const config = appConfig();
  const slug = config
    ? verifyState(params.get('state') ?? '', config.appSecret)
    : null;
  const artist = slug ? findArtist(slug) : undefined;

  if (!config || !artist) {
    return fail('This link is invalid or has expired. Ask the studio for a new one.');
  }

  const profileUrl = `${publicOrigin()}${artistPath(artist.slug)}`;
  const code = params.get('code');
  // Declining is a normal outcome: nothing is stored and the portfolio stays empty.
  if (!code) return NextResponse.redirect(profileUrl);

  try {
    const token = await exchangeCode(config, code);
    const accounts = await getAssignedAccounts(token.accessToken);
    const account = accounts.find(
      (candidate) =>
        candidate.username.toLowerCase() === artist.instagram.toLowerCase(),
    );

    if (!account) {
      const shared = accounts.map((a) => `@${a.username}`).join(', ') || 'none';
      return fail(
        `This link is for @${artist.instagram}, but that account was not shared (shared: ${shared}). Open the link again and select @${artist.instagram}.`,
      );
    }

    const now = Date.now();
    await writeToken(artist.slug, {
      accessToken: token.accessToken,
      userId: account.id,
      username: account.username,
      issuedAt: new Date(now).toISOString(),
      expiresAt:
        token.expiresInSeconds === null
          ? null
          : new Date(now + token.expiresInSeconds * 1000).toISOString(),
    });
  } catch (error) {
    console.error('Instagram connect failed', error);
    return fail('Connecting Instagram failed. Please try the link again.');
  }

  await syncArtist(artist.slug);
  revalidatePath('/[locale]/artists/[slug]', 'page');
  return NextResponse.redirect(profileUrl);
}
