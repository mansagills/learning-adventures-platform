'use client';

import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await createClient().auth.signOut();
        router.replace('/team/login');
        router.refresh();
      }}
      className="text-sm text-gray-700 underline"
    >
      Sign out
    </button>
  );
}
