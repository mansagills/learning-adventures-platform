import { afterEach, describe, expect, it, vi } from 'vitest';
import { BOARDS, checkScore, getBoard } from '@/lib/arcade/boards';
import { isAllowedInitials } from '@/lib/arcade/initials';
import { MemoryStore } from '@/lib/arcade/store';
import { weekStart } from '@/lib/arcade/week';
import {
  adminRemove,
  createTicket,
  getSummary,
  isAdmin,
  saveScore,
  SAVES_PER_HOUR,
} from '@/lib/arcade/service';
import { games } from '@/lib/content/games';

const T0 = Date.UTC(2026, 11, 3, 20, 0, 0); // a Thursday

async function run(store: MemoryStore, board: string, initials: string, score: number, seconds = 61, at = T0) {
  const t = await createTicket(board, '1.2.3.4', store, at);
  if (!t.ok || !t.ticket) throw new Error('no ticket');
  return saveScore({ board, ticket: t.ticket, initials, score }, '1.2.3.4', store, at + seconds * 1000);
}

describe('arcade boards', () => {
  it('every board is a listed game', () => {
    const slugs = new Set(games.map((g) => g.slug));
    for (const b of BOARDS) expect(slugs.has(b.gameSlug), b.id).toBe(true);
    expect(new Set(BOARDS.map((b) => b.id)).size).toBe(BOARDS.length);
    expect(BOARDS).toHaveLength(8);
  });

  it('refuses impossible scores', () => {
    const clock = getBoard('time-attack-clock')!;
    expect(checkScore(clock, 30, 60)).toBeNull();
    expect(checkScore(clock, 500, 60)).toBe('too high');
    expect(checkScore(clock, 40, 5)).toBe('too fast');
    expect(checkScore(clock, 0, 60)).toBe('not a score');
    const gp = getBoard('rock-cycle-racing')!;
    expect(checkScore(gp, 95.4, 300)).toBeNull();
    expect(checkScore(gp, 10, 300)).toBe('too fast');
    expect(checkScore(gp, 400, 120)).toBe('too slow for the ticket');
    const rally = getBoard('math-race-rally')!;
    expect(checkScore(rally, 140, 40)).toBeNull();
    expect(checkScore(rally, 140, 3)).toBe('too quick');
  });
});

describe('initials', () => {
  it('takes exactly three letters A to Z', () => {
    expect(isAllowedInitials('ABC')).toBe(true);
    expect(isAllowedInitials('abc')).toBe(true);
    expect(isAllowedInitials('AB')).toBe(false);
    expect(isAllowedInitials('ABCD')).toBe(false);
    expect(isAllowedInitials('A1C')).toBe(false);
    expect(isAllowedInitials('ÄBC')).toBe(false);
    expect(isAllowedInitials(42)).toBe(false);
  });
  it('blocks rude words but keeps mild real initials', () => {
    for (const w of ['ASS', 'FUK', 'kkk', 'WTF', 'SEX']) expect(isAllowedInitials(w), w).toBe(false);
    for (const w of ['MAD', 'DAM', 'BOB', 'ZOE', 'AMY']) expect(isAllowedInitials(w), w).toBe(true);
  });
});

describe('the week', () => {
  it('starts on Monday, Pacific time', () => {
    expect(weekStart(new Date(T0))).toBe('2026-11-30');
    // Monday 7 AM UTC is still Sunday night in California.
    expect(weekStart(new Date(Date.UTC(2026, 11, 7, 7, 0)))).toBe('2026-11-30');
    expect(weekStart(new Date(Date.UTC(2026, 11, 7, 9, 0)))).toBe('2026-12-07');
  });
});

