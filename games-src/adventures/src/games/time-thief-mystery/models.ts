import * as THREE from 'three';
import { ModelBuilder, mat, rand, wobble } from '../../kit/world/lowpoly/shapes';

/**
 * The 3D models of Time Thief Mystery, built in code from simple shapes in
 * the low-poly style of Kingdom Builders and Rock Cycle Racing: people in
 * 1920s winter coats, the travelers and their guide (their looks live in
 * cast.ts), Glint the rift magpie, and the buildings and props of a snowy
 * Harlem street.
 */

export const C = {
  ink: 0x17110f,
  white: 0xf6f1e8,
  snow: 0xf1f5f9,
  snowShade: 0xdfe6ee,
  road: 0xb9c0c8,
  curb: 0xa7adb4,
  brick: 0x9a4a36,
  brickDark: 0x7a3a2c,
  brown: 0x6e4a36,
  brownstone: 0x7d5442,
  limestone: 0xd9ceb8,
  trim: 0xe9e1d0,
  window: 0x2c3a4a,
  lit: 0xffd27a,
  door: 0x4a2e22,
  iron: 0x2a2a30,
  gold: 0xe0b13a,
  red: 0xc23b2e,
  blue: 0x2f5fa8,
  paper: 0xf4ead2,
};

function shadowed<T extends THREE.Object3D>(g: T): T {
  g.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}

// ── People ────────────────────────────────────────────────────────────────

export type Hat = 'none' | 'cloche' | 'fedora' | 'cap' | 'knit';
export type Hair = 'short' | 'twists' | 'puffs' | 'straight' | 'bun' | 'bald' | 'fade' | 'long' | 'bob';

export interface PersonLook {
  skin: number;
  coat: number;
  pants: number;
  hat: Hat;
  hatColor?: number;
  hair: Hair;
  hairColor?: number;
  scarf?: number;
  /** Skirt instead of trousers (a long coat over it either way). */
  skirt?: boolean;
  /** Something they hold or wear that sets them apart. */
  prop?: 'notebook' | 'lens' | 'headphones' | 'books' | 'comb' | 'papers' | 'suitcase' | 'umbrella' | 'spoons' | 'watch' | 'none';
  /** Round glasses, in this frame color. */
  glasses?: number;
  /** A small clip in the hair, in this color (with long hair). */
  clip?: number;
  /** A narrow stripe of a second color at the cuffs (the Rift Suit showing under a coat). */
  cuffs?: number;
  scale?: number;
}

export interface Figure {
  group: THREE.Group;
  legs: [THREE.Object3D, THREE.Object3D];
  arms: [THREE.Object3D, THREE.Object3D];
  /** Head height, for labels and portraits. */
  height: number;
}

function limb(color: number, w: number, h: number, d: number, extra?: (b: ModelBuilder) => void): THREE.Group {
  const b = new ModelBuilder().box(color, w, h, d, { y: -h });
  extra?.(b);
  return b.build();
}

