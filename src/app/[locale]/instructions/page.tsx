import { ContentSegment } from '@/components/sections/content-segment';
import { PageTitle } from '@/components/layout/page-title';
import { PageLayout } from '@/components/layout/page-layout';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';
import { buildPageGraph } from '@/lib/structured-data';
import { JsonLd } from '@/components/seo/json-ld';
import { InstructionsSection } from '@/lib/types';
import { Metadata } from 'next';

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'seo.instructions' });

  return buildMetadata({
    locale,
    path: '/instructions',
    title: t('title'),
    description: t('description'),
  });
}

export default async function InstructionsPage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const tSeo = await getTranslations('seo.instructions');

  const t = await getTranslations("instructions");

  const sections: Array<InstructionsSection> = [
    {
      title: t("sections.month.title"),
      items: Array.from({ length: 1 }, (_, i) => t(`sections.month.items.${i + 1}`)),
    },
    {
      title: t("sections.week.title"),
      items: Array.from({ length: 5 }, (_, i) => t(`sections.week.items.${i + 1}`)),
    },
    {
      title: t("sections.day.title"),
      items: Array.from({ length: 6 }, (_, i) => t(`sections.day.items.${i + 1}`)),
      note: t("sections.day.note"),
    },
    {
      title: t("sections.instructions.title"),
      items: Array.from({ length: 8 }, (_, i) => t(`sections.instructions.items.${i + 1}`)),
    },
  ]

  return (
    <PageLayout>
      <JsonLd
        data={buildPageGraph({
          locale,
          path: '/instructions',
          title: tSeo('title'),
          description: tSeo('description'),
        })}
      />
      <main className="wrap min-h-screen pt-[clamp(7rem,16vw,10rem)]">
        <header className="mb-[clamp(3rem,8vw,5rem)] max-w-4xl">
          <PageTitle>{t("title")}</PageTitle>
          <p className="page-in prose-ink mt-6 text-[1.1rem]" style={{ animationDelay: '0.3s' }}>
            {t("description")}
          </p>
        </header>

        <div>
          {sections.map((section, index) => (
            <ContentSegment key={index} section={section} />
          ))}
        </div>
      </main>
    </PageLayout>
  );
}
