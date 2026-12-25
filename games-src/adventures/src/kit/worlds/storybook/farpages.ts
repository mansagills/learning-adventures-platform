import { PixelBuffer } from '../../art/pixel';
import { hash, mixHex, Paint, ramp } from '../shade';
import { paintGiantBook, paintInkTree, paintLantern, paintMeadowBackdrop, type BattleBackdrop } from './art';

/**
 * Storybook Realm, half 2: the far pages of the Inkwood, past Whisper Woods.
 *
 * - Inkwell Lake: a lake of blue ink with lily pads, reeds and a wooden dock,
 *   and a stream crossed by a little bridge.
 * - The Crystal Library: an open-air library with a pale stone floor, a red
 *   reading carpet along the path, crystal bookshelves and glowing crystals.
 * - Lexicon Summit: a rocky hilltop behind a stone arch whose book door opens
 *   with the four Story Book pages, with festival flags and the giant book
 *   stack where Thesaurex sits.
 *
 * The ground colors, the water and the props for these parts live here, so
 * inkwood.ts stays readable. Kept out of the shared settings list like the
 * rest of the world.
 */

const INK = '#2a2140';

/** Where the far parts start (tile x). */
export const FAR = { lake: 34.8, library: 50.8, summit: 64.6, end: 78 } as const;

/** Inkwell Lake's water (ellipses, tiles), the dock over it and the stream with its bridge. */
export const LAKES: Array<{ x: number; y: number; rx: number; ry: number }> = [
  { x: 42.4, y: 6.4, rx: 6.6, ry: 2.4 },
  { x: 44.6, y: 16.2, rx: 3.8, ry: 1.7 },
];
export const DOCK = { x0: 39.6, x1: 41.2, y0: 6.2, y1: 9.4 } as const;
export const STREAM = { x0: 49.5, x1: 50.7, gapY0: 9.75, gapY1: 11.25 } as const;
/** The stone arch to Lexicon Summit, with its door in the path's gap. */
export const ARCH = { x: 64.6, gapY0: 9.75, gapY1: 11.25 } as const;

const WATER = ['#1f2f6a', '#2c3c7a', '#3a5296', '#5a78b8', '#8aaee0'];
const LAKE_GRASS = ['#3f7a5a', '#4f8f64', '#62a270', '#78b47c', '#9ccc94'];
const FLOOR = ['#a8a2c0', '#c4bed6', '#d8d4e6', '#e8e6f0', '#f6f4fa'];
const CARPET = ['#6a2a3a', '#8a3a4a', '#a84a58', '#c46a72', '#de9a9a'];
const ROCK = ['#5a5470', '#6e6886', '#857f9c', '#a09ab4', '#c4bfd2'];
const STEP = ['#8a8296', '#a49cb0', '#bcb6c6', '#d4d0dc', '#ebe8f0'];
const SAND = ['#a8865a', '#c4a272', '#dcc08e', '#ead6aa', '#f6eacc'];
const PLANK = ['#6a4a2a', '#8a6038', '#a87a4a', '#c49a62', '#dcbc88'];

/** Is a tile point in the lake water (not on the dock)? */
export function inWater(x: number, y: number): boolean {
  if (x >= DOCK.x0 && x <= DOCK.x1 && y >= DOCK.y0 && y <= DOCK.y1) return false;
  for (const l of LAKES) if (((x - l.x) / l.rx) ** 2 + ((y - l.y) / l.ry) ** 2 < 1) return true;
  if (x >= STREAM.x0 && x <= STREAM.x1 && !(y > STREAM.gapY0 && y < STREAM.gapY1)) return true;
  return false;
}

/**
 * The ground color at one pixel of the far parts (tile point tx, ty), or null
 * to leave it to the woods' painter. `n` is the same smooth noise inkwood.ts
 * uses, `onPath` whether the pixel is on the path, `grass` the tall-grass
 * patch it is in.
 */
