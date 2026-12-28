import type { Metadata } from 'next';
import { Cutive, Hanken_Grotesk } from 'next/font/google';
import { SiteNav } from '@/components/layout/site-nav';
import { ScrollEffects } from '@/components/layout/scroll-effects';
import { Footer } from '@/components/layout/footer';
import { LocaleSync } from '@/components/layout/locale-sync';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { baseMetadata } from '@/lib/seo';
import { buildSiteGraph } from '@/lib/structured-data';
import { resolveArtists } from '@/lib/artists';
import { JsonLd } from '@/components/seo/json-ld';

import '../globals.css';

// Typewriter slab for headings (echoes the studio logo), grotesk for reading.
const display = Cutive({
  weight: '400',
  subsets: ['latin', 'latin-ext'],
  variable: '--font-display',
});

const body = Hanken_Grotesk({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-body',
});

export const metadata: Metadata = baseMetadata;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Lets next-intl resolve the locale without reading request headers, so the
  // pages can be prerendered instead of rendered on every request.
  setRequestLocale(locale);

  const messages = await getMessages();

  const tArtists = await getTranslations({
    locale,
    namespace: 'landing.artists',
  });
  const siteGraph = buildSiteGraph(locale, resolveArtists(tArtists));

  return (
    <html
      lang={locale}
      className={`dark ${display.variable} ${body.variable}`}
    >
      <head>
        <JsonLd data={siteGraph} />
        <script
          defer
          data-domain="tinta.tattoo"
          src="https://plausible.aerio.cloud/js/script.outbound-links.js"
        ></script>
      </head>
      <body className="antialiased">
        <NextIntlClientProvider messages={messages}>
          <LocaleSync />
          <ScrollEffects />
          <SiteNav />
          {children}
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
