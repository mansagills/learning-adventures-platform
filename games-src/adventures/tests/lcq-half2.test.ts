import { describe, expect, it } from 'vitest';
import { newWalker, routeTo, stepWalker } from '../src/kit/explore/walker';
import { areaAt, buildIsland, groundHeight, HARBOR, onSongo, PIER_TOP, PLACES, SEA_HIGH, SEA_LOW, setSea, SONGO, spotsFor, structSolid, walkable } from '../src/games/lost-city-quest/island';
import { addClue, areaStars, clueOpen, nextStep, seasonPick, totalStars } from '../src/games/lost-city-quest/progress';
import { progressAt } from '../src/games/lost-city-quest/play';
import { cleanSave, freshSave } from '../src/games/lost-city-quest/save';
import { BATTUTA_QUESTIONS, CLUES, HARBOR_CLUES, HOUSE, LINES, LOOK_UNLOCKS, MUSEUM, SEASON, SONGO_CLUES, TALKS, WHERE, type ClueId } from '../src/games/lost-city-quest/content';
import { GROWNUPS } from '../src/games/lost-city-quest/grownups';

const run = (fn: (dt: number) => void, seconds: number) => {
  for (let i = 0; i < seconds * 60; i++) fn(1 / 60);
};
const spot = (id: string) => spotsFor().find((s) => s.id === id)!;