export function farGround(tx: number, ty: number, x: number, y: number, n: number, onPath: boolean, edge: boolean, grass: string | null, u: number): string | null {
  if (tx < FAR.lake - 0.8) return null;
  const blend = tx < FAR.lake ? (tx - (FAR.lake - 0.8)) / 0.8 : 1;
  if (blend < 1 && hash(x, y, 91) > blend) return null;
  // water: the lake and the stream, with ripple lines and a lighter shore edge
  if (inWater(tx, ty)) {
    let lv = n > 0.6 ? 2 : 1;
    if ((y + Math.round(Math.sin(x / (5 * u)) * 2 * u)) % Math.round(7 * u) === 0 && hash(Math.floor(x / (6 * u)), Math.floor(y / (7 * u)), 93) < 0.5) lv = 3;
    for (const l of LAKES) {
      const d = ((tx - l.x) / l.rx) ** 2 + ((ty - l.y) / l.ry) ** 2;
      if (d > 0.86 && d < 1) lv = 3;
    }
    // lily pads
    const lx = Math.floor(tx * 1.3);
    const ly = Math.floor(ty * 1.6);
    if (hash(lx, ly, 95) < 0.05) {
      const cx = (lx + 0.5) / 1.3;
      const cy = (ly + 0.5) / 1.6;
      if (Math.hypot((tx - cx) * 1.6, (ty - cy) * 2.2) < 0.32) return Math.atan2(ty - cy, tx - cx) > 0.2 && Math.atan2(ty - cy, tx - cx) < 0.6 ? WATER[1] : LAKE_GRASS[3];
    }
    return WATER[lv];
  }
  // the dock and the bridge: wooden planks
  const dock = tx >= DOCK.x0 && tx <= DOCK.x1 && ty >= DOCK.y0 && ty <= DOCK.y1;
  const bridge = tx >= STREAM.x0 - 0.2 && tx <= STREAM.x1 + 0.2 && ty > STREAM.gapY0 - 0.15 && ty < STREAM.gapY1 + 0.15;
  if (dock || bridge) {
    const along = dock ? ty : tx;
    const seam = Math.abs(((along * 3) % 1) - 0.5) > 0.44;
    return seam ? PLANK[0] : PLANK[(Math.floor(along * 3) % 2) + 2 - (n > 0.6 ? 0 : 1)];
  }
  if (tx < FAR.library) {
    // the lake shore: soft blue-green grass, reeds in the tall grass
    if (onPath) return edge ? SAND[1] : SAND[n > 0.62 ? 3 : 2];
    if (grass) return LAKE_GRASS[(x + Math.floor(y / 3)) % 3 === 0 ? 1 : 2];
    const lv = n > 0.62 ? 3 : n < 0.3 ? 1 : 2;
    return hash(x, y, 97) < 0.004 ? '#f2c14e' : LAKE_GRASS[lv];
  }
  if (tx < FAR.summit - 0.4) {
    // the Crystal Library: pale stone tiles, a red reading carpet, crystal moss in the patches
    if (onPath) {
      if (edge) return '#f2c14e';
      return CARPET[(x + y) % 11 === 0 ? 3 : n > 0.6 ? 2 : 1];
    }
    if (grass) {
      const sparkle = hash(x, y, 99) < 0.02;
      return sparkle ? '#f4fbff' : ['#6a9ab8', '#7fb0c8', '#9ac8dc'][(x + Math.floor(y / 2)) % 3];
    }
    const tileW = 12 * u;
    const gx = (x % tileW) / tileW;
    const gy = (y % (tileW * 0.66)) / (tileW * 0.66);
    if (gx < 0.06 || gy < 0.08) return FLOOR[1];
    return FLOOR[n > 0.66 ? 4 : n < 0.3 ? 2 : 3];
  }
  // Lexicon Summit: grey-lilac rock with stone steps for the path
  if (onPath) {
    const step = Math.abs(((tx * 1.6) % 1) - 0.5) > 0.45;
    return step ? STEP[0] : edge ? STEP[1] : STEP[n > 0.6 ? 3 : 2];
  }
  const lv = n > 0.64 ? 3 : n < 0.28 ? 1 : 2;
  if (hash(Math.floor(x / (5 * u)), Math.floor(y / (4 * u)), 101) < 0.08 && (x + y) % 5 === 0) return ROCK[0];
  return hash(x, y, 103) < 0.003 ? '#e86a8a' : ROCK[lv];
}

// ------------------------------------------------------------------ props

/** The next page, standing up across the path: blank paper with dotted pencil lines. It folds away once Rook is beaten at the woods' edge. */
export function paintBlankPage(T: number): PixelBuffer {
  const w = Math.round(T * 1.6);
  const h = Math.round(T * 3.2);
  const p = new Paint(w, h);
  const paper = ramp('#f6efd8', { spread: 0.6 });
  p.shape((x, y) => y > 2 && y < h - 1 && x > 1 + Math.sin(y / h * 3) * 1.5 && x < w - 2 - Math.sin(y / h * 3 + 1) * 1.5, [0, 0, w, h], paper, { form: 'cylH', dither: true });
  // the top corner curling over
  p.poly([[w - 2, 3], [w - 2, T * 0.6], [w - T * 0.5, 3]], ramp('#ddd3b4'), { form: 'flat', level: 2 });
  const b = p.toBuffer({ outlineColor: INK });
  for (let row = 0; row < 9; row++) {
    const y = Math.round(T * 0.5 + row * T * 0.28);
    for (let x = 4; x < w - 5; x++) if (x % 3 === 0 && b.get(x, y)) b.set(x, y, '#9a9488');
  }
  // a faint question mark
  const qx = Math.round(w / 2);
  const qy = Math.round(h * 0.42);
  for (let a = Math.PI; a < Math.PI * 2.4; a += 0.2) b.set(qx + Math.cos(a) * 4, qy - 6 + Math.sin(a) * 4, '#b8b2a4');
  b.vline(qx + 1, qy - 2, qy + 1, '#b8b2a4');
  b.set(qx + 1, qy + 4, '#b8b2a4');
  return b;
}

