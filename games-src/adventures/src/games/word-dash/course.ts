import { TrackGraph, v3 } from '../../kit/race/track';
import { OPEN_FLOOR, type RunEnv } from '../../kit/runner/runner';
import type { GateKind } from './content';

/**
 * The Splash Start test course, as plain data and pure functions (no
 * drawing), so the race and the tests share one set of rules.
 *
 * The course is one path from the start pad to the finish plaza. Along it
 * are stretches (floor, a gap, a wobbly bridge, a ramp, a conveyor belt),
 * obstacles that move with time (a foam sweeper, rolling letter blocks),
 * bounce pads, three word gates and checkpoints to come back to after a
 * splash. Distances are along the path, in world units (a runner is about
 * 1.5 units tall and runs about 8.5 units a second).
 */

export const HALF_WIDTH = 7;
export const BRIDGE_HALF = 2.6;

export type StretchKind = 'dock' | 'gap' | 'bridge' | 'ramp' | 'belt' | 'plaza';

export interface Stretch {
  kind: StretchKind;
  from: number;
  to: number;
}

export interface PadSpec {
  s: number;
  /** Launch speed upward. */
  power: number;
  /** Forward speed a launch gives at least (a pad before a gap carries you over it). */
  carry?: number;
}

export interface GateSpec {
  s: number;
  kind: GateKind;
}

export interface SweeperSpec {
  s: number;
  /** Arm length from the post (the arm reaches both ways). */
  arm: number;
  /** Turns a second, in radians. */
  spin: number;
  /** Height of the arm's middle above the floor. */
  height: number;
}

export interface BlockRun {
  /** Where the blocks start rolling (high end) and where they sink (low end). */
  top: number;
  bottom: number;
  lanes: number[];
  /** Seconds between blocks in one lane. */
  every: number;
  speed: number;
  size: number;
}

export interface CourseSpec {
  id: string;
  title: string;
  graph: TrackGraph;
  path: string;
  start: number;
  finish: number;
  stretches: Stretch[];
  pads: PadSpec[];
  gates: GateSpec[];
  sweepers: SweeperSpec[];
  blocks: BlockRun[];
  checkpoints: number[];
  /** Height of the sea below the docks. */
  sea: number;
}

export function splashStart(): CourseSpec {
  // A gentle S down the docks, a climb up the block ramp, then the plaza.
  const points = [v3(0, 0, -6), v3(0, 0, 60), v3(5, 0, 120), v3(0, 0, 175), v3(-6, 0, 212), v3(-3, 2.2, 250), v3(2, 4, 290), v3(4, 4, 340), v3(0, 4, 392), v3(0, 4, 436)];
  const graph = new TrackGraph('course', [{ id: 'course', points, width: HALF_WIDTH * 2, bank: points.map(() => 0), next: 'finish' }]);
  return {
    id: 'splash-start',
    title: 'Splash Start',
    graph,
    path: 'course',
    start: 6,
    finish: 400,
    stretches: [
      { kind: 'dock', from: 0, to: 34 },
      { kind: 'gap', from: 34, to: 44 },
      { kind: 'dock', from: 44, to: 132 },
      { kind: 'bridge', from: 132, to: 168 },
      { kind: 'dock', from: 168, to: 204 },
      { kind: 'ramp', from: 204, to: 288 },
      { kind: 'belt', from: 292, to: 322 },
      { kind: 'dock', from: 322, to: 392 },
      { kind: 'plaza', from: 392, to: graph.path('course').length },
    ],
    pads: [
      { s: 30, power: 17, carry: 13.5 },
      { s: 364, power: 12 },
    ],
    gates: [
      { s: 76, kind: 'spelling' },
      { s: 198, kind: 'endmark' },
      { s: 340, kind: 'fill' },
    ],
    sweepers: [{ s: 108, arm: HALF_WIDTH + 0.6, spin: 1.5, height: 0.55 }],
    blocks: [{ top: 284, bottom: 208, lanes: [-4.6, 0, 4.6], every: 3.3, speed: 7, size: 1.5 }],
    checkpoints: [0, 52, 126, 172, 206, 290, 326],
    sea: -2.6,
  };
}

const stretchAt = (c: CourseSpec, s: number): Stretch | undefined => c.stretches.find((st) => s >= st.from && s < st.to);

/** How far the bridge is tipped (radians, positive = right side down) at time `t`. */
export function bridgeTilt(t: number): number {
  return Math.sin(t * 1.25) * 0.16 + Math.sin(t * 2.9) * 0.05;
}

