/**
 * Accounts, sessions and lawyer profiles with admin approval.
 *
 * Column names are written in camelCase here and stored as snake_case in
 * Postgres (`casing: 'snake_case'` in drizzle.ts and drizzle.config.ts).
 * After editing this file run `pnpm db:generate`; the new migration in
 * ./drizzle is applied automatically when the app starts (instrumentation.ts).
 *
 * How the pieces fit:
 * - users            one row per sign-in account; `role` is client | lawyer | admin.
 * - sessions         signed-in browsers (cookie token -> user).
 * - lawyers          one row per person on the Professionals page: URL slug,
 *                    list order, visibility, and which revision is live.
 * - profile_revisions every version of a lawyer's public info. A lawyer's edit
 *                    creates a `pending` revision; an admin approving it (after
 *                    optionally correcting it) makes it live by pointing
 *                    lawyers.published_revision_id at it. Admins' own edits are
 *                    saved as already approved.
 * - photos           uploaded profile photos, stored in Postgres (see below).
 */
import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  customType,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

/** Raw bytes. drizzle-orm 0.45 has no built-in bytea column. */
const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => 'bytea',
});

// ---------------------------------------------------------------------------
// Accounts
// ---------------------------------------------------------------------------

/**
 * client: the default for new accounts. No features yet, reserved for later.
 * lawyer: signed up as internal staff with the invitation code (INVITE_CODE in
 *         .env). Can submit their own profile for approval.
 * admin:  a lawyer who entered the admin code (ADMIN_CODE in .env). Edits any
 *         profile without approval, reviews lawyers' changes, and can create
 *         or delete profiles.
 */
export const userRole = pgEnum('user_role', ['client', 'lawyer', 'admin']);

