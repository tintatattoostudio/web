import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { PageLayout } from '@/components/layout/page-layout';
import { PageTitle } from '@/components/layout/page-title';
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
      <main className="wrap min-h-screen pt-[clamp(7rem,16vw,10rem)]">
        <header className="mb-[clamp(3rem,8vw,5rem)] max-w-4xl">
          <PageTitle>{t('title')}</PageTitle>
          <p className="page-in prose-ink mt-6 text-[1.1rem]" style={{ animationDelay: '0.3s' }}>
            {t('intro')}
          </p>
        </header>

        <div>
          {beforeArtists.map((section) => (
            <CareContentSegment key={section.title} section={section} />
          ))}

          <section className="split">
            <div className="ink-rule" data-reveal="rule" />
            <h2 className="split-title" data-reveal>
              {t('sections.booking.artistsTitle')}
            </h2>
            <ul className="border-t border-border" data-reveal>
              {artists.map((artist) => (
                <li
                  key={artist.slug}
                  className="grid gap-x-6 gap-y-1 border-b border-border py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline"
                >
                  <Link
                    href={artistPath(artist.slug)}
                    className="font-display inline-flex min-h-11 items-center text-[1.35rem] transition-colors hover:text-stencil"
                  >
                    {artist.name}{' '}
                    <span className="ml-2 font-sans text-base text-muted-foreground">
                      [{artist.alias}]
                    </span>
                  </Link>
                  <a
                    href={instagramUrl(artist.instagram)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ink-link inline-flex min-h-11 items-center text-[0.95rem] sm:row-span-2 sm:self-center"
                  >
                    @{artist.instagram}
                  </a>
                  <p className="text-[0.95rem] text-muted-foreground">
                    {artist.specialties.join(' | ')}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          {afterArtists.map((section) => (
            <CareContentSegment key={section.title} section={section} />
          ))}
        </div>
      </main>
    </PageLayout>
  );
}
