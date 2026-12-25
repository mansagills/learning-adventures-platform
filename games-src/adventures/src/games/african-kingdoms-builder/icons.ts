/**
 * Small icons for the game's panels, drawn for this game as SVG (no emoji and
 * no stock icon sets). Each one is a 24x24 picture in the game's colors.
 */

const svg = (body: string) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${body}</svg>`;

export const ICONS: Record<string, string> = {
  food: svg(
    '<path d="M12 21V8" stroke="#8a6a2a" stroke-width="1.6" fill="none"/>' +
      [6, 10, 14]
        .map(
          (y) =>
            `<ellipse cx="9.4" cy="${y}" rx="2.2" ry="1.3" transform="rotate(-35 9.4 ${y})" fill="#e3b94b"/><ellipse cx="14.6" cy="${y}" rx="2.2" ry="1.3" transform="rotate(35 14.6 ${y})" fill="#e3b94b"/>`,
        )
        .join('') +
      '<ellipse cx="12" cy="4" rx="1.3" ry="2.2" fill="#e3b94b"/>',
  ),
  water: svg(
    '<path d="M12 3c3.5 5 6 8.2 6 11.2A6 6 0 0 1 6 14.2C6 11.2 8.5 8 12 3z" fill="#3d93b5"/><path d="M9.2 14.5a3 3 0 0 0 2.6 3" stroke="#d6f0f7" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
  ),
  brick: svg('<rect x="3" y="6" width="18" height="12" rx="1.5" fill="#c99c66"/><path d="M3 12h18M9 6v6M15 12v6" stroke="#8a6440" stroke-width="1.3"/>'),
  stone: svg('<path d="M4 17l2.5-8 6-3 6.5 3 1 8-6 2z" fill="#eadcb8"/><path d="M6.5 9l6 2.5L19 9M12.5 11.5V19" stroke="#bfa77c" stroke-width="1.2" fill="none"/>'),
  papyrus: svg(
    '<path d="M12 21V9M9 21l2-9M15 21l-2-9" stroke="#6f9e3c" stroke-width="1.4" fill="none"/><path d="M6.5 9.5L12 5l5.5 4.5z" fill="#9cc456"/><path d="M5 12l4-1.5M19 12l-4-1.5" stroke="#9cc456" stroke-width="1.6"/>',
  ),
  house: svg(
    '<rect x="4" y="9" width="16" height="11" rx="1" fill="#c99c66"/><rect x="3" y="7.5" width="18" height="2.5" fill="#a97c4c"/><rect x="7" y="13" width="3.2" height="7" fill="#3a281c"/><rect x="13.5" y="12" width="3" height="2.4" fill="#3a281c"/>',
  ),
  field: svg(
    '<rect x="3" y="14" width="18" height="6" rx="1" fill="#4e3a2a"/>' + [6, 10, 14, 18].map((x) => `<path d="M${x} 15V7" stroke="#7db33f" stroke-width="1.8" stroke-linecap="round"/>`).join(''),
  ),
  granary: svg(
    '<rect x="3" y="18" width="18" height="3" fill="#a97c4c"/>' +
      [6.5, 12, 17.5].map((x) => `<path d="M${x - 3} 18V11a3 3 0 0 1 6 0v7z" fill="#e7d6b1"/><rect x="${x - 0.9}" y="13" width="1.8" height="2" fill="#3a281c"/>`).join(''),
  ),
  shaduf: svg(
    '<path d="M8 21V9M12 21V9M7 9h6" stroke="#8b6a45" stroke-width="1.8"/><path d="M3 6l18 7" stroke="#5e4630" stroke-width="1.6"/><circle cx="3.5" cy="6" r="2" fill="#a97c4c"/><path d="M20 13v4" stroke="#c9a75a"/><path d="M18.5 17h3l-.5 3h-2z" fill="#b8663a"/>',
  ),
  scribe: svg(
    '<rect x="4" y="5" width="16" height="14" rx="1.5" fill="#efe1bc"/><path d="M7 9h3M7 12h2M12 9l1.5 2.5L15 9M12 14h5M7 15.5h3" stroke="#5e4630" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
  ),
  sun: svg(
    '<circle cx="12" cy="12" r="4.5" fill="#f3b733"/>' +
      Array.from({ length: 8 }, (_, i) => `<path d="M12 2.5v2.6" stroke="#f3b733" stroke-width="1.6" stroke-linecap="round" transform="rotate(${i * 45} 12 12)"/>`).join(''),
  ),
  turn: svg(
    '<path d="M5 12a7 7 0 1 1 2 5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M3 16.5l4 1 .8-4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  ),
  plus: svg('<path d="M12 6v12M6 12h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
  minus: svg('<path d="M6 12h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
  wood: svg(
    '<rect x="3" y="9" width="18" height="7" rx="3.5" fill="#8b6a45"/><ellipse cx="19" cy="12.5" rx="2.4" ry="3.5" fill="#d9b27a"/><circle cx="19" cy="12.5" r="1.2" fill="#a97c4c"/><path d="M6 11h7M8 14h6" stroke="#5e4630" stroke-width="1"/>',
  ),
  iron: svg('<path d="M3 16l3-6h12l3 6z" fill="#6d7178"/><path d="M6 10h12l1.5 3H4.5z" fill="#9aa0a8"/>'),
  coins: svg(
    '<circle cx="10" cy="13" r="6" fill="#e2b23c"/><circle cx="10" cy="13" r="4" fill="none" stroke="#a8781e" stroke-width="1.2"/><circle cx="15" cy="10" r="5" fill="#f0c95a"/><circle cx="15" cy="10" r="3.2" fill="none" stroke="#a8781e" stroke-width="1.1"/>',
  ),
  people: svg(
    '<circle cx="9" cy="8" r="3.2" fill="#6e4426"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0z" fill="#2f4f93"/><circle cx="16.5" cy="9.5" r="2.6" fill="#83552f"/><path d="M12.5 20a4.2 4.2 0 0 1 8.4 0z" fill="#c45a2c"/>',
  ),
  cattle: svg(
    '<path d="M5 9c-2-1-3-3-2-4 1 1 2 2 4 2M19 9c2-1 3-3 2-4-1 1-2 2-4 2" stroke="#e6dccb" stroke-width="1.6" fill="none"/><path d="M7 8h10l-1.5 10a2 2 0 0 1-2 1.5h-3a2 2 0 0 1-2-1.5z" fill="#8a5a3a"/><ellipse cx="12" cy="17" rx="3" ry="2" fill="#e6c9a8"/><circle cx="9.5" cy="11.5" r="1" fill="#1e1712"/><circle cx="14.5" cy="11.5" r="1" fill="#1e1712"/>',
  ),
  well: svg(
    '<path d="M5 21V8M19 21V8M4 8h16" stroke="#8b6a45" stroke-width="1.8"/><path d="M12 8v5" stroke="#c9a75a"/><path d="M10.5 13h3l-.5 2.5h-2z" fill="#b8663a"/><rect x="5" y="15" width="14" height="6" rx="1.5" fill="#b8714a"/><path d="M5 17.5h14" stroke="#8a5030"/>',
  ),
  woodcutter: svg(
    '<rect x="3" y="14" width="13" height="5" rx="2.5" fill="#8b6a45"/><ellipse cx="16" cy="16.5" rx="1.6" ry="2.5" fill="#d9b27a"/><path d="M17 3l3 3-9 9-1-1z" fill="#8b6a45"/><path d="M15 3l4 0 1 4-2 1z" fill="#9aa0a8"/>',
  ),
  nursery: svg(
    '<path d="M12 21v-8" stroke="#5e4630" stroke-width="1.8"/><path d="M12 14c-4 0-6-3-6-6 4 0 6 3 6 6zM12 12c0-4 3-6 6-6 0 4-3 6-6 6z" fill="#7f9a3c"/><rect x="5" y="19" width="14" height="3" rx="1" fill="#8a6440"/>',
  ),
  furnace: svg(
    '<path d="M8 21l1.5-14h5L16 21z" fill="#b8714a"/><path d="M9.5 7h5" stroke="#7a4a30" stroke-width="1.6"/><path d="M12 6c-1.5-1.5-1-3 0-4 .5 1.5 2 2 1.5 3.5" fill="#f3b733"/><rect x="10.5" y="16" width="3" height="2.5" fill="#ff7a2a"/><path d="M3 21l3-3 2 3zM16 21l3-2 2 2z" fill="#3b3430"/>',
  ),
  terrace: svg(
    '<path d="M3 21h18v-4h-5v-4h-5v-4H6v-4H3z" fill="#8a6440"/><path d="M6 9h5M11 13h5M16 17h5" stroke="#9a9a98" stroke-width="2"/><path d="M7 8.5l1-2M12 12.5l1-2M17 16.5l1-2" stroke="#8fb04c" stroke-width="1.5"/>',
  ),
  reservoir: svg(
    '<rect x="3" y="8" width="18" height="12" rx="1.5" fill="#9a9a98"/><rect x="5" y="10" width="14" height="8" fill="#3d93b5"/><path d="M6.5 13c1.5-1 2.5 1 4 0s2.5 1 4 0 2.5 1 3 0" stroke="#d6f0f7" stroke-width="1.2" fill="none"/>',
  ),
  mint: svg(
    '<circle cx="12" cy="12" r="8" fill="#e2b23c"/><circle cx="12" cy="12" r="5.8" fill="none" stroke="#a8781e" stroke-width="1.3"/><path d="M12 8.5v7M9.5 10.5h5" stroke="#a8781e" stroke-width="1.3"/>',
  ),
  market: svg(
    '<path d="M3 9l2-4h14l2 4z" fill="#c45a2c"/><path d="M3 9h18v1.5a2.2 2.2 0 0 1-4.5 0 2.2 2.2 0 0 1-4.5 0 2.2 2.2 0 0 1-4.5 0A2.2 2.2 0 0 1 3 10.5z" fill="#f3b733"/><rect x="5" y="12" width="14" height="8" fill="#e8d6b0"/><rect x="8" y="14" width="3" height="6" fill="#8b6a45"/>',
  ),
  dock: svg(
    '<path d="M3 15h18l-2.5 4h-13z" fill="#c9a75a"/><path d="M12 15V4" stroke="#8b6a45" stroke-width="1.5"/><path d="M12.5 5l6 8h-6z" fill="#f2ecdc"/><path d="M2 21c2-1 4 1 6 0s4 1 6 0 4 1 6 0" stroke="#3d93b5" stroke-width="1.4" fill="none"/>',
  ),
  quarry: svg(
    '<rect x="3" y="12" width="8" height="7" fill="#eadcb8"/><rect x="11" y="12" width="9" height="7" fill="#d9b37a"/><rect x="6" y="5" width="9" height="7" fill="#d9b37a"/><path d="M3 12h17M11 12v7M6 12V5" stroke="#bfa77c"/>',
  ),
  square: svg(
    '<path d="M7 9h10l-1.5 11h-7z" fill="#a5672f"/><ellipse cx="12" cy="9" rx="5" ry="2" fill="#efe1bc"/><path d="M8 14l8 2M8 17l8-2" stroke="#e2792c" stroke-width="1.2"/><path d="M4 4l4 4M20 4l-4 4" stroke="#5e4630" stroke-width="1.5" stroke-linecap="round"/>',
  ),
  check: svg('<circle cx="12" cy="12" r="9" fill="#3f8f5a"/><path d="M7.5 12.5l3 3 6-6.5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  dot: svg('<circle cx="12" cy="12" r="8" fill="none" stroke="#b59a7a" stroke-width="2.2"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="10" rx="2" fill="#8a7a6a"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="#8a7a6a" stroke-width="2" fill="none"/>'),
  pause: svg('<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>'),
  play: svg('<path d="M7 5l12 7-12 7z" fill="currentColor"/>'),
  gear: svg(
    '<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/>' +
      Array.from({ length: 8 }, (_, i) => `<path d="M12 2.8v3" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" transform="rotate(${i * 45} 12 12)"/>`).join('') +
      '<circle cx="12" cy="12" r="6.3" fill="none" stroke="currentColor" stroke-width="2"/>',
  ),
  info: svg(
    '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1.4" fill="currentColor"/>',
  ),
  speaker: svg(
    '<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  ),
  close: svg('<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
  noworker: svg(
    '<circle cx="12" cy="12" r="10" fill="#e2792c"/><circle cx="12" cy="9" r="2.6" fill="#fff"/><path d="M7.5 17.5a4.5 4.5 0 0 1 9 0" fill="#fff"/><path d="M5 19L19 5" stroke="#7a2a10" stroke-width="2"/>',
  ),
  help: svg(
    '<circle cx="12" cy="12" r="9.5" fill="#2f4f93"/><path d="M9.3 9.4a2.8 2.8 0 1 1 3.9 2.6c-.8.4-1.2 1-1.2 1.8v.6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.3" fill="#fff"/>',
  ),
  star: svg('<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" fill="#e2b23c"/>'),
  map: svg('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" fill="#e9d8ad"/><path d="M9 4v14M15 6v14" stroke="#b5562f" stroke-width="1.2"/><circle cx="12" cy="11" r="2" fill="#c23a3a"/>'),
};

/** The five needs on the Prosperity wheel, each with its own color. */
export const NEED_COLORS = ['#e3b94b', '#3d93b5', '#c99c66', '#e2792c', '#7a5cc2'];

// Buildings that share a picture with a goods icon.
ICONS.brickyard = ICONS.brick;
ICONS.school = ICONS.scribe;
ICONS.papyrus_hut = ICONS.papyrus;

// ── Part 2: goods, buildings and the Griot's Book ──

ICONS.gold = svg(
  '<path d="M4 18l3-6h4l2 6z" fill="#e2b23c"/><path d="M11 18l3-6h4l3 6z" fill="#f0c95a"/><path d="M7.5 12l2.5-5h4l2 5z" fill="#e8c04a"/><path d="M8 9.5l1-1.5" stroke="#fff6c8" stroke-width="1.2" stroke-linecap="round"/>',
);
ICONS.salt = svg('<rect x="4" y="8" width="16" height="10" rx="1" fill="#f3efe6"/><path d="M4 8l3-3h13l-0 3z" fill="#e2ddd0"/><path d="M8 11h3M13 14h4M7 15h2" stroke="#c9c2b2" stroke-width="1.2" stroke-linecap="round"/>');
ICONS.books = svg(
  '<rect x="4" y="5" width="5" height="15" rx="1" fill="#8a3a2a"/><rect x="9.5" y="7" width="5" height="13" rx="1" fill="#3a5f8a"/><rect x="15" y="4" width="5" height="16" rx="1" fill="#c9822b"/><path d="M5.5 8h2M11 10h2M16.5 7h2" stroke="#f1e6c4" stroke-width="1.2"/>',
);
ICONS.book = ICONS.books;
ICONS.copyist = svg(
  '<path d="M3 18l9-3 9 3V7l-9-3-9 3z" fill="#f1e6c4"/><path d="M12 4v14" stroke="#c9a75a" stroke-width="1.4"/><path d="M5.5 9l4-1.2M5.5 12l4-1.2M14.5 7.8l4 1.2M14.5 10.8l4 1.2" stroke="#5e4630" stroke-width="1.1" stroke-linecap="round"/>',
);
ICONS.goldmine = svg(
  '<path d="M6 21V8M16 21V8M5 8h12" stroke="#8b6a45" stroke-width="1.8"/><path d="M11 8v6" stroke="#5e4630" stroke-width="1.2"/><rect x="9.5" y="14" width="3" height="2.5" fill="#b8663a"/><path d="M14 21l3-5 4 5z" fill="#8f897f"/><circle cx="18" cy="19.2" r="1.2" fill="#e2b23c"/>',
);
ICONS.fishers = svg(
  '<path d="M2 16h20l-3 3H5z" fill="#7a5232"/><path d="M6 12c3-3 7-3 10 0-3 3-7 3-10 0z" fill="#b9c2c6"/><path d="M16 12l3-2.5v5z" fill="#b9c2c6"/><circle cx="8.5" cy="11.6" r="0.8" fill="#2b2018"/><path d="M2 21c2-1 4 1 6 0s4 1 6 0 4 1 6 0" stroke="#3d93b5" stroke-width="1.4" fill="none"/>',
);
ICONS.tr_pen = svg('<rect x="4" y="5" width="13" height="15" rx="1" fill="#efe1bc"/><path d="M7 9h6M7 12h5M7 15h6" stroke="#8a6a45" stroke-width="1.2"/><path d="M14 19L21 4" stroke="#c9a25a" stroke-width="2" stroke-linecap="round"/>');
ICONS.tr_hoe = svg('<path d="M5 20L17 5" stroke="#8b6a45" stroke-width="2" stroke-linecap="round"/><path d="M14 6l6-2-1 5z" fill="#6d7178"/>');
ICONS.tr_coin = svg(
  '<circle cx="12" cy="12" r="8.5" fill="#e2b23c"/><circle cx="12" cy="12" r="6.5" fill="none" stroke="#a8781e" stroke-width="1.2"/><circle cx="12" cy="10" r="2.2" fill="#a8781e"/><path d="M8.5 16a3.5 3.5 0 0 1 7 0" fill="#a8781e"/>',
);
ICONS.tr_bird = svg(
  '<rect x="10" y="15" width="4" height="7" fill="#7f786f"/><path d="M7 15c0-4 2-7 5-7l3-3 1 2-2 2c1 2 1 4 0 6z" fill="#8f9a88"/><circle cx="14.2" cy="6.3" r="0.7" fill="#2b2018"/><path d="M8 15l-2 1" stroke="#7f786f" stroke-width="1.4"/>',
);
ICONS.tr_book = ICONS.copyist;
ICONS.tr_door = svg(
  '<rect x="5" y="3" width="14" height="18" rx="1" fill="#8b6a45"/><rect x="5" y="3" width="14" height="18" rx="1" fill="none" stroke="#5e4630" stroke-width="1.2"/>' +
    [7.5, 11, 14.5].map((y) => [8, 11, 14, 17].map((x) => `<path d="M${x - 0.9} ${y + 2}v-1.6a0.9 0.9 0 0 1 1.8 0V${y + 2}z M${x} ${y - 0.4}m-0.6 0a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0-1.2 0" fill="#5e4630"/>`).join('')).join(''),
);
const BEAD_COLORS = ['#c8372d', '#2f6fb0', '#e2b23c', '#3f8f5a', '#f3efe6', '#2f2a26'];
ICONS.beads = svg(
  '<path d="M3 9c4 6 14 6 18 0" stroke="#8b6a45" stroke-width="0.8" fill="none"/>' +
    [3.5, 6.2, 9, 12, 15, 17.8, 20.5].map((x, i) => `<circle cx="${x}" cy="${9 + Math.sin((x - 3) / 17.5 * Math.PI) * 4.5}" r="1.6" fill="${BEAD_COLORS[i % 6]}"/>`).join(''),
);
ICONS.beadwork = svg(
  '<path d="M3 20a9 10 0 0 1 18 0z" fill="#c9a25a"/><rect x="10.3" y="15.5" width="3.4" height="4.5" fill="#3a281c"/>' +
    [0, 1, 2, 3].map((i) => `<path d="M${5 + i * 1.5} 3v7" stroke="${BEAD_COLORS[i]}" stroke-width="1.4" stroke-dasharray="1.4 0.6"/>`).join(''),
);
ICONS.tr_beads = svg(
  '<rect x="5" y="3" width="14" height="18" rx="2" fill="#f3efe6"/>' +
    [0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${6.5 + c * 2.9}" y="${4.5 + r * 3.2}" width="2.2" height="2.2" rx="1.1" fill="${BEAD_COLORS[(r + c) % 4]}"/>`).join('')).join(''),
);
ICONS.tr_collar = svg(
  '<circle cx="12" cy="12" r="9" fill="none" stroke="#c8372d" stroke-width="2.2"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#2f6fb0" stroke-width="1.8"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="#e2b23c" stroke-width="1.6"/><path d="M9 3.5l3 3 3-3" stroke="#f3efe6" stroke-width="1.4" fill="none"/>',
);
