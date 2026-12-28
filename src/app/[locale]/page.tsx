import type { Metadata } from 'next';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { HeroSection } from '@/components/landing/hero-section';
import { StylesTicker } from '@/components/landing/styles-ticker';
import { AboutSection } from '@/components/landing/about-section';
import { ArtistsSection } from '@/components/landing/artists-section';
import { PageLayout } from '@/components/layout/page-layout';
import { routing } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';
import { buildPageGraph } from '@/lib/structured-data';
import { JsonLd } from '@/components/seo/json-ld';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'seo.home' });

  return buildMetadata({
    locale,
    path: '/',
    title: t('title'),
    description: t('description'),
    absoluteTitle: true,
  });
}

export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const tSeo = await getTranslations('seo.home');

  return (
    <PageLayout>
      <JsonLd
        data={buildPageGraph({
          locale,
          path: '/',
          title: tSeo('title'),
          description: tSeo('description'),
        })}
      />
      <main>
        <HeroSection />
        <StylesTicker />
        <AboutSection />
        <ArtistsSection />
      </main>
    </PageLayout>
  );
}
