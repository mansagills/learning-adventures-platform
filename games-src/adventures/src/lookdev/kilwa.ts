import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '../kit/ui/kit.css';
import '../games/lost-city-quest/lcq.css';
import * as THREE from 'three';
import { LIGHTING, LowpolyRenderer } from '../kit/render/lowpolyRenderer';
import { h } from '../kit/ui/dom';
import { ModelBuilder } from '../kit/world/lowpoly/shapes';
import { CAST } from '../games/lost-city-quest/content';
import { amani, DEFAULT_LOOK, dhow, explorer, kasa, mason, townsfolk, zawadi, battuta, mwana } from '../games/lost-city-quest/models';
import { startTestArea, type TestArea } from '../games/lost-city-quest/play';

/**
 * The Lost City Quest look preview (not shipped; open with
 * `npx vite --port 5179` at /lookdev/kilwa/). The real game is at
 * /lost-city-quest/, with its title screen and saving.
 *   #play          half 1 from the start: make your explorer, the beach, the mosque, the town and the palace
 *   #play-mosque   start at the mosque with the beach done
 *   #play-1331     start at the mosque in 1331
 *   #play-town     start in the old town with the trowel
 *   #play-market   start in the market square, ready for the Story Lens
 *   #play-palace   start on the palace road, at the thicket
 *   #play-palace-1331  start inside the palace in 1331
 *   #play-harbor   start at the harbor, ready for its clues
 *   #play-songo    start on Songo Mnara, just off the boat
 *   #play-finale   start at the harbor, ready to meet Ibn Battuta
 *   #cast          the cast
 * Flags: -low is the low-detail mode, -quick skips the explorer card and the opening talk.
 */

const PAGES: Array<[string, string]> = [
  ['play', 'Test area from the start'],
  ['play-mosque', 'Start at the Great Mosque'],
  ['play-1331', 'The mosque in 1331'],
  ['play-town', 'Start in the old town'],
  ['play-market', 'Start in the market'],
  ['play-palace', 'Start on the palace road'],
  ['play-palace-1331', 'The palace in 1331'],
  ['play-harbor', 'Start at the harbor'],
  ['play-songo', 'Start on Songo Mnara'],
  ['play-finale', 'Start for the finale'],
  ['cast', 'The cast'],
];

declare global {
  interface Window {
    __kilwa?: { view: string; area?: TestArea; ready: boolean };
  }
}

window.addEventListener('hashchange', () => location.reload());
const token = location.hash.slice(1) || 'play';
const parts = token.split('-');
const view = parts[0];
const flags = new Set(parts.slice(1));
const app = document.getElementById('app')!;
window.__kilwa = { view, ready: false };

function nav(host: HTMLElement): void {
  const box = h('nav', { class: 'lcq-nav panel', 'aria-label': 'Test area pages', hidden: true });
  for (const [id, label] of PAGES) {
    const a = h('a', { href: `#${id}` }, label);
    if (id === token) a.setAttribute('aria-current', 'page');
    box.append(a);
  }
  const toggle = h('button', {
    class: 'btn small lcq-nav-toggle',
    type: 'button',
    text: 'Pages',
    onclick: () => {
      box.hidden = !box.hidden;
      toggle.hidden = !box.hidden;
    },
  });
  box.addEventListener('click', () => {
    box.hidden = true;
    toggle.hidden = false;
  });
  host.append(toggle, box);
}

function showCast(): void {
  const stage = h('div', { class: 'lcq-stage' });
  const ui = h('div', { class: 'lcq-ui' });
  app.append(stage, ui);
  const lp = new LowpolyRenderer(stage, { lighting: LIGHTING.day, view: { target: new THREE.Vector3(0, 0.7, 0), distance: 13, yaw: 0, pitch: 14 }, bounds: 6, minDistance: 5, maxDistance: 30, shadowSize: 12 });
  lp.scene.add(new ModelBuilder().cyl(0xead7ad, 7.5, 7.8, 0.3, 32, { y: -0.3 }).build());
  const cast: Array<[string, THREE.Object3D]> = [
    ['You (the explorer)', explorer(DEFAULT_LOOK).group],
    [CAST.zawadi.name, zawadi().group],
    [CAST.amani.name, amani().group],
    [CAST.mason.name, mason().group],
    ['Town in 1331', townsfolk(0).group],
    ['Town in 1331', townsfolk(1).group],
    [CAST.mwana.name, mwana().group],
    [CAST.battuta.name, battuta().group],
  ];
  const tags: Array<{ el: HTMLElement; at: THREE.Vector3 }> = [];
  cast.forEach(([label, obj], i) => {
    obj.position.set(-6.3 + i * 1.8, 0, 1.2);
    lp.scene.add(obj);
    const el = h('div', { class: 'lcq-tag', text: label });
    ui.append(el);
    tags.push({ el, at: obj.position.clone().add(new THREE.Vector3(0, -0.1, 0.5)) });
  });
  const t = kasa();
  t.group.position.set(3.5, 0.2, 4);
  t.group.rotation.y = -0.6;
  lp.scene.add(t.group);
  const el = h('div', { class: 'lcq-tag', text: CAST.kasa.name });
  ui.append(el);
  tags.push({ el, at: new THREE.Vector3(3.5, 0, 4.8) });
  const boat = dhow(0.6);
  boat.position.set(-3.5, 0, -3.5);
  boat.rotation.y = 1.2;
  lp.scene.add(boat);
  lp.onFrame(() => {
    for (const tg of tags) {
      const p = lp.toScreen(tg.at);
      tg.el.style.left = `${p.x}px`;
      tg.el.style.top = `${p.y}px`;
    }
  });
  lp.start();
  nav(ui);
  window.__kilwa!.ready = true;
}

if (view === 'cast') showCast();
else {
  const startAt = flags.has('finale') ? 'finale' : flags.has('songo') ? 'songo' : flags.has('harbor') ? 'harbor' : flags.has('palace') ? 'palace' : flags.has('market') ? 'market' : flags.has('town') ? 'town' : flags.has('mosque') || flags.has('1331') ? 'mosque' : 'beach';
  const area = startTestArea(app, {
    low: flags.has('low'),
    quick: flags.has('quick'),
    startAt,
    past: flags.has('1331'),
  });
  nav(app.querySelector('.lcq-ui') as HTMLElement);
  window.__kilwa.area = area;
  const wait = () => (area.ready ? (window.__kilwa!.ready = true) : requestAnimationFrame(wait));
  wait();
}
