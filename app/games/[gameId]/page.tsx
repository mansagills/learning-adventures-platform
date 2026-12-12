import { notFound } from 'next/navigation';
import GamePageView, { gamePageMetadata } from '@/components/play/GamePageView';
import { games, getGame, isFlaggedSlug } from '@/lib/content/games';
import ReactGamePage from './ReactGamePage';

interface GamePageProps {
  params: { gameId: string };
}

// Pre-build a page for every HTML game. Other ids (React component games
// registered in lib/gameLoader.ts) still render on demand.
export function generateStaticParams() {
  return games.map((game) => ({ gameId: game.slug }));
}

export function generateMetadata({ params }: GamePageProps) {
  const game = getGame(params.gameId);
  if (!game) return {};
  return gamePageMetadata(game);
}

export default function GamePage({ params }: GamePageProps) {
  const game = getGame(params.gameId);
  if (!game) {
    // A game still behind a Vercel Flag is served by
    // app/in-development/games/[slug] (the middleware sends its address
    // there), so it never shows here.
    if (isFlaggedSlug(params.gameId)) notFound();
    return <ReactGamePage gameId={params.gameId} />;
  }
  return <GamePageView game={game} />;
}
