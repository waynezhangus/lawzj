import 'server-only';
import { and, asc, desc, eq, inArray, ne, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import { db } from '@/app/db/drizzle';
import { lawyers, profileRevisions, users } from '@/app/db/schema';
import { MAX_UPLOAD_BYTES } from './photos';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type Revision = typeof profileRevisions.$inferSelect;

// ---------------------------------------------------------------------------
// Form parsing (shared by the lawyer's editor and the admin editor)
// ---------------------------------------------------------------------------

/** Public content of a profile: everything a lawyer can edit. */
export type ProfileContent = Pick<
  Revision,
  | 'nameZh'
  | 'nameEn'
  | 'titleZh'
  | 'titleEn'
  | 'practiceAreasZh'
  | 'practiceAreasEn'
  | 'licenseNo'
  | 'publicEmail'
  | 'educationZh'
  | 'educationEn'
  | 'bioZh'
  | 'bioEn'
  | 'honorsZh'
  | 'honorsEn'
  | 'highlightsZh'
  | 'highlightsEn'
>;

export const LONG_TEXT_FIELDS = [
  'bioZh',
  'bioEn',
  'educationZh',
  'educationEn',
  'honorsZh',
  'honorsEn',
  'highlightsZh',
  'highlightsEn',
] as const;

/** Error codes; the forms translate them with dict.profileForm.errors. */
export type FieldErrors = Record<string, string>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Splits "股权激励 、公司法，合同法" or one-per-line input into a list. */
const splitList = (value: string) =>
  value
    .split(/[、,，;；\n]+/)
    .map(s => s.trim())
    .filter(Boolean);

export function parseProfileForm(form: FormData) {
  const errors: FieldErrors = {};
  const text = (name: string, max: number, required = false) => {
    const value = String(form.get(name) ?? '').trim();
    if (required && !value) errors[name] = 'required';
    else if (value.length > max) errors[name] = 'tooLong';
    return value || null;
  };
  const list = (name: string) => {
    const items = splitList(String(form.get(name) ?? ''));
    if (items.length > 20 || items.some(s => s.length > 60)) errors[name] = 'tooLong';
    return items;
  };

  const nameEn = text('nameEn', 100, true);
  if (nameEn && !/[a-z0-9]/i.test(nameEn)) errors.nameEn = 'nameEnInvalid';

  const licenseNo = text('licenseNo', 40)?.replace(/\s+/g, '') || null;
  if (licenseNo && !/^\d{17}$/.test(licenseNo)) errors.licenseNo = 'licenseNo';

  const publicEmail = text('publicEmail', 254)?.toLowerCase() ?? null;
  if (publicEmail && !EMAIL_RE.test(publicEmail)) errors.publicEmail = 'email';

  const content: ProfileContent = {
    nameZh: text('nameZh', 50, true) ?? '',
    nameEn: nameEn ?? '',
    titleZh: text('titleZh', 100, true) ?? '',
    titleEn: text('titleEn', 100),
    practiceAreasZh: list('practiceAreasZh'),
    practiceAreasEn: list('practiceAreasEn'),
    licenseNo,
    publicEmail,
    bioZh: null,
    bioEn: null,
    educationZh: null,
    educationEn: null,
    honorsZh: null,
    honorsEn: null,
    highlightsZh: null,
    highlightsEn: null,
  };
  for (const field of LONG_TEXT_FIELDS) content[field] = text(field, 5000);

  const upload = form.get('photo');
  const photo = upload instanceof File && upload.size > 0 ? upload : null;
  if (photo && photo.size > MAX_UPLOAD_BYTES) errors.photo = 'photoSize';

  return { content, photo, errors };
}

// ---------------------------------------------------------------------------
// URL slugs
// ---------------------------------------------------------------------------

/** "Ming Li" -> "ming-li"; accents are dropped ("José" -> "jose"). */
export function slugify(name: string) {
  return name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 70)
    .replace(/^-+|-+$/g, '');
}

export const isValidSlug = (slug: string) =>
  slug.length <= 80 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);

export async function isSlugTaken(slug: string, exceptLawyerId?: number, tx: Tx | typeof db = db) {
  const [hit] = await tx
    .select({ id: lawyers.id })
    .from(lawyers)
    .where(
      exceptLawyerId
        ? and(eq(lawyers.slug, slug), ne(lawyers.id, exceptLawyerId))
        : eq(lawyers.slug, slug)
    );
  return Boolean(hit);
}

