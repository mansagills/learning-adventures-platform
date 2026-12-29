import type { CastId } from './content';
import type { AnyTask, DescribeTask, JoinTask, LetterTask, OpinionTask, ParagraphTask, SentenceTask, StepsTask, StoryTask } from './writing';

/**
 * Every writing job on the island, day by day. A job comes from one
 * neighbor (talk to them to take it on), is written at the Writing Desk and
 * goes to one neighbor. Each finished job changes something you can see on
 * the island (`change`, which `scene.ts` knows how to show).
 *
 * The words are all made for this game. The names are drafts (the plan's
 * choice 7).
 */

export type RequestId =
  | 'sign'
  | 'recipe'
  | 'note'
  | 'tideSign'
  | 'menu'
  | 'brother'
  | 'welcome'
  | 'mailboat'
  | 'castle'
  | 'playground'
  | 'windmill'
  | 'goat'
  | 'bedtime'
  | 'shell'
  | 'history'
  | 'program'
  | 'cheer'
  | 'festival';

export interface RequestDef {
  id: RequestId;
  day: number;
  title: string;
  /** Who asks (talk to them to take the job on). */
  from: CastId;
  /** Who the finished piece goes to. */
  deliverTo: CastId;
  reader: string;
  job: string;
  task: AnyTask;
  ask: string[];
  remind: string;
  /** Said when the piece is delivered, before it is read out. */
  thanks: string;
  /** Said after it is read and the island changes. */
  after?: string[];
}

// ── Day 1: the Welcome Dock ───────────────────────────────────────────────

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

// ── Day 2: the Tide Pools ─────────────────────────────────────────────────

const TIDE_SIGN: SentenceTask = {
  kind: 'sentence',
  blocks: [
    { id: 'crabs', text: 'Little crabs', job: 'who', count: 'many' },
    { id: 'crab', text: 'A shy crab', job: 'who', count: 'one', level: 2 },
    { id: 'starfish', text: 'Starfish', job: 'who', count: 'many', level: 3 },
    { id: 'hide', text: 'hide', job: 'does', count: 'many' },
    { id: 'hides', text: 'hides', job: 'does', count: 'one' },
    { id: 'sleeps', text: 'sleeps', job: 'does', count: 'one', level: 3 },
    { id: 'rocks', text: 'under the rocks', job: 'where' },
    { id: 'pools', text: 'in the pools', job: 'where', level: 2 },
    { id: 'low', text: 'at low tide', job: 'when' },
    { id: 'day', text: 'during the day', job: 'when', level: 2 },
    { id: 'and', text: 'and', job: 'join', level: 2, why: '"And" joins two ideas. This sign has one idea, so take it out.' },
    { id: 'very', text: 'very', job: 'extra', level: 3, why: '"Very" needs a word after it, like "very small". Take it out for now.' },
    { id: 'period', text: '.', job: 'end' },
    { id: 'bang', text: '!', job: 'end', level: 2 },
  ],
  ideas: {
    addDetail: 'Visitors will walk on the rocks. Can you tell them where the crabs hide, or when?',
    addWhere: 'Good! Now add where, so visitors know where to look and step softly.',
    addWhen: 'Good! Now add when, so visitors know the best time to look.',
  },
};

const MENU: JoinTask = {
  kind: 'join',
  lefts: [
    { id: 'warm', text: 'Our rolls are warm' },
    { id: 'early', text: 'We open early' },
    { id: 'gone', text: 'Mango bread sells out fast', level: 2 },
    { id: 'tea', text: 'Our tea is sweet', level: 3 },
  ],
  rights: [
    { id: 'soft', text: 'They are soft inside', after: 'they are soft inside' },
    { id: 'fishers', text: 'The fishers can eat before work', after: 'the fishers can eat before work' },
    { id: 'come', text: 'You should come in the morning', after: 'you should come in the morning', level: 2 },
    { id: 'honey', text: 'We make it with island honey', after: 'we make it with island honey', level: 3 },
    { id: 'closed', text: 'We close on rainy days', after: 'we close on rainy days', level: 2 },
  ],
  fits: {
    'warm|soft': ['and'],
    'early|fishers': ['so'],
    'early|closed': ['but'],
    'gone|come': ['so'],
    'tea|honey': ['because'],
    'warm|closed': ['but'],
  },
  lines: 2,
  ideas: {
    more: 'The menu board has room for one more. Can you join two more ideas?',
    mix: 'Both sentences use the same joining word. Try a different one so the menu doesn\u2019t sound the same twice.',
  },
};

