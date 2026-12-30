import { CollisionGrid } from '../../kit/world/walk';
import type { Spot, WalkWorld } from '../../kit/explore/walker';
import { toGrid } from '../../kit/explore/walker';

/**
 * The island's ground: the Landing Beach on Kilwa Kisiwani, the hill up to
 * the Great Mosque, the old stone town and its market to the west, and the
 * headland to the east where Husuni Kubwa, the cliff-top palace, stands. It
 * is plain data and math (no drawing), so the walk, the tide and the clue
 * spots can be tested without a browser.
 *
 * Axes: x east, z south, y up, in world units (about a meter each). The sea
 * is to the south; the reef sits off the south-east corner of the beach,
 * joined to the shore by a line of flat rocks that only come out of the
 * water at low tide. A strip of rock at the foot of the palace cliff, and
 * the stair cut up the cliff from it, also only dry out at low tide. The
 * layout is a game version of the place, not a map.
 */

export const CELL = 0.5;
export const MIN_X = -32;
export const MAX_X = 70;
export const MIN_Z = -36;
export const MAX_Z = 74;

/** Height of the flat hilltop the town and mosque stand on. */
export const HILL = 1.2;
/** How much the mosque's platform rises above the hilltop. */
export const PLATFORM = 0.35;

/** Height of the headland the palace stands on, and of the rock strip at the foot of its cliff. */
export const CLIFF = 3.6;
export const FOOT = -0.36;
/** The headland starts at this x; the road up to it climbs between RAMP_X and HEAD_X. */
export const HEAD_X = 40;
export const RAMP_X = 30;
/**
 * The stair cut up the palace cliff: a landing on the rock strip at its
 * west end (x0 to x1), the climb (x1 to x2), and a landing at the top (x2 to x3).
 */
export const STAIR = { x0: 50, x1: 52.5, x2: 60, x3: 62 };

/** The sea level at high and low tide. */
export const SEA_HIGH = 0.1;
export const SEA_LOW = -0.6;

/** Where the beach meets the sea at height 0 (z for a given x). */
export function shoreZ(x: number): number {
  return 8 + 1.6 * Math.sin(x * 0.17) + 0.8 * Math.sin(x * 0.07 + 1);
}

export const REEF = { x: 19.5, z: 19, r: 3.6, top: -0.38 };
/** The rocks out to the reef, from the shore to the reef's edge. */
export const ROCKS = { from: { x: 12.6, z: 9.2 }, to: { x: 17.6, z: 16.4 }, width: 2.1, top: -0.36 };

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** The Great Mosque: the prayer hall, and the square room of the Great Dome at its north-east corner. */
export const MOSQUE = {
  hall: { x0: -8, x1: 8, z0: -26, z1: -14 } as Rect,
  dome: { x0: 8, x1: 12, z0: -26, z1: -22 } as Rect,
  platform: { x0: -9.5, x1: 13.5, z0: -27.5, z1: -12.5 } as Rect,
  wall: 0.4,
  /** Gaps in the walls: doorways (on the south and west walls) and the way into the dome room. */
  doors: {
    south: [
      [-1.1, 1.1],
      [-6.2, -4.4],
      [4.4, 6.2],
    ] as Array<[number, number]>,
    west: [[-21.1, -18.9]] as Array<[number, number]>,
    toDome: [[-25.2, -22.8]] as Array<[number, number]>,
  },
  columns: [] as Array<{ x: number; z: number }>,
};
for (const z of [-23, -20, -17]) for (const x of [-5.4, -2.7, 0, 2.7, 5.4]) MOSQUE.columns.push({ x, z });

/** Low, broken walls of an old house near the beach (just for the look, and something to walk around). */
export const BEACH_RUIN: Rect = { x0: -13, x1: -8.5, z0: -0.5, z1: 2.5 };

/**
 * A straight wall: along x (fixed z) or along z (fixed x), from `from` to
 * `to`, with gaps for doorways. `low` walls stay low in both times (the
 * palace's unfinished wing).
 */
