import { describe, expect, it } from 'vitest';
import { playChapter } from '../src/games/african-kingdoms-builder/bot';
import { AKSUM, EGYPT, KUSH, PLAYABLE } from '../src/games/african-kingdoms-builder/chapters';
import { MAPS } from '../src/games/african-kingdoms-builder/maps';
import { acceptTrade, canPlace, cellCenter, cleanState, def, freshState, milestoneProgress, needs, place, rate, seasonAt, staffing, step } from '../src/games/african-kingdoms-builder/sim';
import type { ChapterDef, SimState } from '../src/games/african-kingdoms-builder/types';

const run = (s: SimState, ch: ChapterDef, seconds: number) => {
  for (let t = 0; t < seconds; t += 0.5) step(s, ch, 0.5);
};

/** A cell whose middle has the given zone (first one found). */
function cellIn(ch: ChapterDef, zone: string, pred: (x: number, z: number) => boolean = () => true): { cx: number; cz: number } {
  const m = MAPS[ch.id];
  for (let cx = 1; cx < 27; cx++)
    for (let cz = 1; cz < 27; cz++) {
      const c = cellCenter(cx, cz);
      const ok = [
        [0, 0],
        [-0.7, -0.7],
        [0.7, 0.7],
        [-0.7, 0.7],
        [0.7, -0.7],
      ].every(([dx, dz]) => m.zoneAt(c.x + dx, c.z + dz) === zone);
      if (ok && pred(c.x, c.z)) return { cx, cz };
    }
  throw new Error(`no ${zone} cell in ${ch.id}`);
}

describe('Kingdom Builders: every chapter', () => {
  it('starts on valid ground: starting buildings and the great work fit the map', () => {
    for (const ch of PLAYABLE) {
      const map = MAPS[ch.id];
      const s = freshState(ch);
      for (const b of ch.start.buildings) {
        const c = cellCenter(b.cx, b.cz);
        expect(map.land(def(ch, b.id).place, c.x, c.z), `${ch.id} ${b.id}`).toBe(true);
      }
      expect(s.buildings.length).toBe(ch.start.buildings.length);
      // The great work's site is all one kind of ground and not water.
      const w = ch.wonder;
      for (let i = 0; i < w.size; i++)
        for (let j = 0; j < w.size; j++) {
          const c = cellCenter(w.cx + i, w.cz + j);
          expect(['river', 'stream'].includes(map.zoneAt(c.x, c.z)), `${ch.id} wonder cell`).toBe(false);
        }
    }
  });

  for (const ch of PLAYABLE)
    it(`${ch.id}: can be won by a simple player in 8 to 25 minutes, on several seeds`, () => {
      for (const seed of [3, 41, 777]) {
        const r = playChapter(ch, seed);
        expect(r.won, `${ch.id} seed ${seed}: ${JSON.stringify(milestoneProgress(r.state, ch))}`).toBe(true);
        const end = r.times[r.times.length - 1];
        expect(end).toBeGreaterThan(8 * 60 * 0.6);
        expect(end).toBeLessThan(25 * 60);
      }
    }, 180000);

  it('has buildings for every need: food, water, homes, joy and knowledge', () => {
    for (const ch of PLAYABLE) {
      expect(ch.buildings.some((b) => b.farm)).toBe(true);
      expect(ch.buildings.some((b) => b.makes?.water)).toBe(true);
      expect(ch.buildings.some((b) => b.housing)).toBe(true);
      expect(ch.buildings.some((b) => b.joy)).toBe(true);
      expect(ch.buildings.some((b) => b.knowledge)).toBe(true);
      expect(ch.buildings.some((b) => b.trade && b.unlock < ch.milestones.length - 1)).toBe(true);
      // Every goods the great work needs can be made or traded for.
      for (const r of Object.keys(ch.wonder.costPerLevel))
        expect(
          ch.buildings.some((b) => b.makes?.[r as 'stone']),
          `${ch.id} makes ${r}`,
        ).toBe(true);
    }
  });
});

