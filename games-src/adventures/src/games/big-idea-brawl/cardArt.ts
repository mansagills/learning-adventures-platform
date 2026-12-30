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

/** Card art for a card id, with a fallback. */
export function cardArt(id: string): string {
  return CARD_ART[id] ?? wrap(inked(sparkPath(54, 52, 2), '#f2c14e', 3), '#333');
}

const icon = (body: string) => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

export const INTENT_ICON: Record<string, string> = {
  attack: icon(inked('M8,30 L26,12 L30,8 L32,10 L28,14 L10,32 Z', '#e8e2d2', 2.5) + inked('M12,22 L18,28 L14,32 L8,26 Z', '#c0563f', 2.5)),
  shield: icon(inked('M20,4 L34,9 C34,22 29,31 20,36 C11,31 6,22 6,9 Z', '#5fb3c9', 2.5) + line('M20,10 L20,30', 2, '#ffffff')),
  emc2: icon(inked('M20,20 m-15,0 a15,15 0 1,0 30,0 a15,15 0 1,0 -30,0', '#f2c14e', 2.5) + inked(sparkPath(15, 28, 1.1), '#ffffff', 2)),
  slow: icon(inked('M20,22 m-14,0 a14,14 0 1,0 28,0 a14,14 0 1,0 -28,0', '#d9c2ff', 2.5) + line('M20,22 L20,13 M20,22 L26,25 M16,5 L24,5', 2.5)),
};
