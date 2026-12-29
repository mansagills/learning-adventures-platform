import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { DEFAULT_RUN, OPEN_FLOOR, newRun, stepRun, type RunInput } from '../src/kit/runner/runner';
import { COURSE_IDS, DOORS, GATE_ITEMS, GATE_KINDS, RACERS, type Level } from '../src/games/word-dash/content';
import { newControls, readControls, stickFrom } from '../src/games/word-dash/controls';
import { COURSES, FLIP_CYCLE, HALF_WIDTH, blocksAt, checkpointFor, doorAt, doorCenter, envAt, flipAt, hitAt, inkAt, pageLift, splashStart } from '../src/games/word-dash/course';
import { coachRosa, echoParrot, runnerModel } from '../src/games/word-dash/models';
import { buildCourse, doorText } from '../src/games/word-dash/scene';
import { autoPilot, layOutGate, newSim, pickItem, player, standings, starsFor, stepSim } from '../src/games/word-dash/sim';

const go: RunInput = { fwd: 1, side: 0, jump: false, dive: false };
const stand: RunInput = { fwd: 0, side: 0, jump: false, dive: false };

function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('runner physics', () => {
  it('speeds up to the top speed and stops quickly when let go', () => {
    const r = newRun();
    for (let i = 0; i < 240; i++) stepRun(r, go, OPEN_FLOOR, DEFAULT_RUN, 1 / 120);
    expect(r.v).toBeGreaterThan(DEFAULT_RUN.runSpeed * 0.95);
    for (let i = 0; i < 120; i++) stepRun(r, stand, OPEN_FLOOR, DEFAULT_RUN, 1 / 120);
    expect(r.v).toBeLessThan(0.1);
  });

  it('jumps about 1.7 units high and lands again', () => {
    const r = newRun();
    let top = 0;
    let landed = false;
    stepRun(r, { ...stand, jump: true }, OPEN_FLOOR, DEFAULT_RUN, 1 / 120);
    for (let i = 0; i < 200; i++) {
      const ev = stepRun(r, stand, OPEN_FLOOR, DEFAULT_RUN, 1 / 120);
      top = Math.max(top, r.h);
      if (ev.landed) landed = true;
    }
    expect(top).toBeGreaterThan(1.5);
    expect(top).toBeLessThan(2);
    expect(landed).toBe(true);
    expect(r.h).toBe(0);
  });

  it('falls where there is no floor, and stops at the bumpers where there is', () => {
    const r = newRun();
    for (let i = 0; i < 60; i++) stepRun(r, go, { ...OPEN_FLOOR, ground: false }, DEFAULT_RUN, 1 / 120);
    expect(r.falling).toBe(true);
    const w = newRun(0, 6);
    for (let i = 0; i < 120; i++) stepRun(w, { ...stand, side: 1 }, OPEN_FLOOR, DEFAULT_RUN, 1 / 120);
    expect(w.x).toBeCloseTo(OPEN_FLOOR.halfWidth - DEFAULT_RUN.radius, 3);
    expect(w.falling).toBe(false);
    const edge = newRun(0, 2);
    for (let i = 0; i < 120; i++) stepRun(edge, { ...stand, side: 1 }, { ...OPEN_FLOOR, halfWidth: 2.6, walls: false }, DEFAULT_RUN, 1 / 120);
    expect(edge.falling).toBe(true);
  });

  it('dives forward faster than it runs', () => {
    const r = newRun();
    for (let i = 0; i < 240; i++) stepRun(r, go, OPEN_FLOOR, DEFAULT_RUN, 1 / 120);
    stepRun(r, { ...go, dive: true }, OPEN_FLOOR, DEFAULT_RUN, 1 / 120);
    expect(r.v).toBeGreaterThan(DEFAULT_RUN.runSpeed + 2);
    expect(r.dive).toBeGreaterThan(0);
  });
});

