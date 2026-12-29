import * as THREE from 'three';
import type { LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import type { Vec3 } from '../../kit/race/track';
import { ModelBuilder, mat, rand } from '../../kit/world/lowpoly/shapes';
import { GATE_TITLE, LONG_KINDS, MARK_NAMES, type GateKind } from './content';
import { BRIDGE_HALF, HALF_WIDTH, PAGE, blocksAt, bridgeTilt, doorCenter, pageLift, ramOut, sweeperAngle, type CourseSpec, type Theme } from './course';
import { C } from './models';

/**
 * Bounce Bay: the Splash Start course drawn in low-poly 3D. Striped foam
 * docks over a bright sea, bumpers in candy colors, a wobbly bridge, a
 * spinning foam sweeper, giant letter blocks rolling down a ramp, a conveyor
 * belt, the word gates, the finish arch and the podium, with stands full of
 * cheering fans along the way.
 */

export const COLORS = {
  sea: 0x2fa8d8,
  seaDeep: 0x1f7fb8,
  foam: 0xeaf7ff,
  deckA: 0xffe3a3,
  deckB: 0xffcf7a,
  side: 0xe39a4a,
  post: 0x8a5a3a,
  bumpers: [0xff5fa2, 0x3f8cff, 0x31c48d, 0xffc21a, 0x9b6bff],
  pad: 0xff4fa0,
  padRim: 0x2f2a5a,
  belt: 0x3a3a5a,
  chevron: 0xffd23f,
  gate: 0x2f2a5a,
  door: 0xfffaf0,
  doorEdge: 0x3f8cff,
  plank: 0xd9a066,
  plaza: 0xbdeaff,
};

/** The floor colors of each course's look. */
export const THEMES: Record<Theme, { deckA: number; deckB: number; side: number; plaza: number; post: number; sea: number }> = {
  docks: { deckA: COLORS.deckA, deckB: COLORS.deckB, side: COLORS.side, plaza: COLORS.plaza, post: COLORS.post, sea: COLORS.sea },
  // Page Turner: white paper with blue lines, red book covers for the sides, pencils for posts.
  book: { deckA: 0xfffdf3, deckB: 0xf6efdc, side: 0xc8423a, plaza: 0xe6eeff, post: 0xffc93a, sea: COLORS.sea },
  // Homophone Hills: green foam turf in two shades, with brown earth sides.
  hills: { deckA: 0x86dc5c, deckB: 0x72cc4c, side: 0x9a6a42, plaza: 0xdaf6c4, post: 0x7a5236, sea: COLORS.sea },
  // Punctuation Peak: snowy foam in pale blues, lilac rock sides, tall rock pillars.
  peak: { deckA: 0xe6f6ff, deckB: 0xcfe9fb, side: 0x8a7fd0, plaza: 0xf6f9ff, post: 0x7a6ab8, sea: 0x5fb4e0 },
  // Capital Castle: a bouncy castle in pink and blue, with pink tube sides.
  castle: { deckA: 0xffb8d4, deckB: 0xa8d8ff, side: 0xff6fa8, plaza: 0xfff0a8, post: 0xe85a9a, sea: 0x3fb8d8 },
  // The Grand Stage: a dark blue stage floor under the night lights.
  stage: { deckA: 0x464c9e, deckB: 0x383d84, side: 0x1f2256, plaza: 0x5a4cb0, post: 0x2a2a50, sea: 0x143466 },
};

/** The night sky of the Big Show (the Grand Stage and the Big Show's other races). */
export const NIGHT_LIGHTING = {
  sky: 0x141a44,
  fog: 0x1c2458,
  sun: 0xc8d6ff,
  sunIntensity: 1.5,
  hemiSky: 0x6a78e0,
  hemiGround: 0x3a2a50,
  hemiIntensity: 1.0,
  sunAzimuth: 210,
  sunElevation: 46,
  exposure: 1.15,
};

/** A world position on the course: `x` across, `h` above the floor. */
export type CoursePoint = (s: number, x?: number, h?: number) => THREE.Vector3;

/** A text picture for a sign or a door (blank where a canvas can't draw, as in tests). */
export function textTexture(lines: string[], o: { w?: number; h?: number; bg?: string; fg?: string; size?: number; sub?: string; edge?: string } = {}): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = o.w ?? 256;
  canvas.height = o.h ?? 256;
  let ctx: CanvasRenderingContext2D | null = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    ctx = null;
  }
  if (ctx) {
    ctx.fillStyle = o.bg ?? '#fffaf0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (o.edge) {
      ctx.strokeStyle = o.edge;
      ctx.lineWidth = canvas.width * 0.06;
      ctx.strokeRect(0, 0, canvas.width, canvas.height);
    }
    ctx.fillStyle = o.fg ?? '#1b1530';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const size = o.size ?? 64;
    const total = lines.length * size * 1.1 + (o.sub ? size * 0.6 : 0);
    let y = canvas.height / 2 - total / 2 + size * 0.55;
    for (const line of lines) {
      // Shrink long words so they fit the door.
      let fs = size;
      ctx.font = `600 ${fs}px Fredoka, "Atkinson Hyperlegible", sans-serif`;
      while (ctx.measureText(line).width > canvas.width * 0.88 && fs > 12) {
        fs -= 2;
        ctx.font = `600 ${fs}px Fredoka, "Atkinson Hyperlegible", sans-serif`;
      }
      ctx.fillText(line, canvas.width / 2, y);
      y += size * 1.1;
    }
    if (o.sub) {
      ctx.font = `600 ${Math.round(size * 0.4)}px "Atkinson Hyperlegible", sans-serif`;
      ctx.fillText(o.sub, canvas.width / 2, y - size * 0.15);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** What a door says: a word, or a big mark with its name under it. */
export function doorText(kind: GateKind, label: string): { lines: string[]; sub?: string; size: number } {
  if (kind === 'endmark') return { lines: [label], sub: MARK_NAMES[label] ?? '', size: 150 };
  if (LONG_KINDS.includes(kind) && label.length > 10) {
    const lines = wrapWords(label, label.length > 24 ? 12 : 11);
    return { lines, size: lines.length > 3 ? 32 : lines.length > 2 ? 38 : 44 };
  }
  return { lines: [label], size: label.length > 8 ? 54 : 70 };
}

/** Break a phrase into lines of about `width` letters, at the spaces. */
export function wrapWords(text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const w of text.split(' ')) {
    if (line && (line + ' ' + w).length > width) {
      lines.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) lines.push(line);
  return lines;
}

const v = (p: Vec3) => new THREE.Vector3(p.x, p.y, p.z);

function quad(b: ModelBuilder, color: number, a: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, e: THREE.Vector3): void {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z, a.x, a.y, a.z, d.x, d.y, d.z, e.x, e.y, e.z], 3));
  b.add(color, g);
}

