import * as THREE from 'three';
import type { LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import type { Sample, TrackPath } from '../../kit/race/track';
import { mat, rand } from '../../kit/world/lowpoly/shapes';
import { TRACK_WORDS } from './content';
import { C, boostPad, boulder, coral, crystals, finishArch, gateArch, hoodoo, laneArrow, palm, pillow, pine, pumiceBit, reeds, researchBoat, shellHeap, shrub, stoneArch } from './models';
import { CLIFF, PLAYA, RIVER, VOLCANO, riverFloor, type RaceTrack } from './tracks';
import { wayHeat } from './guide';

/**
 * Builds a race track's world from its shapes: the ground (a canyon, an
 * island in the sea, a river canyon or a desert), the roads, the glowing
 * tunnels underground, and the props (crystals, speed pads, the question
 * gates, the lane arrows and the finish lines).
 */

export interface TrackWorld {
  /** Animate the lava, smoke and water. */
  update(dt: number, t: number): void;
  /** Where each finish line is, by way. */
  finishes: Record<string, THREE.Vector3>;
}

const SAND = [0xd99a66, 0xcf8c5a, 0xe1a874, 0xc98352];
const WALL = [0xb4532f, 0xc96a3f, 0xe0a06a, 0xa8462a, 0xd9895a];
const ASH = [0x4a4240, 0x554b47, 0x3e3735, 0x5e5450];
const SEABED = [0x3d5a66, 0x4a6670, 0x36505c];
const BEACH = [0xe8d4a0, 0xe0c890, 0xf0dcae];
const GRASS = [0x5f8a45, 0x6e9a4f, 0x557c3e];
const RIVERBED = [0x7b8a7a, 0x8a9686, 0x6f7d6e];
const PLATEAU = [0xc79a62, 0xbf9058, 0xd0a670];
const DUNE = [0xe6b878, 0xdcae6c, 0xf0c48a, 0xd8a868];
const PLAYA_C = [0xe9e2d0, 0xded6c2, 0xf2ecdc];
const MUD_FLOOR = [0x6d5a48, 0x7a6450, 0x5f4e3e];
const SANDY_FLOOR = [0xc9b48a, 0xbfa97e, 0xd2be94];
const REEF_FLOOR = [0xe0d6ae, 0xd6cba0, 0xe8dfba];
/** The cliff's layers, bottom to top: each stripe is old sea floor. */
const LAYERS = [0x8a6a55, 0xa8907a, 0x5d6168, 0xd7914f, 0xe8e1cf, 0xc9b48a, 0x6d5a48, 0xe0c890];
const MOUNT = [0x8a8580, 0x7a756f, 0x96918b, 0x85807a];

function smooth(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

const dim = (c: number) => new THREE.Color(c).multiplyScalar(0.4).getHex();

const pick = <T,>(list: T[], r: () => number) => list[Math.floor(r() * list.length)];

/** The open-air stretches of track, for flattening the ground under them. */
function openSamples(track: RaceTrack): Sample[] {
  const out: Sample[] = [];
  for (const p of track.graph.paths.values()) for (const s of p.samples) if (s.kind !== 'tunnel') out.push(s);
  return out;
}

const isVolcano = (track: RaceTrack) => track.world === 'volcano' || track.world === 'island';

/** The ground's height, with the crater cut into the volcano's top. */
function groundAt(track: RaceTrack, x: number, z: number): number {
  let y = track.ground(x, z);
  if (isVolcano(track)) {
    const rr = Math.hypot(x, z);
    if (rr < VOLCANO.rim) y = VOLCANO.lake - 0.8;
    else if (rr < VOLCANO.rim + 1.5) y = VOLCANO.rimHeight + 0.4;
  }
  return y;
}

/** The color of one ground triangle, by world. */
function groundColor(track: RaceTrack, c: THREE.Color, x: number, y: number, z: number, burn: boolean, r: () => number): THREE.Color {
  const rr = Math.hypot(x, z);
  switch (track.world) {
    case 'volcano':
      if (burn) return c.set(r() < 0.5 ? C.crust : 0x2a1f1c);
      if (rr < VOLCANO.base + 2 && y > 0.6) return c.set(pick(ASH, r)).offsetHSL(0, 0, y > 16 ? 0.08 : 0);
      if (y > 1.2) return c.set(WALL[Math.floor(y / 2.2) % WALL.length]).offsetHSL(0, 0, (r() - 0.5) * 0.04);
      return c.set(pick(SAND, r));
    case 'island':
      if (burn && y > 0.4) return c.set(r() < 0.5 ? C.crust : 0x2a1f1c);
      if (y < -0.4) return c.set(pick(SEABED, r));
      if (y < 1.2) return c.set(pick(BEACH, r));
      if (y < 7) return c.set(pick(GRASS, r));
      return c.set(pick(ASH, r)).offsetHSL(0, 0, y > 16 ? 0.08 : 0);
    case 'river': {
      if (y < -0.3) return c.set(pick(SEABED, r));
      const floor = riverFloor(z);
      if (y < floor + 0.8) return c.set(z < -60 ? pick(BEACH, r) : pick(RIVERBED, r));
      if (y > RIVER.plateau - 0.6) return c.set(pick(PLATEAU, r));
      return c.set(WALL[Math.floor(y / 2.2) % WALL.length]).offsetHSL(0, 0, (r() - 0.5) * 0.04);
    }
    case 'desert':
      if (Math.hypot(x - PLAYA.x, z - PLAYA.z) < PLAYA.r - 2) return c.set(pick(PLAYA_C, r));
      if (y > 5) return c.set(WALL[Math.floor(y / 2.2) % WALL.length]).offsetHSL(0, 0, (r() - 0.5) * 0.04);
      return c.set(pick(DUNE, r));
    case 'bay':
      if (y < -8) return c.set(pick(MUD_FLOOR, r));
      if (y < -4.5) return c.set(pick(SEABED, r));
      if (y < -0.4) return c.set(pick(SANDY_FLOOR, r));
      if (y < 1.2) return c.set(pick(BEACH, r));
      return c.set(pick(GRASS, r));
    case 'lagoon':
      if (x > CLIFF.x && y > -1.5) {
        if (y > CLIFF.top - 4.5) return c.set(pick(GRASS, r));
        return c.set(LAYERS[Math.floor((y + 3) / 4) % LAYERS.length]).offsetHSL(0, 0, (r() - 0.5) * 0.03);
      }
      if (y < -0.4) return c.set(pick(REEF_FLOOR, r));
      if (y < 1.2) return c.set(pick(BEACH, r));
      return c.set(pick(GRASS, r));
    case 'squeeze':
    case 'mountain':
      if (y > 36) return c.set(0xf2f4f6);
      if (y < -4) return c.set(z < 60 ? pick(GRASS, r) : pick(RIVERBED, r));
      if (y < 4) return c.set(pick(RIVERBED, r));
      return c.set(pick(MOUNT, r)).offsetHSL(0, 0, (r() - 0.5) * 0.04);
  }
}

/** The ground: one mesh of flat-shaded triangles, each with its own color. */
function terrain(track: RaceTrack, low: boolean): THREE.Mesh {
  const step = low ? 5 : 2.5;
  const { x0, x1, z0, z1 } = track.bounds;
  const nx = Math.round((x1 - x0) / step);
  const nz = Math.round((z1 - z0) / step);
  const open = openSamples(track);
  const r = rand(11);
  const H: number[] = new Array((nx + 1) * (nz + 1));
  const burnt: boolean[] = new Array((nx + 1) * (nz + 1)).fill(false);
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const x = x0 + i * step;
      const z = z0 + j * step;
      let y = groundAt(track, x, z);
      // Flatten the ground under the open roads so each sits in a channel.
      // Floating roads (a raft on the sea) leave the sea floor alone.
      let best = Infinity;
      let road: Sample | null = null;
      for (const s of open) {
        const d = (s.p.x - x) ** 2 + (s.p.z - z) ** 2;
        if (d < best) {
          best = d;
          road = s;
        }
      }
      if (road && !(road.kind === 'water' && y < road.p.y - 1.5)) {
        const d = Math.sqrt(best);
        const hw = road.width / 2 + 1;
        if (d < hw + 7) {
          const want = road.p.y - 0.25;
          y = d < hw ? want : want + (y - want) * smooth((d - hw) / 7);
          if (d < hw + 3 && road.kind === 'lava') burnt[j * (nx + 1) + i] = true;
        }
      }
      H[j * (nx + 1) + i] = y + (r() - 0.5) * 0.12;
    }
  }
  const pos: number[] = [];
  const col: number[] = [];
  const c = new THREE.Color();
  const push = (a: number[], b: number[], d: number[], burn: boolean) => {
    pos.push(...a, ...b, ...d);
    groundColor(track, c, (a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3, (a[2] + b[2] + d[2]) / 3, burn, r);
    for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
  };
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const id = (ii: number, jj: number) => jj * (nx + 1) + ii;
      const P = (ii: number, jj: number) => [x0 + ii * step, H[id(ii, jj)], z0 + jj * step];
      const burn = burnt[id(i, j)] || burnt[id(i + 1, j + 1)];
      push(P(i, j), P(i, j + 1), P(i + 1, j), burn);
      push(P(i + 1, j), P(i, j + 1), P(i + 1, j + 1), burn);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 }));
  m.receiveShadow = true;
  m.castShadow = !low;
  return m;
}

