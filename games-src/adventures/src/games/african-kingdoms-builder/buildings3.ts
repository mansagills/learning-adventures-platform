import * as THREE from 'three';
import { ModelBuilder, rand, wobble } from '../../kit/world/lowpoly/shapes';
import { C } from './models';

/**
 * Low-poly models for the part-3 chapters (the Zulu Kingdom and the Maasai),
 * built in code like the others. One grid cell is 2 units across, and every
 * model stands on y = 0.
 */

const Q = {
  grass: 0xc9a25a,
  grassDark: 0xa8823f,
  grassGreen: 0x9aa24e,
  post: 0x6a4a30,
  postDark: 0x4e3622,
  earth: 0x8a6a48,
  earthDark: 0x6a4e34,
  lid: 0x8f8a80,
  white: 0xece6da,
  brown: 0x8a5a3a,
  black: 0x2f2a26,
  red: 0xc8372d,
  blue: 0x2f6fb0,
  yellow: 0xe2b23c,
  green: 0x3f8f5a,
  bead: 0xf3efe6,
  thorn: 0x6a5a3a,
  thornDark: 0x52462e,
  dung: 0x8a7458,
  dungDark: 0x6f5c46,
  sand: 0xd6b98a,
  water: 0x3d8fb2,
  acacia: 0x7a8a3a,
  tuft: 0xb9b05a,
  tuftDry: 0xc9b170,
};

/** A cow (white, brown or black) for the kraals. */
function cow(color: number, seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  b.box(color, 0.5, 0.28, 0.26, { y: 0.26 });
  b.box(color, 0.11, 0.11, 0.18, { x: -0.05, y: 0.54 });
  b.box(color, 0.18, 0.17, 0.15, { x: 0.33, y: 0.4 });
  b.add(0xe6dccb, new THREE.ConeGeometry(0.022, 0.24, 4), { x: 0.33, y: 0.58, z: 0.08, rx: 0.5 });
  b.add(0xe6dccb, new THREE.ConeGeometry(0.022, 0.24, 4), { x: 0.33, y: 0.58, z: -0.08, rx: -0.5 });
  for (const [x, z] of [
    [-0.18, -0.09],
    [-0.18, 0.09],
    [0.18, -0.09],
    [0.18, 0.09],
  ] as const)
    b.box(0x3a2e24, 0.05, 0.26, 0.05, { x, z });
  const g = b.build();
  g.rotation.y = r() * 6;
  return g;
}

function ring(b: ModelBuilder, color: number, radius: number, n: number, h: number, w: number, gap = -1): void {
  for (let i = 0; i < n; i++) {
    if (i === gap || i === gap + 1) continue;
    const a = (i / n) * Math.PI * 2;
    b.cyl(color, w * 0.8, w, h * (0.85 + ((i * 7) % 5) * 0.04), 4, { x: Math.cos(a) * radius, z: Math.sin(a) * radius });
  }
}

// ── The Zulu Kingdom ───────────────────────────────────────────────────────

