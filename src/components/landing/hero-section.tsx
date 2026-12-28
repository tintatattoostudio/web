import { useTranslations } from 'next-intl';
import { STUDIO_INFO } from '@/lib/constants';

export function HeroSection() {
  const t = useTranslations('landing.hero');
  const [first, ...rest] = STUDIO_INFO.name.split(' ');

  return (
    // `data-hero` tells the backdrop to show the artwork at full strength here.
    <div data-hero className="wrap flex min-h-svh flex-col justify-end pb-14">
      <h1 className="font-display text-[clamp(2.5rem,9.6vw,8.5rem)] leading-[0.98] tracking-[-0.03em]">
        <span className="title-mask">
          <span>{first}</span>
        </span>{' '}
        <span className="title-mask">
          <span>{rest.join(' ')}</span>
        </span>
      </h1>
      <p
        className="page-in mt-4 text-[1.05rem] text-muted-foreground"
        style={{ animationDelay: '0.45s' }}
      >
        {t('subtitle')}
      </p>
    </div>
  );
}
