import { describe, expect, it } from 'vitest';
import { TREASURES } from '../src/games/african-kingdoms-builder/book';
import { MAASAI, PLAYABLE, ZULU } from '../src/games/african-kingdoms-builder/chapters';
import { CHAPTERS, GUIDES } from '../src/games/african-kingdoms-builder/content';
import { helpQuestions } from '../src/games/african-kingdoms-builder/helper';
import { ACACIAS, MAASAI_MAP, maasaiRiverZ, maasaiZone, MAPS, ZULU_MAP, zuluRiverX, zuluZone } from '../src/games/african-kingdoms-builder/maps';
import { allDone, cleanSave, freeTown, freshSave, nextToOpen, ORDER, ROUTE_IDS, STARTERS } from '../src/games/african-kingdoms-builder/save';
import { canPlace, cellCenter, count, freshState, milestoneProgress, needs, place, step, HOMESTEAD_RADIUS } from '../src/games/african-kingdoms-builder/sim';
import { nextRoute, routePoints, ROUTES, TRADE_MAP } from '../src/games/african-kingdoms-builder/tradeMap';
import type { BuildingId, ChapterDef, SimState } from '../src/games/african-kingdoms-builder/types';

const run = (s: SimState, ch: ChapterDef, seconds: number) => {
  for (let t = 0; t < seconds; t += 0.5) step(s, ch, 0.5);
};

/** Every cell where a building can go now. */
function spots(s: SimState, ch: ChapterDef, id: BuildingId): Array<{ cx: number; cz: number }> {
  const out: Array<{ cx: number; cz: number }> = [];
  for (let cx = 0; cx < 28; cx++) for (let cz = 0; cz < 28; cz++) if (canPlace(s, ch, id, cx, cz, MAPS[ch.id].land).ok) out.push({ cx, cz });
  return out;
}

describe('Kingdom Builders: the Zulu Kingdom', () => {
  it('has a river, a fertile valley and open grassy hills', () => {
    expect(zuluZone(zuluRiverX(0), 0)).toBe('river');
    expect(zuluZone(zuluRiverX(0) - 3.5, 0)).toBe('valley');
    expect(zuluZone(-6, 0)).toBe('grass');
  });

  it('puts homes and grain pits only in a ring around a cattle kraal', () => {
    const s = freshState(ZULU, 3);
    s.res.wood = 200;
    const kraals = s.buildings.filter((b) => b.id === 'cattle');
    const near = (c: { cx: number; cz: number }) =>
      kraals.some((k) => {
        const a = cellCenter(c.cx, c.cz);
        const b = cellCenter(k.cx, k.cz);
        return Math.hypot(a.x - b.x, a.z - b.z) <= HOMESTEAD_RADIUS;
      });
    const houses = spots(s, ZULU, 'house');
    expect(houses.length).toBeGreaterThan(5);
    expect(houses.every(near)).toBe(true);
    // Take the kraal away and no house can be built at all.
    s.buildings = s.buildings.filter((b) => b.id !== 'cattle');
    expect(spots(s, ZULU, 'house')).toHaveLength(0);
    expect(spots(s, ZULU, 'granary')).toHaveLength(0);
    // A new kraal starts a new ring.
    const k = spots(s, ZULU, 'cattle')[0];
    place(s, ZULU, 'cattle', k.cx, k.cz, ZULU_MAP.land);
    expect(spots(s, ZULU, 'house').length).toBeGreaterThan(5);
  });

  it('says why a house can’t go far from a kraal', () => {
    const q = helpQuestions({ s: freshState(ZULU), ch: ZULU }).find((x) => x.id === 'homestead')!;
    expect(q.answer.text).toContain('around a cattle kraal');
    expect(ZULU.landHints.homestead).toContain('kraal');
  });

  it('grows no sorghum in winter, while the cattle still give milk', () => {
    const field = ZULU.buildings.find((b) => b.id === 'field')!;
    expect(field.seasons?.winter).toBe(0);
    expect(ZULU.buildings.find((b) => b.id === 'cattle')!.seasons).toBeUndefined();
  });

  it('gives joy from beadwork only while there are beads', () => {
    const s = freshState(ZULU, 3);
    s.milestone = 1;
    s.res.wood = 50;
    const b = spots(s, ZULU, 'beadwork')[0];
    place(s, ZULU, 'beadwork', b.cx, b.cz, ZULU_MAP.land);
    s.buildings.forEach((x) => (x.built = 1));
    s.pop = 20;
    s.res.beads = 0;
    const without = needs(s, ZULU).joy;
    s.res.beads = 10;
    expect(needs(s, ZULU).joy).toBeGreaterThan(without);
  });
});

