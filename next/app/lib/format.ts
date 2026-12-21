/** Fills "{date}"-style placeholders in dictionary strings. */
export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

const DATE_LOCALES: Record<string, string> = { zh: 'zh-CN', en: 'en-GB', ja: 'ja-JP', ko: 'ko-KR' };

/** Dates in Dalian time, whatever timezone the server runs in. */
export function formatDate(date: Date, lang: string, withTime = false) {
  return new Intl.DateTimeFormat(DATE_LOCALES[lang] ?? 'zh-CN', {
    dateStyle: 'medium',
    timeStyle: withTime ? 'short' : undefined,
    timeZone: 'Asia/Shanghai',
  }).format(date);
}

/** Practice areas as one editable line: "公司法、合同法" or "Corporate, Contracts". */
export const joinList = (items: string[], lang: 'zh' | 'en') =>
  items.join(lang === 'zh' ? '、' : ', ');
