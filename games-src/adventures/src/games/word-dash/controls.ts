import type { RunInput } from '../../kit/runner/runner';

/**
 * Turning keys, the touch stick and a tapped door into running input. Pure
 * logic, so it can be tested without a screen.
 */

export interface ControlState {
  keys: Set<string>;
  /** The touch stick: x right, y forward, each -1..1 (0 when not touched). */
  stick: { x: number; y: number };
  held: { jump: boolean; dive: boolean };
  /** A door picked by tap or number key: run to this place across the course. */
  target: number | null;
  /** Easy mode runs forward by itself. */
  autoRun: boolean;
}

export function newControls(): ControlState {
  return { keys: new Set(), stick: { x: 0, y: 0 }, held: { jump: false, dive: false }, target: null, autoRun: false };
}

export function readControls(c: ControlState, x: number): RunInput {
  const k = c.keys;
  const left = k.has('arrowleft') || k.has('a');
  const right = k.has('arrowright') || k.has('d');
  const up = k.has('arrowup') || k.has('w');
  const down = k.has('arrowdown') || k.has('s');
  let side = (right ? 1 : 0) - (left ? 1 : 0) + c.stick.x;
  let fwd = (up ? 1 : 0) - (down ? 1 : 0) + c.stick.y;
  // A picked door steers for you, until you steer yourself.
  if (c.target !== null) {
    if (Math.abs(side) > 0.2) c.target = null;
    else side = Math.max(-1, Math.min(1, (c.target - x) * 0.8));
    if (fwd === 0) fwd = 1;
  }
  if (c.autoRun && fwd === 0) fwd = 0.85;
  return {
    fwd: Math.max(-1, Math.min(1, fwd)),
    side: Math.max(-1, Math.min(1, side)),
    jump: k.has(' ') || c.held.jump,
    dive: k.has('shift') || c.held.dive,
  };
}

/** The touch stick's reading for a finger at (dx, dy) pixels from its middle (y down). */
export function stickFrom(dx: number, dy: number, radius: number): { x: number; y: number } {
  const d = Math.hypot(dx, dy);
  if (d < radius * 0.15) return { x: 0, y: 0 };
  const k = Math.min(1, d / radius) / (d || 1);
  return { x: dx * k, y: -dy * k };
}
