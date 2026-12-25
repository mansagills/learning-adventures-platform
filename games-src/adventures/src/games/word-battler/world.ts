import * as THREE from 'three';
import { K } from '../../kit/render/pixelRenderer';
import type { Input } from '../../kit/systems/input';
import { Lighting, pixelTexture } from '../../kit/world/sceneKit';
import { CollisionGrid, findPath } from '../../kit/world/walk';
import { billboard, Stage, swapFrame, type SceneCtx, type SettingScene } from '../../kit/worlds';
import type { Look16 } from '../../kit/worlds/hero16';
import { mixHex } from '../../kit/worlds/shade';
import { paintQuill } from '../../kit/worlds/storybook/art';
import { paintCreature, type BodyPlan, type CreatureFrame } from '../../kit/worlds/storybook/creatures';
import { ARCH } from '../../kit/worlds/storybook/farpages';
import { buildInkwood, grassAt, INKWOOD_SPOTS, PAGE_GATE, regionAt, type GrassRegion, type InkwoodScene, type MapRegion } from '../../kit/worlds/storybook/inkwood';
import { STORYBOOK_REALM } from '../../kit/worlds/storybook/style';
import { Walker16, type Marker16 } from '../../kit/worlds/walker';

/** The people you can talk to, the Word Book on its lectern and Thesaurex on its book stack. */
export type PersonId = 'amara' | 'ravi' | 'mei' | 'joaquin' | 'sela' | 'rook';
export type TargetId = PersonId | 'book' | 'thesaurex';
/** Where Rook waits: the fence gap, the woods' edge, the lake bridge, then on the summit for the finale. */
export type RookSpot = 'gate' | 'end' | 'lake' | 'summit';

export interface Target {
  id: TargetId;
  x: number;
  y: number;
  label: string;
}

const SKY_TOP = { day: '#8cbce6', evening: '#2c2a5c' };
const S = INKWOOD_SPOTS;
const HOME: Record<Exclude<PersonId, 'rook'>, { x: number; y: number }> = { amara: S.host, ravi: S.ravi, mei: S.mei, joaquin: S.joaquin, sela: S.sela };
const ROOK_AT: Record<RookSpot, { x: number; y: number }> = { gate: S.rookGate, end: S.rookEnd, lake: S.rookLake, summit: S.rookSummit };

/**
 * The Inkwood as a walkable world: Inkwell Camp, the Meadow Margins, Whisper
 * Woods and, past the next page, Inkwell Lake, the Crystal Library and
 * Lexicon Summit (the `inkwood` setting), with the people of the Inkwood,
 * Quill floating by your shoulder and your lead creature padding along behind
 * you. Walking through tall grass counts up `grassSteps`, which the game
 * turns into wild-creature meetings.
 */
/** The walls of the Inkwood: the map edges, the camp things, the trees and the pencil fence. */
export function inkGrid(St: SettingScene): CollisionGrid {
  const grid = new CollisionGrid(St.map.w, St.map.h);
  const blockRect = (x: number, y: number, w: number, h: number) => {
    const x0 = Math.floor(x + 0.15);
    const y0 = Math.floor(y + 0.15);
    const x1 = Math.max(x0 + 1, Math.ceil(x + w - 0.15));
    const y1 = Math.max(y0 + 1, Math.ceil(y + h - 0.15));
    grid.block(x0, y0, x1 - x0, y1 - y0);
  };
  const walk = St.walk!;
  blockRect(0, 0, walk.x0, St.map.h);
  blockRect(walk.x1, 0, St.map.w - walk.x1, St.map.h);
  blockRect(0, 0, St.map.w, walk.y0);
  blockRect(0, walk.y1, St.map.w, St.map.h - walk.y1);
  for (const b of St.blocks ?? []) blockRect(b.x, b.y, b.w, b.h);
  return grid;
}

