import type * as THREE from 'three';
import { PixelBuffer } from '../../art/pixel';
import { K } from '../../render/pixelRenderer';
import { pixelTexture } from '../../world/sceneKit';
import { swapFrame } from '../figure';
import { placer } from '../place';
import { hash, mixHex, Paint, ramp } from '../shade';
import { billboard, glow, groundPiece, lightPool } from '../stage';
import type { SceneCtx, Setting, SettingScene, TimeOfDay } from '../types';
import { paintGiantBook, paintInkTree, paintLantern } from './art';
import { ARCH, FAR, farGround, inWater, paintArch, paintBlankPage, paintBookThrone, paintCrystals, paintCrystalShelf, paintFarBackdrop, paintFarTuft, paintFlags, STREAM } from './farpages';

/**
 * Storybook Realm setting: the Inkwood, Word Battler's walking map. Three
 * parts from left to right:
 *
 * - Inkwell Camp, the home base: Keeper Amara's paper tent, the Word Book on
 *   its lectern, and the ink well, a stone fountain of ink with a giant quill
 *   standing in it (where Inkpip's egg was found).
 * - The Meadow Margins: a sunny meadow with patches of tall grass, where wild
 *   word creatures hide. A pencil fence with a gap closes it on the right.
 * - Whisper Woods: a mossy wood under tall ink trees, with ferns, glowing
 *   mushrooms and more tall grass. At its far side the next page stands
 *   across the path, blank, until Rook is beaten there.
 * - Half 2, the far pages (farpages.ts): Inkwell Lake, the Crystal Library
 *   and, behind a stone arch that opens with four Story Book pages, Lexicon
 *   Summit.
 *
 * Day: a parchment sky and paper clouds. Lantern time: the lanterns along the
 * path glow, the mushrooms glow blue and the sky fills with ink stars.
 *
 * Kept out of the shared settings list (index.ts) like the rest of the world.
 */

const INK = '#2a2140';
export const INKWOOD_LAYOUT = { w: 78, h: 20, floorTop: 3 } as const;
const L = INKWOOD_LAYOUT;

/** Where the people and things stand (tiles). */
export const INKWOOD_SPOTS = {
  player: { x: 6.2, y: 11.3 },
  host: { x: 4.6, y: 9.6 },
  book: { x: 2.9, y: 10.6 },
  well: { x: 7.7, y: 8.3 },
  tent: { x: 2.4, y: 7.6 },
  ravi: { x: 15.4, y: 9.4 },
  rookGate: { x: 22.9, y: 10.5 },
  mei: { x: 28.2, y: 8.6 },
  rookEnd: { x: 31.6, y: 10.8 },
  sign: { x: 32.7, y: 12.2 },
  page: { x: 34.4, y: 10.6 },
  joaquin: { x: 41.6, y: 9.2 },
  rookLake: { x: 50.1, y: 10.5 },
  sela: { x: 57.4, y: 11.9 },
  desk: { x: 57.4, y: 13.1 },
  rookSummit: { x: 70.6, y: 11.2 },
  throne: { x: 74.8, y: 8.4 },
  thesaurex: { x: 74.8, y: 9.6 },
} as const;

/** Where the walkable ground is (tiles). */
const WALK = { x0: 0.8, y0: 4.4, x1: 77.4, y1: 18.4 };

/** The pencil fence between the meadow and the woods, with its one gap (tile rows 10 to 11). */
export const FENCE = { x: 22.9, gapY0: 9.75, gapY1: 11.25 };

/** The parts of the map with tall grass (wild creatures). */
export type GrassRegion = 'meadow' | 'woods' | 'lake' | 'library';

/** The next page standing across the path at the woods' edge (a column of tiles, blocked until it folds away). */
export const PAGE_GATE = { tileX: 34 } as const;

/** The tall-grass patches (ellipses, tiles) where wild creatures hide. */
export const GRASS: Array<{ x: number; y: number; rx: number; ry: number; region: GrassRegion }> = [
  { x: 12.6, y: 6.3, rx: 2.6, ry: 1.4, region: 'meadow' },
  { x: 12.2, y: 15, rx: 2.8, ry: 1.7, region: 'meadow' },
  { x: 18.2, y: 14.4, rx: 2.3, ry: 1.6, region: 'meadow' },
  { x: 18.8, y: 6.3, rx: 2.0, ry: 1.3, region: 'meadow' },
  { x: 26.4, y: 15.2, rx: 2.3, ry: 1.6, region: 'woods' },
  { x: 30.2, y: 15.2, rx: 1.8, ry: 1.4, region: 'woods' },
  { x: 30.4, y: 6.6, rx: 1.7, ry: 1.2, region: 'woods' },
  { x: 37.6, y: 14.6, rx: 2.2, ry: 1.5, region: 'lake' },
  { x: 37.4, y: 6.4, rx: 1.5, ry: 1.1, region: 'lake' },
  { x: 48.0, y: 13.8, rx: 1.4, ry: 1.2, region: 'lake' },
  { x: 54.6, y: 16.4, rx: 2.2, ry: 1.2, region: 'library' },
  { x: 61.4, y: 6.4, rx: 1.6, ry: 1.0, region: 'library' },
  { x: 61.8, y: 15.6, rx: 1.6, ry: 1.2, region: 'library' },
];

/** Which grass patch (if any) a tile point is in. */
export function grassAt(x: number, y: number): GrassRegion | null {
  for (const g of GRASS) if (((x - g.x) / g.rx) ** 2 + ((y - g.y) / g.ry) ** 2 < 1) return g.region;
  return null;
}

export type MapRegion = 'camp' | 'meadow' | 'woods' | 'lake' | 'library' | 'summit';

