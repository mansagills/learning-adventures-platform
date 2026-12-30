import { stance } from './body';
import { blend, ease, type Pose } from './rig';

/**
 * The fighters' poses. Every Legend shares them; a Legend's own drawings
 * (a bulb, a pocket watch) ride along on the same joints. Arms: an upper arm
 * or forearm at 0 hangs straight down, and negative numbers swing it forward.
 */
export const POSES = {
  /** Ready stance: feet apart, front hand up. */
  ready: stance({ hipY: 26, torso: -6, head: 3, backFoot: [-74, -24], frontFoot: [92, -24], footTiltF: -4, armB: [14, -58, 10], armF: [-52, -58, -14] }),
  /** The other half of the breathing cycle. */
  readyIn: stance({ hipY: 32, torso: -7, torsoSy: 0.985, head: 4, backFoot: [-74, -24], frontFoot: [92, -24], footTiltF: -4, armB: [16, -62, 12], armF: [-48, -64, -16] }),
  /** Winding up before a strike: weight back, front hand pulled in. */
  windup: stance({ hipX: -14, hipY: 30, torso: 6, head: -2, backFoot: [-80, -24], frontFoot: [92, -24], armB: [34, -30, 0], armF: [-8, -110, 0] }),
  /** The strike: lunge forward, front arm thrown out at the opponent. */
  strike: stance({ hipX: 34, hipY: 30, torso: -12, head: 4, backFoot: [-80, -24], frontFoot: [104, -24], armB: [46, -20, 0], armF: [-92, -4, -8] }),
  /** Casting a big idea: both arms raised forward, chin up. */
  cast: stance({ hipX: 4, hipY: 18, backFoot: [-74, -24], frontFoot: [92, -24], torso: 3, head: -6, armB: [-112, -20, -10], armF: [-128, -8, -14] }),
  /** Bracing behind a guard: crouched, arms crossed up in front. */
  guard: stance({ hipX: -6, hipY: 36, backFoot: [-80, -24], frontFoot: [88, -24], torso: -8, head: 6, armB: [-70, -80, 0], armF: [-54, -96, 0] }),
  /** Knocked back by a hit. */
  hit: stance({ hipX: -24, hipY: 22, torso: 14, head: 10, backFoot: [-84, -24], frontFoot: [80, -24], armB: [44, -10, 0], armF: [26, -30, 0] }),
  /** Tapping out: down on one knee, one hand raised. Nobody is hurt. */
  tapOut: stance({ hipX: -10, hipY: 104, torso: -14, head: 14, backFoot: [-100, -24], frontFoot: [64, -24], armB: [10, -30, 0], armF: [-100, -10, -20] }),
  /** The winner's pose: front fist high. */
  victory: stance({ hipY: 16, torso: 2, head: -8, backFoot: [-60, -24], frontFoot: [76, -24], armB: [24, -40, 0], armF: [-112, -62, -10] }),
};

export type PoseName = keyof typeof POSES;

/** A move is a list of (pose, seconds to reach it) keyframes. */
export type Move = Array<[PoseName, number]>;

export const MOVES: Record<string, Move> = {
  strike: [['windup', 0.18], ['strike', 0.12], ['strike', 0.16], ['ready', 0.3]],
  cast: [['cast', 0.25], ['cast', 0.45], ['ready', 0.35]],
  guard: [['guard', 0.18], ['guard', 0.4], ['ready', 0.3]],
  hit: [['hit', 0.08], ['hit', 0.18], ['ready', 0.35]],
  tapOut: [['hit', 0.12], ['tapOut', 0.5]],
  victory: [['victory', 0.45]],
};

/** Total length of a move, in seconds. */
export function moveLength(move: Move): number {
  return move.reduce((s, [, d]) => s + d, 0);
}

/** The pose t seconds into a move that starts from pose `from`. */
export function poseInMove(from: Pose, move: Move, t: number): Pose {
  let prev = from;
  let at = 0;
  for (const [name, d] of move) {
    const target = POSES[name];
    if (t <= at + d) return blend(prev, target, ease(d > 0 ? (t - at) / d : 1));
    at += d;
    prev = target;
  }
  return prev;
}

/** Idle breathing: a slow sway between the two ready poses. */
export function idlePose(time: number, phase = 0): Pose {
  return blend(POSES.ready, POSES.readyIn, 0.5 - 0.5 * Math.cos(time * 2.4 + phase));
}
