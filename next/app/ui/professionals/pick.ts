/** English content on /en pages, falling back to Chinese where it is empty. */
export function pick<T extends string | string[] | null>(lang: string, en: T, zh: T): T {
  const empty = en === null || en.length === 0;
  return lang === 'en' && !empty ? en : zh;
}
