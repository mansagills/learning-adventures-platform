import * as THREE from 'three';
import { ModelBuilder, mat, rand, wobble } from '../../kit/world/lowpoly/shapes';

/**
 * Low-poly models for Lost City Quest, all built in code: the people, Kasa
 * the sea turtle, the beach and reef props, and the Great Mosque both as
 * today's ruin and as it looked in 1331. Nothing is copied from anywhere.
 */

export const C = {
  sand: 0xead7ad,
  wetSand: 0xc8b088,
  grass: 0x93ad5c,
  grassDark: 0x6f8c44,
  coralOld: 0xbcae8f,
  coralOldDark: 0x9c8f72,
  lichen: 0x7f8a5a,
  plaster: 0xf5f0e3,
  plasterShade: 0xe2d9c6,
  carve: 0xd3c6a8,
  wood: 0x8a5a34,
  woodDark: 0x5c3a22,
  rope: 0xc9a46a,
  sail: 0xf0e4c8,
  blue: 0x2c5aa6,
  porcelain: 0xf3f5fa,
  ink: 0x1b140f,
  palmTrunk: 0x8b6b45,
  palmLeaf: 0x4c8a3a,
  leaf: 0x3d7434,
  mangrove: 0x3a6636,
  root: 0x6b5236,
  turtleShell: 0x6f6a37,
  turtleScute: 0x8f8749,
  turtleSkin: 0x7aa070,
  white: 0xf7f3ea,
  khaki: 0xc9b58b,
  red: 0xd24d38,
  yellow: 0xf1b52e,
  teal: 0x2a8f86,
  purple: 0x6d3f9e,
  hair: 0x1d1510,
  gold: 0xffd36b,
};

export const SKINS = [0x5a3826, 0x6e452c, 0x8a5a3a, 0xa86f48, 0xc89068, 0xe0b48e];
export const OUTFITS = [0x2a8f86, 0xd24d38, 0xf1b52e, 0x6d3f9e, 0x3f5f8a, 0x3f8f4e];
export const PACKS = [0xb5582a, 0x2c5aa6, 0x3f8f4e, 0xf1b52e];
export const HATS = ['sunhat', 'cap', 'wrap', 'kofia', 'none'] as const;
export type Hat = (typeof HATS)[number];

function shadowed(g: THREE.Object3D): void {
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
}

// ── People ────────────────────────────────────────────────────────────────

export interface Person {
  group: THREE.Group;
  /** The body (everything but the limbs), which bobs while walking. */
  body: THREE.Object3D;
  legs: [THREE.Object3D, THREE.Object3D];
  arms: [THREE.Object3D, THREE.Object3D];
}

export interface PersonLook {
  skin: number;
  /** Main color: a shirt, a kanzu (a long robe), or a kanga (a printed cloth wrap). */
  top: number;
  bottom?: number;
  /** 'explorer' (shirt, shorts, boots), 'kanzu' (a long white robe), 'kanga' (a wrapped dress), 'kikoi' (a cloth wrapped at the waist). */
  outfit: 'explorer' | 'kanzu' | 'kanga' | 'kikoi';
  /** A second color for a kanga's border or a kikoi's stripes. */
  trim?: number;
  hat?: Hat;
  hatColor?: number;
  pack?: number;
  carry?: 'block' | 'clipboard' | 'trowel' | 'none';
  hair?: 'short' | 'puffs' | 'none';
  scale?: number;
}

function limb(color: number, w: number, h: number, d: number, extra?: (b: ModelBuilder) => void): THREE.Group {
  const b = new ModelBuilder().box(color, w, h, d, { y: -h });
  extra?.(b);
  return b.build();
}

