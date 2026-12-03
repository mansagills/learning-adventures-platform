import { describe, expect, it } from 'vitest';
import { DEFAULT_ROLL, newRoll, steadySpeed, stepRoll, type RollInput } from '../src/kit/race/roll';
import { TrackGraph, TrackPath, v3, vec } from '../src/kit/race/track';
import { CAST, GUIDE, HOST_LINES, LEG_WORDS, ROCK_FORMS, TRACK_WORDS, UI } from '../src/games/rock-cycle-racing/content';
import { FAMILY, apply, nextRocks, route, type Rock } from '../src/games/rock-cycle-racing/cycle';
import { DEBRIEFS, MISTAKES, QUESTIONS, bank, pickQuestion } from '../src/games/rock-cycle-racing/problems';
import { TRACK_IDS, buildTestTrack, buildTrack, type RaceTrack } from '../src/games/rock-cycle-racing/tracks';

const flat: RollInput = { throttle: 0.6, brake: false, steer: 0, jump: false };

describe('race track paths', () => {
  const straight = new TrackPath({ id: 'a', points: [v3(0, 0, 0), v3(0, 0, -20), v3(0, 0, -40)], width: 8, next: 'finish' });

  it('samples a path evenly and measures its length', () => {
    expect(straight.length).toBeCloseTo(40, 0);
    const gaps = straight.samples.slice(1).map((s, i) => s.d - straight.samples[i].d);
    for (const g of gaps) expect(g).toBeCloseTo(gaps[0], 1);
  });

  it('has no jumps between neighbouring samples', () => {
    const track = buildTestTrack();
    for (const p of track.graph.paths.values()) {
      for (let i = 1; i < p.samples.length; i++) {
        const d = vec.len(vec.sub(p.samples[i].p, p.samples[i - 1].p));
        expect(d, `${p.spec.id} at ${i}`).toBeLessThan(p.step * 1.6);
      }
    }
  });

  it('points right of the direction of travel for positive x', () => {
    // Heading toward -z, right is +x.
    expect(straight.point(10, 2, 0).x).toBeCloseTo(2, 3);
    expect(straight.at(10).curve).toBeCloseTo(0, 3);
    expect(straight.at(10).grade).toBeCloseTo(0, 3);
  });

  it('measures slopes and the way a bend turns', () => {
    const up = new TrackPath({ id: 'up', points: [v3(0, 0, 0), v3(0, 5, -20), v3(0, 10, -40)], width: 6, next: 'finish' });
    expect(up.at(20).grade).toBeGreaterThan(0.2);
    const rightBend = new TrackPath({ id: 'r', points: [v3(0, 0, 0), v3(0, 0, -20), v3(20, 0, -40)], width: 6, next: 'finish' });
    expect(rightBend.at(rightBend.length / 2).curve).toBeGreaterThan(0);
  });
});

