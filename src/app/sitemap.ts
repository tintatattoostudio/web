import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { SITE_PATHS, languageAlternates, localizedUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return SITE_PATHS.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: localizedUrl(locale, path),
      alternates: { languages: languageAlternates(path) },
    })),
  );
}
