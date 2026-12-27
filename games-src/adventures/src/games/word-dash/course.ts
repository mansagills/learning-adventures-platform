import { TrackGraph, v3 } from '../../kit/race/track';
import { OPEN_FLOOR, type RunEnv } from '../../kit/runner/runner';
import type { CourseId, GateKind } from './content';

/**
 * The Word Dash courses, as plain data and pure functions (no drawing), so
 * the race and the tests share one set of rules.
 *
 * A course is one path from the start pad to the finish plaza. Along it are
 * stretches (floor, a gap, a wobbly bridge, a ramp, a conveyor belt, flip-
 * page floors), obstacles that move with time (foam sweepers, rolling letter
 * blocks), ink puddles that slow you down, bounce pads, word gates and
 * checkpoints to come back to after a splash. Distances are along the path,
 * in world units (a runner is about 1.5 units tall and runs about 8.5 units
 * a second).
 */

export const HALF_WIDTH = 7;
export const BRIDGE_HALF = 2.6;

export type StretchKind = 'dock' | 'gap' | 'bridge' | 'ramp' | 'belt' | 'plaza' | 'flip';

/** How a course looks: sunny docks, a giant book, or green hills. */
export type Theme = 'docks' | 'book' | 'hills';

/** A slow, sticky ink puddle on the floor. */
export interface InkSpec {
  s: number;
  x: number;
  r: number;
}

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
  id: CourseId;
  title: string;
  theme: Theme;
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
  inks: InkSpec[];
  /** Height of the sea below the docks. */
  sea: number;
}

/** A flip-page floor: pages this long along the course, flipping up in turn. */
export const PAGE = 4;
/** Seconds for one round of page flips; even pages flip first, odd pages half a round later. */
export const FLIP_CYCLE = 4.4;
export const FLIP_TIME = 0.8;

export function splashStart(): CourseSpec {
  // A gentle S down the docks, a climb up the block ramp, then the plaza.
  const points = [v3(0, 0, -6), v3(0, 0, 60), v3(5, 0, 120), v3(0, 0, 175), v3(-6, 0, 212), v3(-3, 2.2, 250), v3(2, 4, 290), v3(4, 4, 340), v3(0, 4, 392), v3(0, 4, 436)];
  const graph = new TrackGraph('course', [{ id: 'course', points, width: HALF_WIDTH * 2, bank: points.map(() => 0), next: 'finish' }]);
  return {
    id: 'splash-start',
    title: 'Splash Start',
    theme: 'docks',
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
      { s: 340, kind: 'spelling' },
    ],
    sweepers: [{ s: 108, arm: HALF_WIDTH + 0.6, spin: 1.5, height: 0.55 }],
    blocks: [{ top: 284, bottom: 208, lanes: [-4.6, 0, 4.6], every: 3.3, speed: 7, size: 1.5 }],
    checkpoints: [0, 52, 126, 172, 206, 290, 326],
    inks: [],
    sea: -2.6,
  };
}

/** Page Turner: a giant open book with flip-page floors, ink puddles and two pencil sweepers. */
export function pageTurner(): CourseSpec {
  const points = [v3(0, 0, -6), v3(0, 0, 70), v3(-8, 0, 140), v3(-4, 0, 200), v3(6, 0, 260), v3(8, 1.5, 320), v3(2, 3, 380), v3(-4, 3, 430), v3(0, 3, 480), v3(0, 3, 520)];
  const graph = new TrackGraph('course', [{ id: 'course', points, width: HALF_WIDTH * 2, bank: points.map(() => 0), next: 'finish' }]);
  return {
    id: 'page-turner',
    title: 'Page Turner',
    theme: 'book',
    graph,
    path: 'course',
    start: 6,
    finish: 470,
    stretches: [
      { kind: 'dock', from: 0, to: 44 },
      { kind: 'flip', from: 44, to: 68 },
      { kind: 'dock', from: 68, to: 158 },
      { kind: 'gap', from: 158, to: 168 },
      { kind: 'dock', from: 168, to: 176 },
      { kind: 'belt', from: 176, to: 204 },
      { kind: 'dock', from: 204, to: 240 },
      { kind: 'flip', from: 240, to: 264 },
      { kind: 'dock', from: 264, to: 300 },
      { kind: 'ramp', from: 300, to: 380 },
      { kind: 'dock', from: 380, to: 470 },
      { kind: 'plaza', from: 470, to: graph.path('course').length },
    ],
    pads: [
      { s: 154, power: 17, carry: 13.5 },
      { s: 404, power: 12 },
    ],
    gates: [
      { s: 104, kind: 'meaning' },
      { s: 222, kind: 'wordtype' },
      { s: 340, kind: 'meaning' },
      { s: 436, kind: 'wordtype' },
    ],
    sweepers: [
      { s: 126, arm: HALF_WIDTH + 0.6, spin: 1.6, height: 0.55 },
      { s: 288, arm: HALF_WIDTH + 0.6, spin: 1.35, height: 0.55 },
    ],
    blocks: [],
    checkpoints: [0, 36, 72, 150, 170, 206, 234, 268, 302, 384],
    inks: [
      { s: 116, x: -4.2, r: 1.8 },
      { s: 138, x: 3.6, r: 2 },
      { s: 316, x: -3.2, r: 2 },
      { s: 356, x: 3.4, r: 1.8 },
      { s: 452, x: 0, r: 2.2 },
    ],
    sea: -2.6,
  };
}

