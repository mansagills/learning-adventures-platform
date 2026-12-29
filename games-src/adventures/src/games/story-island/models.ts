import * as THREE from 'three';
import { ModelBuilder, mat, rand, wobble } from '../../kit/world/lowpoly/shapes';
import type { Look } from './progress';

/**
 * Low-poly models for Story Island, all built in code: the people, Gully
 * the pelican, the houses, the dock, the lighthouse and the little things
 * that make the village feel lived in. Nothing is copied from anywhere.
 */

export const C = {
  sand: 0xf0dcae,
  wetSand: 0xd8c08e,
  grass: 0x8fc26a,
  grassDark: 0x6fa452,
  seaFloor: 0x4fa7a8,
  plank: 0xb58250,
  plankDark: 0x8a5d36,
  post: 0x7a5232,
  white: 0xfbf6ea,
  cream: 0xf6ecd2,
  coral: 0xe77b62,
  mint: 0x8fd3b6,
  butter: 0xf6d77a,
  sky: 0x8cc6e8,
  roofRed: 0xc8553d,
  roofBlue: 0x3f7fb0,
  roofTeal: 0x2f9c8f,
  stripe: 0xfaf0dc,
  ink: 0x22201c,
  hair: 0x1f1612,
  grey: 0xb9b2a6,
  stone: 0x9a948a,
  leaf: 0x4f9a46,
  leafLight: 0x74b85a,
  trunk: 0x8a6440,
  palmLeaf: 0x3f9148,
  pelican: 0xf4f1ea,
  beak: 0xf2a540,
  pouch: 0xf5c56a,
  bag: 0x3f6fa8,
  flame: 0xffb347,
  glow: 0xffe9a8,
  red: 0xd9534f,
  yellow: 0xf2c14e,
  pink: 0xf29bb5,
  purple: 0x8f6ac9,
  paper: 0xfffaf0,
};

function shadowed<T extends THREE.Object3D>(g: T): T {
  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}

// ── People ────────────────────────────────────────────────────────────────

export interface Person {
  group: THREE.Group;
  body: THREE.Object3D;
  legs: [THREE.Object3D, THREE.Object3D];
  arms: [THREE.Object3D, THREE.Object3D];
}

export interface PersonLook {
  skin: number;
  top: number;
  bottom: number;
  hair: 'short' | 'puffs' | 'bun' | 'cap' | 'grey' | 'bald';
  hairColor?: number;
  capColor?: number;
  dress?: boolean;
  apron?: boolean;
  /** A wrap on the head (Nana Ife's gele). */
  wrap?: number;
  scale?: number;
}

function limb(color: number, w: number, hgt: number, d: number, extra?: (b: ModelBuilder) => void): THREE.Group {
  const b = new ModelBuilder().box(color, w, hgt, d, { y: -hgt });
  extra?.(b);
  return b.build();
}

/** A friendly, chunky person about 1.25 units tall, with swinging arms and legs. */
export function person(look: PersonLook): Person {
  const group = new THREE.Group();
  const b = new ModelBuilder();
  const s = look.skin;
  if (look.dress) b.cyl(look.top, 0.17, 0.28, 0.66, 8, { y: 0.08 });
  else {
    b.cyl(look.top, 0.18, 0.22, 0.38, 8, { y: 0.36 });
    b.cyl(look.bottom, 0.22, 0.23, 0.12, 8, { y: 0.28 });
  }
  if (look.apron) b.box(C.white, 0.3, 0.42, 0.04, { y: 0.24, z: 0.19 });
  b.cyl(s, 0.05, 0.06, 0.08, 6, { y: 0.74 });
  b.add(s, wobble(new THREE.IcosahedronGeometry(0.16, 1), 0.015, 3), { y: 0.93 });
  b.box(C.ink, 0.035, 0.045, 0.02, { x: -0.058, y: 0.94, z: 0.15 }).box(C.ink, 0.035, 0.045, 0.02, { x: 0.058, y: 0.94, z: 0.15 });
  b.box(0xd9846b, 0.06, 0.018, 0.02, { y: 0.87, z: 0.152 }); // a smile
  const hc = look.hairColor ?? C.hair;
  const cap = new THREE.SphereGeometry(0.168, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2.2);
  if (look.hair !== 'bald') b.add(look.hair === 'grey' ? C.grey : hc, cap, { y: 0.94, rx: -0.12 });
  if (look.hair === 'puffs') b.ball(hc, 0.085, 0, { x: -0.15, y: 1.06 }).ball(hc, 0.085, 0, { x: 0.15, y: 1.06 });
  if (look.hair === 'bun') b.ball(hc, 0.09, 0, { y: 1.1, z: -0.05 });
  if (look.hair === 'cap') b.add(look.capColor ?? C.red, new THREE.SphereGeometry(0.175, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2), { y: 0.98 }).box(look.capColor ?? C.red, 0.2, 0.025, 0.16, { y: 0.99, z: 0.15 });
  if (look.wrap) b.cyl(look.wrap, 0.17, 0.17, 0.13, 9, { y: 0.98 }).cyl(look.wrap, 0.2, 0.17, 0.12, 9, { y: 1.08, rx: -0.15 }).box(look.wrap, 0.16, 0.12, 0.05, { y: 1.08, z: -0.16, rz: 0.5 });
  const body = b.build();
  group.add(body);
  const legColor = look.dress ? s : look.bottom;
  const shoe = 0x4a3426;
  const legL = limb(legColor, 0.09, 0.3, 0.1, (l) => l.box(shoe, 0.11, 0.05, 0.15, { y: -0.34, z: 0.02 }));
  const legR = limb(legColor, 0.09, 0.3, 0.1, (l) => l.box(shoe, 0.11, 0.05, 0.15, { y: -0.34, z: 0.02 }));
  legL.position.set(-0.08, 0.34, 0);
  legR.position.set(0.08, 0.34, 0);
  const armL = limb(look.top, 0.08, 0.3, 0.09, (l) => l.ball(s, 0.05, 0, { y: -0.33 }));
  const armR = limb(look.top, 0.08, 0.3, 0.09, (l) => l.ball(s, 0.05, 0, { y: -0.33 }));
  armL.position.set(-0.24, 0.7, 0);
  armR.position.set(0.24, 0.7, 0);
  group.add(legL, legR, armL, armR);
  group.scale.setScalar(look.scale ?? 1);
  shadowed(group);
  return { group, body, legs: [legL, legR], arms: [armL, armR] };
}