/** A bookshelf of crystal: glassy blue shelves with books whose spines glow. */
export function paintCrystalShelf(T: number, seed = 0): PixelBuffer {
  const w = Math.round(T * 2.6);
  const h = Math.round(T * 2.4);
  const p = new Paint(w, h);
  const glass = ramp('#8ab8d8', { spread: 0.8 });
  const frame = ramp('#5a6a9a');
  p.rect(1, T * 0.3, w - 2, h - T * 0.3 - 1, frame, { form: 'cylV' });
  p.poly([[1, T * 0.35], [w / 2, 1], [w - 2, T * 0.35]], glass, { form: 'sphere', sep: true });
  const spines = ['#c27ad8', '#9ad6e8', '#f2c14e', '#e86a8a', '#7fd4a8', '#f4fbff'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y0 = T * 0.45 + shelf * (h - T * 0.6) / 3;
    const sh = (h - T * 0.6) / 3 - 2;
    p.rect(3, y0, w - 6, sh, ramp('#2a3458'), { form: 'flat', level: 1 });
    let x = 4;
    let k = 0;
    while (x < w - 6) {
      const bw = 2 + Math.floor(hash(seed, shelf * 20 + k, 7) * 3);
      const bh = sh - 1 - Math.floor(hash(seed, shelf * 20 + k, 8) * 3);
      p.rect(x, y0 + sh - bh, bw, bh, ramp(spines[Math.floor(hash(seed, shelf * 20 + k, 9) * spines.length)]), { form: 'cylH', soft: true });
      x += bw + 1;
      k++;
    }
    p.rect(2, y0 + sh, w - 4, 2, glass, { form: 'flat', level: 3 });
  }
  return p.toBuffer({ outlineColor: INK });
}

/** A cluster of glowing library crystals. */
export function paintCrystals(T: number, seed = 0, color = '#9ad6e8'): PixelBuffer {
  const w = Math.round(T * 1.0);
  const h = Math.round(T * 1.1);
  const p = new Paint(w, h);
  const r = ramp(color, { spread: 0.9 });
  for (let i = 0; i < 4; i++) {
    const x = w * (0.2 + i * 0.2) + (hash(seed, i, 2) - 0.5) * 3;
    const tall = h * (0.45 + hash(seed, i, 3) * 0.5);
    const lean = (hash(seed, i, 4) - 0.5) * 4;
    const half = T * (0.1 + hash(seed, i, 5) * 0.06);
    p.poly([[x - half, h - 1], [x - half + lean * 0.5, h - tall + half], [x + lean, h - tall], [x + half + lean * 0.5, h - tall + half], [x + half, h - 1]], r, { form: 'sphere', sep: true });
  }
  return p.toBuffer({ outlineColor: INK });
}

/**
 * The stone arch to Lexicon Summit. Closed, a great closed book fills it,
 * with four empty page slots on its cover; open, the book has swung away and
 * warm light comes through.
 */
