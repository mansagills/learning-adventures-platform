import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { CollisionGrid } from '../src/kit/world/walk';
import { angleDiff, cameraRelative, canStand, facingOf, nearestSpot, newWalker, routeTo, stepWalker, type WalkWorld } from '../src/kit/explore/walker';
import { stickValue } from '../src/kit/explore/stick';
import { buildIsland, groundHeight, MOSQUE, PLACES, REEF, SEA_HIGH, SEA_LOW, setSea, spotsFor, walkable } from '../src/games/lost-city-quest/island';
import { clock, reefOpen, seaAt, TIDE_TIMES, tideLevel, tideWord } from '../src/games/lost-city-quest/tide';
import { lensDone, lensPiece, LENS_REACH, LENS_SECONDS } from '../src/games/lost-city-quest/lens';
import { addClue, clueOpen, domeSolved, newDomePuzzle, newProgress, nextStep, objective, pickDomePart } from '../src/games/lost-city-quest/progress';
import { BEACH_CLUES, CLUES, DOME, DOME_STEPS, LINES, OBJECTIVES, UI } from '../src/games/lost-city-quest/content';
import { buildWorld } from '../src/games/lost-city-quest/scene';
import { amani, DEFAULT_LOOK, dhow, explorer, HATS, kasa, mason, OUTFITS, PACKS, SKINS, townsfolk, wallRuns, zawadi } from '../src/games/lost-city-quest/models';

/** A flat 20 by 20 world of 1-unit cells with a wall down the middle at x = 10, open at the top. */
function flatWorld(height = (_x: number, _z: number) => 0): WalkWorld {
  const grid = new CollisionGrid(20, 20);
  grid.block(10, 4, 1, 16);
  return { grid, cell: 1, origin: { x: 0, z: 0 }, height };
}

const run = (fn: (dt: number) => void, seconds: number) => {
  for (let i = 0; i < seconds * 60; i++) fn(1 / 60);
};

describe('walking (kit/explore)', () => {
  it('moves relative to the camera', () => {
    // Camera south of the walker (yaw 0): up walks north (-z), right walks east (+x).
    const up = cameraRelative({ x: 0, y: -1 }, 0);
    expect(up.x).toBeCloseTo(0);
    expect(up.z).toBeCloseTo(-1);
    const right = cameraRelative({ x: 1, y: 0 }, 0);
    expect(right.x).toBeCloseTo(1);
    // Camera east of the walker (yaw 90 degrees): up walks west.
    const west = cameraRelative({ x: 0, y: -1 }, Math.PI / 2);
    expect(west.x).toBeCloseTo(-1);
    expect(west.z).toBeCloseTo(0);
    expect(Math.hypot(cameraRelative({ x: 1, y: -1 }, 0.7).x, cameraRelative({ x: 1, y: -1 }, 0.7).z)).toBeLessThanOrEqual(1.0001);
  });

  it('works out facing angles and the shortest turn', () => {
    expect(facingOf({ x: 0, z: -1 })).toBeCloseTo(0);
    expect(facingOf({ x: 1, z: 0 })).toBeCloseTo(Math.PI / 2);
    expect(angleDiff(0.1, Math.PI * 2 - 0.1)).toBeCloseTo(-0.2);
    expect(Math.abs(angleDiff(3, -3))).toBeLessThan(Math.PI);
  });

  it('walks, turns to face the way it goes, and stops at walls', () => {
    const world = flatWorld();
    const w = newWalker(5, 10, 0, world);
    run((dt) => stepWalker(w, world, { x: 1, z: 0 }, dt), 4);
    expect(w.x).toBeLessThan(10 - 0.2);
    expect(w.x).toBeGreaterThan(9);
    expect(w.facing).toBeCloseTo(Math.PI / 2, 1);
    expect(w.moving).toBe(true);
    run((dt) => stepWalker(w, world, { x: 0, z: 0 }, dt), 1);
    expect(w.moving).toBe(false);
    expect(w.speed).toBe(0);
  });

  it('climbs low steps but not high ones', () => {
    const low = flatWorld((x) => (x > 3 ? 0.3 : 0));
    const a = newWalker(1, 2, 0, low);
    run((dt) => stepWalker(a, low, { x: 1, z: 0 }, dt), 2);
    expect(a.x).toBeGreaterThan(4);
    expect(a.y).toBeCloseTo(0.3, 1);
    const high = flatWorld((x) => (x > 3 ? 1 : 0));
    const b = newWalker(1, 2, 0, high);
    run((dt) => stepWalker(b, high, { x: 1, z: 0 }, dt), 2);
    expect(b.x).toBeLessThan(3.01);
  });

  it('follows a route round a wall after a tap, and a key press cancels it', () => {
    const world = flatWorld();
    const w = newWalker(5, 15, 0, world);
    expect(routeTo(w, world, { x: 15, z: 15 })).toBe(true);
    run((dt) => stepWalker(w, world, { x: 0, z: 0 }, dt), 20);
    expect(Math.hypot(w.x - 15, w.z - 15)).toBeLessThan(0.3);
    expect(w.route).toBeNull();
    routeTo(w, world, { x: 5, z: 15 });
    stepWalker(w, world, { x: 0, z: 1 }, 1 / 60);
    expect(w.route).toBeNull();
    expect(canStand(world, 10.5, 10)).toBe(false);
  });

  it('picks the nearest spot in reach, preferring one in front', () => {
    const w = newWalker(5, 5, 0);
    const spots = [
      { id: 'behind', x: 5, z: 6, r: 2 },
      { id: 'ahead', x: 5, z: 4, r: 2 },
      { id: 'far', x: 5, z: 0, r: 2 },
    ];
    expect(nearestSpot(w, spots)?.id).toBe('ahead');
    expect(nearestSpot(w, [spots[2]])).toBeNull();
  });

  it('turns a thumb on the stick into a direction, with a dead zone', () => {
    expect(stickValue(2, 1, 60)).toEqual({ x: 0, y: 0 });
    const full = stickValue(0, -120, 60);
    expect(full.y).toBeCloseTo(-1);
    const half = stickValue(30, 0, 60);
    expect(half.x).toBeGreaterThan(0.3);
    expect(half.x).toBeLessThan(0.5);
  });
});

