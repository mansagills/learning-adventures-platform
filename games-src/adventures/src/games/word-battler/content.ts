import type { GrownupsContent } from '../../kit/ui/grownups';
import type { TrainerId } from './progress';

/**
 * Word Battler's words for people: who says what, the Story Book pages and
 * the grown-ups page. The rules are in progress.ts and rules.ts.
 */

export const PEOPLE = {
  amara: { name: 'Keeper Amara', role: 'Keeper of the Word Book', voice: 200 },
  ravi: { name: 'Ravi', role: 'Guide of the Meadow Margins', voice: 160 },
  mei: { name: 'Mei', role: 'Guide of Whisper Woods', voice: 240 },
  joaquin: { name: 'Joaquín', role: 'Guide of Inkwell Lake', voice: 180 },
  sela: { name: 'Dr. Sela', role: 'Keeper of the Crystal Library', voice: 210 },
  rook: { name: 'Rook', role: 'Creature collector', voice: 260 },
  quill: { name: 'Quill', role: 'Ink sprite', voice: 330 },
} as const;

/** Keeper Amara's welcome, before the egg. */
export const OPENING = [
  'Welcome to the Inkwood! This whole land is drawn inside a giant storybook, and its story is still being written.',
  'I am Keeper Amara. I look after the Word Book, where every word creature you meet is written down.',
  'Word creatures live in the tall grass. Each one carries four words. Show it you know what they mean, and it may join your team.',
  'Every collector starts with a friend. This ink egg has been waiting for you.',
];

export const QUILL_HELLO = [
  'Hello, hello! I am Quill, a little ink sprite. I float by your shoulder.',
  'In a battle, press Ask Quill if a word is tricky. First I show an example, then I cross out a wrong answer, then I point to the right one.',
];

export const HATCH_INK = 'The egg is wobbling! What color is the ink inside?';
export const HATCH_NAME = 'It hatched! It is an Inkpip, a little drop of ink. What will you call it?';

/** After the egg: where to go next. */
export const AFTER_HATCH = (nick: string) => [
  `${nick} is your first word creature. Its four words are in your Word Book (press B, or the Book button).`,
  'East of camp are the Meadow Margins. Walk through the tall grass there and wild creatures will pop out to battle.',
  'Ravi, the meadow guide, wants a friendly battle too. Win and Ravi will give you a lost page of the Story Book.',
];

export const CONTROLS_TIP_KEYS = 'Walk with the arrow keys or WASD. Press Space to talk. Press B for the Word Book. You can also click where you want to go.';
export const CONTROLS_TIP_TOUCH = 'Tap where you want to go, or use the arrows. Tap the button above someone to talk. The Book button opens your Word Book.';

/** What Keeper Amara says on later visits, depending on how far you are. `all` is how many creatures there are. */
export function amaraHint(beaten: TrainerId[], owned: string[], all: number): string {
  if (!beaten.includes('ravi')) return 'Ravi is waiting in the Meadow Margins, just east of camp. Battle in the tall grass first if you want more friends on your team.';
  if (!beaten.includes('rook-gate')) return 'Rook is standing in the gap in the pencil fence. Rook loves a battle, and you need to get past to reach Whisper Woods.';
  if (!beaten.includes('mei')) return 'Whisper Woods is past the pencil fence. Mei, the woods guide, has the second Story Book page.';
  if (!beaten.includes('rook-end')) return 'Rook went ahead to the edge of the woods, where the next page is still blank. Bring your best team!';
  if (!beaten.includes('joaquin')) return 'The blank page folded away! Past the woods is Inkwell Lake. Joaquín, the lake guide, has the third Story Book page.';
  if (!beaten.includes('rook-lake')) return 'Rook is on the bridge at the far side of the lake. Win to cross into the Crystal Library.';
  if (!beaten.includes('sela')) return 'Dr. Sela keeps the Crystal Library, over the lake bridge. She has the last Story Book page.';
  if (!beaten.includes('rook-summit')) return 'With all four pages, the book door on the hill is open. Climb Lexicon Summit: Rook is waiting for the Word Festival battle.';
  if (!owned.includes('thesaurex')) return 'Thesaurex is waiting on top of its book stack on Lexicon Summit. It has five bond words for you to learn.';
  return owned.length >= all
    ? 'You have befriended every creature in the Inkwood! Keep battling to master all your words.'
    : 'Some creatures are shy. Answer cleanly in battles (right the first time, with no hint) to fill your Rare Glow, and a shy one will come out.';
}

export interface TrainerLines {
  /** Before you can battle (an earlier trainer comes first). */
  notYet?: string;
  before: string[];
  /** Said after a win (once). */
  after: string[];
  /** Said on later visits, after the win. */
  again: string;
  lost: string;
}