/** A person about 1.25 units tall (children are scaled down). */
export function figure(look: PersonLook): Figure {
  const group = new THREE.Group();
  const b = new ModelBuilder();
  const s = look.skin;
  const hair = look.hairColor ?? 0x1c1410;
  // A long winter coat that flares at the hem.
  b.cyl(look.coat, 0.18, 0.27, 0.5, 8, { y: 0.24 });
  b.cyl(look.coat, 0.2, 0.18, 0.12, 8, { y: 0.66 });
  b.box(C.ink, 0.03, 0.04, 0.02, { y: 0.56, z: 0.2 }).box(C.ink, 0.03, 0.04, 0.02, { y: 0.44, z: 0.23 });
  if (look.scarf) b.cyl(look.scarf, 0.16, 0.17, 0.08, 8, { y: 0.76 }).box(look.scarf, 0.07, 0.24, 0.03, { x: 0.07, y: 0.54, z: 0.19, rz: 0.12 });
  b.cyl(s, 0.05, 0.06, 0.08, 6, { y: 0.8 });
  b.add(s, wobble(new THREE.IcosahedronGeometry(0.155, 1), 0.02, 3), { y: 0.98 });
  b.box(C.ink, 0.035, 0.045, 0.02, { x: -0.055, y: 0.99, z: 0.145 }).box(C.ink, 0.035, 0.045, 0.02, { x: 0.055, y: 0.99, z: 0.145 });
  if (look.hair !== 'bald') b.add(hair, new THREE.SphereGeometry(0.163, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2.1), { y: 0.98, rx: -0.18 });
  if (look.hair === 'twists') for (let i = 0; i < 9; i++) b.cyl(hair, 0.025, 0.035, 0.08, 4, { x: Math.cos(i * 0.7) * 0.1, y: 1.1, z: Math.sin(i * 0.7) * 0.1 - 0.02 });
  if (look.hair === 'puffs') {
    b.ball(hair, 0.09, 1, { x: -0.16, y: 1.1, z: -0.02 }).ball(hair, 0.09, 1, { x: 0.16, y: 1.1, z: -0.02 });
    b.cyl(0xf2c232, 0.05, 0.05, 0.03, 8, { x: -0.12, y: 1.06, z: -0.02, rz: 1.2 }).cyl(0xf2c232, 0.05, 0.05, 0.03, 8, { x: 0.12, y: 1.06, z: -0.02, rz: -1.2 });
  }
  if (look.hair === 'straight') b.box(hair, 0.06, 0.06, 0.04, { y: 1.13, z: -0.06, rx: 0.5 });
  if (look.hair === 'bun') b.ball(hair, 0.08, 1, { y: 1.06, z: -0.14 });
  if (look.hair === 'fade') b.box(hair, 0.2, 0.12, 0.2, { y: 1.15, z: -0.01 });
  if (look.hair === 'long') {
    b.box(hair, 0.3, 0.32, 0.08, { y: 0.88, z: -0.11 });
    if (look.clip) b.box(look.clip, 0.07, 0.03, 0.02, { x: 0.1, y: 1.08, z: -0.14, rz: 0.4 });
  }
  if (look.hair === 'bob') {
    b.box(hair, 0.34, 0.16, 0.26, { y: 0.93, z: -0.03 });
    b.box(hair, 0.24, 0.04, 0.03, { y: 1.07, z: 0.14 });
  }
  if (look.glasses !== undefined) {
    b.add(look.glasses, new THREE.TorusGeometry(0.04, 0.01, 4, 10), { x: -0.055, y: 0.99, z: 0.152 });
    b.add(look.glasses, new THREE.TorusGeometry(0.04, 0.01, 4, 10), { x: 0.055, y: 0.99, z: 0.152 });
  }
  const hc = look.hatColor ?? 0x3a3330;
  if (look.hat === 'cloche') {
    b.add(hc, new THREE.SphereGeometry(0.18, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), { y: 1.0 });
    b.cyl(hc, 0.21, 0.23, 0.04, 12, { y: 0.99 });
    b.cyl(C.red, 0.182, 0.182, 0.03, 12, { y: 1.04 });
  }
  if (look.hat === 'fedora') {
    b.cyl(hc, 0.27, 0.27, 0.025, 12, { y: 1.06 });
    b.cyl(hc, 0.14, 0.16, 0.14, 8, { y: 1.08 });
    b.cyl(C.ink, 0.162, 0.162, 0.03, 8, { y: 1.09 });
  }
  if (look.hat === 'cap') {
    b.cyl(hc, 0.17, 0.18, 0.07, 10, { y: 1.08 });
    b.box(hc, 0.24, 0.025, 0.12, { y: 1.08, z: 0.13 });
  }
  if (look.hat === 'knit') {
    b.add(hc, new THREE.SphereGeometry(0.175, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), { y: 1.0 });
    b.ball(C.white, 0.05, 0, { y: 1.19 });
  }
  if (look.prop === 'headphones') {
    b.add(0xef7d22, new THREE.TorusGeometry(0.15, 0.025, 4, 12, Math.PI), { y: 0.8, rx: Math.PI / 2, rz: Math.PI });
    b.cyl(0xef7d22, 0.06, 0.06, 0.05, 8, { x: -0.15, y: 0.78, rz: Math.PI / 2 }).cyl(0xef7d22, 0.06, 0.06, 0.05, 8, { x: 0.15, y: 0.78, rz: Math.PI / 2 });
  }
  if (look.prop === 'lens') {
    b.add(0x3c8d4a, new THREE.TorusGeometry(0.11, 0.008, 3, 10), { y: 0.66, z: 0.17, rx: 0.3 });
    b.add(0xc9a03a, new THREE.TorusGeometry(0.045, 0.012, 4, 10), { y: 0.55, z: 0.22 });
    b.add(0xbfe8ff, new THREE.CircleGeometry(0.04, 10), { y: 0.55, z: 0.221 });
  }
  if (look.prop === 'books') b.box(0x8a3a2a, 0.22, 0.06, 0.16, { x: 0.02, y: 0.44, z: 0.26 }).box(0x2f5fa8, 0.2, 0.05, 0.15, { x: 0.02, y: 0.5, z: 0.26 });
  if (look.prop === 'papers') b.box(C.paper, 0.2, 0.14, 0.12, { x: -0.22, y: 0.36, z: 0.05 });
  if (look.prop === 'suitcase') b.box(0x7a5230, 0.32, 0.22, 0.1, { x: 0.34, y: 0.02 }).box(C.ink, 0.1, 0.03, 0.03, { x: 0.34, y: 0.25 });
  if (look.prop === 'spoons') for (let i = 0; i < 3; i++) b.box(0xc8ccd2, 0.03, 0.1, 0.015, { x: -0.16 + i * 0.03, y: 0.36, z: 0.24, rz: (i - 1) * 0.3 });
  if (look.prop === 'watch') b.add(0xc9a03a, new THREE.CylinderGeometry(0.05, 0.05, 0.02, 10), { x: -0.12, y: 0.5, z: 0.24, rx: Math.PI / 2 });
  if (look.prop === 'umbrella') b.cyl(C.ink, 0.012, 0.012, 0.8, 4, { x: 0.3, y: 0.02 });
  group.add(b.build());

  const legColor = look.skirt ? look.coat : look.pants;
  const shoe = 0x2e2420;
  const legL = limb(legColor, 0.1, 0.3, 0.11, (l) => l.box(shoe, 0.12, 0.07, 0.17, { y: -0.36, z: 0.02 }));
  const legR = limb(legColor, 0.1, 0.3, 0.11, (l) => l.box(shoe, 0.12, 0.07, 0.17, { y: -0.36, z: 0.02 }));
  legL.position.set(-0.08, 0.33, 0);
  legR.position.set(0.08, 0.33, 0);
  const cuff = look.cuffs;
  const armL = limb(look.coat, 0.085, 0.34, 0.085, (l) => {
    if (cuff) l.box(cuff, 0.09, 0.04, 0.09, { y: -0.36 });
    l.box(s, 0.07, 0.07, 0.07, { y: -0.41 });
  });
  const armR = limb(look.coat, 0.085, 0.34, 0.085, (l) => {
    if (cuff) l.box(cuff, 0.09, 0.04, 0.09, { y: -0.36 });
    l.box(s, 0.07, 0.07, 0.07, { y: -0.41 });
    if (look.prop === 'notebook') l.box(0xe9e4d6, 0.14, 0.18, 0.03, { y: -0.5, z: 0.05 }).box(C.red, 0.015, 0.12, 0.015, { x: 0.05, y: -0.48, z: 0.07 });
    if (look.prop === 'comb') l.box(C.ink, 0.03, 0.14, 0.02, { y: -0.5, z: 0.05 });
  });
  armL.position.set(-0.24, 0.74, 0);
  armR.position.set(0.24, 0.74, 0);
  armL.rotation.z = -0.1;
  armR.rotation.z = 0.1;
  if (look.prop === 'notebook') armR.rotation.x = -0.6;
  group.add(legL, legR, armL, armR);
  const scale = look.scale ?? 1;
  group.scale.setScalar(scale * 1.15);
  shadowed(group);
  return { group, legs: [legL, legR], arms: [armL, armR], height: 1.0 * scale * 1.15 };
}

