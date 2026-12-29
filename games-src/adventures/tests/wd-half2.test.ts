import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { BIG_SHOW, COURSE_IDS, GATE_ITEMS, GATE_KINDS, LONG_KINDS, RACERS, type Level } from '../src/games/word-dash/content';
import { BOUNCY_POWER, COURSES, HALF_WIDTH, RAM_SAFE, bouncyAt, capitalCastle, envAt, grandStage, hitAt, punctuationPeak, ramOut } from '../src/games/word-dash/course';
import { bigShowKinds, showCourses } from '../src/games/word-dash/game';
import { runnerModel } from '../src/games/word-dash/models';
import { bigShowOpen, cleanSave, freshSave, MAX_STARS, totalStars } from '../src/games/word-dash/save';
import { buildCourse, doorText, wrapWords } from '../src/games/word-dash/scene';
import { recordBigShow, recordRace } from '../src/games/word-dash/show';
import { autoPilot, newSim, player, stepSim } from '../src/games/word-dash/sim';
import type { DashResult } from '../src/games/word-dash/race';

/**
 * Word Dash half 2: the comma, apostrophe and capital gates, Punctuation
 * Peak and Capital Castle, the Grand Stage, the Big Show and its stars.
 */

function seeded(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const result = (over: Partial<DashResult> = {}): DashResult => ({
  course: 'capital-castle',
  place: 1,
  time: 60,
  firstTry: 4,
  gates: 4,
  stars: { top: true, gates: true },
  missed: [],
  passed: [],
  all: [],
  practice: false,
  action: 'hub',
  ...over,
});

describe('the comma, apostrophe and capital gates', () => {
  it('have at least seven questions at every level, each with a short why line', () => {
    for (const kind of LONG_KINDS)
      for (const level of [1, 2, 3] as Level[]) expect(GATE_ITEMS.filter((g) => g.kind === kind && g.level === level).length, `${kind} at level ${level}`).toBeGreaterThanOrEqual(7);
  });

  it('show the sentence with no commas on a comma sign, and every door is the same words', () => {
    for (const g of GATE_ITEMS.filter((x) => x.kind === 'comma')) {
      expect(g.sign).not.toContain(',');
      expect(g.options[0]).toContain(',');
      // Every door has the same words; only the commas move.
      const bare = (t: string) => t.replace(/,/g, '').replace(/\s+/g, ' ').trim();
      for (const o of g.options) expect(bare(o)).toBe(bare(g.options[0]));
    }
  });

  it('show the sentence in small letters on a capital sign, and every door is the same sentence', () => {
    for (const g of GATE_ITEMS.filter((x) => x.kind === 'capital')) {
      expect(g.sign).toBe(g.options[0].toLowerCase());
      for (const o of g.options) expect(o.toLowerCase()).toBe(g.sign);
    }
  });

  it('say what an apostrophe door means on its sign', () => {
    for (const g of GATE_ITEMS.filter((x) => x.kind === 'apostrophe')) {
      expect(g.sign).toMatch(/^(Short for|Means): /);
      if (g.level === 1) expect(g.options[0]).toContain("'");
    }
  });

  it('fit long doors on a few short lines', () => {
    for (const g of GATE_ITEMS.filter((x) => LONG_KINDS.includes(x.kind)))
      for (const o of g.options) {
        const t = doorText(g.kind, o);
        expect(t.lines.length, o).toBeLessThanOrEqual(4);
        expect(t.lines.join(' ')).toBe(o);
      }
    expect(wrapWords('I packed socks, a hat, and a map.', 11)).toEqual(['I packed', 'socks, a', 'hat, and a', 'map.']);
  });
});

describe('Punctuation Peak and Capital Castle', () => {
  it('Punctuation Peak climbs high, has two wobble bridges, rolling dots and a belt that pushes back', () => {
    const c = punctuationPeak();
    const path = c.graph.path(c.path);
    expect(path.point(c.finish, 0, 0).y - path.point(0, 0, 0).y).toBeGreaterThan(12);
    expect(c.stretches.filter((s) => s.kind === 'bridge')).toHaveLength(2);
    expect(c.blocks.every((b) => b.look === 'dot')).toBe(true);
    const belt = c.stretches.find((s) => s.kind === 'belt')!;
    expect(envAt(c, belt.from + 5, 0).push).toBeLessThan(0);
    expect(new Set(c.gates.map((g) => g.kind))).toEqual(new Set(['comma', 'endmark', 'apostrophe']));
  });

  it('Capital Castle has only capital gates, bouncy floors and foam rams', () => {
    const c = capitalCastle();
    expect(c.gates.every((g) => g.kind === 'capital')).toBe(true);
    expect(c.stretches.filter((s) => s.kind === 'bouncy').length).toBeGreaterThanOrEqual(2);
    expect(c.pushers.length).toBeGreaterThanOrEqual(3);
  });

  it('keeps every gate and checkpoint off bouncy floors and belts, and away from the rams', () => {
    for (const make of Object.values(COURSES)) {
      const c = make();
      const on = (s: number, kinds: string[]) => c.stretches.some((x) => kinds.includes(x.kind) && s >= x.from && s < x.to);
      for (const g of c.gates) {
        expect(on(g.s, ['bouncy', 'belt']), `${c.title} gate at ${g.s}`).toBe(false);
        for (const p of c.pushers) expect(Math.abs(p.s - g.s), `${c.title} gate at ${g.s}`).toBeGreaterThan(8);
      }
      // A checkpoint is never on a bouncy floor or a wobble bridge (a runner put back there could fall straight off again).
      for (const cp of c.checkpoints) expect(on(cp + 1.5, ['bouncy', 'bridge']) || on(cp, ['bouncy', 'bridge']), `${c.title} checkpoint at ${cp}`).toBe(false);
    }
  });

  it('pushes a runner by the wall when a ram is out, but never one in the middle', () => {
    const c = capitalCastle();
    const p = c.pushers[0];
    let out = 0;
    let tucked = 0;
    for (let t = 0; t < p.every * 2; t += 0.02) {
      const k = ramOut(p, t);
      expect(k).toBeGreaterThanOrEqual(0);
      expect(k).toBeLessThanOrEqual(1);
      if (k > 0.99) out++;
      if (k === 0) tucked++;
      // The middle of the path is always safe.
      expect(hitAt(c, p.s, 0, 0, t)).toBeNull();
      expect(hitAt(c, p.s, -p.side * (RAM_SAFE - 0.4), 0, t)).toBeNull();
    }
    expect(out).toBeGreaterThan(0);
    expect(tucked).toBeGreaterThan(0);
    let t = 0;
    while (ramOut(p, t) < 0.99) t += 0.01;
    const knock = hitAt(c, p.s, p.side * (HALF_WIDTH - 1), 0, t)!;
    expect(knock.what).toBe('ram');
    // It shoves the runner toward the middle.
    expect(Math.sign(knock.dvx)).toBe(-p.side);
  });

  it('bounces a runner up again and again on a bouncy floor', () => {
    const c = capitalCastle();
    const sim = newSim(c, { level: 1, racers: [], rng: seeded(4) });
    const me = player(sim)!;
    const floor = c.stretches.find((s) => s.kind === 'bouncy')!;
    me.run.s = floor.from + 2;
    expect(bouncyAt(c, me.run.s)).toBe(true);
    let boings = 0;
    let top = 0;
    for (let i = 0; i < 60 && me.run.s < floor.to - 2; i++) {
      stepSim(sim, 1 / 30, { fwd: 0.3, side: 0, jump: false, dive: false });
      boings += sim.events.filter((e) => e.kind === 'boing').length;
      top = Math.max(top, me.run.h);
    }
    expect(boings).toBeGreaterThanOrEqual(2);
    expect(top).toBeGreaterThan(BOUNCY_POWER * 0.1);
  });

  it('a child who reads every gate right finishes both new courses and the Grand Stage at every level', () => {
    for (const make of [punctuationPeak, capitalCastle, grandStage])
      for (const level of [1, 2, 3] as Level[]) {
        const sim = newSim(make(), { level, racers: RACERS, rng: seeded(level * 5) });
        while (sim.t < 180 && sim.runners.some((r) => r.finished === null)) stepSim(sim, 1 / 30, autoPilot(sim, 1));
        const me = player(sim)!;
        expect(me.finished, `${sim.course.title} at level ${level}`).not.toBeNull();
        expect(me.tries.every((x) => x === 0)).toBe(true);
        expect(Math.max(...sim.runners.map((r) => r.finished ?? 999))).toBeLessThan(150);
      }
  });

  it('draws the new courses, by day and at night, with no broken shapes', () => {
    for (const make of [punctuationPeak, capitalCastle, grandStage]) {
      const c = make();
      for (const night of [false, true]) {
        const scene = new THREE.Scene();
        const world = buildCourse({ scene } as never, c, c.gates.map((g) => ({ kind: g.kind, doors: ['We met Rosa in May.', 'we met Rosa in May.'] })), { low: true, night });
        for (const t of [0.5, 1.7, 3.1]) world.update(1 / 60, t, c.gates.map(() => [0, -99]));
        let bad = 0;
        scene.traverse((o) => {
          if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
            const p = o.geometry.getAttribute('position');
            for (let i = 0; i < p.count * 3; i++) if (!Number.isFinite(p.array[i])) bad++;
          }
        });
        expect(bad, `${c.title}${night ? ' at night' : ''}`).toBe(0);
        expect(world.podium).toHaveLength(3);
      }
    }
    for (const crest of ['apostrophe', 'c'] as const) expect(runnerModel({ suit: 0, trim: 0xffffff, crest, skin: 0xa06b45, hat: 'tophat' }).group.children.length).toBeGreaterThan(2);
  });
});

