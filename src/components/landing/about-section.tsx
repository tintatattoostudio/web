import { useTranslations } from 'next-intl';

export function AboutSection() {
  const t = useTranslations('landing.about');

  return (
    <section className="wrap split pt-[clamp(3.5rem,9vw,6rem)]">
      <div className="ink-rule" data-reveal="rule" />
      <p className="split-title is-large" data-reveal>
        {t('title')}
      </p>
      <p className="prose-ink text-[1.08rem]" data-reveal>
        {t('content')}
      </p>
    </section>
  );
}
