import type { Part, PartPose, Pose, Rig } from './rig';

/**
 * The shared skeleton. Every Legend uses the same joints, so one set of
 * poses and animations works for the whole roster; each Legend only brings
 * their own drawings (clothes, face, hair, props) and colors.
 */
export const SK = {
  hip: [0, -262] as [number, number],
  neck: [14, -452] as [number, number],
  shoulderBack: [-8, -428] as [number, number],
  shoulderFront: [18, -428] as [number, number],
  upperArm: 92,
  foreArm: 84,
  hipBack: [-8, -262] as [number, number],
  hipFront: [12, -262] as [number, number],
  thigh: 118,
  shin: 116,
};

export interface BodyArt {
  /** Belt line and the top of the trousers, at the hips. */
  pelvis: string;
  torso: string;
  head: string;
  upperArm: (front: boolean, sx: number, sy: number) => string;
  foreArm: (front: boolean, ex: number, ey: number) => string;
  hand: (front: boolean, wx: number, wy: number) => string;
  thigh: (front: boolean, hx: number, hy: number) => string;
  shin: (front: boolean, kx: number, ky: number) => string;
  foot: (front: boolean, ax: number, ay: number) => string;
  /** Drawn on top of the front hand (a bulb, a watch, a chisel). */
  prop?: (wx: number, wy: number) => string;
}

export function buildRig(art: BodyArt): Rig {
  const [sbx, sby] = SK.shoulderBack;
  const [sfx, sfy] = SK.shoulderFront;
  const ebY = sby + SK.upperArm;
  const efY = sfy + SK.upperArm;
  const wbY = ebY + SK.foreArm;
  const wfY = efY + SK.foreArm;
  const [hbx, hby] = SK.hipBack;
  const [hfx, hfy] = SK.hipFront;
  const kbY = hby + SK.thigh;
  const kfY = hfy + SK.thigh;
  const abY = kbY + SK.shin;
  const afY = kfY + SK.shin;
  const parts: Part[] = [
    { id: 'pelvis', pivot: SK.hip, z: 7, svg: art.pelvis },
    { id: 'torso', parent: 'pelvis', pivot: SK.hip, z: 10, svg: art.torso },
    { id: 'head', parent: 'torso', pivot: SK.neck, z: 20, svg: art.head },
    { id: 'armUB', parent: 'torso', pivot: SK.shoulderBack, z: 2, svg: art.upperArm(false, sbx, sby) },
    { id: 'armLB', parent: 'armUB', pivot: [sbx, ebY], z: 3, svg: art.foreArm(false, sbx, ebY) },
    { id: 'handB', parent: 'armLB', pivot: [sbx, wbY], z: 4, svg: art.hand(false, sbx, wbY) },
    { id: 'thighB', parent: 'pelvis', pivot: SK.hipBack, z: 5, svg: art.thigh(false, hbx, hby) },
    { id: 'shinB', parent: 'thighB', pivot: [hbx, kbY], z: 5.5, svg: art.shin(false, hbx, kbY) },
    { id: 'footB', parent: 'shinB', pivot: [hbx, abY], z: 5.6, svg: art.foot(false, hbx, abY) },
    { id: 'thighF', parent: 'pelvis', pivot: SK.hipFront, z: 8, svg: art.thigh(true, hfx, hfy) },
    { id: 'shinF', parent: 'thighF', pivot: [hfx, kfY], z: 12, svg: art.shin(true, hfx, kfY) },
    { id: 'footF', parent: 'shinF', pivot: [hfx, afY], z: 12.5, svg: art.foot(true, hfx, afY) },
    { id: 'armUF', parent: 'torso', pivot: SK.shoulderFront, z: 30, svg: art.upperArm(true, sfx, sfy) },
    { id: 'armLF', parent: 'armUF', pivot: [sfx, efY], z: 31, svg: art.foreArm(true, sfx, efY) },
    { id: 'handF', parent: 'armLF', pivot: [sfx, wfY], z: 32, svg: art.hand(true, sfx, wfY) + (art.prop ? art.prop(sfx, wfY) : '') },
  ];
  return { parts };
}

const DEG = 180 / Math.PI;

/** The SVG turn that points a part hanging straight down along (dx, dy). */
export function angleOf(dx: number, dy: number): number {
  return Math.atan2(-dx, dy) * DEG;
}

/**
 * Two-bone leg solver: given where the hip is and where the ankle should
 * be (both in model space), returns thigh, shin and foot turns with the knee
 * bending forward and the foot kept flat (plus an optional toe tilt).
 */
export function legIK(hip: [number, number], ankle: [number, number], tilt = 0): { thigh: number; shin: number; foot: number } {
  const L1 = SK.thigh;
  const L2 = SK.shin;
  const dx = ankle[0] - hip[0];
  const dy = ankle[1] - hip[1];
  const D = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(L1 - L2) + 1), L1 + L2 - 0.5);
  const base = angleOf(dx, dy);
  const alpha = Math.acos((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D)) * DEG;
  const thigh = base - alpha;
  const t = thigh / DEG;
  const kx = hip[0] - Math.sin(t) * L1;
  const ky = hip[1] + Math.cos(t) * L1;
  const shinWorld = angleOf(ankle[0] - kx, ankle[1] - ky);
  const shin = shinWorld - thigh;
  return { thigh, shin, foot: -(thigh + shin) + tilt };
}

/** A pose description the rest of the game writes poses in. */
export interface StanceSpec {
  /** Hip shift from rest (crouch is +y, lean forward is +x). */
  hipX?: number;
  hipY?: number;
  /** Ankle positions on the ground (x only) or lifted (y < 0). */
  backFoot?: [number, number];
  frontFoot?: [number, number];
  /** Torso lean (negative leans forward) and squash. */
  torso?: number;
  torsoSy?: number;
  head?: number;
  /** Arm turns: upper arm, forearm, hand. */
  armB?: [number, number, number?];
  armF?: [number, number, number?];
  footTiltB?: number;
  footTiltF?: number;
}

export function stance(s: StanceSpec): Pose {
  const hx = s.hipX ?? 0;
  const hy = s.hipY ?? 0;
  const [bx, by] = s.backFoot ?? [-46, -24];
  const [fx, fy] = s.frontFoot ?? [62, -24];
  const legB = legIK([SK.hipBack[0] + hx, SK.hipBack[1] + hy], [bx, by], s.footTiltB ?? 0);
  const legF = legIK([SK.hipFront[0] + hx, SK.hipFront[1] + hy], [fx, fy], s.footTiltF ?? 0);
  const [ub, lb, hb] = s.armB ?? [10, -20, 0];
  const [uf, lf, hf] = s.armF ?? [-20, -40, 0];
  const parts: Record<string, PartPose> = {
    pelvis: { x: hx, y: hy },
    torso: { a: s.torso ?? 0, sy: s.torsoSy ?? 1 },
    head: { a: s.head ?? 0 },
    thighB: { a: legB.thigh },
    shinB: { a: legB.shin },
    footB: { a: legB.foot },
    thighF: { a: legF.thigh },
    shinF: { a: legF.shin },
    footF: { a: legF.foot },
    armUB: { a: ub },
    armLB: { a: lb },
    handB: { a: hb ?? 0 },
    armUF: { a: uf },
    armLF: { a: lf },
    handF: { a: hf ?? 0 },
  };
  return { parts };
}
