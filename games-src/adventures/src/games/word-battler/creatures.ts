import type { BodyPlan } from '../../kit/worlds/storybook/creatures';

/**
 * Word Battler's creatures. One entry per creature: its rarity (which sets
 * how hard its words are), where it lives, how the body-plan painter draws it
 * and its four words. The first three words are its bond words (the ones a
 * child learns to befriend it). All creatures are original designs.
 */

export type Rarity = 'starter' | 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface RarityInfo {
  name: string;
  /** Badge color (text on it is white or ink, chosen for contrast). */
  color: string;
  text: string;
  grades: readonly number[];
  stars: readonly [number, number];
  /** Energy (hit points) at level 1. */
  energy: number;
}

export const RARITY: Record<Rarity, RarityInfo> = {
  starter: { name: 'Starter', color: '#2c4a8c', text: '#ffffff', grades: [2], stars: [1, 2], energy: 44 },
  common: { name: 'Common', color: '#2f7a3a', text: '#ffffff', grades: [2], stars: [1, 2], energy: 40 },
  uncommon: { name: 'Uncommon', color: '#1f5fbf', text: '#ffffff', grades: [3], stars: [2, 3], energy: 46 },
  rare: { name: 'Rare', color: '#6a3fa0', text: '#ffffff', grades: [4], stars: [3, 4], energy: 52 },
  epic: { name: 'Epic', color: '#f2b53a', text: '#2f2320', grades: [5], stars: [4, 5], energy: 58 },
  legendary: { name: 'Legendary', color: '#c2417a', text: '#ffffff', grades: [6, 7], stars: [5, 5], energy: 70 },
};

export type Home = 'inkwell-camp' | 'meadow-margins' | 'whisper-woods' | 'inkwell-lake' | 'crystal-library' | 'lexicon-summit';

export const HOME_NAME: Record<Home, string> = {
  'inkwell-camp': 'Inkwell Camp',
  'meadow-margins': 'Meadow Margins',
  'whisper-woods': 'Whisper Woods',
  'inkwell-lake': 'Inkwell Lake',
  'crystal-library': 'The Crystal Library',
  'lexicon-summit': 'Lexicon Summit',
};

export interface Creature {
  id: string;
  name: string;
  rarity: Rarity;
  home: Home;
  body: BodyPlan;
  /**
   * Its four own words: the bond words (the first three) and the words it
   * battles with when it is wild or on a trainer's team. On your team, your
   * creature plays a hand of word cards from all the words of its rarity.
   */
  words: [string, string, string, string];
  /**
   * Rare creatures to collect grow: when you master one of its four words,
   * it learns the harder word in the same place (words-rare.ts), and that
   * word comes up in its hand until you master it too.
   */
  grows?: [string, string, string, string];
  /** A fifth bond word (Thesaurex, the legendary one, asks five). */
  extraBond?: string;
  /** One line for the Word Book. */
  about: string;
}

