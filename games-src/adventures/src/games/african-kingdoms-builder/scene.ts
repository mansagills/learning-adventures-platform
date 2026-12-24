import * as THREE from 'three';
import type { LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { settings } from '../../kit/systems/settings';
import { mat, rand, wobble } from '../../kit/world/lowpoly/shapes';
import { acaciaTree, buildingModel, cropStage, wonderModel, woodsTree, type Stage } from './buildings';
import { FLOODPLAIN_HALF_WIDTH, riverX as egyptRiverX, zoneAt as egyptZone } from './egyptMap';
import { ACACIAS, aksumValleyZ, dogonCliffX, KOPJES, kushRiverX, maasaiRiverZ, maliRiverZ, MAPS, zimStreamZ, zuluRiverX, type ChapterMap } from './maps';
import { C, SKIN, datePalm, papyrus, person, reedBoat, walkPose, type Person, type PersonLook } from './models';
import { CELL, GRID, cellAt, cellCenter, def, seasonAt } from './sim';
import type { BuildingId, ChapterDef, Placed, SimState } from './types';
import type { Focus } from './questions';

/**
 * The 3D chapter map the child builds on: the land and water, the woods,
 * the buildings (read from the sim state every frame), the great work,
 * villagers going about their day, and the placement preview.
 */

const HALF = (GRID * CELL) / 2;
const N = 112;

/** A lumpy granite boulder (shared shapes, by seed). */
const rocks = new Map<number, THREE.BufferGeometry>();
function wobbleRock(seed: number): THREE.BufferGeometry {
  const k = seed % 5;
  let g = rocks.get(k);
  if (!g) {
    g = wobble(new THREE.DodecahedronGeometry(0.6, 0), 0.25, k + 1);
    rocks.set(k, g);
  }
  return g;
}

function terrainColor(ch: ChapterDef['id'], map: ChapterMap, x: number, z: number, h: number, season: string, r: () => number): THREE.Color {
  const c = new THREE.Color();
  const zone = map.zoneAt(x, z);
  if (ch === 'egypt') {
    const d = Math.abs(x - egyptRiverX(z));
    if (zone === 'river') c.set(0x6b5a44);
    else if (zone === 'kemet') {
      const green = season === 'peret' ? 0.55 : season === 'shemu' ? 0.25 : 0;
      c.set(0x4e3c2c).lerp(new THREE.Color(0x6f9640), Math.min(1, green * (0.45 + (d < 3 ? 0.6 : 0)) + (r() < 0.12 ? green * 0.6 : 0)));
      c.lerp(new THREE.Color(0xc9a06a), Math.max(0, (d - FLOODPLAIN_HALF_WIDTH + 2.5) / 2.5) * 0.9);
    } else if (zone === 'mound') c.set(0x9a7a56);
    else if (zone === 'plateau') c.set(h > 2 ? 0xd8b27c : 0xc0905e);
    else c.set(0xe2b77c).lerp(new THREE.Color(0xd08e55), Math.min(1, Math.max(0, (d - 12) / 10)));
    void egyptZone;
  } else if (ch === 'kush') {
    const wet = season === 'rainy';
    if (zone === 'river') c.set(0x6b5a44);
    else if (zone === 'bank') c.set(wet ? 0x6a7a3a : 0x6a5a3a);
    else if (zone === 'woods') c.set(wet ? 0x8a9a46 : 0xa89a55);
    else if (zone === 'rock') c.set(h > 1.2 ? 0xa8704a : 0xbf8a58);
    else c.set(wet ? 0xb2b25a : 0xcdb46a).lerp(new THREE.Color(0xd6b46e), r() * 0.3);
  } else if (ch === 'zimbabwe') {
    const wet = season === 'rainy';
    if (zone === 'stream') c.set(0x5a5040);
    else if (zone === 'valley') c.set(wet ? 0x6f9a40 : 0x9a8f50);
    else if (zone === 'rock') c.set(h > 2.4 ? 0xa8a29a : h > 1.5 ? 0x948d84 : 0x8a8478);
    else if (zone === 'woods') c.set(wet ? 0x6a8a3a : 0x8a8a48);
    else c.set(wet ? 0x93ad52 : 0xc2b06a).lerp(new THREE.Color(0xb7a463), r() * 0.3);
  } else if (ch === 'mali') {
    const wet = season === 'flood';
    if (zone === 'river') c.set(0x6b5a44);
    else if (zone === 'plain') c.set(wet ? 0x5e6e3e : season === 'harvest' ? 0x8a9a46 : 0x9a7a52).lerp(new THREE.Color(0x6f9640), season === 'harvest' ? r() * 0.3 : 0);
    else if (zone === 'mound') c.set(0xb58a5a);
    else if (zone === 'woods') c.set(0xb8a060);
    else c.set(0xd9b57a).lerp(new THREE.Color(0xcf9f62), r() * 0.4);
  } else if (ch === 'dogon') {
    const wet = season === 'rains';
    if (zone === 'plateau') c.set(h > 4.35 ? 0xb27a4c : 0xa36a42).lerp(new THREE.Color(0x8a5a3a), r() * 0.3);
    else if (zone === 'face') c.set(0x8a5236);
    else if (zone === 'scree') c.set(0xa8784e).lerp(new THREE.Color(0xc08a5a), r() * 0.5);
    else if (zone === 'woods') c.set(wet ? 0x8a9a46 : 0xc0a060);
    else c.set(wet ? 0xb8b062 : 0xd9b57a).lerp(new THREE.Color(0xe2c08a), r() * 0.35);
  } else if (ch === 'zulu') {
    const wet = season !== 'winter';
    if (zone === 'river') c.set(0x5a5040);
    else if (zone === 'valley') c.set(season === 'spring' ? 0x6a8a3e : season === 'summer' ? 0x7fa244 : 0x8f8a56);
    else if (zone === 'woods') c.set(0x4f7036);
    else c.set(wet ? 0x7aa04a : 0xa8a062).lerp(new THREE.Color(wet ? 0x8fb052 : 0xb8a86a), r() * 0.35).lerp(new THREE.Color(0x6a8a40), Math.min(0.4, Math.max(0, h - 0.6) * 0.4));
  } else if (ch === 'maasai') {
    const wet = season !== 'dry';
    if (zone === 'riverbed') c.set(0xcfae7a);
    else if (zone === 'bank') c.set(wet ? 0x8a9a4e : 0xb8a066);
    else c.set(wet ? (season === 'longrains' ? 0x93a84e : 0xa6aa58) : 0xcdb06e).lerp(new THREE.Color(wet ? 0xb2b25a : 0xd9b57a), r() * 0.35);
  } else {
    const wet = season === 'kiremt';
    if (zone === 'stream') c.set(0x5a5040);
    else if (zone === 'valley') c.set(wet ? 0x74a246 : 0xa8a258);
    else if (zone === 'woods') c.set(0x5a7a40);
    else if (zone === 'rock') c.set(h > 3.2 ? 0x8f8a80 : 0x9a8a72);
    else c.set(wet ? 0x86a052 : 0xa89a62);
  }
  c.offsetHSL(0, 0, (r() - 0.5) * 0.045);
  return c;
}

export class ChapterScene {
  readonly root = new THREE.Group();
  readonly map: ChapterMap;
  private terrain!: THREE.Mesh;
  private water!: THREE.Mesh;
  private waterY = 0;
  private season = '';
  private readonly models = new Map<Placed, { obj: THREE.Group; stage: Stage; built: number }>();
  private wonder: THREE.Group | null = null;
  private wonderShown = -1;
  private woods: THREE.InstancedMesh[] = [];
  private woodsTotal = 0;
  private walkers: Array<{
    p: Person;
    from: THREE.Vector3;
    to: THREE.Vector3;
    t: number;
    dur: number;
    wait: number;
    phase: number;
  }> = [];
  private ghost: THREE.Group | null = null;
  private ghostKind: BuildingId | null = null;
  private readonly ghostTile: THREE.Mesh;
  private readonly ring: THREE.Mesh;
  private readonly hint: THREE.Mesh;
  /** Soft squares on every spot where the chosen building can go. */
  private readonly spotTiles: THREE.InstancedMesh;
  private readonly rnd = rand(77);

  constructor(
    private readonly lp: LowpolyRenderer,
    private readonly ch: ChapterDef,
    private readonly state: () => SimState,
  ) {
    this.map = MAPS[ch.id];
    lp.scene.add(this.root);
    const s = state();
    this.season = ch.seasons[seasonAt(ch, s.time).index].id;
    this.buildLand();
    this.buildWoods();
    this.decorate();
    this.ghostTile = new THREE.Mesh(
      new THREE.PlaneGeometry(CELL, CELL),
      new THREE.MeshBasicMaterial({
        color: 0x6fd36f,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    this.ghostTile.rotation.x = -Math.PI / 2;
    this.ghostTile.visible = false;
    this.root.add(this.ghostTile);
    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(1.1, 1.35, 28),
      new THREE.MeshBasicMaterial({
        color: 0xffd24a,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.visible = false;
    this.root.add(this.ring);
    this.hint = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.6, 32), new THREE.MeshBasicMaterial({ color: 0xffc42e, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide }));
    this.hint.rotation.x = -Math.PI / 2;
    this.hint.visible = false;
    this.root.add(this.hint);
    this.waterY = this.map.waterLevel(this.season);
    this.water.position.y = this.waterY;
    const tile = new THREE.PlaneGeometry(CELL * 0.82, CELL * 0.82);
    tile.rotateX(-Math.PI / 2);
    this.spotTiles = new THREE.InstancedMesh(tile, new THREE.MeshBasicMaterial({ color: 0x9ff59f, transparent: true, opacity: 0.38, depthWrite: false }), GRID * GRID);
    this.spotTiles.count = 0;
    this.spotTiles.renderOrder = 2;
    this.root.add(this.spotTiles);
    lp.onFrame((dt, t) => this.update(dt, t));
  }

  /** Light up every spot where the chosen building can go (null hides them). */
  showSpots(cells: Array<{ cx: number; cz: number }> | null, size = 1): void {
    if (!cells) {
      this.spotTiles.count = 0;
      return;
    }
    const m = new THREE.Matrix4();
    cells.slice(0, GRID * GRID).forEach((c, i) => {
      const p = cellCenter(c.cx, c.cz, size);
      const y = Math.max(this.groundUnder(p.x, p.z, size), this.map.heightAt(p.x, p.z), this.waterY) + 0.06;
      m.compose(new THREE.Vector3(p.x, y, p.z), new THREE.Quaternion(), new THREE.Vector3(size, 1, size));
      this.spotTiles.setMatrixAt(i, m);
    });
    this.spotTiles.count = Math.min(cells.length, GRID * GRID);
    this.spotTiles.instanceMatrix.needsUpdate = true;
  }

  // ── Land and water ──

  private buildLand(): void {
    const geo = new THREE.PlaneGeometry(HALF * 2, HALF * 2, N, N);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) pos.setY(i, this.map.heightAt(pos.getX(i), pos.getZ(i)));
    const flat = geo.toNonIndexed();
    flat.setAttribute('color', new THREE.BufferAttribute(new Float32Array(flat.getAttribute('position').count * 3), 3));
    flat.computeVertexNormals();
    this.terrain = new THREE.Mesh(
      flat,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: 0.95,
      }),
    );
    this.terrain.receiveShadow = true;
    this.root.add(this.terrain);
    this.paintLand();
    this.root.add(this.skirt());
    // Water: a box filling the map up to the water level; the land above it shows through.
    const bottom = -3.2;
    const g = new THREE.BoxGeometry(HALF * 2 - 0.02, 1, HALF * 2 - 0.02);
    g.translate(0, -0.5, 0);
    this.water = new THREE.Mesh(
      g,
      new THREE.MeshStandardMaterial({
        color: 0x3d8fb2,
        roughness: 0.25,
        metalness: 0.06,
        transparent: true,
        opacity: 0.86,
        flatShading: true,
      }),
    );
    this.water.scale.y = 1;
    this.water.userData.bottom = bottom;
    this.root.add(this.water);
  }

  /** Color the land for the season (green in the growing season, gold at harvest). */
  private paintLand(): void {
    const geo = this.terrain.geometry;
    const p = geo.getAttribute('position') as THREE.BufferAttribute;
    const col = geo.getAttribute('color') as THREE.BufferAttribute;
    const r = rand(9);
    for (let i = 0; i < p.count; i += 3) {
      const cx = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
      const cz = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
      const cy = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3;
      const c = terrainColor(this.ch.id, this.map, cx, cz, cy, this.season, r);
      for (let k = 0; k < 3; k++) col.setXYZ(i + k, c.r, c.g, c.b);
    }
    col.needsUpdate = true;
  }

  private skirt(): THREE.Mesh {
    const verts: number[] = [];
    const colors: number[] = [];
    const steps = 56;
    const bottom = -3.2;
    const layer = (y: number) => new THREE.Color(y > -0.6 ? 0x8a6440 : y > -1.8 ? 0x7a5636 : 0x5e432c);
    const edge = (fn: (t: number) => [number, number]) => {
      for (let i = 0; i < steps; i++) {
        const [x1, z1] = fn(i / steps);
        const [x2, z2] = fn((i + 1) / steps);
        const h1 = this.map.heightAt(x1, z1);
        const h2 = this.map.heightAt(x2, z2);
        for (const [ya1, ya2, yb] of [
          [h1, h2, -0.6],
          [-0.6, -0.6, -1.8],
          [-1.8, -1.8, bottom],
        ] as const) {
          verts.push(x1, Math.max(ya1, yb), z1, x1, yb, z1, x2, Math.max(ya2, yb), z2, x2, Math.max(ya2, yb), z2, x1, yb, z1, x2, yb, z2);
          const c = layer(yb + 0.1);
          for (let k = 0; k < 6; k++) colors.push(c.r, c.g, c.b);
        }
      }
    };
    edge((t) => [-HALF + t * 2 * HALF, HALF]);
    edge((t) => [HALF, HALF - t * 2 * HALF]);
    edge((t) => [HALF - t * 2 * HALF, -HALF]);
    edge((t) => [-HALF, -HALF + t * 2 * HALF]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        side: THREE.DoubleSide,
      }),
    );
  }

  // ── Woods ──

  private buildWoods(): void {
    if (!this.ch.forestMax) return;
    const spots: THREE.Matrix4[] = [];
    const r = rand(31);
    for (let x = -HALF + 1; x < HALF - 1; x += 1.5)
      for (let z = -HALF + 1; z < HALF - 1; z += 1.5) {
        const px = x + (r() - 0.5) * 0.9;
        const pz = z + (r() - 0.5) * 0.9;
        if (!this.map.woods(px, pz)) continue;
        const s = 0.8 + r() * 0.45;
        spots.push(new THREE.Matrix4().compose(new THREE.Vector3(px, this.map.heightAt(px, pz), pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6, 0)), new THREE.Vector3(s, s, s)));
      }
    // Shuffle, so cut trees disappear from all over the woods, not one corner.
    for (let i = spots.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [spots[i], spots[j]] = [spots[j], spots[i]];
    }
    this.woodsTotal = spots.length;
    const tree = woodsTree(this.ch.id, 5);
    for (const child of tree.children) {
      if (!(child instanceof THREE.Mesh)) continue;
      const m = new THREE.InstancedMesh(child.geometry, child.material as THREE.Material, spots.length);
      spots.forEach((mx, i) => m.setMatrixAt(i, mx));
      m.castShadow = true;
      m.receiveShadow = true;
      this.woods.push(m);
      this.root.add(m);
    }
  }

  // ── Scenery that is always there ──

  private decorate(): void {
    const r = rand(21);
    const add = (o: THREE.Object3D, x: number, z: number, ry = 0) => {
      o.position.set(x, this.map.heightAt(x, z), z);
      o.rotation.y = ry;
      this.root.add(o);
    };
    const busy = (x: number, z: number) => {
      const { cx, cz } = cellAt(x, z);
      const s = this.state();
      const w = this.ch.wonder;
      if (cx >= w.cx - 1 && cx <= w.cx + w.size && cz >= w.cz - 1 && cz <= w.cz + w.size) return true;
      return s.buildings.some((b) => Math.abs(b.cx - cx) <= 1 && Math.abs(b.cz - cz) <= 1);
    };
    if (this.ch.id === 'egypt' || this.ch.id === 'kush') {
      const rx = this.ch.id === 'egypt' ? egyptRiverX : kushRiverX;
      // Papyrus along the banks (in Egypt) and palms near the water.
      for (let i = 0; i < 26; i++) {
        const z = -HALF + 2 + r() * (HALF * 2 - 4);
        const side = r() < 0.5 ? -1 : 1;
        const x = rx(z) + side * (this.ch.id === 'egypt' ? 1.5 : 2.1);
        if (this.ch.id === 'egypt') {
          const p = papyrus(i + 50);
          p.position.set(x, Math.max(this.map.heightAt(x, z), -0.35), z);
          this.root.add(p);
        }
      }
      for (let i = 0; i < 24; i++) {
        const z = -HALF + 2 + r() * (HALF * 2 - 4);
        const side = r() < 0.5 ? -1 : 1;
        const x = rx(z) + side * (2.3 + r() * 1.2);
        if (Math.abs(x) > HALF - 1 || busy(x, z)) continue;
        add(datePalm(i + 3, 1.8 + r()), x, z, r() * 6);
      }
      for (const [z0, speed] of [
        [-12, 1.1],
        [12, -0.9],
      ] as const) {
        const boat = reedBoat();
        boat.scale.setScalar(0.75);
        this.root.add(boat);
        let z = z0;
        this.lp.onFrame((dt, t) => {
          z += speed * dt;
          if (z > HALF - 3) z = -HALF + 3;
          if (z < -HALF + 3) z = HALF - 3;
          boat.position.set(rx(z) + (speed > 0 ? -0.5 : 0.5), this.waterY + 0.02 + Math.sin(t * 2 + z0) * 0.03, z);
          boat.rotation.y = Math.atan2(Math.sign(speed), rx(z + Math.sign(speed)) - rx(z)) - Math.PI / 2;
        });
      }
    }
    if (this.ch.id === 'zimbabwe') {
      // Granite boulders piled on the hills (the kopjes), as they still stand around Great Zimbabwe.
      for (const k of KOPJES)
        for (let i = 0; i < Math.round(k.r * 2.2); i++) {
          const a = r() * Math.PI * 2;
          const d = r() * k.r * 0.75;
          const x = k.x + Math.cos(a) * d;
          const z = k.z + Math.sin(a) * d;
          if (Math.abs(x) > HALF - 1 || Math.abs(z) > HALF - 1 || busy(x, z)) continue;
          const s = 0.35 + r() * 0.6;
          const rock = new THREE.Mesh(wobbleRock(i + 7), mat(r() > 0.5 ? 0xa8a29a : 0x8f897f));
          rock.scale.set(s * 1.3, s, s);
          rock.castShadow = true;
          rock.receiveShadow = true;
          add(rock, x, z, r() * 6);
        }
    }
    if (this.ch.id === 'mali') {
      // Canoes on the Niger.
      for (const [x0, speed] of [
        [-14, 1],
        [10, -0.8],
      ] as const) {
        const boat = reedBoat();
        boat.scale.setScalar(0.7);
        this.root.add(boat);
        let x = x0;
        this.lp.onFrame((dt, t) => {
          x += speed * dt;
          if (x > HALF - 3) x = -HALF + 3;
          if (x < -HALF + 3) x = HALF - 3;
          boat.position.set(x, this.waterY + 0.02 + Math.sin(t * 2 + x0) * 0.03, maliRiverZ(x) + (speed > 0 ? -0.6 : 0.6));
          boat.rotation.y = Math.atan2(maliRiverZ(x + Math.sign(speed)) - maliRiverZ(x), Math.sign(speed)) - Math.PI / 2;
        });
      }
    }
    if (this.ch.id === 'dogon') {
      // Little Tellem buildings high in the cliff face.
      for (let i = 0; i < 9; i++) {
        const z = -HALF + 4 + i * 5.6 + r() * 2;
        const x = dogonCliffX(z) - 0.6;
        const g = new THREE.Group();
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.4, 0.4), mat(0x9a6440));
        box.position.y = 0.2;
        g.add(box);
        const door = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.02), mat(0x2a1d16));
        door.position.set(0.26, 0.15, 0);
        door.rotation.y = Math.PI / 2;
        g.add(door);
        g.position.set(x, 3.2 + r() * 0.7, z);
        this.root.add(g);
      }
    }
    if (this.ch.id === 'maasai')
      // Flat-topped acacias dotted over the grassland.
      ACACIAS.forEach((a, i) => {
        if (busy(a.x, a.z)) return;
        const t = acaciaTree(i + 3);
        t.scale.setScalar(0.9 + (i % 3) * 0.15);
        add(t, a.x, a.z, i * 1.7);
      });
    if (this.ch.id === 'aksum') {
      // Stepping stones across the stream, and the road east toward Adulis.
      for (let i = 0; i < 40; i++) {
        const x = HALF - 1 - i * 0.7;
        const z = aksumValleyZ(x) + 2.2 + Math.sin(i * 0.5) * 0.3;
        const stone = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.6), mat(0xb8a27a));
        stone.position.set(x, this.map.heightAt(x, z) + 0.03, z);
        stone.receiveShadow = true;
        if (!busy(x, z)) this.root.add(stone);
      }
    }
  }

  // ── Every frame ──

  private update(dt: number, t: number): void {
    const s = this.state();
    const season = this.ch.seasons[seasonAt(this.ch, s.time).index].id;
    if (season !== this.season) {
      this.season = season;
      this.paintLand();
      for (const [, m] of this.models) m.stage = 'reset' as Stage; // crops are drawn again for the new season
    }
    // Water rises and falls smoothly with the season (Egypt's flood).
    const target = this.map.waterLevel(season);
    this.waterY += (target - this.waterY) * Math.min(1, dt * 0.8);
    const bottom = this.water.userData.bottom as number;
    this.water.scale.y = this.waterY - bottom;
    this.water.position.y = this.waterY;
    (this.water.material as THREE.MeshStandardMaterial).color.set(this.ch.id === 'egypt' && season === 'akhet' ? 0x7f9088 : 0x3d8fb2);

    if (this.ch.forestMax && this.woods.length) {
      const n = Math.round((s.forest / this.ch.forestMax) * this.woodsTotal);
      for (const m of this.woods) m.count = n;
    }
    if (this.hint.visible) {
      const k = settings.reducedMotion ? 1 : 1 + Math.sin(t * 4) * 0.12;
      this.hint.scale.set(this.hint.userData.size * k, this.hint.userData.size * k, 1);
    }
    this.syncBuildings(s);
    this.syncWonder(s);
    this.updateWalkers(s, dt, t);
  }

  private syncBuildings(s: SimState): void {
    const stage = cropStage(this.ch, this.season);
    const live = new Set(s.buildings);
    for (const [p, m] of this.models)
      if (!live.has(p)) {
        this.root.remove(m.obj);
        this.models.delete(p);
      }
    s.buildings.forEach((p, i) => {
      let m = this.models.get(p);
      const isCrop = p.id === 'field' || p.id === 'terrace' || p.id === 'reservoir';
      const want: Stage = isCrop ? (p.id === 'reservoir' ? (this.waterLevelFull(s) ? 'green' : 'gold') : stage) : 'green';
      if (!m || (isCrop && m.stage !== want)) {
        if (m) this.root.remove(m.obj);
        const obj = buildingModel(this.ch.id, p.id, p.cx * 31 + p.cz * 7 + i, want);
        const size = def(this.ch, p.id).size ?? 1;
        const c = cellCenter(p.cx, p.cz, size);
        obj.position.set(c.x, this.groundUnder(c.x, c.z, size), c.z);
        obj.rotation.y = this.facing(p.id, c.x, c.z);
        obj.traverse((o) => {
          if (o instanceof THREE.Mesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        obj.userData.placed = p;
        this.root.add(obj);
        m = { obj, stage: want, built: -1 };
        this.models.set(p, m);
      }
      if (m.built !== p.built) {
        m.built = p.built;
        // Going up: it rises out of the ground as it is built.
        const k = p.built >= 1 ? 1 : 0.2 + 0.8 * p.built;
        m.obj.scale.set(1, k, 1);
      }
    });
  }

  private waterLevelFull(s: SimState): boolean {
    const id = this.ch.seasons[seasonAt(this.ch, s.time).index].id;
    return id === 'kiremt' || id === 'rains' || s.res.water > 40;
  }

  /** The lowest ground under a footprint, so buildings never float. */
  private groundUnder(x: number, z: number, size: number): number {
    const r = (CELL * size) / 2 - 0.2;
    let lo = Infinity;
    for (const [dx, dz] of [
      [0, 0],
      [-r, -r],
      [r, -r],
      [-r, r],
      [r, r],
    ])
      lo = Math.min(lo, this.map.heightAt(x + dx, z + dz));
    return lo;
  }

  /** Face things that work the water toward the river; others face the camera's usual side. */
  private facing(id: BuildingId, x: number, z: number): number {
    if (id === 'shaduf' || id === 'dock') {
      const rx = this.ch.id === 'egypt' ? egyptRiverX(z) : this.ch.id === 'kush' ? kushRiverX(z) : x;
      return rx > x ? Math.PI / 2 : -Math.PI / 2;
    }
    if (id === 'fishers') return maliRiverZ(x) > z ? 0 : Math.PI;
    if (id === 'terrace') {
      // The low side faces down the hill, toward the valley.
      return z > aksumValleyZ(x) ? Math.PI : 0;
    }
    return 0.25 + (((x * 7 + z * 3) | 0) % 3) * 0.15 - 0.15;
  }

  private syncWonder(s: SimState): void {
    const shown = Math.round(s.wonder * 8) / 8;
    if (shown === this.wonderShown) return;
    this.wonderShown = shown;
    if (this.wonder) this.root.remove(this.wonder);
    const w = this.ch.wonder;
    const c = cellCenter(w.cx, w.cz, w.size);
    this.wonder = wonderModel(this.ch.id, shown, w.levels);
    this.wonder.position.set(c.x, this.groundUnder(c.x, c.z, w.size) - 0.05, c.z);
    this.wonder.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.root.add(this.wonder);
  }

  // ── Villagers ──

  private look(i: number): PersonLook {
    const skin = SKIN[i % SKIN.length];
    const carry = (['jar', 'basket', 'none', 'none'] as const)[i % 4];
    if (this.ch.id === 'egypt')
      return {
        skin,
        cloth: i % 3 ? C.linen : C.linenShade,
        outfit: i % 2 ? 'dress' : 'kilt',
        hair: i % 2 ? 'bob' : 'short',
        carry,
      };
    if (this.ch.id === 'kush')
      return {
        skin,
        cloth: [0xd9473a, 0xe6d6b8, 0xc77d43][i % 3],
        band: i % 2 ? 0xe2b23c : undefined,
        outfit: i % 2 ? 'dress' : 'kilt',
        hair: 'short',
        carry,
      };
    if (this.ch.id === 'zimbabwe')
      return { skin, cloth: [0x9a6a42, 0xd9473a, 0xe6d6b8][i % 3], band: i % 2 ? 0x2f2f2f : undefined, outfit: i % 2 ? 'dress' : 'kilt', hair: 'short', carry };
    if (this.ch.id === 'mali')
      return { skin, cloth: [0x2f4f93, 0xf3efe6, 0xc77d43][i % 3], band: [0xe2b23c, 0x2f4f93, 0xf3efe6][i % 3], outfit: i % 2 ? 'dress' : 'robe', hair: i % 2 ? 'wrap' : 'short', wrap: 0xe2b23c, carry };
    if (this.ch.id === 'dogon')
      return { skin, cloth: [0x26405e, 0x3a5a7a, 0xe6d6b8][i % 3], band: i % 2 ? 0xe6d6b8 : undefined, outfit: i % 2 ? 'dress' : 'robe', hair: i % 2 ? 'wrap' : 'short', wrap: 0x26405e, carry };
    if (this.ch.id === 'zulu')
      return { skin, cloth: [0x8a5a3a, 0xd9473a, 0x2f2a26][i % 3], band: [0xf3efe6, 0x2f6fb0, 0xe2b23c][i % 3], outfit: i % 2 ? 'dress' : 'kilt', hair: 'short', carry };
    if (this.ch.id === 'maasai')
      return { skin, cloth: [0xc8372d, 0x2f4f93, 0xc8372d][i % 3], band: [0xf3efe6, 0xe2b23c, 0x2f6fb0][i % 3], outfit: i % 2 ? 'dress' : 'robe', hair: 'short', carry: i % 3 ? 'none' : carry };
    return {
      skin,
      cloth: 0xf3efe6,
      band: [0x3a6fb0, 0xd9473a, 0x3f8f5a][i % 3],
      outfit: i % 3 ? 'dress' : 'kilt',
      hair: i % 2 ? 'wrap' : 'short',
      wrap: 0xf3efe6,
      carry,
    };
  }

  private spots(s: SimState): THREE.Vector3[] {
    return s.buildings
      .filter((b) => b.built >= 1)
      .map((b) => {
        const size = def(this.ch, b.id).size ?? 1;
        const c = cellCenter(b.cx, b.cz, size);
        const x = c.x + (this.rnd() - 0.5) * 1.6 + 1.1;
        const z = c.z + (this.rnd() - 0.5) * 1.6 + 1.1;
        return new THREE.Vector3(x, this.map.heightAt(x, z), z);
      });
  }

  private updateWalkers(s: SimState, dt: number, t: number): void {
    const want = Math.min(s.pop, 26);
    while (this.walkers.length < want) {
      const p = person(this.look(this.walkers.length));
      p.group.scale.multiplyScalar(0.9);
      this.root.add(p.group);
      const spots = this.spots(s);
      const from = spots[Math.floor(this.rnd() * spots.length)] ?? new THREE.Vector3();
      p.group.position.copy(from);
      this.walkers.push({
        p,
        from: from.clone(),
        to: from.clone(),
        t: 1,
        dur: 1,
        wait: this.rnd() * 3,
        phase: this.rnd() * 6,
      });
    }
    while (this.walkers.length > want) this.root.remove(this.walkers.pop()!.p.group);
    for (const w of this.walkers) {
      if (w.wait > 0) {
        w.wait -= dt;
        walkPose(w.p, 0, false);
        if (w.wait <= 0) {
          const spots = this.spots(s);
          w.from.copy(w.p.group.position);
          w.to.copy(spots[Math.floor(this.rnd() * spots.length)] ?? w.from);
          w.t = 0;
          w.dur = Math.max(0.5, w.from.distanceTo(w.to) / 1.2);
        }
        continue;
      }
      w.t = Math.min(1, w.t + dt / w.dur);
      const x = w.from.x + (w.to.x - w.from.x) * w.t;
      const z = w.from.z + (w.to.z - w.from.z) * w.t;
      const y = Math.max(this.map.heightAt(x, z), this.waterY - 0.05);
      w.p.group.position.set(x, y, z);
      w.p.group.rotation.y = Math.atan2(w.to.x - w.from.x, w.to.z - w.from.z);
      w.phase += dt * 7;
      walkPose(w.p, w.phase, true);
      if (w.t >= 1) w.wait = 1.5 + this.rnd() * 3;
    }
    void t;
  }

  // ── Placing ──

  /** The ground point under the pointer (or null off the map). */
  pick(clientX: number, clientY: number): THREE.Vector3 | null {
    const rect = this.lp.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.lp.camera);
    const hit = ray.intersectObject(this.terrain, false)[0];
    return hit ? hit.point : null;
  }

  /** Which building, if any, is at this grid cell. */
  buildingAt(cx: number, cz: number): number {
    const s = this.state();
    return s.buildings.findIndex((b) => {
      const size = def(this.ch, b.id).size ?? 1;
      return cx >= b.cx && cx < b.cx + size && cz >= b.cz && cz < b.cz + size;
    });
  }

  showGhost(id: BuildingId | null, cx = 0, cz = 0, ok = true): void {
    if (!id) {
      if (this.ghost) this.ghost.visible = false;
      this.ghostTile.visible = false;
      return;
    }
    if (this.ghostKind !== id) {
      if (this.ghost) this.root.remove(this.ghost);
      this.ghost = buildingModel(this.ch.id, id, 3, cropStage(this.ch, this.season));
      this.ghost.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          const m = (o.material as THREE.MeshStandardMaterial).clone();
          m.transparent = true;
          m.opacity = 0.6;
          m.depthWrite = false;
          o.material = m;
          o.castShadow = false;
        }
      });
      this.ghostKind = id;
      this.root.add(this.ghost);
    }
    const size = def(this.ch, id).size ?? 1;
    const c = cellCenter(cx, cz, size);
    const y = this.groundUnder(c.x, c.z, size);
    this.ghost!.visible = ok;
    this.ghost!.position.set(c.x, y, c.z);
    this.ghost!.rotation.y = this.facing(id, c.x, c.z);
    this.ghostTile.visible = true;
    this.ghostTile.scale.setScalar(size);
    this.ghostTile.position.set(c.x, Math.max(y, this.map.heightAt(c.x, c.z)) + 0.08, c.z);
    (this.ghostTile.material as THREE.MeshBasicMaterial).color.set(ok ? 0x6fd36f : 0xe05a4a);
  }

  /** Point at a good spot with a pulsing gold ring (the tutorial and "Show me"), or hide it. */
  showHint(cell: { cx: number; cz: number; size?: number } | null): void {
    if (!cell) {
      this.hint.visible = false;
      return;
    }
    const size = cell.size ?? 1;
    const c = cellCenter(cell.cx, cell.cz, size);
    this.hint.userData.size = size;
    this.hint.position.set(c.x, Math.max(this.map.heightAt(c.x, c.z), this.waterY) + 0.15, c.z);
    this.hint.visible = true;
  }

  /** Ring a building to show it is selected (index into the state's buildings, or -1). */
  select(index: number): void {
    const b = this.state().buildings[index];
    if (!b) {
      this.ring.visible = false;
      return;
    }
    const size = def(this.ch, b.id).size ?? 1;
    const c = cellCenter(b.cx, b.cz, size);
    this.ring.visible = true;
    this.ring.scale.setScalar(size);
    this.ring.position.set(c.x, this.map.heightAt(c.x, c.z) + 0.12, c.z);
  }

  /** Where on screen a building is (for the "needs workers" badges). */
  screenOf(b: Placed): { x: number; y: number; visible: boolean } {
    const size = def(this.ch, b.id).size ?? 1;
    const c = cellCenter(b.cx, b.cz, size);
    return this.lp.toScreen(new THREE.Vector3(c.x, this.map.heightAt(c.x, c.z) + 1.9, c.z));
  }

  /** A world point to fly the camera to, for the picture hints. */
  focusPoint(f: Focus): THREE.Vector3 {
    const s = this.state();
    const at = (x: number, z: number) => new THREE.Vector3(x, 0, z);
    const first = (ids: BuildingId[]) => s.buildings.find((b) => ids.includes(b.id));
    const ofB = (b: Placed | undefined) => (b ? (({ x, z }) => at(x, z))(cellCenter(b.cx, b.cz)) : null);
    const w = this.ch.wonder;
    const wc = cellCenter(w.cx, w.cz, w.size);
    switch (f) {
      case 'wonder':
        return at(wc.x, wc.z);
      case 'fields':
        return ofB(first(['field', 'terrace'])) ?? at(0, 0);
      case 'houses':
      case 'town':
        return ofB(first(['house'])) ?? at(0, 0);
      case 'woods':
        return ofB(first(['woodcutter', 'nursery'])) ?? at(-12, 0);
      case 'hills':
        if (this.ch.id === 'dogon') return ofB(first(['quarry', 'reservoir'])) ?? at(dogonCliffX(0) - 2, 0);
        if (this.ch.id === 'zimbabwe') return ofB(first(['quarry', 'goldmine'])) ?? at(KOPJES[0].x, KOPJES[0].z);
        return ofB(first(['terrace', 'quarry'])) ?? at(0, -10);
      case 'river': {
        const z = ofB(first(['house']))?.z ?? 0;
        if (this.ch.id === 'egypt') return at(egyptRiverX(z), z);
        if (this.ch.id === 'kush') return at(kushRiverX(z), z);
        if (this.ch.id === 'zimbabwe') return at(0, zimStreamZ(0));
        if (this.ch.id === 'mali') return at(0, maliRiverZ(0));
        if (this.ch.id === 'dogon') return at(dogonCliffX(0) - 6, 0); // the rock pools up on the plateau
        if (this.ch.id === 'zulu') return at(zuluRiverX(z), z);
        if (this.ch.id === 'maasai') return at(0, maasaiRiverZ(0));
        return at(0, aksumValleyZ(0));
      }
    }
  }

  dispose(): void {
    this.lp.scene.remove(this.root);
  }
}
