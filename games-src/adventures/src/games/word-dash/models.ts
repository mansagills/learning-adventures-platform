import * as THREE from 'three';
import { ModelBuilder, mat, wobble } from '../../kit/world/lowpoly/shapes';
import type { Crest } from './content';
import type { Dance, Hat } from './wardrobe';

/**
 * The 3D models of Word Dash, built in code from simple shapes in the
 * low-poly style of Kingdom Builders: Africa and Rock Cycle Racing.
 *
 * The runners are kids in puffy foam suits, each with a big foam crest on
 * the hood shaped like a letter or a punctuation mark. All designs are
 * original.
 */

export const C = {
  ink: 0x1b1530,
  white: 0xfffaf0,
  shoe: 0xf5f2ea,
  sole: 0x3a3550,
  cheek: 0xff9aa8,
  hair: 0x2a1d16,
  orange: 0xff8a2a,
  teal: 0x22b8a8,
  green: 0x3fbf5a,
  yellow: 0xffd23f,
  red: 0xe8453c,
  navy: 0x223a70,
  coral: 0xff6f61,
};

// ── The crests: letters and marks made of foam ──

function crestShape(b: ModelBuilder, crest: Crest, color: number, y: number): void {
  const t = 0.13; // foam thickness
  switch (crest) {
    case 'question':
      b.add(color, new THREE.TorusGeometry(0.17, 0.065, 6, 12, Math.PI * 1.45), { y: y + 0.42, rz: -Math.PI * 0.35 });
      b.box(color, t, 0.17, t, { y: y + 0.13 });
      b.ball(color, 0.08, 0, { y: y + 0.03 });
      break;
    case 'exclaim':
      b.add(color, new THREE.CylinderGeometry(0.09, 0.05, 0.42, 6), { y: y + 0.38 });
      b.ball(color, 0.08, 0, { y: y + 0.04 });
      break;
    case 'a':
      b.box(color, t, 0.56, t, { x: -0.11, y, rz: -0.38 });
      b.box(color, t, 0.56, t, { x: 0.11, y, rz: 0.38 });
      b.box(color, 0.24, 0.09, t, { y: y + 0.16 });
      break;
    case 'o':
      b.add(color, new THREE.TorusGeometry(0.2, 0.075, 6, 14), { y: y + 0.25 });
      break;
    case 'comma':
      b.ball(color, 0.13, 1, { y: y + 0.3 });
      b.add(color, new THREE.ConeGeometry(0.08, 0.26, 6), { x: -0.05, y: y + 0.1, rz: -0.5, rx: Math.PI });
      break;
    case 'z':
      b.box(color, 0.4, t, t, { y: y + 0.44 });
      b.box(color, t, 0.5, t, { y: y + 0.03, rz: -0.9 });
      b.box(color, 0.4, t, t, { y: y + 0.02 });
      break;
    case 't':
      b.box(color, 0.42, t, t, { y: y + 0.42 });
      b.box(color, t, 0.45, t, { y });
      break;
    case 'apostrophe':
      b.ball(color, 0.11, 1, { y: y + 0.42 });
      b.add(color, new THREE.ConeGeometry(0.07, 0.24, 6), { x: -0.04, y: y + 0.24, rz: -0.4, rx: Math.PI });
      break;
    case 'c':
      b.add(color, new THREE.TorusGeometry(0.2, 0.075, 6, 14, Math.PI * 1.5), { y: y + 0.25, rz: Math.PI * 0.25 });
      break;
  }
}

export interface RunnerLook {
  suit: number;
  trim: number;
  crest: Crest;
  skin: number;
  hat?: Hat;
  /** Shrink or grow (the cast page shows them side by side). */
  scale?: number;
}

/** How tall each hat is on the hood (the crest sits on top of it). */
const HAT_HEIGHT: Record<Hat, number> = { none: 0, cap: 0.1, bucket: 0.15, bow: 0, party: 0.4, crown: 0.2, tophat: 0.45 };

