import type { Song } from '../../kit/systems/audio';

/**
 * Word Dash's music, written as notes (made in code by the kit's synth).
 * All original tunes.
 */

/** Bounce Bay: a bright, bouncy game-show tune in C major. */
export const BAY_SONG: Song = {
  bpm: 124,
  chords: [
    [60, 64, 67],
    [57, 60, 64],
    [53, 57, 60],
    [55, 59, 62],
  ],
  bass: [48, 45, 41, 43],
  // prettier-ignore
  melody: [
    72, null, 76, 79, 76, null, 72, null,
    69, null, 72, 76, 74, null, null, null,
    77, null, 76, 74, 72, null, 69, 72,
    74, null, 76, null, 79, null, null, null,
  ],
  lead: 'triangle',
  drums: true,
};

/** A race: faster and peppier, in G major. */
export const RACE_SONG: Song = {
  bpm: 144,
  chords: [
    [55, 59, 62],
    [52, 55, 59],
    [48, 52, 55],
    [50, 54, 57],
  ],
  bass: [43, 40, 36, 38],
  // prettier-ignore
  melody: [
    79, 79, 83, null, 81, 79, 76, null,
    76, 79, 76, 74, 72, null, 74, null,
    72, 72, 76, null, 79, 76, 74, null,
    74, 78, 81, 78, 79, null, null, null,
  ],
  lead: 'square',
  drums: true,
};

/** Page Turner: a playful, plinky tune in F major. */
export const BOOK_SONG: Song = {
  bpm: 132,
  chords: [
    [53, 57, 60],
    [50, 53, 57],
    [46, 50, 53],
    [48, 52, 55],
  ],
  bass: [41, 38, 34, 36],
  // prettier-ignore
  melody: [
    77, null, 81, null, 84, 81, 77, null,
    74, null, 77, 81, 79, null, null, null,
    82, null, 81, 79, 77, null, 74, 77,
    79, 77, 76, null, 77, null, null, null,
  ],
  lead: 'triangle',
  drums: true,
};

/** The Big Show at night: a grand, shimmering tune in D major. */
export const NIGHT_SONG: Song = {
  bpm: 138,
  chords: [
    [50, 54, 57],
    [47, 50, 54],
    [43, 47, 50],
    [45, 49, 52],
  ],
  bass: [38, 35, 31, 33],
  // prettier-ignore
  melody: [
    74, null, 78, 81, 86, null, 81, null,
    83, null, 81, 78, 79, null, 76, null,
    74, 76, 78, null, 81, null, 79, 78,
    76, null, 73, null, 74, null, null, null,
  ],
  lead: 'square',
  drums: true,
};
