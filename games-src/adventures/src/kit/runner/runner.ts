/**
 * Running physics for an obstacle-course runner on a course path. Pure math,
 * no drawing, so it can be unit tested. Made for Word Dash; it sits beside
 * the race kit (`src/kit/race/`), whose `TrackPath` gives the course its
 * shape.
 *
 * A runner keeps a distance along the course (`s`), a place across it (`x`,
 * right is positive) and a height above the floor (`h`). Unlike the rolling
 * ball of Rock Cycle Racing, a runner stops quickly when you let go, can
 * jump and dive, and can fall off: where there is no floor (a gap, or past
 * an open edge) it drops into the water below.
 */

export interface RunState {
  s: number;
  x: number;
  h: number;
  /** Speed along the course (negative while bounced backwards). */
  v: number;
  /** Speed across the course. */
  vx: number;
  /** Speed up and down. */
  vh: number;
  air: boolean;
  /** Seconds with no control left (after a bump or a wrong door). */
  stun: number;
  /** Seconds of the dive left (0 = not diving). */
  dive: number;
  /** Seconds of speed boost left. */
  boost: number;
  /** True once the runner has dropped below the floor (falling into the water). */
  falling: boolean;
  /** Distance travelled, for the running animation. */
  stride: number;
}

export interface RunInput {
  /** -1 = back, 0 = stand, 1 = run forward. */
  fwd: number;
  /** -1 = left, 1 = right. */
  side: number;
  jump: boolean;
  dive: boolean;
}

export interface RunTuning {
  /** Top running speed (units a second). */
  runSpeed: number;
  /** How fast the speed reaches the stick (per second). */
  accel: number;
  /** Fastest sideways speed. */
  sideSpeed: number;
  gravity: number;
  jumpSpeed: number;
  /** Extra forward speed at the start of a dive. */
  diveSpeed: number;
  diveTime: number;
  /** Extra speed during a boost. */
  boostSpeed: number;
  /** Runner radius, for walls and edges. */
  radius: number;
}

export const DEFAULT_RUN: RunTuning = {
  runSpeed: 8.5,
  accel: 7,
  sideSpeed: 6,
  gravity: 26,
  jumpSpeed: 9.5,
  diveSpeed: 4,
  diveTime: 0.55,
  boostSpeed: 4,
  radius: 0.35,
};

/** What the course is like where the runner is. */
export interface RunEnv {
  /** Half the width of the floor here. */
  halfWidth: number;
  /** Low bumpers at the edges stop the runner; without them it can fall off. */
  walls: boolean;
  /** Is there floor at this distance at all (false over a gap)? */
  ground: boolean;
  /** A moving floor: forward speed added (conveyor belts). */
  push: number;
  /** A tipping floor: sideways pull (units a second, each second). */
  drift: number;
  /** A sticky floor: the share of top speed it takes away (0 to 1). */
  slow?: number;
}

export const OPEN_FLOOR: RunEnv = { halfWidth: 7, walls: true, ground: true, push: 0, drift: 0 };

export interface RunEvents {
  jumped: boolean;
  dived: boolean;
  landed: boolean;
  hitWall: boolean;
  /** Dropped past the floor this step (it is now falling into the water). */
  slipped: boolean;
}

export function newRun(s = 0, x = 0): RunState {
  return { s, x, h: 0, v: 0, vx: 0, vh: 0, air: false, stun: 0, dive: 0, boost: 0, falling: false, stride: 0 };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Ease `v` toward `want` at `rate` per second. */
const toward = (v: number, want: number, rate: number, dt: number) => v + (want - v) * (1 - Math.exp(-rate * dt));

/** One physics step. Changes `r` and says what happened. */
export function stepRun(r: RunState, inp: RunInput, env: RunEnv, tune: RunTuning, dt: number): RunEvents {
  const ev: RunEvents = { jumped: false, dived: false, landed: false, hitWall: false, slipped: false };
  const control = r.stun <= 0 && !r.falling;
  r.stun = Math.max(0, r.stun - dt);
  r.boost = Math.max(0, r.boost - dt);

  // Starting a jump or a dive.
  if (control && r.dive <= 0) {
    if (inp.jump && !r.air) {
      r.vh = tune.jumpSpeed;
      r.air = true;
      ev.jumped = true;
    } else if (inp.dive) {
      r.dive = tune.diveTime;
      r.v = Math.max(r.v, 0) + tune.diveSpeed;
      if (!r.air) r.vh = 3.5;
      r.air = true;
      ev.dived = true;
    }
  }

  // Running: the speed follows the stick (slower to change in the air).
  const sticky = !r.air && !r.falling ? (env.slow ?? 0) : 0;
  const top = (tune.runSpeed + (r.boost > 0 ? tune.boostSpeed : 0)) * (1 - sticky);
  if (r.dive > 0) {
    r.dive = Math.max(0, r.dive - dt);
    r.v = toward(r.v, top * 0.9, 1.5, dt);
    r.vx = toward(r.vx, 0, 3, dt);
  } else if (control) {
    const fwd = clamp(inp.fwd, -0.5, 1);
    // In the air a launch keeps its speed (a pad can carry you over a gap);
    // you can still slow down by pulling back.
    const grip = r.air ? (r.v > fwd * top && fwd >= 0 ? 0.3 : 2.5) : tune.accel;
    r.v = toward(r.v, fwd * top, grip, dt);
    r.vx = toward(r.vx, clamp(inp.side, -1, 1) * tune.sideSpeed, r.air ? 4 : 12, dt);
  } else {
    // Bumped: slide to a stop.
    r.v = toward(r.v, 0, 3, dt);
    r.vx = toward(r.vx, 0, 3, dt);
  }

  // The floor itself can move or tip.
  const onFloor = !r.air && !r.falling;
  const push = onFloor ? env.push : 0;
  if (onFloor) r.vx += env.drift * dt;

  r.s += (r.v + push) * dt;
  r.x += r.vx * dt;
  if (onFloor) r.stride += Math.abs(r.v) * dt;

  // Walls stop the runner at the edges.
  const edge = env.halfWidth - tune.radius;
  if (env.walls && !r.falling && Math.abs(r.x) > edge) {
    r.x = clamp(r.x, -edge, edge);
    if (Math.abs(r.vx) > 2) ev.hitWall = true;
    r.vx = 0;
  }

  // Up and down.
  const floorHere = env.ground && Math.abs(r.x) <= env.halfWidth;
  if (r.air || r.falling || !floorHere) {
    r.vh -= tune.gravity * dt;
    r.h += r.vh * dt;
    if (!r.falling && floorHere && r.h <= 0 && r.vh <= 0) {
      r.h = 0;
      r.vh = 0;
      if (r.air) ev.landed = true;
      r.air = false;
      if (r.dive > 0) {
        // A dive ends with a short get-up.
        r.dive = 0;
        r.stun = Math.max(r.stun, 0.3);
      }
    } else if (!r.falling && r.h < -0.2) {
      r.falling = true;
      r.air = true;
      ev.slipped = true;
    } else {
      r.air = true;
    }
  }
  return ev;
}

/** Put a runner back on its feet at a checkpoint (after a fall into the water). */
export function respawn(r: RunState, s: number, x = 0): void {
  Object.assign(r, newRun(s, x), { stun: 0.4, h: 0.6, vh: 0, air: true, stride: r.stride });
}
