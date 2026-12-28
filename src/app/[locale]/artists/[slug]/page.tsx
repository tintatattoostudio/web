import type { Metadata } from 'next';
import Image from 'next/image';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PortfolioGrid } from '@/components/artists/portfolio-grid';
import { PageLayout } from '@/components/layout/page-layout';
import { PageTitle } from '@/components/layout/page-title';
import { JsonLd } from '@/components/seo/json-ld';
import { Link, routing } from '@/i18n/routing';
import {
  ARTISTS,
  artistPath,
  findArtist,
  instagramUrl,
  resolveArtist,
} from '@/lib/artists';
import { STUDIO_INFO } from '@/lib/constants';
import { readPortfolio } from '@/lib/instagram/store';
import { buildMetadata } from '@/lib/seo';
import { artistMainEntity, buildPageGraph } from '@/lib/structured-data';

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

// The portfolio is read from disk. The sync revalidates this page when it
// runs; the hourly fallback covers a fresh deploy that was built without data.
// Unknown slugs are rejected in the page itself: `dynamicParams = false` makes
// every path 404 once `revalidatePath` has invalidated it.
export const revalidate = 3600;

export function generateStaticParams() {
  return ARTISTS.map((artist) => ({ slug: artist.slug }));
}

async function loadArtist(locale: string, slug: string) {
  const record = findArtist(slug);
  if (!record || !hasLocale(routing.locales, locale)) return null;

  const tArtists = await getTranslations({
    locale,
    namespace: 'landing.artists',
  });
  const t = await getTranslations({ locale, namespace: 'artistPage' });
  const artist = resolveArtist(record, tArtists);
  const values = {
    name: artist.name,
    alias: artist.alias,
    year: artist.since,
    styles: artist.specialties.join(', '),
    handle: artist.instagram,
  };

  return { locale, artist, t, values };
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const loaded = await loadArtist(locale, slug);
  if (!loaded) return {};
  const { artist, t, values } = loaded;

  return buildMetadata({
    locale: loaded.locale,
    path: artistPath(artist.slug),
    title: t('metaTitle', values),
    description: t('metaDescription', values),
  });
}

export default async function ArtistPage({ params }: PageProps) {
  const { locale, slug } = await params;
  const loaded = await loadArtist(locale, slug);
  if (!loaded) notFound();
  setRequestLocale(loaded.locale);

  const { artist, t, values } = loaded;
  const portfolio = await readPortfolio(artist.slug);
  const instagram = instagramUrl(artist.instagram);

  return (
    <PageLayout>
      <JsonLd
        data={buildPageGraph({
          locale: loaded.locale,
          path: artistPath(artist.slug),
          title: t('metaTitle', values),
          description: t('metaDescription', values),
          type: 'ProfilePage',
          extra: artistMainEntity(artist.slug),
        })}
      />
      <main className="wrap min-h-screen pt-[clamp(6rem,14vw,9rem)] pb-[clamp(3.5rem,9vw,6rem)]">
        <div className="grid items-start gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-14">
          <div
            className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden bg-black md:sticky md:top-24"
            data-reveal="image"
          >
            <Image
              src={artist.picture}
              alt={`${artist.name} (${artist.alias}) – ${STUDIO_INFO.name}, Ljubljana`}
              fill
              priority
              sizes="(min-width: 768px) 448px, 100vw"
              className="object-cover"
            />
          </div>

          <div>
            <p className="page-in text-[0.95rem] text-muted-foreground">
              {t('role')} · {STUDIO_INFO.name}
            </p>
            <PageTitle className="mt-3 text-[clamp(3rem,11vw,6.5rem)]">
              {artist.name}
            </PageTitle>
            <p className="font-display mt-2 text-xl text-stencil md:text-2xl">
              [{artist.alias}]
            </p>
            <p className="prose-ink mt-8 text-[1.1rem]">{t('intro', values)}</p>

            <div className="ink-rule mt-10" data-reveal="rule" />
            <h2 className="split-title mt-6">{t('stylesTitle')}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {artist.specialties.map((style) => (
                <li
                  key={style}
                  className="border border-stencil/60 px-3 py-1.5 text-[0.9rem] text-stencil"
                >
                  {style}
                </li>
              ))}
            </ul>

            <div className="ink-rule mt-10" data-reveal="rule" />
            <h2 className="split-title mt-6">{t('bookingTitle')}</h2>
            <p className="prose-ink mt-4">{t('bookingText', values)}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center bg-primary px-5 text-[0.95rem] font-medium text-primary-foreground transition-colors hover:bg-stencil"
              >
                {t('bookingCta')} · @{artist.instagram}
              </a>
              <Link
                href="/pricing"
                className="ink-link inline-flex min-h-11 items-center text-[0.95rem]"
              >
                {t('pricingLink')}
              </Link>
              <Link
                href="/faq"
                className="ink-link inline-flex min-h-11 items-center text-[0.95rem]"
              >
                {t('faqLink')}
              </Link>
            </div>
          </div>
        </div>

        <section
          aria-labelledby="portfolio-title"
          className="mt-[clamp(4rem,10vw,7rem)]"
        >
          <div className="ink-rule" data-reveal="rule" />
          <h2
            id="portfolio-title"
            className="split-title is-large mt-6 mb-8"
            data-reveal
          >
            {t('portfolioTitle')}
          </h2>
          {portfolio.posts.length > 0 ? (
            <PortfolioGrid
              slug={artist.slug}
              posts={portfolio.posts}
              labels={{
                fromInstagram: t('fromInstagram'),
                openInInstagram: t('openInInstagram'),
                alt: t('portfolioAlt', values),
              }}
            />
          ) : (
            <div className="border border-dashed border-border px-6 py-14 text-center">
              <p className="font-display text-2xl">
                {t('portfolioEmptyTitle')}
              </p>
              <p className="mt-3 text-muted-foreground">
                {t('portfolioEmptyText', values)}
              </p>
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="ink-link mt-4 inline-flex min-h-11 items-center text-[0.95rem] font-medium"
              >
                @{artist.instagram}
              </a>
            </div>
          )}
        </section>

        <p className="mt-12">
          <Link
            href="/#artists"
            className="ink-link inline-flex min-h-11 items-center text-[0.95rem]"
          >
            ← {t('allArtists')}
          </Link>
        </p>
      </main>
    </PageLayout>
  );
}
