/**
 * Where the high scores live.
 *
 * On the live site that is Upstash Redis, reached over its plain HTTPS (REST)
 * API, so no extra package is needed. Vercel's Upstash integration sets
 * KV_REST_API_URL and KV_REST_API_TOKEN (or UPSTASH_REDIS_REST_URL and
 * UPSTASH_REDIS_REST_TOKEN when Upstash is added directly).
 *
 * With neither set, the arcade is simply switched off on the live site and
 * previews (the games hide their boards), so the site still builds and runs
 * with no env vars. On a laptop (`npm run dev`) and in tests a small
 * in-memory store stands in, so the boards can be tried out.
 *
 * Boards are Redis sorted sets. A member is "<order>|<id>|<initials>": the
 * order part makes the earlier of two equal scores rank first.
 */

import type { BoardKind } from './boards';

export interface Entry {
  member: string;
  score: number;
}

export interface ArcadeStore {
  /** Save a run ticket for `ttl` seconds. */
  putTicket(id: string, data: string, ttl: number): Promise<void>;
  /** Read and delete a run ticket (it can only be used once). */
  takeTicket(id: string): Promise<string | null>;
  /** Count one more request for `key`; the count is forgotten after `ttl` seconds. */
  hit(key: string, ttl: number): Promise<number>;
  /** Add a score, then keep only the best `keep` (and let the key expire after `ttl` seconds, if given). */
  add(key: string, kind: BoardKind, entry: Entry, keep: number, ttl?: number): Promise<void>;
  /** The best `n` scores, best first. */
  top(key: string, kind: BoardKind, n: number): Promise<Entry[]>;
  /** 0-based place of a member, best first, or null when it isn't on the board. */
  rank(key: string, kind: BoardKind, member: string): Promise<number | null>;
  /** Take a score off a board. */
  remove(key: string, member: string): Promise<boolean>;
}

// ----------------------------------------------------------------- Upstash

type Cmd = Array<string | number>;

export class UpstashStore implements ArcadeStore {
  constructor(
    private readonly url: string,
    private readonly token: string,
  ) {}

