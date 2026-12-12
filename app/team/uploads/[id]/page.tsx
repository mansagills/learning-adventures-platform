import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { canPublish, checkTeamMember } from '@/lib/team/members';
import { maySee, toSummary } from '@/lib/team/records';
import { NotOnTeam } from '@/components/team/TeamGate';
import UploadActions from '@/components/team/UploadActions';

export const dynamic = 'force-dynamic';

export default async function TeamUploadPage({
  params,
}: {
  params: { id: string };
}) {
  const check = await checkTeamMember();
  if (check.status !== 'member') return <NotOnTeam check={check} />;
  const { member } = check;

  const record = await prisma.uploadedContent.findUnique({
    where: { id: params.id },
    include: { uploader: { select: { name: true, email: true } } },
  });
  if (!record || record.storageType !== 'BLOB' || !maySee(member, record))
    notFound();
  const upload = toSummary(record);

  return (
    <main className="mx-auto max-w-5xl px-4">
      <Link href="/team/uploads" className="text-sm text-indigo-700 underline">
        All uploads
      </Link>
      <h1 className="mt-2 text-3xl font-bold text-gray-900">{upload.title}</h1>
      <p className="mt-1 text-gray-600">
        {upload.status === 'DRAFT'
          ? 'Draft'
          : upload.status === 'PUBLISHED'
            ? 'Published'
            : 'Archived'}
        {' · '}
        {upload.subject}, grades {upload.grades} · {record.estimatedTime}
        {upload.uploadedBy ? ` · uploaded by ${upload.uploadedBy}` : ''}
      </p>

      <div className="relative mt-6 aspect-[16/10] w-full overflow-hidden rounded-lg border border-gray-300 bg-white">
        <iframe
          src={`/api/team/play/${upload.id}`}
          title={`${upload.title} preview`}
          sandbox="allow-scripts allow-pointer-lock allow-modals"
          allow="autoplay; fullscreen"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section>
          <h2 className="text-lg font-bold text-gray-900">Things to check</h2>
          {upload.warnings.length === 0 ? (
            <p className="mt-2 text-gray-700">
              The automatic check didn’t notice anything.
            </p>
          ) : (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-gray-800">
              {upload.warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-sm text-gray-600">
            Before publishing, play it through, check it suits ages 5 to 12, and
            try it at phone width.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-bold text-gray-900">Card text</h2>
          <p className="mt-2 text-gray-800">{record.description}</p>
          {record.skills.length > 0 && (
            <p className="mt-2 text-sm text-gray-600">
              Skills: {record.skills.join(', ')}
            </p>
          )}
          {upload.pictureUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={upload.pictureUrl}
              alt="Card picture"
              className="mt-3 w-64 rounded border border-gray-200"
            />
          )}
        </section>
      </div>

      <UploadActions
        id={upload.id}
        status={upload.status}
        canPublish={canPublish(member)}
        publishPrUrl={upload.publishPrUrl}
      />
    </main>
  );
}
