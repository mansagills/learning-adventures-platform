import { CREATURE, CREATURES, RARITY, type Creature } from './creatures';
import { FILLS } from './fills';
import { WORD, type Trap, type Word } from './words';

/**
 * Word Battler's rules, with no screen code, so they can be unit tested.
 *
 * - Attack: play one card from a dealt hand of three. Each card is a word
 *   with a move: Define it, Fill the blank, Use it in a sentence, or name its
 *   Opposite. Damage comes from the word's power stars. Right first time is
 *   full damage, right after a hint is half, wrong fizzles (nothing else is
 *   lost). The hand favors words the child is still learning.
 * - Block: when the other creature attacks, pick its word's synonym to stop
 *   the hit. At level 3 a Counter asks for the antonym and bounces some
 *   damage back.
 * - Rest: pick the sentence that uses a word correctly to heal.
 * - Swap: change creatures (uses the turn).
 */

export const STAR_DAMAGE = [0, 10, 14, 19, 25, 32] as const;
/** The other side hits softer than the child, so easy words still win (only slower). */
export const FOE_SCALE = 0.6;
export const REST_HEAL = 15;
/** A Counter bounces back this share of the blocked hit. */
export const COUNTER_SHARE = 0.5;

export function attackDamage(stars: number, hinted: boolean): number {
  const d = STAR_DAMAGE[stars] ?? 0;
  return hinted ? Math.round(d / 2) : d;
}

export function foeDamage(stars: number): number {
  return Math.round((STAR_DAMAGE[stars] ?? 0) * FOE_SCALE);
}

// ------------------------------------------------------------------ the learner model

export type Skill = 'meaning' | 'relation' | 'context';
export type Level = 1 | 2 | 3;

export interface Learner {
  level: Record<Skill, Level>;
  /** Clean answers (first try, no hint) in a row, per skill. */
  run: Record<Skill, number>;
  /** Misses in a row, per skill. */
  miss: Record<Skill, number>;
  /** Words to bring back soon. */
  review: string[];
}

export function newLearner(): Learner {
  return { level: { meaning: 1, relation: 1, context: 1 }, run: { meaning: 0, relation: 0, context: 0 }, miss: { meaning: 0, relation: 0, context: 0 }, review: [] };
}

/** Up a level after two clean answers in a row, down after two misses in a row. */
export function record(l: Learner, skill: Skill, right: boolean, clean: boolean, wordId?: string): void {
  if (right && clean) {
    l.miss[skill] = 0;
    if (++l.run[skill] >= 2 && l.level[skill] < 3) {
      l.level[skill] = (l.level[skill] + 1) as Level;
      l.run[skill] = 0;
    }
  } else if (!right) {
    l.run[skill] = 0;
    if (wordId && !l.review.includes(wordId)) l.review.push(wordId);
    if (++l.miss[skill] >= 2 && l.level[skill] > 1) {
      l.level[skill] = (l.level[skill] - 1) as Level;
      l.miss[skill] = 0;
    }
  } else l.run[skill] = 0;
}

// ------------------------------------------------------------------ questions

export interface Choice {
  text: string;
  right: boolean;
  /** For a wrong choice: why it is wrong. */
  note?: string;
  kind?: Trap['kind'] | 'right';
}

/** A small seeded random number source, so tests can repeat a shuffle. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

export function shuffle<T>(a: T[], rnd: () => number): T[] {
  const out = a.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * The meaning choices for an attack. Level 1: the right meaning and the two
 * easiest traps (the example sentence is shown). Level 2: the two closest
 * traps, no sentence. Level 3: all three traps.
 */
export function meaningChoices(w: Word, level: Level, rnd: () => number): Choice[] {
  const traps = level === 1 ? w.traps.slice(0, 2) : level === 2 ? w.traps.slice(1) : w.traps.slice();
  const opts: Choice[] = [{ text: w.meaning, right: true, kind: 'right' }, ...traps.map((t) => ({ text: t.meaning, right: false, note: t.note, kind: t.kind }))];
  return shuffle(opts, rnd);
}

/** Does this level ask a Counter (antonym) instead of a Block (synonym)? */
export function isCounter(w: Word, level: Level): boolean {
  return level === 3 && w.antonyms.length > 0;
}

/**
 * The choices for a Block (pick the word that means almost the same) or, at
 * level 3, a Counter (pick the word that means the opposite). The wrong
 * choices are the other relation and a word from another creature.
 */
export function blockChoices(w: Word, level: Level, rnd: () => number): Choice[] {
  return relationChoices(w, isCounter(w, level) ? 'opposite' : 'same', rnd);
}

