import { GUIDES } from './content';
import type { BuildingId, ChapterDef } from './types';

/**
 * The first-time tutorial in each chapter: one task at a time. Time stays
 * paused, only the building for the current step can be picked, its card
 * glows and a ring on the map shows a good spot, and the next step only
 * opens when the task is done. A child who has finished the chapter once
 * can skip it. Before time starts, one step shows the job buttons on a
 * building (Work here first, Normal, Pause).
 */

export type TutorialStep =
  /** Read a line, then press Next. */
  | { kind: 'read'; who: 'awa' | 'koko' | 'guide'; text: string }
  /** Build one of these (it counts as soon as it is placed). */
  | { kind: 'build'; who: 'awa' | 'koko'; build: BuildingId; text: string }
  /** Press Play and let a season change. */
  | { kind: 'play'; who: 'awa' | 'koko'; text: string }
  /** Tap a building with workers and press one of its job buttons. */
  | { kind: 'jobs'; who: 'awa' | 'koko'; text: string };

const PLAY = (season: string): TutorialStep => ({
  kind: 'play',
  who: 'awa',
  text: `Now let time pass. Press the Play button at the top (the triangle), and watch the season wheel turn. When ${season} begins, this step is done.`,
});

const JOBS: TutorialStep = {
  kind: 'jobs',
  who: 'koko',
  text: 'You choose where people work! Tap one of your buildings that has workers, like your farm, to open it. Then tap Work here first: that building gets its workers before the others. Pause stops a building, and its workers help somewhere else. Normal puts it back.',
};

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
      text: 'Food first! Tap the Wheat field card, then tap the dark black land next to the river. The flood makes that land rich. The gold ring shows a good spot, and the light green squares show every spot where it fits.',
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
    JOBS,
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
    JOBS,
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
    JOBS,
    PLAY('Bega, the dry season,'),
    DONE('Town'),
  ],
  zimbabwe: [
    { kind: 'read', who: 'awa', text: GUIDES.zimbabwe.awa },
    { kind: 'read', who: 'guide', text: GUIDES.zimbabwe.guide },
    { kind: 'build', who: 'koko', build: 'field', text: 'Food first! Sorghum grows in the soft soil by the stream. Tap the Sorghum field card, then tap the green valley by the stream. The gold ring shows a good spot, and the light green squares show every spot where it fits.' },
    { kind: 'build', who: 'koko', build: 'cattle', text: 'Cattle are wealth here: they give milk all year. Tap Cattle kraal and put it on the open grassland.' },
    { kind: 'build', who: 'koko', build: 'quarry', text: 'Great Zimbabwe is built of granite. Tap Stone quarry and put it on one of the grey granite hills.' },
    { kind: 'build', who: 'koko', build: 'house', text: 'Now a home. Tap Daga house and build it on the grassland.' },
    JOBS,
    PLAY('the dry season'),
    { kind: 'read', who: 'awa', text: 'In the dry season, after the harvest, people have time to dig gold in the hills. When you are a Town, you can build gold diggings, and traders will come for the gold.' },
    DONE('Town'),
  ],
  mali: [
    { kind: 'read', who: 'awa', text: GUIDES.mali.awa },
    { kind: 'read', who: 'guide', text: GUIDES.mali.guide },
    { kind: 'build', who: 'koko', build: 'field', text: 'Here, rice grows in the flood! Tap Rice field and put it on the flat plain by the river.' },
    { kind: 'build', who: 'koko', build: 'fishers', text: 'The Niger is full of fish. Tap Fishing camp and put it right next to the river. It uses a little salt to keep the fish good.' },
    { kind: 'build', who: 'koko', build: 'house', text: 'Now a home, above the flood. Tap Mud-brick house and build it on a mound or on the sandy ground.' },
    { kind: 'build', who: 'koko', build: 'granary', text: 'Nothing grows in the hot season, so save extra rice. Tap Granary and put it on a mound or on the sand.' },
    JOBS,
    PLAY('the harvest'),
    { kind: 'read', who: 'awa', text: 'Watch your salt: there is almost none here, and the fishing camps use it. When you are a Town, build a market. Salt caravans come from the Sahara, and gold traders come from the south.' },
    DONE('Town'),
  ],
  dogon: [
    { kind: 'read', who: 'awa', text: GUIDES.dogon.awa },
    { kind: 'read', who: 'guide', text: GUIDES.dogon.guide },
    { kind: 'build', who: 'koko', build: 'house', text: 'Dogon villages sit on the rocky slope at the foot of the cliff. Tap Village house and put it on that slope.' },
    { kind: 'build', who: 'koko', build: 'field', text: 'Fields go below, on the sandy plain. Tap Millet field and put it on the plain.' },
    { kind: 'build', who: 'koko', build: 'granary', text: 'The rains are short, so keep the millet safe. Tap Granary and put it on the slope by the cliff.' },
    { kind: 'build', who: 'koko', build: 'reservoir', text: 'Up on the plateau, rain collects in the rock. Tap Rock pool and put it on the flat rock above the cliff.' },
    JOBS,
    PLAY('the cool season, the harvest,'),
    DONE('Town'),
  ],
  zulu: [
    { kind: 'read', who: 'awa', text: GUIDES.zulu.awa },
    { kind: 'read', who: 'guide', text: GUIDES.zulu.guide },
    { kind: 'build', who: 'koko', build: 'cattle', text: 'A Zulu homestead is built around its cattle. Tap Cattle kraal and put it on the grassy hills.' },
    { kind: 'build', who: 'koko', build: 'house', text: 'Homes go in a ring around the kraal. Tap Beehive house and put it near a kraal: green means it fits.' },
    { kind: 'build', who: 'koko', build: 'field', text: 'Tap Sorghum field and put it on the rich soil of the river valley.' },
    { kind: 'build', who: 'koko', build: 'granary', text: 'Grain is kept safe under the cattle. Tap Grain pit and put it near a kraal.' },
    JOBS,
    PLAY('summer'),
    { kind: 'read', who: 'awa', text: 'In winter nothing grows, but the cattle give milk all year. When you are a Town, build a trading place: traders from the coast bring glass beads for beadwork.' },
    DONE('Town'),
  ],
  maasai: [
    { kind: 'read', who: 'awa', text: GUIDES.maasai.awa },
    { kind: 'read', who: 'guide', text: GUIDES.maasai.guide },
    { kind: 'build', who: 'koko', build: 'field', text: 'Tap Cattle kraal and put it on the open grassland. The cows graze around it and give milk.' },
    { kind: 'build', who: 'koko', build: 'well', text: 'When the river runs dry, there is still water under the sand. Tap Water hole and put it beside the riverbed.' },
    { kind: 'build', who: 'koko', build: 'house', text: 'Tap Enkaji house and put it on the grassland.' },
    { kind: 'build', who: 'koko', build: 'woodcutter', text: 'Fences and fires need wood. Tap Branch gatherers and put them on the grassland.' },
    JOBS,
    PLAY('the dry season'),
    { kind: 'read', who: 'awa', text: 'See the grass meter at the top? Every kraal eats grass, and no grass grows in the dry season. When you are a Town, dry-season camps let the grass near home rest.' },
    DONE('Town'),
  ],
};
