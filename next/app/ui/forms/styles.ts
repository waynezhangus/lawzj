/** Shared Tailwind classes for the account, admin and sign-in forms. */

// font-sans on inputs (not just inherited): a field marked lang="zh-CN" then
// gets Chinese glyphs on the Japanese and Korean pages.

export const inputClass =
  'block w-full rounded-xl border border-brand-200 bg-white px-4 py-2.5 font-sans text-[15px] text-brand-950 shadow-xs transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 focus-visible:outline-none aria-invalid:border-red-400 aria-invalid:focus:ring-red-100';

export const labelClass = 'block text-sm font-medium text-brand-950';

export const hintClass = 'mt-1.5 text-xs leading-5 text-slate-500';

export const errorClass = 'mt-1.5 text-xs font-medium text-red-600';

export const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-full bg-brand-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800 disabled:cursor-wait disabled:opacity-60';

export const secondaryButton =
  'inline-flex items-center justify-center gap-2 rounded-full border border-brand-200 bg-white px-5 py-2.5 text-sm font-medium text-brand-900 transition hover:border-brand-400 hover:bg-brand-50 disabled:cursor-wait disabled:opacity-60';

export const dangerButton =
  'inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-white px-5 py-2.5 text-sm font-medium text-red-700 transition hover:border-red-300 hover:bg-red-50 disabled:cursor-wait disabled:opacity-60';

export const cardClass =
  'rounded-3xl border border-brand-100 bg-white p-6 shadow-[0_24px_60px_-36px_rgb(21_49_84/0.35)] sm:p-8';

export const linkClass =
  'font-medium text-brand-700 underline decoration-brand-200 underline-offset-4 transition hover:decoration-brand-700';
