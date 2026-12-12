import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/pixelify-sans/500.css';
import '@fontsource/pixelify-sans/600.css';
import '../kit/ui/kit.css';
import '../games/word-battler/wb.css';
import './words.css';
import type { PixelBuffer } from '../kit/art/pixel';
import { audio } from '../kit/systems/audio';
import { h } from '../kit/ui/dom';
import { Talk, type Speaker } from '../kit/ui/talk';
import { paintHero, paintPortrait16, type Look16, type Mood } from '../kit/worlds/hero16';
import { AMARA_NWOSU, COLLECTOR, JOAQUIN_HERRERA, MEI_ZHOU, paintInkEgg, paintMeadowBackdrop, paintQuill, quillPortrait, RAVI_KAPOOR, ROOK, SELA_MATAELE } from '../kit/worlds/storybook/art';
import { creatureShadow, paintCreature, type CreatureFrame } from '../kit/worlds/storybook/creatures';
import { BattleScreen, wordCard } from '../games/word-battler/battle';
import { CREATURES, HOME_NAME, RARITY } from '../games/word-battler/creatures';
import { wordsOf, type Level } from '../games/word-battler/rules';

/**
 * Look preview for the Word Battler (not shipped; open with
 * `npx vite --port 5179` at /lookdev/words/):
 *   #play            a test battle in the Meadow Margins: Inkpip and Nookbun
 *                    against a wild Mossnib, then befriending it
 *   #play-evening    the same at lantern time
 *   #cast            the people, Quill, the ink egg and the six creatures
 *   #meadow          the battle scene, still
 *   #meadow-evening  the same at lantern time
 */

const PAGES: Array<[string, string]> = [
  ['play', 'Test battle'],
  ['play-evening', 'Test battle at lantern time'],
  ['cast', 'The cast and the creatures'],
  ['meadow', 'The meadow by day'],
  ['meadow-evening', 'The meadow at lantern time'],
];

window.addEventListener('hashchange', () => location.reload());
const token = location.hash.slice(1) || 'play';
const [view, ...flags] = token.split('-');
const time = flags.includes('evening') ? 'evening' : 'day';
const app = document.getElementById('app')!;
document.body.classList.add('wd-body');

function url(b: PixelBuffer, scale: number): string {
  return b.toDataURL(scale);
}

function img(b: PixelBuffer, scale: number, alt: string): HTMLImageElement {
  const i = h('img', { src: url(b, scale), alt, width: b.w * scale, height: b.h * scale, class: 'wd-px' });
  return i;
}

function nav(): HTMLElement {
  const box = h('nav', { class: 'wd-nav', 'aria-label': 'Look preview pages' }, h('span', { class: 'wd-nav-lbl', text: 'Look preview' }));
  for (const [id, label] of PAGES) {
    const a = h('a', { href: `#${id}`, text: label });
    if (id === token) a.setAttribute('aria-current', 'page');
    box.append(a);
  }
  return box;
}

function header(title: string, about: string, extra?: HTMLElement): HTMLElement {
  return h('header', { class: 'wd-head' }, h('div', {}, h('h1', { text: title }), h('p', { text: about })), extra ?? '', nav());
}

const MOOD: Record<string, Mood> = { neutral: 'neutral', smile: 'smile', curious: 'curious', proud: 'smile', thinking: 'thinking' };

function person(l: Look16, name: string, role: string, voice: number): Speaker {
  const cache = new Map<string, string>();
  return {
    name,
    role,
    voice,
    portrait(e) {
      const m = MOOD[e] ?? 'smile';
      if (!cache.has(m)) cache.set(m, paintPortrait16(l, m).toDataURL(2));
      return cache.get(m)!;
    },
  };
}

const AMARA = person(AMARA_NWOSU, 'Keeper Amara', 'Keeper of the Word Book', 210);
const QUILL: Speaker = {
  name: 'Quill',
  role: 'Your ink sprite helper',
  voice: 520,
  portrait: (e) => quillPortrait(e === 'smile' || e === 'proud').toDataURL(2),
};

// ------------------------------------------------------------------ the test battle