export interface Seg {
  axis: 'x' | 'z';
  at: number;
  from: number;
  to: number;
  gaps: Array<[number, number]>;
  thick: number;
  low?: boolean;
}

/** The four walls of a rectangle, with gaps on each side. */
export function rectSegs(r: Rect, gaps: { north?: Array<[number, number]>; south?: Array<[number, number]>; west?: Array<[number, number]>; east?: Array<[number, number]> } = {}, thick = 0.4, low = false): Seg[] {
  return [
    { axis: 'x', at: r.z0, from: r.x0, to: r.x1, gaps: gaps.north ?? [], thick, low },
    { axis: 'x', at: r.z1, from: r.x0, to: r.x1, gaps: gaps.south ?? [], thick, low },
    { axis: 'z', at: r.x0, from: r.z0, to: r.z1, gaps: gaps.west ?? [], thick, low },
    { axis: 'z', at: r.x1, from: r.z0, to: r.z1, gaps: gaps.east ?? [], thick, low },
  ];
}

/**
 * The old stone town, west of the mosque: four coral houses around the
 * market square. In 1331 the square is full of stalls; today it is grass.
 */
export const TOWN = {
  area: { x0: -31, x1: -12.5, z0: -34.5, z1: -11 } as Rect,
  market: { x0: -29, x1: -14, z0: -26.5, z1: -19.5 } as Rect,
  houses: [
    { id: 'h1', r: { x0: -29, x1: -24, z0: -33, z1: -28 } as Rect, door: { south: [[-27.5, -25.5]] as Array<[number, number]> } },
    { id: 'h2', r: { x0: -22, x1: -16, z0: -33, z1: -28 } as Rect, door: { south: [[-20, -18]] as Array<[number, number]> } },
    { id: 'h3', r: { x0: -29, x1: -24, z0: -18, z1: -12.5 } as Rect, door: { north: [[-27.5, -25.5]] as Array<[number, number]> } },
    { id: 'h4', r: { x0: -22, x1: -16, z0: -18, z1: -12.5 } as Rect, door: { north: [[-20, -18]] as Array<[number, number]> } },
  ],
};

/**
 * Husuni Kubwa, the palace on the headland: an outer wall, a row of
 * storerooms along the north side, the eight-sided pool in the courtyard,
 * and an east wing whose walls were never built up. A gate on the south
 * side opens onto the top of the stair from the sea; a gate on the west
 * side opens onto the road from town.
 */
export const PALACE = {
  outer: { x0: 44, x1: 62, z0: -16, z1: 0 } as Rect,
  stores: { x0: 44, x1: 62, z0: -16, z1: -12 } as Rect,
  wing: { x0: 54, x1: 62, z0: -9, z1: 0 } as Rect,
  pool: { x: 49.5, z: -4.6, r: 2.0 },
  gates: {
    south: [[58.8, 61.2]] as Array<[number, number]>,
    west: [[-8.2, -5.8]] as Array<[number, number]>,
  },
  /** The x of each wall between two storerooms, and the doorway of each storeroom. */
  dividers: [47.6, 51.2, 54.8, 58.4],
  storeDoors: [
    [44.9, 46.7],
    [48.5, 50.3],
    [52.1, 53.9],
    [55.7, 57.5],
    [59.3, 61.1],
  ] as Array<[number, number]>,
};

/** The thorny thicket that grows over the road to the palace today, until Dr. Zawadi clears it. */
export const THICKET = { x0: 36.4, x1: 37.6 };

/** Every wall in the town and the palace (the mosque and the beach house have their own). */
export function townSegs(): Seg[] {
  return TOWN.houses.flatMap((h) => rectSegs(h.r, h.door));
}

