import { cleanLearner, type LearnerState } from '../../kit/learning/mastery';
import { SaveStore } from '../../kit/systems/save';
import { FAMILY, type Rock } from './cycle';
import { GEAR_IDS, type GearId } from './garage';
import { LAB_IDS, type LabId } from './lab';
import { LEGS, TRACK_IDS, type Leg, type TrackId } from './tracks';

/**
 * What Rock Cycle Racing keeps in this browser: the races finished, the
 * rocks collected, stars, the Volcano Lab, the gear switched off, and the
 * learner model. Everything is checked on the way in, so an old or broken
 * save can never break the game.
 */
export interface RockSave {
  version: 1;
  /** Tracks finished at least once. */
  tracksDone: TrackId[];
  /** The Order Card rocks finished as, per track. */
  ordersMet: Record<TrackId, Rock[]>;
  /** Rocks the racer has finished as (the Rock Collection). */
  rocks: Rock[];
  /** The most gate stars won in one race, per track. */
  stars: Record<TrackId, number>;
  /** Races run, per track (it picks the next Order Card). */
  raceCount: Record<TrackId, number>;
  /** Legs whose talk-it-through is done (one more star each). */
  debriefDone: Leg[];
  /** Volcano Lab stations finished (each gives a postcard). */
  lab: LabId[];
  /** Gear the player switched off for now. */
  gearOff: GearId[];
  easy: boolean;
  /** Simpler graphics, for slower computers and phones. */
  lowDetail: boolean;
  /** Question ids asked lately, per leg (every question comes up before any repeats). */
  recent: Record<Leg, string[]>;
  learner: LearnerState;
  seed: number;
  /** Tracks whose host has given the welcome talk. */
  introSeen: TrackId[];
  openingSeen: boolean;
  /** The note that half 1 is done has been shown (kept so old saves load). */
  halfDoneSeen: boolean;
  /** The Grand Prix: runs finished, the best stars won (0 to 2), and Chain Cards finished. */
  gp: { runs: number; best: number; chains: number[] };
  /** Dr. Ana has opened the Grand Prix. */
  gpSeen: boolean;
}

const perTrack = <T>(make: () => T): Record<TrackId, T> => Object.fromEntries(TRACK_IDS.map((id) => [id, make()])) as Record<TrackId, T>;
const perLeg = <T>(make: () => T): Record<Leg, T> => Object.fromEntries(LEGS.map((l) => [l, make()])) as Record<Leg, T>;

export function freshSave(): RockSave {
  return {
    version: 1,
    tracksDone: [],
    ordersMet: perTrack(() => []),
    rocks: [],
    stars: perTrack(() => 0),
    raceCount: perTrack(() => 0),
    debriefDone: [],
    lab: [],
    gearOff: [],
    easy: false,
    lowDetail: false,
    recent: perLeg(() => []),
    learner: {},
    seed: Math.floor(Math.random() * 1e9),
    introSeen: [],
    openingSeen: false,
    halfDoneSeen: false,
    gp: { runs: 0, best: 0, chains: [] },
    gpSeen: false,
  };
}

const ROCKS = Object.keys(FAMILY) as Rock[];

export function cleanSave(raw: unknown): RockSave {
  const d = freshSave();
  if (typeof raw !== 'object' || raw === null) return d;
  const r = raw as Record<string, unknown>;
  const only = <T extends string>(v: unknown, list: readonly T[]): T[] => (Array.isArray(v) ? list.filter((x) => (v as unknown[]).includes(x)) : []);
  const obj = (v: unknown) => (typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {});
  const num = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0);
  const ordersMet = perTrack<Rock[]>(() => []);
  const stars = perTrack(() => 0);
  const raceCount = perTrack(() => 0);
  for (const id of TRACK_IDS) {
    ordersMet[id] = only(obj(r.ordersMet)[id], ROCKS);
    stars[id] = num(obj(r.stars)[id], 2);
    raceCount[id] = num(obj(r.raceCount)[id], 100000);
  }
  const recent = perLeg<string[]>(() => []);
  for (const leg of LEGS) {
    const v = obj(r.recent)[leg];
    if (Array.isArray(v)) recent[leg] = v.filter((x): x is string => typeof x === 'string' && x.length < 60).slice(-40);
  }
  return {
    version: 1,
    tracksDone: only(r.tracksDone, TRACK_IDS),
    ordersMet,
    rocks: only(r.rocks, ROCKS),
    stars,
    raceCount,
    debriefDone: only(r.debriefDone, LEGS),
    lab: only(r.lab, LAB_IDS),
    gearOff: only(r.gearOff, GEAR_IDS),
    easy: r.easy === true,
    lowDetail: r.lowDetail === true,
    recent,
    learner: cleanLearner(r.learner),
    seed: typeof r.seed === 'number' && Number.isFinite(r.seed) ? Math.floor(Math.abs(r.seed)) % 2 ** 31 : d.seed,
    introSeen: only(r.introSeen, TRACK_IDS),
    openingSeen: r.openingSeen === true,
    halfDoneSeen: r.halfDoneSeen === true,
    gp: {
      runs: num(obj(r.gp).runs, 100000),
      best: num(obj(r.gp).best, 2),
      chains: Array.isArray(obj(r.gp).chains) ? [0, 1].filter((i) => (obj(r.gp).chains as unknown[]).includes(i)) : [],
    },
    gpSeen: r.gpSeen === true,
  };
}

/** All the stars won: the best per track (two gates each), one per leg talk, and up to two in the Grand Prix (22 in all). */
export function totalStars(s: RockSave): number {
  return TRACK_IDS.reduce((n, id) => n + s.stars[id], 0) + s.debriefDone.length + s.gp.best;
}

/** The Grand Prix opens once all eight tracks are raced. */
export const gpOpen = (s: RockSave): boolean => TRACK_IDS.every((id) => s.tracksDone.includes(id));

export const store = new SaveStore<RockSave>('rockCycleRacing.save', freshSave, cleanSave);