/** Which part of the map a point is in. */
export function regionAt(x: number): MapRegion {
  return x < 9 ? 'camp' : x < FENCE.x ? 'meadow' : x < FAR.lake ? 'woods' : x < FAR.library ? 'lake' : x < FAR.summit ? 'library' : 'summit';
}

/** The middle of the dirt path at tile x. */
const pathY = (x: number) => 10.5 + Math.sin(x / 2.7) * 0.45 + Math.sin(x / 1.1) * 0.08;

// ------------------------------------------------------------------ helpers

/** Smooth value noise (0-1) at scale `sc` pixels. */
function noise(x: number, y: number, sc: number, seed: number): number {
  const xi = Math.floor(x / sc);
  const yi = Math.floor(y / sc);
  const fx = x / sc - xi;
  const fy = y / sc - yi;
  const s = (t: number) => t * t * (3 - 2 * t);
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * s(fx) + (c - a) * s(fy) + (a - b - c + d) * s(fx) * s(fy);
}

const MEADOW = ['#4f8a3f', '#68a84a', '#7fbc58', '#95cc68', '#b4dc86'];
const WOODS = ['#2f5a3f', '#3d6e48', '#4c8050', '#5c925a', '#78a868'];
const TALL = ['#2f6a34', '#3f7f3c', '#4f9444', '#64a84e', '#86c062'];
const DIRT = ['#9a7a52', '#b8966a', '#cfb084', '#e0c69c', '#efdcb6'];

// ------------------------------------------------------------------ the ground

/** The ground: grass with pen hatching, the camp's paper clearing, the path, tall grass and the unfinished edge. */
export function paintInkwoodGround(T: number): PixelBuffer {
  const W = L.w * T;
  const H = L.h * T;
  const b = new PixelBuffer(W, H);
  const u = T / 16;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const tx = x / T;
      const ty = y / T;
      if (ty < L.floorTop) {
        b.px[y * W + x] = WOODS[1];
        continue;
      }
      const n = noise(x, y, 7 * u, 3);
      const pathD = Math.abs(ty - pathY(tx));
      const onPath = pathD < 0.55 + Math.sin(tx * 2.3) * 0.05 && tx > 7 && tx < 76.6;
      const far = farGround(tx, ty, x, y, n, onPath, onPath && pathD > 0.45, grassAt(tx, ty), u);
      if (far) {
        b.px[y * W + x] = far;
        continue;
      }
      const woods = tx > FENCE.x - 0.3 + Math.sin(ty * 1.3) * 0.3;
      let pal = woods ? WOODS : MEADOW;
      let lv = n > 0.62 ? 3 : n < 0.3 ? 1 : 2;
      // the camp's trodden clearing
      const camp = ((tx - 5) / 3.9) ** 2 + ((ty - 9.9) / 3) ** 2;
      const path = onPath;
      const g = grassAt(tx, ty);
      if (camp < 1 || path) {
        pal = DIRT;
        lv = n > 0.66 ? 3 : 2;
        if (camp > 0.86 && camp < 1 && (x + y) % 3 === 0) lv = 1;
        if (path && Math.abs(ty - pathY(tx)) > 0.45) lv = 1;
        if (hash(x, y, 41) < 0.006) lv = 4;
      } else if (g) {
        pal = TALL;
        // blades: short vertical strokes, darker at the patch's edge
        const stripe = (x + Math.floor(hash(Math.floor(x / 3), Math.floor(y / (4 * u)), 9) * 3)) % 4;
        lv = stripe === 0 ? 1 : stripe === 2 ? 3 : 2;
        if ((y + Math.floor(x / 4)) % Math.round(5 * u) === 0) lv = 4;
      } else {
        // pen hatching: little diagonal strokes here and there
        const hx = Math.floor(x / (6 * u));
        const hy = Math.floor(y / (6 * u));
        if (hash(hx, hy, 5) < 0.18) {
          const lx = x - hx * 6 * u;
          const ly = y - hy * 6 * u;
          if (Math.abs(lx - ly) < 0.8 && lx < 4 * u) lv = 0;
        }
        // flowers in the meadow, moss tufts in the woods
        if (!woods && hash(x, y, 71) < 0.0016) {
          b.px[y * W + x] = ['#f2c14e', '#e86a8a', '#f6efd8', '#8ab4f2'][Math.floor(hash(x, y, 72) * 4)];
          continue;
        }
        if (woods && hash(x, y, 73) < 0.004) lv = 4;
      }
      b.px[y * W + x] = pal[lv];
    }
  // the ink well's puddle stain and footprints on the camp's clearing
  for (let k = 0; k < 9; k++) {
    const px = Math.round((6.6 + k * 0.55) * T);
    const py = Math.round((10.2 + (k % 2) * 0.35 + Math.sin(k) * 0.1) * T);
    b.rect(px, py, Math.round(2 * u), Math.round(3 * u), DIRT[1]);
  }
  return b;
}

/** A tuft of tall grass (a standing billboard over the grass patches), in two sway frames. */
export function paintTuft(T: number, frame: number, woods: boolean, seed: number): PixelBuffer {
  const w = Math.round(T * 0.9);
  const h = Math.round(T * 0.75);
  const b = new PixelBuffer(w, h);
  const pal = woods ? ['#24502f', '#2f6a34', '#3f7f3c', '#55964a', '#74b25a'] : TALL;
  const blades = 6 + Math.floor(hash(seed, 1, 3) * 3);
  for (let i = 0; i < blades; i++) {
    const x0 = 2 + Math.round((i / (blades - 1)) * (w - 5) + (hash(seed, i, 4) - 0.5) * 2);
    const tall = Math.round(h * (0.55 + hash(seed, i, 5) * 0.45));
    const lean = (hash(seed, i, 6) - 0.5) * 4 + (frame ? 1.5 : -0.5);
    for (let k = 0; k < tall; k++) {
      const t = k / tall;
      const x = Math.round(x0 + lean * t * t);
      const y = h - 1 - k;
      const lv = t > 0.8 ? 4 : t > 0.5 ? 3 : t > 0.2 ? 2 : 1;
      b.set(x, y, pal[lv]);
      if (t < 0.5) b.set(x + 1, y, pal[Math.max(0, lv - 1)]);
    }
    const tipX = Math.round(x0 + lean);
    b.set(tipX, h - tall - 1, INK);
  }
  return b;
}