/** Swing legs and arms while walking (0 = still). */
export function stride(f: Figure, t: number, amount: number): void {
  const a = Math.sin(t * 9) * 0.55 * amount;
  f.legs[0].rotation.x = a;
  f.legs[1].rotation.x = -a;
  f.arms[0].rotation.x = -a * 0.8;
  if (f.arms[1].rotation.x > -0.5) f.arms[1].rotation.x = a * 0.8;
}

const SKIN = { ruby: 0x5e3a26, tate: 0x8a5a3a, banks: 0x6e4630, whitfield: 0x4e3020, ortiz: 0xa8754e, pearl: 0x9a6844, silas: 0x5e3c28 };

/** The people of the street (made up for the game). */
export const PEOPLE_LOOKS: Record<string, PersonLook> = {
  ruby: { skin: SKIN.ruby, coat: 0x3a6aa8, pants: 0x2a2228, hat: 'knit', hatColor: 0xc23b2e, hair: 'puffs', skirt: true, prop: 'papers', scarf: 0xf2c232, scale: 0.82 },
  tate: { skin: SKIN.tate, coat: 0x8a2a3a, pants: 0x2a2228, hat: 'cloche', hatColor: 0x4a1a24, hair: 'bun', skirt: true, prop: 'none', scarf: 0xe8d8b0, glasses: 0x2a2a30 },
  banks: { skin: SKIN.banks, coat: 0x6a2d5c, pants: 0x2a2228, hat: 'cloche', hatColor: 0x3a2a40, hair: 'bun', skirt: true, prop: 'books' },
  whitfield: { skin: SKIN.whitfield, coat: 0xf0ece2, pants: 0x2b2b33, hat: 'none', hair: 'short', hairColor: 0x9a9690, prop: 'comb' },
  ortiz: { skin: SKIN.ortiz, coat: 0x6b4a32, pants: 0x3a3a40, hat: 'cap', hatColor: 0x4a3a2c, hair: 'short', prop: 'papers', scarf: 0xa83232 },
  pearl: { skin: SKIN.pearl, coat: 0x2f7a56, pants: 0x2a2228, hat: 'cloche', hatColor: 0x1f4a3a, hair: 'short', skirt: true, prop: 'umbrella', scarf: 0xe8d8b0 },
  silas: { skin: SKIN.silas, coat: 0x7c8088, pants: 0x34363c, hat: 'fedora', hatColor: 0x3a3c42, hair: 'short', prop: 'suitcase' },
};

