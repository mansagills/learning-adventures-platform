/**
 * Conversion settings for The Plant Doctor (reviewed by hand).
 *
 * The source is the illustrated HTML edition (16 story pages plus a cover
 * and "More to explore"), not the older 14-page manuscript. Its dashed
 * editor boxes are directions for the ebook editor; they are never shown to
 * children. The activities below are the reviewed versions of those boxes.
 */

import type { Activity } from '../../../lib/books/types';

export interface TitleConfig {
  slug: string;
  /** Bump when the text, art or activities change */
  revision: string;
  /** Page ids allowed in the public sample, in order */
  samplePages: string[];
  activities: Record<string, Activity>;
  /** Story pages that end with a link to a game, by page id */
  gameLinks: Record<string, string>;
  /** The game shown on the "More to explore" page at the end of the book */
  exploreGame: string;
}

export const plantDoctor: TitleConfig = {
  slug: 'the-plant-doctor',
  revision: '2026-12-29.1',
  // Proposed public sample: the cover and story pages 1 to 3, ending on the
  // gold rift. Not cleared for the live site yet (see the reader flag).
  samplePages: ['cover', 'p01', 'p02', 'p03'],
  activities: {
    p03: {
      kind: 'find',
      prompt: 'Something strange is in the greenhouse. Tap it!',
      // Measured on page-03.jpg (1344 x 756): the gold rift runs from about
      // x 1050 to 1160 and y 50 to 530, padded a little for small fingers.
      target: [0.77, 0.06, 0.105, 0.655],
      options: [
        'The drooping bean plants',
        'The gold line by the potting bench',
        'The watering cans',
        'The hanging ferns',
      ],
      correct: 1,
      speaker: 'S.P.A.R.K.',
      success: 'Rift found. Logged. Definitely something.',
      // The source line ("That is a plant.") only fits a tap on a plant, so
      // a miss gets a neutral line instead.
      retry: 'Not that. Keep looking.',
    },
    p10: {
      kind: 'choice',
      prompt: 'Why didn’t the plant need more water?',
      options: [
        'The soil was already wet',
        'It was raining in the woods',
        'Bean plants never drink water',
      ],
      correct: 0,
      speaker: 'George',
      success: 'That’s it. You looked first.',
      retry: 'Try touching the soil, like I did.',
    },
  },
  // Page 16 ends with "Play Seeds of Genius on Learning Adventures": the
  // reader draws that as a game button instead of the source's link line.
  gameLinks: { p16: 'seeds-of-genius' },
  // "More to explore": the source's Q&A, ordering game and glossary are
  // not written yet, so the page shows the companion game for now.
  exploreGame: 'seeds-of-genius',
};
