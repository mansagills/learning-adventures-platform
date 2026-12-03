import { TrackGraph, TrackPath, type ForkSpec, type PathSpec, type TrackKind, type Vec3, v3 } from '../../kit/race/track';
import { apply, type Process, type Rock } from './cycle';

/**
 * The race tracks of half 1, as shapes and rules (no drawing, so they can be
 * unit tested). Every track has the same plan: a main road (the trunk) with a
 * question gate, then one fork whose ways are rock cycle processes, each
 * ending at a finish line where the racer becomes the rock that process
 * makes. Each way has one more question gate.
 *
 *   Lava Run
 *     lava-1  Inside the Volcano: magma up the vent; stay deep (granite) or
 *             erupt and flow down the mountain (basalt).
 *     lava-2  Island Volcano: under the sea; ooze out on the sea floor
 *             (pillow basalt), blast out full of gas (pumice, which floats),
 *             or stay buried deep (granite).
 *   River Run
 *     river-1 Down the Canyon: a granite boulder at the canyon rim rolls down
 *             to the river and gets smaller and rounder; at the delta, drop
 *             out where the water slows (gravel), ride on to the beach
 *             (sand) or float out to the calm bay (mud).
 *     river-2 Desert Winds: a chunk of sandstone blown across the desert;
 *             settle in the dunes (sand) or blow on to the dry lake (mud).
 *
 * y is up. Each world has its own ground (`ground(x, z)`), so the tunnels can
 * be checked to stay under it.
 */

export type TrackId = 'lava-1' | 'lava-2' | 'river-1' | 'river-2' | 'bay-1' | 'bay-2' | 'deep-1' | 'deep-2';
export type Leg = 'lava' | 'river' | 'bay' | 'deep';
export type World = 'volcano' | 'island' | 'river' | 'desert' | 'bay' | 'lagoon' | 'squeeze' | 'mountain';

export const TRACK_IDS: TrackId[] = ['lava-1', 'lava-2', 'river-1', 'river-2', 'bay-1', 'bay-2', 'deep-1', 'deep-2'];
export const LEGS: Leg[] = ['lava', 'river', 'bay', 'deep'];
export const LEG_TRACKS: Record<Leg, TrackId[]> = {
  lava: ['lava-1', 'lava-2'],
  river: ['river-1', 'river-2'],
  bay: ['bay-1', 'bay-2'],
  deep: ['deep-1', 'deep-2'],
};

export interface Branch {
  path: string;
  /** What happens to the rock on this way (the first step, when there are more). */
  process: Process;
  /** Every step on this way, in order (most ways have one). */
  steps: Process[];
  /** The rock it becomes at the finish (from the rock cycle rules). */
  rock: Rock;
}

export interface Spot {
  path: string;
  s: number;
}

export interface RaceTrack {
  id: TrackId;
  leg: Leg;
  world: World;
  /** The rock the racer starts as. */
  start: Rock;
  graph: TrackGraph;
  specs: PathSpec[];
  forks: ForkSpec[];
  /** The main road, before the fork. */
  trunk: string;
  fork: string;
  /** The fork's ways, left to right. */
  branches: Branch[];
  /** Speed pads. */
  boosts: Spot[];
  /** Question gates: the first on the trunk, then one on each way. */
  gates: Spot[];
  ground(x: number, z: number): number;
  /** The area the ground is drawn over. */
  bounds: { x0: number; x1: number; z0: number; z1: number };
  /** Sea level, for worlds with a sea (null for none). */
  sea: number | null;
}

// ── Shapes shared by the worlds ─────────────────────────────────────────────

export const VOLCANO = {
  /** Where the cone meets the ground around it. */
  base: 60,
  /** The crater's edge. */
  rim: 8,
  rimHeight: 22,
  /** The lava lake in the crater. */
  lake: 20.5,
};

/** Height of the volcano's slope at distance `r` from its middle (no crater). */
export function coneHeight(r: number): number {
  if (r >= VOLCANO.base) return 0;
  if (r <= VOLCANO.rim) return VOLCANO.lake;
  // A slightly hollow curve, like a real volcano's sides.
  return VOLCANO.rimHeight * Math.pow((VOLCANO.base - r) / (VOLCANO.base - VOLCANO.rim), 1.2);
}

/** The canyon around the Lava Run's volcano: a flat floor with red walls far away. */
export function canyonHeight(x: number, z: number): number {
  const wall = (d: number, from: number, rise: number) => (d > from ? Math.min(rise, (d - from) * 1.6) : 0);
  const zz = z - 20;
  const w = Math.max(wall(Math.abs(x), 110, 34), wall(Math.abs(zz), 150, 34));
  // A few soft bumps on the floor so it isn't perfectly flat.
  const bump = Math.sin(x * 0.07) * Math.cos(z * 0.06) * 0.6;
  return Math.max(coneHeight(Math.hypot(x, z)), w + bump);
}

/** The island volcano: the cone, then a slope down to the sea floor all round. */
export function islandHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  if (r < VOLCANO.base) return coneHeight(r);
  return Math.max(-16, -(r - VOLCANO.base) * 0.4) + Math.sin(x * 0.11) * Math.cos(z * 0.09) * 0.3;
}

