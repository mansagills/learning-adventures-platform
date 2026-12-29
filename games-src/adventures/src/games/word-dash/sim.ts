import { DEFAULT_RUN, newRun, respawn, stepRun, type RunInput, type RunState, type RunTuning } from '../../kit/runner/runner';
import { DOORS, GATE_ITEMS, type GateItem, type GateKind, type Level, type RacerSpec } from './content';
import { BOUNCY_POWER, bouncyAt, checkpointFor, doorAt, doorCenter, envAt, flipAt, hitAt, inkAt, padAt, ramOut, type CourseSpec } from './course';

/**
 * One race, as plain state and a step function (no drawing), so the race
 * screen and the tests run the same rules. The screen draws whatever this
 * says; a test can run a whole race in a loop.
 *
 * Every runner (the child and the computer racers) uses the same running
 * physics. At a gate only the right door opens: a wrong door bounces the
 * runner back about a second and a half. Nobody is knocked out: a splash
 * puts the runner back at the last checkpoint.
 */

export interface GateRun {
  s: number;
  item: GateItem;
  /** The door labels, left to right. */
  doors: string[];
  right: number;
  /** When each door last swung open (for drawing). */
  opened: number[];
}

export interface Runner {
  id: string;
  name: string;
  player: boolean;
  spec?: RacerSpec;
  run: RunState;
  tune: RunTuning;
  /** Seconds since the start when it crossed the finish, or null. */
  finished: number | null;
  place: number | null;
  checkpoint: number;
  /** Per gate: wrong doors tried, passed yet, and the doors tried. */
  tries: number[];
  passed: boolean[];
  picked: number[][];
  /** Seconds before another knock can land (so one bump is one bump). */
  knockWait: number;
  /** For the computer racers: the door they are heading for at the next gate. */
  aimDoor: number | null;
  aimGate: number;
  /** For the computer racers: seconds until they look at the course again. */
  think: number;
  jumpFor: number;
  /** For the computer racers: seconds to slow down and wait (for a page to come back down). */
  holdFor: number;
}

export type SimEvent =
  | { kind: 'right'; runner: string; gate: number; firstTry: boolean }
  | { kind: 'wrong'; runner: string; gate: number; door: number }
  | { kind: 'knock'; runner: string; what: string }
  | { kind: 'splash'; runner: string }
  | { kind: 'pad'; runner: string }
  | { kind: 'boing'; runner: string }
  | { kind: 'jump'; runner: string }
  | { kind: 'land'; runner: string }
  | { kind: 'finish'; runner: string; place: number };

export interface Sim {
  course: CourseSpec;
  /** The level for each gate type in this race. */
  levelFor: (kind: GateKind) => Level;
  /** Seconds since the race began (the clock runs from Go). */
  t: number;
  runners: Runner[];
  gates: GateRun[];
  events: SimEvent[];
  rng: () => number;
  /** Gentler speed near the gates, for the player only. */
  easy: boolean;
}

export interface SimOptions {
  /** One level for every gate, or a level per gate type (the game picks it per skill). */
  level: Level | ((kind: GateKind) => Level);
  racers: RacerSpec[];
  /** A practice lap: these questions on the first gates of the course, in order (no racers needed). */
  items?: GateItem[];
  /** How often Zip picks the right door on this course (Zip learns to read as the show goes on). */
  zipAim?: number;
  /** Leave the child out (for tests that only race the computer racers). */
  noPlayer?: boolean;
  rng: () => number;
  /** Item ids to avoid (asked recently). */
  recent?: string[];
  easy?: boolean;
  /** Pick a gate item yourself (the tests and the preview pages do). */
  pick?: (kind: GateItem['kind'], level: Level, i: number) => GateItem;
}

/** How far ahead of a gate its sign shows (about four seconds of running). */
export const SIGN_AHEAD = 34;

function shuffle<T>(a: T[], rng: () => number): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A gate question of this kind at this level, not one asked recently. */
export function pickItem(kind: GateItem['kind'], level: Level, rng: () => number, avoid: string[] = []): GateItem {
  const pool = GATE_ITEMS.filter((g) => g.kind === kind && g.level === level);
  const fresh = pool.filter((g) => !avoid.includes(g.id));
  const from = fresh.length ? fresh : pool;
  return from[Math.floor(rng() * from.length)];
}

/** Lay out one gate: the right answer and the most tempting wrong ones, in a shuffled row (two doors at level 1, three at 2, four at 3). */
export function layOutGate(item: GateItem, rng: () => number): { doors: string[]; right: number } {
  const n = DOORS[item.level];
  const shown = item.options.slice(0, n);
  const doors = shuffle(shown, rng);
  return { doors, right: doors.indexOf(item.options[0]) };
}