/** A person about 1.2 units tall. Legs and arms are separate so they can swing. */
export function person(look: PersonLook): Person {
  const group = new THREE.Group();
  const b = new ModelBuilder();
  const s = look.skin;
  const long = look.outfit === 'kanzu' || look.outfit === 'kanga';
  if (look.outfit === 'explorer') {
    b.cyl(look.top, 0.18, 0.22, 0.36, 7, { y: 0.38 });
    b.cyl(look.bottom ?? C.khaki, 0.22, 0.23, 0.12, 7, { y: 0.3 });
    b.box(C.woodDark, 0.44, 0.04, 0.04, { y: 0.37, z: 0.0 }); // belt
  } else if (look.outfit === 'kikoi') {
    b.cyl(look.top, 0.18, 0.21, 0.3, 7, { y: 0.44 });
    b.cyl(look.bottom ?? C.white, 0.21, 0.25, 0.26, 7, { y: 0.2 });
    if (look.trim) b.cyl(look.trim, 0.215, 0.235, 0.04, 7, { y: 0.3 }).cyl(look.trim, 0.24, 0.252, 0.04, 7, { y: 0.22 });
  } else {
    b.cyl(look.top, 0.17, 0.27, 0.68, 8, { y: 0.06 });
    if (look.trim) b.cyl(look.trim, 0.255, 0.272, 0.07, 8, { y: 0.08 }).cyl(look.trim, 0.19, 0.2, 0.05, 8, { y: 0.6 });
  }
  b.cyl(s, 0.05, 0.06, 0.08, 6, { y: 0.74 }); // neck
  b.add(s, wobble(new THREE.IcosahedronGeometry(0.15, 1), 0.02, 3), { y: 0.92 });
  // Eyes, so you can tell which way someone faces.
  b.box(C.ink, 0.035, 0.04, 0.02, { x: -0.055, y: 0.93, z: 0.14 }).box(C.ink, 0.035, 0.04, 0.02, { x: 0.055, y: 0.93, z: 0.14 });
  const hat = look.hat ?? 'none';
  const hair = look.hair ?? (hat === 'none' ? 'short' : 'short');
  if (hair === 'short' && hat !== 'wrap') b.add(C.hair, new THREE.SphereGeometry(0.158, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2.2), { y: 0.93, rx: -0.12 });
  if (hair === 'puffs' && hat !== 'wrap') {
    b.add(C.hair, new THREE.SphereGeometry(0.158, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2.2), { y: 0.93, rx: -0.12 });
    b.ball(C.hair, 0.08, 0, { x: -0.14, y: 1.05, z: -0.02 }).ball(C.hair, 0.08, 0, { x: 0.14, y: 1.05, z: -0.02 });
  }
  const hc = look.hatColor ?? C.khaki;
  if (hat === 'sunhat') b.cyl(hc, 0.32, 0.32, 0.03, 12, { y: 1.0 }).cyl(hc, 0.13, 0.16, 0.13, 10, { y: 1.02 }).cyl(C.woodDark, 0.163, 0.163, 0.03, 10, { y: 1.03 });
  if (hat === 'cap') b.add(hc, new THREE.SphereGeometry(0.17, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), { y: 0.97 }).box(hc, 0.2, 0.025, 0.16, { y: 0.98, z: 0.15 });
  if (hat === 'wrap') b.cyl(hc, 0.16, 0.165, 0.14, 8, { y: 0.96 }).cyl(hc, 0.19, 0.16, 0.12, 8, { y: 1.07, rx: -0.2 });
  if (hat === 'kofia') b.cyl(hc, 0.155, 0.155, 0.12, 10, { y: 0.98 }).cyl(C.carve, 0.158, 0.158, 0.03, 10, { y: 1.02 });
  if (look.pack) {
    b.box(look.pack, 0.26, 0.3, 0.13, { y: 0.4, z: -0.2 });
    b.box(look.pack, 0.2, 0.08, 0.08, { y: 0.66, z: -0.22 });
  }
  if (look.carry === 'clipboard') b.box(0xd8b98a, 0.2, 0.26, 0.02, { x: 0.08, y: 0.44, z: 0.24, rx: -0.5 }).box(C.white, 0.16, 0.18, 0.01, { x: 0.08, y: 0.45, z: 0.255, rx: -0.5 });
  if (look.carry === 'block') b.add(C.plaster, wobble(new THREE.BoxGeometry(0.34, 0.2, 0.24), 0.03, 7), { y: 1.18 });
  const body = b.build();
  group.add(body);

  const legColor = look.outfit === 'explorer' ? s : look.outfit === 'kikoi' ? s : look.top;
  const shoe = look.outfit === 'explorer' ? C.woodDark : s;
  const legL = limb(legColor, 0.09, 0.32, 0.1, (l) => l.box(shoe, 0.11, 0.05, 0.15, { y: -0.36, z: 0.02 }));
  const legR = limb(legColor, 0.09, 0.32, 0.1, (l) => l.box(shoe, 0.11, 0.05, 0.15, { y: -0.36, z: 0.02 }));
  legL.position.set(-0.08, 0.36, 0);
  legR.position.set(0.08, 0.36, 0);
  if (long) {
    legL.scale.y = 0.45;
    legR.scale.y = 0.45;
    legL.position.y = 0.16;
    legR.position.y = 0.16;
  }
  const sleeve = look.outfit === 'kanzu' ? look.top : s;
  const armL = limb(sleeve, 0.07, 0.32, 0.07, (l) => l.box(s, 0.065, 0.07, 0.065, { y: -0.36 }));
  const armR = limb(sleeve, 0.07, 0.32, 0.07, (l) => {
    l.box(s, 0.065, 0.07, 0.065, { y: -0.36 });
    if (look.carry === 'trowel') l.box(C.wood, 0.03, 0.12, 0.03, { y: -0.44, z: 0.04 }).box(0x9aa0a4, 0.12, 0.02, 0.16, { y: -0.5, z: 0.1 });
  });
  armL.position.set(-0.2, 0.7, 0);
  armR.position.set(0.2, 0.7, 0);
  if (look.carry === 'block') {
    armL.rotation.x = Math.PI * 0.92;
    armR.rotation.x = Math.PI * 0.92;
  }
  if (look.carry === 'clipboard') armL.rotation.x = -0.9;
  group.add(legL, legR, armL, armR);
  group.scale.setScalar(look.scale ?? 1.15);
  shadowed(group);
  return { group, body, legs: [legL, legR], arms: [armL, armR] };
}