export function paintArch(T: number, open: boolean): PixelBuffer {
  const w = Math.round(T * 2.8);
  const h = Math.round(T * 3.4);
  const p = new Paint(w, h);
  const stone = ramp('#8a84a0');
  const pillarW = T * 0.55;
  p.rect(1, T * 0.9, pillarW, h - T * 0.9 - 1, stone, { form: 'cylV', dither: true });
  p.rect(w - pillarW - 1, T * 0.9, pillarW, h - T * 0.9 - 1, stone, { form: 'cylV', dither: true, sep: true });
  p.shape((x, y) => y < T * 1.4 && y > 1 && Math.hypot((x - w / 2) / (w / 2 - 1), (y - T * 1.4) / (T * 1.3)) < 1 && Math.hypot((x - w / 2) / (w / 2 - pillarW - 1), (y - T * 1.4) / (T * 0.8)) > 1, [0, 0, w, h], stone, { form: 'sphere', sep: true });
  const inX0 = pillarW + 1;
  const inX1 = w - pillarW - 1;
  if (open) {
    p.shape((x, y) => x > inX0 && x < inX1 && y > T * 1.0 && y < h - 1 && Math.hypot((x - w / 2) / (w / 2 - pillarW - 1), (y - T * 1.4) / (T * 0.8)) <= 1 || (x > inX0 && x < inX1 && y >= T * 1.4 && y < h - 1), [0, 0, w, h], ramp('#ffe8a0', { spread: 0.5 }), { form: 'flat', level: 3 });
  } else {
    const cover = ramp('#8a3a3a');
    p.shape((x, y) => x > inX0 && x < inX1 && y > T * 0.75 && y < h - 1 && (y >= T * 1.4 || Math.hypot((x - w / 2) / (w / 2 - pillarW - 1), (y - T * 1.4) / (T * 0.8)) <= 1), [0, 0, w, h], cover, { form: 'cylH', dither: true });
    // four empty page slots on the cover
    const slot = ramp('#f4ead0');
    for (let i = 0; i < 4; i++) {
      const sx = inX0 + 3 + ((i % 2) * (inX1 - inX0 - 6)) / 2;
      const sy = T * 1.5 + Math.floor(i / 2) * T * 0.75;
      p.rect(sx, sy, (inX1 - inX0 - 9) / 2, T * 0.55, slot, { form: 'flat', level: 1 });
    }
    p.rect(w / 2 - 1, T * 1.2, 2, h - T * 1.2 - 1, ramp('#f2c14e'), { form: 'flat', level: 3 });
  }
  return p.toBuffer({ outlineColor: INK });
}

/** The giant stack of books at the top of Lexicon Summit, with steps of books up to the top. */
export function paintBookThrone(T: number): PixelBuffer {
  const w = Math.round(T * 3.4);
  const h = Math.round(T * 2.6);
  const p = new Paint(w, h);
  const cols = ['#8a3a3a', '#2c4a8c', '#4f9a4a', '#c98a4a', '#6a3fa0', '#2f6f7a'];
  const pages = ramp('#f4ead0');
  let y = h - 1;
  for (let i = 0; i < 6; i++) {
    const bh = T * (0.34 + hash(i, 1, 41) * 0.12);
    const shrink = i * T * 0.22;
    const x0 = 2 + shrink + (i % 2) * 2;
    const bw = w - 4 - shrink * 2 - 2;
    p.rect(x0, y - bh, bw, bh, ramp(cols[i]), { form: 'cylH', sep: true });
    p.rect(x0 + bw - T * 0.2, y - bh + 1, T * 0.14, bh - 2, pages, { form: 'flat', level: 3, sep: true });
    for (let x = x0 + 2; x < x0 + bw - T * 0.3; x += 4) p.dot(x, y - bh / 2, ramp('#f2c14e'), 3);
    y -= bh;
  }
  return p.toBuffer({ outlineColor: INK });
}

/** A string of paper festival flags between two poles. */
export function paintFlags(T: number, seed = 0): PixelBuffer {
  const w = Math.round(T * 3);
  const h = Math.round(T * 1.8);
  const b = new PixelBuffer(w, h);
  const pole = '#6a5038';
  b.rect(1, 2, 2, h - 2, pole);
  b.rect(w - 3, 2, 2, h - 2, pole);
  const cols = ['#e86a8a', '#f2c14e', '#8ab4f2', '#7fd4a8', '#c27ad8'];
  const sag = (x: number) => 4 + Math.sin((x / w) * Math.PI) * T * 0.35;
  for (let x = 3; x < w - 3; x++) b.set(x, Math.round(sag(x)), INK);
  for (let k = 0; k < 7; k++) {
    const fx = Math.round(6 + k * ((w - 12) / 6));
    const top = Math.round(sag(fx)) + 1;
    const c = cols[(k + seed) % cols.length];
    for (let j = 0; j < 6; j++) for (let i = -3 + Math.ceil(j / 2); i <= 3 - Math.ceil(j / 2); i++) b.set(fx + i, top + j, c);
    b.set(fx, top + 6, INK);
  }
  return b;
}