export class InkWorld {
  readonly scene = new THREE.Scene();
  readonly lighting = new Lighting();
  readonly stage: Stage;
  readonly ctx: SceneCtx;
  readonly style = STORYBOOK_REALM;
  grid!: CollisionGrid;
  setting!: InkwoodScene;
  player!: Walker16;
  readonly people = new Map<PersonId, Walker16>();
  readonly targets: Target[] = [];
  /** Tiles walked in tall grass since the game last reset it. */
  grassSteps = 0;
  private rookAt: RookSpot = 'gate';
  private gates = { page: false, arch: false };
  private thesaurex: THREE.Mesh | null = null;
  private thesaurexTex: THREE.Texture[] = [];
  private quill!: THREE.Mesh;
  private quillTex: THREE.Texture[] = [];
  private quillAt = { x: 0, y: 0 };
  private buddy: THREE.Mesh | null = null;
  private buddyTex: Record<'right' | 'left', THREE.Texture[]> = { right: [], left: [] };
  private buddyAt = { x: 0, y: 0 };
  private buddyFace: 'right' | 'left' = 'right';
  private buddyMoving = false;
  private trail: Array<{ x: number; y: number }> = [];
  private path: Array<{ x: number; y: number }> | null = null;
  private pathGoal: Target | null = null;
  private time = 0;
  night = 0;
  reducedMotion = false;
  /** Show camp from the top instead of following the player (the title screen). */
  establishing = false;
  onArrive: ((t: Target) => void) | null = null;

  constructor(host: HTMLElement) {
    this.stage = new Stage(host, this.style.px);
    this.ctx = { scene: this.scene, lighting: this.lighting, px: this.style.px, time: 'day' };
  }

  build(playerLook: Look16, looks: Record<PersonId, Look16>, names: Record<PersonId, string>, start: { x: number; y: number }): void {
    const T = this.style.px;
    this.setting = buildInkwood(this.ctx);
    const St = this.setting;
    this.stage.setBounds(St.map.w, St.map.h);
    this.stage.renderer.setClearColor(new THREE.Color(SKY_TOP.day), 1);
    // a wide grass floor under the map, so a wide or tall screen never sees past the edges
    const turf = document.createElement('canvas');
    turf.width = turf.height = 1;
    const tc = turf.getContext('2d')!;
    tc.fillStyle = '#3d6e48';
    tc.fillRect(0, 0, 1, 1);
    const floorGeo = new THREE.PlaneGeometry(St.map.w + 40, (St.map.h + 20) * K);
    floorGeo.rotateX(-Math.PI / 2);
    const floor = new THREE.Mesh(floorGeo, this.lighting.add(new THREE.MeshBasicMaterial({ map: pixelTexture(turf) })));
    floor.position.set(St.map.w / 2, -0.02, ((St.map.h + 20) / 2) * K);
    this.scene.add(floor);
    this.grid = inkGrid(St);

    // Quill, floating by your shoulder
    this.quillTex = [0, 1, 2, 3].map((f) => pixelTexture(paintQuill(20, f).toCanvas()));
    this.quill = billboard(this.lighting, T, this.quillTex[0].image as HTMLCanvasElement, start.x, start.y, 1.3);
    this.scene.add(this.quill);

    this.player = new Walker16(this.ctx, playerLook, start.x, start.y, 'down');
    this.scene.add(this.player.group);
    this.quillAt = { x: start.x + 0.6, y: start.y - 0.2 };
    this.buddyAt = { x: start.x - 0.8, y: start.y };
    for (const id of ['amara', 'ravi', 'mei', 'joaquin', 'sela', 'rook'] as const) {
      const at = id === 'rook' ? S.rookGate : HOME[id];
      const w = new Walker16(this.ctx, looks[id], at.x, at.y, 'down');
      this.people.set(id, w);
      this.scene.add(w.group);
      this.targets.push({ id, x: at.x, y: at.y, label: `Talk to ${names[id]}` });
    }
    this.targets.push({ id: 'book', x: S.book.x, y: S.book.y + 0.2, label: 'Open the Word Book' });
    this.targets.push({ id: 'thesaurex', x: S.thesaurex.x, y: S.thesaurex.y + 0.4, label: 'Go up to Thesaurex' });
    this.placeBlockers();
  }

