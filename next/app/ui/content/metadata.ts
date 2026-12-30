import type { Metadata } from 'next';
import { getDictionary, hasLocale, type Dictionary } from '@/app/dictionaries/dictionaries';

/**
 * Tab title for an inner page. Placeholder ("under construction") pages are
 * kept out of search results until their content is written; when removing
 * `placeholder` from a page, also add it to app/sitemap.ts.
 */
export async function pageMetadata(
  lang: string,
  title: (dict: Dictionary) => string,
  { placeholder = false } = {}
): Promise<Metadata> {
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: `${title(dict)} | ${dict.header.logoTitle}`,
    ...(placeholder && { robots: { index: false } }),
  };
}
