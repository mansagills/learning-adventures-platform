/**
 * The arcade's rules, kept apart from the web routes so they can be tested:
 * start a run (a ticket), save a score, read a board, and the private
 * remove page's list and remove.
 *
 * What is kept: the three letters, the score, and the time it was saved.
 * Nothing else about the child or their device. The rate limit uses a
 * one-way hash of the network address that is forgotten within the hour.
 */

import { createHash, randomUUID, timingSafeEqual } from 'crypto';
import { BOARDS, checkScore, getBoard, roundScore, type ArcadeBoard } from './boards';
import { isAllowedInitials, normalizeInitials } from './initials';
import { getArcadeStore, type ArcadeStore, type Entry } from './store';
import { weekStart } from './week';

/** How many scores each board keeps. */
export const KEEP = 100;
/** How many each board shows. */
export const SHOW = 10;
/** A ticket lasts two hours (long enough for a slow Grand Prix). */
export const TICKET_SECONDS = 2 * 60 * 60;
/** A weekly board is kept three weeks, then Redis deletes it by itself. */
export const WEEK_KEEP_SECONDS = 21 * 24 * 60 * 60;
/** Saves and tickets allowed from one network address per hour. */
export const SAVES_PER_HOUR = 30;
export const TICKETS_PER_HOUR = 200;

export type Period = 'week' | 'all';

export interface Row {
  rank: number;
  initials: string;
  score: number;
  /** Only on the private remove page. */
  member?: string;
}

export interface BoardView {
  id: string;
  gameSlug: string;
  gameTitle: string;
  mode: string;
  kind: ArcadeBoard['kind'];
  unit: string;
  decimals: number;
  week: Row[];
  all: Row[];
}

export const boardKey = (board: ArcadeBoard, period: Period, when = new Date()): string =>
  period === 'all' ? `arcade:${board.id}:all` : `arcade:${board.id}:w:${weekStart(when)}`;

function initialsOf(member: string): string {
  return member.split('|')[2] ?? '???';
}

function rows(list: Entry[], withMember = false): Row[] {
  return list.map((e, i) => ({
    rank: i + 1,
    initials: initialsOf(e.member),
    score: e.score,
    ...(withMember ? { member: e.member } : {}),
  }));
}

/** A one-way, salted hash of the network address, for the rate limit only. */
export function hashAddress(ip: string): string {
  const salt = process.env.ARCADE_ADMIN_KEY || 'learning-adventures-arcade';
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 24);
}

function meta(board: ArcadeBoard) {
  const { id, gameSlug, gameTitle, mode, kind, unit, decimals } = board;
  return { id, gameSlug, gameTitle, mode, kind, unit, decimals };
}

export type Result<T> = ({ ok: true } & T) | { ok: false; status: number; error: string };

// ----------------------------------------------------------------- tickets

export async function createTicket(
  boardId: unknown,
  ip: string,
  store: ArcadeStore | null = getArcadeStore(),
  now = Date.now(),
): Promise<Result<{ ticket: string | null }>> {
  const board = getBoard(String(boardId));
  if (!board) return { ok: false, status: 404, error: 'No such board' };
  if (!store) return { ok: true, ticket: null };
  const used = await store.hit(`arcade:rl:t:${hashAddress(ip)}`, 3600);
  if (used > TICKETS_PER_HOUR) return { ok: false, status: 429, error: 'Too many runs, try later' };
  const ticket = randomUUID();
  await store.putTicket(ticket, JSON.stringify({ board: board.id, t: now }), TICKET_SECONDS);
  return { ok: true, ticket };
}

// ----------------------------------------------------------------- reading

export async function readBoard(
  board: ArcadeBoard,
  store: ArcadeStore,
  n = SHOW,
  withMember = false,
  when = new Date(),
): Promise<BoardView> {
  const [week, all] = await Promise.all([
    store.top(boardKey(board, 'week', when), board.kind, n),
    store.top(boardKey(board, 'all', when), board.kind, n),
  ]);
  return { ...meta(board), week: rows(week, withMember), all: rows(all, withMember) };
}

export async function getBoardView(
  boardId: unknown,
  store: ArcadeStore | null = getArcadeStore(),
): Promise<Result<{ enabled: boolean; board: BoardView | ReturnType<typeof meta> }>> {
  const board = getBoard(String(boardId));
  if (!board) return { ok: false, status: 404, error: 'No such board' };
  if (!store) return { ok: true, enabled: false, board: meta(board) };
  return { ok: true, enabled: true, board: await readBoard(board, store) };
}

