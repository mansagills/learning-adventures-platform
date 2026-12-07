'use client';

import { useId, useState } from 'react';
import { cn } from '@/lib/utils';
import { formatScore, unitLabel } from '@/lib/arcade/format';

export interface ScoreRow {
  rank: number;
  initials: string;
  score: number;
  member?: string;
}

export interface ScoreBoard {
  id: string;
  gameSlug: string;
  gameTitle: string;
  mode: string;
  kind: 'points' | 'time';
  unit: string;
  decimals: number;
  week: ScoreRow[];
  all: ScoreRow[];
}

/** One board with This week and All time tabs. */
export default function ScoreList({
  board,
  compact = false,
}: {
  board: ScoreBoard;
  compact?: boolean;
}) {
  const [period, setPeriod] = useState<'week' | 'all'>('week');
  const id = useId();
  const rows = board[period];
  const tabs = [
    { key: 'week' as const, label: 'This week' },
    { key: 'all' as const, label: 'All time' },
  ];

  return (
    <div>
      <div role="tablist" aria-label={`${board.mode} high scores`} className="flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`${id}-${t.key}`}
            aria-selected={period === t.key}
            aria-controls={`${id}-panel`}
            tabIndex={period === t.key ? 0 : -1}
            onClick={() => setPeriod(t.key)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                const next = period === 'week' ? 'all' : 'week';
                setPeriod(next);
                document.getElementById(`${id}-${next}`)?.focus();
              }
            }}
            className={cn(
              'flex-1 rounded-full border-2 px-3 py-1.5 text-sm font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-pg-violet focus:ring-offset-2',
              period === t.key
                ? 'border-pg-border bg-pg-violet text-white'
                : 'border-ink-200 bg-white text-ink-700 hover:border-pg-border'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <ol
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${period}`}
        className="mt-3 space-y-1"
      >
        {rows.length === 0 ? (
          <li className="rounded-lg bg-ink-50 px-3 py-2 text-sm text-ink-600">
            {period === 'week' ? 'No scores yet this week. Be the first!' : 'No scores yet. Be the first!'}
          </li>
        ) : (
          rows.slice(0, compact ? 3 : 10).map((r) => (
            <li
              key={`${r.rank}-${r.initials}`}
              className={cn(
                'grid grid-cols-[2rem_3.5rem_1fr] items-center rounded-lg px-3 py-1.5 font-mono text-base',
                r.rank === 1 ? 'bg-amber-100 font-bold text-ink-900' : 'bg-ink-50 text-ink-800'
              )}
            >
              <span className="text-ink-500">{r.rank}</span>
              <span className="tracking-widest">{r.initials}</span>
              <span className="text-right">{formatScore(r.score, board.kind, board.decimals)}</span>
            </li>
          ))
        )}
      </ol>
      <p className="mt-2 text-xs text-ink-500">{unitLabel(board.kind, board.unit)}</p>
    </div>
  );
}
