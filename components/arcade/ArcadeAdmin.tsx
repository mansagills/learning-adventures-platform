'use client';

import { useCallback, useEffect, useState } from 'react';
import { formatScore } from '@/lib/arcade/format';
import type { ScoreBoard, ScoreRow } from './ScoreList';

const KEY_STORE = 'la-arcade-admin-key';

function readKey(): string {
  try {
    return sessionStorage.getItem(KEY_STORE) ?? '';
  } catch {
    return '';
  }
}

function saveKey(key: string) {
  try {
    if (key) sessionStorage.setItem(KEY_STORE, key);
    else sessionStorage.removeItem(KEY_STORE);
  } catch {
    // Private windows can block storage; the key then lasts until reload.
  }
}

/**
 * Lists every board (top 100, this week and all time) with a Remove button
 * on each score. The key stays in this browser tab only (sessionStorage),
 * and every request sends it in the x-arcade-key header.
 */
export default function ArcadeAdmin() {
  const [key, setKey] = useState('');
  const [typed, setTyped] = useState('');
  const [boards, setBoards] = useState<ScoreBoard[] | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (k: string) => {
    setBusy(true);
    setMessage('');
    try {
      const r = await fetch('/api/arcade/admin', {
        headers: { 'x-arcade-key': k },
        cache: 'no-store',
      });
      const j = await r.json().catch(() => null);
      if (r.status === 401) {
        setMessage('That key did not work.');
        setKey('');
        saveKey('');
        setBoards(null);
      } else if (!r.ok) {
        setMessage(j?.error ?? 'Could not load the boards.');
      } else if (!j?.enabled) {
        setKey(k);
        saveKey(k);
        setBoards([]);
        setMessage('High scores are switched off: no score store is connected yet.');
      } else {
        setKey(k);
        saveKey(k);
        setBoards(j.boards);
      }
    } catch {
      setMessage('Could not reach the site. Try again.');
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    const k = readKey();
    if (k) void load(k);
  }, [load]);

  async function remove(board: ScoreBoard, row: ScoreRow) {
    if (!row.member) return;
    const ok = window.confirm(
      `Take ${row.initials} (${formatScore(row.score, board.kind, board.decimals)}) off ${board.gameTitle}? It comes off This week and All time.`
    );
    if (!ok) return;
    setBusy(true);
    try {
      const r = await fetch('/api/arcade/admin', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-arcade-key': key },
        body: JSON.stringify({ board: board.id, member: row.member }),
      });
      const j = await r.json().catch(() => null);
      setMessage(
        r.ok && j?.removed
          ? `Removed ${row.initials} from ${board.gameTitle}.`
          : j?.error ?? 'That score was already gone.'
      );
    } finally {
      setBusy(false);
    }
    await load(key);
  }

  if (!key) {
    return (
      <form
        className="mt-6 flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          if (typed.trim()) void load(typed.trim());
        }}
      >
        <label className="sr-only" htmlFor="arcade-key">
          Arcade key
        </label>
        <input
          id="arcade-key"
          type="password"
          autoComplete="off"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          placeholder="Arcade key"
          className="flex-1 rounded-xl border-2 border-pg-border px-4 py-2"
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-xl border-2 border-pg-border bg-pg-violet px-5 py-2 font-bold text-white disabled:opacity-60"
        >
          Open
        </button>
        {message && (
          <p role="alert" className="text-sm font-semibold text-red-700 sm:basis-full">
            {message}
          </p>
        )}
      </form>
    );
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => load(key)}
          disabled={busy}
          className="rounded-xl border-2 border-pg-border bg-white px-4 py-2 font-bold"
        >
          Refresh
        </button>
        <button
          type="button"
          onClick={() => {
            saveKey('');
            setKey('');
            setBoards(null);
            setTyped('');
          }}
          className="rounded-xl border-2 border-ink-200 bg-white px-4 py-2 font-bold text-ink-700"
        >
          Lock
        </button>
        <p role="status" className="text-sm font-semibold text-ink-700">
          {message}
        </p>
      </div>
      {boards?.map((b) => (
        <section key={b.id} className="mt-8">
          <h2 className="font-display text-xl font-bold text-ink-900">
            {b.gameTitle}: {b.mode}
          </h2>
          {(['week', 'all'] as const).map((p) => (
            <div key={p} className="mt-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-ink-500">
                {p === 'week' ? 'This week' : 'All time'} ({b[p].length})
              </h3>
              {b[p].length === 0 ? (
                <p className="text-sm text-ink-600">No scores.</p>
              ) : (
                <ol className="mt-1 divide-y divide-ink-100 rounded-xl border border-ink-200 bg-white">
                  {b[p].map((r) => (
                    <li
                      key={r.member ?? `${r.rank}-${r.initials}`}
                      className="flex items-center gap-3 px-3 py-1.5 font-mono"
                    >
                      <span className="w-8 text-ink-500">{r.rank}</span>
                      <span className="w-12 tracking-widest">{r.initials}</span>
                      <span className="flex-1">{formatScore(r.score, b.kind, b.decimals)}</span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => remove(b, r)}
                        aria-label={`Remove ${r.initials}, rank ${r.rank}, ${p === 'week' ? 'this week' : 'all time'}`}
                        className="rounded-lg border-2 border-red-700 px-2 py-0.5 font-sans text-sm font-bold text-red-700 hover:bg-red-50"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