function hatShape(b: ModelBuilder, hat: Hat, color: number, trim: number): void {
  const y = 1.55;
  switch (hat) {
    case 'cap':
      b.add(color, new THREE.SphereGeometry(0.3, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), { y: y - 0.05, sy: 0.6 });
      b.box(trim, 0.34, 0.04, 0.26, { y: y - 0.04, z: 0.3 });
      break;
    case 'bucket':
      b.cyl(color, 0.26, 0.3, 0.2, 10, { y: y + 0.03 });
      b.cyl(color, 0.44, 0.44, 0.04, 12, { y: y - 0.06 });
      b.cyl(trim, 0.305, 0.305, 0.05, 10, { y: y - 0.02 });
      break;
    case 'bow':
      b.ball(color, 0.12, 0, { x: 0.22, y: y + 0.02, sx: 1.4 });
      b.ball(color, 0.12, 0, { x: 0.46, y: y + 0.02, sx: 1.4 });
      b.ball(trim, 0.07, 0, { x: 0.34, y: y + 0.02 });
      break;
    case 'party':
      b.add(color, new THREE.ConeGeometry(0.2, 0.46, 9), { y: y + 0.16 });
      b.ball(trim, 0.07, 0, { y: y + 0.42 });
      break;
    case 'crown':
      b.cyl(0xffd23f, 0.24, 0.24, 0.14, 10, { y: y + 0.02 });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        b.add(0xffd23f, new THREE.ConeGeometry(0.06, 0.16, 5), { x: Math.cos(a) * 0.2, y: y + 0.16, z: Math.sin(a) * 0.2 });
      }
      b.ball(0xff5fa2, 0.04, 0, { y: y + 0.03, z: 0.24 });
      break;
    case 'tophat':
      b.cyl(0x1b1530, 0.42, 0.42, 0.04, 12, { y: y - 0.05 });
      b.cyl(0x1b1530, 0.24, 0.26, 0.44, 12, { y: y + 0.18 });
      b.cyl(color, 0.265, 0.265, 0.08, 12, { y: y + 0.02 });
      break;
    case 'none':
      break;
  }
}

export interface RunnerModel {
  group: THREE.Group;
  /** Everything above the legs; it leans and bobs. */
  body: THREE.Group;
  legs: [THREE.Group, THREE.Group];
  arms: [THREE.Group, THREE.Group];
  crest: THREE.Group;
  /** A soft ring on the floor under the child's runner, so you can always find yourself. */
  ring?: THREE.Mesh;
}

function limb(color: number, w: number, len: number, end: number, endColor: number): THREE.Group {
  return new ModelBuilder().cyl(color, w, w * 1.1, len, 7, { y: -len }).ball(endColor, end, 0, { y: -len - end * 0.4 }).build();
}