describe.each(TRACK_IDS)('the %s track', (id) => {
  const track = buildTrack(id);
  const fork = track.forks.find((f) => f.id === track.fork)!;
  const trunk = track.graph.path(track.trunk);

  it('has one way from the start to each finish', () => {
    const routes = track.graph.routes();
    expect(routes).toHaveLength(track.branches.length);
    for (const b of track.branches) expect(routes).toContainEqual([track.trunk, b.path]);
  });

  it('has no jumps between neighbouring samples', () => {
    for (const p of track.graph.paths.values())
      for (let i = 1; i < p.samples.length; i++) {
        const d = vec.len(vec.sub(p.samples[i].p, p.samples[i - 1].p));
        expect(d, `${p.spec.id} at ${i}`).toBeLessThan(p.step * 1.6);
      }
  });

  it('starts each fork way where its sign says, beside the end of the main road', () => {
    for (const c of fork.choices) {
      const expected = trunk.point(trunk.length, c.offset, 0);
      const start = track.graph.path(c.path).samples[0].p;
      expect(vec.len(vec.sub(start, expected)), c.path).toBeLessThan(0.6);
    }
  });

  it('picks the way on the side of the road you are on', () => {
    for (const c of fork.choices) expect(track.graph.pick(fork, c.offset).path).toBe(c.path);
  });

  it('can finish as every rock on its Order Cards, and names each way', () => {
    const words = TRACK_WORDS[id];
    for (const rock of words.orders) expect(track.branches.some((b) => b.rock === rock), rock).toBe(true);
    for (const b of track.branches) {
      expect(words.ways[b.path], b.path).toBeTruthy();
      expect(ROCK_FORMS[b.rock], b.rock).toBeTruthy();
    }
    expect(track.branches.some((b) => b.path === words.rival.path)).toBe(true);
  });

  it('keeps tunnels under the ground, away from their ends', () => {
    for (const p of track.graph.paths.values()) {
      const tunnel = p.samples.filter((s) => s.kind === 'tunnel');
      for (const s of tunnel.slice(3, -3)) expect(s.p.y + 5.2, `${p.spec.id} at ${s.d.toFixed(0)}`).toBeLessThan(track.ground(s.p.x, s.p.z) + 0.5);
    }
  });

  it('puts the first question gate on the main road, before the fork, and one on each way', () => {
    expect(track.gates[0].path).toBe(track.trunk);
    expect(track.gates[0].s).toBeLessThan(trunk.length - 10);
    for (const b of track.branches) expect(track.gates.some((g) => g.path === b.path), b.path).toBe(true);
  });

  it('has slopes a rolling rock can climb with the push held', () => {
    for (const p of track.graph.paths.values())
      for (const s of p.samples) expect(steadySpeed(s.t.y, 1, DEFAULT_ROLL), `${p.spec.id} at ${s.d.toFixed(0)}`).toBeGreaterThan(6);
  });

  it('can be driven to every finish', () => {
    for (const b of track.branches) {
      const r = drive(track, b.path);
      expect(r.path, b.path).toBe(b.path);
      // Short enough for a race, long enough to enjoy.
      expect(r.t, b.path).toBeLessThan(150);
      expect(r.t, b.path).toBeGreaterThan(10);
      // Never stuck against a wall or a slope.
      expect(r.slowest, b.path).toBeGreaterThan(4);
    }
  });
});

describe('rolling physics', () => {
  const road = (grade: number, curve = 0, bank = 0) => ({ grade, curve, bank, halfWidth: 4 });
  const run = (grade: number, seconds: number, input = flat, start = 10) => {
    const st = newRoll(0, 0);
    st.v = start;
    for (let i = 0; i < seconds * 120; i++) stepRoll(st, input, road(grade), DEFAULT_ROLL, 1 / 120);
    return st;
  };

  it('speeds up downhill and slows down uphill', () => {
    expect(run(-0.2, 2).v).toBeGreaterThan(run(0, 2).v);
    expect(run(0.2, 2).v).toBeLessThan(run(0, 2).v);
  });

  it('settles at a steady speed on the flat', () => {
    expect(run(0, 20).v).toBeCloseTo(steadySpeed(0, 0.6, DEFAULT_ROLL), 1);
  });

  it('keeps rolling for a while after you let go', () => {
    const st = run(0, 1, { ...flat, throttle: 0 }, 12);
    expect(st.v).toBeGreaterThan(5);
  });

  it('stops at the walls and loses a little speed', () => {
    const st = newRoll(0, 0);
    st.v = 15;
    let hit = false;
    for (let i = 0; i < 240; i++) hit = stepRoll(st, { ...flat, steer: 1 }, road(0), DEFAULT_ROLL, 1 / 120).hitWall || hit;
    expect(st.x).toBeLessThanOrEqual(4 - DEFAULT_ROLL.radius + 1e-9);
    expect(hit).toBe(true);
  });

  it('lands after a jump', () => {
    const st = newRoll(0, 0);
    st.v = 10;
    stepRoll(st, { ...flat, jump: true }, road(0), DEFAULT_ROLL, 1 / 120);
    expect(st.air).toBe(true);
    let landed = false;
    for (let i = 0; i < 240 && !landed; i++) landed = stepRoll(st, flat, road(0), DEFAULT_ROLL, 1 / 120).landed;
    expect(landed).toBe(true);
    expect(st.h).toBe(0);
  });

  it('is pushed to the outside of a bend unless the road is banked', () => {
    const go = (bank: number) => {
      const st = newRoll(0, 0);
      st.v = 20;
      for (let i = 0; i < 60; i++) stepRoll(st, flat, road(0, 0.02, bank), DEFAULT_ROLL, 1 / 120);
      return st.x;
    };
    // A right bend pushes the ball left (outside); banking into it helps.
    expect(go(0)).toBeLessThan(0);
    expect(go(0.25)).toBeGreaterThan(go(0));
  });

  it('never goes backwards or faster than its top speed', () => {
    const slow = run(0.3, 5, { ...flat, throttle: 0, brake: true });
    expect(slow.v).toBe(0);
    expect(run(-0.5, 10, { ...flat, throttle: 1 }, 30).v).toBeLessThanOrEqual(DEFAULT_ROLL.maxSpeed);
  });
});

