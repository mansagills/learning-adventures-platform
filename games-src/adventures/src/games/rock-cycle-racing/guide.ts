import type { ForkSpec } from '../../kit/race/track';
import { GUIDE, ROCK_FORMS } from './content';
import type { Rock } from './cycle';
import type { RaceTrack, TrackId } from './tracks';

/**
 * The race guide, in plain code with no drawing so it can be unit tested:
 * which way the Order Card's rock is at the fork, what to do right now, how
 * far along the race you are, and a gentle steering help that keeps the
 * racer off the walls when nobody is steering.
 */

export type Side = 'left' | 'middle' | 'right';

/** The fork way that ends as `rock` on this track (the first way if none does). */
export function pathFor(track: RaceTrack, rock: Rock): string {
  return (track.branches.find((b) => b.rock === rock) ?? track.branches[0]).path;
}

/** The rock a fork way ends as. */
export function rockFor(track: RaceTrack, path: string): Rock | null {
  return track.branches.find((b) => b.path === path)?.rock ?? null;
}

/** Which side of the road a fork choice is on: left is a negative offset, the middle is no offset. */
export function sideOf(fork: ForkSpec, path: string): Side {
  const off = fork.choices.find((x) => x.path === path)?.offset ?? 0;
  return Math.abs(off) < 0.5 ? 'middle' : off < 0 ? 'left' : 'right';
}

const rockName = (r: Rock) => ROCK_FORMS[r]?.name ?? r;

/** Fill `{side}`, `{rock}`, `{other}` and `{host}` in a guide line. */
export function fill(line: string, v: { side?: Side; rock?: Rock; other?: Rock; host?: string }): string {
  return line
    .replace(/\{side\}/g, v.side ? GUIDE[v.side] : '')
    .replace(/\{rock\}/g, v.rock ? rockName(v.rock) : '')
    .replace(/\{other\}/g, v.other ? rockName(v.other) : '')
    .replace(/\{host\}/g, v.host ?? '');
}

export interface GuideInput {
  track: RaceTrack;
  path: string;
  /** The first gate (on the main road) is done. */
  gateDone: boolean;
  /** Distance to the fork while on the main road (null after it). */
  forkAhead: number | null;
  goal: Rock;
  /** What to say on the main road before the gate. */
  climb: string;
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
  const fork = g.track.forks.find((f) => f.id === g.track.fork)!;
  const goalPath = pathFor(g.track, g.goal);
  const side = sideOf(fork, goalPath);
  if (g.path === g.track.trunk) {
    if (!g.gateDone) return { step: 1, text: g.climb, side: null, onWay: null, urgent: false };
    const urgent = g.forkAhead !== null && g.forkAhead < 22;
    return { step: 3, text: fill(urgent ? GUIDE.forkSoon : GUIDE.forkAhead, { side, rock: g.goal }), side, onWay: null, urgent };
  }
  const result = rockFor(g.track, g.path) ?? g.goal;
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
 * close to the fork, toward the lane the racer is already in (so a choice
 * that was made is kept). `lanes` are the fork's offsets. Returns a steer
 * value from -0.6 to 0.6; a player who steers always wins.
 */
export function steerHelp(o: { steer: number; x: number; vx: number; forkAhead: number | null; lanes: number[] }): number {
  if (o.steer !== 0) return o.steer;
  let goal = 0;
  if (o.forkAhead !== null && o.forkAhead < 45 && o.lanes.length) {
    const hasMiddle = o.lanes.some((l) => Math.abs(l) < 0.5);
    // With a middle lane, keep whichever lane is nearest; with two, keep a side once the racer has picked one.
    if (hasMiddle || Math.abs(o.x) > 0.8) goal = o.lanes.reduce((best, l) => (Math.abs(l - o.x) < Math.abs(best - o.x) ? l : best), o.lanes[0]);
  }
  const nudge = (goal - o.x) * 0.35 - o.vx * 0.12;
  return Math.max(-0.6, Math.min(0.6, nudge));
}

/** How hot each tunnel gets, 0 (cool) to 1 (melting), on the tracks that go deep. */
const HEAT: Partial<Record<TrackId, Record<string, number>>> = {
  'bay-2': { foot: 0.05, reef: 0.1, buried: 0.6 },
  'deep-1': { shaft: 0.4, warm: 0.55, hotter: 0.68, hottest: 0.82 },
  'deep-2': { root: 0.45, lift: 0.1, band: 0.62, melt: 1 },
};

/** How hot a way gets (0 when the track has no heat). */
export function wayHeat(track: TrackId, path: string): number {
  return HEAT[track]?.[path] ?? 0;
}

/** On the Deep Squeeze, the heat where rock changes but does not melt. */
export const CHANGE_BAND: [number, number] = [0.5, 0.88];

/** How small the racer is on each way of the River Run (the river breaks it down). */
export function sizeFor(track: RaceTrack, path: string, frac: number): number {
  if (track.leg !== 'river') return 1;
  const p = track.branches.find((b) => b.path === path)?.process;
  const goal = p === 'weather-near' ? 0.72 : p === 'weather-far' ? 0.55 : p === 'weather-farthest' ? 0.42 : 0.82;
  if (path === track.trunk) return 1 - (1 - 0.82) * frac;
  return 0.82 + (goal - 0.82) * frac;
}

export interface Meter {
  kind: 'size' | 'pressed' | 'heat';
  /** 0 to 1. */
  value: number;
  /** For heat: the change band, where rock changes without melting. */
  band?: [number, number];
}

/**
 * The meter at the top of the screen, by leg: the River Run shows the
 * racer's size, Layer Bay how pressed and glued it is, and the Deep
 * Squeeze its heat, with the change band marked. `frac` is how far along
 * the current road (0 to 1).
 */
export function meterFor(track: RaceTrack, path: string, frac: number): Meter | null {
  const f = Math.max(0, Math.min(1, frac));
  if (track.leg === 'river') return { kind: 'size', value: sizeFor(track, path, f) };
  if (track.leg === 'bay') {
    // Loose on the main road, then pressed and glued along the way you settle.
    if (path === track.trunk) return { kind: 'pressed', value: 0.08 * f };
    const b = track.branches.find((x) => x.path === path);
    const glued = b?.steps.includes('press-glue') ?? false;
    return { kind: 'pressed', value: glued ? 0.08 + 0.92 * f : 0.08 };
  }
  if (track.leg === 'deep') {
    const start = 0.15;
    const main = wayHeat(track.id, track.trunk);
    if (path === track.trunk) return { kind: 'heat', value: start + (main - start) * f, band: CHANGE_BAND };
    return { kind: 'heat', value: main + (wayHeat(track.id, path) - main) * f, band: CHANGE_BAND };
  }
  return null;
}
