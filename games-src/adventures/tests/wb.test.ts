import { describe, expect, it } from 'vitest';
import { CREATURE, CREATURES, RARITY } from '../src/games/word-battler/creatures';
import { WORD, WORDS } from '../src/games/word-battler/words';
import {
  attackDamage,
  blockChoices,
  bondWords,
  foeDamage,
  foeWord,
  heal,
  hit,
  isCounter,
  meaningChoices,
  newBattle,
  newLearner,
  nextAwake,
  outcome,
  record,
  restChoices,
  seeded,
} from '../src/games/word-battler/rules';
import { paintCreature } from '../src/kit/worlds/storybook/creatures';

describe('Word Battler: the words', () => {
  it('every word is complete', () => {
    for (const w of WORDS) {
      expect(w.word, w.id).toBeTruthy();
      expect(w.meaning.length, w.id).toBeGreaterThan(5);
      expect(w.example.toLowerCase(), `${w.id} example uses the word`).toContain(w.word.slice(0, 4).toLowerCase());
      expect(w.misuse, w.id).toBeTruthy();
      expect(w.synonyms.length, `${w.id} has a synonym`).toBeGreaterThan(0);
      expect(w.traps, w.id).toHaveLength(3);
      for (const t of w.traps) {
        expect(t.meaning, w.id).toBeTruthy();
        expect(t.note.length, `${w.id} trap note`).toBeGreaterThan(8);
        expect(t.meaning, `${w.id} trap differs from the meaning`).not.toBe(w.meaning);
      }
      expect(w.stars).toBeGreaterThanOrEqual(1);
      expect(w.stars).toBeLessThanOrEqual(5);
    }
  });

  it('ids and meanings are unique', () => {
    expect(new Set(WORDS.map((w) => w.id)).size).toBe(WORDS.length);
    expect(new Set(WORDS.map((w) => w.meaning)).size).toBe(WORDS.length);
  });

  it('a synonym is never also an antonym', () => {
    for (const w of WORDS) for (const s of w.synonyms) expect(w.antonyms, w.id).not.toContain(s);
  });
});

describe('Word Battler: the creatures', () => {
  it('names and ids are unique, and every word exists', () => {
    expect(new Set(CREATURES.map((c) => c.id)).size).toBe(CREATURES.length);
    expect(new Set(CREATURES.map((c) => c.name)).size).toBe(CREATURES.length);
    for (const c of CREATURES) {
      expect(c.words, c.id).toHaveLength(4);
      for (const id of c.words) expect(WORD[id], `${c.id}: ${id}`).toBeDefined();
    }
  });

  it('rarity matches the words: grade and power stars in range', () => {
    for (const c of CREATURES) {
      const r = RARITY[c.rarity];
      for (const id of c.words) {
        const w = WORD[id];
        expect(r.grades, `${c.id}: ${id} grade`).toContain(w.grade);
        expect(w.stars, `${c.id}: ${id} stars`).toBeGreaterThanOrEqual(r.stars[0]);
        expect(w.stars, `${c.id}: ${id} stars`).toBeLessThanOrEqual(r.stars[1]);
      }
    }
  });

  it('each word belongs to one creature only', () => {
    const seen = new Map<string, string>();
    for (const c of CREATURES)
      for (const id of c.words) {
        expect(seen.get(id), `${id} is used twice`).toBeUndefined();
        seen.set(id, c.id);
      }
  });

  it('every creature can be drawn, facing both ways, in every frame', () => {
    for (const c of CREATURES)
      for (const f of [0, 1, 2, 3] as const)
        for (const facing of ['left', 'right'] as const) {
          const b = paintCreature(c.body, 48, f, facing);
          expect(b.px.filter(Boolean).length, `${c.id} ${f} ${facing}`).toBeGreaterThan(300);
        }
  });
});

describe('Word Battler: damage', () => {
  it('harder words hit harder, a hint halves it', () => {
    expect(attackDamage(1, false)).toBe(10);
    expect(attackDamage(5, false)).toBe(32);
    expect(attackDamage(3, true)).toBe(10);
    for (let s = 1; s < 5; s++) expect(attackDamage(s + 1, false)).toBeGreaterThan(attackDamage(s, false));
  });

  it('the other side hits softer than you', () => {
    for (let s = 1; s <= 5; s++) expect(foeDamage(s)).toBeLessThan(attackDamage(s, false));
  });
});

describe('Word Battler: the learner model', () => {
  it('goes up after two clean answers and down after two misses', () => {
    const l = newLearner();
    record(l, 'meaning', true, true);
    expect(l.level.meaning).toBe(1);
    record(l, 'meaning', true, true);
    expect(l.level.meaning).toBe(2);
    record(l, 'meaning', false, false, 'tidy');
    expect(l.level.meaning).toBe(2);
    record(l, 'meaning', false, false, 'tidy');
    expect(l.level.meaning).toBe(1);
    expect(l.review).toEqual(['tidy']);
  });

  it('a right answer after a hint neither raises nor lowers the level', () => {
    const l = newLearner();
    record(l, 'relation', true, true);
    record(l, 'relation', true, false);
    record(l, 'relation', true, true);
    expect(l.level.relation).toBe(1);
  });

  it('never goes below 1 or above 3', () => {
    const l = newLearner();
    for (let i = 0; i < 6; i++) record(l, 'context', false, false);
    expect(l.level.context).toBe(1);
    for (let i = 0; i < 10; i++) record(l, 'context', true, true);
    expect(l.level.context).toBe(3);
  });
});