export interface GateLook {
  kind: GateKind;
  doors: string[];
}

export interface CourseWorld {
  point: CoursePoint;
  /** Orientation of the course at `s` (x = left, y = up, z = forward). */
  basis(s: number): THREE.Quaternion;
  /** Extra height from the bridge tipping, at `s`, `x` and time `t`. */
  tiltLift(s: number, x: number, t: number): number;
  /** A pad squishes when someone bounces on it. */
  squish(s: number): void;
  /** Light the right door of gate `i` (after a wrong try). */
  glowDoor(gate: number, door: number | null): void;
  update(dt: number, t: number, opened: number[][]): void;
  finishAt: THREE.Vector3;
  podium: THREE.Vector3[];
}

export function buildCourse(lp: LowpolyRenderer, c: CourseSpec, gates: GateLook[], opts: { low?: boolean; night?: boolean } = {}): CourseWorld {
  const path = c.graph.path(c.path);
  const scene = lp.scene;
  const r = rand(11);
  const point: CoursePoint = (s, x = 0, h = 0) => v(path.point(s, x, h));
  const basisM = new THREE.Matrix4();
  const basis = (s: number) => {
    const f = path.at(s);
    basisM.makeBasis(new THREE.Vector3(-f.right.x, -f.right.y, -f.right.z), v(f.up), v(f.tangent));
    return new THREE.Quaternion().setFromRotationMatrix(basisM);
  };
  // The same, but with x = right and z = backward: for things laid out across the course (gates, pads).
  const across = (s: number) => {
    const f = path.at(s);
    basisM.makeBasis(v(f.right), v(f.up), new THREE.Vector3(-f.tangent.x, -f.tangent.y, -f.tangent.z));
    return new THREE.Quaternion().setFromRotationMatrix(basisM);
  };
  const yaw = (s: number) => {
    const t = path.at(s).tangent;
    return Math.atan2(t.x, t.z);
  };
  const seaY = c.sea;
  const theme = THEMES[c.theme];
  const len = path.length;

  // ── The sea ──
  const seaGeo = new THREE.PlaneGeometry(900, 900, opts.low ? 20 : 60, opts.low ? 20 : 60);
  seaGeo.rotateX(-Math.PI / 2);
  const seaPos = seaGeo.getAttribute('position') as THREE.BufferAttribute;
  const seaBase = Float32Array.from(seaPos.array as Float32Array);
  const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({ color: opts.night && c.theme !== 'stage' ? 0x1d4a86 : theme.sea, flatShading: true, roughness: 0.35, metalness: 0.05 }));
  sea.position.set(0, seaY, 200);
  sea.receiveShadow = true;
  scene.add(sea);

  // ── The floor: striped foam docks, each stretch its own way ──
  const deck = new ModelBuilder();
  const posts = new ModelBuilder();
  const bumpers = new ModelBuilder();
  const step = 2;
  for (const st of c.stretches) {
    if (st.kind === 'gap' || st.kind === 'bridge' || st.kind === 'flip') continue;
    const hw = HALF_WIDTH;
    for (let s = st.from; s < st.to - 0.01; s += step) {
      const s2 = Math.min(st.to, s + step);
      const stripe = Math.floor(s / 4) % 2 === 0;
      const top =
        st.kind === 'belt' ? COLORS.belt : st.kind === 'plaza' ? theme.plaza : st.kind === 'bouncy' ? (stripe ? 0xff8ac0 : 0xffd23f) : stripe ? theme.deckA : theme.deckB;
      const a = point(s, -hw);
      const b = point(s, hw);
      const cc = point(s2, hw);
      const d = point(s2, -hw);
      quad(deck, top, a, d, cc, b);
      // A book's page has blue lines and a red margin.
      if (c.theme === 'book' && st.kind !== 'belt' && st.kind !== 'plaza') {
        const lift = new THREE.Vector3(0, 0.015, 0);
        const l1 = point(s + 0.9, -hw).add(lift);
        const l2 = point(s + 0.9, hw).add(lift);
        const l3 = point(s + 1.05, hw).add(lift);
        const l4 = point(s + 1.05, -hw).add(lift);
        quad(deck, 0x9cc2f0, l1, l4, l3, l2);
        const m1 = point(s, -hw + 1.6).add(lift);
        const m2 = point(s, -hw + 1.75).add(lift);
        const m3 = point(s2, -hw + 1.75).add(lift);
        const m4 = point(s2, -hw + 1.6).add(lift);
        quad(deck, 0xf07a7a, m1, m4, m3, m2);
      }
      // A bouncy floor is puffy: soft round humps all over it.
      if (st.kind === 'bouncy') {
        for (let k = 0; k < 3; k++) {
          const p = point(s + 1, -hw + 2.2 + k * 4.8 + (Math.floor(s / 2) % 2) * 1.2, 0);
          deck.ball(stripe ? 0xffa6cf : 0xffe27a, 0.9, 1, { x: p.x, y: p.y - 0.25, z: p.z, sy: 0.35 });
        }
      }
      // The sides of the deck.
      const down = new THREE.Vector3(0, -0.7, 0);
      quad(deck, theme.side, a.clone().add(down), a, d, d.clone().add(down));
      quad(deck, theme.side, b, b.clone().add(down), cc.clone().add(down), cc);
      // Bumpers along both edges, in candy colors.
      const col = COLORS.bumpers[Math.floor(s / step) % COLORS.bumpers.length];
      for (const side of [-1, 1]) {
        const p = point(s + step / 2, side * (hw + 0.15), 0);
        bumpers.box(col, 0.4, 0.55, step - 0.12, { x: p.x, y: p.y, z: p.z, ry: yaw(s + step / 2) });
      }
      // Posts down into the sea every few meters.
      if (Math.round(s) % 12 === 0) {
        for (const side of [-1, 1]) {
          const p = point(s, side * (hw - 0.6), 0);
          const hgt = p.y - seaY + 1.5;
          posts.cyl(theme.post, 0.3, 0.35, hgt, 7, { x: p.x, y: seaY - 1.5, z: p.z });
        }
      }
    }
    // The end of a dock before a gap or a flip floor gets a striped edge.
    if (c.stretches.some((o) => (o.kind === 'gap' || o.kind === 'flip') && Math.abs(o.from - st.to) < 0.01)) {
      for (let i = 0; i < 7; i++) {
        const p = point(st.to - 0.3, -hw + 1 + i * 2, 0);
        deck.box(i % 2 ? C.white : C.red, 2, 0.08, 0.6, { x: p.x, y: p.y, z: p.z, ry: yaw(st.to) });
      }
    }
  }
  scene.add(deck.build(), posts.build(), bumpers.build());

  // ── The wobble bridge: planks that tip together ──
  const bridges = c.stretches.filter((s) => s.kind === 'bridge');
  const planks: Array<{ mesh: THREE.Group; s: number }> = [];
  for (const bridge of bridges) {
    for (let s = bridge.from + 1; s < bridge.to; s += 2) {
      const pl = new ModelBuilder()
        .box(COLORS.plank, BRIDGE_HALF * 2, 0.3, 1.8, { y: -0.3 })
        .box(Math.floor(s / 2) % 2 ? 0xff5fa2 : 0x3f8cff, 0.3, 0.2, 1.8, { x: -BRIDGE_HALF + 0.15, y: -0.1 })
        .box(Math.floor(s / 2) % 2 ? 0x3f8cff : 0xff5fa2, 0.3, 0.2, 1.8, { x: BRIDGE_HALF - 0.15, y: -0.1 })
        .build();
      pl.position.copy(point(s));
      pl.quaternion.copy(basis(s));
      scene.add(pl);
      planks.push({ mesh: pl, s });
    }
    // Big floats under each end.
    for (const s of [bridge.from, bridge.to]) {
      const f = new ModelBuilder().cyl(C.yellow, 1.2, 1.2, 1.6, 10, { y: -0.8 }).cyl(C.red, 1.22, 1.22, 0.3, 10, { y: -0.2 }).build();
      f.position.copy(point(s, 0, -0.9));
      scene.add(f);
    }
  }
  const bridgeQ = new THREE.Quaternion();
  const axisZ = new THREE.Vector3(0, 0, 1);

  // ── Flip-page floors: each page lifts from its back edge and drops again ──
  const pages: Array<{ hinge: THREE.Group; k: number; s: number }> = [];
  for (const st of c.stretches.filter((x) => x.kind === 'flip')) {
    const n = Math.round((st.to - st.from) / PAGE);
    for (let k = 0; k < n; k++) {
      const s0 = st.from + k * PAGE;
      const hinge = new THREE.Group();
      hinge.position.copy(point(s0));
      hinge.quaternion.copy(basis(s0));
      const pg = new ModelBuilder().box(k % 2 ? 0xfffdf3 : 0xf6efdc, HALF_WIDTH * 2, 0.16, PAGE - 0.12, { y: -0.08, z: PAGE / 2 });
      for (let line = 0; line < 3; line++) pg.box(0x9cc2f0, HALF_WIDTH * 2 - 0.6, 0.02, 0.08, { y: 0.01, z: 0.8 + line * 1.1 });
      pg.box(0xf07a7a, 0.08, 0.02, PAGE - 0.3, { x: HALF_WIDTH - 1.7, y: 0.01, z: PAGE / 2 });
      hinge.add(pg.build());
      scene.add(hinge);
      pages.push({ hinge, k, s: s0 });
    }
    // The book's spine under the pages, sunk in the water.
    const sp = new ModelBuilder().box(0xc8423a, HALF_WIDTH * 2 + 1, 1, st.to - st.from, { y: -1.4, z: (st.to - st.from) / 2 }).build();
    sp.position.copy(point(st.from, 0, seaY - point(st.from).y + 0.2));
    sp.quaternion.copy(basis(st.from));
    scene.add(sp);
  }
  const pageQ = new THREE.Quaternion();
  const axisX = new THREE.Vector3(1, 0, 0);

  // ── Ink puddles ──
  for (const ink of c.inks) {
    const blob = new ModelBuilder();
    const g = new THREE.CircleGeometry(ink.r, 14);
    g.rotateX(-Math.PI / 2);
    blob.add(0x1d2050, g, { y: 0.03 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      const sg = new THREE.CircleGeometry(ink.r * 0.28, 8);
      sg.rotateX(-Math.PI / 2);
      blob.add(0x1d2050, sg, { x: Math.cos(a) * ink.r * 1.05, y: 0.03, z: Math.sin(a) * ink.r * 1.05 });
    }
    const m = blob.build({ shadows: false, emissive: { [0x1d2050]: 0x0c0e2a } });
    m.position.copy(point(ink.s, ink.x, 0));
    m.quaternion.copy(basis(ink.s));
    scene.add(m);
  }

  // ── Bounce pads ──
  const padMeshes = c.pads.map((p) => {
    const g = new THREE.Group();
    const m = new ModelBuilder()
      .box(COLORS.padRim, HALF_WIDTH * 2 - 0.2, 0.18, 3, { y: -0.02 })
      .box(COLORS.pad, HALF_WIDTH * 2 - 0.8, 0.12, 2.4, { y: 0.1 })
      .build({ emissive: { [COLORS.pad]: 0x40102a } });
    for (let i = 0; i < 5; i++) m.add(new ModelBuilder().cyl(C.white, 0.35, 0.35, 0.03, 12, { x: -5.2 + i * 2.6, y: 0.23 }).build());
    g.add(m);
    g.position.copy(point(p.s));
    g.quaternion.copy(across(p.s));
    scene.add(g);
    return { g, s: p.s, squish: 0 };
  });

  // ── The foam sweeper ──
  const sweepers = c.sweepers.map((sw) => {
    const base = new THREE.Group();
    base.position.copy(point(sw.s));
    base.quaternion.copy(across(sw.s));
    base.add(
      new ModelBuilder()
        .cyl(COLORS.padRim, 1.1, 1.3, 0.3, 12)
        .cyl(C.yellow, 0.55, 0.55, 1.4, 10, { y: 0.3 })
        .cyl(C.red, 0.7, 0.55, 0.4, 10, { y: 1.6 })
        .build(),
    );
    const arm = new THREE.Group();
    arm.position.y = sw.height;
    const bar = new ModelBuilder();
    const segs = 8;
    for (let i = 0; i < segs; i++) {
      const z = -sw.arm + (i + 0.5) * ((sw.arm * 2) / segs);
      bar.add(i % 2 ? 0xff5fa2 : C.white, new THREE.CylinderGeometry(0.32, 0.32, (sw.arm * 2) / segs, 8), { z, rx: Math.PI / 2 });
    }
    bar.ball(C.yellow, 0.42, 1, { z: sw.arm }).ball(C.yellow, 0.42, 1, { z: -sw.arm });
    arm.add(bar.build());
    base.add(arm);
    scene.add(base);
    return { sw, arm };
  });

  // ── Rolling letter blocks ──
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const letterMats = new Map<number, THREE.MeshStandardMaterial>();
  const blockColors = ['#ff5fa2', '#3f8cff', '#31c48d', '#ffc21a', '#9b6bff', '#ff8a2a'];
  const letterMat = (i: number) => {
    let m = letterMats.get(i);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ map: textTexture([letters[i]], { bg: blockColors[i % blockColors.length], fg: '#ffffff', size: 170, edge: '#ffffff' }), flatShading: true, roughness: 0.7 });
      letterMats.set(i, m);
    }
    return m;
  };
  // Punctuation Peak rolls round foam dots, each with a mark on it.
  const marks = ['.', ',', '?', '!', "'"];
  const markMats = marks.map((mk, i) => new THREE.MeshStandardMaterial({ map: textTexture([mk], { bg: blockColors[(i + 2) % blockColors.length], fg: '#ffffff', size: 200 }), flatShading: true, roughness: 0.7 }));
  const size = c.blocks[0]?.size ?? 1.5;
  const blockGeo = new THREE.BoxGeometry(size, size, size);
  const dotGeo = new THREE.IcosahedronGeometry(size / 2, 1);
  const blockPool: THREE.Mesh[] = [];
  const blockMesh = (k: number) => {
    while (blockPool.length <= k) {
      const m = new THREE.Mesh(blockGeo, letterMat(0));
      m.castShadow = true;
      scene.add(m);
      blockPool.push(m);
    }
    return blockPool[k];
  };
  // A ramp edge with arrows down, where the blocks come from.
  for (const b of c.blocks) {
    const top = point(b.top + 1, 0, 0);
    const chute = new ModelBuilder().box(COLORS.gate, HALF_WIDTH * 2 + 1, 3.2, 1, { y: 0 }).box(C.yellow, HALF_WIDTH * 2 + 1.2, 0.4, 1.1, { y: 3.1 }).build();
    chute.position.copy(top);
    chute.quaternion.copy(across(b.top + 1));
    // The chute has openings: it sits up high so blocks drop out under it.
    chute.position.y += 2.2;
    scene.add(chute);
  }

  // ── The conveyor belt's moving chevrons ──
  // A belt that pushes back has red chevrons pointing back.
  const belts = c.stretches.filter((s) => s.kind === 'belt');
  const chevrons: Array<{ g: THREE.Group; belt: (typeof belts)[number]; i: number; n: number; back: boolean }> = [];
  const chevGap = 4;
  for (const belt of belts) {
    const n = Math.floor((belt.to - belt.from) / chevGap);
    const back = (belt.push ?? 4) < 0;
    const col = back ? 0xff5a5a : COLORS.chevron;
    for (let i = 0; i < n; i++) {
      const g = new ModelBuilder()
        .box(col, 4, 0.05, 0.5, { x: -1.6, ry: back ? -0.6 : 0.6 })
        .box(col, 4, 0.05, 0.5, { x: 1.6, ry: back ? 0.6 : -0.6 })
        .build({ emissive: { [col]: back ? 0x400a0a : 0x3a2a00 }, shadows: false });
      scene.add(g);
      chevrons.push({ g, belt, i, n, back });
    }
  }

  // ── Foam rams in the castle walls ──
  const rams = c.pushers.map((p) => {
    const base = new THREE.Group();
    base.position.copy(point(p.s));
    base.quaternion.copy(across(p.s));
    // A little tower in the wall that the ram comes out of.
    base.add(
      new ModelBuilder()
        .box(0xff6fa8, 1.6, 3, 2.8, { x: p.side * (HALF_WIDTH + 1.1), y: 1.5 })
        .cyl(0xffd23f, 0, 1.3, 1.4, 8, { x: p.side * (HALF_WIDTH + 1.1), y: 3.7 })
        .build(),
    );
    const ram = new THREE.Group();
    const head = new ModelBuilder()
      .add(0x3f8cff, new THREE.CylinderGeometry(1.1, 1.1, 0.9, 12), { rz: Math.PI / 2 })
      .add(C.white, new THREE.CylinderGeometry(0.75, 0.75, 0.95, 12), { rz: Math.PI / 2 })
      .box(0xff8ac0, p.reach + 0.4, 0.6, 0.6, { x: p.side * ((p.reach + 0.4) / 2 + 0.4) })
      .build();
    ram.add(head);
    ram.position.y = 1;
    base.add(ram);
    scene.add(base);
    return { p, ram };
  });

  // ── The gates ──
  // Only the gates in play (a practice lap uses just the first few).
  const gateObjs = c.gates.slice(0, gates.length).map((gs, gi) => {
    const look = gates[gi];
    const root = new THREE.Group();
    root.position.copy(point(gs.s));
    root.quaternion.copy(across(gs.s));
    const frame = new ModelBuilder()
      .box(COLORS.gate, 0.6, 4.4, 0.6, { x: -HALF_WIDTH - 0.4 })
      .box(COLORS.gate, 0.6, 4.4, 0.6, { x: HALF_WIDTH + 0.4 })
      .box(COLORS.gate, HALF_WIDTH * 2 + 1.4, 0.7, 0.7, { y: 3.4 })
      .ball(C.yellow, 0.5, 1, { x: -HALF_WIDTH - 0.4, y: 4.6 })
      .ball(C.yellow, 0.5, 1, { x: HALF_WIDTH + 0.4, y: 4.6 })
      .build();
    root.add(frame);
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.62), new THREE.MeshBasicMaterial({ map: textTexture([GATE_TITLE[look.kind]], { w: 512, h: 64, bg: '#2f2a5a', fg: '#ffd23f', size: 44 }) }));
    banner.position.set(0, 3.75, 0.37);
    root.add(banner);
    const n = look.doors.length;
    const w = (HALF_WIDTH * 2) / n;
    // Dividers between the doors.
    for (let i = 1; i < n; i++) root.add(new ModelBuilder().box(COLORS.gate, 0.3, 3.1, 0.5, { x: -HALF_WIDTH + i * w }).build());
    const doors = look.doors.map((label, di) => {
      const hinge = new THREE.Group();
      hinge.position.set(doorCenter(di, n) - w / 2 + 0.15, 0, 0);
      const t = doorText(look.kind, label);
      const tex = textTexture(t.lines, { w: 256, h: 256, size: Math.round(t.size * (n > 3 ? 0.85 : 1)), sub: t.sub, edge: '#3f8cff' });
      const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: 0x000000 });
      const edge = mat(COLORS.doorEdge);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 2.9, 0.25), [edge, edge, edge, edge, face, face]);
      panel.position.set((w - 0.3) / 2, 1.45, 0);
      panel.castShadow = true;
      hinge.add(panel);
      root.add(hinge);
      return { hinge, face };
    });
    scene.add(root);
    return { root, doors };
  });

  // ── Start, finish and the podium ──
  const arch = (s: number, text: string, color: number) => {
    const g = new ModelBuilder()
      .box(color, 0.8, 5.2, 0.8, { x: -HALF_WIDTH - 0.6 })
      .box(color, 0.8, 5.2, 0.8, { x: HALF_WIDTH + 0.6 })
      .box(color, HALF_WIDTH * 2 + 2, 1.2, 0.9, { y: 4.4 })
      .build();
    g.position.copy(point(s));
    g.quaternion.copy(across(s));
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.05), new THREE.MeshBasicMaterial({ map: textTexture([text], { w: 512, h: 80, bg: '#1b1530', fg: '#ffffff', size: 58 }) }));
    sign.position.set(0, 5, 0.47);
    g.add(sign);
    scene.add(g);
  };
  arch(c.start + 3, 'START', 0x3f8cff);
  arch(c.finish, 'FINISH', 0xff5fa2);
  // The checkered finish line.
  const check = new ModelBuilder();
  for (let i = 0; i < 14; i++)
    for (let j = 0; j < 2; j++) {
      const p = point(c.finish - 0.5 + j * 1, -HALF_WIDTH + 0.5 + i, 0.02);
      check.box((i + j) % 2 ? C.white : C.ink, 1, 0.03, 1, { x: p.x, y: p.y, z: p.z, ry: yaw(c.finish) });
    }
  scene.add(check.build({ shadows: false }));
  const podiumS = c.finish + 18;
  const podium: THREE.Vector3[] = [];
  const heights = [1.5, 1.0, 0.7];
  const xs = [0, -2.4, 2.4];
  const pod = new ModelBuilder();
  heights.forEach((ht, i) => {
    const p = point(podiumS, xs[i], 0);
    pod.box([C.yellow, 0xd8dbe6, 0xe6a060][i], 2.2, ht, 2.2, { x: p.x, y: p.y, z: p.z, ry: yaw(podiumS) });
    podium.push(p.clone().add(new THREE.Vector3(0, ht, 0)));
  });
  scene.add(pod.build());

  // ── The stands, fans, balloons and buoys ──
  const fans: Array<{ m: THREE.Group; phase: number }> = [];
  const standAt = [60, 150, 240, 330, c.finish - 5].filter((s) => s < c.finish);
  for (const s of standAt) {
    for (const side of [-1, 1]) {
      if (s === 150 && side === 1 && c.theme === 'docks') continue;
      const p = point(s, side * (HALF_WIDTH + 7), 0);
      const g = new THREE.Group();
      g.position.set(p.x, seaY, p.z);
      g.rotation.y = yaw(s) + (side > 0 ? -Math.PI / 2 : Math.PI / 2);
      const st = new ModelBuilder();
      for (let row = 0; row < 4; row++) st.box(row % 2 ? 0x3f8cff : 0xff5fa2, 16, 1.2 + row * 1.2 - seaY, 1.6, { z: row * 1.6, y: 0 });
      g.add(st.build());
      const crowd = new THREE.Group();
      for (let row = 0; row < 4; row++)
        for (let k = 0; k < (opts.low ? 5 : 10); k++) {
          const col = [0xff5fa2, 0x3f8cff, 0x31c48d, 0xffc21a, 0x9b6bff, 0xff8a2a, 0xffffff][Math.floor(r() * 7)];
          const fan = new ModelBuilder()
            .ball(col, 0.38, 0, { y: 0.4 })
            .ball([0xf0c9a8, 0xa06b45, 0x6b4430, 0xd9a47a][Math.floor(r() * 4)], 0.26, 0, { y: 0.98 })
            .build({ shadows: false });
          fan.position.set(-7 + k * (14 / (opts.low ? 4 : 9)), 1.2 + row * 1.2 - seaY, row * 1.6);
          crowd.add(fan);
          fans.push({ m: fan, phase: r() * 6 });
        }
      g.add(crowd);
      scene.add(g);
    }
  }
  const balloons: Array<{ m: THREE.Group; base: THREE.Vector3; phase: number }> = [];
  for (let i = 0; i < (opts.low ? 8 : 20); i++) {
    const s = 10 + r() * (c.finish - 10);
    const side = r() < 0.5 ? -1 : 1;
    const p = point(s, side * (HALF_WIDTH + 4 + r() * 18), 6 + r() * 10);
    const col = COLORS.bumpers[i % COLORS.bumpers.length];
    const m = new ModelBuilder().ball(col, 0.9, 1, { sy: 1.15 }).cyl(C.white, 0.02, 0.02, 3, 4, { y: -4 }).build({ shadows: false });
    m.position.copy(p);
    scene.add(m);
    balloons.push({ m, base: p.clone(), phase: r() * 6 });
  }
  const buoys = new ModelBuilder();
  for (let i = 0; i < 16; i++) {
    const s = r() * len;
    const side = r() < 0.5 ? -1 : 1;
    const p = point(s, side * (HALF_WIDTH + 3 + r() * 30));
    buoys.cyl(i % 2 ? C.red : C.white, 0.5, 0.7, 1.2, 8, { x: p.x, y: seaY - 0.3, z: p.z });
  }
  scene.add(buoys.build());
  addScenery(scene, c, point, seaY, r, !!opts.low);
  const twinkle = opts.night || c.theme === 'stage' ? addNightLights(scene, c, point, seaY, r, !!opts.low) : null;
  // A toy lighthouse on a little island near the finish.
  const lhP = point(c.finish - 10, HALF_WIDTH + 26);
  const lh = new ModelBuilder()
    .cyl(0x9bd36a, 7, 8, 1.4, 10, { y: seaY - 0.4 })
    .cyl(C.white, 1.4, 2, 10, 10, { y: seaY + 1 })
    .cyl(C.red, 1.45, 1.6, 2, 10, { y: seaY + 4 })
    .cyl(C.red, 1.45, 1.6, 2, 10, { y: seaY + 8 })
    .cyl(C.yellow, 1.2, 1.2, 1.4, 8, { y: seaY + 11 })
    .cyl(C.red, 0, 1.6, 1.6, 8, { y: seaY + 12.4 })
    .build({ emissive: { [C.yellow]: 0x6a5000 } });
  lh.position.set(lhP.x, 0, lhP.z);
  if (c.theme === 'docks') scene.add(lh);

  const tiltLift = (s: number, x: number, t: number) => (bridges.some((b) => s > b.from && s < b.to) ? -x * Math.sin(bridgeTilt(t)) : 0);
  const glow: Array<number | null> = gateObjs.map(() => null);

  return {
    point,
    basis,
    tiltLift,
    finishAt: point(c.finish, 0, 0),
    podium,
    squish(s) {
      const p = padMeshes.find((m) => Math.abs(m.s - s) < 2);
      if (p) p.squish = 1;
    },
    glowDoor(gate, door) {
      glow[gate] = door;
    },
    update(dt, t, opened) {
      // Waves.
      if (!opts.low || Math.floor(t * 10) % 3 === 0) {
        for (let i = 0; i < seaPos.count; i++) {
          const x = seaBase[i * 3];
          const z = seaBase[i * 3 + 2];
          seaPos.setY(i, Math.sin(x * 0.08 + t * 1.2) * 0.25 + Math.cos(z * 0.07 + t * 0.9) * 0.25);
        }
        seaPos.needsUpdate = true;
        seaGeo.computeVertexNormals();
      }
      // The bridge tips.
      const tilt = bridgeTilt(t);
      for (const p of planks) {
        bridgeQ.setFromAxisAngle(axisZ, tilt);
        p.mesh.quaternion.copy(basis(p.s)).multiply(bridgeQ);
      }
      for (const p of pages) {
        const { angle } = pageLift(p.k, t);
        // A small shiver just before a page lifts, so you can see it coming.
        const soon = pageLift(p.k, t + 0.35).angle > 0 && angle === 0 ? Math.sin(t * 40) * 0.03 : 0;
        pageQ.setFromAxisAngle(axisX, -(angle + soon));
        p.hinge.quaternion.copy(basis(p.s)).multiply(pageQ);
      }
      for (const p of padMeshes) {
        p.squish = Math.max(0, p.squish - dt * 3);
        p.g.scale.y = 1 - p.squish * 0.5;
      }
      for (const s of sweepers) s.arm.rotation.y = -sweeperAngle(s.sw, t);
      // Blocks.
      const list = blocksAt(c, t);
      list.forEach((b, k) => {
        const m = blockMesh(k);
        m.visible = true;
        const dot = c.blocks[b.run].look === 'dot';
        m.geometry = dot ? dotGeo : blockGeo;
        m.material = dot ? markMats[b.letter % marks.length] : letterMat(b.letter);
        const sink = (1 - b.rise) * b.size;
        m.position.copy(point(b.s, b.x, b.size / 2 - sink));
        m.quaternion.copy(basis(b.s));
        m.rotateX(-b.roll);
      });
      for (let k = list.length; k < blockPool.length; k++) blockPool[k].visible = false;
      // Chevrons slide the way each belt pushes.
      for (const ch of chevrons) {
        const span = ch.n * chevGap;
        const move = ch.back ? -t * 3 : t * 4;
        const s = ch.belt.from + ((((ch.i * chevGap + move) % span) + span) % span);
        ch.g.position.copy(point(s, 0, 0.03));
        ch.g.quaternion.copy(basis(s));
      }
      // The rams pop out of the walls and back.
      for (const r of rams) r.ram.position.x = r.p.side * (HALF_WIDTH + 0.2 - r.p.reach * ramOut(r.p, t));
      // Doors swing open and back.
      gateObjs.forEach((g, gi) => {
        g.doors.forEach((d, di) => {
          const since = t - (opened[gi]?.[di] ?? -99);
          const open = since < 0 ? 0 : since < 0.25 ? since / 0.25 : since < 0.9 ? 1 : Math.max(0, 1 - (since - 0.9) / 0.35);
          d.hinge.rotation.y = -open * 1.45;
          const lit = glow[gi] === di;
          d.face.emissive.setHex(lit ? 0x2a6a20 : 0x000000);
          d.face.emissiveIntensity = lit ? 0.6 + Math.sin(t * 8) * 0.3 : 0;
        });
      });
      for (const f of fans) f.m.position.y += Math.sin(t * 6 + f.phase) * dt * 0.6;
      for (const b of balloons) b.m.position.y = b.base.y + Math.sin(t * 0.8 + b.phase) * 0.6;
      twinkle?.(t);
    },
  };
}