export const TRAINER_LINES: Record<TrainerId, TrainerLines> = {
  ravi: {
    before: ['Hi! I am Ravi. I look after the Meadow Margins, where the grass grows in pen strokes.', 'Want a friendly word battle? My Mossnib and Puddlehop love to show off their words.'],
    after: ['What a battle! You really know your words.', 'Here: I found this lost page of the Story Book in the grass. Keeper Amara says the pages tell how the Inkwood began.'],
    again: 'The meadow grass is full of creatures. Have you met a Speckledrop yet? They tumble about near the pond.',
    lost: 'Good try! Words take practice. Your team is resting at camp. Come back when you are ready.',
  },
  'rook-gate': {
    notYet: 'Hey, new collector! Beat Ravi first, then come battle me. I am the best collector in the Inkwood. Well, almost.',
    before: ['I am Rook! I collect creatures too, and I am guarding this gap in the fence.', 'Win a word battle and you can go through to Whisper Woods. Ready?'],
    after: ['Whoa! You beat me fair and square.', 'Fine, the gap is yours. I am going ahead to the far side of Whisper Woods. Catch me there if you can!'],
    again: 'See you in the woods!',
    lost: 'Ha! Rest up at camp and try again. I like a rematch.',
  },
  mei: {
    notYet: 'Shh, the woods are listening. Get past Rook at the fence, then come and find me.',
    before: ['Welcome to Whisper Woods. I am Mei. The trees here whisper words when the wind blows.', 'My creatures are quiet but clever. Shall we battle?'],
    after: ['Beautifully done. You chose your words with care.', 'This page blew into the woods long ago. It is yours now. Take it to the Word Book.'],
    again: 'Listen for rustling in the woods grass. A Hushfox prowls there, and maybe something shyer.',
    lost: 'No harm done. Rest at camp, read your Word Book, and come back.',
  },
  'rook-end': {
    notYet: 'You found me! But beat Mei first. The woods guide does not like being skipped.',
    before: ['This is where the story stops. Look, the next page is still blank!', 'I brought my three best creatures. Win, and maybe the page will turn for you. Ready?'],
    after: ['You did it. You are a real word collector.', 'Look! The blank page is folding away. The story goes on, and there is a lake on the other side. I am racing you there!'],
    again: 'Inkwell Lake is past the folded page. See you there!',
    lost: 'Close one! Rest up and try again. I will be right here.',
  },
  joaquin: {
    notYet: '¡Hola! The page only just opened. Beat Rook at the edge of the woods first, then come and battle me.',
    before: ['¡Hola! I am Joaquín, guide of Inkwell Lake. This whole lake is ink, so mind your step on the dock.', 'Lake creatures are patient and steady. Let us see if your words can make a splash. Battle?'],
    after: ['¡Qué bien! Your words were sharp as a crab’s claw.', 'This page washed up on the shore. It is the third page of the Story Book. Keep it safe.'],
    again: 'Walk through the reeds. A Glimmoth only comes out for collectors with a full Rare Glow.',
    lost: 'The lake will wait. Rest at camp and come back with your team.',
  },
  'rook-lake': {
    notYet: 'You made it! But Joaquín is the lake guide. Battle Joaquín first, then me.',
    before: ['I got here first! This bridge goes to the Crystal Library.', 'New team, new words. Battle for the bridge?'],
    after: ['Okay, okay, the bridge is yours.', 'I heard the top of the hill has a door that only opens with four Story Book pages. I am going to find it first!'],
    again: 'The Crystal Library is over the bridge. Dr. Sela knows everything about words!',
    lost: 'Ha! Rest up and come back. I will keep the bridge warm for you.',
  },
  sela: {
    notYet: 'Hello there. You will need to get past Rook on the bridge first.',
    before: ['Welcome to the Crystal Library. I am Dr. Sela Mataele, and I keep the oldest words here, written on scrolls.', 'Old words are strong words. Will you battle with me?'],
    after: ['Splendid. You read every word with care.', 'Here is the fourth page. With all four, the book door in the arch will open, and Lexicon Summit will be yours to climb.'],
    again: 'A Tomebeak reads in the quietest corner of the library. It is very shy, so fill your Rare Glow first.',
    lost: 'Every great reader starts again sometimes. Rest at camp and come back.',
  },
  'rook-summit': {
    notYet: 'You need all four Story Book pages to come up here!',
    before: ['The Word Festival is starting! Look at all the lanterns.', 'This is my whole team, my very best. One last battle, collector to collector?'],
    after: ['That was the best battle ever. You are the greatest collector in the Inkwood!', 'Look up there. Thesaurex is waking up on its book stack. I think it wants to meet you.'],
    again: 'Happy Word Festival! Want a rematch? I never get tired of battling you.',
    lost: 'So close! Rest at camp and come back up. The festival will wait for you.',
  },
};