/** Pick the word that means almost the same, or the opposite (the Opposite move, a Counter). */
export function relationChoices(w: Word, want: 'same' | 'opposite', rnd: () => number): Choice[] {
  const counter = want === 'opposite' && w.antonyms.length > 0;
  const right = counter ? w.antonyms[0] : w.synonyms[0];
  const opts: Choice[] = [{ text: right, right: true, kind: 'right' }];
  if (counter) opts.push({ text: w.synonyms[0], right: false, kind: 'opposite', note: `${cap(w.synonyms[0])} means almost the same as ${w.word}, not the opposite.` });
  else if (w.antonyms.length) opts.push({ text: w.antonyms[0], right: false, kind: 'opposite', note: `${cap(w.antonyms[0])} means the opposite of ${w.word}.` });
  // a filler: another word's synonym that has nothing to do with this one (and is not close in meaning)
  const others = Object.values(WORD).filter((o) => o.id !== w.id && !w.synonyms.includes(o.synonyms[0]) && !w.antonyms.includes(o.synonyms[0]) && o.synonyms[0] !== right && !tooClose(o.synonyms[0], [...w.synonyms, ...w.antonyms]));
  while (opts.length < 3 && others.length) {
    const o = others.splice(Math.floor(rnd() * others.length), 1)[0];
    if (opts.some((c) => c.text === o.synonyms[0])) continue;
    opts.push({ text: o.synonyms[0], right: false, kind: 'far', note: `${cap(o.synonyms[0])} goes with ${o.word}, not ${w.word}.` });
  }
  return shuffle(opts, rnd);
}

/** Fill the blank: the word in the form the sentence needs, and two words that do not fit. */
export function blankChoices(w: Word, rnd: () => number): Choice[] {
  const f = FILLS[w.id];
  if (!f) return [];
  return shuffle(
    [
      { text: f.answer, right: true, kind: 'right' as const },
      ...f.wrong.map((x) => ({ text: x, right: false, kind: 'near' as const, note: `${cap(x)} does not fit this sentence.` })),
    ],
    rnd,
  );
}

/**
 * Synonyms of different words that are too close to be a fair wrong choice
 * for each other (sneak and creep, soaked and moist). Add a group when a new
 * word pack brings a near twin.
 */
export const CLOSE: readonly string[][] = [
  ['sneak', 'creep', 'scamper'],
  ['soaked', 'moist'],
  ['careful', 'watchful'],
  ['silent', 'soft'],
  ['bold', 'strong'],
  ['fix', 'solve'],
  ['disappear', 'hide'],
  ['roam', 'trip', 'ramble'],
  ['jump', 'glide'],
  ['fall', 'dive', 'topple', 'teeter'],
  ['stable', 'strong'],
  ['guard', 'cover', 'hide', 'disguise'],
  ['weird', 'odd'],
  ['glowing', 'gleaming', 'flicker'],
  ['captivate', 'amaze'],
  ['ponder', 'examine'],
  ['exact', 'detailed', 'thorough'],
  ['withstand', 'persist', 'tough'],
  ['immense', 'huge'],
  ['agile', 'fast'],
  ['smooth', 'slick', 'soft'],
  ['calm', 'silent'],
];

/** Is `a` close in meaning to any of `to` (the same CLOSE group)? */
export function tooClose(a: string, to: string[]): boolean {
  return CLOSE.some((g) => g.includes(a) && to.some((t) => t !== a && g.includes(t)));
}

/** The two sentences for a Rest: one uses the word right, one wrong. */
export function restChoices(w: Word, rnd: () => number): Choice[] {
  return shuffle(
    [
      { text: w.example, right: true, kind: 'right' },
      { text: w.misuse, right: false, kind: 'near', note: `That one doesn't fit: ${w.word} means ${w.meaning}.` },
    ],
    rnd,
  );
}

export function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ------------------------------------------------------------------ the battle

export interface Fighter {
  id: string;
  energy: number;
  max: number;
}

export interface Battle {
  team: Fighter[];
  active: number;
  /** The creature you face now. */
  foe: Fighter;
  /** All the other side's creatures (one for a wild battle, two or three for a trainer). */
  foes: Fighter[];
  foeAt: number;
  /** Which of the foe's words it uses next. */
  foeNext: number;
  turns: number;
  /** Words played as attack cards this battle (they are dealt again only when fresh words run out). */
  used: string[];
  /** The word played last: never dealt again on the very next turn. */
  last?: string;
  /** How many hands each word was dealt in this battle, so words that were dealt but not played take turns too. */
  shown: Record<string, number>;
  /** The words in the last hand dealt, which sit lower in the next hand. */
  hand?: string[];
}

export function fighter(id: string): Fighter {
  const c: Creature = CREATURE[id];
  const max = RARITY[c.rarity].energy;
  return { id, energy: max, max };
}

