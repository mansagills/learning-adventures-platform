import Container from '@/components/Container';
import ArcadeBoards, { type ArcadeGame } from '@/components/arcade/ArcadeBoards';
import { BOARDS } from '@/lib/arcade/boards';
import { getGame } from '@/lib/content/games';
import { generateMetadata as seoMetadata } from '@/lib/seo';

export const metadata = seoMetadata({
  title: 'Arcade High Scores | Learning Adventures',
  description:
    'See the top scores in our free learning games, this week and of all time, and put your three initials on the board.',
  path: '/arcade',
});

export default function ArcadePage() {
  const arcadeGames: ArcadeGame[] = BOARDS.flatMap((b) => {
    const game = getGame(b.gameSlug);
    if (!game) return [];
    return [
      {
        boardId: b.id,
        slug: game.slug,
        title: game.title,
        mode: b.mode,
        thumbnail: game.thumbnail,
        kind: b.kind,
        unit: b.unit,
        decimals: b.decimals,
      },
    ];
  });

  return (
    <div className="bg-dot-grid pb-20">
      <Container className="pt-12 pb-8">
        <p className="font-bold uppercase tracking-wider text-brand-600">Arcade</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold text-ink-900 md:text-5xl">
          High scores
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-600">
          Play one of these games, make the top 10 and save your score with three
          letters, just like an arcade. Boards start fresh every Monday, and the best
          scores ever stay on All time.
        </p>
      </Container>
      <Container>
        <ArcadeBoards games={arcadeGames} />
      </Container>
    </div>
  );
}
