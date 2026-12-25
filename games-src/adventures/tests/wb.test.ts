import { describe, expect, it } from 'vitest';
import { CREATURE, CREATURES, RARITY } from '../src/games/word-battler/creatures';
import { FILLS } from '../src/games/word-battler/fills';
import { WORD, WORDS } from '../src/games/word-battler/words';
import {
  attackDamage,
  blankChoices,
  blockChoices,
  dealHand,
  dealt,
  handPool,
  movesFor,
  ownWords,
  relationChoices,
  type Knows,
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

describe('Word Battler: the dealt hand', () => {
  const none: Knows = { mastered: () => false, ways: () => [], review: [] };

  it('a common creature deals from all 28 grade 2 words, an uncommon one from 20 grade 3 words', () => {
    expect(handPool('inkpip', () => false).pool).toHaveLength(28);
    expect(handPool('mossnib', () => false).pool.every((id) => WORD[id].grade === 2)).toBe(true);
    expect(handPool('hushfox', () => false).pool).toHaveLength(20);
    expect(handPool('hushfox', () => false).own).toEqual([]);
  });

  it('deals three different words, with different moves when it can', () => {
    const { pool } = handPool('inkpip', () => false);
    for (let seed = 1; seed < 30; seed++) {
      const hand = dealHand(pool, { used: [] }, none, seeded(seed));
      expect(hand).toHaveLength(3);
      expect(new Set(hand.map((c) => c.word)).size).toBe(3);
      expect(new Set(hand.map((c) => c.move)).size).toBe(3);
      for (const c of hand) expect(movesFor(WORD[c.word])).toContain(c.move);
    }
  });

  it('never deals the word played last, and deals fresh words before played ones', () => {
    const { pool } = handPool('inkpip', () => false);
    const b = { used: pool.slice(0, 20), last: pool[0] };
    for (let seed = 1; seed < 30; seed++) {
      const hand = dealHand(pool, b, none, seeded(seed)).map((c) => c.word);
      expect(hand).not.toContain(pool[0]);
      expect(hand.filter((id) => !b.used.includes(id))).toHaveLength(3);
    }
  });

  it('a child who keeps playing words never sees one word take over: every word comes round', () => {
    const { pool } = handPool('inkpip', () => false);
    const b = { used: [] as string[], last: undefined as string | undefined };
    const rnd = seeded(5);
    for (let turn = 0; turn < 24; turn++) {
      const hand = dealHand(pool, b, none, rnd);
      const w = hand[0].word; // always play the first card
      expect(w).not.toBe(b.last);
      b.used.push(w);
      b.last = w;
    }
    expect(new Set(b.used).size).toBe(24);
  });

  it('words dealt but never played still take turns: no word sits in every hand', () => {
    const { pool } = handPool('inkpip', () => false);
    const b = newBattle(['inkpip'], 'mossnib');
    const rnd = seeded(9);
    const count: Record<string, number> = {};
    for (let turn = 0; turn < 8; turn++) {
      const hand = dealHand(pool, b, none, rnd);
      dealt(b, hand);
      for (const c of hand) count[c.word] = (count[c.word] ?? 0) + 1;
      // always play the last card, so the other two are dealt but not played
      b.used.push(hand[2].word);
      b.last = hand[2].word;
    }
    expect(Math.max(...Object.values(count))).toBeLessThanOrEqual(3);
  });

  it('mastered words come last, and review words come first', () => {
    const { pool } = handPool('inkpip', () => false);
    const master = new Set(pool.slice(0, 21));
    const k: Knows = { mastered: (id) => master.has(id), ways: () => [], review: ['swift'] };
    for (let seed = 1; seed < 20; seed++) {
      const hand = dealHand(pool, { used: [] }, k, seeded(seed)).map((c) => c.word);
      expect(hand.filter((id) => !master.has(id)).length).toBe(3);
    }
    const k2: Knows = { mastered: () => false, ways: () => [], review: ['swift'] };
    for (let seed = 1; seed < 20; seed++) expect(dealHand(pool, { used: [] }, k2, seeded(seed)).map((c) => c.word)).toContain('swift');
  });

  it('a word gets a move it has not been answered with yet, and a new word is always Define', () => {
    const { pool } = handPool('inkpip', () => false);
    const k: Knows = { mastered: () => false, ways: () => ['define', 'sentence'], review: [] };
    for (let seed = 1; seed < 20; seed++) for (const c of dealHand(pool, { used: [] }, k, seeded(seed))) expect(['blank', 'opposite']).toContain(c.move);
    const met = new Set(['tidy', 'glance', 'sturdy', 'swift']);
    const k2: Knows = { mastered: () => false, ways: () => [], review: [], seen: (id) => met.has(id) };
    for (let seed = 1; seed < 30; seed++) {
      const hand = dealHand(pool, { used: [] }, k2, seeded(seed));
      const fresh = hand.filter((c) => !met.has(c.word));
      expect(fresh.length, 'one new word at a time').toBeLessThanOrEqual(1);
      for (const c of fresh) expect(c.move).toBe('define');
    }
  });

  it('Opposite only comes for words with an opposite, Fill the blank for every word', () => {
    for (const w of WORDS) {
      expect(movesFor(w).includes('opposite'), w.id).toBe(w.antonyms.length > 0);
      expect(movesFor(w), w.id).toContain('blank');
    }
  });

  it('opposite and blank questions have one right answer among three', () => {
    const rnd = seeded(9);
    for (const w of WORDS) {
      const b = blankChoices(w, rnd);
      expect(b, w.id).toHaveLength(3);
      expect(b.filter((c) => c.right).map((c) => c.text)).toEqual([FILLS[w.id].answer]);
      if (!w.antonyms.length) continue;
      const o = relationChoices(w, 'opposite', rnd);
      expect(new Set(o.map((c) => c.text)).size, w.id).toBe(3);
      expect(o.filter((c) => c.right).map((c) => c.text)).toEqual([w.antonyms[0]]);
    }
  });
});

describe('Word Battler: fill the blank sentences', () => {
  it('every word has one, with one gap, and the choices all differ', () => {
    for (const w of WORDS) {
      const f = FILLS[w.id];
      expect(f, w.id).toBeDefined();
      expect(f.sentence.split('___').length - 1, w.id).toBe(1);
      const all = [f.answer, ...f.wrong].map((x) => x.toLowerCase());
      expect(new Set(all).size, w.id).toBe(3);
      expect(f.wrong.map((x) => x.toLowerCase()), w.id).not.toContain(w.word);
      // the answer is the word itself or a form of it (scurried, glanced)
      expect(f.answer.toLowerCase().startsWith(w.word.slice(0, Math.min(4, w.word.length))), w.id).toBe(true);
    }
    expect(Object.keys(FILLS).sort()).toEqual(WORDS.map((w) => w.id).sort());
  });
});

describe('Word Battler: rare creatures grow', () => {
  it('only the rare creatures to collect grow, into harder words of the same kind', () => {
    const growing = CREATURES.filter((c) => c.grows).map((c) => c.id);
    expect(growing).toEqual(['commawren', 'mistnewt', 'glimmoth', 'prismew', 'tomebeak']);
    const all = new Set<string>();
    for (const c of CREATURES.filter((x) => x.grows))
      c.grows!.forEach((id, i) => {
        const w = WORD[id];
        const base = WORD[c.words[i]];
        expect(w, id).toBeDefined();
        expect(w.grade, id).toBeGreaterThan(base.grade);
        expect(w.stars, id).toBeGreaterThanOrEqual(base.stars);
        expect(w.pos, id).toBe(base.pos);
        expect(all.has(id), `${id} used twice`).toBe(false);
        all.add(id);
      });
    // grown words are not anyone's own words, so the shared hands never deal them
    for (const c of CREATURES) for (const id of c.words) expect(all.has(id)).toBe(false);
    for (const c of CREATURES) for (const id of handPool(c.id, () => false).pool) if (!CREATURE[c.id].grows) expect(all.has(id)).toBe(false);
  });

  it('a mastered word is replaced by the harder word in its place, then nothing once that is mastered too', () => {
    const m = new Set<string>();
    expect(ownWords('commawren', (id) => m.has(id))).toEqual(['pause', 'perch', 'chatter', 'soar']);
    m.add('pause');
    expect(ownWords('commawren', (id) => m.has(id))).toEqual(['hesitate', 'perch', 'chatter', 'soar']);
    m.add('hesitate');
    expect(ownWords('commawren', (id) => m.has(id))).toEqual(['perch', 'chatter', 'soar']);
    expect(ownWords('mossnib', () => false)).toEqual([]);
  });

  it('a growing creature always deals one of its own words still to learn', () => {
    const m = new Set(['pause']);
    const k: Knows = { mastered: (id) => m.has(id), ways: () => [], review: [] };
    const { pool, own } = handPool('commawren', k.mastered);
    expect(pool).toContain('hesitate');
    for (let seed = 1; seed < 20; seed++) {
      const hand = dealHand(pool, { used: [] }, k, seeded(seed), 3, own).map((c) => c.word);
      expect(hand.some((id) => own.includes(id))).toBe(true);
      expect(hand).not.toContain('pause');
    }
  });
});