/** A wild creature's energy is set so easy words still win: about five 1 or 2 star hits. */
export function wildFighter(id: string): Fighter {
  const c = CREATURE[id];
  const max = Math.max(48, RARITY[c.rarity].energy + 12);
  return { id, energy: max, max };
}

/**
 * A new battle. One foe is a wild creature (with a little more energy, so
 * there is time to learn its words); a list is a trainer's team, at normal
 * energy, one after another.
 */
export function newBattle(team: string[], foe: string | string[]): Battle {
  const foes = typeof foe === 'string' ? [wildFighter(foe)] : foe.map(fighter);
  return { team: team.map(fighter), active: 0, foe: foes[0], foes, foeAt: 0, foeNext: 0, turns: 0, used: [], shown: {} };
}

/** After a foe naps, the trainer sends the next one. False when there is no one left. */
export function nextFoe(b: Battle): boolean {
  if (b.foeAt >= b.foes.length - 1) return false;
  b.foeAt++;
  b.foe = b.foes[b.foeAt];
  b.foeNext = 0;
  return true;
}

export function activeFighter(b: Battle): Fighter {
  return b.team[b.active];
}

export function hit(f: Fighter, amount: number): number {
  const before = f.energy;
  f.energy = Math.max(0, f.energy - amount);
  return before - f.energy;
}

export function heal(f: Fighter, amount: number): number {
  const before = f.energy;
  f.energy = Math.min(f.max, f.energy + amount);
  return f.energy - before;
}

export function napping(f: Fighter): boolean {
  return f.energy <= 0;
}

/** The foe's next word: it goes round its four words in order. */
export function foeWord(b: Battle): Word {
  const c = CREATURE[b.foe.id];
  const w = WORD[c.words[b.foeNext % c.words.length]];
  b.foeNext++;
  return w;
}

/** The next creature able to battle, or -1 when the whole team is napping. */
export function nextAwake(b: Battle): number {
  for (let k = 1; k <= b.team.length; k++) {
    const i = (b.active + k) % b.team.length;
    if (!napping(b.team[i])) return i;
  }
  return -1;
}

export type Outcome = 'won' | 'lost' | null;

export function outcome(b: Battle): Outcome {
  if (b.foes.every(napping)) return 'won';
  if (b.team.every(napping)) return 'lost';
  return null;
}

/** The four words a creature battles with when it is wild or on a trainer's team. */
export function wordsOf(id: string): Word[] {
  return CREATURE[id].words.map((w) => WORD[w]);
}

// ------------------------------------------------------------------ moves and the dealt hand

/**
 * The four attack moves, four ways to know a word. Each card in a hand is a
 * word with a move. "same" is a Block (the foe's word: pick the word that
 * means almost the same); it counts as a way of knowing too.
 */
export type Move = 'define' | 'blank' | 'sentence' | 'opposite';
export type Way = Move | 'same';
export const WAYS: readonly Way[] = ['define', 'blank', 'sentence', 'opposite', 'same'];
export const WAY_NAME: Record<Way, string> = { define: 'Define', blank: 'Fill the blank', sentence: 'Use it', opposite: 'Opposite', same: 'Block' };

export const MOVE: Record<Move, { name: string; skill: Skill; tip: string }> = {
  define: { name: 'Define', skill: 'meaning', tip: 'Pick what it means' },
  blank: { name: 'Fill the blank', skill: 'context', tip: 'Find the hidden word' },
  sentence: { name: 'Use it', skill: 'context', tip: 'Pick the right sentence' },
  opposite: { name: 'Opposite', skill: 'relation', tip: 'Pick its opposite' },
};

/** The moves a word can be played with: every word can Define and Use it; Fill the blank needs a sentence, Opposite an antonym. */
export function movesFor(w: Word): Move[] {
  const m: Move[] = ['define', 'sentence'];
  if (FILLS[w.id]) m.push('blank');
  if (w.antonyms.length) m.push('opposite');
  return m;
}

export interface Card {
  word: string;
  move: Move;
}

/** What the hand dealer knows about the child's words. */
export interface Knows {
  mastered: (wordId: string) => boolean;
  /** The ways a word was already answered right first time with no hint. */
  ways: (wordId: string) => readonly Way[];
  /** Missed words to bring back. */
  review: readonly string[];
  /** Words the child has met before; leave it out to treat every word as met. */
  seen?: (wordId: string) => boolean;
}

/** Base words (not the rare creatures' grown words) of these grades. */
export function wordsOfGrades(grades: readonly number[]): string[] {
  return CREATURES.flatMap((c) => c.words).filter((id) => grades.includes(WORD[id].grade));
}

/**
 * A rare creature's own words right now: in each of its four places, its
 * word until you master it, then the harder word it grows into until you
 * master that too. Ordinary creatures have none.
 */