/** Swing legs and arms; `phase` grows with distance walked. */
export function walkPose(p: Person, phase: number, moving: boolean, t = 0): void {
  const a = moving ? Math.sin(phase) * 0.6 : 0;
  p.legs[0].rotation.x = a;
  p.legs[1].rotation.x = -a;
  if (p.arms[1].rotation.x < 2) {
    if (p.arms[0].rotation.x > -0.5) p.arms[0].rotation.x = -a * 0.7;
    p.arms[1].rotation.x = a * 0.7;
  }
  // A small bob while walking, and slow breathing while standing.
  p.body.position.y = moving ? Math.abs(Math.sin(phase)) * 0.04 : Math.sin(t * 2) * 0.006;
}

export interface ExplorerLook {
  skin: number;
  outfit: number;
  hat: (typeof HATS)[number];
  pack: number;
}

export const DEFAULT_LOOK: ExplorerLook = { skin: SKINS[2], outfit: OUTFITS[0], hat: 'sunhat', pack: PACKS[0] };

/** The player's explorer, from the choices on the make-your-explorer card. */
export function explorer(look: ExplorerLook): Person {
  return person({ skin: look.skin, top: look.outfit, outfit: 'explorer', bottom: C.khaki, hat: look.hat, hatColor: look.hat === 'wrap' ? look.outfit : C.khaki, pack: look.pack, hair: 'puffs' });
}

/** Dr. Zawadi Mbwana, the archaeologist: a field shirt, a sun hat and a clipboard. */
export const zawadi = () => person({ skin: SKINS[1], top: 0xe7d8b4, bottom: 0x6b5a3a, outfit: 'explorer', hat: 'sunhat', hatColor: 0x9a7a4a, carry: 'clipboard', hair: 'short', scale: 1.2 });

/** Amani in 1331, carrying a coral block on the head. */
export const amani = () => person({ skin: SKINS[0], top: C.white, bottom: C.yellow, trim: C.red, outfit: 'kikoi', carry: 'block', hair: 'short', scale: 1.02 });

/** Fundi Bakari, a mason in 1331, with a trowel and a cap. */
export const mason = () => person({ skin: SKINS[1], top: C.white, outfit: 'kanzu', hat: 'kofia', hatColor: C.white, carry: 'trowel', scale: 1.18 });

/** People in the town in 1331, for the busy lanes. */
export function townsfolk(i: number): Person {
  const r = rand(40 + i);
  const skin = SKINS[Math.floor(r() * 3)];
  const color = [C.red, C.teal, C.yellow, C.purple][i % 4];
  if (i % 2 === 0) return person({ skin, top: color, trim: [C.yellow, C.purple, C.red, C.teal][i % 4], outfit: 'kanga', hat: 'wrap', hatColor: color, scale: 1.1 });
  return person({ skin, top: C.white, outfit: 'kanzu', hat: 'kofia', hatColor: [C.white, C.carve][i % 2], scale: 1.15 });
}

// ── Kasa the green sea turtle ────────────────────────────────────────────

export interface Turtle {
  group: THREE.Group;
  flippers: THREE.Object3D[];
}

export function kasa(): Turtle {
  const group = new THREE.Group();
  const b = new ModelBuilder();
  b.add(C.turtleShell, wobble(new THREE.SphereGeometry(0.5, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0.03, 5), { sy: 0.42, sz: 1.15 });
  // Plates on the shell.
  for (const [x, z] of [
    [0, 0],
    [0, 0.26],
    [0, -0.26],
    [0.22, 0.1],
    [-0.22, 0.1],
    [0.22, -0.14],
    [-0.22, -0.14],
  ])
    b.cyl(C.turtleScute, 0.11, 0.13, 0.03, 6, { x, z, y: 0.17 - Math.hypot(x, z) * 0.2 });
  b.cyl(C.turtleSkin, 0.48, 0.5, 0.05, 12, { y: -0.03, sz: 1.15 });
  b.ball(C.turtleSkin, 0.16, 1, { z: 0.66, y: 0.06 });
  b.box(C.ink, 0.04, 0.04, 0.03, { x: -0.08, y: 0.1, z: 0.78 }).box(C.ink, 0.04, 0.04, 0.03, { x: 0.08, y: 0.1, z: 0.78 });
  group.add(b.build());
  const flippers: THREE.Object3D[] = [];
  for (const [x, z, len] of [
    [0.42, 0.3, 0.5],
    [-0.42, 0.3, 0.5],
    [0.36, -0.4, 0.28],
    [-0.36, -0.4, 0.28],
  ]) {
    const f = new ModelBuilder().box(C.turtleSkin, len, 0.04, 0.18, { x: (Math.sign(x) * len) / 2 }).build();
    const pivot = new THREE.Group();
    pivot.position.set(x, 0, z);
    pivot.add(f);
    group.add(pivot);
    flippers.push(pivot);
  }
  shadowed(group);
  return { group, flippers };
}

export function swimPose(t: Turtle, time: number, fast: boolean): void {
  const a = Math.sin(time * (fast ? 5 : 2.2)) * (fast ? 0.5 : 0.25);
  t.flippers.forEach((f, i) => {
    f.rotation.z = (i % 2 === 0 ? 1 : -1) * (i < 2 ? a : a * 0.5);
  });
}

// ── Beach and reef ───────────────────────────────────────────────────────

export function palm(seed: number, height = 4.2): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  const lean = (r() - 0.5) * 0.5;
  for (let i = 0; i < 6; i++) {
    const t = i / 6;
    b.cyl(C.palmTrunk, 0.13 - t * 0.03, 0.16 - t * 0.03, height / 6 + 0.02, 6, { y: (height * i) / 6, x: lean * t * t * height * 0.4 });
  }
  const top = new THREE.Vector3(lean * height * 0.4, height, 0);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r();
    b.add(C.palmLeaf, new THREE.ConeGeometry(0.22, 1.9, 4), { x: top.x + Math.cos(a) * 0.8, y: top.y - 0.25, z: Math.sin(a) * 0.8, rx: Math.sin(a) * 1.2, rz: -Math.cos(a) * 1.2, sz: 0.25 });
  }
  b.ball(C.palmTrunk, 0.16, 0, { x: top.x, y: top.y - 0.1 });
  const g = b.build();
  g.rotation.y = r() * Math.PI * 2;
  return g;
}

