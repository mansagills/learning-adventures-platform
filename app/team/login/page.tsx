import { Suspense } from 'react';
import TeamLoginForm from '@/components/team/TeamLoginForm';

export const dynamic = 'force-dynamic';

export default function TeamLoginPage() {
  return (
    <main className="mx-auto max-w-sm px-4">
      <h1 className="text-2xl font-bold text-gray-900">Team sign-in</h1>
      <p className="mt-2 text-sm text-gray-600">
        For the Learning Adventures team. Logins are set up by the owner.
      </p>
      <Suspense>
        <TeamLoginForm />
      </Suspense>
    </main>
  );
}
