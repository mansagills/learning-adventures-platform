import type { Crest } from './content';

/**
 * The wardrobe: foam suit colors, crests (each suit is shaped by a letter or
 * a punctuation mark), hats, trails and finish dances. Everything is
 * cosmetic. Pieces open with stars and with show points, which every race
 * gives (points by place, plus a bonus for each gate right the first time),
 * so nothing is ever spent or lost.
 */

export type Hat = 'none' | 'cap' | 'party' | 'crown' | 'bucket' | 'bow' | 'tophat';
export type Trail = 'none' | 'bubbles' | 'stars' | 'confetti' | 'sparkles' | 'fireworks';
export type Dance = 'hop' | 'spin' | 'wave' | 'flip' | 'wiggle' | 'bow';

export type Slot = 'suit' | 'trim' | 'crest' | 'skin' | 'hat' | 'trail' | 'dance';

export interface Piece {
  id: string;
  slot: Slot;
  name: string;
  /** A color (suit, trim, skin) or a shape id (crest, hat, trail, dance). */
  value: number | string;
  /** What opens it: stars won, or show points earned. Nothing means open from the start. */
  stars?: number;
  points?: number;
}

const p = (slot: Slot, id: string, name: string, value: number | string, need: { stars?: number; points?: number } = {}): Piece => ({ id: `${slot}-${id}`, slot, name, value, ...need });

export const PIECES: Piece[] = [
  // Suit colors.
  p('suit', 'blue', 'Bay blue', 0x3f8cff),
  p('suit', 'pink', 'Bubblegum', 0xff5fa2),
  p('suit', 'green', 'Lime', 0x31c48d),
  p('suit', 'yellow', 'Sunny', 0xffc21a),
  p('suit', 'purple', 'Grape', 0x9b6bff, { points: 25 }),
  p('suit', 'orange', 'Tangerine', 0xff8a2a, { points: 60 }),
  p('suit', 'teal', 'Lagoon', 0x22b8a8, { stars: 2 }),
  p('suit', 'red', 'Cherry', 0xe8453c, { points: 120 }),
  p('suit', 'navy', 'Midnight', 0x223a70, { stars: 4 }),
  p('suit', 'gold', 'Gold star', 0xe0b030, { stars: 6 }),
  p('suit', 'snow', 'Snowcap', 0xe6f6ff, { stars: 8 }),
  p('suit', 'starlight', 'Starlight', 0x4a3aa8, { stars: 12 }),
  // Trim colors (the belt, gloves and crest).
  p('trim', 'yellow', 'Lemon', 0xffd23f),
  p('trim', 'white', 'Cloud', 0xfffaf0),
  p('trim', 'navy', 'Ink', 0x1d2b53),
  p('trim', 'mint', 'Mint', 0x9bf0c8, { points: 40 }),
  p('trim', 'pink', 'Rose', 0xff9ac8, { points: 90 }),
  p('trim', 'sky', 'Sky', 0x8fd3ff, { stars: 3 }),
  // Crests: letters and marks.
  p('crest', 'question', 'Question mark', 'question'),
  p('crest', 'exclaim', 'Exclamation point', 'exclaim'),
  p('crest', 'a', 'Capital A', 'a'),
  p('crest', 'o', 'Letter O', 'o', { points: 15 }),
  p('crest', 'comma', 'Comma', 'comma', { points: 45 }),
  p('crest', 't', 'Letter T', 't', { stars: 1 }),
  p('crest', 'z', 'Letter Z', 'z', { stars: 5 }),
  p('crest', 'apostrophe', 'Apostrophe', 'apostrophe', { stars: 7 }),
  p('crest', 'c', 'Capital C', 'c', { stars: 9 }),
  // Skin tones: all open from the start.
  p('skin', '1', 'Skin 1', 0xf0c9a8),
  p('skin', '2', 'Skin 2', 0xd9a47a),
  p('skin', '3', 'Skin 3', 0xa06b45),
  p('skin', '4', 'Skin 4', 0x8a5a3a),
  p('skin', '5', 'Skin 5', 0x6b4430),
  // Hats.
  p('hat', 'none', 'No hat', 'none'),
  p('hat', 'cap', 'Sports cap', 'cap', { points: 20 }),
  p('hat', 'bow', 'Big bow', 'bow', { points: 70 }),
  p('hat', 'bucket', 'Bucket hat', 'bucket', { stars: 2 }),
  p('hat', 'party', 'Party hat', 'party', { points: 150 }),
  p('hat', 'crown', 'Foam crown', 'crown', { stars: 6 }),
  p('hat', 'tophat', 'Show top hat', 'tophat', { stars: 11 }),
  // Trails.
  p('trail', 'none', 'No trail', 'none'),
  p('trail', 'bubbles', 'Bubbles', 'bubbles', { points: 30 }),
  p('trail', 'stars', 'Stars', 'stars', { stars: 3 }),
  p('trail', 'confetti', 'Confetti', 'confetti', { points: 100 }),
  p('trail', 'sparkles', 'Sparkles', 'sparkles', { points: 200 }),
  p('trail', 'fireworks', 'Fireworks', 'fireworks', { stars: 13 }),
  // Finish dances.
  p('dance', 'hop', 'Happy hop', 'hop'),
  p('dance', 'wave', 'Big wave', 'wave', { points: 10 }),
  p('dance', 'spin', 'Spin', 'spin', { stars: 1 }),
  p('dance', 'wiggle', 'Wiggle', 'wiggle', { points: 80 }),
  p('dance', 'flip', 'Flip', 'flip', { stars: 5 }),
  p('dance', 'bow', 'Take a bow', 'bow', { stars: 10 }),
];

