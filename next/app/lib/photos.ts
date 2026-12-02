import 'server-only';
import { sql } from 'drizzle-orm';
import { db } from '@/app/db/drizzle';
import { photos } from '@/app/db/schema';

/**
 * sharp (native image library) is loaded on the first upload only, so pages
 * that merely show photos never depend on it.
 */
async function loadSharp() {
  const { default: sharp } = await import('sharp');
  // One image at a time and no decoded-image cache: keeps memory low on the
  // 512 MB app container. Uploads are rare, so speed doesn't matter.
  sharp.cache(false);
  sharp.concurrency(1);
  return sharp;
}

/** Must stay below serverActions.bodySizeLimit in next.config.ts. */
export const MAX_UPLOAD_BYTES = 7 * 1024 * 1024;

const ACCEPTED_FORMATS = new Set(['jpeg', 'png', 'webp']);

/**
 * Re-encodes an uploaded photo (at most 900 px on its longer side, JPEG,
 * no EXIF/GPS metadata) and stores it. Returns the new photo id, or null if
 * the file isn't a readable JPEG/PNG/WebP image.
 */
export async function savePhoto(file: File, uploadedBy: number) {
  try {
    const sharp = await loadSharp();
    const input = Buffer.from(await file.arrayBuffer());
    const image = sharp(input, { limitInputPixels: 50_000_000 });
    const { format } = await image.metadata();
    if (!format || !ACCEPTED_FORMATS.has(format)) return null;

    const { data, info } = await image
      .autoOrient() // phone photos are often stored sideways + an EXIF rotation flag
      .resize(900, 900, { fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' }) // transparent PNG -> white
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });

    const [row] = await db
      .insert(photos)
      .values({
        data,
        contentType: 'image/jpeg',
        width: info.width,
        height: info.height,
        uploadedBy,
      })
      .returning({ id: photos.id });
    return row.id;
  } catch (error) {
    console.error('Could not process uploaded photo', error);
    return null;
  }
}

/**
 * Deletes photos that no profile version uses any more (replaced before
 * approval, or their profile was deleted). The one-day grace period avoids
 * racing an upload whose profile version is still being saved.
 */
export async function deleteUnusedPhotos() {
  await db.execute(sql`
    delete from photos p
    where p.created_at < now() - interval '1 day'
      and not exists (select 1 from profile_revisions r where r.photo_id = p.id)
  `);
}
