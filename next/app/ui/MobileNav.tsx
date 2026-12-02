'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUpRight, Phone, User } from './icons';
import { LANGUAGES, PHONE_HREF, switchLocalePath, type NavItem } from './navigation';
import { lockScroll, unlockScroll } from './scrollLock';
import WechatModal, { type WechatLabels } from './WechatModal';

interface MobileNavProps {
  items: NavItem[];
  lang: string;
  labels: { open: string; close: string; contact: string; account: string };
  wechat: WechatLabels;
  phone: string;
}

const stagger = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

export default function MobileNav({ items, lang, labels, wechat, phone }: MobileNavProps) {
  const pathname = usePathname();
  // Remember which page the menu was opened on, so navigating closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn !== null && openedOn === pathname;
  const close = () => setOpenedOn(null);

  useEffect(() => {
    if (!open) return;
    lockScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenedOn(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      unlockScroll();
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => (open ? close() : setOpenedOn(pathname))}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? labels.close : labels.open}
        className="relative grid size-10 place-items-center rounded-full text-white transition hover:bg-white/10 lg:hidden"
      >
        <span
          aria-hidden="true"
          className={`absolute h-[1.5px] w-5 rounded-full bg-current transition duration-300 ${
            open ? 'rotate-45' : '-translate-y-1'
          }`}
        />
        <span
          aria-hidden="true"
          className={`absolute h-[1.5px] w-5 rounded-full bg-current transition duration-300 ${
            open ? '-rotate-45' : 'translate-y-1'
          }`}
        />
      </button>

      {open &&
        createPortal(
          <div
            id="mobile-nav"
            className="anim-fade fixed inset-0 z-40 overflow-y-auto bg-ink pt-24 text-white [animation-duration:0.3s] lg:hidden"
          >
            <div
              aria-hidden="true"
              className="bg-grid pointer-events-none absolute inset-0 opacity-60"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-32 top-10 size-96 rounded-full bg-[radial-gradient(closest-side,rgb(29_88_140/0.5),transparent)]"
            />

            <nav className="relative mx-auto max-w-7xl px-6 pb-14">
              <ul className="divide-y divide-white/10 border-y border-white/10">
                {items.map((item, i) => (
                  <li key={item.href} className="anim-rise py-5" style={stagger(60 * i)}>
                    <Link
                      href={item.href}
                      onClick={close}
                      className="heading flex items-center justify-between text-3xl"
                    >
                      {item.label}
                      <ArrowUpRight className="size-5 text-brand-400" />
                    </Link>
                    {item.children && (
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {item.children.map(child => (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              onClick={close}
                              className="inline-block rounded-full border border-white/10 bg-white/3 px-3.5 py-1.5 text-sm text-brand-100/80 transition hover:border-white/25 hover:text-white"
                            >
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>

              <div className="anim-rise mt-10 flex flex-wrap gap-3" style={stagger(280)}>
                <WechatModal
                  buttonText={labels.contact}
                  labels={wechat}
                  buttonClassName="rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-900"
                />
                <a
                  href={PHONE_HREF}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm text-white"
                >
                  <Phone className="size-4 text-brand-300" />
                  {phone}
                </a>
                <Link
                  href={`/${lang}/account`}
                  onClick={close}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm text-white"
                >
                  <User className="size-4 text-brand-300" />
                  {labels.account}
                </Link>
              </div>

              <div className="anim-rise mt-8 flex gap-2" style={stagger(340)}>
                {LANGUAGES.map(language => (
                  <Link
                    key={language.code}
                    href={switchLocalePath(pathname, language.code)}
                    lang={language.code}
                    onClick={close}
                    aria-current={language.code === lang ? 'true' : undefined}
                    className={`rounded-full px-4 py-2 text-sm transition ${
                      language.code === lang
                        ? 'bg-brand-300/15 text-white ring-1 ring-brand-300/40'
                        : 'text-brand-100/70 hover:text-white'
                    }`}
                  >
                    {language.label}
                  </Link>
                ))}
              </div>
            </nav>
          </div>,
          document.body
        )}
    </>
  );
}
