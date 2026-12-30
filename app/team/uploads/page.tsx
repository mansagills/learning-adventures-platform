import { prisma } from '@/lib/prisma';
import { checkTeamMember } from '@/lib/team/members';
import { toSummary } from '@/lib/team/records';
import { subjects } from '@/lib/content/subjects';
import { NotOnTeam } from '@/components/team/TeamGate';
import UploadManager from '@/components/team/UploadManager';
import SignOutButton from '@/components/team/SignOutButton';

export const dynamic = 'force-dynamic';

export default async function TeamUploadsPage() {
  const check = await checkTeamMember();
  if (check.status !== 'member') return <NotOnTeam check={check} />;
  const { member } = check;

  const records = await prisma.uploadedContent.findMany({
    where: {
      type: { in: ['GAME', 'LESSON'] },
      storageType: 'BLOB',
      ...(member.role === 'ADMIN' ? {} : { uploadedBy: member.id }),
    },
    include: { uploader: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <main className="mx-auto max-w-5xl px-4">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Team uploads</h1>
          <p className="mt-1 text-gray-600">
            Every upload starts as a draft that only the team can see.
            {member.role === 'ADMIN'
              ? ' Play a draft, then publish it to open a pull request that adds it to the site.'
              : ' The owner plays each draft and publishes it to the site.'}
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span>{member.name || member.email}</span>
          <SignOutButton />
        </div>
      </div>
      <UploadManager
        initialUploads={records.map(toSummary)}
        subjects={subjects.map((subject) => ({
          id: subject.id,
          name: subject.name,
        }))}
      />
    </main>
  );
}
