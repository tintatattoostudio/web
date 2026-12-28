import { CareContentSegment } from '@/components/sections/content-segment';
import { PageTitle } from '@/components/layout/page-title';
import { PageLayout } from '@/components/layout/page-layout';
import { CareSection } from '@/lib/types';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';
import { buildPageGraph } from '@/lib/structured-data';
import { JsonLd } from '@/components/seo/json-ld';
import { Metadata } from 'next';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'seo.care' });

  return buildMetadata({
    locale,
    path: '/care',
    title: t('title'),
    description: t('description'),
  });
}

export default async function CarePage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const tSeo = await getTranslations('seo.care');

  const t = await getTranslations('care');
  const sections: Array<CareSection> = [
    {
      title: t("sections.removingFoil.title"),
      content: t("sections.removingFoil.content"),
    },
    {
      title: t("sections.cleaning.title"),
      content: t("sections.cleaning.content"),
      listDescription: t("sections.cleaning.list.description"),
      list: Array.from({ length: 4 }, (_, i) => t(`sections.cleaning.list.${i + 1}`)),
    },
    {
      title: t("sections.sunbathing.title"),
      content: t("sections.sunbathing.content"),
    },
    {
      title: t("sections.recreation.title"),
      content: t("sections.recreation.content"),
    },
    {
      title: t("sections.others.title"),
      list: Array.from({ length: 3 }, (_, i) => t(`sections.others.list.${i + 1}`)),
      note: t("sections.others.note"),
    },
  ];
  return (
    <PageLayout>
      <JsonLd
        data={buildPageGraph({
          locale,
          path: '/care',
          title: tSeo('title'),
          description: tSeo('description'),
        })}
      />
      <main className="wrap min-h-screen pt-[clamp(7rem,16vw,10rem)]">
        <header className="mb-[clamp(3rem,8vw,5rem)] max-w-4xl">
          <PageTitle>{t("title")}</PageTitle>
        </header>

        <div>
          {sections.map((section, index) => (
            <CareContentSegment key={index} section={section} />
          ))}
        </div>
      </main>
    </PageLayout>
  );
}