export interface Magpie {
  group: THREE.Group;
  wings: [THREE.Object3D, THREE.Object3D];
}

/** Glint the rift magpie: black and white, with a long tail and gold clock rings on its wings. */
export function magpie(): Magpie {
  const group = new THREE.Group();
  const body = new ModelBuilder()
    .add(C.ink, wobble(new THREE.IcosahedronGeometry(0.22, 1), 0.02, 9), { y: 0.3, sz: 1.35 })
    .add(C.white, wobble(new THREE.IcosahedronGeometry(0.17, 1), 0.015, 4), { y: 0.25, z: 0.06, sz: 1.1 })
    .add(C.ink, wobble(new THREE.IcosahedronGeometry(0.15, 1), 0.015, 5), { y: 0.5, z: 0.22 })
    .add(0x3a3a3a, new THREE.ConeGeometry(0.04, 0.16, 5), { y: 0.5, z: 0.4, rx: Math.PI / 2 })
    .box(C.white, 0.035, 0.035, 0.02, { x: -0.07, y: 0.54, z: 0.33 })
    .box(C.white, 0.035, 0.035, 0.02, { x: 0.07, y: 0.54, z: 0.33 })
    .box(0x1e3a6a, 0.1, 0.03, 0.55, { y: 0.32, z: -0.5, rx: -0.25 })
    .box(0x2a2a3a, 0.02, 0.18, 0.02, { x: -0.05, y: 0.02 })
    .box(0x2a2a3a, 0.02, 0.18, 0.02, { x: 0.05, y: 0.02 })
    .build();
  group.add(body);
  const wing = (side: 1 | -1) => {
    const w = new ModelBuilder()
      .box(C.ink, 0.36, 0.04, 0.26, { x: side * 0.18 })
      .box(C.white, 0.16, 0.045, 0.12, { x: side * 0.14, z: 0.02 })
      .add(C.gold, new THREE.TorusGeometry(0.06, 0.012, 4, 12), { x: side * 0.3, y: 0.03, rx: Math.PI / 2 })
      .add(C.gold, new THREE.BoxGeometry(0.01, 0.01, 0.05), { x: side * 0.3, y: 0.035, z: -0.02 })
      .build({ emissive: { [C.gold]: 0x7a5a10 } });
    const holder = new THREE.Group();
    holder.position.set(side * 0.12, 0.36, 0);
    holder.add(w);
    group.add(holder);
    return holder;
  };
  const wings: [THREE.Object3D, THREE.Object3D] = [wing(-1), wing(1)];
  shadowed(group);
  return { group, wings };
}