const BROTHER: LetterTask = {
  kind: 'letter',
  greetings: [
    { id: 'dear', text: 'Dear Tevita,', fits: true, comma: true },
    { id: 'dearNo', text: 'Dear Tevita', fits: true, comma: false, level: 2 },
    { id: 'sir', text: 'Dear Sir or Madam,', fits: false, level: 2, why: 'That is for someone you don\u2019t know. Tevita is Mele\u2019s brother!' },
    { id: 'yo', text: 'Yo!', fits: false, why: 'Mele wants a real letter, with a greeting like "Dear Tevita,".' },
  ],
  body: [
    { id: 'miss', text: 'I miss you, and the island misses you too.', kind: 'news' },
    { id: 'fish', text: 'Yesterday I caught a silver fish as long as my arm.', kind: 'detail' },
    { id: 'visit', text: 'Will you visit us for the Story Festival?', kind: 'question' },
    { id: 'pools', text: 'The tide pools have a new sign now.', kind: 'detail', level: 2 },
    { id: 'math', text: 'Seven plus eight is fifteen.', kind: 'offtopic', why: 'That is true, but it isn\u2019t news for Tevita. Keep the letter about life on the island.' },
    { id: 'ferry', text: 'Ferries are boats.', kind: 'offtopic', level: 2, why: 'Tevita knows that already! Tell him something new.' },
  ],
  closings: [
    { id: 'love', text: 'Love,', fits: true, comma: true },
    { id: 'hugs', text: 'Big hugs,', fits: true, comma: true, level: 2 },
    { id: 'loveNo', text: 'Love', fits: true, comma: false, level: 2 },
    { id: 'end', text: 'The end.', fits: false, why: '"The end" closes a story, not a letter. Pick a closing that sends love.' },
  ],
  bodyMax: 3,
  needs: 'news',
  bestNeeds: ['detail', 'question'],
  signer: 'Mele',
  ideas: {
    commas: 'Remember the commas after the greeting and the closing.',
    detail: 'A letter is more fun to read with a detail, and a question gets the reader to write back. Can you add both?',
  },
};

// ── Day 3: a new neighbor ─────────────────────────────────────────────────

const WELCOME: LetterTask = {
  kind: 'letter',
  greetings: [
    { id: 'dear', text: 'Dear Kenji,', fits: true, comma: true },
    { id: 'dearNo', text: 'Dear Kenji', fits: true, comma: false, level: 2 },
    { id: 'whom', text: 'To whom it may concern,', fits: false, why: 'That sounds like a letter to a company. A welcome letter is friendly.' },
  ],
  body: [
    { id: 'welcome', text: 'Welcome to the island!', kind: 'news' },
    { id: 'rolls', text: 'Tomas bakes warm rolls every morning on the east side.', kind: 'detail' },
    { id: 'help', text: 'Can I help you carry your boxes?', kind: 'question' },
    { id: 'circle', text: 'Every evening we share stories at the campfire.', kind: 'detail', level: 2 },
    { id: 'rain', text: 'Rain is made of water.', kind: 'offtopic', why: 'That is true, but it doesn\u2019t help Kenji feel welcome.' },
    { id: 'boring', text: 'This island is a little boring.', kind: 'offtopic', level: 2, why: 'That wouldn\u2019t make Kenji feel welcome! Pick sentences that make him glad he came.' },
  ],
  closings: [
    { id: 'friend', text: 'Your new friend,', fits: true, comma: true },
    { id: 'friendNo', text: 'Your new friend', fits: true, comma: false, level: 2 },
    { id: 'sincerely', text: 'Sincerely,', fits: true, comma: true, level: 3 },
    { id: 'whatever', text: 'Whatever,', fits: false, why: '"Whatever" sounds like you don\u2019t care. Pick a friendly closing.' },
  ],
  bodyMax: 3,
  needs: 'news',
  bestNeeds: ['detail', 'question'],
  ideas: {
    commas: 'Remember the commas after the greeting and the closing.',
    detail: 'Can you tell Kenji something about the island, and ask him a question?',
  },
};

const MAILBOAT: JoinTask = {
  kind: 'join',
  lefts: [
    { id: 'monday', text: 'The mail boat comes on Monday' },
    { id: 'heavy', text: 'Big boxes are heavy' },
    { id: 'storm', text: 'There may be a storm', level: 2 },
    { id: 'late', text: 'Gully is never late', level: 3 },
  ],
  rights: [
    { id: 'thursday', text: 'It comes on Thursday too', after: 'it comes on Thursday too' },
    { id: 'wagon', text: 'Gully brings them in a wagon', after: 'Gully brings them in a wagon' },
    { id: 'wait', text: 'The boat will wait one day', after: 'the boat will wait one day', level: 2 },
    { id: 'wings', text: 'He has very fast wings', after: 'he has very fast wings', level: 3 },
    { id: 'sunday', text: 'It never comes on Sunday', after: 'it never comes on Sunday', level: 2 },
  ],
  fits: {
    'monday|thursday': ['and'],
    'heavy|wagon': ['so'],
    'monday|sunday': ['but'],
    'storm|wait': ['so'],
    'late|wings': ['because'],
  },
  lines: 2,
  ideas: {
    more: 'There\u2019s room for one more line on the notice. Can you join two more ideas?',
    mix: 'Both lines use the same joining word. Try a different one.',
  },
};