describe('a fork graph', () => {
  it('looks back across a fork for the chase camera', () => {
    const g = new TrackGraph(
      'a',
      [
        { id: 'a', points: [v3(0, 0, 0), v3(0, 0, -20)], width: 8, next: 'fork:f' },
        { id: 'b', points: [v3(-3, 0, -20), v3(-3, 0, -40)], width: 5, next: 'finish' },
        { id: 'c', points: [v3(3, 0, -20), v3(3, 0, -40)], width: 5, next: 'finish' },
      ],
      [{ id: 'f', choices: [{ path: 'b', offset: -3 }, { path: 'c', offset: 3 }] }],
    );
    const back = g.pointBack('c', -5, 0, 0);
    expect(back.z).toBeCloseTo(-15, 0);
    expect(back.x).toBeCloseTo(3, 1);
  });
});

describe('the rock cycle rules', () => {
  it('cools magma into igneous rock, by how fast it cools', () => {
    expect(apply('magma', 'cool-slow')).toBe('granite');
    expect(apply('magma', 'cool-fast')).toBe('basalt');
    expect(apply('magma', 'cool-instant')).toBe('obsidian');
    expect(apply('magma', 'cool-gassy')).toBe('pumice');
    expect(apply('granite', 'cool-slow')).toBeNull();
  });

  it('melts any solid rock into magma, but heat and pressure never melt it', () => {
    for (const rock of Object.keys(FAMILY) as Rock[]) {
      if (rock === 'magma') continue;
      expect(apply(rock, 'melt'), rock).toBe('magma');
      expect(apply(rock, 'heat-press'), rock).not.toBe('magma');
    }
  });

  it('glues sediment into sedimentary rock', () => {
    expect(apply('sand', 'press-glue')).toBe('sandstone');
    expect(apply('mud', 'press-glue')).toBe('shale');
    expect(apply('granite', 'press-glue')).toBeNull();
  });

  it('lets every family reach every other family', () => {
    const families = ['igneous', 'sedimentary', 'metamorphic'] as const;
    const pick: Record<(typeof families)[number], Rock> = { igneous: 'basalt', sedimentary: 'sandstone', metamorphic: 'gneiss' };
    for (const a of families) for (const b of families) if (a !== b) expect(route(pick[a], pick[b]), `${a} to ${b}`).not.toBeNull();
  });

  it('only offers changes that really happen', () => {
    for (const n of nextRocks('basalt')) expect(n.rock).not.toBe('basalt');
    expect(nextRocks('magma').every((n) => FAMILY[n.rock] === 'igneous')).toBe(true);
  });
});

