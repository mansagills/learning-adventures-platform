import { describe, expect, it } from 'vitest';
import { newWalker, routeTo, stepWalker } from '../src/kit/explore/walker';
import { buildIsland, clearThicket, groundHeight, inPalace, inStores, PALACE, PLACES, SEA_HIGH, setSea, spotsFor, structSolid, TOWN, walkable, CLIFF, FOOT } from '../src/games/lost-city-quest/island';
import { seaAt } from '../src/games/lost-city-quest/tide';
import { addClue, areaStars, clueOpen, giveBowls, lookOpen, matchSolved, newMatch, newProgress, newUnlocks, nextStep, pickMatch, totalStars, trade } from '../src/games/lost-city-quest/progress';
import { progressAt } from '../src/games/lost-city-quest/play';
import { cleanSave, freshSave } from '../src/games/lost-city-quest/save';
import { CLUES, LOOK_UNLOCKS, PALACE_CLUES, PLAN, TALKS, TOWN_CLUES, TRADE_MAP, TRADERS, WHERE, LINES, type ClueId } from '../src/games/lost-city-quest/content';
import { GROWNUPS } from '../src/games/lost-city-quest/grownups';

const run = (fn: (dt: number) => void, seconds: number) => {
  for (let i = 0; i < seconds * 60; i++) fn(1 / 60);
};

describe('Lost City Quest half 1: the island', () => {
  it('lets you walk into every house of the old town and onto the market square', () => {
    const island = buildIsland();
    for (const hse of TOWN.houses) {
      const w = newWalker(PLACES.start.x, PLACES.start.z, 0, island.world);
      const inside = { x: (hse.r.x0 + hse.r.x1) / 2, z: (hse.r.z0 + hse.r.z1) / 2 };
      expect(routeTo(w, island.world, inside)).toBe(true);
    }
    const w = newWalker(PLACES.start.x, PLACES.start.z, 0, island.world);
    expect(routeTo(w, island.world, PLACES.amaniMarket)).toBe(true);
    run((dt) => stepWalker(w, island.world, { x: 0, z: 0 }, dt), 60);
    expect(Math.hypot(w.x - PLACES.amaniMarket.x, w.z - PLACES.amaniMarket.z)).toBeLessThan(0.6);
  });

  it('keeps the palace behind the thicket until it is cleared, and the sea stair for low tide only', () => {
    const island = buildIsland();
    const court = PLACES.zawadiPalace;
    const w = newWalker(PLACES.start.x, PLACES.start.z, 0, island.world);
    expect(routeTo(w, island.world, court)).toBe(false);
    setSea(island, seaAt(9));
    expect(routeTo(w, island.world, court)).toBe(false);
    setSea(island, seaAt(6));
    expect(routeTo(w, island.world, court)).toBe(true);
    // Walk it for real: along the rocks under the cliff and up the stair.
    run((dt) => stepWalker(w, island.world, { x: 0, z: 0 }, dt), 90);
    expect(inPalace(w.x, w.z)).toBe(true);
    expect(w.y).toBeGreaterThan(CLIFF - 0.2);
    // Once cleared, the road works at any tide.
    setSea(island, SEA_HIGH);
    clearThicket(island);
    const v = newWalker(PLACES.amaniMarket.x, PLACES.amaniMarket.z, 0, island.world);
    expect(routeTo(v, island.world, court)).toBe(true);
  });

  it('has a cliff you cannot climb, except by the stair', () => {
    const island = buildIsland();
    setSea(island, seaAt(6));
    expect(groundHeight(45, 8.6)).toBeCloseTo(FOOT, 0);
    expect(groundHeight(45, 0)).toBeCloseTo(CLIFF, 0);
    expect(walkable(island, 45, 6.6)).toBe(false);
    expect(walkable(island, PLACES.stairTop.x, PLACES.stairTop.z)).toBe(true);
  });

  it('has walls, a pool and storerooms in the palace', () => {
    expect(structSolid(PALACE.pool.x, PALACE.pool.z)).toBe(true);
    expect(structSolid(50, PALACE.outer.z1)).toBe(true);
    expect(structSolid(60, PALACE.outer.z1)).toBe(false);
    expect(inStores(53, -14)).toBe(true);
    expect(inStores(53, -8)).toBe(false);
    const island = buildIsland();
    clearThicket(island);
    for (const id of ['pool', 'unfinished', 'store', 'stair'] as const) {
      const s = spotsFor().find((p) => p.id === id)!;
      const w = newWalker(PLACES.zawadiPalace.x, PLACES.zawadiPalace.z, 0, island.world);
      expect(routeTo(w, island.world, s)).toBe(true);
    }
  });
});

