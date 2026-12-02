import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * The shared internal invitation code and the admin code live in the server's
 * .env (INVITE_CODE, ADMIN_CODE), never in this public repository.
 *
 * Letter case, spaces, dashes and full-width characters (from a Chinese input
 * method) are ignored, so "zjdl-7k4m" and "ＺＪＤＬ７Ｋ４Ｍ" both match "ZJDL7K4M".
 */
const normalize = (code: string) =>
  code
    .normalize('NFKC')
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '');

function matches(input: string, expected: string | undefined) {
  const want = normalize(expected ?? '');
  if (!want) return false; // not configured: nobody can use it
  const digest = (s: string) => createHash('sha256').update(s).digest();
  return timingSafeEqual(digest(normalize(input)), digest(want));
}

export const isInviteCode = (input: string) => matches(input, process.env.INVITE_CODE);
export const isAdminCode = (input: string) => matches(input, process.env.ADMIN_CODE);
