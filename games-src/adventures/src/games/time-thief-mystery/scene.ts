import * as THREE from 'three';
import { LowpolyRenderer, type Lighting } from '../../kit/render/lowpolyRenderer';
import { settings } from '../../kit/systems/settings';
import { mat } from '../../kit/world/lowpoly/shapes';
import { h } from '../../kit/ui/dom';
import { CAST } from './cast';
import { building, C, figure, lamp, lostBook, magpie, newsstand, paperHalo, paperSheet, PEOPLE_LOOKS, programs, riftSeam, sign, snowHeap, stride, type Figure, type Magpie } from './models';

/**
 * The 3D street of the Harlem case: one block of Lenox Avenue near 135th
 * Street on a snowy February afternoon (late afternoon at level 2, evening
 * at level 3). The lead detective walks it,
 * with the other two following (cast.ts says who they are); the camera follows from behind and above.
 *
 * Controls: WASD or the arrow keys walk (relative to the camera), Q and E
 * turn the camera, a drag turns it too, and a tap or click on the ground
 * walks there. A tap or click on a person or a paper walks there and then
 * talks or reads.
 */

/** A February afternoon: low winter sun, pale sky, cool shadows. */
export const WINTER: Lighting = {
  sky: 0xc9d6e3,
  fog: 0xd6dfe8,
  sun: 0xffe2c0,
  sunIntensity: 2.2,
  hemiSky: 0xdde8f5,
  hemiGround: 0x9aa4b0,
  hemiIntensity: 1.35,
  sunAzimuth: 200,
  sunElevation: 30,
};

/** Late afternoon (level 2): the sun is low and gold. */
export const DUSK: Lighting = {
  sky: 0xe3c7b0,
  fog: 0xd9c8bc,
  sun: 0xffc48a,
  sunIntensity: 1.8,
  hemiSky: 0xe6d2c4,
  hemiGround: 0x8a8090,
  hemiIntensity: 1.2,
  sunAzimuth: 235,
  sunElevation: 14,
};

/** Evening (level 3): a navy sky, lamplight and lit windows. */
export const EVENING: Lighting = {
  sky: 0x2a3550,
  fog: 0x3a4560,
  sun: 0x9fb0e0,
  sunIntensity: 0.9,
  hemiSky: 0x6a7aa8,
  hemiGround: 0x3a3a48,
  hemiIntensity: 1.0,
  sunAzimuth: 120,
  sunElevation: 35,
};

export const LIGHT_FOR_LEVEL: Record<number, Lighting> = { 1: WINTER, 2: DUSK, 3: EVENING };

export interface Spot {
  kind: 'person' | 'source' | 'item';
  id: string;
  /** Where the spot is on the ground. */
  pos: THREE.Vector3;
  label: string;
}

export interface StreetHooks {
  /** Called when the lead detective arrives at a spot that was tapped. */
  arrive(spot: Spot): void;
  /** Called when the spot in reach changes (null when none). */
  focus(spot: Spot | null): void;
  /** Label text for a person or source chip (empty hides it). */
  chip(spot: Spot): { text: string; fresh: boolean };
}