/** A runner in a puffy foam suit with a letter or punctuation crest. */
export function runnerModel(look: RunnerLook, opts: { ring?: boolean } = {}): RunnerModel {
  const group = new THREE.Group();
  const body = new THREE.Group();
  const b = new ModelBuilder();
  // The puffy suit: a round belly, a padded belt and a hood.
  b.add(look.suit, wobble(new THREE.SphereGeometry(0.44, 10, 8), 0.03, 4), { y: 0.72, sy: 1.05 });
  b.cyl(look.trim, 0.43, 0.44, 0.1, 10, { y: 0.6 });
  b.add(look.suit, new THREE.SphereGeometry(0.36, 10, 8), { y: 1.28, z: -0.06 });
  // The face peeks out of the hood.
  b.add(look.skin, new THREE.SphereGeometry(0.25, 10, 8), { y: 1.27, z: 0.1, sz: 0.85 });
  b.box(C.ink, 0.05, 0.08, 0.03, { x: -0.09, y: 1.28, z: 0.31 });
  b.box(C.ink, 0.05, 0.08, 0.03, { x: 0.09, y: 1.28, z: 0.31 });
  b.ball(C.cheek, 0.04, 0, { x: -0.15, y: 1.21, z: 0.28 });
  b.ball(C.cheek, 0.04, 0, { x: 0.15, y: 1.21, z: 0.28 });
  b.box(C.ink, 0.1, 0.025, 0.03, { y: 1.17, z: 0.315 });
  // A number patch on the belly, in the trim color.
  b.add(look.trim, new THREE.CircleGeometry(0.15, 10), { y: 0.82, z: 0.44 });
  body.add(b.build());
  const hat = look.hat ?? 'none';
  if (hat !== 'none') {
    const hb = new ModelBuilder();
    hatShape(hb, hat, hat === 'crown' ? 0xffd23f : look.trim === C.white ? look.suit : look.trim, hat === 'party' || hat === 'bow' ? C.white : look.suit);
    body.add(hb.build());
  }
  const crest = new ModelBuilder();
  crestShape(crest, look.crest, look.trim, 0);
  const crestGroup = crest.build();
  crestGroup.position.set(0, 1.56 + HAT_HEIGHT[hat], -0.04);
  body.add(crestGroup);
  group.add(body);

  const legL = limb(look.suit, 0.11, 0.26, 0.13, C.shoe);
  const legR = limb(look.suit, 0.11, 0.26, 0.13, C.shoe);
  legL.position.set(-0.17, 0.38, 0);
  legR.position.set(0.17, 0.38, 0);
  const armL = limb(look.suit, 0.09, 0.3, 0.11, look.trim);
  const armR = limb(look.suit, 0.09, 0.3, 0.11, look.trim);
  armL.position.set(-0.44, 0.98, 0);
  armR.position.set(0.44, 0.98, 0);
  armL.rotation.z = -0.35;
  armR.rotation.z = 0.35;
  body.add(armL, armR);
  group.add(legL, legR);
  let ring: THREE.Mesh | undefined;
  if (opts.ring) {
    ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 24), mat(C.yellow, { emissive: 0x7a5a00, transparent: 0.85 }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.04;
    group.add(ring);
  }
  group.traverse((o) => {
    if (o instanceof THREE.Mesh && o !== ring) o.castShadow = true;
  });
  if (look.scale) group.scale.setScalar(look.scale);
  return { group, body, legs: [legL, legR], arms: [armL, armR], crest: crestGroup, ring };
}

/** Pose a runner: `stride` is distance run, `speed` how fast, plus jumping, diving and dizziness. */
export function poseRunner(m: RunnerModel, o: { stride: number; speed: number; air: boolean; dive: boolean; stun: boolean; t: number }): void {
  const run = Math.min(1, Math.abs(o.speed) / 8);
  const ph = o.stride * 2.1;
  const swing = Math.sin(ph) * 0.9 * run;
  if (o.dive) {
    m.body.rotation.x = 1.15;
    m.body.position.set(0, -0.2, 0.2);
    m.legs[0].rotation.x = m.legs[1].rotation.x = -1.2;
    m.arms[0].rotation.x = m.arms[1].rotation.x = -2.6;
  } else if (o.air) {
    m.body.rotation.x = 0.1;
    m.body.position.set(0, 0, 0);
    m.legs[0].rotation.x = 0.6;
    m.legs[1].rotation.x = -0.3;
    m.arms[0].rotation.x = m.arms[1].rotation.x = -2.4;
  } else {
    m.body.rotation.x = 0.18 * run;
    m.body.position.set(0, Math.abs(Math.sin(ph)) * 0.06 * run, 0);
    m.legs[0].rotation.x = swing;
    m.legs[1].rotation.x = -swing;
    m.arms[0].rotation.x = -swing * 0.8;
    m.arms[1].rotation.x = swing * 0.8;
  }
  // Dizzy after a bump: the crest wobbles.
  m.crest.rotation.z = o.stun ? Math.sin(o.t * 18) * 0.35 : 0;
  m.body.rotation.z = o.stun ? Math.sin(o.t * 12) * 0.12 : 0;
}

