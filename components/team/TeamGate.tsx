import Link from 'next/link';
import type { TeamCheck } from '@/lib/team/members';
import SignOutButton from './SignOutButton';

/** What a signed-in person sees when their login isn't on the team. */
export function NotOnTeam({
  check,
}: {
  check: Exclude<TeamCheck, { status: 'member' }>;
}) {
  return (
    <main className="mx-auto max-w-lg px-4">
      <h1 className="text-2xl font-bold text-gray-900">Not set up yet</h1>
      <p className="mt-3 text-gray-700">
        {check.status === 'not-member'
          ? `You're signed in${check.email ? ` as ${check.email}` : ''}, but this login isn't set up for team uploads yet. Ask the site owner to add you.`
          : 'Sign in to use team uploads.'}
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/team/login" className="text-indigo-700 underline">
          Sign in with another login
        </Link>
        {check.status === 'not-member' && <SignOutButton />}
      </div>
    </main>
  );
}
