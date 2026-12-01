'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from './icons';
import { LANGUAGES, switchLocalePath } from './navigation';

export default function LanguageSwitcher({
  currentLang,
  label,
}: {
  currentLang: string;
  label: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setIsOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const current = LANGUAGES.find(l => l.code === currentLang) ?? LANGUAGES[0];

  const switchLanguage = (code: string) => {
    setIsOpen(false);
    if (code !== currentLang) router.push(switchLocalePath(pathname, code));
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(open => !open)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={`${label}: ${current.label}`}
        className="flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm text-brand-100/80 transition hover:bg-white/5 hover:text-white sm:px-2.5"
      >
        <Globe className="size-4" />
        <span className="hidden sm:inline">{current.label}</span>
        <span className="sm:hidden">{current.short}</span>
        <ChevronDown
          className={`hidden size-3.5 transition duration-300 sm:block ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="anim-modal absolute right-0 z-50 mt-3 w-40 rounded-2xl border border-white/10 bg-brand-950 p-1.5 shadow-2xl shadow-black/40 [animation-duration:0.25s]"
        >
          {LANGUAGES.map(lang => {
            const active = lang.code === currentLang;
            return (
              <button
                key={lang.code}
                type="button"
                role="menuitem"
                lang={lang.code}
                onClick={() => switchLanguage(lang.code)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition hover:bg-white/5 ${
                  active ? 'text-white' : 'text-brand-100/70 hover:text-white'
                }`}
              >
                {lang.label}
                {active && <Check className="size-4 text-brand-300" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