export function palaceSegs(): Seg[] {
  const P = PALACE;
  const out: Seg[] = rectSegs(P.outer, { south: P.gates.south, west: P.gates.west }, 0.5);
  out.push({ axis: 'x', at: P.stores.z1, from: P.stores.x0, to: P.stores.x1, gaps: P.storeDoors, thick: 0.4 });
  for (const x of P.dividers) out.push({ axis: 'z', at: x, from: P.stores.z0, to: P.stores.z1, gaps: [], thick: 0.35 });
  // The unfinished east wing: low walls on its west and north sides.
  out.push({ axis: 'z', at: P.wing.x0, from: P.wing.z0, to: P.wing.z1, gaps: [[-5.6, -3.4]], thick: 0.4, low: true });
  out.push({ axis: 'x', at: P.wing.z0, from: P.wing.x0, to: P.wing.x1, gaps: [[57.2, 59.4]], thick: 0.4, low: true });
  return out;
}

/** Is a point inside a wall segment (outside its gaps)? */
export function segSolid(sg: Seg, x: number, z: number, pad = 0): boolean {
  const w = sg.thick / 2 + pad;
  const along = sg.axis === 'x' ? x : z;
  const across = sg.axis === 'x' ? z : x;
  if (Math.abs(across - sg.at) > w) return false;
  if (along < sg.from - w || along > sg.to + w) return false;
  return !sg.gaps.some(([a, b]) => along >= a && along <= b);
}

/** Songo Mnara's walls: the low town wall, the family house and its rooms, the palace and the mosques. */
export function songoSegs(): Seg[] {
  const S = SONGO;
  const out: Seg[] = rectSegs(S.wall, { north: S.gates.north, south: S.gates.south }, 0.4, true);
  out.push(...rectSegs(S.house, { north: [S.door] }, 0.4));
  for (const r of S.rooms) out.push({ axis: 'x', at: r.at, from: S.house.x0, to: S.house.x1, gaps: [r.door], thick: 0.3 });
  out.push(...rectSegs(S.palace, { north: [[-8, -6]] }, 0.45));
  S.mosques.forEach((m, i) => {
    const d = S.mosqueDoors[i];
    const mid = d === 'north' ? (m.x0 + m.x1) / 2 : (m.z0 + m.z1) / 2;
    out.push(...rectSegs(m, { [d]: [[mid - 1, mid + 1]] }, 0.35));
  });
  return out;
}

let allSegs: Seg[] | null = null;
/** Every wall, built on first use (the layouts are defined further down). */
const ALL_SEGS = () => (allSegs ??= [...townSegs(), ...palaceSegs(), ...songoSegs()]);

/** Is a point inside the eight-sided pool (or its low rim)? */
export function poolSolid(x: number, z: number, pad = 0): boolean {
  const p = PALACE.pool;
  const dx = Math.abs(x - p.x);
  const dz = Math.abs(z - p.z);
  const r = p.r + 0.2 + pad;
  // An octagon: inside both the square and the square turned 45 degrees.
  return dx <= r && dz <= r && dx + dz <= r * 1.414;
}

/** Is a point inside the walls of the town or the palace, or the pool? */
export function structSolid(x: number, z: number, pad = 0): boolean {
  if (poolSolid(x, z, pad)) return true;
  if (SONGO.huts.some((u) => Math.abs(x - u.x) <= 0.95 + pad && Math.abs(z - u.z) <= 0.85 + pad)) return true;
  return ALL_SEGS().some((sg) => segSolid(sg, x, z, pad));
}

function inRect(r: Rect, x: number, z: number): boolean {
  return x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
}

function distToSegment(px: number, pz: number, a: { x: number; z: number }, b: { x: number; z: number }): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - (a.x + dx * t), pz - (a.z + dz * t));
}

const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The headland, its cliff, the stair and the road up, or null where the ground is the ordinary beach and hill. */
function headlandHeight(x: number, z: number, d: number): number | null {
  // The road from town climbs gently onto the headland.
  if (x >= RAMP_X && x < HEAD_X && d >= 10) {
    const t = smoothstep(RAMP_X, HEAD_X, x) * smoothstep(10, 14, d);
    return HILL + (CLIFF - HILL) * t;
  }
  if (x < HEAD_X - 1) return null;
  // The rock strip at the foot of the cliff.
  if (d >= -1 && d < 1) return FOOT + 0.02 * Math.sin(x * 1.7);
  if (x < HEAD_X) return null;
  if (d >= 1 && d < 4) {
    // The stair cut up the cliff face, climbing from west to east.
    if (x >= STAIR.x0 && x <= STAIR.x3) return FOOT + (CLIFF - FOOT) * Math.max(0, Math.min(1, (x - STAIR.x1) / (STAIR.x2 - STAIR.x1)));
    // Elsewhere the cliff face: far too steep to climb.
    return FOOT + (CLIFF - FOOT) * smoothstep(1, 4, d);
  }
  if (d >= 4) return CLIFF + 0.03 * Math.sin(x * 0.5) * Math.sin(z * 0.4);
  return null;
}

