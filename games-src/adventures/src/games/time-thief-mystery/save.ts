import { SaveStore } from '../../kit/systems/save';
import type { Verdict } from './case';
import { HARLEM, JOBS } from './content';

/**
 * What Time Thief Mystery keeps in this browser for the Harlem case: the
 * level and setup (which visitor is Glint and which fact was changed), the
 * facts saved, the sources read, every Truth Lens check, who has been
 * talked to, the helper jobs, Glint's swaps, the Huddle tries, and whether
 * the case is solved; and, across plays, the levels solved and Glint's nest.
 * Everything is checked on the way in, so a damaged or hand-edited save
 * (or one from the first test slice) can never break the game.
 */
export type JobState = 'given' | 'done';

export interface CaseSave {
  version: 2;
  seed: number;
  level: number;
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
  /** Helper jobs this play. */
  jobs: Record<string, JobState>;
  /** Items picked up for jobs this play. */
  picked: string[];
  /** Papers Glint has swapped this play, and which of them are still wrong. */
  swapsMade: string[];
  swapped: string[];
  /** Seconds of play since the last swap. */
  swapClock: number;
  solved: boolean;
  stars: number;
  bestStars: number;
  casesSolved: number;
  /** Best stars per level solved ("1", "2", "3"). */
  levelStars: Record<string, number>;
  /** Changed facts won back from Glint (their true versions go in the nest). */
  nest: string[];
  /** Levels whose opening line has been heard. */
  levelIntros: number[];
  papersFixed: number;
  jobsDone: number;
}

const ids = (list: Array<{ id: string }>) => new Set(list.map((x) => x.id));
const PEOPLE = ids(HARLEM.people);
const FACTS = ids(HARLEM.facts);
const SOURCES = ids(HARLEM.sources);
const VERDICTS = new Set(['match', 'mismatch', 'silent']);
const JOB_IDS = new Set(JOBS.map((j) => j.id));
const ITEMS = new Set(JOBS.flatMap((j) => j.items));
const LEVELS = new Set(HARLEM.levels.map((l) => l.n));

export function freshSave(seed = Math.floor(Math.random() * 1e9)): CaseSave {
  return {
    version: 2,
    seed,
    level: 1,
    glint: '',
    change: '',
    plays: 0,
    openingSeen: false,
    talked: [],
    saved: [],
    read: [],
    checks: {},
    huddleTries: 0,
    jobs: {},
    picked: [],
    swapsMade: [],
    swapped: [],
    swapClock: 0,
    solved: false,
    stars: 0,
    bestStars: 0,
    casesSolved: 0,
    levelStars: {},
    nest: [],
    levelIntros: [],
    papersFixed: 0,
    jobsDone: 0,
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
  s.level = typeof r.level === 'number' && LEVELS.has(r.level) ? r.level : 1;
  const lv = HARLEM.levels.find((l) => l.n === s.level)!;
  const change = typeof r.change === 'string' && lv.changes.includes(r.change) ? r.change : '';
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
  if (r.jobs && typeof r.jobs === 'object')
    for (const [k, v] of Object.entries(r.jobs as Record<string, unknown>)) if (JOB_IDS.has(k) && (v === 'given' || v === 'done')) s.jobs[k] = v;
  s.picked = list(r.picked, ITEMS);
  s.swapsMade = list(r.swapsMade, SOURCES);
  s.swapped = list(r.swapped, SOURCES).filter((x) => s.swapsMade.includes(x));
  s.swapClock = num(r.swapClock, 0, 3600, 0);
  s.solved = r.solved === true && !!s.change;
  s.stars = num(r.stars, 0, 3, 0);
  s.bestStars = num(r.bestStars, 0, 3, 0);
  s.casesSolved = num(r.casesSolved, 0, 9999, 0);
  if (r.levelStars && typeof r.levelStars === 'object')
    for (const [k, v] of Object.entries(r.levelStars as Record<string, unknown>)) if (LEVELS.has(Number(k))) s.levelStars[String(Number(k))] = num(v, 1, 3, 1);
  // A save from the first test slice: a solved case counts as level 1 solved.
  if (r.version === 1 && s.casesSolved > 0 && !s.levelStars['1']) s.levelStars['1'] = Math.max(1, s.bestStars);
  s.nest = list(r.nest, new Set(HARLEM.changes));
  s.levelIntros = Array.isArray(r.levelIntros) ? [...new Set(r.levelIntros.filter((x): x is number => typeof x === 'number' && LEVELS.has(x)))] : [];
  s.papersFixed = num(r.papersFixed, 0, 9999, 0);
  s.jobsDone = num(r.jobsDone, 0, 9999, 0);
  return s;
}

/** The levels open to play: level 1, and each level after one that is solved. */
export function openLevels(s: CaseSave): number[] {
  return HARLEM.levels.map((l) => l.n).filter((n) => n === 1 || !!s.levelStars[String(n - 1)]);
}

/** The levels solved, in order. */
export const levelsSolved = (s: CaseSave): number[] => Object.keys(s.levelStars).map(Number).sort();

export const store = new SaveStore<CaseSave>('la.time-thief-mystery.v1', () => freshSave(), cleanSave);

/** Start a new play of the case: keep the totals, clear the clues. */
export function newPlay(prev: CaseSave, seed: number, level = 1): CaseSave {
  const s = freshSave(seed);
  s.level = level;
  s.plays = prev.plays;
  s.openingSeen = prev.openingSeen;
  s.bestStars = prev.bestStars;
  s.casesSolved = prev.casesSolved;
  s.levelStars = { ...prev.levelStars };
  s.nest = [...prev.nest];
  s.levelIntros = [...prev.levelIntros];
  s.papersFixed = prev.papersFixed;
  s.jobsDone = prev.jobsDone;
  return s;
}