/** A beehive house (iqhugwane): a dome of bent sticks thatched with grass, with a low door. */
export function beehiveHouse(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  b.cyl(Q.earthDark, 0.82, 0.86, 0.06, 12);
  b.add(r() > 0.5 ? Q.grass : Q.grassDark, wobble(new THREE.SphereGeometry(0.78, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0.04, seed), { sy: 1.25 });
  // Rope bands holding the thatch down.
  for (const y of [0.35, 0.7]) b.add(Q.grassDark, new THREE.TorusGeometry(0.78 * Math.cos(Math.asin(y / 0.98)), 0.025, 3, 16), { y, rx: Math.PI / 2 });
  b.box(C.doorway, 0.3, 0.32, 0.12, { z: 0.72 });
  b.add(Q.grassDark, new THREE.ConeGeometry(0.08, 0.16, 5), { y: 1.02 });
  return b.build();
}

/** A Zulu cattle kraal (isibaya): a round fence of tall posts with cattle inside. */
export function zuluKraal(seed: number): THREE.Group {
  const b = new ModelBuilder();
  b.cyl(Q.earth, 0.9, 0.9, 0.03, 14);
  ring(b, Q.post, 0.9, 26, 0.6, 0.05, 6);
  b.add(Q.postDark, new THREE.TorusGeometry(0.9, 0.025, 3, 20), { y: 0.45, rx: Math.PI / 2 });
  const g = b.build();
  const colors = [Q.white, Q.brown, Q.black];
  for (let i = 0; i < 3; i++) {
    const c = cow(colors[(seed + i) % 3], seed + i);
    c.position.set(-0.3 + i * 0.3, 0, (i % 2 ? 0.2 : -0.2));
    g.add(c);
  }
  return g;
}

/** A grain pit: a small round opening in the kraal floor, sealed with a flat stone and earth. */
export function grainPit(seed: number): THREE.Group {
  const b = new ModelBuilder();
  b.cyl(Q.earth, 0.75, 0.8, 0.05, 12);
  b.cyl(Q.earthDark, 0.42, 0.48, 0.1, 10, { y: 0.03 });
  b.add(Q.lid, wobble(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 8), 0.03, seed), { y: 0.16 });
  // A short arc of fence: the pit is inside the cattle kraal.
  for (let i = 0; i < 7; i++) {
    const a = -0.9 + i * 0.3;
    b.cyl(Q.post, 0.04, 0.05, 0.55, 4, { x: Math.cos(a) * 0.85, z: Math.sin(a) * 0.85 - 0.1 });
  }
  // Sacks of sorghum waiting to go in.
  b.add(0xb88a5a, wobble(new THREE.IcosahedronGeometry(0.18, 0), 0.05, seed), { x: -0.45, y: 0.15, z: 0.35, sy: 0.8 });
  b.add(0x9a4a2c, wobble(new THREE.IcosahedronGeometry(0.15, 0), 0.05, seed + 1), { x: 0.5, y: 0.13, z: 0.4, sy: 0.8 });
  return b.build();
}

/** A beadwork hut: a small beehive house with strings of bright beads drying outside. */
export function beadworkHut(seed: number): THREE.Group {
  const g = beehiveHouse(seed);
  g.scale.setScalar(0.8);
  const out = new THREE.Group();
  g.position.set(-0.2, 0, -0.2);
  out.add(g);
  const b = new ModelBuilder();
  b.cyl(C.wood, 0.03, 0.03, 0.8, 4, { x: 0.25, z: 0.55 });
  b.cyl(C.wood, 0.03, 0.03, 0.8, 4, { x: 0.85, z: 0.55 });
  b.box(C.woodDark, 0.66, 0.03, 0.03, { x: 0.55, y: 0.78, z: 0.55 });
  const colors = [Q.red, Q.blue, Q.yellow, Q.green, Q.bead, Q.black];
  for (let i = 0; i < 6; i++) b.box(colors[i], 0.05, 0.45, 0.05, { x: 0.3 + i * 0.1, y: 0.32, z: 0.55 });
  b.box(0xb88a5a, 0.6, 0.02, 0.4, { x: 0.4, z: 0.15 }); // a mat
  for (let i = 0; i < 5; i++) b.ball(colors[i], 0.05, 0, { x: 0.2 + i * 0.1, y: 0.05, z: 0.15 });
  out.add(b.build());
  return out;
}

/** The praise poets' circle: a ring of seats around a tree, where young people learn the poems by heart. */
export function poetsCircle(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  b.cyl(Q.earth, 0.95, 0.95, 0.04, 14);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b.cyl(i % 2 ? C.wood : C.woodDark, 0.1, 0.12, 0.16, 6, { x: Math.cos(a) * 0.7, z: Math.sin(a) * 0.7 });
  }
  b.cyl(C.woodDark, 0.07, 0.1, 0.9, 5, { x: 0, z: 0 });
  b.add(0x5a7a3a, wobble(new THREE.IcosahedronGeometry(0.55, 0), 0.12, seed), { y: 1.1, sy: 0.55 });
  // A cowhide shield and a stick leaning on the tree: the poet's place.
  b.add(r() > 0.5 ? Q.white : Q.brown, new THREE.CylinderGeometry(0.16, 0.16, 0.03, 8), { x: 0.12, y: 0.32, z: 0.08, sz: 1.7, rz: Math.PI / 2 - 0.2 });
  b.box(Q.black, 0.03, 0.04, 0.5, { x: 0.14, y: 0.32, z: 0.08, rz: -0.2 });
  return b.build();
}

