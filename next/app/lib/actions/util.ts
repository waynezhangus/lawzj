import 'server-only';
import { hasLocale, type Locale } from '@/app/dictionaries/dictionaries';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const field = (form: FormData, name: string) => String(form.get(name) ?? '').trim();

/** The page language, sent by every form as a hidden "lang" field. */
export function formLang(form: FormData): Locale {
  const lang = field(form, 'lang');
  return hasLocale(lang) ? lang : 'zh';
}

/** Postgres unique_violation, e.g. two sign-ups with the same email at once. */
export function isUniqueViolation(error: unknown) {
  const code = (e: unknown) =>
    typeof e === 'object' && e !== null && 'code' in e ? (e as { code: unknown }).code : undefined;
  const cause = error instanceof Error ? error.cause : undefined;
  return code(error) === '23505' || code(cause) === '23505';
}

/** Only same-site paths, so ?next= can't send people to another website. */
export function safeReturnPath(value: string, lang: Locale) {
  return /^\/(zh|en|ja|ko)(\/[\w\-/]*)?$/.test(value) ? value : `/${lang}/account`;
}
