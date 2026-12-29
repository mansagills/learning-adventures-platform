import { describe, expect, it } from 'vitest';
import { newWalker, routeTo, stepWalker } from '../src/kit/explore/walker';
import { CAST, DECOR, LINES, MODELS, UI, type CastId } from '../src/games/story-island/content';
import { seededShuffle } from '../src/games/story-island/desk';
import { buildGround, groundHeight, PLACES, solidAt } from '../src/games/story-island/island';
import {
  bridgeFixed,
  cleanSave,
  dayDone,
  deskJobs,
  endDay,
  freshSave,
  growth,
  jobState,
  nextStep,
  present,
  readSaveFile,
  saveFileText,
  stars,
  talkAction,
  today,
  type SiSave,
} from '../src/games/story-island/progress';
import { CIRCLE_LINES, DAYS, NOTE, RECIPE, REQUEST, REQUESTS, requestsOn, SIGN } from '../src/games/story-island/requests';
import { solve } from '../src/games/story-island/solve';
import {
  blocksFor,
  checkJoin,
  checkLetter,
  checkPicks,
  joinText,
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

describe('every writing job', () => {
  it('has 18 jobs over 6 days, three a day, each from and for a neighbor', () => {
    expect(REQUESTS).toHaveLength(18);
    expect(DAYS).toBe(6);
    for (let d = 1; d <= DAYS; d++) {
      expect(requestsOn(d), `day ${d}`).toHaveLength(3);
      if (d < DAYS) expect(CIRCLE_LINES[d]?.length ?? 0, `circle ${d}`).toBeGreaterThan(0);
    }
    for (const r of REQUESTS) {
      expect(CAST[r.from], r.id).toBeTruthy();
      expect(CAST[r.deliverTo], r.id).toBeTruthy();
      expect(r.ask.length, r.id).toBeGreaterThan(0);
    }
    expect(new Set(REQUESTS.map((r) => r.id)).size).toBe(18);
  });

  it('teaches all eight kinds of writing', () => {
    expect(new Set(REQUESTS.map((r) => r.task.kind))).toEqual(new Set(['sentence', 'steps', 'letter', 'join', 'paragraph', 'opinion', 'describe', 'story']));
    for (const r of REQUESTS) expect(MODELS[r.task.kind], r.task.kind).toBeTruthy();
  });

  it('can reach Best at every level', () => {
    for (const r of REQUESTS)
      for (const lv of [1, 2, 3] as const) {
        const best = solve(r.task, lv, 'Kai');
        expect(best.rating, `${r.id} level ${lv}`).toBe(3);
        expect(best.lines.length, r.id).toBeGreaterThan(0);
        for (const line of best.lines) expect(line.trim(), r.id).toBe(line);
      }
  });

  it('gives every piece an id that is unique in its list', () => {
    for (const r of REQUESTS)
      for (const [key, list] of Object.entries(r.task))
        if (Array.isArray(list) && list.length && typeof list[0] === 'object' && 'id' in list[0]) {
          const ids = (list as Array<{ id: string }>).map((p) => p.id);
          expect(new Set(ids).size, `${r.id}.${key}`).toBe(ids.length);
        }
  });

  it('signs a letter written for a neighbor with their name, not the player\u2019s', () => {
    expect(solve(REQUEST.brother.task, 2, 'Kai').lines.at(-1)).toBe('Mele');
    expect(solve(REQUEST.welcome.task, 2, 'Kai').lines.at(-1)).toBe('Kai');
  });
});

describe('joining ideas', () => {
  const t = REQUEST.menu.task;
  if (t.kind !== 'join') throw new Error('menu is a join task');
  it('writes a compound sentence with a comma, and none before because', () => {
    expect(joinText(t, { left: 'warm', word: 'and', right: 'soft' })).toBe('Our rolls are warm, and they are soft inside.');
    const tea = joinText(t, { left: 'tea', word: 'because', right: 'honey' });
    expect(tea).toBe('Our tea is sweet because we make it with island honey.');
  });
  it('needs a joining word that fits, then rewards different words', () => {
    expect(checkJoin([{ left: 'warm', word: 'because', right: 'soft' }, { left: null, word: null, right: null }], t).rating).toBe(0);
    expect(checkJoin([{ left: 'warm', word: 'and', right: 'soft' }, { left: null, word: null, right: null }], t).rating).toBe(1);
    expect(checkJoin([{ left: 'warm', word: 'and', right: 'soft' }, { left: 'warm', word: 'and', right: 'soft' }], t).rating).toBeLessThan(3);
    expect(checkJoin([{ left: 'warm', word: 'and', right: 'soft' }, { left: 'early', word: 'so', right: 'fishers' }], t).rating).toBe(3);
  });
});

describe('paragraphs, opinions, posters and stories', () => {
  it('checks a paragraph\u2019s topic, details and closing', () => {
    const t = REQUEST.windmill.task;
    expect(checkPicks(t, { topic: ['name'], details: ['wind', 'pump'], closing: ['close'] }).problem?.code).toBe('topic');
    expect(checkPicks(t, { topic: ['topic'], details: ['wind', 'cat'], closing: ['close'] }).problem?.code).toBe('offTopic');
    expect(checkPicks(t, { topic: ['topic'], details: ['wind'], closing: ['close'] }).problem?.code).toBe('fewDetails');
    expect(checkPicks(t, { topic: ['topic'], details: ['wind', 'pump'] }).rating).toBe(1);
    expect(checkPicks(t, { topic: ['topic'], details: ['wind', 'pump'], closing: ['close'] }).rating).toBe(2);
    expect(checkPicks(t, { topic: ['topic'], details: ['wind', 'pump', 'pipe'], closing: ['close'] }).rating).toBe(3);
  });
  it('checks an opinion\u2019s reasons and example', () => {
    const t = REQUEST.playground.task;
    expect(checkPicks(t, { opinion: ['fact'], reasons: ['kids', 'shade'], closing: ['please'] }).problem?.code).toBe('notOpinion');
    expect(checkPicks(t, { opinion: ['should'], reasons: ['kids', 'goat'], closing: ['please'] }).problem?.code).toBe('notReason');
    expect(checkPicks(t, { opinion: ['should'], reasons: ['kids', 'shade'], closing: ['please'] }).rating).toBe(2);
    expect(checkPicks(t, { opinion: ['should'], reasons: ['kids', 'friends'], closing: ['please'] }).rating).toBe(3);
  });
  it('fills a story\u2019s strips with the picked character', () => {
    const t = REQUEST.bedtime.task;
    if (t.kind !== 'story') throw new Error('bedtime is a story');
    const best = solve(t, 2, 'Kai').lines.join(' ');
    expect(best).not.toMatch(/\{[A-Z]\}/);
    expect(best).toMatch(/^[A-Z"]/);
  });
});

describe('the words', () => {
  it('uses no em dashes and no emoji anywhere players read', () => {
    const lines = { ...LINES, intro: LINES.intro('Maple Cove'), morning: LINES.morning(3, ['Nana', 'Gully']), circleOpen: LINES.circleOpen('Maple Cove', 2), festival: LINES.festival('Maple Cove') };
    const all = JSON.stringify({ lines, MODELS, REQUESTS, CIRCLE_LINES, DECOR, CAST, UI });
    expect(all).not.toMatch(/\u2014/);
    expect(all).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(all).not.toMatch(/undefined/);
  });
  it('gives the player no gender in any line', () => {
    const all = JSON.stringify(REQUESTS) + JSON.stringify(LINES.intro('X')) + JSON.stringify(LINES.morning(1, ['A']));
    expect(all).not.toMatch(/your (sister|brother|son|daughter)/i);
  });
});

describe('the island', () => {
  const closed = buildGround({ bridge: false });
  const open = buildGround({ bridge: true });
  const walk = (world: typeof open.world, from: { x: number; z: number }, goal: { x: number; z: number }) => {
    const w = newWalker(from.x, from.z, 0, world);
    if (!routeTo(w, world, goal)) return false;
    for (let i = 0; i < 6000 && w.route; i++) stepWalker(w, world, { x: 0, z: 0 }, 1 / 30);
    return Math.hypot(w.x - goal.x, w.z - goal.z) < 0.7;
  };
  it('puts people, the desk and the shop on open ground', () => {
    for (const [name, p] of Object.entries(PLACES)) {
      if (['gully', 'sign', 'tideSign', 'ferry', 'bridge', 'menu', 'mailBoard', 'shelf', 'plaque', 'castle', 'goat', 'playground'].includes(name)) continue;
      expect(solidAt(p.x, p.z), name).toBe(false);
    }
  });
  it('keeps the sea solid except for the dock', () => {
    expect(solidAt(0, 22)).toBe(false);
    expect(solidAt(5, 22)).toBe(true);
    expect(groundHeight(0, 20)).toBeGreaterThan(0.2);
  });
  it('lets the player walk to everyone in the village from the dock', () => {
    for (const [name, goal] of Object.entries({ gully: PLACES.gullyAsk, desk: PLACES.desk, shop: PLACES.shop, circle: PLACES.circle, tomas: PLACES.tomas, nana: PLACES.nana, mele: PLACES.mele, kenji: PLACES.kenji, kenjiDock: PLACES.kenjiDock, zuri: PLACES.zuri }))
      expect(walk(closed.world, PLACES.start, near(goal)), name).toBe(true);
  });
  it('keeps Orchard Hill closed until the bridge is fixed', () => {
    expect(walk(closed.world, PLACES.start, near(PLACES.jo))).toBe(false);
    expect(walk(open.world, PLACES.start, near(PLACES.jo))).toBe(true);
  });
});

/** A spot just in front of someone, where the player stands to talk. */
function near(p: { x: number; z: number }): { x: number; z: number } {
  for (const [dx, dz] of [[0, 1.1], [1.1, 0], [-1.1, 0], [0, -1.1], [0.8, 0.8], [-0.8, 0.8]]) if (!solidAt(p.x + dx, p.z + dz)) return { x: p.x + dx, z: p.z + dz };
  return p;
}

/** Plays the whole game with the rules alone: talk, write (with the best answer), deliver, sit at the circle. */
function playThrough(level: 1 | 2 | 3): { save: SiSave; log: string[] } {
  const s = freshSave();
  s.started = true;
  s.level = level;
  const log: string[] = [];
  for (let guard = 0; guard < 400 && !s.finished; guard++) {
    s.morningRead = true;
    const step = nextStep(s);
    if (step.who) {
      const a = talkAction(s, step.who);
      expect(a, `day ${s.day}: ${step.text}`).toBeTruthy();
      expect(present(s, step.who), step.who).toBe(true);
      if (a!.kind === 'ask') s.jobs[a!.job.id] = 'asked';
      else if (a!.kind === 'deliver') {
        s.jobs[a!.job.id] = 'done';
        s.glass += glassFor(s.pieces[a!.job.id]!.rating);
      }
      log.push(`${s.day} ${a!.kind} ${a!.job.id}`);
    } else if (step.place === 'desk') {
      const job = deskJobs(s)[0];
      const best = solve(job.task, s.level, s.name);
      s.pieces[job.id] = { lines: best.lines, rating: best.rating };
      s.jobs[job.id] = 'written';
      log.push(`${s.day} write ${job.id}`);
    } else {
      expect(dayDone(s)).toBe(true);
      endDay(s);
      log.push(`circle`);
    }
  }
  return { save: s, log };
}

describe('the six days, played by the rules', () => {
  for (const lv of [1, 2, 3] as const)
    it(`finishes the Story Festival at level ${lv} with every job at Best`, () => {
      const { save, log } = playThrough(lv);
      expect(save.finished).toBe(true);
      expect(save.day).toBe(DAYS);
      expect(REQUESTS.every((r) => jobState(save, r.id) === 'done')).toBe(true);
      expect(stars(save)).toEqual({ got: 54, of: 54 });
      expect(save.glass).toBe(18 * glassFor(3));
      expect(log.filter((l) => l === 'circle')).toHaveLength(DAYS);
      expect(growth(save)).toBe(3);
    });

  it('always has a next step, and each job is asked, written and delivered in order', () => {
    const { log } = playThrough(2);
    for (const r of REQUESTS) {
      const a = log.indexOf(`${r.day} ask ${r.id}`);
      const w = log.indexOf(`${r.day} write ${r.id}`);
      const d = log.indexOf(`${r.day} deliver ${r.id}`);
      expect(a, r.id).toBeGreaterThanOrEqual(0);
      expect(w, r.id).toBeGreaterThan(a);
      expect(d, r.id).toBeGreaterThan(w);
    }
  });

  it('can reach every neighbor it sends the player to, on that day', () => {
    const s = freshSave();
    s.started = true;
    for (let guard = 0; guard < 400 && !s.finished; guard++) {
      const step = nextStep(s);
      if (step.who && step.who !== 'gully') {
        const at = step.who === 'kenji' && s.day === 3 && jobState(s, 'welcome') !== 'done' ? PLACES.kenjiDock : PLACES[step.who as Exclude<CastId, 'gully'>];
        const world = buildGround({ bridge: bridgeFixed(s) }).world;
        const w = newWalker(PLACES.porch.x + 1, PLACES.porch.z + 1.2, 0, world);
        expect(routeTo(w, world, near(at)), `day ${s.day} ${step.who}`).toBe(true);
      }
      if (step.who) {
        const a = talkAction(s, step.who)!;
        s.jobs[a.job.id] = a.kind === 'ask' ? 'asked' : a.kind === 'deliver' ? 'done' : s.jobs[a.job.id];
      } else if (step.place === 'desk') {
        const job = deskJobs(s)[0];
        s.pieces[job.id] = { lines: ['x'], rating: 1 };
        s.jobs[job.id] = 'written';
      } else endDay(s);
    }
    expect(s.finished).toBe(true);
  });

  it('only lets the day end once its jobs are done', () => {
    const s = freshSave();
    expect(endDay(s)).toBe(false);
    expect(s.day).toBe(1);
    expect(today(s).map((r) => r.id)).toEqual(['sign', 'recipe', 'note']);
  });
});

describe('the save', () => {
  it('cleans bad or edited saves', () => {
    expect(cleanSave(null)).toEqual(freshSave());
    const c = cleanSave({ version: 2, name: 'Hacker', island: ['Evil', 'Cove'], level: 9, day: 99, glass: -5, look: { skin: 1 }, jobs: { sign: 'done', recipe: 'written', bogus: 'done' }, pieces: { sign: { lines: ['Hi', 3], rating: 3 }, bogus: {} }, modelsSeen: ['sentence', 'x'], decor: ['bench', 'castle'] });
    expect(c.name).toBe(freshSave().name);
    expect(c.island).toEqual(['Maple', 'Cove']);
    expect(c.level).toBe(2);
    expect(c.day).toBe(1);
    expect(c.glass).toBe(0);
    expect(c.pieces).toEqual({ sign: { lines: ['Hi'], rating: 3 } });
    expect(c.jobs.sign).toBe('done');
    expect(c.jobs.recipe).toBe('asked');
    expect(c.modelsSeen).toEqual(['sentence']);
    expect(c.decor).toEqual(['bench']);
    expect(stars(c).got).toBe(3);
  });
  it('carries a first-version save forward', () => {
    const c = cleanSave({ version: 1, started: true, name: 'Kai', stage: 'writeNote', pieces: { sign: { lines: ['The ferry stops here.'], rating: 2 }, recipe: { lines: ['First, mix.'], rating: 1 } } });
    expect(c.version).toBe(2);
    expect(c.jobs.sign).toBe('done');
    expect(c.jobs.recipe).toBe('done');
    expect(c.day).toBe(1);
  });
  it('round-trips through a save file and refuses other files', () => {
    const { save } = playThrough(3);
    const back = readSaveFile(saveFileText(save));
    expect(back).toEqual(save);
    expect(readSaveFile('{"game":"other"}')).toBe(null);
    expect(readSaveFile('not json')).toBe(null);
  });
});