function smooth(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/** The River Run's canyon: where the river's middle is, across the valley. */
export const riverX = (z: number): number => 22 * Math.sin(z * 0.018);

/** The river bed's height along the valley: high upstream, down to the sea. */
export function riverFloor(z: number): number {
  if (z > -60) return 0.6 + ((z + 60) / 230) * 11.4;
  if (z > -95) return 0.6 - ((-60 - z) / 35) * 0.9;
  return Math.max(-7, -0.3 - (-95 - z) * 0.2);
}

export const RIVER = { plateau: 30 };

/** The River Run's ground: a deep canyon cut into a plateau, opening into a delta and a bay. */
export function riverHeight(x: number, z: number): number {
  const floor = riverFloor(z);
  const half = z > -20 ? 14 : Math.min(90, 14 + (-20 - z) * 1.2);
  const d = Math.abs(x - riverX(z));
  const top = z > -30 ? RIVER.plateau : Math.max(floor, RIVER.plateau - (-30 - z) * 0.8);
  const bump = Math.sin(x * 0.13) * Math.cos(z * 0.11) * 0.25;
  if (d < half) return floor + bump * (z < -80 ? 0.4 : 1);
  return floor + Math.min(top - floor, (d - half) * 1.8) + bump;
}

/** The desert's flat-topped hills (mesas): x, z, radius and height. */
export const MESAS: Array<[number, number, number, number]> = [
  [-62, 120, 18, 22],
  [66, 90, 22, 26],
  [-70, 20, 16, 18],
  [74, -10, 14, 20],
  [-20, 190, 26, 28],
];

/** The dry lake bed at the end of the Desert Winds' right-hand way. */
export const PLAYA = { x: 48, z: -100, r: 34 };

/** The Desert Winds' ground: rolling dunes, steep-sided mesas and a flat dry lake. */
export function desertHeight(x: number, z: number): number {
  let y = 1.6 * Math.sin(x * 0.09 + z * 0.045) * Math.cos(z * 0.06 - x * 0.02);
  // Tall dunes down the left side, where the sand settles.
  const big = smooth((-x - 10) / 25) * smooth((-z - 30) / 30);
  y += big * (3 + 2.5 * Math.sin(x * 0.12) * Math.sin(z * 0.1 + 1));
  // The dry lake: flat and a little low.
  const dl = Math.hypot(x - PLAYA.x, z - PLAYA.z);
  y = y + (-0.4 - y) * smooth((PLAYA.r - dl) / 10);
  for (const [mx, mz, mr, mh] of MESAS) {
    const d = Math.hypot(x - mx, z - mz);
    y = Math.max(y, mh * smooth((mr - d) / 4));
  }
  return y;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

const kinds = (n: number, k: TrackKind): TrackKind[] => new Array(n).fill(k);

/** Points along a spiral around the volcano's middle. */
function spiral(opts: { from: number; to: number; r0: number; r1: number; y0: number; y1: number; steps: number; y?: (r: number, t: number) => number }): Vec3[] {
  const out: Vec3[] = [];
  for (let i = 0; i <= opts.steps; i++) {
    const t = i / opts.steps;
    const a = opts.from + (opts.to - opts.from) * t;
    const r = opts.r0 + (opts.r1 - opts.r0) * t;
    const y = opts.y ? opts.y(r, t) : opts.y0 + (opts.y1 - opts.y0) * t;
    out.push(v3(Math.sin(a) * r, y, Math.cos(a) * r));
  }
  return out;
}

/** Where a fork way starts (beside the trunk's end) and a point a little ahead of it. */
function startAt(trunk: TrackPath, offset: number, ahead = 6): [Vec3, Vec3] {
  const L = trunk.length;
  const f = trunk.at(L);
  const p = trunk.point(L, offset, 0);
  return [p, v3(p.x + f.tangent.x * ahead, p.y + f.tangent.y * ahead, p.z + f.tangent.z * ahead)];
}

/** What a rock becomes after several steps in a row, or null if a step can't happen. */
export function applyAll(rock: Rock, steps: Process[]): Rock | null {
  let r: Rock | null = rock;
  for (const p of steps) {
    if (!r) return null;
    r = apply(r, p);
  }
  return r;
}

/** Ways out of a fork, left to right, with their processes (one or several steps each). */
function makeBranches(start: Rock, list: Array<[string, Process | Process[]]>): Branch[] {
  return list.map(([path, p]) => {
    const steps = Array.isArray(p) ? p : [p];
    const rock = applyAll(start, steps);
    if (!rock) throw new Error(`${steps.join(', ')} cannot happen to ${start}`);
    return { path, process: steps[0], steps, rock };
  });
}

function assemble(o: Omit<RaceTrack, 'graph'> & { step?: number }): RaceTrack {
  const graph = new TrackGraph(o.trunk, o.specs, o.forks, o.step ?? 1);
  return { ...o, graph };
}

/** Gates on each way at a share of its length. */
function branchGates(specs: PathSpec[], branches: Branch[], share: number): Spot[] {
  return branches.map((b) => {
    const spec = specs.find((s) => s.id === b.path)!;
    return { path: b.path, s: Math.round(new TrackPath(spec, 1).length * share) };
  });
}

// ── Lava Run 1: Inside the Volcano (the look preview's test track) ─────────

function lavaOne(start: Rock = 'magma'): RaceTrack {
  // The vent: from the magma chamber up to the fork, with gentle S-bends.
  const vent: PathSpec = {
    id: 'vent',
    points: [v3(0, -18, 122), v3(0, -17.6, 112), v3(4, -16, 100), v3(-3, -13.5, 82), v3(2.5, -10.5, 62), v3(0, -8.6, 48), v3(0, -8, 40)],
    width: [9, 8, 7, 7, 7, 9, 11],
    kind: 'tunnel',
    next: 'fork:top',
  };

  // Left: stay deep. A long, winding tunnel through crystal caves (gently downhill).
  const deep: PathSpec = {
    id: 'deep',
    points: [v3(-3, -8, 40), v3(-5, -8.1, 33), v3(-14, -8.5, 28), v3(-28, -9, 28), v3(-40, -10, 38), v3(-44, -11, 56), v3(-36, -11.6, 72), v3(-44, -12, 88), v3(-62, -12, 96), v3(-78, -12, 86), v3(-84, -12, 70), v3(-82, -12, 58)],
    width: [5, 6, 7, 7, 7, 7, 7, 7, 7, 7, 9, 12],
    kind: 'tunnel',
    next: 'finish',
  };

  // Right: erupt. Up the volcano's throat in a spiral, across the crater's
  // lava lake, out through the gap in its rim and down the mountain.
  const throat = spiral({ from: 0.35, to: 0.35 + Math.PI * 4, r0: 13, r1: 4.5, y0: -4, y1: VOLCANO.lake - 0.2, steps: 16 });
  const a1 = 0.35 + Math.PI * 4;
  const crater = spiral({ from: a1 + 0.5, to: a1 + 1.7, r0: 5.5, r1: 9.5, y0: VOLCANO.lake - 0.2, y1: VOLCANO.lake - 0.4, steps: 3 });
  const a2 = a1 + 1.7;
  const flow = spiral({
    from: a2 + 0.45,
    to: a2 + Math.PI * 2.05,
    r0: 12,
    r1: 63,
    y0: 0,
    y1: 0,
    steps: 18,
    y: (r) => Math.max(0.25, Math.min(VOLCANO.lake - 0.6, coneHeight(r) - 0.3) + 0.2),
  });
  // Out onto the canyon floor: carry on along the last direction.
  const last = flow[flow.length - 1];
  const prev = flow[flow.length - 2];
  const dx = last.x - prev.x;
  const dz = last.z - prev.z;
  const dl = Math.hypot(dx, dz);
  const runout = [1, 2].map((i) => v3(last.x + (dx / dl) * 14 * i, 0.25, last.z + (dz / dl) * 14 * i));
  const eruptPts = [v3(3, -8, 40), v3(3, -7.4, 31), v3(2, -6, 22), ...throat, ...crater, ...flow, ...runout];
  // The throat is a tunnel until it is near the top, then an open shaft into the crater.
  const covered = throat.filter((p) => p.y < 13).length;
  const eruptKind: TrackKind[] = [...kinds(3 + covered, 'tunnel'), ...kinds(throat.length - covered + crater.length + flow.length + runout.length, 'lava')];
  const eruptWidth = eruptPts.map((_, i) => (i === 0 ? 5 : i < 3 + throat.length ? 7 : i < 3 + throat.length + crater.length ? 8 : 9));
  const erupt: PathSpec = { id: 'erupt', points: eruptPts, width: eruptWidth, kind: eruptKind, next: 'finish' };

  const forks: ForkSpec[] = [
    {
      id: 'top',
      choices: [
        { path: 'deep', offset: -3 },
        { path: 'erupt', offset: 3 },
      ],
    },
  ];
  const specs = [vent, deep, erupt];
  const branches = makeBranches(start, [
    ['deep', 'cool-slow'],
    ['erupt', 'cool-fast'],
  ]);
  const eruptLen = new TrackPath(erupt, 1).length;
  return assemble({
    id: 'lava-1',
    leg: 'lava',
    world: 'volcano',
    start,
    specs,
    forks,
    trunk: 'vent',
    fork: 'top',
    branches,
    // Gas pressure pushes rising magma up the throat; the lava runs fast down the slope.
    boosts: [
      { path: 'erupt', s: 34 },
      { path: 'erupt', s: 74 },
      { path: 'erupt', s: Math.round(eruptLen * 0.55) },
      { path: 'deep', s: 44 },
    ],
    // Early on the vent, so there is time after the question to read the fork signs and steer.
    gates: [{ path: 'vent', s: 24 }, { path: 'deep', s: 62 }, { path: 'erupt', s: 50 }],
    ground: canyonHeight,
    bounds: { x0: -140, x1: 140, z0: -130, z1: 180 },
    sea: null,
  });
}

// ── Lava Run 2: Island Volcano ──────────────────────────────────────────────

function lavaTwo(start: Rock = 'magma'): RaceTrack {
  // The vent climbs from a chamber far under the sea floor.
  const vent: PathSpec = {
    id: 'vent',
    points: [v3(0, -34, 118), v3(0, -33.4, 108), v3(3, -30, 96), v3(-3, -26, 80), v3(2, -22, 62), v3(0, -19, 50), v3(0, -18, 42)],
    width: [9, 8, 7, 7, 7, 10, 13],
    kind: 'tunnel',
    next: 'fork:top',
  };
  const trunk = new TrackPath(vent, 1);

  // Left: ooze out on the sea floor (pillow lava).
  const [s0, s1] = startAt(trunk, -4);
  const seaPts = [s0, s1, v3(-12, -18, 28), v3(-26, -18, 28), v3(-40, -18.5, 34), v3(-54, -18.5, 44), v3(-64, -18, 56), v3(-70, -16.6, 66), v3(-78, -15.7, 80), v3(-82, -15.7, 98), v3(-76, -15.7, 114), v3(-64, -15.7, 126)];
  const sea: PathSpec = { id: 'sea', points: seaPts, width: [6, 7, 7, 7, 7, 7, 7, 8, 9, 9, 9, 12], kind: [...kinds(7, 'tunnel'), ...kinds(5, 'water')], next: 'finish' };

  // Middle: blast up the throat full of gas, out of the crater, down the
  // mountain and out onto the sea, where pumice floats.
  const [m0, m1] = startAt(trunk, 0);
  const throat = spiral({ from: 0.35, to: 0.35 + Math.PI * 4, r0: 13, r1: 4.5, y0: -14, y1: VOLCANO.lake - 0.2, steps: 18 });
  const a1 = 0.35 + Math.PI * 4;
  const crater = spiral({ from: a1 + 0.5, to: a1 + 1.7, r0: 5.5, r1: 9.5, y0: VOLCANO.lake - 0.2, y1: VOLCANO.lake - 0.4, steps: 3 });
  const a2 = a1 + 1.7;
  const flow = spiral({
    from: a2 + 0.45,
    to: a2 + Math.PI * 1.85,
    r0: 12,
    r1: 70,
    y0: 0,
    y1: 0,
    steps: 18,
    y: (r) => Math.max(0.2, Math.min(VOLCANO.lake - 0.6, coneHeight(r) - 0.3) + 0.2),
  });
  const last = flow[flow.length - 1];
  const prev = flow[flow.length - 2];
  const dx = last.x - prev.x;
  const dz = last.z - prev.z;
  const dl = Math.hypot(dx, dz);
  const raft = [1, 2, 3].map((i) => v3(last.x + (dx / dl) * 13 * i, 0.2, last.z + (dz / dl) * 13 * i));
  const gasPts = [m0, m1, v3(1, -16, 24), ...throat, ...crater, ...flow, ...raft];
  const covered = throat.filter((p) => p.y < 13).length;
  const openPts = [...throat.slice(covered), ...crater, ...flow, ...raft];
  const gasKind: TrackKind[] = [...kinds(3 + covered, 'tunnel'), ...openPts.map((p): TrackKind => (Math.hypot(p.x, p.z) > VOLCANO.base - 2 ? 'water' : 'lava'))];
  const gasWidth = gasPts.map((_, i) => (i === 0 ? 5 : i < 3 + throat.length ? 7 : i < 3 + throat.length + crater.length ? 8 : 9));
  const gas: PathSpec = { id: 'gas', points: gasPts, width: gasWidth, kind: gasKind, next: 'finish' };

  // Right: stay buried deep, far under the island, and cool very slowly.
  const [b0, b1] = startAt(trunk, 4);
  const buriedPts = [b0, b1, v3(12, -18.8, 28), v3(26, -19.5, 28), v3(38, -20.5, 36), v3(44, -21.5, 52), v3(38, -22.5, 68), v3(46, -23, 84), v3(62, -23, 92), v3(78, -23, 84), v3(84, -23, 70), v3(82, -23, 58)];
  const buried: PathSpec = { id: 'buried', points: buriedPts, width: [6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 9, 12], kind: 'tunnel', next: 'finish' };

  const forks: ForkSpec[] = [
    {
      id: 'top',
      choices: [
        { path: 'sea', offset: -4 },
        { path: 'gas', offset: 0 },
        { path: 'buried', offset: 4 },
      ],
    },
  ];
  const specs = [vent, sea, gas, buried];
  const branches = makeBranches(start, [
    ['sea', 'cool-fast'],
    ['gas', 'cool-gassy'],
    ['buried', 'cool-slow'],
  ]);
  const gasLen = new TrackPath(gas, 1).length;
  return assemble({
    id: 'lava-2',
    leg: 'lava',
    world: 'island',
    start,
    specs,
    forks,
    trunk: 'vent',
    fork: 'top',
    branches,
    boosts: [
      { path: 'gas', s: 30 },
      { path: 'gas', s: 80 },
      { path: 'gas', s: Math.round(gasLen * 0.6) },
      { path: 'sea', s: 40 },
      { path: 'buried', s: 44 },
    ],
    gates: [{ path: 'vent', s: 24 }, ...branchGates(specs, branches, 0.4)],
    ground: islandHeight,
    bounds: { x0: -140, x1: 140, z0: -130, z1: 180 },
    sea: 0,
  });
}

// ── River Run 1: Down the Canyon ────────────────────────────────────────────

function riverOne(start: Rock = 'granite'): RaceTrack {
  // From the canyon rim, down a gully to the river, then down the river to the delta.
  const gully = [v3(56, 30.3, 160), v3(53, 30.3, 150), v3(46, 26, 138), v3(38, 20, 126), v3(31, 14, 114), v3(riverX(100) + 4, riverFloor(100) + 0.3, 100)];
  const river: Vec3[] = [];
  for (let z = 86; z >= -40; z -= 14) river.push(v3(riverX(z), riverFloor(z) + 0.3, z));
  const pts = [...gully, ...river];
  const rim: PathSpec = {
    id: 'rim',
    points: pts,
    width: pts.map((_, i) => (i < gully.length ? 7 : i === pts.length - 1 ? 13 : 9)),
    kind: [...kinds(gully.length, 'surface'), ...kinds(river.length, 'water')],
    next: 'fork:delta',
  };
  const trunk = new TrackPath(rim, 1);
  const at = (z: number, x: number, lift = 0.3) => v3(x, Math.max(0.2, riverFloor(z) + lift), z);

  // Left: drop out where the river slows (big pieces drop first).
  const [g0, g1] = startAt(trunk, -4);
  const bar: PathSpec = { id: 'bar', points: [g0, g1, at(-56, g0.x - 6), at(-68, g0.x - 12), at(-80, g0.x - 15), at(-92, g0.x - 14), at(-102, g0.x - 10)], width: [6, 7, 8, 9, 9, 9, 11], kind: 'surface', next: 'finish' };

  // Middle: ride on to the beach (sand).
  const [c0, c1] = startAt(trunk, 0);
  const beach: PathSpec = { id: 'beach', points: [c0, c1, at(-60, c0.x), at(-74, c0.x + 2), at(-88, c0.x + 3), v3(c0.x + 2, 0.6, -102), v3(c0.x - 1, 0.6, -114), v3(c0.x - 4, 0.6, -124)], width: [6, 7, 8, 8, 8, 9, 9, 11], kind: ['water', 'water', 'water', 'water', 'surface', 'surface', 'surface', 'surface'], next: 'finish' };

  // Right: float out into the calm bay (mud).
  const [b0, b1] = startAt(trunk, 4);
  const bay: PathSpec = {
    id: 'bay',
    points: [b0, b1, at(-56, b0.x + 6), at(-74, b0.x + 13), at(-94, b0.x + 17, 0), at(-114, b0.x + 14, 0), at(-134, b0.x + 7, 0), at(-150, b0.x, 0)],
    width: [6, 7, 8, 9, 9, 9, 9, 12],
    kind: 'water',
    next: 'finish',
  };

  const forks: ForkSpec[] = [
    {
      id: 'delta',
      choices: [
        { path: 'bar', offset: -4 },
        { path: 'beach', offset: 0 },
        { path: 'bay', offset: 4 },
      ],
    },
  ];
  const specs = [rim, bar, beach, bay];
  const branches = makeBranches(start, [
    ['bar', 'weather-near'],
    ['beach', 'weather-far'],
    ['bay', 'weather-farthest'],
  ]);
  const L = trunk.length;
  return assemble({
    id: 'river-1',
    leg: 'river',
    world: 'river',
    start,
    specs,
    forks,
    trunk: 'rim',
    fork: 'delta',
    branches,
    // The rapids: fast water pushes the rock along.
    boosts: [0.42, 0.56, 0.7, 0.82].map((k) => ({ path: 'rim', s: Math.round(L * k) })),
    gates: [{ path: 'rim', s: Math.round(L * 0.34) }, ...branchGates(specs, branches, 0.4)],
    ground: riverHeight,
    bounds: { x0: -130, x1: 140, z0: -175, z1: 180 },
    sea: 0,
  });
}

// ── River Run 2: Desert Winds ───────────────────────────────────────────────

function riverTwo(start: Rock = 'sandstone'): RaceTrack {
  const road = (x: number, z: number) => v3(x, desertHeight(x, z) + 0.3, z);
  const pts: Vec3[] = [];
  for (let z = 160; z >= -30; z -= 14) pts.push(road(14 * Math.sin(z * 0.025), z));
  const sand: PathSpec = { id: 'wind', points: pts, width: pts.map((_, i) => (i === pts.length - 1 ? 11 : 8)), kind: 'surface', next: 'fork:split' };
  const trunk = new TrackPath(sand, 1);

  // Left: settle in the dunes (sand).
  const [d0, d1] = startAt(trunk, -3.5);
  const dunes: PathSpec = { id: 'dunes', points: [d0, d1, road(d0.x - 8, -46), road(d0.x - 18, -58), road(d0.x - 30, -68), road(d0.x - 40, -80), road(d0.x - 46, -94)], width: [6, 7, 8, 8, 8, 8, 11], kind: 'surface', next: 'finish' };

  // Right: blow on to the dry lake (fine dust settles there as mud).
  const [p0, p1] = startAt(trunk, 3.5);
  const playa: PathSpec = {
    id: 'playa',
    points: [p0, p1, road(p0.x + 8, -46), road(p0.x + 18, -60), road(p0.x + 28, -74), road(PLAYA.x - 4, -88), road(PLAYA.x, -102), road(PLAYA.x + 2, -114)],
    width: [6, 7, 8, 8, 8, 9, 10, 12],
    kind: 'surface',
    next: 'finish',
  };

  const forks: ForkSpec[] = [
    {
      id: 'split',
      choices: [
        { path: 'dunes', offset: -3.5 },
        { path: 'playa', offset: 3.5 },
      ],
    },
  ];
  const specs = [sand, dunes, playa];
  const branches = makeBranches(start, [
    ['dunes', 'weather-far'],
    ['playa', 'weather-farthest'],
  ]);
  const L = trunk.length;
  return assemble({
    id: 'river-2',
    leg: 'river',
    world: 'desert',
    start,
    specs,
    forks,
    trunk: 'wind',
    fork: 'split',
    branches,
    // Gusts of wind at your back.
    boosts: [0.4, 0.55, 0.7].map((k) => ({ path: 'wind', s: Math.round(L * k) })),
    gates: [{ path: 'wind', s: Math.round(L * 0.3) }, ...branchGates(specs, branches, 0.4)],
    ground: desertHeight,
    bounds: { x0: -130, x1: 130, z0: -150, z1: 200 },
    sea: null,
  });
}

// ── Layer Bay 1: Into the Bay ───────────────────────────────────────────────

/** Layer Bay's ground: a bay that gets deeper to the south, with land along the sides. */
export function bayHeight(x: number, z: number): number {
  // The sea floor: shallow by the river mouth and the west shore, deepest far out to the south east.
  let floor = -3 - 9 * smooth((80 - z) / 170) - 3 * smooth((x + 20) / 80) + 6 * smooth((-x - 20) / 50);
  floor += Math.sin(x * 0.12) * Math.cos(z * 0.1) * 0.25;
  // Land round the bay: the west and east shores and the hills behind the river mouth.
  const land = -20 + 30 * Math.max(smooth((-x - 92) / 22), smooth((x - 100) / 22), smooth((z - 190) / 18) * smooth((Math.abs(x) - 12) / 10));
  return Math.max(floor, land);
}

function bayOne(start: Rock = 'gravel'): RaceTrack {
  // The river mouth: the load floats out into the bay on the surface.
  const pts: Vec3[] = [];
  for (let z = 232; z >= 36; z -= 14) pts.push(v3(10 * Math.sin(z * 0.03), 0.3, z));
  const mouth: PathSpec = { id: 'mouth', points: pts, width: pts.map((_, i) => (i === pts.length - 1 ? 13 : 9)), kind: 'water', next: 'fork:split' };
  const trunk = new TrackPath(mouth, 1);
  const kindsFor = (n: number, wet: number): TrackKind[] => [...kinds(wet, 'water'), ...kinds(n - wet, 'surface')];

  // Left: drop out near the shore, where the water first slows (gravel, glued into conglomerate).
  const [a0, a1] = startAt(trunk, -4);
  const shorePts = [a0, a1, v3(a0.x - 10, -0.4, 20), v3(a0.x - 24, -1.2, 12), v3(a0.x - 38, -1.6, 6), v3(a0.x - 52, -1.8, 2), v3(a0.x - 62, -1.9, -8), v3(a0.x - 66, -2, -22)];
  const shore: PathSpec = { id: 'shore', points: shorePts, width: [6, 7, 8, 8, 8, 8, 9, 12], kind: kindsFor(shorePts.length, 2), next: 'finish' };

  // Middle: ride on to the sandy shallows (sand, glued into sandstone).
  const [b0, b1] = startAt(trunk, 0);
  const midPts = [b0, b1, v3(b0.x, -0.6, 16), v3(b0.x - 2, -2, 2), v3(b0.x + 1, -3.4, -12), v3(b0.x + 3, -4.6, -26), v3(b0.x, -5.4, -40), v3(b0.x - 3, -5.8, -54)];
  const shallows: PathSpec = { id: 'shallows', points: midPts, width: [6, 7, 8, 8, 8, 8, 9, 12], kind: kindsFor(midPts.length, 2), next: 'finish' };

  // Right: float far out to the deep, calm water (mud, pressed into shale).
  const [c0, c1] = startAt(trunk, 4);
  const deepPts = [c0, c1, v3(c0.x + 10, 0.3, 18), v3(c0.x + 22, 0.3, 4), v3(c0.x + 32, -1.5, -12), v3(c0.x + 38, -4, -28), v3(c0.x + 40, -6.8, -44), v3(c0.x + 38, -9.2, -60), v3(c0.x + 32, -11, -76), v3(c0.x + 26, -11.6, -90)];
  const deep: PathSpec = { id: 'deep', points: deepPts, width: [6, 7, 8, 8, 8, 8, 8, 9, 9, 12], kind: kindsFor(deepPts.length, 4), next: 'finish' };

  const forks: ForkSpec[] = [
    {
      id: 'split',
      choices: [
        { path: 'shore', offset: -4 },
        { path: 'shallows', offset: 0 },
        { path: 'deep', offset: 4 },
      ],
    },
  ];
  const specs = [mouth, shore, shallows, deep];
  const branches = makeBranches(start, [
    ['shore', ['weather-near', 'press-glue']],
    ['shallows', ['weather-far', 'press-glue']],
    ['deep', ['weather-farthest', 'press-glue']],
  ]);
  const L = trunk.length;
  return assemble({
    id: 'bay-1',
    leg: 'bay',
    world: 'bay',
    start,
    specs,
    forks,
    trunk: 'mouth',
    fork: 'split',
    branches,
    // The river's current, still pushing out into the bay.
    boosts: [0.4, 0.58, 0.74].map((k) => ({ path: 'mouth', s: Math.round(L * k) })),
    gates: [{ path: 'mouth', s: Math.round(L * 0.3) }, ...branchGates(specs, branches, 0.4)],
    ground: bayHeight,
    bounds: { x0: -140, x1: 140, z0: -130, z1: 250 },
    sea: 0,
  });
}

// ── Layer Bay 2: Layer Cake Cliffs ──────────────────────────────────────────

/** Where the layered cliff rises out of the lagoon (its foot), along the lagoon's east side. */
export const CLIFF = { x: 42, top: 34 };

/** The lagoon: a shallow sea floor with a tall cliff of rock layers along its east side. */
export function lagoonHeight(x: number, z: number): number {
  const floor = -2.8 + Math.sin(x * 0.11) * Math.cos(z * 0.09) * 0.25 - 2 * smooth((-x - 30) / 60);
  const cliff = -2.8 + CLIFF.top * smooth((x - CLIFF.x) / 7);
  const west = floor + 28 * smooth((-x - 100) / 20);
  return Math.max(floor, cliff, west);
}

function bayTwo(start: Rock = 'shells'): RaceTrack {
  // Along the foot of the layered cliff, on the sea floor, past layer after layer.
  const pts: Vec3[] = [];
  for (let z = 226; z >= 30; z -= 14) pts.push(v3(26 + 4 * Math.sin(z * 0.035), -2.3, z));
  const foot: PathSpec = { id: 'foot', points: pts, width: pts.map((_, i) => (i === pts.length - 1 ? 11 : 8)), kind: 'surface', next: 'fork:split' };
  const trunk = new TrackPath(foot, 1);

  // Left: settle in the warm lagoon by the reef (shells pressed and glued into limestone).
  const [a0, a1] = startAt(trunk, -3.5);
  const reefPts = [a0, a1, v3(a0.x - 8, -2.4, 14), v3(a0.x - 22, -2.5, 4), v3(a0.x - 36, -2.7, -4), v3(a0.x - 50, -3, -14), v3(a0.x - 58, -3.4, -28), v3(a0.x - 60, -3.6, -42)];
  const reef: PathSpec = { id: 'reef', points: reefPts, width: [6, 7, 8, 8, 8, 8, 9, 12], kind: 'surface', next: 'finish' };

  // Right: get buried deep under new layers, then squeezed under the mountains (marble).
  const [b0, b1] = startAt(trunk, 3.5);
  const buriedPts = [b0, b1, v3(b0.x + 4, -3.4, 14), v3(b0.x + 10, -5.4, 4), v3(b0.x + 20, -8.4, -6), v3(b0.x + 32, -11.4, -12), v3(b0.x + 46, -14, -10), v3(b0.x + 58, -16.4, -2), v3(b0.x + 68, -18.4, 10), v3(b0.x + 72, -20, 24)];
  const buried: PathSpec = { id: 'buried', points: buriedPts, width: [6, 7, 7, 7, 7, 7, 7, 7, 9, 12], kind: [...kinds(4, 'surface'), ...kinds(buriedPts.length - 4, 'tunnel')], next: 'finish' };

  const forks: ForkSpec[] = [
    {
      id: 'split',
      choices: [
        { path: 'reef', offset: -3.5 },
        { path: 'buried', offset: 3.5 },
      ],
    },
  ];
  const specs = [foot, reef, buried];
  const branches = makeBranches(start, [
    ['reef', 'press-glue'],
    ['buried', ['press-glue', 'heat-press']],
  ]);
  const L = trunk.length;
  return assemble({
    id: 'bay-2',
    leg: 'bay',
    world: 'lagoon',
    start,
    specs,
    forks,
    trunk: 'foot',
    fork: 'split',
    branches,
    // Waves at your back.
    boosts: [0.42, 0.6, 0.76].map((k) => ({ path: 'foot', s: Math.round(L * k) })),
    gates: [{ path: 'foot', s: Math.round(L * 0.3) }, ...branchGates(specs, branches, 0.4)],
    ground: lagoonHeight,
    bounds: { x0: -130, x1: 140, z0: -110, z1: 245 },
    sea: 0,
  });
}

// ── Deep Squeeze 1: The Squeeze Tunnel ──────────────────────────────────────

/** The mountains above the Deep Squeeze: high ground everywhere (the race is all underground). */
export function mountainTop(x: number, z: number): number {
  return 26 + 12 * Math.max(0, Math.cos(x * 0.022) * Math.cos(z * 0.02)) + 3 * Math.sin(x * 0.09 + z * 0.05);
}

function deepOne(start: Rock = 'shale'): RaceTrack {
  // Down into the roots of the mountains, where it gets hotter and the squeeze gets harder.
  const pts: Vec3[] = [];
  let i = 0;
  for (let z = 230; z >= 36; z -= 14, i++) pts.push(v3(8 * Math.sin(z * 0.04), -4 - i * 1.6, z));
  const shaft: PathSpec = { id: 'shaft', points: pts, width: pts.map((_, k) => (k === 0 ? 9 : k === pts.length - 1 ? 13 : 8)), kind: 'tunnel', next: 'fork:split' };
  const trunk = new TrackPath(shaft, 1);
  const y0 = trunk.at(trunk.length).pos.y;
  const way = (id: string, offset: number, dx: number, drop: number): PathSpec => {
    const [p0, p1] = startAt(trunk, offset);
    const points = [p0, p1];
    for (let k = 1; k <= 8; k++) {
      const t = k / 8;
      points.push(v3(p0.x + dx * Math.sin(t * Math.PI * 0.7), y0 - drop * t, p0.z - 6 - k * 13));
    }
    return { id, points, width: points.map((_, k) => (k < 2 ? 6 : k === points.length - 1 ? 12 : 7)), kind: 'tunnel', next: 'finish' };
  };
  const warm = way('warm', -4, -46, 6);
  const hotter = way('hotter', 0, 0, 15);
  const hottest = way('hottest', 4, 46, 24);

  const forks: ForkSpec[] = [
    {
      id: 'split',
      choices: [
        { path: 'warm', offset: -4 },
        { path: 'hotter', offset: 0 },
        { path: 'hottest', offset: 4 },
      ],
    },
  ];
  const specs = [shaft, warm, hotter, hottest];
  const branches = makeBranches(start, [
    ['warm', 'heat-press'],
    ['hotter', ['heat-press', 'heat-press']],
    ['hottest', ['heat-press', 'heat-press', 'heat-press']],
  ]);
  return assemble({
    id: 'deep-1',
    leg: 'deep',
    world: 'squeeze',
    start,
    specs,
    forks,
    trunk: 'shaft',
    fork: 'split',
    branches,
    boosts: [
      { path: 'shaft', s: 50 },
      { path: 'shaft', s: 90 },
      { path: 'warm', s: 50 },
      { path: 'hotter', s: 50 },
      { path: 'hottest', s: 50 },
    ],
    gates: [{ path: 'shaft', s: Math.round(trunk.length * 0.28) }, ...branchGates(specs, branches, 0.4)],
    ground: mountainTop,
    bounds: { x0: -120, x1: 120, z0: -110, z1: 250 },
    sea: null,
  });
}

// ── Deep Squeeze 2: Mountain Rise ───────────────────────────────────────────

/** The Mountain Rise: high mountains, with a low valley on the west where the rock comes out. */
export function mountainHeight(x: number, z: number): number {
  const valley = smooth((-x - 40) / 6);
  const low = -9 + (z - 100) * 0.035 + Math.sin(z * 0.08) * 0.4;
  return mountainTop(x, z) * (1 - valley) + low * valley;
}

function deepTwo(start: Rock = 'sandstone'): RaceTrack {
  // Buried deep under the mountains, carried along as the mountains grow.
  const pts: Vec3[] = [];
  let i = 0;
  for (let z = 230; z >= 36; z -= 14, i++) pts.push(v3(6 * Math.sin(z * 0.035), -14 - i * 0.9, z));
  const root: PathSpec = { id: 'root', points: pts, width: pts.map((_, k) => (k === pts.length - 1 ? 13 : 8)), kind: 'tunnel', next: 'fork:split' };
  const trunk = new TrackPath(root, 1);
  const y0 = trunk.at(trunk.length).pos.y;

  // Left: the mountains rise and lift you up, the rock above wears away, and you come out in the valley (sand).
  const [a0, a1] = startAt(trunk, -4);
  const out = (x: number, z: number) => v3(x, mountainHeight(x, z) + 0.3, z);
  const liftPts = [a0, a1, v3(a0.x - 8, y0 + 1.5, 24), v3(a0.x - 20, y0 + 4, 12), v3(a0.x - 32, y0 + 7.5, 2), v3(-42, -15, -6), out(-50, -14), out(-58, -26), out(-62, -40), out(-62, -54), out(-60, -68)];
  const lift: PathSpec = { id: 'lift', points: liftPts, width: [6, 7, 7, 7, 7, 7, 8, 8, 9, 9, 12], kind: [...kinds(6, 'tunnel'), ...kinds(5, 'surface')], next: 'finish' };

  // Middle: stay in the change band, hot and squeezed but never melted (quartzite).
  const [b0, b1] = startAt(trunk, 0);
  const bandPts = [b0, b1, v3(b0.x + 2, y0 - 1.5, 16), v3(b0.x - 3, y0 - 3, 2), v3(b0.x + 4, y0 - 4, -12), v3(b0.x + 8, y0 - 4.5, -26), v3(b0.x + 3, y0 - 5, -40), v3(b0.x - 2, y0 - 5.2, -54), v3(b0.x, y0 - 5.4, -66)];
  const band: PathSpec = { id: 'band', points: bandPts, width: [6, 7, 7, 7, 7, 7, 7, 8, 12], kind: 'tunnel', next: 'finish' };

  // Right: sink deeper still, until it is hot enough to melt (magma).
  const [c0, c1] = startAt(trunk, 4);
  const meltPts = [c0, c1, v3(c0.x + 8, y0 - 2, 18), v3(c0.x + 20, y0 - 6, 8), v3(c0.x + 34, y0 - 10, 0), v3(c0.x + 48, y0 - 14, -6), v3(c0.x + 60, y0 - 18, -16), v3(c0.x + 66, y0 - 21, -30), v3(c0.x + 64, y0 - 23, -44), v3(c0.x + 58, y0 - 24, -54)];
  const melt: PathSpec = { id: 'melt', points: meltPts, width: [6, 7, 7, 7, 7, 7, 7, 8, 9, 12], kind: 'tunnel', next: 'finish' };

  const forks: ForkSpec[] = [
    {
      id: 'split',
      choices: [
        { path: 'lift', offset: -4 },
        { path: 'band', offset: 0 },
        { path: 'melt', offset: 4 },
      ],
    },
  ];
  const specs = [root, lift, band, melt];
  const branches = makeBranches(start, [
    ['lift', 'weather-far'],
    ['band', 'heat-press'],
    ['melt', 'melt'],
  ]);
  return assemble({
    id: 'deep-2',
    leg: 'deep',
    world: 'mountain',
    start,
    specs,
    forks,
    trunk: 'root',
    fork: 'split',
    branches,
    boosts: [
      { path: 'root', s: 50 },
      { path: 'root', s: 90 },
      { path: 'lift', s: 40 },
      { path: 'band', s: 44 },
      { path: 'melt', s: 44 },
    ],
    gates: [{ path: 'root', s: Math.round(trunk.length * 0.28) }, ...branchGates(specs, branches, 0.4)],
    ground: mountainHeight,
    bounds: { x0: -130, x1: 130, z0: -110, z1: 250 },
    sea: null,
  });
}

const BUILDERS: Record<TrackId, (start?: Rock) => RaceTrack> = {
  'lava-1': lavaOne,
  'lava-2': lavaTwo,
  'river-1': riverOne,
  'river-2': riverTwo,
  'bay-1': bayOne,
  'bay-2': bayTwo,
  'deep-1': deepOne,
  'deep-2': deepTwo,
};

/** A track, starting as its own rock or (in the Grand Prix) as the rock the racer already is. */
export function buildTrack(id: TrackId, start?: Rock): RaceTrack {
  return BUILDERS[id](start);
}

/** Whether a track can start as this rock (every way on it must be able to happen). */
export function canStart(id: TrackId, start: Rock): boolean {
  try {
    buildTrack(id, start);
    return true;
  } catch {
    return false;
  }
}

/** The look preview's test track (the first Lava Run track). */
export const buildTestTrack = (): RaceTrack => buildTrack('lava-1');

/** The way that ends as `rock`, if this track has one. */
export function branchFor(track: RaceTrack, rock: Rock): Branch | undefined {
  return track.branches.find((b) => b.rock === rock);
}

/** The gate on a path, if any. */
export function gateOn(track: RaceTrack, path: string): Spot | undefined {
  return track.gates.find((g) => g.path === path);
}
