'use client';

import { STUDIO_INFO } from '@/lib/constants';
import { Map, MapMarker, MarkerContent } from '@/components/ui/map';
import { useTranslations } from 'next-intl';
import Link from 'next/link';

export function Footer() {
  const t = useTranslations('footer');
  const { lat, lng } = STUDIO_INFO.coordinates;

  return (
    <footer className="relative z-10 w-full border-t border-border bg-black/75 backdrop-blur-sm">
      <div className="wrap py-14 md:py-20">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:gap-16">
          {/* Studio Info */}
          <div>
            <h3 className="font-display mb-5 text-[1.6rem] leading-tight">
              {STUDIO_INFO.name}
            </h3>
            <p className="text-[0.95rem] text-muted-foreground whitespace-pre-line">
              {STUDIO_INFO.street}
              <br />
              {STUDIO_INFO.city}
              <br />
              {STUDIO_INFO.country}
            </p>

            <p className="pt-5 text-[0.95rem] text-muted-foreground">
              <span className="font-medium text-foreground">{t('hours')}</span>
              <br />
              {t('hoursValue')}
              <br />
              {t('hoursNote')}
            </p>

            <p className="pt-5 text-[0.95rem]">
              <a
                className="ink-link inline-flex min-h-11 items-center break-all"
                href={`mailto:${STUDIO_INFO.email}`}
              >
                {STUDIO_INFO.email}
              </a>
            </p>

            <div className="flex flex-row gap-5 text-[0.95rem]">
              <a
                href={STUDIO_INFO.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="ink-link inline-flex min-h-11 min-w-8 items-center"
              >
                fb
              </a>
              <a
                href={STUDIO_INFO.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="ink-link inline-flex min-h-11 min-w-8 items-center"
              >
                ig
              </a>
            </div>
          </div>

          {/* Map */}
          <div>
            <h3 className="font-display mb-5 text-[1.6rem] leading-tight">
              {t('location')}
            </h3>
            <div className="relative h-[340px] w-full overflow-hidden border border-border md:h-[400px]">
              <Map
                center={[lng, lat]}
                zoom={15}
                attributionControl={{ compact: true }}
              >
                <MapMarker longitude={lng} latitude={lat}>
                  <MarkerContent>
                    <div
                      className="size-4 rounded-full bg-stencil"
                      style={{
                        boxShadow: '0 0 0 0 var(--stencil)',
                        animation: 'pin-pulse 2.2s infinite',
                      }}
                    />
                  </MarkerContent>
                </MapMarker>
              </Map>

              {/* Custom Overlay with Address */}
              <div className="absolute top-2 right-2 max-w-[210px] border border-border bg-black/85 p-3 text-xs backdrop-blur-sm">
                <p className="mb-1 font-medium">{STUDIO_INFO.name}</p>
                <p className="mb-2 text-[11px] text-muted-foreground">
                  {STUDIO_INFO.street}
                  <br />
                  {STUDIO_INFO.city}
                  <br />
                  {STUDIO_INFO.country}
                </p>

                <div className="flex items-center gap-2">
                  <a
                    href={STUDIO_INFO.mapsLinks.google}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ink-link inline-flex min-h-8 items-center"
                  >
                    {t('google')}
                  </a>
                  <span className="text-muted-foreground">|</span>
                  <a
                    href={STUDIO_INFO.mapsLinks.apple}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ink-link inline-flex min-h-8 items-center"
                  >
                    {t('apple')}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-14 border-t border-border pt-8 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} {STUDIO_INFO.name}. {t('allRightsReserved')}.</p>
          <p className="text-[11px]">Made with {"<3"} by <Link className="underline" href="https://aiken.si" target="_blank">Aiken</Link></p>
        </div>
      </div>
    </footer>
  );
}