/** A Zulu water point: a worn path down to the river and clay pots waiting to be filled. */
export function waterPots(): THREE.Group {
  const b = new ModelBuilder();
  b.box(Q.earth, 1.4, 0.04, 0.6, { z: 0.2 });
  for (const [x, z, s] of [
    [-0.3, 0.1, 1],
    [0.05, 0.3, 0.8],
    [0.35, 0.05, 0.9],
  ] as const) {
    b.add(0x9a4a2c, new THREE.SphereGeometry(0.2 * s, 8, 5), { x, y: 0.2 * s, z, sy: 0.9 });
    b.cyl(0x7a3a22, 0.07 * s, 0.09 * s, 0.08 * s, 8, { x, y: 0.36 * s, z });
  }
  b.box(Q.lid, 0.4, 0.1, 0.3, { x: 0.2, z: -0.4 });
  return b.build();
}

/** The royal homestead (an ikhanda like uMgungundlovu): rings of houses around a great cattle kraal. */
export function royalHomestead(progress: number, levels: number): THREE.Group {
  const p = Math.max(0, Math.min(1, progress / levels));
  const b = new ModelBuilder();
  b.box(0x9a8a58, 7.8, 0.05, 7.8);
  const out = new THREE.Group();
  // First the outer fence, then the great kraal, then the rings of houses fill in.
  const fence = Math.min(1, p * 3);
  const nf = 60;
  for (let i = 0; i < Math.round(nf * fence); i++) {
    if (i === 14 || i === 15) continue; // the main gate faces down the slope
    const a = (i / nf) * Math.PI * 2;
    b.cyl(Q.post, 0.04, 0.05, 0.5, 4, { x: Math.cos(a) * 3.7, z: Math.sin(a) * 3.5 });
  }
  const kraal = Math.max(0, Math.min(1, p * 3 - 0.6));
  if (kraal > 0) {
    const nk = 34;
    for (let i = 0; i < Math.round(nk * kraal); i++) {
      const a = (i / nk) * Math.PI * 2;
      b.cyl(Q.postDark, 0.04, 0.05, 0.6, 4, { x: Math.cos(a) * 1.5, z: Math.sin(a) * 1.4 });
    }
  }
  out.add(b.build());
  if (kraal >= 1) {
    const colors = [Q.white, Q.brown, Q.black, Q.white, Q.brown];
    for (let i = 0; i < 5; i++) {
      const c = cow(colors[i], 70 + i);
      c.position.set(-0.8 + i * 0.4, 0, (i % 2 ? 0.4 : -0.3));
      out.add(c);
    }
  }
  // Houses in two rings between the kraal and the fence; the king's house sits at the top.
  const spots: Array<[number, number]> = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + 0.17;
    if (Math.abs(Math.sin(a) - 1) < 0.02) continue;
    spots.push([Math.cos(a) * 3.05, Math.sin(a) * 2.85]);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    spots.push([Math.cos(a) * 2.3, Math.sin(a) * 2.15]);
  }
  const shown = Math.round(spots.length * Math.max(0, Math.min(1, (p - 0.3) / 0.7)));
  for (let i = 0; i < shown; i++) {
    const h = beehiveHouse(90 + i);
    h.scale.setScalar(0.42);
    h.position.set(spots[i][0], 0, spots[i][1]);
    h.rotation.y = Math.atan2(spots[i][0], spots[i][1]) + Math.PI;
    out.add(h);
  }
  if (p >= 1) {
    const king = beehiveHouse(5);
    king.scale.setScalar(0.75);
    king.position.set(0, 0, -3.1);
    out.add(king);
  }
  return out;
}

/** A broad-leaved tree for the Zulu woods. */
export function zuluTree(seed: number): THREE.Group {
  const r = rand(seed);
  return new ModelBuilder()
    .cyl(C.woodDark, 0.06, 0.1, 0.9, 5, { rz: (r() - 0.5) * 0.3 })
    .add(r() > 0.5 ? 0x4f7a36 : 0x5f8a3e, wobble(new THREE.IcosahedronGeometry(0.75, 0), 0.16, seed), { y: 1.25, sy: 0.75 })
    .build();
}

// ── The Maasai ─────────────────────────────────────────────────────────────

