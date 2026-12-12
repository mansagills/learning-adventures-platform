import { cleanLearner, type LearnerState } from '../../kit/learning/mastery';
import { SaveStore } from '../../kit/systems/save';
import { chapterDef, PART1 } from './chapters';
import { cleanState } from './sim';
import type { ChapterDef, SimState } from './types';

/**
 * What the game remembers, in this browser only: which chapters are open
 * and finished, the town in progress in each chapter, the story cards
 * earned, and the learner model. No names, nothing sent anywhere.
 */

export type ChapterId = ChapterDef['id'];
const IDS: ChapterId[] = PART1.map((c) => c.id);

export interface AkbSave {
  version: 1;
  /** Chapters the child can play (Egypt from the start; each finished chapter opens the next). */
  open: ChapterId[];
  done: ChapterId[];
  towns: Partial<Record<ChapterId, SimState>>;
  /** Story card titles earned, for the Griot's Book (part 2). */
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
}

export function freshSave(): AkbSave {
  return {
    version: 1,
    open: ['egypt'],
    done: [],
    towns: {},
    cards: [],
    learner: {},
    recent: {},
    introSeen: false,
    chapterIntros: [],
    speed: 1,
    tutorial: {},
  };
}

const ids = (v: unknown): ChapterId[] => (Array.isArray(v) ? (v.filter((x) => IDS.includes(x as ChapterId)) as ChapterId[]) : []);

export function cleanSave(raw: unknown): AkbSave {
  const s = freshSave();
  if (typeof raw !== 'object' || raw === null) return s;
  const r = raw as Record<string, unknown>;
  s.open = [...new Set<ChapterId>(['egypt', ...ids(r.open)])];
  s.done = [...new Set(ids(r.done))];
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
  return s;
}

export const store = new SaveStore<AkbSave>('learningAdventures.kingdomBuilders', freshSave, cleanSave);
