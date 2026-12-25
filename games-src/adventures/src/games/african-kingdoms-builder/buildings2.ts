import * as THREE from 'three';
import { ModelBuilder, rand, wobble } from '../../kit/world/lowpoly/shapes';
import { C } from './models';

/**
 * Low-poly models for the part-2 chapters (Great Zimbabwe, Mali and the
 * Dogon), built in code like the part-1 ones in buildings.ts. One grid cell
 * is 2 units across, and every model stands on y = 0.
 */

const Z = {
  daga: 0xb98a5a,
  dagaDark: 0x9a6c44,
  thatch: 0xc9a25a,
  thatchDark: 0xa8823f,
  granite: 0x9c958c,
  graniteDark: 0x7f786f,
  graniteLight: 0xb3aca2,
  gold: 0xe8c04a,
  pit: 0x2a2018,
  miombo: 0x6a8a3a,
  miomboRed: 0xa0603a,
  mud: 0xb88a5a,
  mudDark: 0x9a6e44,
  mudLight: 0xcfa572,
  plaster: 0xc9955f,
  egg: 0xf3eee2,
  indigo: 0x2f4f93,
  rice: 0x8fbf4a,
  riceGold: 0xd9b54a,
  paddy: 0x5f8fa8,
  canoe: 0x7a5232,
  fish: 0xb9c2c6,
  sand: 0xd2a86a,
  sandstone: 0xc98a5c,
  sandstoneDark: 0xa36a42,
  millet: 0xc7a86a,
  milletLeaf: 0x8aa040,
  stalk: 0xc9a25a,
  stalkDark: 0xa8823f,
  baobab: 0x9a8a7a,
  baobabLeaf: 0x6f8f3a,
  book: 0x8a3a2a,
  bookBlue: 0x3a5f8a,
  page: 0xf1e6c4,
};

// ── Great Zimbabwe ─────────────────────────────────────────────────────────

/** A Shona daga house: round clay walls, a cone of thatch, and a raised step at the door. */
export function dagaHouse(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  b.cyl(Z.dagaDark, 0.85, 0.9, 0.12, 12); // the hard daga floor
  b.add(Z.daga, wobble(new THREE.CylinderGeometry(0.68, 0.72, 0.85, 11), 0.03, seed), { y: 0.55 });
  b.box(Z.dagaDark, 1.42, 0.08, 0.08, { y: 0.6, z: 0 }); // a painted band
  b.add(r() > 0.5 ? Z.thatch : Z.thatchDark, new THREE.ConeGeometry(1, 0.95, 11), { y: 1.42 });
  b.box(C.doorway, 0.32, 0.55, 0.06, { y: 0.12, z: 0.68 });
  b.box(Z.dagaDark, 0.6, 0.08, 0.3, { y: 0.04, z: 0.95 });
  return b.build();
}

/** A granary on stone legs, off the ground, away from damp and animals. */
export function zimGranary(): THREE.Group {
  const b = new ModelBuilder();
  for (const [x, z] of [
    [-0.25, -0.25],
    [0.25, -0.25],
    [-0.25, 0.25],
    [0.25, 0.25],
  ] as const)
    b.add(Z.granite, wobble(new THREE.DodecahedronGeometry(0.16, 0), 0.04, (x + 1) * 7 + z), { x, y: 0.14, z });
  b.box(Z.dagaDark, 0.9, 0.08, 0.9, { y: 0.28 });
  b.add(Z.daga, wobble(new THREE.CylinderGeometry(0.42, 0.36, 0.7, 9), 0.02, 5), { y: 0.71 });
  b.add(Z.thatch, new THREE.ConeGeometry(0.58, 0.55, 9), { y: 1.33 });
  return b.build();
}