/** Where everyone stands, and where each source is pinned up (world coordinates). */
export const PLACES = {
  start: new THREE.Vector3(16.5, 0, 0.5),
  rift: new THREE.Vector3(18, 0, 0.5),
  people: {
    banks: { x: -9.9, z: 5.15, face: Math.PI },
    whitfield: { x: -5.6, z: 5.3, face: Math.PI },
    ortiz: { x: -7.4, z: -5.3, face: 0 },
    ruby: { x: 3.9, z: -4.6, face: 0.5 },
    pearl: { x: -0.8, z: -4.7, face: 0.2 },
    silas: { x: 11.6, z: 5.0, face: Math.PI - 0.3 },
    tate: { x: 13.6, z: -4.7, face: -0.3 },
  } as Record<string, { x: number; z: number; face: number }>,
  /** Helper-job items lying on the street. */
  items: {
    'book-1': { x: -14.2, z: -4.3, color: 0x8a3a2a },
    'book-2': { x: 1.6, z: 4.4, color: 0x2f5fa8 },
    'book-3': { x: 16.4, z: -4.2, color: 0x3c8d4a },
    programs: { x: 6.9, z: -3.9, color: C.paper },
  } as Record<string, { x: number; z: number; color: number }>,
  sources: {
    letter: { x: -8.85, y: 1.48, z: 6.36, face: Math.PI, w: 0.55, h: 0.7, color: C.paper },
    poster: { x: -7.95, y: 1.48, z: 6.36, face: Math.PI, w: 0.6, h: 0.8, color: 0xf2d68a },
    calendar: { x: -3.15, y: 1.3, z: 6.3, face: Math.PI, w: 0.5, h: 0.6, color: 0xf7f2e4 },
    book: { x: 7.85, y: 1.15, z: 6.3, face: Math.PI, w: 0.4, h: 0.5, color: 0x3a5a8a },
    flyer: { x: -10.55, y: 1.45, z: -6.32, face: 0, w: 0.5, h: 0.65, color: C.paper },
    rumor: { x: -6.0, y: 1.45, z: 6.36, face: Math.PI, w: 0.42, h: 0.5, color: 0xe8e0c8 },
  } as Record<string, { x: number; y: number; z: number; face: number; w: number; h: number; color: number }>,
};

/** The area the detectives can walk in: the road and both sidewalks. */
export const BOUNDS = { x0: -19.5, x1: 19.5, z0: -5.9, z1: 5.9 };

/** Round things in the way (lamps, the newsstand), as circles on the ground. */
const BLOCKERS: Array<{ x: number; z: number; r: number; person?: boolean }> = [];

/** Keep a point inside the street and out of the lamps and the newsstand. */
export function clampToStreet(p: { x: number; z: number }): { x: number; z: number } {
  let x = Math.min(BOUNDS.x1, Math.max(BOUNDS.x0, p.x));
  let z = Math.min(BOUNDS.z1, Math.max(BOUNDS.z0, p.z));
  for (const b of BLOCKERS) {
    const dx = x - b.x;
    const dz = z - b.z;
    const d = Math.hypot(dx, dz);
    if (d < b.r && d > 0.0001) {
      x = b.x + (dx / d) * b.r;
      z = b.z + (dz / d) * b.r;
    }
  }
  return { x, z };
}

export class Street {
  readonly lp: LowpolyRenderer;
  readonly spots: Spot[] = [];
  readonly figures = new Map<string, Figure>();
  private readonly player: Figure;
  private readonly followers: Figure[];
  private readonly hitboxes: THREE.Mesh[] = [];
  private readonly chips = new Map<string, HTMLElement>();
  private readonly labelLayer: HTMLElement;
  private readonly keys = new Set<string>();
  private readonly abort = new AbortController();
  private yaw = 90;
  private pitch = 30;
  private distance = 9.5;
  private target: { x: number; z: number; spot?: Spot } | null = null;
  private focused: Spot | null = null;
  private walking = 0;
  private snow: THREE.Points | null = null;
  private seam: THREE.Mesh | null = null;
  private glint: Magpie | null = null;
  private glintT = -1;
  private readonly papers = new Map<string, THREE.Mesh>();
  private readonly halos = new Map<string, THREE.Mesh>();
  private readonly items = new Map<string, THREE.Group>();
  private readonly lit: THREE.Object3D[] = [];
  private glowing = new Set<string>();
  private shimmering = new Set<string>();
  /** The spots in play at this level (people, papers and items not in play are hidden). */
  private active = new Set<string>();
  /** While true (a talk or a dialog is open), the detectives stand still. */
  paused = true;

