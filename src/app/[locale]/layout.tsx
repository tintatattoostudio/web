import type { Metadata } from 'next';
import { Geist, Geist_Mono, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from '@/components/theme-provider';
import { FloatingNav } from '@/components/layout/floating-nav';
import { MobileNav } from '@/components/layout/mobile-nav';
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

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-sans',
});

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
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
      className={jetbrainsMono.variable}
      suppressHydrationWarning
    >
      <head>
        <JsonLd data={siteGraph} />
        <script
          defer
          data-domain="tinta.tattoo"
          src="https://plausible.aerio.cloud/js/script.outbound-links.js"
        ></script>
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <NextIntlClientProvider messages={messages}>
            <LocaleSync />
            {children}
            <Footer />
            <div className="hidden md:block">
              <FloatingNav />
            </div>
            <div className="block md:hidden">
              <MobileNav />
            </div>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