function makeRunner(id: string, name: string, player: boolean, x: number, start: number, spec?: RacerSpec): Runner {
  const tune = { ...DEFAULT_RUN, runSpeed: DEFAULT_RUN.runSpeed * (spec?.pace ?? 1) };
  return {
    id,
    name,
    player,
    spec,
    run: newRun(start, x),
    tune,
    finished: null,
    place: null,
    checkpoint: 0,
    tries: [],
    passed: [],
    picked: [],
    knockWait: 0,
    aimDoor: null,
    aimGate: -1,
    think: 0,
    jumpFor: 0,
    holdFor: 0,
  };
}

export function newSim(course: CourseSpec, opts: SimOptions): Sim {
  const avoid = [...(opts.recent ?? [])];
  const levelFor = typeof opts.level === 'function' ? opts.level : ((l: Level) => () => l)(opts.level);
  const specs = opts.items ? course.gates.slice(0, opts.items.length) : course.gates;
  const gates = specs.map((g, i) => {
    const item = opts.items ? opts.items[i] : opts.pick ? opts.pick(g.kind, levelFor(g.kind), i) : pickItem(g.kind, levelFor(g.kind), opts.rng, avoid);
    avoid.push(item.id);
    const { doors, right } = layOutGate(item, opts.rng);
    return { s: g.s, item, doors, right, opened: doors.map(() => -99) };
  });
  // The start line: the child in the middle, the racers in two rows on both sides.
  const runners: Runner[] = [];
  const slots = [0, -2.4, 2.4, -4.8, 4.8, -1.2, 1.2, -3.6, 3.6];
  let slot = 0;
  if (!opts.noPlayer) runners.push(makeRunner('you', 'You', true, slots[slot++], course.start));
  for (const r of opts.racers) {
    const spec = r.id === 'zip' && opts.zipAim !== undefined ? { ...r, aim: opts.zipAim } : r;
    runners.push(makeRunner(r.id, r.name, false, slots[slot++ % slots.length], course.start - (slot % 2) * 1.2, spec));
  }
  for (const r of runners) {
    r.tries = gates.map(() => 0);
    r.passed = gates.map(() => false);
    r.picked = gates.map(() => []);
  }
  return { course, levelFor, t: 0, runners, gates, events: [], rng: opts.rng, easy: !!opts.easy };
}

export const player = (sim: Sim): Runner | undefined => sim.runners.find((r) => r.player);

/** The next gate a runner hasn't passed (and its index), or null. */
export function nextGate(sim: Sim, r: Runner): { gate: GateRun; i: number } | null {
  const i = sim.gates.findIndex((g, k) => !r.passed[k] && g.s > r.run.s - 2);
  return i < 0 ? null : { gate: sim.gates[i], i };
}

/** Steer toward `target` across the course. */
const steerTo = (x: number, target: number) => Math.max(-1, Math.min(1, (target - x) * 0.9));

