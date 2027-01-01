import type { CardDef, FoeId, Intent } from './cards';
import { isLegend } from './foes';
import { legend } from './roster';

/**
 * Power effects drawn in code over the Sorceress clips, so each card looks
 * like its idea: a back-and-forth wave for alternating current, Morse code
 * for the telegraph, flying numbers for Katherine Johnson's math, glowing
 * specks for Marie Curie's radium. The clips stay the same per Legend; these
 * effects are what make two cards from the same Legend look different.
 */

/** Effects that travel from the player's hand to the target. */
export type TravelFx = 'wave' | 'bolt' | 'skybolt' | 'orbs' | 'jiggle' | 'bend' | 'gravity' | 'morse' | 'train' | 'glow' | 'numbers' | 'scroll' | 'orbit' | 'tide' | 'flash' | 'stars' | 'clockHit' | 'graph' | 'beam';
/** Effects that stay on the player: guards, tricks and Big Ideas. */
export type SelfFx = 'dome' | 'grid' | 'sparkle' | 'medal' | 'heal' | 'xray' | 'clock' | 'eclipse';
export type FxKind = TravelFx | SelfFx;

const TRAVEL = new Set<FxKind>(['wave', 'bolt', 'skybolt', 'orbs', 'jiggle', 'bend', 'gravity', 'morse', 'train', 'glow', 'numbers', 'scroll', 'orbit', 'tide', 'flash', 'stars', 'clockHit', 'graph', 'beam']);
export const isTravel = (k: FxKind): k is TravelFx => TRAVEL.has(k);

/** Which effect each card plays. Every card is listed (the tests check it). */
export const CARD_FX: Record<string, FxKind> = {
  // Tesla
  ac: 'wave',
  motor: 'dome',
  coil: 'bolt',
  boat: 'sparkle',
  lights: 'sparkle',
  niagara: 'sparkle',
  colorado: 'skybolt',
  wardenclyffe: 'sparkle',
  lecture: 'sparkle',
  medal: 'medal',
  // Einstein
  'ein-packets': 'orbs',
  'ein-thought': 'dome',
  'ein-brownian': 'jiggle',
  'ein-relativity': 'clock',
  'ein-dilation': 'clock',
  'ein-emc2': 'flash',
  'ein-gravity': 'gravity',
  'ein-bend': 'bend',
  'ein-nobel': 'medal',
  'ein-miracle': 'sparkle',
  // Woods
  'woods-engineer': 'train',
  'woods-induction': 'dome',
  'woods-telegraphony': 'sparkle',
  'woods-multiplex': 'morse',
  'woods-overhead': 'sparkle',
  'woods-furnace': 'sparkle',
  'woods-coney': 'train',
  'woods-patent': 'scroll',
  'woods-brothers': 'sparkle',
  'woods-hall': 'medal',
  // Johnson
  'kj-flight': 'graph',
  'kj-computing': 'dome',
  'kj-wvu': 'heal',
  'kj-notes': 'sparkle',
  'kj-report': 'sparkle',
  'kj-shepard': 'orbit',
  'kj-ready': 'sparkle',
  'kj-orbit': 'numbers',
  'kj-apollo': 'sparkle',
  'kj-medal': 'medal',
  // Curie
  'curie-polonium': 'glow',
  'curie-doctorate': 'dome',
  'curie-radium': 'beam',
  'curie-physics': 'medal',
  'curie-two': 'medal',
  'curie-notebook': 'sparkle',
  'curie-petites': 'xray',
  'curie-sorbonne': 'sparkle',
  'curie-lab': 'glow',
  'curie-institute': 'dome',
  // Banneker
  'bann-math': 'numbers',
  'bann-eclipse': 'eclipse',
  'bann-clock': 'clock',
  'bann-survey': 'grid',
  'bann-almanac': 'sparkle',
  'bann-letter': 'scroll',
  'bann-tides': 'tide',
  'bann-ephemeris': 'stars',
  'bann-born': 'sparkle',
  'bann-journal': 'heal',
};

/** A self effect that hits (a glow card that adds Glow from a guard) still travels if the card deals damage. */
export function fxForCard(c: CardDef): FxKind {
  const k = CARD_FX[c.base ?? c.id] ?? (c.type === 'guard' ? 'dome' : c.type === 'strike' ? 'bolt' : 'sparkle');
  // Time Dilation slows the opponent, so its clock lands on them.
  if (k === 'clock' && c.effects.some((e) => e.kind === 'weaken')) return 'clockHit';
  return k;
}