describe('Lost City Quest: the island', () => {
  it('has land, beach and sea in the right places', () => {
    expect(groundHeight(0, -20)).toBeGreaterThan(1);
    expect(groundHeight(PLACES.start.x, PLACES.start.z)).toBeGreaterThan(0);
    expect(groundHeight(0, 20)).toBeLessThan(-1);
    expect(groundHeight(REEF.x, REEF.z)).toBeLessThan(SEA_HIGH);
    expect(groundHeight(REEF.x, REEF.z)).toBeGreaterThan(SEA_LOW);
  });

  it('puts every place and clue on open ground at low tide', () => {
    const island = buildIsland();
    setSea(island, SEA_LOW);
    for (const s of spotsFor()) expect(walkable(island, s.x, s.z), s.id).toBe(true);
    for (const [name, p] of Object.entries(PLACES)) if (name !== 'boat' && !name.endsWith('Boat')) expect(walkable(island, p.x, p.z), name).toBe(true);
  });

  it('only lets you reach the reef at low tide', () => {
    const island = buildIsland();
    const w = newWalker(PLACES.tideBoard.x, PLACES.tideBoard.z + 1, 0, island.world);
    expect(routeTo(w, island.world, { x: REEF.x, z: REEF.z })).toBe(false);
    setSea(island, seaAt(9));
    expect(routeTo(w, island.world, { x: REEF.x, z: REEF.z })).toBe(false);
    setSea(island, seaAt(6));
    expect(routeTo(w, island.world, { x: REEF.x, z: REEF.z })).toBe(true);
    run((dt) => stepWalker(w, island.world, { x: 0, z: 0 }, dt), 30);
    expect(Math.hypot(w.x - REEF.x, w.z - REEF.z)).toBeLessThan(1);
  });

  it('lets you walk from the beach into the dome room, through the doors', () => {
    const island = buildIsland();
    const w = newWalker(PLACES.start.x, PLACES.start.z, 0, island.world);
    expect(routeTo(w, island.world, PLACES.domeRoom)).toBe(true);
    run((dt) => stepWalker(w, island.world, { x: 0, z: 0 }, dt), 40);
    expect(Math.hypot(w.x - PLACES.domeRoom.x, w.z - PLACES.domeRoom.z)).toBeLessThan(0.5);
    expect(w.y).toBeGreaterThan(1.4);
  });

  it('has solid walls with gaps for the doors', () => {
    const island = buildIsland();
    const m = MOSQUE;
    expect(walkable(island, -3, m.hall.z1)).toBe(false);
    expect(walkable(island, 0, m.hall.z1)).toBe(true);
    expect(walkable(island, m.hall.x1, -20)).toBe(false);
    expect(walkable(island, m.hall.x1, -24)).toBe(true);
    for (const c of m.columns) expect(walkable(island, c.x, c.z)).toBe(false);
  });
});

