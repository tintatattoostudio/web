import { artistPath, instagramUrl } from './artists';
import { STUDIO_INFO } from './constants';
import { SITE_URL, localizedUrl, type Locale } from './seo';
import type { Artist, FAQSection } from './types';

type JsonLdNode = Record<string, unknown>;

export type JsonLdGraph = {
  '@context': 'https://schema.org';
  '@graph': Array<JsonLdNode>;
};

const STUDIO_ID = `${SITE_URL}/#studio`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const LANGUAGE_TAGS: Record<Locale, string> = { en: 'en', sl: 'sl-SI' };

const STUDIO_DESCRIPTIONS: Record<Locale, string> = {
  en: 'Tattoo studio in the centre of Ljubljana, Slovenia. Four artists covering fineline, black & grey realism, anime, traditional, Japanese, ornamental and tribal tattoos.',
  sl: 'Tattoo studio v centru Ljubljane. Štirje tetoverji: fineline, black & grey realizem, anime, traditional, japonski slog, ornamentika in tribal.',
};

/** Stable across locales so every page refers to the same person. */
function artistId(slug: string): string {
  return `${SITE_URL}${artistPath(slug)}#person`;
}

function graph(nodes: Array<JsonLdNode>): JsonLdGraph {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

function personNode(artist: Artist, locale: Locale): JsonLdNode {
  return {
    '@type': 'Person',
    '@id': artistId(artist.slug),
    name: artist.name,
    alternateName: artist.alias,
    jobTitle: 'Tattoo artist',
    knowsAbout: artist.specialties.map((style) => `${style} tattoo`),
    image: `${SITE_URL}${artist.picture}`,
    url: localizedUrl(locale, artistPath(artist.slug)),
    sameAs: [instagramUrl(artist.instagram)],
    worksFor: { '@id': STUDIO_ID },
  };
}

/** Site-wide graph: the studio, the website and the artists. Rendered in the layout. */
export function buildSiteGraph(
  locale: Locale,
  artists: Array<Artist>,
): JsonLdGraph {
  const styles = [...new Set(artists.flatMap((artist) => artist.specialties))];

  return graph([
    {
      '@type': 'TattooShop',
      '@id': STUDIO_ID,
      name: STUDIO_INFO.name,
      url: SITE_URL,
      logo: `${SITE_URL}/favicon.png`,
      image: `${SITE_URL}/og.png`,
      description: STUDIO_DESCRIPTIONS[locale],
      email: STUDIO_INFO.email,
      priceRange: '$$',
      address: {
        '@type': 'PostalAddress',
        streetAddress: STUDIO_INFO.street,
        addressLocality: STUDIO_INFO.locality,
        postalCode: STUDIO_INFO.postalCode,
        addressCountry: STUDIO_INFO.countryCode,
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: STUDIO_INFO.coordinates.lat,
        longitude: STUDIO_INFO.coordinates.lng,
      },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: STUDIO_INFO.hours.days,
        opens: STUDIO_INFO.hours.opens,
        closes: STUDIO_INFO.hours.closes,
      },
      sameAs: [STUDIO_INFO.social.instagram, STUDIO_INFO.social.facebook],
      hasMap: STUDIO_INFO.mapsLinks.google,
      areaServed: { '@type': 'City', name: STUDIO_INFO.locality },
      knowsLanguage: ['sl', 'en'],
      knowsAbout: styles.map((style) => `${style} tattoo`),
      currenciesAccepted: 'EUR',
      employee: artists.map((artist) => ({ '@id': artistId(artist.slug) })),
    },
    {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      url: SITE_URL,
      name: STUDIO_INFO.name,
      inLanguage: Object.values(LANGUAGE_TAGS),
      publisher: { '@id': STUDIO_ID },
    },
    ...artists.map((artist) => personNode(artist, locale)),
  ]);
}

type PageGraphInput = {
  locale: Locale;
  /** Locale-independent path, e.g. `/faq`. */
  path: string;
  title: string;
  description: string;
  type?: 'WebPage' | 'FAQPage' | 'ProfilePage';
  /** Extra properties for the page node, e.g. `mainEntity`. */
  extra?: JsonLdNode;
};

/** Per-page graph: the page itself plus its breadcrumb trail. */
export function buildPageGraph({
  locale,
  path,
  title,
  description,
  type = 'WebPage',
  extra = {},
}: PageGraphInput): JsonLdGraph {
  const url = localizedUrl(locale, path);
  const homeUrl = localizedUrl(locale, '/');
  const isHome = path === '/';

  const nodes: Array<JsonLdNode> = [
    {
      '@type': type,
      '@id': `${url}#webpage`,
      url,
      name: title,
      description,
      inLanguage: LANGUAGE_TAGS[locale],
      isPartOf: { '@id': WEBSITE_ID },
      about: { '@id': STUDIO_ID },
      ...(isHome ? {} : { breadcrumb: { '@id': `${url}#breadcrumb` } }),
      ...extra,
    },
  ];

  if (!isHome) {
    nodes.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: STUDIO_INFO.name,
          item: homeUrl,
        },
        { '@type': 'ListItem', position: 2, name: title, item: url },
      ],
    });
  }

  return graph(nodes);
}

function toPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** `mainEntity` for an FAQPage, built from the same data the page renders. */
export function faqMainEntity(sections: Array<FAQSection>): JsonLdNode {
  return {
    mainEntity: sections.flatMap((section) =>
      section.qa.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: toPlainText(
            item.note ? `${item.note} ${item.answer}` : item.answer,
          ),
        },
      })),
    ),
  };
}

/** `mainEntity` for an artist's ProfilePage. */
export function artistMainEntity(slug: string): JsonLdNode {
  return { mainEntity: { '@id': artistId(slug) } };
}
