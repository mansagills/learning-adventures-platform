import { CollisionGrid } from '../../kit/world/walk';
import type { WalkWorld } from '../../kit/explore/walker';

/**
 * The island's ground, as plain data and math (no drawing), so walking and
 * every spot can be tested without a browser.
 *
 * Axes: x east, z south, y up, in world units (about a meter each). The
 * island is a rough circle with the sea all around, a little wider to the
 * west. The dock runs south into the sea; the village sits in the middle;
 * Nana Ife's lighthouse stands on a low hill to the north; the tide pools are
 * on the east shore; Kenji's workshop is in the north-east; and Orchard Hill
 * is to the west, across a creek, reached by a bridge once it is fixed.
 * The sea is at height 0.
 */

export const CELL = 0.5;
export const MIN_X = -30;
export const MAX_X = 30;
export const MIN_Z = -30;
export const MAX_Z = 30;

export const CENTER = { x: 0, z: -2 };
export const HILL = { x: 0, z: -14, r: 7, top: 1.5 };

/** Distance from the middle to the shore, in each direction (radians, 0 = east). */
export function shoreRadius(angle: number): number {
  const c = Math.cos(angle);
  return 20 - (c > 0 ? 1.4 : 3.4) * c + 1.3 * Math.sin(angle * 3 + 0.4) + 0.7 * Math.sin(angle * 5 + 1.3);
}

/** The dock: planks from the beach out over the sea. */
export const DOCK = { x0: -1.2, x1: 1.2, z0: 15.5, z1: 28, top: 0.32 };

/** The creek between the village and Orchard Hill, and the bridge over it. */
export const CREEK = { x: -13.2, half: 0.8 };
export const BRIDGE = { z0: -1.4, z1: 1.4, top: 0.42 };
export function creekX(z: number): number {
  return CREEK.x + 0.5 * Math.sin(z * 0.25);
}

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** Buildings and other things you cannot walk through. */
export const BUILDINGS: Record<'post' | 'bakery' | 'house' | 'workshop' | 'barn' | 'hut', Rect> = {
  post: { x0: -9.5, x1: -4.5, z0: 3, z1: 7.5 },
  bakery: { x0: 4, x1: 9.5, z0: -1.5, z1: 3 },
  house: { x0: -11, x1: -6.5, z0: -7.5, z1: -3 },
  workshop: { x0: 8.5, x1: 13, z0: -12.5, z1: -8.5 },
  barn: { x0: -21, x1: -17, z0: -5.5, z1: -1.5 },
  hut: { x0: 12, x1: 15, z0: -4.8, z1: -2.2 },
};
export const LIGHTHOUSE = { x: 0, z: -15.5, r: 1.9 };
export const CAMPFIRE = { x: -3.4, z: -10, r: 0.7 };
export const TREE = { x: -1, z: 1.5, r: 0.55 };
export const DESK = { x: 0.6, z: 3.4, w: 1.4, d: 0.8 };
export const WINDMILL = { x: 15, z: -7, r: 0.9 };

/** Round things you bump into: trunks, rocks, posts. */
export const POSTS: Array<{ x: number; z: number; r: number; kind: 'sign' | 'palm' | 'tree' | 'rock' | 'perch' }> = [
  { x: 2.4, z: 16.4, r: 0.25, kind: 'sign' }, // the dock sign
  { x: -3.5, z: 9.6, r: 0.3, kind: 'perch' }, // Gully's perch
  { x: 15.2, z: 4.4, r: 0.25, kind: 'sign' }, // the tide pool sign
  { x: 11, z: 6.5, r: 0.35, kind: 'palm' },
  { x: -12, z: 8, r: 0.35, kind: 'palm' },
  { x: 7.5, z: -5.5, r: 0.35, kind: 'tree' },
  { x: 9.5, z: 11, r: 0.4, kind: 'palm' },
  { x: -8, z: -12, r: 0.35, kind: 'palm' },
  { x: 5, z: -12, r: 0.35, kind: 'palm' },
  { x: -16, z: 6, r: 0.5, kind: 'tree' },
  { x: -19.5, z: 3.5, r: 0.5, kind: 'tree' },
  { x: -16.5, z: -8.5, r: 0.5, kind: 'tree' },
  { x: -20, z: -9.5, r: 0.5, kind: 'tree' },
  { x: 18.2, z: 0.4, r: 0.5, kind: 'rock' },
  { x: 18.6, z: 3, r: 0.5, kind: 'rock' },
  { x: 17.4, z: 5.6, r: 0.45, kind: 'rock' },
];

/** Decorations from Gully's shop each have a spot around your house. */
export const DECOR_SPOTS: Record<string, { x: number; z: number; ry: number }> = {
  flowers: { x: -8.8, z: -2.6, ry: 0 },
  bench: { x: -6, z: -2, ry: -0.6 },
  lamp: { x: -11.6, z: -2.2, ry: 0 },
  hammock: { x: -12, z: -6, ry: Math.PI / 2 },
  birdbath: { x: -5.2, z: -5, ry: 0 },
  garden: { x: -9, z: -9.4, ry: 0 },
  chimes: { x: -6.4, z: -7.8, ry: 0 },
  kite: { x: -4.8, z: -8.6, ry: 0 },
};