const CASTLE: StepsTask = {
  kind: 'steps',
  steps: [
    { id: 'spot', text: 'Find a spot where the sand is damp.', after: [], whyAfter: 'You need a spot before you can dig.' },
    { id: 'pile', text: 'Pile up the damp sand into a hill.', after: ['spot'], whyAfter: 'First find your spot, then pile the sand there.' },
    { id: 'pat', text: 'Pat the hill until it is hard.', after: ['pile'], whyAfter: 'You can\u2019t pat a hill that isn\u2019t there yet.' },
    { id: 'towers', text: 'Carve towers out of the hill.', after: ['pat'], whyAfter: 'Soft sand falls apart. Pat it hard before you carve.', level: 2 },
    { id: 'moat', text: 'Dig a moat around the castle.', after: ['pat', 'towers'], whyAfter: 'Dig the moat once the castle is shaped.', level: 3 },
    { id: 'shells', text: 'Press shells into the walls.', after: ['pat', 'towers', 'moat'], whyAfter: 'Shells go on last, as decoration.' },
  ],
  ideas: {
    addWords: 'Zuri is just learning to read. Time words like First and Next help her keep her place.',
    mixWords: 'Try different time words for the middle steps, so they don\u2019t all sound the same.',
  },
};

// ── Day 4: Orchard Hill ───────────────────────────────────────────────────

const PLAYGROUND: OpinionTask = {
  kind: 'opinion',
  opinions: [
    { id: 'should', text: 'We should build a playground on Orchard Hill.', fits: true },
    { id: 'fact', text: 'Orchard Hill has twelve mango trees.', fits: false, why: 'That is a fact. An opinion tells what you think should happen.' },
    { id: 'ask', text: 'Do you like swings?', fits: false, level: 2, why: 'That is a question. The notice needs to say what you think.' },
  ],
  reasons: [
    { id: 'kids', text: 'Kids on the island need a safe place to play.', kind: 'detail' },
    { id: 'shade', text: 'The mango trees give lots of shade on hot days.', kind: 'detail' },
    { id: 'friends', text: 'A playground helps neighbors meet, and Zuri could make friends there.', kind: 'example' },
    { id: 'goat', text: 'Jo\u2019s goat is named Pepper.', kind: 'offtopic', why: 'That is true, but it doesn\u2019t give a reason for a playground.' },
    { id: 'cost', text: 'It would not cost much. For example, Kenji has spare wood from his workshop.', kind: 'example', level: 2 },
    { id: 'blue', text: 'Blue is a nice color.', kind: 'offtopic', level: 2, why: 'That doesn\u2019t help anyone agree with you.' },
  ],
  closings: [
    { id: 'please', text: 'Please vote yes for the playground!', fits: true },
    { id: 'happy', text: 'A playground would make the whole island happier.', fits: true, level: 2 },
    { id: 'lunch', text: 'I had soup for lunch.', fits: false, why: 'That doesn\u2019t end the notice. End by saying your opinion again.' },
  ],
  ideas: {
    closing: 'Can you end with a closing that asks people to agree?',
    example: 'Can you add a reason with an example, to show what you mean?',
  },
};

const WINDMILL: ParagraphTask = {
  kind: 'paragraph',
  topics: [
    { id: 'topic', text: 'My windmill pumps water up to the orchard.', fits: true },
    { id: 'name', text: 'My name is Kenji.', fits: false, why: 'That is about Kenji, not about the windmill. Pick the sentence that sums up the whole paragraph.' },
    { id: 'wood', text: 'The blades are made of wood.', fits: false, level: 2, why: 'That is one detail. A topic sentence tells the main idea of the whole paragraph.' },
  ],
  details: [
    { id: 'wind', text: 'When the wind blows, the blades spin around.', kind: 'detail' },
    { id: 'pump', text: 'The spinning turns a pump that pulls water from the well.', kind: 'detail' },
    { id: 'pipe', text: 'A long pipe carries the water up the hill to the trees.', kind: 'detail' },
    { id: 'cat', text: 'I have a cat named Bolt.', kind: 'offtopic', why: 'Bolt is lovely, but this paragraph is about the windmill.' },
    { id: 'pizza', text: 'Pizza is my favorite food.', kind: 'offtopic', level: 2, why: 'That is about something else. Every detail is about how the windmill works.' },
  ],
  closings: [
    { id: 'close', text: 'Thanks to the wind, the orchard never goes thirsty.', fits: true },
    { id: 'close2', text: 'That is how a little wind waters a whole hill.', fits: true, level: 2 },
    { id: 'bye', text: 'Goodbye!', fits: false, why: 'A paragraph doesn\u2019t say goodbye. A closing sums up the main idea.' },
  ],
  ideas: {
    closing: 'Can you add a closing sentence that sums up the main idea?',
    more: 'Can you add one more detail, so the reader really understands?',
  },
};