  /** Thesaurex on top of its book stack (hidden once it has joined your team). */
  setThesaurex(plan: BodyPlan | null): void {
    if (this.thesaurex) {
      this.scene.remove(this.thesaurex);
      this.thesaurex = null;
    }
    const t = this.targets.find((x) => x.id === 'thesaurex');
    if (!plan) {
      if (t) t.label = '';
      return;
    }
    if (t) t.label = 'Go up to Thesaurex';
    this.thesaurexTex = ([0, 1, 2, 3] as CreatureFrame[]).map((f) => pixelTexture(paintCreature(plan, 40, f, 'left').toCanvas()));
    this.thesaurex = billboard(this.lighting, this.style.px, this.thesaurexTex[0].image as HTMLCanvasElement, S.throne.x, S.throne.y + 0.05, 2.25);
    this.scene.add(this.thesaurex);
  }

  /** Open or close the two gates: the blank page at the woods' edge and the book door of the summit arch. */
  setGates(open: { page: boolean; arch: boolean }): void {
    this.gates = { ...open };
    this.setting.setGates(open);
    this.placeBlockers();
  }

  /** Where Rook stands: at the gap in the pencil fence, at the far side of the woods, on the lake bridge or on the summit. */
  setRook(at: RookSpot): void {
    this.rookAt = at;
    const spot = ROOK_AT[at];
    const w = this.people.get('rook')!;
    w.x = spot.x;
    w.y = spot.y;
    w.sync();
    const t = this.targets.find((x) => x.id === 'rook')!;
    t.x = spot.x;
    t.y = spot.y;
    this.placeBlockers();
  }

  get rookSpot(): RookSpot {
    return this.rookAt;
  }

  private placeBlockers(): void {
    this.grid.clearDynamic();
    for (const [id, w] of this.people) {
      this.grid.setBlocker(id, w.x, w.y, 0.45);
      this.grid.setDynamic(id, [[Math.floor(w.x), Math.floor(w.y)]]);
    }
    const walk = this.setting.walk!;
    // Closed gates are walls, so they stop the keys, the touch pad and taps alike.
    if (!this.gates.page) {
      const cells: Array<[number, number]> = [];
      for (let y = Math.floor(walk.y0); y < Math.ceil(walk.y1); y++) cells.push([PAGE_GATE.tileX, y]);
      this.grid.closeGate('page', cells);
    } else this.grid.openGate('page');
    if (!this.gates.arch) {
      const cells: Array<[number, number]> = [];
      for (let y = Math.floor(ARCH.gapY0); y < Math.ceil(ARCH.gapY1); y++) cells.push([Math.floor(ARCH.x), y]);
      this.grid.closeGate('arch', cells);
    } else this.grid.openGate('arch');
  }

  /** Your lead creature, who follows you about (null: nobody yet, before the egg hatches). */
  setBuddy(plan: BodyPlan | null): void {
    if (this.buddy) {
      this.scene.remove(this.buddy);
      this.buddy = null;
    }
    if (!plan) return;
    const frames: CreatureFrame[] = [0, 1, 2, 3];
    this.buddyTex.right = frames.map((f) => pixelTexture(paintCreature(plan, 18, f, 'right').toCanvas()));
    this.buddyTex.left = frames.map((f) => pixelTexture(paintCreature(plan, 18, f, 'left').toCanvas()));
    this.buddy = billboard(this.lighting, this.style.px, this.buddyTex.right[0].image as HTMLCanvasElement, this.buddyAt.x, this.buddyAt.y);
    this.scene.add(this.buddy);
  }

  /** Put the player (and friends) somewhere, for example back at camp after a lost battle. */
  place(x: number, y: number): void {
    this.stopWalking();
    this.player.x = x;
    this.player.y = y;
    this.player.sync();
    this.quillAt = { x: x + 0.6, y: y - 0.2 };
    this.buddyAt = { x: x - 0.8, y };
    this.trail = [];
    this.follow();
  }

  setNight(n: number): void {
    this.night = n;
    const day = this.style.tint.day;
    const eve = this.style.tint.evening;
    const tint = day.map((v, i) => v + (eve[i] - v) * n) as [number, number, number];
    this.lighting.set(tint, n);
    this.setting.setTime?.(n > 0.5 ? 'evening' : 'day');
    this.stage.renderer.setClearColor(new THREE.Color(mixHex(SKY_TOP.day, SKY_TOP.evening, n)), 1);
  }