/** A road ribbon with low walls (curbs) along a path, split into stretches by kind. */
function roads(path: TrackPath, mats: Record<string, THREE.Material>, floor: (s: Sample) => string): THREE.Group {
  const group = new THREE.Group();
  const buckets = new Map<string, number[]>();
  const curbs: number[] = [];
  const tri = (list: number[], ...pts: THREE.Vector3[]) => {
    for (const p of pts) list.push(p.x, p.y, p.z);
  };
  const V = (p: { x: number; y: number; z: number }) => new THREE.Vector3(p.x, p.y, p.z);
  const n = path.samples.length;
  for (let i = 0; i < n - 1; i++) {
    const s0 = path.samples[i].d;
    const s1 = path.samples[i + 1].d;
    const f0 = path.at(s0);
    const f1 = path.at(s1);
    const key = floor(path.samples[i]);
    const list = buckets.get(key) ?? [];
    buckets.set(key, list);
    const L0 = V(path.point(s0, -f0.halfWidth, 0.03));
    const R0 = V(path.point(s0, f0.halfWidth, 0.03));
    const L1 = V(path.point(s1, -f1.halfWidth, 0.03));
    const R1 = V(path.point(s1, f1.halfWidth, 0.03));
    tri(list, L0, L1, R0, R0, L1, R1);
    // Curbs: a low slanted wall on each side.
    for (const side of [-1, 1]) {
      const a0 = V(path.point(s0, side * f0.halfWidth, 0.03));
      const b0 = V(path.point(s0, side * (f0.halfWidth + 0.45), 0.45));
      const a1 = V(path.point(s1, side * f1.halfWidth, 0.03));
      const b1 = V(path.point(s1, side * (f1.halfWidth + 0.45), 0.45));
      if (side < 0) tri(curbs, a0, b0, a1, a1, b0, b1);
      else tri(curbs, a0, a1, b0, b0, a1, b1);
    }
  }
  for (const [key, list] of buckets) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(list, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, mats[key]);
    m.receiveShadow = true;
    group.add(m);
  }
  const cg = new THREE.BufferGeometry();
  cg.setAttribute('position', new THREE.Float32BufferAttribute(curbs, 3));
  cg.computeVertexNormals();
  const cm = new THREE.Mesh(cg, mats.curb);
  cm.receiveShadow = true;
  group.add(cm);
  return group;
}