  private async pipe(cmds: Cmd[]): Promise<unknown[]> {
    const res = await fetch(`${this.url.replace(/\/$/, '')}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cmds.map((c) => c.map(String))),
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`Upstash ${res.status}`);
    const out = (await res.json()) as Array<{ result?: unknown; error?: string }>;
    const bad = out.find((r) => r.error);
    if (bad) throw new Error(`Upstash: ${bad.error}`);
    return out.map((r) => r.result);
  }

  async putTicket(id: string, data: string, ttl: number): Promise<void> {
    await this.pipe([['SET', `arcade:t:${id}`, data, 'EX', ttl]]);
  }

  async takeTicket(id: string): Promise<string | null> {
    const [v] = await this.pipe([['GETDEL', `arcade:t:${id}`]]);
    return typeof v === 'string' ? v : null;
  }

  async hit(key: string, ttl: number): Promise<number> {
    const [n] = await this.pipe([
      ['INCR', key],
      ['EXPIRE', key, ttl, 'NX'],
    ]);
    return Number(n);
  }

  async add(key: string, kind: BoardKind, entry: Entry, keep: number, ttl?: number): Promise<void> {
    // Points: low scores are at the start (rank 0), so trim from the start.
    // Times: slow times are at the end, so trim from the end.
    const trim: Cmd =
      kind === 'points'
        ? ['ZREMRANGEBYRANK', key, 0, -(keep + 1)]
        : ['ZREMRANGEBYRANK', key, keep, -1];
    const cmds: Cmd[] = [['ZADD', key, entry.score, entry.member], trim];
    if (ttl) cmds.push(['EXPIRE', key, ttl]);
    await this.pipe(cmds);
  }

  async top(key: string, kind: BoardKind, n: number): Promise<Entry[]> {
    const cmd: Cmd = ['ZRANGE', key, 0, n - 1];
    if (kind === 'points') cmd.push('REV');
    cmd.push('WITHSCORES');
    const [flat] = await this.pipe([cmd]);
    const list = Array.isArray(flat) ? (flat as string[]) : [];
    const out: Entry[] = [];
    for (let i = 0; i + 1 < list.length; i += 2) out.push({ member: list[i], score: Number(list[i + 1]) });
    return out;
  }

  async rank(key: string, kind: BoardKind, member: string): Promise<number | null> {
    const [r] = await this.pipe([[kind === 'points' ? 'ZREVRANK' : 'ZRANK', key, member]]);
    return r === null || r === undefined ? null : Number(r);
  }

  async remove(key: string, member: string): Promise<boolean> {
    const [n] = await this.pipe([['ZREM', key, member]]);
    return Number(n) > 0;
  }
}

// ----------------------------------------------------------------- memory

/** A stand-in for laptops and tests. Everything is lost when the server stops. */
export class MemoryStore implements ArcadeStore {
  private readonly kv = new Map<string, { v: string; until: number }>();
  private readonly sets = new Map<string, Map<string, number>>();

  constructor(private readonly now: () => number = Date.now) {}

  private live(key: string) {
    const e = this.kv.get(key);
    if (e && e.until <= this.now()) {
      this.kv.delete(key);
      return undefined;
    }
    return e;
  }

  private sorted(key: string, kind: BoardKind): Entry[] {
    const set = this.sets.get(key);
    if (!set) return [];
    const list = Array.from(set).map(([member, score]) => ({ member, score }));
    // Same order Redis uses: by score, then by member; points boards reversed.
    list.sort((a, b) => a.score - b.score || (a.member < b.member ? -1 : a.member > b.member ? 1 : 0));
    return kind === 'points' ? list.reverse() : list;
  }

  async putTicket(id: string, data: string, ttl: number): Promise<void> {
    this.kv.set(`t:${id}`, { v: data, until: this.now() + ttl * 1000 });
  }

  async takeTicket(id: string): Promise<string | null> {
    const e = this.live(`t:${id}`);
    this.kv.delete(`t:${id}`);
    return e ? e.v : null;
  }

  async hit(key: string, ttl: number): Promise<number> {
    const e = this.live(key);
    const n = (e ? Number(e.v) : 0) + 1;
    this.kv.set(key, { v: String(n), until: e ? e.until : this.now() + ttl * 1000 });
    return n;
  }

  async add(key: string, kind: BoardKind, entry: Entry, keep: number): Promise<void> {
    const set = this.sets.get(key) ?? new Map<string, number>();
    set.set(entry.member, entry.score);
    this.sets.set(key, set);
    for (const drop of this.sorted(key, kind).slice(keep)) set.delete(drop.member);
  }

  async top(key: string, kind: BoardKind, n: number): Promise<Entry[]> {
    return this.sorted(key, kind).slice(0, n);
  }

  async rank(key: string, kind: BoardKind, member: string): Promise<number | null> {
    const i = this.sorted(key, kind).findIndex((e) => e.member === member);
    return i < 0 ? null : i;
  }

  async remove(key: string, member: string): Promise<boolean> {
    return this.sets.get(key)?.delete(member) ?? false;
  }
}

// ----------------------------------------------------------------- picking one

// Kept on globalThis so every route shares one store in `next dev`.
const g = globalThis as { __arcadeMemory?: MemoryStore | null };

/** The store to use, or null when the arcade is switched off. */
export function getArcadeStore(): ArcadeStore | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return new UpstashStore(url, token);
  if (process.env.NODE_ENV !== 'production' || process.env.ARCADE_MEMORY === 'true') {
    g.__arcadeMemory ??= new MemoryStore();
    return g.__arcadeMemory;
  }
  return null;
}

/** For tests: start from an empty in-memory store. */
export function resetMemoryStore(): void {
  g.__arcadeMemory = null;
}
