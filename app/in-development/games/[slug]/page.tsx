import { notFound } from 'next/navigation';
import GamePageView, { gamePageMetadata } from '@/components/play/GamePageView';
import { getVisibleFlaggedGame } from '@/lib/gameFlags';

/**
 * The page of a game still behind a Vercel Flag. Visitors never see this
 * address: the middleware shows it at the game's usual one, /games/<slug>.
 * It is made fresh on every visit, so switching the flag in the Vercel
 * dashboard takes effect without a new deploy. While the flag is off (and
 * without the tester pass) it shows "not found".
 *
 * Published games keep their pre-built pages in app/games/[gameId].
 */
export const dynamic = 'force-dynamic';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props) {
  const game = await getVisibleFlaggedGame(params.slug);
  return game ? gamePageMetadata(game) : {};
}

export default async function InDevelopmentGamePage({ params }: Props) {
  const game = await getVisibleFlaggedGame(params.slug);
  if (!game) notFound();
  return <GamePageView game={game} />;
}
