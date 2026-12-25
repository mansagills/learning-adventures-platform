import type { BuildingDef, BuildingId, ChapterDef, Needs, Placed, PlaceRule, Res, ResId, SimState } from './types';

/**
 * The rules of a chapter, as pure functions over plain data. The scene and
 * the panels only read this state; the game calls `step` every frame.
 *
 * In short: people live in houses and need food, water, shelter, joy and
 * knowledge (the five needs; their average is Prosperity). Buildings with
 * enough workers make goods each season; the season and the year change how
 * much (Egypt's flood, a dry year). Idle people build the chapter's great
 * work. Towns grow when people are fed, have water and have room.
 */

export const GRID = 28;
export const CELL = 2;
export const ALL_RES: ResId[] = ['food', 'water', 'wood', 'brick', 'stone', 'papyrus', 'iron', 'coins', 'gold', 'salt', 'books', 'beads'];

/** The world position of the middle of a grid cell (or of a 2x2 footprint). */
export function cellCenter(cx: number, cz: number, size = 1): { x: number; z: number } {
  const half = (GRID * CELL) / 2;
  return {
    x: cx * CELL - half + (CELL * size) / 2,
    z: cz * CELL - half + (CELL * size) / 2,
  };
}

export function cellAt(x: number, z: number): { cx: number; cz: number } {
  const half = (GRID * CELL) / 2;
  return {
    cx: Math.floor((x + half) / CELL),
    cz: Math.floor((z + half) / CELL),
  };
}

export function def(ch: ChapterDef, id: BuildingId): BuildingDef {
  const d = ch.buildings.find((b) => b.id === id);
  if (!d) throw new Error(`No building ${id} in ${ch.id}`);
  return d;
}

export function rng(state: SimState): number {
  // xorshift on the saved seed, so a reloaded game carries on the same way.
  let s = state.seed >>> 0 || 1;
  s ^= s << 13;
  s ^= s >>> 17;
  s ^= s << 5;
  state.seed = s >>> 0;
  return (state.seed % 100000) / 100000;
}

export function freshState(ch: ChapterDef, seed = 12345): SimState {
  const res = Object.fromEntries(ALL_RES.map((r) => [r, 0])) as Record<ResId, number>;
  for (const [k, v] of Object.entries(ch.start.res)) res[k as ResId] = v ?? 0;
  return {
    chapter: ch.id,
    time: ch.startSeason * ch.seasonLength,
    pop: ch.start.pop,
    res,
    buildings: ch.start.buildings.map((b) => ({ ...b, built: 1 })),
    wonder: 0,
    forest: ch.start.forest ?? ch.forestMax ?? 0,
    milestone: 0,
    trades: 0,
    seasonIndex: -1,
    farmMult: 1,
    offer: -1,
    hunger: 0,
    growth: 0,
    seed,
  };
}

/** Which season it is, the year (from 1), and how far through the season (0..1). */
export function seasonAt(ch: ChapterDef, time: number): { index: number; year: number; t: number } {
  const n = Math.floor(time / ch.seasonLength);
  return {
    index: n % ch.seasons.length,
    year: Math.floor(n / ch.seasons.length) + 1,
    t: (time % ch.seasonLength) / ch.seasonLength,
  };
}

const built = (s: SimState) => s.buildings.filter((b) => b.built >= 1);

export function count(s: SimState, id: BuildingId, onlyBuilt = true): number {
  return (onlyBuilt ? built(s) : s.buildings).filter((b) => b.id === id).length;
}

export function housing(s: SimState, ch: ChapterDef): number {
  return built(s).reduce((n, b) => n + (def(ch, b.id).housing ?? 0), 0);
}

export function foodCap(s: SimState, ch: ChapterDef): number {
  return 40 + built(s).reduce((n, b) => n + (def(ch, b.id).foodStore ?? 0), 0);
}

export function waterCap(s: SimState, ch: ChapterDef): number {
  return 30 + built(s).reduce((n, b) => n + (def(ch, b.id).waterStore ?? 0), 0);
}