/** Height of the two wooden piers: always above the water. */
export const PIER_TOP = 0.28;

/**
 * The harbor on the west of the beach, with a pier out into the bay, and
 * Songo Mnara, the smaller island town to the south across the water, with
 * its own pier. The sea between them is too deep to walk: you cross by boat.
 */
export const HARBOR = {
  area: { x0: -31, x1: -15, z0: 2, z1: 16 } as Rect,
  pier: { x0: -24.2, x1: -22.6, z0: 6, z1: 15.5 } as Rect,
  /** The wind flag on its pole, at the edge of the pier. */
  flagZ: 12.2,
};
export const SONGO = {
  c: { x: 0, z: 56.5 },
  rx: 24,
  rz: 14.5,
  top: 0.9,
  pier: { x0: -0.8, x1: 0.8, z0: 38.5, z1: 43 } as Rect,
  wall: { x0: -12, x1: 12, z0: 46, z1: 66 } as Rect,
  gates: { north: [[-1.4, 1.4]] as Array<[number, number]>, south: [[-1.4, 1.4]] as Array<[number, number]> },
  /** The family house: a stepped court by the street door, then long rooms one behind the other. */
  house: { x0: 2, x1: 11, z0: 49, z1: 60 } as Rect,
  /** The street door (x range) in the house's north wall. */
  door: [3, 5] as [number, number],
  /** The z of the walls between the house's rooms, and the doorway (x range) in each. */
  rooms: [
    { at: 51.8, door: [5.6, 7.6] as [number, number] },
    { at: 54.4, door: [3, 5] as [number, number] },
    { at: 57.2, door: [8, 10] as [number, number] },
  ],
  palace: { x0: -11, x1: -3, z0: 49, z1: 56 } as Rect,
  /** Earth-and-wood houses outside the town wall: low mounds today, small houses with thatch in the past. */
  huts: [
    { x: -17, z: 52 },
    { x: -16.5, z: 57 },
    { x: -16, z: 62 },
    { x: 16, z: 52 },
    { x: 16.5, z: 57 },
    { x: 16, z: 62 },
  ],
  mosques: [
    { x0: -11, x1: -7.5, z0: 59.5, z1: 63 },
    { x0: -5.5, x1: -2.2, z0: 59.5, z1: 63 },
    { x0: 3.6, x1: 7.6, z0: 61.4, z1: 64.8 },
  ] as Rect[],
  /** Which side each mosque's door is on (the last one faces the lane). */
  mosqueDoors: ['north', 'north', 'west'] as Array<'north' | 'west'>,
};

/** The Songo Mnara island's ground, or null away from it. */
function songoHeight(x: number, z: number): number | null {
  const dx = (x - SONGO.c.x) / SONGO.rx;
  const dz = (z - SONGO.c.z) / SONGO.rz;
  const e = 1 - Math.sqrt(dx * dx + dz * dz);
  if (e < -0.25) return null;
  const d = e * Math.min(SONGO.rx, SONGO.rz);
  return d >= 0 ? Math.min(SONGO.top, d * 0.45) + (d > 3 ? 0.03 * Math.sin(x * 0.7) * Math.sin(z * 0.6) : 0) : Math.max(-1.6, d * 0.3);
}

/** Is a point on Songo Mnara (or its pier)? */
export function onSongo(_x: number, z: number): boolean {
  return z > 33;
}

