import { PixelBuffer } from '../../art/pixel';
import type { Look16 } from '../hero16';
import { hash, mixHex, Paint, ramp, type Ramp } from '../shade';

/**
 * Art for the Storybook Realm (the Inkwood), painted in code like every
 * other world: the cast, Quill the ink sprite, the Meadow Margins battle
 * backdrop, the ink egg the starter creature hatches from.
 *
 * The look: a land drawn inside a storybook. Parchment skies, an ink line
 * along the tops of hills and trees, a giant open book lying on the horizon,
 * and pen hatching in the grass.
 */

const INK = '#2a2140';
const PAPER = '#f6efd8';

// ------------------------------------------------------------------ the cast

/** Keeper Amara Nwosu, keeper of the Word Book at Inkwell Camp (the host). */
export const AMARA_NWOSU: Look16 = {
  build: 'adult',
  skin: '#6b4228',
  hair: { style: 'locs', color: '#2a1c1c', tie: '#f2c14e' },
  top: { color: '#2c4a8c', trim: '#f2c14e', kind: 'robe' },
  legs: '#2a2a48',
  shoes: '#7a3a2a',
  sole: '#2a2420',
  beads: ['#f2c14e', '#c2417a'],
};

/** Rook, the friendly rival, a kid who collects creatures too. */
export const ROOK: Look16 = {
  build: 'kid',
  skin: '#c98e6a',
  hair: { style: 'short', color: '#3a2a20' },
  top: { color: '#b8483e', trim: '#efe2c4', kind: 'jumpsuit' },
  legs: '#3a3460',
  shoes: '#2a2420',
  sole: '#efe2c4',
  badge: '#f2c14e',
};

/** Ravi Kapoor, the guide in Meadow Margins. */
export const RAVI_KAPOOR: Look16 = {
  build: 'adult',
  skin: '#9a6a48',
  hair: { style: 'short', color: '#1c1618' },
  top: { color: '#4f8a36', trim: '#efe2c4', kind: 'jumpsuit' },
  legs: '#4a3a2a',
  shoes: '#6a4a2a',
  sole: '#2a2420',
  belt: '#6a4a2a',
};

/** Mei Zhou, the guide in Whisper Woods. */
export const MEI_ZHOU: Look16 = {
  build: 'adult',
  skin: '#e0b48c',
  hair: { style: 'wrap', color: '#2f6f7a' },
  top: { color: '#6a3fa0', trim: '#efe2c4', kind: 'robe' },
  legs: '#2a2a48',
  shoes: '#2f6f7a',
  sole: '#efe2c4',
};

/** Joaquín Herrera, the guide at Inkwell Lake. */
export const JOAQUIN_HERRERA: Look16 = {
  build: 'adult',
  skin: '#b07a52',
  hair: { style: 'short', color: '#2a1c14' },
  top: { color: '#1f5fbf', trim: '#f2c14e', kind: 'jumpsuit' },
  legs: '#2a3a5a',
  shoes: '#f2c14e',
  sole: '#2a2420',
  badge: '#efe2c4',
};

/** Dr. Sela Mataele, the librarian of the Crystal Library. */
export const SELA_MATAELE: Look16 = {
  build: 'adult',
  skin: '#8a5a3c',
  hair: { style: 'puffs', color: '#1a1416', tie: '#c7a6ff' },
  top: { color: '#7a5fc0', trim: '#f2f4ec', kind: 'robe' },
  legs: '#2a2a48',
  shoes: '#5a3a7a',
  sole: '#f2f4ec',
  beads: ['#c7a6ff', '#f2f4ec'],
};

/** The player for the preview: a young word collector (chosen in the game). */
export const COLLECTOR: Look16 = {
  build: 'kid',
  skin: '#7a4a2e',
  hair: { style: 'puffs', color: '#2c2433', tie: '#f2b53a' },
  top: { color: '#f2b53a', trim: '#2c4a8c', kind: 'jumpsuit' },
  legs: '#2c4a8c',
  shoes: '#c2417a',
  sole: '#f4efe6',
  badge: '#2c4a8c',
};