/** Thesaurex at the top of Lexicon Summit (Quill tells you about it). */
export const THESAUREX = {
  asleep: 'That is Thesaurex, the legendary word creature, asleep on its book stack. Rook is waiting for the Word Festival battle first.',
  before: ['A giant made of books opens one eye. It is Thesaurex, the legendary word creature!', 'Every book in its body holds a different word for the same thing. It wants to see how many words you know.'],
  ask: 'Battle Thesaurex? Win, and it will teach you its five bond words.',
  lost: 'Thesaurex settles back onto its books with a sleepy rumble. It will wait for you.',
};

/** The Story Book pages: one from each guide. */
export const STORY_PAGES: Record<number, { title: string; text: string[] }> = {
  1: {
    title: 'Page 1: The first word',
    text: [
      'Long ago, the Inkwood was a blank page. Nothing grew, because nothing had been named.',
      'Then the first Keeper dipped a pen in the Inkwell and wrote one word: grow. Grass sprang up in pen strokes, and the first word creatures hatched from drops of ink.',
      'Every creature carried a few words, and the more words the Keeper learned, the more the land grew.',
    ],
  },
  2: {
    title: 'Page 2: The whispering trees',
    text: [
      'As the words grew, the meadow became a wood. Its trees learned to whisper the words they heard, so no word would be forgotten.',
      'Shy creatures came to live in the shadows. They only came out for collectors who knew their words well, right the first time.',
      'The Keepers wrote the story onward, page by page. But the last pages were never finished, and the edge of the woods is still blank paper.',
    ],
  },
  3: {
    title: 'Page 3: The lake of ink',
    text: [
      'The Keepers needed more ink to keep writing, so they dug a lake and filled it from the Inkwell.',
      'Ink that sits still for a long time grows calm and deep. The creatures of the lake learned slow, patient words, and a crab folded from a lost letter taught them to be brave.',
      'Across the water, a bridge led to a hill where the oldest words were kept.',
    ],
  },
  4: {
    title: 'Page 4: The library of light',
    text: [
      'To keep every word safe, the Keepers built a library of crystal. Light shining through its shelves came out as rainbows.',
      'The oldest words came to live there, written on scrolls that could unroll for miles.',
      'At the top of the hill, a door shaped like a book waits for four pages. Only a collector who has learned from every guide can open it, and climb to where Thesaurex sleeps.',
    ],
  },
};

/** Said when Rook is beaten at the woods' edge and the blank page folds away. */
export const PAGE_TURNS = [
  'The page is folding away! The story is writing itself onward.',
  'Past the woods is Inkwell Lake. Joaquín, the lake guide, has the next Story Book page.',
];

/** Said when the fourth page is found: the arch opens and the Word Festival begins. */
export const FESTIVAL = [
  'All four pages! The book door in the stone arch is swinging open.',
  'Lexicon Summit is up the hill, past the Crystal Library. The lanterns are lit: the Word Festival is starting!',
];

/** Said when Thesaurex joins your team: the end of the story. */
export const ENDING = [
  'Thesaurex joined your team! With the last bond word, the final page of the Inkwood is written.',
  'All of the Inkwood is celebrating the Word Festival, and you are the guest of honor.',
  'Keep collecting and mastering words. Every creature you have not befriended yet is still out there in the grass.',
];

/** Quill's one-time tips. */
export const QUILL_TIPS = {
  firstGrass: 'Tall grass! Wild creatures hide here. Keep walking through it and one will pop out.',
  firstWin: 'You made a friend! To pick who battles, open the Word Book and choose your team (up to three).',
  firstLoss: 'Everyone naps sometimes. The Word Book has a Practice page with the words you missed. Practicing makes them stronger.',
  glowFull: 'Your Rare Glow is full! Something shy is rustling in the tall grass.',
  mastered: 'You mastered a word! A gold star is next to it in the Word Book. Words you have mastered come up less, so you get new words to learn.',
  grew: 'Rare creatures grow! When you master one of their words, they learn a harder one. Look in the Word Book to see what comes next.',
  lake: 'Inkwell Lake! Lake creatures hide in the reeds, so walk through them like tall grass.',
  library: 'The Crystal Library! Creatures nap in the crystal moss on the floor. Walk through it to meet them.',
  archClosed: 'This stone door is a giant closed book with four empty slots. I think the Story Book pages fit there!',
};

export const QUILL_LINES = [
  'Did you know? The Word Book shows a gold star next to every word you have mastered.',
  'A word is mastered when you get it right the first time in three different ways: define it, fill the blank, use it in a sentence, name its opposite or block with it.',
  'Right the first time, with no hint, fills your Rare Glow. A full glow brings out shy creatures.',
  'Losing a battle never loses anything. Your team just has a nap at camp.',
  'Words with more stars hit harder in battle, but they are trickier too.',
  'Every attack deals you three new cards. Each card is a word and a move, so the same word can come back as a new kind of question.',
  'A Fill the blank card hides its word. Read the sentence and find the word that fits!',
];

