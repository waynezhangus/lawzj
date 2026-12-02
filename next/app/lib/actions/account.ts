'use server';

import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db } from '@/app/db/drizzle';
import { users } from '@/app/db/schema';
import {
  endOtherSessions,
  getCurrentUser,
  hashPassword,
  isStaff,
  verifyPassword,
} from '@/app/lib/auth';
import { isAdminCode, isInviteCode } from '@/app/lib/codes';
import type { FormState } from '@/app/lib/form-state';
import { deleteUnusedPhotos, savePhoto } from '@/app/lib/photos';
import {
  getLawyerByUser,
  parseProfileForm,
  saveAndPublish,
  submitForReview,
} from '@/app/lib/profiles';
import { clientIp, noteFailure, tooManyFailures } from '@/app/lib/rate-limit';
import { field, formLang } from './util';

/** A client who forgot to tick "internal" at sign-up enters the invitation code later. */
export async function becomeLawyer(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user || user.role !== 'client') return { error: 'forbidden' };

  const key = `invite:${await clientIp()}`;
  if (tooManyFailures(key, 10)) return { error: 'tooManyAttempts' };
  if (!isInviteCode(field(form, 'code'))) {
    noteFailure(key, 60);
    return { fieldErrors: { code: 'invalidInviteCode' } };
  }

  await db.update(users).set({ role: 'lawyer' }).where(eq(users.id, user.id));
  redirect(`/${formLang(form)}/account`);
}

/** Only internal staff (lawyers) are offered this. */
export async function becomeAdmin(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user || user.role !== 'lawyer') return { error: 'forbidden' };

  const key = `admin:${user.id}`;
  if (tooManyFailures(key, 5)) return { error: 'tooManyAttempts' };
  if (!isAdminCode(field(form, 'code'))) {
    noteFailure(key, 60);
    return { fieldErrors: { code: 'invalidAdminCode' } };
  }

  await db.update(users).set({ role: 'admin' }).where(eq(users.id, user.id));
  redirect(`/${formLang(form)}/account`);
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: 'forbidden' };

  const current = String(form.get('currentPassword') ?? '');
  const next = String(form.get('newPassword') ?? '');
  if (next.length < 8) return { fieldErrors: { newPassword: 'passwordTooShort' } };
  if (next.length > 200) return { fieldErrors: { newPassword: 'tooLong' } };

  const key = `password:${user.id}`;
  if (tooManyFailures(key, 5)) return { error: 'tooManyAttempts' };
  const [row] = await db
    .select({ hash: users.passwordHash })
    .from(users)
    .where(eq(users.id, user.id));
  if (!(await verifyPassword(current, row.hash))) {
    noteFailure(key, 15);
    return { fieldErrors: { currentPassword: 'wrongPassword' } };
  }

  await db
    .update(users)
    .set({ passwordHash: await hashPassword(next) })
    .where(eq(users.id, user.id));
  await endOtherSessions(user.id);
  return { message: 'passwordChanged' };
}

/**
 * A lawyer saves their own profile. For lawyers it waits for an admin's
 * approval; an admin's own changes go live straight away.
 */
export async function saveOwnProfile(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user || !isStaff(user.role)) return { error: 'forbidden' };

  const { content, photo, errors } = parseProfileForm(form);
  if (Object.keys(errors).length) return { fieldErrors: errors };

  let photoId: string | null = null;
  if (photo) {
    photoId = await savePhoto(photo, user.id);
    if (!photoId) return { fieldErrors: { photo: 'photoInvalid' } };
  }

  if (user.role === 'admin') {
    const lawyer = await getLawyerByUser(user.id);
    await saveAndPublish(user.id, lawyer?.id ?? null, content, photoId, {
      sortOrder: lawyer?.sortOrder ?? 100,
      isListed: lawyer?.isListed ?? true,
      ownerUserId: user.id,
    });
  } else {
    await submitForReview(user.id, content, photoId);
  }
  await deleteUnusedPhotos();

  const lang = formLang(form);
  redirect(`/${lang}/account?saved=${user.role === 'admin' ? 'published' : 'submitted'}`);
}
