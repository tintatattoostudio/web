import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { isAuthorizedOperator } from '@/lib/instagram/auth';
import { syncAllArtists } from '@/lib/instagram/sync';

export const dynamic = 'force-dynamic';

/**
 * Called by the server's crontab. Artists who have not connected their
 * Instagram account are reported as `not_connected` and are not an error.
 */
export async function POST(request: Request) {
  if (!isAuthorizedOperator(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const results = await syncAllArtists();
  revalidatePath('/[locale]/artists/[slug]', 'page');
  return NextResponse.json({ results });
}