/** A tuft of lake reeds (cattails) or crystal sprigs, in two sway frames. */
export function paintFarTuft(T: number, frame: number, kind: 'lake' | 'library', seed: number): PixelBuffer {
  const w = Math.round(T * 0.9);
  const h = Math.round(T * 0.9);
  const b = new PixelBuffer(w, h);
  const pal = kind === 'lake' ? ['#2f5a3a', '#3f7a4a', '#4f9058', '#64a466', '#86bc7c'] : ['#3a5a8a', '#5a86b8', '#7fb0d8', '#a8d0ec', '#e8f6ff'];
  const blades = 5 + Math.floor(hash(seed, 1, 3) * 3);
  for (let i = 0; i < blades; i++) {
    const x0 = 2 + Math.round((i / (blades - 1)) * (w - 5) + (hash(seed, i, 4) - 0.5) * 2);
    const tall = Math.round(h * (0.55 + hash(seed, i, 5) * 0.45));
    const lean = (hash(seed, i, 6) - 0.5) * 3 + (frame ? 1.2 : -0.4);
    for (let k = 0; k < tall; k++) {
      const t = k / tall;
      const x = Math.round(x0 + lean * t * t);
      const lv = t > 0.8 ? 4 : t > 0.5 ? 3 : t > 0.2 ? 2 : 1;
      b.set(x, h - 1 - k, pal[lv]);
    }
    const tipX = Math.round(x0 + lean);
    if (kind === 'lake' && i % 2 === 0) {
      // a brown cattail head
      b.rect(tipX - 1, h - tall - 3, 2, 4, '#7a4a2a');
      b.set(tipX, h - tall - 4, INK);
    } else if (kind === 'library') {
      b.set(tipX, h - tall - 1, '#ffffff');
      if (hash(seed, i, 7) > 0.5) b.set(tipX + 1, h - tall, '#f4fbff');
    } else b.set(tipX, h - tall - 1, INK);
  }
  return b;
}

// ------------------------------------------------------------------ the backdrop

/**
 * Add the far parts to the Inkwood's backdrop (a parchment sky the whole
 * width of the map): the lake's far shore with blue hills, the Crystal
 * Library's glass roof and towers, and the tall summit with a giant stack of
 * books on top. `bx(x)` turns a map tile x into a backdrop pixel x (the
 * backdrop moves slower than the map, so the two do not line up exactly).
 */
export function paintFarBackdrop(b: PixelBuffer, T: number, horizon: number, eve: boolean, bx: (tileX: number) => number): void {
  const W = b.w;
  const H = b.h;
  const x0 = Math.max(0, Math.round(bx(FAR.lake - 1)));
  // far blue hills behind the lake
  const hills = eve ? ['#3a3a6a', '#44447a'] : ['#8ab4c8', '#9cc2d2'];
  for (let x = x0; x < W; x++) {
    const top = horizon - T * (0.9 + Math.sin(x / (3.1 * T)) * 0.35 + Math.sin(x / (1.3 * T) + 1) * 0.15);
    for (let y = Math.max(0, Math.floor(top)); y < H; y++) b.set(x, y, y === Math.floor(top) ? INK : (x + y) % 6 === 0 ? hills[1] : hills[0]);
  }
  // the lake's far water, a glint of light along it
  const lakeX1 = Math.round(bx(FAR.library));
  for (let x = x0; x < lakeX1; x++)
    for (let y = Math.round(horizon - T * 0.25); y < H; y++) b.set(x, y, y % 5 === 0 && hash(x >> 2, y, 5) < 0.4 ? (eve ? '#8a8ac8' : '#d8ecf6') : eve ? '#2c3c7a' : '#5a86c0');
  // the Crystal Library: a glass hall with a pointed roof and two towers
  const lib0 = lakeX1;
  const lib1 = Math.round(bx(FAR.summit));
  const glass = eve ? ['#3a4a7a', '#5a6aa0', '#9ad6e8'] : ['#8ab8d8', '#b8d8ec', '#f4fbff'];
  const hallTop = horizon - T * 2.2;
  for (let x = lib0; x < lib1; x++) {
    const t = (x - lib0) / Math.max(1, lib1 - lib0);
    const roof = hallTop - Math.max(0, 1 - Math.abs(t - 0.5) * 2.4) * T * 1.1;
    const tower = Math.abs(t - 0.15) < 0.06 || Math.abs(t - 0.85) < 0.06 ? T * 1.4 : 0;
    const top = Math.round(roof - tower);
    for (let y = top; y < horizon + T * 0.2; y++) {
      let c = y === top ? INK : glass[(x + Math.floor(y / 3)) % 7 === 0 ? 2 : y < hallTop ? 1 : 0];
      if ((x - lib0) % Math.round(T * 0.6) === 0) c = mixHex(c, INK, 0.5);
      b.set(x, y, c);
    }
  }
  // the summit: a tall rocky hill with a stack of books and a flag on top
  const sum0 = lib1;
  const peakX = Math.round(bx(FAR.summit + 9));
  const rock = eve ? ['#3a3656', '#4a4466'] : ['#9a94b0', '#aea8c2'];
  for (let x = sum0; x < W; x++) {
    const d = Math.abs(x - peakX) / (T * 6);
    const top = Math.round(horizon - T * 3.4 * Math.max(0.15, 1 - d * d));
    for (let y = top; y < H; y++) b.set(x, y, y === top ? INK : (x + y) % 8 === 0 ? rock[1] : rock[0]);
  }
  const stackX = peakX - Math.round(T * 0.8);
  let sy = Math.round(horizon - T * 3.4);
  const cols = ['#8a3a3a', '#2c4a8c', '#4f9a4a', '#c98a4a'];
  for (let i = 0; i < 4; i++) {
    const bw = Math.round(T * (1.6 - i * 0.25));
    b.rect(stackX + Math.round((T * 1.6 - bw) / 2), sy - 4, bw, 4, eve ? mixHex(cols[i], '#3a3a78', 0.45) : cols[i]);
    b.hline(stackX + Math.round((T * 1.6 - bw) / 2), stackX + Math.round((T * 1.6 - bw) / 2) + bw - 1, sy - 5, INK);
    sy -= 5;
  }
  b.vline(peakX, sy - 10, sy, INK);
  for (let j = 0; j < 4; j++) b.hline(peakX + 1, peakX + 6 - j, sy - 10 + j, '#e86a8a');
  // two ink trees on the near shore
  for (const [tx, seed] of [[FAR.lake + 1.5, 21], [FAR.lake + 12, 22]] as const) {
    const t = paintInkTree(Math.round(T * 1.1), eve ? '#2f5a4a' : '#4f8f64', seed);
    b.blit(t, Math.round(bx(tx)), Math.round(horizon - t.h * 0.78));
  }
}

