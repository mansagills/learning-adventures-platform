export const dynamic = 'force-dynamic';

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { canPublish, getTeamMember } from '@/lib/team/members';
import { buildGameEntry } from '@/lib/team/entry';
import { detailsOf, pictureExtOf } from '@/lib/team/records';
import { openPublishPr } from '@/lib/team/publishPr';

/** Publish a draft: opens a pull request that adds it to the site. Owner only. */
export async function POST(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const member = await getTeamMember();
  if (!member)
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  if (!canPublish(member)) {
    return NextResponse.json(
      { error: 'Only the owner can publish.' },
      { status: 403 }
    );
  }

  const record = await prisma.uploadedContent.findUnique({
    where: { id: params.id },
  });
  if (!record || record.storageType !== 'BLOB' || !record.thumbnailUrl) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  if (record.publishStatus !== 'DRAFT') {
    return NextResponse.json(
      { error: 'Only a draft can be published.' },
      { status: 409 }
    );
  }

  const entry = buildGameEntry(
    record.contentId,
    detailsOf(record),
    pictureExtOf(record)
  );
  try {
    const prUrl = await openPublishPr({
      entry,
      gameUrl: record.filePath,
      pictureUrl: record.thumbnailUrl,
    });
    await prisma.uploadedContent.update({
      where: { id: record.id },
      data: {
        publishStatus: 'PUBLISHED',
        publishedAt: new Date(),
        publishedBy: member.id,
        publishPrUrl: prUrl,
      },
    });
    return NextResponse.json({ prUrl });
  } catch (error) {
    console.error('Publish failed:', error);
    return NextResponse.json(
      {
        error: 'The pull request couldn’t be opened.',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 502 }
    );
  }
}
