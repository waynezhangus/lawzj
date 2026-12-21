import Link from 'next/link';
import { Dictionary } from '@/app/dictionaries/dictionaries';
import BrandMark from './BrandMark';
import HeaderShell from './HeaderShell';
import { ChevronDown, Search, User } from './icons';
import LanguageSwitcher from './LanguageSwitcher';
import MobileNav from './MobileNav';
import { getNavItems } from './navigation';
import WechatModal from './WechatModal';

interface HeaderProps {
  dict: Dictionary;
  lang: string;
}

const navLink =
  'relative whitespace-nowrap py-1 transition hover:text-white after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-brand-300 after:transition-transform after:duration-300 hover:after:scale-x-100';

export default function Header({ dict, lang }: HeaderProps) {
  const items = getNavItems(lang, dict.header.nav);

  return (
    <HeaderShell>
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-5 sm:gap-6 transition-[height] duration-300 group-data-scrolled/header:h-16 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href={`/${lang}`} className="group flex min-w-0 items-center gap-3">
          <BrandMark className="size-9 shrink-0 transition-transform duration-700 ease-out group-hover:rotate-90" />
          <span className="flex min-w-0 flex-col">
            {/* The registered Chinese name, in every language. */}
            <span
              lang="zh-CN"
              className="truncate font-sans text-[15px] font-semibold text-white sm:text-base sm:tracking-wide"
            >
              {dict.header.logoTitle}
            </span>
            <span className="truncate text-[10px] uppercase tracking-[0.08em] text-brand-300/80 sm:tracking-[0.18em]">
              {dict.header.logoSubtitle}
            </span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden h-full items-center gap-6 text-sm text-brand-100/80 lg:flex xl:gap-8">
          {items.map(item =>
            item.children ? (
              <div key={item.href} className="group relative flex h-full items-center">
                <Link href={item.href} className={`${navLink} flex items-center gap-1`}>
                  {item.label}
                  <ChevronDown className="size-3.5 opacity-60 transition duration-300 group-hover:rotate-180" />
                </Link>
                <div className="invisible absolute left-1/2 top-full w-56 -translate-x-1/2 translate-y-1 pt-1 opacity-0 transition duration-200 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                  <div className="rounded-2xl border border-white/10 bg-brand-950 p-1.5 shadow-2xl shadow-black/40">
                    {item.children.map(child => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className="block rounded-xl px-4 py-2.5 text-brand-100/80 transition hover:bg-white/5 hover:text-white"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link key={item.href} href={item.href} className={navLink}>
                {item.label}
              </Link>
            )
          )}
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            aria-label={dict.header.search}
            className="hidden size-9 place-items-center rounded-full text-brand-100/80 transition hover:bg-white/5 hover:text-white sm:grid"
          >
            <Search className="size-4.5" />
          </button>
          <LanguageSwitcher currentLang={lang} label={dict.header.language} />
          {/* Static link (no cookie read) so pages stay prerendered; /account
              redirects to sign-in when needed. */}
          <Link
            href={`/${lang}/account`}
            aria-label={dict.header.account}
            title={dict.header.account}
            className="hidden size-9 place-items-center rounded-full text-brand-100/80 transition hover:bg-white/5 hover:text-white sm:grid"
          >
            <User className="size-4.5" />
          </Link>
          <WechatModal
            buttonText={dict.header.contact}
            labels={dict.wechat}
            buttonClassName="ml-2 hidden rounded-full bg-white px-5 py-2 text-sm font-semibold text-brand-900 shadow-[0_8px_30px_-10px_rgb(175_206_221/0.6)] transition hover:bg-brand-100 lg:inline-flex"
          />
          <MobileNav
            items={items}
            lang={lang}
            labels={{
              open: dict.header.openMenu,
              close: dict.header.closeMenu,
              contact: dict.header.contact,
              account: dict.header.account,
            }}
            wechat={dict.wechat}
            phone={dict.footer.address.phone}
          />
        </div>
      </div>
    </HeaderShell>
  );
}