// ------------------------------------------------------------------ battle backdrops

function bands(b: PixelBuffer, cols: string[], y0: number, y1: number): void {
  const n = cols.length;
  for (let y = y0; y < y1; y++) {
    const t = ((y - y0) / (y1 - y0)) * (n - 1);
    const i = Math.floor(t);
    const f = t - i;
    for (let x = 0; x < b.w; x++) b.set(x, y, cols[f > 0.75 || (f > 0.5 && (x + y) % 2 === 0) ? Math.min(n - 1, i + 1) : i]);
  }
}

function pad(b: PixelBuffer, cx: number, cy: number, rx: number, ry: number, fill: string[], ring: string): void {
  for (let y = -ry - 1; y <= ry + 1; y++)
    for (let x = -rx - 1; x <= rx + 1; x++) {
      const d = (x / rx) ** 2 + (y / ry) ** 2;
      if (d <= 1) b.set(cx + x, cy + y, d > 0.7 ? fill[0] : y < 0 ? fill[2] : fill[1]);
      else if (d <= 1.18) b.set(cx + x, cy + y, ring);
    }
}

/** The battle by Inkwell Lake: a lakeside with the water behind, reeds and a dock (320 x 180). */
export function paintLakeBackdrop(w: number, h: number, time: 'day' | 'evening'): BattleBackdrop {
  const b = new PixelBuffer(w, h);
  const eve = time === 'evening';
  const horizon = Math.round(h * 0.42);
  bands(b, eve ? ['#2c2a5c', '#3a3a78', '#4a4688', '#6a5a98', '#9a6a9a'] : ['#8cbce6', '#a2cae8', '#bad6e8', '#d2e2e2', '#e8ecda'], 0, horizon);
  // far hills and the giant book far away
  for (let x = 0; x < w; x++) {
    const top = Math.round(horizon - 10 - Math.sin(x / 23) * 5 - Math.sin(x / 9) * 2);
    for (let y = top; y < horizon; y++) b.set(x, y, y === top ? INK : eve ? '#3a3a6a' : '#8ab4c8');
  }
  b.blit(paintGiantBook(90, 36), Math.round(w * 0.58), horizon - 30);
  // the lake: wide water with ripples and moonlight or sun glints
  const shore = Math.round(h * 0.62);
  bands(b, eve ? ['#2a3a7a', '#24346a', '#1f2f5e'] : ['#6a94cc', '#5a86c0', '#4a76b0'], horizon, shore);
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(hash(i, 1, 51) * w);
    const y = horizon + 2 + Math.floor(hash(i, 2, 51) * (shore - horizon - 4));
    const len = 3 + Math.floor(hash(i, 3, 51) * 6);
    b.hline(x, x + len, y, eve ? '#8a8ac8' : '#d8ecf6');
  }
  // lily pads on the water
  for (let i = 0; i < 9; i++) {
    const x = Math.floor(hash(i, 4, 53) * w);
    const y = horizon + 6 + Math.floor(hash(i, 5, 53) * (shore - horizon - 10));
    b.ellipse(x, y, 5, 2, eve ? '#3f6a4a' : '#5fae6a');
    b.set(x + 2, y, eve ? '#2a3a7a' : '#5a86c0');
    if (i % 3 === 0) b.set(x - 1, y - 1, '#f6a0c0');
  }
  // the near shore
  bands(b, eve ? ['#2e4a40', '#2a453a', '#264036'] : ['#78b47c', '#6aa872', '#62a06a'], shore, h);
  b.hline(0, w - 1, shore, INK);
  // reeds at both sides
  for (let i = 0; i < 40; i++) {
    const x = i < 20 ? Math.floor(hash(i, 6, 55) * w * 0.18) : Math.floor(w * 0.84 + hash(i, 6, 55) * w * 0.16);
    const base = shore + 4 + Math.floor(hash(i, 7, 55) * 14);
    const tall = 14 + Math.floor(hash(i, 8, 55) * 16);
    for (let k = 0; k < tall; k++) b.set(x + Math.round((k / tall) ** 2 * 2), base - k, eve ? '#2a4a34' : '#3f7a4a');
    if (i % 3 === 0) b.rect(x + 2, base - tall - 3, 2, 5, '#7a4a2a');
  }
  // the dock poking into the water on the right
  for (let k = 0; k < 7; k++) b.rect(Math.round(w * 0.62) + k * 9, shore - 5, 8, 4, k % 2 ? '#a87a4a' : '#c49a62');
  b.hline(Math.round(w * 0.62), Math.round(w * 0.62) + 62, shore - 6, INK);
  b.blit(paintLantern(eve), Math.round(w * 0.9), shore - 22);
  const you = { x: Math.round(w * 0.27), y: Math.round(h * 0.86) };
  const foe = { x: Math.round(w * 0.72), y: Math.round(h * 0.68) };
  const grass = eve ? ['#3a5a4a', '#4a6a58', '#58786a'] : ['#8ac88a', '#a2d8a0', '#bce6b4'];
  pad(b, you.x, you.y, 46, 12, grass, INK);
  pad(b, foe.x, foe.y, 40, 10, grass, INK);
  return { art: b, you, foe };
}

