import { describe, expect, it } from 'vitest';
import { newWalker, routeTo, stepWalker } from '../src/kit/explore/walker';
import { LINES, MODELS, NOTE, RECIPE, REQUESTS, SIGN, TASKS, UI } from '../src/games/story-island/content';
import { seededShuffle } from '../src/games/story-island/desk';
import { buildGround, groundHeight, PLACES, solidAt } from '../src/games/story-island/island';
import { afterDelivery, afterWriting, cleanSave, deskTask, freshSave, reached, stars, STAGES } from '../src/games/story-island/progress';
import {
  blocksFor,
  checkLetter,
  checkSentence,
  checkSteps,
  glassFor,
  hintRung,
  partsFor,
  sentenceText,
  stepsFor,
  stepText,
  type Block,
} from '../src/games/story-island/writing';

const B = (...ids: string[]): Block[] => ids.map((id) => SIGN.blocks.find((b) => b.id === id)!);

describe('the dock sign (sentences)', () => {
  it('rates a plain complete sentence Works, one detail Better, where and when Best', () => {
    expect(checkSentence(B('ferry', 'stops', 'period'), SIGN).rating).toBe(1);
    expect(checkSentence(B('ferry', 'stops', 'here', 'period'), SIGN).rating).toBe(2);
    expect(checkSentence(B('ferry', 'stops', 'morning', 'period'), SIGN).rating).toBe(2);
    expect(checkSentence(B('ferry', 'stops', 'here', 'morning', 'period'), SIGN).rating).toBe(3);
    expect(checkSentence(B('ferry', 'stops', 'morning', 'here', 'bang'), SIGN).rating).toBe(3);
    expect(checkSentence(B('boats', 'stop', 'dock', 'noon', 'period'), SIGN).rating).toBe(3);
  });

  it('writes the sentence with no space before the end mark', () => {
    expect(sentenceText(B('ferry', 'stops', 'here', 'morning', 'period'))).toBe('The ferry stops here every morning.');
  });

  it('gives the idea that is missing', () => {
    expect(checkSentence(B('ferry', 'stops', 'period'), SIGN).idea).toBe(SIGN.ideas.addDetail);
    expect(checkSentence(B('ferry', 'stops', 'here', 'period'), SIGN).idea).toBe(SIGN.ideas.addWhen);
    expect(checkSentence(B('ferry', 'stops', 'morning', 'period'), SIGN).idea).toBe(SIGN.ideas.addWhere);
  });

  const problem = (...ids: string[]) => checkSentence(B(...ids), SIGN).problem?.code;
  it('finds what is missing or wrong', () => {
    expect(problem()).toBe('empty');
    expect(problem('stops', 'here', 'period')).toBe('noWho');
    expect(problem('ferry', 'here', 'period')).toBe('noDoes');
    expect(problem('ferry', 'stops', 'here')).toBe('noEnd');
    expect(problem('ferry', 'stops', 'period', 'here')).toBe('noEnd');
    expect(problem('ferry', 'stops', 'period', 'bang')).toBe('noEnd');
    expect(problem('stops', 'ferry', 'period')).toBe('order');
    expect(problem('ferry', 'here', 'stops', 'period')).toBe('order');
    expect(problem('ferry', 'boats', 'stops', 'period')).toBe('twoWho');
    expect(problem('ferry', 'stops', 'comes', 'period')).toBe('twoDoes');
    expect(problem('ferry', 'stops', 'here', 'dock', 'period')).toBe('twoWhere');
    expect(problem('ferry', 'stops', 'morning', 'noon', 'period')).toBe('twoWhen');
    expect(problem('ferry', 'stops', 'under', 'period')).toBe('extra');
    expect(problem('ferry', 'stops', 'because', 'period')).toBe('join');
  });

  it('checks that who and does agree, and points at the right does block', () => {
    const one = checkSentence(B('ferry', 'stop', 'period'), SIGN).problem!;
    expect(one.code).toBe('agree');
    expect(one.show).toBe('stops');
    const many = checkSentence(B('boats', 'stops', 'period'), SIGN).problem!;
    expect(many.code).toBe('agree');
    expect(many.show).toBe('stop');
    expect(checkSentence(B('visitors', 'comes', 'period'), SIGN).problem?.code).toBe('agree');
  });

  it('shows fewer, simpler blocks at level 1 and every block at level 3', () => {
    const l1 = blocksFor(SIGN, 1).map((b) => b.id);
    expect(l1).toEqual(['ferry', 'stops', 'stop', 'here', 'morning', 'period']);
    expect(blocksFor(SIGN, 3)).toHaveLength(SIGN.blocks.length);
    // Every level can reach Best.
    for (const lv of [1, 2, 3] as const) {
      const ids = blocksFor(SIGN, lv).map((b) => b.id);
      expect(['ferry', 'stops', 'here', 'morning', 'period'].every((i) => ids.includes(i))).toBe(true);
    }
  });

  it('never gives a hint that names a block the level does not show', () => {
    const l1 = blocksFor(SIGN, 1);
    const task = { ...SIGN, blocks: l1 };
    const r = checkSentence(l1.filter((b) => b.id === 'ferry' || b.id === 'stop' || b.id === 'period'), task);
    expect(r.problem?.show).toBe('stops');
  });
});

