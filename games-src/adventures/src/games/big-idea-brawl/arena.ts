import { INK, fill, inked, line, tone } from './ink';

/**
 * The test arena: the Electricity Hall of the Hall of Big Ideas at night,
 * an original exhibition hall in the spirit of the great world's fairs.
 * Iron arches, tall night windows, swags of glowing bulbs, and a wooden
 * stage floor for the match. Stage space is 1600 by 900; fighters stand on
 * the line y = 800.
 */

export const STAGE_W = 1600;
export const STAGE_H = 900;
export const FLOOR_Y = 800;

const WALL = '#4a4060';
const WALL_DARK = '#2a2436';
const IRON = '#26313f';
const GLASS = '#1f3b5a';
const GLASS_LIT = '#3d74a0';
const FLOOR = '#b0784e';
const FLOOR_DARK = '#8a5a3a';
const BULB = '#ffd98a';

function windowArch(x: number, w: number, top: number, bottom: number): string {
  const r = w / 2;
  const d = `M${x},${bottom} L${x},${top + r} A${r},${r} 0 0 1 ${x + w},${top + r} L${x + w},${bottom} Z`;
  let s = inked(d, GLASS, 6);
  // panes and a soft blue sheen
  s += fill(`M${x + 10},${bottom - 10} L${x + 10},${top + r + 6} A${r - 10},${r - 10} 0 0 1 ${x + w / 2},${top + 10} L${x + w / 2},${bottom - 10} Z`, GLASS_LIT, ' opacity="0.55"');
  s += line(`M${x + w / 2},${top + 4} L${x + w / 2},${bottom} M${x},${top + r + 60} L${x + w},${top + r + 60} M${x},${top + r + 150} L${x + w},${top + r + 150}`, 4, IRON);
  // a few stars
  for (let k = 0; k < 5; k++) {
    const sx = x + 16 + ((k * 37) % (w - 30));
    const sy = top + r + 20 + ((k * 53) % 120);
    s += `<circle cx="${sx}" cy="${sy}" r="2" fill="#e8f4ff" opacity="0.8"/>`;
  }
  return s;
}

function bulbSwag(x1: number, x2: number, y: number, sag: number, n: number): string {
  const mx = (x1 + x2) / 2;
  let s = line(`M${x1},${y} Q${mx},${y + sag * 2} ${x2},${y}`, 2.5, '#141018');
  for (let k = 1; k < n; k++) {
    const t = k / n;
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const by = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y;
    s += `<circle cx="${bx.toFixed(1)}" cy="${(by + 9).toFixed(1)}" r="16" fill="${BULB}" opacity="0.16"/>`;
    s += `<circle cx="${bx.toFixed(1)}" cy="${(by + 9).toFixed(1)}" r="6" fill="${BULB}" stroke="${INK}" stroke-width="2"/>`;
  }
  return s;
}

/** The whole background as one SVG string (it never changes during a match). */
export function arenaSvg(): string {
  const parts: string[] = [];
  parts.push(`<rect width="${STAGE_W}" height="${STAGE_H}" fill="${WALL_DARK}"/>`);
  // back wall
  parts.push(fill(`M0,120 L${STAGE_W},120 L${STAGE_W},640 L0,640 Z`, WALL));
  // vaulted iron roof ribs
  for (let k = -1; k <= 8; k++) {
    const x = k * 220 + 30;
    parts.push(line(`M${x},640 L${x},210 Q${x + 110},60 ${x + 220},210`, 10, IRON));
    parts.push(line(`M${x},640 L${x},210 Q${x + 110},60 ${x + 220},210`, 2, tone(IRON, 1.6)));
  }
  parts.push(fill(`M0,0 L${STAGE_W},0 L${STAGE_W},150 Q${STAGE_W / 2},40 0,150 Z`, '#1a1624'));
  // tall night windows between the ribs
  for (let k = 0; k < 7; k++) parts.push(windowArch(92 + k * 220, 96, 230, 560));
  // a wainscot and pillars
  parts.push(inked(`M-10,560 L${STAGE_W + 10},560 L${STAGE_W + 10},640 L-10,640 Z`, '#4a3a33', 5));
  for (let k = 0; k < 8; k++) parts.push(line(`M${30 + k * 220},566 L${30 + k * 220},636`, 3, tone('#4a3a33', 0.6)));
  // the banner over the stage
  parts.push(inked('M590,96 L1010,96 L984,136 L1010,176 L590,176 L616,136 Z', '#7b2f38', 5));
  parts.push(line('M626,108 L974,108 M626,164 L974,164', 2, '#e8c77a'));
  parts.push(`<text x="800" y="150" text-anchor="middle" font-family="'Atkinson Hyperlegible', 'Trebuchet MS', sans-serif" font-weight="700" font-size="34" letter-spacing="5" fill="#f3e3b8" stroke="${INK}" stroke-width="1.5">HALL OF BIG IDEAS</text>`);
  // strings of bulbs (Tesla's alternating current lit the 1893 fair)
  for (let k = 0; k < 8; k++) parts.push(bulbSwag(k * 220 + 30, k * 220 + 250, 300, 34, 6));
  // exhibits along the back: a big dynamo and a telescope
  parts.push(inked('M110,640 L110,560 L230,560 L230,640 Z', '#2f3a45', 5));
  parts.push(inked('M170,600 m-48,0 a48,48 0 1,0 96,0 a48,48 0 1,0 -96,0', '#4b5a66', 5));
  parts.push(inked('M170,600 m-22,0 a22,22 0 1,0 44,0 a22,22 0 1,0 -44,0', '#c08a3e', 4));
  parts.push(line('M1390,640 L1430,560 L1470,640 M1430,560 L1440,520', 6, IRON));
  parts.push(inked('M1380,500 L1500,470 L1506,494 L1386,524 Z', '#6c4e2e', 4));
  // the stage floor, planks in perspective
  parts.push(fill(`M-40,640 L${STAGE_W + 40},640 L${STAGE_W + 200},${STAGE_H} L-200,${STAGE_H} Z`, FLOOR));
  for (let k = 0; k <= 16; k++) {
    const xt = -40 + k * 105;
    const xb = -200 + k * 125;
    parts.push(line(`M${xt},640 L${xb},${STAGE_H}`, 2.5, FLOOR_DARK));
  }
  for (const [y, w] of [
    [690, 2],
    [760, 2],
    [850, 2.5],
  ] as Array<[number, number]>)
    parts.push(line(`M0,${y} L${STAGE_W},${y}`, w, FLOOR_DARK, ' opacity="0.7"'));
  parts.push(line(`M-40,640 L${STAGE_W + 40},640`, 6, INK));
  // warm light pools on the floor and a vignette
  parts.push(`<ellipse cx="800" cy="790" rx="720" ry="90" fill="#ffe2a8" opacity="0.18"/>`);
  parts.push(`<rect width="${STAGE_W}" height="${STAGE_H}" fill="url(#bib-vignette)"/>`);
  const defs = `<defs><radialGradient id="bib-vignette" cx="50%" cy="55%" r="70%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#0b0812" stop-opacity="0.55"/></radialGradient></defs>`;
  return defs + parts.join('');
}
