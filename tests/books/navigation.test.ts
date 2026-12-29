import { describe, expect, it } from 'vitest';
import {
  SWIPE_MIN_DISTANCE,
  clampIndex,
  classifySwipe,
  containRect,
  insideTarget,
  keyToTurn,
  pointOnPicture,
} from '@/lib/books/navigation';

describe('page bounds', () => {
  it('keeps the index inside the book', () => {
    expect(clampIndex(-1, 4)).toBe(0);
    expect(clampIndex(0, 4)).toBe(0);
    expect(clampIndex(3, 4)).toBe(3);
    expect(clampIndex(4, 4)).toBe(3);
    expect(clampIndex(Number.NaN, 4)).toBe(0);
    expect(clampIndex(2, 0)).toBe(0);
  });
});

describe('swipes', () => {
  it('needs at least 48 px sideways', () => {
    expect(classifySwipe(-(SWIPE_MIN_DISTANCE - 1), 0)).toBeNull();
    expect(classifySwipe(-SWIPE_MIN_DISTANCE, 0)).toBe('next');
    expect(classifySwipe(SWIPE_MIN_DISTANCE, 0)).toBe('previous');
  });

  it('must be 1.5 times wider than tall, so scrolling never turns a page', () => {
    expect(classifySwipe(-90, 60)).toBe('next'); // exactly 1.5x
    expect(classifySwipe(-90, 61)).toBeNull();
    expect(classifySwipe(-20, 300)).toBeNull();
  });
});

describe('keys', () => {
  it('arrows turn pages, but not repeats or with modifier keys', () => {
    expect(keyToTurn({ key: 'ArrowRight' })).toBe('next');
    expect(keyToTurn({ key: 'ArrowLeft' })).toBe('previous');
    expect(keyToTurn({ key: 'ArrowRight', repeat: true })).toBeNull();
    expect(keyToTurn({ key: 'ArrowRight', metaKey: true })).toBeNull();
    expect(keyToTurn({ key: 'ArrowLeft', altKey: true })).toBeNull();
    expect(keyToTurn({ key: 'ArrowLeft', shiftKey: true })).toBeNull();
    expect(keyToTurn({ key: 'ArrowLeft', ctrlKey: true })).toBeNull();
    expect(keyToTurn({ key: ' ' })).toBeNull();
  });
});

describe('picture hotspots', () => {
  const rift: [number, number, number, number] = [0.77, 0.06, 0.105, 0.655];
  // The middle of the rift, as a fraction of the picture
  const riftMiddle = [0.82, 0.4];

  it('ignores the margins around a letterboxed picture', () => {
    // A 16:9 picture in a square box sits in a band in the middle.
    const picture = containRect(
      { left: 0, top: 0, width: 400, height: 400 },
      1344,
      756
    );
    expect(picture.width).toBe(400);
    expect(picture.height).toBeCloseTo(225);
    expect(picture.top).toBeCloseTo(87.5);
    expect(pointOnPicture(200, 40, picture)).toBeNull(); // top margin
    expect(pointOnPicture(200, 200, picture)).not.toBeNull();
  });

  it('finds the rift at any size, before and after a resize or rotation', () => {
    for (const box of [
      { left: 10, top: 80, width: 358, height: 201 }, // phone, portrait
      { left: 120, top: 60, width: 760, height: 428 }, // tablet
      { left: 300, top: 70, width: 1000, height: 1000 }, // tall box, letterboxed
    ]) {
      const picture = containRect(box, 1344, 756);
      const x = picture.left + riftMiddle[0] * picture.width;
      const y = picture.top + riftMiddle[1] * picture.height;
      const point = pointOnPicture(x, y, picture)!;
      expect(insideTarget(point, rift)).toBe(true);
      // A tap on the plants on the left misses.
      const miss = pointOnPicture(
        picture.left + 0.4 * picture.width,
        y,
        picture
      )!;
      expect(insideTarget(miss, rift)).toBe(false);
    }
  });
});
