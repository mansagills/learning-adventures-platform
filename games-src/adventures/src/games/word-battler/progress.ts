import type { BattlePlace } from '../../kit/worlds/storybook/farpages';
import { CREATURE } from './creatures';
import type { Knows, Skill, Way } from './rules';

/**
 * Word Battler's progress rules, with no screen code (unit tested in
 * tests/wb-game.test.ts): which creatures live in which grass, the Rare Glow
 * that brings out shy creatures, the trainers and their teams, mastering a
 * word, and the review list.
 */

/** The parts of the Inkwood with tall grass. Lexicon Summit has none: Thesaurex waits there. */
export type Region = 'meadow' | 'woods' | 'lake' | 'library';

/** Who you can meet in each region's tall grass (weights: higher = more often). */
export const POOLS: Record<Region, { common: Array<[string, number]>; shy: string[] }> = {
  meadow: {
    common: [
      ['mossnib', 3],
      ['puddlehop', 3],
      ['speckledrop', 2],
      ['thimblebug', 2],
    ],
    shy: ['commawren'],
  },
  woods: {
    common: [
      ['fernling', 3],
      ['nookbun', 2],
      ['hushfox', 2],
    ],
    shy: ['mistnewt'],
  },
  lake: {
    common: [
      ['ripplet', 3],
      ['bookback', 3],
      ['pleatcrab', 2],
    ],
    shy: ['glimmoth'],
  },
  library: {
    common: [
      ['prismew', 3],
      ['bookback', 1],
      ['scrollwyrm', 1],
    ],
    shy: ['tomebeak'],
  },
};

/** Clean answers (right first time, no hint) that fill the Rare Glow. */
export const GLOW_FULL = 8;
/** A friendly practice battle with a creature you already have adds this much glow. */
export const GLOW_PRACTICE = 2;
/** A word is mastered after clean answers (right first time, no hint) in this many different ways. */
export const MASTER_WAYS = 3;
/** The most creatures you take into a battle. */
export const TEAM_MAX = 3;

/** Steps (tiles walked in tall grass) before the next creature, from a 0-1 random number: 3 to 7. */
export function stepsToNext(r: number): number {
  return 3 + Math.floor(r * 5);
}

/**
 * The next creature in the grass. A full Rare Glow brings a shy one (one you
 * don't have yet first); otherwise one of the region's commons by weight.
 */
export function pickEncounter(region: Region, glow: number, owned: string[], r: number): { id: string; shy: boolean } {
  const pool = POOLS[region];
  if (glow >= GLOW_FULL) {
    const fresh = pool.shy.filter((id) => !owned.includes(id));
    const list = fresh.length ? fresh : pool.shy;
    return { id: list[Math.floor(r * list.length) % list.length], shy: true };
  }
  const total = pool.common.reduce((a, [, w]) => a + w, 0);
  let x = r * total;
  for (const [id, w] of pool.common) {
    if (x < w) return { id, shy: false };
    x -= w;
  }
  return { id: pool.common[0][0], shy: false };
}

// ------------------------------------------------------------------ trainers

export type TrainerId = 'ravi' | 'rook-gate' | 'mei' | 'rook-end' | 'joaquin' | 'rook-lake' | 'sela' | 'rook-summit';

export interface Trainer {
  id: TrainerId;
  /** The person (for the talk box). */
  person: 'ravi' | 'rook' | 'mei' | 'joaquin' | 'sela';
  name: string;
  team: string[];
  /** Where the battle is (its backdrop). */
  region: BattlePlace;
  /** Beat this trainer first. */
  after?: TrainerId;
  /** A Story Book page for winning. */
  page?: number;
}

export const TRAINERS: Record<TrainerId, Trainer> = {
  ravi: { id: 'ravi', person: 'ravi', name: 'Ravi', team: ['mossnib', 'puddlehop'], region: 'meadow', page: 1 },
  'rook-gate': { id: 'rook-gate', person: 'rook', name: 'Rook', team: ['speckledrop', 'thimblebug'], region: 'meadow', after: 'ravi' },
  mei: { id: 'mei', person: 'mei', name: 'Mei', team: ['fernling', 'hushfox'], region: 'woods', after: 'rook-gate', page: 2 },
  'rook-end': { id: 'rook-end', person: 'rook', name: 'Rook', team: ['nookbun', 'hushfox', 'fernling'], region: 'woods', after: 'mei' },
  joaquin: { id: 'joaquin', person: 'joaquin', name: 'Joaquín', team: ['ripplet', 'bookback', 'pleatcrab'], region: 'lake', after: 'rook-end', page: 3 },
  'rook-lake': { id: 'rook-lake', person: 'rook', name: 'Rook', team: ['speckledrop', 'mistnewt', 'pleatcrab'], region: 'lake', after: 'joaquin' },
  sela: { id: 'sela', person: 'sela', name: 'Dr. Sela', team: ['bookback', 'prismew', 'scrollwyrm'], region: 'library', after: 'rook-lake', page: 4 },
  'rook-summit': { id: 'rook-summit', person: 'rook', name: 'Rook', team: ['hushfox', 'pleatcrab', 'scrollwyrm'], region: 'summit', after: 'sela' },
};

