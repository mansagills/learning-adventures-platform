import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '../kit/ui/kit.css';
import '../games/story-island/si.css';
import * as THREE from 'three';
import { LIGHTING, LowpolyRenderer } from '../kit/render/lowpolyRenderer';
import { h } from '../kit/ui/dom';
import { ModelBuilder } from '../kit/world/lowpoly/shapes';
import { CAST } from '../games/story-island/content';
import { openDesk } from '../games/story-island/desk';
import { gully, mele, nana, player, tomas } from '../games/story-island/models';
import { freshSave, type Stage } from '../games/story-island/progress';
import { startTestArea, type TestArea } from '../games/story-island/play';

/**
 * The Story Island test area and look preview (not shipped; open with
 * `npx vite` at /lookdev/island/):
 *   #play          the Welcome Dock, carrying on from the browser save
 *   #play-new      start day 1 over (pick a name, a look and the island's name)
 *   #play-recipe   start at Tomas's recipe card (the sign done)
 *   #play-note     start at the thank-you note
 *   #play-circle   start at the evening Story Circle
 *   #desk-sign, #desk-recipe, #desk-note   the Writing Desk on its own
 *   #cast          the cast
 * Add -low for the low-detail mode, -l1 or -l3 for the easiest or hardest level on the desk pages.
 */

const PAGES: Array<[string, string]> = [
  ['play', 'Play (carry on)'],
  ['play-new', 'Start day 1 over'],
  ['play-recipe', 'Jump to the recipe card'],
  ['play-note', 'Jump to the thank-you note'],
  ['play-circle', 'Jump to the Story Circle'],
  ['desk-sign', 'Writing Desk: dock sign'],
  ['desk-recipe', 'Writing Desk: recipe card'],
  ['desk-note', 'Writing Desk: thank-you note'],
  ['cast', 'The cast'],
];

declare global {
  interface Window {
    __island?: { view: string; area?: TestArea; ready: boolean };
  }
}

window.addEventListener('hashchange', () => location.reload());
const token = location.hash.slice(1) || 'play';
const parts = token.split('-');
const view = parts[0];
const flags = new Set(parts.slice(1));
const app = document.getElementById('app')!;
window.__island = { view, ready: false };

function nav(host: HTMLElement): void {
  const box = h('nav', { class: 'si-nav panel', 'aria-label': 'Test area pages', hidden: true });
  for (const [id, label] of PAGES) {
    const a = h('a', { href: `#${id}` }, label);
    if (id === token) a.setAttribute('aria-current', 'page');
    box.append(a);
  }
  const toggle = h('button', {
    class: 'btn small si-nav-toggle',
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
  const stage = h('div', { class: 'si-stage' });
  const ui = h('div', { class: 'si-ui' });
  app.append(stage, ui);
  const lp = new LowpolyRenderer(stage, { lighting: LIGHTING.day, view: { target: new THREE.Vector3(0, 0.7, 0), distance: 11, yaw: 0, pitch: 14 }, bounds: 6, minDistance: 4, maxDistance: 30, shadowSize: 12 });
  lp.scene.add(new ModelBuilder().cyl(0xf0dcae, 6, 6.3, 0.3, 32, { y: -0.3 }).build());
  const cast: Array<[string, THREE.Object3D]> = [
    ['You', player(freshSave().look).group],
    [CAST.nana.name, nana().group],
    [CAST.gully.name, gully().group],
    [CAST.tomas.name, tomas().group],
    [CAST.mele.name, mele().group],
  ];
  const tags: Array<{ el: HTMLElement; at: THREE.Vector3 }> = [];
  cast.forEach(([label, obj], i) => {
    obj.position.set(-4 + i * 2, 0, 1);
    lp.scene.add(obj);
    const el = h('div', { class: 'si-tag', text: label });
    ui.append(el);
    tags.push({ el, at: obj.position.clone().add(new THREE.Vector3(0, -0.1, 0.5)) });
  });
  lp.onFrame(() => {
    for (const tg of tags) {
      const p = lp.toScreen(tg.at);
      tg.el.style.left = `${p.x}px`;
      tg.el.style.top = `${p.y}px`;
    }
  });
  lp.start();
  nav(ui);
  window.__island!.ready = true;
}

async function showDesk(): Promise<void> {
  const ui = h('div', { class: 'si-ui', style: 'background:#2f6f87' });
  app.append(ui);
  nav(ui);
  const id = flags.has('recipe') ? 'recipe' : flags.has('note') ? 'note' : 'sign';
  const level = flags.has('l1') ? 1 : flags.has('l3') ? 3 : 2;
  window.__island!.ready = true;
  for (;;) {
    const res = await openDesk(ui, id, { level, name: 'Ari', island: 'Maple Cove', showModel: true });
    const card = h('div', { class: 'panel si-card-modal', style: 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:16px' }, h('p', { text: res ? `Delivered (${res.rating} stars):` : 'Closed without delivering.' }), ...(res?.lines ?? []).map((l) => h('p', { text: l })));
    const again = h('button', { class: 'btn primary', type: 'button', text: 'Open the desk again' });
    card.append(again);
    ui.append(card);
    await new Promise<void>((r) => again.addEventListener('click', () => r(), { once: true }));
    card.remove();
  }
}

const JUMPS: Record<string, Stage> = { recipe: 'meetTomas', note: 'writeNote', circle: 'circle' };

if (view === 'cast') showCast();
else if (view === 'desk') void showDesk();
else {
  const jump = [...flags].map((f) => JUMPS[f]).find(Boolean);
  const area = startTestArea(app, { low: flags.has('low'), quick: flags.has('quick'), fresh: flags.has('new'), jump });
  nav(app.querySelector('.si-ui') as HTMLElement);
  window.__island.area = area;
  const wait = () => (area.ready ? (window.__island!.ready = true) : requestAnimationFrame(wait));
  wait();
}
