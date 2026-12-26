import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '../games/word-dash/wd.css';
import * as THREE from 'three';
import { LIGHTING, type Lighting, LowpolyRenderer } from '../kit/render/lowpolyRenderer';
import { h } from '../kit/ui/dom';
import { ModelBuilder } from '../kit/world/lowpoly/shapes';
import { CAST, PLAYER_LOOK, RACERS, type Crest, type Level } from '../games/word-dash/content';
import { splashStart } from '../games/word-dash/course';
import { coachRosa, echoParrot, poseRunner, runnerModel } from '../games/word-dash/models';
import { startDash } from '../games/word-dash/race';
import { buildCourse } from '../games/word-dash/scene';
import { layOutGate, pickItem } from '../games/word-dash/sim';

/**
 * Look preview for Word Dash (not shipped; open with `npx vite --port 5179`
 * at /lookdev/dash/):
 *   #play            the Splash Start test race (level 1: two doors a gate)
 *   #play-level2     three doors a gate (grade 3 words)
 *   #play-level3     four doors a gate (grades 4 and 5)
 *   #cast            Coach Rosa, Echo, Zip and the runners in their suits
 *   #course          the Splash Start course from above
 * Flags: -easy (slower near the gates, runs by itself), -low (simpler
 * graphics), -steady (a calmer camera, also on with reduced motion),
 * -evening (evening light).
 */

const PAGES: Array<[string, string]> = [
  ['play', 'Test race, level 1'],
  ['play-level2', 'Test race, level 2'],
  ['play-level3', 'Test race, level 3'],
  ['play-easy', 'Test race, easy mode'],
  ['cast', 'The cast and the suits'],
  ['course', 'The course from above'],
];

/** Bright Bounce Bay daylight: a clearer, bluer sky than the canyon's. */
const BAY: Lighting = { ...LIGHTING.day, sky: 0x9fd8f5, fog: 0xcfeefc, hemiGround: 0x9fd0e0 };

declare global {
  interface Window {
    __dash?: { view: string; ready: boolean };
  }
}

window.addEventListener('hashchange', () => location.reload());
const token = location.hash.slice(1) || 'play';
const parts = token.split('-');
const view = parts[0];
const flags = new Set(parts.slice(1));
const lighting = flags.has('evening') ? LIGHTING.evening : BAY;
const low = flags.has('low');
const app = document.getElementById('app')!;
const stage = h('div', { class: 'wd-stage' });
const ui = h('div', { class: 'wd-ui' });
app.append(stage, ui);

function nav(): HTMLElement {
  const box = h('nav', { class: 'wd-nav wd-panel', 'aria-label': 'Look preview pages' }, h('small', {}, 'Look preview'));
  for (const [id, label] of PAGES) {
    const a = h('a', { href: `#${id}` }, label);
    if (id === token) a.setAttribute('aria-current', 'page');
    box.append(a);
  }
  return box;
}

function tagsFor(lp: LowpolyRenderer, items: Array<{ label: string; at: () => THREE.Vector3 }>): void {
  const els = items.map((it) => {
    const el = h('div', { class: 'wd-tag' }, it.label);
    ui.append(el);
    return { el, it };
  });
  lp.onFrame(() => {
    for (const { el, it } of els) {
      const p = lp.toScreen(it.at());
      el.style.left = `${p.x}px`;
      el.style.top = `${p.y}px`;
      el.style.display = p.visible ? '' : 'none';
    }
  });
}

// ── The cast ──

