import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Lighting } from '../src/kit/world/sceneKit';
import { findPath } from '../src/kit/world/walk';
import { grassAt, INKWOOD, INKWOOD_SPOTS as S } from '../src/kit/worlds/storybook/inkwood';
import { CREATURE, CREATURES } from '../src/games/word-battler/creatures';
import { GROWNUPS, STORY_PAGES, TRAINER_LINES } from '../src/games/word-battler/content';
import {
  canBattle,
  freshWords,
  GLOW_FULL,
  mastered,
  noteAnswer,
  pickEncounter,
  POOLS,
  practiced,
  stepsToNext,
  grewInto,
  knows,
  TRAINERS,
  type TrainerId,
} from '../src/games/word-battler/progress';
import { cleanSave, freshSave, readSaveFile, saveFileText } from '../src/games/word-battler/save';
import { inkGrid } from '../src/games/word-battler/world';

// jsdom has no 2D canvas: give the painters a stand-in so the map can be built.
const fake = new Proxy({} as Record<string, unknown>, {
  get: (t, k) => (k in t ? t[k as string] : k === 'getImageData' || k === 'createImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => undefined),
  set: (t, k, v) => ((t[k as string] = v), true),
});
HTMLCanvasElement.prototype.getContext = (() => fake) as never;

describe('Word Battler: the map', () => {
  const St = INKWOOD.build({ scene: new THREE.Scene(), lighting: new Lighting(), px: 24, time: 'day' } as never);
  const people = (rook: 'gate' | 'end') => {
    const g = inkGrid(St);
    const spots = { amara: S.host, ravi: S.ravi, mei: S.mei, rook: rook === 'gate' ? S.rookGate : S.rookEnd };
    for (const [id, p] of Object.entries(spots)) g.setDynamic(id, [[Math.floor(p.x), Math.floor(p.y)]]);
    return g;
  };

  it('with Rook at the fence, camp, the meadow and Rook can be reached, but not the woods', () => {
    const g = people('gate');
    for (const t of [S.host, S.book, S.ravi, S.rookGate]) expect(findPath(g, S.player, t), JSON.stringify(t)).not.toBeNull();
    expect(findPath(g, S.player, S.mei)).toBeNull();
  });

  it('once Rook moves on, every person in the woods can be reached', () => {
    const g = people('end');
    for (const t of [S.host, S.book, S.ravi, S.mei, S.rookEnd]) expect(findPath(g, S.player, t), JSON.stringify(t)).not.toBeNull();
  });

  it('every grass patch can be walked into', () => {
    const g = people('end');
    let meadow = 0;
    let woods = 0;
    for (let y = 0; y < St.map.h; y++)
      for (let x = 0; x < St.map.w; x++) {
        const r = grassAt(x + 0.5, y + 0.5);
        if (!r || g.isSolid(x, y)) continue;
        if (findPath(g, S.player, { x: x + 0.5, y: y + 0.5 })) r === 'meadow' ? meadow++ : woods++;
      }
    expect(meadow).toBeGreaterThan(10);
    expect(woods).toBeGreaterThan(6);
  });
});

describe('Word Battler: wild creatures and trainers', () => {
  it('the grass pools hold half-1 creatures only', () => {
    for (const r of ['meadow', 'woods'] as const) {
      for (const [id] of POOLS[r].common) expect(CREATURE[id], id).toBeTruthy();
      for (const id of POOLS[r].shy) expect(CREATURE[id], id).toBeTruthy();
    }
  });

  it('a full Rare Glow brings out a shy creature you do not have yet', () => {
    for (let i = 0; i < 20; i++) {
      const e = pickEncounter('meadow', GLOW_FULL, [], i / 20);
      expect(e.shy).toBe(true);
      expect(POOLS.meadow.shy).toContain(e.id);
    }
    expect(pickEncounter('meadow', 0, [], 0.5).shy).toBe(false);
  });

  it('steps between encounters stay short but not instant', () => {
    for (let r = 0; r < 1; r += 0.05) {
      const n = stepsToNext(r);
      expect(n).toBeGreaterThanOrEqual(3);
      expect(n).toBeLessThanOrEqual(12);
    }
  });

  it('trainers come in order: Ravi, Rook at the fence, Mei, Rook at the edge', () => {
    const order: TrainerId[] = ['ravi', 'rook-gate', 'mei', 'rook-end'];
    const beaten: TrainerId[] = [];
    for (const t of order) {
      for (const later of order.slice(order.indexOf(t) + 1)) expect(canBattle(later, beaten), `${later} before ${t}`).toBe(false);
      expect(canBattle(t, beaten)).toBe(true);
      beaten.push(t);
    }
    for (const t of order) {
      for (const id of TRAINERS[t].team) expect(CREATURE[id], id).toBeTruthy();
      expect(TRAINER_LINES[t].before.length).toBeGreaterThan(0);
      expect(TRAINER_LINES[t].after.length).toBeGreaterThan(0);
    }
    expect(Object.values(TRAINERS).flatMap((t) => (t.page ? [t.page] : [])).sort()).toEqual(Object.keys(STORY_PAGES).map(Number));
  });
});

describe('Word Battler: words and practice', () => {
  it('a word is mastered after clean answers in three different ways', () => {
    const p = freshWords();
    noteAnswer(p, 'w', true, true, 'define');
    noteAnswer(p, 'w', true, true, 'define');
    noteAnswer(p, 'w', true, false, 'blank'); // after a hint: not clean
    noteAnswer(p, 'w', true, true, 'sentence');
    expect(mastered(p, 'w')).toBe(false);
    expect(p.ways.w).toEqual(['define', 'sentence']);
    noteAnswer(p, 'w', true, true, 'same');
    expect(mastered(p, 'w')).toBe(true);
  });

  it('a missed word goes on the practice list once and comes off when practiced', () => {
    const p = freshWords();
    noteAnswer(p, 'w', false, false, 'define');
    noteAnswer(p, 'w', false, false, 'blank');
    expect(p.review).toEqual(['w']);
    practiced(p, 'w', false);
    expect(p.review).toEqual(['w']);
    practiced(p, 'w', true);
    expect(p.review).toEqual([]);
  });

  it('the hand dealer reads the child’s words', () => {
    const p = freshWords();
    noteAnswer(p, 'tidy', true, true, 'define');
    noteAnswer(p, 'damp', false, false, 'define');
    const k = knows(p);
    expect(k.seen!('tidy')).toBe(true);
    expect(k.seen!('swift')).toBe(false);
    expect(k.ways('tidy')).toEqual(['define']);
    expect(k.review).toEqual(['damp']);
  });

  it('mastering a rare creature’s word makes it grow, only when you own it', () => {
    expect(grewInto(['inkpip', 'commawren'], 'pause')).toEqual([{ creature: 'commawren', word: 'hesitate' }]);
    expect(grewInto(['inkpip'], 'pause')).toEqual([]);
    expect(grewInto(['commawren'], 'tidy')).toEqual([]);
  });

  it('every creature still has four words of its own', () => {
    for (const c of CREATURES) expect(c.words).toHaveLength(4);
  });
});

describe('Word Battler: saving', () => {
  it('a save file round-trips', () => {
    const s = freshSave();
    s.hatched = true;
    s.owned = ['inkpip', 'mossnib'];
    s.team = ['mossnib', 'inkpip'];
    s.met = ['inkpip', 'mossnib', 'puddlehop'];
    s.beaten = ['ravi'];
    s.pages = [1];
    s.nickname = 'Splotch';
    s.ink = 'berry';
    s.battles = 4;
    noteAnswer(s.words, CREATURE.mossnib.words[0], true, true, 'blank');
    const back = readSaveFile(saveFileText(s));
    expect(back).not.toBeNull();
    expect(back!.owned).toEqual(s.owned);
    expect(back!.team).toEqual(s.team);
    expect(back!.nickname).toBe('Splotch');
    expect(back!.ink).toBe('berry');
    expect(back!.words.ways[CREATURE.mossnib.words[0]]).toEqual(['blank']);
  });

  it('other files are refused', () => {
    expect(readSaveFile('not json')).toBeNull();
    expect(readSaveFile(JSON.stringify({ game: 'other', owned: ['inkpip'] }))).toBeNull();
  });

  it('an edited save is cleaned up', () => {
    const s = cleanSave({
      hatched: true,
      owned: ['made-up', 'mossnib'],
      team: ['puddlehop', 'mossnib', 'mossnib'],
      beaten: ['ravi', 'nobody'],
      pages: [1, 7],
      nickname: '<b>hi</b>',
      at: { x: 999, y: -5 },
      glow: 1e9,
    });
    expect(s.owned).toEqual(['inkpip', 'mossnib']);
    expect(s.team).toEqual(['mossnib']);
    expect(s.beaten).toEqual(['ravi']);
    expect(s.pages).toEqual([1]);
    expect(s.nickname).toBe('Inkpip');
    expect(s.at.x).toBeLessThan(34);
    expect(s.at.y).toBeGreaterThan(4);
    expect(s.glow).toBeLessThanOrEqual(99);
  });
});

describe('Word Battler: the grown-ups page', () => {
  it('names the standards and has no dashes in its text', () => {
    expect(GROWNUPS.standards.length).toBeGreaterThan(3);
    const text = JSON.stringify(GROWNUPS);
    expect(text).not.toMatch(/—/);
  });
});
