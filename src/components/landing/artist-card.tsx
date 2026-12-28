import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Artist } from '@/lib/types';
import { STUDIO_INFO } from '@/lib/constants';
import { artistPath, instagramUrl } from '@/lib/artists';
import { Link } from '@/i18n/routing';

type ArtistCardProps = {
  artist: Artist;
};

/**
 * Poster panel. Layout per breakpoint lives in globals.css (`.artist-panel`):
 * uncropped 4:5 on phones, widening row on hover-capable desktops, where
 * `--focus` keeps the artist's face inside the narrower crop.
 */
export function ArtistCard({ artist }: ArtistCardProps) {
  const t = useTranslations('landing.artists');
  const { slug, name, alias, since, specialties, instagram, picture, textSide, focus } =
    artist;

  return (
    <div
      className="artist-panel"
      style={{ '--focus': focus } as React.CSSProperties}
    >
      <div className="artist-photo" data-reveal="image">
        <Image
          src={picture}
          alt={`${name} (${alias}) – ${STUDIO_INFO.name}, Ljubljana`}
          fill
          sizes="(min-width: 1024px) 50vw, (min-width: 700px) 50vw, 100vw"
          className="object-cover"
        />
      </div>

      {/* The whole panel opens the artist's profile; the Instagram link sits above it. */}
      <Link
        href={artistPath(slug)}
        aria-label={`${name} – ${t('viewProfile')}`}
        className="absolute inset-0 z-10 focus-visible:outline-offset-[-4px]"
      />

      <div className="artist-meta" data-side={textSide}>
        <h3 className="font-display text-[clamp(2.3rem,10vw,3.4rem)] leading-none md:text-[clamp(2rem,4.2vw,3rem)] lg:text-[clamp(1.8rem,2.9vw,3.1rem)]">
          {name}
        </h3>
        <div className="artist-details mt-2 text-[0.9rem] leading-snug">
          <p>[{alias}]</p>
          <p className="mt-2 text-white/75">{t('since', { year: since })}</p>
          <p>
            {t('specialty')}{' '}
            <span className="text-stencil">{specialties.join(' | ')}</span>
          </p>
          <p className="mt-2 font-medium">
            {t('booking')}{' '}
            <a
              href={instagramUrl(instagram)}
              target="_blank"
              rel="noopener noreferrer"
              className="ink-link pointer-events-auto inline-flex min-h-8 items-center"
            >
              @{instagram}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
