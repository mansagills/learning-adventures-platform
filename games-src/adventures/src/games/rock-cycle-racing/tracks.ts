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

export type TrackId = 'lava-1' | 'lava-2' | 'river-1' | 'river-2';
export type Leg = 'lava' | 'river';
export type World = 'volcano' | 'island' | 'river' | 'desert';

export const TRACK_IDS: TrackId[] = ['lava-1', 'lava-2', 'river-1', 'river-2'];
export const LEGS: Leg[] = ['lava', 'river'];
export const LEG_TRACKS: Record<Leg, TrackId[]> = { lava: ['lava-1', 'lava-2'], river: ['river-1', 'river-2'] };

export interface Branch {
  path: string;
  /** What happens to the rock on this way. */
  process: Process;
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

/** Ways out of a fork, left to right, with their processes. */
function makeBranches(start: Rock, list: Array<[string, Process]>): Branch[] {
  return list.map(([path, process]) => {
    const rock = apply(start, process);
    if (!rock) throw new Error(`${process} cannot happen to ${start}`);
    return { path, process, rock };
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

function lavaOne(): RaceTrack {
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
  const branches = makeBranches('magma', [
    ['deep', 'cool-slow'],
    ['erupt', 'cool-fast'],
  ]);
  const eruptLen = new TrackPath(erupt, 1).length;
  return assemble({
    id: 'lava-1',
    leg: 'lava',
    world: 'volcano',
    start: 'magma',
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

function lavaTwo(): RaceTrack {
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
  const branches = makeBranches('magma', [
    ['sea', 'cool-fast'],
    ['gas', 'cool-gassy'],
    ['buried', 'cool-slow'],
  ]);
  const gasLen = new TrackPath(gas, 1).length;
  return assemble({
    id: 'lava-2',
    leg: 'lava',
    world: 'island',
    start: 'magma',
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

function riverOne(): RaceTrack {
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
  const branches = makeBranches('granite', [
    ['bar', 'weather-near'],
    ['beach', 'weather-far'],
    ['bay', 'weather-farthest'],
  ]);
  const L = trunk.length;
  return assemble({
    id: 'river-1',
    leg: 'river',
    world: 'river',
    start: 'granite',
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

function riverTwo(): RaceTrack {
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
  const branches = makeBranches('sandstone', [
    ['dunes', 'weather-far'],
    ['playa', 'weather-farthest'],
  ]);
  const L = trunk.length;
  return assemble({
    id: 'river-2',
    leg: 'river',
    world: 'desert',
    start: 'sandstone',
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

const BUILDERS: Record<TrackId, () => RaceTrack> = { 'lava-1': lavaOne, 'lava-2': lavaTwo, 'river-1': riverOne, 'river-2': riverTwo };

export function buildTrack(id: TrackId): RaceTrack {
  return BUILDERS[id]();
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
