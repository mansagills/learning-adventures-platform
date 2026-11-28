import { describe, expect, it } from 'vitest';
import { DEFAULT_ROLL, newRoll, stepRoll } from '../src/kit/race/roll';
import { GUIDE } from '../src/games/rock-cycle-racing/content';
import { fill, guideLine, pathFor, raceProgress, sideOf, steerHelp } from '../src/games/rock-cycle-racing/guide';
import { buildTestTrack } from '../src/games/rock-cycle-racing/tracks';

/** The on-screen race guide: what to do now, which way to steer, how far along you are. */
describe('the race guide', () => {
  const track = buildTestTrack();
  const fork = track.forks[0];
  const base = { mainPath: 'vent', fork };

  it('knows which way each Order Card rock is at the fork', () => {
    expect(pathFor('granite')).toBe('deep');
    expect(pathFor('basalt')).toBe('erupt');
    expect(sideOf(fork, 'deep')).toBe('left');
    expect(sideOf(fork, 'erupt')).toBe('right');
  });

  it('fills the side and the rock into a line', () => {
    expect(fill(GUIDE.forkAhead, { side: 'left', rock: 'granite' })).toBe('Fork ahead! Steer LEFT to make Granite.');
    for (const st of GUIDE.steps) expect(fill(st.text, { side: 'right', rock: 'basalt' })).not.toMatch(/[{}]/);
  });

  it('walks through the four steps', () => {
    const climb = guideLine({ ...base, path: 'vent', gateDone: false, forkAhead: 60, goal: 'granite' });
    expect(climb.step).toBe(1);
    expect(climb.side).toBeNull();
    const ahead = guideLine({ ...base, path: 'vent', gateDone: true, forkAhead: 50, goal: 'granite' });
    expect(ahead.step).toBe(3);
    expect(ahead.side).toBe('left');
    expect(ahead.urgent).toBe(false);
    expect(ahead.text).toContain('LEFT');
    const soon = guideLine({ ...base, path: 'vent', gateDone: true, forkAhead: 10, goal: 'basalt' });
    expect(soon.urgent).toBe(true);
    expect(soon.side).toBe('right');
    const good = guideLine({ ...base, path: 'erupt', gateDone: true, forkAhead: null, goal: 'basalt' });
    expect(good.step).toBe(4);
    expect(good.onWay).toBe(true);
    const other = guideLine({ ...base, path: 'erupt', gateDone: true, forkAhead: null, goal: 'granite' });
    expect(other.onWay).toBe(false);
    expect(other.text).toContain('Basalt');
    expect(other.text).toContain('try the other way');
  });

  it('shows progress from start to finish', () => {
    expect(raceProgress(true, 0, 86, 172)).toBe(0);
    expect(raceProgress(true, 86, 86, 172)).toBe(0.5);
    expect(raceProgress(false, 86, 86, 172)).toBe(0.75);
    expect(raceProgress(false, 999, 86, 420)).toBe(1);
  });

  it('helps steer back to the middle, keeps a fork choice, and never overrides the player', () => {
    expect(steerHelp({ steer: 1, x: 3, vx: 0, forkAhead: null, forkOffset: 3 })).toBe(1);
    expect(steerHelp({ steer: 0, x: 2.5, vx: 0, forkAhead: null, forkOffset: 3 })).toBeLessThan(0);
    expect(steerHelp({ steer: 0, x: -2.5, vx: 0, forkAhead: null, forkOffset: 3 })).toBeGreaterThan(0);
    // Close to the fork, a racer already on the left is held on the left.
    expect(steerHelp({ steer: 0, x: -2, vx: 0, forkAhead: 20, forkOffset: 3 })).toBeLessThan(0);
    expect(Math.abs(steerHelp({ steer: 0, x: 40, vx: 0, forkAhead: null, forkOffset: 3 }))).toBeLessThanOrEqual(0.6);
  });
});

describe('a racer who barely steers', () => {
  /**
   * A young player who only taps once toward their way at the fork and
   * otherwise lets go: with the steering help they should still reach the
   * right finish and bump the walls less than without it.
   */
  function run(side: 'deep' | 'erupt', help: boolean) {
    const track = buildTestTrack();
    const fork = track.forks[0];
    const st = newRoll(3, 0);
    let path = 'vent';
    let t = 0;
    let walls = 0;
    const dt = 1 / 120;
    while (t < 240) {
      const p = track.graph.path(path);
      const forkAhead = path === 'vent' ? p.length - st.s : null;
      // One short tap toward the chosen side, about 30 units before the fork.
      const tap = forkAhead !== null && forkAhead < 32 && forkAhead > 26 ? (side === 'deep' ? -1 : 1) : 0;
      const steer = help ? steerHelp({ steer: tap, x: st.x, vx: st.vx, forkAhead, forkOffset: Math.abs(fork.choices[0].offset) }) : tap;
      const ev = stepRoll(st, { throttle: 0.6, brake: false, steer, jump: false }, p.at(st.s), DEFAULT_ROLL, dt);
      if (ev.hitWall) walls++;
      t += dt;
      if (st.s >= p.length) {
        const n = track.graph.next(path);
        if (n.kind !== 'fork') break;
        const choice = track.graph.pick(n.fork, st.x);
        st.s -= p.length;
        st.x -= choice.offset;
        path = choice.path;
      }
      if (path !== 'vent' && st.s >= track.graph.path(path).length - 3) break;
    }
    return { path, t, walls };
  }

  it('reaches the chosen finish, with fewer wall bumps than without help', () => {
    for (const side of ['deep', 'erupt'] as const) {
      const helped = run(side, true);
      const alone = run(side, false);
      expect(helped.path, side).toBe(side);
      expect(helped.t, side).toBeLessThan(180);
      expect(helped.walls, `${side}: ${helped.walls} with help, ${alone.walls} without`).toBeLessThanOrEqual(alone.walls);
    }
  });
});
