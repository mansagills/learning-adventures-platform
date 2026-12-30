import { CollisionGrid, findPath } from '../world/walk';

/**
 * Walking on foot in a low-poly 3D world (made for Lost City Quest): plain
 * logic, no drawing, so it can be tested without a browser.
 *
 * The ground is a `CollisionGrid` laid over the world in square cells
 * (`cell` world units each, starting at `origin`), so walls and the sea stop
 * you and you slide along them. A height function gives the ground's height
 * anywhere, so steps and slopes are climbed by walking into them (no jump
 * button, which phones would need). Movement is relative to the camera:
 * "up" on the keys or the stick walks away from the camera.
 *
 * World axes: x to the east, z to the south (as three.js draws a map seen
 * from the south), y up. A facing of 0 looks toward -z (north).
 */

export interface WalkWorld {
  grid: CollisionGrid;
  /** Size of one grid cell in world units. */
  cell: number;
  /** World position of the grid's top-left corner (cell 0, 0). */
  origin: { x: number; z: number };
  /** Ground height at a world point. */
  height(x: number, z: number): number;
}

export interface Walker {
  x: number;
  z: number;
  /** Height of the feet, easing toward the ground. */
  y: number;
  /** Which way the walker faces, in radians (0 = north, PI/2 = east). */
  facing: number;
  /** Current speed in world units per second. */
  speed: number;
  moving: boolean;
  /** Grows with distance walked, for swinging legs. */
  phase: number;
  /** A route to follow after a click or tap on the ground (world points), or null. */
  route: Array<{ x: number; z: number }> | null;
}

export interface WalkTuning {
  /** Top walking speed, world units per second. */
  speed: number;
  /** How fast the walker speeds up and slows down (per second). */
  accel: number;
  /** How fast the walker turns to face where it walks (per second). */
  turn: number;
  /** Radius of the walker's footprint, world units. */
  radius: number;
  /** The highest step the walker climbs without a ramp, world units. */
  step: number;
}

export const DEFAULT_WALK: WalkTuning = { speed: 3.2, accel: 10, turn: 12, radius: 0.28, step: 0.45 };

export function newWalker(x: number, z: number, facing = 0, world?: WalkWorld): Walker {
  return { x, z, y: world ? world.height(x, z) : 0, facing, speed: 0, moving: false, phase: 0, route: null };
}

/** World point to grid units (cells, fractional). */
export function toGrid(world: WalkWorld, x: number, z: number): { gx: number; gy: number } {
  return { gx: (x - world.origin.x) / world.cell, gy: (z - world.origin.z) / world.cell };
}

/** Grid units to a world point. */
export function toWorld(world: WalkWorld, gx: number, gy: number): { x: number; z: number } {
  return { x: world.origin.x + gx * world.cell, z: world.origin.z + gy * world.cell };
}

/**
 * Turn a stick or key direction (x right, y down, as `Input.direction`
 * gives it) into a world direction, relative to a camera that looks from
 * `camYaw` (radians, the angle of the camera around the walker: 0 means the
 * camera sits south of the walker looking north).
 */
export function cameraRelative(input: { x: number; y: number }, camYaw: number): { x: number; z: number } {
  const fx = -Math.sin(camYaw);
  const fz = -Math.cos(camYaw);
  const rx = Math.cos(camYaw);
  const rz = -Math.sin(camYaw);
  const f = -input.y;
  const r = input.x;
  const x = fx * f + rx * r;
  const z = fz * f + rz * r;
  const len = Math.hypot(x, z);
  return len > 1 ? { x: x / len, z: z / len } : { x, z };
}

/** The facing angle (radians) for a world direction. */
export function facingOf(dir: { x: number; z: number }): number {
  return Math.atan2(dir.x, -dir.z);
}

/** The shortest signed turn from angle a to angle b. */
export function angleDiff(a: number, b: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Is a world point open ground the walker could stand on? */
export function canStand(world: WalkWorld, x: number, z: number, radius = DEFAULT_WALK.radius): boolean {
  const { gx, gy } = toGrid(world, x, z);
  return world.grid.isFree(gx, gy, radius / world.cell);
}

/**
 * A copy of the grid where a cell is open only if a walker of `radius`
 * can stand in its middle (walls, gates and characters included). Built
 * fresh for each route, since gates (the tide) and characters move.
 */
export function roomyGrid(world: WalkWorld, radius: number): CollisionGrid {
  const g = world.grid;
  const out = new CollisionGrid(g.w, g.h);
  const r = radius / world.cell;
  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.isSolid(x, y) || !g.isFree(x + 0.5, y + 0.5, r)) out.block(x, y);
  return out;
}

/**
 * Plan a route to a world point (after a click or tap). Returns false when
 * there is no way there, and the walker keeps standing.
 */