export interface Staffing {
  /** Which placed buildings (by index) have their workers. */
  staffed: boolean[];
  /** People free to build the great work. */
  builders: number;
  /** Workers wanted but missing. */
  short: number;
}

/**
 * Hand out workers: buildings the player put first, then food and water, then
 * goods, then everything else. Paused buildings get nobody. Idle people build.
 */
export function staffing(s: SimState, ch: ChapterDef): Staffing {
  const order = (p: Placed) => {
    const b = def(ch, p.id);
    return p.prio === 'first' ? -1 : b.farm || b.waterStore || b.makes?.water ? 0 : b.makes ? 1 : 2;
  };
  const idx = s.buildings.map((_, i) => i).filter((i) => s.buildings[i].built >= 1 && s.buildings[i].prio !== 'pause');
  idx.sort((a, b) => order(s.buildings[a]) - order(s.buildings[b]) || a - b);
  let free = s.pop;
  let short = 0;
  const staffed = s.buildings.map(() => false);
  for (const i of idx) {
    const w = def(ch, s.buildings[i].id).workers ?? 0;
    if (w <= free) {
      staffed[i] = true;
      free -= w;
    } else short += w;
  }
  return { staffed, builders: free, short };
}

function clamp(v: number, lo = 0, hi = 100): number {
  return Math.max(lo, Math.min(hi, v));
}

export function needs(s: SimState, ch: ChapterDef): Needs {
  const pop = Math.max(1, s.pop);
  const b = built(s).map((p) => def(ch, p.id));
  // Joy that needs goods to run (beadwork needs beads) only counts while those goods are there.
  const supplied = (d: BuildingDef) => !d.uses || Object.keys(d.uses).every((k) => s.res[k as ResId] > 0.01);
  const joyCap = b.reduce((n, d) => n + (d.joy && supplied(d) ? d.joy : 0), 0);
  const knowCap = b.reduce((n, d) => n + (d.knowledge ?? 0), 0);
  return {
    food: Math.round(clamp((s.res.food / pop) * 50)),
    water: Math.round(clamp((s.res.water / pop) * 60)),
    shelter: Math.round(clamp((housing(s, ch) / pop) * 100)),
    joy: Math.round(clamp(30 + (70 * joyCap) / pop)),
    knowledge: Math.round(clamp(15 + (85 * knowCap) / pop)),
  };
}

export function prosperity(n: Needs): number {
  return Math.round((n.food + n.water + n.shelter + n.joy + n.knowledge) / 5);
}

/** How much a placed, staffed building makes per season of one kind of goods. */
export function rate(s: SimState, ch: ChapterDef, i: number, r: ResId, st: Staffing): number {
  const p = s.buildings[i];
  const d = def(ch, p.id);
  if (!st.staffed[i] || !d.makes?.[r]) return 0;
  if (d.needsForest && s.forest < 1) return 0;
  const season = ch.seasons[seasonAt(ch, s.time).index].id;
  let m = d.seasons?.[season] ?? 1;
  if (d.farm) {
    m *= s.farmMult;
    if (ch.ironTools && s.res.iron >= 1) m *= 1 + ch.ironTools;
    const here = cellCenter(p.cx, p.cz, d.size);
    const wet = s.buildings.some((q, j) => {
      const qd = def(ch, q.id);
      if (!qd.irrigates || !st.staffed[j]) return false;
      const c = cellCenter(q.cx, q.cz, qd.size);
      return Math.hypot(c.x - here.x, c.z - here.z) <= qd.irrigates;
    });
    if (wet) m *= 1.3;
  }
  return d.makes[r]! * m;
}

/** Can this building's running costs be paid for `dt` seconds? */
function canRun(s: SimState, ch: ChapterDef, d: BuildingDef, dt: number): boolean {
  if (!d.uses) return true;
  return Object.entries(d.uses).every(([k, v]) => s.res[k as ResId] >= ((v ?? 0) * dt) / ch.seasonLength);
}