export function walkPose(p: Person, phase: number, moving: boolean, t: number): void {
  const swing = moving ? Math.sin(phase) * 0.55 : 0;
  p.legs[0].rotation.x = swing;
  p.legs[1].rotation.x = -swing;
  p.arms[0].rotation.x = -swing * 0.8;
  p.arms[1].rotation.x = swing * 0.8;
  p.body.position.y = moving ? Math.abs(Math.cos(phase)) * 0.035 : Math.sin(t * 2) * 0.006;
}

export function player(look: Look): Person {
  return person({ skin: look.skin, top: look.shirt, bottom: 0x3b5273, hair: look.hair === 'cap' ? 'cap' : look.hair, capColor: 0xf2c14e });
}

export const nana = (): Person => person({ skin: 0x6b4128, top: 0x8f4fb0, bottom: 0x8f4fb0, hair: 'grey', dress: true, wrap: 0xf2b43c });
export const tomas = (): Person => person({ skin: 0xc48a5e, top: 0xf6ecd2, bottom: 0x5b4636, hair: 'short', apron: true, hairColor: 0x2b1d14 });
export const mele = (): Person => person({ skin: 0x9a6440, top: 0x2f9c8f, bottom: 0x2b4a63, hair: 'bun', hairColor: 0x1a120d });

// ── Gully the pelican ─────────────────────────────────────────────────────

export interface Bird {
  group: THREE.Group;
  head: THREE.Object3D;
  wings: [THREE.Object3D, THREE.Object3D];
}

/** Gully: a round, cheerful pelican with a blue mail bag. */
export function gully(): Bird {
  const group = new THREE.Group();
  const b = new ModelBuilder();
  b.add(C.pelican, wobble(new THREE.IcosahedronGeometry(0.32, 1), 0.02, 4), { y: 0.42, sy: 0.9, sz: 1.15 });
  b.cyl(C.beak, 0.025, 0.03, 0.2, 5, { x: -0.07, y: 0, z: 0.0 }).cyl(C.beak, 0.025, 0.03, 0.2, 5, { x: 0.07, y: 0 });
  b.box(C.beak, 0.1, 0.03, 0.12, { x: -0.07, y: 0.0, z: 0.04 }).box(C.beak, 0.1, 0.03, 0.12, { x: 0.07, y: 0.0, z: 0.04 });
  b.box(C.bag, 0.24, 0.2, 0.1, { x: 0.22, y: 0.3, z: 0.05, rz: -0.3 }).box(C.cream, 0.14, 0.03, 0.12, { x: 0.25, y: 0.44, z: 0.05, rz: -0.3 });
  b.box(C.ink, 0.02, 0.5, 0.02, { x: 0.05, y: 0.26, z: 0.18, rz: 0.75 });
  b.cyl(C.pelican, 0.08, 0.13, 0.3, 7, { y: 0.66, z: 0.08, rx: 0.25 });
  const body = b.build();
  const head = new ModelBuilder()
    .ball(C.pelican, 0.14, 1, { y: 0 })
    .box(C.ink, 0.03, 0.04, 0.02, { x: -0.07, y: 0.03, z: 0.11 })
    .box(C.ink, 0.03, 0.04, 0.02, { x: 0.07, y: 0.03, z: 0.11 })
    .add(C.beak, new THREE.ConeGeometry(0.06, 0.42, 6), { y: -0.02, z: 0.3, rx: Math.PI / 2 })
    .add(C.pouch, new THREE.SphereGeometry(0.07, 7, 5), { y: -0.09, z: 0.22, sz: 2.2 })
    .build();
  head.position.set(0, 0.92, 0.14);
  const wingL = new ModelBuilder().add(0xe6e1d6, wobble(new THREE.IcosahedronGeometry(0.2, 0), 0.02, 9), { sx: 0.35, sz: 1.2 }).build();
  const wingR = wingL.clone();
  wingL.position.set(-0.29, 0.45, -0.03);
  wingR.position.set(0.29, 0.45, -0.03);
  group.add(body, head, wingL, wingR);
  shadowed(group);
  return { group, head, wings: [wingL, wingR] };
}

export function birdPose(bird: Bird, t: number, happy: number): void {
  const flap = happy > 0 ? Math.sin(t * 16) * 0.8 * Math.min(1, happy) : Math.sin(t * 1.5) * 0.04;
  bird.wings[0].rotation.z = flap;
  bird.wings[1].rotation.z = -flap;
  bird.head.rotation.x = Math.sin(t * 1.2) * 0.06;
  bird.head.position.y = 0.92 + (happy > 0 ? Math.abs(Math.sin(t * 8)) * 0.05 : 0);
}

// ── Text on wood and paper ────────────────────────────────────────────────

/** Draw wrapped words on a canvas for a sign or a card. */
export function textCanvas(lines: string[], opts: { w: number; h: number; bg: string; ink: string; font: number; title?: string }): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = opts.w;
  c.height = opts.h;
  const g = c.getContext('2d');
  if (!g) return c;
  g.fillStyle = opts.bg;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = opts.ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const wrap = (text: string, size: number): string[] => {
    g.font = `600 ${size}px Fredoka, "Atkinson Hyperlegible", sans-serif`;
    const out: string[] = [];
    let cur = '';
    for (const word of text.split(' ')) {
      const next = cur ? `${cur} ${word}` : word;
      if (g.measureText(next).width > c.width * 0.88 && cur) {
        out.push(cur);
        cur = word;
      } else cur = next;
    }
    if (cur) out.push(cur);
    return out;
  };
  let size = opts.font;
  let rows: string[] = [];
  for (;;) {
    rows = lines.flatMap((l) => wrap(l, size));
    if (rows.length * size * 1.25 < c.height * 0.86 || size < 10) break;
    size -= 2;
  }
  g.font = `600 ${size}px Fredoka, "Atkinson Hyperlegible", sans-serif`;
  const top = c.height / 2 - ((rows.length - 1) * size * 1.25) / 2;
  rows.forEach((r, i) => g.fillText(r, c.width / 2, top + i * size * 1.25));
  return c;
}

function textMaterial(canvas: HTMLCanvasElement): THREE.MeshStandardMaterial {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 });
}

// ── The dock sign ─────────────────────────────────────────────────────────

export interface SignPost {
  group: THREE.Group;
  setText(lines: string[] | null): void;
}

