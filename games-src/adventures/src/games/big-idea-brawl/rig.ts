/**
 * The puppet rig for Big Idea Brawl's fighters.
 *
 * A fighter is a list of parts (head, torso, upper arm, forearm, hand,
 * thigh, shin, foot and so on). Each part is drawn once, as SVG, standing in
 * a rest pose, and hangs from its parent at a pivot (the shoulder for an
 * upper arm, the elbow for a forearm). A pose gives each part an angle and,
 * if needed, a small shift or squash, and the rig works out where every part
 * ends up. This is the cut-out animation style of many 2D card battlers:
 * one drawing per body part, moved by code.
 *
 * Model space: the fighter faces right (+x), the ground is y = 0 and up is
 * negative y (SVG's y axis points down). Angles are in degrees; in SVG a
 * positive angle turns clockwise, so for an arm hanging down, a negative
 * angle swings it forward.
 */

/** A 2D affine matrix [a, b, c, d, e, f], as in SVG's matrix(). */
export type Mat = [number, number, number, number, number, number];

export const IDENTITY: Mat = [1, 0, 0, 1, 0, 0];

/** m1 then m2 applied to a point is mul(m1, m2) (m1 is the outer one). */
export function mul(m1: Mat, m2: Mat): Mat {
  const [a1, b1, c1, d1, e1, f1] = m1;
  const [a2, b2, c2, d2, e2, f2] = m2;
  return [a1 * a2 + c1 * b2, b1 * a2 + d1 * b2, a1 * c2 + c1 * d2, b1 * c2 + d1 * d2, a1 * e2 + c1 * f2 + e1, b1 * e2 + d1 * f2 + f1];
}

export function translate(x: number, y: number): Mat {
  return [1, 0, 0, 1, x, y];
}

export function rotate(deg: number): Mat {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [c, s, -s, c, 0, 0];
}

export function scale(sx: number, sy: number): Mat {
  return [sx, 0, 0, sy, 0, 0];
}

export function apply(m: Mat, x: number, y: number): [number, number] {
  return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
}

export function matString(m: Mat): string {
  return `matrix(${m.map((v) => (Math.abs(v) < 1e-9 ? 0 : Math.round(v * 1000) / 1000)).join(' ')})`;
}

export interface Part {
  id: string;
  /** The part this one hangs from; none for the hips (the root). */
  parent?: string;
  /** The joint, in rest-pose model space. */
  pivot: [number, number];
  /** Drawing order: higher draws on top. */
  z: number;
  /** SVG markup in rest-pose model space. */
  svg: string;
}

export interface PartPose {
  /** Turn about the pivot, degrees. */
  a?: number;
  /** Shift after turning, model units. */
  x?: number;
  y?: number;
  /** Squash and stretch about the pivot. */
  sx?: number;
  sy?: number;
}

export interface Pose {
  /** Where the fighter's feet stand, in stage units, and which way they face. */
  rootX?: number;
  rootY?: number;
  parts: Record<string, PartPose>;
}

export interface Rig {
  parts: Part[];
}

/** Every part's matrix from model space to stage space for one pose. */
export function solve(rig: Rig, pose: Pose, place: Mat = IDENTITY): Map<string, Mat> {
  const byId = new Map(rig.parts.map((p) => [p.id, p]));
  const out = new Map<string, Mat>();
  const visit = (p: Part): Mat => {
    const done = out.get(p.id);
    if (done) return done;
    const parent = p.parent ? byId.get(p.parent) : undefined;
    if (p.parent && !parent) throw new Error(`Part ${p.id} hangs from missing part ${p.parent}`);
    const base = parent ? visit(parent) : mul(place, translate(pose.rootX ?? 0, pose.rootY ?? 0));
    const pp = pose.parts[p.id] ?? {};
    const [px, py] = p.pivot;
    let local = translate(px + (pp.x ?? 0), py + (pp.y ?? 0));
    local = mul(local, rotate(pp.a ?? 0));
    local = mul(local, scale(pp.sx ?? 1, pp.sy ?? 1));
    local = mul(local, translate(-px, -py));
    const m = mul(base, local);
    out.set(p.id, m);
    return m;
  };
  for (const p of rig.parts) visit(p);
  return out;
}

/** The parts in drawing order. */
export function drawOrder(rig: Rig): Part[] {
  return rig.parts.map((p, i) => ({ p, i })).sort((u, v) => u.p.z - v.p.z || u.i - v.i).map((u) => u.p);
}

/** One fighter as an SVG group string, for a still picture. */
export function renderPose(rig: Rig, pose: Pose, place: Mat = IDENTITY, idPrefix = ''): string {
  const mats = solve(rig, pose, place);
  return drawOrder(rig)
    .map((p) => `<g data-part="${idPrefix}${p.id}" transform="${matString(mats.get(p.id)!)}">${p.svg}</g>`)
    .join('');
}

/** Blend two poses (t = 0 gives a, t = 1 gives b). */
export function blend(a: Pose, b: Pose, t: number): Pose {
  const ids = new Set([...Object.keys(a.parts), ...Object.keys(b.parts)]);
  const parts: Record<string, PartPose> = {};
  const lerp = (u: number | undefined, v: number | undefined, d: number) => (u ?? d) + ((v ?? d) - (u ?? d)) * t;
  for (const id of ids) {
    const pa = a.parts[id] ?? {};
    const pb = b.parts[id] ?? {};
    parts[id] = { a: lerp(pa.a, pb.a, 0), x: lerp(pa.x, pb.x, 0), y: lerp(pa.y, pb.y, 0), sx: lerp(pa.sx, pb.sx, 1), sy: lerp(pa.sy, pb.sy, 1) };
  }
  return { rootX: lerp(a.rootX, b.rootX, 0), rootY: lerp(a.rootY, b.rootY, 0), parts };
}

/** Smooth start and stop for blends. */
export function ease(t: number): number {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
}
