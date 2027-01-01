import { cardArt, INTENT_ICON } from './cardArt';
import type { CardDef, CardIcon, Intent, LegendId } from './cards';
import { LEGENDS, legend, SOURCES } from './roster';
import type { SpriteSheet } from './sorc/frames';
import { spriteUrl } from './spriteFighter';

/**
 * The screens around a match, drawn into the overlay panel: the title card,
 * the Legend pickers and the Legend's Notebook.
 */

function el(tag: string, cls: string, html = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

function button(label: string, onClick: () => void, cls = ''): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  if (cls) b.className = cls;
  b.addEventListener('click', onClick);
  return b;
}

/** A card as it looks in the hand. */
export function cardElement(c: CardDef): HTMLButtonElement {
  const l = legend(c.legend);
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `bib-card type-${c.type}${c.base ? ' refined' : ''}`;
  b.innerHTML = `<div class="bib-cost">${c.cost}</div><div class="bib-art">${cardArt(c.base ?? c.id, c.icon, l.glow, l.cardBg)}</div><div class="bib-cname">${c.name}</div><div class="bib-ctext">${c.text}</div><div class="bib-year">${c.year}</div>`;
  b.setAttribute('aria-label', `${c.name}, costs ${c.cost} Spark. ${c.text}`);
  return b;
}

/** The picture on a villain's move card, picked from the move's effect. */
const FOE_ICON: Record<string, CardIcon> = {
  orbs: 'atom', clockHit: 'clock', dome: 'shieldIcon', scroll: 'scroll', eclipse: 'star', stars: 'star', morse: 'telegraph', train: 'train', bolt: 'bolt', wave: 'wave', flash: 'atom', jiggle: 'gear', bend: 'orbit', grid: 'compass', graph: 'pencil', beam: 'rocket', sparkle: 'star', glow: 'flask',
};

/** A villain's move as a card, in the same frame as the Legends' cards. */
export function foeCardElement(i: Intent, glow: string, owner: string): HTMLButtonElement {
  const type = i.kind === 'shield' || i.kind === 'dodge' || i.kind === 'heal' ? 'guard' : i.kind === 'device' ? 'idea' : 'strike';
  const text = i.text.replace(/^Will (\w)/, (_m, c: string) => c.toUpperCase());
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `bib-card type-${type} foe`;
  b.innerHTML = `<div class="bib-art">${cardArt(i.id, FOE_ICON[i.fx ?? ''] ?? 'bolt', glow, '#2a1f33')}</div><div class="bib-cname">${i.name}</div><div class="bib-ctext">${text}</div><div class="bib-year">${owner}</div>`;
  b.setAttribute('aria-label', `${owner} plays ${i.name}. ${text}`);
  return b;
}

/** A card with its true story and source under it, for the Notebook. */
export function cardFigure(c: CardDef): HTMLElement {
  const fig = el('figure', 'bib-cardfig');
  const shown = cardElement(c);
  shown.tabIndex = -1;
  shown.setAttribute('aria-hidden', 'true');
  fig.append(shown);
  const host = new URL(c.source).hostname.replace(/^www\./, '');
  fig.append(el('figcaption', '', `<b>${c.year}.</b> ${c.fact} <a href="${c.source}" target="_blank" rel="noopener">${host}</a>`));
  return fig;
}

/** A Legend's first idle frame, cropped to head and shoulders' worth of body and turned to face right. */
export function legendPortrait(id: LegendId, cls = 'bib-portrait'): HTMLElement {
  const l = legend(id);
  return spritePortrait(l.sprites, l.glow, cls);
}

/** Any fighter's first idle frame, cropped the same way (villains keep facing left). */
export function spritePortrait(sh: SpriteSheet, glow: string, cls = 'bib-portrait', o: { faceRight?: boolean; full?: boolean } = {}): HTMLElement {
  const l = { glow };
  const faceRight = o.faceRight ?? true;
  const [w, h] = sh.size;
  const [ax, ay] = sh.anchor;
  // Head and shoulders, or (full) the whole body with room for wings and tails.
  const top = ay - sh.height - (o.full ? 30 : 16);
  const vw = o.full ? Math.max(520, sh.height * 1.5) : 360;
  const vh = o.full ? sh.height + 60 : sh.height * 0.82;
  const flip = faceRight && (sh.faces ?? 1) === -1 ? `transform="translate(${2 * ax},0) scale(-1,1)"` : '';
  const box = el('div', cls);
  box.style.setProperty('--legend', l.glow);
  box.innerHTML = `<svg viewBox="${ax - vw / 2} ${top} ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g ${flip}><image href="${spriteUrl(sh.clips.idle[0].file)}" x="0" y="0" width="${w}" height="${h}"/></g></svg>`;
  return box;
}