/** The ground's height at a world point (the sea floor where it is under water). */
export function groundHeight(x: number, z: number): number {
  if (inRect(MOSQUE.platform, x, z)) return HILL + PLATFORM;
  if (inRect(HARBOR.pier, x, z) || inRect(SONGO.pier, x, z)) return PIER_TOP;
  const songo = songoHeight(x, z);
  if (songo !== null && songo > -1.6) return songo;
  const d = shoreZ(x) - z;
  const head = headlandHeight(x, z, d);
  if (head !== null) return head;
  let h: number;
  if (d >= 0) {
    // The beach rises gently to the hilltop, with small soft bumps.
    h = Math.min(HILL, d * 0.085) + (d > 3 ? 0.04 * Math.sin(x * 0.6) * Math.sin(z * 0.5) : 0);
  } else {
    h = Math.max(-1.6, d * 0.28);
  }
  // The reef: a low shelf that is under water except at low tide.
  const rd = Math.hypot(x - REEF.x, z - REEF.z);
  if (rd < REEF.r) h = Math.max(h, REEF.top + 0.035 * Math.sin(x * 2.1) * Math.cos(z * 1.7));
  // The flat rocks out to the reef.
  if (distToSegment(x, z, ROCKS.from, ROCKS.to) < ROCKS.width / 2) h = Math.max(h, ROCKS.top);
  return h;
}

/** Height bands for the tide: ground in a band can be walked on once the sea is low enough. */
const BANDS: Array<[number, number]> = [
  [-0.15, 0],
  [-0.3, -0.15],
  [-0.45, -0.3],
];
/** How deep the water may be for wading. */
const WADE = 0.12;

export interface ClueSpot extends Spot {
  /** Where the sparkle floats. */
  y: number;
}

export interface Island {
  world: WalkWorld;
  /** Grid cells in each tide band, by band key. */
  bands: Map<string, Array<[number, number]>>;
  /** Grid cells of the thicket on the palace road (closed until it is cleared). */
  thicket: Array<[number, number]>;
  sea: number;
}

/** Is the ground too steep to walk on here (the headland's cliffs; elsewhere the ground is gentle)? */
export function tooSteep(x: number, z: number): boolean {
  if (x < HEAD_X - 2) return false;
  const h = groundHeight(x, z);
  const q = CELL / 2;
  return [
    [q, 0],
    [-q, 0],
    [0, q],
    [0, -q],
  ].some(([dx, dz]) => Math.abs(groundHeight(x + dx, z + dz) - h) > 0.4);
}

/** Is a world point inside the solid parts of the mosque (walls and columns)? */
export function mosqueSolid(x: number, z: number, pad = 0): boolean {
  const m = MOSQUE;
  const w = m.wall / 2 + pad;
  const between = (v: number, gaps: Array<[number, number]>) => gaps.some(([a, b]) => v >= a && v <= b);
  const hall = m.hall;
  const dome = m.dome;
  const nearX = (wx: number) => Math.abs(x - wx) <= w;
  const nearZ = (wz: number) => Math.abs(z - wz) <= w;
  const alongX = (r: Rect) => x >= r.x0 - w && x <= r.x1 + w;
  const alongZ = (r: Rect) => z >= r.z0 - w && z <= r.z1 + w;
  // The hall's four walls.
  if (nearZ(hall.z1) && alongX(hall) && !between(x, m.doors.south)) return true;
  if (nearZ(hall.z0) && alongX(hall)) return true;
  if (nearX(hall.x0) && alongZ(hall) && !between(z, m.doors.west)) return true;
  if (nearX(hall.x1) && alongZ(hall) && !between(z, m.doors.toDome)) return true;
  // The dome room's three outer walls (its west wall is the hall's east wall).
  if (nearZ(dome.z0) && alongX(dome)) return true;
  if (nearZ(dome.z1) && alongX(dome)) return true;
  if (nearX(dome.x1) && alongZ(dome)) return true;
  for (const c of m.columns) if (Math.abs(x - c.x) <= 0.25 + pad && Math.abs(z - c.z) <= 0.25 + pad) return true;
  return false;
}

