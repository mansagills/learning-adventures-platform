import type { CardIcon } from './cards';
import { INK, inked, line } from './ink';

/**
 * Little ink drawings for the card windows (viewBox 0 0 120 80) and the
 * intent icons over the opponent's head (viewBox 0 0 40 40).
 */

const wrap = (body: string, bg: string) => `<svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect width="120" height="80" fill="${bg}"/>${body}</svg>`;

const sparkPath = (x: number, y: number, s = 1) => `M${x},${y} l${6 * s},${-14 * s} l${-2 * s},${10 * s} l${8 * s},${-2 * s} l${-6 * s},${14 * s} l${2 * s},${-10 * s} Z`;

export const CARD_ART: Record<string, string> = {
  ac: wrap(
    line('M10,40 C22,10 34,10 46,40 C58,70 70,70 82,40 C94,10 106,10 114,30', 6, '#7fd8ff') +
      line('M10,40 C22,10 34,10 46,40 C58,70 70,70 82,40 C94,10 106,10 114,30', 2, '#ffffff') +
      inked('M18,64 L34,58 L34,70 Z', '#f2c14e', 2.5) +
      inked('M104,16 L88,10 L88,22 Z', '#f2c14e', 2.5),
    '#22344c',
  ),
  motor: wrap(
    inked('M60,40 m-28,0 a28,28 0 1,0 56,0 a28,28 0 1,0 -56,0', '#b8784a', 3.5) +
      inked('M60,40 m-16,0 a16,16 0 1,0 32,0 a16,16 0 1,0 -32,0', '#3a4a5c', 3) +
      line('M60,24 L60,56 M44,40 L76,40', 3, '#c9d6e2') +
      line('M22,22 C30,12 42,8 52,10 M98,58 C90,68 78,72 68,70', 3, '#7fd8ff') +
      inked('M52,6 L58,11 L51,15 Z', '#7fd8ff', 2) +
      inked('M68,74 L62,69 L69,65 Z', '#7fd8ff', 2),
    '#2b3a35',
  ),
  coil: wrap(
    inked('M48,76 L72,76 L68,66 L52,66 Z', '#5b4a3a', 3) +
      inked('M54,66 L66,66 L64,28 L56,28 Z', '#c08a3e', 3) +
      line('M54,60 L66,58 M54,52 L66,50 M55,44 L65,42 M55,36 L65,34', 2, '#7a5426') +
      inked('M60,20 m-11,0 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0', '#c9d6e2', 3) +
      line('M70,14 L84,8 L80,18 L96,12 M50,14 L36,6 L40,16 L24,10 M72,24 L90,30 L84,34 L104,40', 3, '#bff0ff') +
      line('M70,14 L84,8 L80,18 L96,12', 1.4, '#ffffff'),
    '#1d2340',
  ),
  boat: wrap(
    `<rect y="54" width="120" height="26" fill="#2c6a8e"/>` +
      line('M6,60 C16,56 26,64 36,60 C46,56 56,64 66,60 C76,56 86,64 96,60 C106,56 112,62 118,60', 2.5, '#9fd8f0') +
      inked('M24,50 L96,50 L86,62 L32,62 Z', '#e8e2d2', 3) +
      inked('M46,50 L46,40 L72,40 L72,50 Z', '#7b2f38', 3) +
      line('M60,40 L60,14', 3) +
      line('M52,20 C56,16 64,16 68,20 M47,14 C54,8 66,8 73,14', 2.5, '#bff0ff') +
      `<circle cx="60" cy="13" r="3.5" fill="#f2c14e" stroke="${INK}" stroke-width="2"/>`,
    '#1e2c45',
  ),
  lights: wrap(
    line('M0,18 Q30,40 60,18 Q90,40 120,18', 2.5, '#141018') +
      [14, 30, 46, 74, 90, 106]
        .map((x, i) => {
          const y = i < 3 ? 18 + 22 * Math.sin((x / 60) * Math.PI) * 0.6 + 6 : 18 + 22 * Math.sin(((x - 60) / 60) * Math.PI) * 0.6 + 6;
          return `<circle cx="${x}" cy="${y.toFixed(1)}" r="11" fill="#ffd98a" opacity="0.3"/><circle cx="${x}" cy="${y.toFixed(1)}" r="5" fill="#ffd98a" stroke="${INK}" stroke-width="2"/>`;
        })
        .join('') +
      inked('M30,78 L30,56 L50,46 L70,56 L70,78 Z', '#e8e2d2', 3) +
      inked('M74,78 L74,50 L94,40 L114,50 L114,78 Z', '#e8e2d2', 3) +
      inked('M0,78 L0,58 L24,50 L24,78 Z', '#e8e2d2', 3),
    '#2a2240',
  ),
};