/** Gold diggings: a shaft with a wooden frame, a heap of rock, and a trough for washing out the gold. */
export function goldMine(): THREE.Group {
  const b = new ModelBuilder();
  b.cyl(Z.pit, 0.38, 0.38, 0.03, 9, { x: -0.25, z: -0.15 });
  for (const x of [-0.7, 0.2]) b.cyl(C.wood, 0.04, 0.05, 0.95, 5, { x, z: -0.15 });
  b.box(C.woodDark, 1.05, 0.07, 0.07, { x: -0.25, y: 0.92, z: -0.15 });
  b.box(0x5e4630, 0.02, 0.5, 0.02, { x: -0.25, y: 0.42, z: -0.15 }); // the rope
  b.cyl(C.jar, 0.1, 0.08, 0.16, 6, { x: -0.25, y: 0.3, z: -0.15 });
  b.add(Z.graniteDark, wobble(new THREE.ConeGeometry(0.5, 0.45, 7), 0.08, 31), { x: 0.5, y: 0.22, z: -0.45 });
  b.add(Z.granite, wobble(new THREE.ConeGeometry(0.32, 0.3, 6), 0.06, 32), { x: 0.75, y: 0.15, z: 0.15 });
  b.box(C.woodDark, 0.8, 0.12, 0.3, { x: 0.15, z: 0.6 }); // the washing trough
  b.box(0x3d8fb2, 0.7, 0.02, 0.2, { x: 0.15, y: 0.1, z: 0.6 });
  b.ball(Z.gold, 0.06, 0, { x: 0.35, y: 0.14, z: 0.6 });
  b.ball(Z.gold, 0.05, 0, { x: -0.05, y: 0.14, z: 0.58 });
  return b.build({ emissive: { [Z.gold]: 0x6a4a00 } });
}