const GOAT: DescribeTask = {
  kind: 'describe',
  template: ['LOST: a {size} goat with {fur} fur.', 'She has a {mark} on her nose and she {sound} when she is hungry.'],
  slots: [
    {
      key: 'size',
      label: 'Size',
      options: [
        { id: 'small', text: 'small', kind: 'plain' },
        { id: 'tiny', text: 'knee-high', kind: 'detail' },
        { id: 'tall', text: 'skyscraper-tall', kind: 'offtopic', why: 'No goat is as tall as a skyscraper! People would look for the wrong goat.' },
      ],
    },
    {
      key: 'fur',
      label: 'Fur',
      options: [
        { id: 'nice', text: 'nice', kind: 'plain' },
        { id: 'fluffy', text: 'fluffy gray', kind: 'detail' },
        { id: 'wet', text: 'invisible', kind: 'offtopic', level: 2, why: 'If her fur were invisible, nobody could find her. Pick a word that helps people spot her.' },
      ],
    },
    {
      key: 'mark',
      label: 'Mark',
      options: [
        { id: 'spot', text: 'spot', kind: 'plain' },
        { id: 'star', text: 'white star-shaped patch', kind: 'detail' },
      ],
    },
    {
      key: 'sound',
      label: 'Sound',
      options: [
        { id: 'makes', text: 'makes a noise', kind: 'plain' },
        { id: 'bleats', text: 'bleats loudly', kind: 'detail' },
        { id: 'sings', text: 'sings opera', kind: 'offtopic', level: 3, why: 'That would be a funny goat, but Jo needs the poster to be true.' },
      ],
    },
  ],
  ideas: {
    some: 'Words like "small" and "nice" fit lots of goats. Can you pick exact words that fit only Pepper?',
    all: 'Some words are still plain. Swap them for exact words, so anyone could spot Pepper.',
  },
};

// ── Day 5: stories and shells ─────────────────────────────────────────────

const BEDTIME: StoryTask = {
  kind: 'story',
  characters: [
    { id: 'crab', text: 'A shy crab', phrase: 'a shy crab named Pip', name: 'Pip' },
    { id: 'gull', text: 'A brave seagull', phrase: 'a brave seagull named Skye', name: 'Skye' },
    { id: 'turtle', text: 'A sleepy turtle', phrase: 'a sleepy turtle named Moss', name: 'Moss', level: 2 },
  ],
  settings: [
    { id: 'pool', text: 'A tide pool', phrase: 'in a tide pool' },
    { id: 'hill', text: 'Orchard Hill', phrase: 'on Orchard Hill' },
    { id: 'cave', text: 'A sea cave', phrase: 'in a sea cave', level: 2 },
  ],
  problems: [
    { id: 'lost', text: 'Lost the way home', phrase: 'lost the way home' },
    { id: 'storm', text: 'A storm is coming', phrase: 'a storm was coming' },
  ],
  beginnings: [
    { id: 'once', text: 'Once there was {C} who lived {S}.' },
    { id: 'night', text: 'One windy night, {C} was playing {S}.', strong: true },
    { id: 'morning', text: 'Early one golden morning, {C} woke up {S}.', strong: true, level: 2 },
  ],
  middles: [
    { id: 'lostM', text: 'Then the fog rolled in, and {N} lost the way home.', problem: 'lost' },
    { id: 'stormM', text: 'Then dark clouds filled the sky, and a storm was coming.', problem: 'storm' },
  ],
  dialogue: [
    { id: 'help', text: '"I can\u2019t find my way!" cried {N}.', problem: 'lost' },
    { id: 'hide', text: '"We need to find shelter, fast!" said a friend.', problem: 'storm' },
    { id: 'brave', text: '"I can do this," said {N}, standing tall.', level: 2 },
  ],
  endings: [
    { id: 'light', text: 'Then the lighthouse beam swept over the water and showed the way home. Everyone slept safe and sound.', problem: 'lost', solves: true },
    { id: 'shelter', text: 'They hid under a big rock until the storm passed, and in the morning the sun came out.', problem: 'storm', solves: true },
    { id: 'pizza', text: 'Then they ate pizza. The end.', why: 'That ending doesn\u2019t fix the problem.' },
  ],
  ideas: {
    dialogue: 'Stories come alive when characters talk. Can you add something a character says?',
    beginning: 'Can you pick a beginning that tells when it happens, so Zuri can picture it?',
  },
};

const SHELL: DescribeTask = {
  kind: 'describe',
  template: ['This shell is {shape}, like a tiny {like}.', 'It feels {feel}, and when I hold it to my ear, it sounds like {sound}.'],
  slots: [
    {
      key: 'shape',
      label: 'Shape',
      options: [
        { id: 'round', text: 'round', kind: 'plain' },
        { id: 'curly', text: 'curled up tight', kind: 'detail' },
        { id: 'square', text: 'perfectly square', kind: 'offtopic', level: 2, why: 'Look at the shell again. It isn\u2019t square at all!' },
      ],
    },
    {
      key: 'like',
      label: 'Looks like',
      options: [
        { id: 'thing', text: 'thing', kind: 'plain' },
        { id: 'stairs', text: 'spiral staircase', kind: 'detail' },
      ],
    },
    {
      key: 'feel',
      label: 'Feels',
      options: [
        { id: 'okay', text: 'okay', kind: 'plain' },
        { id: 'smooth', text: 'cool and smooth', kind: 'detail' },
        { id: 'loud', text: 'loud', kind: 'offtopic', why: '"Loud" is about sound, not touch. Pick a word for how it feels.' },
      ],
    },
    {
      key: 'sound',
      label: 'Sounds like',
      options: [
        { id: 'stuff', text: 'stuff', kind: 'plain' },
        { id: 'waves', text: 'faraway waves', kind: 'detail' },
      ],
    },
  ],
  ideas: {
    some: 'Mele wants people to see the shell without looking. Can you pick words that paint a picture?',
    all: 'A few words are still plain. Swap them for exact words.',
  },
};

