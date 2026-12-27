import * as THREE from 'three';
import { FollowCam } from '../../kit/explore/followCam';
import { Stick } from '../../kit/explore/stick';
import { cameraRelative, nearestSpot, newWalker, routeTo, stepWalker, toGrid, type Spot, type Walker } from '../../kit/explore/walker';
import { LIGHTING, LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { audio } from '../../kit/systems/audio';
import { Input } from '../../kit/systems/input';
import { settings, touchControlsVisible, updateSettings } from '../../kit/systems/settings';
import { speak } from '../../kit/systems/speech';
import { h, stackTop } from '../../kit/ui/dom';
import { mountToasts, toast } from '../../kit/ui/hud';
import { Talk, type Speaker } from '../../kit/ui/talk';
import { portrait } from '../../kit/world/lowpoly/portrait';
import { CAST, LINES, REQUESTS, UI, type CastId, type TaskId } from './content';
import { openDesk } from './desk';
import { buildGround, PLACES } from './island';
import * as M from './models';
import { registerSongs } from './music';
import { doneCard, journalCard, moveInCard } from './panels';
import { afterDelivery, afterWriting, deskTask, freshSave, islandName, reached, store, type SiSave, type Stage } from './progress';
import { buildWorld } from './scene';
import { glassFor } from './writing';

/**
 * The Story Island test area: the Welcome Dock on day 1. Walk with the keys,
 * the thumb stick or a tap; talk to Gully and Tomas; write at the Writing
 * Desk; deliver the dock sign, the recipe card and a thank-you note to Nana
 * Ife; then sit at the evening Story Circle.
 */

export interface TestArea {
  lp: LowpolyRenderer;
  save: SiSave;
  player: Walker;
  ready: boolean;
}

export interface TestOptions {
  low?: boolean;
  /** Skip the move-in card and the opening talk (for screenshots and tests). */
  quick?: boolean;
  /** Ignore the save and start the day over. */
  fresh?: boolean;
  /** Start at a later point in the day, with the earlier pieces filled in (for a look at later parts). */
  jump?: Stage;
}

/** Sample pieces for jumping ahead in the test pages. */
const SAMPLE: Record<TaskId, { lines: string[]; rating: 1 | 2 | 3 }> = {
  sign: { lines: ['The ferry stops here every morning.'], rating: 3 },
  recipe: { lines: ['First, mix flour, water, salt and yeast in a bowl.', 'Next, knead the dough for five minutes.', 'Then, let the dough rise for one hour.', 'Finally, bake the rolls until they are golden.'], rating: 3 },
  note: { lines: ['Dear Nana Ife,', 'Thank you for the welcome basket.', 'Your new neighbor,', 'Ari'], rating: 1 },
};

function jumpTo(save: SiSave, stage: Stage): void {
  save.started = true;
  save.stage = stage;
  if (reached(save, 'deliverSign')) save.pieces.sign = SAMPLE.sign;
  if (reached(save, 'deliverRecipe')) save.pieces.recipe = SAMPLE.recipe;
  if (reached(save, 'deliverNote')) save.pieces.note = SAMPLE.note;
  save.modelsSeen = (['sign', 'recipe', 'note'] as TaskId[]).filter((t) => save.pieces[t]);
}

interface Npc {
  id: CastId;
  person: M.Person;
  walker: Walker;
  home: { x: number; z: number };
}

export function startTestArea(host: HTMLElement, opts: TestOptions = {}): TestArea {
  registerSongs();
  const save: SiSave = opts.fresh || opts.jump ? freshSave() : store.load();
  if (opts.jump) jumpTo(save, opts.jump);
  if (opts.quick) save.started = true;
  const persist = () => {
    if (!opts.jump) store.save(save);
  };

  const stage = h('div', { class: 'si-stage' });
  const ui = h('div', { class: 'si-ui' });
  host.append(stage, ui);
  mountToasts(ui);
  const lp = new LowpolyRenderer(stage, { lighting: LIGHTING.day, lowDetail: !!opts.low, controls: 'none', fov: { wide: 50, tall: 64 }, shadowSize: 26 });
  const world = buildWorld(lp, { low: opts.low });
  const ground = buildGround();
  const input = new Input();
  const talk = new Talk(ui);
  const cam = new FollowCam(lp.camera, { distance: 6.6, height: 3.4 });

  // ── People ──
  let me = M.player(save.look);
  lp.scene.add(me.group);
  const player = newWalker(PLACES.start.x, PLACES.start.z, 0, ground.world);
  const setLook = () => {
    lp.scene.remove(me.group);
    me = M.player(save.look);
    lp.scene.add(me.group);
  };
  const npcs: Npc[] = [];
  const addNpc = (id: CastId, person: M.Person, at: { x: number; z: number }, facing: number) => {
    const walker = newWalker(at.x, at.z, facing, ground.world);
    lp.scene.add(person.group);
    npcs.push({ id, person, walker, home: { ...at } });
  };
  addNpc('tomas', M.tomas(), PLACES.tomas, Math.PI);
  addNpc('nana', M.nana(), PLACES.nana, Math.PI * 0.9);
  addNpc('mele', M.mele(), PLACES.mele, Math.PI * 0.7);
  const meleRod = M.rod();
  lp.scene.add(meleRod);

  // ── Portraits for the talk box ──
  const portraits = new Map<CastId, string>();
  const makePortrait = (id: CastId): string => {
    if (id === 'gully') return portrait(M.gully().group, { height: 0.9, distance: 2.1, yaw: 0.5 });
    const p = id === 'nana' ? M.nana() : id === 'tomas' ? M.tomas() : M.mele();
    return portrait(p.group, { height: 1.0, distance: 1.9 });
  };
  const speaker = (id: CastId): Speaker => ({
    name: CAST[id].name,
    role: CAST[id].role,
    voice: CAST[id].voice,
    portrait: () => {
      if (!portraits.has(id)) portraits.set(id, makePortrait(id));
      return portraits.get(id)!;
    },
  });
  const SPEAK: Record<CastId, Speaker> = { nana: speaker('nana'), gully: speaker('gully'), tomas: speaker('tomas'), mele: speaker('mele') };

  // ── The screen around the world ──
  const where = h('div', { class: 'si-where' });
  const goal = h('div', { class: 'si-goal', 'aria-live': 'polite' });
  const glass = h('div', { class: 'si-glass' });
  const top = h('div', { class: 'si-top panel' }, where, goal, glass);
  const journalBtn = h('button', { class: 'btn si-tool', type: 'button', text: 'Journal', 'aria-label': `${UI.journal} (J)`, onclick: () => openJournal() });
  const muteBtn = h('button', {
    class: 'btn si-tool',
    type: 'button',
    text: settings.muted ? 'Sound off' : 'Sound on',
    onclick: () => {
      updateSettings({ muted: !settings.muted });
      muteBtn.textContent = settings.muted ? 'Sound off' : 'Sound on';
    },
  });
  const tools = h('div', { class: 'si-tools' }, journalBtn, muteBtn);
  const prompt = h('div', { class: 'si-prompt', hidden: true });
  const act = h('button', { class: 'btn primary si-act', type: 'button', hidden: true, onclick: () => interact() });
  const keys = h('p', { class: 'si-keys', text: UI.keys });
  ui.append(top, tools, prompt, act, keys);
  const stick = new Stick(ui, (x, y) => input.setVirtual(x, y));

  // ── The island as the day goes ──
  let evening = false;
  const setEvening = (on: boolean) => {
    evening = on;
    lp.setLighting(on ? LIGHTING.evening : LIGHTING.day);
    world.lighthouse.setLit(on);
    world.fire.setLit(on);
    audio.play(on ? 'si-evening' : 'si-day');
  };
  let shutterOpen = 0;
  const applyWorld = () => {
    world.sign.setText(reached(save, 'meetTomas') && save.pieces.sign ? save.pieces.sign.lines : null);
    const bakeryOpen = reached(save, 'writeNote');
    world.bakery.smoke.visible = bakeryOpen;
    world.bakery.setCard(bakeryOpen && save.pieces.recipe ? ['Sunrise Rolls', ...save.pieces.recipe.lines] : null);
    shutterOpen = bakeryOpen ? 1 : 0;
    world.lighthouse.note.visible = reached(save, 'circle');
    world.basket.visible = !reached(save, 'deliverNote');
    if (save.stage === 'done') {
      const nana = npcs.find((n) => n.id === 'nana')!;
      nana.walker.x = PLACES.circle.x + 1.6;
      nana.walker.z = PLACES.circle.z - 0.6;
    }
    if (save.stage === 'done' && !evening) setEvening(true);
  };
  const refresh = () => {
    where.textContent = `${islandName(save)}, day 1`;
    goal.textContent = UI.objective[save.stage];
    glass.textContent = `${save.glass} ${UI.glass}`;
  };
  const markerAt = (): { x: number; z: number } | null => {
    switch (save.stage) {
      case 'meet':
      case 'deliverSign':
        return PLACES.gullyAsk;
      case 'writeSign':
      case 'writeRecipe':
      case 'writeNote':
        return PLACES.desk;
      case 'meetTomas':
      case 'deliverRecipe':
        return { x: PLACES.tomas.x, z: PLACES.tomas.z + 1.2 };
      case 'deliverNote':
        return { x: PLACES.nana.x, z: PLACES.nana.z + 1.2 };
      case 'circle':
        return PLACES.circle;
      default:
        return null;
    }
  };
  const setStage = (s: Stage) => {
    save.stage = s;
    persist();
    refresh();
    applyWorld();
  };

  // ── Doing things ──
  let busy = false;
  let gullyHappy = 0;
  const run = async (fn: () => Promise<void>) => {
    if (busy) return;
    busy = true;
    input.worldActive = false;
    input.clear();
    player.route = null;
    try {
      await fn();
    } finally {
      talk.end();
      busy = false;
      input.worldActive = true;
      refresh();
    }
  };

  const pay = (t: TaskId) => {
    const g = glassFor(save.pieces[t]?.rating ?? 1);
    save.glass += g;
    audio.itemGet();
    toast(`+${g} ${UI.glass}`, 'reward');
  };

  async function talkGully(): Promise<void> {
    if (save.stage === 'meet') {
      await talk.say(SPEAK.gully, [...LINES.signAsk]);
      setStage('writeSign');
    } else if (save.stage === 'writeSign') await talk.say(SPEAK.gully, LINES.signRemind);
    else if (save.stage === 'deliverSign') {
      const text = save.pieces.sign?.lines[0] ?? '';
      await talk.say(SPEAK.gully, LINES.signThanks(text), 'proud');
      gullyHappy = 2.5;
      pay('sign');
      setStage(afterDelivery('sign'));
      await talk.say(SPEAK.gully, [...LINES.afterSign]);
    } else if (save.stage === 'writeNote') await talk.say(SPEAK.gully, [...LINES.noteAsk]);
    else await talk.say(SPEAK.gully, [...LINES.gullyIdle]);
  }

  async function talkTomas(): Promise<void> {
    if (save.stage === 'meetTomas') {
      await talk.say(SPEAK.tomas, [...LINES.tomasAsk]);
      setStage('writeRecipe');
    } else if (save.stage === 'writeRecipe') await talk.say(SPEAK.tomas, LINES.tomasRemind);
    else if (save.stage === 'deliverRecipe') {
      await talk.say(SPEAK.tomas, [LINES.tomasThanks[0]], 'proud');
      pay('recipe');
      setStage(afterDelivery('recipe'));
      shutterOpen = 0;
      await talk.say(SPEAK.tomas, [LINES.tomasThanks[1]]);
      shutterOpen = 1;
      await talk.say(SPEAK.gully, [...LINES.noteAsk], 'curious');
    } else if (reached(save, 'writeNote')) await talk.say(SPEAK.tomas, 'Fresh rolls, all day long. Thanks to you!');
    else await talk.say(SPEAK.tomas, 'Busy, busy! Come back in a bit.');
  }

  async function talkNana(): Promise<void> {
    if (save.stage === 'deliverNote') {
      await talk.say(SPEAK.nana, LINES.nanaThanks(save.pieces.note?.lines ?? []), 'proud');
      pay('note');
      setStage(afterDelivery('note'));
    } else if (save.stage === 'circle') await talk.say(SPEAK.nana, 'The campfire is just down the hill. I\u2019ll meet you there.');
    else if (save.stage === 'done') await talk.say(SPEAK.nana, 'Sleep well, little writer. Tomorrow the island has more jobs for you.');
    else await talk.say(SPEAK.nana, [...LINES.nanaHello]);
  }

  async function talkMele(): Promise<void> {
    await talk.say(SPEAK.mele, reached(save, 'meetTomas') ? LINES.meleLater : [...LINES.mele]);
  }

  async function useDesk(): Promise<void> {
    const t = deskTask(save);
    if (!t) {
      toast(reached(save, 'done') ? 'No writing jobs tonight. Rest up!' : 'No writing job right now. Ask a neighbor what they need!', 'hint');
      return;
    }
    const res = await openDesk(ui, t, { level: save.level, name: save.name, island: islandName(save), showModel: !save.modelsSeen.includes(t) });
    if (!save.modelsSeen.includes(t)) save.modelsSeen.push(t);
    if (!res) {
      persist();
      return;
    }
    save.pieces[t] = res;
    setStage(afterWriting(t));
    toast(`Bring it to ${CAST[REQUESTS[t].deliverTo].name}.`, 'info');
  }

  async function readSign(): Promise<void> {
    const lines = reached(save, 'meetTomas') ? save.pieces.sign?.lines : null;
    if (lines) {
      speak(lines.join(' '), { force: true });
      toast(`The sign says: ${lines.join(' ')}`, 'info');
    } else toast('The sign is blank. The dock needs a sign!', 'hint');
  }

  async function storyCircle(): Promise<void> {
    setEvening(true);
    const nana = npcs.find((n) => n.id === 'nana')!;
    nana.walker.x = PLACES.circle.x + 1.6;
    nana.walker.z = PLACES.circle.z - 0.6;
    nana.walker.y = ground.world.height(nana.walker.x, nana.walker.z);
    await talk.say(SPEAK.nana, LINES.circle(islandName(save), save.pieces.sign?.lines[0] ?? ''), 'smile');
    setStage('done');
    talk.end();
    await doneCard(ui, save);
  }

  function openJournal(): void {
    if (busy || stackTop()) return;
    journalCard(ui, save);
  }

  interface Use extends Spot {
    label: string;
    go: () => Promise<void>;
  }
  const uses = (): Use[] => {
    const out: Use[] = [
      { id: 'gully', ...PLACES.gullyAsk, r: 2.0, label: UI.action.gully, go: talkGully },
      { id: 'desk', ...PLACES.desk, r: 1.7, label: UI.action.desk, go: useDesk },
      { id: 'sign', x: PLACES.sign.x, z: PLACES.sign.z + 0.6, r: 1.5, label: UI.action.sign, go: readSign },
    ];
    for (const n of npcs) out.push({ id: n.id, x: n.walker.x, z: n.walker.z, r: 1.8, label: UI.action[n.id as 'tomas' | 'nana' | 'mele'], go: n.id === 'tomas' ? talkTomas : n.id === 'nana' ? talkNana : talkMele });
    if (save.stage === 'circle') out.push({ id: 'circle', ...PLACES.circle, r: 2.2, label: UI.action.circle, go: storyCircle });
    return out;
  };

  let current: Use | null = null;
  const interact = () => {
    if (busy || stackTop()) return;
    audio.unlock();
    if (current) void run(current.go);
  };

  // ── Keys and pointer ──
  input.onAction((a) => {
    if (a === 'interact') interact();
    else if (a === 'journal') openJournal();
    else if (a === 'mute') muteBtn.click();
  });
  window.addEventListener('keydown', (e) => {
    if (busy || stackTop() || e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'z') cam.swing(-Math.PI / 4);
    else if (k === 'x') cam.swing(Math.PI / 4);
  });
  const canvas = lp.renderer.domElement;
  let drag: { id: number; x: number; sx: number; sy: number; t: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    audio.unlock();
    if (drag) return;
    drag = { id: e.pointerId, x: e.clientX, sx: e.clientX, sy: e.clientY, t: performance.now() };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    drag.x = e.clientX;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) cam.swing(-dx * 0.008);
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const tap = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8 && performance.now() - drag.t < 500;
    drag = null;
    if (!tap || busy || stackTop()) return;
    const hit = lp.groundAt(e.clientX, e.clientY, player.y);
    if (hit && routeTo(player, ground.world, { x: hit.x, z: hit.z })) audio.click();
  });
  canvas.addEventListener('pointercancel', () => (drag = null));
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      cam.zoom = THREE.MathUtils.clamp(cam.zoom * (e.deltaY > 0 ? 1.08 : 1 / 1.08), 0.6, 1.8);
    },
    { passive: false },
  );

  // ── Every frame ──
  const tmp = new THREE.Vector3();
  const placePerson = (p: M.Person, w: Walker, t: number) => {
    p.group.position.set(w.x, w.y, w.z);
    p.group.rotation.y = Math.PI - w.facing;
    M.walkPose(p, w.phase, w.moving, t);
  };
  lp.onFrame((dt, t) => {
    const grid = ground.world.grid;
    grid.clearDynamic();
    for (const n of npcs) {
      stepWalker(n.walker, ground.world, { x: 0, z: 0 }, dt);
      const d = Math.hypot(player.x - n.walker.x, player.z - n.walker.z);
      if (d < 3.2 && !n.walker.moving) n.walker.facing = Math.atan2(player.x - n.walker.x, -(player.z - n.walker.z));
      placePerson(n.person, n.walker, t);
      const g = toGrid(ground.world, n.walker.x, n.walker.z);
      grid.setBlocker(n.id, g.gx, g.gy, 0.45 / ground.world.cell);
    }
    const mele = npcs.find((n) => n.id === 'mele')!;
    meleRod.position.set(mele.walker.x + Math.sin(mele.walker.facing) * 0.25, mele.walker.y + 0.55, mele.walker.z - Math.cos(mele.walker.facing) * 0.25);
    meleRod.rotation.y = Math.PI - mele.walker.facing;

    const touch = touchControlsVisible();
    stick.setVisible(touch);
    keys.hidden = touch;
    const free = !busy && !stackTop();
    const dir = free ? cameraRelative(input.direction(), cam.yaw) : { x: 0, z: 0 };
    if (!free) player.route = null;
    stepWalker(player, ground.world, dir, dt);
    placePerson(me, player, t);

    gullyHappy = Math.max(0, gullyHappy - dt);
    M.birdPose(world.bird, t, gullyHappy);
    world.bird.group.rotation.y = Math.atan2(player.x - PLACES.gully.x, player.z - PLACES.gully.z);

    // The bakery's shutter rolls up when it opens.
    const sh = world.bakery.shutter;
    const want = shutterOpen ? 0.95 : 0;
    sh.position.y += ((2.03 + want) - sh.position.y) * Math.min(1, dt * (settings.reducedMotion ? 30 : 3));

    const m = markerAt();
    world.marker.visible = !!m && !busy;
    if (m) world.marker.position.set(m.x, ground.world.height(m.x, m.z) + 0.06, m.z);

    tmp.set(player.x, player.y, player.z);
    cam.update(dt, tmp, player.facing, player.moving);
    lp.centerShadows(tmp);
    world.update(dt, t);

    current = free ? nearestSpot(player, uses()) : null;
    act.hidden = !current || !touch;
    if (current) {
      act.textContent = current.label;
      const sp = lp.toScreen(new THREE.Vector3(current.x, player.y + 2.2, current.z));
      prompt.hidden = touch || !sp.visible;
      prompt.textContent = `E: ${current.label}`;
      prompt.style.left = `${sp.x}px`;
      prompt.style.top = `${sp.y}px`;
    } else prompt.hidden = true;
  });

  const area: TestArea = { lp, save, player, ready: false };
  refresh();
  applyWorld();
  lp.start();

  // ── The start ──
  const begin = async () => {
    cam.yaw = 0;
    cam.snap();
    if (save.started) {
      if (reached(save, 'meetTomas')) {
        player.x = PLACES.desk.x;
        player.z = PLACES.desk.z + 1.2;
        player.y = ground.world.height(player.x, player.z);
      }
      audio.play(evening ? 'si-evening' : 'si-day');
      area.ready = true;
      return;
    }
    area.ready = true;
    await run(async () => {
      await moveInCard(ui, save, (look) => {
        save.look = { ...look };
        setLook();
      });
      setLook();
      save.started = true;
      persist();
      refresh();
      audio.unlock();
      audio.play('si-day');
      await talk.say(SPEAK.gully, LINES.intro(islandName(save)));
    });
  };
  void begin();
  return area;
}