// ------------------------------------------------------------------ Quill

/**
 * Quill, a little ink sprite: a living feather pen with a gold nib that
 * glows when Quill reads a word aloud. Drawn on a 32-unit grid.
 * Frames: 0 floating, 1 floating higher, 2 reading (the nib glows), 3 happy.
 */
export function paintQuill(size = 32, frame = 0): PixelBuffer {
  const s = size / 32;
  const p = new Paint(size, size);
  const dy = frame === 1 ? -1 : 0;
  const vane = ramp('#eef4f6', { spread: 0.8 });
  const tip = ramp('#3f8fa0');
  const shaft = ramp('#c9b48a');
  const gold = ramp('#f2c14e');
  const Y = (y: number) => (y + dy) * s;
  // the feather vane: a long leaf shape leaning right
  p.shape(
    (x, y) => {
      // distance from the curved spine running from (9, 27) up to (24, 3)
      const t = Math.max(0, Math.min(1, (Y(27) - y) / (Y(27) - Y(3))));
      const sx = (9 + 15 * t + Math.sin(t * Math.PI) * 2.5) * s;
      const half = (Math.sin(t * Math.PI) * 6.5 + 0.5) * s;
      return y >= Y(3) && y <= Y(27) && Math.abs(x - sx) <= half;
    },
    [0, 0, size, size],
    vane,
    { form: 'sphere', box: [3 * s, Y(3), 26 * s, 24 * s] },
  );
  // a teal top on the feather
  p.shape(
    (x, y) => {
      const t = Math.max(0, Math.min(1, (Y(27) - y) / (Y(27) - Y(3))));
      const sx = (9 + 15 * t + Math.sin(t * Math.PI) * 2.5) * s;
      const half = (Math.sin(t * Math.PI) * 6.5 + 0.5) * s;
      return t > 0.72 && Math.abs(x - sx) <= half;
    },
    [0, 0, size, size],
    tip,
    { form: 'sphere', onlyOver: true, box: [3 * s, Y(3), 26 * s, 24 * s] },
  );
  // barbs: a few notches on the edge
  for (const t of [0.3, 0.5, 0.65]) {
    const sx = 9 + 15 * t + Math.sin(t * Math.PI) * 2.5;
    const half = Math.sin(t * Math.PI) * 6.5;
    const y = 27 - 24 * t;
    p.line((sx - half) * s, Y(y), (sx - half + 2) * s, Y(y - 1.5), vane, 1, { onlyOver: true });
    p.line((sx + half) * s, Y(y + 1), (sx + half - 2) * s, Y(y - 0.5), vane, 1, { onlyOver: true });
  }
  // the shaft down the middle and the nib below
  p.line(9 * s, Y(27), 23.5 * s, Y(4), shaft, 2, { onlyOver: true });
  p.poly(
    [
      [7.5 * s, Y(26)],
      [10.5 * s, Y(27.5)],
      [6.5 * s, Y(31.5)],
    ],
    gold,
    { form: 'flat', level: frame === 2 ? 4 : 3 },
  );
  // a face on the feather
  const eye = (x: number, y: number) => {
    if (frame === 3) {
      p.pix(x * s - 1, Y(y), INK);
      p.pix(x * s, Y(y) - 1, INK);
      p.pix(x * s + 1, Y(y), INK);
      return;
    }
    p.fillPix(x * s - 0.5, Y(y) - 1, Math.max(1, Math.round(s)), Math.max(2, Math.round(2 * s)), INK);
    p.pix(x * s - 0.5, Y(y) - 1, '#ffffff');
  };
  eye(12.5, 17.5);
  eye(17, 15.5);
  p.ellipse(11.5 * s, Y(20), 1.2 * s, 0.7 * s, ramp('#f08a8a'), { form: 'flat', level: 3 });
  p.ellipse(18.5 * s, Y(18), 1.2 * s, 0.7 * s, ramp('#f08a8a'), { form: 'flat', level: 3 });
  // a smile
  p.pix(14.2 * s, Y(19.6), INK);
  p.pix(15.2 * s, Y(19.9), INK);
  p.pix(16.2 * s, Y(19.2), INK);
  const b = p.toBuffer();
  // the glow and ink sparkles while reading
  if (frame === 2)
    for (const [x, y] of [
      [3, 30],
      [5, 27],
      [2, 26],
      [9, 31],
    ])
      b.set(x * s, Y(y), '#ffe27a');
  return b;
}

