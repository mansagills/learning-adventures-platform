import { heightAt as egyptHeight, riverX as egyptRiverX, zoneAt as egyptZone, WATER_LEVEL as EGYPT_WATER } from './egyptMap';
import type { LandCheck } from './sim';
import type { ChapterDef, PlaceRule } from './types';

/**
 * The chapter maps as pure functions: ground height, what kind
 * of ground each point is, where the water is in each season, and which
 * building rules hold where. Egypt's map is in egyptMap.ts (from the look
 * preview); the others are here. The map is 56 x 56 units, x west to
 * east and z north to south.
 */

export interface ChapterMap {
  heightAt(x: number, z: number): number;
  zoneAt(x: number, z: number): string;
  land: LandCheck;
  waterLevel(season: string): number;
  /** Places where trees of the woods stand (for the scene and for the forest count). */
  woods(x: number, z: number): boolean;
}

function smooth(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
}

function noise(x: number, z: number): number {
  return Math.sin(x * 0.7 + z * 0.3) * 0.5 + Math.sin(x * 0.23 - z * 0.61) * 0.35 + Math.sin(x * 1.7 + z * 1.3) * 0.15;
}

// ── Egypt ──────────────────────────────────────────────────────────────────

export const EGYPT_MAP: ChapterMap = {
  heightAt: egyptHeight,
  zoneAt: egyptZone,
  waterLevel: (s) => EGYPT_WATER[s as keyof typeof EGYPT_WATER] ?? EGYPT_WATER.peret,
  woods: () => false,
  land(rule: PlaceRule, x: number, z: number): boolean {
    const zone = egyptZone(x, z);
    const d = Math.abs(x - egyptRiverX(z));
    switch (rule) {
      case 'fertile':
        return zone === 'kemet';
      case 'riverbank':
        return zone === 'kemet' && d < 3.8;
      case 'dry':
        return zone === 'mound' || zone === 'deshret' || zone === 'plateau';
      case 'rock':
        return zone === 'plateau';
      default:
        return false;
    }
  },
};

// ── Kush: Meroë, on the Nile between the desert and the savanna ─────────────

export function kushRiverX(z: number): number {
  return -3 + 3.2 * Math.sin(z * 0.07 + 1.2);
}
const KUSH_RIVER = 2.2;
const KUSH_BANK = 6;

function kushWoods(x: number, z: number): boolean {
  const d = Math.abs(x - kushRiverX(z));
  const n = Math.sin(x * 0.35) + Math.sin(z * 0.29 + 1) + Math.sin((x + z) * 0.21);
  return d > KUSH_BANK + 1.5 && x < 15 && n > 0.75;
}

export function kushZone(x: number, z: number): string {
  const d = Math.abs(x - kushRiverX(z));
  if (d < KUSH_RIVER) return 'river';
  if (d < KUSH_BANK) return 'bank';
  if (x > 16.5) return 'rock';
  if (kushWoods(x, z)) return 'woods';
  return 'savanna';
}

export function kushHeight(x: number, z: number): number {
  const d = Math.abs(x - kushRiverX(z));
  if (d < KUSH_RIVER) return -0.9 + (d / KUSH_RIVER) * 0.6;
  let h = 0.05 + 0.25 * smooth((d - KUSH_RIVER) / (KUSH_BANK - KUSH_RIVER + 2)) + noise(x, z) * 0.04;
  h += smooth((x - 15.5) / 3) * (1.4 + noise(x * 0.5, z * 0.5) * 0.35); // the rocky hills to the east
  return h;
}

export const KUSH_MAP: ChapterMap = {
  heightAt: kushHeight,
  zoneAt: kushZone,
  waterLevel: (s) => (s === 'rainy' ? -0.18 : -0.42),
  woods: kushWoods,
  land(rule, x, z) {
    const zone = kushZone(x, z);
    const d = Math.abs(x - kushRiverX(z));
    switch (rule) {
      case 'fertile':
        return zone === 'bank';
      case 'riverbank':
        return zone === 'bank' && d < 3.8;
      case 'dry':
        return zone === 'savanna';
      case 'rock':
        return zone === 'rock';
      case 'forest-edge': {
        if (zone !== 'savanna') return false;
        for (const [dx, dz] of [
          [2.5, 0],
          [-2.5, 0],
          [0, 2.5],
          [0, -2.5],
          [1.8, 1.8],
          [-1.8, 1.8],
          [1.8, -1.8],
          [-1.8, -1.8],
        ])
          if (kushWoods(x + dx, z + dz)) return true;
        return false;
      }
      default:
        return false;
    }
  },
};

