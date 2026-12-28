import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware({
  ...routing,
  localeDetection: false,
});

export const config = {
  // API and media routes are not localised and must not be rewritten.
  matcher: ['/', '/(en|sl)/:path*', '/((?!api|media|_next|_vercel|.*\\..*).*)'],
};
