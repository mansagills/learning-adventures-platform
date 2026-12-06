import { PixelBuffer } from '../../art/pixel';
import { Paint, ramp, type DrawOpts, type Ramp } from '../shade';

/**
 * Word creatures for the Storybook Realm (the Word Battler's friends).
 *
 * Every creature is built from a small "body plan": a shape plus two or three
 * colors. The shared parts (eyes, cheeks, feet, ink spots) are drawn the same
 * way for all of them, so adding a new creature later is mostly picking a
 * shape and colors. All creatures are original designs for this game.
 *
 * Drawn facing right on a 32-unit grid, scaled to the size asked for. The
 * player's creature faces right and the wild one faces left (a flipped copy).
 */

export type BodyShape = 'drop' | 'snail' | 'bun' | 'moth' | 'owl' | 'dino';

export interface BodyPlan {
  shape: BodyShape;
  /** Main color, second color (belly, face or shell), optional third (accents). */
  colors: [string, string, string?];
  /** Eye color (the pupils). */
  eyes?: string;
  /** A small mark on the body. */
  pattern?: 'spots' | 'stripes' | 'none';
}

/** Frames: 0 standing, 1 bobbing (squashed a little), 2 blinking, 3 happy (eyes closed in smiles). */
export type CreatureFrame = 0 | 1 | 2 | 3;

const INK = '#1c1430';
const WHITE = '#fffaf0';

interface Ctx {
  p: Paint;
  s: number;
  /** Bob offset in units (frame 1 moves the body down half a unit). */
  bob: number;
  blink: boolean;
  happy: boolean;
}

function E(c: Ctx, cx: number, cy: number, rx: number, ry: number, r: Ramp, o: DrawOpts = {}): void {
  c.p.ellipse(cx * c.s, (cy + c.bob) * c.s, rx * c.s, ry * c.s, r, o);
}

function P(c: Ctx, pts: Array<[number, number]>, r: Ramp, o: DrawOpts = {}): void {
  c.p.poly(
    pts.map(([x, y]) => [x * c.s, (y + c.bob) * c.s] as [number, number]),
    r,
    o,
  );
}

function C(c: Ctx, x1: number, y1: number, x2: number, y2: number, rad: number, r: Ramp, o: DrawOpts = {}): void {
  c.p.capsule(x1 * c.s, (y1 + c.bob) * c.s, x2 * c.s, (y2 + c.bob) * c.s, rad * c.s, r, o);
}

/** A big friendly eye: white, a tall dark pupil looking forward, one shine. */
function eye(c: Ctx, x: number, y: number, size: number, color = INK): void {
  const { p, s } = c;
  const px = x * s;
  const py = (y + c.bob) * s;
  const r = size * s;
  if (c.happy) {
    // a closed, smiling eye: an upside-down U
    for (let i = -r; i <= r; i += 0.5) {
      const yy = py - Math.sqrt(Math.max(0, r * r - i * i)) * 0.55;
      p.pix(px + i, yy, color);
    }
    return;
  }
  if (c.blink) {
    for (let i = -r; i <= r; i += 0.5) p.pix(px + i, py, color);
    return;
  }
  const w = ramp('#f4eedf');
  p.ellipse(px, py, r, r * 1.15, w, { form: 'flat', level: 3 });
  // pupil sits toward the front (right) of the eye
  const pr = Math.max(1, r * 0.62);
  for (let yy = -pr * 1.2; yy <= pr * 1.2; yy += 0.5)
    for (let xx = -pr; xx <= pr; xx += 0.5)
      if ((xx / pr) ** 2 + (yy / (pr * 1.2)) ** 2 <= 1) p.pix(px + r * 0.25 + xx, py + r * 0.1 + yy, color);
  p.pix(px + r * 0.25 - pr * 0.4, py - pr * 0.5, WHITE);
  if (r >= 3) p.pix(px + r * 0.25 - pr * 0.4 + 1, py - pr * 0.5, WHITE);
}