async function showPlay(): Promise<void> {
  let level: Level | undefined;
  const levelBox = h('div', { class: 'wd-level', role: 'group', 'aria-label': 'Question level for this preview' }, h('span', { text: 'Question level:' }));
  const opts: Array<[string, Level | undefined]> = [
    ['Auto', undefined],
    ['1', 1],
    ['2', 2],
    ['3', 3],
  ];
  const restart = h('button', { class: 'wd-chip', type: 'button', text: 'Restart' });
  for (const [label, lv] of opts) {
    const b = h('button', { class: 'wd-chip', type: 'button', text: label, 'aria-pressed': String(lv === level) });
    b.addEventListener('click', () => {
      level = lv;
      levelBox.querySelectorAll('button[aria-pressed]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', 'true');
      start(false);
    });
    levelBox.append(b);
  }
  levelBox.append(restart);
  restart.addEventListener('click', () => start(false));
  app.append(
    header('Word Battler: test battle', 'Inkpip and Nookbun meet a wild Mossnib in the Meadow Margins. Win the battle with your words, then learn its bond words to make friends. Number keys pick answers.', levelBox),
  );
  const host = h('main', { class: 'wd-play' });
  app.append(host);
  let screen: BattleScreen | null = null;
  let run = 0;

  async function start(intro: boolean): Promise<void> {
    const me = ++run;
    screen?.destroy();
    host.replaceChildren();
    screen = new BattleScreen(host, { team: ['inkpip', 'nookbun'], foe: 'mossnib', level, time });
    if (intro) {
      const talk = new Talk(screen.root);
      await talk.say(AMARA, ['Welcome to the Meadow Margins! Wild word creatures live in the tall grass here.', 'A creature that likes your words wants to be friends. Show it what your words can do!'], 'smile');
      if (me !== run) return;
      await talk.say(QUILL, ['I can help! Press "Ask Quill" if a word is tricky. A hint makes your attack softer, but that is OK.'], 'smile');
      talk.end();
      if (me !== run) return;
    }
    const end = await screen.run();
    if (me !== run || !screen) return;
    const again = h('button', { class: 'wb-btn next', type: 'button', text: 'Play again' });
    again.addEventListener('click', () => start(false));
    screen.panel.append(again);
    window.__words = { ...window.__words!, ended: end };
  }

  document.addEventListener(
    'pointerdown',
    () => {
      audio.unlock();
    },
    { once: true },
  );
  window.__words = { view, ready: true, ended: null };
  void start(true);
}

// ------------------------------------------------------------------ the cast