/** A sign post at the foot of the dock: blank until the dock sign is written. */
export function signPost(): SignPost {
  const group = new THREE.Group();
  group.add(new ModelBuilder().box(C.post, 0.12, 1.5, 0.12, { x: -0.62 }).box(C.post, 0.12, 1.5, 0.12, { x: 0.62 }).box(C.plankDark, 1.5, 0.08, 0.1, { y: 1.5 }).build());
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.06), mat(C.plank));
  board.position.set(0, 1.08, 0.06);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.64), mat(C.cream));
  face.position.set(0, 1.08, 0.095);
  group.add(board, face);
  shadowed(group);
  return {
    group,
    setText(lines) {
      const old = face.material as THREE.MeshStandardMaterial;
      if (old.map) old.map.dispose();
      face.material = lines ? textMaterial(textCanvas(lines, { w: 512, h: 248, bg: '#fbf3dc', ink: '#3a2a1c', font: 54 })) : mat(C.cream);
    },
  };
}

// ── Buildings ─────────────────────────────────────────────────────────────

/** A gable roof (a long triangle prism) of width w, depth d, peak height rh. */
function gable(b: ModelBuilder, color: number, w: number, d: number, rh: number, y: number): void {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 - 0.25, 0);
  shape.lineTo(w / 2 + 0.25, 0);
  shape.lineTo(0, rh);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d + 0.4, bevelEnabled: false });
  geo.translate(0, 0, -(d + 0.4) / 2);
  b.add(color, geo, { y });
}

function windowAt(b: ModelBuilder, x: number, y: number, z: number, ry = 0): void {
  b.box(C.white, 0.62, 0.62, 0.06, { x, y: y - 0.31, z, ry }).box(C.sky, 0.48, 0.48, 0.07, { x, y: y - 0.24, z, ry });
}

/** A painted wooden house facing south (+z). */
export function house(w: number, d: number, wall: number, roof: number, opts: { door?: number; seed?: number } = {}): THREE.Group {
  const b = new ModelBuilder();
  const hgt = 1.8;
  b.box(C.stone, w + 0.2, 0.18, d + 0.2);
  b.box(wall, w, hgt, d, { y: 0.18 });
  for (let i = 0; i < 6; i++) b.box(0xffffff, w + 0.01, 0.025, d + 0.01, { y: 0.4 + i * 0.28 });
  gable(b, roof, w, d, 1.0, hgt + 0.18);
  b.box(opts.door ?? C.plankDark, 0.6, 1.05, 0.08, { y: 0.18, z: d / 2 + 0.02 });
  b.ball(C.yellow, 0.035, 0, { x: 0.18, y: 0.7, z: d / 2 + 0.07 });
  windowAt(b, -w / 2 + 0.7, 1.55, d / 2 + 0.02);
  windowAt(b, w / 2 - 0.7, 1.55, d / 2 + 0.02);
  b.box(C.stone, 0.35, 0.8, 0.35, { x: w / 2 - 0.5, y: hgt + 0.5, z: -0.3 });
  return shadowed(b.build());
}

export interface Bakery {
  group: THREE.Group;
  shutter: THREE.Object3D;
  card: THREE.Mesh;
  smoke: THREE.Group;
  setCard(lines: string[] | null): void;
}

/** Tomas's bakery: a striped roof, a service window with a shutter, a chimney. */
export function bakery(w: number, d: number): Bakery {
  const b = new ModelBuilder();
  b.box(C.stone, w + 0.2, 0.18, d + 0.2);
  b.box(C.butter, w, 2.0, d, { y: 0.18 });
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 - 0.3, 0);
  shape.lineTo(w / 2 + 0.3, 0);
  shape.lineTo(0, 1.1);
  shape.closePath();
  const stripes = 6;
  for (let i = 0; i < stripes; i++) {
    const geo = new THREE.ExtrudeGeometry(shape, { depth: (d + 0.5) / stripes, bevelEnabled: false });
    geo.translate(0, 0, -(d + 0.5) / 2 + (i * (d + 0.5)) / stripes);
    b.add(i % 2 ? C.stripe : C.roofRed, geo, { y: 2.18 });
  }
  b.box(C.plankDark, 0.7, 1.1, 0.08, { x: w / 2 - 0.8, y: 0.18, z: d / 2 + 0.02 });
  b.box(C.plank, 1.9, 0.12, 0.45, { x: -0.6, y: 0.95, z: d / 2 + 0.2 });
  b.box(0x3a2a1c, 1.6, 0.9, 0.05, { x: -0.6, y: 1.08, z: d / 2 + 0.01 });
  b.box(C.stone, 0.5, 1.4, 0.5, { x: -w / 2 + 0.8, y: 2.4, z: -0.4 });
  for (let i = 0; i < 4; i++) b.ball(0xd89a4e, 0.11, 0, { x: -1.2 + i * 0.4, y: 1.12, z: d / 2 + 0.25, sy: 0.7 });
  const group = shadowed(b.build());
  const shutter = new ModelBuilder().box(C.roofRed, 1.7, 0.95, 0.06, { y: -0.95 }).build();
  shutter.position.set(-0.6, 2.03, d / 2 + 0.06);
  group.add(shutter);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.9), mat(C.paper));
  card.position.set(w / 2 - 0.15, 1.35, d / 2 + 0.05);
  card.visible = false;
  group.add(card);
  const smoke = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), mat(0xfaf6ee, { transparent: 0.7 }));
    puff.userData.i = i;
    smoke.add(puff);
  }
  smoke.position.set(-w / 2 + 0.8, 3.9, -0.4);
  smoke.visible = false;
  group.add(smoke);
  return {
    group,
    shutter,
    card,
    smoke,
    setCard(lines) {
      card.visible = !!lines;
      if (lines) card.material = textMaterial(textCanvas(lines, { w: 320, h: 420, bg: '#fffaf0', ink: '#3a2a1c', font: 26 }));
    },
  };
}

/** The post office: a blue house with a big mailbox and a flag. */
export function postOffice(w: number, d: number): THREE.Group {
  const g = house(w, d, C.sky, C.roofBlue, { door: C.white });
  const b = new ModelBuilder();
  b.box(C.post, 0.1, 1.0, 0.1, { x: w / 2 + 0.6, z: d / 2 + 0.6 });
  b.box(C.bag, 0.5, 0.36, 0.34, { x: w / 2 + 0.6, y: 1.0, z: d / 2 + 0.6 });
  b.box(C.red, 0.04, 0.24, 0.12, { x: w / 2 + 0.88, y: 1.2, z: d / 2 + 0.6 });
  b.box(C.white, 1.6, 0.34, 0.06, { y: 2.2, z: d / 2 + 0.06 });
  g.add(shadowed(b.build()));
  return g;
}

export interface Lighthouse {
  group: THREE.Group;
  lamp: THREE.Mesh;
  beam: THREE.Mesh;
  note: THREE.Mesh;
  setLit(on: boolean): void;
}