/** The rock around a tunnel: rings of corners around the road, seen from inside. */
function tube(path: TrackPath, color: number, seed: number, low: boolean): THREE.Mesh {
  const r = rand(seed);
  const sides = low ? 8 : 12;
  const rings: THREE.Vector3[][] = [];
  const ringAt: number[] = [];
  const stepEvery = 2;
  for (let i = 0; i < path.samples.length; i += stepEvery) {
    const smp = path.samples[i];
    if (smp.kind !== 'tunnel') continue;
    const f = path.at(smp.d);
    const cx = f.pos.x + f.up.x * 1.3;
    const cy = f.pos.y + f.up.y * 1.3;
    const cz = f.pos.z + f.up.z * 1.3;
    const rw = f.halfWidth + 1.6;
    const rh = 3.8;
    const ring: THREE.Vector3[] = [];
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2;
      const jit = 1 + (r() - 0.5) * 0.18;
      const ox = Math.cos(a) * rw * jit;
      const oy = Math.sin(a) * rh * jit;
      ring.push(new THREE.Vector3(cx + f.right.x * ox + f.up.x * oy, cy + f.right.y * ox + f.up.y * oy, cz + f.right.z * ox + f.up.z * oy));
    }
    rings.push(ring);
    ringAt.push(i);
  }
  const pos: number[] = [];
  const col: number[] = [];
  const base = new THREE.Color(color);
  const c = new THREE.Color();
  for (let i = 0; i < rings.length - 1; i++) {
    if (ringAt[i + 1] - ringAt[i] > stepEvery) continue; // a gap: the tunnel opened up
    for (let k = 0; k < sides; k++) {
      const a = rings[i][k];
      const b = rings[i][(k + 1) % sides];
      const d = rings[i + 1][k];
      const e = rings[i + 1][(k + 1) % sides];
      for (const [p, q, s] of [
        [a, d, b],
        [b, d, e],
      ] as const) {
        pos.push(p.x, p.y, p.z, q.x, q.y, q.z, s.x, s.y, s.z);
        c.copy(base).offsetHSL(0, 0, (r() - 0.5) * 0.1);
        for (let t = 0; t < 3; t++) col.push(c.r, c.g, c.b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide, roughness: 1 }));
}