/** Quill's talk portrait (72 x 72): Quill on a round page with an ink ring. */
export function quillPortrait(happy = false): PixelBuffer {
  const b = new PixelBuffer(72, 72);
  for (let y = 0; y < 72; y++)
    for (let x = 0; x < 72; x++) {
      const d = Math.hypot(x + 0.5 - 36, y + 0.5 - 36);
      if (d <= 33) b.set(x, y, d > 31 ? INK : (x + y) % 2 && d > 26 ? '#efe2c4' : PAPER);
    }
  b.blit(paintQuill(56, happy ? 3 : 2), 8, 6);
  return b;
}

// ------------------------------------------------------------------ the ink egg

/** The ink egg a starter hatches from. Frames: 0 still, 1 wobbling, 2 cracked. */
export function paintInkEgg(size = 32, frame = 0): PixelBuffer {
  const s = size / 32;
  const p = new Paint(size, size);
  const shell = ramp('#efe2c4');
  const ink = ramp('#3d63c9');
  const tilt = frame === 1 ? 1.2 : 0;
  const inEgg = (x: number, y: number) => {
    const fx = (x - (16 + tilt) * s) / (10 * s);
    const fy = (y - 18 * s) / (12.5 * s);
    // a little narrower at the top
    const k = fy < 0 ? 1 + fy * 0.25 : 1;
    return (fx / k) ** 2 + fy ** 2 <= 1;
  };
  p.shape(inEgg, [0, 0, size, size], shell, { box: [6 * s, 5.5 * s, 20 * s, 25 * s] });
  // swirls of ink: wavy bands
  p.shape(
    (x, y) => {
      const v = y / s - 18 + Math.sin((x / s) * 0.7) * 2;
      return inEgg(x, y) && ((v > -4 && v < -1.5) || (v > 4 && v < 6.5));
    },
    [0, 0, size, size],
    ink,
    { onlyOver: true, box: [6 * s, 5.5 * s, 20 * s, 25 * s] },
  );
  for (const [x, y] of [
    [12, 12],
    [20, 15],
    [14, 23],
  ])
    p.ellipse(x * s + tilt * s, y * s, 1 * s, 1 * s, ink, { form: 'flat', level: 2 });
  const b = p.toBuffer();
  if (frame === 2) {
    // a zig-zag crack across the top
    let y = 11 * s;
    for (let x = 10 * s; x < 22 * s; x++) {
      y += (Math.floor(x / (2 * s)) % 2 ? 1 : -1) * 0.7;
      b.set(x + tilt * s, y, INK);
    }
  }
  return b;
}

// ------------------------------------------------------------------ Meadow Margins

export interface BattleBackdrop {
  art: PixelBuffer;
  /** Where your creature stands (the middle of its feet) and the wild one. */
  you: { x: number; y: number };
  foe: { x: number; y: number };
}

function bands(b: PixelBuffer, cols: string[], y0: number, y1: number): void {
  const n = cols.length;
  for (let y = y0; y < y1; y++) {
    const t = ((y - y0) / (y1 - y0)) * (n - 1);
    const i = Math.floor(t);
    const f = t - i;
    for (let x = 0; x < b.w; x++) {
      // checkerboard between bands for a soft 16-bit gradient
      const pick = f > 0.75 || (f > 0.5 && (x + y) % 2 === 0) ? Math.min(n - 1, i + 1) : i;
      b.set(x, y, cols[pick]);
    }
  }
}