// ------------------------------------------------------------------ props

/** The ink well: a round stone fountain of dark ink with a giant quill standing in it. */
export function paintInkWell(T: number, frame = 0): PixelBuffer {
  const w = Math.round(T * 2.2);
  const h = Math.round(T * 2.6);
  const p = new Paint(w, h);
  const stone = ramp('#a8a2b4');
  const ink = ramp('#2c3c7a', { spread: 0.8 });
  const quill = ramp('#f4ead0', { spread: 0.6 });
  const bx = w / 2;
  const by = h - T * 0.55;
  // the basin
  p.ellipse(bx, by + T * 0.05, T * 1.0, T * 0.46, stone, { form: 'cylV' });
  p.rect(bx - T * 1.0, by - T * 0.3, T * 2.0, T * 0.35, stone, { form: 'cylV' });
  p.ellipse(bx, by - T * 0.3, T * 1.0, T * 0.34, stone, { form: 'flat', level: 3 });
  p.ellipse(bx, by - T * 0.3, T * 0.84, T * 0.25, ink, { form: 'flat', level: 1, sep: true });
  // ripples on the ink
  const rx = Math.round(bx + (frame - 1) * T * 0.18);
  for (let i = -3; i <= 3; i++) p.dot(rx + i, Math.round(by - T * 0.3), ink, 3);
  p.dot(Math.round(bx - T * 0.35), Math.round(by - T * 0.38), ink, 4);
  // the giant quill, leaning, with its feather vane
  const qx = bx + T * 0.15;
  const qy = by - T * 0.35;
  p.capsule(qx, qy, qx + T * 0.55, qy - T * 1.55, T * 0.04, ramp('#8a6a4a'), { form: 'flat', level: 2 });
  p.shape(
    (x, y) => {
      const t = (qy - y) / (T * 1.7);
      if (t < 0.25 || t > 1) return false;
      const cx = qx + t * T * 0.6;
      const half = Math.sin(((t - 0.25) / 0.75) * Math.PI) * T * 0.32;
      return Math.abs(x - cx - half * 0.15) < half;
    },
    [0, 0, w, h],
    quill,
    { form: 'cylH', dither: true },
  );
  // a few drips
  if (frame === 2) p.dot(Math.round(bx + T * 0.7), Math.round(by - T * 0.1), ink, 2);
  return p.toBuffer({ outlineColor: INK });
}

/** Keeper Amara's paper tent with a ribbon flag. */
export function paintPaperTent(T: number): PixelBuffer {
  const w = Math.round(T * 2.8);
  const h = Math.round(T * 2.4);
  const p = new Paint(w, h);
  const paper = ramp('#efe3c4', { spread: 0.7 });
  const lining = ramp('#c9474a');
  const pole = ramp('#7a5a3a');
  const top = T * 0.45;
  const base = h - 2;
  p.shape((x, y) => y > top && y < base && Math.abs(x - w / 2) < ((y - top) / (base - top)) * w * 0.48, [0, 0, w, h], paper, { form: 'cylH', dither: true });
  // the open door flap
  p.shape((x, y) => y > top + T * 0.7 && y < base && Math.abs(x - w / 2) < ((y - top - T * 0.7) / (base - top - T * 0.7)) * T * 0.45, [0, 0, w, h], lining, { form: 'flat', level: 1, sep: true });
  // writing lines on the canvas
  for (let row = 0; row < 4; row++) {
    const y = Math.round(top + T * 0.5 + row * T * 0.3);
    for (let x = 0; x < w; x++) if (p.rampAt(x, y) === paper && (x + row * 5) % 13 < 9 && Math.abs(x - w / 2) > T * 0.55) p.setLevel(x, y, 1);
  }
  p.rect(w / 2 - 1, 1, 2, top, pole, { form: 'cylV' });
  p.poly(
    [
      [w / 2 + 1, 2],
      [w / 2 + T * 0.6, T * 0.15],
      [w / 2 + 1, T * 0.32],
    ],
    lining,
    { form: 'flat', level: 2 },
  );
  return p.toBuffer({ outlineColor: INK });
}

/** The Word Book open on a wooden lectern, with a soft glow on its pages. */
export function paintLectern(T: number): PixelBuffer {
  const w = Math.round(T * 1.4);
  const h = Math.round(T * 1.7);
  const p = new Paint(w, h);
  const wood = ramp('#8a5a3a');
  const page = ramp('#f6efd8', { spread: 0.6 });
  const cover = ramp('#2c4a8c');
  p.rect(w / 2 - T * 0.1, h * 0.45, T * 0.2, h * 0.5, wood, { form: 'cylV' });
  p.rect(w / 2 - T * 0.4, h - T * 0.14, T * 0.8, T * 0.12, wood, { form: 'flat', level: 1 });
  p.poly(
    [
      [w * 0.08, h * 0.42],
      [w * 0.92, h * 0.42],
      [w * 0.82, h * 0.25],
      [w * 0.18, h * 0.25],
    ],
    cover,
    { form: 'flat', level: 2 },
  );
  p.shape((x, y) => y > h * 0.14 && y < h * 0.36 && Math.abs(x - w / 2) < w * 0.42 - (h * 0.36 - y) * 0.2 && Math.abs(x - w / 2) > 0.5, [0, 0, w, h], page, { form: 'cylH', dither: true, sep: true });
  for (let row = 0; row < 3; row++) {
    const y = Math.round(h * (0.2 + row * 0.05));
    for (let x = 0; x < w; x++) if (p.rampAt(x, y) === page && x % 5 < 3) p.setLevel(x, y, 1);
  }
  // a gold ribbon bookmark
  p.rect(w * 0.6, h * 0.36, 2, T * 0.3, ramp('#f2c14e'), { form: 'flat', level: 3 });
  return p.toBuffer({ outlineColor: INK });
}

