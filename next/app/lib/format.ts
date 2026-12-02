/** Fills "{date}"-style placeholders in dictionary strings. */
export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

/** Dates in Dalian time, whatever timezone the server runs in. */
export function formatDate(date: Date, lang: string, withTime = false) {
  return new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: withTime ? 'short' : undefined,
    timeZone: 'Asia/Shanghai',
  }).format(date);
}

/** Practice areas as one editable line: "公司法、合同法" or "Corporate, Contracts". */
export const joinList = (items: string[], lang: 'zh' | 'en') =>
  items.join(lang === 'zh' ? '、' : ', ');