describe('saving scores', () => {
  it('ranks points high to low and keeps the earlier of a tie first', async () => {
    const store = new MemoryStore(() => T0);
    await run(store, 'time-attack-clock', 'AAA', 20);
    await run(store, 'time-attack-clock', 'BBB', 30, 61, T0 + 1000);
    const r = await run(store, 'time-attack-clock', 'CCC', 20, 61, T0 + 2000);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.board.week.map((x) => x.initials)).toEqual(['BBB', 'AAA', 'CCC']);
    expect(r.week).toBe(3);
    expect(r.all).toBe(3);
  });

  it('ranks times low to high', async () => {
    const store = new MemoryStore(() => T0);
    await run(store, 'rock-cycle-racing', 'SLO', 120.04, 400);
    const r = await run(store, 'rock-cycle-racing', 'FST', 88.26, 400, T0 + 1000);
    expect(r.ok && r.board.week.map((x) => [x.initials, x.score])).toEqual([
      ['FST', 88.3],
      ['SLO', 120],
    ]);
  });

  it('uses each ticket once and only for its board', async () => {
    const store = new MemoryStore(() => T0);
    const t = await createTicket('time-attack-clock', 'x', store, T0);
    if (!t.ok || !t.ticket) throw new Error('no ticket');
    const input = { board: 'time-attack-clock', ticket: t.ticket, initials: 'ABC', score: 12 };
    expect((await saveScore(input, 'x', store, T0 + 61_000)).ok).toBe(true);
    expect((await saveScore(input, 'x', store, T0 + 62_000)).ok).toBe(false);
    const t2 = await createTicket('math-dash', 'x', store, T0);
    if (!t2.ok || !t2.ticket) throw new Error('no ticket');
    const wrong = await saveScore({ ...input, ticket: t2.ticket }, 'x', store, T0 + 61_000);
    expect(wrong.ok).toBe(false);
  });

  it('refuses blocked initials and made-up tickets', async () => {
    const store = new MemoryStore(() => T0);
    const t = await createTicket('time-attack-clock', 'x', store, T0);
    if (!t.ok || !t.ticket) throw new Error('no ticket');
    const rude = await saveScore({ board: 'time-attack-clock', ticket: t.ticket, initials: 'ASS', score: 5 }, 'x', store, T0 + 61_000);
    expect(rude.ok).toBe(false);
    const fake = await saveScore({ board: 'time-attack-clock', ticket: '00000000-0000-0000-0000-000000000000', initials: 'ABC', score: 5 }, 'x', store, T0 + 61_000);
    expect(fake.ok).toBe(false);
  });

  it('limits saves from one address per hour', async () => {
    const store = new MemoryStore(() => T0);
    let last;
    for (let i = 0; i <= SAVES_PER_HOUR; i++) last = await run(store, 'time-attack-clock', 'ABC', 5);
    expect(last && !last.ok && last.status).toBe(429);
  });

  it('is off with no store, and the summary says so', async () => {
    const t = await createTicket('time-attack-clock', 'x', null);
    expect(t.ok && t.ticket).toBeNull();
    const s = await getSummary(null);
    expect(s.enabled).toBe(false);
    expect(s.boards).toHaveLength(8);
  });
});

describe('the private remove page', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('needs the exact key, and no key means nobody gets in', () => {
    vi.stubEnv('ARCADE_ADMIN_KEY', '');
    expect(isAdmin('anything')).toBe(false);
    vi.stubEnv('ARCADE_ADMIN_KEY', 'a-long-secret-key-123');
    expect(isAdmin('a-long-secret-key-123')).toBe(true);
    expect(isAdmin('a-long-secret-key-12')).toBe(false);
    expect(isAdmin(null)).toBe(false);
  });

  it('takes a score off both boards', async () => {
    const now = Date.now();
    const store = new MemoryStore(() => now);
    const r = await run(store, 'time-attack-clock', 'BAD', 9, 61, now);
    if (!r.ok) throw new Error('not saved');
    const s = await getSummary(store);
    const view = s.boards.find((b) => b.id === 'time-attack-clock')!;
    expect(view.week).toHaveLength(1);
    const { adminList } = await import('@/lib/arcade/service');
    const member = (await adminList(store)).boards.find((b) => b.id === 'time-attack-clock')!.all[0].member!;
    const out = await adminRemove({ board: 'time-attack-clock', member }, store);
    expect(out.ok && out.removed).toBe(true);
    const after = (await getSummary(store)).boards.find((b) => b.id === 'time-attack-clock')!;
    expect(after.week).toHaveLength(0);
    expect(after.all).toHaveLength(0);
  });
});