const circle = (cx: number, cy: number, r: number) => `M${cx},${cy} m-${r},0 a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 -${2 * r},0`;

/** Small ink pictures for cards that don't have their own drawing. `c` is the Legend's color. */
const ICONS: Record<CardIcon, (c: string) => string> = {
  bolt: (c) => inked(sparkPath(52, 64, 2.6), c, 3) + inked(sparkPath(84, 40, 1.2), '#ffffff', 2),
  gear: (c) =>
    inked(
      Array.from({ length: 8 }, (_, k) => {
        const a = (k / 8) * Math.PI * 2;
        const x = 60 + Math.cos(a) * 26;
        const y = 40 + Math.sin(a) * 26;
        return `M${(x - 5).toFixed(1)},${(y - 5).toFixed(1)} h10 v10 h-10 Z`;
      }).join(' '),
      '#c9a46a',
      2.5,
    ) +
    inked(circle(60, 40, 22), '#c9a46a', 3) +
    inked(circle(60, 40, 8), c, 3),
  tower: (c) => inked('M50,76 L56,24 L64,24 L70,76 Z', '#8a7a68', 3) + line('M52,60 L68,60 M54,44 L66,44', 2) + inked('M48,24 C48,10 72,10 72,24 Z', '#c9d6e2', 3) + line('M38,12 C30,20 30,30 36,36 M82,12 C90,20 90,30 84,36', 3, c),
  book: (c) => inked('M20,22 L58,18 L58,66 L20,70 Z', '#efe6d2', 3) + inked('M62,18 L100,22 L100,70 L62,66 Z', '#efe6d2', 3) + line('M28,32 L50,30 M28,42 L50,40 M28,52 L46,50 M70,30 L92,32 M70,40 L92,42', 2, '#6a5a48') + line('M60,16 L60,70', 3, c),
  medal: (c) => inked('M46,8 L56,36 L64,36 L74,8 Z', '#b33a3a', 3) + inked(circle(60, 50, 20), '#f2c14e', 3) + inked(circle(60, 50, 10), c, 2.5),
  atom: (c) =>
    line('M60,40 m-40,0 a40,14 0 1,0 80,0 a40,14 0 1,0 -80,0', 3, c) +
    `<g transform="rotate(60 60 40)">${line('M60,40 m-40,0 a40,14 0 1,0 80,0 a40,14 0 1,0 -80,0', 3, c)}</g>` +
    `<g transform="rotate(-60 60 40)">${line('M60,40 m-40,0 a40,14 0 1,0 80,0 a40,14 0 1,0 -80,0', 3, c)}</g>` +
    inked(circle(60, 40, 7), '#ffffff', 2.5),
  clock: (c) => inked(circle(60, 42, 30), '#d8b98a', 3.5) + inked(circle(60, 42, 23), '#f6eedb', 2.5) + line('M60,42 L60,24 M60,42 L72,48', 3.5) + line('M60,8 L60,12', 4, c),
  star: (c) => inked('M60,10 L68,32 L92,32 L72,46 L80,70 L60,56 L40,70 L48,46 L28,32 L52,32 Z', c, 3) + `<circle cx="22" cy="18" r="3" fill="#fff"/><circle cx="100" cy="62" r="2.5" fill="#fff"/><circle cx="96" cy="14" r="2" fill="#fff"/>`,
  planet: (c) => inked(circle(60, 40, 22), c, 3) + line('M24,48 C40,30 84,24 98,32 C104,36 96,44 80,50', 3, '#f6eedb') + `<circle cx="18" cy="16" r="2.5" fill="#fff"/><circle cx="102" cy="66" r="2.5" fill="#fff"/>`,
  train: (c) => `<rect y="66" width="120" height="14" fill="#3a3028"/>` + line('M0,68 L120,68', 3, '#8a7a68') + inked('M18,62 L18,34 L64,34 L64,24 L86,24 L86,62 Z', '#3d4a5c', 3) + inked('M88,62 L102,62 L102,44 L88,44 Z', c, 3) + inked(circle(32, 64, 8), '#1f1a24', 2.5) + inked(circle(70, 64, 8), '#1f1a24', 2.5) + inked('M24,34 L24,20 L34,20 L34,34 Z', '#3d4a5c', 3),
  telegraph: (c) => inked('M22,64 L98,64 L92,52 L28,52 Z', '#6a4a30', 3) + inked('M40,52 L40,36 L70,32 L76,36 L46,42 Z', '#c9a46a', 3) + inked(circle(74, 34, 5), '#1f1a24', 2) + line('M80,24 C88,18 96,18 104,22 M84,14 C92,8 102,8 110,14', 2.5, c),
  wire: (c) => line('M0,22 L120,22 M0,34 L120,34', 3, '#1f1a24') + inked('M14,14 L22,14 L22,78 L14,78 Z', '#6a4a30', 2.5) + inked('M98,14 L106,14 L106,78 L98,78 Z', '#6a4a30', 2.5) + line('M30,22 L36,14 L40,24 L46,16 M70,34 L76,26 L80,36 L86,28', 2.5, c) + inked('M44,70 L44,50 L80,50 L80,70 Z', '#c0563f', 3) + line('M62,50 L62,36', 2.5),
  furnace: (c) => inked('M28,74 L28,28 L92,28 L92,74 Z', '#5b4a3a', 3) + inked('M44,74 L44,50 C44,40 76,40 76,50 L76,74 Z', '#1f1a24', 3) + inked('M52,74 C48,64 56,56 60,50 C64,58 72,64 68,74 Z', c, 2.5) + inked('M66,28 L66,10 L78,10 L78,28 Z', '#5b4a3a', 3),
  rocket: (c) => inked('M60,6 C74,18 76,40 72,58 L48,58 C44,40 46,18 60,6 Z', '#efe6d2', 3) + inked(circle(60, 30, 6), c, 2.5) + inked('M48,46 L36,62 L48,58 Z M72,46 L84,62 L72,58 Z', '#b33a3a', 2.5) + inked('M52,58 L60,76 L68,58 Z', '#f2c14e', 2.5),
  orbit: (c) => inked(circle(60, 42, 16), '#4f8fb8', 3) + line('M60,42 m-46,0 a46,24 0 1,0 92,0 a46,24 0 1,0 -92,0', 2.5, c) + inked('M102,36 L112,40 L102,46 Z', '#efe6d2', 2),
  pencil: (c) => inked('M20,62 L80,14 L92,26 L32,74 Z', '#f2c14e', 3) + inked('M20,62 L32,74 L14,80 Z', '#e8c9a0', 2.5) + line('M70,22 L82,34', 3, c) + line('M60,62 L102,62 M68,72 L100,72', 2.5, '#efe6d2'),
  flask: (c) => inked('M52,8 L68,8 L68,30 L90,70 L30,70 L52,30 Z', '#efe6d2', 3) + inked('M42,52 L78,52 L90,70 L30,70 Z', c, 2.5) + `<circle cx="56" cy="62" r="3" fill="#fff"/><circle cx="66" cy="58" r="2" fill="#fff"/>`,
  scroll: (c) => inked('M28,16 L92,16 L92,64 L28,64 Z', '#efe6d2', 3) + inked(circle(28, 40, 6), '#d8c9ac', 2.5) + line('M40,28 L80,28 M40,38 L80,38 M40,48 L70,48', 2.5, '#6a5a48') + line('M72,58 C78,52 84,60 90,54', 3, c),
  compass: (c) => inked('M60,10 L40,72 L46,72 L60,32 L74,72 L80,72 Z', '#c9d6e2', 3) + inked(circle(60, 12, 6), c, 2.5) + line('M30,74 C46,60 74,60 90,74', 2.5, '#efe6d2'),
  wave: (c) => line('M0,30 C15,18 30,42 45,30 C60,18 75,42 90,30 C105,18 115,36 120,30', 4, c) + line('M0,48 C15,36 30,60 45,48 C60,36 75,60 90,48 C105,36 115,54 120,48', 4, '#9fd8f0') + line('M0,66 C15,54 30,78 45,66 C60,54 75,78 90,66 C105,54 115,72 120,66', 4, c),
  shieldIcon: (c) => inked('M60,8 L92,20 C92,48 80,66 60,76 C40,66 28,48 28,20 Z', c, 3.5),
  car: (c) => `<rect y="66" width="120" height="14" fill="#3a3028"/>` + inked('M16,62 L16,40 L40,26 L82,26 L100,40 L104,62 Z', '#e8e2d2', 3) + line('M56,34 L56,54 M46,44 L66,44', 6, '#b33a3a') + inked(circle(36, 64, 9), '#1f1a24', 2.5) + inked(circle(86, 64, 9), '#1f1a24', 2.5) + line('M84,30 L92,38', 3, c),
};

