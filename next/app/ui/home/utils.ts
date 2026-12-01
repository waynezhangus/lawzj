import type { CSSProperties } from 'react';
import type { Dictionary } from '@/app/dictionaries/dictionaries';

export type Home = Dictionary['home'];

/** Inline stagger delay read by .anim-* classes and [data-reveal]. */
export const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

export const pad = (n: number) => String(n).padStart(2, '0');

/** Per-discipline colours (legal, financial, tax) on dark and light backgrounds. */
export const LENS_ON_DARK = ['#dfeef6', '#79a3b9', '#3a78b0'];
export const LENS_ON_LIGHT = ['#153154', '#1d588c', '#79a3b9'];