/** Extra scenery for each look: pencils and books for Page Turner, round green islands for Homophone Hills. */
function addScenery(scene: THREE.Scene, c: CourseSpec, point: CoursePoint, seaY: number, r: () => number, low: boolean): void {
  const len = c.graph.path(c.path).length;
  const b = new ModelBuilder();
  const count = low ? 7 : 16;
  for (let i = 0; i < count; i++) {
    const s = (i + 0.5) * (len / count);
    const side = i % 2 ? 1 : -1;
    const p = point(s, side * (HALF_WIDTH + 12 + r() * 22));
    const y = seaY;
    if (c.theme === 'book') {
      if (i % 3 === 0) {
        // A giant pencil standing in the water.
        const hgt = 9 + r() * 6;
        b.cyl(0xffc93a, 0.9, 0.9, hgt, 6, { x: p.x, y: y + hgt / 2 - 1, z: p.z });
        b.cyl(0xf2d2a2, 0, 0.9, 1.8, 6, { x: p.x, y: y + hgt + 0.1 - 1, z: p.z });
        b.cyl(0x2a2a3a, 0, 0.3, 0.6, 6, { x: p.x, y: y + hgt + 0.75 - 1, z: p.z });
        b.cyl(0xff9aa8, 0.9, 0.9, 1.2, 6, { x: p.x, y: y - 1.2, z: p.z });
      } else {
        // A stack of giant books.
        const cols = [0x3f8cff, 0xff5fa2, 0x31c48d, 0xffc21a, 0x9b6bff];
        let top = y - 0.4;
        const n = 2 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) {
          const t = 1.2 + r() * 0.6;
          b.box(cols[(i + k) % cols.length], 7 + r() * 2, t, 5 + r() * 1.5, { x: p.x, y: top + t / 2, z: p.z, ry: r() * 0.6 - 0.3 });
          b.box(0xfffaf0, 6.4, t * 0.7, 0.2, { x: p.x, y: top + t / 2, z: p.z + 2.6, ry: 0 });
          top += t;
        }
      }
    } else if (c.theme === 'peak') {
      // Snowy foam mountains with soft clouds drifting by, and giant punctuation marks.
      const hgt = 14 + r() * 16;
      const rad = 7 + r() * 6;
      b.cyl(0x9a8fe0, 0, rad, hgt, 7, { x: p.x, y: y + hgt / 2 - 1, z: p.z });
      b.cyl(0xffffff, 0, rad * 0.38, hgt * 0.38, 7, { x: p.x, y: y + hgt - hgt * 0.19 - 0.9, z: p.z });
      if (!low || i % 2) b.ball(0xffffff, 2.6 + r() * 2, 1, { x: p.x + side * 6, y: y + 10 + r() * 10, z: p.z + 4, sy: 0.5 });
      if (i % 4 === 1) {
        // A giant question mark, or an exclamation point, standing on the slopes.
        const q = point(s, side * (HALF_WIDTH + 7), 0);
        if (i % 8 === 1) {
          b.add(0xff5fa2, new THREE.TorusGeometry(1.6, 0.5, 6, 12, Math.PI * 1.4), { x: q.x, y: q.y + 5, z: q.z, rz: -0.6 });
          b.box(0xff5fa2, 1, 2, 1, { x: q.x, y: q.y + 2.6, z: q.z });
          b.ball(0xff5fa2, 0.6, 1, { x: q.x, y: q.y + 0.6, z: q.z });
        } else {
          b.box(0x3f8cff, 1.1, 4.2, 1.1, { x: q.x, y: q.y + 3.6, z: q.z });
          b.ball(0x3f8cff, 0.7, 1, { x: q.x, y: q.y + 0.7, z: q.z });
        }
      }
    } else if (c.theme === 'castle') {
      // Bouncy castle towers with pointed roofs and flags.
      const cols = [0xff6fa8, 0x3f8cff, 0xffd23f, 0x31c48d, 0x9b6bff];
      const col = cols[i % cols.length];
      const hgt = 7 + r() * 6;
      const rad = 2.2 + r() * 1.2;
      b.cyl(col, rad, rad, hgt, 10, { x: p.x, y: y + hgt / 2 - 0.5, z: p.z });
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        b.ball(col, 0.6, 0, { x: p.x + Math.cos(a) * rad, y: y + hgt - 0.3, z: p.z + Math.sin(a) * rad });
      }
      b.cyl(cols[(i + 2) % cols.length], 0, rad + 0.4, rad * 1.6, 10, { x: p.x, y: y + hgt + rad * 0.8, z: p.z });
      b.cyl(C.white, 0.08, 0.08, 2.4, 4, { x: p.x, y: y + hgt + rad * 1.6 + 1, z: p.z });
      b.box(cols[(i + 3) % cols.length], 1.4, 0.8, 0.08, { x: p.x + 0.7, y: y + hgt + rad * 1.6 + 1.7, z: p.z });
    } else if (c.theme === 'stage') {
      // Big screens on poles, with the show's colors.
      if (i % 2 === 0) {
        const col = [0xff5fa2, 0x3f8cff, 0x31c48d, 0xffc21a][(i / 2) % 4];
        b.cyl(0x2a2a50, 0.5, 0.6, 9, 6, { x: p.x, y: y + 4.5, z: p.z });
        b.box(0x1b1530, 9, 5, 0.6, { x: p.x, y: y + 11, z: p.z, ry: side > 0 ? -0.5 : 0.5 });
        b.box(col, 8.2, 4.2, 0.65, { x: p.x, y: y + 11, z: p.z, ry: side > 0 ? -0.5 : 0.5 });
      }
    } else if (c.theme === 'hills') {
      // A round green island with a tree or two and some flowers.
      const rad = 4 + r() * 5;
      b.add(i % 2 ? 0x7ed957 : 0x6cc84a, new THREE.SphereGeometry(rad, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), { x: p.x, y: y - 0.6, z: p.z, sy: 0.55 });
      if (r() < 0.7) {
        b.cyl(0x8a5a3a, 0.35, 0.45, 2.4, 6, { x: p.x, y: y + rad * 0.5 + 0.8, z: p.z });
        b.ball(0x3fa84a, 1.6, 1, { x: p.x, y: y + rad * 0.5 + 2.8, z: p.z });
      }
      for (let k = 0; k < 4; k++) {
        const a = r() * Math.PI * 2;
        b.ball([0xff5fa2, 0xffd23f, 0xffffff, 0x9b6bff][k], 0.35, 0, { x: p.x + Math.cos(a) * rad * 0.6, y: y + rad * 0.3, z: p.z + Math.sin(a) * rad * 0.6 });
      }
    }
  }
  if (c.theme !== 'docks') scene.add(b.build({ emissive: c.theme === 'stage' ? { 0xff5fa2: 0x6a1a40, 0x3f8cff: 0x1a3a7a, 0x31c48d: 0x105a3a, 0xffc21a: 0x6a4a00 } : {} }));
}