// ── Aksum: a green valley in the Ethiopian Highlands ───────────────────────

export function aksumValleyZ(x: number): number {
  return 2 + 3 * Math.sin(x * 0.08);
}
const VALLEY = 7.5;
const STREAM = 0.8;

export function aksumHeight(x: number, z: number): number {
  const dz = Math.abs(z - aksumValleyZ(x));
  if (dz < STREAM) return 0.25 - (1 - dz / STREAM) * 0.55;
  let h = 0.45 + noise(x, z) * 0.04 + smooth((dz - STREAM) / 2) * 0.12;
  h += smooth((dz - VALLEY + 0.5) / 13) * (3.4 + noise(x * 0.5, z * 0.4) * 0.5);
  return h;
}

function aksumWoods(x: number, z: number): boolean {
  const h = aksumHeight(x, z);
  const n = Math.sin(x * 0.41 + 2) + Math.sin(z * 0.33) + Math.sin((x - z) * 0.17);
  return h > 0.9 && h < 2.5 && n > 0.9;
}

export function aksumZone(x: number, z: number): string {
  const dz = Math.abs(z - aksumValleyZ(x));
  const h = aksumHeight(x, z);
  if (dz < STREAM) return 'stream';
  if (dz < VALLEY) return 'valley';
  if (h > 2.6) return 'rock';
  if (aksumWoods(x, z)) return 'woods';
  return 'slope';
}

export const AKSUM_MAP: ChapterMap = {
  heightAt: aksumHeight,
  zoneAt: aksumZone,
  waterLevel: (s) => (s === 'kiremt' ? 0.08 : -0.12),
  woods: aksumWoods,
  land(rule, x, z) {
    const zone = aksumZone(x, z);
    const dz = Math.abs(z - aksumValleyZ(x));
    switch (rule) {
      case 'fertile':
        return zone === 'valley';
      case 'riverbank':
        return zone === 'valley' && dz < 3;
      case 'dry':
        return zone === 'valley' || (zone === 'slope' && aksumHeight(x, z) < 1.6);
      case 'rock':
        return zone === 'rock';
      case 'slope':
        return zone === 'slope';
      case 'forest-edge': {
        if (zone !== 'slope' && zone !== 'valley') return false;
        for (const [dx, dz2] of [
          [2.5, 0],
          [-2.5, 0],
          [0, 2.5],
          [0, -2.5],
          [1.8, 1.8],
          [-1.8, 1.8],
          [1.8, -1.8],
          [-1.8, -1.8],
        ])
          if (aksumWoods(x + dx, z + dz2)) return true;
        return false;
      }
      default:
        return false;
    }
  },
};

/** Is any of the eight points around (x, z) of this kind? (For "next to the woods".) */
function besides(x: number, z: number, test: (x: number, z: number) => boolean): boolean {
  for (const [dx, dz] of [
    [2.5, 0],
    [-2.5, 0],
    [0, 2.5],
    [0, -2.5],
    [1.8, 1.8],
    [-1.8, 1.8],
    [1.8, -1.8],
    [-1.8, -1.8],
  ])
    if (test(x + dx, z + dz)) return true;
  return false;
}

// ── Great Zimbabwe: grassland on the southern plateau, granite hills and a stream ─

export function zimStreamZ(x: number): number {
  return 13 + 2.5 * Math.sin(x * 0.09 + 0.4);
}
const ZIM_STREAM = 0.9;
const ZIM_VALLEY = 4.6;

/** The granite hills (kopjes). The biggest, in the north-west, is like the Hill Complex. */
export const KOPJES: Array<{ x: number; z: number; r: number; h: number }> = [
  { x: -15, z: -13, r: 8, h: 3.6 },
  { x: 14, z: -17, r: 5.5, h: 2.6 },
  { x: 21, z: 4, r: 4.2, h: 2.2 },
];

