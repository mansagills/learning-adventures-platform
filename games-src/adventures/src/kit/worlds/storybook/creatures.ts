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

export type BodyShape = 'drop' | 'snail' | 'bun' | 'moth' | 'owl' | 'dino' | 'hopper' | 'beetle' | 'bird' | 'sprout' | 'fox' | 'newt' | 'fish' | 'turtle' | 'crab' | 'cat' | 'wyrm';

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

/** Puddlehop: a round pond hopper with big back legs and a lily-pad cap. */
function hopper(c: Ctx, plan: BodyPlan): void {
  const skin = ramp(plan.colors[0]);
  const belly = ramp(plan.colors[1]);
  const cap = ramp(plan.colors[2] ?? '#4f9a4a');
  // folded back legs on both sides
  E(c, 8, 25, 4.6, 3.6, skin, { form: 'sphere', sep: true });
  E(c, 24, 25.5, 3.6, 3, skin, { form: 'sphere', sep: true });
  foot(c, 5.5, skin);
  foot(c, 26.5, skin);
  // a wide, squat body
  E(c, 16, 21, 10, 7.5, skin, { sep: true });
  E(c, 17, 24, 6.5, 4, belly, { form: 'sphere', bias: 0.2 });
  // eye bumps on top of the head
  E(c, 11.5, 12.5, 3.8, 3.6, skin);
  E(c, 21, 12.5, 3.8, 3.6, skin);
  // the lily pad cap, with its notch
  E(c, 16.5, 9, 6.5, 1.8, cap, { form: 'sphere', bias: 0.2, sep: true });
  const { p, s } = c;
  for (let i = 0; i < 2.2; i += 0.5) p.pix((17 + i) * s, (8.6 + c.bob) * s, '#2a5a2a');
  // a little drip falling off the cap
  E(c, 23.5, 7.4, 0.8, 1, ramp('#9fd0ee'), { form: 'flat', level: 3 });
  if (plan.pattern !== 'none')
    for (const [x, y] of [[9, 18.5], [11, 21], [22.5, 18]]) E(c, x, y, 0.9, 0.7, cap, { form: 'flat', level: 2 });
  eye(c, 11.5, 12.5, 2.3, plan.eyes);
  eye(c, 21, 12.5, 2.3, plan.eyes);
  cheek(c, 10, 18);
  cheek(c, 23, 18);
  smile(c, 13.5, 17.5, 5);
}

/** Thimblebug: a small beetle whose shell is a sewing thimble, with a thread tail. */
function beetle(c: Ctx, plan: BodyPlan): void {
  const shell = ramp(plan.colors[0], { spread: 1.1 });
  const face = ramp(plan.colors[1]);
  const thread = ramp(plan.colors[2] ?? '#c2417a');
  const leg = ramp('#3a2a40');
  // six little legs
  for (const x of [9, 15, 21]) C(c, x, 25, x - 1, 29, 0.7, leg);
  foot(c, 8, leg);
  foot(c, 20, leg);
  // a loop of thread trailing behind
  C(c, 5, 23, 2.5, 26, 0.6, thread);
  C(c, 2.5, 26, 4, 28.5, 0.6, thread);
  // head at the front (right)
  E(c, 24, 20, 5, 4.8, face, { sep: true });
  // antennae with little bobbles
  C(c, 24, 15.5, 25.5, 11, 0.45, leg);
  C(c, 26.5, 16, 29, 12.5, 0.45, leg);
  E(c, 25.5, 10.6, 1, 1, thread, { form: 'sphere' });
  E(c, 29, 12, 1, 1, thread, { form: 'sphere' });
  // the thimble shell: a tall rounded dome with rows of dimples
  E(c, 14, 19, 9, 8, shell, { sep: true });
  E(c, 14, 25.5, 9.4, 1.6, shell, { form: 'cylH', bias: -0.2 });
  const { p, s } = c;
  for (let row = 0; row < 4; row++)
    for (let x = 8 + (row % 2); x <= 20; x += 2.2) {
      const y = 15 + row * 2.6;
      const dx = (x - 14) / 9;
      const dy = (y - 19) / 8;
      if (dx * dx + dy * dy < 0.8) p.pix(x * s, (y + c.bob) * s, 'rgba(28,20,48,0.45)');
    }
  eye(c, 23, 19, 1.7, plan.eyes);
  eye(c, 27, 19, 1.7, plan.eyes);
  cheek(c, 27.5, 22.5);
  smile(c, 23.5, 22, 2.4);
}

