import type { WorldStyle } from '../types';

/**
 * The Storybook Realm: the word world (docs/GAME_WORLDS_PROPOSAL.md lists it
 * as the English world). A land drawn inside a giant storybook, called the
 * Inkwood: parchment skies, ink-outlined trees, open books for hills and
 * lanterns along the paths. Warm paper colors with deep ink blues; after
 * dusk the glow is lantern light, glowing ink and library crystals.
 *
 * In look development: kept out of WORLD_STYLES (styles.ts) and worlds.css
 * until the owner approves the look, so the finished games stay the same.
 */
export const STORYBOOK_REALM: WorldStyle = {
  id: 'storybook-realm',
  name: 'Storybook Realm',
  px: 24,
  characters: '16bit',
  tint: { day: [1, 1, 1], evening: [0.72, 0.7, 0.9] },
  timeNames: { day: 'day', evening: 'lantern time' },
  panelClass: 'world-storybook',
  accent: '#2c4a8c',
  glow: {
    lantern: '#ffd07a',
    ink: '#7fb2ff',
    crystal: '#c7a6ff',
  },
  // a gentle music-box waltz feel, in 4 with a light step
  music: {
    bpm: 96,
    chords: [
      [62, 66, 69],
      [59, 62, 66],
      [55, 59, 62],
      [57, 61, 64],
    ],
    bass: [38, 35, 31, 33],
    // prettier-ignore
    melody: [
      74, null, 76, 78, null, 76, 74, null,
      71, null, 74, null, 78, null, null, null,
      79, null, 78, 76, null, 74, 71, null,
      73, null, 76, null, 69, null, null, null,
    ],
    lead: 'triangle',
  },
};