/** The elders' court: a low stone wall around a shaded meeting place with stools. */
export function eldersCourt(): THREE.Group {
  const b = new ModelBuilder();
  const n = 16;
  for (let i = 0; i < n; i++) {
    if (i === 4) continue; // the way in
    const a = (i / n) * Math.PI * 2;
    b.box(i % 2 ? Z.granite : Z.graniteLight, 0.36, 0.32, 0.18, { x: Math.cos(a) * 0.85, z: Math.sin(a) * 0.85, ry: -a + Math.PI / 2 });
  }
  b.cyl(C.wood, 0.05, 0.06, 1.1, 5);
  b.add(Z.thatch, new THREE.ConeGeometry(0.75, 0.4, 10), { y: 1.25 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    b.cyl(C.woodDark, 0.09, 0.1, 0.18, 6, { x: Math.cos(a) * 0.5, z: Math.sin(a) * 0.5 });
  }
  return b.build();
}

/**
 * The Great Enclosure: a curving wall of granite blocks with no mortar. It
 * rises level by level; when it is finished, the chevron pattern runs along
 * the top and the cone-shaped tower stands inside.
 */
export function greatEnclosure(progress: number, levels: number): THREE.Group {
  const b = new ModelBuilder();
  b.box(0xa8956a, 7.6, 0.05, 7.6); // the trodden ground
  const p = Math.max(0, Math.min(1, progress / levels));
  const wallH = 2.3 * p;
  const rx = 3.5;
  const rz = 3;
  const n = 44;
  if (wallH > 0.02) {
    for (let i = 0; i < n; i++) {
      if (i === 33 || i === 34) continue; // the narrow entrance
      const a0 = (i / n) * Math.PI * 2;
      const a1 = ((i + 1) / n) * Math.PI * 2;
      const x0 = Math.cos(a0) * rx;
      const z0 = Math.sin(a0) * rz;
      const x1 = Math.cos(a1) * rx;
      const z1 = Math.sin(a1) * rz;
      const len = Math.hypot(x1 - x0, z1 - z0) + 0.06;
      const ang = Math.atan2(z1 - z0, x1 - x0);
      // Courses of blocks: the wall is thick at the bottom and narrower at the top.
      const courses = Math.max(1, Math.round(wallH / 0.3));
      for (let c = 0; c < courses; c++) {
        const h = wallH / courses;
        const w = 0.62 - (c / courses) * 0.2;
        b.box((i + c) % 3 === 0 ? Z.graniteLight : (i + c) % 3 === 1 ? Z.granite : Z.graniteDark, len, h * 0.96, w, {
          x: (x0 + x1) / 2,
          y: c * h,
          z: (z0 + z1) / 2,
          ry: -ang,
        });
      }
      if (p >= 1 && i > 6 && i < 22) {
        // The chevron band near the top of the east wall.
        const zig = i % 2 ? 0.25 : -0.25;
        b.box(Z.graniteDark, len * 0.7, 0.08, 0.05, { x: (x0 + x1) / 2 * 1.06, y: wallH - 0.32 + (zig > 0 ? 0.08 : 0), z: (z0 + z1) / 2 * 1.06, ry: -ang, rz: zig });
      }
    }
    // An inner wall makes the narrow passage.
    for (let i = 0; i < 10; i++) {
      const a = 0.4 + (i / 10) * 1.6;
      b.box(Z.granite, 0.62, wallH * 0.85, 0.4, { x: Math.cos(a) * (rx - 0.9), z: Math.sin(a) * (rz - 0.8), ry: -a + Math.PI / 2 });
    }
  }
  // The conical tower, built in the second half.
  const t = Math.max(0, Math.min(1, (p - 0.5) * 2));
  if (t > 0) {
    const h = 2.5 * t;
    b.add(Z.granite, wobble(new THREE.CylinderGeometry(0.62 - 0.3 * t, 0.75, h, 12, Math.max(1, Math.round(h / 0.3))), 0.03, 50), { x: 1.4, y: h / 2, z: 0.6 });
    if (t >= 1) b.add(Z.graniteDark, new THREE.CylinderGeometry(0.5, 0.42, 0.25, 12), { x: 1.4, y: 2.62, z: 0.6 });
  }
  if (p < 1) {
    // Builders' piles of split granite slabs.
    for (let i = 0; i < 5; i++) b.box(i % 2 ? Z.granite : Z.graniteLight, 0.55, 0.12, 0.35, { x: -1.2 + (i % 2) * 0.2, y: i * 0.12, z: 3.6, ry: i * 0.2 });
  }
  return b.build();
}

/** A miombo tree: a short trunk and a wide, flat crown (some with red new leaves). */
export function miomboTree(seed: number): THREE.Group {
  const r = rand(seed);
  return new ModelBuilder()
    .cyl(C.woodDark, 0.06, 0.1, 1, 5, { rz: (r() - 0.5) * 0.3 })
    .add(r() > 0.7 ? Z.miomboRed : Z.miombo, wobble(new THREE.IcosahedronGeometry(0.85, 0), 0.18, seed), { y: 1.25, sy: 0.42 })
    .build();
}

// ── Mali ───────────────────────────────────────────────────────────────────

/** A Sahel house: smooth mud walls, a flat roof with a low wall around it, and wooden poles sticking out. */
export function sahelHouse(seed: number): THREE.Group {
  const r = rand(seed);
  const w = 1.25 + r() * 0.2;
  const h = 0.95 + r() * 0.2;
  const b = new ModelBuilder();
  b.add(Z.mud, wobble(new THREE.BoxGeometry(w, h, 1.1, 2, 2, 2), 0.03, seed), { y: h / 2 });
  b.box(Z.mudDark, w + 0.04, 0.12, 1.14, { y: h }); // the parapet round the roof
  for (const [x, z] of [
    [-w / 2, -0.55],
    [w / 2, -0.55],
    [-w / 2, 0.55],
    [w / 2, 0.55],
  ] as const)
    b.add(Z.mudLight, new THREE.ConeGeometry(0.09, 0.3, 5), { x, y: h + 0.25, z });
  for (let i = 0; i < 3; i++) b.box(C.wood, 0.04, 0.04, 0.22, { x: -w / 2 + 0.3 + i * ((w - 0.6) / 2), y: h * 0.62, z: 0.6 });
  b.box(C.doorway, 0.3, 0.55, 0.04, { z: 0.56, x: -0.15 });
  b.box(C.doorway, 0.14, 0.14, 0.04, { z: 0.56, x: 0.35, y: h * 0.5 });
  return b.build();
}

/** A rice field: a flat plot with low earth banks. Green shoots in the flood, gold at the harvest, bare in the hot season. */
export function riceField(stage: 'none' | 'green' | 'gold', seed: number): THREE.Group {
  const b = new ModelBuilder();
  b.box(stage === 'none' ? 0x8a6a4a : 0x5e4a36, 1.8, 0.05, 1.8);
  for (const z of [-0.88, 0.88]) b.box(0x7a5a3e, 1.8, 0.1, 0.06, { z });
  for (const x of [-0.88, 0.88]) b.box(0x7a5a3e, 0.06, 0.1, 1.8, { x });
  if (stage === 'none') {
    for (let i = 0; i < 4; i++) b.box(0x6e5238, 1.5, 0.01, 0.02, { y: 0.05, z: -0.6 + i * 0.4, ry: 0.1 * i });
    return b.build();
  }
  const r = rand(seed);
  if (stage === 'green') b.box(Z.paddy, 1.7, 0.02, 1.7, { y: 0.06 });
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 6; j++) {
      const x = -0.72 + i * 0.29 + (r() - 0.5) * 0.05;
      const z = -0.72 + j * 0.29 + (r() - 0.5) * 0.05;
      b.add(stage === 'gold' ? Z.riceGold : Z.rice, new THREE.ConeGeometry(0.07, 0.3 + r() * 0.1, 4), { x, y: 0.2, z, ry: r() });
    }
  return b.build();
}

