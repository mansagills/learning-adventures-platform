import { readFullPicture } from '@/lib/books/fullEdition';

/**
 * /books/<slug>/read/full/<page>.jpg: a picture of the full book, for the
 * local full-book preview only (see lib/books/fullEdition.ts). Everywhere
 * else, including Vercel and the live site, every request gets a 404.
 */
export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  { params }: { params: { slug: string; file: string } }
) {
  const bytes = await readFullPicture(params.slug, params.file);
  if (!bytes) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
