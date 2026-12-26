import * as THREE from 'three';
import { FollowCam } from '../../kit/explore/followCam';
import { Stick } from '../../kit/explore/stick';
import { cameraRelative, nearestSpot, newWalker, routeTo, stepWalker, toGrid, type Spot, type Walker } from '../../kit/explore/walker';
import { LIGHTING, type Lighting, LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { audio } from '../../kit/systems/audio';
import { Input } from '../../kit/systems/input';
import { settings, touchControlsVisible, updateSettings } from '../../kit/systems/settings';
import { h, stackTop } from '../../kit/ui/dom';
import { mountToasts, toast } from '../../kit/ui/hud';
import { Talk, type Speaker } from '../../kit/ui/talk';
import { portrait } from '../../kit/world/lowpoly/portrait';
import { mat } from '../../kit/world/lowpoly/shapes';
import { BEACH_CLUES, CAST, CLUES, LINES, UI, type CastId, type ClueId } from './content';
import { buildIsland, PLACES, REEF, setSea, shoreZ, walkable } from './island';
import { lensDone, ringRadius } from './lens';
import { amani, DEFAULT_LOOK, explorer, kasa, mason, swimPose, townsfolk, walkPose, zawadi, type ExplorerLook, type Person } from './models';
import { doneCard, domeCard, journalCard, loadLook, lookCard, tideCard } from './panels';
import { addClue, beachCount, clueOpen, newProgress, nextStep, objective, type Progress } from './progress';
import { buildWorld } from './scene';
import { registerSongs } from './music';
import { reefOpen, seaAt, tideWord, clock, type TideTime } from './tide';

/**
 * The Lost City Quest test area: the Landing Beach and the Great Mosque on
 * Kilwa Kisiwani. Walk with the keys, the thumb stick or a click; find the
 * clues; set the tide; work out the Great Dome; and use the Story Lens to see
 * the place in 1331.
 */

/** Light for 1331: the same sun, a touch warmer. */
const PAST_LIGHT: Lighting = { ...LIGHTING.day, sun: 0xffe7bf, hemiGround: 0xd4ae72, sky: 0xbfe0f4, exposure: 1.05 };

export interface TestArea {
  lp: LowpolyRenderer;
  progress: Progress;
  /** For tests and screenshots. */
  player: Walker;
  ready: boolean;
}

export interface TestOptions {
  low?: boolean;
  /** Skip the make-your-explorer card and the opening talk (for screenshots). */
  quick?: boolean;
  /** Start with every beach clue found, at the mosque door (for a look at the second half). */
  startAt?: 'beach' | 'mosque';
  past?: boolean;
}

interface Npc {
  id: CastId;
  person: Person;
  walker: Walker;
  /** Shown today, in 1331, or both. */
  when: 'today' | 'past';
}

export function startTestArea(host: HTMLElement, opts: TestOptions = {}): TestArea {
  registerSongs();
  const stage = h('div', { class: 'lcq-stage' });
  const ui = h('div', { class: 'lcq-ui' });
  host.append(stage, ui);
  mountToasts(ui);
  const lp = new LowpolyRenderer(stage, {
    lighting: LIGHTING.day,
    lowDetail: !!opts.low,
    controls: 'none',
    fov: { wide: 50, tall: 64 },
    shadowSize: 26,
  });
  const world = buildWorld(lp, { low: opts.low });
  const island = buildIsland();
  const progress = newProgress();
  const input = new Input();
  const talk = new Talk(ui);
  const cam = new FollowCam(lp.camera, { distance: 6.4, height: 3.2 });

  // ── People ──
  let look: ExplorerLook = loadLook() ?? DEFAULT_LOOK;
  let me = explorer(look);
  lp.scene.add(me.group);
  const player = newWalker(PLACES.start.x, PLACES.start.z, 0, island.world);
  const setLook = (l: ExplorerLook) => {
    look = l;
    lp.scene.remove(me.group);
    me = explorer(l);
    lp.scene.add(me.group);
    portraits.delete('me');
  };

  const npcs: Npc[] = [];
  const addNpc = (id: CastId, person: Person, at: { x: number; z: number }, facing: number, when: Npc['when']) => {
    const walker = newWalker(at.x, at.z, facing, island.world);
    lp.scene.add(person.group);
    npcs.push({ id, person, walker, when });
  };
  addNpc('zawadi', zawadi(), PLACES.zawadi, Math.PI * 0.9, 'today');
  addNpc('amani', amani(), PLACES.amani, Math.PI * 0.2, 'past');
  addNpc('mason', mason(), PLACES.mason, 0, 'past');
  // Townspeople in 1331 walk between two points, just to make the lanes busy.
  const strollers = [0, 1, 2, 3].map((i) => {
    const p = townsfolk(i);
    lp.scene.add(p.group);
    const a = [
      { x: -6, z: -10 },
      { x: 5, z: -8 },
      { x: -10, z: -6 },
      { x: 3, z: -30 },
    ][i];
    const b = [
      { x: 2, z: 2 },
      { x: -3, z: -11 },
      { x: -12, z: 4 },
      { x: -8, z: -30 },
    ][i];
    return { p, a, b, w: newWalker(a.x, a.z, 0, island.world), toB: true };
  });
  const turtle = kasa();
  lp.scene.add(turtle.group);
  const kasaPos = new THREE.Vector3(-3, 0, shoreZ(-3) + 1.6);

  // ── Portraits for the talk box ──
  const portraits = new Map<string, string>();
  const speaker = (id: CastId): Speaker => ({
    name: CAST[id].name,
    role: CAST[id].role,
    voice: CAST[id].voice,
    portrait: () => {
      if (!portraits.has(id)) {
        const make = id === 'kasa' ? () => kasa().group : id === 'amani' ? () => amani().group : id === 'mason' ? () => mason().group : () => zawadi().group;
        portraits.set(id, id === 'kasa' ? portrait(make(), { height: 0.2, distance: 1.8, yaw: -0.6 }) : portrait(make(), { height: 1.12, distance: 2.0 }));
      }
      return portraits.get(id)!;
    },
  });
  const SPEAK = { zawadi: speaker('zawadi'), kasa: speaker('kasa'), amani: speaker('amani'), mason: speaker('mason') };

  // ── The screen around the world ──
  const goal = h('div', { class: 'lcq-goal', 'aria-live': 'polite' });
  const year = h('div', { class: 'lcq-year', text: UI.year.today });
  const top = h('div', { class: 'lcq-top panel' }, year, goal);
  const journalBtn = h('button', { class: 'btn lcq-tool', type: 'button', text: 'Journal', 'aria-label': `${UI.journal} (J)`, onclick: () => openJournal() });
  const lensBtn = h('button', { class: 'btn primary lcq-tool lcq-lens-btn', type: 'button', text: UI.lens, hidden: true, onclick: () => useLens() });
  const muteBtn = h('button', {
    class: 'btn lcq-tool',
    type: 'button',
    text: settings.muted ? 'Sound off' : 'Sound on',
    onclick: () => {
      updateSettings({ muted: !settings.muted });
      muteBtn.textContent = settings.muted ? 'Sound off' : 'Sound on';
    },
  });
  const tools = h('div', { class: 'lcq-tools' }, lensBtn, journalBtn, muteBtn);
  const prompt = h('div', { class: 'lcq-prompt', hidden: true });
  const act = h('button', { class: 'btn primary lcq-act', type: 'button', hidden: true, onclick: () => interact() });
  const keys = h('p', { class: 'lcq-keys', text: UI.keys });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 64), mat(0xfff2c4, { emissive: 0xffd36b, transparent: 0.75 }));
  ring.rotation.x = Math.PI / 2;
  ring.visible = false;
  lp.scene.add(ring);
  ui.append(top, tools, prompt, act, keys);
  const stick = new Stick(ui, (x, y) => input.setVirtual(x, y));

  const refreshGoal = () => {
    goal.textContent = objective(progress);
    lensBtn.hidden = !progress.hasLens;
  };
  refreshGoal();

  // ── Time: today or 1331 ──
  let past = false;
  let lensT = -1;
  let lensFrom = { x: 0, z: 0 };
  let lensToPast = true;
  const setPast = (p: boolean) => {
    past = p;
    world.showTime(p);
    year.textContent = p ? UI.year.past : UI.year.today;
    lensBtn.textContent = p ? UI.lensToToday : UI.lensToPast;
    lp.setLighting(p ? PAST_LIGHT : LIGHTING.day);
    audio.play(p ? 'lcq-1331' : 'lcq-today');
    for (const sp of world.sparkles.values()) sp.visible = !p && sp.visible;
    if (!p) syncSparkles();
  };
  const syncSparkles = () => {
    for (const [id, sp] of world.sparkles) sp.visible = !past && !progress.clues.includes(id as ClueId) && clueOpen(progress, id as ClueId);
  };
  syncSparkles();

  // ── Tide ──
  let hour: TideTime = 12;
  const setHour = (t: TideTime) => {
    hour = t;
    const level = seaAt(t);
    setSea(island, level);
    world.setSea(level);
    // Never leave the explorer standing in deep water.
    if (!walkable(island, player.x, player.z)) {
      player.x = PLACES.tideBoard.x;
      player.z = PLACES.tideBoard.z + 1.2;
      player.route = null;
    }
  };

  // ── Doing things ──
  let busy = false;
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
      refreshGoal();
      syncSparkles();
    }
  };

  interface Use extends Spot {
    label: string;
    go: () => Promise<void>;
  }

  const clueUse = (id: ClueId): Use | null => {
    const s = world.spots.find((p) => p.id === id);
    if (!s || past || progress.clues.includes(id) || !clueOpen(progress, id)) return null;
    return { ...s, label: UI.action[id], go: () => lookAtClue(id) };
  };

  const uses = (): Use[] => {
    const out: Use[] = [];
    for (const id of ['coral', 'lime', 'bowl', 'reef', 'dome'] as ClueId[]) {
      const u = clueUse(id);
      if (u) out.push(u);
    }
    const dome = world.spots.find((p) => p.id === 'dome')!;
    if (!past && progress.clues.includes('dome') && !progress.domeSolved) out.push({ ...dome, id: 'domePuzzle', label: UI.action.domePuzzle, go: () => solveDome() });
    const tide = world.spots.find((p) => p.id === 'tide')!;
    if (!past) out.push({ ...tide, label: UI.action.tide, go: () => readTide() });
    for (const n of npcs) {
      if ((n.when === 'past') !== past) continue;
      out.push({ id: n.id, x: n.walker.x, z: n.walker.z, r: 1.7, label: UI.action[n.id], go: () => talkTo(n.id) });
    }
    return out;
  };

  let current: Use | null = null;
  const interact = () => {
    if (busy || lensT >= 0 || stackTop()) return;
    audio.unlock();
    if (current) void run(current.go);
  };

  async function lookAtClue(id: ClueId): Promise<void> {
    const clue = CLUES[id];
    audio.hint();
    await talk.say(SPEAK.zawadi, clue.card, 'curious');
    await talk.ask(SPEAK.zawadi, clue.question);
    addClue(progress, id);
    toast(`Added to your ${UI.journal}: ${clue.title}`, 'reward');
    if (BEACH_CLUES.includes(id) && beachCount(progress) === BEACH_CLUES.length) await talk.say(SPEAK.zawadi, [...LINES.beachDone]);
    if (id === 'reef') {
      await talk.say(SPEAK.zawadi, [...LINES.reefDone]);
      // Dr. Zawadi walks up the hill to wait by the mosque.
      const z = npcs.find((n) => n.id === 'zawadi')!;
      routeTo(z.walker, island.world, PLACES.zawadiMosque);
    }
    if (id === 'dome') await solveDome();
  }

  async function solveDome(): Promise<void> {
    talk.end();
    await domeCard(ui);
    progress.domeSolved = true;
    progress.hasLens = true;
    await talk.say(SPEAK.zawadi, [...LINES.lensGive], 'proud');
  }

  async function readTide(): Promise<void> {
    if (beachCount(progress) < BEACH_CLUES.length && !progress.tideLow) {
      await talk.say(SPEAK.kasa, 'The tide chart! Find the clues on the sand first, then come back.');
      return;
    }
    await talk.say(SPEAK.zawadi, [LINES.tideIntro, LINES.tideAsk]);
    talk.end();
    await tideCard(ui, hour, (t) => {
      setHour(t);
      if (reefOpen(t)) {
        progress.tideLow = true;
        return `${clock(t)}: ${LINES.tideOpen}`;
      }
      return `${clock(t)}: the tide is ${tideWord(t)}. The rocks to the reef are still under water.`;
    });
    if (reefOpen(hour)) await talk.say(SPEAK.kasa, LINES.kasaReef);
  }

  async function talkTo(id: CastId): Promise<void> {
    if (id === 'zawadi') {
      const step = nextStep(progress);
      const hint = LINES.zawadiHint[step === 'look' ? 'beach' : step === 'dome' ? 'mosque' : step];
      await talk.say(SPEAK.zawadi, step === 'mosque' ? LINES.mosqueHello : hint);
    } else if (id === 'amani') await talk.say(SPEAK.amani, [...LINES.amani]);
    else if (id === 'mason') await talk.say(SPEAK.mason, [...LINES.mason]);
  }

  function useLens(): void {
    if (busy || lensT >= 0 || stackTop()) return;
    audio.unlock();
    if (!progress.hasLens) {
      toast(LINES.needBeach, 'hint');
      return;
    }
    lensT = 0;
    lensFrom = { x: player.x, z: player.z };
    lensToPast = !past;
    ring.visible = !settings.reducedMotion;
    ring.position.set(player.x, player.y + 0.3, player.z);
    // Show both sets while the change sweeps; `applyLens` decides what is up.
    for (const p of [...world.ruin, ...world.built]) p.obj.visible = true;
    audio.hint();
  }

  const finishLens = () => {
    ring.visible = false;
    lensT = -1;
    setPast(lensToPast);
    if (lensToPast && !progress.sawPast) {
      progress.sawPast = true;
      void run(async () => {
        await talk.say(SPEAK.amani, [...LINES.amani]);
        talk.end();
        await doneCard(ui);
      });
    } else if (!lensToPast) void run(() => talk.say(SPEAK.zawadi, LINES.backToToday));
    refreshGoal();
  };

  function openJournal(): void {
    if (busy || stackTop()) return;
    journalCard(ui, progress.clues);
  }

  // ── Keys and pointer ──
  input.onAction((a) => {
    if (a === 'interact') interact();
    else if (a === 'journal') openJournal();
    else if (a === 'mute') muteBtn.click();
  });
  window.addEventListener('keydown', (e) => {
    if (busy || stackTop() || e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'q') cam.swing(-Math.PI / 4);
    else if (k === 'r') cam.swing(Math.PI / 4);
    else if (k === 'l') useLens();
  });
  const canvas = lp.renderer.domElement;
  let drag: { id: number; x: number; y: number; sx: number; sy: number; t: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    audio.unlock();
    if (drag) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    drag.x = e.clientX;
    drag.y = e.clientY;
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) cam.swing(-dx * 0.008);
  });
  const up = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const tap = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 8 && performance.now() - drag.t < 500;
    drag = null;
    if (!tap || busy || stackTop() || lensT >= 0) return;
    const hit = lp.groundAt(e.clientX, e.clientY, player.y);
    if (hit && routeTo(player, island.world, { x: hit.x, z: hit.z })) audio.click();
  };
  canvas.addEventListener('pointerup', up);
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
  const placePerson = (p: Person, w: Walker, t: number) => {
    p.group.position.set(w.x, w.y, w.z);
    p.group.rotation.y = Math.PI - w.facing;
    walkPose(p, w.phase, w.moving, t);
  };
  lp.onFrame((dt, t) => {
    // Characters stand in the way (round blockers); the grid forgets them each frame.
    const grid = island.world.grid;
    grid.clearDynamic();
    for (const n of npcs) {
      const shown = (n.when === 'past') === past;
      n.person.group.visible = shown;
      if (!shown) continue;
      stepWalker(n.walker, island.world, { x: 0, z: 0 }, dt);
      // Face the explorer when close, otherwise the way they walk.
      const d = Math.hypot(player.x - n.walker.x, player.z - n.walker.z);
      if (d < 3 && !n.walker.moving) n.walker.facing = Math.atan2(player.x - n.walker.x, -(player.z - n.walker.z));
      placePerson(n.person, n.walker, t);
    }
    for (const n of npcs)
      if ((n.when === 'past') === past) {
        const g = toGrid(island.world, n.walker.x, n.walker.z);
        grid.setBlocker(n.id, g.gx, g.gy, 0.45 / island.world.cell);
      }
    for (const s of strollers) {
      s.p.group.visible = past;
      if (!past) continue;
      if (!s.w.route) {
        const ok = routeTo(s.w, island.world, s.toB ? s.b : s.a);
        s.toB = !s.toB;
        if (!ok) s.w.route = null;
      }
      stepWalker(s.w, island.world, { x: 0, z: 0 }, dt, { speed: 1.4, accel: 6, turn: 8, radius: 0.25, step: 0.45 });
      placePerson(s.p, s.w, t);
    }

    // The explorer.
    const touch = touchControlsVisible();
    stick.setVisible(touch);
    keys.hidden = touch;
    const free = !busy && !stackTop() && lensT < 0;
    const dir = free ? cameraRelative(input.direction(), cam.yaw) : { x: 0, z: 0 };
    if (!free) player.route = null;
    stepWalker(player, island.world, dir, dt);
    placePerson(me, player, t);

    // Kasa swims along the shore near the explorer, or beside the rocks to the reef.
    const onRocks = player.z > shoreZ(player.x) - 0.5;
    const wantX = onRocks ? player.x + 1.6 : THREE.MathUtils.clamp(player.x, -26, 26);
    const wantZ = onRocks ? player.z + 0.4 : Math.max(shoreZ(wantX) + 1.6, Math.min(player.z + 4, REEF.z - REEF.r - 1));
    tmp.set(wantX, 0, wantZ);
    const before = kasaPos.clone();
    kasaPos.lerp(tmp, Math.min(1, dt * 0.9));
    const sea = world.sea.position.y;
    turtle.group.position.set(kasaPos.x, sea - 0.12 + Math.sin(t * 1.6) * 0.03, kasaPos.z);
    const moved = kasaPos.clone().sub(before);
    if (moved.lengthSq() > 1e-6) turtle.group.rotation.y = Math.atan2(moved.x, moved.z);
    swimPose(turtle, t, moved.length() > dt * 0.6);

    // The camera.
    tmp.set(player.x, player.y, player.z);
    cam.update(dt, tmp, player.facing, player.moving);
    lp.centerShadows(tmp);

    // The Story Lens sweep.
    if (lensT >= 0) {
      lensT += dt;
      world.applyLens(lensT, lensFrom, lensToPast, settings.reducedMotion);
      const rr = ringRadius(lensT);
      ring.scale.setScalar(Math.max(0.01, rr));
      (ring.material as THREE.MeshStandardMaterial).opacity = Math.max(0, 0.8 - rr / 40);
      if (lensDone(lensT, settings.reducedMotion)) finishLens();
    }

    world.update(dt, t);
    // In 1331, lift away the roof over the explorer so the camera can see inside.
    if (past && lensT < 0)
      for (const r of world.roofs) {
        const inside = player.x > r.area.x0 - 0.3 && player.x < r.area.x1 + 0.3 && player.z > r.area.z0 - 0.3 && player.z < r.area.z1 + 0.3;
        r.obj.visible = !inside;
      }

    // What can be used right here.
    current = free ? nearestSpot(player, uses()) : null;
    act.hidden = !current || !touch;
    if (current) {
      act.textContent = current.label;
      const sp = lp.toScreen(new THREE.Vector3(current.x, (current as { y?: number }).y ?? player.y + 2.2, current.z));
      prompt.hidden = touch || !sp.visible;
      prompt.textContent = `E: ${current.label}`;
      prompt.style.left = `${sp.x}px`;
      prompt.style.top = `${sp.y}px`;
    } else prompt.hidden = true;
  });

  const area: TestArea = { lp, progress, player, ready: false };
  lp.start();

  // ── The start ──
  const begin = async () => {
    if (opts.startAt === 'mosque') {
      for (const c of [...BEACH_CLUES, 'reef'] as ClueId[]) addClue(progress, c);
      progress.looked = true;
      progress.tideLow = true;
      player.x = PLACES.mosqueDoor.x;
      player.z = PLACES.mosqueDoor.z + 1.5;
      player.y = island.world.height(player.x, player.z);
      player.facing = 0;
      const z = npcs.find((n) => n.id === 'zawadi')!;
      z.walker.x = PLACES.zawadiMosque.x;
      z.walker.z = PLACES.zawadiMosque.z;
      if (opts.past) {
        progress.clues.push('dome');
        progress.domeSolved = true;
        progress.hasLens = true;
        progress.sawPast = true;
        setPast(true);
      }
      cam.yaw = 0;
      cam.snap();
      refreshGoal();
      syncSparkles();
      area.ready = true;
      return;
    }
    cam.yaw = 0;
    cam.snap();
    if (opts.quick) {
      progress.looked = true;
      refreshGoal();
      area.ready = true;
      return;
    }
    area.ready = true;
    await run(async () => {
      const l = await lookCard(ui, look, (v) => setLook(v));
      setLook(l);
      progress.looked = true;
      audio.unlock();
      audio.play('lcq-today');
      await talk.say(SPEAK.zawadi, [...LINES.intro]);
      await talk.say(SPEAK.zawadi, LINES.kasaHello);
      await talk.say(SPEAK.kasa, LINES.kasaTip);
      await talk.say(SPEAK.zawadi, LINES.firstJob);
    });
  };
  void begin();
  return area;
}