/** Commawren: a tiny round bird whose tail curls like a comma. */
function bird(c: Ctx, plan: BodyPlan): void {
  const feather = ramp(plan.colors[0]);
  const breast = ramp(plan.colors[1]);
  const accent = ramp(plan.colors[2] ?? '#2c4a8c');
  const beak = ramp('#f0a83a');
  // thin legs
  C(c, 14, 25, 13, 29, 0.5, beak);
  C(c, 18, 25, 18.5, 29, 0.5, beak);
  foot(c, 12.5, beak);
  foot(c, 19, beak);
  // the comma tail: a round blob with a curling stroke, up behind the body
  E(c, 6, 9.5, 3.4, 3.4, accent, { form: 'sphere', sep: true });
  C(c, 5.5, 12, 7, 16.5, 1.3, accent);
  C(c, 7, 16.5, 9.5, 19, 1.3, accent);
  // round body
  E(c, 15.5, 18, 9, 8.5, feather, { dither: true, sep: true });
  E(c, 18, 21, 5.5, 5, breast, { form: 'sphere', bias: 0.2 });
  // a folded wing
  E(c, 12, 18.5, 4.5, 3.4, feather, { form: 'sphere', bias: -0.15, sep: true });
  const { p, s } = c;
  for (let i = 0; i < 3; i++) p.pix((10 + i * 1.5) * s, (19.5 + c.bob) * s, 'rgba(28,20,48,0.4)');
  // a little head crest
  P(c, [[15, 10.5], [16.5, 6.5], [18.5, 10]], accent);
  // beak at the front
  P(c, [[23.5, 14], [27.5, 15.4], [23.5, 16.6]], beak, { form: 'flat', level: 3 });
  eye(c, 19, 14, 1.9, plan.eyes);
  cheek(c, 21, 17.5);
}

/** Fernling: a little sprout with a curled fern on its head and leaf arms. */
function sprout(c: Ctx, plan: BodyPlan): void {
  const leaf = ramp(plan.colors[0]);
  const body = ramp(plan.colors[1]);
  const flower = ramp(plan.colors[2] ?? '#f2c14e');
  // root feet
  foot(c, 12, body);
  foot(c, 20, body);
  // the curled fern frond growing from the top, rolling forward
  C(c, 15, 11, 13.5, 4.5, 1.1, leaf);
  const { p, s } = c;
  for (let a = 0; a < Math.PI * 2.4; a += 0.1) {
    const rr = 3.4 - a * 0.42;
    p.dot((16.5 + Math.cos(a + Math.PI) * rr) * s, (4.5 + c.bob - Math.sin(a + Math.PI) * rr) * s, leaf, 1);
  }
  // little leaflets along the frond
  for (const [x, y] of [[12, 8], [15.5, 7], [12.5, 5.5]]) E(c, x, y, 1.4, 0.8, leaf, { form: 'sphere' });
  // a seed-shaped body
  E(c, 16, 20, 7.5, 8.5, body, { sep: true });
  E(c, 17, 23, 4.5, 4, body, { form: 'sphere', bias: 0.25 });
  // leaf arms
  P(c, [[9, 19], [3.5, 16.5], [8.5, 22]], leaf, { form: 'sphere' });
  P(c, [[23, 19], [28.5, 16.5], [23.5, 22]], leaf, { form: 'sphere' });
  // a tiny flower bud
  E(c, 20.5, 12.5, 1.3, 1.3, flower, { form: 'sphere' });
  if (plan.pattern !== 'none') for (const [x, y] of [[11, 22], [12.5, 25]]) E(c, x, y, 0.6, 0.9, leaf, { form: 'flat', level: 2 });
  eye(c, 13.5, 18, 1.9, plan.eyes);
  eye(c, 19.5, 18, 1.9, plan.eyes);
  cheek(c, 11.5, 21.5);
  cheek(c, 21.5, 21.5);
  smile(c, 15, 21, 2.5);
}