const HISTORY: ParagraphTask = {
  kind: 'paragraph',
  topics: [
    { id: 'topic', text: 'Our lighthouse has kept boats safe for one hundred years.', fits: true },
    { id: 'tall', text: 'The lighthouse is tall.', fits: false, why: 'That is one detail. The topic sentence tells the main idea: what the lighthouse has done for the island.' },
    { id: 'tea', text: 'Nana Ife likes mint tea.', fits: false, level: 2, why: 'True, but the paragraph is about the lighthouse.' },
  ],
  details: [
    { id: 'built', text: 'Fishers built it after a ship hit the rocks in a storm.', kind: 'detail' },
    { id: 'lamp', text: 'Every night, its lamp turns so ships can see the shore.', kind: 'detail' },
    { id: 'keepers', text: 'Nana Ife\u2019s grandmother was the first keeper of the light.', kind: 'detail' },
    { id: 'shoes', text: 'Shoes come in many sizes.', kind: 'offtopic', why: 'That is about something else. Every detail is about the lighthouse.' },
    { id: 'zuri', text: 'Zuri\u2019s favorite color is green.', kind: 'offtopic', level: 2, why: 'That is about Zuri, not the lighthouse.' },
  ],
  closings: [
    { id: 'close', text: 'For one hundred years, the light has helped everyone get home.', fits: true },
    { id: 'close2', text: 'That is why the lighthouse is the heart of the island.', fits: true, level: 2 },
    { id: 'what', text: 'What time is it?', fits: false, why: 'A question doesn\u2019t sum up the paragraph. Pick a closing that tells the main idea again.' },
  ],
  ideas: {
    closing: 'Can you add a closing sentence that sums it all up?',
    more: 'Can you add one more detail about the lighthouse?',
  },
};

// ── Day 6: the Story Festival ─────────────────────────────────────────────

const PROGRAM: StepsTask = {
  kind: 'steps',
  steps: [
    { id: 'arrive', text: 'Visitors arrive on the ferry and get a lantern.', after: [], whyAfter: 'The visitors have to arrive before anything else can happen.' },
    { id: 'feast', text: 'Everyone shares rolls and mango bread at the bakery.', after: ['arrive'], whyAfter: 'The visitors can\u2019t eat until they arrive.' },
    { id: 'walk', text: 'The lantern walk goes up the hill.', after: ['feast'], whyAfter: 'The walk comes after the feast.', level: 2 },
    { id: 'stories', text: 'Neighbors read their best writing at the lighthouse.', after: ['arrive', 'walk'], whyAfter: 'The stories happen at the lighthouse, after everyone walks up the hill.' },
    { id: 'fireworks', text: 'Fireworks light up the sky over the harbor.', after: ['stories'], whyAfter: 'The fireworks are the grand finale, so they come last.' },
  ],
  ideas: {
    addWords: 'Visitors will read this program as they go. Time words help them follow along.',
    mixWords: 'Try different time words for the middle steps.',
  },
};

const CHEER: OpinionTask = {
  kind: 'opinion',
  opinions: [
    { id: 'come', text: 'Everyone should come to the Story Festival tonight!', fits: true },
    { id: 'when', text: 'The Story Festival is tonight.', fits: false, why: 'That is a fact. Say what you think people should do.' },
    { id: 'q', text: 'What is a festival?', fits: false, level: 2, why: 'That is a question. The notice needs your opinion.' },
  ],
  reasons: [
    { id: 'hear', text: 'You will hear stories written by your neighbors.', kind: 'detail' },
    { id: 'food', text: 'There will be warm rolls and mango bread.', kind: 'detail' },
    { id: 'lanterns', text: 'The lantern walk is beautiful. For example, a hundred lights glow on the hill.', kind: 'example' },
    { id: 'socks', text: 'Socks keep your feet warm.', kind: 'offtopic', why: 'That doesn\u2019t give anyone a reason to come to the festival.' },
    { id: 'tired', text: 'Some people go to bed early.', kind: 'offtopic', level: 2, why: 'That is a reason not to come! Pick reasons that support your opinion.' },
  ],
  closings: [
    { id: 'see', text: 'See you at the lighthouse tonight!', fits: true },
    { id: 'miss', text: 'It is the one night of the year you won\u2019t want to miss.', fits: true, level: 2 },
    { id: 'pencil', text: 'I need a pencil.', fits: false, why: 'That doesn\u2019t end the notice. Say your opinion again in new words.' },
  ],
  ideas: {
    closing: 'End with a closing that invites people to come.',
    example: 'Add a reason with an example, so people can picture the fun.',
  },
};