/** First free slug among "ming-li", "ming-li-2", ... */
async function freeSlug(tx: Tx, nameEn: string, lawyerId: number) {
  const base = slugify(nameEn) || `lawyer-${lawyerId}`;
  for (let i = 1; ; i++) {
    const slug = i === 1 ? base : `${base}-${i}`;
    if (!(await isSlugTaken(slug, lawyerId, tx))) return slug;
  }
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

/** Cards for the Professionals page. */
export async function listPublishedProfiles() {
  return db
    .select({
      slug: lawyers.slug,
      nameZh: profileRevisions.nameZh,
      nameEn: profileRevisions.nameEn,
      titleZh: profileRevisions.titleZh,
      titleEn: profileRevisions.titleEn,
      practiceAreasZh: profileRevisions.practiceAreasZh,
      practiceAreasEn: profileRevisions.practiceAreasEn,
      photoId: profileRevisions.photoId,
    })
    .from(lawyers)
    .innerJoin(profileRevisions, eq(profileRevisions.id, lawyers.publishedRevisionId))
    .where(eq(lawyers.isListed, true))
    .orderBy(asc(lawyers.sortOrder), asc(lawyers.id));
}

export async function getPublishedProfile(slug: string) {
  const [row] = await db
    .select({ revision: profileRevisions })
    .from(lawyers)
    .innerJoin(profileRevisions, eq(profileRevisions.id, lawyers.publishedRevisionId))
    .where(and(eq(lawyers.slug, slug), eq(lawyers.isListed, true)));
  return row?.revision ?? null;
}

export async function getLawyer(lawyerId: number) {
  const [lawyer] = await db.select().from(lawyers).where(eq(lawyers.id, lawyerId));
  return lawyer ?? null;
}

export async function getLawyerByUser(userId: number) {
  const [lawyer] = await db.select().from(lawyers).where(eq(lawyers.userId, userId));
  return lawyer ?? null;
}

export async function getPendingRevision(lawyerId: number, tx: Tx | typeof db = db) {
  const [pending] = await tx
    .select()
    .from(profileRevisions)
    .where(and(eq(profileRevisions.lawyerId, lawyerId), eq(profileRevisions.status, 'pending')));
  return pending ?? null;
}

/** The newest version that wasn't withdrawn (pending, rejected or approved). */
async function getLatestRevision(lawyerId: number, tx: Tx | typeof db = db) {
  const [latest] = await tx
    .select()
    .from(profileRevisions)
    .where(and(eq(profileRevisions.lawyerId, lawyerId), ne(profileRevisions.status, 'withdrawn')))
    .orderBy(desc(profileRevisions.id))
    .limit(1);
  return latest ?? null;
}

/**
 * The version an editor starts from (and whose photo is kept if no new one
 * is uploaded). Always the pending one if there is one. Otherwise:
 * - a lawyer gets their newest version, so after a rejection they can fix
 *   what they sent and resubmit;
 * - an admin gets the live version, so declined changes never sneak back in.
 */
export async function getEditBase(
  lawyerId: number,
  who: 'lawyer' | 'admin',
  tx: Tx | typeof db = db
) {
  const latest = await getLatestRevision(lawyerId, tx);
  if (!latest || latest.status === 'pending' || who === 'lawyer') return latest;

  const [published] = await tx
    .select({ revision: profileRevisions })
    .from(lawyers)
    .innerJoin(profileRevisions, eq(profileRevisions.id, lawyers.publishedRevisionId))
    .where(eq(lawyers.id, lawyerId));
  return published?.revision ?? latest;
}

/** The most recent admin decision on this profile, for the lawyer's account page. */
export async function getLatestDecision(lawyerId: number) {
  const [decision] = await db
    .select({
      status: profileRevisions.status,
      reviewedAt: profileRevisions.reviewedAt,
      reviewNote: profileRevisions.reviewNote,
      submittedBy: profileRevisions.submittedBy,
      reviewedBy: profileRevisions.reviewedBy,
    })
    .from(profileRevisions)
    .where(
      and(
        eq(profileRevisions.lawyerId, lawyerId),
        inArray(profileRevisions.status, ['approved', 'rejected'])
      )
    )
    .orderBy(desc(profileRevisions.reviewedAt))
    .limit(1);
  return decision ?? null;
}

export async function countPending() {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(profileRevisions)
    .where(eq(profileRevisions.status, 'pending'));
  return count;
}

/** Every profile with its live and pending versions, for the admin dashboard. */
export async function listProfilesForAdmin() {
  const published = alias(profileRevisions, 'published');
  const pending = alias(profileRevisions, 'pending');
  const latest = alias(profileRevisions, 'latest');
  return db
    .select({
      id: lawyers.id,
      slug: lawyers.slug,
      isListed: lawyers.isListed,
      sortOrder: lawyers.sortOrder,
      isPublished: sql<boolean>`${lawyers.publishedRevisionId} is not null`,
      // The live version's details, else the newest version's.
      nameZh: sql<string | null>`coalesce(${published.nameZh}, ${latest.nameZh})`,
      titleZh: sql<string | null>`coalesce(${published.titleZh}, ${latest.titleZh})`,
      photoId: sql<string | null>`coalesce(${published.photoId}, ${latest.photoId})`,
      pendingSince: pending.updatedAt,
      pendingBy: pending.submittedBy,
      ownerName: users.name,
      ownerEmail: users.email,
    })
    .from(lawyers)
    .leftJoin(published, eq(published.id, lawyers.publishedRevisionId))
    .leftJoin(pending, and(eq(pending.lawyerId, lawyers.id), eq(pending.status, 'pending')))
    .leftJoin(
      latest,
      eq(
        latest.id,
        sql`(select max(r.id) from profile_revisions r where r.lawyer_id = ${lawyers.id} and r.status <> 'withdrawn')`
      )
    )
    .leftJoin(users, eq(users.id, lawyers.userId))
    .orderBy(asc(lawyers.sortOrder), asc(lawyers.id));
}

export async function listAccounts() {
  return db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      lastSignInAt: users.lastSignInAt,
      lawyerId: lawyers.id,
    })
    .from(users)
    .leftJoin(lawyers, eq(lawyers.userId, users.id))
    .orderBy(desc(users.createdAt));
}

