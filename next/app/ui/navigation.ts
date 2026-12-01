import type { Dictionary } from '@/app/dictionaries/dictionaries';

export const LANGUAGES = [
  { code: 'zh', label: '中文', short: '中' },
  { code: 'en', label: 'English', short: 'EN' },
] as const;

/** International dialling form of +86 (0411) 8599-0800 (the trunk 0 is dropped). */
export const PHONE_HREF = 'tel:+8641185990800';

export type NavLink = { href: string; label: string };
export type NavItem = NavLink & { children?: NavLink[] };

export function getNavItems(lang: string, nav: Dictionary['header']['nav']): NavItem[] {
  return [
    {
      href: `/${lang}/about`,
      label: nav.about,
      children: [
        { href: `/${lang}/about/headquarters`, label: nav.aboutHeadquarters },
        { href: `/${lang}/about/dalian`, label: nav.aboutDalian },
        { href: `/${lang}/about/locations`, label: nav.aboutLocations },
        { href: `/${lang}/about/clients`, label: nav.aboutClients },
        { href: `/${lang}/about/qualifications`, label: nav.aboutQualifications },
      ],
    },
    { href: `/${lang}/professionals`, label: nav.professionals },
    {
      href: `/${lang}/expertise`,
      label: nav.expertise,
      children: [
        { href: `/${lang}/expertise/practices`, label: nav.expertisePractices },
        { href: `/${lang}/expertise/sectors`, label: nav.expertiseSectors },
        { href: `/${lang}/expertise/services`, label: nav.expertiseServices },
      ],
    },
    { href: `/${lang}/news`, label: nav.news },
  ];
}

/** Replaces the locale segment of a path, e.g. /zh/about -> /en/about. */
export function switchLocalePath(pathname: string | null, locale: string) {
  if (!pathname) return `/${locale}`;
  const segments = pathname.split('/');
  segments[1] = locale;
  return segments.join('/');
}