/** Card art: the card's own drawing if it has one, or its icon on the Legend's color. */
export function cardArt(id: string, icon?: CardIcon, color = '#f2c14e', bg = '#333'): string {
  if (CARD_ART[id]) return CARD_ART[id];
  if (icon) return wrap(ICONS[icon](color), bg);
  return wrap(inked(sparkPath(54, 52, 2), color, 3), bg);
}

export const ICON_NAMES = Object.keys(ICONS) as CardIcon[];

const icon = (body: string) => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

export const INTENT_ICON: Record<string, string> = {
  attack: icon(inked('M8,30 L26,12 L30,8 L32,10 L28,14 L10,32 Z', '#e8e2d2', 2.5) + inked('M12,22 L18,28 L14,32 L8,26 Z', '#c0563f', 2.5)),
  shield: icon(inked('M20,4 L34,9 C34,22 29,31 20,36 C11,31 6,22 6,9 Z', '#5fb3c9', 2.5) + line('M20,10 L20,30', 2, '#ffffff')),
  emc2: icon(inked('M20,20 m-15,0 a15,15 0 1,0 30,0 a15,15 0 1,0 -30,0', '#f2c14e', 2.5) + inked(sparkPath(15, 28, 1.1), '#ffffff', 2)),
  slow: icon(inked('M20,22 m-14,0 a14,14 0 1,0 28,0 a14,14 0 1,0 -28,0', '#d9c2ff', 2.5) + line('M20,22 L20,13 M20,22 L26,25 M16,5 L24,5', 2.5)),
  pierce: icon(inked('M4,20 L28,14 L28,8 L38,20 L28,32 L28,26 L4,20 Z', '#ffb46a', 2.5) + line('M16,6 L16,34', 2, '#5fb3c9')),
  device: icon(inked('M8,30 L8,14 L32,14 L32,30 Z', '#c9a46a', 2.5) + inked(sparkPath(17, 28, 0.8), '#7fd8ff', 1.8) + line('M20,14 L20,6', 2.5)),
  glow: icon(inked('M20,20 m-8,0 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0', '#b8ffb0', 2.5) + line('M20,3 L20,8 M20,32 L20,37 M3,20 L8,20 M32,20 L37,20 M8,8 L11,11 M29,29 L32,32 M32,8 L29,11 M8,32 L11,29', 2.5, '#b8ffb0')),
  heal: icon(inked('M15,6 L25,6 L25,15 L34,15 L34,25 L25,25 L25,34 L15,34 L15,25 L6,25 L6,15 L15,15 Z', '#8fe08a', 2.5)),
  dodge: icon(inked('M20,6 C30,6 36,14 36,20 C36,26 30,34 20,34 C26,28 26,12 20,6 Z', '#ffd678', 2.5) + inked('M20,20 m-11,0 a11,11 0 1,0 22,0 a11,11 0 1,0 -22,0', '#2a2234', 2.5)),
};