describe('Word Battler: questions', () => {
  const rnd = seeded(7);
  it('meaning choices grow with the level, with exactly one right answer', () => {
    for (const w of WORDS) {
      for (const [lv, n] of [
        [1, 3],
        [2, 3],
        [3, 4],
      ] as const) {
        const c = meaningChoices(w, lv, rnd);
        expect(c, `${w.id} L${lv}`).toHaveLength(n);
        expect(c.filter((x) => x.right), w.id).toHaveLength(1);
        expect(c.find((x) => x.right)!.text).toBe(w.meaning);
        for (const x of c.filter((y) => !y.right)) expect(x.note, w.id).toBeTruthy();
      }
    }
  });

  it('block choices: one right answer (the synonym, or the antonym for a Counter) and three choices', () => {
    for (const w of WORDS)
      for (const lv of [1, 2, 3] as const) {
        const c = blockChoices(w, lv, rnd);
        expect(c, `${w.id} L${lv}`).toHaveLength(3);
        expect(new Set(c.map((x) => x.text)).size, `${w.id} choices differ`).toBe(3);
        const right = c.filter((x) => x.right);
        expect(right).toHaveLength(1);
        expect(right[0].text).toBe(isCounter(w, lv) ? w.antonyms[0] : w.synonyms[0]);
      }
  });

  it('a Counter only comes at level 3, for words with an opposite', () => {
    expect(isCounter(WORD.tidy, 2)).toBe(false);
    expect(isCounter(WORD.tidy, 3)).toBe(true);
    expect(isCounter(WORD.journey, 3)).toBe(false);
  });

  it('rest choices: the right sentence and the misuse', () => {
    const c = restChoices(WORD.sturdy, rnd);
    expect(c).toHaveLength(2);
    expect(c.find((x) => x.right)!.text).toBe(WORD.sturdy.example);
  });
});

describe('Word Battler: a battle', () => {
  it('is won when the wild creature naps', () => {
    const b = newBattle(['inkpip', 'nookbun'], 'mossnib');
    expect(outcome(b)).toBe(null);
    while (b.foe.energy > 0) hit(b.foe, attackDamage(1, false));
    expect(outcome(b)).toBe('won');
  });

  it('swaps to the next awake creature and is lost only when all nap', () => {
    const b = newBattle(['inkpip', 'nookbun'], 'mossnib');
    hit(b.team[0], 999);
    expect(nextAwake(b)).toBe(1);
    hit(b.team[1], 999);
    expect(nextAwake(b)).toBe(-1);
    expect(outcome(b)).toBe('lost');
  });

  it('healing never goes over the most energy', () => {
    const b = newBattle(['inkpip'], 'mossnib');
    hit(b.team[0], 5);
    expect(heal(b.team[0], 15)).toBe(5);
  });

  it('the wild creature goes round its words in order', () => {
    const b = newBattle(['inkpip'], 'mossnib');
    const ids = [0, 1, 2, 3, 4].map(() => foeWord(b).id);
    expect(ids).toEqual([...CREATURE.mossnib.words, CREATURE.mossnib.words[0]]);
  });

  it('easy words can still win: five or six 1-star hits beat a common creature', () => {
    const b = newBattle(['inkpip'], 'mossnib');
    expect(Math.ceil(b.foe.max / attackDamage(1, false))).toBeLessThanOrEqual(6);
  });

  it('bond words are the first three of a creature’s words', () => {
    expect(bondWords('mossnib').map((w) => w.id)).toEqual(['tidy', 'glance', 'sturdy']);
  });
});

describe('Word Battler: words take turns', () => {
  it('a used word rests until every other word has had a turn, and never goes twice in a row', async () => {
    const { resting, useWord } = await import('../src/games/word-battler/rules');
    const b = newBattle(['inkpip'], 'mossnib');
    const f = b.team[0];
    const [a, c, d, e] = CREATURE.inkpip.words;
    expect(CREATURE.inkpip.words.some((w) => resting(f, w))).toBe(false);
    useWord(f, a);
    expect(resting(f, a)).toBe(true);
    expect(resting(f, c)).toBe(false);
    useWord(f, c);
    useWord(f, d);
    expect([a, c, d].every((w) => resting(f, w))).toBe(true);
    useWord(f, e);
    // all four had a turn: they wake up, except the one just used
    expect(resting(f, e)).toBe(true);
    expect([a, c, d].some((w) => resting(f, w))).toBe(false);
  });

  it('each creature keeps its own resting words', async () => {
    const { resting, useWord } = await import('../src/games/word-battler/rules');
    const b = newBattle(['inkpip', 'nookbun'], 'mossnib');
    useWord(b.team[0], CREATURE.inkpip.words[0]);
    expect(resting(b.team[0], CREATURE.inkpip.words[0])).toBe(true);
    expect(CREATURE.nookbun.words.some((w) => resting(b.team[1], w))).toBe(false);
  });
});
