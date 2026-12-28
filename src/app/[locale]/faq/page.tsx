import { FAQAccordion } from '@/components/faq/faq-accordion';
import { PageTitle } from '@/components/layout/page-title';
import { PageLayout } from '@/components/layout/page-layout';
import { FAQSection } from '@/lib/types';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';
import { buildPageGraph, faqMainEntity } from '@/lib/structured-data';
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
  const t = await getTranslations({ locale, namespace: 'seo.faq' });

  return buildMetadata({
    locale,
    path: '/faq',
    title: t('title'),
    description: t('description'),
  });
}

export default async function FAQPage({ params }: PageProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const tSeo = await getTranslations('seo.faq');

  const t = await getTranslations('faq');

  const sections: Array<FAQSection> = [
    {
      title: t("sections.common.title"),
      qa: Array.from({ length: 6 }, (_, i) => {
        const keyRoot = `sections.common.qa.${i + 1}`;

        return {
          question: t(`${keyRoot}.question`),
          answer: t.raw(`${keyRoot}.answer`),
          type: "html",
        }
      })
    },
    {
      title: t("sections.risks.title"),
      qa: Array.from({ length: 4 }, (_, i) => {
        const keyRoot = `sections.risks.qa.${i + 1}`;

        const note = (() => t.has(`${keyRoot}.note`) ? t(`${keyRoot}.note`) : undefined)()

        return {
          question: t(`${keyRoot}.question`),
          answer: !!note ? t(`${keyRoot}.answer`) : t.raw(`${keyRoot}.answer`),
          note,
          type: !!note ? "list" : "html"
        }
      })
    },
    {
      title: t("sections.ageRestrictions.title"),
      qa: Array.from({ length: 3 }, (_, i) => {
        const keyRoot = `sections.ageRestrictions.qa.${i + 1}`;

        return {
          question: t(`${keyRoot}.question`),
          answer: t.raw(`${keyRoot}.answer`),
          type: "html",
        }
      })
    },
    {
      title: t("sections.booking.title"),
      qa: Array.from({ length: 5 }, (_, i) => {
        const keyRoot = `sections.booking.qa.${i + 1}`;

        return {
          question: t(`${keyRoot}.question`),
          answer: t.raw(`${keyRoot}.answer`),
          type: "html",
        }
      })
    },
    {
      title: t("sections.fixes.title"),
      qa: [{
        question: t("sections.fixes.qa.question"),
        answer: t("sections.fixes.qa.answer"),
        type: "text",
      }]
    },
  ];

  return (
    <PageLayout>
      <JsonLd
        data={buildPageGraph({
          locale,
          path: '/faq',
          title: tSeo('title'),
          description: tSeo('description'),
          type: 'FAQPage',
          extra: faqMainEntity(sections),
        })}
      />
      <main className="wrap min-h-screen pt-[clamp(7rem,16vw,10rem)]">
        <header className="mb-[clamp(3rem,8vw,5rem)] max-w-4xl">
          <PageTitle>{t('title')}</PageTitle>
        </header>

        <div>
          {sections.map((section, index) => (
            <section key={index} className="split">
              <div className="ink-rule" data-reveal="rule" />
              <h2 className="split-title" data-reveal>
                {section.title}
              </h2>
              <div data-reveal>
                {section.description && (
                  <p className="prose-ink mb-8">{section.description}</p>
                )}
                <FAQAccordion items={section.qa} />
              </div>
            </section>
          ))}
        </div>
      </main>
    </PageLayout>
  );
}
