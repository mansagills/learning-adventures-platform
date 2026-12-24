/**
 * Word Battler's words (the plan: docs/GAMES_3D_UPGRADE_PLAN.md, "E1 Word
 * Battler"). One entry per word. Creatures name their words by id, so adding
 * words is editing this list (or adding a pack file), not writing game code.
 *
 * Every word has:
 * - a kid-friendly meaning, an example sentence that uses it correctly and a
 *   "misuse" sentence that uses it wrongly (for the Rest move),
 * - at least one synonym (for Block), and an antonym where English has a
 *   natural one (for the level 3 Counter),
 * - three wrong meanings ("traps"), easiest first, each from a real mix-up
 *   with a one-sentence note that explains it.
 *
 * Grades follow the rarity table: starter and Common grade 2, Uncommon 3,
 * Rare 4, Epic 5, Legendary 6 to 7. Power stars (1 to 5) set the damage.
 */

import { INKWOOD_WORDS } from './words-inkwood';
import { LAKE_WORDS } from './words-lake';
import { RARE_WORDS } from './words-rare';

export type PartOfSpeech = 'noun' | 'verb' | 'adjective';

/** The mix-up behind a wrong meaning. */
export type TrapKind = 'far' | 'opposite' | 'look-alike' | 'sounds-like' | 'too-narrow' | 'topic' | 'near' | 'word-part';

export interface Trap {
  meaning: string;
  kind: TrapKind;
  /** One sentence about the mix-up, shown after a wrong pick. */
  note: string;
}

export interface Word {
  id: string;
  word: string;
  pos: PartOfSpeech;
  grade: 2 | 3 | 4 | 5 | 6 | 7;
  stars: 1 | 2 | 3 | 4 | 5;
  meaning: string;
  example: string;
  misuse: string;
  synonyms: string[];
  antonyms: string[];
  /** Easiest first: level 1 shows the first two, level 2 the last two, level 3 all three. */
  traps: [Trap, Trap, Trap];
  /** Word parts worth pointing out (a hint at level 3). */
  parts?: string;
}

