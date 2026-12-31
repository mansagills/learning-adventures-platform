import { FLOOR_Y } from './arena';
import type { MOVES } from './poses';
import type { SpriteFrame, SpriteSheet } from './sorc/frames';

/**
 * A fighter drawn from Sorceress video frames instead of the code puppet.
 * It plays the same moves as FighterView, so the match can use either.
 *
 * Each clip is a handful of frames sampled from a 2-second video; the view
 * cross-fades between neighboring frames so the motion stays smooth.
 */

const SVGNS = 'http://www.w3.org/2000/svg';
type MoveName = keyof typeof MOVES;

/** Sprite file name to its URL (Vite turns each into a URL, or inlines it in a one-file build). */
const URLS = import.meta.glob('./sorc/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export function spriteUrl(file: string): string {
  return URLS[`./sorc/${file}`] ?? '';
}

/** Which two frames to show at clip time t, and how far to fade from the first to the second. */
export function frameAt(frames: SpriteFrame[], t: number): [number, number, number] {
  const last = frames.length - 1;
  if (t <= frames[0].t) return [0, 0, 0];
  if (t >= frames[last].t) return [last, last, 0];
  let i = 0;
  while (i < last && frames[i + 1].t <= t) i++;
  const a = frames[i].t;
  const b = frames[i + 1].t;
  return [i, i + 1, (t - a) / (b - a)];
}

/** Idle plays forward then backward so the loop has no jump. */
export function idleTime(frames: SpriteFrame[], now: number): number {
  const len = frames[frames.length - 1].t;
  const p = ((now % (len * 2)) + len * 2) % (len * 2);
  return p <= len ? p : len * 2 - p;
}

/** How each move maps onto the clips: which clip, how fast, and any body motion added in code. */
type ClipName = 'idle' | 'attack' | 'hit' | 'victory';
const PLAN: Record<MoveName, { clip: ClipName; speed: number; len: number }> = {
  strike: { clip: 'attack', speed: 1.6, len: 1.25 },
  cast: { clip: 'attack', speed: 1.6, len: 1.25 },
  guard: { clip: 'idle', speed: 1, len: 0.7 },
  hit: { clip: 'hit', speed: 1.5, len: 0.75 },
  tapOut: { clip: 'hit', speed: 1.5, len: 0.8 },
  victory: { clip: 'victory', speed: 1.2, len: 0.9 },
};

export class SpriteFighterView {
  readonly group: SVGGElement;
  private body: SVGGElement;
  private images = new Map<string, SVGImageElement>();
  private shown: SVGImageElement[] = [];
  private move: { name: MoveName; t0: number } | null = null;
  private hold = false;
  private s: number;
  /** 1 when the art already faces the way this fighter stands, -1 to mirror it. */
  private flip: 1 | -1;

  constructor(
    readonly sheet: SpriteSheet,
    readonly x: number,
    readonly facing: 1 | -1,
    private phase: number,
    /** Stage pixels per sprite pixel; both Legends share one scale so their heights stay true. */
    scale: number,
  ) {
    this.s = scale;
    this.flip = (facing * (sheet.faces ?? 1)) as 1 | -1;
    this.group = document.createElementNS(SVGNS, 'g');
    this.body = document.createElementNS(SVGNS, 'g');
    this.group.append(this.body);
    const [w, h] = sheet.size;
    const [ax, ay] = sheet.anchor;
    const all = [...sheet.clips.idle, ...sheet.clips.attack, ...(sheet.clips.hit ?? []), ...(sheet.clips.victory ?? [])];
    for (const f of all) {
      const img = document.createElementNS(SVGNS, 'image');
      img.setAttribute('href', spriteUrl(f.file));
      img.setAttribute('x', String(-ax));
      img.setAttribute('y', String(-ay));
      img.setAttribute('width', String(w));
      img.setAttribute('height', String(h));
      img.setAttribute('opacity', '0');
      img.setAttribute('data-frame', f.file);
      this.body.append(img);
      this.images.set(f.file, img);
    }
    this.update(0);
  }

