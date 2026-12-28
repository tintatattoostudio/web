import type { Metadata } from 'next';
import Image from 'next/image';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PortfolioGrid } from '@/components/artists/portfolio-grid';
import { PageLayout } from '@/components/layout/page-layout';
import { AnimatedSection } from '@/components/sections/animated-section';
import { JsonLd } from '@/components/seo/json-ld';
import { Badge } from '@/components/ui/badge';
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
      <main className="container mx-auto px-4 py-24 md:py-32 min-h-screen">
        <div className="max-w-5xl mx-auto space-y-20">
          <AnimatedSection>
            <div className="grid items-start gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-14">
              <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-lg bg-black shadow-lg">
                <Image
                  src={artist.picture}
                  alt={`${artist.name} (${artist.alias}) – ${STUDIO_INFO.name}, Ljubljana`}
                  fill
                  priority
                  sizes="(min-width: 768px) 384px, 100vw"
                  className="object-cover"
                />
              </div>

              <div>
                <p className="text-sm uppercase tracking-widest text-muted-foreground">
                  {t('role')} · {STUDIO_INFO.name}
                </p>
                <h1 className="mt-3 text-5xl md:text-7xl font-semibold uppercase tracking-tight">
                  {artist.name}
                </h1>
                <p className="mt-2 text-xl md:text-2xl font-light text-muted-foreground">
                  [{artist.alias}]
                </p>
                <p className="mt-8 text-lg md:text-xl text-muted-foreground leading-relaxed">
                  {t('intro', values)}
                </p>

                <h2 className="mt-10 text-2xl md:text-3xl font-semibold">
                  {t('stylesTitle')}
                </h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {artist.specialties.map((style) => (
                    <li key={style}>
                      <Badge variant="outline" className="h-auto px-3 py-1 text-sm">
                        {style}
                      </Badge>
                    </li>
                  ))}
                </ul>

                <h2 className="mt-10 text-2xl md:text-3xl font-semibold">
                  {t('bookingTitle')}
                </h2>
                <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed">
                  {t('bookingText', values)}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <a
                    href={instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80"
                  >
                    {t('bookingCta')} · @{artist.instagram}
                  </a>
                  <Link
                    href="/pricing"
                    className="text-sm underline underline-offset-4 hover:text-muted-foreground"
                  >
                    {t('pricingLink')}
                  </Link>
                  <Link
                    href="/faq"
                    className="text-sm underline underline-offset-4 hover:text-muted-foreground"
                  >
                    {t('faqLink')}
                  </Link>
                </div>
              </div>
            </div>
          </AnimatedSection>

          <section aria-labelledby="portfolio-title">
            <h2
              id="portfolio-title"
              className="mb-8 text-3xl md:text-5xl font-semibold"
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
              <div className="rounded-lg border border-dashed border-border px-6 py-14 text-center">
                <p className="text-xl font-semibold">
                  {t('portfolioEmptyTitle')}
                </p>
                <p className="mt-3 text-muted-foreground">
                  {t('portfolioEmptyText', values)}
                </p>
                <a
                  href={instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-block text-sm font-medium underline underline-offset-4 hover:text-muted-foreground"
                >
                  @{artist.instagram}
                </a>
              </div>
            )}
          </section>

          <p>
            <Link
              href="/#artists"
              className="text-sm underline underline-offset-4 hover:text-muted-foreground"
            >
              ← {t('allArtists')}
            </Link>
          </p>
        </div>
      </main>
    </PageLayout>
  );
}