// ── The street ────────────────────────────────────────────────────────────

/** A painted sign: words drawn into a canvas once, on a flat board. */
export function sign(text: string, opts: { w: number; h: number; bg?: string; fg?: string; font?: string }): THREE.Mesh {
  const px = 64;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(opts.w * px * 2);
  canvas.height = Math.round(opts.h * px * 2);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = opts.bg ?? '#1f3b2c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = opts.fg ?? '#f3d27a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const size = Math.floor(canvas.height * 0.52);
    ctx.font = opts.font ?? `700 ${size}px Georgia, 'Times New Roman', serif`;
    let s = size;
    while (ctx.measureText(text).width > canvas.width * 0.9 && s > 8) {
      s -= 2;
      ctx.font = `700 ${s}px Georgia, 'Times New Roman', serif`;
    }
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(opts.w, opts.h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  return m;
}

/** Windows in rows on a facade facing +z (lit ones glow warm). */
function windows(b: ModelBuilder, x0: number, x1: number, floors: number[], cols: number, face: number, seed: number, arched = false): void {
  const r = rand(seed);
  const step = (x1 - x0) / cols;
  for (const y of floors)
    for (let i = 0; i < cols; i++) {
      const x = x0 + step * (i + 0.5);
      b.box(C.trim, step * 0.62, 0.95, 0.08, { x, y: y - 0.05, z: face + 0.02 });
      b.box(r() < 0.45 ? C.lit : C.window, step * 0.5, 0.82, 0.08, { x, y, z: face + 0.05 });
      if (arched) b.add(C.trim, new THREE.CylinderGeometry(step * 0.31, step * 0.31, 0.08, 10, 1, false, 0, Math.PI), { x, y: y + 0.84, z: face + 0.02, rx: Math.PI / 2, rz: Math.PI / 2 });
      b.box(C.snow, step * 0.66, 0.06, 0.16, { x, y: y - 0.12, z: face + 0.1 });
    }
}

/**
 * One building. It is built facing +z (toward the street) with its front at
 * z = 0; the street code turns and places it.
 */
export function building(kind: 'brownstone' | 'brick' | 'school' | 'barber' | 'bookshop' | 'bakery' | 'library', width: number, seed: number): THREE.Group {
  const b = new ModelBuilder();
  const g = new THREE.Group();
  const depth = 5;
  const r = rand(seed);
  if (kind === 'brownstone' || kind === 'brick') {
    const color = kind === 'brownstone' ? C.brownstone : r() < 0.5 ? C.brick : C.brickDark;
    const floors = 3 + Math.floor(r() * 2);
    const h = floors * 1.55 + 0.6;
    b.box(color, width, h, depth, { z: -depth / 2 });
    b.box(C.trim, width + 0.2, 0.3, 0.4, { y: h, z: -0.1 });
    b.box(C.snow, width + 0.2, 0.12, depth, { y: h + 0.3, z: -depth / 2 });
    windows(b, -width / 2 + 0.2, width / 2 - 0.2, Array.from({ length: floors - 1 }, (_, i) => 2.4 + i * 1.55), Math.max(2, Math.round(width / 1.4)), 0, seed);
    // A stoop: steps up to the door, with iron rails.
    const dx = (r() - 0.5) * width * 0.4;
    for (let i = 0; i < 4; i++) b.box(color, 1.1, 0.18 * (i + 1), 0.32, { x: dx, z: 0.9 - i * 0.3 });
    b.box(C.snow, 1.1, 0.04, 1.2, { x: dx, y: 0.73, z: 0.45 });
    b.box(C.door, 0.62, 1.15, 0.08, { x: dx, y: 0.75, z: 0.03 });
    b.box(C.iron, 0.04, 0.6, 1.3, { x: dx - 0.58, y: 0.4, z: 0.6, rx: 0.5 }).box(C.iron, 0.04, 0.6, 1.3, { x: dx + 0.58, y: 0.4, z: 0.6, rx: 0.5 });
  }
  if (kind === 'school') {
    const h = 5.2;
    b.box(C.brick, width, h, depth, { z: -depth / 2 });
    b.box(C.limestone, width + 0.3, 0.5, 0.5, { y: h, z: -0.1 });
    b.box(C.snow, width + 0.3, 0.12, depth, { y: h + 0.5, z: -depth / 2 });
    b.box(C.limestone, width, 0.5, 0.12, { y: 0, z: 0.04 });
    windows(b, -width / 2 + 0.3, -1.4, [1.6, 3.5], 2, 0, seed + 1);
    windows(b, 1.4, width / 2 - 0.3, [1.6, 3.5], 2, 0, seed + 2);
    windows(b, -1.0, 1.0, [3.5], 1, 0, seed + 3);
    b.box(C.limestone, 2.2, 2.4, 0.3, { y: 0, z: 0.1 });
    b.box(C.door, 1.5, 2.0, 0.1, { y: 0.15, z: 0.28 });
    for (let i = 0; i < 2; i++) b.box(C.limestone, 2.6 - i * 0.3, 0.15, 0.6 - i * 0.25, { y: i * 0.15, z: 0.55 - i * 0.1 });
    // The notice board by the door: a cork board in a wooden frame.
    b.box(0x5a3a24, 1.9, 1.25, 0.08, { x: -2.6, y: 0.75, z: 0.06 });
    b.box(0xb98a5a, 1.75, 1.1, 0.04, { x: -2.6, y: 0.82, z: 0.11 });
  }
  if (kind === 'barber' || kind === 'bookshop' || kind === 'bakery') {
    const h = 4.6;
    const body = kind === 'barber' ? C.brick : kind === 'bakery' ? C.brickDark : C.brownstone;
    b.box(body, width, h, depth, { z: -depth / 2 });
    b.box(C.trim, width + 0.2, 0.3, 0.4, { y: h, z: -0.1 });
    b.box(C.snow, width + 0.2, 0.12, depth, { y: h + 0.3, z: -depth / 2 });
    windows(b, -width / 2 + 0.2, width / 2 - 0.2, [3.0], 2, 0, seed);
    // Shop front: a big lit window, a door and an awning.
    const front = kind === 'barber' ? 0x1f4a6a : kind === 'bakery' ? 0x7a4a2a : 0x6a2a2a;
    b.box(front, width - 0.2, 2.3, 0.12, { y: 0, z: 0.05 });
    b.box(C.lit, width * 0.5, 1.4, 0.06, { x: -width * 0.17, y: 0.55, z: 0.13 });
    b.box(C.door, 0.75, 1.9, 0.06, { x: width * 0.3, y: 0.05, z: 0.13 });
    b.box(kind === 'barber' ? C.white : kind === 'bakery' ? 0xe8a0a8 : 0xd9b24a, width - 0.1, 0.08, 0.9, { y: 2.45, z: 0.45, rx: 0.25 });
    if (kind === 'bakery') for (let i = 0; i < 4; i++) b.ball(i % 2 ? 0xd9a05a : 0xb87a3a, 0.12, 1, { x: -width * 0.32 + i * 0.32, y: 0.95, z: 0.2 });
    b.box(C.snow, width - 0.1, 0.05, 0.9, { y: 2.53, z: 0.45, rx: 0.25 });
    if (kind === 'barber') {
      // The striped barber pole.
      const pole = new ModelBuilder().cyl(C.white, 0.09, 0.09, 1.1, 10, { y: 0 }).cyl(C.ink, 0.11, 0.11, 0.06, 10, { y: 1.1 }).cyl(C.ink, 0.11, 0.11, 0.06, 10, { y: -0.03 });
      for (let i = 0; i < 4; i++) pole.cyl(i % 2 ? C.blue : C.red, 0.095, 0.095, 0.12, 10, { y: 0.15 + i * 0.25, rx: 0.5 });
      const p = pole.build();
      p.position.set(width * 0.5 - 0.25, 1.0, 0.25);
      g.add(p);
    }
  }
  if (kind === 'library') {
    const h = 7.4;
    b.box(C.limestone, width, h, depth, { z: -depth / 2 });
    b.box(0xcfc3aa, width, 1.0, 0.15, { y: 0, z: 0.05 });
    b.box(C.trim, width + 0.4, 0.45, 0.6, { y: h, z: -0.1 });
    b.box(C.trim, width + 0.1, 0.18, 0.3, { y: 2.6, z: 0 });
    b.box(C.snow, width + 0.4, 0.14, depth, { y: h + 0.45, z: -depth / 2 });
    windows(b, -width / 2 + 0.4, width / 2 - 0.4, [1.4], 6, 0, seed, true);
    windows(b, -width / 2 + 0.4, width / 2 - 0.4, [3.6, 5.4], 6, 0, seed + 5);
    b.box(C.door, 1.4, 2.0, 0.1, { y: 0.2, z: 0.16 });
    b.add(C.limestone, new THREE.CylinderGeometry(0.85, 0.85, 0.3, 12, 1, false, 0, Math.PI), { y: 2.25, z: 0.12, rx: Math.PI / 2, rz: Math.PI / 2 });
    for (let i = 0; i < 3; i++) b.box(C.limestone, 3 - i * 0.4, 0.15, 0.8 - i * 0.25, { y: i * 0.15, z: 0.7 - i * 0.15 });
  }
  g.add(b.build());
  shadowed(g);
  return g;
}

/** A street lamp with a warm glowing globe. */
export function lamp(): THREE.Group {
  const g = new ModelBuilder()
    .cyl(C.iron, 0.12, 0.16, 0.3, 8)
    .cyl(C.iron, 0.05, 0.06, 3.2, 6, { y: 0.3 })
    .cyl(C.iron, 0.16, 0.1, 0.12, 8, { y: 3.5 })
    .ball(C.lit, 0.2, 1, { y: 3.78 })
    .cyl(C.iron, 0.02, 0.14, 0.12, 8, { y: 3.98 })
    .cyl(C.snow, 0.02, 0.15, 0.06, 8, { y: 4.08 })
    .build({ emissive: { [C.lit]: 0xffb347 } });
  return shadowed(g);
}

/** A newspaper stand with stacked papers. */
export function newsstand(): THREE.Group {
  const g = new ModelBuilder()
    .box(0x3c5a3a, 1.8, 1.0, 0.9)
    .box(C.paper, 1.6, 0.1, 0.7, { y: 1.0 })
    .box(0xd8cfb8, 1.5, 0.08, 0.6, { y: 1.1 })
    .cyl(C.iron, 0.03, 0.03, 1.3, 4, { x: -0.85, y: 1.0, z: -0.4 })
    .cyl(C.iron, 0.03, 0.03, 1.3, 4, { x: 0.85, y: 1.0, z: -0.4 })
    .box(0x3c5a3a, 2.0, 0.08, 1.1, { y: 2.3, z: -0.1, rx: -0.2 })
    .box(C.snow, 2.0, 0.05, 1.1, { y: 2.38, z: -0.1, rx: -0.2 })
    .build();
  return shadowed(g);
}

/** A library book lying in the snow (a helper-job item). */
export function lostBook(color: number): THREE.Group {
  const g = new ModelBuilder()
    .box(color, 0.36, 0.08, 0.26, { y: 0.04, ry: 0.4 })
    .box(C.paper, 0.32, 0.06, 0.22, { y: 0.045, x: 0.02, ry: 0.4 })
    .build();
  return shadowed(g);
}

/** A bundle of class programs, tied with string (a helper-job item). */
export function programs(): THREE.Group {
  const g = new ModelBuilder()
    .box(C.paper, 0.4, 0.14, 0.3, { y: 0.07 })
    .box(0xa83232, 0.42, 0.02, 0.03, { y: 0.15 })
    .box(0xa83232, 0.03, 0.02, 0.32, { y: 0.15 })
    .build();
  return shadowed(g);
}

/** A glow behind a paper: gold when a fact can be checked there, shimmering when Glint swapped a line. */
export function paperHalo(w: number, hgt: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.34, hgt + 0.34), new THREE.MeshBasicMaterial({ color: C.gold, transparent: true, opacity: 0, depthWrite: false }));
  m.visible = false;
  return m;
}