export function mangrove(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + r() * 0.5;
    b.cyl(C.root, 0.04, 0.05, 1.0, 4, { x: Math.cos(a) * 0.35, z: Math.sin(a) * 0.35, rx: Math.sin(a) * 0.5, rz: -Math.cos(a) * 0.5, y: -0.2 });
  }
  b.cyl(C.root, 0.08, 0.1, 1.2, 5, { y: 0.5 });
  for (let i = 0; i < 4; i++) b.ball(i % 2 ? C.mangrove : C.leaf, 0.55 + r() * 0.25, 0, { x: (r() - 0.5) * 0.9, y: 1.7 + r() * 0.4, z: (r() - 0.5) * 0.9 });
  return b.build();
}

export function grassTuft(seed: number, color = C.grass): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  for (let i = 0; i < 4; i++) b.add(color, new THREE.ConeGeometry(0.05, 0.35 + r() * 0.2, 3), { x: (r() - 0.5) * 0.3, z: (r() - 0.5) * 0.3, y: 0.18, rz: (r() - 0.5) * 0.6 });
  return b.build({ shadows: false });
}

/** A cut coral block (fresh and pale, or old and weathered). */
export function coralBlock(seed: number, old = true): THREE.Group {
  const b = new ModelBuilder();
  b.add(old ? C.coralOld : C.plaster, wobble(new THREE.BoxGeometry(0.7, 0.42, 0.5, 2, 1, 1), 0.06, seed), { y: 0.21 });
  // Little pits in the coral.
  const r = rand(seed);
  for (let i = 0; i < 5; i++) b.ball(old ? C.coralOldDark : C.carve, 0.05, 0, { x: (r() - 0.5) * 0.6, y: 0.42, z: (r() - 0.5) * 0.4, sy: 0.4 });
  return b.build();
}

export function rubble(seed: number, size = 1): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  const n = 5 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const s = (0.18 + r() * 0.3) * size;
    b.add(r() < 0.7 ? C.coralOld : C.coralOldDark, wobble(new THREE.BoxGeometry(s * 1.4, s, s), 0.05, seed + i), { x: (r() - 0.5) * size * 1.4, y: s / 2, z: (r() - 0.5) * size * 1.2, ry: r() * 3 });
  }
  return b.build();
}

/** The ring of an old lime kiln, with white lime ash in the middle. */
export function limeKiln(): THREE.Group {
  const b = new ModelBuilder();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    b.add(C.coralOld, wobble(new THREE.BoxGeometry(0.5, 0.45 + (i % 3) * 0.1, 0.4), 0.05, 20 + i), { x: Math.cos(a) * 1.0, z: Math.sin(a) * 1.0, y: 0.22, ry: -a });
  }
  b.cyl(0xf2f0ea, 0.85, 0.9, 0.12, 10, { y: 0.02 });
  b.ball(0xe9e6de, 0.3, 0, { x: 0.2, y: 0.12, sy: 0.4 }).ball(0x3a302a, 0.18, 0, { x: -0.3, y: 0.1, z: 0.2, sy: 0.35 });
  return b.build();
}

/** A blue and white bowl piece, half in the sand. */
export function sherd(): THREE.Group {
  const b = new ModelBuilder();
  b.add(C.porcelain, new THREE.SphereGeometry(0.28, 10, 4, 0, Math.PI * 0.8, Math.PI * 0.55, Math.PI * 0.35), { y: 0.22, rx: 0.3 });
  b.add(C.blue, new THREE.SphereGeometry(0.285, 10, 2, 0.2, Math.PI * 0.4, Math.PI * 0.62, Math.PI * 0.12), { y: 0.22, rx: 0.3 });
  return b.build();
}

/** The sparkle that marks a clue: a slowly turning gold gem and a soft ring. */
export function sparkle(): THREE.Group {
  const g = new THREE.Group();
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mat(C.gold, { emissive: 0xffb02e }));
  gem.name = 'gem';
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 4, 20), mat(0xfff0b8, { emissive: 0xffd36b, transparent: 0.7 }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.75;
  ring.name = 'ring';
  g.add(gem, ring);
  return g;
}