describe('the courses', () => {
  for (const id of Object.keys(COURSES) as Array<keyof typeof COURSES>) {
    const c = COURSES[id]();
    const len = c.graph.path(c.path).length;

    it(`${c.title} fits on its path, with the stretches in order and no holes between them`, () => {
      expect(c.id).toBe(id);
      expect(len).toBeGreaterThan(c.finish + 25);
      for (let i = 1; i < c.stretches.length; i++) expect(c.stretches[i].from).toBeLessThanOrEqual(c.stretches[i - 1].to + 4);
      expect(c.gates.length).toBeGreaterThanOrEqual(3);
    });

    it(`${c.title} puts every gate and checkpoint on solid, walled floor`, () => {
      for (const g of c.gates) {
        for (const t of [0, 1.1, 2.3, 3.7]) {
          const e = envAt(c, g.s, t);
          expect(e.ground && e.walls && e.halfWidth === HALF_WIDTH).toBe(true);
        }
        expect(inkAt(c, g.s, 0)).toBeUndefined();
      }
      for (const cp of c.checkpoints) for (const t of [0, 1.1, 2.3, 3.7]) expect(envAt(c, cp + 1.5, t).ground).toBe(true);
    });

    it(`${c.title} has a bounce pad before every gap that carries a runner over it`, () => {
      for (const gap of c.stretches.filter((s) => s.kind === 'gap')) expect(c.pads.some((p) => p.s < gap.from && gap.from - p.s < 8 && p.carry)).toBe(true);
    });
  }
});

describe('Page Turner floors', () => {
  const c = COURSES['page-turner']();
  it('lifts each page in turn, never two neighbors at once, and tosses back a runner on a lifting page', () => {
    const flip = c.stretches.find((s) => s.kind === 'flip')!;
    let sawOpen = false;
    for (let t = 0; t < FLIP_CYCLE; t += 0.05) {
      for (let k = 0; k < 5; k++) expect(pageLift(k, t).open && pageLift(k + 1, t).open).toBe(false);
      const f = flipAt(c, flip.from + 1, t)!;
      expect(f.k).toBe(0);
      expect(envAt(c, flip.from + 1, t).ground).toBe(true);
      if (f.open) {
        sawOpen = true;
        expect(hitAt(c, flip.from + 1, 0, 0, t)?.what).toBe('page');
        // Jumping over it is safe.
        expect(hitAt(c, flip.from + 1, 0, 1, t)).toBeNull();
      } else expect(hitAt(c, flip.from + 1, 0, 0, t)).toBeNull();
    }
    expect(sawOpen).toBe(true);
    expect(flipAt(c, flip.from - 1, 0)).toBeNull();
  });

  it('slows a runner in an ink puddle', () => {
    const ink = c.inks[0];
    expect(envAt(c, ink.s, 0, ink.x).slow).toBeGreaterThan(0.3);
    expect(envAt(c, ink.s, 0, ink.x + ink.r + 1).slow).toBe(0);
    const fast = newRun(0);
    const slow = newRun(0);
    for (let i = 0; i < 240; i++) {
      stepRun(fast, go, OPEN_FLOOR, DEFAULT_RUN, 1 / 120);
      stepRun(slow, go, { ...OPEN_FLOOR, slow: 0.55 }, DEFAULT_RUN, 1 / 120);
    }
    expect(slow.v).toBeLessThan(fast.v * 0.5);
  });
});

describe('the Splash Start course', () => {
  const c = splashStart();

  it('finds the last checkpoint behind a runner', () => {
    expect(checkpointFor(c, 140)).toBe(126);
  });

  it('splits the width evenly into doors', () => {
    for (const n of [2, 3, 4]) for (let i = 0; i < n; i++) expect(doorAt(doorCenter(i, n), n)).toBe(i);
    expect(doorAt(-HALF_WIDTH - 3, 3)).toBe(0);
    expect(doorAt(HALF_WIDTH + 3, 3)).toBe(2);
  });

  it('always leaves a way between the rolling blocks, on every course', () => {
    for (const id of COURSE_IDS) {
      const cc = COURSES[id]();
      for (let t = 0; t < 30; t += 0.25) {
        const blocks = blocksAt(cc, t);
        cc.blocks.forEach((run, ri) => {
          for (const b of blocks.filter((x) => x.run === ri)) expect(b.s).toBeLessThanOrEqual(run.top + 0.01);
          // Somewhere in the middle lane a block is rolling.
          if (t > 3) expect(blocks.some((b) => b.run === ri && b.lane === 1 && hitAt(cc, b.s, 0, 0, t)?.what === 'block')).toBe(true);
          // The stripes between the lanes are never hit.
          for (let s = run.bottom + 2; s < run.top - 2; s += 1) {
            expect(hitAt(cc, s, 2.3, 0, t)).toBeNull();
            expect(hitAt(cc, s, -2.3, 0, t)).toBeNull();
          }
        });
      }
    }
  });

  it('knocks back a runner the sweeper catches, but not one jumping over it', () => {
    const sw = c.sweepers[0];
    // At t = 0 the arm points along the course, through the post.
    expect(hitAt(c, sw.s + 3, 0, 0, 0)?.what).toBe('sweeper');
    expect(hitAt(c, sw.s + 3, 0, 1.2, 0)).toBeNull();
  });
});

