import { COURSE_IDS, GATE_BONUS, PLACE_POINTS, type CourseId } from './content';
import type { DashResult, RunnerResult } from './race';
import { totalStars, type DashSave } from './save';
import type { GateItem } from './content';

/**
 * Show points and recording a race in the save. Pure functions, so the tests
 * can check them without a screen.
 */

/** Points for one race: by place, plus a bonus for every gate right the first time. */
export const racePoints = (place: number, firstTry: number): number => (PLACE_POINTS[place - 1] ?? 1) + firstTry * GATE_BONUS;

/** A show in progress: the total points of every runner after each race. */
export interface ShowState {
  n: number;
  courses: CourseId[];
  totals: Record<string, { name: string; points: number; player: boolean }>;
  /** The child's points per race, for the summary. */
  races: Array<{ course: CourseId; place: number; points: number }>;
}

export function newShow(courses: CourseId[]): ShowState {
  return { n: 0, courses, totals: {}, races: [] };
}

/** Add one race's results to the show. */
export function addToShow(show: ShowState, course: CourseId, all: RunnerResult[]): void {
  for (const r of all) {
    const t = (show.totals[r.id] ??= { name: r.name, points: 0, player: r.player });
    t.points += racePoints(r.place, r.firstTry);
  }
  const me = all.find((r) => r.player);
  if (me) show.races.push({ course, place: me.place, points: racePoints(me.place, me.firstTry) });
  show.n++;
}

/** Record the end of a Big Show: its runs, best place and podium and win stars. */
export function recordBigShow(s: DashSave, place: number): void {
  s.big.runs++;
  if (place === 1) s.big.wins++;
  if (!s.big.bestPlace || place < s.big.bestPlace) s.big.bestPlace = place;
  if (place <= 3) s.big.podium = true;
  if (place === 1) s.big.win = true;
}

/** The show table: highest points first (ties go to the child, then by name). */
export function showTable(show: ShowState): Array<{ id: string; name: string; points: number; player: boolean; place: number }> {
  return Object.entries(show.totals)
    .map(([id, t]) => ({ id, ...t }))
    .sort((a, b) => b.points - a.points || Number(b.player) - Number(a.player) || a.name.localeCompare(b.name))
    .map((r, i) => ({ ...r, place: i + 1 }));
}

/** What a race changed, for the toasts. */
export interface RaceGain {
  points: number;
  newStars: number;
  newCourse: boolean;
  starsBefore: number;
  pointsBefore: number;
}

/** Record a finished race in the save. A Big Show race (`big`) gives points but no course stars: the Big Show has its own three. */
export function recordRace(s: DashSave, r: DashResult, big = false): RaceGain {
  const starsBefore = totalStars(s);
  const pointsBefore = s.points;
  if (r.practice) {
    // A practice lap clears every gate it brought back (each was passed, so each is right once now).
    s.missed = s.missed.filter((id) => !r.passed.some((g) => g.id === id));
    return { points: 0, newStars: 0, newCourse: false, starsBefore, pointsBefore };
  }
  if (big || !COURSE_IDS.includes(r.course)) {
    if (r.course === 'grand-stage' && r.stars.gates) s.big.gates = true;
    const points = racePoints(r.place, r.firstTry);
    s.points += points;
    addMissed(s, r.missed);
    return { points, newStars: totalStars(s) - starsBefore, newCourse: false, starsBefore, pointsBefore };
  }
  const newCourse = !s.coursesDone.includes(r.course);
  if (newCourse) s.coursesDone.push(r.course);
  s.races[r.course]++;
  const st = s.stars[r.course];
  st.top ||= r.stars.top;
  st.gates ||= r.stars.gates;
  const b = s.best[r.course];
  if (!b.place || r.place < b.place || (r.place === b.place && r.time < b.time)) s.best[r.course] = { place: r.place, time: Math.round(r.time * 10) / 10 };
  const points = racePoints(r.place, r.firstTry);
  s.points += points;
  // Missed gates go on the practice list; a gate right the first time comes off it.
  addMissed(s, r.missed);
  return { points, newStars: totalStars(s) - starsBefore, newCourse, starsBefore, pointsBefore };
}

export function addMissed(s: DashSave, items: GateItem[]): void {
  for (const g of items) {
    s.missed = s.missed.filter((id) => id !== g.id);
    s.missed.push(g.id);
  }
  s.missed = s.missed.slice(-12);
}