/** Is a world point inside the beach ruin's broken walls? */
export function beachRuinSolid(x: number, z: number, pad = 0): boolean {
  const r = BEACH_RUIN;
  const w = 0.2 + pad;
  if (!(x >= r.x0 - w && x <= r.x1 + w && z >= r.z0 - w && z <= r.z1 + w)) return false;
  const onEdge = Math.abs(x - r.x0) <= w || Math.abs(x - r.x1) <= w || Math.abs(z - r.z0) <= w || Math.abs(z - r.z1) <= w;
  if (!onEdge) return false;
  // Gaps where the wall has fallen.
  if (Math.abs(z - r.z1) <= w && x > -11.6 && x < -10) return false;
  if (Math.abs(x - r.x1) <= w && z > 0.3 && z < 1.6) return false;
  return true;
}

/** Build the walking grid for the test area, with the sea at high tide. */
export function buildIsland(): Island {
  const w = Math.round((MAX_X - MIN_X) / CELL);
  const hgt = Math.round((MAX_Z - MIN_Z) / CELL);
  const grid = new CollisionGrid(w, hgt);
  const bands = new Map<string, Array<[number, number]>>();
  const thicket: Array<[number, number]> = [];
  BANDS.forEach((_, i) => bands.set(`tide-${i}`, []));
  for (let gy = 0; gy < hgt; gy++)
    for (let gx = 0; gx < w; gx++) {
      const x = MIN_X + (gx + 0.5) * CELL;
      const z = MIN_Z + (gy + 0.5) * CELL;
      // A cell is solid when any part of it touches a wall (its middle is within half a cell of it).
      const pad = CELL / 2 - 0.01;
      if (mosqueSolid(x, z, pad) || beachRuinSolid(x, z, pad) || structSolid(x, z, pad) || tooSteep(x, z)) {
        grid.block(gx, gy);
        continue;
      }
      if (x >= THICKET.x0 && x <= THICKET.x1 && z <= shoreZ(x)) thicket.push([gx, gy]);
      const h = groundHeight(x, z);
      if (h >= BANDS[0][1]) continue;
      const band = BANDS.findIndex(([lo, hi]) => h >= lo && h < hi);
      if (band < 0) grid.block(gx, gy);
      else bands.get(`tide-${band}`)!.push([gx, gy]);
    }
  const island: Island = {
    world: { grid, cell: CELL, origin: { x: MIN_X, z: MIN_Z }, height: groundHeight },
    bands,
    thicket,
    sea: SEA_HIGH,
  };
  setSea(island, SEA_HIGH);
  island.world.grid.closeGate('thicket', thicket);
  return island;
}

/** Move the sea to a new level, opening the ground that is shallow enough to wade on. */
export function setSea(island: Island, sea: number): void {
  island.sea = sea;
  BANDS.forEach(([lo], i) => {
    const key = `tide-${i}`;
    if (lo >= sea - WADE) island.world.grid.openGate(key);
    else island.world.grid.closeGate(key, island.bands.get(key)!);
  });
}

/** Clear the thicket on the palace road (Dr. Zawadi cuts a way through). */
export function clearThicket(island: Island): void {
  island.world.grid.openGate('thicket');
}

/** Can the walker stand at a world point at the island's current tide? */
export function walkable(island: Island, x: number, z: number, radius = 0.28): boolean {
  const { gx, gy } = toGrid(island.world, x, z);
  return island.world.grid.isFree(gx, gy, radius / CELL);
}