/** A finish dance, `t` seconds in. Returns how high to lift the whole runner. */
export function danceRunner(m: RunnerModel, dance: Dance, t: number): number {
  m.body.position.set(0, 0, 0);
  m.body.rotation.set(0, 0, 0);
  m.legs[0].rotation.x = m.legs[1].rotation.x = 0;
  m.crest.rotation.z = 0;
  let up = 0;
  const lift = (y: number) => (up = y);
  switch (dance) {
    case 'hop': {
      const ph = (t * 2.2) % 1;
      lift(Math.sin(ph * Math.PI) * 0.45);
      m.arms[0].rotation.x = m.arms[1].rotation.x = -2.6;
      break;
    }
    case 'spin':
      m.body.rotation.y = t * 6;
      m.arms[0].rotation.x = m.arms[1].rotation.x = -1.4;
      lift(Math.abs(Math.sin(t * 3)) * 0.15);
      break;
    case 'wave':
      m.arms[0].rotation.x = 0;
      m.arms[1].rotation.x = -2.9 + Math.sin(t * 9) * 0.45;
      m.body.rotation.z = Math.sin(t * 4.5) * 0.08;
      break;
    case 'flip': {
      const ph = (t * 0.8) % 1;
      if (ph < 0.5) {
        const k = ph / 0.5;
        lift(Math.sin(k * Math.PI) * 1.2);
        m.body.rotation.x = -k * Math.PI * 2;
        m.legs[0].rotation.x = m.legs[1].rotation.x = 0.8;
      }
      m.arms[0].rotation.x = m.arms[1].rotation.x = -2.6;
      break;
    }
    case 'bow': {
      // A slow, grand bow to the crowd, then up again with both arms high.
      const ph = (t * 0.5) % 1;
      const k = ph < 0.4 ? Math.sin((ph / 0.4) * Math.PI) : 0;
      m.body.rotation.x = k * 0.9;
      m.arms[0].rotation.x = ph < 0.4 ? -0.3 : -2.8;
      m.arms[1].rotation.x = ph < 0.4 ? 0.6 : -2.8;
      break;
    }
    case 'wiggle':
      m.body.rotation.z = Math.sin(t * 10) * 0.25;
      m.body.position.x = Math.sin(t * 5) * 0.12;
      m.arms[0].rotation.x = Math.sin(t * 10) * 1.2;
      m.arms[1].rotation.x = -Math.sin(t * 10) * 1.2;
      m.legs[0].rotation.x = Math.sin(t * 10) * 0.4;
      m.legs[1].rotation.x = -Math.sin(t * 10) * 0.4;
      break;
  }
  return up;
}

// ── The cast ──