const BASE_WORDS: Word[] = [
  // ---------------------------------------------------------------- Inkpip (starter, grade 2)
  {
    id: 'gentle',
    word: 'gentle',
    pos: 'adjective',
    grade: 2,
    stars: 1,
    meaning: 'kind and soft, not rough',
    example: 'Use gentle hands when you hold the baby chick.',
    misuse: 'The gentle wind ripped the roof right off the barn.',
    synonyms: ['soft'],
    antonyms: ['rough'],
    traps: [
      { meaning: 'tired and ready for bed', kind: 'far', note: 'Gentle is about how you touch or act: soft and kind.' },
      { meaning: 'rough and strong', kind: 'opposite', note: 'That is the opposite. Gentle means soft and kind.' },
      { meaning: 'quiet and not talking', kind: 'near', note: 'Gentle things are often quiet, but gentle means soft and kind.' },
    ],
  },
  {
    id: 'scurry',
    word: 'scurry',
    pos: 'verb',
    grade: 2,
    stars: 2,
    meaning: 'to move fast with small, quick steps',
    example: 'The mouse scurried under the porch when the cat came.',
    misuse: 'The giant elephant scurried slowly across the field.',
    synonyms: ['scamper'],
    antonyms: ['stroll'],
    traps: [
      { meaning: 'to bake something in an oven', kind: 'far', note: 'Scurry is a way of moving: fast, with small steps.' },
      { meaning: 'to feel very scared', kind: 'sounds-like', note: 'Scurry sounds a bit like scary, but it means moving fast with small steps.' },
      { meaning: 'to walk slowly and calmly', kind: 'opposite', note: 'That is strolling, the opposite. Scurrying is fast.' },
    ],
  },
  {
    id: 'damp',
    word: 'damp',
    pos: 'adjective',
    grade: 2,
    stars: 1,
    meaning: 'a little bit wet',
    example: 'My socks were damp after I walked through the grass.',
    misuse: 'The desert sand was damp and dusty under the hot sun.',
    synonyms: ['moist'],
    antonyms: ['dry'],
    traps: [
      { meaning: 'very loud', kind: 'far', note: 'Damp is about water: a little bit wet.' },
      { meaning: 'cold and icy', kind: 'topic', note: 'Damp things can feel cold, but damp means a little wet.' },
      { meaning: 'soaking wet and dripping', kind: 'near', note: 'Close! Damp is only a little wet, not soaking.' },
    ],
  },
  {
    id: 'enormous',
    word: 'enormous',
    pos: 'adjective',
    grade: 2,
    stars: 2,
    meaning: 'very, very big',
    example: 'An enormous whale swam right under our boat.',
    misuse: 'The enormous ant fit on the tip of my finger.',
    synonyms: ['huge'],
    antonyms: ['tiny'],
    traps: [
      { meaning: 'full of noise', kind: 'far', note: 'Enormous is about size: very, very big.' },
      { meaning: 'very, very small', kind: 'opposite', note: 'That is the opposite. Enormous means very big.' },
      { meaning: 'very heavy', kind: 'near', note: 'Enormous things are often heavy, but enormous means very big.' },
    ],
  },
  // ---------------------------------------------------------------- Mossnib (Common, grade 2)
  {
    id: 'sturdy',
    word: 'sturdy',
    pos: 'adjective',
    grade: 2,
    stars: 2,
    meaning: 'strong and not easy to break',
    example: 'We built the treehouse with sturdy boards.',
    misuse: 'The sturdy paper tore as soon as I touched it.',
    synonyms: ['strong'],
    antonyms: ['weak'],
    traps: [
      { meaning: 'sleepy and slow', kind: 'far', note: 'Sturdy is about being strong: hard to break.' },
      { meaning: 'easy to break', kind: 'opposite', note: 'That is the opposite. Sturdy things are hard to break.' },
      { meaning: 'very tall', kind: 'near', note: 'A sturdy thing can be any size. Sturdy means strong.' },
    ],
  },
  {
    id: 'tidy',
    word: 'tidy',
    pos: 'adjective',
    grade: 2,
    stars: 1,
    meaning: 'neat, with things in their places',
    example: 'Mina kept her desk tidy, with every pencil in its cup.',
    misuse: 'His tidy room had clothes and toys all over the floor.',
    synonyms: ['neat'],
    antonyms: ['messy'],
    traps: [
      { meaning: 'very hungry', kind: 'far', note: 'Tidy is about how things are put away: neat.' },
      { meaning: 'messy and mixed up', kind: 'opposite', note: 'That is the opposite. Tidy means neat.' },
      { meaning: 'very small', kind: 'look-alike', note: 'Tidy looks like tiny, but tidy means neat.' },
    ],
  },
  {
    id: 'glance',
    word: 'glance',
    pos: 'verb',
    grade: 2,
    stars: 1,
    meaning: 'to look at something quickly',
    example: 'I glanced at the clock and kept reading.',
    misuse: 'We glanced at the painting for a whole hour.',
    synonyms: ['peek'],
    antonyms: ['stare'],
    traps: [
      { meaning: 'to jump over something', kind: 'far', note: 'Glance is a way of looking: quickly.' },
      { meaning: 'to look at something for a long time', kind: 'opposite', note: 'That is staring. A glance is quick.' },
      { meaning: 'to shine and sparkle', kind: 'sounds-like', note: 'Glance starts like glow and glitter, but it means a quick look.' },
    ],
  },
  {
    id: 'swift',
    word: 'swift',
    pos: 'adjective',
    grade: 2,
    stars: 2,
    meaning: 'moving very fast',
    example: 'The swift fox raced across the snow.',
    misuse: 'The swift turtle took all day to cross the path.',
    synonyms: ['fast'],
    antonyms: ['slow'],
    traps: [
      { meaning: 'covered in mud', kind: 'far', note: 'Swift is about speed: very fast.' },
      { meaning: 'slow and lazy', kind: 'opposite', note: 'That is the opposite. Swift means fast.' },
      { meaning: 'quiet and sneaky', kind: 'near', note: 'Swift animals can be sneaky too, but swift means fast.' },
    ],
  },
  // ---------------------------------------------------------------- Nookbun (Uncommon, grade 3)
  {
    id: 'cautious',
    word: 'cautious',
    pos: 'adjective',
    grade: 3,
    stars: 3,
    meaning: 'careful to stay away from danger',
    example: 'The cautious hiker tested each rock before stepping on it.',
    misuse: 'The cautious boy ran across the busy street without looking.',
    synonyms: ['careful'],
    antonyms: ['careless'],
    traps: [
      { meaning: 'full of loud laughter', kind: 'far', note: 'Cautious is about danger: being careful.' },
      { meaning: 'not careful about danger', kind: 'opposite', note: 'That is careless, the opposite of cautious.' },
      { meaning: 'scared of everything', kind: 'near', note: 'Cautious people are careful, not scared of everything.' },
    ],
  },
  {
    id: 'fragile',
    word: 'fragile',
    pos: 'adjective',
    grade: 3,
    stars: 3,
    meaning: 'easy to break or damage',
    example: 'Wrap the fragile glass bowl in a soft towel.',
    misuse: 'The fragile rock did not even crack when the truck drove over it.',
    synonyms: ['delicate'],
    antonyms: ['sturdy'],
    traps: [
      { meaning: 'very sweet to eat', kind: 'far', note: 'Fragile is about breaking: easy to break.' },
      { meaning: 'strong and hard to break', kind: 'opposite', note: 'That is sturdy, the opposite of fragile.' },
      { meaning: 'very small', kind: 'near', note: 'Fragile things can be any size. Fragile means easy to break.' },
    ],
  },
  {
    id: 'gather',
    word: 'gather',
    pos: 'verb',
    grade: 3,
    stars: 2,
    meaning: 'to bring things together into one place',
    example: 'We gathered acorns into a basket.',
    misuse: 'I gathered my toys by throwing them all around the room.',
    synonyms: ['collect'],
    antonyms: ['scatter'],
    traps: [
      { meaning: 'to sing a song', kind: 'far', note: 'Gather is about bringing things together.' },
      { meaning: 'to spread things far apart', kind: 'opposite', note: 'That is scatter, the opposite of gather.' },
      { meaning: 'to buy things at a store', kind: 'topic', note: 'You might gather things you buy, but gather means bring together.' },
    ],
  },
  {
    id: 'journey',
    word: 'journey',
    pos: 'noun',
    grade: 3,
    stars: 2,
    meaning: 'a trip from one place to another',
    example: 'Our journey to Grandma’s house took two whole days.',
    misuse: 'My journey sat on the shelf next to my books.',
    synonyms: ['trip'],
    antonyms: [],
    traps: [
      { meaning: 'a loud bell', kind: 'far', note: 'A journey is a trip from one place to another.' },
      { meaning: 'a big dinner', kind: 'far', note: 'A journey is a trip, not a meal.' },
      { meaning: 'a book about faraway places', kind: 'topic', note: 'A book can tell about a journey, but the journey is the trip itself.' },
    ],
  },
  // ---------------------------------------------------------------- Glimmoth (Rare, grade 4)
  {
    id: 'reluctant',
    word: 'reluctant',
    pos: 'adjective',
    grade: 4,
    stars: 3,
    meaning: 'not wanting to do something',
    example: 'Sam was reluctant to jump into the cold lake.',
    misuse: 'The reluctant puppy raced happily to its dinner.',
    synonyms: ['unwilling'],
    antonyms: ['eager'],
    traps: [
      { meaning: 'covered in shiny paint', kind: 'far', note: 'Reluctant is about how someone feels: not wanting to.' },
      { meaning: 'very excited to start', kind: 'opposite', note: 'That is eager, the opposite of reluctant.' },
      { meaning: 'calm and relaxed', kind: 'sounds-like', note: 'Reluctant starts like relaxed, but it means not wanting to do something.' },
    ],
  },
  {
    id: 'abundant',
    word: 'abundant',
    pos: 'adjective',
    grade: 4,
    stars: 4,
    meaning: 'more than enough; lots and lots',
    example: 'The rain made the berries abundant this summer.',
    misuse: 'Water was abundant, so all the plants dried up.',
    synonyms: ['plentiful'],
    antonyms: ['scarce'],
    traps: [
      { meaning: 'made of wood', kind: 'far', note: 'Abundant is about how much there is: lots.' },
      { meaning: 'hard to find; very few', kind: 'opposite', note: 'That is scarce, the opposite of abundant.' },
      { meaning: 'full of berries', kind: 'too-narrow', note: 'The sentence was about berries, but abundant means lots of anything.' },
    ],
  },
  {
    id: 'peculiar',
    word: 'peculiar',
    pos: 'adjective',
    grade: 4,
    stars: 3,
    meaning: 'strange or unusual',
    example: 'The milk had a peculiar smell, so we poured it out.',
    misuse: 'It was a peculiar day, exactly like every normal day.',
    synonyms: ['odd'],
    antonyms: ['ordinary'],
    traps: [
      { meaning: 'very cold', kind: 'far', note: 'Peculiar is about being strange or unusual.' },
      { meaning: 'normal, just like always', kind: 'opposite', note: 'That is ordinary, the opposite of peculiar.' },
      { meaning: 'a kind of nut or fruit', kind: 'sounds-like', note: 'Peculiar starts like pecan and pear, but it means strange.' },
    ],
  },
  {
    id: 'conceal',
    word: 'conceal',
    pos: 'verb',
    grade: 4,
    stars: 4,
    meaning: 'to hide something so no one can see it',
    example: 'The squirrel concealed its nuts under the leaves.',
    misuse: 'She concealed her painting by hanging it in the hall for everyone to see.',
    synonyms: ['hide'],
    antonyms: ['reveal'],
    traps: [
      { meaning: 'to paint something blue', kind: 'far', note: 'Conceal is about hiding things.' },
      { meaning: 'to show something to everyone', kind: 'opposite', note: 'That is reveal, the opposite of conceal.' },
      { meaning: 'to stop a plan from happening', kind: 'look-alike', note: 'Conceal looks like cancel, but it means to hide.' },
    ],
  },
  // ---------------------------------------------------------------- Tomebeak (Epic, grade 5)
  {
    id: 'persevere',
    word: 'persevere',
    pos: 'verb',
    grade: 5,
    stars: 4,
    meaning: 'to keep trying even when something is hard',
    example: 'Lena persevered and finished the puzzle after many tries.',
    misuse: 'He persevered by quitting the moment it got hard.',
    synonyms: ['persist'],
    antonyms: ['quit'],
    traps: [
      { meaning: 'to sing very loudly', kind: 'far', note: 'Persevere is about not giving up.' },
      { meaning: 'to give up when it gets hard', kind: 'opposite', note: 'That is quitting, the opposite of persevere.' },
      { meaning: 'to keep food safe in a jar', kind: 'look-alike', note: 'Persevere looks like preserve, which means to keep food safe.' },
    ],
  },
  {
    id: 'consequence',
    word: 'consequence',
    pos: 'noun',
    grade: 5,
    stars: 4,
    meaning: 'something that happens because of something else',
    example: 'One consequence of staying up late was feeling tired at school.',
    misuse: 'She wore her new consequence to the party.',
    synonyms: ['result'],
    antonyms: ['cause'],
    traps: [
      { meaning: 'a long list of numbers', kind: 'far', note: 'A consequence is what happens because of something.' },
      { meaning: 'the reason something starts', kind: 'opposite', note: 'That is a cause. A consequence is what happens after.' },
      { meaning: 'a punishment', kind: 'too-narrow', note: 'Some consequences are punishments, but a consequence is any result.' },
    ],
  },
  {
    id: 'elaborate',
    word: 'elaborate',
    pos: 'adjective',
    grade: 5,
    stars: 5,
    meaning: 'full of careful details',
    example: 'The castle cake had elaborate towers, flags and windows.',
    misuse: 'Her elaborate drawing was just one plain line.',
    synonyms: ['detailed'],
    antonyms: ['simple'],
    traps: [
      { meaning: 'full of bubbles', kind: 'far', note: 'Elaborate is about details: lots of them.' },
      { meaning: 'plain and simple', kind: 'opposite', note: 'That is the opposite. Elaborate means full of details.' },
      { meaning: 'a room where scientists work', kind: 'look-alike', note: 'Elaborate has "labor" inside like laboratory, but it means very detailed.' },
    ],
  },
  {
    id: 'resolve',
    word: 'resolve',
    pos: 'verb',
    grade: 5,
    stars: 5,
    meaning: 'to settle or solve a problem',
    example: 'The friends resolved their argument by taking turns.',
    misuse: 'We resolved the problem by making it much worse.',
    synonyms: ['solve'],
    antonyms: [],
    traps: [
      { meaning: 'to read a book again', kind: 'word-part', note: 'Re- can mean again, but resolve means to settle a problem.' },
      { meaning: 'to start a new problem', kind: 'opposite', note: 'That is the opposite. Resolving ends a problem.' },
      { meaning: 'to spin around in a circle', kind: 'look-alike', note: 'Resolve looks like revolve, which means to spin.' },
    ],
  },
  // ---------------------------------------------------------------- Thesaurex (Legendary, grades 6 to 7)
  {
    id: 'resilient',
    word: 'resilient',
    pos: 'adjective',
    grade: 6,
    stars: 5,
    meaning: 'able to bounce back after something hard',
    example: 'The resilient town rebuilt quickly after the flood.',
    misuse: 'The resilient plant died at the first cold breeze and never grew back.',
    synonyms: ['tough'],
    antonyms: ['fragile'],
    traps: [
      { meaning: 'covered in scales', kind: 'far', note: 'Resilient is about bouncing back after something hard.' },
      { meaning: 'easily hurt and slow to recover', kind: 'opposite', note: 'That is the opposite. Resilient things bounce back.' },
      { meaning: 'silent and still', kind: 'look-alike', note: 'Resilient has "silent" hiding in its spelling, but it means able to bounce back.' },
    ],
  },
  {
    id: 'benevolent',
    word: 'benevolent',
    pos: 'adjective',
    grade: 7,
    stars: 5,
    meaning: 'kind and wanting to help others',
    example: 'The benevolent baker gave free bread to families in need.',
    misuse: 'The benevolent dragon stole every coin in the village.',
    synonyms: ['generous'],
    antonyms: ['cruel'],
    traps: [
      { meaning: 'very, very old', kind: 'far', note: 'Benevolent is about kindness.' },
      { meaning: 'mean and wanting to hurt others', kind: 'opposite', note: 'That is cruel, the opposite of benevolent.' },
      { meaning: 'having lots of money', kind: 'near', note: 'Bene- means good: benevolent means kind, not rich.' },
    ],
    parts: 'bene- (good)',
  },
  {
    id: 'ominous',
    word: 'ominous',
    pos: 'adjective',
    grade: 6,
    stars: 5,
    meaning: 'giving a feeling that something bad may happen',
    example: 'Ominous dark clouds rolled over the hill before the storm.',
    misuse: 'The ominous sunny morning made everyone smile and relax.',
    synonyms: ['threatening'],
    antonyms: ['hopeful'],
    traps: [
      { meaning: 'made of many colors', kind: 'far', note: 'Ominous is about a warning feeling.' },
      { meaning: 'bright and full of hope', kind: 'opposite', note: 'That is hopeful, the opposite of ominous.' },
      { meaning: 'very, very big', kind: 'sounds-like', note: 'Ominous ends like enormous, but it means something bad may happen.' },
    ],
  },
  {
    id: 'scrutinize',
    word: 'scrutinize',
    pos: 'verb',
    grade: 7,
    stars: 5,
    meaning: 'to look at something very closely and carefully',
    example: 'The detective scrutinized every footprint in the mud.',
    misuse: 'She scrutinized the map by tossing it aside without a look.',
    synonyms: ['examine'],
    antonyms: ['glance'],
    traps: [
      { meaning: 'to build with blocks', kind: 'far', note: 'Scrutinize is a way of looking: very closely.' },
      { meaning: 'to look quickly', kind: 'opposite', note: 'That is glancing, the opposite of scrutinize.' },
      { meaning: 'to scrub something clean', kind: 'sounds-like', note: 'Scrutinize starts like scrub, but it means to look very closely.' },
    ],
  },
];

/** Every word: the first pack, the Inkwood pack (half 1), the lake and library pack (half 2) and the words rare creatures grow into. */
export const WORDS: Word[] = [...BASE_WORDS, ...INKWOOD_WORDS, ...LAKE_WORDS, ...RARE_WORDS];

export const WORD: Record<string, Word> = Object.fromEntries(WORDS.map((w) => [w.id, w]));
