'use client';

import { useSyncExternalStore, type ReactNode } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('scroll', onChange, { passive: true });
  return () => window.removeEventListener('scroll', onChange);
};
const getScrolled = () => window.scrollY > 12;
const getServerScrolled = () => false;

/** Sticky glass header that tightens once the page is scrolled (`data-scrolled`). */
export default function HeaderShell({ children }: { children: ReactNode }) {
  const scrolled = useSyncExternalStore(subscribe, getScrolled, getServerScrolled);

  return (
    <header
      data-scrolled={scrolled ? '' : undefined}
      className="group/header sticky top-0 z-50 w-full border-b border-white/5 bg-ink/70 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-300 data-scrolled:border-white/10 data-scrolled:bg-ink/92 data-scrolled:shadow-[0_12px_40px_-24px_rgb(0_0_0/0.8)]"
    >
      {children}
    </header>
  );
}
