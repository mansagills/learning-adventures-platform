'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { formatScore, unitLabel } from '@/lib/arcade/format';
import type { ScoreBoard } from './ScoreList';

export interface ArcadeGame {
  boardId: string;
  slug: string;
  title: string;
  mode: string;
  thumbnail: string;
  kind: 'points' | 'time';
  unit: string;
  decimals: number;
}

type State = { status: 'loading' } | { status: 'off' } | { status: 'on'; boards: ScoreBoard[] };

/**
 * Every arcade game with its top 3, for This week or All time. While high
 * scores are switched off (no score store yet), it lists the games with a
 * friendly "coming soon" note instead.
 */
export default function ArcadeBoards({ games }: { games: ArcadeGame[] }) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [period, setPeriod] = useState<'week' | 'all'>('week');

  useEffect(() => {
    let live = true;
    fetch('/api/arcade/summary', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!live) return;
        setState(j?.enabled ? { status: 'on', boards: j.boards } : { status: 'off' });
      })
      .catch(() => live && setState({ status: 'off' }));
    return () => {
      live = false;
    };
  }, []);

  const boards = state.status === 'on' ? state.boards : [];

  return (
    <div>
      {state.status === 'off' && (
        <p
          role="note"
          className="mb-6 rounded-2xl border-2 border-dashed border-pg-border bg-white p-4 font-semibold text-ink-700"
        >
          The high score boards are coming soon. You can already play every game below.
        </p>
      )}
      {state.status === 'on' && (
        <div role="group" aria-label="Which scores to show" className="mb-6 flex gap-2">
          {(['week', 'all'] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={period === p}
              onClick={() => setPeriod(p)}
              className={cn(
                'rounded-full border-2 px-4 py-2 font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-pg-violet focus:ring-offset-2',
                period === p
                  ? 'border-pg-border bg-pg-violet text-white'
                  : 'border-ink-200 bg-white text-ink-700 hover:border-pg-border'
              )}
            >
              {p === 'week' ? 'This week' : 'All time'}
            </button>
          ))}
        </div>
      )}
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {games.map((g) => {
          const board = boards.find((b) => b.id === g.boardId);
          const rows = board ? board[period] : [];
          return (
            <li
              key={g.boardId}
              className="flex flex-col overflow-hidden rounded-2xl border-2 border-pg-border bg-white shadow-pop-active"
            >
              <Link href={`/games/${g.slug}`} className="group block">
                <Image
                  src={g.thumbnail}
                  alt=""
                  width={640}
                  height={400}
                  className="aspect-[16/10] w-full object-cover transition group-hover:opacity-90"
                />
                <span className="block px-4 pt-3 font-display text-lg font-bold text-ink-900 group-hover:text-brand-700">
                  {g.title}
                </span>
              </Link>
              <p className="px-4 text-sm text-ink-600">
                {g.mode}: {unitLabel(g.kind, g.unit)}
              </p>
              {state.status === 'on' && (
                <ol className="mt-3 space-y-1 px-4">
                  {rows.length === 0 ? (
                    <li className="rounded-lg bg-ink-50 px-3 py-1.5 text-sm text-ink-600">
                      No scores yet. Be the first!
                    </li>
                  ) : (
                    rows.slice(0, 3).map((r) => (
                      <li
                        key={`${r.rank}-${r.initials}`}
                        className={cn(
                          'grid grid-cols-[1.5rem_3rem_1fr] items-center rounded-lg px-3 py-1 font-mono',
                          r.rank === 1 ? 'bg-amber-100 font-bold text-ink-900' : 'bg-ink-50 text-ink-800'
                        )}
                      >
                        <span className="text-ink-500">{r.rank}</span>
                        <span className="tracking-widest">{r.initials}</span>
                        <span className="text-right">{formatScore(r.score, g.kind, g.decimals)}</span>
                      </li>
                    ))
                  )}
                </ol>
              )}
              {state.status === 'loading' && (
                <div className="mx-4 mt-3 h-20 animate-pulse rounded-lg bg-ink-50" aria-hidden />
              )}
              <div className="mt-auto px-4 pb-4 pt-3">
                <Link
                  href={`/games/${g.slug}`}
                  className="text-sm font-bold text-brand-600 hover:text-brand-700"
                >
                  Play {g.title}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
