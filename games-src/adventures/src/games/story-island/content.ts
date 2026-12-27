import type { LetterTask, SentenceTask, StepsTask } from './writing';

/**
 * Everything Story Island says, in one place, so the words are easy to read
 * over and change. The names are drafts (the plan's choice 7). All people,
 * places and words are made for this game.
 */

export type CastId = 'nana' | 'gully' | 'tomas' | 'mele';

export const CAST: Record<CastId, { name: string; role: string; voice: number }> = {
  nana: { name: 'Nana Ife Adeyemi', role: 'Storyteller', voice: 196 },
  gully: { name: 'Gully', role: 'Mail carrier (a pelican)', voice: 440 },
  tomas: { name: 'Tomas Reyes', role: 'Baker', voice: 150 },
  mele: { name: 'Mele Tupou', role: 'Fisher', voice: 260 },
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

export type TaskId = 'sign' | 'recipe' | 'note';

/** The dock sign for Gully: one sentence from word blocks. */
export const SIGN: SentenceTask = {
  kind: 'sentence',
  blocks: [
    { id: 'ferry', text: 'The ferry', job: 'who', count: 'one' },
    { id: 'boats', text: 'Boats', job: 'who', count: 'many', level: 2 },
    { id: 'visitors', text: 'Visitors', job: 'who', count: 'many', level: 3 },
    { id: 'stops', text: 'stops', job: 'does', count: 'one' },
    { id: 'stop', text: 'stop', job: 'does', count: 'many' },
    { id: 'comes', text: 'comes', job: 'does', count: 'one', level: 2 },
    { id: 'here', text: 'here', job: 'where' },
    { id: 'dock', text: 'at this dock', job: 'where', level: 2 },
    { id: 'morning', text: 'every morning', job: 'when' },
    { id: 'noon', text: 'at noon', job: 'when', level: 2 },
    { id: 'under', text: 'under the', job: 'extra', level: 2, why: '"Under the" needs more words, like "under the bridge". Take it out for now.' },
    { id: 'because', text: 'because', job: 'join', level: 3, why: '"Because" joins two ideas. This sign only has one idea, so take it out.' },
    { id: 'period', text: '.', job: 'end' },
    { id: 'bang', text: '!', job: 'end', level: 2 },
  ],
  ideas: {
    addDetail: 'Visitors want to know more. Can you add where the ferry stops, or when?',
    addWhere: 'Nice! Now add where, so visitors know which spot.',
    addWhen: 'Nice! Now add when, so visitors know what time to come.',
  },
};

/** Tomas's recipe card: steps in order, with time words. */
export const RECIPE: StepsTask = {
  kind: 'steps',
  steps: [
    { id: 'wash', text: 'Wash your hands.', after: [], whyAfter: 'Bakers wash their hands before they touch food.', level: 2 },
    { id: 'mix', text: 'Mix flour, water, salt and yeast in a bowl.', after: ['wash'], whyAfter: 'Hands first, then food!' },
    { id: 'knead', text: 'Knead the dough for five minutes.', after: ['mix'], whyAfter: 'There is no dough to knead until it is mixed.' },
    { id: 'rise', text: 'Let the dough rise for one hour.', after: ['knead'], whyAfter: 'Dough rises after it is kneaded, not before.' },
    { id: 'shape', text: 'Shape the dough into small rolls.', after: ['rise'], whyAfter: 'Let the dough rise before shaping it.', level: 3 },
    { id: 'bake', text: 'Bake the rolls until they are golden.', after: ['rise', 'shape'], whyAfter: 'Baking comes last. The dough has to be ready first.' },
  ],
  ideas: {
    addWords: 'The helpers might lose their place. Can you start each step with a time word, like First or Next?',
    mixWords: 'Some time words repeat. Try different ones, like Next, Then and After that, so the steps don\u2019t sound the same.',
  },
};

/** A thank-you note to Nana Ife: letter parts. */
export const NOTE: LetterTask = {
  kind: 'letter',
  greetings: [
    { id: 'dear', text: 'Dear Nana Ife,', fits: true, comma: true },
    { id: 'dearNo', text: 'Dear Nana Ife', fits: true, comma: false, level: 2 },
    { id: 'hey', text: 'Hey, lighthouse lady!', fits: false, why: 'That could sound rude to Nana. Pick a greeting you would use with a grown-up you respect.' },
    { id: 'whom', text: 'To whom it may concern,', fits: false, level: 3, why: 'That greeting is for someone you don\u2019t know. You know Nana!' },
  ],
  body: [
    { id: 'thanks', text: 'Thank you for the welcome basket.', kind: 'thanks' },
    { id: 'bread', text: 'The mango bread was still warm, and it was delicious.', kind: 'detail' },
    { id: 'shell', text: 'I put the pink shell from the basket on my windowsill.', kind: 'detail', level: 2 },
    { id: 'bike', text: 'My cousin has a red bike.', kind: 'offtopic', why: 'That sentence is about something else. Every sentence in a thank-you note is about the thank you.' },
    { id: 'ferry', text: 'The ferry ride was very long.', kind: 'offtopic', level: 2, why: 'The ferry has nothing to do with the basket. Keep the note about what you are thankful for.' },
  ],
  closings: [
    { id: 'neighbor', text: 'Your new neighbor,', fits: true, comma: true },
    { id: 'love', text: 'Love,', fits: true, comma: true, level: 2 },
    { id: 'neighborNo', text: 'Your new neighbor', fits: true, comma: false, level: 2 },
    { id: 'bye', text: 'Bye!!!', fits: false, why: '"Bye" works when you talk. A letter ends with something warmer, like "Your new neighbor,".' },
  ],
  bodyMax: 2,
  ideas: {
    commas: 'Letters have a comma after the greeting and after the closing. Can you find the ones with commas?',
    detail: 'Can you add a detail that shows Nana you really liked the basket?',
  },
};

export const TASKS = { sign: SIGN, recipe: RECIPE, note: NOTE } as const;

/** The request card each neighbor gives. */
export const REQUESTS: Record<TaskId, { title: string; from: CastId; reader: string; job: string; deliverTo: CastId }> = {
  sign: { title: 'A sign for the dock', from: 'gully', reader: 'Visitors stepping off the boat', job: 'Tell them when the ferry stops here.', deliverTo: 'gully' },
  recipe: { title: 'A recipe card for sunrise rolls', from: 'tomas', reader: 'Tomas\u2019s helpers, while they bake', job: 'Put the steps in order so nobody gets lost.', deliverTo: 'tomas' },
  note: { title: 'A thank-you note for Nana Ife', from: 'gully', reader: 'Nana Ife', job: 'Thank her for the welcome basket.', deliverTo: 'nana' },
};

/** What Nana Ife shows the first time a kind of writing comes up. */
export const MODELS: Record<TaskId, { title: string; lines: string[]; example: Array<{ text: string; tag: string }> }> = {
  sign: {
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
  recipe: {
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
  note: {
    title: 'How a friendly letter works',
    lines: ['A friendly letter has parts: a greeting, the message, a closing and your name.', 'Pick words that fit the person who will read it.'],
    example: [
      { text: 'Dear Mele,', tag: 'greeting' },
      { text: 'Thank you for the fish.', tag: 'message' },
      { text: 'Your friend,', tag: 'closing' },
      { text: 'Gully', tag: 'name' },
    ],
  },
};

export const LINES = {
  intro: (island: string) => [
    `Mail call! Oh, hello! You must be our new neighbor. Welcome to ${island}!`,
    'I\u2019m Gully. I carry the island\u2019s mail. I\u2019m also the island\u2019s best pelican. The only pelican, too.',
    'Here, neighbors trade help. And the help we need most is writing. Signs, recipes, letters, stories.',
    'Words that do a job for a reader. Come find me at the post office, by the big tree. I have your first job!',
  ],
  signAsk: [
    'Boats bring visitors to this dock every day. But there is no sign to tell them anything!',
    'Can you write the dock sign? Visitors read it as they step off the boat. Tell them when the ferry stops here.',
    'The Writing Desk is under the big tree. Write it there, then bring it back to me.',
  ],
  signRemind: 'The Writing Desk is under the big tree, just up the path.',
  signThanks: (text: string) => [`"${text}" Ha! Clear as a sunny sky. Let\u2019s put it up!`],
  afterSign: ['Tomas the baker was asking for you. His bakery is on the east side, with the striped roof.'],
  tomasAsk: [
    'Morning! I\u2019m Tomas. I bake sunrise rolls, and today I open my bakery window!',
    'But my helpers keep mixing up the steps. Last week someone baked the flour before adding water. Crunchy!',
    'Will you write a recipe card with the steps in order? My helpers read it while they work.',
  ],
  tomasRemind: 'The card goes on my wall when it\u2019s done. The Writing Desk is under the big tree.',
  tomasThanks: ['Look at that! Even my sleepiest helper can follow this.', 'The window is open, and here comes the smell. Take a warm roll!'],
  noteAsk: [
    'Psst! Nana Ife left a welcome basket on your porch this morning. Mango bread and a pink shell!',
    'A thank-you note would make her day. She lives in the lighthouse on the hill, to the north.',
  ],
  nanaHello: ['Hello, little writer. I hear the dock has a sign now. Words that do a job! Come back when you have something for me.'],
  nanaThanks: (lines: string[]) => [...lines.map((l) => `"${l}"`), 'Oh, my heart. I\u2019ll pin this right by my window.', 'Come down to the campfire when the sun sets. Tonight is the Story Circle.'],
  circle: (island: string, sign: string) => [
    `Welcome, neighbors, to the first Story Circle with our new writer on ${island}.`,
    `Today our dock got a sign. It says: "${sign}" Now no visitor will be lost.`,
    'Tomas\u2019s helpers can bake without a single crunchy mistake. And I got a note that warmed my old heart.',
    'That is the secret of this island. When we write for each other, the island grows.',
  ],
  mele: ['I\u2019m Mele. I fish off these rocks. My brother lives on the mainland, and I miss him.', 'I\u2019ll have letters for you to help with soon!'],
  meleLater: 'The fish are shy today. They must be reading your sign.',
  gullyIdle: ['Mail is all delivered. Time for a snack. Pelicans love snacks.'],
};

export const UI = {
  title: 'Story Island',
  subtitle: 'The Welcome Dock test area',
  keys: 'Walk: WASD or arrows, or click the ground. Talk or use: E. Turn the camera: Z and X, or drag. Journal: J. Mute: M.',
  journal: 'Writing Journal',
  desk: 'Writing Desk',
  glass: 'sea glass',
  objective: {
    meet: 'Talk to Gully at the post office.',
    writeSign: 'Write the dock sign at the Writing Desk under the big tree.',
    deliverSign: 'Bring the sign to Gully.',
    meetTomas: 'Visit Tomas at the bakery (east, striped roof).',
    writeRecipe: 'Write Tomas\u2019s recipe card at the Writing Desk.',
    deliverRecipe: 'Bring the recipe card to Tomas.',
    writeNote: 'Write a thank-you note to Nana Ife at the Writing Desk.',
    deliverNote: 'Bring the note to Nana Ife at the lighthouse (north).',
    circle: 'Go to the campfire for the Story Circle.',
    done: 'The test area is done. Walk around as long as you like!',
  },
  action: {
    gully: 'Talk to Gully',
    tomas: 'Talk to Tomas',
    nana: 'Talk to Nana Ife',
    mele: 'Talk to Mele',
    desk: 'Use the Writing Desk',
    sign: 'Read the sign',
    circle: 'Sit at the Story Circle',
  },
};