export function titlePanel(on: { choose: () => void; quick: () => void; notebook: () => void; run?: () => void; resume?: () => void; story?: () => void; storyLabel?: string }): HTMLElement {
  const panel = el('div', 'bib-panel bib-intro');
  panel.innerHTML = on.story
    ? `<h2>Big Idea Brawl</h2>
    <p class="bib-intro-sub">The Collector has stolen six Legends of science and invention. Win them back!</p>
    <p>Play a Legend’s cards: every card is something they really did. Watch the icon over your opponent to see their next move, and guard before the big ones.</p>`
    : `<h2>Big Idea Brawl</h2>
    <p class="bib-intro-sub">Six Legends of science and invention, one friendly fight in the Hall of Big Ideas.</p>
    <p>Pick a Legend and play their cards: every card is something they really did. Watch the icon over your opponent to see their next move, and guard before the big ones.</p>`;
  panel.innerHTML += `
    <ul><li><b>Spark:</b> you get 3 each turn to play cards.</li><li><b>Shield:</b> blocks damage until your next turn.</li><li><b>Big Ideas</b> stay in play and work at the end of every turn.</li><li><b>Tap a card</b> to read its true story, tap again to play it.</li></ul>`;
  const row = el('div', 'bib-buttons');
  if (on.story) {
    row.append(button(on.storyLabel ?? 'Story: the Collector', on.story), button('Training Room', on.choose, 'alt'), button('Legend’s Notebook', on.notebook, 'alt'));
    panel.append(row);
    return panel;
  }
  if (on.resume) row.append(button('Continue your run', on.resume));
  if (on.run) row.append(button('Start a run', on.run, on.resume ? 'alt' : ''));
  row.append(button(on.run ? 'One match' : 'Choose your Legends', on.choose, on.run ? 'alt' : ''), button('Quick match: Tesla vs Einstein', on.quick, 'alt'), button('Legend’s Notebook', on.notebook, 'alt'));
  panel.append(row);
  return panel;
}

export function selectPanel(o: {
  heading: string;
  sub: string;
  exclude: LegendId | null;
  pick: (id: LegendId) => void;
  back: () => void;
  notebook: (id: LegendId) => void;
}): HTMLElement {
  const panel = el('div', 'bib-panel bib-select');
  panel.append(el('h2', '', o.heading), el('p', 'bib-select-sub', o.sub));
  const grid = el('div', 'bib-tiles');
  for (const l of LEGENDS) {
    if (l.id === o.exclude) continue;
    const tile = el('div', 'bib-tile');
    tile.style.setProperty('--legend', l.glow);
    const pick = button('', () => o.pick(l.id), 'bib-tile-pick');
    pick.dataset.legend = l.id;
    pick.setAttribute('aria-label', `${l.name}, ${l.role}. ${l.style}`);
    pick.append(legendPortrait(l.id), el('span', 'bib-tile-name', l.name), el('span', 'bib-tile-years', l.years), el('span', 'bib-tile-role', l.role), el('span', 'bib-tile-style', l.style));
    const nb = button('Notebook', () => o.notebook(l.id), 'bib-tile-nb');
    nb.setAttribute('aria-label', `Read ${l.name}'s page in the Legend's Notebook`);
    tile.append(pick, nb);
    grid.append(tile);
  }
  panel.append(grid);
  const row = el('div', 'bib-buttons');
  row.append(button('Back', o.back, 'alt'));
  panel.append(row);
  return panel;
}

export function notebookPanel(id: LegendId, open: (id: LegendId) => void, back: () => void): HTMLElement {
  const l = legend(id);
  const panel = el('div', 'bib-panel bib-notebook');
  panel.style.setProperty('--legend', l.glow);
  const tabs = el('div', 'bib-tabs');
  tabs.setAttribute('role', 'tablist');
  for (const other of LEGENDS) {
    const t = button(other.short, () => open(other.id), other.id === id ? 'on' : '');
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-selected', String(other.id === id));
    t.dataset.legend = other.id;
    tabs.append(t);
  }
  panel.append(el('p', 'bib-nb-label', 'Legend’s Notebook'), tabs);
  const top = el('div', 'bib-nb-top');
  const text = el('div', 'bib-nb-text');
  text.append(el('h2', '', l.name), el('p', 'bib-nb-sub', `${l.years}. ${l.role}.`));
  for (const p of l.notebook.life) text.append(el('p', '', p));
  text.append(el('h3', '', 'The hard parts'), el('p', '', l.notebook.hard));
  top.append(legendPortrait(id, 'bib-portrait big'), text);
  panel.append(top);
  panel.append(el('h3', '', `${l.short}’s cards`), el('p', 'bib-nb-note', `${l.style} Every card is one true thing, with the page it was checked against.`));
  const cards = el('div', 'bib-nb-cards');
  for (const c of Object.values(l.cards)) cards.append(cardFigure(c));
  panel.append(cards);
  panel.append(el('h3', '', `When ${l.short} is your opponent`));
  const moves = el('ul', 'bib-nb-moves');
  for (const i of l.intents) moves.append(el('li', '', `<span class="bib-nb-icon">${INTENT_ICON[i.kind] ?? INTENT_ICON.attack}</span><span><b>${i.name}.</b> ${i.text}</span>`));
  panel.append(moves);
  panel.append(el('h3', '', 'Sources'));
  const src = el('ul', 'bib-nb-sources');
  for (const s of l.notebook.sources) src.append(el('li', '', `<a href="${SOURCES[s].url}" target="_blank" rel="noopener">${SOURCES[s].label}</a>`));
  panel.append(src);
  const row = el('div', 'bib-buttons');
  row.append(button('Back', back));
  panel.append(row);
  return panel;
}
