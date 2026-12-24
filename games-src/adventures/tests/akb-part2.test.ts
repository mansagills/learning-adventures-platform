import { describe, expect, it } from 'vitest';
import { bookCount, bookPages, TREASURES } from '../src/games/african-kingdoms-builder/book';
import { DOGON, MALI, PLAYABLE, ZIMBABWE } from '../src/games/african-kingdoms-builder/chapters';
import { CHAPTERS, GUIDES } from '../src/games/african-kingdoms-builder/content';
import { helpQuestions } from '../src/games/african-kingdoms-builder/helper';
import { dogonCliffX, dogonZone, MALI_MAP, maliRiverZ, maliZone, MAPS, zimStreamZ, zimZone, KOPJES, MALI_MOUNDS } from '../src/games/african-kingdoms-builder/maps';
import { cleanSave, freshSave, ORDER } from '../src/games/african-kingdoms-builder/save';
import { acceptTrade, canPlace, cellCenter, count, freshState, place, rate, staffing, step } from '../src/games/african-kingdoms-builder/sim';
import type { BuildingId, ChapterDef, SimState } from '../src/games/african-kingdoms-builder/types';

const run = (s: SimState, ch: ChapterDef, seconds: number) => {
  for (let t = 0; t < seconds; t += 0.5) step(s, ch, 0.5);
};

/** The first cell where a building can go now. */
function spot(s: SimState, ch: ChapterDef, id: BuildingId): { cx: number; cz: number } {
  for (let cx = 1; cx < 27; cx++) for (let cz = 1; cz < 27; cz++) if (canPlace(s, ch, id, cx, cz, MAPS[ch.id].land).ok) return { cx, cz };
  throw new Error(`no spot for ${id} in ${ch.id}`);
}

/** Season index -> sim time at the middle of that season in year 2. */
const at = (ch: ChapterDef, season: string) => (ch.seasons.length + ch.seasons.findIndex((x) => x.id === season) + 0.5) * ch.seasonLength;

describe('Kingdom Builders part 2: the order of the chapters', () => {
  it('opens the eight chapters one after another, in time order on the map', () => {
    expect(ORDER).toEqual(['egypt', 'kush', 'aksum', 'zimbabwe', 'mali', 'dogon', 'zulu', 'maasai']);
    for (const ch of PLAYABLE) {
      expect(CHAPTERS.some((c) => c.id === ch.id), ch.id).toBe(true);
      expect(GUIDES[ch.id].name.length).toBeGreaterThan(2);
    }
  });

  it('opens Great Zimbabwe for a save that finished Aksum before part 2 existed', () => {
    const old = { ...freshSave(), open: ['egypt', 'kush', 'aksum'], done: ['egypt', 'kush', 'aksum'] };
    const s = cleanSave(JSON.parse(JSON.stringify(old)));
    expect(s.open).toContain('zimbabwe');
    expect(s.open).not.toContain('mali');
  });
});

describe('Kingdom Builders: Great Zimbabwe', () => {
  it('has granite hills, a valley by the stream and grassland', () => {
    for (const k of KOPJES) expect(zimZone(k.x, k.z)).toBe('rock');
    expect(zimZone(0, zimStreamZ(0))).toBe('stream');
    expect(zimZone(0, zimStreamZ(0) - 3)).toBe('valley');
  });

  it('digs gold only in the dry season', () => {
    const s = freshState(ZIMBABWE, 5);
    s.milestone = 1;
    s.res.wood = 50;
    const g = spot(s, ZIMBABWE, 'goldmine');
    place(s, ZIMBABWE, 'goldmine', g.cx, g.cz, MAPS.zimbabwe.land);
    s.buildings.forEach((b) => (b.built = 1));
    const i = s.buildings.length - 1;
    s.time = at(ZIMBABWE, 'rainy');
    expect(rate(s, ZIMBABWE, i, 'gold', staffing(s, ZIMBABWE))).toBe(0);
    s.time = at(ZIMBABWE, 'dry');
    expect(rate(s, ZIMBABWE, i, 'gold', staffing(s, ZIMBABWE))).toBeGreaterThan(4);
  });

  it('builds the Great Enclosure from stone alone (no mortar, no bricks)', () => {
    expect(Object.keys(ZIMBABWE.wonder.costPerLevel)).toEqual(['stone']);
  });

  it('trades gold with the coast', () => {
    const s = freshState(ZIMBABWE);
    s.offer = ZIMBABWE.trades.findIndex((t) => t.give.gold);
    s.res.gold = 10;
    expect(acceptTrade(s, ZIMBABWE)).toBe(true);
    expect(s.res.gold).toBe(5);
    expect(s.res.food).toBeGreaterThan(36);
  });
});

