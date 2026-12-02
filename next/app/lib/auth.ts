import 'server-only';
import { createHash, randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import { and, eq, gt, isNull, lt, ne } from 'drizzle-orm';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { db } from '@/app/db/drizzle';
import { sessions, users } from '@/app/db/schema';

// ---------------------------------------------------------------------------
// Passwords: scrypt from node:crypto, no extra dependency.
// Stored as "scrypt$N=16384,r=8,p=1$<salt>$<hash>" so the cost can be raised
// later without breaking existing hashes.
// ---------------------------------------------------------------------------

const SCRYPT = { N: 16384, r: 8, p: 1 };
const KEY_LENGTH = 32;

function deriveKey(password: string, salt: Buffer, options: ScryptOptions) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize('NFKC'), salt, KEY_LENGTH, options, (error, key) =>
      error ? reject(error) : resolve(key)
    )
  );
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt, SCRYPT);
  const params = `N=${SCRYPT.N},r=${SCRYPT.r},p=${SCRYPT.p}`;
  return `scrypt$${params}$${salt.toString('base64')}$${key.toString('base64')}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, params, salt, hash] = stored.split('$');
  if (scheme !== 'scrypt' || !params || !salt || !hash) return false;
  const p = Object.fromEntries(
    params
      .split(',')
      .map(kv => kv.split('='))
      .map(([k, v]) => [k, Number(v)])
  );
  const expected = Buffer.from(hash, 'base64');
  const key = await deriveKey(password, Buffer.from(salt, 'base64'), { N: p.N, r: p.r, p: p.p });
  return key.length === expected.length && timingSafeEqual(key, expected);
}

/** Used when the email is unknown, so a wrong email takes as long as a wrong password. */
const DUMMY_HASH = hashPassword('not-a-real-password');
export async function burnPasswordCheck(password: string) {
  await verifyPassword(password, await DUMMY_HASH);
}

/** Readable random password for admin resets, e.g. "k7qm-x2pd-9rwt". */
export function generateTempPassword() {
  const alphabet = 'abcdefghjkmnpqrstuvwxyz23456789';
  const bytes = randomBytes(12);
  const chars = Array.from(bytes, b => alphabet[b % alphabet.length]);
  return [0, 4, 8].map(i => chars.slice(i, i + 4).join('')).join('-');
}

// ---------------------------------------------------------------------------
// Sessions: random token in an httpOnly cookie, SHA-256 of it in the database.
// ---------------------------------------------------------------------------

const SESSION_COOKIE = 'session';
const SESSION_DAYS = 30;

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export async function startSession(userId: number) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await db.insert(sessions).values({ id: sha256(token), userId, expiresAt });
  // Housekeeping: expired sessions are useless; drop them now and then.
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(sessions).where(eq(sessions.id, sha256(token)));
  store.delete(SESSION_COOKIE);
}

/** Signs the user out on every other browser (after a password change). */
export async function endOtherSessions(userId: number) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const current = token ? sha256(token) : '';
  await db.delete(sessions).where(and(eq(sessions.userId, userId), ne(sessions.id, current)));
}

/** Signs the user out everywhere (after an admin resets their password). */
export async function endAllSessions(userId: number) {
  await db.delete(sessions).where(eq(sessions.userId, userId));
}

/** The signed-in user, or null. Cached for the rest of the request. */
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [user] = await db
    .select({ id: users.id, email: users.email, name: users.name, role: users.role })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(
      and(
        eq(sessions.id, sha256(token)),
        gt(sessions.expiresAt, new Date()),
        isNull(users.disabledAt)
      )
    );
  return user ?? null;
});

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;
export type Role = CurrentUser['role'];

export const isStaff = (role: Role) => role === 'lawyer' || role === 'admin';

/** For pages: the signed-in user, or a redirect to the sign-in page. */
export async function requireUser(lang: string, returnTo: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/${lang}/signin?next=${encodeURIComponent(returnTo)}`);
  return user;
}

/** For pages: the signed-in user if they have one of `roles`, else back to their account. */
export async function requireRole(lang: string, returnTo: string, roles: Role[]) {
  const user = await requireUser(lang, returnTo);
  if (!roles.includes(user.role)) redirect(`/${lang}/account`);
  return user;
}