/** The lights of the Big Show at night: bulbs along the course, spotlights and stars. Returns what makes them twinkle. */
function addNightLights(scene: THREE.Scene, c: CourseSpec, point: CoursePoint, seaY: number, r: () => number, low: boolean): (t: number) => void {
  // A row of warm bulbs along both edges of the course.
  const bulbs = new ModelBuilder();
  const cols = [0xffe27a, 0xff8ac0, 0x8ad0ff, 0xb8ff8a];
  for (let s = 4; s < c.finish; s += low ? 8 : 4)
    for (const side of [-1, 1]) {
      const p = point(s, side * (HALF_WIDTH + 0.15), 0.75);
      bulbs.ball(cols[Math.floor(s / 4) % cols.length], 0.16, 0, { x: p.x, y: p.y, z: p.z });
    }
  const bulbMesh = bulbs.build({ shadows: false, emissive: { 0xffe27a: 0xffc23a, 0xff8ac0: 0xff5fa2, 0x8ad0ff: 0x3f8cff, 0xb8ff8a: 0x5ad040 } });
  scene.add(bulbMesh);
  // Spotlights: tall towers with soft cones of light sweeping the sky.
  const beams: Array<{ m: THREE.Mesh; phase: number }> = [];
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide });
  const towers = new ModelBuilder();
  for (let i = 0; i < (low ? 4 : 8); i++) {
    const s = (i + 0.5) * (c.finish / (low ? 4 : 8));
    const side = i % 2 ? 1 : -1;
    const p = point(s, side * (HALF_WIDTH + 16));
    towers.box(0x2a2a50, 1.2, 12, 1.2, { x: p.x, y: seaY + 6, z: p.z });
    towers.box(0xffe27a, 1.8, 1, 1.8, { x: p.x, y: seaY + 12.4, z: p.z });
    const cone = new THREE.ConeGeometry(4, 40, 12, 1, true);
    cone.translate(0, -20, 0);
    const m = new THREE.Mesh(cone, beamMat);
    m.position.set(p.x, seaY + 12.8, p.z);
    scene.add(m);
    beams.push({ m, phase: r() * 6 });
  }
  scene.add(towers.build({ emissive: { 0xffe27a: 0xffd23f } }));
  // Stars in the sky.
  const n = low ? 160 : 420;
  const pos = new Float32Array(n * 3);
  const mid = point(c.finish / 2);
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const up = 0.15 + r() * 0.85;
    const d = 260;
    pos[i * 3] = mid.x + Math.cos(a) * d * Math.cos(up);
    pos[i * 3 + 1] = 20 + Math.sin(up) * d * 0.6;
    pos[i * 3 + 2] = mid.z + Math.sin(a) * d * Math.cos(up);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: true, fog: false });
  scene.add(new THREE.Points(g, starMat));
  return (t) => {
    for (const b of beams) b.m.rotation.set(Math.PI + Math.sin(t * 0.4 + b.phase) * 0.45, 0, Math.cos(t * 0.33 + b.phase) * 0.45);
    starMat.opacity = 0.85 + Math.sin(t * 2) * 0.15;
  };
}