export function ownWords(id: string, mastered: (wordId: string) => boolean): string[] {
  const c = CREATURE[id];
  if (!c.grows) return [];
  const out: string[] = [];
  c.words.forEach((base, i) => {
    if (!mastered(base)) out.push(base);
    else if (!mastered(c.grows![i])) out.push(c.grows![i]);
  });
  return out;
}

/**
 * The words your creature deals its hand from: every word of its rarity's
 * grades (24 for a common creature, 16 for an uncommon one), plus a rare
 * creature's own words. A small pool borrows the grade below.
 */
export function handPool(id: string, mastered: (wordId: string) => boolean): { pool: string[]; own: string[] } {
  const grades = RARITY[CREATURE[id].rarity].grades;
  let pool = wordsOfGrades(grades);
  if (pool.length < 8) pool = [...pool, ...wordsOfGrades([Math.min(...grades) - 1])];
  const own = ownWords(id, mastered);
  return { pool: [...new Set([...own, ...pool])], own };
}

/**
 * Deal a hand of cards (three for an attack). The dealer favors words the
 * child is still learning:
 * - one card is a rare creature's own word (when it has one to learn),
 * - one card is a missed word to review (when there is one),
 * - then words not played yet this battle (the ones dealt least first), then
 *   played ones, and mastered words only when nothing else is left,
 * - at most one brand-new word per hand while there are met words not yet
 *   played this battle to practice,
 * - never the word played on the turn before, and words from the last hand
 *   only when there is little else to deal.
 * Each word gets a move it has not been answered with yet (a new word is
 * always Define, so its meaning comes first), and the moves differ across
 * the hand when they can.
 */
export function dealHand(
  pool: readonly string[],
  b: { used: readonly string[]; last?: string; shown?: Readonly<Record<string, number>>; hand?: readonly string[] },
  k: Knows,
  rnd: () => number,
  n = 3,
  own: readonly string[] = [],
): Card[] {
  const ok = [...new Set(pool)].filter((id) => WORD[id] && id !== b.last);
  const seen = k.seen ?? (() => true);
  const rank = (id: string) =>
    (k.mastered(id) ? 100 : 0) + (b.used.includes(id) ? 4 : 0) + (b.hand?.includes(id) ? 4 : 0) + Math.min(b.shown?.[id] ?? 0, 9);
  const pick: string[] = [];
  const add = (id: string | undefined) => {
    if (id && !pick.includes(id) && pick.length < n) pick.push(id);
  };
  const byRank = (ids: string[]) => shuffle(ids, rnd).sort((a, c) => rank(a) - rank(c));
  add(byRank(own.filter((id) => ok.includes(id) && !k.mastered(id)))[0]);
  add(byRank(k.review.filter((id) => ok.includes(id) && !k.mastered(id)))[0]);
  const rest = byRank(ok.filter((id) => !pick.includes(id)));
  const practice = rest.filter((id) => seen(id) && !k.mastered(id));
  let fresh = pick.filter((id) => !seen(id)).length;
  for (const id of rest) {
    if (pick.length >= n) break;
    if (!seen(id) && fresh >= 1 && practice.some((p) => !pick.includes(p))) continue;
    if (!seen(id)) fresh++;
    add(id);
  }
  for (const id of rest) add(id);
  const moves = new Set<Move>();
  return pick.map((id) => {
    const w = WORD[id];
    const can = seen(id) ? movesFor(w) : (['define'] as Move[]);
    const done = k.ways(id);
    const fresh = can.filter((m) => !done.includes(m));
    let opts = fresh.filter((m) => !moves.has(m));
    if (!opts.length) opts = fresh.length ? fresh : can.filter((m) => !moves.has(m));
    if (!opts.length) opts = can;
    const move = opts[Math.floor(rnd() * opts.length) % opts.length];
    moves.add(move);
    return { word: id, move };
  });
}

/** A hand was dealt: count it, so the next hands rotate to other words. */
export function dealt(b: Battle, hand: readonly Card[]): void {
  for (const c of hand) b.shown[c.word] = (b.shown[c.word] ?? 0) + 1;
  b.hand = hand.map((c) => c.word);
}

/** A card was played: its word is used for this battle and sits out the next turn. */
export function playCard(b: Battle, wordId: string): void {
  if (!b.used.includes(wordId)) b.used.push(wordId);
  b.last = wordId;
}

/** The bond words a child learns to befriend a creature: three, or five for the legendary Thesaurex. */
export function bondWords(id: string): Word[] {
  const c = CREATURE[id];
  const ids = c.extraBond ? [...c.words, c.extraBond] : c.words.slice(0, 3);
  return ids.map((w) => WORD[w]);
}