  setMarkers(marks: Partial<Record<PersonId, Marker16>>): void {
    for (const [id, w] of this.people) w.setMarker(marks[id] ?? null);
  }

  /** Which part of the map the player is in. */
  get region(): MapRegion {
    return regionAt(this.player.x);
  }

  /** Which grass the player stands in, if any. */
  get inGrass(): GrassRegion | null {
    return grassAt(this.player.x, this.player.y);
  }

  // ------------------------------------------------------------ walking

  walkTo(goal: Target | null, tile?: { x: number; y: number }): void {
    const dest = goal ? { x: goal.x, y: goal.y } : tile!;
    const path = findPath(this.grid, this.player, dest);
    if (!path) return;
    this.path = path.length ? path : null;
    this.pathGoal = goal;
    if (!path.length && goal) this.onArrive?.(goal);
  }

  stopWalking(): void {
    this.path = null;
    this.pathGoal = null;
    this.player.moving = false;
  }

  nearest(): Target | null {
    let best: Target | null = null;
    let d = 1.7;
    for (const t of this.targets) {
      if (!t.label) continue;
      const dd = Math.hypot(t.x - this.player.x, t.y - this.player.y);
      if (dd < d) {
        d = dd;
        best = t;
      }
    }
    return best;
  }

  private face(dx: number, dy: number): void {
    this.player.facing = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  }

  update(dt: number, input: Input | null): void {
    this.time += dt;
    const p = this.player;
    const before = { x: p.x, y: p.y };
    const dir = input ? input.direction() : { x: 0, y: 0 };
    const speed = 4.4;
    if (dir.x || dir.y) {
      this.path = null;
      this.pathGoal = null;
      const n = this.grid.move(p.x, p.y, dir.x * speed * dt, dir.y * speed * dt, 0.3);
      p.moving = Math.hypot(n.x - p.x, n.y - p.y) > 0.0005;
      this.face(dir.x, dir.y);
      p.x = n.x;
      p.y = n.y;
    } else if (this.path) {
      const wp = this.path[0];
      const dx = wp.x - p.x;
      const dy = wp.y - p.y;
      const dist = Math.hypot(dx, dy);
      const step = speed * dt;
      if (dist <= step) {
        p.x = wp.x;
        p.y = wp.y;
        this.path.shift();
        if (!this.path.length) {
          this.path = null;
          const goal = this.pathGoal;
          this.pathGoal = null;
          p.moving = false;
          if (goal) {
            this.face(goal.x - p.x, goal.y - p.y);
            this.onArrive?.(goal);
          }
        }
      } else {
        const n = this.grid.move(p.x, p.y, (dx / dist) * step, (dy / dist) * step, 0.3);
        const stuck = Math.hypot(n.x - p.x, n.y - p.y) < step * 0.2;
        p.x = n.x;
        p.y = n.y;
        if (stuck) {
          const goal = this.pathGoal;
          this.path = null;
          this.pathGoal = null;
          p.moving = false;
          if (goal && Math.hypot(goal.x - p.x, goal.y - p.y) < 1.7) this.onArrive?.(goal);
        } else {
          p.moving = true;
          this.face(dx, dy);
        }
      }
    } else p.moving = false;
    const moved = Math.hypot(p.x - before.x, p.y - before.y);
    if (moved > 0 && grassAt(p.x, p.y)) this.grassSteps += moved;
    p.update(dt, this.reducedMotion);
    // people turn to face the player when close
    for (const a of this.people.values()) {
      const near = Math.hypot(p.x - a.x, p.y - a.y) < 3;
      a.facing = near ? (Math.abs(p.x - a.x) > Math.abs(p.y - a.y) ? (p.x > a.x ? 'right' : 'left') : p.y > a.y ? 'down' : 'up') : 'down';
      a.update(dt, this.reducedMotion);
    }
    this.updateFriends(dt, moved > 0);
    this.setting.update(this.time, this.stage.target.x);
    this.follow(this.establishing ? 0 : this.reducedMotion ? 1 : 0.12);
  }