describe('Kingdom Builders: the Maasai', () => {
  it('has a sandy riverbed that runs dry in the dry season', () => {
    expect(maasaiZone(0, maasaiRiverZ(0))).toBe('riverbed');
    expect(maasaiZone(0, maasaiRiverZ(0) + 2.5)).toBe('bank');
    expect(MAASAI_MAP.waterLevel('dry')).toBeLessThan(MAASAI_MAP.heightAt(0, maasaiRiverZ(0)));
    expect(MAASAI_MAP.waterLevel('longrains')).toBeGreaterThan(MAASAI_MAP.heightAt(0, maasaiRiverZ(0)));
    for (const a of ACACIAS) expect(MAASAI_MAP.land('dry', a.x, a.z)).toBe(false);
  });

  it('keeps grass, not woods: kraals eat it, it grows in the rains and not in the dry season', () => {
    expect(MAASAI.forestIsGrass).toBe(true);
    expect(MAASAI.forestRegrowSeasons?.dry).toBe(0);
    const kraal = MAASAI.buildings.find((b) => b.id === 'field')!;
    expect(kraal.needsForest).toBe(true);
    expect(kraal.forest).toBeLessThan(0);
    const camp = MAASAI.buildings.find((b) => b.id === 'nursery')!;
    expect(camp.forest).toBeGreaterThan(0);
  });

  it('runs out of grass with too many cattle, and then the cows give no milk', () => {
    const s = freshState(MAASAI, 9);
    s.res.wood = 200;
    s.pop = 30;
    for (let i = 0; i < 8; i++) {
      const k = spots(s, MAASAI, 'field')[0];
      place(s, MAASAI, 'field', k.cx, k.cz, MAASAI_MAP.land);
    }
    s.buildings.forEach((b) => (b.built = 1));
    run(s, MAASAI, MAASAI.seasonLength * 6);
    expect(s.forest).toBeLessThan(1);
    const q = helpQuestions({ s, ch: MAASAI }).find((x) => x.id === 'grass')!;
    expect(q.now).toBe(true);
    expect(q.answer.text).toContain('no milk');
  });

  it('needs healthy grass for the Golden Age', () => {
    const s = freshState(MAASAI, 9);
    s.milestone = MAASAI.milestones.length - 2;
    s.forest = 10;
    const g = milestoneProgress(s, MAASAI).find((x) => x.label === 'Healthy grass')!;
    expect(g.done).toBe(false);
    s.forest = MAASAI.forestMax!;
    expect(milestoneProgress(s, MAASAI).find((x) => x.label === 'Healthy grass')!.done).toBe(true);
  });
});

describe('Kingdom Builders part 3: chapters, guides and treasures', () => {
  it('opens the Zulu Kingdom after the Dogon, and the Maasai after the Zulu Kingdom', () => {
    expect(ORDER.slice(-3)).toEqual(['dogon', 'zulu', 'maasai']);
    const s = cleanSave({ ...freshSave(), done: ['egypt', 'kush', 'aksum', 'zimbabwe', 'mali', 'dogon'] });
    expect(s.open).toContain('zulu');
    expect(s.open).not.toContain('maasai');
  });

  it('has a guide, a treasure and a place on the map for every chapter', () => {
    for (const ch of PLAYABLE) {
      expect(GUIDES[ch.id].name.length, ch.id).toBeGreaterThan(2);
      expect(TREASURES[ch.id], ch.id).toBeTruthy();
      expect(CHAPTERS.some((c) => c.id === ch.id), ch.id).toBe(true);
    }
    expect(PLAYABLE).toHaveLength(CHAPTERS.length);
    expect(/\p{Extended_Pictographic}/u.test(JSON.stringify({ ZULU, MAASAI, TRADE_MAP, ROUTES }))).toBe(false);
  });

  it('starts each new chapter with a kraal or herd already there', () => {
    expect(count(freshState(ZULU), 'cattle')).toBe(1);
    expect(count(freshState(MAASAI), 'field')).toBe(1);
  });
});

describe('Kingdom Builders: the Trade Map finale', () => {
  it('opens only when every chapter is finished', () => {
    const s = freshSave();
    expect(allDone(s)).toBe(false);
    s.done = [...ORDER];
    expect(allDone(s)).toBe(true);
  });

  it('has one route from each chapter except Kush (it shares the Nile with Egypt)', () => {
    expect(ROUTES.map((r) => r.id)).toEqual(ROUTE_IDS);
    const from = new Set(ROUTES.map((r) => r.chapter));
    for (const id of ORDER.filter((c) => c !== 'kush')) expect(from.has(id), id).toBe(true);
  });

  it('asks one question per route, with one right answer and a reason for each wrong one', () => {
    for (const r of ROUTES) {
      expect(r.choices).toHaveLength(3);
      expect(r.choices.filter((c) => c.correct)).toHaveLength(1);
      const right = r.choices.find((c) => c.correct)!.label.toLowerCase();
      for (const c of r.choices.filter((x) => !x.correct)) {
        expect(c.misconception, r.id).toBeTruthy();
        expect(c.why!.toLowerCase().includes(right), `${r.id} gives it away`).toBe(false);
      }
      expect(r.explain.length).toBeGreaterThan(30);
    }
  });

  it('draws routes in order, starting at their chapter on the map', () => {
    expect(nextRoute([])!.id).toBe('nile');
    expect(nextRoute(['nile'])!.id).toBe('redsea');
    expect(nextRoute(ROUTES.map((r) => r.id))).toBeNull();
    for (const r of ROUTES) {
      const pts = routePoints(r);
      expect(pts.length).toBeGreaterThan(r.path.length);
      const c = CHAPTERS.find((x) => x.id === r.chapter)!;
      expect(Math.hypot(pts[0].x - (c.lon - 17), pts[0].z + (c.lat - 1)), r.id).toBeLessThan(1.5);
      for (const p of pts) expect(p.y).toBeGreaterThan(0.3);
    }
  });

  it('keeps routes in the save, and only counts the finale as done once every chapter is', () => {
    const s = cleanSave({ ...freshSave(), routes: ['nile', 'nile', 'atlantis'], tradeMapDone: true });
    expect(s.routes).toEqual(['nile']);
    expect(s.tradeMapDone).toBe(false);
    const all = cleanSave({ ...freshSave(), done: [...ORDER], routes: ROUTE_IDS, tradeMapDone: true });
    expect(all.tradeMapDone).toBe(true);
  });
});

