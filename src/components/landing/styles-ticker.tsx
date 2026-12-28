import { useTranslations } from 'next-intl';
import { resolveArtists } from '@/lib/artists';

/**
 * Decorative strip of the styles the artists work in, built from their
 * existing specialties. Hidden from assistive tech: the same information is
 * on every artist panel below.
 */
export function StylesTicker() {
  const artists = resolveArtists(useTranslations('landing.artists'));
  const styles = Array.from(
    new Set(artists.flatMap((artist) => artist.specialties)),
  );
  // Two identical runs; the track slides by exactly one run, then loops.
  const runs = [0, 1];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-border bg-black py-3 whitespace-nowrap"
    >
      <div className="ticker-track font-display text-[1.15rem]">
        {runs.map((run) => (
          <span key={run} className="flex">
            {styles.map((style) => (
              <span key={style} className="flex">
                {style}
                <span className="mx-5 text-stencil">/</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