function showCast(): void {
  const lp = new LowpolyRenderer(stage, {
    lighting,
    lowDetail: low,
    view: { target: new THREE.Vector3(0, 1, 0.5), distance: 19, yaw: 0, pitch: 16 },
    bounds: 8,
    minDistance: 6,
    maxDistance: 40,
    shadowSize: 14,
  });
  lp.scene.add(new ModelBuilder().cyl(0xffe3a3, 10, 10.4, 0.3, 32, { y: -0.3 }).cyl(0xff5fa2, 10.4, 10.4, 0.5, 32, { y: -0.8 }).cyl(0x2fa8d8, 40, 40, 0.1, 32, { y: -1.4 }).build());
  const items: Array<{ label: string; at: () => THREE.Vector3 }> = [];
  const rosa = coachRosa();
  rosa.position.set(-3.4, 0, 3.2);
  rosa.rotation.y = 0.3;
  lp.scene.add(rosa);
  items.push({ label: CAST.rosa.name, at: () => rosa.position.clone().add(new THREE.Vector3(0, -0.1, 0.6)) });
  const echo = echoParrot();
  echo.group.position.set(-1.6, 1.6, 3.4);
  echo.group.rotation.y = -0.2;
  lp.scene.add(echo.group);
  items.push({ label: CAST.echo.name, at: () => echo.group.position.clone().add(new THREE.Vector3(0, -0.4, 0.5)) });
  // Zip, the other racers, and the child's runner in each suit.
  const looks = [
    { ...PLAYER_LOOK, name: 'You (question mark)' },
    ...RACERS.map((r) => ({ name: r.id === 'zip' ? `${r.name} (the rival)` : r.name, suit: r.suit, trim: r.trim, crest: r.crest, skin: r.skin })),
    { name: 'T suit', suit: 0x22b8a8, trim: 0xffffff, crest: 't' as Crest, skin: 0x8a5a3a },
  ];
  const runners = looks.map((look, i) => {
    const m = runnerModel(look, { ring: i === 0 });
    const row = i < 4 ? 0 : 1;
    const col = row === 0 ? i : i - 4;
    m.group.position.set((row === 0 ? 0.6 : -0.6) + col * 1.7, 0, row === 0 ? 2.4 : 0.4);
    m.group.rotation.y = -0.15;
    lp.scene.add(m.group);
    items.push({ label: look.name, at: () => m.group.position.clone().add(new THREE.Vector3(0, -0.1, 0.5)) });
    return m;
  });
  lp.onFrame((_dt, t) => {
    runners.forEach((m, i) => poseRunner(m, { stride: t * 3 + i, speed: i % 2 ? 6 : 0, air: false, dive: false, stun: false, t }));
    echo.wings[0].rotation.z = -0.3 - Math.abs(Math.sin(t * 10)) * 0.8;
    echo.wings[1].rotation.z = 0.3 + Math.abs(Math.sin(t * 10)) * 0.8;
  });
  tagsFor(lp, items);
  const cards = h('div', { class: 'wd-cast-cards' });
  for (const c of [CAST.rosa, CAST.echo, CAST.zip]) cards.append(h('div', { class: 'wd-panel' }, h('b', {}, c.name), h('div', {}, c.role)));
  ui.append(cards, h('div', { class: 'wd-title wd-panel' }, h('h1', {}, 'Word Dash'), h('p', {}, 'The cast, and the runners in their foam suits. Each crest is a letter or a punctuation mark. Drag to look around.')), nav());
  lp.start();
  window.__dash = { view: token, ready: true };
}

// ── The course from above ──

function showCourse(): void {
  const lp = new LowpolyRenderer(stage, {
    lighting,
    lowDetail: low,
    view: { target: new THREE.Vector3(0, 0, 200), distance: 230, yaw: 60, pitch: 40 },
    bounds: 230,
    minDistance: 30,
    maxDistance: 320,
    shadowSize: 120,
  });
  lp.camera.far = 900;
  lp.scene.fog = new THREE.Fog(lighting.fog, 260, 700);
  const c = splashStart();
  const r = (() => {
    let s = 5;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  })();
  const level: Level = 2;
  const gates = c.gates.map((g) => {
    const item = pickItem(g.kind, level, r);
    return { kind: item.kind, doors: layOutGate(item, level, r).doors };
  });
  const world = buildCourse(lp, c, gates, { low });
  lp.onFrame((dt, t) => world.update(dt, t, c.gates.map(() => [])));
  const at = (s: number, h = 6) => () => world.point(s, 0, h);
  tagsFor(lp, [
    { label: 'Start', at: at(c.start, 7) },
    { label: 'Bounce pad over the gap', at: at(34) },
    { label: 'Spelling door', at: at(c.gates[0].s) },
    { label: 'Foam sweeper', at: at(c.sweepers[0].s) },
    { label: 'Wobble bridge', at: at(150) },
    { label: 'End mark door', at: at(c.gates[1].s) },
    { label: 'Rolling letter blocks', at: at(250) },
    { label: 'Conveyor belt', at: at(305) },
    { label: 'Fill the gap', at: at(c.gates[2].s) },
    { label: 'Finish and podium', at: at(c.finish + 8, 8) },
  ]);
  ui.append(h('div', { class: 'wd-title wd-panel' }, h('h1', {}, 'Splash Start'), h('p', {}, 'The test course at Bounce Bay, from above. Drag to move, scroll or pinch to zoom.')), nav());
  lp.start();
  window.__dash = { view: token, ready: true };
}

// ── The test race ──

function showPlay(): void {
  const level = (flags.has('level3') ? 3 : flags.has('level2') ? 2 : 1) as Level;
  let race: ReturnType<typeof startDash> | null = null;
  const run = () => {
    race?.destroy();
    race = startDash(stage, ui, { level, lighting, low, steady: flags.has('steady'), easy: flags.has('easy'), onDone: () => run() });
    const fold = h('details', { class: 'wd-nav-fold wd-panel' }, h('summary', {}, 'Pages'), nav());
    ui.append(fold);
  };
  run();
  window.__dash = { view: token, ready: true };
}

if (view === 'cast') showCast();
else if (view === 'course') showCourse();
else showPlay();