describe('the Big Show', () => {
  it('mixes every kind of gate across its three night races', () => {
    const counts = BIG_SHOW.map((id) => COURSES[id]().gates.length);
    for (const seed of [1, 2, 3, 99]) {
      const kinds = bigShowKinds(seed, counts);
      expect(kinds.map((k) => k.length)).toEqual(counts);
      expect(new Set(kinds.flat())).toEqual(new Set(GATE_KINDS));
    }
    expect(bigShowKinds(5, counts)).toEqual(bigShowKinds(5, counts));
  });

  it('opens only after all five courses are finished', () => {
    const s = freshSave();
    s.coursesDone = COURSE_IDS.slice(0, 4);
    expect(bigShowOpen(s)).toBe(false);
    s.coursesDone = [...COURSE_IDS];
    expect(bigShowOpen(s)).toBe(true);
  });

  it('gives three stars, 13 in all, and keeps them through a save', () => {
    const s = freshSave();
    for (const id of COURSE_IDS) s.stars[id] = { top: true, gates: true };
    expect(totalStars(s)).toBe(10);
    recordBigShow(s, 3);
    expect(s.big.podium).toBe(true);
    expect(s.big.win).toBe(false);
    recordBigShow(s, 1);
    expect(s.big.win).toBe(true);
    recordRace(s, result({ course: 'grand-stage' }), true);
    expect(s.big.gates).toBe(true);
    expect(totalStars(s)).toBe(MAX_STARS);
    expect(MAX_STARS).toBe(13);
    const back = cleanSave(JSON.parse(JSON.stringify(s)));
    expect(back.big).toEqual(s.big);
    expect(totalStars(back)).toBe(13);
  });

  it('gives a Big Show race points but no course stars, and an old save without the Big Show still loads', () => {
    const s = freshSave();
    recordRace(s, result({ course: 'capital-castle' }), true);
    expect(s.stars['capital-castle']).toEqual({ top: false, gates: false });
    expect(s.coursesDone).not.toContain('capital-castle');
    expect(s.points).toBeGreaterThan(0);
    const old = cleanSave({ version: 1, coursesDone: ['splash-start'], points: 40 });
    expect(old.big.runs).toBe(0);
    expect(old.points).toBe(40);
  });

  it('a show of three uses the newest three open courses', () => {
    const s = freshSave();
    s.coursesDone = [...COURSE_IDS];
    expect(new Set(showCourses(s, 4))).toEqual(new Set(['homophone-hills', 'punctuation-peak', 'capital-castle']));
    s.coursesDone = ['splash-start', 'page-turner'];
    expect(new Set(showCourses(s, 4))).toEqual(new Set(['splash-start', 'page-turner', 'homophone-hills']));
  });
});