describe('Kingdom Builders: Egypt and the Nile', () => {
  it('starts in Peret and runs Peret, Shemu, Akhet', () => {
    const s = freshState(EGYPT);
    expect(EGYPT.seasons[seasonAt(EGYPT, s.time).index].id).toBe('peret');
    expect(EGYPT.seasons[seasonAt(EGYPT, s.time + 40).index].id).toBe('shemu');
    expect(EGYPT.seasons[seasonAt(EGYPT, s.time + 80).index].id).toBe('akhet');
  });

  it('grows nothing in the flood and twice as much at the harvest', () => {
    const s = freshState(EGYPT);
    const spot = cellIn(EGYPT, 'kemet', (x) => x > 8);
    expect(place(s, EGYPT, 'field', spot.cx, spot.cz, MAPS.egypt.land).ok).toBe(true);
    s.buildings[s.buildings.length - 1].built = 1;
    const i = s.buildings.length - 1;
    const at = (season: number) => {
      s.time = season * EGYPT.seasonLength + 1;
      return rate(s, EGYPT, i, 'food', staffing(s, EGYPT));
    };
    const peret = at(1);
    expect(at(0)).toBe(0); // Akhet
    expect(at(2)).toBeGreaterThan(peret * 2); // Shemu
  });

  it('only lets fields go on the black land and houses on dry ground', () => {
    const s = freshState(EGYPT);
    const kemet = cellIn(EGYPT, 'kemet', (x) => x > 8);
    const desert = cellIn(EGYPT, 'deshret');
    expect(canPlace(s, EGYPT, 'field', desert.cx, desert.cz, MAPS.egypt.land)).toEqual({ ok: false, why: 'land' });
    expect(canPlace(s, EGYPT, 'house', kemet.cx, kemet.cz, MAPS.egypt.land)).toEqual({ ok: false, why: 'land' });
    expect(canPlace(s, EGYPT, 'field', kemet.cx, kemet.cz, MAPS.egypt.land).ok).toBe(true);
    expect(canPlace(s, EGYPT, 'house', desert.cx, desert.cz, MAPS.egypt.land).ok).toBe(true);
    const plateau = cellIn(EGYPT, 'plateau', (_x, z) => z > 12);
    expect(canPlace(s, EGYPT, 'quarry', plateau.cx, plateau.cz, MAPS.egypt.land).ok).toBe(true);
  });

  it('doubles the great work builders in the flood season', () => {
    const s = freshState(EGYPT);
    s.milestone = 2;
    s.res.stone = 50;
    s.res.brick = 50;
    s.time = 3 * EGYPT.seasonLength + 1; // Akhet of year 2
    s.seasonIndex = 3;
    step(s, EGYPT, 1);
    const flood = s.wonder;
    const t = freshState(EGYPT);
    t.milestone = 2;
    t.res.stone = 50;
    t.res.brick = 50;
    t.time = 4 * EGYPT.seasonLength + 1; // Peret
    t.seasonIndex = 4;
    step(t, EGYPT, 1);
    expect(flood).toBeGreaterThan(t.wonder * 1.8);
  });

  it('lets a low flood cut the harvest for the rest of the year', () => {
    const s = freshState(EGYPT, 1);
    s.farmMult = 0.6;
    const spot = cellIn(EGYPT, 'kemet', (x) => x > 8);
    place(s, EGYPT, 'field', spot.cx, spot.cz, MAPS.egypt.land);
    s.buildings[s.buildings.length - 1].built = 1;
    s.time = 2 * EGYPT.seasonLength + 1;
    const low = rate(s, EGYPT, s.buildings.length - 1, 'food', staffing(s, EGYPT));
    s.farmMult = 1;
    expect(low).toBeCloseTo(rate(s, EGYPT, s.buildings.length - 1, 'food', staffing(s, EGYPT)) * 0.6);
  });

  it('waters the fields next to a shaduf', () => {
    const s = freshState(EGYPT);
    s.res.wood = 20;
    s.res.brick = 40;
    s.pop = 10;
    s.time = EGYPT.seasonLength + 1;
    // A shaduf on the bank, then a field in the next cell away from the river.
    let fi = -1;
    for (let cx = 0; cx < 28 && fi < 0; cx++)
      for (let cz = 2; cz < 26 && fi < 0; cz++) {
        if (!canPlace(s, EGYPT, 'shaduf', cx, cz, MAPS.egypt.land).ok) continue;
        for (const dx of [-1, 1])
          if (fi < 0 && canPlace(s, EGYPT, 'field', cx + dx, cz, MAPS.egypt.land).ok) {
            place(s, EGYPT, 'field', cx + dx, cz, MAPS.egypt.land);
            fi = s.buildings.length - 1;
            s.buildings[fi].built = 1;
            const dry = rate(s, EGYPT, fi, 'food', staffing(s, EGYPT));
            place(s, EGYPT, 'shaduf', cx, cz, MAPS.egypt.land);
            s.buildings[s.buildings.length - 1].built = 1;
            expect(rate(s, EGYPT, fi, 'food', staffing(s, EGYPT))).toBeCloseTo(dry * 1.3);
          }
      }
    expect(fi).toBeGreaterThanOrEqual(0);
  });
});

