import { notFound } from 'next/navigation';
import SubjectPageView from '@/components/play/SubjectPageView';
import { getGamesBySubject, liveSubjects } from '@/lib/content/games';
import { getSubject } from '@/lib/content/subjects';
import { generateMetadata as seoMetadata } from '@/lib/seo';

interface SubjectPageProps {
  params: { subject: string };
}

// Pre-build one page per subject that has games; any other slug is a 404.
// A subject with no games yet (English, Mixed Skills) gets its page as soon
// as its first game is added to lib/content/games.ts.
export const dynamicParams = false;

export function generateStaticParams() {
  return liveSubjects.map((subject) => ({ subject: subject.id }));
}

export function generateMetadata({ params }: SubjectPageProps) {
  const subject = getSubject(params.subject);
  if (!subject) return {};
  return seoMetadata({
    title: `${subject.name} Games for Kids | Learning Adventures`,
    description: `${subject.description} Free to play, no sign-up needed.`,
    path: `/subjects/${subject.id}`,
  });
}

export default function SubjectPage({ params }: SubjectPageProps) {
  const subject = getSubject(params.subject);
  if (!subject) notFound();

  return (
    <SubjectPageView
      subject={subject}
      subjectGames={getGamesBySubject(subject.id)}
    />
  );
}