/** Net goods per season right now (for the panels' "+3" arrows). */
export function flows(s: SimState, ch: ChapterDef): Record<ResId, number> {
  const st = staffing(s, ch);
  const out = Object.fromEntries(ALL_RES.map((r) => [r, 0])) as Record<ResId, number>;
  s.buildings.forEach((p, i) => {
    const d = def(ch, p.id);
    if (!st.staffed[i] || p.built < 1) return;
    if (!canRun(s, ch, d, 0.0001)) return;
    for (const r of ALL_RES) out[r] += rate(s, ch, i, r, st);
    for (const [k, v] of Object.entries(d.uses ?? {})) out[k as ResId] -= v ?? 0;
  });
  out.food -= s.pop;
  out.water += ch.baseWater - s.pop;
  if (ch.ironTools && s.res.iron >= 1) out.iron -= 1;
  return out;
}

export type SimMessage =
  | { k: 'season'; index: number; year: number }
  | { k: 'event'; id: string }
  | { k: 'built'; id: BuildingId }
  | { k: 'joined' }
  | { k: 'left'; why: 'food' | 'water' }
  | { k: 'offer'; index: number }
  | { k: 'forest-low' }
  | { k: 'wonder-level'; level: number }
  | { k: 'wonder-done' }
  | { k: 'milestone-ready'; index: number }
  | { k: 'stores-full'; res: ResId };

/** The cost of the next level of the great work, or null when it is finished. */
export function wonderCost(s: SimState, ch: ChapterDef): Res | null {
  return s.wonder >= ch.wonder.levels ? null : ch.wonder.costPerLevel;
}

/** The great work can start once the town reaches the milestone before the last. */
export function wonderOpen(s: SimState, ch: ChapterDef): boolean {
  return s.milestone >= ch.milestones.length - 2;
}

export function affordable(s: SimState, cost: Res): boolean {
  return Object.entries(cost).every(([k, v]) => s.res[k as ResId] >= (v ?? 0));
}

function pay(s: SimState, cost: Res): void {
  for (const [k, v] of Object.entries(cost)) s.res[k as ResId] -= v ?? 0;
}

