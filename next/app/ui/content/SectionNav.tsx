import Link from 'next/link';
import type { Dictionary } from '@/app/dictionaries/dictionaries';
import { getNavSection, type NavSection } from '@/app/ui/navigation';

interface SectionNavProps {
  dict: Dictionary;
  lang: string;
  section: NavSection;
  /** href of the page being shown. */
  current: string;
}

/** Pills linking a section's overview and its sub-pages, for the page hero. */
export default function SectionNav({ dict, lang, section, current }: SectionNavProps) {
  const item = getNavSection(lang, dict.header.nav, section);
  // About has no separate overview: its first sub-page is the section's main page.
  const hasOverview = item.children.every(child => child.href !== item.href);
  const links = hasOverview
    ? [{ href: item.href, label: dict.pages.overview }, ...item.children]
    : item.children;

  return (
    <nav
      aria-label={item.label}
      className="-mx-6 overflow-x-auto px-6 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {links.map(link => {
          const active = link.href === current;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`inline-block whitespace-nowrap rounded-full border px-4 py-2 text-sm transition ${
                  active
                    ? 'border-white bg-white font-medium text-brand-900'
                    : 'border-white/15 bg-white/5 text-brand-100/80 hover:border-white/30 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