/** A round storybook tree with an ink outline (about 30 px wide). */
export function paintInkTree(w = 30, leaf = '#5f9e3f', seed = 0): PixelBuffer {
  const h = Math.round(w * 1.3);
  const p = new Paint(w, h);
  const bark = ramp('#7a5a3a');
  const leaves = ramp(leaf);
  p.capsule(w / 2, h * 0.62, w / 2, h - 2, w * 0.08, bark, { form: 'cylV' });
  const lobes: Array<[number, number, number]> = [
    [0.5, 0.36, 0.34],
    [0.3, 0.46, 0.22],
    [0.7, 0.46, 0.22],
    [0.42, 0.2, 0.2],
    [0.62, 0.24, 0.18],
  ];
  for (const [x, y, r] of lobes) p.ellipse(x * w + (hash(x * 9, y * 9, seed) - 0.5) * 2, y * h, r * w, r * w * 0.95, leaves, { box: [0, 0, w, h * 0.7], dither: true });
  // a few ink leaf marks
  for (let k = 0; k < 5; k++) {
    const x = Math.round(w * (0.25 + hash(k, 1, seed + 3) * 0.5));
    const y = Math.round(h * (0.15 + hash(k, 2, seed + 3) * 0.4));
    p.setLevel(x, y, 0);
    p.setLevel(x + 1, y + 1, 0);
  }
  return p.toBuffer({ outlineColor: INK });
}

/** A lantern on a post, lit (glow) or not. About 10 x 30 px. */
export function paintLantern(lit = true): PixelBuffer {
  const b = new PixelBuffer(14, 32);
  const post = '#4a3a2a';
  b.vline(6, 8, 31, post);
  b.vline(7, 8, 31, '#6a5038');
  b.hline(4, 10, 6, post);
  // the lantern box
  b.rect(4, 7, 6, 7, INK);
  b.rect(5, 8, 4, 5, lit ? '#ffe27a' : '#8a7a5a');
  if (lit) {
    b.set(6, 9, '#fff6c8');
    b.set(6, 10, '#fff6c8');
    for (const [x, y] of [
      [2, 9],
      [11, 10],
      [3, 13],
      [10, 6],
      [1, 11],
      [12, 12],
    ])
      b.set(x, y, '#ffe8a0');
  }
  b.hline(4, 9, 14, INK);
  b.hline(5, 8, 5, INK);
  return b;
}

/** The giant open book on the horizon (two page hills and a ribbon). */
export function paintGiantBook(w: number, h: number): PixelBuffer {
  const p = new Paint(w, h);
  const page = ramp('#f4ead0', { spread: 0.7 });
  const cover = ramp('#8a3a3a');
  // the cover peeking out underneath
  p.shape((x, y) => y > h * 0.78 && y < h && Math.abs(x - w / 2) < w * 0.5 - (h - y) * 0.1, [0, 0, w, h], cover, { form: 'cylH' });
  // two curved pages bulging up from the spine
  const pageAt = (x: number, y: number, left: boolean) => {
    const t = left ? x / (w / 2) : (w - x) / (w / 2);
    if (t < 0 || t > 1) return false;
    const top = h * (0.86 - 0.66 * Math.sin(t * Math.PI * 0.92) ** 0.7 * (0.75 + 0.25 * t));
    return y >= top && y <= h * 0.86;
  };
  p.shape((x, y) => x < w / 2 && pageAt(x, y, true), [0, 0, w, h], page, { form: 'cylH', box: [0, 0, w / 2, h], bias: 0.15, dither: true });
  p.shape((x, y) => x >= w / 2 && pageAt(x, y, false), [0, 0, w, h], page, { form: 'cylH', box: [w / 2, 0, w / 2, h], bias: -0.05, dither: true, sep: true });
  // lines of writing on the pages
  for (let row = 0; row < 7; row++) {
    const y = Math.round(h * (0.36 + row * 0.065));
    for (let x = 0; x < w; x++) {
      if (Math.abs(x - w / 2) < 5 || hash(x, row, 7) < 0.18) continue;
      if (p.filled(x, y) && p.rampAt(x, y) === page && (x + row * 3) % 23 < 18) p.setLevel(x, y, 1);
    }
  }
  return p.toBuffer({ outlineColor: INK });
}