describe('the recipe card (steps)', () => {
  const ids = (lv: 1 | 2 | 3) => stepsFor(RECIPE, lv).map((s) => s.id);
  it('has 4 steps at level 1, 5 at level 2, 6 at level 3', () => {
    expect(ids(1)).toEqual(['mix', 'knead', 'rise', 'bake']);
    expect(ids(2)).toEqual(['wash', 'mix', 'knead', 'rise', 'bake']);
    expect(ids(3)).toHaveLength(6);
  });

  it('rates the right order Works, with time words Better, with different time words Best', () => {
    const order = ids(2);
    expect(checkSteps(order, [null, null, null, null, null], RECIPE, 2).rating).toBe(1);
    expect(checkSteps(order, ['First', 'Next', 'Next', 'Next', 'Finally'], RECIPE, 2).rating).toBe(2);
    expect(checkSteps(order, ['First', 'Next', 'Then', 'After that', 'Finally'], RECIPE, 2).rating).toBe(3);
    expect(checkSteps(ids(3), ['First', 'Next', 'Then', 'After that', 'Now', 'Finally'], RECIPE, 3).rating).toBe(3);
  });

  it('catches steps out of order and empty spots', () => {
    expect(checkSteps(['knead', 'mix', 'rise', 'bake'], [], RECIPE, 1).problem?.code).toBe('order');
    expect(checkSteps(['mix', 'knead', 'bake', 'rise'], [], RECIPE, 1).problem?.code).toBe('order');
    expect(checkSteps(['mix', null, 'rise', 'bake'], [], RECIPE, 1).problem?.code).toBe('empty');
    expect(checkSteps(['mix', 'knead', 'rise'], [], RECIPE, 1).problem?.code).toBe('empty');
  });

  it('catches time words in the wrong place', () => {
    const order = ids(1);
    expect(checkSteps(order, ['Next', null, null, null], RECIPE, 1).problem?.code).toBe('word');
    expect(checkSteps(order, [null, 'Finally', null, null], RECIPE, 1).problem?.code).toBe('word');
    expect(checkSteps(order, [null, 'First', null, null], RECIPE, 1).problem?.code).toBe('word');
    expect(checkSteps(order, [null, null, null, 'Then'], RECIPE, 1).problem?.code).toBe('word');
  });

  it('writes a step with its time word', () => {
    expect(stepText(RECIPE.steps[1], 'First')).toBe('First, mix flour, water, salt and yeast in a bowl.');
    expect(stepText(RECIPE.steps[1], null)).toBe('Mix flour, water, salt and yeast in a bowl.');
  });
});

describe('the thank-you note (letters)', () => {
  it('rates a complete note Works, commas Better, commas and a detail Best', () => {
    expect(checkLetter({ greeting: 'dearNo', body: ['thanks'], closing: 'neighborNo' }, NOTE).rating).toBe(1);
    expect(checkLetter({ greeting: 'dear', body: ['thanks'], closing: 'neighbor' }, NOTE).rating).toBe(2);
    expect(checkLetter({ greeting: 'dearNo', body: ['thanks', 'bread'], closing: 'love' }, NOTE).rating).toBe(2);
    expect(checkLetter({ greeting: 'dear', body: ['thanks', 'bread'], closing: 'love' }, NOTE).rating).toBe(3);
    expect(checkLetter({ greeting: 'dear', body: ['shell', 'thanks'], closing: 'neighbor' }, NOTE).rating).toBe(3);
  });

  const code = (greeting: string | null, body: string[], closing: string | null) => checkLetter({ greeting, body, closing }, NOTE).problem?.code;
  it('finds missing parts, the wrong tone and sentences off topic', () => {
    expect(code(null, ['thanks'], 'love')).toBe('noGreeting');
    expect(code('hey', ['thanks'], 'love')).toBe('tone');
    expect(code('whom', ['thanks'], 'love')).toBe('tone');
    expect(code('dear', [], 'love')).toBe('noBody');
    expect(code('dear', ['thanks', 'bike'], 'love')).toBe('offTopic');
    expect(code('dear', ['bread'], 'love')).toBe('noThanks');
    expect(code('dear', ['thanks'], null)).toBe('noClosing');
    expect(code('dear', ['thanks'], 'bye')).toBe('tone');
  });

  it('lets level 1 reach Best with the parts it shows', () => {
    const g = partsFor(NOTE.greetings, 1).map((p) => p.id);
    const b = partsFor(NOTE.body, 1).map((p) => p.id);
    const c = partsFor(NOTE.closings, 1).map((p) => p.id);
    expect(g).toContain('dear');
    expect(b).toEqual(expect.arrayContaining(['thanks', 'bread']));
    expect(c).toContain('neighbor');
    expect(checkLetter({ greeting: 'dear', body: ['thanks', 'bread'], closing: 'neighbor' }, NOTE).rating).toBe(3);
  });
});

