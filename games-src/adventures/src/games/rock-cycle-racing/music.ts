import type { Song } from '../../kit/systems/audio';
import { WILD_LANDS } from '../../kit/worlds/wild-lands/style';

/** The Canyon Raceway pit: the Wild Lands theme every game in the world shares. */
export const PIT_SONG: Song = WILD_LANDS.music!;

/** The Lava Run: a driving, rumbling tune in E minor, for rolling through the volcano. */
export const LAVA_SONG: Song = {
  bpm: 138,
  chords: [
    [52, 55, 59],
    [48, 52, 55],
    [50, 54, 57],
    [47, 50, 54],
  ],
  bass: [40, 36, 38, 35],
  // prettier-ignore
  melody: [
    76, null, 76, 79, 78, null, 76, null,
    72, null, 74, 76, 71, null, null, null,
    74, null, 74, 78, 81, null, 79, 78,
    76, null, 74, null, 71, null, null, null,
  ],
  lead: 'square',
  drums: true,
};

/** The River Run: a rolling, splashy tune in D major, for riding the rapids. */
export const RIVER_SONG: Song = {
  bpm: 128,
  chords: [
    [50, 54, 57],
    [55, 59, 62],
    [57, 61, 64],
    [55, 59, 62],
  ],
  bass: [38, 43, 45, 43],
  // prettier-ignore
  melody: [
    74, 76, 78, null, 81, null, 78, 76,
    74, null, 71, null, 74, null, null, null,
    76, 78, 79, null, 83, null, 81, 79,
    78, null, 76, null, 74, null, null, null,
  ],
  lead: 'triangle',
  drums: true,
};

/** Desert Winds: a swaying tune in A minor with long, airy notes. */
export const DESERT_SONG: Song = {
  bpm: 118,
  chords: [
    [57, 60, 64],
    [53, 57, 60],
    [55, 59, 62],
    [52, 56, 59],
  ],
  bass: [45, 41, 43, 40],
  // prettier-ignore
  melody: [
    81, null, null, 79, 77, null, 76, null,
    77, null, 76, null, 72, null, null, null,
    74, null, 76, 77, 79, null, 77, 76,
    76, null, null, null, 75, null, 76, null,
  ],
  lead: 'sine',
  drums: true,
};

/** Layer Bay: a gentle, swaying sea tune in F major. */
export const BAY_SONG: Song = {
  bpm: 112,
  chords: [
    [53, 57, 60],
    [50, 53, 57],
    [46, 50, 53],
    [48, 52, 55],
  ],
  bass: [41, 38, 34, 36],
  // prettier-ignore
  melody: [
    72, null, 74, 76, 77, null, 76, null,
    74, null, 72, null, 69, null, null, null,
    70, null, 72, 74, 76, null, 77, 79,
    76, null, null, null, 72, null, null, null,
  ],
  lead: 'sine',
  drums: true,
};

/** The Deep Squeeze: a low, heavy tune in D minor that pushes forward. */
export const DEEP_SONG: Song = {
  bpm: 124,
  chords: [
    [50, 53, 57],
    [46, 50, 53],
    [48, 52, 55],
    [45, 49, 52],
  ],
  bass: [38, 34, 36, 33],
  // prettier-ignore
  melody: [
    62, null, 65, null, 69, null, 67, 65,
    62, null, 61, null, 57, null, null, null,
    62, null, 65, 67, 69, null, 72, 70,
    69, null, 67, null, 64, null, 61, null,
  ],
  lead: 'square',
  drums: true,
};

/** The Grand Prix: a fast, bright night-race tune in G major. */
export const GP_SONG: Song = {
  bpm: 146,
  chords: [
    [55, 59, 62],
    [52, 55, 59],
    [48, 52, 55],
    [50, 54, 57],
  ],
  bass: [43, 40, 36, 38],
  // prettier-ignore
  melody: [
    79, null, 79, 83, 86, null, 83, null,
    84, null, 83, 81, 79, null, null, null,
    76, null, 79, 81, 83, null, 86, 88,
    86, null, 83, null, 81, null, null, null,
  ],
  lead: 'square',
  drums: true,
};
