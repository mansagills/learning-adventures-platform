import { WAY_YEARS } from './content';
import type { Rock } from './cycle';
import { branchFor, buildTrack, canStart, type TrackId } from './tracks';

/**
 * The Grand Prix, the finale: four night stages that go all the way round
 * the rock cycle. The racer starts each stage as the rock they finished the
 * last one as, and a Chain Card asks for one rock per stage. These are the
 * pure rules, kept apart from the screens so they can be tested.
 */

/** The four stages: the volcano, the river, the sea floor, the mountain roots. */
export const GP_TRACKS: TrackId[] = ['lava-1', 'river-1', 'bay-1', 'deep-2'];

/** The Chain Cards. Each run uses the next one, so both cycles come up. */
export const GP_CHAINS: Rock[][] = [
  ['granite', 'sand', 'sandstone', 'quartzite'],
  ['basalt', 'mud', 'shale', 'slate'],
];

/** The rock a stage starts as: the rock the last stage ended as, if this track can start there. */
export function gpStart(n: number, prev: Rock | null): Rock | undefined {
  if (n === 0 || !prev) return undefined;
  return canStart(GP_TRACKS[n], prev) ? prev : undefined;
}

/**
 * The rock to aim for on a stage. It is the Chain Card's rock when the racer
 * can still reach it from where they start; if an earlier stage went another
 * way, it is the rock nearest along the card (the first way of the track).
 */
export function gpOrder(n: number, start: Rock | undefined, chain: Rock[]): Rock {
  const track = buildTrack(GP_TRACKS[n], start);
  const want = chain[n];
  return branchFor(track, want) ? want : track.branches[0].rock;
}

/** Years a run took in nature, from the ways taken (shown on the Deep Time Clock). */
export function gpYears(stages: Array<{ track: TrackId; path?: string }>): number {
  return stages.reduce((n, s) => n + (s.path ? WAY_YEARS[s.track][s.path] ?? 0 : 0), 0);
}

/** "about 31 million years", rounded for children. */
export function yearsText(y: number): string {
  if (y >= 1_000_000) return `about ${Math.round(y / 1_000_000)} million years`;
  if (y >= 1000) return `about ${Math.round(y / 1000)} thousand years`;
  return 'less than a thousand years';
}

/** Podium place from the stages won against Blaze: 3 or 4 wins is first, 2 is second, fewer is third. */
export function gpPlace(wins: number): 1 | 2 | 3 {
  return wins >= 3 ? 1 : wins === 2 ? 2 : 3;
}

/** Grand Prix stars (up to 2): one for finishing every stage, one for every Chain Card rock met. */
export function gpStars(stages: Array<{ orderMet: boolean }>): number {
  if (stages.length < GP_TRACKS.length) return 0;
  return 1 + (stages.every((s) => s.orderMet) ? 1 : 0);
}