describe('hints and rewards', () => {
  it('climbs the hint ladder', () => {
    expect([1, 2, 3, 7].map(hintRung)).toEqual([1, 2, 3, 3]);
  });
  it('pays more sea glass for better writing', () => {
    expect([0, 1, 2, 3].map((r) => glassFor(r as 0 | 1 | 2 | 3))).toEqual([0, 3, 5, 8]);
  });
  it('shuffles trays the same way every time, without losing pieces', () => {
    const a = seededShuffle(SIGN.blocks, 7).map((b) => b.id);
    expect(seededShuffle(SIGN.blocks, 7).map((b) => b.id)).toEqual(a);
    expect([...a].sort()).toEqual(SIGN.blocks.map((b) => b.id).sort());
  });
});

describe('the words', () => {
  it('uses no em dashes and no emoji anywhere players read', () => {
    const lines = { ...LINES, intro: LINES.intro('Maple Cove'), signThanks: LINES.signThanks('x'), nanaThanks: LINES.nanaThanks(['x']), circle: LINES.circle('Maple Cove', 'x') };
    const all = JSON.stringify({ lines, MODELS, REQUESTS, TASKS, UI });
    expect(all).not.toMatch(/\u2014/);
    expect(all).not.toMatch(/\p{Extended_Pictographic}/u);
  });
  it('gives every piece an id that is unique in its task', () => {
    for (const list of [SIGN.blocks, RECIPE.steps, NOTE.greetings, NOTE.body, NOTE.closings]) {
      const ids = list.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
});

describe('the island', () => {
  const ground = buildGround();
  it('puts people and the desk on open ground', () => {
    for (const [name, p] of Object.entries(PLACES)) {
      if (name === 'gully' || name === 'sign' || name === 'ferry') continue;
      expect(solidAt(p.x, p.z), name).toBe(false);
    }
  });
  it('keeps the sea solid except for the dock', () => {
    expect(solidAt(0, 22)).toBe(false);
    expect(solidAt(5, 22)).toBe(true);
    expect(groundHeight(0, 20)).toBeCloseTo(0.32, 2);
  });
  it('lets the player walk from the dock to every neighbor and the desk', () => {
    for (const goal of [PLACES.gullyAsk, PLACES.desk, { x: PLACES.tomas.x, z: PLACES.tomas.z + 1 }, { x: PLACES.nana.x, z: PLACES.nana.z + 1 }, PLACES.circle, { x: PLACES.mele.x - 1, z: PLACES.mele.z }]) {
      const w = newWalker(PLACES.start.x, PLACES.start.z, 0, ground.world);
      expect(routeTo(w, ground.world, goal), JSON.stringify(goal)).toBe(true);
      for (let i = 0; i < 4000 && w.route; i++) stepWalker(w, ground.world, { x: 0, z: 0 }, 1 / 30);
      expect(Math.hypot(w.x - goal.x, w.z - goal.z), JSON.stringify(goal)).toBeLessThan(0.6);
    }
  });
});

describe('the save', () => {
  it('moves through the day in order', () => {
    const s = freshSave();
    expect(deskTask(s)).toBe(null);
    s.stage = 'writeSign';
    expect(deskTask(s)).toBe('sign');
    expect(afterWriting('sign')).toBe('deliverSign');
    expect(afterDelivery('sign')).toBe('meetTomas');
    expect(afterDelivery('recipe')).toBe('writeNote');
    expect(afterDelivery('note')).toBe('circle');
    expect(reached({ ...s, stage: 'circle' }, 'deliverNote')).toBe(true);
    expect(STAGES[STAGES.length - 1]).toBe('done');
  });
  it('cleans bad or edited saves', () => {
    expect(cleanSave(null)).toEqual(freshSave());
    const c = cleanSave({ name: 'Hacker', island: ['Evil', 'Cove'], level: 9, stage: 'nope', glass: -5, look: { skin: 1 }, pieces: { sign: { lines: ['Hi', 3], rating: 3 }, bogus: {} }, modelsSeen: ['sign', 'x'] });
    expect(c.name).toBe(freshSave().name);
    expect(c.island).toEqual(['Maple', 'Cove']);
    expect(c.level).toBe(2);
    expect(c.stage).toBe('meet');
    expect(c.glass).toBe(0);
    expect(c.pieces).toEqual({ sign: { lines: ['Hi'], rating: 3 } });
    expect(c.modelsSeen).toEqual(['sign']);
    expect(stars(c)).toBe(3);
  });
});
