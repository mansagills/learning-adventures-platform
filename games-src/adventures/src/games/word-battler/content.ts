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

/** What Keeper Amara says on later visits, depending on how far you are. */
export function amaraHint(beaten: TrainerId[], owned: number): string {
  if (!beaten.includes('ravi')) return 'Ravi is waiting in the Meadow Margins, just east of camp. Battle in the tall grass first if you want more friends on your team.';
  if (!beaten.includes('rook-gate')) return 'Rook is standing in the gap in the pencil fence. Rook loves a battle, and you need to get past to reach Whisper Woods.';
  if (!beaten.includes('mei')) return 'Whisper Woods is past the pencil fence. Mei, the woods guide, has the second Story Book page.';
  if (!beaten.includes('rook-end')) return 'Rook went ahead to the edge of the woods, where the story is not drawn yet. Bring your best team!';
  return owned >= 9
    ? 'You have met every creature in the Meadow Margins and Whisper Woods. Keep battling to master all your words.'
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
    before: ['This is where the story stops. Look, the paper is not even drawn yet!', 'I brought my three best creatures. One more battle: winner gets to say they were first to the edge of the story!'],
    after: ['You did it. You are a real word collector.', 'Keeper Amara says the path to Inkwell Lake is still being written. When it is, I will race you there!'],
    again: 'The path to Inkwell Lake is still being written. Until then, let us both train!',
    lost: 'Close one! Rest up and try again. I will be right here.',
  },
};

/** The Story Book pages found in half 1. */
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
};

/** Said when the half-1 ending is reached. */
export const ENDING = [
  'You beat Rook at the edge of the story! Every creature in the Meadow Margins and Whisper Woods knows your name now.',
  'The path to Inkwell Lake is still being written. When it is ready, Joaquín will meet you at the lake.',
  'Until then, keep battling to master your words and fill the Word Book.',
];

/** Quill's one-time tips. */
export const QUILL_TIPS = {
  firstGrass: 'Tall grass! Wild creatures hide here. Keep walking through it and one will pop out.',
  firstWin: 'You made a friend! To pick who battles, open the Word Book and choose your team (up to three).',
  firstLoss: 'Everyone naps sometimes. The Word Book has a Practice page with the words you missed. Practicing makes them stronger.',
  glowFull: 'Your Rare Glow is full! Something shy is rustling in the tall grass.',
  mastered: 'You mastered a word! A gold star is next to it in the Word Book. Words you have mastered come up less, so you get new words to learn.',
  grew: 'Rare creatures grow! When you master one of their words, they learn a harder one. Look in the Word Book to see what comes next.',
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
    'Your child explores the Inkwood, a land drawn inside a giant storybook, and collects friendly word creatures. Battles are turn-based and every move is a vocabulary question. To attack, your child plays one of three dealt cards; each card is a word and a move: Define it, Fill the blank (the word is hidden in a sentence), Use it (pick the sentence that uses it right) or Opposite. The cards favor words your child is still learning, and words already mastered come up less. Block by choosing a word that means almost the same (or, at the top level, the opposite), and rest by choosing the sentence that uses a word correctly. After a wild battle, your child befriends the creature by answering its three bond words. Rarer creatures carry harder words, and the rare creatures to collect grow: when your child masters one of their words, they learn a harder one. Losing is gentle: the team naps at camp and nothing is lost.',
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
    'Each attack deals three cards from all the words at your creature’s level (24 meadow words, 16 woods words). A word played this battle waits until fresh words run out, words already mastered come last, and new words arrive one at a time, so your child keeps meeting new words and cannot win by playing the one word they know.',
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