describe('Rock Cycle Racing words', () => {
  const all = JSON.stringify({ CAST, GUIDE: { ...GUIDE, now: GUIDE.now(1) }, HOST_LINES, LEG_WORDS, ROCK_FORMS, TRACK_WORDS, QUESTIONS, DEBRIEFS, MISTAKES, UI: { ...UI, place: [UI.place(1), UI.place(2)] } });

  it('has no emoji and no long dashes', () => {
    expect(all).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(all).not.toMatch(/[–—]/);
  });

  it('asks questions with exactly one right answer, and explains each wrong one', () => {
    const ids = new Set<string>();
    for (const q of QUESTIONS) {
      expect(ids.has(q.id), q.id).toBe(false);
      ids.add(q.id);
      expect(q.answers.filter((a) => a.right), q.id).toHaveLength(1);
      expect(q.answers.length, q.id).toBe(3);
      for (const a of q.answers.filter((x) => !x.right)) {
        expect(MISTAKES[a.mistake ?? ''], `${q.id}: ${a.text}`).toBeTruthy();
        expect(a.fix, `${q.id}: ${a.text}`).toBeTruthy();
      }
      expect(q.text.trim().endsWith('?'), q.id).toBe(true);
      expect(q.hint, q.id).toBeTruthy();
    }
  });

  it('has enough questions at every level of every leg, and picks a fresh one', () => {
    for (const leg of ['lava', 'river', 'bay', 'deep'] as const)
      for (const tier of [1, 2, 3] as const) {
        const pool = bank(leg, tier);
        expect(pool.length, `${leg} ${tier}`).toBeGreaterThanOrEqual(6);
        const first = pickQuestion(leg, tier, () => 0, []);
        const next = pickQuestion(leg, tier, () => 0, [first.id]);
        expect(next.id).not.toBe(first.id);
      }
  });

  it('has a talk-it-through after each leg', () => {
    for (const leg of ['lava', 'river', 'bay', 'deep'] as const) {
      const d = DEBRIEFS[leg];
      expect(d.question.answers.filter((a) => a.right)).toHaveLength(1);
      expect(d.bigIdea).toBeTruthy();
    }
  });
});

/** A simple driver: push all the way, steer to the chosen way's lane before the fork. */
function drive(track: RaceTrack, want: string) {
  const fork = track.forks.find((f) => f.id === track.fork)!;
  const lane = fork.choices.find((c) => c.path === want)!.offset;
  const st = newRoll(3, 0);
  let path = track.trunk;
  let t = 0;
  let slowest = Infinity;
  const dt = 1 / 120;
  while (t < 240) {
    const p = track.graph.path(path);
    const goal = path === track.trunk && p.length - st.s < 40 ? lane : 0;
    const steer = Math.max(-1, Math.min(1, (goal - st.x) * 0.6 - st.vx * 0.15));
    stepRoll(st, { throttle: 1, brake: false, steer, jump: false }, p.at(st.s), DEFAULT_ROLL, dt);
    for (const b of track.boosts) if (b.path === path && st.s > b.s - 0.8 && st.s < b.s + 1.2 && st.boost <= 0) st.boost = 1.3;
    t += dt;
    if (t > 3) slowest = Math.min(slowest, st.v);
    if (st.s >= p.length) {
      const n = track.graph.next(path);
      if (n.kind !== 'fork') break;
      const choice = track.graph.pick(n.fork, st.x);
      st.s -= p.length;
      st.x -= choice.offset;
      path = choice.path;
    }
    if (path !== track.trunk && st.s >= track.graph.path(path).length - 3) break;
  }
  return { path, t, slowest };
}

describe('the test track', () => {
  it('is the Lava Run\'s first track', () => {
    expect(buildTestTrack().id).toBe('lava-1');
  });
});
