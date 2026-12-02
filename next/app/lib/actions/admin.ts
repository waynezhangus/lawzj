'use server';

import { eq } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { db } from '@/app/db/drizzle';
import { users } from '@/app/db/schema';
import {
  endAllSessions,
  generateTempPassword,
  getCurrentUser,
  hashPassword,
  isStaff,
} from '@/app/lib/auth';
import type { FormState } from '@/app/lib/form-state';
import { deleteUnusedPhotos, savePhoto } from '@/app/lib/photos';
import {
  deleteProfile,
  getLawyer,
  getLawyerByUser,
  isSlugTaken,
  isValidSlug,
  parseProfileForm,
  rejectPending,
  saveAndPublish,
} from '@/app/lib/profiles';
import { field, formLang } from './util';

async function currentAdmin() {
  const user = await getCurrentUser();
  return user?.role === 'admin' ? user : null;
}

/**
 * The admin profile editor. Its buttons send intent=publish (save, approving
 * any waiting change, and make it live) or intent=reject (decline the waiting
 * change; edits in the form are discarded).
 */
export async function saveProfileAsAdmin(_: FormState, form: FormData): Promise<FormState> {
  const admin = await currentAdmin();
  if (!admin) return { error: 'forbidden' };
  const lang = formLang(form);

  const lawyerId = Number(field(form, 'lawyerId')) || null;
  if (lawyerId && !(await getLawyer(lawyerId))) return { error: 'notFound' };

  if (field(form, 'intent') === 'reject') {
    if (!lawyerId) return { error: 'noPending' };
    const note = field(form, 'reviewNote').slice(0, 1000) || null;
    if (!(await rejectPending(admin.id, lawyerId, note))) return { error: 'noPending' };
    redirect(`/${lang}/admin?done=rejected`);
  }

  const { content, photo, errors } = parseProfileForm(form);

  const slug = field(form, 'slug').toLowerCase();
  if (slug && !isValidSlug(slug)) errors.slug = 'slug';
  else if (slug && (await isSlugTaken(slug, lawyerId ?? undefined))) errors.slug = 'slugTaken';

  const sortOrder = Number(field(form, 'sortOrder') || 100);
  if (!Number.isInteger(sortOrder) || Math.abs(sortOrder) > 100_000) errors.sortOrder = 'sortOrder';

  const ownerUserId = Number(field(form, 'ownerUserId')) || null;
  if (ownerUserId) {
    const [owner] = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.id, ownerUserId));
    const ownedProfile = await getLawyerByUser(ownerUserId);
    if (!owner || !isStaff(owner.role)) errors.ownerUserId = 'ownerInvalid';
    else if (ownedProfile && ownedProfile.id !== lawyerId) errors.ownerUserId = 'ownerTaken';
  }

  if (Object.keys(errors).length) return { fieldErrors: errors };

  let photoId: string | null = null;
  if (photo) {
    photoId = await savePhoto(photo, admin.id);
    if (!photoId) return { fieldErrors: { photo: 'photoInvalid' } };
  }

  await saveAndPublish(admin.id, lawyerId, content, photoId, {
    slug: slug || undefined,
    sortOrder,
    isListed: form.get('isListed') === 'on',
    ownerUserId,
  });
  await deleteUnusedPhotos();
  redirect(`/${lang}/admin?done=published`);
}

export async function deleteProfileAsAdmin(form: FormData) {
  const admin = await currentAdmin();
  if (!admin) throw new Error('Forbidden');
  const lawyerId = Number(field(form, 'lawyerId'));
  if (lawyerId) await deleteProfile(lawyerId);
  redirect(`/${formLang(form)}/admin?done=deleted`);
}

/** No reset emails: an admin sets a temporary password and passes it on. */
export async function resetPasswordAsAdmin(_: FormState, form: FormData): Promise<FormState> {
  const admin = await currentAdmin();
  if (!admin) return { error: 'forbidden' };
  const userId = Number(field(form, 'userId'));
  if (!userId || userId === admin.id) return { error: 'forbidden' };

  const tempPassword = generateTempPassword();
  const updated = await db
    .update(users)
    .set({ passwordHash: await hashPassword(tempPassword) })
    .where(eq(users.id, userId))
    .returning({ id: users.id });
  if (!updated.length) return { error: 'notFound' };

  await endAllSessions(userId);
  return { tempPassword };
}
