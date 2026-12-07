import type { Metadata } from 'next';
import Container from '@/components/Container';
import ArcadeAdmin from '@/components/arcade/ArcadeAdmin';

export const metadata: Metadata = {
  title: 'Arcade: remove scores',
  robots: { index: false, follow: false },
};

/**
 * The private page for taking a bad score off a board. It does nothing
 * without the secret key saved in Vercel as ARCADE_ADMIN_KEY.
 */
export default function ArcadeAdminPage() {
  return (
    <Container size="sm" className="py-12">
      <h1 className="font-display text-3xl font-extrabold text-ink-900">Remove a score</h1>
      <p className="mt-2 text-ink-600">
        For the site team only. Enter the arcade key to see every board and take off a
        score with rude initials or a score that looks like cheating.
      </p>
      <ArcadeAdmin />
    </Container>
  );
}