describe('Lost City Quest half 2: the harbor and Songo Mnara', () => {
  it('keeps both piers above the water at high tide, and the sea between the islands too deep to walk', () => {
    const island = buildIsland();
    setSea(island, SEA_HIGH);
    for (const at of [PLACES.harborPier, PLACES.salimHarbor, PLACES.songoPier, spot('wind')]) {
      expect(groundHeight(at.x, at.z)).toBe(PIER_TOP);
      expect(walkable(island, at.x, at.z)).toBe(true);
    }
    // You can walk from the beach out to the end of the harbor pier.
    const w = newWalker(PLACES.zawadiHarbor.x, PLACES.zawadiHarbor.z, 0, island.world);
    expect(routeTo(w, island.world, PLACES.harborPier)).toBe(true);
    // But never across to Songo Mnara, even at the lowest tide.
    setSea(island, SEA_LOW);
    expect(routeTo(w, island.world, PLACES.songoLand)).toBe(false);
    for (let z = 20; z < 38; z += 2) expect(walkable(island, -16, z), `z ${z}`).toBe(false);
  });

  it('lets you walk from the Songo Mnara pier through the gate into every room of the house', () => {
    const island = buildIsland();
    setSea(island, SEA_HIGH);
    const goals = [PLACES.zawadiSongo, PLACES.mwana, spot('court'), spot('niche'), spot('cache'), { x: -7, z: 52 }, { x: 0, z: 57 }];
    for (const g of goals) {
      const w = newWalker(PLACES.songoPier.x, PLACES.songoPier.z, Math.PI, island.world);
      expect(routeTo(w, island.world, g), `${g.x},${g.z}`).toBe(true);
      run((dt) => stepWalker(w, island.world, { x: 0, z: 0 }, dt), 40);
      expect(Math.hypot(w.x - g.x, w.z - g.z), `${g.x},${g.z}`).toBeLessThan(0.8);
    }
  });

  it('has walls round the house and the town, with a gate on the pier side', () => {
    const { wall, house, gates } = SONGO;
    expect(structSolid(5, wall.z0)).toBe(true);
    expect(structSolid((gates.north[0][0] + gates.north[0][1]) / 2, wall.z0)).toBe(false);
    expect(structSolid(house.x1, 54)).toBe(true);
    expect(onSongo(PLACES.songoLand.x, PLACES.songoLand.z)).toBe(true);
    expect(onSongo(PLACES.harborPier.x, PLACES.harborPier.z)).toBe(false);
    expect(areaAt(PLACES.zawadiHarbor.x, PLACES.zawadiHarbor.z)).toBe('harbor');
    expect(areaAt(PLACES.mwana.x, PLACES.mwana.z)).toBe('songo');
    expect(HARBOR.pier.z1).toBeGreaterThan(HARBOR.pier.z0);
  });

  it('goes through the harbor, the boat trip, Songo Mnara and the finale in order', () => {
    const p = progressAt('harbor');
    expect(nextStep(p)).toBe('harbor');
    expect(clueOpen(p, 'boat')).toBe(true);
    expect(clueOpen(p, 'court')).toBe(false);
    for (const c of HARBOR_CLUES) addClue(p, c);
    expect(nextStep(p)).toBe('harborLens');
    p.seasonDone = true;
    expect(nextStep(p)).toBe('harborTalk');
    p.talks.push('harbor');
    expect(nextStep(p)).toBe('sail');
    p.sailed = true;
    expect(nextStep(p)).toBe('songo');
    expect(clueOpen(p, 'court')).toBe(true);
    for (const c of SONGO_CLUES) addClue(p, c);
    expect(nextStep(p)).toBe('house');
    p.houseDone = true;
    expect(nextStep(p)).toBe('songoLens');
    p.songoPast = true;
    expect(nextStep(p)).toBe('songoTalk');
    p.talks.push('songo');
    expect(nextStep(p)).toBe('sailHome');
    p.homeAgain = true;
    expect(nextStep(p)).toBe('traveler');
    p.battutaDone = true;
    expect(nextStep(p)).toBe('finaleTalk');
    p.talks.push('finale');
    expect(nextStep(p)).toBe('museum');
    expect(totalStars(p)).toBe(20);
    p.museumDone = true;
    expect(nextStep(p)).toBe('done');
    expect(totalStars(p)).toBe(21);
    expect(areaStars(p, 'finale')).toEqual({ finds: true, puzzle: true, talk: true });
    expect(LOOK_UNLOCKS.at(-1)!.stars).toBe(21);
  });

  it('plans the trip with the real monsoon winds', () => {
    const out = SEASON.legs[0].good;
    const home = SEASON.legs[1].good;
    // Out to India: April, May or August. June and July blow the right way but are stormy.
    expect(out.map((m) => seasonPick(0, m, SEASON.wind, out))).toEqual(['good', 'good', 'good']);
    expect(seasonPick(0, 5, SEASON.wind, out)).toBe('storm');
    expect(seasonPick(0, 0, SEASON.wind, out)).toBe('wrongWay');
    expect(seasonPick(0, 9, SEASON.wind, out)).toBe('changing');
    // Home on the northeast wind, December to March.
    for (const m of home) expect(seasonPick(1, m, SEASON.wind, home)).toBe('good');
    expect(seasonPick(1, 7, SEASON.wind, home)).toBe('wrongWay');
    expect(SEASON.months).toHaveLength(12);
    expect(SEASON.wind).toHaveLength(12);
  });

  it('gives every new question exactly one right answer and three hints', () => {
    const qs = [...[...HARBOR_CLUES, ...SONGO_CLUES].map((c) => CLUES[c].question), TALKS.harbor.question, TALKS.songo.question, TALKS.finale.question, ...BATTUTA_QUESTIONS];
    for (const q of qs) {
      expect(q.options.filter((o) => o.correct)).toHaveLength(1);
      expect(q.hints).toHaveLength(3);
    }
    expect(BATTUTA_QUESTIONS).toHaveLength(4);
    for (const c of [...HARBOR_CLUES, ...SONGO_CLUES]) expect(WHERE[c]).toBeTruthy();
    // Every museum find is a clue the explorer has found by then, and every case gets at least two.
    for (const f of MUSEUM.finds) expect(CLUES[f.id]).toBeTruthy();
    for (const c of Object.keys(MUSEUM.cases)) expect(MUSEUM.finds.filter((f) => f.case === c).length).toBeGreaterThanOrEqual(2);
    expect(Object.keys(HOUSE.rooms)).toEqual(['court', 'front', 'main', 'inner']);
  });

  it('keeps the words plain: no dashes, and the facts match the sources', () => {
    const text = JSON.stringify({ LINES, CLUES, TALKS, BATTUTA_QUESTIONS, SEASON, HOUSE, MUSEUM, GROWNUPS });
    expect(text).not.toMatch(/[\u2013\u2014]/);
    expect(LINES.battutaNote).toMatch(/based on his own book/);
    expect(JSON.stringify(GROWNUPS)).toMatch(/Songo Mnara/);
    expect(JSON.stringify(GROWNUPS)).toMatch(/Ibn Battuta/);
  });

  it('saves and loads the half 2 progress', () => {
    const s = freshSave();
    const p = progressAt('songo');
    p.houseDone = p.songoPast = true;
    addClue(p, 'cache' as ClueId);
    s.progress = p;
    const back = cleanSave(JSON.parse(JSON.stringify(s)));
    expect(back.progress.sailed).toBe(true);
    expect(back.progress.houseDone).toBe(true);
    expect(back.progress.tools).toContain('boat');
    expect(back.progress.talks).toContain('harbor');
    expect(back.progress.clues).toContain('cache');
  });

  it('gives back a tool that a save made mid-talk missed, so the next step is never blocked', () => {
    const s = freshSave();
    const p = progressAt('harbor');
    for (const c of HARBOR_CLUES) addClue(p, c);
    p.seasonDone = true;
    p.talks.push('harbor');
    p.tools = p.tools.filter((t) => t !== 'boat' && t !== 'trowel' && t !== 'lantern');
    s.progress = p;
    const back = cleanSave(JSON.parse(JSON.stringify(s)));
    expect(nextStep(back.progress)).toBe('sail');
    for (const t of ['boat', 'trowel', 'lantern', 'tideChart'] as const) expect(back.progress.tools).toContain(t);
  });
});
