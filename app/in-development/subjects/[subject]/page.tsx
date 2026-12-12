import { notFound } from 'next/navigation';
import SubjectPageView from '@/components/play/SubjectPageView';
import { flaggedSubjectIds } from '@/lib/content/games';
import { getSubject } from '@/lib/content/subjects';
import { getVisibleGamesBySubject } from '@/lib/gameFlags';
import { generateMetadata as seoMetadata } from '@/lib/seo';

/**
 * The page of a subject that has a game still behind a Vercel Flag.
 * Visitors never see this address: the middleware shows it at the usual one,
 * /subjects/<subject>. It is made fresh on every visit and lists the
 * published games plus any switched-on games in development (or all of
 * them, with the tester pass). A subject whose only games are flagged
 * (English, with the Word Battler) shows "not found" until one is visible.
 *
 * Subjects without flagged games keep their pre-built pages in
 * app/subjects/[subject].
 */
export const dynamic = 'force-dynamic';

interface Props {
  params: { subject: string };
}

export function generateMetadata({ params }: Props) {
  const subject = getSubject(params.subject);
  if (!subject) return {};
  return seoMetadata({
    title: `${subject.name} Games for Kids | Learning Adventures`,
    description: `${subject.description} Free to play, no sign-up needed.`,
    path: `/subjects/${subject.id}`,
  });
}

export default async function InDevelopmentSubjectPage({ params }: Props) {
  const subject = getSubject(params.subject);
  if (!subject || !flaggedSubjectIds.has(subject.id)) notFound();

  const subjectGames = await getVisibleGamesBySubject(subject.id);
  if (subjectGames.length === 0) notFound();

  return <SubjectPageView subject={subject} subjectGames={subjectGames} />;
}
