import { NextResponse } from 'next/server';
import { ARTISTS } from '@/lib/artists';
import { isAuthorizedOperator } from '@/lib/instagram/auth';
import { appConfig, publicOrigin } from '@/lib/instagram/config';
import { createState } from '@/lib/instagram/state';

export const dynamic = 'force-dynamic';

const LINK_TTL_SECONDS = 7 * 24 * 60 * 60;

/** Operator-only: one connect link per artist, valid for a week. */
export async function GET(request: Request) {
  if (!isAuthorizedOperator(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const config = appConfig();
  if (!config) {
    return NextResponse.json(
      { error: 'META_APP_ID, META_APP_SECRET and META_LOGIN_CONFIG_ID are not set' },
      { status: 503 },
    );
  }

  const links = Object.fromEntries(
    ARTISTS.map((artist) => {
      const state = createState(artist.slug, config.appSecret, LINK_TTL_SECONDS);
      return [
        artist.slug,
        `${publicOrigin()}/api/instagram/connect?state=${encodeURIComponent(state)}`,
      ];
    }),
  );
  return NextResponse.json({ validForDays: 7, links });
}
