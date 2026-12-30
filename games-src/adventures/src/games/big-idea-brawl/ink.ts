/**
 * Ink-and-flat-color drawing helpers for the comic look: every shape gets a
 * flat fill, one shadow tone on the side away from the light, and a dark
 * ink outline drawn last so it sits on top of the color.
 */

export const INK = '#1f1a24';

/** Mix a #rrggbb color toward black (f < 1) or white (f > 1). */
export function tone(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const v = f <= 1 ? c * f : c + (255 - c) * (f - 1);
    return Math.max(0, Math.min(255, Math.round(v)));
  });
  return `#${ch.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

export function fill(d: string, color: string, extra = ''): string {
  return `<path d="${d}" fill="${color}"${extra}/>`;
}

export function line(d: string, w = 3, color = INK, extra = ''): string {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
}

/** A filled shape with an ink outline. */
export function inked(d: string, color: string, w = 4.5): string {
  return `<path d="${d}" fill="${color}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
}

/** Base color, a shadow shape on top of it, then the outline over both. */
export function shaded(d: string, color: string, shadeD: string, shadeColor = tone(color, 0.72), w = 4.5): string {
  return fill(d, color) + fill(shadeD, shadeColor) + line(d, w);
}

const r2 = (v: number) => Math.round(v * 10) / 10;

/** A tapered capsule from (x1, y1) with radius ra to (x2, y2) with radius rb. */
export function capsule(x1: number, y1: number, ra: number, x2: number, y2: number, rb: number): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const p = (x: number, y: number) => `${r2(x)},${r2(y)}`;
  return [
    `M${p(x1 + nx * ra, y1 + ny * ra)}`,
    `L${p(x2 + nx * rb, y2 + ny * rb)}`,
    `A${r2(rb)},${r2(rb)} 0 0 0 ${p(x2 - nx * rb, y2 - ny * rb)}`,
    `L${p(x1 - nx * ra, y1 - ny * ra)}`,
    `A${r2(ra)},${r2(ra)} 0 0 0 ${p(x1 + nx * ra, y1 + ny * ra)}`,
    'Z',
  ].join(' ');
}

/** The shadow strip down one side of a capsule (side = 1 or -1). */
export function capsuleShade(x1: number, y1: number, ra: number, x2: number, y2: number, rb: number, side = 1, depth = 0.5): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * side;
  const ny = (dx / len) * side;
  const p = (x: number, y: number) => `${r2(x)},${r2(y)}`;
  const o = 0.9;
  const i = o - depth;
  return `M${p(x1 + nx * ra * o, y1 + ny * ra * o)} L${p(x2 + nx * rb * o, y2 + ny * rb * o)} L${p(x2 + nx * rb * i, y2 + ny * rb * i)} L${p(x1 + nx * ra * i, y1 + ny * ra * i)} Z`;
}

/** A limb segment: fill, a shadow strip on the back side, outline. */
export function limb(x1: number, y1: number, ra: number, x2: number, y2: number, rb: number, color: string, side = 1, w = 4.5): string {
  const d = capsule(x1, y1, ra, x2, y2, rb);
  return shaded(d, color, capsuleShade(x1, y1, ra, x2, y2, rb, side), tone(color, 0.72), w);
}

/** A few short parallel hatch strokes, the comic shorthand for shadow. */
export function hatch(x: number, y: number, n: number, len: number, gap: number, angle = -55, w = 1.8, color = INK): string {
  const r = (angle * Math.PI) / 180;
  const ux = Math.cos(r) * len;
  const uy = Math.sin(r) * len;
  let d = '';
  for (let k = 0; k < n; k++) {
    const ox = x + k * gap;
    d += `M${r2(ox)},${r2(y)} l${r2(ux)},${r2(uy)} `;
  }
  return line(d.trim(), w, color, ' opacity="0.55"');
}

export function circle(cx: number, cy: number, r: number, color: string, w = 0): string {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"${w ? ` stroke="${INK}" stroke-width="${w}"` : ''}/>`;
}