const FESTIVAL: StoryTask = {
  kind: 'story',
  characters: [
    { id: 'pelican', text: 'A clumsy pelican', phrase: 'a clumsy pelican', name: 'the pelican' },
    { id: 'baker', text: 'A busy baker', phrase: 'a busy baker', name: 'the baker' },
    { id: 'kid', text: 'A new kid on the island', phrase: 'a new kid on the island', name: 'the new kid' },
  ],
  settings: [
    { id: 'dock', text: 'The dock', phrase: 'at the dock' },
    { id: 'bakery', text: 'The bakery', phrase: 'at the bakery' },
    { id: 'light', text: 'The lighthouse', phrase: 'at the lighthouse', level: 2 },
  ],
  problems: [
    { id: 'quiet', text: 'Nobody knew how to talk to each other', phrase: 'nobody knew how to talk to each other' },
    { id: 'wind', text: 'The wind blew the lanterns away', phrase: 'the wind blew the lanterns away' },
  ],
  beginnings: [
    { id: 'once', text: 'Once there was {C} {S}.' },
    { id: 'eve', text: 'On the night of the very first festival, {C} waited {S}.', strong: true },
    { id: 'long', text: 'A long time ago, before there were any signs on the island, {C} lived {S}.', strong: true, level: 2 },
  ],
  middles: [
    { id: 'quietM', text: 'But nobody knew how to talk to each other, so the island was quiet and lonely.', problem: 'quiet' },
    { id: 'windM', text: 'But just as the party began, a big gust blew the lanterns away.', problem: 'wind' },
  ],
  dialogue: [
    { id: 'write', text: '"Let\u2019s write to each other!" said {N}.', problem: 'quiet' },
    { id: 'catch', text: '"Quick, grab the strings!" shouted {N}.', problem: 'wind' },
    { id: 'together', text: '"We can fix this together," said {N}.', level: 2 },
  ],
  endings: [
    { id: 'letters', text: 'So everyone wrote signs, notes and stories, and soon the whole island was full of friends.', problem: 'quiet', solves: true },
    { id: 'catchE', text: 'Everyone held hands in a long line and caught every lantern, and the festival glowed all night.', problem: 'wind', solves: true },
    { id: 'sleep', text: 'Then everyone went to sleep.', why: 'That ending doesn\u2019t fix the problem.' },
  ],
  ideas: {
    dialogue: 'Add something a character says. It makes the story feel alive at the festival.',
    beginning: 'Pick a beginning that tells when the story happens.',
  },
};

// ── The jobs ──────────────────────────────────────────────────────────────

