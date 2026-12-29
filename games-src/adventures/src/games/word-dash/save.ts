import { cleanLearner, type LearnerState } from '../../kit/learning/mastery';
import { SaveStore } from '../../kit/systems/save';
import { COURSE_IDS, GATE_ITEMS, type CourseId } from './content';
import { cleanOutfit, DEFAULT_OUTFIT, type Outfit } from './wardrobe';

/**
 * What Word Dash keeps in this browser: the courses finished, stars, best
 * places, show points, the outfit, the gates to practice, and the learner
 * model. Everything is checked on the way in, so an old or broken save can
 * never break the game.
 */
export interface DashSave {
  version: 1;
  /** 0 = not asked yet; 1 = grade 2, 2 = grade 3, 3 = grades 4 and 5 (the starting level). */
  grade: 0 | 1 | 2 | 3;
  /** Courses finished at least once. */
  coursesDone: CourseId[];
  /** The two stars per course: top three, and every gate right the first time. */
  stars: Record<CourseId, { top: boolean; gates: boolean }>;
  /** Best place and time per course (place 0 = not raced). */
  best: Record<CourseId, { place: number; time: number }>;
  races: Record<CourseId, number>;
  /** Show points earned in every race (they open wardrobe pieces; never spent). */
  points: number;
  shows: { runs: number; wins: number; bestPlace: number };
  /** The Big Show (the finale): runs, best place, and its three stars (the show podium, winning it, every Grand Stage gate right the first time). */
  big: { runs: number; wins: number; bestPlace: number; podium: boolean; win: boolean; gates: boolean };
  outfit: Outfit;
  /** Gate question ids the child got wrong, to bring back in a practice lap. */
  missed: string[];
  /** Gate question ids asked lately (every question comes up before any repeats). */
  recent: string[];
  learner: LearnerState;
  easy: boolean;
  /** Simpler graphics, for slower computers and phones. */
  lowDetail: boolean;
  /** A steadier camera. */
  steady: boolean;
  seed: number;
  openingSeen: boolean;
  showSeen: boolean;
  /** Coach Rosa has said that the Big Show is open, and introduced it. */
  bigOpenSeen: boolean;
  bigSeen: boolean;
}

const perCourse = <T>(make: () => T): Record<CourseId, T> => Object.fromEntries(COURSE_IDS.map((id) => [id, make()])) as Record<CourseId, T>;

export function freshSave(): DashSave {
  return {
    version: 1,
    grade: 0,
    coursesDone: [],
    stars: perCourse(() => ({ top: false, gates: false })),
    best: perCourse(() => ({ place: 0, time: 0 })),
    races: perCourse(() => 0),
    points: 0,
    shows: { runs: 0, wins: 0, bestPlace: 0 },
    big: { runs: 0, wins: 0, bestPlace: 0, podium: false, win: false, gates: false },
    outfit: { ...DEFAULT_OUTFIT },
    missed: [],
    recent: [],
    learner: {},
    easy: false,
    lowDetail: false,
    steady: false,
    seed: Math.floor(Math.random() * 1e9),
    openingSeen: false,
    showSeen: false,
    bigOpenSeen: false,
    bigSeen: false,
  };
}

const ITEM_IDS = new Set(GATE_ITEMS.map((g) => g.id));

/** All the stars there are: two per course and three in the Big Show. */
export const MAX_STARS = COURSE_IDS.length * 2 + 3;

/** Stars won so far (two per course, three in the Big Show). */
export function totalStars(s: Pick<DashSave, 'stars'> & { big?: Pick<DashSave['big'], 'podium' | 'win' | 'gates'> }): number {
  const courses = COURSE_IDS.reduce((n, id) => n + (s.stars[id].top ? 1 : 0) + (s.stars[id].gates ? 1 : 0), 0);
  const b = s.big;
  return courses + (b ? Number(b.podium) + Number(b.win) + Number(b.gates) : 0);
}

export function cleanSave(raw: unknown): DashSave {
  const d = freshSave();
  if (typeof raw !== 'object' || raw === null) return d;
  const r = raw as Record<string, unknown>;
  const obj = (v: unknown) => (typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {});
  const num = (v: unknown, max: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, v)) : 0);
  const only = <T extends string>(v: unknown, list: readonly T[]): T[] => (Array.isArray(v) ? list.filter((x) => (v as unknown[]).includes(x)) : []);
  const ids = (v: unknown, max: number) => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && ITEM_IDS.has(x)))].slice(-max) : []);
  const stars = perCourse(() => ({ top: false, gates: false }));
  const best = perCourse(() => ({ place: 0, time: 0 }));
  const races = perCourse(() => 0);
  for (const id of COURSE_IDS) {
    const st = obj(obj(r.stars)[id]);
    stars[id] = { top: st.top === true, gates: st.gates === true };
    const b = obj(obj(r.best)[id]);
    best[id] = { place: Math.floor(num(b.place, 9)), time: num(b.time, 3600) };
    races[id] = Math.floor(num(obj(r.races)[id], 1e6));
  }
  const points = Math.floor(num(r.points, 1e7));
  const shows = obj(r.shows);
  const bg = obj(r.big);
  const big = {
    runs: Math.floor(num(bg.runs, 1e6)),
    wins: Math.floor(num(bg.wins, 1e6)),
    bestPlace: Math.floor(num(bg.bestPlace, 9)),
    podium: bg.podium === true,
    win: bg.win === true,
    gates: bg.gates === true,
  };
  const grade = [0, 1, 2, 3].includes(r.grade as number) ? (r.grade as 0 | 1 | 2 | 3) : 0;
  return {
    version: 1,
    grade,
    coursesDone: only(r.coursesDone, COURSE_IDS),
    stars,
    best,
    races,
    points,
    shows: { runs: Math.floor(num(shows.runs, 1e6)), wins: Math.floor(num(shows.wins, 1e6)), bestPlace: Math.floor(num(shows.bestPlace, 9)) },
    big,
    outfit: cleanOutfit(r.outfit, totalStars({ stars, big }), points),
    missed: ids(r.missed, 12),
    recent: ids(r.recent, 60),
    learner: cleanLearner(r.learner),
    easy: r.easy === true,
    lowDetail: r.lowDetail === true,
    steady: r.steady === true,
    seed: typeof r.seed === 'number' && Number.isFinite(r.seed) ? Math.floor(Math.abs(r.seed)) % 2 ** 31 : d.seed,
    openingSeen: r.openingSeen === true,
    showSeen: r.showSeen === true,
    bigOpenSeen: r.bigOpenSeen === true,
    bigSeen: r.bigSeen === true,
  };
}

/** Courses open in order: each one after the one before it is finished. */
export function courseOpen(s: Pick<DashSave, 'coursesDone'>, id: CourseId): boolean {
  const i = COURSE_IDS.indexOf(id);
  return i === 0 || s.coursesDone.includes(COURSE_IDS[i - 1]);
}

/** A show of three races opens once three courses are open. */
export const showOpen = (s: Pick<DashSave, 'coursesDone'>): boolean => courseOpen(s, COURSE_IDS[2]);

/** The courses open right now. */
export const openCourses = (s: Pick<DashSave, 'coursesDone'>): CourseId[] => COURSE_IDS.filter((id) => courseOpen(s, id));

/** The Big Show opens once all five courses are finished. */
export const bigShowOpen = (s: Pick<DashSave, 'coursesDone'>): boolean => COURSE_IDS.every((id) => s.coursesDone.includes(id));

export const store = new SaveStore<DashSave>('wordDash.save', freshSave, cleanSave);