/**
 * Meadow Margins, the first region: a meadow in the margin of a giant open
 * book, with two battle spots in trimmed grass. 320 x 180.
 *
 * `region` 'woods' paints Whisper Woods instead: a mossy glade under tall ink
 * trees, with mist, ferns and glowing mushrooms, and a lantern-lit path.
 */
export function paintMeadowBackdrop(w = 320, h = 180, time: 'day' | 'evening' = 'day', region: 'meadow' | 'woods' = 'meadow'): BattleBackdrop {
  if (region === 'woods') return paintWoodsBackdrop(w, h, time);
  const b = new PixelBuffer(w, h);
  const evening = time === 'evening';
  const horizon = Math.round(h * 0.5);
  bands(
    b,
    evening ? ['#3a3a78', '#4a4688', '#6a5a98', '#9a6a9a', '#c88a8a', '#e8b48a'] : ['#8cbce6', '#a2cae8', '#bad6e8', '#d2e2e2', '#e8ecda', '#f6efd8'],
    0,
    horizon + 6,
  );
  // a paper sun (or moon) drawn with an ink ring and short ray strokes
  const sx = Math.round(w * 0.8);
  const sy = Math.round(h * 0.17);
  const sr = Math.round(h * 0.07);
  for (let y = -sr - 6; y <= sr + 6; y++)
    for (let x = -sr - 6; x <= sr + 6; x++) {
      const d = Math.hypot(x, y);
      if (d <= sr - 1) b.set(sx + x, sy + y, evening ? '#f4ecd0' : d < sr * 0.55 ? '#fff6d0' : '#ffe48a');
      else if (d <= sr) b.set(sx + x, sy + y, INK);
      else if (!evening && d > sr + 2 && d < sr + 6) {
        const a = Math.atan2(y, x);
        if (Math.abs(((a / (Math.PI / 6)) % 1 + 1) % 1 - 0.5) > 0.42) b.set(sx + x, sy + y, '#e8a83a');
      }
    }
  // drifting paper clouds with an ink underline
  for (let k = 0; k < 3; k++) {
    const cx = Math.round(w * (0.12 + k * 0.28 + hash(k, 1, 5) * 0.05));
    const cy = Math.round(h * (0.1 + hash(k, 2, 5) * 0.12));
    const cw = 30 + Math.round(hash(k, 3, 5) * 16);
    for (let j = 0; j < 4; j++) b.ellipse(cx + j * (cw / 5), cy - (j % 2) * 3, cw / 3, 9, evening ? '#a88ab0' : '#fffaf0');
    b.hline(cx + 2, cx + cw - 2, cy + 5, evening ? '#5a4a7a' : '#a8c0d8');
  }
  // the giant open book lying on the horizon, far away
  const book = paintGiantBook(150, 60);
  b.blit(book, Math.round(w * 0.12), horizon - 50);
  // rolling ink-topped hills
  const hill = (base: number, amp: number, k: number, ph: number, col: string, line: string) => {
    for (let x = 0; x < w; x++) {
      const top = Math.round(base - amp * (0.5 + 0.5 * Math.sin((x / w) * Math.PI * 2 * k + ph)));
      for (let y = top; y < h; y++) b.set(x, y, y === top ? line : col);
    }
  };
  hill(horizon + 4, 10, 1.4, 1.2, evening ? '#4a6a5a' : '#8cc070', INK);
  hill(horizon + 14, 8, 2.1, 3.5, evening ? '#3f5f4a' : '#6faa52', INK);
  // trees along the hills
  const trees: Array<[number, number, number, string]> = [
    [0.02, horizon - 26, 30, '#5f9e3f'],
    [0.6, horizon - 22, 26, '#4f8a36'],
    [0.7, horizon - 30, 34, '#5f9e3f'],
    [0.9, horizon - 20, 24, '#6aa84a'],
  ];
  trees.forEach(([fx, y, tw, c], i) => b.blit(paintInkTree(tw, evening ? mixHex(c, '#3a3a78', 0.4) : c, i), Math.round(fx * w), y));
  // the meadow
  const ground = horizon + 18;
  bands(b, evening ? ['#3f5f4a', '#3a5a44', '#34523e', '#2e4a38'] : ['#7cb85a', '#74b052', '#6aa84a', '#62a044'], ground, h);
  b.hline(0, w - 1, ground, mixHex(INK, '#6faa52', 0.3));
  // pen hatching in the grass: short slanted strokes
  for (let i = 0; i < w * 1.4; i++) {
    const x = Math.floor(hash(i, 1, 21) * w);
    const y = ground + 3 + Math.floor(hash(i, 2, 21) * (h - ground - 4));
    const len = 2 + Math.floor(((y - ground) / (h - ground)) * 3);
    for (let k = 0; k < len; k++) b.set(x + k * 0.5, y - k, evening ? '#2a4434' : '#4f8a36');
  }
  // flowers: little dots of color with a lighter middle
  const flowerCols = ['#f2c14e', '#e58a7a', '#fffaf0', '#9a7ad8'];
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(hash(i, 4, 31) * w);
    const y = ground + 4 + Math.floor(hash(i, 5, 31) * (h - ground - 6));
    const c = flowerCols[i % flowerCols.length];
    b.set(x, y, c);
    b.set(x - 1, y, c);
    b.set(x + 1, y, c);
    b.set(x, y - 1, c);
    b.set(x, y + 1, c);
    b.set(x, y, '#fff6c8');
  }
  // lantern posts at the meadow edge
  b.blit(paintLantern(evening), Math.round(w * 0.04), ground - 22);
  b.blit(paintLantern(evening), Math.round(w * 0.93), ground - 18);
  // the two battle spots: rings of trimmed grass with an ink border
  const you = { x: Math.round(w * 0.27), y: Math.round(h * 0.86) };
  const foe = { x: Math.round(w * 0.72), y: Math.round(h * 0.63) };
  paintPad(b, you.x, you.y, 46, 12, evening);
  paintPad(b, foe.x, foe.y, 40, 10, evening);
  return { art: b, you, foe };
}

