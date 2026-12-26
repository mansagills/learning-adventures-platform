/**
 * The Story Lens change, as plain math: a ring spreads out from the
 * explorer; where it has passed, the ruin sinks away and the building as it
 * was rises up. Each piece of a model asks how far along it is from its
 * distance to the explorer, so the change sweeps across the place instead of
 * popping all at once.
 */

/** Seconds the ring takes to cross the whole place. */
export const LENS_SECONDS = 2.6;
/** The farthest a piece can be and still change (world units). */
export const LENS_REACH = 34;

export interface LensPiece {
  /** 0 = gone, 1 = fully shown. */
  ruin: number;
  built: number;
}

const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * How far the change has gone for a piece `dist` away from the explorer,
 * at `t` seconds after the lens was used. With `toPast` false the same
 * sweep runs the other way (back to today).
 */
export function lensPiece(t: number, dist: number, toPast: boolean, reducedMotion = false): LensPiece {
  if (reducedMotion) {
    // A soft fade, everywhere at once.
    const k = smooth(Math.max(0, Math.min(1, t / (LENS_SECONDS * 0.6))));
    return toPast ? { ruin: 1 - k, built: k } : { ruin: k, built: 1 - k };
  }
  const ring = (t / LENS_SECONDS) * LENS_REACH;
  // Each piece takes about 0.5 seconds to change once the ring reaches it.
  const k = smooth(Math.max(0, Math.min(1, (ring - dist) / 4)));
  return toPast ? { ruin: 1 - k, built: k } : { ruin: k, built: 1 - k };
}

/** Radius of the ring at time t (for drawing it). */
export function ringRadius(t: number): number {
  return (t / LENS_SECONDS) * LENS_REACH;
}

/** Is the change finished everywhere? */
export function lensDone(t: number, reducedMotion = false): boolean {
  return reducedMotion ? t >= LENS_SECONDS * 0.6 : t >= LENS_SECONDS + 0.6;
}
