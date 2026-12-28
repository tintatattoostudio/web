import { cn } from '@/lib/utils';

type PageTitleProps = {
  children: React.ReactNode;
  className?: string;
};

/** Page `h1` in the display face; the text rises out of a clipped line on load. */
export function PageTitle({ children, className }: PageTitleProps) {
  return (
    <h1
      className={cn(
        'font-display text-[clamp(2.4rem,7vw,5.25rem)] leading-[1.04] tracking-[-0.03em] text-balance [overflow-wrap:anywhere]',
        className,
      )}
    >
      <span className="title-mask">
        <span>{children}</span>
      </span>
    </h1>
  );
}
