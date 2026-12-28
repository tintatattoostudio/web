import { NextResponse } from 'next/server';
import { findArtist } from '@/lib/artists';
import { authorizeUrl } from '@/lib/instagram/api';
import { appConfig } from '@/lib/instagram/config';
import { verifyState } from '@/lib/instagram/state';

export const dynamic = 'force-dynamic';

/** The link an artist opens: validates it, then hands over to Meta's login and consent screen. */
export async function GET(request: Request) {
  const config = appConfig();
  const state = new URL(request.url).searchParams.get('state') ?? '';
  const slug = config ? verifyState(state, config.appSecret) : null;

  if (!config || !slug || !findArtist(slug)) {
    return new NextResponse(
      'This link is invalid or has expired. Ask the studio for a new one.',
      { status: 400 },
    );
  }
  return NextResponse.redirect(authorizeUrl(config, state));
}