export const users = pgTable(
  'users',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    /** Sign-in name. Stored lowercased; uniqueness is case-insensitive. */
    email: varchar({ length: 254 }).notNull(),
    /** Self-describing hash string, e.g. "scrypt$N=16384,r=8,p=1$<salt>$<hash>". */
    passwordHash: text().notNull(),
    /** Shown in the dashboard. Lawyers' public names live on their profile. */
    name: varchar({ length: 100 }).notNull(),
    role: userRole().notNull().default('client'),
    /** Set by an admin to block sign-in (e.g. someone left the firm). */
    disabledAt: timestamp({ withTimezone: true }),
    lastSignInAt: timestamp({ withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  t => [uniqueIndex('users_email_lower_key').on(sql`lower(${t.email})`)]
);

/**
 * One row per signed-in browser. The cookie holds a random token; only its
 * SHA-256 is stored, so a leaked database cannot be used to hijack sessions.
 * Sign-out deletes the row; "sign out everywhere" deletes all of a user's rows.
 */
export const sessions = pgTable(
  'sessions',
  {
    /** SHA-256 hex of the cookie token. */
    id: text().primaryKey(),
    userId: integer()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  t => [index('sessions_user_id_idx').on(t.userId)]
);

// ---------------------------------------------------------------------------
// Photos
// ---------------------------------------------------------------------------

/**
 * Profile photos live in Postgres rather than on disk: a few dozen photos of
 * ~50-200 KB is tiny, and they're then covered by the same backup as everything
 * else, with no extra Docker volume. Uploads are resized and re-encoded (which
 * also strips EXIF/GPS) before they get here.
 *
 * Rows are immutable: a new photo is a new row, so its URL can be cached
 * forever. The random UUID keeps not-yet-approved photos from being guessed.
 */
export const photos = pgTable(
  'photos',
  {
    id: uuid().primaryKey().defaultRandom(),
    data: bytea().notNull(),
    contentType: varchar({ length: 50 }).notNull(),
    width: integer().notNull(),
    height: integer().notNull(),
    uploadedBy: integer().references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  t => [check('photos_max_2mb', sql`octet_length(${t.data}) <= 2 * 1024 * 1024`)]
);

// ---------------------------------------------------------------------------
// Lawyer profiles
// ---------------------------------------------------------------------------

export const lawyers = pgTable(
  'lawyers',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    /**
     * The account that owns this profile. Null means an admin maintains it
     * (e.g. a partner who never signs up), or the account was deleted.
     */
    userId: integer()
      .unique()
      .references(() => users.id, { onDelete: 'set null' }),
    /**
     * URL segment from the English name: /zh/professionals/ming-li.
     * Set when the first revision is approved; a "-2" suffix resolves clashes.
     */
    slug: varchar({ length: 80 }).unique(),
    /** The live revision. Null until an admin approves the first one. */
    publishedRevisionId: integer().references((): AnyPgColumn => profileRevisions.id),
    /** Position on the Professionals page (lower first). Set by admins. */
    sortOrder: integer().notNull().default(100),
    /** Admins can hide a profile (e.g. someone left) without losing its history. */
    isListed: boolean().notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  t => [
    check('lawyers_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
    // A page exists exactly when there is both a URL and approved content.
    check(
      'lawyers_published_has_slug',
      sql`(${t.slug} is null) = (${t.publishedRevisionId} is null)`
    ),
  ]
);

export const revisionStatus = pgEnum('revision_status', [
  'pending', // waiting for an admin; the lawyer can keep editing it
  'approved', // went live (may since have been replaced by a newer one)
  'rejected', // admin declined; see reviewNote
  'withdrawn', // the lawyer cancelled it
]);

/**
 * Every version of a lawyer's public info (fields follow sample.txt).
 * Chinese fields are required; English ones are optional, and the /en page
 * falls back to Chinese wherever they are empty.
 */
export const profileRevisions = pgTable(
  'profile_revisions',
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    lawyerId: integer()
      .notNull()
      .references(() => lawyers.id, { onDelete: 'cascade' }),
    status: revisionStatus().notNull().default('pending'),

    // --- Public content -----------------------------------------------------
    nameZh: varchar({ length: 50 }).notNull(), // 李明
    nameEn: varchar({ length: 100 }).notNull(), // Ming Li (-> slug)
    titleZh: varchar({ length: 100 }).notNull(), // 分所主任
    titleEn: varchar({ length: 100 }), // Branch Director
    practiceAreasZh: text()
      .array()
      .notNull()
      .default(sql`'{}'::text[]`), // 专业领域
    practiceAreasEn: text()
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    licenseNo: varchar({ length: 17 }), // 执业证号, 17 digits
    publicEmail: varchar({ length: 254 }), // 邮箱 shown on the page (may differ from sign-in email)
    photoId: uuid().references(() => photos.id),
    educationZh: text(), // 教育经历
    educationEn: text(),
    bioZh: text(), // 个人简历
    bioEn: text(),
    honorsZh: text(), // 荣誉与评价
    honorsEn: text(),
    highlightsZh: text(), // 代表业绩
    highlightsEn: text(),

    // --- Review workflow ----------------------------------------------------
    submittedBy: integer().references(() => users.id, { onDelete: 'set null' }),
    reviewedBy: integer().references(() => users.id, { onDelete: 'set null' }),
    reviewedAt: timestamp({ withTimezone: true }),
    /** Shown to the lawyer, e.g. why a change was rejected. */
    reviewNote: text(),
    createdAt: createdAt(), // = submitted at
    updatedAt: updatedAt(),
  },
  t => [
    // At most one pending revision per lawyer; further edits update it.
    uniqueIndex('profile_revisions_one_pending')
      .on(t.lawyerId)
      .where(sql`${t.status} = 'pending'`),
    // Admin review queue, oldest first.
    index('profile_revisions_status_idx').on(t.status, t.createdAt),
    // Approved/rejected rows always record when they were reviewed.
    check(
      'profile_revisions_reviewed_at',
      sql`(${t.status} in ('approved', 'rejected')) = (${t.reviewedAt} is not null)`
    ),
    check('profile_revisions_license_no', sql`${t.licenseNo} ~ '^[0-9]{17}$'`),
  ]
);