/** The battle in the Crystal Library: a glass hall with crystal shelves and a red carpet (320 x 180). */
export function paintLibraryBackdrop(w: number, h: number, time: 'day' | 'evening'): BattleBackdrop {
  const b = new PixelBuffer(w, h);
  const eve = time === 'evening';
  const floorY = Math.round(h * 0.58);
  // tall glass windows with the sky behind
  bands(b, eve ? ['#2a2a58', '#34346a', '#3e3e7a'] : ['#b8d8ec', '#cce4f2', '#e0eef6'], 0, floorY);
  for (let x = 0; x < w; x += 40) {
    b.rect(x, 0, 4, floorY, eve ? '#4a4a7a' : '#8a9ac0');
    for (let y = 0; y < floorY; y += 30) b.hline(x, x + 39, y, eve ? '#4a4a7a' : '#a8b8d0');
  }
  // crystal bookshelves along the back wall
  for (let k = 0; k < 4; k++) {
    const sx = 6 + k * 80;
    b.blit(paintCrystalShelf(30, k + 3), sx, floorY - 74);
  }
  // hanging crystal lamps
  for (let k = 0; k < 3; k++) {
    const lx = Math.round(w * (0.2 + k * 0.3));
    b.vline(lx, 0, 12, INK);
    for (let j = 0; j < 7; j++) b.hline(lx - 3 + Math.floor(j / 2), lx + 3 - Math.floor(j / 2), 12 + j, eve ? '#f2c14e' : '#9ad6e8');
  }
  // the stone floor and a red reading carpet
  bands(b, eve ? ['#5a5878', '#4e4c6c', '#444262'] : ['#d8d4e6', '#cac6dc', '#bcb8d0'], floorY, h);
  b.hline(0, w - 1, floorY, INK);
  for (let x = 0; x < w; x += 24) for (let y = floorY + 1; y < h; y++) if (y % 2 === 0) b.set(x + Math.round((y - floorY) * 0.4), y, eve ? '#4a4866' : '#b0acc4');
  for (let y = floorY + 10; y < h; y++) {
    const half = 30 + (y - floorY) * 0.8;
    for (let x = Math.round(w / 2 - half); x < w / 2 + half; x++) b.set(x, y, Math.abs(x - w / 2) > half - 3 ? '#f2c14e' : eve ? '#5a2a3a' : '#a84a58');
  }
  // crystals growing from the floor
  for (let k = 0; k < 4; k++) b.blit(paintCrystals(26, k + 5, k % 2 ? '#c27ad8' : '#9ad6e8'), Math.round(w * [0.02, 0.88, 0.45, 0.6][k]), floorY - 10 + (k > 1 ? -6 : 18));
  const you = { x: Math.round(w * 0.27), y: Math.round(h * 0.86) };
  const foe = { x: Math.round(w * 0.72), y: Math.round(h * 0.66) };
  const stone = eve ? ['#6a6888', '#7a7898', '#8a88a8'] : ['#e6e2f0', '#f0eef6', '#faf8fc'];
  pad(b, you.x, you.y, 46, 12, stone, INK);
  pad(b, foe.x, foe.y, 40, 10, stone, INK);
  return { art: b, you, foe };
}