/** The wooden post with the tide chart. */
export function tidePost(): THREE.Group {
  const b = new ModelBuilder();
  b.box(C.woodDark, 0.14, 1.6, 0.14);
  b.box(C.wood, 1.1, 0.75, 0.08, { y: 1.05, z: 0.08 });
  b.box(0xf3e2b0, 0.96, 0.6, 0.02, { y: 1.12, z: 0.13 });
  // A wave line on the board.
  for (let i = 0; i < 8; i++) b.box(C.blue, 0.11, 0.035, 0.01, { x: -0.4 + i * 0.115, y: 1.38 + Math.cos((i / 7) * Math.PI * 2) * 0.12, z: 0.145 });
  return b.build();
}

/** A small wooden sailing boat with a triangle sail (the kind of boat called a dhow). */
export function dhow(scale = 1): THREE.Group {
  const b = new ModelBuilder();
  b.add(C.wood, new THREE.CylinderGeometry(0.75, 0.45, 4.6, 8, 1, false, 0, Math.PI), { rz: -Math.PI / 2, ry: Math.PI / 2, y: 0.55 });
  b.box(C.woodDark, 0.12, 0.6, 0.3, { z: 2.35, y: 0.25, rx: -0.5 });
  b.box(C.woodDark, 1.2, 0.06, 3.8, { y: 0.52 });
  b.cyl(C.woodDark, 0.05, 0.07, 3.6, 5, { y: 0.5, z: 0.5, rx: 0.1 });
  const sail = new THREE.BufferGeometry();
  sail.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.9, -1.6, 0, 4.2, 1.4, 0, 1.0, 1.9, 0, 0.9, -1.6, 0, 1.0, 1.9, 0, 4.2, 1.4], 3));
  b.add(C.sail, sail, { x: 0.08 });
  b.cyl(C.woodDark, 0.03, 0.03, 4.0, 4, { y: 0.9, z: -1.6, rx: 0.86 });
  const g = b.build();
  g.scale.setScalar(scale);
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) ((o as THREE.Mesh).material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
  });
  return g;
}

/** Coral heads on the reef: round brain coral, branching coral and flat plates. */
export function reefCoral(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  const colors = [0xe0896b, 0xd9c26a, 0xb07fb8, 0xc8a46a, 0x9aa36a];
  const kind = Math.floor(r() * 3);
  const col = colors[Math.floor(r() * colors.length)];
  if (kind === 0) b.add(col, wobble(new THREE.IcosahedronGeometry(0.35, 1), 0.08, seed), { y: 0.12, sy: 0.6 });
  if (kind === 1) for (let i = 0; i < 5; i++) b.cyl(col, 0.04, 0.06, 0.5, 4, { x: (r() - 0.5) * 0.4, z: (r() - 0.5) * 0.4, rx: (r() - 0.5) * 0.8, rz: (r() - 0.5) * 0.8 });
  if (kind === 2) b.cyl(col, 0.45, 0.2, 0.08, 7, { y: 0.15 });
  return b.build();
}

export function flatRock(seed: number): THREE.Group {
  return new ModelBuilder().add(C.coralOldDark, wobble(new THREE.CylinderGeometry(0.62, 0.7, 0.3, 7), 0.07, seed), { y: -0.05 }).build();
}

// ── Buildings: ruin today, whole in 1331 ─────────────────────────────────

/**
 * One part of a building that the Story Lens moves: it sinks out of sight
 * or rises into place. `x`, `z` are where it stands (for the ring's sweep)
 * and `depth` how far it sinks.
 */
export interface Piece {
  obj: THREE.Object3D;
  x: number;
  z: number;
  baseY: number;
  depth: number;
}


export interface Wall {
  /** From and to along one axis, at a fixed value on the other. */
  axis: 'x' | 'z';
  at: number;
  from: number;
  to: number;
  thick: number;
}

/** Split a wall into runs between gaps. */
export function wallRuns(from: number, to: number, gaps: Array<[number, number]>): Array<[number, number]> {
  const runs: Array<[number, number]> = [];
  let start = from;
  for (const [a, b] of [...gaps].sort((p, q) => p[0] - q[0])) {
    if (a > start) runs.push([start, a]);
    start = Math.max(start, b);
  }
  if (to > start) runs.push([start, to]);
  return runs;
}

/** A whole, plastered wall run in 1331, with a carved band near the top. */
export function plasteredWall(len: number, height: number, thick: number, axis: 'x' | 'z'): THREE.Group {
  const b = new ModelBuilder();
  const w = axis === 'x' ? len : thick;
  const d = axis === 'x' ? thick : len;
  b.box(C.plaster, w, height, d);
  b.box(C.carve, axis === 'x' ? len : thick + 0.04, 0.16, axis === 'x' ? thick + 0.04 : len, { y: height - 0.5 });
  b.box(C.plasterShade, axis === 'x' ? len : thick + 0.06, 0.1, axis === 'x' ? thick + 0.06 : len, { y: height });
  return b.build();
}