/** Nana Ife's lighthouse: white and coral rings, a lamp room, a door on the south side. */
export function lighthouse(): Lighthouse {
  const b = new ModelBuilder();
  const rings = 6;
  const top = 6.2;
  for (let i = 0; i < rings; i++) {
    const y0 = (i * top) / rings;
    const r0 = 1.7 - (i * 0.6) / rings;
    const r1 = 1.7 - ((i + 1) * 0.6) / rings;
    b.cyl(i % 2 ? C.coral : C.white, r1, r0, top / rings, 14, { y: y0 });
  }
  b.cyl(C.ink, 1.3, 1.3, 0.14, 14, { y: top });
  b.cyl(C.ink, 0.06, 0.06, 0.7, 4, { x: 0.8, y: top + 0.1 }).cyl(C.ink, 0.06, 0.06, 0.7, 4, { x: -0.8, y: top + 0.1 });
  b.cyl(C.roofRed, 0.2, 1.0, 0.7, 12, { y: top + 0.85 });
  b.ball(C.yellow, 0.12, 0, { y: top + 1.62 });
  b.box(C.plankDark, 0.7, 1.15, 0.12, { z: 1.66 });
  windowAt(b, 0, 3.6, 1.36);
  const group = shadowed(b.build());
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.7, 12), mat(0xfff7dd, { emissive: 0x000000 }));
  lamp.position.y = top + 0.45;
  group.add(lamp);
  const beamGeo = new THREE.ConeGeometry(1.6, 12, 16, 1, true);
  beamGeo.translate(0, -6, 0);
  beamGeo.rotateZ(Math.PI / 2);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = top + 0.45;
  beam.visible = false;
  group.add(beam);
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.5), mat(C.paper));
  note.position.set(0.85, 1.4, 1.56);
  note.rotation.y = 0.35;
  note.visible = false;
  group.add(note);
  return {
    group,
    lamp,
    beam,
    note,
    setLit(on) {
      lamp.material = mat(0xfff7dd, { emissive: on ? 0xffd36b : 0x000000 });
      beam.visible = on;
    },
  };
}

// ── The dock, the boat and props ─────────────────────────────────────────

export function dock(x0: number, x1: number, z0: number, z1: number, top: number): THREE.Group {
  const b = new ModelBuilder();
  const r = rand(5);
  for (let z = z0; z < z1; z += 0.45) b.box(r() > 0.5 ? C.plank : 0xa97648, x1 - x0, 0.1, 0.4, { x: (x0 + x1) / 2, y: top - 0.1, z: z + 0.2, ry: (r() - 0.5) * 0.03 });
  for (let z = z0 + 1; z <= z1; z += 2.5) {
    b.cyl(C.post, 0.12, 0.13, top + 1.4, 6, { x: x0 - 0.05, y: -1.2, z });
    b.cyl(C.post, 0.12, 0.13, top + 1.4, 6, { x: x1 + 0.05, y: -1.2, z });
  }
  b.box(C.plankDark, 0.1, 0.1, z1 - z0 - 2, { x: x0, y: top + 0.35, z: (z0 + z1) / 2 + 1 }).box(C.plankDark, 0.1, 0.1, z1 - z0 - 2, { x: x1, y: top + 0.35, z: (z0 + z1) / 2 + 1 });
  return shadowed(b.build());
}

export function ferry(): THREE.Group {
  const b = new ModelBuilder();
  const hull = new THREE.Shape();
  hull.moveTo(-1.1, 0);
  hull.lineTo(1.1, 0);
  hull.lineTo(0.9, -0.5);
  hull.lineTo(-0.9, -0.5);
  hull.closePath();
  const geo = new THREE.ExtrudeGeometry(hull, { depth: 4, bevelEnabled: false });
  geo.translate(0, 0.35, -2);
  b.add(C.white, geo);
  b.box(C.roofTeal, 2.25, 0.12, 4.05, { y: 0.35 });
  b.box(C.cream, 1.4, 0.9, 1.6, { y: 0.45, z: -0.3 });
  b.box(C.roofTeal, 1.6, 0.12, 1.8, { y: 1.35, z: -0.3 });
  for (let i = 0; i < 3; i++) b.box(C.sky, 0.04, 0.32, 0.32, { x: 0.71, y: 0.75, z: -0.8 + i * 0.5 });
  b.cyl(C.red, 0.12, 0.12, 0.6, 8, { y: 1.45, z: 0.2 });
  return shadowed(b.build());
}

export function palm(seed: number, height = 3.2): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  const lean = (r() - 0.5) * 0.3;
  const segs = 6;
  for (let i = 0; i < segs; i++) b.cyl(i % 2 ? C.trunk : 0x9c7550, 0.13, 0.16, height / segs, 6, { x: lean * i * 0.3, y: (i * height) / segs, rz: -lean * 0.3 });
  const topX = lean * segs * 0.3;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + r();
    b.add(C.palmLeaf, wobble(new THREE.BoxGeometry(0.34, 0.04, 1.6), 0.03, seed + i), { x: topX + Math.sin(a) * 0.65, y: height - 0.05, z: Math.cos(a) * 0.65, ry: a, rx: 0.45 });
  }
  b.ball(0x6b4a2a, 0.1, 0, { x: topX + 0.12, y: height - 0.2 }).ball(0x6b4a2a, 0.1, 0, { x: topX - 0.1, y: height - 0.2, z: 0.1 });
  return shadowed(b.build());
}

export function roundTree(seed: number, size = 1): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  b.cyl(C.trunk, 0.22 * size, 0.32 * size, 1.6 * size, 7);
  for (let i = 0; i < 5; i++) b.add(i % 2 ? C.leaf : C.leafLight, wobble(new THREE.IcosahedronGeometry(0.9 * size, 0), 0.1, seed + i), { x: (r() - 0.5) * 1.4 * size, y: (2.1 + r() * 0.8) * size, z: (r() - 0.5) * 1.4 * size });
  for (let i = 0; i < 6; i++) b.ball(0xf29b3b, 0.1, 0, { x: (r() - 0.5) * 1.8 * size, y: (1.9 + r() * 1) * size, z: (r() - 0.5) * 1.8 * size });
  return shadowed(b.build());
}

export function rock(seed: number, s = 0.5): THREE.Group {
  return shadowed(new ModelBuilder().add(C.stone, wobble(new THREE.IcosahedronGeometry(s, 0), s * 0.25, seed), { sy: 0.6 }).build());
}