  constructor(
    readonly host: HTMLElement,
    private readonly hooks: StreetHooks,
  ) {
    this.lp = new LowpolyRenderer(host, { lighting: WINTER, controls: 'none', shadowSize: 26, fov: { wide: 45, tall: 62 } });
    this.lp.scene.fog = new THREE.Fog(WINTER.fog, 22, 60);
    this.labelLayer = h('div', { class: 'ttm-labels', 'aria-hidden': 'true' });
    host.append(this.labelLayer);
    this.buildStreet();
    this.player = figure(CAST.lead.look);
    this.followers = [figure(CAST.looker.look), figure(CAST.keeper.look)];
    const s = PLACES.start;
    this.player.group.position.set(s.x, 0, s.z);
    this.player.group.rotation.y = -Math.PI / 2;
    this.followers.forEach((f, i) => {
      f.group.position.set(s.x + 1 + i * 0.6, 0, s.z + (i ? -0.7 : 0.7));
      f.group.rotation.y = -Math.PI / 2;
    });
    this.lp.scene.add(this.player.group, ...this.followers.map((f) => f.group));
    this.bindInput();
    this.lp.onFrame((dt, t) => this.update(dt, t));
    this.placeCamera(true);
    this.lp.start();
  }

  private buildStreet(): void {
    const scene = this.lp.scene;
    // Ground: the road (snow pressed gray by wheels), curbs and white sidewalks.
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 40), mat(C.snowShade));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    scene.add(ground);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(90, 6.4), mat(C.road));
    road.rotation.x = -Math.PI / 2;
    road.receiveShadow = true;
    scene.add(road);
    for (const z of [-1.4, 1.4]) {
      const track = new THREE.Mesh(new THREE.PlaneGeometry(90, 0.5), mat(0x9ea6ae));
      track.rotation.x = -Math.PI / 2;
      track.position.set(0, 0.005, z);
      track.receiveShadow = true;
      scene.add(track);
    }
    for (const side of [-1, 1]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(90, 0.16, 0.25), mat(C.curb));
      curb.position.set(0, 0.08, side * 3.2);
      curb.receiveShadow = true;
      scene.add(curb);
      const walk = new THREE.Mesh(new THREE.BoxGeometry(90, 0.12, 3.3), mat(C.snow));
      walk.position.set(0, 0.06, side * 4.85);
      walk.receiveShadow = true;
      scene.add(walk);
    }
    // Buildings, front faces on the sidewalk's back edge. North side faces south (-z).
    const north: Array<[Parameters<typeof building>[0], number, number]> = [
      ['brownstone', -24, 5],
      ['brownstone', -18, 5],
      ['school', -11, 8],
      ['barber', -4, 5],
      ['brownstone', 1.5, 5],
      ['bookshop', 7, 5],
      ['brick', 13, 6],
      ['brownstone', 19, 5],
      ['brick', 24.5, 6],
    ];
    north.forEach(([kind, cx, w], i) => {
      const g = building(kind, w, 11 + i * 7);
      g.position.set(cx, 0, 6.5);
      g.rotation.y = Math.PI;
      scene.add(g);
    });
    const south: Array<[Parameters<typeof building>[0], number, number]> = [
      ['brick', -23, 5],
      ['brownstone', -16.5, 6],
      ['library', -8, 11],
      ['brownstone', 0, 5],
      ['brick', 6, 7],
      ['bakery', 12.5, 6],
      ['brick', 18.5, 6],
      ['brownstone', 24, 5],
    ];
    south.forEach(([kind, cx, w], i) => {
      const g = building(kind, w, 101 + i * 5);
      g.position.set(cx, 0, -6.5);
      scene.add(g);
    });
    // Signs over the doors.
    const signs: Array<[string, number, number, number, number, string, string]> = [
      ['SCHOOL HALL', -11, 2.75, 6.75, Math.PI, '#e9e1d0', '#5a2a1e'],
      ['WHITFIELD BARBER SHOP', -4, 2.95, 7.0, Math.PI, '#1f4a6a', '#f6f1e8'],
      ['BOOKS', 7, 2.95, 7.0, Math.PI, '#6a2a2a', '#f3d27a'],
      ['THE NEW YORK PUBLIC LIBRARY', -8, 2.95, -6.18, 0, '#d9ceb8', '#3a2a1e'],
      ['BAKERY', 12.5, 2.95, -6.0, 0, '#7a4a2a', '#f6e1c4'],
    ];
    for (const [text, x, y, z, ry, bg, fg] of signs) {
      const m = sign(text, { w: text.length > 12 ? 4.4 : 2.4, h: 0.5, bg, fg });
      m.position.set(x, y, z);
      m.rotation.y = ry;
      scene.add(m);
    }
    const lampSpots = [-16, -6.5, 3, 13];
    for (const x of lampSpots)
      for (const side of [-1, 1]) {
        const l = lamp();
        const z = side * 3.55;
        const lx = x + (side > 0 ? 0 : 4);
        l.position.set(lx, 0.12, z);
        scene.add(l);
        BLOCKERS.push({ x: lx, z, r: 0.45 });
      }
    const stand = newsstand();
    stand.position.set(5.6, 0.12, -5.3);
    scene.add(stand);
    BLOCKERS.push({ x: 5.6, z: -5.3, r: 1.2 });
    const heaps: Array<[number, number, number]> = [
      [-14, 3.45, 1.1],
      [-1.5, -3.5, 0.9],
      [9.5, 3.5, 1.2],
      [16, -3.5, 1],
      [-19, -3.5, 1.2],
    ];
    heaps.forEach(([x, z, s], i) => {
      const m = snowHeap(i + 3, s);
      m.position.set(x, 0.1, z);
      scene.add(m);
    });
    // The papers kids can read, with an invisible tap target in front of each.
    for (const [id, p] of Object.entries(PLACES.sources)) {
      const sheet = paperSheet(p.color, p.w, p.h);
      sheet.position.set(p.x, p.y, p.z);
      sheet.rotation.y = p.face;
      sheet.name = `source-${id}`;
      scene.add(sheet);
      this.papers.set(id, sheet);
      const halo = paperHalo(p.w, p.h);
      halo.position.set(p.x, p.y, p.z + (p.face === 0 ? -0.01 : 0.01));
      halo.rotation.y = p.face;
      scene.add(halo);
      this.halos.set(id, halo);
      const ground = new THREE.Vector3(p.x, 0, p.z + (p.face === 0 ? 0.9 : -0.9));
      this.addSpot({ kind: 'source', id, pos: ground, label: id }, new THREE.Vector3(p.x, p.y, p.z), 0.6, p.h + 0.4);
    }
    // The people.
    for (const [id, p] of Object.entries(PLACES.people)) {
      const f = figure(PEOPLE_LOOKS[id]);
      f.group.position.set(p.x, 0.12, p.z);
      f.group.rotation.y = p.face;
      scene.add(f.group);
      this.figures.set(id, f);
      this.addSpot({ kind: 'person', id, pos: new THREE.Vector3(p.x, 0, p.z), label: id }, new THREE.Vector3(p.x, 0.75, p.z), 0.45, 1.5);
    }
    // Helper-job items in the snow.
    for (const [id, p] of Object.entries(PLACES.items)) {
      const g = id.startsWith('book') ? lostBook(p.color) : programs();
      g.position.set(p.x, 0.12, p.z);
      g.visible = false;
      scene.add(g);
      this.items.set(id, g);
      this.addSpot({ kind: 'item', id, pos: new THREE.Vector3(p.x, 0, p.z), label: id }, new THREE.Vector3(p.x, 0.2, p.z), 0.45, 0.6);
    }
    // Lamps and windows that glow brighter in the evening.
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material instanceof THREE.MeshStandardMaterial && o.material.emissiveIntensity !== undefined && o.material.emissive.getHex() !== 0) this.lit.push(o);
    });
    // Falling snow.
    const n = 700;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 1] = Math.random() * 12;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.snow = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.9, depthWrite: false }));
    scene.add(this.snow);
    // The rift the travelers came through.
    this.seam = riftSeam();
    this.seam.position.copy(PLACES.rift);
    this.seam.rotation.y = Math.PI / 2;
    scene.add(this.seam);
  }

  private addSpot(spot: Spot, center: THREE.Vector3, r: number, hgt: number): void {
    this.spots.push(spot);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(r, r, hgt, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.copy(center);
    hit.userData.spot = spot;
    this.lp.scene.add(hit);
    this.hitboxes.push(hit);
    const chip = h('div', { class: `ttm-chip ttm-chip-${spot.kind}` });
    this.labelLayer.append(chip);
    this.chips.set(`${spot.kind}:${spot.id}`, chip);
  }

  /** Where the lead detective is now. */
  get playerPos(): THREE.Vector3 {
    return this.player.group.position;
  }

  /** Walk to a spot and arrive there (as if it were tapped). */
  walkTo(spot: Spot): void {
    this.target = { x: spot.pos.x, z: spot.pos.z, spot };
  }

  /** Put the lead detective right next to a spot (used by tests and the tester tools). */
  jumpTo(spot: Spot): void {
    const p = clampToStreet({ x: spot.pos.x + (spot.kind === 'source' ? 0 : 0.9), z: spot.pos.z + (spot.pos.z > 0 ? -0.9 : 0.9) });
    this.player.group.position.set(p.x, 0, p.z);
    this.target = null;
    this.placeCamera(true);
  }

  get focus(): Spot | null {
    return this.focused;
  }

  private bindInput(): void {
    const el = this.lp.renderer.domElement;
    const sig = { signal: this.abort.signal };
    let down: { x: number; y: number; id: number; moved: boolean } | null = null;
    el.addEventListener(
      'pointerdown',
      (e) => {
        down = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
        try {
          el.setPointerCapture(e.pointerId);
        } catch {
          /* synthetic pointer */
        }
      },
      sig,
    );
    el.addEventListener(
      'pointermove',
      (e) => {
        if (!down || e.pointerId !== down.id) return;
        const dx = e.clientX - down.x;
        const dy = e.clientY - down.y;
        if (!down.moved && Math.hypot(dx, dy) < 8) return;
        down.moved = true;
        this.yaw -= dx * 0.35;
        this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.15, 14, 60);
        down.x = e.clientX;
        down.y = e.clientY;
      },
      sig,
    );
    el.addEventListener(
      'pointerup',
      (e) => {
        const d = down;
        down = null;
        if (!d || d.moved || this.paused) return;
        this.tap(e.clientX, e.clientY);
      },
      sig,
    );
    el.addEventListener('pointercancel', () => (down = null), sig);
    el.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.distance = THREE.MathUtils.clamp(this.distance * (e.deltaY > 0 ? 1.1 : 1 / 1.1), 6, 16);
      },
      { passive: false, signal: this.abort.signal },
    );
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        if (document.querySelector('.modal-back')) return;
        const k = e.key.toLowerCase();
        if (k === 'q') this.yaw += 45;
        else if (k === 'e') this.yaw -= 45;
        else if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
          if (this.paused) return;
          this.keys.add(k);
          this.target = null;
          if (k.startsWith('arrow')) e.preventDefault();
        }
      },
      sig,
    );
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()), sig);
    window.addEventListener('blur', () => this.keys.clear(), sig);
  }

  private tap(cx: number, cy: number): void {
    const rect = this.lp.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.lp.camera);
    const hit = ray.intersectObjects(this.hitboxes, false)[0];
    if (hit) {
      this.walkTo(hit.object.userData.spot as Spot);
      return;
    }
    const g = this.lp.groundAt(cx, cy, 0);
    if (g) this.target = clampToStreet({ x: g.x, z: g.z });
  }

  /** Stop walking (when a talk or a dialog opens). */
  halt(): void {
    this.keys.clear();
    this.target = null;
  }

  private update(dt: number, t: number): void {
    const p = this.player.group.position;
    let mx = 0;
    let mz = 0;
    if (!this.paused) {
      const yaw = THREE.MathUtils.degToRad(this.yaw);
      const fwd = { x: -Math.sin(yaw), z: -Math.cos(yaw) };
      const right = { x: Math.cos(yaw), z: -Math.sin(yaw) };
      let f = 0;
      let r = 0;
      if (this.keys.has('w') || this.keys.has('arrowup')) f += 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) f -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) r += 1;
      if (this.keys.has('a') || this.keys.has('arrowleft')) r -= 1;
      if (f || r) {
        mx = fwd.x * f + right.x * r;
        mz = fwd.z * f + right.z * r;
      } else if (this.target) {
        const dx = this.target.x - p.x;
        const dz = this.target.z - p.z;
        const d = Math.hypot(dx, dz);
        const stopAt = this.target.spot ? 1.05 : 0.12;
        if (d <= stopAt) {
          const spot = this.target.spot;
          this.target = null;
          if (spot) {
            this.face(spot.pos);
            this.hooks.arrive(spot);
          }
        } else {
          mx = dx / d;
          mz = dz / d;
        }
      }
    }
    const len = Math.hypot(mx, mz);
    const speed = 3.6;
    if (len > 0) {
      const nx = p.x + (mx / len) * speed * dt;
      const nz = p.z + (mz / len) * speed * dt;
      const c = clampToStreet({ x: nx, z: nz });
      p.set(c.x, 0, c.z);
      const want = Math.atan2(mx, mz);
      this.player.group.rotation.y = lerpAngle(this.player.group.rotation.y, want, Math.min(1, dt * 12));
      this.walking = Math.min(1, this.walking + dt * 6);
    } else this.walking = Math.max(0, this.walking - dt * 6);
    // Sidewalks are a step up from the road.
    p.y = Math.abs(p.z) > 3.2 ? 0.12 : 0;
    stride(this.player, t, this.walking);
    // The other two follow a little behind.
    this.followers.forEach((fl, i) => {
      const back = this.player.group.rotation.y + Math.PI + (i ? -0.55 : 0.55);
      const gx = p.x + Math.sin(back) * (1.1 + i * 0.35);
      const gz = p.z + Math.cos(back) * (1.1 + i * 0.35);
      const fp = fl.group.position;
      const dx = gx - fp.x;
      const dz = gz - fp.z;
      const d = Math.hypot(dx, dz);
      let moving = 0;
      if (d > 0.25) {
        const step = Math.min(d, speed * 1.05 * dt * Math.min(1.6, d));
        const c = clampToStreet({ x: fp.x + (dx / d) * step, z: fp.z + (dz / d) * step });
        fp.set(c.x, 0, c.z);
        fl.group.rotation.y = lerpAngle(fl.group.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 10));
        moving = 1;
      }
      fp.y = Math.abs(fp.z) > 3.2 ? 0.12 : 0;
      stride(fl, t + i, moving * Math.min(1, d));
    });
    // The spot in reach.
    let best: Spot | null = null;
    let bestD = 1.7;
    for (const s of this.spots) {
      if (!this.isActive(s)) continue;
      const d = Math.hypot(s.pos.x - p.x, s.pos.z - p.z);
      if (d < bestD) {
        best = s;
        bestD = d;
      }
    }
    if (best !== this.focused) {
      this.focused = best;
      this.hooks.focus(best);
    }
    // People turn to look at the detectives when they come close.
    for (const [id, f] of this.figures) {
      if (!f.group.visible) continue;
      const home = PLACES.people[id];
      const d = Math.hypot(home.x - p.x, home.z - p.z);
      const want = d < 3 ? Math.atan2(p.x - home.x, p.z - home.z) : home.face;
      f.group.rotation.y = lerpAngle(f.group.rotation.y, want, Math.min(1, dt * 4));
    }
    // Snow drifts down (it hangs still with reduced motion).
    if (this.snow && !settings.reducedMotion) {
      const a = this.snow.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < a.count; i++) {
        let y = a.getY(i) - dt * (0.7 + (i % 5) * 0.12);
        if (y < 0) y += 12;
        a.setY(i, y);
        a.setX(i, a.getX(i) + Math.sin(t * 0.8 + i) * dt * 0.15);
      }
      a.needsUpdate = true;
      this.snow.position.set(p.x, 0, 0);
    }
    if (this.seam) {
      const m = this.seam.material as THREE.MeshBasicMaterial;
      m.opacity = 0.55 + Math.sin(t * 3) * 0.25;
    }
    if (this.glint && this.glintT >= 0) this.animateGlint(dt, t);
    for (const [id, halo] of this.halos) {
      const m = halo.material as THREE.MeshBasicMaterial;
      if (this.shimmering.has(id)) {
        halo.visible = true;
        m.color.setHex(Math.sin(t * 9) > 0 ? 0xb48aff : C.gold);
        m.opacity = settings.reducedMotion ? 0.7 : 0.45 + Math.sin(t * 7) * 0.3;
      } else if (this.glowing.has(id)) {
        halo.visible = true;
        m.color.setHex(C.gold);
        m.opacity = settings.reducedMotion ? 0.55 : 0.35 + Math.sin(t * 2.5) * 0.2;
      } else halo.visible = false;
    }
    for (const [, g] of this.items) if (g.visible && !settings.reducedMotion) g.rotation.y += dt * 0.6;
    this.placeCamera(false, dt);
    this.updateChips();
  }

  private face(target: THREE.Vector3): void {
    const p = this.player.group.position;
    this.player.group.rotation.y = Math.atan2(target.x - p.x, target.z - p.z);
  }

  private placeCamera(snap: boolean, dt = 0.016): void {
    const p = this.player.group.position;
    const yaw = THREE.MathUtils.degToRad(this.yaw);
    const pitch = THREE.MathUtils.degToRad(this.pitch);
    const want = new THREE.Vector3(
      p.x + Math.sin(yaw) * Math.cos(pitch) * this.distance,
      1 + Math.sin(pitch) * this.distance,
      p.z + Math.cos(yaw) * Math.cos(pitch) * this.distance,
    );
    const k = snap || settings.reducedMotion ? 1 : 1 - Math.exp(-dt * 6);
    this.lp.camera.position.lerp(want, k);
    this.lp.camera.lookAt(p.x, 1.0, p.z);
    this.lp.centerShadows(new THREE.Vector3(p.x, 0, p.z));
  }

  private updateChips(): void {
    const p = this.player.group.position;
    for (const s of this.spots) {
      const chip = this.chips.get(`${s.kind}:${s.id}`)!;
      const info = this.hooks.chip(s);
      const visible = info.text && this.isActive(s) && (s.kind !== 'person' || this.figures.get(s.id)?.group.visible);
      const dist = Math.hypot(s.pos.x - p.x, s.pos.z - p.z);
      if (!visible || dist > 16) {
        chip.hidden = true;
        continue;
      }
      const src = PLACES.sources[s.id];
      const at =
        s.kind === 'person' ? new THREE.Vector3(s.pos.x, 1.72, s.pos.z) : s.kind === 'item' ? new THREE.Vector3(s.pos.x, 0.75, s.pos.z) : new THREE.Vector3(src.x, src.y + src.h / 2 + 0.35, src.z);
      const sp = this.lp.toScreen(at);
      if (!sp.visible) {
        chip.hidden = true;
        continue;
      }
      chip.hidden = false;
      if (chip.dataset.text !== info.text || chip.dataset.fresh !== String(info.fresh)) {
        chip.dataset.text = info.text;
        chip.dataset.fresh = String(info.fresh);
        chip.textContent = info.text;
        chip.classList.toggle('fresh', info.fresh);
      }
      chip.style.transform = `translate(${Math.round(sp.x)}px, ${Math.round(sp.y)}px) translate(-50%, -100%)`;
    }
  }

  private isActive(s: Spot): boolean {
    return this.active.has(`${s.kind}:${s.id}`);
  }

  /**
   * Set the street up for a level: who is out, which papers are pinned up,
   * and the time of day. Everyone not in the level is hidden.
   */
  setLevel(n: number, people: string[], sources: string[]): void {
    this.active.clear();
    for (const [id, f] of this.figures) {
      const on = people.includes(id);
      f.group.visible = on;
      if (on) {
        this.active.add(`person:${id}`);
        const home = PLACES.people[id];
        f.group.position.set(home.x, 0.12, home.z);
        f.group.rotation.y = home.face;
      }
    }
    for (const [id, paper] of this.papers) {
      const on = sources.includes(id);
      paper.visible = on;
      if (on) this.active.add(`source:${id}`);
    }
    for (const [, g] of this.items) g.visible = false;
    BLOCKERS.splice(0, BLOCKERS.length, ...BLOCKERS.filter((b) => !b.person));
    for (const id of people) {
      const home = PLACES.people[id];
      BLOCKERS.push({ x: home.x, z: home.z, r: 0.55, person: true });
    }
    this.glowing.clear();
    this.shimmering.clear();
    const light = LIGHT_FOR_LEVEL[n] ?? WINTER;
    this.lp.setLighting(light);
    this.lp.scene.fog = new THREE.Fog(light.fog, 22, 60);
    const evening = light === EVENING;
    for (const o of this.lit) {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial;
      if (m.userData.baseEmissive === undefined) m.userData.baseEmissive = m.emissiveIntensity;
      m.emissiveIntensity = (m.userData.baseEmissive as number) * (evening ? 2.4 : 1);
    }
    const s = PLACES.start;
    this.player.group.position.set(s.x, 0, s.z);
    this.followers.forEach((f, i) => f.group.position.set(s.x + 1 + i * 0.6, 0, s.z + (i ? -0.7 : 0.7)));
    this.yaw = 90;
    this.placeCamera(true);
  }

  /** Show or hide helper-job items lying on the street. */
  setItems(ids: string[]): void {
    for (const [id, g] of this.items) {
      const on = ids.includes(id);
      g.visible = on;
      if (on) this.active.add(`item:${id}`);
      else this.active.delete(`item:${id}`);
    }
  }

  /** Papers that glow because a saved fact can be checked there (level 1). */
  setGlow(ids: string[]): void {
    this.glowing = new Set(ids);
  }

  /** Papers that shimmer because Glint swapped a line on them. */
  setShimmer(ids: string[]): void {
    this.shimmering = new Set(ids);
  }

  /** Glint's reveal: the visitor's shimmer pops and a magpie flaps up where they stood. */
  revealGlint(personId: string): void {
    const f = this.figures.get(personId);
    if (!f) return;
    f.group.visible = false;
    const m = magpie();
    m.group.position.copy(f.group.position);
    m.group.rotation.y = Math.atan2(this.playerPos.x - m.group.position.x, this.playerPos.z - m.group.position.z);
    this.lp.scene.add(m.group);
    const burst = riftSeam();
    burst.position.copy(f.group.position);
    burst.scale.set(3, 0.7, 3);
    burst.lookAt(this.lp.camera.position.x, burst.position.y, this.lp.camera.position.z);
    burst.name = 'glint-burst';
    this.lp.scene.add(burst);
    this.glint = m;
    this.glintT = 0;
  }

  /** Glint flies back to the rift and is gone. */
  glintFliesHome(): void {
    if (this.glint) this.glint.group.userData.home = true;
  }

  private animateGlint(dt: number, t: number): void {
    const g = this.glint!;
    this.glintT += dt;
    const flap = settings.reducedMotion ? 0.3 : Math.sin(t * 18) * 0.7;
    g.wings[0].rotation.z = flap;
    g.wings[1].rotation.z = -flap;
    const burst = this.lp.scene.getObjectByName('glint-burst') as THREE.Mesh | undefined;
    if (burst) {
      const m = burst.material as THREE.MeshBasicMaterial;
      m.opacity = Math.max(0, 0.9 - this.glintT * 0.6);
      if (m.opacity <= 0) this.lp.scene.remove(burst);
    }
    if (g.group.userData.home) {
      const dx = PLACES.rift.x - g.group.position.x;
      const dz = PLACES.rift.z - g.group.position.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.4) {
        this.lp.scene.remove(g.group);
        this.glint = null;
        return;
      }
      g.group.position.x += (dx / d) * dt * 6;
      g.group.position.z += (dz / d) * dt * 6;
      g.group.position.y = Math.min(2.2, g.group.position.y + dt * 2);
      g.group.rotation.y = Math.atan2(dx, dz);
    } else g.group.position.y = 0.8 + Math.sin(this.glintT * 4) * 0.12;
  }

  dispose(): void {
    this.abort.abort();
    this.lp.dispose();
    this.labelLayer.remove();
    BLOCKERS.length = 0;
  }
}

function lerpAngle(a: number, b: number, k: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}