export const CREATURES: Creature[] = [
  {
    id: 'inkpip',
    name: 'Inkpip',
    rarity: 'starter',
    home: 'inkwell-camp',
    body: { shape: 'drop', colors: ['#3d63c9', '#9fc2f2'] },
    words: ['gentle', 'damp', 'scurry', 'enormous'],
    about: 'A round drop of ink that hatched from an ink egg. It leaves tiny footprints that spell its name.',
  },
  {
    id: 'mossnib',
    name: 'Mossnib',
    rarity: 'common',
    home: 'meadow-margins',
    body: { shape: 'snail', colors: ['#c9a24a', '#d8c8a0', '#5f9e3f'] },
    words: ['tidy', 'glance', 'sturdy', 'swift'],
    about: 'Its shell is an old pen nib grown over with moss. It writes slow, neat lines in the dew.',
  },
  {
    id: 'puddlehop',
    name: 'Puddlehop',
    rarity: 'common',
    home: 'meadow-margins',
    body: { shape: 'hopper', colors: ['#5fae6a', '#e8efc0', '#3f8a4a'] },
    words: ['leap', 'chilly', 'soggy', 'drowsy'],
    about: 'It wears a lily pad as a hat. After a rain it hops from puddle to puddle, counting the splashes.',
  },
  {
    id: 'speckledrop',
    name: 'Speckledrop',
    rarity: 'common',
    home: 'meadow-margins',
    body: { shape: 'drop', colors: ['#8a5ac0', '#e9d8f6'], pattern: 'spots' },
    words: ['tiny', 'shiny', 'tumble', 'grin'],
    about: 'A cousin of Inkpip that fell into a pot of purple ink. Every time it giggles, a new speckle appears.',
  },
  {
    id: 'thimblebug',
    name: 'Thimblebug',
    rarity: 'common',
    home: 'meadow-margins',
    body: { shape: 'beetle', colors: ['#b8bccb', '#f1e2c8', '#c2417a'] },
    words: ['mend', 'crawl', 'brave', 'proud'],
    about: 'It lives in a lost sewing thimble and trails a loop of thread. It stitches torn pages back together.',
  },
  {
    id: 'fernling',
    name: 'Fernling',
    rarity: 'common',
    home: 'whisper-woods',
    body: { shape: 'sprout', colors: ['#4f9a4a', '#c9b48a', '#f2c14e'] },
    words: ['sprout', 'fresh', 'quiet', 'wander'],
    about: 'It sprouted from a seed someone dropped between two pages. Its fern unrolls a little more each day.',
  },
  {
    id: 'commawren',
    name: 'Commawren',
    rarity: 'uncommon',
    home: 'meadow-margins',
    body: { shape: 'bird', colors: ['#c98a4a', '#f4e2c4', '#2c4a8c'] },
    words: ['pause', 'perch', 'chatter', 'soar'],
    grows: ['hesitate', 'nestle', 'warble', 'ascend'],
    about: 'A shy little bird with a comma for a tail. It always stops for a short rest before it sings again.',
  },
  {
    id: 'hushfox',
    name: 'Hushfox',
    rarity: 'uncommon',
    home: 'whisper-woods',
    body: { shape: 'fox', colors: ['#3d4f8a', '#e7e0f4', '#f2c14e'], pattern: 'spots' },
    words: ['prowl', 'clever', 'alert', 'glimmer'],
    about: 'Its tail is the color of the night sky, with a glowing tip. It walks so softly that the leaves never rustle.',
  },
  {
    id: 'mistnewt',
    name: 'Mistnewt',
    rarity: 'uncommon',
    home: 'whisper-woods',
    body: { shape: 'newt', colors: ['#6fa8a0', '#e3f0e8', '#e58a7a'] },
    words: ['drift', 'murky', 'vanish', 'curious'],
    grows: ['meander', 'dense', 'dissolve', 'inquisitive'],
    about: 'It lives in the morning mist by the woods stream. When it is startled, it fades away like a breath on glass.',
  },
  {
    id: 'nookbun',
    name: 'Nookbun',
    rarity: 'uncommon',
    home: 'whisper-woods',
    body: { shape: 'bun', colors: ['#a07a5a', '#f1e6c8', '#e58a7a'] },
    words: ['gather', 'cautious', 'fragile', 'journey'],
    about: 'A burrower with page-edge ears. It tunnels into the nooks between tree roots and stores lost words there.',
  },
  {
    id: 'glimmoth',
    name: 'Glimmoth',
    rarity: 'rare',
    home: 'inkwell-lake',
    body: { shape: 'moth', colors: ['#7a52b8', '#f2c14e', '#efe2c4'] },
    words: ['peculiar', 'reluctant', 'conceal', 'abundant'],
    grows: ['bizarre', 'apprehensive', 'camouflage', 'luminous'],
    about: 'Its wings are little lanterns. On dark nights it lights the way for readers walking home.',
  },
  {
    id: 'ripplet',
    name: 'Ripplet',
    rarity: 'common',
    home: 'inkwell-lake',
    body: { shape: 'fish', colors: ['#3f8fc8', '#dff0f6', '#f2c14e'] },
    words: ['splash', 'slippery', 'shallow', 'wobble'],
    about: 'A little fish drawn with one quick swirl of ink. Every flick of its tail leaves rings on the water.',
  },
  {
    id: 'bookback',
    name: 'Bookback',
    rarity: 'uncommon',
    home: 'inkwell-lake',
    body: { shape: 'turtle', colors: ['#8a5a3a', '#f1e6c8', '#5f9e6a'] },
    words: ['patient', 'shelter', 'steady', 'plunge'],
    about: 'A slow lake turtle whose shell is a closed book. When it rains, it hides inside and reads.',
  },
  {
    id: 'pleatcrab',
    name: 'Pleatcrab',
    rarity: 'rare',
    home: 'inkwell-lake',
    body: { shape: 'crab', colors: ['#ec8a4a', '#fbeee0', '#2f6f7a'] },
    words: ['nimble', 'collapse', 'stubborn', 'shield'],
    about: 'A crab folded from one sheet of orange paper. Its claws fold flat when it is shy and pop open when it is brave.',
  },
  {
    id: 'prismew',
    name: 'Prismew',
    rarity: 'rare',
    home: 'crystal-library',
    body: { shape: 'cat', colors: ['#9ad6e8', '#f4fbff', '#c27ad8'] },
    words: ['dazzle', 'reflect', 'transparent', 'graceful'],
    grows: ['mesmerize', 'contemplate', 'visible', 'elegant'],
    about: 'A kitten made of library crystal. Light that shines through it comes out the other side as a rainbow.',
  },
  {
    id: 'scrollwyrm',
    name: 'Scrollwyrm',
    rarity: 'epic',
    home: 'crystal-library',
    body: { shape: 'wyrm', colors: ['#e8d6a8', '#b8483e', '#2f6f7a'] },
    words: ['ancient', 'unravel', 'vast', 'precise'],
    about: 'A long dragon made of an old scroll. It unrolls to read a story and rolls back up for a nap.',
  },
  {
    id: 'tomebeak',
    name: 'Tomebeak',
    rarity: 'epic',
    home: 'crystal-library',
    body: { shape: 'owl', colors: ['#2f6f7a', '#efe2c4', '#b8483e'] },
    words: ['persevere', 'consequence', 'resolve', 'elaborate'],
    grows: ['endure', 'aftermath', 'negotiate', 'meticulous'],
    about: 'Its beak is a tiny book that never runs out of pages. It reads all night and naps all day.',
  },
  {
    id: 'thesaurex',
    name: 'Thesaurex',
    rarity: 'legendary',
    home: 'lexicon-summit',
    body: { shape: 'dino', colors: ['#8a3a3a', '#efe2c4', '#2f6f7a'] },
    words: ['resilient', 'benevolent', 'scrutinize', 'ominous'],
    extraBond: 'eloquent',
    about: 'A giant made of stacked books. Every book in its body holds a different word for the same thing.',
  },
];

export const CREATURE: Record<string, Creature> = Object.fromEntries(CREATURES.map((c) => [c.id, c]));