export function flowers(seed: number): THREE.Group {
  const r = rand(seed);
  const b = new ModelBuilder();
  const colors = [C.pink, C.yellow, C.purple, C.white, C.coral];
  for (let i = 0; i < 6; i++) {
    const x = (r() - 0.5) * 0.9;
    const z = (r() - 0.5) * 0.9;
    b.cyl(C.leaf, 0.015, 0.015, 0.25, 4, { x, z });
    b.ball(colors[Math.floor(r() * colors.length)], 0.07, 0, { x, y: 0.27, z });
  }
  return b.build({ shadows: false });
}

/** The Writing Desk: a table with paper, an ink pot and a quill, under the big tree. */
export function writingDesk(): THREE.Group {
  const b = new ModelBuilder();
  b.box(C.plank, 1.4, 0.08, 0.8, { y: 0.72 });
  for (const [x, z] of [
    [-0.62, -0.32],
    [0.62, -0.32],
    [-0.62, 0.32],
    [0.62, 0.32],
  ])
    b.box(C.plankDark, 0.08, 0.72, 0.08, { x, z });
  b.box(C.paper, 0.5, 0.01, 0.36, { x: -0.2, y: 0.8, ry: 0.1 }).box(C.paper, 0.42, 0.01, 0.3, { x: 0.25, y: 0.81, ry: -0.2 });
  b.cyl(C.ink, 0.06, 0.07, 0.1, 8, { x: 0.45, y: 0.8, z: -0.2 });
  b.add(C.white, new THREE.ConeGeometry(0.04, 0.4, 4), { x: 0.45, y: 1.02, z: -0.2, rz: 0.4 });
  b.box(C.plankDark, 0.5, 0.45, 0.4, { z: 0.65 });
  return shadowed(b.build());
}

export interface Campfire {
  group: THREE.Group;
  flame: THREE.Mesh;
  light: THREE.PointLight;
  setLit(on: boolean): void;
}

export function campfire(): Campfire {
  const b = new ModelBuilder();
  for (let i = 0; i < 8; i++) b.add(C.stone, wobble(new THREE.IcosahedronGeometry(0.16, 0), 0.04, i), { x: Math.cos((i / 8) * Math.PI * 2) * 0.55, y: 0.08, z: Math.sin((i / 8) * Math.PI * 2) * 0.55 });
  b.cyl(C.plankDark, 0.07, 0.07, 0.8, 5, { y: 0.12, rz: Math.PI / 2, ry: 0.6 }).cyl(C.plankDark, 0.07, 0.07, 0.8, 5, { y: 0.15, rz: Math.PI / 2, ry: -0.6 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    b.box(C.trunk, 0.9, 0.3, 0.35, { x: Math.cos(a) * 1.9, z: Math.sin(a) * 1.9, ry: -a + Math.PI / 2 });
  }
  const group = shadowed(b.build());
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 6), mat(C.flame, { emissive: 0xff8a2a }));
  flame.position.y = 0.45;
  flame.visible = false;
  const light = new THREE.PointLight(0xffa24a, 0, 9, 1.6);
  light.position.y = 1;
  group.add(flame, light);
  return {
    group,
    flame,
    light,
    setLit(on) {
      flame.visible = on;
      light.intensity = on ? 6 : 0;
    },
  };
}

export function basket(): THREE.Group {
  return shadowed(new ModelBuilder().cyl(0xc99a5a, 0.24, 0.18, 0.22, 8).add(0xc99a5a, new THREE.TorusGeometry(0.2, 0.025, 4, 10, Math.PI), { y: 0.22 }).ball(0xf2a540, 0.09, 0, { x: 0.06, y: 0.24 }).ball(C.pink, 0.06, 0, { x: -0.08, y: 0.24 }).build());
}

export function mailbox(): THREE.Group {
  return shadowed(new ModelBuilder().box(C.post, 0.08, 0.9, 0.08).box(C.coral, 0.32, 0.26, 0.42, { y: 0.9 }).box(C.yellow, 0.03, 0.18, 0.08, { x: 0.17, y: 1.0 }).build());
}

/** A fishing rod for Mele. */
export function rod(): THREE.Group {
  return new ModelBuilder().cyl(C.trunk, 0.015, 0.025, 2.2, 4, { rx: 0.9 }).build();
}

// ── Ground and sea ────────────────────────────────────────────────────────

/** The island's ground as one flat-shaded mesh, colored by height. */
export function terrain(height: (x: number, z: number) => number, x0: number, x1: number, z0: number, z1: number, step: number): THREE.Mesh {
  const pos: number[] = [];
  const col: number[] = [];
  const tmp = new THREE.Color();
  const r = rand(11);
  const colorAt = (y: number): number => (y < 0.02 ? C.seaFloor : y < 0.12 ? C.wetSand : y < 0.27 ? C.sand : y > 0.6 ? C.grassDark : C.grass);
  for (let z = z0; z < z1; z += step)
    for (let x = x0; x < x1; x += step) {
      const p = [
        [x, z],
        [x + step, z],
        [x, z + step],
        [x + step, z + step],
      ].map(([px, pz]) => [px, height(px, pz), pz]);
      for (const tri of [
        [0, 2, 1],
        [1, 2, 3],
      ]) {
        const ys = tri.map((i) => p[i][1]);
        const avg = (ys[0] + ys[1] + ys[2]) / 3;
        tmp.setHex(colorAt(avg));
        const shade = 0.96 + r() * 0.08;
        for (const i of tri) {
          pos.push(p[i][0], p[i][1], p[i][2]);
          col.push(tmp.r * shade, tmp.g * shade, tmp.b * shade);
        }
      }
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }));
  mesh.receiveShadow = true;
  return mesh;
}

export function sea(size: number): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(size, size, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x3fb4c4, transparent: true, opacity: 0.82, roughness: 0.35, metalness: 0.05 }));
  mesh.receiveShadow = true;
  return mesh;
}

// ── More neighbors ────────────────────────────────────────────────────────