/** Hushfox: a quiet fox with tall ears, a night-sky tail and a lantern-glow tail tip. */
function fox(c: Ctx, plan: BodyPlan): void {
  const fur = ramp(plan.colors[0]);
  const cream = ramp(plan.colors[1]);
  const tip = ramp(plan.colors[2] ?? '#f2c14e');
  // a big fluffy tail curling up behind
  E(c, 6, 19, 4.6, 7, fur, { form: 'sphere', sep: true, dither: true });
  E(c, 5, 11.5, 3.2, 3.2, tip, { form: 'sphere', bias: 0.2 });
  foot(c, 12, fur);
  foot(c, 20, fur);
  // sitting body
  E(c, 15, 21.5, 7.5, 7, fur, { sep: true });
  E(c, 17, 23, 4, 4.8, cream, { form: 'sphere', bias: 0.2 });
  // head with tall ears
  P(c, [[13, 10], [13.5, 2.5], [17.5, 8]], fur);
  P(c, [[20, 8], [24, 2.5], [24.5, 10]], fur);
  P(c, [[14.2, 8.8], [14.4, 4.8], [16.3, 8]], cream, { form: 'flat', level: 2 });
  P(c, [[21.3, 8], [23.4, 4.8], [23.4, 8.8]], cream, { form: 'flat', level: 2 });
  E(c, 19, 12, 6.5, 5, fur, { sep: true });
  // a pointed cream snout
  P(c, [[19, 12.5], [27.5, 14], [19, 16.5]], cream, { form: 'sphere' });
  const { p, s } = c;
  p.pix(27 * s, (13.6 + c.bob) * s, INK);
  p.pix(27.5 * s, (13.6 + c.bob) * s, INK);
  if (plan.pattern !== 'none') for (const [x, y] of [[8, 16], [6.5, 21], [9, 24]]) p.pix(x * s, (y + c.bob) * s, '#fff2a0');
  eye(c, 17, 11.5, 1.6, plan.eyes);
  eye(c, 21.5, 11.5, 1.6, plan.eyes);
  cheek(c, 16, 14.5);
  smile(c, 21.5, 15.4, 2);
}

/** Mistnewt: a long little newt with frilly gills and a wisp of mist for a tail. */
function newt(c: Ctx, plan: BodyPlan): void {
  const skin = ramp(plan.colors[0]);
  const belly = ramp(plan.colors[1]);
  const frill = ramp(plan.colors[2] ?? '#e58a7a');
  const mist = ramp('#dfe6f4');
  // the misty tail trailing off to the left
  C(c, 10, 24, 3, 22, 2.2, skin, { form: 'cylH' });
  for (const [x, y, r] of [[2, 20.5, 1.8], [-0.2, 18.5, 1.3], [1.6, 17, 0.9]] as const) E(c, x, y, r, r, mist, { form: 'flat', level: 3 });
  // four little legs
  for (const x of [10, 14, 19, 23]) C(c, x, 25, x + (x < 16 ? -1 : 1), 28.5, 0.9, skin);
  foot(c, 9, skin);
  foot(c, 24, skin);
  // long low body
  C(c, 9, 23, 22, 22, 4.4, skin, { form: 'cylH', sep: true });
  C(c, 11, 25.5, 21, 25, 2, belly, { form: 'cylH', bias: 0.2 });
  // round head up front
  E(c, 23.5, 17, 5.6, 5, skin, { sep: true });
  // frilly gills behind the head
  for (const [x, y] of [[18.5, 12], [17, 14.5], [17.5, 17.5]]) E(c, x, y, 2, 1, frill, { form: 'sphere' });
  if (plan.pattern !== 'none')
    for (const [x, y] of [[12, 20.5], [15.5, 20], [19, 20.5]]) E(c, x, y, 0.9, 0.9, belly, { form: 'flat', level: 3 });
  eye(c, 22.5, 15.5, 1.8, plan.eyes);
  eye(c, 26.5, 15.5, 1.8, plan.eyes);
  cheek(c, 27.5, 19);
  smile(c, 22.5, 19, 3);
}

