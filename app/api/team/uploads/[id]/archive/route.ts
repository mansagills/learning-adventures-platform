export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getTeamMember } from '@/lib/team/members';
import { maySee } from '@/lib/team/records';

/**
 * Archive an upload (take it off the drafts list) or bring it back as a
 * draft. Uploaders can do this for their own drafts; the owner for any. A
 * published game is taken off the site by removing it from
 * lib/content/uploaded-games.json, not here.
 */
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const member = await getTeamMember();
  if (!member)
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const record = await prisma.uploadedContent.findUnique({
    where: { id: params.id },
  });
  if (!record || !maySee(member, record)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  if (record.publishStatus === 'PUBLISHED') {
    return NextResponse.json(
      {
        error:
          'This game was published. Take it off the site in the code instead.',
      },
      { status: 409 }
    );
  }
  const body = (await request.json().catch(() => ({}))) as {
    restore?: boolean;
  };
  await prisma.uploadedContent.update({
    where: { id: record.id },
    data: { publishStatus: body.restore ? 'DRAFT' : 'ARCHIVED' },
  });
  return NextResponse.json({ ok: true });
}