/** What a computer racer does this step. */
function botInput(sim: Sim, r: Runner): RunInput {
  const c = sim.course;
  const run = r.run;
  const rng = sim.rng;
  const spec = r.spec!;
  let target = 0;
  // Gates: decide on a door when the sign shows; after a wrong door, go to the right one.
  const ng = nextGate(sim, r);
  if (ng && ng.gate.s - run.s < SIGN_AHEAD) {
    if (r.aimGate !== ng.i) {
      r.aimGate = ng.i;
      const n = ng.gate.doors.length;
      if (rng() < spec.aim) r.aimDoor = ng.gate.right;
      else {
        const wrong = [...Array(n).keys()].filter((d) => d !== ng.gate.right);
        r.aimDoor = wrong[Math.floor(rng() * wrong.length)];
      }
    }
    if (r.tries[ng.i] > 0) r.aimDoor = ng.gate.right;
    target = doorCenter(r.aimDoor ?? ng.gate.right, ng.gate.doors.length);
  }
  // The bridge: stay in the middle, leaning against the tip.
  const env = envAt(c, run.s, sim.t, run.x);
  if (!env.walls) target = -env.drift * 0.06;
  let jump = false;
  let fwd = 1;
  // Look ahead for the sweeper and the blocks a few times a second.
  r.think -= 1 / 120;
  if (r.think <= 0) {
    r.think = 0.08 + rng() * 0.06;
    const ahead = run.s + Math.max(2, run.v * 0.28);
    const soon = sim.t + 0.25;
    const hit = hitAt(c, ahead, run.x, 0, soon);
    if (hit && hit.what !== 'post') {
      if (hit.what === 'block') {
        // Step into a free stripe between the lanes if there is time, otherwise jump.
        const gapX = [-2.3, 2.3].sort((a, b) => Math.abs(a - run.x) - Math.abs(b - run.x))[0];
        if (Math.abs(gapX - run.x) < 1.4 || rng() < 0.5) target = gapX;
        else jump = true;
      } else jump = rng() < 0.9;
    }
    for (const sw of c.sweepers) if (Math.abs(run.s - sw.s) < 2 && Math.abs(run.x) < 1.4) target = run.x >= 0 ? 2.2 : -2.2;
    // Flip-page floors: jump a page that will be up when they get there, or wait a moment.
    if (!run.air) {
      const v = Math.max(3, run.v);
      for (const ahead of [1.2, 2.4]) {
        const f = flipAt(c, run.s + ahead, sim.t + ahead / v);
        if (f?.open) {
          const land = flipAt(c, run.s + ahead + 5, sim.t + (ahead + 5) / v);
          if (land?.open && rng() < 0.7) r.holdFor = 0.35;
          else jump = true;
          break;
        }
      }
    }
  }
  // Ink puddles: steer round the one ahead.
  const ink = inkAt(c, run.s + 4, run.x) ?? inkAt(c, run.s + 2, run.x);
  if (ink && !(ng && ng.gate.s - run.s < SIGN_AHEAD * 0.5)) target = ink.x + (run.x >= ink.x ? 1 : -1) * (ink.r + 1.2);
  if (jump) r.jumpFor = 0.12;
  // On the block ramp, prefer the free stripes between the lanes.
  const onRamp = c.blocks.some((b) => run.s > b.bottom - 6 && run.s < b.top);
  if (r.holdFor > 0) {
    fwd = 0.2;
    r.holdFor -= 1 / 120;
  }
  if (onRamp && !(ng && ng.gate.s - run.s < SIGN_AHEAD)) target = run.x >= 0 ? 2.3 : -2.3;
  // The foam rams: keep to the middle, where they can't reach, and wait if one is about to swing out across the path.
  const nearGate = ng && ng.gate.s - run.s < SIGN_AHEAD * 0.6;
  const rams = c.pushers.filter((p) => p.s - run.s > -2 && p.s - run.s < 9);
  if (rams.length && !nearGate) {
    target = 0;
    if (Math.abs(run.x) > 1.4 && rams.some((p) => Math.abs(p.s - run.s) < 4 && Math.sign(run.x) === p.side && ramOut(p, sim.t + 0.3) > 0)) fwd = Math.min(fwd, 0.3);
  }
  const wantJump = r.jumpFor > 0;
  r.jumpFor = Math.max(0, r.jumpFor - 1 / 120);
  return { fwd, side: steerTo(run.x, target), jump: wantJump, dive: false };
}

/** Rubber band: the computer racers ease off far ahead of the child and push a bit far behind. */
function paceFor(sim: Sim, r: Runner): number {
  const p = player(sim);
  if (!p || r.player || p.finished !== null) return 1;
  const gap = r.run.s - p.run.s;
  if (gap > 30) return 0.9;
  if (gap < -30) return 1.06;
  return 1;
}

/**
 * Advance the race by `dt` seconds. `input` is the child's controls. Fills
 * `sim.events` with what happened in this step (cleared at the start).
 */
export function stepSim(sim: Sim, dt: number, input: RunInput): void {
  sim.events = [];
  const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
  const h = dt / steps;
  for (let k = 0; k < steps; k++) {
    sim.t += h;
    for (const r of sim.runners) stepRunner(sim, r, r.player ? input : botInput(sim, r), h);
    // Runners bump each other gently.
    for (let i = 0; i < sim.runners.length; i++)
      for (let j = i + 1; j < sim.runners.length; j++) {
        const a = sim.runners[i].run;
        const b = sim.runners[j].run;
        if (a.falling || b.falling || Math.abs(a.h - b.h) > 1) continue;
        const ds = a.s - b.s;
        const dx = a.x - b.x;
        const d = Math.hypot(ds, dx);
        if (d > 0 && d < 0.75) {
          const push = (0.75 - d) / 2;
          a.x += (dx / d) * push;
          b.x -= (dx / d) * push;
          a.s += (ds / d) * push * 0.5;
          b.s -= (ds / d) * push * 0.5;
        }
      }
  }
}