/** Ripplet: a round little fish drawn in one swirl of ink, hovering over its own ripple. */
function fish(c: Ctx, plan: BodyPlan): void {
  const scales = ramp(plan.colors[0], { spread: 1.05 });
  const belly = ramp(plan.colors[1]);
  const fin = ramp(plan.colors[2] ?? '#f2c14e');
  const water = ramp('#8ac8ec');
  const { p, s } = c;
  // the ripple rings on the water under it (they don't bob)
  for (const [rx, ry, lv] of [[9.5, 2, 2], [6.5, 1.3, 3]] as const)
    for (let a = 0; a < Math.PI * 2; a += 0.05) p.dot((16 + Math.cos(a) * rx) * s, (29 + Math.sin(a) * ry) * s, water, lv);
  // a swishy tail fin behind (left)
  P(c, [[8.5, 17.5], [2, 11], [3.6, 17.5], [2, 24]], fin, { form: 'sphere', bias: 0.05, sep: true });
  // the top fin and a little side fin
  P(c, [[12, 11.5], [15.5, 6], [19.5, 10.5]], fin, { form: 'cylV', sep: true });
  // the round body
  E(c, 16.5, 17.5, 9, 7.5, scales, { dither: true, sep: true });
  // cream belly
  E(c, 18, 21, 6, 3.4, belly, { form: 'sphere', bias: 0.2 });
  P(c, [[14, 19], [11.5, 23], [16, 21.5]], fin, { form: 'flat', level: 3 });
  // the ink swirl it is drawn with: a curl on its side
  if (plan.pattern !== 'none')
    for (let a = 0; a < Math.PI * 1.8; a += 0.1) {
      const rr = 0.6 + a * 0.75;
      p.dot((13 + Math.cos(a + 2.4) * rr) * s, (16 + c.bob + Math.sin(a + 2.4) * rr * 0.8) * s, scales, 1);
    }
  // a bubble floating up
  E(c, 27.5, 9, 1.2, 1.2, water, { form: 'flat', level: 4 });
  p.pix(27.2 * s, (8.6 + c.bob) * s, WHITE);
  eye(c, 19.5, 15, 2.1, plan.eyes);
  eye(c, 24.5, 15.2, 1.8, plan.eyes);
  cheek(c, 22.5, 19.5);
  smile(c, 22.5, 19.2, 2.6);
}

