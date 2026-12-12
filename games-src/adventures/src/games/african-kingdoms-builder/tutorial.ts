import { GUIDES } from './content';
import type { BuildingId, ChapterDef } from './types';

/**
 * The first-time tutorial in each chapter: one task at a time. Time stays
 * paused, only the building for the current step can be picked, its card
 * glows and a ring on the map shows a good spot, and the next step only
 * opens when the task is done. A child who has finished the chapter once
 * can skip it.
 */

export type TutorialStep =
  /** Read a line, then press Next. */
  | { kind: 'read'; who: 'awa' | 'koko' | 'guide'; text: string }
  /** Build one of these (it counts as soon as it is placed). */
  | { kind: 'build'; who: 'awa' | 'koko'; build: BuildingId; text: string }
  /** Press Play and let a season change. */
  | { kind: 'play'; who: 'awa' | 'koko'; text: string };

const PLAY = (season: string): TutorialStep => ({
  kind: 'play',
  who: 'awa',
  text: `Now let time pass. Press the Play button at the top (the triangle), and watch the season wheel turn. When ${season} begins, this step is done.`,
});

const DONE = (town: string): TutorialStep => ({
  kind: 'read',
  who: 'awa',
  text: `Well done! Now you build on your own. Grow your village into a ${town}: the goals are on the left. If you get stuck, press Help and pick a question. I will answer from what I see in your town.`,
});

export const TUTORIALS: Record<ChapterDef['id'], TutorialStep[]> = {
  egypt: [
    { kind: 'read', who: 'awa', text: GUIDES.egypt.awa },
    { kind: 'read', who: 'guide', text: GUIDES.egypt.guide },
    {
      kind: 'build',
      who: 'koko',
      build: 'field',
      text: 'Food first! Tap the Wheat field card, then tap the dark black land next to the river. The flood makes that land rich. The gold ring shows a good spot.',
    },
    { kind: 'build', who: 'koko', build: 'shaduf', text: 'People and fields need water. Tap Shaduf, then tap right next to the river. Next to your field is best: the field will grow more.' },
    {
      kind: 'build',
      who: 'koko',
      build: 'house',
      text: 'More homes bring more people to work. Tap Mud-brick house, then tap high, dry ground above the flood: the sandy edge of the desert, or the mound by the village.',
    },
    { kind: 'build', who: 'koko', build: 'brickyard', text: 'Houses are built with mud bricks. Tap Brick yard and put it on the black land: bricks are made from Nile mud and straw.' },
    { kind: 'build', who: 'koko', build: 'granary', text: 'Nothing grows in the flood season, so save extra grain. Tap Granary and put it on dry ground.' },
    PLAY('Shemu, the harvest,'),
    DONE('Town'),
  ],
  kush: [
    { kind: 'read', who: 'awa', text: GUIDES.kush.awa },
    { kind: 'read', who: 'guide', text: GUIDES.kush.guide },
    { kind: 'build', who: 'koko', build: 'field', text: 'Sorghum grows on the river bank. Tap Sorghum field and put it on the green bank by the river.' },
    {
      kind: 'build',
      who: 'koko',
      build: 'woodcutter',
      text: 'Houses and furnaces need wood. Tap Woodcutter and put it next to the acacia woods. Look at the woods number at the top: cutting makes the woods smaller.',
    },
    { kind: 'build', who: 'koko', build: 'house', text: 'Now a home. Tap Round house and put it on the dry grassland, away from the river bank.' },
    PLAY('the dry season'),
    { kind: 'read', who: 'awa', text: 'Trees grow back slowly. When you are a Town, you can build iron furnaces, and tree nurseries to plant new trees. Keep an eye on the woods!' },
    DONE('Town'),
  ],
  aksum: [
    { kind: 'read', who: 'awa', text: GUIDES.aksum.awa },
    { kind: 'read', who: 'guide', text: GUIDES.aksum.guide },
    { kind: 'build', who: 'koko', build: 'terrace', text: 'Highland farms climb the hills. Tap Terrace field and put it on a hillside. The stone steps stop the rain washing the soil away.' },
    { kind: 'build', who: 'koko', build: 'reservoir', text: 'Rain only falls in Kiremt. Tap Reservoir and put it on the flat valley floor, to save rain for the long dry season.' },
    { kind: 'build', who: 'koko', build: 'house', text: 'Now a home. Tap Stone house and build it in the valley or low on a hillside.' },
    PLAY('Bega, the dry season,'),
    DONE('Town'),
  ],
};
