'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/routing';
import { NAV_LINKS, STUDIO_INFO } from '@/lib/constants';
import { LocaleSwitcher } from './locale-switcher';

export function SiteNav() {
  const t = useTranslations();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.documentElement.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header className="site-nav">
        <div className="flex items-center justify-between px-5 py-3 md:px-9 md:py-5">
          <Link
            href="/"
            aria-label={STUDIO_INFO.name}
            onClick={() => setOpen(false)}
            className="font-display text-[1.45rem] leading-none"
          >
            Tinta
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={pathname === link.href ? 'page' : undefined}
                className="nav-link"
              >
                {t(link.labelKey)}
              </Link>
            ))}
            <LocaleSwitcher />
          </nav>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
            className="min-h-11 min-w-20 border border-foreground/35 bg-black/50 px-4 backdrop-blur-md md:hidden"
          >
            {open ? t('nav.close') : t('nav.menu')}
          </button>
        </div>
      </header>

      <div
        id="site-menu"
        className="menu-sheet md:hidden"
        data-open={open ? '' : undefined}
        inert={!open}
      >
        <nav className="flex h-full flex-col justify-end px-5 pb-10 pt-24">
          {NAV_LINKS.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
              onClick={() => setOpen(false)}
              className="menu-item font-display py-1 text-[clamp(2.2rem,10.5vw,3.4rem)] leading-[1.15] aria-[current=page]:text-stencil"
              style={{ '--i': index } as React.CSSProperties}
            >
              <span>{t(link.labelKey)}</span>
            </Link>
          ))}
          <div className="mt-8 flex items-center justify-between gap-4 text-[0.95rem] text-muted-foreground">
            <span>
              {STUDIO_INFO.street}, {STUDIO_INFO.locality}
            </span>
            <LocaleSwitcher />
          </div>
        </nav>
      </div>
    </>
  );
}
