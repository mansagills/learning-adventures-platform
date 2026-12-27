import { CollisionGrid } from '../../kit/world/walk';
import type { WalkWorld } from '../../kit/explore/walker';

/**
 * The Welcome Dock test area's ground, as plain data and math (no drawing),
 * so walking and the spots can be tested without a browser.
 *
 * Axes: x east, z south, y up, in world units (about a meter each). The
 * island is a rough circle with the sea all around. The dock runs south into
 * the sea; the village sits in the middle; Nana Ife's lighthouse stands on a
 * low hill to the north. The sea is at height 0.
 */

export const CELL = 0.5;
export const MIN_X = -26;
export const MAX_X = 26;
export const MIN_Z = -28;
export const MAX_Z = 26;

/** The middle of the island and the hill. */
export const CENTER = { x: 0, z: -2 };
export const HILL = { x: 0, z: -12.5, r: 6.5, top: 1.4 };

/** Distance from the middle to the shore, in each direction (radians, 0 = east). */
export function shoreRadius(angle: number): number {
  return 15.6 + 1.3 * Math.sin(angle * 3 + 0.4) + 0.7 * Math.sin(angle * 5 + 1.3);
}

/** The dock: planks from the beach out over the sea. */
export const DOCK = { x0: -1.2, x1: 1.2, z0: 11, z1: 23, top: 0.32 };

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** Buildings and other things you cannot walk through. */
export const BUILDINGS: Record<'post' | 'bakery' | 'house', Rect> = {
  post: { x0: -9.5, x1: -4.5, z0: 3, z1: 7.5 },
  bakery: { x0: 4, x1: 9.5, z0: -1.5, z1: 3 },
  house: { x0: -11, x1: -6.5, z0: -7.5, z1: -3 },
};
export const LIGHTHOUSE = { x: 0, z: -13.5, r: 1.9 };
export const CAMPFIRE = { x: -3.4, z: -8.6, r: 0.7 };
export const TREE = { x: -1, z: 1.5, r: 0.55 };
export const DESK = { x: 0.6, z: 3.4, w: 1.4, d: 0.8 };

/** Small round things (palm trunks, rocks, the sign post) you bump into. */
export const POSTS: Array<{ x: number; z: number; r: number }> = [
  { x: 2.4, z: 11.6, r: 0.25 }, // the dock sign
  { x: 11, z: 6, r: 0.35 },
  { x: -12, z: 7, r: 0.35 },
  { x: 12, z: -6, r: 0.35 },
  { x: -13.5, z: -1, r: 0.35 },
  { x: 7.5, z: -8.5, r: 0.35 },
  { x: -8, z: -11, r: 0.35 },
  { x: 9.5, z: 9.5, r: 0.4 },
  { x: -3.5, z: 8.6, r: 0.3 }, // Gully's perch
];

/** Where people stand and things happen. */
export const PLACES = {
  start: { x: 0, z: 20.5 },
  gully: { x: -3.5, z: 8.6 },
  gullyAsk: { x: -3.5, z: 9.6 },
  sign: { x: 2.4, z: 11.6 },
  desk: { x: 0.6, z: 4.4 },
  tomas: { x: 6.8, z: 4.2 },
  mele: { x: 9.2, z: 6.8 },
  nana: { x: 2.8, z: -10.4 },
  porch: { x: -8.7, z: -2.2 },
  circle: { x: -3.4, z: -7.2 },
  ferry: { x: 3.2, z: 22 },
} as const;

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** How far a point is toward the shore: 0 in the middle, 1 at the shore, more than 1 out at sea. */
export function shoreness(x: number, z: number): number {
  const dx = x - CENTER.x;
  const dz = z - CENTER.z;
  const a = Math.atan2(-dz, dx);
  return Math.hypot(dx, dz) / shoreRadius(a);
}

/** Is a point on the dock's planks? */
export function onDock(x: number, z: number): boolean {
  return x >= DOCK.x0 && x <= DOCK.x1 && z >= DOCK.z0 && z <= DOCK.z1;
}

/** The land's height (the sea floor out at sea), not counting the dock. */
export function landHeight(x: number, z: number): number {
  const t = shoreness(x, z);
  let y: number;
  if (t > 1) y = Math.max(-1.4, 0.04 - (t - 1) * 7);
  else if (t > 0.84) y = 0.04 + ((1 - t) / 0.16) * 0.26;
  else y = 0.3 + 0.04 * Math.sin(x * 0.6) * Math.sin(z * 0.5);
  const hd = Math.hypot(x - HILL.x, z - HILL.z);
  if (t < 1) y += (HILL.top - 0.3) * smooth(HILL.r, 2.6, hd) * smooth(1, 0.8, t);
  return y;
}

/** The height you stand at: the dock's planks where there is a dock, the land elsewhere. */
export function groundHeight(x: number, z: number): number {
  const land = landHeight(x, z);
  if (onDock(x, z)) return Math.max(land, DOCK.top);
  return land;
}

const inRect = (x: number, z: number, r: Rect, pad = 0): boolean => x >= r.x0 - pad && x <= r.x1 + pad && z >= r.z0 - pad && z <= r.z1 + pad;

/** Is this point solid for walking (sea, a building, a trunk)? */
export function solidAt(x: number, z: number): boolean {
  if (onDock(x, z)) return false;
  if (landHeight(x, z) < 0.05) return true;
  for (const b of Object.values(BUILDINGS)) if (inRect(x, z, b)) return true;
  if (Math.hypot(x - LIGHTHOUSE.x, z - LIGHTHOUSE.z) < LIGHTHOUSE.r) return true;
  if (Math.hypot(x - CAMPFIRE.x, z - CAMPFIRE.z) < CAMPFIRE.r) return true;
  if (Math.hypot(x - TREE.x, z - TREE.z) < TREE.r) return true;
  if (Math.abs(x - DESK.x) < DESK.w / 2 && Math.abs(z - DESK.z) < DESK.d / 2) return true;
  for (const p of POSTS) if (Math.hypot(x - p.x, z - p.z) < p.r) return true;
  return false;
}

export interface Ground {
  world: WalkWorld;
}

/** Build the walking grid for the island. */
export function buildGround(): Ground {
  const w = Math.round((MAX_X - MIN_X) / CELL);
  const h = Math.round((MAX_Z - MIN_Z) / CELL);
  const grid = new CollisionGrid(w, h);
  for (let gy = 0; gy < h; gy++)
    for (let gx = 0; gx < w; gx++) {
      const x = MIN_X + (gx + 0.5) * CELL;
      const z = MIN_Z + (gy + 0.5) * CELL;
      if (solidAt(x, z)) grid.block(gx, gy);
    }
  return { world: { grid, cell: CELL, origin: { x: MIN_X, z: MIN_Z }, height: groundHeight } };
}