function cheek(c: Ctx, x: number, y: number, color = '#f08a8a'): void {
  E(c, x, y, 1.3, 0.8, ramp(color), { form: 'flat', level: 3 });
}

function smile(c: Ctx, x: number, y: number, w: number): void {
  const { p, s } = c;
  for (let i = 0; i <= w * s; i += 0.5) {
    const t = i / (w * s);
    p.pix(x * s + i, (y + c.bob) * s + Math.sin(t * Math.PI) * 0.9 * s, INK);
  }
}

function foot(c: Ctx, x: number, r: Ramp): void {
  // feet don't bob: they stay on the ground
  const { p, s } = c;
  p.ellipse(x * s, 30 * s, 2.2 * s, 1.3 * s, r, { form: 'sphere', bias: -0.1 });
}

// ------------------------------------------------------------------ the shapes

/** Inkpip: a round ink drop with a curl on top. */
function drop(c: Ctx, plan: BodyPlan): void {
  const body = ramp(plan.colors[0], { spread: 1.1 });
  const belly = ramp(plan.colors[1]);
  foot(c, 12, body);
  foot(c, 20, body);
  // teardrop: a circle with a point at the top leaning back
  E(c, 16, 21, 9, 8.5, body);
  P(c, [[10, 17], [15, 3.5], [22, 16]], body, { form: 'sphere', box: [7 * c.s, 4 * c.s, 18 * c.s, 26 * c.s] });
  // the curl at the tip
  C(c, 15, 3.5, 12.5, 2.5, 1.1, body);
  E(c, 11.5, 3.5, 1.4, 1.4, body);
  // belly
  E(c, 17, 24, 6, 4.5, belly, { form: 'sphere', bias: 0.2 });
  // a little ink splash on the side
  if (plan.pattern !== 'none') {
    E(c, 9.5, 19, 1, 1, ramp(plan.colors[1]), { form: 'flat', level: 3 });
    E(c, 8.5, 21.5, 0.6, 0.6, ramp(plan.colors[1]), { form: 'flat', level: 3 });
  }
  eye(c, 14.5, 17, 2.4, plan.eyes);
  eye(c, 21, 17, 2.4, plan.eyes);
  cheek(c, 12.5, 21);
  cheek(c, 23, 21);
  smile(c, 16.5, 20.5, 2.5);
}

/** Mossnib: a small snail with a sturdy shell and a moss tuft on top. */
function snail(c: Ctx, plan: BodyPlan): void {
  const shell = ramp(plan.colors[0]);
  const body = ramp(plan.colors[1]);
  const moss = ramp(plan.colors[2] ?? '#5f9e3f');
  // the long soft body along the ground, head up at the front (right)
  C(c, 5, 27.5, 22, 27.5, 2.6, body, { form: 'cylH' });
  C(c, 22, 27, 24, 17, 4, body, { form: 'sphere' });
  // eye stalks
  C(c, 22.5, 14, 21, 8.5, 0.7, body);
  C(c, 25.5, 14, 26.5, 8.5, 0.7, body);
  E(c, 21, 8.5, 1.6, 1.6, body);
  E(c, 26.5, 8.5, 1.6, 1.6, body);
  // the shell: a round dome with a spiral
  E(c, 12, 18, 9, 8.5, shell, { sep: true });
  const { p, s } = c;
  for (let a = 0; a < Math.PI * 3.2; a += 0.08) {
    const rr = 1 + a * 0.62;
    p.dot((12 + Math.cos(a + 0.6) * rr) * s, (18 + c.bob + Math.sin(a + 0.6) * rr * 0.92) * s, shell, 0);
  }
  // moss tuft
  E(c, 10, 9.5, 4, 2.4, moss, { form: 'sphere', bias: 0.1 });
  E(c, 13.5, 9, 2.6, 2, moss, { form: 'sphere', bias: 0.1 });
  E(c, 7, 10.5, 2, 1.5, moss, { form: 'sphere' });
  // a tiny flower in the moss
  p.pix(11.5 * s, (8 + c.bob) * s, '#fff2a0');
  // face on the front of the head
  eye(c, 21, 8.5, 1.15, plan.eyes);
  eye(c, 26.5, 8.5, 1.15, plan.eyes);
  cheek(c, 25.5, 21, '#e89a7a');
  smile(c, 22.5, 19.5, 2.2);
}