/** A fishing camp: a canoe pulled up on the bank, a rack of fish drying, and a net. */
export function fishingCamp(): THREE.Group {
  const b = new ModelBuilder();
  b.add(Z.canoe, new THREE.CylinderGeometry(0.16, 0.16, 1.6, 6, 1, false, 0, Math.PI), { x: -0.2, y: 0.17, z: 0.55, rz: Math.PI / 2, ry: 0.05, sx: 1, sz: 1.6 });
  b.box(C.woodDark, 0.04, 0.04, 1.2, { x: 0.3, y: 0.05, z: 0.5, ry: 0.4 }); // the paddle
  for (const x of [-0.7, 0.7]) b.cyl(C.wood, 0.03, 0.04, 0.9, 4, { x, z: -0.35 });
  b.box(C.woodDark, 1.5, 0.04, 0.04, { y: 0.85, z: -0.35 });
  for (let i = 0; i < 6; i++) b.add(Z.fish, new THREE.ConeGeometry(0.06, 0.3, 4), { x: -0.55 + i * 0.22, y: 0.66, z: -0.35, rx: Math.PI });
  b.add(0x8a7a5a, wobble(new THREE.IcosahedronGeometry(0.22, 0), 0.06, 4), { x: 0.65, y: 0.1, z: 0.2, sy: 0.5 }); // a pile of net
  b.cyl(0xf3efe6, 0.14, 0.16, 0.18, 6, { x: -0.75, z: 0.05 }); // a basket of salt
  return b.build();
}

/** The copyists' house: a mud building with books, a reading stand and a palm mat. */
export function copyistHouse(): THREE.Group {
  const b = new ModelBuilder();
  b.add(Z.mud, wobble(new THREE.BoxGeometry(1.5, 1, 1.1, 2, 1, 2), 0.03, 23), { y: 0.5 });
  b.box(Z.mudDark, 1.54, 0.12, 1.14, { y: 1 });
  for (const x of [-0.75, 0.75]) b.add(Z.mudLight, new THREE.ConeGeometry(0.1, 0.35, 5), { x, y: 1.28, z: 0.55 });
  b.box(C.doorway, 0.3, 0.55, 0.04, { z: 0.56 });
  b.box(0xc9a25a, 0.7, 0.02, 0.5, { x: 0.35, y: 0.01, z: 0.95 }); // the mat
  b.box(C.wood, 0.25, 0.18, 0.18, { x: 0.25, y: 0.02, z: 0.95, rx: 0.3 }); // a reading stand
  b.box(Z.page, 0.24, 0.02, 0.18, { x: 0.25, y: 0.2, z: 0.95, rx: 0.3 });
  for (let i = 0; i < 4; i++) b.box(i % 2 ? Z.book : Z.bookBlue, 0.26, 0.06, 0.2, { x: -0.45, y: i * 0.06, z: 0.85, ry: i * 0.15 });
  return b.build();
}

/**
 * The great mosque of Djenné, the biggest mud building in the world: a
 * raised platform, thick walls with pillars, and three towers bristling with
 * wooden poles (they hold up the builders when the mud is replastered).
 */
export function djenneMosque(progress: number, levels: number): THREE.Group {
  const b = new ModelBuilder();
  const p = Math.max(0, Math.min(1, progress / levels));
  b.box(Z.mudDark, 7.4, 0.06, 7.4);
  if (p <= 0) return b.build();
  const plinth = Math.min(1, p * 4) * 0.55;
  b.box(Z.mudDark, 6.8, plinth, 5.6);
  const walls = Math.max(0, Math.min(1, (p - 0.2) / 0.45));
  const wh = 1.5 * walls;
  if (walls > 0) {
    b.add(Z.plaster, wobble(new THREE.BoxGeometry(6, wh, 4.8, 4, 1, 4), 0.04, 61), { y: plinth + wh / 2 });
    // Pillars along the front wall, each with a pointed top.
    for (let i = 0; i < 9; i++) {
      const x = -2.8 + i * 0.7;
      b.box(Z.mud, 0.28, wh + (walls >= 1 ? 0.25 : 0), 0.22, { x, y: plinth, z: 2.45 });
      if (walls >= 1) b.add(Z.mudLight, new THREE.ConeGeometry(0.15, 0.35, 4), { x, y: plinth + wh + 0.42, z: 2.45, ry: Math.PI / 4 });
    }
    b.box(C.doorway, 0.5, Math.min(0.9, wh), 0.04, { x: -2.2, y: plinth, z: 2.42 });
    b.box(C.doorway, 0.5, Math.min(0.9, wh), 0.04, { x: 2.2, y: plinth, z: 2.42 });
  }
  // The three towers on the front (east) wall, built last.
  const towers = Math.max(0, Math.min(1, (p - 0.6) / 0.4));
  if (towers > 0)
    for (const [x, s] of [
      [-1.6, 0.85],
      [0, 1],
      [1.6, 0.85],
    ] as const) {
      const h = 2.4 * s * towers;
      b.add(Z.plaster, wobble(new THREE.CylinderGeometry(0.45 * s, 0.7 * s, h, 4), 0.03, 70 + x), { x, y: plinth + wh + h / 2 - 0.05, z: 2.1, ry: Math.PI / 4 });
      // Wooden poles (toron) sticking out in rows.
      for (let row = 1; row < h / 0.45; row++)
        for (const dx of [-0.22, 0.22]) b.box(C.wood, 0.05, 0.05, 0.3, { x: x + dx * s, y: plinth + wh + row * 0.45, z: 2.1 + 0.55 * s * (1 - (row * 0.45) / (h + 0.4)) });
      if (towers >= 1) b.ball(Z.egg, 0.13 * s, 0, { x, y: plinth + wh + h + 0.12, z: 2.1, sy: 1.3 });
    }
  return b.build();
}