describe('Lost City Quest: the tide', () => {
  it('is low only at 6 AM and 6 PM on the chart', () => {
    const lows = TIDE_TIMES.filter((t) => reefOpen(t));
    expect(lows).toEqual([6, 18]);
    expect(tideWord(12)).toBe('high');
    expect(tideWord(6)).toBe('low');
    expect(tideLevel(12)).toBeCloseTo(1);
    expect(seaAt(12)).toBeCloseTo(SEA_HIGH);
    expect(seaAt(6)).toBeLessThan(SEA_LOW + 0.01);
    expect(clock(6)).toBe('6 AM');
    expect(clock(12)).toBe('12 PM');
    expect(clock(18)).toBe('6 PM');
  });
});

describe('Lost City Quest: the Story Lens', () => {
  it('sweeps out from the explorer and ends with only one time showing', () => {
    const near = lensPiece(0.5, 1, true);
    const far = lensPiece(0.5, 30, true);
    expect(near.built).toBeGreaterThan(far.built);
    expect(far.ruin).toBe(1);
    const end = lensPiece(LENS_SECONDS + 1, 33, true);
    expect(end).toEqual({ ruin: 0, built: 1 });
    const back = lensPiece(LENS_SECONDS + 1, 10, false);
    expect(back).toEqual({ ruin: 1, built: 0 });
    expect(lensDone(LENS_SECONDS + 0.7)).toBe(true);
    expect(lensDone(1)).toBe(false);
  });

  it('fades everywhere at once with reduced motion', () => {
    const a = lensPiece(0.5, 1, true, true);
    const b = lensPiece(0.5, 30, true, true);
    expect(a).toEqual(b);
    expect(lensDone(LENS_SECONDS * 0.6, true)).toBe(true);
  });
});

describe('Lost City Quest: the steps in order', () => {
  it('goes beach, tide, reef, mosque, dome, lens', () => {
    const p = newProgress();
    expect(nextStep(p)).toBe('look');
    p.looked = true;
    expect(objective(p)).toBe(OBJECTIVES.beach(0));
    expect(clueOpen(p, 'dome')).toBe(false);
    for (const c of BEACH_CLUES) addClue(p, c);
    expect(addClue(p, 'coral')).toBe(false);
    expect(nextStep(p)).toBe('tide');
    p.tideLow = true;
    expect(nextStep(p)).toBe('reef');
    addClue(p, 'reef');
    expect(nextStep(p)).toBe('beachTalk');
    p.talks.push('beach');
    expect(nextStep(p)).toBe('mosque');
    expect(clueOpen(p, 'dome')).toBe(true);
    addClue(p, 'dome');
    expect(nextStep(p)).toBe('dome');
    p.domeSolved = true;
    p.hasLens = true;
    expect(nextStep(p)).toBe('lens');
    p.sawPast = true;
    expect(nextStep(p)).toBe('mosqueTalk');
  });

  it('builds the Great Dome only in the right order', () => {
    const d = newDomePuzzle();
    expect(pickDomePart(d, 'dome')).toBe(false);
    expect(pickDomePart(d, 'room')).toBe(true);
    expect(pickDomePart(d, 'dome')).toBe(false);
    expect(pickDomePart(d, 'arches')).toBe(true);
    expect(pickDomePart(d, 'dome')).toBe(true);
    expect(domeSolved(d)).toBe(true);
    expect(d.misses).toBe(2);
    for (const s of DOME_STEPS) expect(DOME.wrong[s.id]).toBeTruthy();
  });
});

