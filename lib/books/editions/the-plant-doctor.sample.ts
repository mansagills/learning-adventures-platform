/**
 * the-plant-doctor: the free sample edition for the reader.
 * Made by scripts/books/convert-kotobee.ts from the illustrated HTML edition;
 * run it again rather than editing by hand.
 */

import type { Edition } from '../types';

export const thePlantDoctorSample: Edition = {
  slug: 'the-plant-doctor',
  mode: 'sample',
  revision: '2026-12-28.1',
  pages: [
    {
      kind: 'cover',
      id: 'cover',
      picture: {
        src: '/books/the-plant-doctor/read/cover.jpg',
        alt: "Imani, Leo and Priya in coral, blue and yellow jumpsuits kneel with young George around a drooping bean plant at the edge of the woods while S.P.A.R.K. peeks over Priya's shoulder.",
        width: 1344,
        height: 756,
      },
      subtitle: 'A Rift Crew Adventure',
    },
    {
      kind: 'story',
      id: 'p01',
      number: 1,
      picture: {
        src: '/books/the-plant-doctor/read/p01.jpg',
        alt: 'On the Academy lawn, Imani looks at a ladybug through her magnifying glass, Leo draws the clock tower and Priya tests a little wind spinner.',
        width: 1344,
        height: 756,
      },
      paragraphs: [
        'At the Academy, every question counts, and six friends ask a lot of them. Imani Hart looks closer than anyone, with the brass lens she wears everywhere. Leo Navarro draws everything he sees. Priya Mehta builds things and tests them, usually twice.',
      ],
    },
    {
      kind: 'story',
      id: 'p02',
      number: 2,
      picture: {
        src: '/books/the-plant-doctor/read/p02.jpg',
        alt: 'Ayasha reads her compass, Kenji listens in his orange headphones and Tobi points up at the clock tower, where Professor Moon waves from a window with three small robots.',
        width: 1344,
        height: 756,
      },
      paragraphs: [
        'Ayasha Begay maps every path she walks. Kenji Watanabe hears what everyone else misses. Tobi Adeyemi never stops asking, “But why?” And high in the old clock tower, Professor Moon and her three Spark Bots keep watch for rifts: thin gold cracks in the air that lead to other times and other worlds.',
      ],
    },
    {
      kind: 'story',
      id: 'p03',
      number: 3,
      picture: {
        src: '/books/the-plant-doctor/read/p03.jpg',
        alt: 'Six children stand in the doorway of a greenhouse full of drooping bean plants, with a thin gold rift by the potting bench.',
        width: 1344,
        height: 756,
      },
      paragraphs: [
        'One Monday morning, every bean plant in the Academy greenhouse was drooping. The six friends stopped in the doorway. By the potting bench, the air had split into a thin gold line, and it smelled like pine trees.',
      ],
      activity: {
        kind: 'find',
        prompt: 'Something strange is in the greenhouse. Tap it!',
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
        retry: 'Not that. Keep looking.',
      },
    },
  ],
};