function kopje(x: number, z: number): number {
  let h = 0;
  for (const k of KOPJES) {
    const t = 1 - Math.hypot(x - k.x, z - k.z) / k.r;
    if (t > 0) h = Math.max(h, k.h * smooth(t * 1.8) + noise(x * 1.3, z * 1.3) * 0.25 * smooth(t * 3));
  }
  return h;
}

function zimWoods(x: number, z: number): boolean {
  const n = Math.sin(x * 0.31 + 1.4) + Math.sin(z * 0.27) + Math.sin((x - z) * 0.19 + 2);
  return kopje(x, z) < 0.3 && Math.abs(z - zimStreamZ(x)) > ZIM_VALLEY + 1.5 && n > 1 && (x > 2 || z > 0);
}

export function zimZone(x: number, z: number): string {
  const dz = Math.abs(z - zimStreamZ(x));
  if (dz < ZIM_STREAM) return 'stream';
  if (kopje(x, z) > 0.9) return 'rock';
  if (dz < ZIM_VALLEY) return 'valley';
  if (zimWoods(x, z)) return 'woods';
  return 'grass';
}

export function zimHeight(x: number, z: number): number {
  const dz = Math.abs(z - zimStreamZ(x));
  if (dz < ZIM_STREAM) return -0.7 + (dz / ZIM_STREAM) * 0.6;
  let h = 0.05 + 0.3 * smooth((dz - ZIM_STREAM) / (ZIM_VALLEY + 2)) + noise(x, z) * 0.05;
  h = Math.max(h, kopje(x, z) + 0.2 * smooth((dz - ZIM_VALLEY) / 3));
  return h;
}

export const ZIMBABWE_MAP: ChapterMap = {
  heightAt: zimHeight,
  zoneAt: zimZone,
  waterLevel: (s) => (s === 'rainy' ? -0.2 : -0.38),
  woods: zimWoods,
  land(rule, x, z) {
    const zone = zimZone(x, z);
    switch (rule) {
      case 'fertile':
        return zone === 'valley';
      case 'riverbank':
        return zone === 'valley' && Math.abs(z - zimStreamZ(x)) < 2.6;
      case 'dry':
        return zone === 'grass';
      case 'rock':
        return zone === 'rock';
      case 'forest-edge':
        return zone === 'grass' && besides(x, z, zimWoods);
      default:
        return false;
    }
  },
};

// ── Mali: the inland delta of the Niger River, with village mounds above the flood ─

export function maliRiverZ(x: number): number {
  return -5 + 3 * Math.sin(x * 0.06 + 0.3);
}
const MALI_RIVER = 2.8;
const MALI_PLAIN = 11;

/** Raised mounds above the flood (like the mounds that Djenné is built on). */
export const MALI_MOUNDS: Array<{ x: number; z: number; r: number }> = [
  { x: 7, z: 10, r: 7 }, // the town mound, with the great mosque
  { x: -11, z: 9, r: 4.8 }, // the village mound
];

function maliWoods(x: number, z: number): boolean {
  const n = Math.sin(x * 0.37) + Math.sin(z * 0.33 + 2) + Math.sin((x + z) * 0.2);
  return Math.abs(z - maliRiverZ(x)) > MALI_PLAIN + 2 && n > 0.9;
}

export function maliZone(x: number, z: number): string {
  const d = Math.abs(z - maliRiverZ(x));
  if (d < MALI_RIVER) return 'river';
  if (MALI_MOUNDS.some((m) => Math.hypot(x - m.x, z - m.z) < m.r)) return 'mound';
  if (d < MALI_PLAIN) return 'plain';
  if (maliWoods(x, z)) return 'woods';
  return 'sand';
}

export function maliHeight(x: number, z: number): number {
  const d = Math.abs(z - maliRiverZ(x));
  if (d < MALI_RIVER) return -0.9 + (d / MALI_RIVER) * 0.6;
  let h = 0.03 + 0.05 * smooth((d - MALI_RIVER) / 3) + noise(x, z) * 0.025;
  h += smooth((d - MALI_PLAIN + 0.5) / 3) * (0.55 + noise(x * 0.5, z * 0.5) * 0.1);
  for (const m of MALI_MOUNDS) {
    const t = 1 - Math.hypot(x - m.x, z - m.z) / m.r;
    if (t > 0) h = Math.max(h, 0.62 * smooth(t * 3) + 0.03);
  }
  return h;
}