export const jo = (): Person => person({ skin: 0x4e2f1d, top: 0x6fa452, bottom: 0x4a5a73, hair: 'puffs', hairColor: 0x1a120d });
export const kenji = (): Person => person({ skin: 0xd8a77c, top: 0xf2b93b, bottom: 0x3b4252, hair: 'short', hairColor: 0x141414, apron: true });
export const zuri = (): Person => person({ skin: 0x6b4128, top: 0xf08fb0, bottom: 0xf08fb0, hair: 'puffs', dress: true, scale: 0.72 });
const VISITOR_LOOKS: PersonLook[] = [
  { skin: 0x8a5a3a, top: 0x3f9fb3, bottom: 0x2b3a4a, hair: 'short' },
  { skin: 0xe0b48e, top: 0xe2685a, bottom: 0x4a3a2a, hair: 'bun', hairColor: 0x6b3a1a },
  { skin: 0x5a3826, top: 0xf6d77a, bottom: 0x5a3826, hair: 'puffs', dress: true },
  { skin: 0xc89068, top: 0x8a6cc9, bottom: 0x2b2b3a, hair: 'cap', capColor: 0x3f9fb3 },
  { skin: 0xa86f48, top: 0x6fb86a, bottom: 0x3b3b3b, hair: 'grey' },
  { skin: 0xeac0a0, top: 0xf29bb5, bottom: 0x3b5273, hair: 'short', hairColor: 0xb5772f, scale: 0.75 },
];
export const visitor = (i: number): Person => person(VISITOR_LOOKS[i % VISITOR_LOOKS.length]);
/** Tevita, Mele's brother, who comes for the festival. */
export const tevita = (): Person => person({ skin: 0x9a6440, top: 0x2f6f9c, bottom: 0xf6ecd2, hair: 'short' });

/** Pepper, Jo's goat. */
export function goat(): THREE.Group {
  const b = new ModelBuilder();
  b.add(0xb9b2a6, wobble(new THREE.IcosahedronGeometry(0.32, 1), 0.04, 2), { y: 0.55, sz: 1.5, sy: 0.85 });
  for (const [x, z] of [
    [-0.14, 0.3],
    [0.14, 0.3],
    [-0.14, -0.3],
    [0.14, -0.3],
  ])
    b.box(0x6b625a, 0.07, 0.4, 0.07, { x, z });
  b.add(0xb9b2a6, wobble(new THREE.IcosahedronGeometry(0.17, 1), 0.02, 5), { y: 0.82, z: 0.48 });
  b.box(0xffffff, 0.12, 0.06, 0.02, { y: 0.88, z: 0.63 });
  b.box(C.ink, 0.03, 0.03, 0.02, { x: -0.07, y: 0.86, z: 0.62 }).box(C.ink, 0.03, 0.03, 0.02, { x: 0.07, y: 0.86, z: 0.62 });
  b.add(0x8a7a5a, new THREE.ConeGeometry(0.03, 0.18, 4), { x: -0.07, y: 1.0, z: 0.42, rx: -0.4 }).add(0x8a7a5a, new THREE.ConeGeometry(0.03, 0.18, 4), { x: 0.07, y: 1.0, z: 0.42, rx: -0.4 });
  b.box(0x8a7a5a, 0.05, 0.1, 0.04, { y: 0.62, z: 0.6 });
  return shadowed(b.build());
}

// ── Places that come with the later days ──────────────────────────────────

export interface Windmill {
  group: THREE.Group;
  blades: THREE.Object3D;
  water: THREE.Mesh;
  setRunning(on: boolean): void;
}

export function windmill(): Windmill {
  const b = new ModelBuilder();
  b.cyl(C.white, 0.35, 0.75, 4.2, 8);
  b.cyl(C.roofTeal, 0.05, 0.5, 0.6, 8, { y: 4.2 });
  b.box(C.plankDark, 0.4, 0.5, 0.4, { y: 3.7, z: 0.5 });
  b.box(C.stone, 1.6, 0.4, 0.6, { x: 1.4, z: 0.4 });
  const group = shadowed(b.build());
  const blades = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const arm = new ModelBuilder().box(C.plank, 0.12, 1.7, 0.05, { y: 0 }).box(C.cream, 0.5, 1.3, 0.03, { x: 0.3, y: 0.35 }).build();
    arm.rotation.z = (i * Math.PI) / 2;
    blades.add(arm);
  }
  blades.position.set(0, 3.95, 0.78);
  shadowed(blades);
  group.add(blades);
  const water = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.4), mat(0x5ac8e0, { emissive: 0x0a3a4a }));
  water.position.set(1.4, 0.38, 0.4);
  water.visible = false;
  group.add(water);
  return {
    group,
    blades,
    water,
    setRunning(on) {
      water.visible = on;
      blades.userData.on = on;
    },
  };
}

export function workshop(w: number, d: number): THREE.Group {
  const g = house(w, d, 0xc9d6df, 0x55606b, { door: C.yellow });
  const b = new ModelBuilder();
  b.cyl(0x8a8f96, 0.4, 0.4, 0.5, 10, { x: w / 2 + 0.6, z: d / 2 - 0.3, rx: Math.PI / 2 }); // a big gear
  b.box(C.plank, 1.2, 0.8, 0.6, { x: -w / 2 - 0.6, z: d / 2 }); // a workbench
  b.box(0x8a8f96, 0.3, 0.3, 0.3, { x: -w / 2 - 0.6, y: 0.8, z: d / 2 });
  g.add(shadowed(b.build()));
  return g;
}

export function barn(w: number, d: number): THREE.Group {
  const g = house(w, d, 0xc8553d, 0x6b3a2a, { door: C.white });
  const b = new ModelBuilder();
  for (let i = 0; i < 5; i++) b.box(C.plank, 0.12, 0.8, 0.12, { x: w / 2 + 0.6 + i * 0.9, z: d / 2 + 1.6 });
  b.box(C.plank, 3.8, 0.08, 0.06, { x: w / 2 + 2.4, y: 0.6, z: d / 2 + 1.6 });
  b.box(0xd9b458, 0.8, 0.6, 0.6, { x: -w / 2 - 0.7, z: d / 2 - 0.5 }); // hay
  g.add(shadowed(b.build()));
  return g;
}

export function hut(w: number, d: number): THREE.Group {
  const g = house(w, d, 0xf3e3c9, 0x3f9148, { door: C.roofTeal });
  const b = new ModelBuilder();
  b.box(0x6b4a2a, 0.06, 1.2, 0.06, { x: w / 2 + 0.4, z: d / 2 + 0.4 }).box(0x8fd3b6, 0.9, 0.5, 0.02, { x: w / 2 + 0.85, y: 0.9, z: d / 2 + 0.4 }); // a fishing net
  g.add(shadowed(b.build()));
  return g;
}

export function bridge(len: number, width: number, top: number): THREE.Group {
  const b = new ModelBuilder();
  const r = rand(17);
  for (let z = -width / 2; z < width / 2; z += 0.4) b.box(r() > 0.5 ? C.plank : 0xa97648, len, 0.1, 0.36, { y: top - 0.1, z: z + 0.2 });
  for (const s of [-1, 1]) {
    b.box(C.plankDark, len, 0.08, 0.08, { y: top + 0.5, z: (s * width) / 2 });
    for (let x = -len / 2; x <= len / 2; x += len / 3) b.box(C.plankDark, 0.08, 0.6, 0.08, { x, y: top - 0.1, z: (s * width) / 2 });
  }
  return shadowed(b.build());
}

