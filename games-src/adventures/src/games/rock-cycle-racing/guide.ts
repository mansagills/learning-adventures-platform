import type { ForkSpec } from '../../kit/race/track';
import { FORK_SIGNS, GUIDE, ROCK_FORMS } from './content';
import type { Rock } from './cycle';

/**
 * The race guide, in plain code with no drawing so it can be unit tested:
 * which way the Order Card's rock is at the fork, what to do right now, how
 * far along the race you are, and a gentle steering help that keeps the
 * racer off the walls when nobody is steering.
 */

export type Side = 'left' | 'right';

/** The fork path that ends as `rock` (for example 'deep' for granite). */
export function pathFor(rock: Rock): string {
  return FORK_SIGNS.find((f) => f.result === rock)?.path ?? FORK_SIGNS[0].path;
}

/** Which side of the road a fork choice is on (left is a negative offset). */
export function sideOf(fork: ForkSpec, path: string): Side {
  const c = fork.choices.find((x) => x.path === path);
  return (c?.offset ?? 0) < 0 ? 'left' : 'right';
}

const rockName = (r: Rock) => ROCK_FORMS[r]?.name ?? r;

/** Fill `{side}`, `{rock}` and `{other}` in a guide line. */
export function fill(line: string, v: { side?: Side; rock?: Rock; other?: Rock }): string {
  return line
    .replace(/\{side\}/g, v.side ? GUIDE[v.side] : '')
    .replace(/\{rock\}/g, v.rock ? rockName(v.rock) : '')
    .replace(/\{other\}/g, v.other ? rockName(v.other) : '');
}

export interface GuideInput {
  path: string;
  /** The main road before the fork. */
  mainPath: string;
  gateDone: boolean;
  /** Distance to the fork while on the main road (null after it). */
  forkAhead: number | null;
  goal: Rock;
  fork: ForkSpec;
}

export interface GuideLine {
  /** 1 to 4, as on the start card. */
  step: number;
  text: string;
  /** The side to steer, while the fork is ahead. */
  side: Side | null;
  /** True once past the fork on the way that makes the Order Card's rock. */
  onWay: boolean | null;
  /** True in the last few seconds before the fork, to make the arrow pulse. */
  urgent: boolean;
}

/** What to do right now. */
export function guideLine(g: GuideInput): GuideLine {
  const goalPath = pathFor(g.goal);
  const side = sideOf(g.fork, goalPath);
  if (g.path === g.mainPath) {
    if (!g.gateDone) return { step: 1, text: GUIDE.climb, side: null, onWay: null, urgent: false };
    const urgent = g.forkAhead !== null && g.forkAhead < 22;
    return { step: 3, text: fill(urgent ? GUIDE.forkSoon : GUIDE.forkAhead, { side, rock: g.goal }), side, onWay: null, urgent };
  }
  const result = FORK_SIGNS.find((f) => f.path === g.path)?.result ?? g.goal;
  const onWay = g.path === goalPath;
  return { step: 4, text: onWay ? fill(GUIDE.onWay, { rock: g.goal }) : fill(GUIDE.offWay, { rock: g.goal, other: result }), side: null, onWay, urgent: false };
}

/**
 * Where you are along the race, 0 to 1, for the progress strip: the main
 * road fills the first half and the way you took the second half.
 */
export function raceProgress(onMain: boolean, s: number, mainLen: number, branchLen: number): number {
  if (onMain) return 0.5 * Math.min(1, Math.max(0, s / mainLen));
  return 0.5 + 0.5 * Math.min(1, Math.max(0, s / branchLen));
}

/**
 * Steering help when nobody is steering: a small nudge back toward the
 * middle of the road (so curves don't push the racer into the walls), or,
 * close to the fork, toward the side the racer is already on (so a choice
 * that was made is kept). Returns a steer value from -0.6 to 0.6; a player
 * who steers always wins.
 */
export function steerHelp(o: { steer: number; x: number; vx: number; forkAhead: number | null; forkOffset: number }): number {
  if (o.steer !== 0) return o.steer;
  let goal = 0;
  if (o.forkAhead !== null && o.forkAhead < 45 && Math.abs(o.x) > 0.8) goal = Math.sign(o.x) * o.forkOffset;
  const nudge = (goal - o.x) * 0.35 - o.vx * 0.12;
  return Math.max(-0.6, Math.min(0.6, nudge));
}
