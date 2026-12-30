import type { Song } from '../../kit/systems/audio';

/** A gentle, walking piano tune in F major for the snowy street. */
export const STREET_SONG: Song = {
  bpm: 96,
  chords: [
    [53, 57, 60, 64],
    [50, 53, 57, 60],
    [46, 50, 53, 57],
    [48, 52, 55, 58],
  ],
  bass: [41, 38, 34, 36],
  // prettier-ignore
  melody: [
    72, null, 69, 72, 74, null, 72, null,
    69, null, 65, null, 67, null, null, null,
    70, null, 69, 70, 72, null, 74, null,
    72, null, 70, null, 67, null, null, null,
  ],
  lead: 'triangle',
};

/** A bright little tune for a closed case. */
export const SOLVED_SONG: Song = {
  bpm: 120,
  chords: [
    [53, 57, 60],
    [58, 62, 65],
    [60, 64, 67],
    [53, 57, 60],
  ],
  bass: [41, 46, 48, 41],
  // prettier-ignore
  melody: [
    72, 74, 76, null, 77, null, 76, 74,
    74, null, 77, null, 74, null, null, null,
    76, 77, 79, null, 81, null, 79, 77,
    77, null, 76, null, 72, null, null, null,
  ],
  lead: 'square',
};
