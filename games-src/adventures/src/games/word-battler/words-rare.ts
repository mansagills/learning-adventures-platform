import type { Word } from './words';

/**
 * Words that rare creatures grow into. A rare creature to collect (a shy one
 * that only the Rare Glow brings out, or a Rare, Epic or Legendary one) keeps
 * its own four words, and when the child masters one of them the creature
 * learns the harder word in the same place (creatures.ts, `grows`). These
 * words are one grade up (grade 4, the Rare tier, 3 or 4 stars). Same rules as
 * words.ts. They are not in the shared word pool that other creatures draw
 * their cards from, so each one belongs to its creature.
 *
 * Half 1: Commawren and Mistnewt. Glimmoth, Tomebeak and Thesaurex get theirs
 * with half 2.
 */
export const RARE_WORDS: Word[] = [
  // ---------------------------------------------------------------- Commawren grows into these
  {
    id: 'hesitate',
    word: 'hesitate',
    pos: 'verb',
    grade: 4,
    stars: 3,
    meaning: 'to stop for a moment because you are not sure',
    example: 'Mia hesitated at the edge of the pool before she jumped in.',
    misuse: 'The racecar hesitated and zoomed straight to the finish line.',
    synonyms: ['delay'],
    antonyms: ['rush'],
    traps: [
      { meaning: 'to paint with your fingers', kind: 'far', note: 'Hesitate is about waiting a moment because you are not sure.' },
      { meaning: 'to rush ahead without stopping', kind: 'opposite', note: 'That is the opposite. Hesitate means to stop for a moment because you are not sure.' },
      { meaning: 'to stop because you are finished', kind: 'near', note: 'Hesitating is a short stop while you decide, not stopping because you are done.' },
    ],
  },
  {
    id: 'nestle',
    word: 'nestle',
    pos: 'verb',
    grade: 4,
    stars: 3,
    meaning: 'to settle into a warm, safe, cozy spot',
    example: 'The kitten nestled into the soft blanket and fell asleep.',
    misuse: 'The kitten nestled into the cold, prickly rocks and ran away.',
    synonyms: ['snuggle'],
    antonyms: [],
    traps: [
      { meaning: 'to build a house out of bricks', kind: 'far', note: 'Nestle is about settling in somewhere cozy, not building.' },
      { meaning: 'to build a nest for eggs', kind: 'look-alike', note: 'Nestle looks like nest, but it means to settle into a cozy spot.' },
      { meaning: 'to sit down anywhere at all', kind: 'near', note: 'Nestling is more than sitting: you settle in somewhere warm and cozy.' },
    ],
  },
  {
    id: 'warble',
    word: 'warble',
    pos: 'verb',
    grade: 4,
    stars: 3,
    meaning: 'to sing with quick, trembling notes, like a bird',
    example: 'A little wren warbled from the top of the fence.',
    misuse: 'The dump truck warbled its heavy load of rocks onto the road.',
    synonyms: ['sing'],
    antonyms: [],
    traps: [
      { meaning: 'to dig a deep hole', kind: 'far', note: 'Warble is a kind of singing, not digging.' },
      { meaning: 'to wobble back and forth', kind: 'sounds-like', note: 'Warble sounds a bit like wobble, but it means to sing with quick, trembling notes.' },
      { meaning: 'to talk very loudly', kind: 'near', note: 'Warbling is singing with quick little notes, not loud talking.' },
    ],
  },
  {
    id: 'ascend',
    word: 'ascend',
    pos: 'verb',
    grade: 4,
    stars: 4,
    meaning: 'to go up or climb',
    example: 'The hikers ascended the hill to watch the sunrise.',
    misuse: 'The heavy rock ascended to the bottom of the lake.',
    synonyms: ['rise'],
    antonyms: ['descend'],
    traps: [
      { meaning: 'to cook something slowly', kind: 'far', note: 'Ascend is about going up.' },
      { meaning: 'to go down', kind: 'opposite', note: 'That is the opposite. Ascend means to go up, and descend means to go down.' },
      { meaning: 'to send something away', kind: 'sounds-like', note: 'Ascend has send inside it, but it means to go up.' },
    ],
  },
  // ---------------------------------------------------------------- Mistnewt grows into these
  {
    id: 'meander',
    word: 'meander',
    pos: 'verb',
    grade: 4,
    stars: 3,
    meaning: 'to move slowly along a path that curves and bends',
    example: 'The stream meandered through the meadow in big, lazy loops.',
    misuse: 'The arrow meandered straight to the middle of the target.',
    synonyms: ['ramble'],
    antonyms: [],
    traps: [
      { meaning: 'to mix paint with water', kind: 'far', note: 'Meander is a way of moving: slowly, with lots of bends.' },
      { meaning: 'to rush in a straight line', kind: 'opposite', note: 'That is the opposite. Meandering is slow, with lots of curves.' },
      { meaning: 'to be lost and scared', kind: 'near', note: 'Meandering means winding along slowly, not being lost.' },
    ],
  },
  {
    id: 'dense',
    word: 'dense',
    pos: 'adjective',
    grade: 4,
    stars: 3,
    meaning: 'thick, with everything packed closely together',
    example: 'The fog was so dense that we could not see the trail.',
    misuse: 'The fog was so dense that we could see for miles and miles.',
    synonyms: ['thick'],
    antonyms: ['thin'],
    traps: [
      { meaning: 'happy and full of jokes', kind: 'far', note: 'Dense is about how thick and packed something is.' },
      { meaning: 'thin and spread out', kind: 'opposite', note: 'That is the opposite. Dense means thick and packed closely together.' },
      { meaning: 'dark black in color', kind: 'near', note: 'Dense things can look dark, but dense means thick and packed together.' },
    ],
  },
  {
    id: 'dissolve',
    word: 'dissolve',
    pos: 'verb',
    grade: 4,
    stars: 4,
    meaning: 'to mix into a liquid until you cannot see it anymore',
    example: 'The sugar dissolved in my warm tea.',
    misuse: 'The rock dissolved when I put it on the dry shelf.',
    synonyms: ['melt'],
    antonyms: [],
    traps: [
      { meaning: 'to fold paper into a shape', kind: 'far', note: 'Dissolve is about mixing into a liquid until it is gone from sight.' },
      { meaning: 'to break into big chunks', kind: 'near', note: 'Dissolving mixes something in until you cannot see it, not into chunks.' },
      { meaning: 'to boil water', kind: 'topic', note: 'Dissolving often happens in water, but it means mixing in until you cannot see it.' },
    ],
  },
  {
    id: 'inquisitive',
    word: 'inquisitive',
    pos: 'adjective',
    grade: 4,
    stars: 4,
    meaning: 'eager to ask questions and find things out',
    example: 'The inquisitive girl asked the zookeeper ten questions about the otters.',
    misuse: 'The inquisitive boy never wanted to know anything about anything.',
    synonyms: ['curious'],
    antonyms: ['uninterested'],
    traps: [
      { meaning: 'covered in sticky mud', kind: 'far', note: 'Inquisitive is about wanting to find things out.' },
      { meaning: 'not wanting to know anything', kind: 'opposite', note: 'That is the opposite. Inquisitive means eager to ask and find out.' },
      { meaning: 'already knowing all the answers', kind: 'near', note: 'Inquisitive people want to learn. It means eager to ask, not already knowing.' },
    ],
  },
];
