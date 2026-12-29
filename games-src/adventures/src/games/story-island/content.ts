import type { TaskKind } from './writing';

/**
 * The people, the screen's words and the shop, in one place, so the words
 * are easy to read over and change. The writing jobs are in `requests.ts`.
 * The names are drafts (the plan's choice 7). All people, places and words
 * are made for this game.
 */

export type CastId = 'nana' | 'gully' | 'tomas' | 'mele' | 'kenji' | 'jo' | 'zuri';

export const CAST: Record<CastId, { name: string; role: string; voice: number; where: string }> = {
  nana: { name: 'Nana Ife Adeyemi', role: 'Storyteller', voice: 196, where: 'at the lighthouse (north)' },
  gully: { name: 'Gully', role: 'Mail carrier (a pelican)', voice: 440, where: 'at the post office' },
  tomas: { name: 'Tomas Reyes', role: 'Baker', voice: 150, where: 'at the bakery (east, striped roof)' },
  mele: { name: 'Mele Tupou', role: 'Fisher', voice: 260, where: 'at the tide pools (east shore)' },
  kenji: { name: 'Kenji Mori', role: 'Inventor', voice: 300, where: 'at his workshop (north-east)' },
  jo: { name: 'Jo Okonkwo', role: 'Farmer and organizer', voice: 180, where: 'on Orchard Hill (west, over the bridge)' },
  zuri: { name: 'Zuri', role: 'Nana Ife\u2019s granddaughter', voice: 520, where: 'by the lighthouse' },
};

/** Names a player can pick (no typing anywhere in the game). */
export const PLAYER_NAMES = ['Ari', 'Bo', 'Cam', 'Dani', 'Eli', 'Fern', 'Gia', 'Jules', 'Kai', 'Lou', 'Max', 'Nia', 'Remy', 'Sol', 'Tay', 'Zee'];

/** Two word tiles make the island's name. */
export const ISLAND_WORDS: [string[], string[]] = [
  ['Maple', 'Sunny', 'Coral', 'Willow', 'Pebble', 'Honey', 'Breezy', 'Starfish'],
  ['Cove', 'Isle', 'Key', 'Bay', 'Reef', 'Haven'],
];

export const LEVELS: Array<{ id: 1 | 2 | 3; label: string; note: string }> = [
  { id: 1, label: 'Grade 2', note: 'Fewer blocks, shorter pieces' },
  { id: 2, label: 'Grades 3 and 4', note: 'More choices' },
  { id: 3, label: 'Grades 4 and 5', note: 'The trickiest choices' },
];

/** The island grows in four stages. */
export const STAGE_NAMES = ['Little Dock', 'Seaside Village', 'Harbor Town', 'Story Festival'];

/** What Nana Ife shows the first time a kind of writing comes up. */
export const MODELS: Record<TaskKind, { title: string; lines: string[]; example: Array<{ text: string; tag: string }> }> = {
  sentence: {
    title: 'How a sentence works',
    lines: ['A sentence has two main parts.', 'Who or what it is about, and what they do. Then you can add where and when.'],
    example: [
      { text: 'Gully', tag: 'who' },
      { text: 'carries the mail', tag: 'does' },
      { text: 'to every house', tag: 'where' },
      { text: 'each day', tag: 'when' },
      { text: '.', tag: 'end' },
    ],
  },
  steps: {
    title: 'How-to writing',
    lines: ['How-to writing puts the steps in the order you do them.', 'Time words like First, Next, Then and Finally help the reader keep their place.'],
    example: [
      { text: 'First,', tag: 'time' },
      { text: 'fill the watering can.', tag: 'step' },
      { text: 'Next,', tag: 'time' },
      { text: 'water the roots.', tag: 'step' },
      { text: 'Finally,', tag: 'time' },
      { text: 'put the can away.', tag: 'step' },
    ],
  },
  letter: {
    title: 'How a friendly letter works',
    lines: ['A friendly letter has parts: a greeting, the message, a closing and your name.', 'Pick words that fit the person who will read it.'],
    example: [
      { text: 'Dear Mele,', tag: 'greeting' },
      { text: 'Thank you for the fish.', tag: 'message' },
      { text: 'Your friend,', tag: 'closing' },
      { text: 'Gully', tag: 'name' },
    ],
  },
  join: {
    title: 'How to join sentences',
    lines: ['Two short sentences can become one smooth sentence.', 'Pick the joining word that fits: and adds, but shows a difference, so tells what happens next, because tells why.'],
    example: [
      { text: 'The sea is calm', tag: 'who' },
      { text: ', so', tag: 'join' },
      { text: 'the boats can sail', tag: 'does' },
      { text: '.', tag: 'end' },
    ],
  },
  paragraph: {
    title: 'How a paragraph works',
    lines: ['A paragraph is about one main idea.', 'It starts with a topic sentence, adds details about it, and ends with a closing sentence.'],
    example: [
      { text: 'Gardens need care.', tag: 'greeting' },
      { text: 'Plants need water.', tag: 'message' },
      { text: 'Weeds need pulling.', tag: 'message' },
      { text: 'A cared-for garden grows.', tag: 'closing' },
    ],
  },
  opinion: {
    title: 'How to give an opinion',
    lines: ['An opinion says what you think should happen.', 'Give reasons that support it, an example if you can, and end by saying it again.'],
    example: [
      { text: 'We should plant more trees.', tag: 'greeting' },
      { text: 'Trees give shade.', tag: 'message' },
      { text: 'Birds nest in them.', tag: 'message' },
      { text: 'Let\u2019s plant some!', tag: 'closing' },
    ],
  },
  describe: {
    title: 'How to describe',
    lines: ['Exact words help the reader picture something.', '"A big dog" could be any dog. "A shaggy dog as tall as a fence" is just one.'],
    example: [
      { text: 'The', tag: 'end' },
      { text: 'shaggy', tag: 'when' },
      { text: 'dog', tag: 'who' },
      { text: 'bounded', tag: 'does' },
      { text: 'home', tag: 'where' },
    ],
  },
  story: {
    title: 'How a story works',
    lines: ['A story has a character, a setting and a problem.', 'The beginning sets it up, the middle shows the problem, and the ending fixes it.'],
    example: [
      { text: 'character', tag: 'who' },
      { text: 'setting', tag: 'where' },
      { text: 'problem', tag: 'join' },
      { text: 'ending', tag: 'does' },
    ],
  },
};