export const REQUESTS: RequestDef[] = [
  {
    id: 'sign',
    day: 1,
    title: 'A sign for the dock',
    from: 'gully',
    deliverTo: 'gully',
    reader: 'Visitors stepping off the boat',
    job: 'Tell them when the ferry stops here.',
    task: SIGN,
    ask: ['Boats bring visitors to this dock every day. But there is no sign to tell them anything!', 'Can you write the dock sign? Visitors read it as they step off the boat. Tell them when the ferry stops here.', 'The Writing Desk is under the big tree. Write it there, then bring it back to me.'],
    remind: 'The Writing Desk is under the big tree, just up the path.',
    thanks: 'Clear as a sunny sky. Let\u2019s put it up!',
    after: ['Tomas the baker was asking for you. His bakery is on the east side, with the striped roof.'],
  },
  {
    id: 'recipe',
    day: 1,
    title: 'A recipe card for sunrise rolls',
    from: 'tomas',
    deliverTo: 'tomas',
    reader: 'Tomas\u2019s helpers, while they bake',
    job: 'Put the steps in order so nobody gets lost.',
    task: RECIPE,
    ask: ['Morning! I\u2019m Tomas. I bake sunrise rolls, and today I open my bakery window!', 'But my helpers keep mixing up the steps. Last week someone baked the flour before adding water. Crunchy!', 'Will you write a recipe card with the steps in order? My helpers read it while they work.'],
    remind: 'The card goes on my wall when it\u2019s done. The Writing Desk is under the big tree.',
    thanks: 'Look at that! Even my sleepiest helper can follow this. The window is open. Take a warm roll!',
  },
  {
    id: 'note',
    day: 1,
    title: 'A thank-you note for Nana Ife',
    from: 'gully',
    deliverTo: 'nana',
    reader: 'Nana Ife',
    job: 'Thank her for the welcome basket.',
    task: NOTE,
    ask: ['Psst! Nana Ife left a welcome basket on your porch. Mango bread and a pink shell!', 'A thank-you note would make her day. She lives in the lighthouse on the hill, to the north.'],
    remind: 'Nana Ife lives in the lighthouse to the north. Write the note at the Writing Desk first.',
    thanks: 'Oh, my heart. I\u2019ll pin this right by my door.',
  },
  {
    id: 'tideSign',
    day: 2,
    title: 'A sign for the tide pools',
    from: 'mele',
    deliverTo: 'mele',
    reader: 'Visitors walking on the wet rocks',
    job: 'Tell them where the little crabs hide, so they step softly.',
    task: TIDE_SIGN,
    ask: ['Visitors love the tide pools, but they stomp right over the crabs!', 'Can you write a sign that tells them where the crabs hide? Then they\u2019ll walk softly.'],
    remind: 'The sign goes right here by the rocks. Write it at the Writing Desk.',
    thanks: 'Perfect. Now the crabs can nap in peace.',
  },
  {
    id: 'menu',
    day: 2,
    title: 'A menu board for the bakery',
    from: 'tomas',
    deliverTo: 'tomas',
    reader: 'Hungry visitors walking by',
    job: 'Join short choppy sentences into smooth ones.',
    task: MENU,
    ask: ['My menu board sounds like a robot wrote it. "Our rolls are warm. They are soft inside."', 'Can you join the short sentences into smooth ones? A joining word like and, but, so or because does the trick.'],
    remind: 'Smooth sentences, please! The Writing Desk is under the big tree.',
    thanks: 'Smooth as butter! People will be lining up.',
  },
  {
    id: 'brother',
    day: 2,
    title: 'A letter to Mele\u2019s brother',
    from: 'mele',
    deliverTo: 'gully',
    reader: 'Tevita, Mele\u2019s brother on the mainland',
    job: 'Tell him the news from the island. Gully will carry it.',
    task: BROTHER,
    ask: ['My brother Tevita lives on the mainland. I miss him so much.', 'Will you help me write him a letter? Tell him our news. When it\u2019s ready, Gully will fly it over.'],
    remind: 'When the letter is ready, give it to Gully at the post office.',
    thanks: 'Into the mail bag it goes! I\u2019ll fly it over tonight.',
    after: ['Mele will be so happy. I bet Tevita writes back.'],
  },
  {
    id: 'welcome',
    day: 3,
    title: 'A welcome letter for Kenji',
    from: 'nana',
    deliverTo: 'kenji',
    reader: 'Kenji, the new neighbor',
    job: 'Help him feel at home on the island.',
    task: WELCOME,
    ask: ['A new neighbor arrived on the ferry this morning: Kenji, a young inventor. He looks a little lost.', 'Will you write him a welcome letter? He is waiting at the dock with all his boxes.'],
    remind: 'Kenji is at the dock with his boxes. Write the letter first.',
    thanks: 'A letter, for me? On my very first day! Thank you.',
    after: ['I\u2019m going to set up my workshop on the north-east shore. Come visit any time!'],
  },
  {
    id: 'mailboat',
    day: 3,
    title: 'A mail notice for the post office',
    from: 'gully',
    deliverTo: 'gully',
    reader: 'Everyone checking their mail',
    job: 'Join short ideas into clear, smooth sentences.',
    task: MAILBOAT,
    ask: ['Everyone keeps asking me when the mail comes. I need a notice on the post office wall.', 'My notes are all choppy, though. Can you join them into smooth sentences?'],
    remind: 'Smooth sentences for the mail notice! The desk is under the big tree.',
    thanks: 'Now nobody will ask me ten times a day. Probably.',
  },
  {
    id: 'castle',
    day: 3,
    title: 'How to build a sandcastle',
    from: 'zuri',
    deliverTo: 'zuri',
    reader: 'Zuri, who is six and just learning to read',
    job: 'Put the steps in order so she can build one herself.',
    task: CASTLE,
    ask: ['Hi! I\u2019m Zuri. Nana is my grandma. I\u2019m visiting for the festival!', 'I want to build the best sandcastle ever, but I don\u2019t know how. Can you write me the steps?'],
    remind: 'I\u2019ll wait right here! Write the steps at the big tree.',
    thanks: 'I can read it all by myself! I\u2019m going to the beach right now!',
    after: ['Kenji is fixing the old bridge to Orchard Hill tonight. Tomorrow you can cross the creek!'],
  },
  {
    id: 'playground',
    day: 4,
    title: 'A notice about a playground',
    from: 'jo',
    deliverTo: 'jo',
    reader: 'Every neighbor, before the island vote',
    job: 'Give your opinion and good reasons.',
    task: PLAYGROUND,
    ask: ['Welcome to Orchard Hill! I\u2019m Jo. I grow the mangoes, and I organize the island votes.', 'I think we need a playground up here. But to win the vote, the notice needs good reasons.', 'Will you write it? Say what we should do, and why.'],
    remind: 'Reasons, reasons, reasons! The Writing Desk is back across the bridge.',
    thanks: 'With reasons like that, everyone will vote yes!',
    after: ['The vote was a yes! Kenji is building swings already.'],
  },
  {
    id: 'windmill',
    day: 4,
    title: 'A paragraph about the windmill',
    from: 'kenji',
    deliverTo: 'kenji',
    reader: 'Visitors at Kenji\u2019s workshop',
    job: 'Explain how the windmill works, in one paragraph.',
    task: WINDMILL,
    ask: ['I built a windmill to water Jo\u2019s orchard! People keep asking how it works.', 'Will you write a paragraph about it? Start with the main idea, add details, then sum it up.'],
    remind: 'One paragraph about the windmill, please! Main idea, details, closing.',
    thanks: 'That explains it better than I can! I\u2019ll hang it on the windmill.',
  },
  {
    id: 'goat',
    day: 4,
    title: 'A poster for Jo\u2019s lost goat',
    from: 'jo',
    deliverTo: 'jo',
    reader: 'Anyone who might spot the goat',
    job: 'Describe Pepper with exact words so anyone could find her.',
    task: GOAT,
    ask: ['Oh no, Pepper got out again! She\u2019s my goat.', 'Can you write a poster? Use exact words, so anyone who sees her knows it\u2019s Pepper.'],
    remind: 'Exact words for the poster! Pepper can\u2019t be far.',
    thanks: 'Somebody already spotted her from the poster! Here she comes!',
  },
  {
    id: 'bedtime',
    day: 5,
    title: 'A bedtime story for Zuri',
    from: 'zuri',
    deliverTo: 'zuri',
    reader: 'Zuri, at bedtime',
    job: 'Build a story with a character, a setting, a problem and an ending that fixes it.',
    task: BEDTIME,
    ask: ['Nana tells me a story every night, but she says it\u2019s your turn tonight!', 'Can you make me a story? It needs a character, a place and a problem. And a happy ending, please.'],
    remind: 'Remember, it needs a happy ending! The desk is under the big tree.',
    thanks: 'That was the best story ever. Read it again!',
  },
  {
    id: 'shell',
    day: 5,
    title: 'A label for Mele\u2019s best shell',
    from: 'mele',
    deliverTo: 'mele',
    reader: 'Visitors at Mele\u2019s shell shelf',
    job: 'Describe the shell so people can picture it.',
    task: SHELL,
    ask: ['Tevita wrote back! He\u2019s coming to the festival. I\u2019m going to show him my shell collection.', 'Can you write a label for my best shell? Use words that help people see, feel and hear it.'],
    remind: 'Words that paint a picture! The desk is under the big tree.',
    thanks: 'I can almost hear the waves just reading it.',
  },
  {
    id: 'history',
    day: 5,
    title: 'The story of the lighthouse',
    from: 'nana',
    deliverTo: 'nana',
    reader: 'Visitors at the festival',
    job: 'Write one paragraph about the lighthouse\u2019s history.',
    task: HISTORY,
    ask: ['The festival needs a plaque about our lighthouse, for the visitors.', 'Will you write a paragraph? I\u2019ll tell you the history: fishers built it after a shipwreck, and my grandmother was the first keeper.'],
    remind: 'One paragraph: the main idea, the details, and a closing.',
    thanks: 'Grandmother would be proud. This goes on the plaque by the door.',
  },
  {
    id: 'program',
    day: 6,
    title: 'The festival program',
    from: 'gully',
    deliverTo: 'gully',
    reader: 'Festival visitors',
    job: 'Put the festival\u2019s events in order.',
    task: PROGRAM,
    ask: ['Tonight is the Story Festival! Visitors need a program that tells what happens when.', 'Can you put the events in order for me?'],
    remind: 'The program, please! The visitors arrive soon.',
    thanks: 'I\u2019ll hand one to every visitor!',
  },
  {
    id: 'cheer',
    day: 6,
    title: 'A notice inviting everyone',
    from: 'jo',
    deliverTo: 'jo',
    reader: 'Everyone on the island and the visitors',
    job: 'Give your opinion: everyone should come! With reasons.',
    task: CHEER,
    ask: ['Some folks say they\u2019re too tired for the festival. Let\u2019s change their minds!', 'Write a notice that says everyone should come, with reasons.'],
    remind: 'Reasons to come to the festival!',
    thanks: 'If that doesn\u2019t bring them, nothing will!',
  },
  {
    id: 'festival',
    day: 6,
    title: 'The festival story',
    from: 'nana',
    deliverTo: 'nana',
    reader: 'The whole island, at the Story Festival',
    job: 'Write the story you\u2019ll tell at the festival.',
    task: FESTIVAL,
    ask: ['Every year, someone new tells the festival story. This year, little writer, it\u2019s you.', 'Make it a story about our island. A character, a place, a problem, and an ending that fixes it.'],
    remind: 'Take your time. The whole island will hear it.',
    thanks: 'It\u2019s perfect. You\u2019ll tell it tonight, at the lighthouse.',
  },
];

export const REQUEST: Record<RequestId, RequestDef> = Object.fromEntries(REQUESTS.map((r) => [r.id, r])) as Record<RequestId, RequestDef>;
export const DAYS = 6;

export function requestsOn(day: number): RequestDef[] {
  return REQUESTS.filter((r) => r.day === day);
}

/** What Nana Ife says at the evening Story Circle for each day. */
export const CIRCLE_LINES: Record<number, string[]> = {
  1: ['Today our dock got a sign, Tomas\u2019s helpers learned to bake without crunchy mistakes, and I got a note that warmed my old heart.', 'That is the secret of this island. When we write for each other, the island grows.'],
  2: ['Today the crabs got a sign of their own, the menu board learned to talk smoothly, and a letter flew over the sea to Tevita.'],
  3: ['Today a new neighbor felt welcome, the mail found its schedule, and Zuri built a castle all by herself.', 'And tonight, Kenji is fixing the bridge to Orchard Hill.'],
  4: ['Today the island voted for a playground, the windmill got explained, and Pepper the goat came home.'],
  5: ['Today Zuri heard a brand new bedtime story, Mele\u2019s shell got its words, and our lighthouse got its history.', 'Tomorrow is the Story Festival. Rest well, little writer.'],
  6: [],
};
