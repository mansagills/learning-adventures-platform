import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTurnGate } from '@/lib/books/turnGate';
import { curlFrames, faceShade } from '@/lib/books/pageCurl';

afterEach(() => vi.useRealTimers());

describe('the turn gate', () => {
  it('ignores a second turn while one is playing (a double tap turns once)', () => {
    const gate = createTurnGate();
    const ends: string[] = [];
    expect(gate.begin((how) => ends.push(how), 1000)).toBe(true);
    expect(gate.begin((how) => ends.push(`second ${how}`), 1000)).toBe(false);
    gate.finish();
    expect(ends).toEqual(['finished']);
    expect(gate.busy).toBe(false);
  });

  it('commits exactly once, even if the animation reports after the timeout', () => {
    vi.useFakeTimers();
    const gate = createTurnGate();
    const ends: string[] = [];
    gate.begin((how) => ends.push(how), 500);
    vi.advanceTimersByTime(499);
    expect(ends).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(ends).toEqual(['timeout']);
    gate.finish();
    gate.cancel();
    expect(ends).toEqual(['timeout']);
  });

  it('an interrupted turn ends as cancelled and frees the gate', () => {
    vi.useFakeTimers();
    const gate = createTurnGate();
    const ends: string[] = [];
    gate.begin((how) => ends.push(how), 500);
    gate.cancel();
    vi.advanceTimersByTime(1000);
    expect(ends).toEqual(['cancelled']);
    expect(gate.begin(() => {}, 500)).toBe(true);
  });
});

describe('the page curl', () => {
  const frames = curlFrames();

  it('starts flat and lands flat on the other side of the spine', () => {
    expect(frames[0].absolute.every((a) => Math.abs(a) < 1e-9)).toBe(true);
    expect(frames[0].edge).toBeCloseTo(1);
    const end = frames[frames.length - 1];
    end.absolute.forEach((a) => expect(a).toBeCloseTo(-180));
    expect(end.edge).toBeCloseTo(-1);
  });

  it('curls mid-turn (the free edge leads) but never folds past flat', () => {
    const middle = frames[Math.floor(frames.length / 2)];
    const angles = middle.absolute;
    expect(angles[angles.length - 1]).toBeLessThan(angles[0] - 30);
    for (const frame of frames) {
      frame.absolute.forEach((a) =>
        expect(a).toBeGreaterThanOrEqual(-180 - 1e-9)
      );
    }
  });

  it('shades pages seen edge-on, not flat ones', () => {
    expect(faceShade(0, false)).toBeCloseTo(0);
    expect(faceShade(-90, false)).toBeGreaterThan(0.3);
    expect(faceShade(-180, true)).toBeCloseTo(0);
  });
});