describe('Lost City Quest: the words', () => {
  const allText = JSON.stringify({ CLUES, LINES, UI, DOME, DOME_STEPS }) + OBJECTIVES.beach(2);
  it('has no em dashes and no emoji', () => {
    expect(allText).not.toMatch(/[\u2014\u2013]/);
    expect(allText).not.toMatch(/\p{Extended_Pictographic}/u);
  });

  it('gives every clue question one right answer, three hints and feedback on every option', () => {
    for (const c of Object.values(CLUES)) {
      const q = c.question;
      expect(q.options.filter((o) => o.correct)).toHaveLength(1);
      expect(q.hints).toHaveLength(3);
      for (const o of q.options) expect(o.feedback.length).toBeGreaterThan(10);
      for (const o of q.options.filter((x) => !x.correct)) expect(o.misconception).toBeTruthy();
      expect(q.text.endsWith('?')).toBe(true);
    }
  });
});

describe('Lost City Quest: the 3D pieces', () => {
  const badPoints = (root: THREE.Object3D) => {
    let bad = 0;
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      const pos = ((o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined)?.getAttribute?.('position');
      if (!pos) return;
      for (let i = 0; i < pos.array.length; i++) if (!Number.isFinite(pos.array[i])) bad++;
    });
    return bad;
  };

  it('builds the world in full and low detail, and the lens moves the buildings', () => {
    for (const low of [false, true]) {
      const lp = { scene: new THREE.Scene() };
      const world = buildWorld(lp, { low });
      expect(badPoints(lp.scene)).toBe(0);
      expect(world.ruin.length).toBeGreaterThan(20);
      expect(world.built.length).toBeGreaterThan(20);
      expect(world.sparkles.size).toBe(17);
      expect(world.built.every((p) => !p.obj.visible)).toBe(true);
      world.applyLens(LENS_SECONDS + 1, { x: 0, z: 0 }, true, false);
      // The sweep reaches everything nearby; farther places switch when it ends (showTime).
      const near = (p: { x: number; z: number }) => Math.hypot(p.x, p.z) < LENS_REACH - 6;
      expect(world.built.filter(near).every((p) => p.obj.visible && Math.abs(p.obj.position.y - p.baseY) < 1e-6)).toBe(true);
      expect(world.ruin.filter(near).every((p) => !p.obj.visible)).toBe(true);
      world.showTime(true);
      expect(world.built.every((p) => p.obj.visible && Math.abs(p.obj.position.y - p.baseY) < 1e-6)).toBe(true);
      expect(world.ruin.every((p) => !p.obj.visible)).toBe(true);
      world.showTime(false);
      expect(world.ruin.every((p) => p.obj.visible)).toBe(true);
      world.setSea(SEA_LOW);
      for (let i = 0; i < 60; i++) world.update(1 / 30, i / 30);
      expect(world.sea.position.y).toBeLessThan(SEA_HIGH);
    }
  });

  it('builds every person, Kasa and the boats', () => {
    const looks = SKINS.flatMap((skin, i) => HATS.map((hat) => ({ skin, outfit: OUTFITS[i % OUTFITS.length], hat, pack: PACKS[i % PACKS.length] })));
    for (const l of [DEFAULT_LOOK, ...looks]) expect(badPoints(explorer(l).group)).toBe(0);
    for (const p of [zawadi(), amani(), mason(), townsfolk(0), townsfolk(1), townsfolk(2), townsfolk(3)]) expect(badPoints(p.group)).toBe(0);
    expect(badPoints(kasa().group)).toBe(0);
    expect(badPoints(dhow(1))).toBe(0);
  });

  it('splits walls into runs around their gaps', () => {
    expect(wallRuns(0, 10, [[4, 6]])).toEqual([
      [0, 4],
      [6, 10],
    ]);
    expect(wallRuns(0, 10, [])).toEqual([[0, 10]]);
    expect(wallRuns(0, 10, [[-1, 2]])).toEqual([[2, 10]]);
  });
});