describe('the gate words', () => {
  it('have unique ids and enough items for every gate type and level', () => {
    const ids = new Set(GATE_ITEMS.map((g) => g.id));
    expect(ids.size).toBe(GATE_ITEMS.length);
    for (const kind of GATE_KINDS)
      for (const level of [1, 2, 3] as Level[]) expect(GATE_ITEMS.filter((g) => g.kind === kind && g.level === level).length, `${kind} at level ${level}`).toBeGreaterThanOrEqual(6);
  });

  it('give four different options and a short why line, with no dashes', () => {
    for (const g of GATE_ITEMS) {
      expect(new Set(g.options).size).toBe(4);
      expect(g.why.length).toBeGreaterThan(10);
      expect(g.why.length).toBeLessThan(170);
      for (const text of [g.sign, g.say, g.why]) expect(text).not.toMatch(/[\u2013\u2014]/);
    }
  });

  it('show the sentence with a gap on the sign', () => {
    for (const g of GATE_ITEMS.filter((x) => x.kind === 'spelling')) expect(g.sign).toContain('____');
    for (const g of GATE_ITEMS.filter((x) => x.kind === 'fill')) expect(g.sign).toContain('___');
    for (const g of GATE_ITEMS.filter((x) => x.kind === 'endmark')) expect(['.', '?', '!']).toContain(g.options[0]);
    for (const g of GATE_ITEMS.filter((x) => x.kind === 'meaning')) expect(g.sign.startsWith('Means: ')).toBe(true);
    for (const g of GATE_ITEMS.filter((x) => x.kind === 'wordtype')) {
      expect(g.sign).toMatch(/\*[a-z]+\*/i);
      expect(g.say).not.toContain('*');
      expect(['noun', 'verb', 'adjective', 'adverb']).toContain(g.options[0]);
      // Level 1 asks only noun or verb, level 2 adds adjective, level 3 adds adverb.
      expect(g.options.slice(0, DOORS[g.level]).every((o) => ['noun', 'verb', 'adjective', 'adverb'].slice(0, g.level + 1).includes(o))).toBe(true);
    }
  });

  it('lay out two, three or four doors with the right one marked', () => {
    const rng = seeded(3);
    for (const level of [1, 2, 3] as Level[])
      for (const g of GATE_ITEMS.filter((x) => x.level === level)) {
        const { doors, right } = layOutGate(g, rng);
        expect(doors).toHaveLength(DOORS[level]);
        expect(doors[right]).toBe(g.options[0]);
      }
    expect(doorText('endmark', '?').sub).toBe('question mark');
  });

  it('does not repeat a recent question when there is a fresh one', () => {
    const rng = seeded(9);
    const avoid = GATE_ITEMS.filter((g) => g.kind === 'fill' && g.level === 1)
      .slice(0, 7)
      .map((g) => g.id);
    for (let i = 0; i < 10; i++) expect(avoid).not.toContain(pickItem('fill', 1, rng, avoid).id);
  });
});

