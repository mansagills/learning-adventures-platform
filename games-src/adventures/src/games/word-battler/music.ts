import type { Song } from '../../kit/systems/audio';
import { STORYBOOK_REALM } from '../../kit/worlds/storybook/style';

/** The Storybook Realm's music-box waltz while walking about the Inkwood. */
export const INKWOOD_SONG: Song = STORYBOOK_REALM.music!;

/** A bouncy battle tune (G major, a little faster). */
export const BATTLE_SONG: Song = {
  bpm: 132,
  chords: [
    [67, 71, 74],
    [64, 67, 71],
    [60, 64, 67],
    [62, 66, 69],
  ],
  bass: [43, 40, 36, 38],
  // prettier-ignore
  melody: [
    79, null, 81, 83, null, 81, 79, null,
    76, null, 79, null, 83, null, 81, null,
    72, null, 76, 79, null, 76, 72, null,
    74, null, 78, null, 81, null, null, null,
  ],
  lead: 'square',
  drums: true,
};

/** A trainer battle: the same tune a step lower and stronger. */
export const TRAINER_SONG: Song = {
  bpm: 140,
  chords: [
    [62, 66, 69],
    [59, 62, 66],
    [67, 71, 74],
    [69, 73, 76],
  ],
  bass: [38, 35, 43, 45],
  // prettier-ignore
  melody: [
    74, 76, 78, null, 81, null, 78, 76,
    74, null, 71, null, 74, null, null, null,
    79, 78, 76, null, 74, null, 76, 78,
    81, null, 78, null, 76, null, null, null,
  ],
  lead: 'square',
  drums: true,
};