export const GROWNUPS: GrownupsContent = {
  game: 'Word Battler',
  grades: '2–5',
  summary:
    'Your child explores the Inkwood, a land drawn inside a giant storybook, and collects friendly word creatures. Battles are turn-based and every move is a vocabulary question. To attack, your child plays one of three dealt cards; each card is a word and a move: Define it, Fill the blank (the word is hidden in a sentence), Use it (pick the sentence that uses it right) or Opposite. The cards favor words your child is still learning, and words already mastered come up less. Block by choosing a word that means almost the same (or, at the top level, the opposite), and rest by choosing the sentence that uses a word correctly. After a wild battle, your child befriends the creature by answering its three bond words (five for Thesaurex, the legendary creature at the end). Rarer creatures carry harder words, and the rare creatures to collect grow: when your child masters one of their words, they learn a harder one. Losing is gentle: the team naps at camp and nothing is lost.',
  teaches: [
    { title: 'Word meanings', text: 'The Define move asks for the meaning of a word. The wrong choices are real mix-ups (a word that looks or sounds alike, the opposite, a meaning that is too narrow, a word from the same topic), and each one gets a sentence explaining why it is wrong.' },
    { title: 'Same and opposite words', text: 'Blocking asks for a synonym. The Opposite move, and Counters at the top level, ask for an antonym.' },
    { title: 'Words in sentences', text: 'Fill the blank hides a word in a sentence for your child to find from the context. The Use it move and Resting ask which sentence uses a word the right way, so your child sees each word used correctly and incorrectly.' },
    { title: 'Parts of speech', text: 'Every word card shows a noun, verb or adjective badge.' },
    { title: 'Practice that comes back', text: 'Missed words go on a Practice list in the Word Book. A word is mastered (gold star) after it is answered right the first time, with no hint, in three different ways, so each word comes back as a new kind of question.' },
    { title: 'Help built in', text: 'Ask Quill gives three steps of help: an example sentence, then one wrong answer crossed out, then the right answer outlined. Every word has a Hear it button, and every line can be read aloud.' },
  ],
  standards: [
    { code: 'L.2.4 / L.3.4', text: 'Determine or clarify the meaning of unknown and multiple-meaning words and phrases, choosing flexibly from an array of strategies (sentence-level context, word parts).' },
    { code: 'L.2.5 / L.3.5', text: 'Demonstrate understanding of word relationships and nuances in word meanings, including distinguishing shades of meaning among closely related words.' },
    { code: 'L.4.5c / L.5.5c', text: 'Demonstrate understanding of words by relating them to their opposites (antonyms) and to words with similar but not identical meanings (synonyms).' },
    { code: 'L.4.6 / L.5.6', text: 'Acquire and use accurately grade-appropriate general academic and domain-specific words and phrases.' },
    { code: 'L.3.1a', text: 'Explain the function of nouns, pronouns, verbs, adjectives, and adverbs in general and their functions in particular sentences.' },
  ],
  talk: [
    'Ask which word they mastered most recently. Can they use it in a sentence about today?',
    'Pick a word from the Word Book and take turns finding a word that means almost the same, then one that means the opposite.',
    'When you read together, point out a word that might be new and ask what the sentence around it tells you.',
  ],
  help: [
    'Each skill (meanings, same and opposite words, sentences) goes up a level after two clean answers in a row and down after two misses, so the questions stay at the right difficulty.',
    'Each attack deals three cards from all the words at your creature’s level (28 grade 2 words for common creatures, 20 grade 3 words for uncommon ones, and so on up to grade 6 and 7 words for Thesaurex). A word played this battle waits until fresh words run out, words already mastered come last, and new words arrive one at a time, so your child keeps meeting new words and cannot win by playing the one word they know.',
    'Nothing is timed. A wrong answer only makes an attack fizzle; the word goes on the Practice list.',
    'Every answer can be picked with the number keys, and every word card has a Hear it button.',
    'Progress is saved in this browser. The Save button on the toolbar downloads a copy you can load on another computer.',
  ],
  simplifies: [
    'Each word is taught with one main meaning, the one that fits grades 2 to 5. Many words have other meanings too.',
    'Synonyms are words that mean almost the same in that sentence. Few words mean exactly the same thing.',
  ],
  credits: [
    'All creatures, names and art are original to Learning Adventures, made in code.',
    'Word meanings, example sentences and mix-ups were written for young readers by Learning Adventures.',
    'Music and sound by Learning Adventures, made in code.',
  ],
};