/** An enkaji house: low and long, with rounded corners, plastered with mud and cow dung. */
export function enkajiHouse(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  b.add(r() > 0.5 ? Q.dung : Q.dungDark, wobble(new THREE.CapsuleGeometry(0.42, 0.7, 3, 8), 0.04, seed), { y: 0.25, rz: Math.PI / 2, sy: 1, sz: 1.1 });
  b.box(Q.dung, 1.15, 0.25, 0.85, { y: 0 });
  b.box(C.doorway, 0.22, 0.32, 0.06, { x: 0.35, z: 0.45 });
  b.box(Q.thorn, 0.5, 0.04, 0.04, { x: -0.2, y: 0.72, ry: 0.2 }); // sticks on the roof
  return b.build();
}

/** A Maasai cattle kraal: a ring fence of thorny acacia branches, with the herd inside. */
export function thornKraal(seed: number, grass: number): THREE.Group {
  const b = new ModelBuilder();
  b.cyl(grass > 0.3 ? Q.grassGreen : Q.sand, 0.92, 0.92, 0.03, 14);
  const n = 18;
  for (let i = 0; i < n; i++) {
    if (i === 4) continue; // the gate
    const a = (i / n) * Math.PI * 2;
    b.add(i % 2 ? Q.thorn : Q.thornDark, wobble(new THREE.IcosahedronGeometry(0.22, 0), 0.1, seed + i), { x: Math.cos(a) * 0.85, y: 0.2, z: Math.sin(a) * 0.85, sy: 0.9 });
  }
  const g = b.build();
  const colors = [Q.brown, Q.white, Q.black, Q.brown];
  for (let i = 0; i < 4; i++) {
    const c = cow(colors[(seed + i) % 4], seed + i);
    c.position.set(-0.35 + (i % 2) * 0.5, 0, -0.25 + Math.floor(i / 2) * 0.45);
    g.add(c);
  }
  return g;
}

/** A dry-season camp: a simple shelter of branches out on the far grazing land, with a few cattle. */
export function dryCamp(seed: number): THREE.Group {
  const b = new ModelBuilder();
  b.box(Q.tuftDry, 1.6, 0.03, 1.6);
  for (let i = 0; i < 6; i++) b.cyl(Q.thorn, 0.025, 0.035, 0.8, 4, { x: -0.4 + (i % 3) * 0.2, z: -0.3 + Math.floor(i / 3) * 0.35, rz: i % 2 ? 0.5 : -0.5 });
  b.box(Q.grassDark, 0.8, 0.05, 0.6, { x: -0.2, y: 0.6, z: -0.12 });
  b.cyl(C.woodDark, 0.12, 0.14, 0.06, 6, { x: 0.45, z: -0.45 }); // a fire
  b.add(0xff8a3a, new THREE.ConeGeometry(0.07, 0.16, 5), { x: 0.45, y: 0.12, z: -0.45 });
  const g = b.build();
  const c = cow(Q.brown, seed);
  c.position.set(0.4, 0, 0.4);
  const c2 = cow(Q.white, seed + 1);
  c2.position.set(-0.4, 0, 0.5);
  g.add(c, c2);
  return g;
}

/** A water hole dug into the sandy riverbed. */
export function waterHole(level: number): THREE.Group {
  const b = new ModelBuilder();
  b.cyl(Q.sand, 0.8, 0.85, 0.06, 10);
  b.cyl(0x8a7458, 0.42, 0.36, 0.06, 10, { y: 0.02 });
  b.cyl(Q.water, 0.34, 0.34, 0.02, 10, { y: 0.04 + 0.02 * level });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.add(0xb8a070, wobble(new THREE.IcosahedronGeometry(0.12, 0), 0.04, i), { x: Math.cos(a) * 0.55, y: 0.07, z: Math.sin(a) * 0.55, sy: 0.6 });
  }
  b.add(0xc9a25a, new THREE.SphereGeometry(0.12, 6, 4), { x: 0.6, y: 0.12, z: 0.5 }); // a gourd
  return b.build();
}