describe('Kingdom Builders: the Mali Empire', () => {
  it('floods the plain but keeps the mounds dry', () => {
    const flood = MALI_MAP.waterLevel('flood');
    for (const m of MALI_MOUNDS) expect(MALI_MAP.heightAt(m.x, m.z)).toBeGreaterThan(flood);
    for (const x of [-15, 0, 15]) {
      const z = maliRiverZ(x) + 6;
      if (maliZone(x, z) !== 'plain') continue;
      expect(MALI_MAP.heightAt(x, z)).toBeLessThan(flood);
      expect(MALI_MAP.heightAt(x, z)).toBeGreaterThan(MALI_MAP.waterLevel('hot'));
    }
  });

  it('grows rice in the flood, the opposite of Egypt, and nothing in the hot season', () => {
    const rice = MALI.buildings.find((b) => b.id === 'field')!;
    expect(rice.seasons!.flood).toBeGreaterThan(0.5);
    expect(rice.seasons!.hot).toBe(0);
  });

  it('stops the fishing camps when the salt runs out', () => {
    const s = freshState(MALI, 9);
    const f = spot(s, MALI, 'fishers');
    place(s, MALI, 'fishers', f.cx, f.cz, MAPS.mali.land);
    s.buildings.forEach((b) => (b.built = 1));
    s.pop = 12;
    s.res.salt = 2;
    const food0 = s.res.food;
    run(s, MALI, MALI.seasonLength * 2);
    expect(s.res.salt).toBeLessThan(0.1);
    // With no salt, the camp makes nothing more.
    s.res.food = 100;
    const before = s.res.food;
    step(s, MALI, 1);
    expect(s.res.food).toBeLessThan(before);
    expect(food0).toBeGreaterThan(0);
  });

  it('trades salt for gold, and gold for books', () => {
    const salt = MALI.trades.find((t) => t.give.salt && t.get.gold);
    const books = MALI.trades.find((t) => t.give.gold && t.get.books);
    expect(salt && books).toBeTruthy();
  });

  it('doubles the builders in the hot season (everyone helps replaster)', () => {
    expect(MALI.seasons.find((x) => x.id === 'hot')!.builders).toBe(2);
  });
});

describe('Kingdom Builders: the Dogon', () => {
  it('has the plateau, the cliff face, the slope at its foot and the plain', () => {
    const x0 = dogonCliffX(0);
    expect(dogonZone(x0 - 5, 0)).toBe('plateau');
    expect(dogonZone(x0 - 0.5, 0)).toBe('face');
    expect(dogonZone(x0 + 3, 0)).toBe('scree');
    expect(dogonZone(x0 + 10, 0)).toBe('plain');
  });

  it('puts homes and granaries only on the slope at the foot of the cliff, and fields on the plain', () => {
    const s = freshState(DOGON);
    const scree = { x: dogonCliffX(-14) + 3, z: -14 };
    const plain = { x: dogonCliffX(-14) + 11, z: -14 };
    const land = MAPS.dogon.land;
    expect(land('cliff', scree.x, scree.z)).toBe(true);
    expect(land('cliff', plain.x, plain.z)).toBe(false);
    expect(land('fertile', plain.x, plain.z)).toBe(true);
    expect(land('fertile', scree.x, scree.z)).toBe(false);
    expect(DOGON.buildings.find((b) => b.id === 'house')!.place).toBe('cliff');
    expect(DOGON.buildings.find((b) => b.id === 'granary')!.place).toBe('cliff');
    expect(count(s, 'house')).toBe(2);
  });

  it('fills the rock pools in the rains and not in the hot season', () => {
    const pool = DOGON.buildings.find((b) => b.id === 'reservoir')!;
    expect(pool.place).toBe('rock');
    expect(pool.seasons!.rains).toBe(1);
    expect(pool.seasons!.hot).toBe(0);
  });

  it('calls the Dogon a people who live on today', () => {
    expect(CHAPTERS.find((c) => c.id === 'dogon')!.today).toBe(true);
  });
});