/** What the floor is like at distance `s` and time `t`. */
export function envAt(c: CourseSpec, s: number, t: number): RunEnv {
  const st = stretchAt(c, s);
  if (!st) return { ...OPEN_FLOOR, halfWidth: HALF_WIDTH };
  switch (st.kind) {
    case 'gap':
      return { ...OPEN_FLOOR, ground: false };
    case 'bridge':
      // Narrow, no bumpers, and it tips: the runner slides toward the low side.
      return { ...OPEN_FLOOR, halfWidth: BRIDGE_HALF, walls: false, drift: bridgeTilt(t) * 26 };
    case 'belt':
      return { ...OPEN_FLOOR, push: 4 };
    default:
      return { ...OPEN_FLOOR, halfWidth: HALF_WIDTH };
  }
}

/** The angle of a sweeper's arm at time `t`. */
export const sweeperAngle = (sw: SweeperSpec, t: number): number => t * sw.spin;

export interface BlockPos {
  run: number;
  lane: number;
  s: number;
  x: number;
  /** How far it has rolled (radians), for drawing. */
  roll: number;
  /** 0..1 rising out of the top, 1 rolling, sinking at the bottom. */
  rise: number;
  /** Which letter is on it (stays the same for one block). */
  letter: number;
  size: number;
}

/** Every rolling block at time `t`. They come down the ramp toward the runners. */
export function blocksAt(c: CourseSpec, t: number): BlockPos[] {
  const out: BlockPos[] = [];
  c.blocks.forEach((b, run) => {
    const span = b.top - b.bottom;
    const life = span / b.speed;
    b.lanes.forEach((x, lane) => {
      // Lanes are staggered so there is always a way through.
      const offset = (lane * b.every) / b.lanes.length + (lane === 1 ? b.every / 2 : 0);
      const first = Math.floor((t - offset - life) / b.every);
      for (let k = first; k <= first + Math.ceil(life / b.every) + 1; k++) {
        const born = k * b.every + offset;
        const age = t - born;
        if (age < 0 || age > life) continue;
        const s = b.top - age * b.speed;
        out.push({ run, lane, s, x, roll: (age * b.speed) / (b.size / 2), rise: Math.min(1, age / 0.5, (life - age) / 0.5), letter: ((k % 26) + 26) % 26, size: b.size });
      }
    });
  });
  return out;
}

/** A shove from an obstacle: added speed and seconds without control. */
export interface Knock {
  dv: number;
  dvx: number;
  vh: number;
  stun: number;
  what: 'sweeper' | 'block' | 'post';
}

/**
 * Does anything hit a runner at `s`, `x`, height `h`, at time `t`?
 * Returns the shove, or null.
 */
export function hitAt(c: CourseSpec, s: number, x: number, h: number, t: number, radius = 0.35): Knock | null {
  for (const sw of c.sweepers) {
    const ps = s - sw.s;
    const px = x;
    if (Math.abs(ps) > sw.arm + 1) continue;
    // The post in the middle is solid.
    if (Math.hypot(ps, px) < 0.55 + radius && h < 2) return { dv: ps < 0 ? -5 : 3, dvx: px >= 0 ? 4 : -4, vh: 0, stun: 0.25, what: 'post' };
    const a = sweeperAngle(sw, t);
    const ds = Math.cos(a);
    const dx = Math.sin(a);
    const along = ps * ds + px * dx;
    const off = Math.abs(ps * dx - px * ds);
    if (Math.abs(along) <= sw.arm && off < 0.32 + radius && h < sw.height + 0.32) {
      // Pushed the way the arm is moving at that point (it turns toward +x).
      const way = Math.sign(along) || 1;
      return { dv: -dx * 7 * way, dvx: ds * 7 * way, vh: 4.5, stun: 0.55, what: 'sweeper' };
    }
  }
  for (const b of blocksAt(c, t)) {
    if (b.rise < 0.6) continue;
    const half = b.size / 2;
    if (Math.abs(s - b.s) < half + radius && Math.abs(x - b.x) < half + radius && h < b.size) {
      return { dv: -9, dvx: x >= b.x ? 2.5 : -2.5, vh: 3.5, stun: 0.6, what: 'block' };
    }
  }
  return null;
}

/** The bounce pad under a runner, if any (pads cover the whole width). */
export function padAt(c: CourseSpec, s: number): PadSpec | undefined {
  return c.pads.find((p) => Math.abs(s - p.s) < 1.4);
}

/** The last checkpoint at or before `s`. */
export function checkpointFor(c: CourseSpec, s: number): number {
  let best = c.checkpoints[0];
  for (const cp of c.checkpoints) if (cp <= s) best = cp;
  return best;
}

/** Which door a runner at `x` goes through, for a gate with `n` doors. */
export function doorAt(x: number, n: number, half = HALF_WIDTH): number {
  const w = (half * 2) / n;
  return Math.max(0, Math.min(n - 1, Math.floor((x + half) / w)));
}

/** The middle of door `i` of `n`, across the course. */
export function doorCenter(i: number, n: number, half = HALF_WIDTH): number {
  const w = (half * 2) / n;
  return -half + (i + 0.5) * w;
}
