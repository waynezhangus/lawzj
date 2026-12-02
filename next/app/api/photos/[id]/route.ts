import { eq } from 'drizzle-orm';
import { db } from '@/app/db/drizzle';
import { photos } from '@/app/db/schema';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/**
 * Serves a stored profile photo. Photos never change (a new upload is a new
 * id), so browsers and Caddy may cache them for a year.
 */
export async function GET(_request: Request, ctx: RouteContext<'/api/photos/[id]'>) {
  const { id } = await ctx.params;
  if (!UUID_RE.test(id)) return new Response('Not found', { status: 404 });

  const [photo] = await db
    .select({ data: photos.data, contentType: photos.contentType })
    .from(photos)
    .where(eq(photos.id, id));
  if (!photo) return new Response('Not found', { status: 404 });

  return new Response(new Uint8Array(photo.data), {
    headers: {
      'Content-Type': photo.contentType,
      'Content-Length': String(photo.data.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