/** A Sahel tree: a thorny acacia with a flat top. */
export function sahelTree(seed: number): THREE.Group {
  const r = rand(seed);
  return new ModelBuilder()
    .cyl(C.woodDark, 0.05, 0.08, 1.1, 5, { rz: (r() - 0.5) * 0.3 })
    .add(r() > 0.5 ? C.acacia : 0x7f8f3a, wobble(new THREE.IcosahedronGeometry(0.7, 0), 0.15, seed), { y: 1.25, sy: 0.32 })
    .build();
}

// ── The Dogon ──────────────────────────────────────────────────────────────

/** A Dogon house: a small, square house of stone and mud with a flat roof. */
export function dogonHouse(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  const w = 1 + r() * 0.2;
  b.add(Z.sandstone, wobble(new THREE.BoxGeometry(w, 0.85, 0.95, 2, 1, 2), 0.04, seed), { y: 0.42 });
  b.box(Z.sandstoneDark, w + 0.06, 0.08, 1.01, { y: 0.85 });
  b.box(C.doorway, 0.26, 0.5, 0.04, { z: 0.49, x: -0.15 });
  // A little granary beside the house.
  b.add(Z.mud, wobble(new THREE.BoxGeometry(0.42, 0.7, 0.42, 1, 1, 1), 0.02, seed + 1), { x: 0.75, y: 0.35, z: -0.25 });
  b.add(Z.stalk, new THREE.ConeGeometry(0.36, 0.5, 4), { x: 0.75, y: 0.95, z: -0.25, ry: Math.PI / 4 });
  return b.build();
}

/** A Dogon granary: a tall square tower of mud with a pointed straw hat. */
export function dogonGranary(seed: number): THREE.Group {
  const b = new ModelBuilder();
  for (const [x, z, s] of [
    [-0.35, -0.2, 1],
    [0.4, 0.25, 0.85],
  ] as const) {
    b.box(Z.sandstoneDark, 0.7 * s, 0.15, 0.7 * s, { x, z });
    b.add(Z.mud, wobble(new THREE.BoxGeometry(0.6 * s, 1.15 * s, 0.6 * s, 1, 2, 1), 0.03, seed + x), { x, y: 0.15 + 0.575 * s, z });
    b.box(C.doorway, 0.18 * s, 0.2 * s, 0.03, { x, y: 0.65 * s, z: z + 0.31 * s });
    b.add(Z.stalk, new THREE.ConeGeometry(0.55 * s, 0.75 * s, 4), { x, y: 0.15 + 1.15 * s + 0.36 * s, z, ry: Math.PI / 4 });
  }
  return b.build();
}

