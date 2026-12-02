import 'server-only';
import { headers } from 'next/headers';

/**
 * Counts failed attempts (wrong password, wrong code) per key, in memory.
 * Enough for a single app container; counts reset when it restarts.
 */
const failures = new Map<string, { count: number; resetAt: number }>();

export function tooManyFailures(key: string, limit: number) {
  const entry = failures.get(key);
  if (!entry || entry.resetAt < Date.now()) return false;
  return entry.count >= limit;
}

export function noteFailure(key: string, windowMinutes: number) {
  const now = Date.now();
  const entry = failures.get(key);
  if (!entry || entry.resetAt < now) {
    failures.set(key, { count: 1, resetAt: now + windowMinutes * 60_000 });
  } else {
    entry.count++;
  }
  if (failures.size > 10_000) {
    for (const [k, v] of failures) if (v.resetAt < now) failures.delete(k);
  }
}

export function clearFailures(key: string) {
  failures.delete(key);
}

/** Visitor IP as reported by Caddy (which overwrites any client-supplied value). */
export async function clientIp() {
  const forwarded = (await headers()).get('x-forwarded-for');
  return forwarded?.split(',').at(-1)?.trim() || 'local';
}