/** One pencil of the fence (pointing up), about a tile and a half tall. */
export function paintPencilPost(T: number, color = '#f2c14e'): PixelBuffer {
  const w = Math.round(T * 0.42);
  const h = Math.round(T * 1.5);
  const p = new Paint(w, h);
  const body = ramp(color);
  const wood = ramp('#e8c89a');
  const lead = ramp('#4a4a56');
  const tip = T * 0.38;
  p.rect(1, tip, w - 2, h - tip - T * 0.2, body, { form: 'cylV' });
  p.rect(1, h - T * 0.2, w - 2, T * 0.18, ramp('#e86a8a'), { form: 'cylV' });
  p.rect(1, h - T * 0.28, w - 2, T * 0.08, ramp('#b8bccb'), { form: 'cylV' });
  p.shape((x, y) => y < tip && y > 0 && Math.abs(x - w / 2) < (y / tip) * (w / 2 - 1), [0, 0, w, h], wood, { form: 'cylV' });
  p.shape((x, y) => y < tip * 0.4 && Math.abs(x - w / 2) < (y / tip) * (w / 2 - 1) + 0.3, [0, 0, w, h], lead, { form: 'cylV', sep: true });
  return p.toBuffer({ outlineColor: INK });
}

/** A signpost whose paper sign is only half written: lines of ink that turn to dotted pencil. */
export function paintUnfinishedSign(T: number): PixelBuffer {
  const w = Math.round(T * 1.5);
  const h = Math.round(T * 1.8);
  const b = new PixelBuffer(w, h);
  const post = '#6a5038';
  b.rect(Math.round(w / 2) - 1, Math.round(h * 0.4), 3, h - Math.round(h * 0.4), post);
  b.vline(Math.round(w / 2) - 1, Math.round(h * 0.4), h - 1, '#4a3a2a');
  const sx = 2;
  const sy = 2;
  const sw = w - 4;
  const sh = Math.round(h * 0.42);
  b.rect(sx, sy, sw, sh, '#f6efd8');
  b.hline(sx, sx + sw - 1, sy, INK);
  b.hline(sx, sx + sw - 1, sy + sh - 1, INK);
  b.vline(sx, sy, sy + sh - 1, INK);
  b.vline(sx + sw - 1, sy, sy + sh - 1, INK);
  for (let row = 0; row < 3; row++) {
    const y = sy + 4 + row * Math.round(sh / 4);
    for (let x = sx + 3; x < sx + sw - 3; x++) {
      const t = (x - sx) / sw;
      if (t < 0.5 - row * 0.12) b.set(x, y, INK);
      else if (x % 3 === 0) b.set(x, y, '#9a9488');
    }
  }
  return b;
}

/** A small cluster of mushrooms (they glow blue at lantern time). */
export function paintMushrooms(T: number, seed = 0): PixelBuffer {
  const w = Math.round(T * 0.8);
  const h = Math.round(T * 0.6);
  const p = new Paint(w, h);
  const cap = ramp('#5f8ad8');
  const stem = ramp('#e8e0cc');
  for (let i = 0; i < 3; i++) {
    const x = w * (0.25 + i * 0.25) + (hash(seed, i, 2) - 0.5) * 2;
    const s = 0.6 + hash(seed, i, 3) * 0.4;
    const top = h - T * 0.45 * s;
    p.rect(x - 1, top, 2, h - top - 1, stem, { form: 'cylV' });
    p.ellipse(x, top, T * 0.16 * s, T * 0.1 * s, cap, { form: 'sphere', sep: true });
  }
  return p.toBuffer({ outlineColor: INK });
}

/** A fern for the woods. */
export function paintFern(T: number, seed = 0): PixelBuffer {
  const w = Math.round(T * 1.1);
  const h = Math.round(T * 0.8);
  const b = new PixelBuffer(w, h);
  const pal = ['#24502f', '#2f6a34', '#3f7f3c', '#55964a', '#74b25a'];
  for (let f = 0; f < 5; f++) {
    const ang = -Math.PI / 2 + (f - 2) * 0.42 + (hash(seed, f, 1) - 0.5) * 0.2;
    const len = h * (0.75 + hash(seed, f, 2) * 0.25);
    for (let k = 0; k < len; k++) {
      const t = k / len;
      const x = w / 2 + Math.cos(ang) * k + Math.cos(ang) * t * t * 3;
      const y = h - 1 + Math.sin(ang) * k + t * t * 4;
      b.set(x, y, pal[2]);
      if (k % 2 === 0 && t > 0.15 && t < 0.92) {
        const side = 2.4 * (1 - t);
        b.set(x - side, y + 1, pal[3]);
        b.set(x + side, y + 1, pal[1]);
      }
    }
  }
  return b;
}

/** A stack of three old books (camp seats). */
export function paintBookStack(T: number): PixelBuffer {
  const w = Math.round(T * 0.95);
  const h = Math.round(T * 0.8);
  const p = new Paint(w, h);
  const cols = ['#c9474a', '#2c4a8c', '#4f9a4a'];
  const pages = ramp('#f4ead0');
  for (let i = 0; i < 3; i++) {
    const y = h - (i + 1) * (h / 3.2);
    const x = 1 + (i % 2) * 2;
    p.rect(x, y, w - 4, h / 3.4, ramp(cols[i]), { form: 'cylH', sep: true });
    p.rect(x + w - 7, y + 1, 2, h / 3.4 - 2, pages, { form: 'flat', level: 3, sep: true });
  }
  return p.toBuffer({ outlineColor: INK });
}