/** Branch gatherers: a pile of dry branches and thorn bundles. */
export function branchPile(): THREE.Group {
  const b = new ModelBuilder();
  for (let i = 0; i < 7; i++) b.cyl(i % 2 ? Q.thorn : C.woodDark, 0.04, 0.05, 1.1, 4, { x: -0.2 + (i % 3) * 0.12, y: 0.06 + Math.floor(i / 3) * 0.08, z: -0.2 + i * 0.05, rx: Math.PI / 2, rz: (i - 3) * 0.15 });
  b.add(Q.thornDark, wobble(new THREE.IcosahedronGeometry(0.3, 0), 0.12, 4), { x: 0.5, y: 0.22, z: 0.35 });
  return b.build();
}

/** Beadwork: a mat with bright collars laid out, under a shade of branches. */
export function maasaiBeadwork(): THREE.Group {
  const b = new ModelBuilder();
  b.box(0xb88a5a, 1.2, 0.03, 0.9);
  for (const [x, z] of [
    [-0.55, -0.4],
    [0.55, -0.4],
    [-0.55, 0.4],
    [0.55, 0.4],
  ] as const)
    b.cyl(Q.thorn, 0.03, 0.03, 0.9, 4, { x, z });
  b.box(Q.grassDark, 1.3, 0.05, 1, { y: 0.9 });
  const colors = [Q.red, Q.blue, Q.yellow, Q.green, Q.bead];
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < colors.length; j++) b.add(colors[j], new THREE.TorusGeometry(0.18 - j * 0.025, 0.018, 3, 14), { x: -0.35 + i * 0.35, y: 0.05, z: 0, rx: Math.PI / 2 });
  return b.build();
}

/** The great enkang: a big ring of enkaji houses inside a thorn fence, with the cattle in the middle. */
export function greatEnkang(progress: number, levels: number): THREE.Group {
  const p = Math.max(0, Math.min(1, progress / levels));
  const b = new ModelBuilder();
  b.box(0xb5a870, 7.8, 0.05, 7.8);
  const out = new THREE.Group();
  const nf = 40;
  const fence = Math.min(1, p * 2.5);
  for (let i = 0; i < Math.round(nf * fence); i++) {
    if (i % 10 === 3) continue; // gates, one for each family's herd
    const a = (i / nf) * Math.PI * 2;
    b.add(i % 2 ? Q.thorn : Q.thornDark, wobble(new THREE.IcosahedronGeometry(0.32, 0), 0.12, i), { x: Math.cos(a) * 3.6, y: 0.25, z: Math.sin(a) * 3.6, sy: 0.85 });
  }
  out.add(b.build());
  const houses = Math.round(14 * Math.max(0, Math.min(1, (p - 0.25) / 0.6)));
  for (let i = 0; i < houses; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2;
    const h = enkajiHouse(40 + i);
    h.scale.setScalar(0.65);
    h.position.set(Math.cos(a) * 2.75, 0, Math.sin(a) * 2.75);
    h.rotation.y = -a + Math.PI / 2;
    out.add(h);
  }
  if (p >= 0.85) {
    const colors = [Q.brown, Q.white, Q.black, Q.brown, Q.white, Q.black];
    for (let i = 0; i < 6; i++) {
      const c = cow(colors[i], 60 + i);
      c.position.set(-1 + (i % 3) * 0.9, 0, -0.5 + Math.floor(i / 3) * 0.9);
      out.add(c);
    }
  }
  return out;
}

/** A flat-topped acacia tree. */
export function acaciaTree(seed: number): THREE.Group {
  const r = rand(seed);
  return new ModelBuilder()
    .cyl(C.woodDark, 0.06, 0.1, 1.5, 5, { rz: (r() - 0.5) * 0.25 })
    .add(Q.acacia, wobble(new THREE.IcosahedronGeometry(1.1, 0), 0.2, seed), { y: 1.75, sy: 0.22 })
    .build();
}

/** A tuft of long grass (the Maasai chapter's "woods": the grass the herds eat). */
export function grassTuft(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + r();
    b.add(i % 2 ? Q.tuft : Q.grassGreen, new THREE.ConeGeometry(0.07, 0.5 + r() * 0.2, 4), { x: Math.cos(a) * 0.12, y: 0.25, z: Math.sin(a) * 0.12, rx: Math.sin(a) * 0.3, rz: -Math.cos(a) * 0.3 });
  }
  return b.build();
}

export const PART3_COLORS = Q;