/** Where people stand and things happen. */
export const PLACES = {
  start: { x: 0, z: 25.5 },
  gully: { x: -3.5, z: 9.6 },
  gullyAsk: { x: -3.5, z: 10.6 },
  shop: { x: -7, z: 8.6 },
  sign: { x: 2.4, z: 16.4 },
  tideSign: { x: 15.2, z: 4.4 },
  desk: { x: 0.6, z: 4.4 },
  tomas: { x: 6.8, z: 4.2 },
  mele: { x: 15.6, z: 1.6 },
  nana: { x: 2.8, z: -12.2 },
  zuri: { x: 4.6, z: -12.8 },
  kenjiDock: { x: -1.8, z: 14.6 },
  kenji: { x: 10.8, z: -7.4 },
  jo: { x: -17.2, z: 0.4 },
  porch: { x: -8.7, z: -2.2 },
  circle: { x: -3.4, z: -8.6 },
  ferry: { x: 3.2, z: 26.5 },
  bridge: { x: -13.2, z: 0 },
  playground: { x: -18.5, z: 5.5 },
  goat: { x: -20.5, z: 0.5 },
  castle: { x: -5.5, z: 14.2 },
  menu: { x: 4.4, z: 4.2 },
  mailBoard: { x: -4.6, z: 8.2 },
  shelf: { x: 11.4, z: -1.4 },
  plaque: { x: 1.9, z: -13.6 },
} as const;

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** How far a point is toward the shore: 0 in the middle, 1 at the shore, more than 1 out at sea. */
export function shoreness(x: number, z: number): number {
  const dx = x - CENTER.x;
  const dz = z - CENTER.z;
  return Math.hypot(dx, dz) / shoreRadius(Math.atan2(-dz, dx));
}

export function onDock(x: number, z: number): boolean {
  return x >= DOCK.x0 && x <= DOCK.x1 && z >= DOCK.z0 && z <= DOCK.z1;
}

export function inCreek(x: number, z: number): boolean {
  return Math.abs(x - creekX(z)) < CREEK.half && shoreness(x, z) < 1.05;
}

export function onBridge(x: number, z: number): boolean {
  return Math.abs(x - creekX(z)) < CREEK.half + 0.9 && z >= BRIDGE.z0 && z <= BRIDGE.z1;
}

/** The land's height (the sea floor out at sea, the creek bed), not counting the dock or the bridge. */
export function landHeight(x: number, z: number): number {
  const t = shoreness(x, z);
  let y: number;
  if (t > 1) y = Math.max(-1.4, 0.04 - (t - 1) * 7);
  else if (t > 0.86) y = 0.04 + ((1 - t) / 0.14) * 0.26;
  else y = 0.3 + 0.04 * Math.sin(x * 0.6) * Math.sin(z * 0.5);
  const hd = Math.hypot(x - HILL.x, z - HILL.z);
  if (t < 1) y += (HILL.top - 0.3) * smooth(HILL.r, 2.6, hd) * smooth(1, 0.8, t);
  // Orchard Hill rises gently west of the creek.
  const ox = x - creekX(z);
  if (ox < -1.5 && t < 1) y += 0.5 * smooth(-1.5, -6, ox) * smooth(1, 0.82, t);
  // The creek cuts down to the water.
  const cd = Math.abs(x - creekX(z));
  if (t < 1.05 && cd < CREEK.half + 0.6) y = Math.min(y, -0.35 + (Math.max(0, cd - CREEK.half) / 0.6) * 0.65);
  return y;
}

export interface GroundOptions {
  bridge: boolean;
}

/** The height you stand at: planks on the dock and the bridge, the land elsewhere. */
export function groundHeight(x: number, z: number, opts: GroundOptions = { bridge: true }): number {
  const land = landHeight(x, z);
  if (onDock(x, z)) return Math.max(land, DOCK.top);
  if (opts.bridge && onBridge(x, z)) return Math.max(land, BRIDGE.top);
  return land;
}

const inRect = (x: number, z: number, r: Rect): boolean => x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1;

/** Is this point solid for walking (sea, the creek, a building, a trunk)? */
export function solidAt(x: number, z: number, opts: GroundOptions = { bridge: true }): boolean {
  if (onDock(x, z)) return false;
  if (opts.bridge && onBridge(x, z)) return false;
  if (inCreek(x, z)) return true;
  if (landHeight(x, z) < 0.05) return true;
  for (const b of Object.values(BUILDINGS)) if (inRect(x, z, b)) return true;
  if (Math.hypot(x - LIGHTHOUSE.x, z - LIGHTHOUSE.z) < LIGHTHOUSE.r) return true;
  if (Math.hypot(x - CAMPFIRE.x, z - CAMPFIRE.z) < CAMPFIRE.r) return true;
  if (Math.hypot(x - TREE.x, z - TREE.z) < TREE.r) return true;
  if (Math.hypot(x - WINDMILL.x, z - WINDMILL.z) < WINDMILL.r) return true;
  if (Math.abs(x - DESK.x) < DESK.w / 2 && Math.abs(z - DESK.z) < DESK.d / 2) return true;
  for (const p of POSTS) if (Math.hypot(x - p.x, z - p.z) < p.r) return true;
  return false;
}

export interface Ground {
  world: WalkWorld;
}

/** Build the walking grid for the island (with or without the bridge). */
export function buildGround(opts: GroundOptions = { bridge: true }): Ground {
  const w = Math.round((MAX_X - MIN_X) / CELL);
  const h = Math.round((MAX_Z - MIN_Z) / CELL);
  const grid = new CollisionGrid(w, h);
  for (let gy = 0; gy < h; gy++)
    for (let gx = 0; gx < w; gx++) {
      const x = MIN_X + (gx + 0.5) * CELL;
      const z = MIN_Z + (gy + 0.5) * CELL;
      if (solidAt(x, z, opts)) grid.block(gx, gy);
    }
  return { world: { grid, cell: CELL, origin: { x: MIN_X, z: MIN_Z }, height: (x, z) => groundHeight(x, z, opts) } };
}