describe('Kingdom Builders: Free Build', () => {
  it('opens every building and the great work, with plenty of goods', () => {
    for (const ch of PLAYABLE) {
      const s = freeTown(ch, 5);
      expect(s.milestone).toBe(ch.milestones.length - 1);
      expect(milestoneProgress(s, ch)).toHaveLength(0);
      for (const r of ch.resources) if (r !== 'food' && r !== 'water') expect(s.res[r], `${ch.id} ${r}`).toBeGreaterThan(100);
      for (const b of ch.buildings) if (b.place !== 'homestead') expect(spots(s, ch, b.id).length, `${ch.id} ${b.id}`).toBeGreaterThan(0);
    }
  });

  it('keeps a Free Build town only for a finished chapter, apart from the story town', () => {
    const town = freeTown(ZULU, 5);
    const kept = cleanSave(JSON.parse(JSON.stringify({ ...freshSave(), done: ['egypt'], free: { egypt: freeTown(PLAYABLE[0], 2), zulu: town } })));
    expect(kept.free.egypt).toBeTruthy();
    expect(kept.free.zulu).toBeUndefined();
    expect(kept.towns.egypt).toBeUndefined();
  });
});

describe('Kingdom Builders: building by the river', () => {
  it('leaves plenty of room along every river for the things that work the water', () => {
    for (const ch of PLAYABLE)
      for (const b of ch.buildings.filter((x) => x.place === 'riverbank')) {
        const s = freshState(ch, 1);
        s.milestone = ch.milestones.length - 1;
        for (const r of Object.keys(s.res)) s.res[r as keyof typeof s.res] = 999;
        const n = spots(s, ch, b.id).length;
        expect(n, `${ch.id} ${b.id}`).toBeGreaterThanOrEqual(40);
        // The middle of each spot is on the bank, never in the water.
        for (const p of spots(s, ch, b.id)) {
          const c = cellCenter(p.cx, p.cz, b.size ?? 1);
          expect(MAPS[ch.id].land('riverbank', c.x, c.z), `${ch.id} ${b.id}`).toBe(true);
        }
      }
  });
});

describe('Kingdom Builders: two places to start', () => {
  it('opens Ancient Egypt and Great Zimbabwe for a new player', () => {
    expect(freshSave().open).toEqual(STARTERS);
    expect(STARTERS).toEqual(['egypt', 'zimbabwe']);
    expect(cleanSave(null).open).toEqual(STARTERS);
  });

  it('opens one new chapter for every chapter finished, on either path', () => {
    let open: string[] = [...STARTERS];
    const finish = (id: string) => {
      const n = nextToOpen(open as never, id as never);
      if (n) open.push(n);
      return n;
    };
    // Start in Great Zimbabwe: Mali comes next, then the Dogon.
    expect(finish('zimbabwe')).toBe('mali');
    expect(finish('mali')).toBe('dogon');
    // Then Egypt's path: Kush, Aksum, and Aksum opens the Zulu Kingdom (the later ones are already open).
    expect(finish('egypt')).toBe('kush');
    expect(finish('kush')).toBe('aksum');
    expect(finish('aksum')).toBe('zulu');
    expect(finish('dogon')).toBe('maasai');
    expect(finish('zulu')).toBeNull();
    expect(new Set(open).size).toBe(ORDER.length);
    open = [...STARTERS];
  });

  it('keeps what a save had opened when it loads again', () => {
    const s = cleanSave(JSON.parse(JSON.stringify({ ...freshSave(), open: ['egypt', 'zimbabwe', 'kush', 'aksum', 'mali'], done: ['egypt', 'kush', 'aksum'] })));
    expect(s.open).toContain('mali');
    expect(s.open).not.toContain('dogon');
  });
});
