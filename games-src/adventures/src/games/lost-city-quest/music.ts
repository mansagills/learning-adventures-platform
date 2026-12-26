import { audio, type Song } from '../../kit/systems/audio';

/** Today on the beach: a slow, sunny tune in G major, like waves rolling in. */
export const TODAY_SONG: Song = {
  bpm: 76,
  chords: [
    [55, 59, 62],
    [52, 55, 59],
    [48, 52, 55],
    [50, 54, 57],
  ],
  bass: [43, 40, 36, 38],
  // prettier-ignore
  melody: [
    74, null, 71, null, 74, 76, null, null,
    71, null, 67, null, 69, null, null, null,
    72, null, 71, 69, 67, null, 64, null,
    66, null, 69, null, 67, null, null, null,
  ],
  lead: 'triangle',
};

/** Kilwa in 1331: the same tune, quicker and brighter, with a soft drum, for a busy town. */
export const PAST_SONG: Song = {
  bpm: 104,
  chords: [
    [55, 59, 62],
    [57, 60, 64],
    [50, 54, 57],
    [55, 59, 62],
  ],
  bass: [43, 45, 38, 43],
  // prettier-ignore
  melody: [
    79, null, 78, 76, 74, null, 76, null,
    72, null, 74, 76, 69, null, null, null,
    74, 76, 78, null, 81, null, 78, 76,
    74, null, 71, null, 67, null, null, null,
  ],
  lead: 'sine',
  drums: true,
};

let done = false;
export function registerSongs(): void {
  if (done) return;
  done = true;
  audio.addSong('lcq-today', TODAY_SONG);
  audio.addSong('lcq-1331', PAST_SONG);
}