  play(name: MoveName, now: number): number {
    this.move = { name, t0: now };
    return PLAN[name].len;
  }

  holdLast(): void {
    this.hold = true;
  }

  reset(): void {
    this.hold = false;
    this.move = null;
  }

  update(now: number): void {
    let frames = this.sheet.clips.idle;
    let t = idleTime(frames, now + this.phase);
    let dx = 0;
    let dy = 0;
    let rot = 0;
    let dim = 1;
    if (this.move) {
      const plan = PLAN[this.move.name];
      const age = now - this.move.t0;
      const done = age >= plan.len;
      if (done && !this.hold) this.move = null;
      else {
        const k = Math.min(1, age / plan.len);
        const clip = this.clipFor(plan.clip);
        frames = this.sheet.clips[clip] ?? this.sheet.clips.idle;
        const name = this.move.name;
        if (clip === 'idle') t = idleTime(frames, this.move.t0 + this.phase);
        else t = frames[0].t + age * plan.speed;
        // Without its own victory clip, a Legend holds the attack at full power instead.
        if (name === 'victory' && clip === 'attack') t = Math.min(t, this.peak());
        // Tapping out stops on the shocked frame instead of recovering.
        if (name === 'tapOut' && clip === 'hit') t = Math.min(t, frames[Math.min(1, frames.length - 1)].t);
        if (name === 'hit' || name === 'tapOut') {
          // A shake and a shove back, added on top of the clip (or the idle frame when there's no hit clip).
          const shake = Math.sin(age * 70) * 9 * (1 - k);
          dx = -this.facing * (26 * Math.sin(Math.min(1, k * 2) * Math.PI) + shake);
        }
        if (name === 'guard') dx = -this.facing * 22 * Math.sin(k * Math.PI);
        if (name === 'tapOut') {
          const e = Math.min(1, k * 1.4);
          rot = -this.facing * 9 * e;
          dy = 14 * e;
          dim = 1 - 0.25 * e;
        }
      }
    }
    const [i, j, fade] = frameAt(frames, t);
    this.showFrames(frames[i].file, frames[j].file, fade, dim);
    const tx = this.x + dx;
    const ty = FLOOR_Y + dy;
    this.body.setAttribute('transform', `translate(${tx.toFixed(1)},${ty.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${this.flip * this.s},${this.s})`);
  }

  /** The clip to play for a move, falling back when a Legend doesn't have that clip yet. */
  private clipFor(want: ClipName): ClipName {
    if (want === 'hit' && !this.sheet.clips.hit) return 'idle';
    if (want === 'victory' && !this.sheet.clips.victory) return 'attack';
    return want;
  }

  /** The attack frame closest to where the power is at full strength (used for the victory pose). */
  private peak(): number {
    const f = this.sheet.clips.attack;
    return f[Math.min(f.length - 1, Math.round(f.length * 0.45))].t;
  }

  private showFrames(a: string, b: string, fade: number, dim: number): void {
    for (const img of this.shown) img.setAttribute('opacity', '0');
    const ia = this.images.get(a)!;
    const ib = this.images.get(b)!;
    ia.setAttribute('opacity', String(dim));
    this.shown = [ia];
    if (b !== a && fade > 0.02) {
      // Draw the next frame over the current one, fading it in.
      ib.setAttribute('opacity', String(fade * dim));
      this.body.append(ib);
      this.shown.push(ib);
    }
  }

  handPoint(): [number, number] {
    const [hx, hy] = this.sheet.hand;
    return [this.x + hx * this.flip * this.s, FLOOR_Y + hy * this.s];
  }

  chestPoint(): [number, number] {
    return [this.x, FLOOR_Y - this.sheet.height * this.s * 0.62];
  }
}
