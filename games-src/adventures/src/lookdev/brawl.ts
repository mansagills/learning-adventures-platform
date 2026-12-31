import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '../games/big-idea-brawl/brawl.css';
import { INTENT_ICON } from '../games/big-idea-brawl/cardArt';
import { einsteinRig } from '../games/big-idea-brawl/legends/einstein';
import { teslaRig } from '../games/big-idea-brawl/legends/tesla';
import { POSES, type PoseName } from '../games/big-idea-brawl/poses';
import { renderPose, translate } from '../games/big-idea-brawl/rig';
import { LEGENDS } from '../games/big-idea-brawl/roster';
import { BrawlMatch, cardElement } from '../games/big-idea-brawl/stage';

/**
 * Sprite test for Big Idea Brawl (not shipped; open with `npx vite` at
 * /lookdev/brawl/):
 *   #sorc   the test match with fighters made in Sorceress (video frames)
 *   #play   the test match with the code-drawn puppets
 *   #cast   both fighters in every pose
 *   #cards  every Legend's cards and moves, with their true stories
 */

const PAGES: Array<[string, string]> = [
  ['sorc', 'Match: Sorceress art'],
  ['play', 'Match: code art'],
  ['cast', 'Fighters and poses'],
  ['cards', 'Cards and their true stories'],
];

window.addEventListener('hashchange', () => location.reload());
const view = location.hash.slice(1) || 'sorc';
const app = document.getElementById('app')!;

const style = document.createElement('style');
style.textContent = `
  body { margin: 0; background: #1a1522; color: #f6eedb; font-family: 'Atkinson Hyperlegible', sans-serif; }
  .ld-nav { position: fixed; right: 12px; top: 12px; z-index: 50; display: flex; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
  .ld-nav a { padding: 6px 12px; border: 2px solid #1f1a24; border-radius: 8px; background: #f3ead6; color: #1f1a24; text-decoration: none; font-weight: 700; font-size: 14px; }
  .ld-nav a.on { background: #ffd98a; }
  .ld-page { padding: 64px 24px 40px; max-width: 1500px; margin: 0 auto; }
  .ld-page h1 { font-family: 'Fredoka', sans-serif; margin: 0 0 8px; }
  .ld-page p { max-width: 70ch; line-height: 1.45; }
  .ld-poses { background: #efe6d2; border: 4px solid #1f1a24; border-radius: 14px; overflow-x: auto; margin: 12px 0 28px; }
  .ld-poses svg { display: block; height: 420px; width: auto; }
  .ld-cards { display: flex; flex-wrap: wrap; gap: 34px 28px; margin: 24px 0; }
  .ld-cardcell { width: 260px; }
  .ld-cardcell .bib-card { position: relative; left: auto; bottom: auto; margin: 14px 0 10px 14px; transform: none !important; cursor: default; }
  .ld-cardcell small { display: block; line-height: 1.4; font-size: 14px; opacity: 0.9; }
  .ld-cardcell a { color: #9fd8f0; }
  .ld-intent { display: flex; gap: 10px; align-items: flex-start; width: 340px; background: #2a2234; border: 3px solid #1f1a24; border-radius: 12px; padding: 10px; }
  .ld-intent svg { width: 44px; height: 44px; flex: none; }
`;
document.head.append(style);

const nav = document.createElement('nav');
nav.className = 'ld-nav';
for (const [id, label] of PAGES) {
  const a = document.createElement('a');
  a.href = `#${id}`;
  a.textContent = label;
  if (id === view) a.className = 'on';
  nav.append(a);
}

function posesStrip(rig: typeof teslaRig): string {
  const names = Object.keys(POSES) as PoseName[];
  const w = 280 * names.length;
  const body = names
    .map((n, i) => {
      const x = 140 + i * 280;
      return `<ellipse cx="${x}" cy="642" rx="100" ry="13" fill="#000" opacity="0.18"/>${renderPose(rig, POSES[n], translate(x, 640))}<text x="${x}" y="690" font-size="24" text-anchor="middle" font-family="Atkinson Hyperlegible, sans-serif" fill="#1f1a24">${n}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${w} 710" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Every pose">${body}</svg>`;
}

if (view === 'cast') {
  const page = document.createElement('div');
  page.className = 'ld-page';
  page.innerHTML = `<h1>Fighters and poses</h1>
    <p>Each fighter is a puppet of about 15 drawn parts (head, torso, arms, legs, props). Code poses the parts; the same poses work for every Legend. Scroll sideways to see them all.</p>
    <h2>Nikola Tesla</h2><div class="ld-poses">${posesStrip(teslaRig)}</div>
    <h2>Albert Einstein</h2><div class="ld-poses">${posesStrip(einsteinRig)}</div>`;
  app.append(page);
} else if (view === 'cards') {
  const page = document.createElement('div');
  page.className = 'ld-page';
  page.innerHTML = `<h1>Cards and their true stories</h1><p>Every card is one real contribution. The year stamp and the fact line come with it; the link is where the fact was checked. The same pages open in the game as the Legend's Notebook.</p>`;
  for (const l of LEGENDS) {
    const h = document.createElement('h2');
    h.textContent = `${l.name} (${l.years})`;
    page.append(h);
    const grid = document.createElement('div');
    grid.className = 'ld-cards';
    for (const c of Object.values(l.cards)) {
      const cell = document.createElement('div');
      cell.className = 'ld-cardcell';
      cell.append(cardElement(c));
      const note = document.createElement('small');
      note.innerHTML = `${c.fact} <a href="${c.source}" target="_blank" rel="noopener">Source</a>`;
      cell.append(note);
      grid.append(cell);
    }
    page.append(grid);
    const moves = document.createElement('div');
    moves.className = 'ld-cards';
    for (const i of l.intents) {
      const cell = document.createElement('div');
      cell.className = 'ld-intent';
      cell.innerHTML = `${INTENT_ICON[i.kind]}<div><b>${i.name}</b> (${i.year})<br><small>${i.text}</small><br><small>${i.fact}</small></div>`;
      moves.append(cell);
    }
    page.append(moves);
  }
  app.append(page);
} else {
  new BrawlMatch(app, { art: view === 'play' ? 'puppet' : 'sorceress' });
}
document.body.append(nav);
