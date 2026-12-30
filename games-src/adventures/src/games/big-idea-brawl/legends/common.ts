import { inked, limb, line, shaded, tone } from '../ink';

/** Drawings every Legend shares, recolored: hands, shoes, trouser legs. */

export function hand(skin: string, front: boolean, wx: number, wy: number): string {
  const s = front ? skin : tone(skin, 0.86);
  const body =
    shaded(
      `M${wx - 12},${wy - 2} C${wx - 16},${wy + 10} ${wx - 14},${wy + 26} ${wx - 4},${wy + 30} C${wx + 8},${wy + 32} ${wx + 15},${wy + 22} ${wx + 13},${wy + 8} L${wx + 11},${wy - 2} Z`,
      s,
      `M${wx - 12},${wy - 2} C${wx - 16},${wy + 10} ${wx - 14},${wy + 26} ${wx - 4},${wy + 30} C${wx - 6},${wy + 18} ${wx - 6},${wy + 6} ${wx - 4},${wy - 2} Z`,
      tone(s, 0.82),
      4,
    ) +
    inked(`M${wx + 10},${wy + 4} C${wx + 20},${wy + 8} ${wx + 20},${wy + 18} ${wx + 13},${wy + 20} Z`, s, 3) +
    line(`M${wx - 6},${wy + 14} L${wx + 6},${wy + 14} M${wx - 6},${wy + 21} L${wx + 5},${wy + 21}`, 1.8);
  return `<g transform="translate(${wx},${wy}) scale(1.15) translate(${-wx},${-wy})">${body}</g>`;
}

export function shoe(color: string, sole: string, shine: string, front: boolean, ax: number, ay: number): string {
  return (
    shaded(
      `M${ax - 14},${ay - 8} L${ax + 9},${ay - 6} C${ax + 28},${ay + 3} ${ax + 45},${ay + 8} ${ax + 47},${ay + 17} L${ax + 46},${ay + 24} L${ax - 16},${ay + 24} Z`,
      front ? color : tone(color, 0.8),
      `M${ax - 16},${ay + 17} L${ax + 46},${ay + 17} L${ax + 46},${ay + 24} L${ax - 16},${ay + 24} Z`,
      sole,
      4,
    ) + line(`M${ax + 14},${ay - 1} C${ax + 24},${ay + 5} ${ax + 34},${ay + 8} ${ax + 40},${ay + 10}`, 1.5, shine)
  );
}

export function trouserThigh(color: string, crease: string, front: boolean, hx: number, hy: number, r = 21): string {
  return limb(hx, hy, r, hx, hy + 118, r - 6, front ? color : tone(color, 0.78), -1) + line(`M${hx + 6},${hy + 30} L${hx + 4},${hy + 108}`, 1.6, crease);
}

export function trouserShin(color: string, crease: string, front: boolean, kx: number, ky: number, r = 15.5): string {
  return (
    limb(kx, ky, r, kx, ky + 112, r - 3, front ? color : tone(color, 0.78), -1) +
    line(`M${kx + 4},${ky + 10} L${kx + 3},${ky + 100}`, 1.6, crease) +
    line(`M${kx - 8},${ky + 4} C${kx - 2},${ky + 10} ${kx + 6},${ky + 10} ${kx + 10},${ky + 6}`, 1.8)
  );
}
