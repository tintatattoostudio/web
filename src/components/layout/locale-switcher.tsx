'use client';

import { useLocale, useTranslations } from 'next-intl';
import { routing, useRouter, usePathname } from '@/i18n/routing';
import { cn } from '@/lib/utils';

export function LocaleSwitcher() {
  const t = useTranslations('common');
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = (newLocale: (typeof routing.locales)[number]) => {
    localStorage.setItem('preferred-locale', newLocale);
    router.replace(pathname, { locale: newLocale });
  };

  return (
    <div
      role="group"
      aria-label={t('switchLanguage')}
      className="flex items-center text-[0.9rem]"
    >
      {routing.locales.map((code, index) => (
        <span key={code} className="flex items-center">
          {index > 0 && (
            <span aria-hidden="true" className="px-1 text-muted-foreground">
              /
            </span>
          )}
          <button
            type="button"
            lang={code}
            aria-pressed={code === locale}
            onClick={() => switchLocale(code)}
            className={cn(
              'min-h-11 px-1.5 uppercase transition-colors hover:text-stencil',
              code === locale ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            {code}
          </button>
        </span>
      ))}
    </div>
  );
}