export const MALI_WATER: Record<string, number> = { flood: 0.27, harvest: -0.3, hot: -0.45 };

export const MALI_MAP: ChapterMap = {
  heightAt: maliHeight,
  zoneAt: maliZone,
  waterLevel: (s) => MALI_WATER[s] ?? MALI_WATER.harvest,
  woods: maliWoods,
  land(rule, x, z) {
    const zone = maliZone(x, z);
    const d = Math.abs(z - maliRiverZ(x));
    switch (rule) {
      case 'fertile':
        return zone === 'plain';
      case 'riverbank':
        return zone === 'plain' && d < MALI_RIVER + 2.2;
      case 'dry':
        return zone === 'mound' || zone === 'sand';
      case 'forest-edge':
        return zone === 'sand' && besides(x, z, maliWoods);
      default:
        return false;
    }
  },
};

// ── The Dogon: the Bandiagara cliff, the plateau above and the plain below ─────

/** Where the cliff edge is at a given z (the plateau is to the west, the plain to the east). */
export function dogonCliffX(z: number): number {
  return -7 + 2 * Math.sin(z * 0.08 + 0.5);
}
const FACE = 1.6;
const SCREE = 7;

function dogonWoods(x: number, z: number): boolean {
  const n = Math.sin(x * 0.4 + 1) + Math.sin(z * 0.31) + Math.sin((x - z) * 0.23 + 1);
  return x > dogonCliffX(z) + SCREE + 9 && n > 0.85;
}

export function dogonZone(x: number, z: number): string {
  const d = x - dogonCliffX(z);
  if (d < -FACE) return 'plateau';
  if (d < 0) return 'face';
  if (d < SCREE) return 'scree';
  if (dogonWoods(x, z)) return 'woods';
  return 'plain';
}

export function dogonHeight(x: number, z: number): number {
  const d = x - dogonCliffX(z);
  const plain = 0.12 + noise(x, z) * 0.04;
  if (d < -FACE) return 4.3 + noise(x * 0.6, z * 0.6) * 0.18;
  if (d < 0) return 2.5 + 1.8 * smooth(-d / FACE);
  if (d < SCREE) return plain + (2.4 - plain) * (1 - smooth(d / SCREE)) + noise(x * 2, z * 2) * 0.08;
  return plain;
}

export const DOGON_MAP: ChapterMap = {
  heightAt: dogonHeight,
  zoneAt: dogonZone,
  waterLevel: () => -3,
  woods: dogonWoods,
  land(rule, x, z) {
    const zone = dogonZone(x, z);
    switch (rule) {
      case 'fertile':
        return zone === 'plain';
      case 'cliff':
        return zone === 'scree';
      case 'dry':
        return zone === 'scree' || zone === 'plain';
      case 'rock':
        return zone === 'plateau';
      case 'forest-edge':
        return zone === 'plain' && besides(x, z, dogonWoods);
      default:
        return false;
    }
  },
};

// ── The Zulu Kingdom: rolling green hills with a river valley ─────────────

export function zuluRiverX(z: number): number {
  return 14 + 3 * Math.sin(z * 0.09 + 1);
}
const ZULU_RIVER = 1.2;
const ZULU_VALLEY = 6;

function zuluWoods(x: number, z: number): boolean {
  const dx = Math.abs(x - zuluRiverX(z));
  const n = Math.sin(x * 0.29 + 0.5) + Math.sin(z * 0.33 + 1.2) + Math.sin((x + z) * 0.17);
  const home = Math.abs(x + 4) < 11 && Math.abs(z) < 11; // the open hills around the first homestead
  const royal = x > -24 && x < -8 && z > 6 && z < 20; // where the royal homestead goes
  return dx > ZULU_VALLEY + 1.5 && n > 1.15 && !home && !royal;
}

export function zuluZone(x: number, z: number): string {
  const dx = Math.abs(x - zuluRiverX(z));
  if (dx < ZULU_RIVER) return 'river';
  if (dx < ZULU_VALLEY) return 'valley';
  if (zuluWoods(x, z)) return 'woods';
  return 'grass';
}