/** Nookbun: a round, loaf-shaped burrow creature with short folded ears and a curly tail. */
function bun(c: Ctx, plan: BodyPlan): void {
  const fur = ramp(plan.colors[0]);
  const cream = ramp(plan.colors[1]);
  const pink = ramp(plan.colors[2] ?? '#e58a7a');
  foot(c, 11, fur);
  foot(c, 21, fur);
  // a fluffy tail curled up behind (left), cream at the tip
  E(c, 6.5, 22, 3.6, 3.4, fur, { form: 'sphere' });
  E(c, 4.5, 18.5, 2.8, 2.8, fur, { form: 'sphere' });
  E(c, 4.6, 15.6, 2.1, 2.1, cream, { form: 'sphere', bias: 0.1 });
  // short rounded ears that fold forward at the tips
  E(c, 12.5, 7.5, 2.6, 4, fur, { form: 'sphere' });
  E(c, 21, 7, 2.6, 4, fur, { form: 'sphere' });
  E(c, 12.7, 8, 1.2, 2.4, pink, { form: 'flat', level: 2 });
  E(c, 21, 7.5, 1.2, 2.4, pink, { form: 'flat', level: 2 });
  E(c, 13.6, 4.6, 1.6, 1.1, fur, { form: 'sphere', bias: -0.2 });
  E(c, 22, 4.2, 1.6, 1.1, fur, { form: 'sphere', bias: -0.2 });
  // the loaf body
  E(c, 16.5, 19, 10, 10, fur, { dither: true, sep: true });
  // cream face and belly patch
  E(c, 18.5, 21, 6.5, 6.5, cream, { form: 'sphere', bias: 0.15 });
  // a few soft fur flecks on the back
  if (plan.pattern !== 'none') {
    for (const [x, y] of [[9.5, 14], [8.5, 17], [10.5, 19.5]]) E(c, x, y, 0.9, 0.6, fur, { form: 'flat', level: 4 });
  }
  eye(c, 16, 15.5, 2, plan.eyes);
  eye(c, 22, 15.5, 2, plan.eyes);
  // a little pink nose and smile
  E(c, 19.5, 19, 0.9, 0.6, pink, { form: 'flat', level: 2 });
  smile(c, 18, 20, 3);
  cheek(c, 14, 19.5);
  cheek(c, 24.5, 19.5);
}

/** Glimmoth: a fuzzy moth with round eye-spot wings and feathery antennae. */
function moth(c: Ctx, plan: BodyPlan): void {
  const body = ramp(plan.colors[0], { spread: 0.9 });
  const wing = ramp(plan.colors[0], { spread: 0.8 });
  const gold = ramp(plan.colors[1], { spread: 0.9 });
  const fluff = ramp(plan.colors[2] ?? '#efe2c4');
  // two rounded wings behind the body: a big upper wing and a smaller lower one
  E(c, 8.5, 12.5, 7, 7.5, wing, { form: 'sphere', bias: 0.1 });
  E(c, 7.5, 23, 5, 4.6, wing, { form: 'sphere', bias: 0.05, sep: true });
  // gold wing edges and eye spots
  const { p, s } = c;
  E(c, 7.5, 12, 3, 3, gold, { form: 'sphere' });
  E(c, 7.5, 12, 1.5, 1.5, wing, { form: 'flat', level: 0 });
  E(c, 7, 11.4, 0.6, 0.6, fluff, { form: 'flat', level: 4 });
  E(c, 6.5, 23, 1.8, 1.8, gold, { form: 'sphere' });
  // fuzzy body
  E(c, 17, 21.5, 6, 7, body, { dither: true, sep: true });
  // fluffy collar
  E(c, 18.5, 15.5, 6.2, 3.4, fluff, { form: 'sphere', bias: 0.1, sep: true });
  // head, with a lighter face
  E(c, 20, 11, 5.6, 5, body, { sep: true });
  E(c, 21, 12, 4, 3.4, fluff, { form: 'sphere', bias: 0.25 });
  // feathery antennae
  C(c, 18, 7, 15.5, 2, 0.5, body);
  C(c, 22, 7, 24.5, 2, 0.5, body);
  for (let t = 0.2; t <= 1; t += 0.2) {
    const ay = 7 - 5 * t;
    p.dot((18 - 2.5 * t - 1) * s, (ay + c.bob) * s, gold, 3);
    p.dot((22 + 2.5 * t + 1) * s, (ay + c.bob) * s, gold, 3);
  }
  // little feet
  foot(c, 14.5, body);
  foot(c, 19.5, body);
  eye(c, 19, 11.6, 1.7, plan.eyes);
  eye(c, 23.2, 11.6, 1.7, plan.eyes);
  cheek(c, 17.2, 14);
  smile(c, 20.5, 13.6, 2);
  // sparkle dust
  p.pix(2 * s, 4 * s, '#fff2a0');
  p.pix(28 * s, 8 * s, '#fff2a0');
  p.pix(27 * s, 24 * s, '#fff2a0');
}