/** Where things stand in the test area. */
export const PLACES = {
  start: { x: 0.5, z: 6.4 },
  boat: { x: -1.6, z: 11.2 },
  zawadi: { x: 2.4, z: 5.2 },
  zawadiMosque: { x: 1.2, z: -11.2 },
  tideBoard: { x: 10.2, z: 6.1 },
  mosqueDoor: { x: 0, z: -13.2 },
  domeRoom: { x: 10, z: -24 },
  amani: { x: 11.4, z: -11.6 },
  mason: { x: -4.2, z: -12.4 },
  zawadiTown: { x: -12.2, z: -17.2 },
  zawadiThicket: { x: 34.2, z: -6.5 },
  zawadiPalace: { x: 51.8, z: -8.2 },
  amaniMarket: { x: -17.2, z: -22.4 },
  rehema: { x: -27.2, z: -24.4 },
  juma: { x: -23.6, z: -20.8 },
  salim: { x: -15.4, z: -25.4 },
  halima: { x: 47.4, z: -9.6 },
  builder: { x: 59.6, z: -5 },
  tidePost2: { x: 34.6, z: 5.2 },
  /** The top of the stair from the sea, just outside the palace's south gate. */
  stairTop: { x: 61, z: 3.0 },
  // Half 2.
  zawadiHarbor: { x: -19.5, z: 5.4 },
  salimHarbor: { x: -23.4, z: 10.2 },
  battuta: { x: -20.6, z: 7.0 },
  harborBoat: { x: -23.4, z: 16.6 },
  harborPier: { x: -23.4, z: 14.4 },
  songoBoat: { x: 0, z: 37.3 },
  songoPier: { x: 0, z: 40.2 },
  songoLand: { x: 0, z: 44.5 },
  zawadiSongo: { x: 1.6, z: 47.5 },
  mwana: { x: 7.8, z: 50.5 },
  museum: { x: 3.2, z: 4.4 },
};

/** Which part of the island a point is in (for the map and the music). */
export type AreaId = 'beach' | 'mosque' | 'town' | 'palace' | 'harbor' | 'songo';
export function areaAt(x: number, z: number): AreaId {
  if (onSongo(x, z)) return 'songo';
  if (inRect(HARBOR.area, x, z)) return 'harbor';
  if (x >= RAMP_X + 4) return 'palace';
  if (inRect(TOWN.area, x, z)) return 'town';
  if (z < shoreZ(x) - 13) return 'mosque';
  return 'beach';
}

/** Is a point inside the palace walls? */
export function inPalace(x: number, z: number): boolean {
  return inRect(PALACE.outer, x, z);
}

/** Is a point inside one of the storerooms? */
export function inStores(x: number, z: number): boolean {
  return inRect(PALACE.stores, x, z);
}

/** The clues and things to use, with how close you need to be. */
export function spotsFor(): ClueSpot[] {
  const y = (x: number, z: number) => groundHeight(x, z) + 0.9;
  const s = (id: string, x: number, z: number, r = 1.6): ClueSpot => ({ id, x, z, r, y: y(x, z) });
  return [
    s('coral', -7.6, 4.2),
    s('lime', -14.2, -3.2),
    s('bowl', 6.2, 8.0),
    s('tide', PLACES.tideBoard.x, PLACES.tideBoard.z + 0.6, 1.8),
    s('reef', REEF.x, REEF.z, 2.2),
    s('dome', PLACES.domeRoom.x, PLACES.domeRoom.z, 1.9),
    // The old town.
    s('coin', -21.5, -23, 1.5),
    s('bead', -19, -15.4, 1.5),
    s('poles', -19, -32.2, 1.6),
    // The palace road and the palace.
    s('tide2', PLACES.tidePost2.x, PLACES.tidePost2.z + 0.6, 1.8),
    s('thicket', 35.4, -7.5, 2.6),
    s('stair', PLACES.stairTop.x, PLACES.stairTop.z, 1.8),
    s('pool', PALACE.pool.x, PALACE.pool.z + PALACE.pool.r + 0.9, 1.7),
    s('unfinished', 57.2, -5.6, 1.7),
    s('store', 53, -14.2, 1.4),
    // The harbor.
    s('boat', -28.2, 7.4, 1.8),
    s('wind', -23.0, 12.2, 1.3),
    // Songo Mnara.
    s('court', 4.6, 50.4, 1.6),
    s('niche', 9.6, 55.8, 1.5),
    s('cache', 5, 58.6, 1.4),
    s('sail', PLACES.harborPier.x, PLACES.harborPier.z, 1.8),
    s('sailBack', PLACES.songoPier.x, PLACES.songoPier.z, 1.8),
  ];
}
