export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { prisma } from '@/lib/prisma';
import { allGames } from '@/lib/content/games';
import { getTeamMember } from '@/lib/team/members';
import {
  MAX_GAME_BYTES,
  MAX_PICTURE_BYTES,
  PICTURE_TYPES,
  checkGameHtml,
  extensionOf,
  slugify,
  uniqueSlug,
} from '@/lib/team/checks';
import { DIFFICULTY_TO_DB, type UploadDetails } from '@/lib/team/entry';
import { SUBJECT_IDS, toSummary } from '@/lib/team/records';

/** The uploads this team member can see: all for the owner, own for others. */
export async function GET() {
  const member = await getTeamMember();
  if (!member)
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const records = await prisma.uploadedContent.findMany({
    where: {
      type: { in: ['GAME', 'LESSON'] },
      storageType: 'BLOB',
      ...(member.role === 'ADMIN' ? {} : { uploadedBy: member.id }),
    },
    include: { uploader: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ uploads: records.map(toSummary) });
}

function text(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

/** Upload a game. It always starts as a draft. */
export async function POST(request: NextRequest) {
  const member = await getTeamMember();
  if (!member)
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      {
        error:
          'The upload was too big. Keep the game under 3 MB and the picture under 1 MB.',
      },
      { status: 413 }
    );
  }

  const game = form.get('game');
  const picture = form.get('picture');
  if (!(game instanceof File) || !(picture instanceof File)) {
    return NextResponse.json(
      { error: 'Add the game file and a card picture.' },
      { status: 400 }
    );
  }
  if (extensionOf(game.name) !== 'html' && extensionOf(game.name) !== 'htm') {
    return NextResponse.json(
      { error: 'The game must be one .html file.' },
      { status: 400 }
    );
  }
  if (game.size === 0 || game.size > MAX_GAME_BYTES) {
    return NextResponse.json(
      { error: 'The game file must be under 3 MB.' },
      { status: 400 }
    );
  }
  const pictureExt = extensionOf(picture.name);
  if (!PICTURE_TYPES[pictureExt]) {
    return NextResponse.json(
      { error: 'The card picture must be a .jpg, .png or .webp file.' },
      { status: 400 }
    );
  }
  if (picture.size === 0 || picture.size > MAX_PICTURE_BYTES) {
    return NextResponse.json(
      { error: 'The card picture must be under 1 MB.' },
      { status: 400 }
    );
  }

  const subject = text(form, 'subject') as UploadDetails['subject'];
  const kind = text(form, 'kind') === 'activity' ? 'activity' : 'game';
  const difficulty = text(form, 'difficulty') as UploadDetails['difficulty'];
  const details: UploadDetails = {
    title: text(form, 'title'),
    subject,
    kind,
    grades: text(form, 'grades'),
    difficulty,
    description: text(form, 'description'),
    skills: text(form, 'skills')
      .split(',')
      .map((skill) => skill.trim())
      .filter(Boolean)
      .slice(0, 8),
    estimatedTime: text(form, 'estimatedTime'),
  };
  if (!details.title || details.title.length > 80) {
    return NextResponse.json(
      { error: 'Give the game a title (80 characters at most).' },
      { status: 400 }
    );
  }
  if (!SUBJECT_IDS.includes(subject)) {
    return NextResponse.json({ error: 'Pick a subject.' }, { status: 400 });
  }
  if (!(difficulty in DIFFICULTY_TO_DB)) {
    return NextResponse.json({ error: 'Pick a difficulty.' }, { status: 400 });
  }
  if (!details.grades || !details.description || !details.estimatedTime) {
    return NextResponse.json(
      { error: 'Fill in the grades, the description and how long it takes.' },
      { status: 400 }
    );
  }

  const html = await game.text();
  const warnings = checkGameHtml(html);

  const existing = await prisma.uploadedContent.findMany({
    select: { contentId: true },
  });
  const taken = new Set([
    ...allGames.map((g) => g.slug),
    ...existing.map((row) => row.contentId),
  ]);
  const slug = uniqueSlug(slugify(details.title), (candidate) =>
    taken.has(candidate)
  );

  // Long random names keep a draft's address from being guessed.
  const [gameBlob, pictureBlob] = await Promise.all([
    put(`team-uploads/${slug}/game.html`, html, {
      access: 'public',
      addRandomSuffix: true,
      contentType: 'text/plain; charset=utf-8',
    }),
    put(`team-uploads/${slug}/card.${pictureExt}`, picture, {
      access: 'public',
      addRandomSuffix: true,
      contentType: PICTURE_TYPES[pictureExt],
    }),
  ]);

  const record = await prisma.uploadedContent.create({
    data: {
      contentId: slug,
      title: details.title,
      description: details.description,
      type: kind === 'activity' ? 'LESSON' : 'GAME',
      subject: details.subject,
      gradeLevel: [details.grades],
      difficulty: DIFFICULTY_TO_DB[details.difficulty],
      skills: details.skills,
      estimatedTime: details.estimatedTime,
      storageType: 'BLOB',
      filePath: gameBlob.url,
      fileSize: game.size,
      mimeType: 'text/html',
      thumbnailUrl: pictureBlob.url,
      checkWarnings: warnings,
      publishStatus: 'DRAFT',
      uploadedBy: member.id,
    },
    include: { uploader: { select: { name: true, email: true } } },
  });

  return NextResponse.json({ upload: toSummary(record) }, { status: 201 });
}
