/**
 * The words of Kingdom Builders: Africa, kept apart from the code so they can
 * be reviewed on their own (history and culture review before shipping).
 * Draft names; the owner can change them.
 *
 * Dates are approximate and use BCE/CE. Negative years are BCE. A chapter
 * whose people live on today has `today: true`.
 */

export type ChapterId = 'egypt' | 'kush' | 'aksum' | 'zimbabwe' | 'mali' | 'dogon' | 'zulu' | 'maasai';

export interface Chapter {
  id: ChapterId;
  name: string;
  /** Where on the map: longitude and latitude (degrees). */
  lon: number;
  lat: number;
  /** Label offset on the hub map (screen pixels), so close pins don't overlap. */
  labelDx?: number;
  labelDy?: number;
  from: number;
  to: number;
  today?: boolean;
  /** Short line: the land and the signature resource. */
  land: string;
  greatWork: string;
  color: string;
}

export const CHAPTERS: Chapter[] = [
  {
    id: 'egypt',
    name: 'Ancient Egypt',
    lon: 31.1,
    lat: 29.9,
    from: -3100,
    to: -30,
    land: 'The Nile valley and its flood silt',
    greatWork: 'A pyramid and the workers’ town',
    color: '#d9a441',
  },
  {
    id: 'kush',
    name: 'Kush',
    lon: 33.7,
    lat: 16.9,
    labelDx: -40,
    from: -2500,
    to: 350,
    land: 'The Nile south of Egypt, and iron',
    greatWork: 'The pyramids and iron works of Meroë',
    color: '#b5562f',
  },
  {
    id: 'aksum',
    name: 'Aksum',
    lon: 38.7,
    lat: 14.1,
    labelDx: 44,
    labelDy: 14,
    from: 100,
    to: 940,
    land: 'Highlands by the Red Sea, and trade',
    greatWork: 'The tall carved stelae',
    color: '#7a5cc2',
  },
  {
    id: 'zimbabwe',
    name: 'Great Zimbabwe',
    lon: 30.9,
    lat: -20.3,
    from: 1100,
    to: 1450,
    land: 'The southern plateau, gold and cattle',
    greatWork: 'The Great Enclosure',
    color: '#8a8f99',
  },
  {
    id: 'mali',
    name: 'Mali Empire',
    lon: -4.2,
    lat: 16.6,
    labelDy: -14,
    from: 1235,
    to: 1600,
    land: 'The Niger River bend, salt and gold',
    greatWork: 'The great mud mosque of Djenné',
    color: '#c9822b',
  },
  {
    id: 'dogon',
    name: 'Dogon',
    lon: -3.3,
    lat: 14.2,
    labelDy: 16,
    from: 1400,
    to: 2025,
    today: true,
    land: 'The Bandiagara cliffs, millet and water',
    greatWork: 'Cliff granaries and the togu na',
    color: '#a0703c',
  },
  {
    id: 'zulu',
    name: 'Zulu Kingdom',
    lon: 31.3,
    lat: -28.6,
    from: 1816,
    to: 2025,
    today: true,
    land: 'Green rolling hills, cattle and sorghum',
    greatWork: 'A royal homestead',
    color: '#3f8f5a',
  },
  {
    id: 'maasai',
    name: 'Maasai',
    lon: 36.3,
    lat: -2.6,
    from: 1600,
    to: 2025,
    today: true,
    land: 'The Rift Valley savanna, cattle and grass',
    greatWork: 'A thriving enkang and healthy grasslands',
    color: '#c23a3a',
  },
];

export const CAST = {
  awa: {
    name: 'Jeli Awa',
    role: 'A young griot (jeli). Griots are the storyteller-historians of West Africa: they keep a people’s history in songs and pass it on. Her kora songs carry you to each kingdom.',
  },
  koko: {
    name: 'Koko',
    role: 'A ground hornbill who flies ahead, spots problems ("The granary is almost empty!") and points out good places to build.',
  },
  nebet: {
    name: 'Nebet',
    role: 'A farmer in Ancient Egypt (the Egypt chapter guide). She knows the river’s three seasons.',
  },
  villagers: {
    name: 'Villagers',
    role: 'The people of your town. They fetch water, farm, make mud bricks and build. Their clothes and homes change in every chapter.',
  },
};

export type Season = 'akhet' | 'peret' | 'shemu';

/** Egypt's three seasons of the Nile, as the ancient Egyptians named them. */
export const SEASONS: Record<Season, { name: string; meaning: string; line: string }> = {
  akhet: {
    name: 'Akhet',
    meaning: 'The flood',
    line: 'Every summer the Nile rises and covers the fields. Look: the villages sit on higher ground, so they stay dry. With the fields under water, many farmers go to work on the big building projects. When the water goes down, it leaves a layer of rich black mud.',
  },
  peret: {
    name: 'Peret',
    meaning: 'The growing season',
    line: 'Egyptians called their land Kemet, "the black land", after the dark mud the Nile leaves behind. Out past the fields is Deshret, "the red land": the desert. Where would you plant your wheat?',
  },
  shemu: {
    name: 'Shemu',
    meaning: 'The harvest',
    line: 'Harvest time! The wheat and barley are gold. Extra grain goes into the granaries, and that extra food means some people can become scribes, builders and craftworkers.',
  },
};

export const HUB_LINES = {
  title: 'Kingdom Builders: Africa',
  hint: 'Africa is a huge continent, with many peoples, lands and kingdoms across thousands of years. Pick a place on the map to visit it.',
  timeline: 'When they lived',
  todayNote: 'still lives on today',
};