/** Tomebeak: a round owl whose wings fold like the covers of a book. */
function owl(c: Ctx, plan: BodyPlan): void {
  const feathers = ramp(plan.colors[0]);
  const face = ramp(plan.colors[1]);
  const cover = ramp(plan.colors[2] ?? '#b8483e');
  const beak = ramp('#f0a83a');
  foot(c, 13, beak);
  foot(c, 19, beak);
  // ear tufts
  P(c, [[8.5, 9], [7, 2.5], [12.5, 6]], feathers);
  P(c, [[23.5, 9], [25.5, 2.5], [19.5, 6]], feathers);
  // round body
  E(c, 16, 18, 10, 11, feathers, { dither: true });
  // the face disc (two joined circles)
  E(c, 12.5, 12.5, 4.6, 4.3, face, { form: 'sphere', bias: 0.2 });
  E(c, 20, 12.5, 4.6, 4.3, face, { form: 'sphere', bias: 0.2 });
  // chest with page lines
  E(c, 16.5, 22.5, 5.5, 5.5, face, { form: 'sphere', bias: 0.1 });
  const { p, s } = c;
  for (const y of [20, 22, 24]) for (let x = 13.5; x < 19.5; x += 0.5) p.dot(x * s, (y + c.bob) * s, face, 1);
  // book-cover wings at the sides, with a gold corner
  P(c, [[5.5, 15], [9, 13], [10, 27], [6, 26]], cover, { form: 'cylV', sep: true });
  P(c, [[26.5, 15], [23, 13], [22.5, 27], [26.5, 26]], cover, { form: 'cylV', sep: true });
  p.pix(6.3 * s, (25.2 + c.bob) * s, '#f2c14e');
  p.pix(25.6 * s, (25.2 + c.bob) * s, '#f2c14e');
  // beak
  P(c, [[15, 14.5], [18, 14.5], [16.5, 18]], beak, { form: 'flat', level: 3 });
  eye(c, 12.5, 12.5, 2.4, plan.eyes);
  eye(c, 20, 12.5, 2.4, plan.eyes);
}

