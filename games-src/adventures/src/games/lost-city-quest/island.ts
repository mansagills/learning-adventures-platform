import { CollisionGrid } from '../../kit/world/walk';
import type { Spot, WalkWorld } from '../../kit/explore/walker';
import { toGrid } from '../../kit/explore/walker';

/**
 * The test area's ground: the Landing Beach on Kilwa Kisiwani and the hill
 * up to the Great Mosque, as plain data and math (no drawing), so the walk,
 * the tide and the clue spots can be tested without a browser.
 *
 * Axes: x east, z south, y up, in world units (about a meter each). The sea
 * is to the south; the reef sits off the south-east corner of the beach,
 * joined to the shore by a line of flat rocks that only come out of the
 * water at low tide. The layout is a game version of the place, not a map.
 */

export const CELL = 0.5;
export const MIN_X = -32;
export const MAX_X = 32;
export const MIN_Z = -36;
export const MAX_Z = 28;

/** Height of the flat hilltop the town and mosque stand on. */
export const HILL = 1.2;
/** How much the mosque's platform rises above the hilltop. */
export const PLATFORM = 0.35;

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

function inRect(r: Rect, x: number, z: number): boolean {
  return x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;
}

function distToSegment(px: number, pz: number, a: { x: number; z: number }, b: { x: number; z: number }): number {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const t = Math.max(0, Math.min(1, ((px - a.x) * dx + (pz - a.z) * dz) / (dx * dx + dz * dz)));
  return Math.hypot(px - (a.x + dx * t), pz - (a.z + dz * t));
}

/** The ground's height at a world point (the sea floor where it is under water). */
export function groundHeight(x: number, z: number): number {
  if (inRect(MOSQUE.platform, x, z)) return HILL + PLATFORM;
  const d = shoreZ(x) - z;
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
  sea: number;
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
  BANDS.forEach((_, i) => bands.set(`tide-${i}`, []));
  for (let gy = 0; gy < hgt; gy++)
    for (let gx = 0; gx < w; gx++) {
      const x = MIN_X + (gx + 0.5) * CELL;
      const z = MIN_Z + (gy + 0.5) * CELL;
      // A cell is solid when any part of it touches a wall (its middle is within half a cell of it).
      const pad = CELL / 2 - 0.01;
      if (mosqueSolid(x, z, pad) || beachRuinSolid(x, z, pad)) {
        grid.block(gx, gy);
        continue;
      }
      const h = groundHeight(x, z);
      if (h >= BANDS[0][1]) continue;
      const band = BANDS.findIndex(([lo, hi]) => h >= lo && h < hi);
      if (band < 0) grid.block(gx, gy);
      else bands.get(`tide-${band}`)!.push([gx, gy]);
    }
  const island: Island = {
    world: { grid, cell: CELL, origin: { x: MIN_X, z: MIN_Z }, height: groundHeight },
    bands,
    sea: SEA_HIGH,
  };
  setSea(island, SEA_HIGH);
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
};

/** The clues and things to use, with how close you need to be. */
export function spotsFor(): ClueSpot[] {
  const y = (x: number, z: number) => groundHeight(x, z) + 0.9;
  const s = (id: string, x: number, z: number, r = 1.6): ClueSpot => ({ id, x, z, r, y: y(x, z) });
  return [s('coral', -7.6, 4.2), s('lime', -14.2, -3.2), s('bowl', 6.2, 8.0), s('tide', PLACES.tideBoard.x, PLACES.tideBoard.z + 0.6, 1.8), s('reef', REEF.x, REEF.z, 2.2), s('dome', PLACES.domeRoom.x, PLACES.domeRoom.z, 1.9)];
}