describe('a whole race', () => {
  const race = (level: Level, seed: number, accuracy: number | null, maxT = 200, id: keyof typeof COURSES = 'splash-start') => {
    const sim = newSim(COURSES[id](), { level, racers: RACERS, rng: seeded(seed), noPlayer: accuracy === null });
    while (sim.t < maxT && sim.runners.some((r) => r.finished === null)) stepSim(sim, 1 / 30, accuracy === null ? { fwd: 0, side: 0, jump: false, dive: false } : autoPilot(sim, accuracy));
    return sim;
  };

  it('every computer racer finishes, on every course at every level', () => {
    for (const id of Object.keys(COURSES) as Array<keyof typeof COURSES>)
      for (const level of [1, 2, 3] as Level[])
        for (const seed of [1, 2]) {
          const sim = race(level, seed, null, 200, id);
          for (const r of sim.runners) expect(r.finished, `${r.name} on ${id} at level ${level}, seed ${seed}, stuck at ${r.run.s.toFixed(1)}`).not.toBeNull();
          expect(Math.max(...sim.runners.map((r) => r.finished!))).toBeLessThan(150);
        }
  });

  it('asks each gate at the level for its gate type, and Zip reads better on later courses', () => {
    const sim = newSim(COURSES['page-turner'](), { level: (k) => (k === 'meaning' ? 3 : 1), racers: RACERS, rng: seeded(2), zipAim: 0.72 });
    for (const g of sim.gates) expect(g.doors).toHaveLength(g.item.kind === 'meaning' ? 4 : 2);
    expect(sim.runners.find((r) => r.id === 'zip')!.spec!.aim).toBe(0.72);
    expect(sim.runners).toHaveLength(RACERS.length + 1);
  });

  it('a practice lap puts the given questions on the first gates, with no racers', () => {
    const items = GATE_ITEMS.filter((g) => g.kind === 'wordtype').slice(0, 2);
    const sim = newSim(splashStart(), { level: 1, racers: [], rng: seeded(1), items });
    expect(sim.gates.map((g) => g.item.id)).toEqual(items.map((g) => g.id));
    expect(sim.runners).toHaveLength(1);
    while (sim.t < 120 && player(sim)!.finished === null) stepSim(sim, 1 / 30, autoPilot(sim, 1));
    expect(player(sim)!.finished).not.toBeNull();
  });

  it('a child who reads every gate right gets through each one first time', () => {
    const sim = race(2, 4, 1);
    const me = player(sim)!;
    expect(me.finished).not.toBeNull();
    expect(me.passed.every(Boolean)).toBe(true);
    expect(starsFor(sim, me).gates).toBe(true);
  });

  it('a wrong door bounces the runner back, and the race still finishes', () => {
    const sim = race(1, 5, 0);
    const me = player(sim)!;
    expect(me.finished).not.toBeNull();
    expect(me.tries.every((t) => t >= 1)).toBe(true);
    expect(starsFor(sim, me).gates).toBe(false);
  });

  it('a careful reader beats a guesser of the same speed', () => {
    let careful = 0;
    for (const seed of [11, 12, 13]) {
      const a = race(2, seed, 1);
      const b = race(2, seed, 0);
      if (player(a)!.finished! < player(b)!.finished!) careful++;
    }
    expect(careful).toBe(3);
  });

  it('places finished runners by time', () => {
    const sim = race(1, 6, 0.8);
    const order = standings(sim);
    for (let i = 1; i < order.length; i++) expect(order[i].finished!).toBeGreaterThanOrEqual(order[i - 1].finished!);
    expect(new Set(sim.runners.map((r) => r.place)).size).toBe(sim.runners.length);
  });
});

describe('controls', () => {
  it('steers to a picked door until the child steers', () => {
    const c = newControls();
    c.target = 3.5;
    expect(readControls(c, 0).side).toBeGreaterThan(0.9);
    expect(readControls(c, 0).fwd).toBe(1);
    c.keys.add('a');
    expect(readControls(c, 0).side).toBe(-1);
    expect(c.target).toBeNull();
  });

  it('reads the touch stick', () => {
    expect(stickFrom(0, -50, 50)).toEqual({ x: 0, y: 1 });
    expect(stickFrom(2, 2, 50)).toEqual({ x: 0, y: 0 });
    const s = stickFrom(100, 0, 50);
    expect(s.x).toBeCloseTo(1);
  });
});

describe('the models and the course scene', () => {
  it('build every runner suit, the cast and the course', () => {
    for (const crest of ['question', 'exclaim', 'a', 'o', 'comma', 'z', 't', 'apostrophe', 'c'] as const) {
      const m = runnerModel({ suit: 0xff0000, trim: 0xffffff, crest, skin: 0xa06b45 }, { ring: true });
      expect(m.group.children.length).toBeGreaterThan(2);
    }
    expect(coachRosa().children.length).toBeGreaterThan(1);
    expect(echoParrot().wings).toHaveLength(2);
    const c = splashStart();
    const scene = new THREE.Scene();
    const world = buildCourse({ scene } as never, c, c.gates.map((g) => ({ kind: g.kind, doors: ['a', 'b', 'c'] })), { low: true });
    world.update(1 / 60, 3, c.gates.map(() => [0, -99, -99]));
    let bad = 0;
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        const p = o.geometry.getAttribute('position');
        for (let i = 0; i < p.count * 3; i++) if (!Number.isFinite(p.array[i])) bad++;
      }
    });
    expect(bad).toBe(0);
    expect(world.podium).toHaveLength(3);
  });
});
