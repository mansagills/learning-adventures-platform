export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { getTeamMember } from '@/lib/team/members';
import { maySee } from '@/lib/team/records';

/**
 * Plays an uploaded game for the team's preview. The game is served locked:
 * the `sandbox` rule below gives the page a blank origin of its own, so its
 * code runs but can't read the site's pages, sign-in or cookies, even if
 * someone opens this address directly.
 */
export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const member = await getTeamMember();
  if (!member) return new Response('Not signed in', { status: 401 });

  const record = await prisma.uploadedContent.findUnique({
    where: { id: params.id },
  });
  if (!record || record.storageType !== 'BLOB' || !maySee(member, record)) {
    return new Response('Not found', { status: 404 });
  }

  const res = await fetch(record.filePath, { cache: 'no-store' });
  if (!res.ok) return new Response('The game file is missing', { status: 502 });

  return new Response(await res.text(), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy':
        'sandbox allow-scripts allow-pointer-lock allow-modals',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