/** Homophone Hills: rolling green slopes with letter blocks tumbling down, a wobble bridge and two sweepers. */
export function homophoneHills(): CourseSpec {
  const points = [v3(0, 0, -6), v3(0, 0, 50), v3(6, 2.5, 110), v3(0, 0, 170), v3(-7, 3, 230), v3(-2, 5, 290), v3(5, 2, 350), v3(2, 4, 410), v3(-3, 4, 460), v3(0, 4, 500), v3(0, 4, 540)];
  const graph = new TrackGraph('course', [{ id: 'course', points, width: HALF_WIDTH * 2, bank: points.map(() => 0), next: 'finish' }]);
  return {
    id: 'homophone-hills',
    title: 'Homophone Hills',
    theme: 'hills',
    graph,
    path: 'course',
    start: 6,
    finish: 506,
    stretches: [
      { kind: 'dock', from: 0, to: 40 },
      { kind: 'ramp', from: 40, to: 172 },
      { kind: 'bridge', from: 172, to: 204 },
      { kind: 'dock', from: 204, to: 212 },
      { kind: 'ramp', from: 212, to: 300 },
      { kind: 'dock', from: 300, to: 360 },
      { kind: 'belt', from: 360, to: 388 },
      { kind: 'dock', from: 388, to: 506 },
      { kind: 'plaza', from: 506, to: graph.path('course').length },
    ],
    pads: [{ s: 396, power: 12 }],
    gates: [
      { s: 150, kind: 'fill' },
      { s: 312, kind: 'fill' },
      { s: 414, kind: 'fill' },
      { s: 480, kind: 'fill' },
    ],
    sweepers: [
      { s: 340, arm: HALF_WIDTH + 0.6, spin: 1.5, height: 0.55 },
      { s: 444, arm: HALF_WIDTH + 0.6, spin: 1.7, height: 0.55 },
    ],
    blocks: [
      { top: 106, bottom: 46, lanes: [-4.6, 0, 4.6], every: 3.6, speed: 6.5, size: 1.5 },
      { top: 294, bottom: 216, lanes: [-4.6, 0, 4.6], every: 3.3, speed: 7, size: 1.5 },
    ],
    checkpoints: [0, 36, 110, 168, 206, 298, 362, 392, 450],
    inks: [],
    sea: -2.6,
  };
}

/** Every course by id. */
export const COURSES: Record<CourseId, () => CourseSpec> = {
  'splash-start': splashStart,
  'page-turner': pageTurner,
  'homophone-hills': homophoneHills,
};

/** Which page of a flip floor is at `s` (or null), how far it is lifted (0 flat, up to about 1.7 radians), and whether it is up far enough to toss a runner. */
export function flipAt(c: CourseSpec, s: number, t: number): { from: number; k: number; angle: number; open: boolean } | null {
  const st = c.stretches.find((x) => x.kind === 'flip' && s >= x.from && s < x.to);
  if (!st) return null;
  const k = Math.floor((s - st.from) / PAGE);
  return { from: st.from, k, ...pageLift(k, t) };
}

/** How far page `k` of a flip floor is lifted at time `t`. */
export function pageLift(k: number, t: number): { angle: number; open: boolean } {
  const phase = (((t + (k % 2) * (FLIP_CYCLE / 2)) % FLIP_CYCLE) + FLIP_CYCLE) % FLIP_CYCLE;
  const angle = phase < FLIP_TIME ? Math.sin((phase / FLIP_TIME) * Math.PI) * 1.7 : 0;
  return { angle, open: angle > 0.5 };
}

/** The ink puddle under a runner at `s`, `x`, if any. */
export function inkAt(c: CourseSpec, s: number, x: number): InkSpec | undefined {
  return c.inks.find((p) => Math.hypot(s - p.s, x - p.x) < p.r);
}

const stretchAt = (c: CourseSpec, s: number): Stretch | undefined => c.stretches.find((st) => s >= st.from && s < st.to);

/** How far the bridge is tipped (radians, positive = right side down) at time `t`. */
export function bridgeTilt(t: number): number {
  return Math.sin(t * 1.25) * 0.16 + Math.sin(t * 2.9) * 0.05;
}

/** What the floor is like at distance `s` (and `x` across) at time `t`. */
export function envAt(c: CourseSpec, s: number, t: number, x = 0): RunEnv {
  const st = stretchAt(c, s);
  if (!st) return { ...OPEN_FLOOR, halfWidth: HALF_WIDTH };
  switch (st.kind) {
    case 'gap':
      return { ...OPEN_FLOOR, ground: false };
    case 'flip':
      // A lifting page tosses the runner back (see hitAt); the floor is always there.
      return { ...OPEN_FLOOR, halfWidth: HALF_WIDTH };
    case 'bridge':
      // Narrow, no bumpers, and it tips: the runner slides toward the low side.
      return { ...OPEN_FLOOR, halfWidth: BRIDGE_HALF, walls: false, drift: bridgeTilt(t) * 26 };
    case 'belt':
      return { ...OPEN_FLOOR, push: 4 };
    default:
      return { ...OPEN_FLOOR, halfWidth: HALF_WIDTH, slow: inkAt(c, s, x) ? 0.55 : 0 };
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
  what: 'sweeper' | 'block' | 'post' | 'page';
}

/**
 * Does anything hit a runner at `s`, `x`, height `h`, at time `t`?
 * Returns the shove, or null.
 */
export function hitAt(c: CourseSpec, s: number, x: number, h: number, t: number, radius = 0.35): Knock | null {
  // A page flipping up under a runner tosses it back with a bounce (jump over it to stay ahead).
  const page = c.stretches.length && h < 0.5 ? flipAt(c, s, t) : null;
  if (page?.open) return { dv: -6, dvx: 0, vh: 5.5, stun: 0.45, what: 'page' };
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
