/**
 * Small pictures for the second hint, drawn as SVG so they stay sharp at any
 * size and need no image files. Each one shows the idea behind a question.
 */

const wrap = (title: string, body: string) =>
  `<svg viewBox="0 0 240 120" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg"><title>${title}</title>${body}</svg>`;

const label = (x: number, y: number, t: string, anchor = 'middle') =>
  `<text x="${x}" y="${y}" font-family="Fredoka, sans-serif" font-size="11" font-weight="600" fill="#3b2a26" text-anchor="${anchor}">${t}</text>`;

export const PICS: Record<string, string> = {
  cooling: wrap(
    'Slow cooling makes big crystals, fast cooling makes tiny ones',
    `<rect x="8" y="10" width="104" height="80" rx="10" fill="#463c52"/>
     <polygon points="26,70 36,34 46,70" fill="#9b7bff"/><polygon points="50,72 62,26 74,72" fill="#56d6e8"/><polygon points="78,70 88,40 98,70" fill="#9b7bff"/>
     <rect x="128" y="10" width="104" height="80" rx="10" fill="#3a3a40"/>
     ${Array.from({ length: 40 }, (_, i) => `<circle cx="${138 + (i % 10) * 9}" cy="${24 + Math.floor(i / 10) * 16}" r="2" fill="#8a8a96"/>`).join('')}
     ${label(60, 106, 'Slow: big crystals')}${label(180, 106, 'Fast: tiny crystals')}`,
  ),
  volcano: wrap(
    'Magma under the ground, lava outside',
    `<rect x="0" y="78" width="240" height="42" fill="#7a4a34"/>
     <polygon points="60,78 110,22 130,22 180,78" fill="#5e5450"/>
     <path d="M118 22 C 112 40, 126 56, 118 78 L 122 110" stroke="#ff6a1f" stroke-width="7" fill="none"/>
     <path d="M126 24 C 140 36, 150 50, 166 76" stroke="#ff9a2a" stroke-width="5" fill="none"/>
     <ellipse cx="120" cy="110" rx="34" ry="8" fill="#ff6a1f"/>
     ${label(196, 52, 'Lava', 'start')}${label(166, 104, 'Magma', 'start')}`,
  ),
  river: wrap(
    'Big pieces drop first, fine bits travel farthest',
    `<path d="M0 60 C 60 40, 120 80, 240 60 L 240 100 L 0 100 Z" fill="#3aa0d0"/>
     <circle cx="36" cy="76" r="12" fill="#8a8f86"/><circle cx="54" cy="82" r="8" fill="#9aa39a"/>
     ${Array.from({ length: 14 }, (_, i) => `<circle cx="${100 + (i % 7) * 7}" cy="${78 + Math.floor(i / 7) * 6}" r="2.4" fill="#e8c98a"/>`).join('')}
     ${Array.from({ length: 20 }, (_, i) => `<circle cx="${180 + (i % 10) * 5}" cy="${72 + Math.floor(i / 10) * 5}" r="1.2" fill="#7a5c44"/>`).join('')}
     ${label(45, 30, 'Gravel: near')}${label(120, 30, 'Sand: far')}${label(200, 30, 'Mud: farthest')}`,
  ),
  wind: wrap(
    'Wind carries sand a little way and dust much farther',
    `<rect x="0" y="80" width="240" height="40" fill="#e6b878"/>
     <path d="M10 40 h 60 M 20 54 h 80 M 10 66 h 50" stroke="#a5c7d8" stroke-width="4" stroke-linecap="round"/>
     <path d="M40 80 Q 70 56 100 80 Z" fill="#dcae6c"/>
     <ellipse cx="190" cy="88" rx="40" ry="6" fill="#e9e2d0"/>
     ${label(70, 102, 'Sand: dunes')}${label(190, 108, 'Dust: dry lake')}`,
  ),
  cycle: wrap(
    'The rock cycle: rocks keep changing, by many paths',
    `<circle cx="120" cy="60" r="44" fill="none" stroke="#c9b48a" stroke-width="6" stroke-dasharray="10 6"/>
     <circle cx="120" cy="14" r="12" fill="#ff6a1f"/><circle cx="162" cy="78" r="12" fill="#3a3a40"/><circle cx="78" cy="78" r="12" fill="#d7914f"/>
     <path d="M88 70 L 152 70" stroke="#3b2a26" stroke-width="2" marker-end="url(#a)"/>
     <defs><marker id="a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#3b2a26"/></marker></defs>
     ${label(120, 38, 'Magma')}${label(200, 82, 'Igneous', 'start')}${label(40, 82, 'Sediment', 'end')}`,
  ),
  layers: wrap(
    'New layers settle on top, so the bottom layer is the oldest',
    `<rect x="40" y="88" width="120" height="18" fill="#8a8f86"/>
     <rect x="40" y="70" width="120" height="18" fill="#d7914f"/>
     <rect x="40" y="52" width="120" height="18" fill="#5d6168"/>
     <rect x="40" y="34" width="120" height="18" fill="#e8e1cf"/>
     <path d="M100 12 L 100 30" stroke="#3aa0d0" stroke-width="4"/><path d="M92 22 L 100 32 L 108 22" stroke="#3aa0d0" stroke-width="4" fill="none"/>
     ${label(168, 46, 'Youngest', 'start')}${label(168, 100, 'Oldest', 'start')}${label(100, 118, 'Layers settle on top')}`,
  ),
  squeeze: wrap(
    'Heat and squeezing change rock without melting it',
    `<rect x="70" y="40" width="100" height="44" rx="6" fill="#8f96a3"/>
     <path d="M80 52 h80 M 80 62 h80 M 80 72 h80" stroke="#e0e6ef" stroke-width="3"/>
     <path d="M20 62 h 40 M 50 52 l 12 10 l -12 10" stroke="#3b2a26" stroke-width="4" fill="none"/>
     <path d="M220 62 h -40 M 190 52 l -12 10 l 12 10" stroke="#3b2a26" stroke-width="4" fill="none"/>
     <rect x="70" y="92" width="100" height="10" rx="4" fill="#ff6a1f"/>
     ${label(120, 30, 'Squeeze')}${label(120, 116, 'Heat (but no melting)')}`,
  ),
};