/** A broken wall run today: chunks of different heights, weathered, with grass on top. */
export function brokenWall(len: number, maxHeight: number, thick: number, axis: 'x' | 'z', seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  const chunks = Math.max(1, Math.round(len / 1.3));
  const step = len / chunks;
  for (let i = 0; i < chunks; i++) {
    const hgt = maxHeight * (0.25 + r() * 0.75);
    const c = -len / 2 + step * (i + 0.5);
    const at = axis === 'x' ? { x: c } : { z: c };
    b.add(r() < 0.6 ? C.coralOld : C.coralOldDark, wobble(new THREE.BoxGeometry(axis === 'x' ? step : thick, hgt, axis === 'x' ? thick : step, 2, 2, 1), 0.06, seed + i), { ...at, y: hgt / 2 });
    if (r() < 0.5) b.add(C.lichen, new THREE.BoxGeometry(axis === 'x' ? step * 0.6 : thick + 0.02, 0.05, axis === 'x' ? thick + 0.02 : step * 0.6), { ...at, y: hgt * 0.35 });
    if (r() < 0.6) b.add(C.grassDark, new THREE.ConeGeometry(0.12, 0.3, 3), { ...at, y: hgt + 0.12 });
  }
  return b.build();
}

export function column(height: number, old: boolean, seed = 1): THREE.Group {
  const b = new ModelBuilder();
  const col = old ? C.coralOld : C.plaster;
  // Eight-sided at the bottom, square higher up, like the columns of the southern hall.
  b.cyl(col, 0.22, 0.23, Math.min(height, 1.4), 8, {});
  if (height > 1.4) b.box(col, 0.4, height - 1.4, 0.4, { y: 1.4 });
  if (old) b.add(C.lichen, new THREE.CylinderGeometry(0.235, 0.235, 0.12, 8), { y: 0.25 + rand(seed)() * 0.3 });
  return b.build();
}

/** A small dome on the roof, with bowls pressed into its plaster in 1331. */
export function roofDome(r: number, bowls: boolean, old = false): THREE.Group {
  const b = new ModelBuilder();
  b.cyl(old ? C.coralOld : C.plasterShade, r * 1.02, r * 1.05, 0.12, 12);
  b.dome(old ? C.coralOld : C.plaster, r, 12, 5, { y: 0.1 });
  if (bowls)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      b.cyl(C.porcelain, 0.08, 0.08, 0.02, 8, { x: Math.cos(a) * r * 0.72, z: Math.sin(a) * r * 0.72, y: r * 0.72, rx: Math.sin(a) * 0.8, rz: -Math.cos(a) * 0.8 });
      b.cyl(C.blue, 0.05, 0.05, 0.022, 8, { x: Math.cos(a) * r * 0.72, z: Math.sin(a) * r * 0.72, y: r * 0.72 + 0.005, rx: Math.sin(a) * 0.8, rz: -Math.cos(a) * 0.8 });
    }
  b.cyl(old ? C.coralOldDark : C.carve, 0.04, 0.06, 0.22, 6, { y: r + 0.06 });
  return b.build();
}

/** A barrel vault: half a cylinder lying on the roof. */
export function vault(len: number, r: number, axis: 'x' | 'z', old = false): THREE.Group {
  const b = new ModelBuilder();
  b.add(old ? C.coralOld : C.plaster, new THREE.CylinderGeometry(r, r, len, 10, 1, false, 0, Math.PI), { rz: Math.PI / 2, ry: axis === 'x' ? 0 : Math.PI / 2 });
  return b.build();
}

// ── Half 1: the town, the market and the palace ─────────────────────────

/** A low mound of sand where something is buried (a dig spot). */
export function digMound(seed: number): THREE.Group {
  const b = new ModelBuilder();
  b.add(C.sand, wobble(new THREE.SphereGeometry(0.55, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), 0.08, seed), { sy: 0.35 });
  b.add(C.wetSand, new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4), { x: 0.5, y: 0.2, rz: 0.2 });
  b.box(C.red, 0.12, 0.08, 0.01, { x: 0.52, y: 0.42, rz: 0.2 });
  return b.build();
}

/** A market stall in 1331: four poles, a cloth roof and goods on a table. */
export function stall(roof: number, goods: 'fish' | 'poles' | 'bowls' | 'cloth', seed: number): THREE.Group {
  const b = new ModelBuilder();
  const r = rand(seed);
  for (const [x, z] of [
    [-0.9, -0.6],
    [0.9, -0.6],
    [-0.9, 0.6],
    [0.9, 0.6],
  ])
    b.cyl(C.wood, 0.05, 0.05, 1.9, 5, { x, z });
  b.box(roof, 2.1, 0.06, 1.5, { y: 1.95, rx: 0.08 });
  b.box(C.woodDark, 1.7, 0.08, 0.9, { y: 0.75 });
  b.box(C.wood, 0.08, 0.75, 0.08, { x: -0.75, z: -0.35 }).box(C.wood, 0.08, 0.75, 0.08, { x: 0.75, z: 0.35 });
  if (goods === 'fish')
    for (let i = 0; i < 5; i++) b.add(0x9fb4c0, new THREE.ConeGeometry(0.07, 0.42, 5), { x: -0.6 + i * 0.3, y: 0.85, rz: Math.PI / 2, ry: (r() - 0.5) * 0.4 });
  if (goods === 'poles') for (let i = 0; i < 6; i++) b.cyl(C.root, 0.045, 0.05, 2.4, 5, { x: -0.5 + i * 0.12, y: 0.95, z: 0.2, rz: Math.PI / 2 - 0.05 });
  if (goods === 'bowls')
    for (let i = 0; i < 4; i++) {
      b.cyl(C.porcelain, 0.16, 0.09, 0.1, 10, { x: -0.55 + i * 0.36, y: 0.84 });
      b.cyl(C.blue, 0.1, 0.1, 0.012, 10, { x: -0.55 + i * 0.36, y: 0.9 });
    }
  if (goods === 'cloth') for (let i = 0; i < 3; i++) b.box([C.red, C.yellow, C.teal][i], 0.4, 0.12, 0.6, { x: -0.5 + i * 0.5, y: 0.85 });
  return b.build();
}