export function routeTo(w: Walker, world: WalkWorld, target: { x: number; z: number }): boolean {
  const from = toGrid(world, w.x, w.z);
  const to = toGrid(world, target.x, target.z);
  // Plan on cells the walker's whole footprint fits in, so routes keep clear of walls and corners.
  const path = findPath(roomyGrid(world, DEFAULT_WALK.radius), { x: from.gx, y: from.gy }, { x: to.gx, y: to.gy }, { maxNodes: 30000 });
  if (!path || !path.length) {
    w.route = null;
    return false;
  }
  w.route = path.map((p) => toWorld(world, p.x, p.y));
  // End exactly where the player tapped when that spot is open ground.
  if (canStand(world, target.x, target.z)) w.route[w.route.length - 1] = { x: target.x, z: target.z };
  return true;
}

/**
 * One step of walking. `dir` is a world direction (length 0 to 1); when it
 * is zero and there is a route, the walker follows the route. Any stick or
 * key movement cancels the route.
 */
export function stepWalker(w: Walker, world: WalkWorld, dir: { x: number; z: number }, dt: number, tune: WalkTuning = DEFAULT_WALK): void {
  let want = { x: dir.x, z: dir.z };
  let amount = Math.min(1, Math.hypot(want.x, want.z));
  if (amount > 0.05) w.route = null;
  else if (w.route) {
    // Skip the points already reached, then head for the next one.
    while (w.route && w.route.length) {
      const next = w.route[0];
      const d = Math.hypot(next.x - w.x, next.z - w.z);
      if (d >= (w.route.length === 1 ? 0.08 : 0.3)) break;
      w.route.shift();
      if (!w.route.length) w.route = null;
    }
    amount = 0;
    if (w.route) {
      const next = w.route[0];
      const dx = next.x - w.x;
      const dz = next.z - w.z;
      const d = Math.hypot(dx, dz);
      want = { x: dx / d, z: dz / d };
      // Slow down for the last stretch so the walker stops on the spot.
      amount = w.route.length === 1 ? Math.min(1, d / 0.6 + 0.25) : 1;
    }
  }
  const goal = amount > 0.05 ? tune.speed * amount : 0;
  w.speed += (goal - w.speed) * Math.min(1, dt * tune.accel);
  if (w.speed < 0.02 && goal === 0) w.speed = 0;
  if (amount > 0.05) {
    const target = facingOf(want);
    w.facing += angleDiff(w.facing, target) * Math.min(1, dt * tune.turn);
  }
  w.moving = w.speed > 0.15;
  const len = Math.hypot(want.x, want.z);
  if (w.speed > 0 && len > 1e-6) {
    // Walk the way the walker wants to go (not only where it already faces), so turning feels quick.
    const mx = (want.x / len) * w.speed * dt;
    const mz = (want.z / len) * w.speed * dt;
    const before = { x: w.x, z: w.z };
    const g = toGrid(world, w.x, w.z);
    const moved = world.grid.move(g.gx, g.gy, mx / world.cell, mz / world.cell, tune.radius / world.cell);
    let nx = world.origin.x + moved.x * world.cell;
    let nz = world.origin.z + moved.y * world.cell;
    // A step too high to climb works like a wall.
    const here = world.height(before.x, before.z);
    if (world.height(nx, nz) - here > tune.step) {
      if (world.height(nx, before.z) - here <= tune.step) nz = before.z;
      else if (world.height(before.x, nz) - here <= tune.step) nx = before.x;
      else {
        nx = before.x;
        nz = before.z;
      }
    }
    w.x = nx;
    w.z = nz;
    w.phase += Math.hypot(nx - before.x, nz - before.z) * 3.2;
    // Bumped into something on a route: give up rather than walk on the spot.
    if (w.route && Math.hypot(nx - before.x, nz - before.z) < w.speed * dt * 0.05) w.route = null;
  }
  const ground = world.height(w.x, w.z);
  // Step up quickly, step down a little more gently.
  const k = ground > w.y ? 18 : 10;
  w.y += (ground - w.y) * Math.min(1, dt * k);
  if (Math.abs(ground - w.y) < 0.002) w.y = ground;
}

export interface Spot {
  id: string;
  x: number;
  z: number;
  /** How close the walker must be, world units. */
  r: number;
}

/**
 * The spot the walker can use right now: the nearest one in reach, with a
 * small preference for spots in front, so the action button names what the
 * player is looking at.
 */
export function nearestSpot<T extends Spot>(w: Walker, spots: readonly T[]): T | null {
  let best: T | null = null;
  let bestScore = Infinity;
  const fx = Math.sin(w.facing);
  const fz = -Math.cos(w.facing);
  for (const s of spots) {
    const dx = s.x - w.x;
    const dz = s.z - w.z;
    const d = Math.hypot(dx, dz);
    if (d > s.r) continue;
    const ahead = d > 1e-6 ? (dx * fx + dz * fz) / d : 1;
    const score = d - ahead * 0.4;
    if (score < bestScore) {
      bestScore = score;
      best = s;
    }
  }
  return best;
}