/** Advance the chapter by `dt` seconds. Returns what happened, for the talk and the toasts. */
export function step(s: SimState, ch: ChapterDef, dt: number): SimMessage[] {
  const msgs: SimMessage[] = [];
  const L = ch.seasonLength;
  s.time += dt;
  const se = seasonAt(ch, s.time);
  const seasonNo = Math.floor(s.time / L);
  if (seasonNo !== s.seasonIndex) {
    s.seasonIndex = seasonNo;
    if (se.index === 0) s.farmMult = 1; // a new year
    msgs.push({ k: 'season', index: se.index, year: se.year });
    // Natural events (not in the first year, so the child can settle in).
    if (se.year > 1)
      for (const ev of ch.events)
        if (ev.season === ch.seasons[se.index].id && rng(s) < ev.chance) {
          s.farmMult = ev.farmMult;
          msgs.push({ k: 'event', id: ev.id });
        }
    if (s.offer < 0 && s.buildings.some((b) => b.built >= 1 && def(ch, b.id).trade) && ch.trades.length) {
      s.offer = Math.floor(rng(s) * ch.trades.length);
      msgs.push({ k: 'offer', index: s.offer });
    }
  }

  // Building work finishes after a short while.
  for (const b of s.buildings)
    if (b.built < 1) {
      b.built = Math.min(1, b.built + dt / 4);
      if (b.built >= 1) msgs.push({ k: 'built', id: b.id });
    }

  const st = staffing(s, ch);
  const fCap = foodCap(s, ch);
  const wCap = waterCap(s, ch);
  const before = { food: s.res.food, water: s.res.water };
  s.buildings.forEach((p, i) => {
    const d = def(ch, p.id);
    if (!st.staffed[i] || p.built < 1 || !canRun(s, ch, d, dt)) return;
    for (const [k, v] of Object.entries(d.uses ?? {})) s.res[k as ResId] -= ((v ?? 0) * dt) / L;
    for (const r of ALL_RES) s.res[r] += (rate(s, ch, i, r, st) * dt) / L;
    if (d.forest) s.forest += (d.forest * dt) / L;
  });
  if (ch.forestMax) s.forest = Math.max(0, Math.min(ch.forestMax, s.forest + ((ch.forestRegrow ?? 0) * (ch.forestRegrowSeasons?.[ch.seasons[se.index].id] ?? 1) * dt) / L));
  if (ch.ironTools && s.res.iron >= 1) s.res.iron -= dt / L;
  s.res.food -= (s.pop * dt) / L;
  s.res.water += ((ch.baseWater - s.pop) * dt) / L;
  if (s.res.food >= fCap && before.food < fCap) msgs.push({ k: 'stores-full', res: 'food' });
  s.res.food = Math.max(0, Math.min(fCap, s.res.food));
  s.res.water = Math.max(0, Math.min(wCap, s.res.water));
  for (const r of ALL_RES) if (r !== 'food' && r !== 'water') s.res[r] = Math.max(0, Math.min(999, s.res[r]));
  if (ch.forestMax && s.forest < ch.forestMax * 0.2 && s.forest + 0.5 >= ch.forestMax * 0.2) msgs.push({ k: 'forest-low' });

  // People: they join when fed, watered and housed, and move away (gently) when food or water runs out.
  const n = needs(s, ch);
  s.growth -= dt;
  if (s.growth <= 0) {
    s.growth = L / 3;
    if (n.food >= 50 && n.water >= 50 && housing(s, ch) > s.pop) {
      s.pop += 1;
      msgs.push({ k: 'joined' });
    }
  }
  if (s.res.food <= 0 || s.res.water <= 0) {
    s.hunger += dt;
    if (s.hunger > L / 3 && s.pop > 4) {
      s.pop -= 1;
      s.hunger = 0;
      msgs.push({ k: 'left', why: s.res.food <= 0 ? 'food' : 'water' });
    }
  } else s.hunger = 0;

  // The great work: pay for a level when the goods are there, then idle people build it.
  if (wonderOpen(s, ch) && s.wonder < ch.wonder.levels) {
    const level = Math.floor(s.wonder);
    const paidFor = s.wonder > level; // a level is paid for as soon as work on it starts
    if (!paidFor && affordable(s, ch.wonder.costPerLevel) && st.builders > 0) {
      pay(s, ch.wonder.costPerLevel);
      s.wonder = level + 0.001;
    }
    if (s.wonder > level) {
      const boost = ch.seasons[se.index].builders ?? 1;
      s.wonder = Math.min(level + 1, s.wonder + (st.builders * boost * dt) / ch.wonder.work);
      if (s.wonder >= level + 1) {
        msgs.push({ k: 'wonder-level', level: level + 1 });
        if (level + 1 >= ch.wonder.levels) msgs.push({ k: 'wonder-done' });
      }
    }
  }

  const next = s.milestone + 1;
  if (next < ch.milestones.length && milestoneProgress(s, ch).every((g) => g.done)) msgs.push({ k: 'milestone-ready', index: next });
  return msgs;
}

export interface Goal {
  label: string;
  have: number;
  need: number;
  done: boolean;
}