/** Things to buy with sea glass at Gully's shop. Each has its own spot by your house. */
export const DECOR: Array<{ id: string; name: string; cost: number }> = [
  { id: 'flowers', name: 'Flower boxes', cost: 6 },
  { id: 'bench', name: 'A porch bench', cost: 8 },
  { id: 'lamp', name: 'A garden lamp', cost: 10 },
  { id: 'hammock', name: 'A hammock', cost: 14 },
  { id: 'birdbath', name: 'A bird bath', cost: 12 },
  { id: 'garden', name: 'A vegetable patch', cost: 16 },
  { id: 'chimes', name: 'Wind chimes', cost: 9 },
  { id: 'kite', name: 'A kite on a pole', cost: 18 },
];

export const LINES = {
  intro: (island: string) => [
    `Mail call! Oh, hello! You must be our new neighbor. Welcome to ${island}!`,
    'I\u2019m Gully. I carry the island\u2019s mail. I\u2019m also the island\u2019s best pelican. The only pelican, too.',
    'Here, neighbors trade help. And the help we need most is writing. Signs, recipes, letters, stories.',
    'Words that do a job for a reader. Come find me at the post office, by the big tree. I have your first job!',
  ],
  morning: (day: number, names: string[]) => [
    `Good morning! Day ${day} on the island, and the mail bag is full.`,
    `Today, ${names.join(', ')} could use your help. Go talk to them!`,
  ],
  dayDone: 'Every job is done for today! Head to the campfire by the lighthouse for the Story Circle.',
  circleOpen: (island: string, day: number) => `Welcome, neighbors, to the Story Circle on ${island}. Day ${day} is done.`,
  goodnight: 'Sleep well, little writer. Tomorrow the island has more jobs for you.',
  festival: (island: string) => [`Welcome, neighbors and visitors, to the Story Festival on ${island}!`, 'Tonight, each of us will read the best piece our new writer wrote for us.'],
  festivalEnd: [
    'Six days ago, our dock had no sign. Now look at us: a harbor town full of words.',
    'When we write for each other, the island grows. Thank you, little writer. Happy Story Festival!',
  ],
  idle: {
    gully: 'Mail is all delivered. Time for a snack. Pelicans love snacks.',
    tomas: 'Fresh rolls, all day long.',
    mele: 'The fish are shy today. They must be reading your signs.',
    nana: 'Every word you write makes the island a little warmer.',
    kenji: 'I\u2019m working on a machine that folds laundry. It mostly makes knots.',
    jo: 'The mangoes are ripening nicely this year.',
    zuri: 'Want to see me do a cartwheel? Almost!',
  } as Record<CastId, string>,
  bridgeClosed: 'The old bridge to Orchard Hill is broken. Someone will fix it soon.',
  shop: 'Gully\u2019s shop: trade your sea glass for things to make your house cozy.',
};

export const UI = {
  title: 'Story Island',
  subtitle: 'Write for your neighbors, and watch the island grow',
  keys: 'Walk: WASD or arrows, or click the ground. Talk or use: E. Turn the camera: Z and X, or drag. Journal: J. Mute: M. Settings: Esc.',
  journal: 'Writing Journal',
  desk: 'Writing Desk',
  glass: 'sea glass',
  action: {
    gully: 'Talk to Gully',
    tomas: 'Talk to Tomas',
    nana: 'Talk to Nana Ife',
    mele: 'Talk to Mele',
    kenji: 'Talk to Kenji',
    jo: 'Talk to Jo',
    zuri: 'Talk to Zuri',
    desk: 'Use the Writing Desk',
    shop: 'Visit Gully\u2019s shop',
    circle: 'Sit at the Story Circle',
    read: 'Read it',
  },
};