/** Every board's top 3, for the Arcade page. */
export async function getSummary(
  store: ArcadeStore | null = getArcadeStore(),
): Promise<{ enabled: boolean; boards: BoardView[] }> {
  if (!store) {
    return { enabled: false, boards: BOARDS.map((b) => ({ ...meta(b), week: [], all: [] })) };
  }
  return { enabled: true, boards: await Promise.all(BOARDS.map((b) => readBoard(b, store, 3))) };
}

// ----------------------------------------------------------------- saving

export interface SaveInput {
  board?: unknown;
  ticket?: unknown;
  initials?: unknown;
  score?: unknown;
}

export async function saveScore(
  input: SaveInput,
  ip: string,
  store: ArcadeStore | null = getArcadeStore(),
  now = Date.now(),
): Promise<Result<{ week: number | null; all: number | null; board: BoardView }>> {
  const board = getBoard(String(input.board));
  if (!board) return { ok: false, status: 404, error: 'No such board' };
  if (!store) return { ok: false, status: 503, error: 'High scores are off' };
  const initials = normalizeInitials(input.initials);
  if (!isAllowedInitials(initials)) return { ok: false, status: 400, error: 'Pick three other letters' };
  const score = roundScore(board, Number(input.score));
  if (typeof input.ticket !== 'string' || !/^[0-9a-f-]{36}$/.test(input.ticket)) {
    return { ok: false, status: 400, error: 'No run ticket' };
  }

  const used = await store.hit(`arcade:rl:s:${hashAddress(ip)}`, 3600);
  if (used > SAVES_PER_HOUR) return { ok: false, status: 429, error: 'Too many saves, try later' };

  // The ticket is used up even when the score is refused, so it can't be retried.
  const raw = await store.takeTicket(input.ticket);
  let t: { board?: string; t?: number } = {};
  try {
    t = raw ? JSON.parse(raw) : {};
  } catch {
    t = {};
  }
  if (t.board !== board.id || typeof t.t !== 'number') {
    return { ok: false, status: 400, error: 'That run ticket was already used or has run out' };
  }
  const problem = checkScore(board, score, (now - t.t) / 1000);
  if (problem) return { ok: false, status: 400, error: `Score not accepted (${problem})` };

  // Earlier saves of an equal score rank first: points boards list members
  // backwards, so their order part counts down instead of up.
  const order = board.kind === 'points' ? 9_999_999_999_999 - now : now;
  const member = `${String(order).padStart(13, '0')}|${input.ticket.slice(0, 8)}|${initials}`;
  const when = new Date(now);
  const weekKey = boardKey(board, 'week', when);
  const allKey = boardKey(board, 'all', when);
  await store.add(weekKey, board.kind, { member, score }, KEEP, WEEK_KEEP_SECONDS);
  await store.add(allKey, board.kind, { member, score }, KEEP);
  const [week, all] = await Promise.all([
    store.rank(weekKey, board.kind, member),
    store.rank(allKey, board.kind, member),
  ]);
  return {
    ok: true,
    week: week === null ? null : week + 1,
    all: all === null ? null : all + 1,
    board: await readBoard(board, store, SHOW, false, when),
  };
}

// ----------------------------------------------------------------- the private remove page

/** True when `given` matches ARCADE_ADMIN_KEY (and a key is set at all). */
export function isAdmin(given: string | null | undefined): boolean {
  const key = process.env.ARCADE_ADMIN_KEY;
  if (!key || key.length < 12 || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(key);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function adminList(
  store: ArcadeStore | null = getArcadeStore(),
): Promise<{ enabled: boolean; boards: BoardView[] }> {
  if (!store) return { enabled: false, boards: [] };
  return { enabled: true, boards: await Promise.all(BOARDS.map((b) => readBoard(b, store, KEEP, true))) };
}

export async function adminRemove(
  input: { board?: unknown; member?: unknown },
  store: ArcadeStore | null = getArcadeStore(),
): Promise<Result<{ removed: boolean }>> {
  const board = getBoard(String(input.board));
  if (!board) return { ok: false, status: 404, error: 'No such board' };
  if (!store) return { ok: false, status: 503, error: 'High scores are off' };
  if (typeof input.member !== 'string' || input.member.length > 64) return { ok: false, status: 400, error: 'No score picked' };
  // A score sits on this week's board and the all-time board: take it off both.
  const [week, all] = await Promise.all([
    store.remove(boardKey(board, 'week'), input.member),
    store.remove(boardKey(board, 'all'), input.member),
  ]);
  return { ok: true, removed: week || all };
}