export function brokenBridge(len: number, width: number, top: number): THREE.Group {
  const b = new ModelBuilder();
  b.box(C.plankDark, 0.5, 0.1, width, { x: -len / 2 + 0.25, y: top - 0.1 }).box(C.plankDark, 0.5, 0.1, width, { x: len / 2 - 0.25, y: top - 0.1 });
  b.box(C.plank, 0.9, 0.08, 0.36, { x: 0.1, y: -0.2, rz: 0.4 });
  return shadowed(b.build());
}

export function playground(): THREE.Group {
  const b = new ModelBuilder();
  // Swings.
  b.box(C.coral, 0.1, 1.8, 0.1, { x: -1 }).box(C.coral, 0.1, 1.8, 0.1, { x: 1 }).box(C.coral, 2.2, 0.1, 0.1, { y: 1.8 });
  for (const x of [-0.45, 0.45]) b.box(C.ink, 0.02, 1.2, 0.02, { x: x - 0.15, y: 0.6 }).box(C.ink, 0.02, 1.2, 0.02, { x: x + 0.15, y: 0.6 }).box(C.yellow, 0.4, 0.05, 0.2, { x, y: 0.55 });
  // A slide.
  b.box(C.sky, 0.6, 1.2, 0.6, { x: 2.4, z: -0.6 }).add(C.butter, new THREE.BoxGeometry(0.5, 0.06, 2), { x: 2.4, y: 0.65, z: 0.6, rx: 0.55 });
  // A sandbox.
  b.box(C.plank, 1.6, 0.2, 1.6, { x: -2.2, z: 1 }).box(C.sand, 1.4, 0.21, 1.4, { x: -2.2, z: 1 });
  return shadowed(b.build());
}

export function sandcastle(): THREE.Group {
  const b = new ModelBuilder();
  b.box(C.sand, 1, 0.4, 1).cyl(C.sand, 0.18, 0.2, 0.6, 7, { x: -0.4, z: -0.4 }).cyl(C.sand, 0.18, 0.2, 0.6, 7, { x: 0.4, z: -0.4 }).cyl(C.sand, 0.18, 0.2, 0.6, 7, { x: -0.4, z: 0.4 }).cyl(C.sand, 0.18, 0.2, 0.6, 7, { x: 0.4, z: 0.4 });
  b.cyl(C.sand, 0.0, 0.22, 0.3, 7, { x: -0.4, y: 0.6, z: -0.4 }).cyl(C.sand, 0, 0.22, 0.3, 7, { x: 0.4, y: 0.6, z: -0.4 });
  b.box(C.red, 0.02, 0.4, 0.02, { y: 0.4 }).box(C.red, 0.18, 0.1, 0.01, { x: 0.09, y: 0.72 });
  b.ball(C.pink, 0.05, 0, { x: 0.2, y: 0.3, z: 0.51 }).ball(C.white, 0.05, 0, { x: -0.2, y: 0.25, z: 0.51 });
  return shadowed(b.build());
}

export function cafeTables(): THREE.Group {
  const b = new ModelBuilder();
  for (const [x, z] of [
    [-1.2, 0],
    [1.2, 0.4],
  ]) {
    b.cyl(C.white, 0.45, 0.45, 0.05, 10, { x, y: 0.7, z }).cyl(C.plankDark, 0.04, 0.06, 0.7, 6, { x, z });
    b.cyl(C.coral, 0.04, 0.5, 0.5, 10, { x, y: 1.7, z }).cyl(C.white, 0.02, 0.02, 1.7, 4, { x, z });
    b.box(C.plank, 0.3, 0.4, 0.3, { x: x + 0.6, z }).box(C.plank, 0.3, 0.4, 0.3, { x: x - 0.6, z });
  }
  return shadowed(b.build());
}

export function shelf(): THREE.Group {
  const b = new ModelBuilder();
  b.box(C.plank, 1.4, 0.06, 0.4, { y: 0.5 }).box(C.plank, 1.4, 0.06, 0.4, { y: 1.0 }).box(C.plankDark, 0.06, 1.1, 0.4, { x: -0.7 }).box(C.plankDark, 0.06, 1.1, 0.4, { x: 0.7 });
  const colors = [C.pink, C.white, C.butter, C.coral, 0xc7dcff, C.cream];
  for (let i = 0; i < 6; i++) b.add(colors[i], new THREE.ConeGeometry(0.08, 0.16, 6), { x: -0.5 + (i % 3) * 0.5, y: i < 3 ? 0.6 : 1.1, rz: 1.2 });
  return shadowed(b.build());
}

/** A notice board with a paper that shows writing (like the sign post, taller and with a roof). */
export function noticeBoard(): SignPost {
  const sp = signPost();
  sp.group.add(new ModelBuilder().box(C.roofRed, 1.7, 0.1, 0.4, { y: 1.62, z: 0.05 }).build());
  sp.group.scale.setScalar(1.15);
  return sp;
}

export function plaque(): SignPost {
  const group = new THREE.Group();
  group.add(new ModelBuilder().box(C.stone, 1.2, 0.9, 0.3).build());
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), mat(0xd9b458));
  face.position.set(0, 0.62, 0.16);
  face.rotation.x = -0.3;
  group.add(face);
  shadowed(group);
  return {
    group,
    setText(lines) {
      face.material = lines ? (face.material = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(textCanvas(lines, { w: 420, h: 300, bg: '#d9b458', ink: '#3a2a1c', font: 26 })), metalness: 0.3, roughness: 0.5 })) : mat(0xd9b458);
      const m = face.material as THREE.MeshStandardMaterial;
      if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
    },
  };
}

/** A string of paper lanterns between two poles. */
export function lanterns(len: number): THREE.Group {
  const b = new ModelBuilder();
  b.box(C.post, 0.1, 2.6, 0.1, { x: -len / 2 }).box(C.post, 0.1, 2.6, 0.1, { x: len / 2 });
  const colors = [C.coral, C.butter, C.mint, C.pink, C.sky];
  const n = Math.max(3, Math.round(len / 0.9));
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const sag = Math.sin(t * Math.PI) * 0.4;
    b.ball(colors[i % colors.length], 0.14, 0, { x: -len / 2 + t * len, y: 2.4 - sag, sy: 1.3 });
  }
  const g = b.build({ emissive: { [C.coral]: 0x5a2010, [C.butter]: 0x5a4a10, [C.mint]: 0x10402a, [C.pink]: 0x5a2030, [C.sky]: 0x10304a } });
  return shadowed(g);
}