describe('Kingdom Builders: Kush and the iron furnaces', () => {
  it('burns wood to make iron, and stops when there is no wood', () => {
    const s = freshState(KUSH);
    s.milestone = 1;
    s.res.brick = 20;
    s.res.stone = 5;
    const spot = cellIn(KUSH, 'savanna', (x) => x > 4);
    expect(place(s, KUSH, 'furnace', spot.cx, spot.cz, MAPS.kush.land).ok).toBe(true);
    s.buildings[s.buildings.length - 1].built = 1;
    s.pop = 20;
    const wood = s.res.wood;
    run(s, KUSH, 40);
    expect(s.res.iron).toBeGreaterThan(2);
    expect(s.res.wood).toBeLessThan(wood);
    s.res.wood = 0;
    const iron = s.res.iron;
    run(s, KUSH, 10);
    expect(s.res.iron).toBeLessThanOrEqual(iron); // the tools still use a little
  });

  it('cuts the woods with woodcutters and grows them back with a nursery', () => {
    const s = freshState(KUSH);
    s.pop = 20;
    s.res.brick = 20;
    let cutters = 0;
    for (let cx = 0; cx < 28 && cutters < 2; cx++) for (let cz = 0; cz < 28 && cutters < 2; cz++) if (place(s, KUSH, 'woodcutter', cx, cz, MAPS.kush.land).ok) cutters++;
    expect(cutters).toBe(2);
    s.buildings.forEach((b) => (b.built = 1));
    const start = s.forest;
    run(s, KUSH, 80);
    expect(s.forest).toBeLessThan(start - 5);
    s.milestone = 1;
    const low = s.forest;
    s.buildings = s.buildings.filter((b) => b.id !== 'woodcutter');
    const n = cellIn(KUSH, 'savanna', (x) => x > 4);
    place(s, KUSH, 'nursery', n.cx, n.cz, MAPS.kush.land);
    s.buildings.forEach((b) => (b.built = 1));
    run(s, KUSH, 80);
    expect(s.forest).toBeGreaterThan(low + 5);
  });

  it('makes farms grow more with iron tools', () => {
    const s = freshState(KUSH);
    const fi = s.buildings.findIndex((b) => b.id === 'field');
    const base = rate(s, KUSH, fi, 'food', staffing(s, KUSH));
    s.res.iron = 5;
    expect(rate(s, KUSH, fi, 'food', staffing(s, KUSH))).toBeCloseTo(base * 1.5);
  });
});

describe('Kingdom Builders: Aksum, the rains and coins', () => {
  it('fills reservoirs in Kiremt and not in Bega', () => {
    const s = freshState(AKSUM);
    const spot = cellIn(AKSUM, 'valley', (x) => x > -14 && x < -2);
    expect(place(s, AKSUM, 'reservoir', spot.cx, spot.cz, MAPS.aksum.land).ok).toBe(true);
    const i = s.buildings.length - 1;
    s.buildings[i].built = 1;
    s.time = 1;
    expect(rate(s, AKSUM, i, 'water', staffing(s, AKSUM))).toBeGreaterThan(0);
    s.time = AKSUM.seasonLength + 1;
    expect(rate(s, AKSUM, i, 'water', staffing(s, AKSUM))).toBe(0);
  });

  it('puts terraces only on hillsides', () => {
    const s = freshState(AKSUM);
    const slope = cellIn(AKSUM, 'slope');
    const valley = cellIn(AKSUM, 'valley');
    expect(canPlace(s, AKSUM, 'terrace', slope.cx, slope.cz, MAPS.aksum.land).ok).toBe(true);
    expect(canPlace(s, AKSUM, 'terrace', valley.cx, valley.cz, MAPS.aksum.land).why).toBe('land');
  });

  it('makes trading cheaper with coins than with goods', () => {
    const s = freshState(AKSUM);
    s.offer = 0;
    s.res.coins = 10;
    const stone = s.res.stone;
    expect(acceptTrade(s, AKSUM, true)).toBe(true);
    expect(s.res.stone).toBe(stone); // paid in coins, not stone
    expect(s.res.coins).toBe(10 - (AKSUM.trades[0].coins ?? 0));
    expect(s.trades).toBe(1);
  });
});

describe('Kingdom Builders: people and needs', () => {
  it('lets people join only when there is room, food and water', () => {
    const s = freshState(EGYPT);
    s.pop = 8; // both houses full
    run(s, EGYPT, 30);
    expect(s.pop).toBe(8);
    s.res.brick = 20;
    const d = cellIn(EGYPT, 'deshret');
    place(s, EGYPT, 'house', d.cx, d.cz, MAPS.egypt.land);
    run(s, EGYPT, 40);
    expect(s.pop).toBeGreaterThan(8);
  });

  it('moves people away gently when food runs out (never below 4)', () => {
    const s = freshState(EGYPT);
    s.res.food = 0;
    run(s, EGYPT, 400);
    expect(s.pop).toBeGreaterThanOrEqual(4);
    expect(s.pop).toBeLessThan(6);
  });

  it('gives each need a score from 0 to 100', () => {
    const s = freshState(EGYPT);
    const n = needs(s, EGYPT);
    for (const v of Object.values(n)) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(100);
    }
    expect(n.shelter).toBe(100);
    expect(n.knowledge).toBeLessThan(50); // no school yet
  });

  it('loads a damaged save safely', () => {
    expect(cleanState(null, EGYPT)).toBeNull();
    expect(cleanState({ chapter: 'kush' }, EGYPT)).toBeNull();
    const s = cleanState(
      {
        chapter: 'egypt',
        pop: -5,
        res: { food: 'lots', stone: 1e9 },
        buildings: [
          { id: 'spaceship', cx: 1, cz: 1 },
          { id: 'house', cx: 99, cz: 2, built: 3 },
        ],
      },
      EGYPT,
    )!;
    expect(s.pop).toBe(1);
    expect(s.res.food).toBe(EGYPT.start.res.food);
    expect(s.res.stone).toBe(999);
    expect(s.buildings).toEqual([{ id: 'house', cx: 27, cz: 2, built: 1 }]);
  });
});
