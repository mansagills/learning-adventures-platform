import { MAPS } from './maps';
import { acceptTrade, advanceMilestone, affordable, canPlace, cellCenter, count, def, flows, freshState, GRID, housing, milestoneProgress, needs, place, step, staffing, wonderOpen, declineTrade } from './sim';
import type { BuildingId, ChapterDef, SimState } from './types';

/**
 * A simple test player: it reads the needs and the goals and builds what is
 * missing, the way a child following Koko's tips would. The unit tests use
 * it to check that every chapter can be won in a sensible time; the browser
 * test uses it to play quickly.
 */

export function tryBuild(s: SimState, ch: ChapterDef, id: BuildingId): boolean {
  const map = MAPS[ch.id];
  const d = def(ch, id);
  if (d.unlock > s.milestone) return false;
  const home = s.buildings.find((b) => b.id === 'house') ?? s.buildings[0];
  const hc = home ? cellCenter(home.cx, home.cz) : { x: 0, z: 0 };
  const cells: Array<[number, number, number]> = [];
  for (let cx = 0; cx < GRID; cx++)
    for (let cz = 0; cz < GRID; cz++) {
      const c = cellCenter(cx, cz, d.size);
      cells.push([cx, cz, Math.hypot(c.x - hc.x, c.z - hc.z)]);
    }
  cells.sort((a, b) => a[2] - b[2]);
  for (const [cx, cz] of cells) if (canPlace(s, ch, id, cx, cz, map.land).ok) return place(s, ch, id, cx, cz, map.land).ok;
  return false;
}

/** One decision: build the most needed thing it can afford. Returns what it built. */
export function botTurn(s: SimState, ch: ChapterDef): BuildingId | null {
  const n = needs(s, ch);
  const f = flows(s, ch);
  const st = staffing(s, ch);
  const has = (id: BuildingId) => ch.buildings.some((b) => b.id === id && b.unlock <= s.milestone);
  const wish: BuildingId[] = [];
  const free = st.builders;
  // Food over a whole year (seasons average out), not just this season.
  const yearFood = s.buildings.reduce((sum, b, i) => {
    const d = def(ch, b.id);
    if (!st.staffed[i] || !d.makes?.food) return sum;
    const mults = ch.seasons.map((x) => d.seasons?.[x.id] ?? 1);
    return sum + (d.makes.food * mults.reduce((a, m) => a + m, 0)) / mults.length;
  }, 0);
  if (housing(s, ch) <= s.pop + 1 || (free < 1 && housing(s, ch) < s.pop + 4)) {
    wish.push('house');
    // A Zulu home goes around a cattle kraal: when there is no room left, start a new kraal.
    if (def(ch, 'house').place === 'homestead') wish.push('cattle');
  }
  if (s.res.water < s.pop * 1.2 || f.water < 1) wish.push(has('reservoir') ? 'reservoir' : has('shaduf') ? 'shaduf' : 'well');
  const grassOk = !ch.forestIsGrass || s.forest > (ch.forestMax ?? 0) * 0.55;
  if ((yearFood < s.pop + 2 || n.food < 40) && free >= 2 && grassOk) wish.push(has('terrace') && count(s, 'field', false) >= 4 ? 'terrace' : 'field');
  for (const g of milestoneProgress(s, ch)) {
    const b = ch.buildings.find((x) => x.name === g.label);
    if (b && !g.done) wish.push(b.id);
  }
  if (ch.forestMax && s.forest < ch.forestMax * 0.6 && has('nursery') && count(s, 'nursery', false) < 3) wish.push('nursery');
  if (free >= 2) {
    if (has('woodcutter') && s.res.wood < 10 && count(s, 'woodcutter', false) < 3 && (ch.forestIsGrass || s.forest > (ch.forestMax ?? 0) * 0.35)) wish.push('woodcutter');
    if (has('brickyard') && s.res.brick < 20 && count(s, 'brickyard', false) < 3) wish.push('brickyard');
  }
  if (free >= 3 && has('quarry') && s.res.stone < 14 && count(s, 'quarry', false) < 3) wish.push('quarry');
  if (has('papyrus') && count(s, 'papyrus', false) < 1) wish.push('papyrus');
  if (has('furnace') && count(s, 'furnace', false) < 2) wish.push('furnace');
  if (has('mint') && count(s, 'mint', false) < 1) wish.push('mint');
  if (has('goldmine') && count(s, 'goldmine', false) < 2 && free >= 2) wish.push('goldmine');
  if (has('fishers') && count(s, 'fishers', false) < 2 && s.res.salt >= 3 && free >= 2) wish.push('fishers');
  if (has('copyist') && count(s, 'copyist', false) < 1) wish.push('copyist');
  if (has('beadwork') && count(s, 'beadwork', false) < 1) wish.push('beadwork');
  if (has('reservoir') && has('well') && f.water < 1 && count(s, 'well', false) < 2) wish.push('well');
  if (has('dock') && count(s, 'dock', false) < 1) wish.push('dock');
  if (has('market') && count(s, 'market', false) < 1) wish.push('market');
  if (wonderOpen(s, ch) && count(s, 'quarry', false) < 2 && has('quarry')) wish.push('quarry');
  if (n.joy < 60) wish.push('square');
  if (n.knowledge < 50 && has('school')) wish.push('school');
  // One granary, then more as the town grows (a long season with no harvest needs big stores).
  if (count(s, 'granary', false) < Math.max(1, Math.ceil(s.pop / 22))) wish.push('granary');
  for (const id of wish) if (ch.buildings.some((b) => b.id === id) && tryBuild(s, ch, id)) return id;
  return null;
}

export interface BotResult {
  won: boolean;
  /** Sim seconds to each milestone. */
  times: number[];
  state: SimState;
}

/** Play a chapter with the test player until the Golden Age or the time limit. */
export function playChapter(ch: ChapterDef, seed = 7, limit = 3600): BotResult {
  const s = freshState(ch, seed);
  const times: number[] = [0];
  let think = 0;
  while (s.time < limit) {
    const msgs = step(s, ch, 0.5);
    think -= 0.5;
    if (think <= 0) {
      botTurn(s, ch);
      think = 3;
    }
    // Take a trade when it can be paid for; turn it down (so another can come) when it can't.
    if (s.offer >= 0 && !acceptTrade(s, ch, ch.trades[s.offer].coins !== undefined && s.res.coins >= (ch.trades[s.offer].coins ?? 0)) && !affordable(s, ch.trades[s.offer].give)) declineTrade(s);
    for (const m of msgs)
      if (m.k === 'milestone-ready') {
        advanceMilestone(s, ch);
        times.push(Math.round(s.time - ch.startSeason * ch.seasonLength));
        if (s.milestone === ch.milestones.length - 1) return { won: true, times, state: s };
      }
  }
  return { won: false, times, state: s };
}
