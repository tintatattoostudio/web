import { STUDIO_INFO } from './constants';
import { SITE_URL, type Locale } from './seo';

export function generateStructuredData(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TattooShop',
    '@id': `${SITE_URL}/#studio`,
    name: STUDIO_INFO.name,
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.png`,
    image: `${SITE_URL}/og.png`,
    description:
      locale === 'en'
        ? 'Tattoo studio in the centre of Ljubljana, Slovenia. Four artists covering fineline, black & grey realism, anime, traditional, Japanese, ornamental and tribal tattoos.'
        : 'Tattoo studio v centru Ljubljane. Štirje tetoverji: fineline, black & grey realizem, anime, traditional, japonski slog, ornamentika in tribal.',
    email: 'tattoostudio.tinta@gmail.com',
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: STUDIO_INFO.street,
      addressLocality: 'Ljubljana',
      postalCode: '1000',
      addressCountry: 'SI',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: STUDIO_INFO.coordinates.lat,
      longitude: STUDIO_INFO.coordinates.lng,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '10:00',
      closes: '18:00',
    },
    sameAs: [STUDIO_INFO.social.instagram, STUDIO_INFO.social.facebook],
    hasMap: STUDIO_INFO.mapsLinks.google,
    areaServed: {
      '@type': 'City',
      name: 'Ljubljana',
    },
    knowsLanguage: ['English', 'Slovenian'],
    paymentAccepted: 'Cash, Card',
    currenciesAccepted: 'EUR',
  };
}