export function bunting(len: number): THREE.Group {
  const b = new ModelBuilder();
  const colors = [C.red, C.yellow, C.sky, C.mint, C.pink];
  for (let i = 0; i < Math.round(len / 0.5); i++) b.add(colors[i % colors.length], new THREE.ConeGeometry(0.16, 0.3, 3), { x: -len / 2 + i * 0.5 + 0.25, y: 2.6 - Math.sin((i / (len / 0.5)) * Math.PI) * 0.3, rx: Math.PI });
  return b.build({ shadows: false });
}

export interface Fireworks {
  group: THREE.Group;
  update(dt: number, calm: boolean): void;
}

export function fireworks(): Fireworks {
  const group = new THREE.Group();
  const colors = [0xff6b6b, 0xffd36b, 0x6bd3ff, 0xb98cff, 0x8fffb0];
  const bursts: Array<{ pts: THREE.Points; t: number; life: number }> = [];
  for (let i = 0; i < 5; i++) {
    const n = 60;
    const pos = new Float32Array(n * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: colors[i], size: 0.35, transparent: true, depthWrite: false }));
    pts.userData.dirs = Array.from({ length: n }, () => new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize());
    group.add(pts);
    bursts.push({ pts, t: -i * 0.8, life: 2.2 });
  }
  group.visible = false;
  return {
    group,
    update(dt, calm) {
      if (!group.visible) return;
      for (const b of bursts) {
        b.t += dt;
        if (b.t > b.life) {
          b.t = 0;
          b.pts.position.set((Math.random() - 0.5) * 20, 12 + Math.random() * 6, 10 + Math.random() * 10);
        }
        const k = Math.max(0, b.t);
        const r = calm ? 3 : Math.min(4, k * 5);
        const attr = b.pts.geometry.getAttribute('position') as THREE.BufferAttribute;
        const dirs = b.pts.userData.dirs as THREE.Vector3[];
        dirs.forEach((d, i) => attr.setXYZ(i, d.x * r, d.y * r - k * k * 0.6, d.z * r));
        attr.needsUpdate = true;
        (b.pts.material as THREE.PointsMaterial).opacity = b.t < 0 ? 0 : Math.max(0, 1 - k / b.life);
      }
    },
  };
}

export function boxes(): THREE.Group {
  const b = new ModelBuilder();
  b.box(0xc9a46a, 0.6, 0.5, 0.5).box(0xb58f58, 0.5, 0.4, 0.5, { x: 0.65 }).box(0xd2b07a, 0.45, 0.35, 0.4, { x: 0.3, y: 0.5 });
  b.box(0x8a6a3a, 0.62, 0.03, 0.1, { y: 0.48 });
  return shadowed(b.build());
}

export function rowboat(color: number): THREE.Group {
  const b = new ModelBuilder();
  const hull = new THREE.Shape();
  hull.moveTo(-0.6, 0);
  hull.lineTo(0.6, 0);
  hull.lineTo(0.45, -0.35);
  hull.lineTo(-0.45, -0.35);
  hull.closePath();
  const geo = new THREE.ExtrudeGeometry(hull, { depth: 2.2, bevelEnabled: false });
  geo.translate(0, 0.25, -1.1);
  b.add(color, geo);
  b.box(C.plank, 1.15, 0.05, 0.3, { y: 0.2 });
  return shadowed(b.build());
}

/** Things from Gully's shop. */
export function decor(id: string): THREE.Group {
  const b = new ModelBuilder();
  switch (id) {
    case 'flowers':
      b.box(C.plank, 1.4, 0.3, 0.35);
      for (let i = 0; i < 6; i++) b.ball([C.pink, C.yellow, C.purple, C.coral][i % 4], 0.09, 0, { x: -0.55 + i * 0.22, y: 0.38 });
      break;
    case 'bench':
      b.box(C.plank, 1.4, 0.08, 0.45, { y: 0.42 }).box(C.plank, 1.4, 0.4, 0.06, { y: 0.5, z: -0.2 });
      for (const x of [-0.6, 0.6]) b.box(C.plankDark, 0.08, 0.42, 0.4, { x });
      break;
    case 'lamp':
      b.cyl(C.ink, 0.05, 0.07, 1.8, 6).box(C.butter, 0.28, 0.32, 0.28, { y: 1.8 }).cyl(C.ink, 0, 0.22, 0.18, 4, { y: 2.12, ry: Math.PI / 4 });
      return shadowed(b.build({ emissive: { [C.butter]: 0x7a5a10 } }));
    case 'hammock':
      b.box(C.post, 0.12, 1.4, 0.12, { x: -1.2 }).box(C.post, 0.12, 1.4, 0.12, { x: 1.2 }).add(C.coral, new THREE.CylinderGeometry(0.4, 0.4, 2.2, 10, 1, true, Math.PI, Math.PI), { y: 1.05, rz: Math.PI / 2 });
      break;
    case 'birdbath':
      b.cyl(C.stone, 0.12, 0.2, 0.7, 8).cyl(C.stone, 0.45, 0.25, 0.15, 10, { y: 0.7 }).cyl(0x5ac8e0, 0.4, 0.4, 0.02, 10, { y: 0.84 });
      break;
    case 'garden':
      b.box(0x6b4a2a, 2, 0.12, 1.2);
      for (let i = 0; i < 8; i++) b.ball(i % 2 ? C.leaf : C.leafLight, 0.14, 0, { x: -0.75 + (i % 4) * 0.5, y: 0.2, z: i < 4 ? -0.3 : 0.3 });
      b.ball(C.red, 0.07, 0, { x: -0.5, y: 0.3, z: -0.3 }).ball(C.red, 0.07, 0, { x: 0.5, y: 0.3, z: 0.3 });
      break;
    case 'chimes':
      b.box(C.post, 0.1, 2, 0.1).box(C.post, 0.6, 0.08, 0.08, { x: 0.25, y: 2 });
      for (let i = 0; i < 4; i++) b.cyl(i % 2 ? C.sky : C.white, 0.03, 0.03, 0.5 - i * 0.06, 6, { x: 0.15 + i * 0.1, y: 1.4 + i * 0.03 });
      break;
    case 'kite':
      b.box(C.post, 0.08, 3.2, 0.08).add(C.red, new THREE.OctahedronGeometry(0.45, 0), { x: 0.3, y: 3.6, sz: 0.1 }).box(C.yellow, 0.02, 0.9, 0.02, { x: 0.3, y: 2.9 });
      break;
  }
  return shadowed(b.build());
}
