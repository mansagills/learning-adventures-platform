'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import ScoreList, { type ScoreBoard } from './ScoreList';

/**
 * The high scores box on a game's page. It shows nothing until the scores
 * arrive, and nothing at all while high scores are switched off.
 */
export default function GameHighScores({ boardId }: { boardId: string }) {
  const [board, setBoard] = useState<ScoreBoard | null>(null);

  useEffect(() => {
    let live = true;
    fetch(`/api/arcade/scores?board=${encodeURIComponent(boardId)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (live && j?.enabled && j.board) setBoard(j.board);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [boardId]);

  if (!board) return null;

  return (
    <section
      aria-labelledby="game-high-scores"
      className="rounded-2xl border-2 border-pg-border bg-white p-5"
    >
      <h2 id="game-high-scores" className="font-display text-lg font-bold text-ink-900">
        High scores: {board.mode}
      </h2>
      <p className="mb-3 mt-1 text-sm text-ink-600">
        Make the top 10 and put your three initials on the board.
      </p>
      <ScoreList board={board} />
      <Link
        href="/arcade"
        className="mt-3 inline-block text-sm font-bold text-brand-600 hover:text-brand-700"
      >
        See every game&apos;s top scores
      </Link>
    </section>
  );
}