/** Coach Rosa Ibarra: tracksuit, visor, whistle and a megaphone. */
export function coachRosa(): THREE.Group {
  const skin = 0xb07a52;
  const b = new ModelBuilder();
  b.cyl(C.navy, 0.13, 0.15, 0.72, 7, { x: -0.13 }).cyl(C.navy, 0.13, 0.15, 0.72, 7, { x: 0.13 });
  b.box(C.white, 0.2, 0.1, 0.3, { x: -0.13, z: 0.05 }).box(C.white, 0.2, 0.1, 0.3, { x: 0.13, z: 0.05 });
  b.cyl(C.coral, 0.3, 0.33, 0.7, 8, { y: 0.72 });
  b.box(C.white, 0.06, 0.66, 0.02, { x: -0.19, y: 0.74, z: 0.29 }).box(C.white, 0.06, 0.66, 0.02, { x: 0.19, y: 0.74, z: 0.29 });
  b.cyl(skin, 0.08, 0.09, 0.12, 6, { y: 1.42 });
  b.add(skin, wobble(new THREE.IcosahedronGeometry(0.25, 1), 0.02, 9), { y: 1.7 });
  b.add(C.hair, new THREE.SphereGeometry(0.27, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2.2), { y: 1.72, z: -0.02 });
  b.ball(C.hair, 0.15, 1, { y: 1.76, z: -0.3 });
  // Visor.
  b.cyl(C.yellow, 0.27, 0.27, 0.06, 12, { y: 1.83 });
  b.box(C.yellow, 0.36, 0.03, 0.2, { y: 1.83, z: 0.3 });
  b.box(C.ink, 0.05, 0.07, 0.03, { x: -0.09, y: 1.7, z: 0.23 }).box(C.ink, 0.05, 0.07, 0.03, { x: 0.09, y: 1.7, z: 0.23 });
  b.box(0x8a3a3a, 0.12, 0.03, 0.03, { y: 1.58, z: 0.23 });
  // Whistle on a cord.
  b.cyl(C.yellow, 0.05, 0.05, 0.08, 6, { y: 1.12, z: 0.32, rx: Math.PI / 2 });
  const g = b.build();
  // The arms: one holds up the megaphone.
  const arm = new ModelBuilder().cyl(C.coral, 0.08, 0.09, 0.55, 6, { y: -0.55 }).ball(skin, 0.09, 0, { y: -0.62 }).build();
  arm.position.set(-0.36, 1.35, 0);
  arm.rotation.z = -0.25;
  const arm2 = new ModelBuilder()
    .cyl(C.coral, 0.08, 0.09, 0.5, 6, { y: -0.5 })
    .ball(skin, 0.09, 0, { y: -0.56 })
    .cyl(C.red, 0.07, 0.22, 0.4, 10, { y: -0.95, z: 0.05 })
    .cyl(C.white, 0.22, 0.23, 0.04, 10, { y: -1.0 })
    .build();
  arm2.position.set(0.36, 1.35, 0);
  arm2.rotation.set(-2.5, 0, 0.35);
  g.add(arm, arm2);
  g.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });
  return g;
}

/** Echo the parrot, who reads the signs out loud. */
export function echoParrot(): { group: THREE.Group; wings: [THREE.Group, THREE.Group] } {
  const group = new THREE.Group();
  const b = new ModelBuilder();
  b.add(C.green, wobble(new THREE.SphereGeometry(0.32, 9, 7), 0.02, 3), { y: 0.42, sy: 1.25 });
  b.add(C.yellow, new THREE.SphereGeometry(0.22, 8, 6), { y: 0.36, z: 0.14, sy: 1.2 });
  b.add(C.green, new THREE.SphereGeometry(0.24, 9, 7), { y: 0.88 });
  b.add(C.red, new THREE.SphereGeometry(0.12, 6, 5), { y: 1.1, z: -0.02 });
  b.add(C.yellow, new THREE.ConeGeometry(0.08, 0.2, 6), { y: 0.84, z: 0.26, rx: Math.PI / 2 + 0.4 });
  b.ball(C.white, 0.06, 0, { x: -0.11, y: 0.93, z: 0.17 }).ball(C.white, 0.06, 0, { x: 0.11, y: 0.93, z: 0.17 });
  b.ball(C.ink, 0.03, 0, { x: -0.115, y: 0.93, z: 0.22 }).ball(C.ink, 0.03, 0, { x: 0.115, y: 0.93, z: 0.22 });
  b.box(C.teal, 0.12, 0.42, 0.06, { y: -0.05, z: -0.3, rx: 0.5 });
  b.box(C.red, 0.1, 0.32, 0.05, { y: -0.12, z: -0.36, rx: 0.6 });
  b.cyl(C.orange, 0.03, 0.03, 0.14, 5, { x: -0.1, y: -0.02 }).cyl(C.orange, 0.03, 0.03, 0.14, 5, { x: 0.1, y: -0.02 });
  group.add(b.build());
  const wing = () => new ModelBuilder().box(C.teal, 0.08, 0.42, 0.3, { y: -0.42 }).box(C.yellow, 0.07, 0.12, 0.28, { y: -0.48 }).build();
  const wl = wing();
  const wr = wing();
  wl.position.set(-0.3, 0.68, 0);
  wr.position.set(0.3, 0.68, 0);
  wl.rotation.z = -0.15;
  wr.rotation.z = 0.15;
  group.add(wl, wr);
  group.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });
  return { group, wings: [wl, wr] };
}
