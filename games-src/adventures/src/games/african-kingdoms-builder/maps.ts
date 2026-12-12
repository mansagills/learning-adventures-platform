import { heightAt as egyptHeight, riverX as egyptRiverX, zoneAt as egyptZone, WATER_LEVEL as EGYPT_WATER } from './egyptMap';
import type { LandCheck } from './sim';
import type { ChapterDef, PlaceRule } from './types';

/**
 * The three part-1 chapter maps as pure functions: ground height, what kind
 * of ground each point is, where the water is in each season, and which
 * building rules hold where. Egypt's map is in egyptMap.ts (from the look
 * preview); Kush and Aksum are here. The map is 56 x 56 units, x west to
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

export const MAPS: Record<ChapterDef['id'], ChapterMap> = {
  egypt: EGYPT_MAP,
  kush: KUSH_MAP,
  aksum: AKSUM_MAP,
};