function showCast(): void {
  app.append(header('Word Battler: the cast', 'The people of Inkwell Camp, Quill the ink sprite, the ink egg, and the first six word creatures with their four words each. The first three words are the bond words.'));
  const main = h('main', { class: 'wd-cast' });
  app.append(main);

  const people: Array<[Look16, string, string]> = [
    [AMARA_NWOSU, 'Keeper Amara Nwosu', 'Keeper of the Word Book (host)'],
    [ROOK, 'Rook', 'A friendly rival who collects creatures too'],
    [RAVI_KAPOOR, 'Ravi Kapoor', 'Guide in the Meadow Margins'],
    [MEI_ZHOU, 'Mei Zhou', 'Guide in Whisper Woods'],
    [JOAQUIN_HERRERA, 'Joaquín Herrera', 'Guide at Inkwell Lake'],
    [SELA_MATAELE, 'Dr. Sela Mataele', 'Librarian of the Crystal Library'],
    [COLLECTOR, 'You', 'The new collector'],
  ];
  const row = h('section', { class: 'wd-row' }, h('h2', { text: 'The people' }));
  const grid = h('div', { class: 'wd-grid' });
  for (const [l, name, role] of people) {
    const fig = h('figure', { class: 'wd-person' });
    const sprites = h('div', { class: 'wd-sprites' });
    for (const d of ['down', 'right', 'up'] as const) sprites.append(img(paintHero(l, 1.5, d), 2, `${name} facing ${d}`));
    fig.append(img(paintPortrait16(l, 'smile'), 1, `${name}'s portrait`), sprites, h('figcaption', {}, h('strong', { text: name }), h('span', { text: role })));
    grid.append(fig);
  }
  const helper = h('figure', { class: 'wd-person' });
  const qs = h('div', { class: 'wd-sprites' });
  for (const f of [0, 1, 2]) qs.append(img(paintQuill(32, f), 2, `Quill, frame ${f + 1}`));
  helper.append(img(quillPortrait(true), 1, "Quill's portrait"), qs, h('figcaption', {}, h('strong', { text: 'Quill' }), h('span', { text: 'Your ink sprite helper. The nib glows when it gives a hint.' })));
  grid.append(helper);
  const egg = h('figure', { class: 'wd-person' });
  const es = h('div', { class: 'wd-sprites' });
  for (const f of [0, 1, 2]) es.append(img(paintInkEgg(32, f), 3, `The ink egg, frame ${f + 1}`));
  egg.append(es, h('figcaption', {}, h('strong', { text: 'The ink egg' }), h('span', { text: 'Your starter hatches from it.' })));
  grid.append(egg);
  row.append(grid);
  main.append(row);

  const cr = h('section', { class: 'wd-row' }, h('h2', { text: 'The creatures, from starter to legendary' }));
  for (const c of CREATURES) {
    const r = RARITY[c.rarity];
    const size = c.rarity === 'legendary' ? 64 : 48;
    const frames = h('div', { class: 'wd-frames' });
    const names = ['standing', 'bobbing', 'blinking', 'happy'];
    for (const f of [0, 1, 2, 3] as CreatureFrame[]) {
      const cell = h('div', { class: 'wd-frame' });
      cell.append(img(paintCreature(c.body, size, f, 'right'), 2, `${c.name}, ${names[f]}`), h('small', { text: names[f] }));
      frames.append(cell);
    }
    const left = h('div', { class: 'wd-frame' });
    left.append(img(paintCreature(c.body, size, 0, 'left'), 2, `${c.name} facing left`), h('small', { text: 'as a wild creature' }));
    frames.append(left);
    const badge = h('span', { class: 'wb-rarity', text: r.name });
    badge.style.background = r.color;
    badge.style.color = r.text;
    const words = h('div', { class: 'wd-words' });
    wordsOf(c.id).forEach((w, i) => {
      const card = h('div', { class: 'wb-card' }, wordCard(w, { meaning: true }));
      if (i < 3) card.append(h('span', { class: 'wd-bond', text: 'Bond word' }));
      words.append(card);
    });
    cr.append(
      h(
        'article',
        { class: 'wd-creature' },
        h('div', { class: 'wd-ctitle' }, h('h3', { text: c.name }), badge, h('span', { class: 'wd-home', text: `Lives in ${HOME_NAME[c.home]}` })),
        h('p', { text: c.about }),
        frames,
        words,
      ),
    );
  }
  main.append(cr);
  window.__words = { view, ready: true, ended: null };
}

// ------------------------------------------------------------------ the still scene

function showMeadow(): void {
  app.append(header(time === 'day' ? 'The Meadow Margins by day' : 'The Meadow Margins at lantern time', 'The battle scene with the creature pads: yours in front, the wild one up the hill.'));
  const bd = paintMeadowBackdrop(320, 180, time);
  const c = h('canvas', { class: 'wd-still', width: 320, height: 180, role: 'img', 'aria-label': 'Inkpip facing a wild Mossnib in the meadow' });
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  g.drawImage(bd.art.toCanvas(1), 0, 0);
  const put = (id: string, spot: { x: number; y: number }, facing: 'left' | 'right') => {
    const body = CREATURES.find((x) => x.id === id)!.body;
    const s = creatureShadow(48).toCanvas(1);
    g.drawImage(s, Math.round(spot.x - s.width / 2), Math.round(spot.y - s.height / 2));
    const spr = paintCreature(body, 48, 0, facing).toCanvas(1);
    g.drawImage(spr, Math.round(spot.x - spr.width / 2), Math.round(spot.y - spr.height + 5));
  };
  put('mossnib', bd.foe, 'left');
  put('inkpip', bd.you, 'right');
  app.append(h('main', { class: 'wd-play' }, c));
  window.__words = { view, ready: true, ended: null };
}

declare global {
  interface Window {
    __words?: { view: string; ready: boolean; ended: string | null };
  }
}

if (view === 'cast') showCast();
else if (view === 'meadow') showMeadow();
else void showPlay();