/** An opponent's move plays the effect of the card with the same name, or one that fits its kind. */
export function fxForIntent(foeId: FoeId, i: Intent): FxKind {
  if (i.fx) return i.fx;
  const match = isLegend(foeId) ? Object.values(legend(foeId).cards).find((c) => c.name === i.name) : undefined;
  if (match) {
    const k = fxForCard(match);
    if (i.kind === 'shield' && isTravel(k)) return 'dome';
    if (i.kind === 'dodge') return 'eclipse';
    if (i.kind === 'heal') return 'heal';
    return k;
  }
  switch (i.kind) {
    case 'shield':
      return 'dome';
    case 'heal':
      return 'heal';
    case 'dodge':
      return 'eclipse';
    case 'device':
      return 'sparkle';
    case 'slow':
      return 'clockHit';
    case 'emc2':
      return 'flash';
    case 'glow':
      return 'glow';
    default:
      return 'bolt';
  }
}

// ---- drawing ----------------------------------------------------------------

type Pt = [number, number];
export interface FxHost {
  add(el: SVGElement, life: number, tick: (age: number, el: SVGElement) => void): void;
}

const NS = 'http://www.w3.org/2000/svg';
function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - (1 - t) * (1 - t);
const INK = '#1f1a24';

function jag(a: Pt, b: Pt, n: number, amp: number): string {
  let d = `M${a[0].toFixed(1)},${a[1].toFixed(1)}`;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  for (let k = 1; k < n; k++) {
    const t = k / n;
    const o = (Math.random() * 2 - 1) * amp * Math.sin(Math.PI * t);
    d += ` L${(a[0] + dx * t + (-dy / len) * o).toFixed(1)},${(a[1] + dy * t + (dx / len) * o).toFixed(1)}`;
  }
  return `${d} L${b[0].toFixed(1)},${b[1].toFixed(1)}`;
}

/**
 * Draws a travelling effect from `a` to `b`. Returns how long (seconds) until
 * it lands, so the stage can show the hit then.
 */