/** A soft heap of snow. */
export function snowHeap(seed: number, size = 1): THREE.Mesh {
  const g = wobble(new THREE.IcosahedronGeometry(0.6 * size, 1), 0.18 * size, seed);
  g.scale(1.4, 0.45, 1);
  const m = new THREE.Mesh(g, mat(C.snow));
  m.receiveShadow = true;
  m.castShadow = true;
  return m;
}

/** A small sheet of paper pinned up (a source kids can read). */
export function paperSheet(color = C.paper, w = 0.5, h = 0.65): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(color, { emissive: 0x2a2416 }));
  return m;
}

/** The rift: a thin seam of golden light hanging in the air. */
export function riftSeam(): THREE.Mesh {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  const pts = [
    [0.12, 0.5],
    [-0.05, 0.9],
    [0.14, 1.4],
    [-0.04, 1.9],
    [0.1, 2.3],
    [0, 2.5],
    [-0.12, 2.1],
    [0.06, 1.6],
    [-0.12, 1.1],
    [0.04, 0.6],
  ];
  for (const [x, y] of pts) shape.lineTo(x, y);
  shape.lineTo(0, 0);
  const m = new THREE.Mesh(
    new THREE.ShapeGeometry(shape),
    new THREE.MeshBasicMaterial({ color: 0xffd86a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }),
  );
  return m;
}
