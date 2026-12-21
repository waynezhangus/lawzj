/*
 * Lawyers write their profiles in Chinese and English only. English pages show
 * the English, falling back to Chinese where it is empty; every other page
 * (Chinese, Japanese, Korean) shows the Chinese.
 */

/** English content on /en pages, falling back to Chinese where it is empty. */
export function pick<T extends string | string[] | null>(lang: string, en: T, zh: T): T {
  const empty = en === null || en.length === 0;
  return lang === 'en' && !empty ? en : zh;
}

/** The name to lead with, and the other one to show beside it. */
export function profileNames(lang: string, p: { nameZh: string; nameEn: string }) {
  return lang === 'en'
    ? { name: p.nameEn, altName: p.nameZh }
    : { name: p.nameZh, altName: p.nameEn };
}

/**
 * lang attribute for profile text on pages in a language profiles aren't
 * written in (Japanese, Korean), which show the Chinese: marking it gives it
 * Chinese glyphs and pronunciation.
 */
export const profileTextLang = (lang: string) =>
  lang === 'zh' || lang === 'en' ? undefined : 'zh-CN';