/** Bookback: a slow lake turtle whose shell is a closed book, with page edges down the side. */
function turtle(c: Ctx, plan: BodyPlan): void {
  const cover = ramp(plan.colors[0]);
  const pages = ramp(plan.colors[1]);
  const skin = ramp(plan.colors[2] ?? '#5f9e6a');
  const gold = ramp('#f2c14e');
  // four stubby legs and feet
  C(c, 9, 25, 8, 28.5, 1.9, skin, { form: 'cylV' });
  C(c, 21, 25, 22, 28.5, 1.9, skin, { form: 'cylV' });
  foot(c, 7.5, skin);
  foot(c, 22.5, skin);
  // a little tail at the back
  C(c, 5, 24, 2.5, 25.5, 1, skin);
  // the head out front on a short neck
  C(c, 23, 21, 25.5, 16.5, 2.4, skin, { sep: true });
  E(c, 26, 14.5, 4.2, 3.8, skin, { sep: true });
  // the shell: a fat closed book lying on its back, the spine on top
  // page block (cream) showing along the bottom edge
  P(c, [[4.5, 24.5], [24.5, 24.5], [23.5, 21], [5.5, 21]], pages, { form: 'cylH', bias: 0.1 });
  const { p, s } = c;
  for (const y of [22.2, 23.4]) for (let x = 6; x < 23.5; x += 0.5) p.dot(x * s, (y + c.bob) * s, pages, 1);
  // the cover: a rounded dome
  p.shape(
    (fx, fy) => {
      const x = fx / s;
      const y = fy / s - c.bob;
      return y <= 21.6 && ((x - 14.5) / 10.5) ** 2 + ((y - 21.6) / 10) ** 2 <= 1;
    },
    [0, 0, 32 * s, 32 * s],
    cover,
    { form: 'sphere', box: [4 * s, (11.6 + c.bob) * s, 21 * s, 10 * s], dither: true, sep: true },
  );
  // the spine band across the top, with gold lines and a title label
  C(c, 8, 14.5, 21, 14.5, 1.3, cover, { form: 'cylH', bias: -0.25 });
  for (let x = 8; x <= 21; x += 0.5) {
    p.dot(x * s, (13.4 + c.bob) * s, gold, 3);
    p.dot(x * s, (15.6 + c.bob) * s, gold, 3);
  }
  P(c, [[11.5, 17], [17.5, 17], [17.5, 19.5], [11.5, 19.5]], pages, { form: 'flat', level: 3 });
  for (let x = 12.5; x < 16.8; x += 0.5) p.dot(x * s, (18.3 + c.bob) * s, cover, 1);
  if (plan.pattern !== 'none') for (const [x, y] of [[7, 19], [22, 19]]) p.pix(x * s, (y + c.bob) * s, '#f2c14e');
  eye(c, 25, 13.5, 1.7, plan.eyes);
  eye(c, 28.5, 13.7, 1.5, plan.eyes);
  cheek(c, 27.5, 16.5);
  smile(c, 25.5, 16.3, 2.4);
}

/** Pleatcrab: a crab folded from one sheet of paper, with crease lines and two raised pincers. */
function crab(c: Ctx, plan: BodyPlan): void {
  const paper = ramp(plan.colors[0]);
  const inner = ramp(plan.colors[1]);
  const accent = ramp(plan.colors[2] ?? '#2f6f7a');
  const { p, s } = c;
  // pointed paper legs, three on each side
  for (const [x1, x2] of [[9, 4.5], [11, 7], [13, 10]] as const) P(c, [[x1, 22], [x2, 29.5], [x1 + 1.6, 23]], paper, { form: 'flat', level: 1 });
  for (const [x1, x2] of [[23, 27.5], [21, 25], [19, 22]] as const) P(c, [[x1, 22], [x2, 29.5], [x1 - 1.6, 23]], paper, { form: 'flat', level: 1 });
  // arms up to the pincers
  C(c, 8, 18, 5, 12, 1.1, paper, { form: 'cylV' });
  C(c, 24, 18, 27, 12, 1.1, paper, { form: 'cylV' });
  // pincers: two folded triangles each, cream inside
  for (const side of [-1, 1]) {
    const x = side < 0 ? 5 : 27;
    P(c, [[x - 3.2, 11.5], [x - 0.6 * side, 3.5], [x + 3.2, 11.5]], paper, { form: 'sphere', sep: true });
    P(c, [[x - 1, 9.5], [x + 2.2 * side, 5], [x + 2.4 * side, 9.8]], inner, { form: 'flat', level: 3 });
    p.line((x - 0.2 * side) * s, (4.5 + c.bob) * s, (x + 0.3 * side) * s, (11 + c.bob) * s, paper, 0);
  }
  // the folded body: a wide six-sided piece of paper
  P(c, [[5.5, 19.5], [9.5, 13], [22.5, 13], [26.5, 19.5], [22.5, 25], [9.5, 25]], paper, { form: 'sphere', dither: true, sep: true });
  // crease lines from the middle out to the corners, like real paper folding
  for (const [x, y] of [[9.5, 13], [22.5, 13], [5.5, 19.5], [26.5, 19.5], [9.5, 25], [22.5, 25]] as const) p.line(16 * s, (19 + c.bob) * s, x * s, (y + c.bob) * s, paper, 1, { onlyOver: true });
  // eye stalks
  C(c, 13.5, 13.5, 13, 9.5, 0.6, paper);
  C(c, 19, 13.5, 19.5, 9.5, 0.6, paper);
  if (plan.pattern !== 'none') for (const [x, y] of [[11, 21], [21, 21]]) E(c, x, y, 0.9, 0.7, accent, { form: 'flat', level: 2 });
  eye(c, 13, 9, 1.6, plan.eyes);
  eye(c, 19.5, 9, 1.6, plan.eyes);
  cheek(c, 12, 17.5);
  cheek(c, 20.5, 17.5);
  smile(c, 14.5, 17.5, 3);
}