/** A sack or basket of goods carried in the market (shown in the explorer's hands). */
export function carried(good: 'coins' | 'fish' | 'poles' | 'bowls'): THREE.Group {
  const b = new ModelBuilder();
  if (good === 'coins') b.add(C.rope, new THREE.SphereGeometry(0.09, 6, 4), { sy: 1.2 });
  if (good === 'fish') b.add(0x9fb4c0, new THREE.ConeGeometry(0.07, 0.42, 5), { rz: Math.PI / 2 });
  if (good === 'poles') for (let i = 0; i < 3; i++) b.cyl(C.root, 0.03, 0.035, 1.6, 5, { x: i * 0.07 - 0.07, rx: Math.PI / 2 });
  if (good === 'bowls') {
    b.cyl(C.porcelain, 0.16, 0.09, 0.18, 10);
    b.cyl(C.blue, 0.1, 0.1, 0.012, 10, { y: 0.09 });
  }
  return b.build();
}

/** Square holes in a wall where mangrove poles once rested, and pole ends in 1331. */
export function poleHoles(len: number, axis: 'x' | 'z', filled: boolean): THREE.Group {
  const b = new ModelBuilder();
  const n = Math.floor(len / 0.6);
  for (let i = 0; i < n; i++) {
    const c = -len / 2 + 0.3 + i * 0.6;
    const at = axis === 'x' ? { x: c } : { z: c };
    if (filled) b.cyl(C.root, 0.06, 0.06, 0.6, 6, { ...at, rx: axis === 'x' ? Math.PI / 2 : 0, rz: axis === 'z' ? Math.PI / 2 : 0 });
    else b.box(C.ink, axis === 'x' ? 0.13 : 0.46, 0.13, axis === 'x' ? 0.46 : 0.13, at);
  }
  return b.build();
}

/** The eight-sided pool: a raised rim, steps, and water in 1331 (dry and grassy today). */
export function octPool(r: number, full: boolean): THREE.Group {
  const b = new ModelBuilder();
  b.add(full ? C.plaster : C.coralOld, new THREE.CylinderGeometry(r + 0.25, r + 0.3, 0.6, 8), { y: 0.3, ry: Math.PI / 8 });
  b.add(full ? 0x3aa6b9 : 0x8a8060, new THREE.CylinderGeometry(r - 0.02, r - 0.02, 0.1, 8), { y: full ? 0.5 : 0.1, ry: Math.PI / 8 });
  if (!full) for (let i = 0; i < 5; i++) b.add(C.grassDark, new THREE.ConeGeometry(0.12, 0.3, 3), { x: Math.cos(i * 1.3) * r * 0.5, z: Math.sin(i * 1.3) * r * 0.5, y: 0.25 });
  return b.build();
}

/** Scaffolding of poles and rope against an unfinished wall (1331). */
export function scaffold(len: number, height: number, axis: 'x' | 'z'): THREE.Group {
  const b = new ModelBuilder();
  const n = Math.max(2, Math.round(len / 1.4));
  for (let i = 0; i <= n; i++) {
    const c = -len / 2 + (len / n) * i;
    const at = axis === 'x' ? { x: c, z: 0.5 } : { z: c, x: 0.5 };
    b.cyl(C.root, 0.04, 0.045, height, 5, { ...at, y: height / 2 });
  }
  for (const y of [height * 0.45, height * 0.9]) b.box(C.wood, axis === 'x' ? len : 0.08, 0.05, axis === 'x' ? 0.08 : len, { y, ...(axis === 'x' ? { z: 0.5 } : { x: 0.5 }) });
  return b.build();
}

/** A thorny thicket bush over the palace road today. */
export function thornBush(seed: number): THREE.Group {
  const b = new ModelBuilder();
  const r = rand(seed);
  for (let i = 0; i < 4; i++)
    b.add(i % 2 ? C.grassDark : C.mangrove, wobble(new THREE.IcosahedronGeometry(0.55 + r() * 0.3, 0), 0.12, seed + i), { x: (r() - 0.5) * 0.9, y: 0.45 + r() * 0.3, z: (r() - 0.5) * 0.9 });
  return b.build();
}

/** A small lantern: the explorer carries it lit in the dark storerooms. */
export function lantern(): THREE.Group {
  const b = new ModelBuilder();
  b.box(C.woodDark, 0.12, 0.02, 0.12, { y: 0.16 });
  b.add(C.gold, new THREE.BoxGeometry(0.09, 0.12, 0.09), { y: 0.09 });
  b.box(C.woodDark, 0.12, 0.02, 0.12);
  return b.build();
}

/** A pile of fresh-cut coral blocks for building (1331). */
export function blockPile(seed: number): THREE.Group {
  const b = new ModelBuilder();
  const r = rand(seed);
  for (let i = 0; i < 6; i++) b.box(C.plasterShade, 0.4, 0.22, 0.3, { x: (i % 3) * 0.42 - 0.42, y: 0.11 + Math.floor(i / 3) * 0.22, z: (r() - 0.5) * 0.1, ry: (r() - 0.5) * 0.2 });
  return b.build();
}

