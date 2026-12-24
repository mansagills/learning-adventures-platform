import { cleanLearner, type LearnerState } from '../../kit/learning/mastery';
import { SaveStore } from '../../kit/systems/save';
import { chapterDef, PLAYABLE } from './chapters';
import { cleanState, freshState, ALL_RES } from './sim';
import type { ChapterDef, SimState } from './types';

/**
 * What the game remembers, in this browser only: which chapters are open
 * and finished, the town in progress in each chapter, the story cards
 * earned, and the learner model. No names, nothing sent anywhere.
 */

export type ChapterId = ChapterDef['id'];
/** Every playable chapter, in the order they open. */
export const ORDER: ChapterId[] = PLAYABLE.map((c) => c.id);
const IDS = ORDER;
/** The chapters a new player can start with: Egypt in the north, or Great Zimbabwe in the south. */
export const STARTERS: ChapterId[] = ['egypt', 'zimbabwe'];

/**
 * The chapter that finishing `id` opens: the next one after it in time order
 * that is not open yet (or, if every later one is open, the first one still
 * closed). Two starting chapters mean two paths that meet.
 */
export function nextToOpen(open: readonly ChapterId[], id: ChapterId): ChapterId | null {
  const after = ORDER.slice(ORDER.indexOf(id) + 1).find((c) => !open.includes(c));
  return after ?? ORDER.find((c) => !open.includes(c)) ?? null;
}
/** The Trade Map's routes (tradeMap.ts), listed here so the save can check them without loading the map. */
export const ROUTE_IDS = ['nile', 'redsea', 'sahara', 'indian', 'niger', 'natal', 'swahili'];

export interface AkbSave {
  version: 1;
  /** Chapters the child can play (Egypt and Great Zimbabwe from the start; each finished chapter opens the next). */
  open: ChapterId[];
  done: ChapterId[];
  towns: Partial<Record<ChapterId, SimState>>;
  /** Story card titles earned, for the Griot's Book. */
  cards: string[];
  learner: LearnerState;
  recent: Partial<Record<ChapterId, string[]>>;
  introSeen: boolean;
  /** Chapters whose opening lines have been heard. */
  chapterIntros: ChapterId[];
  /** Game speed: 0 (paused), 1, 2 or 3. */
  speed: number;
  /** Tutorial step reached in each chapter; -1 when it is finished. */
  tutorial: Partial<Record<ChapterId, number>>;
  /** Free Build towns (a sandbox per finished chapter, kept apart from the story town). */
  free: Partial<Record<ChapterId, SimState>>;
  /** Trade Map routes drawn so far, in order. */
  routes: string[];
  /** The Trade Map finale is finished. */
  tradeMapDone: boolean;
}

export function freshSave(): AkbSave {
  return {
    version: 1,
    open: [...STARTERS],
    done: [],
    towns: {},
    cards: [],
    learner: {},
    recent: {},
    introSeen: false,
    chapterIntros: [],
    speed: 1,
    tutorial: {},
    free: {},
    routes: [],
    tradeMapDone: false,
  };
}

/** A Free Build town: every building open, the great work open, and plenty of goods to build with. */
export function freeTown(ch: ChapterDef, seed = 4242): SimState {
  const s = freshState(ch, seed);
  s.milestone = ch.milestones.length - 1;
  for (const r of ALL_RES) if (r !== 'food' && r !== 'water' && ch.resources.includes(r)) s.res[r] = 400;
  s.res.food = 40;
  s.res.water = 30;
  s.pop = Math.max(s.pop, 12);
  return s;
}

/** Every chapter is finished: the Trade Map opens. */
export function allDone(save: AkbSave): boolean {
  return ORDER.every((id) => save.done.includes(id));
}

const ids = (v: unknown): ChapterId[] => (Array.isArray(v) ? (v.filter((x) => IDS.includes(x as ChapterId)) as ChapterId[]) : []);

export function cleanSave(raw: unknown): AkbSave {
  const s = freshSave();
  if (typeof raw !== 'object' || raw === null) return s;
  const r = raw as Record<string, unknown>;
  s.open = [...new Set<ChapterId>([...STARTERS, ...ids(r.open)])];
  s.done = [...new Set(ids(r.done))];
  // A finished chapter opens the next one (this also opens new chapters for a save from before they were added).
  for (const id of s.done) if (!s.open.includes(id)) s.open.push(id);
  for (const id of s.done) {
    const later = ORDER.slice(ORDER.indexOf(id) + 1);
    if (later.length && !later.some((c) => s.open.includes(c))) s.open.push(later[0]);
  }
  const towns = (r.towns ?? {}) as Record<string, unknown>;
  for (const id of IDS) {
    const t = cleanState(towns[id], chapterDef(id));
    if (t) s.towns[id] = t;
  }
  s.cards = Array.isArray(r.cards)
    ? r.cards
        .filter((c): c is string => typeof c === 'string')
        .map((c) => c.slice(0, 80))
        .slice(0, 100)
    : [];
  s.learner = cleanLearner(r.learner);
  const recent = (r.recent ?? {}) as Record<string, unknown>;
  for (const id of IDS) if (Array.isArray(recent[id])) s.recent[id] = (recent[id] as unknown[]).filter((x): x is string => typeof x === 'string').slice(-8);
  s.introSeen = r.introSeen === true;
  s.chapterIntros = ids(r.chapterIntros);
  s.speed = typeof r.speed === 'number' && [0, 1, 2, 3].includes(r.speed) ? r.speed : 1;
  const tut = (r.tutorial ?? {}) as Record<string, unknown>;
  for (const id of IDS) if (typeof tut[id] === 'number' && Number.isFinite(tut[id])) s.tutorial[id] = Math.max(-1, Math.min(50, Math.floor(tut[id] as number)));
  const free = (r.free ?? {}) as Record<string, unknown>;
  for (const id of s.done) {
    const t = cleanState(free[id], chapterDef(id));
    if (t) s.free[id] = t;
  }
  s.routes = Array.isArray(r.routes) ? [...new Set(r.routes.filter((x): x is string => typeof x === 'string' && ROUTE_IDS.includes(x)))] : [];
  s.tradeMapDone = r.tradeMapDone === true && allDone(s);
  return s;
}

export const store = new SaveStore<AkbSave>('learningAdventures.kingdomBuilders', freshSave, cleanSave);