// ---------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------

/**
 * Makes `revisionId` the live version of the profile. Gives the profile its
 * URL the first time (from the English name) unless `slug` sets one.
 */
async function publish(
  tx: Tx,
  lawyerId: number,
  revisionId: number,
  nameEn: string,
  slug?: string
) {
  const [lawyer] = await tx.select().from(lawyers).where(eq(lawyers.id, lawyerId));
  const newSlug = slug || lawyer.slug || (await freeSlug(tx, nameEn, lawyerId));
  await tx
    .update(lawyers)
    .set({ publishedRevisionId: revisionId, slug: newSlug })
    .where(eq(lawyers.id, lawyerId));
}

/**
 * A lawyer saves their own profile: creates their pending version, or updates
 * it if one is already waiting. Nothing goes live until an admin approves it.
 */
export async function submitForReview(
  userId: number,
  content: ProfileContent,
  newPhotoId: string | null
) {
  await db.transaction(async tx => {
    let [lawyer] = await tx.select().from(lawyers).where(eq(lawyers.userId, userId));
    if (!lawyer) [lawyer] = await tx.insert(lawyers).values({ userId }).returning();

    const base = await getEditBase(lawyer.id, 'lawyer', tx);
    const photoId = newPhotoId ?? base?.photoId ?? null;

    if (base?.status === 'pending') {
      await tx
        .update(profileRevisions)
        .set({ ...content, photoId, submittedBy: userId })
        .where(eq(profileRevisions.id, base.id));
    } else {
      await tx
        .insert(profileRevisions)
        .values({ ...content, photoId, lawyerId: lawyer.id, submittedBy: userId });
    }
  });
}

export type AdminSettings = {
  slug?: string;
  sortOrder: number;
  isListed: boolean;
  ownerUserId: number | null;
};

/**
 * An admin saves a profile and it goes live straight away. If the lawyer has
 * a change waiting, the admin's (possibly corrected) version approves it.
 * Without `lawyerId`, creates a new profile. Returns the profile id.
 */
export async function saveAndPublish(
  adminId: number,
  lawyerId: number | null,
  content: ProfileContent,
  newPhotoId: string | null,
  settings: AdminSettings
) {
  return db.transaction(async tx => {
    const row = {
      sortOrder: settings.sortOrder,
      isListed: settings.isListed,
      userId: settings.ownerUserId,
    };
    const id = lawyerId
      ? (await tx.update(lawyers).set(row).where(eq(lawyers.id, lawyerId)).returning())[0]?.id
      : (await tx.insert(lawyers).values(row).returning())[0].id;
    if (!id) throw new Error('Profile not found');

    const base = await getEditBase(id, 'admin', tx);
    const photoId = newPhotoId ?? base?.photoId ?? null;
    const approval = {
      ...content,
      photoId,
      status: 'approved' as const,
      reviewedBy: adminId,
      reviewedAt: new Date(),
    };

    let revisionId: number;
    if (base?.status === 'pending') {
      await tx.update(profileRevisions).set(approval).where(eq(profileRevisions.id, base.id));
      revisionId = base.id;
    } else {
      [{ id: revisionId }] = await tx
        .insert(profileRevisions)
        .values({ ...approval, lawyerId: id, submittedBy: adminId })
        .returning({ id: profileRevisions.id });
    }
    await publish(tx, id, revisionId, content.nameEn, settings.slug);
    return id;
  });
}

/** An admin declines a lawyer's waiting change; the live version stays as it was. */
export async function rejectPending(adminId: number, lawyerId: number, note: string | null) {
  const result = await db
    .update(profileRevisions)
    .set({ status: 'rejected', reviewedBy: adminId, reviewedAt: new Date(), reviewNote: note })
    .where(and(eq(profileRevisions.lawyerId, lawyerId), eq(profileRevisions.status, 'pending')))
    .returning({ id: profileRevisions.id });
  return result.length > 0;
}

/** Deletes a profile and its whole history. The owner's account is kept. */
export async function deleteProfile(lawyerId: number) {
  await db.delete(lawyers).where(eq(lawyers.id, lawyerId));
}