  /** Quill floats near your shoulder; your lead creature follows a step behind. */
  private updateFriends(dt: number, moved: boolean): void {
    const p = this.player;
    const T = this.style.px;
    const snap = (v: number) => Math.round(v * T) / T;
    // Quill: drift toward a spot just above and beside the player
    const side = p.facing === 'left' ? 0.7 : -0.7;
    const qx = p.x + side;
    const qy = p.y - 0.25;
    const k = Math.min(1, dt * 3);
    this.quillAt.x += (qx - this.quillAt.x) * k;
    this.quillAt.y += (qy - this.quillAt.y) * k;
    const bob = this.reducedMotion ? 0 : Math.sin(this.time * 2.2) * 0.12;
    this.quill.position.set(snap(this.quillAt.x), (1.35 + bob) * K, snap(this.quillAt.y) * K);
    swapFrame(this.quill, this.quillTex[this.reducedMotion ? 0 : Math.floor(this.time * 1.5) % 2]);
    if (this.thesaurex) swapFrame(this.thesaurex, this.thesaurexTex[this.reducedMotion ? 0 : Math.sin(this.time * 0.7) > 0.96 ? 2 : Math.floor(this.time * 0.8) % 2]);
    this.quill.scale.x = qx < p.x ? -1 : 1;
    // the buddy follows the trail of the player's steps
    if (!this.buddy) return;
    if (moved) {
      const last = this.trail[this.trail.length - 1];
      if (!last || Math.hypot(last.x - p.x, last.y - p.y) > 0.12) this.trail.push({ x: p.x, y: p.y });
      if (this.trail.length > 60) this.trail.shift();
    }
    // aim at the trail point about 0.9 tiles behind the player
    let aim: { x: number; y: number } | null = null;
    let along = 0;
    for (let i = this.trail.length - 1; i > 0; i--) {
      along += Math.hypot(this.trail[i].x - this.trail[i - 1].x, this.trail[i].y - this.trail[i - 1].y);
      if (along >= 0.9) {
        aim = this.trail[i - 1];
        this.trail.splice(0, Math.max(0, i - 2));
        break;
      }
    }
    const b = this.buddyAt;
    if (aim) {
      const dx = aim.x - b.x;
      const dy = aim.y - b.y;
      const d = Math.hypot(dx, dy);
      const step = Math.min(d, 5 * dt);
      if (d > 0.05) {
        b.x += (dx / d) * step;
        b.y += (dy / d) * step;
        if (Math.abs(dx) > 0.02) this.buddyFace = dx > 0 ? 'right' : 'left';
      }
      this.buddyMoving = d > 0.05;
    } else this.buddyMoving = false;
    // never too far behind (after a jump to camp)
    if (Math.hypot(b.x - p.x, b.y - p.y) > 4) {
      b.x = p.x - 0.8;
      b.y = p.y;
    }
    const f = this.buddyMoving && !this.reducedMotion ? (Math.floor(this.time * 8) % 2 ? 1 : 0) : Math.sin(this.time * 0.9) > 0.97 ? 2 : 0;
    swapFrame(this.buddy, this.buddyTex[this.buddyFace][f]);
    this.buddy.position.set(snap(b.x), 0, snap(b.y) * K);
  }

  /** Keep the player in view, showing the backdrop when near the top. */
  follow(smooth = 0): void {
    const { w: vw, h: vh } = this.stage.viewTiles;
    const St = this.setting;
    const p = this.player;
    const x = vw >= St.map.w ? St.map.w / 2 : Math.min(St.map.w - vw / 2, Math.max(vw / 2, this.establishing ? St.focus.x : p.x));
    const top = St.focus.top + vh / 2;
    const y = this.establishing ? top : Math.min(St.map.h - vh / 2, Math.max(top, p.y - 1.6));
    this.stage.lookAt(x, y, false, smooth);
  }

  tileAt(cx: number, cy: number): { x: number; y: number } | null {
    return this.stage.screenToTile(cx, cy);
  }

  screenOf(t: { x: number; y: number }, lift = 2.2): { x: number; y: number; visible: boolean } {
    return this.stage.project(new THREE.Vector3(t.x, lift * K, t.y * K - 0.4));
  }

  resize(): void {
    this.stage.resize();
    this.follow();
  }

  render(): void {
    this.stage.render(this.scene);
  }
}
