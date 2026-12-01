'use client';

import { useEffect } from 'react';

/**
 * Page-wide progressive enhancement, driven by data attributes so sections
 * can stay server components:
 * - [data-reveal]: fades up as it scrolls into view.
 * - [data-pause-offscreen]: CSS loops inside pause while off screen.
 * - [data-spotlight]: exposes the pointer position as --mx / --my.
 */
export default function PageEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const cleanups: Array<() => void> = [];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!reduceMotion) {
      const observer = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        },
        { rootMargin: '0px 0px -8% 0px' }
      );
      // Anything already on screen is shown immediately, so arming the
      // hidden state never makes visible content blink.
      const fold = window.innerHeight * 0.92;
      for (const el of document.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in)')) {
        const rect = el.getBoundingClientRect();
        if (rect.top < fold && rect.bottom > 0) el.classList.add('is-in');
        else observer.observe(el);
      }
      root.classList.add('reveal-armed');
      cleanups.push(() => {
        observer.disconnect();
        root.classList.remove('reveal-armed');
      });
    }

    const pausables = document.querySelectorAll<HTMLElement>('[data-pause-offscreen]');
    if (pausables.length) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          entry.target.toggleAttribute('data-offscreen', !entry.isIntersecting);
        }
      });
      pausables.forEach(el => observer.observe(el));
      cleanups.push(() => observer.disconnect());
    }

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      let frame = 0;
      let last: PointerEvent | null = null;
      const update = () => {
        frame = 0;
        if (!last || !(last.target instanceof Element)) return;
        const target = last.target.closest<HTMLElement>('[data-spotlight]');
        if (!target) return;
        const rect = target.getBoundingClientRect();
        target.style.setProperty('--mx', `${last.clientX - rect.left}px`);
        target.style.setProperty('--my', `${last.clientY - rect.top}px`);
      };
      const onPointerMove = (e: PointerEvent) => {
        last = e;
        if (!frame) frame = requestAnimationFrame(update);
      };
      document.addEventListener('pointermove', onPointerMove, { passive: true });
      cleanups.push(() => {
        document.removeEventListener('pointermove', onPointerMove);
        cancelAnimationFrame(frame);
      });
    }

    return () => cleanups.forEach(cleanup => cleanup());
  }, []);

  return null;
}