/** The battle on Lexicon Summit: a rocky top above the clouds, festival flags and lanterns (320 x 180). */
export function paintSummitBackdrop(w: number, h: number, time: 'day' | 'evening'): BattleBackdrop {
  const b = new PixelBuffer(w, h);
  const eve = time === 'evening';
  const horizon = Math.round(h * 0.55);
  bands(b, eve ? ['#1f1f4a', '#2c2a5c', '#3a3a78', '#6a5a98', '#c88a8a'] : ['#7aaee0', '#8cbce6', '#a2cae8', '#d2e2e2', '#f6efd8'], 0, horizon);
  if (eve)
    for (let i = 0; i < 80; i++) b.set(Math.floor(hash(i, 1, 61) * w), Math.floor(hash(i, 2, 61) * horizon * 0.7), hash(i, 3, 61) > 0.7 ? '#ffe8a0' : '#f6efd8');
  // a sea of paper clouds below the summit
  for (let i = 0; i < 14; i++) {
    const cx = Math.floor(hash(i, 4, 63) * w);
    const cy = horizon - 8 + Math.floor(hash(i, 5, 63) * 14);
    b.ellipse(cx, cy, 18 + Math.floor(hash(i, 6, 63) * 14), 6, eve ? '#6a5a8a' : '#fbf7e8');
  }
  // the rocky top
  bands(b, eve ? ['#3a3656', '#34304e', '#2e2a46'] : ['#a09ab4', '#958fab', '#8a84a0'], horizon + 8, h);
  for (let x = 0; x < w; x++) {
    const top = Math.round(horizon + 8 - Math.max(0, Math.sin(x / 40) * 4));
    for (let y = top; y < horizon + 9; y++) b.set(x, y, y === top ? INK : eve ? '#3a3656' : '#a09ab4');
  }
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(hash(i, 7, 65) * w);
    const y = horizon + 12 + Math.floor(hash(i, 8, 65) * (h - horizon - 14));
    b.hline(x, x + 2, y, eve ? '#2a2640' : '#857f9c');
  }
  // festival flags across the sky and lanterns at the sides
  const fl = paintFlags(60, 1);
  b.blit(fl, 10, 22);
  b.blit(paintFlags(60, 3), w - fl.w - 10, 14);
  b.blit(paintLantern(true), Math.round(w * 0.06), horizon - 14);
  b.blit(paintLantern(true), Math.round(w * 0.92), horizon - 18);
  // the giant book stack in the distance
  const throne = paintBookThrone(30);
  b.blit(throne, Math.round(w * 0.22), horizon + 6 - throne.h);
  const you = { x: Math.round(w * 0.27), y: Math.round(h * 0.86) };
  const foe = { x: Math.round(w * 0.72), y: Math.round(h * 0.68) };
  const rockPad = eve ? ['#4a4666', '#56527a', '#62608a'] : ['#c4bfd2', '#d4d0de', '#e4e2ec'];
  pad(b, you.x, you.y, 46, 12, rockPad, INK);
  pad(b, foe.x, foe.y, 40, 10, rockPad, INK);
  return { art: b, you, foe };
}

/** Where a battle can be: the five places of the Inkwood that have their own battle backdrop. */
export type BattlePlace = 'meadow' | 'woods' | 'lake' | 'library' | 'summit';

/** The battle backdrop for a place (320 x 180 by default). */
export function battleBackdrop(place: BattlePlace, w = 320, h = 180, time: 'day' | 'evening' = 'day'): BattleBackdrop {
  if (place === 'lake') return paintLakeBackdrop(w, h, time);
  if (place === 'library') return paintLibraryBackdrop(w, h, time);
  if (place === 'summit') return paintSummitBackdrop(w, h, time);
  return paintMeadowBackdrop(w, h, time, place);
}
