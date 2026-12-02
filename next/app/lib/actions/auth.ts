'use server';

import { eq, sql } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db } from '@/app/db/drizzle';
import { users } from '@/app/db/schema';
import {
  burnPasswordCheck,
  endSession,
  hashPassword,
  startSession,
  verifyPassword,
} from '@/app/lib/auth';
import { isInviteCode } from '@/app/lib/codes';
import type { FormState } from '@/app/lib/form-state';
import { clearFailures, clientIp, noteFailure, tooManyFailures } from '@/app/lib/rate-limit';
import { EMAIL_RE, field, formLang, isUniqueViolation, safeReturnPath } from './util';

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const lang = formLang(form);
  const name = field(form, 'name');
  const email = field(form, 'email').toLowerCase();
  const password = String(form.get('password') ?? '');
  const internal = form.get('internal') === 'on';
  const ip = await clientIp();

  // Generous, but stops a script from creating thousands of accounts.
  if (tooManyFailures(`signup:${ip}`, 20)) return { error: 'tooManyAttempts' };

  const fieldErrors: Record<string, string> = {};
  if (!name) fieldErrors.name = 'required';
  else if (name.length > 100) fieldErrors.name = 'tooLong';
  if (email.length > 254 || !EMAIL_RE.test(email)) fieldErrors.email = 'invalidEmail';
  if (password.length < 8) fieldErrors.password = 'passwordTooShort';
  else if (password.length > 200) fieldErrors.password = 'tooLong';

  if (internal) {
    if (tooManyFailures(`invite:${ip}`, 10)) return { error: 'tooManyAttempts' };
    if (!isInviteCode(field(form, 'inviteCode'))) {
      noteFailure(`invite:${ip}`, 60);
      fieldErrors.inviteCode = 'invalidInviteCode';
    }
  }
  if (Object.keys(fieldErrors).length) return { fieldErrors };

  let userId: number;
  try {
    [{ id: userId }] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash: await hashPassword(password),
        role: internal ? 'lawyer' : 'client',
        lastSignInAt: new Date(),
      })
      .returning({ id: users.id });
  } catch (error) {
    if (isUniqueViolation(error)) return { fieldErrors: { email: 'emailTaken' } };
    throw error;
  }
  noteFailure(`signup:${ip}`, 60);

  await startSession(userId);
  redirect(`/${lang}/account`);
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const lang = formLang(form);
  const email = field(form, 'email').toLowerCase();
  const password = String(form.get('password') ?? '');
  const ip = await clientIp();
  const accountKey = `signin:${ip}:${email}`;
  const ipKey = `signin:${ip}`;

  if (tooManyFailures(accountKey, 5) || tooManyFailures(ipKey, 30)) {
    return { error: 'tooManyAttempts' };
  }

  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash, disabledAt: users.disabledAt })
    .from(users)
    .where(eq(sql`lower(${users.email})`, email));

  const ok = user
    ? (await verifyPassword(password, user.passwordHash)) && !user.disabledAt
    : (await burnPasswordCheck(password), false);
  if (!ok) {
    noteFailure(accountKey, 15);
    noteFailure(ipKey, 15);
    return { error: 'invalidCredentials' };
  }

  clearFailures(accountKey);
  await db.update(users).set({ lastSignInAt: new Date() }).where(eq(users.id, user.id));
  await startSession(user.id);
  redirect(safeReturnPath(field(form, 'next'), lang));
}

export async function signOut(form: FormData) {
  await endSession();
  redirect(`/${formLang(form)}`);
}