/** Prismew: a sitting kitten made of library crystal, faceted, with a crystal-shard tail and rainbow glints. */
function cat(c: Ctx, plan: BodyPlan): void {
  const glass = ramp(plan.colors[0], { spread: 0.9 });
  const shine = ramp(plan.colors[1]);
  const glint = ramp(plan.colors[2] ?? '#c27ad8');
  const { p, s } = c;
  // the tail: a tall crystal shard curling up behind
  P(c, [[8, 25], [3, 18], [4, 9], [6.5, 14], [10, 22]], glass, { form: 'cylV', sep: true });
  P(c, [[4, 9], [5.5, 6.5], [6.5, 14]], shine, { form: 'flat', level: 3 });
  foot(c, 12.5, glass);
  foot(c, 20, glass);
  // the sitting body: a faceted gem shape
  P(c, [[9, 28], [8.5, 21], [12, 15], [20, 15], [23.5, 21], [22.5, 28]], glass, { form: 'sphere', dither: true, sep: true });
  // facets on the body
  p.line(16 * s, (15 + c.bob) * s, 13 * s, (28 + c.bob) * s, glass, 4, { onlyOver: true });
  p.line(16 * s, (15 + c.bob) * s, 20 * s, (28 + c.bob) * s, glass, 1, { onlyOver: true });
  P(c, [[13.5, 18], [16, 16.5], [16.5, 24], [14, 25.5]], shine, { form: 'flat', level: 2 });
  // pointed ears
  P(c, [[12, 9], [12.5, 1.5], [16.5, 7]], glass, { sep: true });
  P(c, [[19, 7], [23.5, 1.5], [23.5, 9]], glass, { sep: true });
  P(c, [[13.2, 7.8], [13.5, 4], [15.3, 7]], glint, { form: 'flat', level: 3 });
  P(c, [[20.3, 7], [22.6, 4], [22.6, 7.8]], glint, { form: 'flat', level: 3 });
  // the head: a wide gem
  P(c, [[11, 11], [13, 6.5], [22.5, 6.5], [25, 11], [22.5, 15.5], [13, 15.5]], glass, { form: 'sphere', sep: true });
  p.line(13 * s, (6.5 + c.bob) * s, 18 * s, (10 + c.bob) * s, glass, 4, { onlyOver: true });
  // rainbow glints where the light comes through
  if (plan.pattern !== 'none')
    for (const [x, y, col] of [[26.5, 6, '#f2c14e'], [27.5, 9, '#e86a8a'], [26, 12, '#8ab4f2'], [6, 21, '#5fae6a']] as const) {
      p.pix(x * s, (y + c.bob) * s, col);
      p.pix((x + 0.5) * s, (y + c.bob) * s, col);
    }
  // whiskers and a small nose
  for (const dy of [-0.5, 0.5]) p.line(23.5 * s, (12.8 + c.bob) * s, 26.5 * s, (12.8 + dy * 1.6 + c.bob) * s, shine, 4);
  E(c, 20.5, 12, 0.8, 0.55, glint, { form: 'flat', level: 2 });
  eye(c, 16, 10.5, 1.8, plan.eyes);
  eye(c, 21.5, 10.5, 1.7, plan.eyes);
  cheek(c, 15, 13.2, '#e8a0d0');
  smile(c, 19.5, 13, 2.4);
}

