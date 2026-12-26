import { SaveStore } from '../../kit/systems/save';
import type { Verdict } from './case';
import { HARLEM } from './content';

/**
 * What Time Thief Mystery keeps in this browser for the Harlem case: the
 * setup (which visitor is Glint and which fact was changed), the facts
 * saved, the sources read, every Truth Lens check, who has been talked to,
 * the Huddle tries, and whether the case is solved. Everything is checked
 * on the way in, so a damaged or hand-edited save can never break the game.
 */
export interface CaseSave {
  version: 1;
  seed: number;
  glint: string;
  change: string;
  plays: number;
  openingSeen: boolean;
  talked: string[];
  saved: string[];
  read: string[];
  /** Truth Lens checks, as "fact|source" keys. */
  checks: Record<string, Verdict>;
  huddleTries: number;
  solved: boolean;
  stars: number;
  bestStars: number;
  casesSolved: number;
}

const ids = (list: Array<{ id: string }>) => new Set(list.map((x) => x.id));
const PEOPLE = ids(HARLEM.people);
const FACTS = ids(HARLEM.facts);
const SOURCES = ids(HARLEM.sources);
const VERDICTS = new Set(['match', 'mismatch', 'silent']);

export function freshSave(seed = Math.floor(Math.random() * 1e9)): CaseSave {
  return {
    version: 1,
    seed,
    glint: '',
    change: '',
    plays: 0,
    openingSeen: false,
    talked: [],
    saved: [],
    read: [],
    checks: {},
    huddleTries: 0,
    solved: false,
    stars: 0,
    bestStars: 0,
    casesSolved: 0,
  };
}

const num = (v: unknown, lo: number, hi: number, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d);
const list = (v: unknown, ok: Set<string>) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && ok.has(x)))] : []);

export function cleanSave(raw: unknown): CaseSave {
  const s = freshSave();
  if (!raw || typeof raw !== 'object') return s;
  const r = raw as Record<string, unknown>;
  s.seed = num(r.seed, 0, 2 ** 31, s.seed);
  s.plays = num(r.plays, 0, 9999, 0);
  s.openingSeen = r.openingSeen === true;
  const change = typeof r.change === 'string' && HARLEM.changes.includes(r.change) ? r.change : '';
  const glint = typeof r.glint === 'string' && PEOPLE.has(r.glint) ? r.glint : '';
  if (change && glint) {
    s.change = change;
    s.glint = glint;
  }
  s.talked = list(r.talked, PEOPLE);
  s.saved = list(r.saved, FACTS);
  s.read = list(r.read, SOURCES);
  if (r.checks && typeof r.checks === 'object')
    for (const [k, v] of Object.entries(r.checks as Record<string, unknown>)) {
      const [f, src] = k.split('|');
      if (FACTS.has(f) && SOURCES.has(src) && typeof v === 'string' && VERDICTS.has(v)) s.checks[k] = v as Verdict;
    }
  s.huddleTries = num(r.huddleTries, 0, 999, 0);
  s.solved = r.solved === true && !!s.change;
  s.stars = num(r.stars, 0, 3, 0);
  s.bestStars = num(r.bestStars, 0, 3, 0);
  s.casesSolved = num(r.casesSolved, 0, 9999, 0);
  return s;
}

export const store = new SaveStore<CaseSave>('la.time-thief-mystery.v1', () => freshSave(), cleanSave);

/** Start a new play of the case: keep the totals, clear the clues. */
export function newPlay(prev: CaseSave, seed: number): CaseSave {
  const s = freshSave(seed);
  s.plays = prev.plays;
  s.openingSeen = prev.openingSeen;
  s.bestStars = prev.bestStars;
  s.casesSolved = prev.casesSolved;
  return s;
}