/** The build bar in the Egypt chapter (look preview only, no costs yet). */
export const EGYPT_BUILDS = [
  { id: 'house', name: 'Mud-brick house' },
  { id: 'field', name: 'Wheat field' },
  { id: 'granary', name: 'Granary' },
  { id: 'shaduf', name: 'Shaduf' },
  { id: 'scribe', name: 'Scribe school' },
] as const;

export const NEEDS = ['Food', 'Water', 'Shelter', 'Joy', 'Knowledge'] as const;

/** Each chapter's local guide and its opening lines (draft names). */
export const GUIDES: Record<ChapterId, { name: string; role: string; awa: string; guide: string; koko: string }> = {
  egypt: {
    name: 'Nebet',
    role: 'a farmer',
    awa: 'Ancient Egypt, about 4,500 years ago. The Nile flows north through the desert, and every summer it floods.',
    guide: 'Welcome to our village by the Nile! We farm the black land by the river. Help us grow into a great city.',
    koko: 'Pick a building at the bottom, then tap a spot on the map. Green means it fits. Try a wheat field on the dark land by the river!',
  },
  kush: {
    name: 'Amani',
    role: 'an iron-smith',
    awa: 'Kush, about 2,300 years ago, at Mero\u00eb, its great city on the Nile, south of Egypt.',
    guide: 'Welcome to Mero\u00eb! Our river, our summer rains and our iron make Kush strong. But iron needs a lot of wood.',
    koko: 'Fields go on the river bank. Woodcutters go next to the acacia woods. Watch the woods: they only grow back slowly.',
  },
  aksum: {
    name: 'Saba',
    role: 'a trader',
    awa: 'Aksum, about 1,700 years ago, in the green highlands near the Red Sea.',
    guide: 'Welcome to Aksum, high in the hills! Caravans come up from the sea to trade with us.',
    koko: 'The valley floor is for fields and reservoirs. The hillsides are for terraces. Granite comes from the hilltops.',
  },
  zimbabwe: {
    name: 'Tendai',
    role: 'a stonemason',
    awa: 'Great Zimbabwe, about 700 years ago, on the high, grassy plateau of southern Africa.',
    guide: 'Welcome to our city of stone! Our cattle, our gold and our skilled builders make us strong. Help us build the Great Enclosure.',
    koko: 'Fields go in the valley by the stream. Cattle kraals go on the grassland. Stone and gold come from the granite hills.',
  },
  mali: {
    name: 'Mariam',
    role: 'a rice farmer',
    awa: 'The Mali Empire, about 700 years ago, at the great bend of the Niger River. This is where griots like me come from!',
    guide: 'Welcome to our town on the Niger! When the river floods, our rice grows. Traders come from the desert in the north and the gold fields in the south.',
    koko: 'Rice fields go on the flat plain by the river: the flood waters them. Houses go on the mounds or the sand, above the flood.',
  },
  dogon: {
    name: 'Ogobara',
    role: 'a millet farmer',
    awa: 'The Dogon, at the Bandiagara cliff in Mali. The Dogon have lived here for about 600 years, and they still live here today.',
    guide: 'Welcome to our village at the foot of the cliff! The rains are short here, so we plan ahead and keep our millet safe.',
    koko: 'Homes and granaries go on the rocky slope at the foot of the cliff. Fields go on the sandy plain. Stone and rock pools are up on the plateau.',
  },
  zulu: {
    name: 'Nomvula',
    role: 'a farmer and beadworker',
    awa: 'The Zulu Kingdom, about 200 years ago, in the green hills of KwaZulu-Natal, in South Africa. Zulu people still live here today.',
    guide: 'Sawubona! Welcome to our homestead. Our cattle and our sorghum feed us, and our homes stand in a ring around the cattle kraal.',
    koko: 'Build a cattle kraal on the grassy hills first. Homes and grain pits go in a ring around it. Fields go in the river valley.',
  },
  maasai: {
    name: 'Lemayian',
    role: 'a young herder',
    awa: 'The Maasai, on the grasslands of Kenya and Tanzania. Maasai families have herded cattle here for hundreds of years, and many still do today.',
    guide: 'Welcome to our enkang! Our cattle give us milk, so we look after them, and we look after the grass they eat.',
    koko: 'Watch the grass meter at the top. Every cattle kraal eats grass, and if the grass runs out the cows give no milk. Water holes go beside the riverbed.',
  },
};

export const LINES = {
  milestoneReady: (name: string) => `Your town is ready to become a ${name}! First, answer my Story Questions.`,
  milestoneDone: (name: string) => `You are now a ${name}! New buildings are ready.`,
  wonderOpen: (name: string) => `Your city is strong enough to begin ${name}. People without other work will build it.`,
  goldenAge: (chapter: string, work: string) => `A Golden Age! ${chapter} will be remembered for ${work}. I will sing this story for years to come.`,
  nextOpen: (name: string) => `A new place is open on the map: ${name}.`,
  noWorkers: 'Some buildings have no workers. More houses bring more people.',
  welcomeBack: 'Welcome back! Your town is just as you left it.',
  jobsTip: 'Tip: tap a building that has workers to choose its job. "Work here first" gives it workers before the others. "Pause" sends its workers somewhere else, or to build the great work.',
  freeBuild: (chapter: string) => `Free Build in ${chapter}! Every building is open, and you have plenty of goods. There are no goals and no questions: build the town you imagine.`,
  tradeMapOpen: 'You have finished every chapter! A new page is open on the map of Africa: the Trade Map.',
};