/** The checklist for the next milestone. */
export function milestoneProgress(s: SimState, ch: ChapterDef): Goal[] {
  const m = ch.milestones[s.milestone + 1];
  if (!m) return [];
  const goals: Goal[] = [];
  if (m.pop)
    goals.push({
      label: 'People',
      have: s.pop,
      need: m.pop,
      done: s.pop >= m.pop,
    });
  if (m.prosperity) {
    const p = prosperity(needs(s, ch));
    goals.push({
      label: 'Prosperity',
      have: p,
      need: m.prosperity,
      done: p >= m.prosperity,
    });
  }
  for (const [id, n] of Object.entries(m.buildings ?? {})) {
    const have = count(s, id as BuildingId);
    goals.push({
      label: def(ch, id as BuildingId).name,
      have,
      need: n ?? 1,
      done: have >= (n ?? 1),
    });
  }
  if (m.trades)
    goals.push({
      label: 'Trades',
      have: s.trades,
      need: m.trades,
      done: s.trades >= m.trades,
    });
  if (m.forest && ch.forestMax) {
    const pct = Math.round((s.forest / ch.forestMax) * 100);
    goals.push({
      label: ch.forestIsGrass ? 'Healthy grass' : 'Healthy woods',
      have: pct,
      need: Math.round(m.forest * 100),
      done: pct >= Math.round(m.forest * 100),
    });
  }
  if (m.wonder)
    goals.push({
      label: ch.wonder.name,
      have: Math.floor(s.wonder),
      need: ch.wonder.levels,
      done: s.wonder >= ch.wonder.levels,
    });
  return goals;
}

export function advanceMilestone(s: SimState, ch: ChapterDef): void {
  if (s.milestone + 1 < ch.milestones.length) s.milestone += 1;
}

export interface PlaceCheck {
  ok: boolean;
  /** Why not: 'land' (wrong ground), 'busy', 'cost', 'locked', 'limit', 'edge'. */
  why?: 'land' | 'busy' | 'cost' | 'locked' | 'limit' | 'edge';
}

/** The map answers "does this rule hold at this point?" (see maps.ts). */
export type LandCheck = (rule: PlaceRule, x: number, z: number) => boolean;

export function footprint(cx: number, cz: number, size: number): Array<[number, number]> {
  const cells: Array<[number, number]> = [];
  for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) cells.push([cx + i, cz + j]);
  return cells;
}

export function occupied(s: SimState, ch: ChapterDef): Set<string> {
  const set = new Set<string>();
  for (const b of s.buildings) for (const [x, z] of footprint(b.cx, b.cz, def(ch, b.id).size ?? 1)) set.add(`${x},${z}`);
  for (const [x, z] of footprint(ch.wonder.cx, ch.wonder.cz, ch.wonder.size)) set.add(`${x},${z}`);
  return set;
}

/** How close homes and grain pits must be to a cattle kraal (a Zulu homestead is a ring around it). */
export const HOMESTEAD_RADIUS = 7;

/** Is this point close to a cattle kraal (built or being built)? */
export function nearKraal(s: SimState, ch: ChapterDef, x: number, z: number): boolean {
  return s.buildings.some((b) => {
    if (b.id !== 'cattle') return false;
    const c = cellCenter(b.cx, b.cz, def(ch, b.id).size);
    return Math.hypot(c.x - x, c.z - z) <= HOMESTEAD_RADIUS;
  });
}

export function canPlace(s: SimState, ch: ChapterDef, id: BuildingId, cx: number, cz: number, land: LandCheck): PlaceCheck {
  const d = def(ch, id);
  const size = d.size ?? 1;
  if (d.unlock > s.milestone) return { ok: false, why: 'locked' };
  if (d.limit && count(s, id, false) >= d.limit) return { ok: false, why: 'limit' };
  if (cx < 0 || cz < 0 || cx + size > GRID || cz + size > GRID) return { ok: false, why: 'edge' };
  const busy = occupied(s, ch);
  if (footprint(cx, cz, size).some(([x, z]) => busy.has(`${x},${z}`))) return { ok: false, why: 'busy' };
  // Every corner and the middle of the footprint must be the right ground.
  const c = cellCenter(cx, cz, size);
  const r = (CELL * size) / 2 - 0.3;
  const points: Array<[number, number]> = [
    [c.x, c.z],
    [c.x - r, c.z - r],
    [c.x + r, c.z - r],
    [c.x - r, c.z + r],
    [c.x + r, c.z + r],
  ];
  // Things that work the water (a shaduf, a dock, a fishing camp, a water point) only need their middle
  // on the bank: their edge may reach the water, and the strip along a river is narrow.
  const need = d.place === 'riverbank' ? points.slice(0, 1) : points;
  if (!need.every(([x, z]) => land(d.place, x, z))) return { ok: false, why: 'land' };
  if (d.place === 'homestead' && !nearKraal(s, ch, c.x, c.z)) return { ok: false, why: 'land' };
  if (!affordable(s, d.cost)) return { ok: false, why: 'cost' };
  return { ok: true };
}