/** The Story Book pages: one from each guide. All four open the book door of the arch to Lexicon Summit. */
export const PAGES = 4;

/** Where Rook waits, from the battles already won: the fence gap, the woods' edge, the lake bridge, then on the summit. */
export function rookSpot(beaten: TrainerId[]): 'gate' | 'end' | 'lake' | 'summit' {
  if (!beaten.includes('rook-gate')) return 'gate';
  if (!beaten.includes('rook-end')) return 'end';
  if (!beaten.includes('rook-lake')) return 'lake';
  return 'summit';
}

/** The trainer Rook is at each spot. */
export const ROOK_TRAINER: Record<'gate' | 'end' | 'lake' | 'summit', TrainerId> = { gate: 'rook-gate', end: 'rook-end', lake: 'rook-lake', summit: 'rook-summit' };

/** The two gates: the blank page folds away after Rook at the woods' edge; the arch opens with all four pages. */
export function gatesOpen(beaten: TrainerId[], pages: number[]): { page: boolean; arch: boolean } {
  return { page: beaten.includes('rook-end'), arch: pages.length >= PAGES };
}

export function canBattle(t: TrainerId, beaten: TrainerId[]): boolean {
  const after = TRAINERS[t].after;
  return !after || beaten.includes(after);
}

// ------------------------------------------------------------------ words

export interface WordProgress {
  /** The ways (moves) each word was answered right first time with no hint. */
  ways: Record<string, Way[]>;
  /** Words seen in any battle. */
  seen: string[];
  /** Words to practice (missed answers), newest last. */
  review: string[];
}

export function freshWords(): WordProgress {
  return { ways: {}, seen: [], review: [] };
}

/**
 * Record one answer. A clean answer counts once per way toward mastery
 * (defining a word, filling the blank, using it in a sentence, naming its
 * opposite, blocking with a word that means the same); a miss puts the word on
 * the review list (once).
 */
export function noteAnswer(p: WordProgress, wordId: string, right: boolean, clean: boolean, way: Way): void {
  if (!p.seen.includes(wordId)) p.seen.push(wordId);
  if (right && clean) {
    const list = (p.ways[wordId] ??= []);
    if (!list.includes(way)) list.push(way);
  }
  if (!right && !p.review.includes(wordId)) p.review.push(wordId);
}

export function mastered(p: WordProgress, wordId: string): boolean {
  return (p.ways[wordId]?.length ?? 0) >= MASTER_WAYS;
}

/** A review word answered right in practice comes off the list. */
export function practiced(p: WordProgress, wordId: string, right: boolean): void {
  if (right) p.review = p.review.filter((w) => w !== wordId);
}

/** What the battle's hand dealer needs to know about the child's words. */
export function knows(p: WordProgress): Knows {
  return {
    mastered: (id) => mastered(p, id),
    ways: (id) => p.ways[id] ?? [],
    review: p.review,
    seen: (id) => p.seen.includes(id),
  };
}

/**
 * Mastering a word can make a rare creature on your team grow: it learns the
 * harder word in the same place. Returns the creatures that grew and their new words.
 */
export function grewInto(owned: string[], wordId: string): Array<{ creature: string; word: string }> {
  const out: Array<{ creature: string; word: string }> = [];
  for (const id of owned) {
    const c = CREATURE[id];
    const i = c?.grows ? c.words.indexOf(wordId) : -1;
    if (i >= 0) out.push({ creature: id, word: c.grows![i] });
  }
  return out;
}

/** The rare creatures you own that grow, for the Word Book. */
export function growers(owned: string[]): string[] {
  return owned.filter((id) => CREATURE[id]?.grows);
}

/** The skill an answer practiced, in plain words for the grown-ups page. */
export const SKILL_NAME: Record<Skill, string> = {
  meaning: 'Word meanings',
  relation: 'Same and opposite words',
  context: 'Words in sentences',
};

// ------------------------------------------------------------------ Inkpip's ink

export const INK_COLORS = [
  { id: 'blue', name: 'Midnight blue', main: '#3d63c9', belly: '#9fc2f2' },
  { id: 'teal', name: 'Pond teal', main: '#2f8f8a', belly: '#9fe0d6' },
  { id: 'berry', name: 'Berry red', main: '#b8487a', belly: '#f2b4cc' },
] as const;
export type InkColor = (typeof INK_COLORS)[number]['id'];

export const NICKNAMES = ['Inkpip', 'Pip', 'Splotch', 'Dot', 'Blot', 'Squiggle'] as const;