/** A round cave (seen from inside), for the magma chamber and the crystal cave. */
function cave(radius: number, color: number, seed: number): THREE.Mesh {
  const g = new THREE.IcosahedronGeometry(radius, 2);
  const p = g.getAttribute('position');
  const r = rand(seed);
  for (let i = 0; i < p.count; i++) {
    const k = 1 + (r() - 0.5) * 0.25;
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.62, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, flatShading: true, side: THREE.BackSide, roughness: 1 }));
}

/** A puff of smoke over the crater. */
function plume(): { group: THREE.Group; update(dt: number): void } {
  const group = new THREE.Group();
  const puffs: Array<{ m: THREE.Mesh; age: number }> = [];
  const material = new THREE.MeshStandardMaterial({ color: 0x8c8480, flatShading: true, transparent: true, opacity: 0.55, depthWrite: false });
  for (let i = 0; i < 9; i++) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2, 0), material);
    group.add(m);
    puffs.push({ m, age: i / 9 });
  }
  return {
    group,
    update(dt: number) {
      for (const p of puffs) {
        p.age = (p.age + dt * 0.05) % 1;
        const a = p.age;
        p.m.position.set(Math.sin(a * 5 + p.age) * 3 + a * 12, VOLCANO.rimHeight + 2 + a * 34, -a * 8);
        p.m.scale.setScalar(0.8 + a * 3);
      }
    },
  };
}