// ------------------------------------------------------------------ the backdrop

/**
 * Behind the Inkwood: a parchment sky, the giant open book on the horizon,
 * rolling ink-lined hills over the meadow and a dark wall of trees behind the
 * woods. Day: paper clouds and a paper sun. Lantern time: ink-blue dusk with
 * stars and a paper moon.
 */
export function paintInkwoodBackdrop(T: number, wTiles: number, hTiles: number, time: TimeOfDay): PixelBuffer {
  const W = Math.round(wTiles * T);
  const H = Math.round(hTiles * T);
  const b = new PixelBuffer(W, H);
  const eve = time === 'evening';
  const sky = eve ? ['#2c2a5c', '#3a3a78', '#4a4688', '#6a5a98', '#9a6a9a', '#c88a8a'] : ['#8cbce6', '#a2cae8', '#bad6e8', '#d2e2e2', '#e8ecda', '#f6efd8'];
  const horizon = H - 2.4 * T;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const t = Math.min(1, y / horizon) * (sky.length - 1);
      let band = Math.floor(t);
      if (t - band > 0.6 && (x + y) % 2) band++;
      if (t - band > 0.85) band++;
      b.px[y * W + x] = sky[Math.min(sky.length - 1, band)];
    }
  if (eve)
    for (let i = 0; i < W * H * 0.0018; i++) {
      const x = Math.floor(hash(i, 1, 61) * W);
      const y = Math.floor(hash(i, 2, 61) * horizon * 0.7);
      b.set(x, y, hash(i, 3, 61) > 0.7 ? '#ffe8a0' : '#f6efd8');
    }
  // the paper sun (or moon), ringed in ink
  // the backdrop moves slower than the map: a map tile x shows over this backdrop pixel x
  const bx = (tileX: number) => (0.65 * (tileX - L.w / 2) + wTiles / 2) * T;
  const sx = Math.round(bx(30));
  const sy = Math.round(H * 0.2);
  const sr = Math.round(T * 0.8);
  for (let y = -sr - 1; y <= sr + 1; y++)
    for (let x = -sr - 1; x <= sr + 1; x++) {
      const d = Math.hypot(x, y);
      if (d <= sr - 1) b.set(sx + x, sy + y, eve ? (Math.hypot(x + sr * 0.45, y - sr * 0.2) < sr * 0.7 ? null : '#f4ecd0') : d < sr * 0.55 ? '#fff6d0' : '#ffe48a');
      else if (d <= sr + 0.4 && !(eve && Math.hypot(x + sr * 0.45, y - sr * 0.2) < sr * 0.7)) b.set(sx + x, sy + y, INK);
    }
  if (eve) for (let y = -sr; y <= sr; y++) for (let x = -sr; x <= sr; x++) if (!b.get(sx + x, sy + y) && Math.hypot(x, y) < sr) b.set(sx + x, sy + y, sky[1]);
  // paper clouds with ink outlines (day)
  if (!eve)
    for (const [cx, cy, cw] of [
      [0.12, 0.18, 2.6],
      [0.38, 0.1, 3.2],
      [0.56, 0.28, 2.2],
      [0.88, 0.12, 2.8],
    ]) {
      const p = new Paint(Math.round(cw * T), Math.round(T * 0.9));
      const pw = p.w;
      const ph = p.h;
      const paper = ramp('#fbf7e8', { spread: 0.5 });
      p.ellipse(pw * 0.3, ph * 0.62, pw * 0.26, ph * 0.34, paper, { form: 'flat', level: 3 });
      p.ellipse(pw * 0.55, ph * 0.45, pw * 0.3, ph * 0.42, paper, { form: 'flat', level: 3 });
      p.ellipse(pw * 0.76, ph * 0.64, pw * 0.22, ph * 0.3, paper, { form: 'flat', level: 3 });
      b.blit(p.toBuffer({ outlineColor: '#8a8aa8' }), Math.round(cx * W), Math.round(cy * H));
    }
  // far hills, pale with distance
  const far = eve ? ['#4a4a7a', '#55557f'] : ['#9cc4a4', '#b0d0b0'];
  const farTop = (x: number) => horizon - T * (1.2 + Math.sin(x / (5 * T)) * 0.5 + Math.sin(x / (2.1 * T)) * 0.2);
  for (let x = 0; x < W; x++) for (let y = Math.max(0, Math.floor(farTop(x))); y < H; y++) b.set(x, y, (x + y) % 7 === 0 ? far[1] : far[0]);
  // the giant open book lying on the far hills
  const book = paintGiantBook(Math.round(T * 7), Math.round(T * 2.8));
  b.blit(eve ? tintEvening(book) : book, Math.round(bx(2)), Math.round(horizon - T * 2.6));
  // near hills over the meadow (left), a wall of ink trees behind the woods (right)
  const woodsFrom = bx(FENCE.x);
  const woodsTo = bx(FAR.lake);
  const hill = eve ? ['#3a5a4a', '#46684e', '#2a2140'] : ['#6fa858', '#82b866', '#2a2140'];
  const trees = eve ? ['#1f3a3a', '#284a44', '#33584c'] : ['#2f5a3f', '#3d6e48', '#4c8050'];
  for (let x = 0; x < woodsTo; x++) {
    const hillTop = horizon + T * 0.2 - T * (0.6 + Math.sin(x / (3.4 * T) + 1) * 0.35);
    const k = (x - woodsFrom) / (2 * T);
    const lobe = Math.abs(Math.sin(x / (0.9 * T))) * T * 0.7 + Math.abs(Math.sin(x / (0.47 * T) + 2)) * T * 0.3;
    const treeTop = horizon - T * 1.5 - lobe;
    const end = Math.max(0, Math.min(1, (woodsTo - x) / (2.5 * T)));
    const full = k <= 0 ? hillTop : k >= 1 ? treeTop : hillTop + (treeTop - hillTop) * k;
    // the tree wall slopes down into the lake shore at its right end
    const top = full + (horizon + T * 0.4 - full) * (1 - end) ** 2;
    const yTop = Math.max(0, Math.floor(top));
    for (let y = yTop; y < H; y++) {
      const isTree = k > 0.4;
      const pal = isTree ? trees : hill;
      const c = y === yTop ? INK : isTree ? pal[(Math.floor(x / 3) + Math.floor(y / 4)) % 5 === 0 ? 2 : y > top + T ? 0 : 1] : pal[(x + y) % 9 === 0 ? 1 : 0];
      b.set(x, y, c);
    }
  }
  // a few round ink trees on the near hills (meadow side)
  for (const [fx, seed] of [
    [0.08, 1],
    [0.2, 2],
    [0.47, 3],
    [0.6, 4],
  ] as const) {
    const t = paintInkTree(Math.round(T * 1.2), eve ? '#3f6a4a' : '#5f9e3f', seed);
    const x = Math.round(woodsFrom * fx * 1.6);
    b.blit(t, x, Math.round(horizon - t.h * 0.75));
  }
  paintFarBackdrop(b, T, horizon, eve, bx);
  return b;
}