export function place(s: SimState, ch: ChapterDef, id: BuildingId, cx: number, cz: number, land: LandCheck): PlaceCheck {
  const check = canPlace(s, ch, id, cx, cz, land);
  if (!check.ok) return check;
  pay(s, def(ch, id).cost);
  s.buildings.push({ id, cx, cz, built: 0 });
  return check;
}

/** Take a building down: half its cost comes back. Starting buildings can go too. */
export function remove(s: SimState, ch: ChapterDef, index: number): void {
  const b = s.buildings[index];
  if (!b) return;
  for (const [k, v] of Object.entries(def(ch, b.id).cost)) s.res[k as ResId] += Math.floor((v ?? 0) / 2);
  s.buildings.splice(index, 1);
}

/** Accept the trade on the table, paying in goods or (if offered) in coins. */
export function acceptTrade(s: SimState, ch: ChapterDef, withCoins = false): boolean {
  const o = ch.trades[s.offer];
  if (!o) return false;
  const price: Res = withCoins && o.coins ? { coins: o.coins } : o.give;
  if (!affordable(s, price)) return false;
  pay(s, price);
  for (const [k, v] of Object.entries(o.get)) s.res[k as ResId] += v ?? 0;
  s.trades += 1;
  s.offer = -1;
  return true;
}

/** Set a building's job choice: put it first, back to normal, or pause it. */
export function setPriority(s: SimState, index: number, prio: 'first' | 'normal' | 'pause'): void {
  const b = s.buildings[index];
  if (!b) return;
  if (prio === 'normal') delete b.prio;
  else b.prio = prio;
}

export function declineTrade(s: SimState): void {
  s.offer = -1;
}

/** Turn untrusted saved data back into a valid state (or null). */
export function cleanState(raw: unknown, ch: ChapterDef): SimState | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  if (r.chapter !== ch.id) return null;
  const s = freshState(ch);
  const num = (v: unknown, d: number, lo = 0, hi = 1e7) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);
  s.time = num(r.time, 0);
  s.pop = Math.floor(num(r.pop, s.pop, 1, 999));
  const res = (r.res ?? {}) as Record<string, unknown>;
  for (const k of ALL_RES) s.res[k] = num(res[k], s.res[k], 0, 999);
  if (Array.isArray(r.buildings)) {
    const ids = new Set(ch.buildings.map((b) => b.id));
    s.buildings = r.buildings
      .filter((b): b is Placed => typeof b === 'object' && b !== null && ids.has((b as Placed).id))
      .map((b) => ({
        id: b.id,
        cx: Math.floor(num(b.cx, 0, 0, GRID - 1)),
        cz: Math.floor(num(b.cz, 0, 0, GRID - 1)),
        built: num(b.built, 1, 0, 1),
        ...(b.prio === 'first' || b.prio === 'pause' ? { prio: b.prio } : {}),
      }))
      .slice(0, 300);
  }
  s.wonder = num(r.wonder, 0, 0, ch.wonder.levels);
  s.forest = num(r.forest, s.forest, 0, ch.forestMax ?? 0);
  s.milestone = Math.floor(num(r.milestone, 0, 0, ch.milestones.length - 1));
  s.trades = Math.floor(num(r.trades, 0, 0, 999));
  s.seasonIndex = Math.floor(num(r.seasonIndex, -1, -1));
  s.farmMult = num(r.farmMult, 1, 0, 2);
  s.offer = Math.floor(num(r.offer, -1, -1, ch.trades.length - 1));
  s.hunger = num(r.hunger, 0);
  s.growth = num(r.growth, 0);
  s.seed = Math.floor(num(r.seed, 12345, 1, 2 ** 32 - 1));
  return s;
}
