import { describe, expect, it } from 'vitest';
import { WAY_YEARS } from '../src/games/rock-cycle-racing/content';
import { GP_CHAINS, GP_TRACKS, gpOrder, gpPlace, gpStars, gpStart, gpYears, yearsText } from '../src/games/rock-cycle-racing/gp';
import { meterFor } from '../src/games/rock-cycle-racing/guide';
import { branchFor, buildTrack, canStart, TRACK_IDS } from '../src/games/rock-cycle-racing/tracks';

describe('Rock Cycle Racing Grand Prix', () => {
  it('can finish every Chain Card, stage by stage, starting as the rock before', () => {
    for (const chain of GP_CHAINS) {
      let prev = null as (typeof chain)[number] | null;
      for (let n = 0; n < GP_TRACKS.length; n++) {
        const start = gpStart(n, prev);
        if (n > 0) expect(start, `${chain[n]} stage ${n}`).toBe(chain[n - 1]);
        const order = gpOrder(n, start, chain);
        expect(order).toBe(chain[n]);
        expect(branchFor(buildTrack(GP_TRACKS[n], start), order)).toBeTruthy();
        prev = order;
      }
    }
  });

  it('still gives a reachable order after a stage goes another way', () => {
    // Every way out of each stage leads to a next stage that can be raced and aimed at.
    for (const chain of GP_CHAINS)
      for (let n = 0; n < GP_TRACKS.length - 1; n++)
        for (const b of buildTrack(GP_TRACKS[n], gpStart(n, chain[n - 1] ?? null)).branches) {
          const start = gpStart(n + 1, b.rock);
          const order = gpOrder(n + 1, start, chain);
          expect(branchFor(buildTrack(GP_TRACKS[n + 1], start), order), `${b.rock} then ${GP_TRACKS[n + 1]}`).toBeTruthy();
        }
  });

  it('adds up the Deep Time Clock, the podium place and the stars', () => {
    expect(gpYears([{ track: 'lava-1', path: 'deep' }, { track: 'deep-2', path: 'band' }])).toBe(WAY_YEARS['lava-1'].deep + WAY_YEARS['deep-2'].band);
    expect(yearsText(31_000_000)).toBe('about 31 million years');
    expect(yearsText(20_000)).toBe('about 20 thousand years');
    expect([4, 3, 2, 1, 0].map(gpPlace)).toEqual([1, 1, 2, 3, 3]);
    const met = { orderMet: true };
    const missed = { orderMet: false };
    expect(gpStars([met, met, met, met])).toBe(2);
    expect(gpStars([met, missed, met, met])).toBe(1);
    expect(gpStars([met, met])).toBe(0);
  });

  it('knows which rocks a track can start as', () => {
    for (const id of TRACK_IDS) expect(canStart(id, buildTrack(id).start), id).toBe(true);
    expect(canStart('bay-1', 'magma')).toBe(false);
  });
});

describe('Rock Cycle Racing meters', () => {
  it('shows how pressed the pieces are in Layer Bay and how hot it is in the Deep Squeeze', () => {
    const bay = buildTrack('bay-1');
    expect(meterFor(bay, bay.trunk, 1)?.kind).toBe('pressed');
    const shallows = meterFor(bay, 'shallows', 1)!;
    expect(shallows.value).toBeGreaterThan(meterFor(bay, 'shallows', 0)!.value);
    const deep = buildTrack('deep-1');
    const warm = meterFor(deep, 'warm', 1)!;
    const hottest = meterFor(deep, 'hottest', 1)!;
    expect(warm.kind).toBe('heat');
    expect(hottest.value).toBeGreaterThan(warm.value);
    expect(meterFor(buildTrack('lava-1'), 'deep', 0.5)).toBeNull();
  });
});
