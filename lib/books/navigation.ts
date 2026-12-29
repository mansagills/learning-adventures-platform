/**
 * Pure helpers behind the reader's controls: page bounds, swipe rules and
 * picture hotspots. Kept free of React so they can be tested on their own.
 */

/** Keep a page index inside the book. */
export function clampIndex(index: number, pageCount: number): number {
  if (pageCount <= 0) return 0;
  if (!Number.isFinite(index)) return 0;
  return Math.min(Math.max(Math.trunc(index), 0), pageCount - 1);
}

/** Smallest sideways drag, in CSS pixels, that turns a page. */
export const SWIPE_MIN_DISTANCE = 48;
/** The drag must be this many times wider than it is tall. */
export const SWIPE_RATIO = 1.5;

/**
 * Decide what a finished drag means. A drag to the left turns forward, to
 * the right turns back. Short or mostly vertical drags (scrolling) do
 * nothing.
 */
export function classifySwipe(
  dx: number,
  dy: number
): 'next' | 'previous' | null {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ax < SWIPE_MIN_DISTANCE) return null;
  if (ax < SWIPE_RATIO * ay) return null;
  return dx < 0 ? 'next' : 'previous';
}

/** Should this key press turn a page? Returns the direction or null. */
export function keyToTurn(event: {
  key: string;
  repeat?: boolean;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
}): 'next' | 'previous' | null {
  if (event.repeat) return null;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
    return null;
  }
  if (event.key === 'ArrowRight') return 'next';
  if (event.key === 'ArrowLeft') return 'previous';
  return null;
}

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Where a picture really sits inside its box when it is scaled to fit
 * without cropping (object-fit: contain). The space around it (letterbox
 * bars) is not part of the picture.
 */
export function containRect(
  box: Rect,
  naturalWidth: number,
  naturalHeight: number
): Rect {
  if (box.width <= 0 || box.height <= 0 || !naturalWidth || !naturalHeight) {
    return { ...box, width: 0, height: 0 };
  }
  const scale = Math.min(box.width / naturalWidth, box.height / naturalHeight);
  const width = naturalWidth * scale;
  const height = naturalHeight * scale;
  return {
    left: box.left + (box.width - width) / 2,
    top: box.top + (box.height - height) / 2,
    width,
    height,
  };
}

/**
 * Turn a tap at (x, y) on screen into a spot on the picture, as fractions
 * from 0 to 1. Returns null when the tap is outside the picture.
 */
export function pointOnPicture(
  x: number,
  y: number,
  picture: Rect
): [number, number] | null {
  if (picture.width <= 0 || picture.height <= 0) return null;
  const fx = (x - picture.left) / picture.width;
  const fy = (y - picture.top) / picture.height;
  if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return null;
  return [fx, fy];
}

/** Is a spot on the picture inside a [left, top, width, height] target? */
export function insideTarget(
  point: [number, number],
  target: [number, number, number, number]
): boolean {
  const [fx, fy] = point;
  const [left, top, width, height] = target;
  return fx >= left && fx <= left + width && fy >= top && fy <= top + height;
}
