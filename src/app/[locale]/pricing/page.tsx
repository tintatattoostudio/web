import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageLayout } from '@/components/layout/page-layout';
import { AnimatedSection } from '@/components/sections/animated-section';
import { CareContentSegment } from '@/components/sections/content-segment';
import { JsonLd } from '@/components/seo/json-ld';
import { Link, routing } from '@/i18n/routing';
import { artistPath, instagramUrl, resolveArtists } from '@/lib/artists';
import { buildMetadata } from '@/lib/seo';
import { buildPageGraph } from '@/lib/structured-data';
import type { CareSection } from '@/lib/types';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'seo.pricing' });

  return buildMetadata({
    locale,
    path: '/pricing',
    title: t('title'),
    description: t('description'),
  });
}

export default async function PricingPage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations('pricing');
  const tSeo = await getTranslations('seo.pricing');
  const artists = resolveArtists(await getTranslations('landing.artists'));

  const beforeArtists: Array<CareSection> = [
    {
      title: t('sections.price.title'),
      content: t('sections.price.content'),
    },
    {
      title: t('sections.consultation.title'),
      content: t('sections.consultation.content'),
    },
    {
      title: t('sections.booking.title'),
      listDescription: t('sections.booking.listDescription'),
      list: Array.from({ length: 4 }, (_, i) =>
        t(`sections.booking.list.${i + 1}`),
      ),
    },
  ];

  const afterArtists: Array<CareSection> = [
    {
      title: t('sections.deposit.title'),
      content: t('sections.deposit.content'),
      note: t('sections.deposit.note'),
    },
    {
      title: t('sections.waiting.title'),
      content: t('sections.waiting.content'),
    },
    {
      title: t('sections.touchup.title'),
      content: t('sections.touchup.content'),
    },
    {
      title: t('sections.age.title'),
      content: t('sections.age.content'),
    },
    {
      title: t('sections.visit.title'),
      content: t('sections.visit.content'),
    },
  ];

  return (
    <PageLayout>
      <JsonLd
        data={buildPageGraph({
          locale,
          path: '/pricing',
          title: tSeo('title'),
          description: tSeo('description'),
        })}
      />
      <main className="container mx-auto px-4 py-24 md:py-32 min-h-screen">
        <AnimatedSection>
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-semibold mb-6">
              {t('title')}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-16 whitespace-pre-line leading-relaxed">
              {t('intro')}
            </p>
          </div>
        </AnimatedSection>

        <div className="max-w-4xl mx-auto space-y-6">
          {beforeArtists.map((section) => (
            <CareContentSegment key={section.title} section={section} />
          ))}

          <AnimatedSection>
            <section className="px-4 py-4">
              <h2 className="text-2xl md:text-3xl font-semibold mb-6">
                {t('sections.booking.artistsTitle')}
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {artists.map((artist) => (
                  <li
                    key={artist.slug}
                    className="rounded-lg border border-border/60 p-4"
                  >
                    <Link
                      href={artistPath(artist.slug)}
                      className="text-lg font-semibold underline-offset-4 hover:underline"
                    >
                      {artist.name}{' '}
                      <span className="font-light text-muted-foreground">
                        [{artist.alias}]
                      </span>
                    </Link>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {artist.specialties.join(' | ')}
                    </p>
                    <a
                      href={instagramUrl(artist.instagram)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-sm underline underline-offset-4 hover:text-muted-foreground"
                    >
                      @{artist.instagram}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </AnimatedSection>

          {afterArtists.map((section) => (
            <CareContentSegment key={section.title} section={section} />
          ))}
        </div>
      </main>
    </PageLayout>
  );
}
