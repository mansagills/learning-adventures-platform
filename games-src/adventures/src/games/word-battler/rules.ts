import { CREATURE, RARITY, type Creature } from './creatures';
import { WORD, type Trap, type Word } from './words';

/**
 * Word Battler's rules, with no screen code, so they can be unit tested.
 *
 * - Attack: pick the meaning of one of your words. Damage comes from the
 *   word's power stars. Right first time is full damage, right after a hint
 *   is half, wrong fizzles (nothing else is lost).
 * - Block: when the other creature attacks, pick its word's synonym to stop
 *   the hit. At level 3 a Counter asks for the antonym and bounces some
 *   damage back.
 * - Rest: pick the sentence that uses one of your words correctly to heal.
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
  const counter = isCounter(w, level);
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
  ['roam', 'trip'],
  ['jump', 'glide'],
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
  /**
   * Words this creature has attacked with since its words last all had a
   * turn. A used word rests until the others have been used, so a child
   * cannot win by picking the one word they already know over and over.
   */
  used: string[];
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
}

export function fighter(id: string): Fighter {
  const c: Creature = CREATURE[id];
  const max = RARITY[c.rarity].energy;
  return { id, energy: max, max, used: [] };
}

/** A wild creature's energy is set so easy words still win: about five 1 or 2 star hits. */
export function wildFighter(id: string): Fighter {
  const c = CREATURE[id];
  const max = Math.max(48, RARITY[c.rarity].energy + 12);
  return { id, energy: max, max, used: [] };
}

/**
 * A new battle. One foe is a wild creature (with a little more energy, so
 * there is time to learn its words); a list is a trainer's team, at normal
 * energy, one after another.
 */
export function newBattle(team: string[], foe: string | string[]): Battle {
  const foes = typeof foe === 'string' ? [wildFighter(foe)] : foe.map(fighter);
  return { team: team.map(fighter), active: 0, foe: foes[0], foes, foeAt: 0, foeNext: 0, turns: 0 };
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

/** True when a word is resting: it was used and the creature's other words have not all had a turn yet. */
export function resting(f: Fighter, wordId: string): boolean {
  return CREATURE[f.id].words.length > 1 && f.used.includes(wordId);
}

/**
 * Mark a word as used for an attack (right or wrong). Once every word has had
 * a turn they all wake up again, except the one just used, so no word is ever
 * picked twice in a row.
 */
export function useWord(f: Fighter, wordId: string): void {
  if (!f.used.includes(wordId)) f.used.push(wordId);
  if (f.used.length >= CREATURE[f.id].words.length) f.used = [wordId];
}

/** The words a creature attacks with. */
export function wordsOf(id: string): Word[] {
  return CREATURE[id].words.map((w) => WORD[w]);
}

/** The three bond words a child learns to befriend a creature. */
export function bondWords(id: string): Word[] {
  return CREATURE[id].words.slice(0, 3).map((w) => WORD[w]);
}