export function buildWorld(lp: LowpolyRenderer, track: RaceTrack, opts: { low?: boolean } = {}): TrackWorld {
  const low = !!opts.low;
  const scene = lp.scene;
  const words = TRACK_WORDS[track.id];
  const r = rand(21);
  const magma = new THREE.MeshStandardMaterial({ color: C.lava, emissive: C.lava, emissiveIntensity: 0.9, flatShading: true, roughness: 0.6 });
  const lavaFlow = new THREE.MeshStandardMaterial({ color: 0xff7a22, emissive: 0xff5a10, emissiveIntensity: 1, flatShading: true, roughness: 0.7 });
  const water = new THREE.MeshStandardMaterial({ color: 0x3aa0d0, emissive: 0x0a3a5a, emissiveIntensity: 0.4, flatShading: true, roughness: 0.3, metalness: 0.1 });
  const stone = new THREE.MeshStandardMaterial({ color: 0x5a4c6a, flatShading: true, roughness: 0.9 });
  const dirt = new THREE.MeshStandardMaterial({ color: track.world === 'desert' ? 0xd8a868 : 0x9a8a6e, flatShading: true, roughness: 1 });
  const mats: Record<string, THREE.Material> = { magma, lava: lavaFlow, water, stone, dirt, curb: mat(isVolcano(track) ? 0x3a2c28 : 0x7a6a58) };
  mats.hot = new THREE.MeshStandardMaterial({ color: 0x6a3a30, emissive: 0x5a1406, emissiveIntensity: 0.8, flatShading: true, roughness: 0.9 });
  const process = (path: string) => track.branches.find((b) => b.path === path)?.process;
  // Under the mountains, how hot each tunnel gets (0 cool, 1 melting).
  const deepWorld = track.world === 'squeeze' || track.world === 'mountain' || track.world === 'lagoon';
  const heatOf = (path: string) => wayHeat(track.id, path);

  scene.add(terrain(track, low));

  // The roads and the rock around the tunnels.
  for (const path of track.graph.paths.values()) {
    const id = path.spec.id;
    const slow = process(id) === 'cool-slow';
    const heat = heatOf(id);
    scene.add(
      roads(path, mats, (smp) => {
        if (smp.kind === 'lava') return 'lava';
        if (smp.kind === 'water') return 'water';
        if (smp.kind === 'tunnel') {
          if (deepWorld) return heat >= 0.95 ? 'magma' : heat > 0.7 ? 'hot' : 'stone';
          return slow ? 'stone' : 'magma';
        }
        return 'dirt';
      }),
    );
    if (path.samples.some((smp) => smp.kind === 'tunnel')) {
      const color = deepWorld
        ? new THREE.Color(0x4a4652).lerp(new THREE.Color(0x8a3420), Math.min(1, heat)).getHex()
        : slow
          ? 0x463c52
          : id === 'sea'
            ? 0x3a3f4a
            : 0x5a2e22;
      scene.add(tube(path, color, id.length * 13, low));
    }
  }

  // Sea water, for worlds by the sea.
  let sea: THREE.Mesh | null = null;
  if (track.sea !== null) {
    const { x0, x1, z0, z1 } = track.bounds;
    sea = new THREE.Mesh(
      new THREE.PlaneGeometry(x1 - x0 + 200, z1 - z0 + 200),
      new THREE.MeshStandardMaterial({ color: 0x2f8fb8, transparent: true, opacity: 0.78, roughness: 0.25, flatShading: true, depthWrite: false }),
    );
    sea.rotation.x = -Math.PI / 2;
    sea.position.set((x0 + x1) / 2, track.sea - 0.05, (z0 + z1) / 2);
    sea.renderOrder = 2;
    scene.add(sea);
  }

  const trunk = track.graph.path(track.trunk);
  const start = trunk.point(0, 0, 0);
  const smoke = isVolcano(track) ? plume() : null;
  const bobbers: THREE.Object3D[] = [];

  if (isVolcano(track)) {
    // The lava lake in the crater.
    const lake = new THREE.Mesh(new THREE.CircleGeometry(VOLCANO.rim + 0.6, 18), lavaFlow);
    lake.rotation.x = -Math.PI / 2;
    lake.position.y = VOLCANO.lake - 0.3;
    scene.add(lake);

    // The magma chamber where the race starts.
    const chamber = cave(16, 0x4a2219, 3);
    chamber.position.set(start.x, start.y + 2, start.z + 6);
    scene.add(chamber);
    const pool = new THREE.Mesh(new THREE.CircleGeometry(12, 14), magma);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(start.x, start.y - 0.5, start.z + 6);
    scene.add(pool);

    // Veins of magma in the vent walls (small glowing chips).
    const chips = new THREE.Group();
    for (let s = 6; s < trunk.length; s += 5) {
      const f = trunk.at(s);
      const side = r() < 0.5 ? -1 : 1;
      const p = trunk.point(s, side * (f.halfWidth + 1.3), 0.8 + r() * 2.2);
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.35 + r() * 0.3, 0), magma);
      m.position.set(p.x, p.y, p.z);
      chips.add(m);
    }
    scene.add(chips);

    // Crystal tunnels: crystals grow where magma cools slowly.
    for (const b of track.branches.filter((x) => x.process === 'cool-slow')) {
      const deep = track.graph.path(b.path);
      for (let s = 10; s < deep.length - 6; s += low ? 9 : 5.5) {
        const f = deep.at(s);
        const side = r() < 0.5 ? -1 : 1;
        const p = deep.point(s, side * (f.halfWidth + 0.9), -0.1);
        const cr = crystals(Math.floor(s * 7), 0.9 + r() * 0.6);
        cr.position.set(p.x, p.y, p.z);
        cr.rotation.y = r() * 6;
        cr.rotation.z = side * -0.5;
        scene.add(cr);
      }
      const end = deep.point(deep.length, 0, 0);
      const crystalCave = cave(13, 0x3c3350, 7);
      crystalCave.position.set(end.x, end.y + 2.5, end.z);
      scene.add(crystalCave);
      for (let i = 0; i < (low ? 6 : 12); i++) {
        const a = (i / 12) * Math.PI * 2;
        const cr = crystals(100 + i, 2.2 + r());
        cr.position.set(end.x + Math.cos(a) * 9, end.y - 1, end.z + Math.sin(a) * 9);
        cr.rotation.z = Math.cos(a) * 0.5;
        cr.rotation.x = -Math.sin(a) * 0.5;
        scene.add(cr);
      }
      const caveLight = new THREE.PointLight(0x9b7bff, 40, 30, 1.4);
      caveLight.position.set(end.x, end.y + 5, end.z);
      scene.add(caveLight);
    }
    if (smoke) scene.add(smoke.group);
  }

  // Pillow lava on the sea floor, where lava cools fast under water.
  for (const b of track.branches.filter((x) => x.process === 'cool-fast' && track.world === 'island')) {
    const path = track.graph.path(b.path);
    for (let s = path.length * 0.5; s < path.length; s += low ? 8 : 4.5) {
      const f = path.at(s);
      const side = r() < 0.5 ? -1 : 1;
      const p = path.point(s, side * (f.halfWidth + 1.6 + r() * 3), -0.2);
      const m = pillow(Math.floor(s * 3), 0.7 + r() * 0.6);
      m.position.set(p.x, p.y, p.z);
      scene.add(m);
    }
  }
  // Pumice bits bobbing on the sea at the end of the gassy way.
  for (const b of track.branches.filter((x) => x.process === 'cool-gassy')) {
    const path = track.graph.path(b.path);
    for (let i = 0; i < (low ? 14 : 30); i++) {
      const s = path.length - 2 - r() * 40;
      const f = path.at(s);
      const side = r() < 0.5 ? -1 : 1;
      const p = path.point(s, side * (f.halfWidth + 0.8 + r() * 8), 0);
      if (p.y > 0.6) continue;
      const m = pumiceBit(i + 7);
      m.position.set(p.x, (track.sea ?? 0) + 0.05, p.z);
      m.userData.phase = r() * 6;
      scene.add(m);
      bobbers.push(m);
    }
  }

  if (track.world === 'river') {
    // Boulders along the river, big near the cliffs and smaller downstream:
    // the river breaks rock smaller and rounder as it carries it.
    for (let s = 20; s < trunk.length; s += low ? 9 : 5) {
      const f = trunk.at(s);
      if (f.kind !== 'water') continue;
      const k = s / trunk.length;
      const side = r() < 0.5 ? -1 : 1;
      const p = trunk.point(s, side * (f.halfWidth + 1.4 + r() * 3), -0.3);
      const m = boulder(Math.floor(s), Math.max(0.3, 2.2 - k * 1.8) * (0.7 + r() * 0.5), pick(RIVERBED, r));
      m.position.set(p.x, p.y, p.z);
      scene.add(m);
    }
    // Reeds at the delta, and pebbles on the gravel bar.
    for (const b of track.branches) {
      const path = track.graph.path(b.path);
      for (let s = 4; s < path.length; s += low ? 10 : 6) {
        const f = path.at(s);
        const side = r() < 0.5 ? -1 : 1;
        const p = path.point(s, side * (f.halfWidth + 1.2 + r() * 2.5), -0.2);
        if (p.y < 0.1) continue;
        const m = b.process === 'weather-near' ? boulder(Math.floor(s * 5), 0.25 + r() * 0.3, pick(RIVERBED, r)) : reeds(Math.floor(s * 5));
        m.position.set(p.x, p.y, p.z);
        scene.add(m);
      }
    }
  }

  if (track.world === 'desert') {
    // A natural arch over the start, worn by wind and sand.
    const f = trunk.at(10);
    const p = trunk.point(10, 0, 0);
    const arch = stoneArch();
    arch.position.set(p.x, p.y - 0.4, p.z);
    arch.lookAt(p.x + f.tangent.x, p.y - 0.4, p.z + f.tangent.z);
    scene.add(arch);
    // Cracks in the dry lake bed.
    const crack = mat(0xbfb59c);
    for (let i = 0; i < (low ? 20 : 50); i++) {
      const a = r() * Math.PI * 2;
      const d = r() * (PLAYA.r - 4);
      const m = new THREE.Mesh(new THREE.BoxGeometry(2 + r() * 3, 0.05, 0.12), crack);
      m.position.set(PLAYA.x + Math.cos(a) * d, -0.3, PLAYA.z + Math.sin(a) * d);
      m.rotation.y = r() * Math.PI;
      scene.add(m);
    }
  }

  if (track.world === 'bay') {
    // Captain Bea's boat at the river mouth, and pebbles by the shore.
    const p = trunk.point(30, 7, 0);
    const boat = researchBoat();
    boat.position.set(p.x, (track.sea ?? 0) + 0.1, p.z);
    boat.rotation.y = 0.4;
    scene.add(boat);
    bobbers.push(boat);
    for (const b of track.branches) {
      const path = track.graph.path(b.path);
      for (let s = 12; s < path.length; s += low ? 9 : 5) {
        const f = path.at(s);
        const side = r() < 0.5 ? -1 : 1;
        const q = path.point(s, side * (f.halfWidth + 1.2 + r() * 2.5), -0.2);
        if (q.y > -0.4) continue;
        const near = b.steps[0] === 'weather-near';
        const m = near ? boulder(Math.floor(s * 5), 0.25 + r() * 0.35, pick(RIVERBED, r)) : b.steps[0] === 'weather-farthest' ? boulder(Math.floor(s * 5), 0.15, pick(MUD_FLOOR, r)) : shellHeap(Math.floor(s * 5), 0.6);
        m.position.set(q.x, q.y, q.z);
        scene.add(m);
      }
    }
  }

  if (track.world === 'lagoon') {
    // Coral and shell heaps in the warm lagoon, along the reef way.
    for (const path of [trunk, ...track.branches.filter((b) => b.steps.length === 1).map((b) => track.graph.path(b.path))]) {
      for (let s = 8; s < path.length; s += low ? 8 : 4.5) {
        const f = path.at(s);
        const side = r() < 0.5 ? -1 : 1;
        const q = path.point(s, side * (f.halfWidth + 1.4 + r() * 3), -0.2);
        if (q.y > -0.4 || q.x > CLIFF.x - 2) continue;
        const m = r() < 0.5 ? coral(Math.floor(s * 7)) : shellHeap(Math.floor(s * 7), 0.9);
        m.position.set(q.x, q.y, q.z);
        scene.add(m);
      }
    }
  }

  if (deepWorld) {
    // Glowing chips in the tunnel walls: few and dim where it is cool, many and bright where it is hot.
    const chipMat = (heat: number) => {
      const glow = new THREE.Color(0x9a6a40).lerp(new THREE.Color(0xff5a10), heat);
      return new THREE.MeshStandardMaterial({ color: glow, emissive: glow, emissiveIntensity: 0.5 + heat * 0.7, flatShading: true });
    };
    for (const path of track.graph.paths.values()) {
      const heat = heatOf(path.spec.id);
      const m0 = chipMat(heat);
      const every = (low ? 9 : 5) / (0.5 + heat);
      for (let s = 6; s < path.length - 2; s += every) {
        const f = path.at(s);
        if (f.kind !== 'tunnel') continue;
        const side = r() < 0.5 ? -1 : 1;
        const q = path.point(s, side * (f.halfWidth + 1.3), 0.6 + r() * 2.4);
        const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.3 + r() * 0.3, 0), m0);
        m.position.set(q.x, q.y, q.z);
        scene.add(m);
      }
    }
    // A magma chamber where a way melts the rock, and sparkly schist and gneiss walls.
    for (const b of track.branches) {
      const path = track.graph.path(b.path);
      const end = path.point(path.length, 0, 0);
      if (b.rock === 'magma') {
        const chamber = cave(14, 0x4a2219, 9);
        chamber.position.set(end.x, end.y + 2, end.z);
        scene.add(chamber);
        const pool = new THREE.Mesh(new THREE.CircleGeometry(10, 14), magma);
        pool.rotation.x = -Math.PI / 2;
        pool.position.set(end.x, end.y - 0.4, end.z);
        scene.add(pool);
      } else if (b.rock === 'schist' || b.rock === 'gneiss' || b.rock === 'marble' || b.rock === 'quartzite') {
        for (let s = path.length * 0.6; s < path.length - 4; s += low ? 10 : 6) {
          const f = path.at(s);
          const side = r() < 0.5 ? -1 : 1;
          const q = path.point(s, side * (f.halfWidth + 0.9), -0.1);
          const cr = crystals(Math.floor(s * 11), 0.7 + r() * 0.4);
          cr.position.set(q.x, q.y, q.z);
          cr.rotation.z = side * -0.5;
          scene.add(cr);
        }
      }
    }
  }

  // Speed pads.
  for (const b of track.boosts) {
    const path = track.graph.path(b.path);
    const f = path.at(b.s);
    const pad = boostPad();
    const p = path.point(b.s, 0, 0.05);
    pad.position.set(p.x, p.y, p.z);
    pad.lookAt(p.x + f.tangent.x, p.y + f.tangent.y, p.z + f.tangent.z);
    scene.add(pad);
  }
  // The question gates.
  for (const g of track.gates) {
    const gp = track.graph.path(g.path);
    const gf = gp.at(g.s);
    const gate = gateArch(gf.halfWidth * 2);
    const gpos = gp.point(g.s, 0, 0);
    gate.position.set(gpos.x, gpos.y, gpos.z);
    gate.lookAt(gpos.x + gf.tangent.x, gpos.y, gpos.z + gf.tangent.z);
    scene.add(gate);
  }
  // The finish lines.
  const finishes: Record<string, THREE.Vector3> = {};
  for (const b of track.branches) {
    const path = track.graph.path(b.path);
    const s = path.length - 3;
    const f = path.at(s);
    const arch = finishArch(f.halfWidth * 2);
    const p = path.point(s, 0, 0);
    arch.position.set(p.x, p.y, p.z);
    arch.lookAt(p.x + f.tangent.x, p.y, p.z + f.tangent.z);
    scene.add(arch);
    finishes[b.path] = new THREE.Vector3(p.x, p.y, p.z);
  }

  // Glowing arrows on the road before the fork, each in its own lane and
  // in the color of its way, turned toward it.
  const fork = track.forks.find((x) => x.id === track.fork)!;
  for (const choice of fork.choices) {
    const way = words.ways[choice.path];
    for (const back of [26, 17, 8]) {
      const s = trunk.length - back;
      const f = trunk.at(s);
      const p = trunk.point(s, choice.offset, 0.06);
      const arrow = laneArrow(way?.color ?? C.yellow, way?.glow ?? 0xffd040);
      arrow.position.set(p.x, p.y, p.z);
      arrow.lookAt(p.x + f.tangent.x, p.y + f.tangent.y, p.z + f.tangent.z);
      arrow.rotateY(-Math.sign(choice.offset) * 0.3);
      scene.add(arrow);
    }
  }

  // The fork's dividers: a rock pillar between each pair of ways, with a board in each way's color.
  const end = trunk.at(trunk.length);
  const sorted = [...fork.choices].sort((a, b) => a.offset - b.offset);
  for (let i = 0; i < sorted.length - 1; i++) {
    const L = sorted[i];
    const R = sorted[i + 1];
    const fp = trunk.point(trunk.length, (L.offset + R.offset) / 2, 0);
    const divider = new THREE.Group();
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.8, 4.4, 6), mat(0x4a3a34));
    pillar.position.y = 2.2;
    const lw = words.ways[L.path];
    const rw = words.ways[R.path];
    const boardL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 0.12), mat(lw?.color ?? C.crystal, { emissive: dim(lw?.glow ?? 0x6a48ff) }));
    boardL.position.set(-0.95, 3.6, 0.2);
    const boardR = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 0.12), mat(rw?.color ?? C.orange, { emissive: dim(rw?.glow ?? 0xff6a10) }));
    boardR.position.set(0.95, 3.6, 0.2);
    divider.add(pillar, boardL, boardR);
    divider.position.set(fp.x + end.tangent.x * 3, fp.y, fp.z + end.tangent.z * 3);
    divider.lookAt(divider.position.x - end.tangent.x, divider.position.y, divider.position.z - end.tangent.z);
    scene.add(divider);
  }

  // Scenery, away from the roads.
  const open = openSamples(track);
  const clear = (x: number, z: number, room: number) => open.every((smp) => (smp.p.x - x) ** 2 + (smp.p.z - z) ** 2 > room * room);
  const { x0, x1, z0, z1 } = track.bounds;
  let placed = 0;
  for (let i = 0; i < (low ? 70 : 180) && placed < (low ? 30 : 80); i++) {
    const x = x0 + 10 + r() * (x1 - x0 - 20);
    const z = z0 + 10 + r() * (z1 - z0 - 20);
    if (!clear(x, z, 9)) continue;
    const y = groundAt(track, x, z);
    const rr = Math.hypot(x, z);
    let obj: THREE.Object3D | null = null;
    const k = r();
    if (track.world === 'volcano') {
      if (rr < VOLCANO.base + 6 || y > 1) continue;
      obj = k < 0.22 ? hoodoo(i + 1, 4 + r() * 9) : k < 0.6 ? boulder(i + 3, 0.8 + r() * 1.8, WALL[i % WALL.length]) : shrub(i + 5);
    } else if (track.world === 'island') {
      if (y < 0.4 || y > 6) continue;
      obj = k < 0.6 ? palm(i + 1) : shrub(i + 5);
    } else if (track.world === 'river') {
      if (y > RIVER.plateau - 0.5) obj = k < 0.5 ? shrub(i + 5) : boulder(i + 3, 0.8 + r() * 1.6, WALL[i % WALL.length]);
      else if (z < -60 && y > 0.2 && y < 1.5) obj = reeds(i + 9);
      else continue;
    } else if (track.world === 'bay') {
      if (y < 0.6 || y > 9) continue;
      obj = k < 0.45 ? palm(i + 1) : shrub(i + 5);
    } else if (track.world === 'lagoon') {
      if (y < 0.6) continue;
      if (x > CLIFF.x && y < CLIFF.top - 5) continue;
      obj = x > CLIFF.x ? (k < 0.5 ? shrub(i + 5) : pine(i + 2)) : k < 0.6 ? palm(i + 1) : shrub(i + 5);
    } else if (track.world === 'squeeze' || track.world === 'mountain') {
      if (y > 34) continue;
      obj = y < -4 ? (k < 0.5 ? shrub(i + 5) : pine(i + 2)) : k < 0.6 ? pine(i + 2) : boulder(i + 3, 0.8 + r() * 1.8, pick(MOUNT, r));
    } else {
      if (y > 4 || Math.hypot(x - PLAYA.x, z - PLAYA.z) < PLAYA.r) continue;
      obj = k < 0.3 ? hoodoo(i + 1, 3 + r() * 7) : k < 0.55 ? boulder(i + 3, 0.6 + r() * 1.4, WALL[i % WALL.length]) : shrub(i + 5);
    }
    obj.position.set(x, y, z);
    obj.rotation.y = r() * 6;
    scene.add(obj);
    placed++;
  }

  return {
    finishes,
    update(dt: number, t: number) {
      lavaFlow.emissiveIntensity = 0.85 + Math.sin(t * 2.1) * 0.15;
      magma.emissiveIntensity = 0.8 + Math.sin(t * 1.7 + 1) * 0.15;
      water.emissiveIntensity = 0.35 + Math.sin(t * 1.3) * 0.08;
      smoke?.update(dt);
      for (const b of bobbers) b.position.y = (track.sea ?? 0) + 0.05 + Math.sin(t * 1.6 + ((b.userData.phase as number) ?? 0)) * 0.12;
    },
  };
}