describe('Lost City Quest half 1: the steps, the market and the stars', () => {
  it('goes through the town, the market and the palace in order', () => {
    const p = progressAt('mosque');
    addClue(p, 'dome');
    p.domeSolved = p.hasLens = p.sawPast = true;
    p.tools.push('lens');
    expect(nextStep(p)).toBe('mosqueTalk');
    expect(clueOpen(p, 'coin')).toBe(false);
    p.talks.push('mosque');
    p.tools.push('trowel');
    expect(nextStep(p)).toBe('town');
    expect(clueOpen(p, 'coin')).toBe(true);
    for (const c of TOWN_CLUES) addClue(p, c);
    expect(nextStep(p)).toBe('market');
    p.tradeAsked = true;
    p.bag = 'coins';
    expect(nextStep(p)).toBe('trade');
    // Trading in the wrong order only tells you what each trader wants.
    expect(trade(p, 'salim')).toBe('wants');
    expect(trade(p, 'juma')).toBe('wants');
    expect(giveBowls(p)).toBe(false);
    expect(trade(p, 'rehema')).toBe('traded');
    expect(p.bag).toBe('fish');
    expect(trade(p, 'rehema')).toBe('done');
    expect(trade(p, 'juma')).toBe('traded');
    expect(trade(p, 'salim')).toBe('traded');
    expect(p.bag).toBe('bowls');
    expect(giveBowls(p)).toBe(true);
    expect(nextStep(p)).toBe('tradeBack');
    p.tradeMapDone = true;
    expect(nextStep(p)).toBe('townTalk');
    p.talks.push('town');
    expect(nextStep(p)).toBe('palace');
    p.thicketSeen = true;
    expect(nextStep(p)).toBe('palaceTide');
    p.cliffLow = true;
    expect(nextStep(p)).toBe('stair');
    expect(clueOpen(p, 'pool')).toBe(false);
    p.palaceIn = true;
    expect(nextStep(p)).toBe('palaceFinds');
    for (const c of PALACE_CLUES) addClue(p, c);
    expect(nextStep(p)).toBe('plan');
    p.planDone = true;
    expect(nextStep(p)).toBe('palaceLens');
    p.palacePast = true;
    expect(nextStep(p)).toBe('palaceTalk');
    p.talks.push('palace');
    expect(nextStep(p)).toBe('harbor');
    expect(totalStars(p)).toBe(12);
    expect(areaStars(p, 'town')).toEqual({ finds: true, puzzle: true, talk: true });
  });

  it('opens new looks as stars are earned, and only once', () => {
    const p = newProgress();
    expect(lookOpen(0, 'hat', 'kofia')).toBe(false);
    expect(lookOpen(3, 'hat', 'kofia')).toBe(true);
    expect(lookOpen(0, 'hat', 'sunhat')).toBe(true);
    for (const c of ['coral', 'lime', 'bowl', 'reef'] as ClueId[]) addClue(p, c);
    p.tideLow = true;
    p.talks.push('beach');
    expect(totalStars(p)).toBe(3);
    const u = newUnlocks(p);
    expect(u.map((x) => x.stars)).toEqual([3]);
    p.unlocksSeen.push(3);
    expect(newUnlocks(p)).toEqual([]);
  });

  it('checks the trade map and the palace plan answers', () => {
    const map = newMatch(Object.fromEntries(TRADE_MAP.goods.map((g) => [g.id, g.from])) as Record<string, string>);
    expect(pickMatch(map, 'gold', 'india')).toBe(false);
    for (const g of TRADE_MAP.goods) expect(pickMatch(map, g.id, g.from)).toBe(true);
    expect(matchSolved(map)).toBe(true);
    expect(map.misses).toBe(1);
    expect(Object.keys(PLAN.zones)).toHaveLength(4);
  });

  it('cleans a broken or hand-edited save', () => {
    const s = cleanSave({ version: 1, progress: { clues: ['coin', 'nonsense', 'coin'], bag: 'gold', talks: ['town', 'moon'], looked: 'yes', palaceIn: true }, look: { skin: 1, hat: 'crown', outfit: 0xe07b2c }, hour: 7, pos: { x: NaN, z: 2 } });
    expect(s.progress.clues).toEqual(['coin']);
    expect(s.progress.bag).toBeNull();
    expect(s.progress.talks).toEqual(['town']);
    expect(s.progress.looked).toBe(false);
    expect(s.progress.palaceIn).toBe(true);
    expect(s.look.hat).toBe(freshSave().look.hat);
    expect(s.look.outfit).toBe(0xe07b2c);
    expect(s.hour).toBe(12);
    expect(s.pos).toBeNull();
    expect(cleanSave(null)).toEqual(freshSave());
  });
});

describe('Lost City Quest half 1: the words', () => {
  const texts: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === 'string') texts.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk([CLUES, TALKS, TRADERS, TRADE_MAP, PLAN, WHERE, LINES, GROWNUPS, LOOK_UNLOCKS]);

  it('has no em dashes or emoji', () => {
    for (const t of texts) {
      expect(t).not.toMatch(/\u2014/);
      expect(t).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });

  it('gives every question one right answer and three hints', () => {
    for (const q of [...Object.values(CLUES).map((c) => c.question), ...Object.values(TALKS).map((t) => t.question)]) {
      expect(q.options.filter((o) => o.correct)).toHaveLength(1);
      expect(q.hints).toHaveLength(3);
      for (const o of q.options) expect(o.feedback.length).toBeGreaterThan(10);
    }
  });

  it('says where to look for every clue', () => {
    for (const id of Object.keys(CLUES)) expect(WHERE[id as ClueId]).toBeTruthy();
  });
});
