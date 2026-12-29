import { audio, type Song } from '../../kit/systems/audio';

/** Island day: a bouncy, easygoing tune in F major, like a ukulele on a porch. */
export const DAY_SONG: Song = {
  bpm: 92,
  chords: [
    [65, 69, 72],
    [62, 65, 69],
    [58, 62, 65],
    [60, 64, 67],
  ],
  bass: [41, 38, 34, 36],
  // prettier-ignore
  melody: [
    72, null, 74, 72, 69, null, 72, null,
    74, null, 72, null, 69, null, null, null,
    70, null, 69, 67, 65, null, 67, null,
    69, null, 67, null, 64, null, null, null,
  ],
  lead: 'triangle',
  drums: true,
};

/** Evening at the Story Circle: slower and softer. */
export const EVENING_SONG: Song = {
  bpm: 66,
  chords: [
    [57, 60, 64],
    [53, 57, 60],
    [55, 59, 62],
    [52, 55, 59],
  ],
  bass: [45, 41, 43, 40],
  // prettier-ignore
  melody: [
    69, null, null, 72, 71, null, 69, null,
    65, null, null, null, 64, null, null, null,
    67, null, 71, null, 74, null, 72, null,
    71, null, null, null, 69, null, null, null,
  ],
  lead: 'sine',
};

export function registerSongs(): void {
  audio.addSong('si-day', DAY_SONG);
  audio.addSong('si-evening', EVENING_SONG);
}