export function playTravel(h: FxHost, kind: TravelFx, a: Pt, b: Pt, color: string): number {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  switch (kind) {
    case 'wave': {
      // Alternating current: a wave that flows back and forth along the way.
      const g = el('g');
      const glow = el('path', { fill: 'none', stroke: color, 'stroke-width': 18, opacity: 0.35, 'stroke-linecap': 'round' });
      const core = el('path', { fill: 'none', stroke: '#ffffff', 'stroke-width': 5, 'stroke-linecap': 'round' });
      g.append(glow, core);
      h.add(g, 0.7, (age) => {
        const head = Math.min(1, age * 1.8);
        let d = '';
        for (let k = 0; k <= 40; k++) {
          const t = (k / 40) * head;
          const o = Math.sin(t * Math.PI * 8 - age * 30) * 34 * Math.sin(Math.PI * Math.min(1, t * 1.2));
          d += `${k ? 'L' : 'M'}${(a[0] + dx * t + nx * o).toFixed(1)},${(a[1] + dy * t + ny * o).toFixed(1)} `;
        }
        glow.setAttribute('d', d);
        core.setAttribute('d', d);
        g.setAttribute('opacity', String(age < 0.75 ? 1 : (1 - age) / 0.25));
      });
      return 0.38;
    }
    case 'bolt': {
      // A thick crackling arc with forks.
      const g = el('g');
      const glow = el('path', { fill: 'none', stroke: color, 'stroke-width': 22, opacity: 0.4, 'stroke-linejoin': 'round' });
      const core = el('path', { fill: 'none', stroke: '#ffffff', 'stroke-width': 6, 'stroke-linejoin': 'round' });
      const fork = el('path', { fill: 'none', stroke: color, 'stroke-width': 4 });
      g.append(glow, core, fork);
      h.add(g, 0.45, (age) => {
        const d = jag(a, b, 14, 60);
        glow.setAttribute('d', d);
        core.setAttribute('d', d);
        const m: Pt = [lerp(a[0], b[0], 0.55), lerp(a[1], b[1], 0.55)];
        fork.setAttribute('d', jag(m, [m[0] + 50, m[1] + 110], 6, 22) + ' ' + jag(m, [m[0] - 30, m[1] - 100], 6, 22));
        g.setAttribute('opacity', String(1 - age * age));
      });
      return 0.08;
    }
    case 'skybolt': {
      // Lightning made in Colorado Springs: three bolts down from the sky.
      for (let k = 0; k < 3; k++) {
        const g = el('g', { opacity: 0 });
        const top: Pt = [b[0] + (k - 1) * 70, 0];
        const end: Pt = [b[0] + (k - 1) * 18, b[1]];
        const glow = el('path', { fill: 'none', stroke: color, 'stroke-width': 20, opacity: 0.4 });
        const core = el('path', { fill: 'none', stroke: '#ffffff', 'stroke-width': 5 });
        g.append(glow, core);
        const start = k * 0.12;
        h.add(g, 0.75, (age) => {
          const t = (age - start / 0.75) / 0.45;
          if (t < 0 || t > 1) {
            g.setAttribute('opacity', '0');
            return;
          }
          const d = jag(top, end, 12, 40);
          glow.setAttribute('d', d);
          core.setAttribute('d', d);
          g.setAttribute('opacity', String(1 - t));
        });
      }
      return 0.12;
    }
    case 'orbs': {
      // Light packets: little glowing balls of light, one after another.
      for (let k = 0; k < 3; k++) {
        const c = el('g');
        c.append(el('circle', { r: 26, fill: color, opacity: 0.35 }), el('circle', { r: 11, fill: '#fffbe6', stroke: INK, 'stroke-width': 3 }));
        const delay = k * 0.1;
        h.add(c, 0.6, (age) => {
          const t = Math.max(0, Math.min(1, (age * 0.6 - delay) / 0.32));
          const x = lerp(a[0], b[0], t);
          const y = lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * (40 + k * 30);
          c.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`);
          c.setAttribute('opacity', t >= 1 || t <= 0 ? '0' : '1');
        });
      }
      return 0.34;
    }
    case 'jiggle': {
      // Brownian motion: a cloud of specks bumped every which way around the target.
      for (let k = 0; k < 16; k++) {
        const c = el('circle', { r: 5 + (k % 3) * 2, fill: k % 2 ? color : '#ffffff', stroke: INK, 'stroke-width': 2 });
        let x = a[0];
        let y = a[1];
        const tx = b[0] + (Math.random() - 0.5) * 140;
        const ty = b[1] + (Math.random() - 0.5) * 160;
        h.add(c, 0.9, (age) => {
          const t = ease(Math.min(1, age * 2.2));
          x = lerp(a[0], tx, t) + (Math.random() - 0.5) * 18;
          y = lerp(a[1], ty, t) + (Math.random() - 0.5) * 18;
          c.setAttribute('cx', x.toFixed(1));
          c.setAttribute('cy', y.toFixed(1));
          c.setAttribute('opacity', String(age < 0.8 ? 1 : (1 - age) / 0.2));
        });
      }
      return 0.4;
    }
    case 'bend': {
      // Starlight bending: a beam that curves on its way, from a little star.
      const g = el('g');
      const ctrl: Pt = [lerp(a[0], b[0], 0.5) + nx * 220, lerp(a[1], b[1], 0.5) + ny * 220 - 120];
      const path = `M${a[0]},${a[1]} Q${ctrl[0].toFixed(1)},${ctrl[1].toFixed(1)} ${b[0]},${b[1]}`;
      const glow = el('path', { d: path, fill: 'none', stroke: color, 'stroke-width': 18, opacity: 0.35, 'stroke-linecap': 'round', pathLength: 100 });
      const core = el('path', { d: path, fill: 'none', stroke: '#fffbe6', 'stroke-width': 5, 'stroke-linecap': 'round', pathLength: 100 });
      const star = el('path', { d: 'M0,-22 L6,-6 L22,0 L6,6 L0,22 L-6,6 L-22,0 L-6,-6 Z', fill: '#fffbe6', stroke: INK, 'stroke-width': 2.5 });
      g.append(glow, core, star);
      h.add(g, 0.7, (age) => {
        const t = Math.min(1, age * 1.9);
        for (const p of [glow, core]) {
          p.setAttribute('stroke-dasharray', `${(t * 100).toFixed(1)} 100`);
        }
        star.setAttribute('transform', `translate(${a[0]},${a[1]}) rotate(${age * 180}) scale(${1 + Math.sin(age * 20) * 0.15})`);
        g.setAttribute('opacity', String(age < 0.75 ? 1 : (1 - age) / 0.25));
      });
      return 0.5;
    }
    case 'gravity': {
      // General relativity: space dips into a well around the target and pulls inward.
      const g = el('g');
      const well = el('circle', { cx: b[0], cy: b[1], r: 40, fill: '#140c22', opacity: 0.6 });
      g.append(well);
      const rings: SVGEllipseElement[] = [];
      for (let k = 0; k < 4; k++) {
        const r = el('ellipse', { cx: b[0], cy: b[1], fill: 'none', stroke: color, 'stroke-width': 4 });
        rings.push(r);
        g.append(r);
      }
      h.add(g, 1, (age) => {
        rings.forEach((r, k) => {
          const p = (age * 1.6 + k / 4) % 1;
          const rad = 220 * (1 - p) + 20;
          r.setAttribute('rx', rad.toFixed(1));
          r.setAttribute('ry', (rad * 0.55).toFixed(1));
          r.setAttribute('opacity', String(p * (1 - age)));
        });
        well.setAttribute('r', (40 + Math.sin(age * Math.PI) * 50).toFixed(1));
        well.setAttribute('opacity', String(0.6 * (1 - age)));
      });
      return 0.45;
    }
    case 'morse': {
      // The multiplex telegraph: many messages of dots and dashes down one line.
      const g = el('g');
      g.append(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: color, 'stroke-width': 3, opacity: 0.5 }));
      const marks: SVGElement[] = [];
      const pattern = [0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0];
      pattern.forEach((dash) => {
        const m = dash ? el('rect', { x: -14, y: -5, width: 28, height: 10, rx: 5, fill: '#ffffff', stroke: INK, 'stroke-width': 2 }) : el('circle', { r: 6, fill: '#ffffff', stroke: INK, 'stroke-width': 2 });
        marks.push(m);
        g.append(m);
      });
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      h.add(g, 0.75, (age) => {
        marks.forEach((m, k) => {
          const t = age * 1.7 - k * 0.07;
          const on = t > 0 && t < 1;
          const x = lerp(a[0], b[0], Math.min(1, Math.max(0, t)));
          const y = lerp(a[1], b[1], Math.min(1, Math.max(0, t))) + (k % 3 - 1) * 14;
          m.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
          m.setAttribute('opacity', on ? '1' : '0');
        });
        g.setAttribute('opacity', String(age < 0.85 ? 1 : (1 - age) / 0.15));
      });
      return 0.4;
    }
    case 'train': {
      // A railway: two rails race across the floor, then a train front rushes in.
      const g = el('g');
      const floorY = Math.max(a[1], b[1]) + 140;
      const rails = el('path', { fill: 'none', stroke: '#c9a46a', 'stroke-width': 5 });
      const ties = el('path', { fill: 'none', stroke: '#6a4a30', 'stroke-width': 6 });
      const car = el('g');
      car.innerHTML = `<rect x="-70" y="-56" width="110" height="56" rx="10" fill="#3d4a5c" stroke="${INK}" stroke-width="4"/><rect x="40" y="-40" width="32" height="40" rx="6" fill="${color}" stroke="${INK}" stroke-width="4"/><circle cx="-40" cy="2" r="13" fill="${INK}"/><circle cx="16" cy="2" r="13" fill="${INK}"/><path d="M-60,-56 v-22 h18 v22" fill="#3d4a5c" stroke="${INK}" stroke-width="4"/>`;
      g.append(ties, rails, car);
      const dir = Math.sign(dx) || 1;
      h.add(g, 0.85, (age) => {
        const t = Math.min(1, age * 2.4);
        const x0 = a[0] - dir * 60;
        const x1 = lerp(x0, b[0] + dir * 80, t);
        rails.setAttribute('d', `M${x0},${floorY} L${x1},${floorY} M${x0},${floorY + 16} L${x1},${floorY + 16}`);
        let tie = '';
        for (let x = x0; dir > 0 ? x < x1 : x > x1; x += dir * 34) tie += `M${x},${floorY - 6} L${x},${floorY + 22} `;
        ties.setAttribute('d', tie);
        const ct = Math.max(0, Math.min(1, (age - 0.15) / 0.35));
        const cx = lerp(a[0], b[0] - dir * 40, ease(ct));
        car.setAttribute('transform', `translate(${cx.toFixed(1)},${floorY - 4}) scale(${dir},1)`);
        car.setAttribute('opacity', ct > 0 ? '1' : '0');
        g.setAttribute('opacity', String(age < 0.8 ? 1 : (1 - age) / 0.2));
      });
      return 0.48;
    }
    case 'glow': {
      // Radium glows: soft green-blue specks drift across and gather on the target.
      for (let k = 0; k < 14; k++) {
        const c = el('circle', { r: 6 + (k % 4) * 2, fill: k % 3 ? '#b8ffb0' : color, opacity: 0 });
        const off: Pt = [(Math.random() - 0.5) * 120, (Math.random() - 0.5) * 140];
        const wob = Math.random() * 6;
        h.add(c, 0.9, (age) => {
          const t = Math.max(0, Math.min(1, age * 1.6 - k * 0.03));
          const x = lerp(a[0], b[0] + off[0], ease(t)) + Math.sin(age * 12 + wob) * 14;
          const y = lerp(a[1], b[1] + off[1], ease(t)) + Math.cos(age * 10 + wob) * 14;
          c.setAttribute('cx', x.toFixed(1));
          c.setAttribute('cy', y.toFixed(1));
          c.setAttribute('opacity', String(t <= 0 ? 0 : age < 0.75 ? 0.85 : 0.85 * (1 - age) * 4));
        });
      }
      return 0.5;
    }
    case 'numbers': {
      // Math as a weapon: numbers and symbols fly from the hand to the target.
      const glyphs = ['7', '\u03c0', 'x\u00b2', '+', '=', '3.14', '\u221a', '9'];
      glyphs.forEach((s, k) => {
        const t0 = k * 0.05;
        const lift = 40 + (k % 4) * 35;
        const t = el('text', { 'text-anchor': 'middle', 'font-family': "'Fredoka', sans-serif", 'font-weight': 700, 'font-size': 38, fill: k % 2 ? color : '#ffffff', stroke: INK, 'stroke-width': 5, 'paint-order': 'stroke' });
        t.textContent = s;
        h.add(t, 0.8, (age) => {
          const p = Math.max(0, Math.min(1, (age * 0.8 - t0) / 0.4));
          const x = lerp(a[0], b[0], p);
          const y = lerp(a[1], b[1], p) - Math.sin(p * Math.PI) * lift;
          t.setAttribute('x', x.toFixed(1));
          t.setAttribute('y', y.toFixed(1));
          t.setAttribute('opacity', p <= 0 || p >= 1 ? '0' : '1');
        });
      });
      return 0.4;
    }
    case 'scroll': {
      // A letter or a patent: a page flies over and unrolls on the target.
      const g = el('g');
      g.innerHTML = `<rect x="-40" y="-30" width="80" height="60" rx="4" fill="#f6eedb" stroke="${INK}" stroke-width="4"/><path d="M-28,-14 h56 M-28,0 h56 M-28,14 h36" stroke="#6a5a48" stroke-width="4"/><path d="M14,24 c6,-8 14,4 20,-4" stroke="${color}" stroke-width="4" fill="none"/>`;
      h.add(g, 0.8, (age) => {
        const t = Math.min(1, age * 1.8);
        const x = lerp(a[0], b[0], ease(t));
        const y = lerp(a[1], b[1], ease(t)) - Math.sin(t * Math.PI) * 120;
        const s = 0.6 + (t >= 1 ? Math.min(1.2, (age - 0.55) * 4) : 0.2);
        g.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${((1 - t) * 540).toFixed(1)}) scale(${s.toFixed(2)})`);
        g.setAttribute('opacity', String(age < 0.85 ? 1 : (1 - age) / 0.15));
      });
      return 0.55;
    }
    case 'orbit': {
      // A flight path: a small rocket arcs over, then circles the target.
      const g = el('g');
      const trail = el('path', { fill: 'none', stroke: color, 'stroke-width': 4, 'stroke-dasharray': '10 8', opacity: 0.8 });
      const ship = el('path', { d: 'M14,0 L-8,-8 L-4,0 L-8,8 Z', fill: '#efe6d2', stroke: INK, 'stroke-width': 2.5 });
      g.append(trail, ship);
      h.add(g, 0.95, (age) => {
        const pts: Pt[] = [];
        const steps = 30;
        let last: Pt = a;
        let heading = 0;
        for (let k = 0; k <= steps; k++) {
          const u = (k / steps) * age;
          let p: Pt;
          if (u < 0.5) {
            const t = u / 0.5;
            p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * 160];
          } else {
            const th = ((u - 0.5) / 0.5) * Math.PI * 2;
            p = [b[0] + Math.sin(th) * 110 * (dx >= 0 ? 1 : -1), b[1] + 50 - Math.cos(th) * 50];
          }
          heading = Math.atan2(p[1] - last[1], p[0] - last[0]);
          last = p;
          pts.push(p);
        }
        trail.setAttribute('d', pts.map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '));
        ship.setAttribute('transform', `translate(${last[0].toFixed(1)},${last[1].toFixed(1)}) rotate(${((heading * 180) / Math.PI).toFixed(1)}) scale(1.6)`);
        g.setAttribute('opacity', String(age < 0.85 ? 1 : (1 - age) / 0.15));
      });
      return 0.48;
    }
    case 'tide': {
      // High tide, low tide: a wave crest rolls across the floor into the target.
      const g = el('g');
      const wave = el('path', { fill: color, opacity: 0.55, stroke: '#ffffff', 'stroke-width': 4 });
      g.append(wave);
      const floorY = Math.max(a[1], b[1]) + 170;
      const dir = Math.sign(dx) || 1;
      h.add(g, 0.9, (age) => {
        const t = Math.min(1, age * 1.6);
        const x = lerp(a[0], b[0], ease(t));
        const hgt = 60 + Math.sin(t * Math.PI) * 120;
        const back = x - dir * 200;
        wave.setAttribute('d', `M${back},${floorY} C${back + dir * 80},${floorY - hgt * 0.4} ${x - dir * 60},${floorY - hgt} ${x},${floorY - hgt * 0.8} C${x + dir * 20},${floorY - hgt * 0.6} ${x + dir * 10},${floorY - hgt * 0.2} ${x + dir * 40},${floorY} Z`);
        g.setAttribute('opacity', String(age < 0.75 ? 1 : (1 - age) / 0.25));
      });
      return 0.5;
    }
    case 'flash': {
      // E = mc²: stored energy let loose in a white flash, with the formula.
      const g = el('g');
      const ring = el('circle', { cx: b[0], cy: b[1], r: 20, fill: '#ffffff', opacity: 0.9 });
      const edge = el('circle', { cx: b[0], cy: b[1], r: 20, fill: 'none', stroke: color, 'stroke-width': 10 });
      const txt = el('text', { x: b[0], y: b[1] - 150, 'text-anchor': 'middle', 'font-family': "'Fredoka', sans-serif", 'font-weight': 700, 'font-size': 64, fill: '#fffbe6', stroke: INK, 'stroke-width': 7, 'paint-order': 'stroke' });
      txt.textContent = 'E = mc\u00b2';
      g.append(ring, edge, txt);
      h.add(g, 0.85, (age) => {
        const r = 20 + ease(Math.min(1, age * 2)) * 220;
        ring.setAttribute('r', r.toFixed(1));
        edge.setAttribute('r', (r + 6).toFixed(1));
        ring.setAttribute('opacity', String(0.9 * (1 - age)));
        edge.setAttribute('opacity', String(1 - age));
        txt.setAttribute('opacity', String(age < 0.7 ? 1 : (1 - age) / 0.3));
        txt.setAttribute('y', (b[1] - 150 - age * 40).toFixed(1));
      });
      return 0.15;
    }
    case 'stars': {
      // An ephemeris: stars appear around the target and join into a chart.
      const g = el('g');
      const pts: Pt[] = Array.from({ length: 6 }, (_, k) => [b[0] + Math.cos(k * 1.05 + 0.4) * (90 + (k % 2) * 40), b[1] + Math.sin(k * 1.05 + 0.4) * (90 + (k % 3) * 25)]);
      const lines = el('path', { fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-dasharray': '6 6' });
      g.append(lines);
      const stars = pts.map((p) => {
        const s = el('path', { d: 'M0,-14 L4,-4 L14,0 L4,4 L0,14 L-4,4 L-14,0 L-4,-4 Z', fill: '#fffbe6', stroke: INK, 'stroke-width': 2, transform: `translate(${p[0].toFixed(1)},${p[1].toFixed(1)})` });
        g.append(s);
        return s;
      });
      h.add(g, 0.9, (age) => {
        const shown = Math.floor(Math.min(1, age * 2) * pts.length);
        stars.forEach((s, k) => s.setAttribute('opacity', k < shown ? '1' : '0'));
        lines.setAttribute('d', pts.slice(0, Math.max(1, shown)).map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '));
        g.setAttribute('opacity', String(age < 0.8 ? 1 : (1 - age) / 0.2));
      });
      return 0.45;
    }
    case 'clockHit':
      clockAt(h, b, color, 1);
      return 0.25;
    case 'beam': {
      // Pure radium: a steady glowing beam that pulses with light.
      const g = el('g');
      const outer = el('line', { x1: a[0], y1: a[1], stroke: '#b8ffb0', 'stroke-width': 34, 'stroke-linecap': 'round', opacity: 0.3 });
      const inner = el('line', { x1: a[0], y1: a[1], stroke: color, 'stroke-width': 14, 'stroke-linecap': 'round' });
      const core = el('line', { x1: a[0], y1: a[1], stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round' });
      const pulses: SVGCircleElement[] = [];
      g.append(outer, inner, core);
      for (let k = 0; k < 4; k++) {
        const c = el('circle', { r: 14, fill: 'none', stroke: '#b8ffb0', 'stroke-width': 4 });
        pulses.push(c);
        g.append(c);
      }
      h.add(g, 0.8, (age) => {
        const t = ease(Math.min(1, age * 3));
        const x = lerp(a[0], b[0], t);
        const y = lerp(a[1], b[1], t);
        for (const l of [outer, inner, core]) {
          l.setAttribute('x2', x.toFixed(1));
          l.setAttribute('y2', y.toFixed(1));
        }
        outer.setAttribute('stroke-width', (30 + Math.sin(age * 40) * 8).toFixed(1));
        pulses.forEach((c, k) => {
          const p = (age * 2 + k / 4) % 1;
          c.setAttribute('cx', lerp(a[0], b[0], p * t).toFixed(1));
          c.setAttribute('cy', lerp(a[1], b[1], p * t).toFixed(1));
          c.setAttribute('r', (10 + p * 20).toFixed(1));
        });
        g.setAttribute('opacity', String(age < 0.75 ? 1 : (1 - age) / 0.25));
      });
      return 0.3;
    }
    case 'graph': {
      // Flight test data: a chart line plots itself across and spikes into the target.
      const g = el('g');
      const y0 = Math.max(a[1], b[1]) + 40;
      const axes = el('path', { d: `M${a[0]},${y0 - 200} L${a[0]},${y0} L${b[0]},${y0}`, fill: 'none', stroke: '#efe6d2', 'stroke-width': 4, opacity: 0.7 });
      const line = el('path', { fill: 'none', stroke: color, 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      const dots: SVGCircleElement[] = [];
      const pts: Pt[] = [];
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        pts.push([lerp(a[0], b[0], t), y0 - 30 - Math.abs(Math.sin(k * 1.7)) * 120 - t * (y0 - b[1] - 140)]);
      }
      pts[pts.length - 1] = b;
      g.append(axes, line);
      for (const p of pts) {
        const d = el('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 7, fill: '#ffffff', stroke: INK, 'stroke-width': 2.5, opacity: 0 });
        dots.push(d);
        g.append(d);
      }
      h.add(g, 0.85, (age) => {
        const n = Math.min(pts.length, Math.floor(age * 2 * pts.length) + 1);
        line.setAttribute('d', pts.slice(0, n).map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '));
        dots.forEach((d, k) => d.setAttribute('opacity', k < n ? '1' : '0'));
        g.setAttribute('opacity', String(age < 0.8 ? 1 : (1 - age) / 0.2));
      });
      return 0.42;
    }
  }
}

function clockAt(h: FxHost, at: Pt, color: string, scale: number): void {
  const g = el('g');
  let ticks = '';
  for (let k = 0; k < 12; k++) {
    const r = (k / 12) * Math.PI * 2;
    ticks += `M${(Math.cos(r) * 80).toFixed(1)},${(Math.sin(r) * 80).toFixed(1)} L${(Math.cos(r) * 96).toFixed(1)},${(Math.sin(r) * 96).toFixed(1)} `;
  }
  g.append(
    el('circle', { r: 56, fill: color, opacity: 0.18, stroke: color, 'stroke-width': 3 }),
    el('circle', { r: 88, fill: 'none', stroke: color, 'stroke-width': 6 }),
    el('path', { d: ticks, stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round' }),
  );
  const hand = el('path', { d: 'M0,0 L0,-62', stroke: '#ffffff', 'stroke-width': 6, 'stroke-linecap': 'round' });
  g.append(hand);
  h.add(g, 0.9, (age, e) => {
    e.setAttribute('transform', `translate(${at[0]},${at[1]}) scale(${((0.4 + age * 0.9) * scale).toFixed(3)}) rotate(${age * 140})`);
    hand.setAttribute('transform', `rotate(${-age * 400})`);
    e.setAttribute('opacity', String(1 - age * age));
  });
}

/** Draws an effect on the player who played the card (`at` is the chest, `hand` the hand). `dir` is the way they face. */
export function playSelf(h: FxHost, kind: SelfFx, at: Pt, hand: Pt, color: string, dir: 1 | -1): void {
  switch (kind) {
    case 'dome': {
      // A shield of light in front of the Legend.
      const p = el('path', { fill: color, 'fill-opacity': 0.2, stroke: color, 'stroke-width': 7 });
      h.add(p, 0.8, (age) => {
        const s = ease(Math.min(1, age * 3));
        const x = at[0] + dir * 90;
        p.setAttribute('d', `M${x},${at[1] - 200 * s} C${x + dir * 90 * s},${at[1] - 120 * s} ${x + dir * 90 * s},${at[1] + 160 * s} ${x},${at[1] + 230 * s}`);
        p.setAttribute('opacity', String(age < 0.7 ? 1 : (1 - age) / 0.3));
      });
      return;
    }
    case 'grid': {
      // Surveying: measured lines snap into a grid in front of the Legend.
      const g = el('g');
      const x0 = at[0] + dir * 70;
      let d = '';
      for (let k = 0; k <= 5; k++) d += `M${x0 + dir * k * 26},${at[1] - 180} L${x0 + dir * k * 26},${at[1] + 220} `;
      for (let k = 0; k <= 8; k++) d += `M${x0},${at[1] - 180 + k * 50} L${x0 + dir * 130},${at[1] - 180 + k * 50} `;
      const lines = el('path', { d, stroke: color, 'stroke-width': 4, fill: 'none' });
      g.append(el('rect', { x: Math.min(x0, x0 + dir * 130), y: at[1] - 180, width: 130, height: 400, fill: color, opacity: 0.12 }), lines);
      h.add(g, 0.9, (age) => {
        // The grid unrolls from the floor up.
        const s = ease(Math.min(1, age * 2.5));
        const base = at[1] + 220;
        g.setAttribute('transform', `translate(0,${(base * (1 - s)).toFixed(1)}) scale(1,${s.toFixed(3)})`);
        g.setAttribute('opacity', String(age < 0.7 ? 1 : (1 - age) / 0.3));
      });
      return;
    }
    case 'sparkle': {
      // An idea lights up: sparkles burst from the hand and rise.
      for (let k = 0; k < 10; k++) {
        const s = el('path', { d: 'M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3 Z', fill: k % 2 ? color : '#fffbe6', stroke: INK, 'stroke-width': 1.5 });
        const ang = (k / 10) * Math.PI * 2;
        h.add(s, 0.8, (age) => {
          const r = 30 + ease(age) * 120;
          const x = hand[0] + Math.cos(ang) * r;
          const y = hand[1] + Math.sin(ang) * r - age * 60;
          s.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${age * 200}) scale(${(2 - age).toFixed(2)})`);
          s.setAttribute('opacity', String(1 - age));
        });
      }
      return;
    }
    case 'medal': {
      // A prize: a medal rises over the Legend's head and shines.
      const g = el('g');
      g.innerHTML = `<path d="M-16,-60 L-6,-20 L6,-20 L16,-60 Z" fill="#b33a3a" stroke="${INK}" stroke-width="3"/><circle r="26" fill="#f2c14e" stroke="${INK}" stroke-width="4"/><circle r="13" fill="${color}" stroke="${INK}" stroke-width="3"/>`;
      const shine = el('circle', { r: 30, fill: '#fff6c8', opacity: 0 });
      h.add(shine, 0.9, (age) => {
        shine.setAttribute('cx', String(at[0]));
        shine.setAttribute('cy', String(at[1] - 230));
        shine.setAttribute('r', (30 + age * 90).toFixed(1));
        shine.setAttribute('opacity', String(0.5 * Math.sin(age * Math.PI)));
      });
      h.add(g, 0.9, (age) => {
        const y = at[1] - 120 - ease(Math.min(1, age * 2)) * 110;
        g.setAttribute('transform', `translate(${at[0]},${y.toFixed(1)}) scale(${(Math.cos(age * 14) * 0.5 + 0.5).toFixed(2)},1)`);
        g.setAttribute('opacity', String(age < 0.8 ? 1 : (1 - age) / 0.2));
      });
      return;
    }
    case 'heal': {
      // Getting better: green plus signs rise around the Legend.
      for (let k = 0; k < 7; k++) {
        const p = el('path', { d: 'M-5,-14 h10 v9 h9 v10 h-9 v9 h-10 v-9 h-9 v-10 h9 Z', fill: '#8fe08a', stroke: INK, 'stroke-width': 2 });
        const ox = (k - 3) * 34;
        h.add(p, 0.9, (age) => {
          const t = Math.max(0, age - k * 0.04);
          p.setAttribute('transform', `translate(${(at[0] + ox).toFixed(1)},${(at[1] + 120 - t * 260).toFixed(1)})`);
          p.setAttribute('opacity', String(Math.max(0, 1 - t * 1.2)));
        });
      }
      return;
    }
    case 'xray': {
      // An X-ray machine: a bright bar sweeps down the Legend.
      const g = el('g');
      const box = el('rect', { x: at[0] - 120, y: at[1] - 220, width: 240, height: 440, fill: color, opacity: 0.12, stroke: color, 'stroke-width': 4 });
      const bar = el('rect', { x: at[0] - 120, width: 240, height: 16, fill: '#ffffff', opacity: 0.8 });
      g.append(box, bar);
      h.add(g, 0.9, (age) => {
        bar.setAttribute('y', (at[1] - 220 + ((age * 2) % 1) * 430).toFixed(1));
        g.setAttribute('opacity', String(age < 0.8 ? 1 : (1 - age) / 0.2));
      });
      return;
    }
    case 'clock':
      clockAt(h, hand, color, 0.9);
      return;
    case 'eclipse': {
      // An eclipse: the Moon slides over the Sun above the Legend, leaving a glowing ring.
      const g = el('g');
      const c: Pt = [at[0] + dir * 40, at[1] - 230];
      const sun = el('circle', { cx: c[0], cy: c[1], r: 50, fill: '#ffd678', stroke: INK, 'stroke-width': 3 });
      const corona = el('circle', { cx: c[0], cy: c[1], r: 58, fill: 'none', stroke: '#fff6c8', 'stroke-width': 8, opacity: 0 });
      const moon = el('circle', { r: 50, fill: '#241c30', stroke: INK, 'stroke-width': 3 });
      g.append(corona, sun, moon);
      h.add(g, 1.1, (age) => {
        const t = ease(Math.min(1, age * 1.8));
        moon.setAttribute('cx', (c[0] - dir * 110 * (1 - t)).toFixed(1));
        moon.setAttribute('cy', String(c[1]));
        corona.setAttribute('opacity', String(t > 0.9 ? Math.sin(age * Math.PI) : 0));
        corona.setAttribute('r', (58 + Math.max(0, age - 0.5) * 30).toFixed(1));
        g.setAttribute('opacity', String(age < 0.8 ? 1 : (1 - age) / 0.2));
      });
      return;
    }
  }
}
