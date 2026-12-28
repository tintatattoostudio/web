import { useTranslations } from 'next-intl';
import { resolveArtists } from '@/lib/artists';
import { ArtistCard } from './artist-card';

export function ArtistsSection() {
  const t = useTranslations('landing');
  const artists = resolveArtists(useTranslations('landing.artists'));

  return (
    <section id="artists" className="scroll-mt-20 pb-[clamp(3.5rem,9vw,6rem)]">
      <div className="wrap split !pb-10">
        <div className="ink-rule" data-reveal="rule" />
        <h2 className="split-title is-large" data-reveal>
          {t('artists.title')}
        </h2>
        <div className="prose-ink text-[1.08rem]" data-reveal>
          <p>{t('artists.content1')}</p>
          <p>{t('artists.content2')}</p>
        </div>
      </div>

      <div className="artist-panels">
        {artists.map((artist) => (
          <ArtistCard key={artist.instagram} artist={artist} />
        ))}
      </div>
    </section>
  );
}