function stepRunner(sim: Sim, r: Runner, inp: RunInput, dt: number): void {
  const c = sim.course;
  const run = r.run;
  if (r.finished !== null) {
    // After the finish: jog to a stop on the plaza.
    stepRun(run, { fwd: run.s < c.finish + 8 ? 0.5 : 0, side: 0, jump: false, dive: false }, envAt(c, run.s, sim.t, run.x), r.tune, dt);
    return;
  }
  const before = run.s;
  let tune = r.tune;
  const pace = paceFor(sim, r);
  const ng = nextGate(sim, r);
  const nearGate = ng && ng.gate.s - run.s < SIGN_AHEAD && ng.gate.s - run.s > 0;
  if (pace !== 1 || (sim.easy && r.player && nearGate)) tune = { ...tune, runSpeed: tune.runSpeed * pace * (sim.easy && r.player && nearGate ? 0.6 : 1) };
  const env = envAt(c, run.s, sim.t, run.x);
  const ev = stepRun(run, inp, env, tune, dt);
  if (ev.jumped) sim.events.push({ kind: 'jump', runner: r.id });
  if (ev.landed) sim.events.push({ kind: 'land', runner: r.id });

  // Bounce pads.
  const pad = !run.air && !run.falling ? padAt(c, run.s) : undefined;
  if (pad) {
    run.vh = pad.power;
    run.air = true;
    if (pad.carry) run.v = Math.max(run.v, pad.carry);
    sim.events.push({ kind: 'pad', runner: r.id });
  }

  // Bouncy castle floors: every landing bounces you up again.
  if (!pad && !run.air && !run.falling && bouncyAt(c, run.s)) {
    run.vh = BOUNCY_POWER;
    run.air = true;
    sim.events.push({ kind: 'boing', runner: r.id });
  }

  // Obstacles.
  r.knockWait = Math.max(0, r.knockWait - dt);
  if (r.knockWait <= 0 && !run.falling) {
    const knock = hitAt(c, run.s, run.x, run.h, sim.t, r.tune.radius);
    if (knock) {
      run.v = knock.dv;
      run.vx = knock.dvx;
      if (knock.vh) {
        run.vh = knock.vh;
        run.air = true;
      }
      run.stun = Math.max(run.stun, knock.stun);
      run.dive = 0;
      r.knockWait = 0.6;
      sim.events.push({ kind: 'knock', runner: r.id, what: knock.what });
    }
  }

  // The gates: crossing a gate's line goes through the door you are in front of.
  sim.gates.forEach((g, i) => {
    if (r.passed[i] || before >= g.s || run.s < g.s || run.falling) return;
    const door = doorAt(run.x, g.doors.length);
    if (door === g.right) {
      r.passed[i] = true;
      g.opened[door] = sim.t;
      run.boost = 1.1;
      sim.events.push({ kind: 'right', runner: r.id, gate: i, firstTry: r.tries[i] === 0 });
    } else {
      r.tries[i]++;
      r.picked[i].push(door);
      g.opened[door] = -99;
      run.s = g.s - 0.8;
      run.v = -7;
      run.vx = 0;
      run.vh = 3;
      run.air = true;
      run.dive = 0;
      run.stun = Math.max(run.stun, 0.65);
      sim.events.push({ kind: 'wrong', runner: r.id, gate: i, door });
    }
  });

  // Checkpoints, and splashes into the sea.
  if (!run.air && !run.falling) r.checkpoint = Math.max(r.checkpoint, checkpointFor(c, run.s));
  if (run.falling && run.h < -5) {
    respawn(run, r.checkpoint + 1.5, 0);
    sim.events.push({ kind: 'splash', runner: r.id });
  }

  // The finish line.
  if (run.s >= c.finish) {
    r.finished = sim.t;
    r.place = sim.runners.filter((o) => o.finished !== null).length;
    sim.events.push({ kind: 'finish', runner: r.id, place: r.place });
  }
}

/** Places right now: finished runners by time, then the rest by distance. */
export function standings(sim: Sim): Runner[] {
  return [...sim.runners].sort((a, b) => {
    if (a.finished !== null && b.finished !== null) return a.finished - b.finished;
    if (a.finished !== null) return -1;
    if (b.finished !== null) return 1;
    return b.run.s - a.run.s;
  });
}

/** The child's stars: top three, and every gate right the first time. */
export function starsFor(_sim: Sim, r: Runner): { top: boolean; gates: boolean } {
  return { top: r.place !== null && r.place <= 3, gates: r.passed.every(Boolean) && r.tries.every((t) => t === 0) };
}

/** A test driver for the child: runs, aims for the right door and jumps the hazards. */
export function autoPilot(sim: Sim, accuracy = 1): RunInput {
  const r = player(sim);
  if (!r) return { fwd: 0, side: 0, jump: false, dive: false };
  const spec: RacerSpec = { id: 'you', name: 'You', suit: 0, trim: 0, crest: 'question', skin: 0, pace: 1, aim: accuracy };
  const was = r.spec;
  r.spec = spec;
  const inp = botInput(sim, r);
  r.spec = was;
  return inp;
}
