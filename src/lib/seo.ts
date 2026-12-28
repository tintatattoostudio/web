import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { ARTISTS, artistPath } from './artists';
import { STUDIO_INFO } from './constants';

export const SITE_URL = 'https://tinta.tattoo';

export type Locale = (typeof routing.locales)[number];

/** Indexable pages, as locale-independent paths. Shared by metadata and the sitemap. */
export const SITE_PATHS: ReadonlyArray<string> = [
  '/',
  '/instructions',
  '/care',
  '/pricing',
  '/faq',
  ...ARTISTS.map((artist) => artistPath(artist.slug)),
];

const OG_LOCALES: Record<Locale, string> = {
  en: 'en_US',
  sl: 'sl_SI',
};

/**
 * Path as it is actually served for a locale. Mirrors the `as-needed` prefix
 * strategy in `routing`: only the default locale is unprefixed.
 */
export function localizedPath(locale: Locale, path: string = '/'): string {
  const prefix = locale === routing.defaultLocale ? '' : `/${locale}`;
  const rest = path === '/' ? '' : path;
  return `${prefix}${rest}` || '/';
}

export function localizedUrl(locale: Locale, path: string = '/'): string {
  const localized = localizedPath(locale, path);
  return localized === '/' ? SITE_URL : `${SITE_URL}${localized}`;
}

/** hreflang map for a path: every locale plus x-default (the default locale). */
export function languageAlternates(path: string = '/'): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = localizedUrl(locale, path);
  }
  languages['x-default'] = localizedUrl(routing.defaultLocale, path);
  return languages;
}

type PageMetadataInput = {
  locale: Locale;
  /** Locale-independent path, e.g. `/faq`. */
  path: string;
  title: string;
  description: string;
  /** Use the title as-is instead of appending the studio name. */
  absoluteTitle?: boolean;
};

/**
 * Per-page metadata. Canonical, hreflang, Open Graph and Twitter are all set
 * here because Next.js replaces (not merges) these objects per segment, so a
 * page that sets only a title would otherwise inherit another page's URL.
 */
export function buildMetadata({
  locale,
  path,
  title,
  description,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const url = localizedUrl(locale, path);
  const fullTitle = absoluteTitle ? title : `${title} | ${STUDIO_INFO.name}`;
  const image = { url: '/og.png', width: 1200, height: 630, alt: STUDIO_INFO.name };

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages: languageAlternates(path),
    },
    openGraph: {
      type: 'website',
      url,
      title: fullTitle,
      description,
      siteName: STUDIO_INFO.name,
      locale: OG_LOCALES[locale],
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => OG_LOCALES[other]),
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image.url],
    },
  };
}

/** Site-wide defaults for the root layout. Deliberately has no canonical. */
export const baseMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: STUDIO_INFO.name,
    template: `%s | ${STUDIO_INFO.name}`,
  },
  applicationName: STUDIO_INFO.name,
  authors: [{ name: STUDIO_INFO.name }],
  creator: STUDIO_INFO.name,
  publisher: STUDIO_INFO.name,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', type: 'image/png' },
    ],
    apple: [{ url: '/favicon.png' }],
  },
};