export const SLOTS: Array<{ slot: Slot; name: string }> = [
  { slot: 'suit', name: 'Suit color' },
  { slot: 'trim', name: 'Trim color' },
  { slot: 'crest', name: 'Crest' },
  { slot: 'skin', name: 'Skin' },
  { slot: 'hat', name: 'Hat' },
  { slot: 'trail', name: 'Trail' },
  { slot: 'dance', name: 'Finish dance' },
];

export type Outfit = Record<Slot, string>;

export const DEFAULT_OUTFIT: Outfit = { suit: 'suit-blue', trim: 'trim-yellow', crest: 'crest-question', skin: 'skin-3', hat: 'hat-none', trail: 'trail-none', dance: 'dance-hop' };

export const isOpen = (pc: Piece, stars: number, points: number): boolean => (pc.stars === undefined || stars >= pc.stars) && (pc.points === undefined || points >= pc.points);

export const pieceById = (id: string): Piece | undefined => PIECES.find((x) => x.id === id);

/** What a locked piece needs, in plain words. */
export function needText(pc: Piece): string {
  if (pc.stars !== undefined) return `${pc.stars} star${pc.stars === 1 ? '' : 's'}`;
  if (pc.points !== undefined) return `${pc.points} show points`;
  return '';
}

/** Pieces that a gain from (stars, points) to (stars2, points2) just opened. */
export function newlyOpen(stars: number, points: number, stars2: number, points2: number): Piece[] {
  return PIECES.filter((pc) => !isOpen(pc, stars, points) && isOpen(pc, stars2, points2));
}

/** Clean an outfit from a save: unknown or locked pieces fall back to the default. */
export function cleanOutfit(raw: unknown, stars: number, points: number): Outfit {
  const r = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {};
  const out = { ...DEFAULT_OUTFIT };
  for (const { slot } of SLOTS) {
    const pc = typeof r[slot] === 'string' ? pieceById(r[slot] as string) : undefined;
    if (pc && pc.slot === slot && isOpen(pc, stars, points)) out[slot] = pc.id;
  }
  return out;
}

export interface Look {
  suit: number;
  trim: number;
  crest: Crest;
  skin: number;
  hat: Hat;
  trail: Trail;
  dance: Dance;
}

/** The look an outfit makes, for the 3D model. */
export function lookOf(o: Outfit): Look {
  const v = (slot: Slot) => (pieceById(o[slot]) ?? pieceById(DEFAULT_OUTFIT[slot])!).value;
  return { suit: v('suit') as number, trim: v('trim') as number, crest: v('crest') as Crest, skin: v('skin') as number, hat: v('hat') as Hat, trail: v('trail') as Trail, dance: v('dance') as Dance };
}
