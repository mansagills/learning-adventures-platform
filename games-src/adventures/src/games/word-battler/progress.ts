import { CREATURE } from './creatures';
import type { Skill } from './rules';

/**
 * Word Battler's progress rules, with no screen code (unit tested in
 * tests/wb-game.test.ts): which creatures live in which grass, the Rare Glow
 * that brings out shy creatures, the trainers and their teams, mastering a
 * word, and the review list.
 */

export type Region = 'meadow' | 'woods';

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
};

/** Clean answers (right first time, no hint) that fill the Rare Glow. */
export const GLOW_FULL = 8;
/** A friendly practice battle with a creature you already have adds this much glow. */
export const GLOW_PRACTICE = 2;
/** A word is mastered after clean answers in this many different battles. */
export const MASTER_BATTLES = 3;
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

export type TrainerId = 'ravi' | 'rook-gate' | 'mei' | 'rook-end';

export interface Trainer {
  id: TrainerId;
  /** The person (for the talk box). */
  person: 'ravi' | 'rook' | 'mei';
  name: string;
  team: string[];
  region: Region;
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
};

export function canBattle(t: TrainerId, beaten: TrainerId[]): boolean {
  const after = TRAINERS[t].after;
  return !after || beaten.includes(after);
}

// ------------------------------------------------------------------ words

export interface WordProgress {
  /** Battles (by number) with a clean answer for each word. */
  clean: Record<string, number[]>;
  /** Words seen in any battle. */
  seen: string[];
  /** Words to practice (missed answers), newest last. */
  review: string[];
}

export function freshWords(): WordProgress {
  return { clean: {}, seen: [], review: [] };
}

/**
 * Record one answer. A clean answer counts once per battle toward mastery;
 * a miss puts the word on the review list (once).
 */
export function noteAnswer(p: WordProgress, battle: number, wordId: string, right: boolean, clean: boolean): void {
  if (!p.seen.includes(wordId)) p.seen.push(wordId);
  if (clean) {
    const list = (p.clean[wordId] ??= []);
    if (!list.includes(battle)) list.push(battle);
  }
  if (!right && !p.review.includes(wordId)) p.review.push(wordId);
}

export function mastered(p: WordProgress, wordId: string): boolean {
  return (p.clean[wordId]?.length ?? 0) >= MASTER_BATTLES;
}

/** A review word answered right in practice comes off the list. */
export function practiced(p: WordProgress, wordId: string, right: boolean): void {
  if (right) p.review = p.review.filter((w) => w !== wordId);
}

/** All the words of your creatures (the Word Book's word list), in creature order. */
export function teamWords(owned: string[]): string[] {
  return owned.flatMap((id) => CREATURE[id]?.words ?? []);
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