/** Scrollwyrm: a long dragon made of an unrolling scroll, with rolled ends for horns and tail. */
function wyrm(c: Ctx, plan: BodyPlan): void {
  const paper = ramp(plan.colors[0], { spread: 0.8 });
  const ribbon = ramp(plan.colors[1]);
  const ink = ramp(plan.colors[2] ?? '#2f6f7a');
  const { p, s } = c;
  // the body: a ribbon of scroll looping along the ground in an S, made of overlapping round segments
  const seg: Array<[number, number, number]> = [];
  for (let t = 0; t <= 1.0001; t += 0.04) {
    const x = 3.5 + t * 17.5 - Math.sin(t * Math.PI) * 1.5;
    const y = 25 - t ** 2.2 * 11.5 + Math.sin(t * Math.PI * 1.8) * 3;
    seg.push([x, y, 3 + t * 1.2]);
  }
  // the rolled-up tail end (a spiral) at the back
  E(c, 3, 25, 3, 3, paper, { form: 'cylV', sep: true });
  for (let a = 0; a < Math.PI * 3; a += 0.12) {
    const rr = 0.3 + a * 0.28;
    p.dot((3 + Math.cos(a) * rr) * s, (25 + c.bob + Math.sin(a) * rr) * s, paper, 1);
  }
  for (const [x, y, r] of seg) E(c, x, y, r, r, paper, { form: 'cylH', box: [x * s - r * s, (y - r + c.bob) * s, r * 2 * s, r * 2 * s] });
  // lines of writing along the scroll
  for (let k = 2; k < seg.length - 2; k += 2) {
    const [x, y, r] = seg[k];
    for (let d = -r * 0.5; d <= r * 0.5; d += 0.5) p.dot((x + d * 0.3) * s, (y - 0.4 + d * 0.15 + c.bob) * s, ink, 1);
  }
  // the red ribbon tie around the middle
  const [mx, my, mr] = seg[12];
  C(c, mx - 0.6, my - mr, mx + 0.6, my + mr, 0.9, ribbon, { form: 'cylV' });
  P(c, [[mx, my + mr - 0.5], [mx - 2, my + mr + 3], [mx + 0.2, my + mr + 1.6], [mx + 2, my + mr + 3]], ribbon, { form: 'flat', level: 2 });
  // two little legs
  foot(c, 11, paper);
  foot(c, 19, paper);
  // the head up front, with two rolled scroll-end horns
  E(c, 24.5, 10.5, 5.2, 4.6, paper, { sep: true });
  E(c, 29, 12, 3, 2.3, paper, { sep: true });
  for (const [x, y] of [[21.5, 5.5], [25.5, 4.6]] as const) {
    C(c, x + 0.8, y + 3, x, y, 0.9, ribbon, { form: 'cylV' });
    E(c, x, y, 1.3, 1.3, ribbon, { form: 'sphere' });
  }
  // a frill of page edges behind the head
  for (const [x, y] of [[19.5, 9], [19, 12]] as const) P(c, [[x + 1.5, y - 1.5], [x - 2.5, y], [x + 1.5, y + 1.5]], ink, { form: 'flat', level: 2 });
  if (plan.pattern !== 'none') for (const [x, y] of [[8, 22], [14, 19.5]]) p.pix(x * s, (y + c.bob) * s, '#f2c14e');
  p.pix(31 * s, (11.4 + c.bob) * s, INK);
  eye(c, 24, 9.5, 1.8, plan.eyes);
  eye(c, 27.5, 9.8, 1.5, plan.eyes);
  cheek(c, 25.5, 13);
  smile(c, 27, 13.2, 2.4);
}

const SHAPES: Record<BodyShape, (c: Ctx, plan: BodyPlan) => void> = { drop, snail, bun, moth, owl, dino, hopper, beetle, bird, sprout, fox, newt, fish, turtle, crab, cat, wyrm };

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