/** Thesaurex: a proud little dinosaur with page-edge spines and a bookmark tail. */
function dino(c: Ctx, plan: BodyPlan): void {
  const hide = ramp(plan.colors[0]);
  const belly = ramp(plan.colors[1]);
  const spine = ramp(plan.colors[2] ?? '#2f6f7a');
  const ribbon = ramp('#c2417a');
  // long tail sweeping back to the left, ending in a ribbon bookmark
  C(c, 11, 23, 3, 26.5, 2.6, hide, { form: 'cylH' });
  C(c, 3, 26.5, 1, 25.5, 1.4, hide, { form: 'cylH' });
  P(c, [[0, 25], [-0.5, 30], [1, 28.6], [2.4, 30.4], [2.4, 25.6]], ribbon, { form: 'flat', level: 2 });
  // page-edge spines along the back and head (cream pages fanning out)
  for (const [x, y, h] of [[8, 15.5, 3.5], [10.5, 12, 4], [13.5, 10, 4], [16.5, 7.5, 3.5], [19.5, 4.2, 3]] as const)
    P(c, [[x - 1.8, y + 3], [x - 0.4, y - h + 3], [x + 1.8, y + 3]], spine, { form: 'cylV' });
  // sturdy legs
  C(c, 12.5, 23, 12, 28.5, 2.8, hide, { form: 'cylV', bias: -0.1 });
  C(c, 18.5, 23, 19, 28.5, 2.8, hide, { form: 'cylV' });
  foot(c, 11.5, hide);
  foot(c, 19.5, hide);
  // upright body
  E(c, 15.5, 18.5, 7, 7.5, hide, { dither: true, sep: true });
  // neck and head up front, with a long friendly snout
  C(c, 18, 14, 21, 9, 3.2, hide, { sep: true });
  E(c, 22, 7.5, 5, 4.4, hide, { sep: true });
  E(c, 26.5, 9, 3.6, 2.6, hide);
  // cream jaw
  E(c, 25, 11, 4, 1.4, belly, { form: 'sphere', bias: 0.2 });
  // belly: cream with ruled lines like a notebook page
  E(c, 18.5, 20, 4.2, 5.5, belly, { form: 'sphere', bias: 0.15 });
  const { p, s } = c;
  for (const y of [17, 19, 21, 23]) for (let x = 15.5; x < 21.5; x += 0.5) p.dot(x * s, (y + c.bob) * s, belly, 1);
  // tiny arms
  C(c, 20.5, 17, 23, 18.5, 1, hide);
  C(c, 19.5, 19.5, 22, 21, 0.9, hide, { bias: -0.2 });
  // freckles
  if (plan.pattern !== 'none')
    for (const [x, y] of [[11, 16], [12.5, 13.5], [10, 19]]) E(c, x, y, 0.7, 0.7, spine, { form: 'flat', level: 1 });
  // nostril and smile
  p.pix(28.6 * s, (8.4 + c.bob) * s, INK);
  smile(c, 23.5, 10, 3.5);
  eye(c, 22, 6.5, 1.9, plan.eyes);
  cheek(c, 24.2, 9.6);
}

const SHAPES: Record<BodyShape, (c: Ctx, plan: BodyPlan) => void> = { drop, snail, bun, moth, owl, dino };

/**
 * Paint a creature. `size` is the sprite's width and height in pixels
 * (48 for most, 64 for the legendary ones). Facing 'left' is the mirror image.
 */
export function paintCreature(plan: BodyPlan, size = 48, frame: CreatureFrame = 0, facing: 'left' | 'right' = 'right'): PixelBuffer {
  // a little margin so the outline never touches the edge
  const pad = Math.round(size / 16);
  const inner = new Paint(size, size);
  const c: Ctx = { p: inner, s: size / 32, bob: frame === 1 ? 0.6 : 0, blink: frame === 2, happy: frame === 3 };
  SHAPES[plan.shape](c, plan);
  const out = new PixelBuffer(size + pad * 2, size + pad * 2);
  out.blit(inner.toBuffer(), pad, pad);
  return facing === 'left' ? out.flipX() : out;
}

/** A shadow ellipse to stand a creature on (drawn under it on battle pads). */
export function creatureShadow(size: number): PixelBuffer {
  const w = Math.round(size * 0.7);
  const h = Math.max(3, Math.round(size / 10));
  const b = new PixelBuffer(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const nx = (x + 0.5 - w / 2) / (w / 2);
      const ny = (y + 0.5 - h / 2) / (h / 2);
      if (nx * nx + ny * ny <= 1) b.set(x, y, 'rgba(28,20,48,0.28)');
    }
  return b;
}