/** A millet field: tall stalks with long, candle-shaped heads of grain at the harvest. */
export function milletField(stage: 'none' | 'green' | 'gold', seed: number): THREE.Group {
  const b = new ModelBuilder();
  b.box(0xb8905a, 1.8, 0.05, 1.8);
  if (stage === 'none') {
    for (let i = 0; i < 5; i++) b.add(0x9a7a4a, new THREE.ConeGeometry(0.06, 0.1, 4), { x: -0.7 + i * 0.35, y: 0.08, z: (i % 2) * 0.4 - 0.2 });
    return b.build();
  }
  const r = rand(seed);
  for (let i = 0; i < 24; i++) {
    const x = (r() - 0.5) * 1.5;
    const z = (Math.floor(r() * 5) / 4 - 0.5) * 1.4;
    const h = 0.5 + r() * 0.25;
    b.cyl(Z.milletLeaf, 0.02, 0.025, h, 4, { x, z });
    if (stage === 'gold') b.cyl(Z.millet, 0.045, 0.045, 0.22, 5, { x, y: h, z });
    else b.add(Z.milletLeaf, new THREE.ConeGeometry(0.07, 0.28, 3), { x: x + 0.07, y: h * 0.6, z, rz: -0.8 });
  }
  return b.build();
}

/** A rock pool on the plateau: a hollow in the rock with a low wall of stones. */
export function rockPool(level: number): THREE.Group {
  const g = new THREE.Group();
  const b = new ModelBuilder();
  const n = 14;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    b.add(i % 2 ? Z.sandstone : Z.sandstoneDark, wobble(new THREE.BoxGeometry(0.42, 0.24, 0.25), 0.05, i + 3), { x: Math.cos(a) * 0.8, y: 0.1, z: Math.sin(a) * 0.7, ry: -a });
  }
  b.cyl(0x6a4a34, 0.75, 0.75, 0.02, 12, { y: -0.1, sz: 0.88 });
  g.add(b.build());
  const water = new ModelBuilder().cyl(0x3d8fb2, 0.72, 0.72, 0.03, 12, { y: -0.08 + level * 0.25, sz: 0.88 }).build({ shadows: false });
  water.name = 'water';
  g.add(water);
  return g;
}

/**
 * The great work of the Dogon chapter: a row of granaries by the cliff,
 * then the togu na, the village meeting shelter, with its thick roof of
 * millet stalks laid in layers on stone pillars.
 */
export function toguNa(progress: number, levels: number): THREE.Group {
  const b = new ModelBuilder();
  const p = Math.max(0, Math.min(1, progress / levels));
  b.box(0xb8905a, 7.6, 0.05, 7.6);
  const extra: THREE.Object3D[] = [];
  // First half: four granaries along the back.
  const g = Math.min(1, p * 2);
  for (let i = 0; i < 4; i++) {
    const t = Math.max(0, Math.min(1, g * 4 - i));
    if (t <= 0) continue;
    const gr = dogonGranary(80 + i);
    gr.position.set(-2.8 + i * 1.85, 0, -2.6);
    gr.scale.set(1, t, 1);
    extra.push(gr);
  }
  // Second half: the togu na.
  const t = Math.max(0, Math.min(1, (p - 0.5) * 2));
  if (t > 0) {
    const pillars: Array<[number, number]> = [];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) pillars.push([-1.2 + i * 1.2, 0.2 + j * 1.1]);
    const ph = 0.95 * Math.min(1, t * 2);
    for (const [x, z] of pillars) b.add(Z.sandstone, wobble(new THREE.CylinderGeometry(0.2, 0.24, ph, 6), 0.04, x * 3 + z), { x, y: ph / 2, z });
    const layers = Math.floor(Math.max(0, t - 0.5) * 2 * 8);
    for (let l = 0; l < layers; l++) b.box(l % 2 ? Z.stalk : Z.stalkDark, 3.4 - l * 0.08, 0.1, 3 - l * 0.08, { y: 0.95 + l * 0.1, z: 1.3 });
    if (t >= 1) b.box(Z.stalk, 3.6, 0.04, 3.2, { y: 0.95 + layers * 0.1, z: 1.3 }); // loose stalks on top
  }
  const out = b.build();
  for (const o of extra) out.add(o);
  return out;
}

/** A baobab: a huge, thick trunk with short branches and a small crown. */
export function baobab(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder().add(Z.baobab, wobble(new THREE.CylinderGeometry(0.28, 0.42, 1.3, 7), 0.06, seed), { y: 0.65 });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + r();
    b.cyl(Z.baobab, 0.05, 0.08, 0.5, 4, { x: Math.cos(a) * 0.2, y: 1.2, z: Math.sin(a) * 0.2, rx: Math.sin(a) * 0.6, rz: -Math.cos(a) * 0.6 });
  }
  b.add(Z.baobabLeaf, wobble(new THREE.IcosahedronGeometry(0.6, 0), 0.15, seed), { y: 1.75, sy: 0.45 });
  return b.build();
}

export const PART2_COLORS = Z;