/** Whisper Woods: a glade inside tall ink trees (see paintMeadowBackdrop). */
function paintWoodsBackdrop(w: number, h: number, time: 'day' | 'evening'): BattleBackdrop {
  const b = new PixelBuffer(w, h);
  const evening = time === 'evening';
  const horizon = Math.round(h * 0.5);
  // a green-gold sky through the leaves
  bands(b, evening ? ['#24264e', '#2c3060', '#343a6a', '#3e4a6e', '#4a5a6e', '#5a6a6a'] : ['#7fae8a', '#92bc90', '#a6c896', '#bcd29c', '#d2dca6', '#e6e4b6'], 0, horizon + 6);
  // the far trees: a wall of soft round crowns with an ink edge
  const far = evening ? '#2e4a48' : '#5f8a5a';
  for (let x = 0; x < w; x++) {
    const top = Math.round(horizon - 34 + Math.sin(x / 9) * 6 + Math.sin(x / 3.7) * 3 + hash(Math.floor(x / 5), 3, 4) * 4);
    for (let y = top; y < horizon + 12; y++) b.set(x, y, y === top ? INK : far);
  }
  // light shafts between the trees (day) or floating motes (evening)
  for (let k = 0; k < 5; k++) {
    const x0 = Math.round(w * (0.1 + k * 0.2 + hash(k, 1, 8) * 0.06));
    for (let y = 0; y < horizon + 10; y++)
      for (let d = 0; d < 6; d++) {
        const x = x0 + d + Math.round(y * 0.35);
        if ((x + y) % 2 === 0 && x < w) b.set(x, y, evening ? (y % 9 === 0 ? '#7fb2ff' : b.get(x, y) ?? far) : mixHex(b.get(x, y) ?? '#d2dca6', '#fff6c8', 0.35));
      }
  }
  // the near trees: big ink trees at both sides
  const trees: Array<[number, number, number, string]> = [
    [-0.06, horizon - 56, 62, '#3f7a3a'],
    [0.16, horizon - 40, 44, '#4f8a36'],
    [0.5, horizon - 44, 46, '#3f7a3a'],
    [0.82, horizon - 58, 64, '#4f8a36'],
  ];
  trees.forEach(([fx, y, tw, c], i) => b.blit(paintInkTree(tw, evening ? mixHex(c, '#2a3a68', 0.45) : c, i + 3), Math.round(fx * w), y));
  // the mossy floor
  const ground = horizon + 18;
  bands(b, evening ? ['#2e4a40', '#2a453a', '#264036', '#223a30'] : ['#5f9a4e', '#58924a', '#508a44', '#4a8240'], ground, h);
  b.hline(0, w - 1, ground, mixHex(INK, '#4f8a44', 0.3));
  // ferns: little fans of strokes
  for (let i = 0; i < 26; i++) {
    const x = Math.floor(hash(i, 6, 41) * w);
    const y = ground + 6 + Math.floor(hash(i, 7, 41) * (h - ground - 8));
    for (let a = -3; a <= 3; a++) for (let k = 0; k < 6; k++) b.set(x + a * k * 0.35, y - k, evening ? '#1e3a2c' : '#3f7a34');
  }
  // glowing mushrooms (blue at lantern time, pale by day)
  for (let i = 0; i < 12; i++) {
    const x = Math.floor(hash(i, 8, 43) * w);
    const y = ground + 5 + Math.floor(hash(i, 9, 43) * (h - ground - 8));
    b.vline(x, y - 2, y, '#efe2c4');
    b.hline(x - 2, x + 2, y - 3, evening ? '#7fb2ff' : '#e58a7a');
    b.hline(x - 1, x + 1, y - 4, evening ? '#bcd6ff' : '#f2a89a');
  }
  // low mist over the floor
  for (let y = ground; y < ground + 14; y++)
    for (let x = 0; x < w; x++) if ((x + y) % 3 === 0 && Math.sin(x / 17 + y / 4) > 0.2) b.set(x, y, mixHex(b.get(x, y) ?? '#508a44', evening ? '#8a9ac8' : '#e8efe0', 0.4));
  b.blit(paintLantern(evening), Math.round(w * 0.42), ground - 24);
  const you = { x: Math.round(w * 0.27), y: Math.round(h * 0.86) };
  const foe = { x: Math.round(w * 0.72), y: Math.round(h * 0.63) };
  paintPad(b, you.x, you.y, 46, 12, evening);
  paintPad(b, foe.x, foe.y, 40, 10, evening);
  return { art: b, you, foe };
}

