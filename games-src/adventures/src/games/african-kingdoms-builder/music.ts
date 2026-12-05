import type { Song } from '../../kit/systems/audio';

/**
 * Short music loops made in code. Each is our own tune: pentatonic and
 * plucked, to suggest a kora (Jeli Awa’s harp-lute) and hand drums, not
 * a copy of any real song.
 */

/** The map of Africa: Jeli Awa’s kora, gentle and rolling, in F major pentatonic. */
export const HUB_SONG: Song = {
  bpm: 92,
  chords: [
    [53, 57, 60],
    [50, 53, 57],
    [48, 53, 57],
    [48, 52, 55],
  ],
  bass: [41, 38, 36, 36],
  // prettier-ignore
  melody: [
    72, 69, 72, 74, 77, null, 74, 72,
    69, null, 67, 69, 72, null, null, null,
    74, 72, 74, 77, 79, null, 77, 74,
    72, 69, 67, null, 65, null, null, null,
  ],
  lead: 'triangle',
};

/** Egypt: a steady river tune in D minor pentatonic, like boats rowing. */
export const EGYPT_SONG: Song = {
  bpm: 100,
  chords: [
    [50, 53, 57],
    [48, 53, 57],
    [46, 50, 53],
    [48, 52, 55],
  ],
  bass: [38, 41, 34, 36],
  // prettier-ignore
  melody: [
    74, null, 72, 74, 77, null, 74, null,
    72, null, 69, null, 67, null, 69, null,
    74, null, 77, 79, 81, null, 79, 77,
    74, null, 72, null, 74, null, null, null,
  ],
  lead: 'triangle',
  drums: true,
};

/** Kush: bright and busy in G major pentatonic, with drums, like the market and the forge. */
export const KUSH_SONG: Song = {
  bpm: 112,
  chords: [
    [55, 59, 62],
    [52, 55, 59],
    [48, 52, 55],
    [50, 54, 57],
  ],
  bass: [43, 40, 36, 38],
  // prettier-ignore
  melody: [
    79, 76, 74, 76, 79, null, 81, 79,
    76, null, 74, null, 71, 74, 76, null,
    79, 81, 83, 81, 79, null, 76, 74,
    76, null, 74, 71, 67, null, null, null,
  ],
  lead: 'triangle',
  drums: true,
};

/** Aksum: high and airy in A minor pentatonic, like wind over the highlands. */
export const AKSUM_SONG: Song = {
  bpm: 88,
  chords: [
    [57, 60, 64],
    [55, 60, 64],
    [53, 57, 60],
    [52, 55, 59],
  ],
  bass: [45, 43, 41, 40],
  // prettier-ignore
  melody: [
    76, null, 79, null, 81, 79, 76, null,
    74, null, 72, null, 69, null, null, null,
    76, null, 81, 84, 81, null, 79, 76,
    74, 72, 74, null, 76, null, null, null,
  ],
  lead: 'sine',
};
