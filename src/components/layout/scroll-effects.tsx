'use client';

import { useEffect } from 'react';
import { usePathname } from '@/i18n/routing';

/** Past this share of the first screen the artwork dims and the nav gets a backing. */
const SCROLLED_AT = 0.3;
/** An element reveals once its top edge is this far up the viewport. */
const REVEAL_AT = 0.9;

/**
 * Drives everything scroll-linked from one listener:
 * - `--scroll` / `--progress` on <html> (artwork drift, progress bar)
 * - `data-scrolled` on <html> (artwork dimming, nav backing)
 * - `[data-reveal]` elements: those still below the fold are armed (hidden)
 *   and revealed once when they scroll in. Anything already on screen is left
 *   alone, so server-rendered content never flashes or depends on JS.
 */
export function ScrollEffects() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    let pending: Array<HTMLElement> = [];
    let frame = 0;

    const arm = () => {
      if (reduceMotion) return;
      const candidates = document.querySelectorAll<HTMLElement>(
        '[data-reveal]:not([data-armed])',
      );
      for (const element of candidates) {
        if (element.getBoundingClientRect().top > window.innerHeight) {
          element.dataset.armed = '';
          pending.push(element);
        }
      }
    };

    const update = () => {
      frame = 0;
      const scroll = window.scrollY;
      const max = root.scrollHeight - window.innerHeight;
      root.style.setProperty('--scroll', String(Math.round(scroll)));
      root.style.setProperty(
        '--progress',
        max > 0 ? (scroll / max).toFixed(4) : '0',
      );
      root.toggleAttribute(
        'data-scrolled',
        scroll > window.innerHeight * SCROLLED_AT,
      );

      if (pending.length > 0) {
        const line = window.innerHeight * REVEAL_AT;
        pending = pending.filter((element) => {
          if (!element.isConnected) return false;
          if (element.getBoundingClientRect().top < line) {
            element.dataset.in = '';
            return false;
          }
          return true;
        });
      }
    };

    const schedule = () => {
      if (frame === 0) frame = requestAnimationFrame(update);
    };

    arm();
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame !== 0) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return (
    <>
      <div className="art" aria-hidden="true">
        <div className="art-ink" />
      </div>
      <div className="scroll-progress" aria-hidden="true" />
    </>
  );
}