// ── Half 2: the harbor, Songo Mnara and the finale ───────────────────────

/** A wooden pier on posts. */
export function pier(len: number, width: number, axis: 'x' | 'z'): THREE.Group {
  const b = new ModelBuilder();
  const n = Math.max(2, Math.round(len / 0.5));
  for (let i = 0; i < n; i++) {
    const c = -len / 2 + (len / n) * (i + 0.5);
    b.box(i % 2 ? C.wood : C.woodDark, axis === 'x' ? len / n - 0.03 : width, 0.08, axis === 'x' ? width : len / n - 0.03, axis === 'x' ? { x: c } : { z: c });
  }
  for (let i = 0; i <= Math.round(len / 2); i++) {
    const c = -len / 2 + (len / Math.round(len / 2)) * i;
    for (const side of [-1, 1]) b.cyl(C.woodDark, 0.07, 0.07, 1.6, 6, axis === 'x' ? { x: c, z: (side * width) / 2, y: -0.75 } : { z: c, x: (side * width) / 2, y: -0.75 });
  }
  return b.build();
}

/** A boat half built on the beach: a keel and ribs, and planks on one side. */
export function boatFrame(): THREE.Group {
  const b = new ModelBuilder();
  b.box(C.woodDark, 0.16, 0.16, 4.2, { y: 0.2 });
  for (let i = 0; i < 7; i++) {
    const z = -1.8 + i * 0.6;
    const w = 1.4 * Math.sin(((i + 0.5) / 7) * Math.PI);
    b.add(C.wood, new THREE.TorusGeometry(w / 2 + 0.05, 0.04, 4, 10, Math.PI), { z, y: 0.9, rz: Math.PI });
  }
  for (let i = 0; i < 3; i++) b.box(C.wood, 0.06, 0.18, 3.2, { x: 0.45 + i * 0.03, y: 0.45 + i * 0.2, rz: -0.6 });
  for (const z of [-1.6, 1.6]) b.box(C.woodDark, 0.2, 0.5, 0.2, { x: 0.7, z, y: 0.25 });
  return b.build();
}

/** A flag on a pole that shows the wind. */
export function windFlag(): THREE.Group {
  const b = new ModelBuilder();
  b.cyl(C.woodDark, 0.05, 0.06, 3, 6, { y: 1.5 });
  b.add(C.red, new THREE.BoxGeometry(0.9, 0.5, 0.03), { x: 0.47, y: 2.7 });
  return b.build();
}

export function museumCase(seed: number): THREE.Group {
  const b = new ModelBuilder();
  const r = rand(seed);
  b.box(C.woodDark, 1.3, 0.8, 0.7, { y: 0.4 });
  b.add(0xcfe9ef, new THREE.BoxGeometry(1.2, 0.7, 0.6), { y: 1.15 });
  b.box(C.wood, 1.32, 0.06, 0.72, { y: 1.52 });
  for (let i = 0; i < 3; i++) b.box([C.coralOld, C.porcelain, C.gold][i], 0.18, 0.12 + r() * 0.1, 0.18, { x: -0.38 + i * 0.38, y: 0.88 });
  return b.build();
}

/** A wall panel with three carved, arched niches; bowls stand in them when `bowls` is set. Faces west. */
export function nicheWall(bowls: boolean): THREE.Group {
  const b = new ModelBuilder();
  for (let i = 0; i < 3; i++) {
    const z = -0.9 + i * 0.9;
    b.box(C.coralOldDark, 0.1, 0.62, 0.5, { z, y: 1.35, x: -0.02 });
    b.add(C.coralOldDark, new THREE.CylinderGeometry(0.25, 0.25, 0.1, 10, 1, false, 0, Math.PI), { z, y: 1.66, x: -0.02, rz: Math.PI / 2, rx: Math.PI / 2 });
    if (bowls) b.add(C.porcelain, new THREE.SphereGeometry(0.15, 8, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), { z, y: 1.22, x: -0.1, rx: Math.PI });
  }
  return b.build();
}

/** A small house of earth on a wooden frame, with a thatched roof. */
export function hut(seed: number): THREE.Group {
  const b = new ModelBuilder();
  const r = rand(seed);
  b.box(0xb98a5a, 1.8, 1.3, 1.6, { y: 0.65 });
  b.box(0x5e3c24, 0.5, 0.95, 0.06, { y: 0.48, z: 0.81 });
  b.add(C.palmLeaf, new THREE.ConeGeometry(1.45, 1.1, 4), { y: 1.85, ry: Math.PI / 4 + (r() - 0.5) * 0.1, sx: 1.05, sz: 0.95 });
  return b.build();
}

export const battuta = () => person({ skin: SKINS[3], top: C.white, outfit: 'kanzu', hat: 'wrap', hatColor: C.white, carry: 'clipboard', scale: 1.2 });
export const mwana = () => person({ skin: SKINS[1], top: C.yellow, trim: C.purple, outfit: 'kanga', hat: 'wrap', hatColor: C.yellow, scale: 1.14 });