/** A battle spot: an oval of short grass with an ink ring and stepping stones. */
function paintPad(b: PixelBuffer, cx: number, cy: number, rx: number, ry: number, evening: boolean): void {
  const grass: Ramp = ramp(evening ? '#4a6a52' : '#a2d07a');
  for (let y = -ry - 1; y <= ry + 1; y++)
    for (let x = -rx - 1; x <= rx + 1; x++) {
      const d = (x / rx) ** 2 + (y / ry) ** 2;
      if (d <= 1) b.set(cx + x, cy + y, d > 0.7 ? grass[1] : y < 0 ? grass[3] : grass[2]);
      else if (d <= 1.18) b.set(cx + x, cy + y, INK);
    }
  // four little page-shaped stones around the ring
  for (const a of [0.3, 1.4, 2.6, 3.8, 5.0]) {
    const x = Math.round(cx + Math.cos(a) * (rx + 3));
    const y = Math.round(cy + Math.sin(a) * (ry + 2));
    b.rect(x - 2, y - 1, 4, 3, PAPER);
    b.hline(x - 2, x + 1, y + 2, INK);
  }
}

/** Tint a whole buffer toward a color (for the evening light on the cast). */
export function tintBuffer(src: PixelBuffer, color: string, amount: number): PixelBuffer {
  const out = new PixelBuffer(src.w, src.h);
  for (let i = 0; i < src.px.length; i++) {
    const c = src.px[i];
    out.px[i] = c && c.startsWith('#') ? mixHex(c, color, amount) : c;
  }
  return out;
}