function tintEvening(src: PixelBuffer): PixelBuffer {
  const out = new PixelBuffer(src.w, src.h);
  for (let i = 0; i < src.px.length; i++) {
    const c = src.px[i];
    out.px[i] = c ? mixHex(c, '#3a3a78', 0.45) : null;
  }
  return out;
}

// ------------------------------------------------------------------ the setting

export const INKWOOD: Setting = {
  id: 'inkwood',
  world: 'storybook-realm',
  name: 'The Inkwood',
  inspiredBy: 'Storybook illustration: a land drawn in ink on paper inside a giant open book, with pencil fences, paper tents, a lake of ink, a library of crystal and a hilltop festival.',
  build: buildInkwood,
};

/** The Inkwood scene, with its two gates: the blank page at the woods' edge and the book door of the summit arch. */
export interface InkwoodScene extends SettingScene {
  setGates(open: { page: boolean; arch: boolean }): void;
}

export function buildInkwood(ctx: SceneCtx): InkwoodScene {
  const { lighting, px: T } = ctx;
  let time = ctx.time;
  const { add, prop } = placer(ctx);
  const blocks: Array<{ x: number; y: number; w: number; h: number }> = [];
  const foot = (x: number, y: number, w: number, depth: number) => blocks.push({ x: x - w / 2, y: y - depth, w, h: depth });

  add(groundPiece(lighting, T, paintInkwoodGround(T).toCanvas(), 0, 0));
  const backFor: Partial<Record<TimeOfDay, THREE.Texture>> = {};
  const backTex = (t: TimeOfDay) => (backFor[t] ??= pixelTexture(paintInkwoodBackdrop(T, L.w + 14, 9, t).toCanvas()));
  const back = add(billboard(null, T, paintInkwoodBackdrop(T, L.w + 14, 9, time).toCanvas(), L.w / 2, L.floorTop - 0.3));

  // trees: round meadow trees round the edges, tall ink trees in the woods
  const tree = (x: number, y: number, size: number, leaf: string, seed: number) => {
    prop(paintInkTree(Math.round(T * size), leaf, seed).toCanvas(), x, y, size * 0.7);
    foot(x, y, 0.8, 0.5);
  };
  for (const [x, y, s] of [
    [1.2, 5.2, 0],
    [9.8, 4.7, 1],
    [21.0, 4.8, 2],
    [1.0, 16.8, 3],
    [9.4, 18.3, 4],
    [16.0, 18.4, 5],
    [21.3, 17.8, 6],
  ])
    tree(x, y, 2.3, '#5f9e3f', s);
  for (const [x, y, s, leaf] of [
    [24.4, 5.0, 7, '#3f7a4a'],
    [26.9, 4.6, 8, '#4a6e8a'],
    [33.0, 5.4, 9, '#3f7a4a'],
    [25.4, 7.9, 10, '#4a6e8a'],
    [27.4, 12.5, 11, '#3f7a4a'],
    [24.3, 13.2, 12, '#4a6e8a'],
    [29.6, 12.4, 13, '#4a6e8a'],
    [32.9, 15.2, 14, '#3f7a4a'],
    [28.4, 18.4, 15, '#4a6e8a'],
    [24.4, 18.0, 16, '#3f7a4a'],
  ] as const)
    tree(x, y, 2.9, leaf, s);

  // Inkwell Camp: the tent, the Word Book, the ink well, book-stack seats
  const S = INKWOOD_SPOTS;
  prop(paintPaperTent(T).toCanvas(), S.tent.x, S.tent.y, 2.6);
  foot(S.tent.x, S.tent.y, 2.4, 1.2);
  prop(paintLectern(T).toCanvas(), S.book.x, S.book.y, 0.9);
  foot(S.book.x, S.book.y, 0.8, 0.4);
  add(glow(lighting, T, Math.round(T * 1.6), '#ffe8a0', S.book.x, S.book.y, 1.0, 0.6));
  const wellTex = [0, 1, 2].map((f) => pixelTexture(paintInkWell(T, f).toCanvas()));
  const well = prop(paintInkWell(T, 0).toCanvas(), S.well.x, S.well.y, 2);
  foot(S.well.x, S.well.y, 1.8, 0.7);
  add(glow(lighting, T, Math.round(T * 2), '#7fb2ff', S.well.x, S.well.y - 0.2, 0.5, 0.6));
  for (const [x, y] of [
    [5.8, 7.8],
    [3.4, 12.6],
  ]) {
    prop(paintBookStack(T).toCanvas(), x, y, 0.8);
    foot(x, y, 0.7, 0.3);
  }

  // the pencil fence between the meadow and the woods, with its gap
  const pencils = ['#f2c14e', '#e86a8a', '#5fae6a', '#8ab4f2', '#c98a4a'];
  let k = 0;
  for (let y = WALK.y0 + 0.1; y < WALK.y1 + 0.6; y += 0.62) {
    if (y > FENCE.gapY0 - 0.25 && y < FENCE.gapY1 + 0.25) continue;
    prop(paintPencilPost(T, pencils[k++ % pencils.length]).toCanvas(), FENCE.x + Math.sin(y * 3) * 0.06, y, 0.4);
  }
  blocks.push({ x: FENCE.x - 0.4, y: 0, w: 0.8, h: FENCE.gapY0 });
  blocks.push({ x: FENCE.x - 0.4, y: FENCE.gapY1, w: 0.8, h: L.h - FENCE.gapY1 });

  // lanterns along the path (they glow at lantern time)
  for (const x of [8.8, 13.2, 19.6, 25.6, 29.8, 38.6, 45.4, 53.6, 61.2, 67.4, 72.2]) {
    const y = pathY(x) - 0.9;
    prop(paintLantern(true).toCanvas(1), x, y, 0.4);
    foot(x, y, 0.4, 0.3);
    add(glow(lighting, T, Math.round(T * 1.4), '#ffd07a', x, y, 1.0, 0.85));
    add(lightPool(lighting, T, x, y + 0.3, 1.4, '#ffc070', 0.35));
  }

  // the woods: ferns and glowing mushrooms
  for (const [x, y, s] of [
    [25.2, 10.2, 1],
    [28.8, 9.6, 2],
    [26.6, 17.2, 3],
    [31.2, 8.4, 4],
    [23.8, 15.8, 5],
    [31.6, 17.6, 6],
  ])
    prop(paintFern(T, s).toCanvas(), x, y);
  for (const [x, y, s] of [
    [26.2, 8.6, 1],
    [28.6, 13.4, 2],
    [24.8, 16.4, 3],
    [32.2, 13.6, 4],
    [30.6, 9.4, 5],
  ]) {
    prop(paintMushrooms(T, s).toCanvas(), x, y);
    add(glow(lighting, T, Math.round(T * 1.2), '#7fb2ff', x, y, 0.3, 0.75));
    add(lightPool(lighting, T, x, y, 0.8, '#7fb2ff', 0.3));
  }

  // the woods' edge: a half-written signpost and the next page standing across the path
  const sign = prop(paintUnfinishedSign(T).toCanvas(), S.sign.x, S.sign.y, 0.6);
  foot(S.sign.x, S.sign.y, 0.4, 0.3);
  // the blank pages stand side by side from the top of the map to the bottom, so the way on is closed
  const pageCanvas = paintBlankPage(T).toCanvas();
  const pages: THREE.Mesh[] = [];
  for (let y = WALK.y0 + 0.4; y < WALK.y1 + 1.2; y += 1.45) pages.push(prop(pageCanvas, S.page.x + Math.sin(y * 2.1) * 0.12, y));
  const pageGlow = add(glow(lighting, T, Math.round(T * 2.4), '#fff6d0', S.page.x, S.page.y, 1.2, 0.5));

  // ---------------------------------------------------------------- Inkwell Lake
  // the water can't be walked on (the dock and the bridge can)
  for (let ty = Math.floor(WALK.y0); ty < Math.ceil(WALK.y1); ty++)
    for (let tx = Math.floor(FAR.lake - 1); tx < Math.ceil(FAR.library); tx++) if (inWater(tx + 0.5, ty + 0.5)) blocks.push({ x: tx, y: ty, w: 1, h: 1 });
  for (const [x, y, s] of [
    [35.6, 4.8, 17],
    [36.2, 17.8, 18],
    [47.8, 18.2, 19],
    [49.0, 4.9, 20],
  ] as const)
    tree(x, y, 2.6, s % 2 ? '#4f8f64' : '#3f7a5a', s);
  // rope posts on the bridge over the stream
  for (const y of [STREAM.gapY0 - 0.1, STREAM.gapY1 + 0.25]) for (const x of [STREAM.x0 - 0.1, STREAM.x1 + 0.1]) prop(paintPencilPost(T, '#8a6038').toCanvas(), x, y, 0.3);

  // ---------------------------------------------------------------- the Crystal Library
  for (const [x, y, sd] of [
    [53.0, 6.4, 1],
    [56.2, 6.4, 2],
    [59.4, 6.4, 3],
    [53.0, 14.4, 4],
    [59.6, 14.0, 5],
  ] as const) {
    prop(paintCrystalShelf(T, sd).toCanvas(), x, y, 2.2);
    foot(x, y, 2.4, 0.7);
  }
  for (const [x, y, sd, col] of [
    [51.8, 8.4, 1, '#9ad6e8'],
    [62.8, 8.2, 2, '#c27ad8'],
    [51.6, 13.4, 3, '#c27ad8'],
    [63.0, 13.2, 4, '#9ad6e8'],
    [57.2, 16.8, 5, '#9ad6e8'],
  ] as const) {
    prop(paintCrystals(T, sd, col).toCanvas(), x, y, 0.6);
    foot(x, y, 0.6, 0.3);
    add(glow(lighting, T, Math.round(T * 1.6), col, x, y - 0.2, 0.5, 0.7));
    add(lightPool(lighting, T, x, y, 1.0, col, 0.3));
  }
  // Dr. Sela's reading desk
  prop(paintLectern(T).toCanvas(), S.desk.x, S.desk.y, 0.9);
  foot(S.desk.x, S.desk.y, 0.8, 0.4);

  // ---------------------------------------------------------------- the arch and Lexicon Summit
  const archTex = [false, true].map((open) => pixelTexture(paintArch(T, open).toCanvas()));
  const arch = prop(archTex[0].image as HTMLCanvasElement, ARCH.x, ARCH.gapY1 + 0.3, 2.4);
  blocks.push({ x: ARCH.x - 0.4, y: 0, w: 0.8, h: ARCH.gapY0 });
  blocks.push({ x: ARCH.x - 0.4, y: ARCH.gapY1, w: 0.8, h: L.h - ARCH.gapY1 });
  // a low stone wall either side of the arch (stone posts)
  for (let y = WALK.y0 + 0.1; y < WALK.y1 + 0.6; y += 0.7) {
    if (y > ARCH.gapY0 - 1.2 && y < ARCH.gapY1 + 1.0) continue;
    prop(paintPencilPost(T, '#8a84a0').toCanvas(), ARCH.x + Math.sin(y * 3) * 0.05, y, 0.4);
  }
  prop(paintBookThrone(T).toCanvas(), S.throne.x, S.throne.y, 3);
  foot(S.throne.x, S.throne.y, 3.2, 1.2);
  for (const [x, y, sd] of [
    [67.6, 6.4, 0],
    [72.4, 15.6, 2],
    [76.2, 12.8, 4],
  ] as const)
    prop(paintFlags(T, sd).toCanvas(), x, y);
  for (const [x, y, s] of [
    [66.2, 17.6, 23],
    [77.2, 5.0, 24],
  ] as const)
    tree(x, y, 2.2, '#6a8a6a', s);

  // tall grass tufts over the grass patches (two sway frames, shared)
  const tuftPaint = (kind: GrassRegion, f: number, seed: number) =>
    kind === 'lake' || kind === 'library' ? paintFarTuft(T, f, kind, seed) : paintTuft(T, f, kind === 'woods', seed);
  const tuftTex = Object.fromEntries(
    (['meadow', 'woods', 'lake', 'library'] as const).map((kind) => [kind, [0, 1, 2, 3].map((seed) => [0, 1].map((f) => pixelTexture(tuftPaint(kind, f, seed).toCanvas())))]),
  ) as unknown as Record<GrassRegion, THREE.Texture[][]>;
  const tufts: Array<{ m: THREE.Mesh; tex: THREE.Texture[]; ph: number }> = [];
  for (const g of GRASS) {
    for (let y = g.y - g.ry + 0.4; y < g.y + g.ry; y += 0.55)
      for (let x = g.x - g.rx + 0.3; x < g.x + g.rx; x += 0.75) {
        const jx = x + (hash(Math.round(x * 10), Math.round(y * 10), 31) - 0.5) * 0.4;
        const jy = y + (hash(Math.round(x * 10), Math.round(y * 10), 32) - 0.5) * 0.2;
        if (((jx - g.x) / g.rx) ** 2 + ((jy - g.y) / g.ry) ** 2 > 0.85) continue;
        const seed = Math.floor(hash(Math.round(jx * 7), Math.round(jy * 7), 33) * 4);
        const tex = tuftTex[g.region][seed];
        const m = prop(tex[0].image as HTMLCanvasElement, jx, jy);
        tufts.push({ m, tex, ph: hash(Math.round(jx * 3), Math.round(jy * 3), 34) * 6.3 });
      }
  }

  // fireflies of ink light over the woods (only seen at lantern time)
  const sparks = Array.from({ length: 12 }, (_, i) => {
    const x = 24 + hash(i, 1, 81) * 8.5;
    const y = 5 + hash(i, 2, 81) * 12;
    const m = add(glow(lighting, T, Math.round(T * 0.5), '#bfe0ff', x, y, 0.8, 0.95));
    return { m, x, y, ph: hash(i, 3, 81) * 6.3, sp: 0.4 + hash(i, 4, 81) * 0.5 };
  });

  return {
    map: { w: L.w, h: L.h },
    focus: { x: 6, feet: 11, top: 0.8 },
    clear: time === 'evening' ? '#1f2a3a' : '#3d6e48',
    walk: { ...WALK },
    blocks,
    spots: { ...INKWOOD_SPOTS },
    update(t, camX) {
      swapFrame(well, wellTex[Math.floor(t * 2) % 3]);
      for (const tf of tufts) swapFrame(tf.m, tf.tex[Math.sin(t * 1.4 + tf.ph) > 0.2 ? 1 : 0]);
      for (const s of sparks) {
        s.m.position.x = s.x + Math.sin(t * s.sp + s.ph) * 0.9;
        s.m.position.z = (s.y + Math.cos(t * s.sp * 0.7 + s.ph) * 0.6) * K + 0.4;
        s.m.position.y = (0.8 + Math.sin(t * s.sp * 2 + s.ph) * 0.35) * K;
        s.m.visible = Math.sin(t * 1.7 + s.ph * 3) > -0.4;
      }
      back.position.x = L.w / 2 + (camX - L.w / 2) * 0.35;
    },
    setTime(t) {
      time = t;
      swapFrame(back, backTex(t));
    },
    setGates(open) {
      for (const pg of pages) pg.visible = !open.page;
      pageGlow.visible = !open.page;
      sign.visible = !open.page;
      swapFrame(arch, archTex[open.arch ? 1 : 0]);
    },
  };
}