export function zuluHeight(x: number, z: number): number {
  const dx = Math.abs(x - zuluRiverX(z));
  if (dx < ZULU_RIVER) return -0.7 + (dx / ZULU_RIVER) * 0.6;
  const hills = 0.55 + 0.45 * (Math.sin(x * 0.13 + 0.7) + Math.sin(z * 0.11 + 2)) * 0.5 + noise(x * 0.5, z * 0.5) * 0.08;
  return 0.02 + hills * smooth((dx - ZULU_RIVER) / 9);
}

export const ZULU_MAP: ChapterMap = {
  heightAt: zuluHeight,
  zoneAt: zuluZone,
  waterLevel: (s) => (s === 'summer' ? -0.22 : -0.38),
  woods: zuluWoods,
  land(rule, x, z) {
    const zone = zuluZone(x, z);
    const dx = Math.abs(x - zuluRiverX(z));
    switch (rule) {
      case 'fertile':
        return zone === 'valley' && dx > 1.6;
      case 'riverbank':
        return zone === 'valley' && dx < 3;
      case 'dry':
      case 'homestead':
        return zone === 'grass';
      case 'forest-edge':
        return zone === 'grass' && besides(x, z, zuluWoods);
      default:
        return false;
    }
  },
};

// ── The Maasai: open grassland with a sandy riverbed that runs dry ─────────

export function maasaiRiverZ(x: number): number {
  return -12 + 2.2 * Math.sin(x * 0.1 + 0.3);
}
const MAASAI_BED = 1.4;
const MAASAI_BANK = 4;

/** Where the long grass grows (it is eaten down and grows back: the chapter's "woods"). */
function maasaiGrass(x: number, z: number): boolean {
  const n = Math.sin(x * 0.37 + 0.2) + Math.sin(z * 0.41 + 1.1) + Math.sin((x - z) * 0.21);
  return Math.abs(z - maasaiRiverZ(x)) > MAASAI_BANK && n > -0.4;
}

/** Acacia trees dotted over the grassland (scenery). */
export const ACACIAS: Array<{ x: number; z: number }> = [
  { x: -20, z: -2 },
  { x: -9, z: 9 },
  { x: 4, z: -4 },
  { x: 22, z: 12 },
  { x: -16, z: 20 },
  { x: 9, z: 22 },
  { x: 24, z: -6 },
  { x: -24, z: 12 },
  { x: -4, z: -20 },
  { x: 16, z: -22 },
];

export function maasaiZone(x: number, z: number): string {
  const dz = Math.abs(z - maasaiRiverZ(x));
  if (dz < MAASAI_BED) return 'riverbed';
  if (dz < MAASAI_BANK) return 'bank';
  return 'savanna';
}

export function maasaiHeight(x: number, z: number): number {
  const dz = Math.abs(z - maasaiRiverZ(x));
  if (dz < MAASAI_BED) return -0.55 + (dz / MAASAI_BED) * 0.4;
  const plain = 0.1 + 0.25 * smooth((dz - MAASAI_BED) / 5) + noise(x * 0.4, z * 0.4) * 0.12;
  // A low hill far to the south-west, toward the mountains.
  const hill = Math.max(0, 1 - Math.hypot(x + 22, z - 22) / 12);
  return plain + 1.6 * smooth(hill);
}

/** How high the river runs in each season (it runs dry in the dry season). */
export const MAASAI_WATER: Record<string, number> = { longrains: -0.3, dry: -1.2, shortrains: -0.42 };

export const MAASAI_MAP: ChapterMap = {
  heightAt: maasaiHeight,
  zoneAt: maasaiZone,
  waterLevel: (s) => MAASAI_WATER[s] ?? -0.42,
  woods: maasaiGrass,
  land(rule, x, z) {
    const zone = maasaiZone(x, z);
    switch (rule) {
      case 'riverbank':
        return zone === 'bank';
      case 'dry':
      case 'homestead':
      case 'forest-edge':
        return zone === 'savanna' && ACACIAS.every((a) => Math.hypot(a.x - x, a.z - z) > 1.2);
      default:
        return false;
    }
  },
};

export const MAPS: Record<ChapterDef['id'], ChapterMap> = {
  egypt: EGYPT_MAP,
  kush: KUSH_MAP,
  aksum: AKSUM_MAP,
  zimbabwe: ZIMBABWE_MAP,
  mali: MALI_MAP,
  dogon: DOGON_MAP,
  zulu: ZULU_MAP,
  maasai: MAASAI_MAP,
};
