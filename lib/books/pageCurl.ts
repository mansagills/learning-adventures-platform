/**
 * The shape of a page turn, worked out ahead of time.
 *
 * The turning sheet is cut into a few vertical strips joined edge to edge.
 * The first strip turns around the book's spine (the left edge); each strip
 * after it bends a little further, so the free edge leads and the paper
 * curls like a real page, then lies flat again as it lands. These helpers
 * return the angle of every strip at evenly spaced moments, plus where the
 * free edge is (for the moving shadow), so the reader can hand them to the
 * browser as one smooth animation.
 */

export const TURN_STRIPS = 8;
export const TURN_FRAMES = 16;
/** How long a turn takes, in milliseconds (the spec asks for about 300). */
export const TURN_DURATION_MS = 360;
/** The most extra bend the free edge gets, in degrees, mid-turn. */
const MAX_LEAD_DEG = 64;

/** Gentle start and finish, like a hand lifting and laying a page. */
function ease(p: number): number {
  return (1 - Math.cos(Math.PI * p)) / 2;
}

export interface CurlFrame {
  /** 0 at the start of the turn, 1 at the end */
  offset: number;
  /**
   * Strip 0's angle around the spine, then each later strip's extra bend
   * relative to the one before it, in degrees (negative turns forward).
   */
  relative: number[];
  /** Each strip's total angle from the page plane, in degrees. */
  absolute: number[];
  /** Where the sheet's free edge is, as a fraction of the page width. */
  edge: number;
}

export function curlFrames(
  strips = TURN_STRIPS,
  frames = TURN_FRAMES
): CurlFrame[] {
  const result: CurlFrame[] = [];
  for (let f = 0; f <= frames; f++) {
    const p = f / frames;
    const spine = -180 * ease(p);
    // The free edge leads most in the middle of the turn, never folding
    // past flat (-180).
    const lead = Math.min(MAX_LEAD_DEG * Math.sin(Math.PI * p), 180 + spine);
    const bend = strips > 1 ? lead / (strips - 1) : 0;
    const relative = [
      spine,
      ...Array.from({ length: strips - 1 }, () => -bend),
    ];
    const absolute: number[] = [];
    let angle = 0;
    let edge = 0;
    for (const step of relative) {
      angle += step;
      absolute.push(angle);
      edge += Math.cos((angle * Math.PI) / 180) / strips;
    }
    result.push({ offset: p, relative, absolute, edge });
  }
  return result;
}

/**
 * How dark a face looks at an angle: flat pages are bright, pages seen
 * edge-on are shaded. `back` is the side you see after it passes upright.
 */
export function faceShade(absoluteDeg: number, back: boolean): number {
  const turned = Math.min(Math.max(-absoluteDeg, 0), 180);
  const s = Math.sin((turned * Math.PI) / 180);
  return back ? 0.3 * s : 0.42 * s;
}