describe('Kingdom Builders: help in the part-2 chapters', () => {
  it('explains gold, salt, books and the cliff', () => {
    const ask = (ch: ChapterDef, id: string) => helpQuestions({ s: freshState(ch), ch }).find((q) => q.id === id);
    expect(ask(ZIMBABWE, 'gold')).toBeTruthy();
    expect(ask(MALI, 'salt')!.answer.text).toContain('Sahara');
    expect(ask(MALI, 'books')).toBeTruthy();
    expect(ask(DOGON, 'cliff')!.answer.text).toContain('foot of the cliff');
  });
});

describe('Kingdom Builders: the Griot’s Book', () => {
  it('starts empty, then keeps the village card when a chapter is started', () => {
    const save = freshSave();
    expect(bookCount(save).earned).toBe(0);
    expect(bookCount(save).total).toBe(PLAYABLE.length * 4);
    save.towns.egypt = freshState(PLAYABLE[0]);
    expect(bookCount(save).earned).toBe(1);
  });

  it('shows earned story cards and a treasure for each finished chapter', () => {
    const save = freshSave();
    const egypt = PLAYABLE[0];
    save.towns.egypt = freshState(egypt);
    save.cards = egypt.milestones.map((m) => m.card.title);
    save.done = ['egypt'];
    save.open = ['egypt', 'kush'];
    const page = bookPages(save).find((p) => p.chapter.id === 'egypt')!;
    expect(page.cards.every((c) => c.earned)).toBe(true);
    expect(page.done).toBe(true);
    expect(TREASURES.egypt.name.length).toBeGreaterThan(3);
    const kush = bookPages(save).find((p) => p.chapter.id === 'kush')!;
    expect(kush.open).toBe(true);
    expect(kush.cards.some((c) => c.earned)).toBe(false);
    // Every chapter on the map can be played now, so every page has its cards.
    expect(bookPages(save).every((p) => p.def !== null)).toBe(true);
  });

  it('has a treasure for every playable chapter and no emoji anywhere in part 2', () => {
    for (const ch of PLAYABLE) expect(TREASURES[ch.id]).toBeTruthy();
    expect(/\p{Extended_Pictographic}/u.test(JSON.stringify({ ZIMBABWE, MALI, DOGON, TREASURES }))).toBe(false);
  });

  it('keeps every story card title unique, so the book can tell them apart', () => {
    const titles = PLAYABLE.flatMap((ch) => ch.milestones.map((m) => m.card.title));
    expect(new Set(titles).size).toBe(titles.length);
  });
});

describe('Kingdom Builders part 2: start sites', () => {
  it('puts each great work on dry ground', () => {
    for (const ch of [ZIMBABWE, MALI, DOGON]) {
      const w = ch.wonder;
      for (let i = 0; i < w.size; i++)
        for (let j = 0; j < w.size; j++) {
          const c = cellCenter(w.cx + i, w.cz + j);
          expect(['river', 'stream', 'face', 'plateau'].includes(MAPS[ch.id].zoneAt(c.x, c.z)), `${ch.id} wonder cell ${i},${j}`).toBe(false);
        }
    }
  });
});
