import * as THREE from 'three';
import { FollowCam } from '../../kit/explore/followCam';
import { Stick } from '../../kit/explore/stick';
import { cameraRelative, nearestSpot, newWalker, routeTo, stepWalker, toGrid, type Spot, type Walker } from '../../kit/explore/walker';
import { LIGHTING, LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { audio } from '../../kit/systems/audio';
import { Input } from '../../kit/systems/input';
import { settings, touchControlsVisible, updateSettings } from '../../kit/systems/settings';
import { h, stackTop } from '../../kit/ui/dom';
import { mountToasts, toast } from '../../kit/ui/hud';
import { Talk, type Speaker } from '../../kit/ui/talk';
import { portrait } from '../../kit/world/lowpoly/portrait';
import { CAST, DECOR, LINES, STAGE_NAMES, UI, type CastId } from './content';
import { openDesk } from './desk';
import { buildGround, PLACES, type Ground } from './island';
import * as M from './models';
import { registerSongs } from './music';
import { dayCard, doneCard, journalCard, moveInCard, pickJobCard, shopCard } from './panels';
import {
  bridgeFixed,
  dayDone,
  deskJobs,
  endDay,
  freshSave,
  growth,
  islandName,
  jobState,
  jumpTo,
  nextStep,
  present,
  store,
  talkAction,
  today,
  type SiSave,
} from './progress';
import { CIRCLE_LINES, DAYS, REQUEST, REQUESTS, type RequestDef, type RequestId } from './requests';
import { BOARDS, buildWorld } from './scene';
import { solve } from './solve';
import { glassFor } from './writing';

/**
 * Story Island, the game on the island: walk with the keys, the thumb stick
 * or a tap; take writing jobs from neighbors; write at the Writing Desk;
 * deliver; watch the island change; and end each day at the Story Circle.
 * Day 6 ends with the Story Festival.
 */

export interface GameArea {
  lp: LowpolyRenderer;
  save: SiSave;
  player: Walker;
  ready: boolean;
}

export interface GameOptions {
  low?: boolean;
  /** Skip the move-in card and the opening talk (for screenshots and tests). */
  quick?: boolean;
  /** Ignore the browser save and start over. */
  fresh?: boolean;
  /** Start on a later day, with every earlier job done (for the test pages). Nothing is saved. */
  jumpDay?: number;
  /** Open the settings (Esc). */
  onMenu?: () => void;
  /** Open the grown-ups page (G). */
  onGrownups?: () => void;
}

interface Npc {
  id: CastId;
  person: M.Person;
  walker: Walker;
}

const HOME: Record<Exclude<CastId, 'gully'>, { x: number; z: number }> = {
  tomas: PLACES.tomas,
  nana: PLACES.nana,
  mele: PLACES.mele,
  kenji: PLACES.kenji,
  jo: PLACES.jo,
  zuri: PLACES.zuri,
};

export function startGame(host: HTMLElement, opts: GameOptions = {}): GameArea {
  registerSongs();
  const save: SiSave = opts.fresh || opts.jumpDay ? freshSave() : store.load();
  if (opts.jumpDay) jumpTo(save, opts.jumpDay, (id) => ({ ...solve(REQUEST[id].task, save.level, save.name), rating: 3 }));
  if (opts.quick) save.started = true;
  const persist = () => {
    if (!opts.jumpDay) store.save(save);
  };

  const stage = h('div', { class: 'si-stage' });
  const ui = h('div', { class: 'si-ui' });
  host.append(stage, ui);
  mountToasts(ui);
  const lp = new LowpolyRenderer(stage, { lighting: LIGHTING.day, lowDetail: !!opts.low, controls: 'none', fov: { wide: 50, tall: 64 }, shadowSize: 26 });
  const world = buildWorld(lp, { low: opts.low });
  let ground: Ground = buildGround({ bridge: bridgeFixed(save) });
  const input = new Input();
  const talk = new Talk(ui);
  const cam = new FollowCam(lp.camera, { distance: 6.8, height: 3.5 });

  // ── People ──
  let me = M.player(save.look);
  lp.scene.add(me.group);
  const player = newWalker(PLACES.start.x, PLACES.start.z, 0, ground.world);
  const setLook = () => {
    lp.scene.remove(me.group);
    me = M.player(save.look);
    lp.scene.add(me.group);
    portraits.delete('me');
  };
  const MAKERS: Record<Exclude<CastId, 'gully'>, () => M.Person> = { tomas: M.tomas, nana: M.nana, mele: M.mele, kenji: M.kenji, jo: M.jo, zuri: M.zuri };
  const npcs: Npc[] = (Object.keys(HOME) as Array<Exclude<CastId, 'gully'>>).map((id) => {
    const person = MAKERS[id]();
    lp.scene.add(person.group);
    return { id, person, walker: newWalker(HOME[id].x, HOME[id].z, Math.PI, ground.world) };
  });
  const npc = (id: CastId) => npcs.find((n) => n.id === id);
  const meleRod = M.rod();
  lp.scene.add(meleRod);
  const placeNpcs = () => {
    for (const n of npcs) {
      const at = n.id === 'kenji' && save.day === 3 && jobState(save, 'welcome') !== 'done' ? PLACES.kenjiDock : HOME[n.id as Exclude<CastId, 'gully'>];
      n.walker.x = at.x;
      n.walker.z = at.z;
      n.walker.route = null;
      n.walker.y = ground.world.height(at.x, at.z);
      n.person.group.visible = present(save, n.id);
    }
  };

  // ── Portraits for the talk box ──
  const portraits = new Map<string, string>();
  const makePortrait = (id: CastId | 'me'): string => {
    if (id === 'gully') return portrait(M.gully().group, { height: 0.9, distance: 2.1, yaw: 0.5 });
    if (id === 'me') return portrait(M.player(save.look).group, { height: 1.0, distance: 1.9 });
    const p = MAKERS[id]();
    return id === 'zuri' ? portrait(p.group, { height: 0.72, distance: 1.5 }) : portrait(p.group, { height: 1.0, distance: 1.9 });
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
  const SPEAK = Object.fromEntries((Object.keys(CAST) as CastId[]).map((id) => [id, speaker(id)])) as Record<CastId, Speaker>;
  const ME: Speaker = {
    get name() {
      return save.name;
    },
    role: 'You',
    voice: 330,
    portrait: () => {
      if (!portraits.has('me')) portraits.set('me', makePortrait('me'));
      return portraits.get('me')!;
    },
  };

  // ── The screen around the world ──
  const where = h('div', { class: 'si-where' });
  const goal = h('div', { class: 'si-goal', 'aria-live': 'polite' });
  const meta = h('div', { class: 'si-glass' });
  const top = h('div', { class: 'si-top panel' }, where, goal, meta);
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
  const menuBtn = opts.onMenu ? h('button', { class: 'btn si-tool', type: 'button', text: 'Settings', 'aria-label': 'Settings (Esc)', onclick: () => !busy && !stackTop() && opts.onMenu?.() }) : null;
  const tools = h('div', { class: 'si-tools' }, journalBtn, muteBtn, menuBtn);
  const prompt = h('div', { class: 'si-prompt', hidden: true });
  const act = h('button', { class: 'btn primary si-act', type: 'button', hidden: true, onclick: () => interact() });
  const keys = h('p', { class: 'si-keys', text: UI.keys });
  ui.append(top, tools, prompt, act, keys);
  const stick = new Stick(ui, (x, y) => input.setVirtual(x, y));

  // ── The island as the days go ──
  let evening = false;
  const setEvening = (on: boolean) => {
    evening = on;
    lp.setLighting(on ? LIGHTING.evening : LIGHTING.day);
    world.lighthouse.setLit(on);
    world.fire.setLit(on);
    audio.play(on ? 'si-evening' : 'si-day');
  };
  const refresh = () => {
    const jobs = today(save);
    const doneCount = jobs.filter((r) => jobState(save, r.id) === 'done').length;
    where.textContent = save.finished ? `${islandName(save)}, ${STAGE_NAMES[3]}` : `${islandName(save)}, day ${save.day} of ${DAYS}`;
    goal.textContent = nextStep(save).text;
    meta.textContent = save.finished ? `${save.glass} ${UI.glass}` : `Today: ${doneCount} of ${jobs.length} jobs done. ${save.glass} ${UI.glass}`;
  };
  const applyAll = () => {
    world.apply(save);
    refresh();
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

  /** Read a piece out in the talk box, a few lines at a time. */
  const readOut = async (who: Speaker, lines: string[]) => {
    const quoted: string[] = [];
    for (const l of lines) quoted.push(`"${l}"`);
    await talk.say(who, quoted, 'smile');
  };

  async function deliver(job: RequestDef): Promise<void> {
    const to = SPEAK[job.deliverTo];
    const piece = save.pieces[job.id];
    if (piece) await readOut(to, piece.lines.length > 4 && job.task.kind === 'letter' ? piece.lines.slice(1, -2) : piece.lines);
    await talk.say(to, job.thanks, 'proud');
    save.jobs[job.id] = 'done';
    const g = glassFor(piece?.rating ?? 1);
    save.glass += g;
    if (job.deliverTo === 'gully') gullyHappy = 2.5;
    audio.itemGet();
    toast(`+${g} ${UI.glass}`, 'reward');
    persist();
    applyAll();
    placeNpcs();
    if (job.after) await talk.say(to, job.after);
    if (dayDone(save)) {
      audio.levelUp();
      await talk.say(SPEAK.gully, save.day === DAYS ? 'Every job is done! The Story Festival is about to start at the lighthouse. Hurry!' : LINES.dayDone, 'proud');
    }
  }

  async function talkTo(who: CastId): Promise<void> {
    if (who === 'gully' && !save.morningRead) {
      await morningMail();
      return;
    }
    const a = talkAction(save, who);
    if (!a) {
      await talk.say(SPEAK[who], who === 'jo' && !bridgeFixed(save) ? LINES.bridgeClosed : LINES.idle[who]);
      return;
    }
    if (a.kind === 'deliver') await deliver(a.job);
    else if (a.kind === 'ask') {
      await talk.say(SPEAK[who], a.job.ask);
      save.jobs[a.job.id] = 'asked';
      persist();
      toast(`New job: ${a.job.title}`, 'info');
    } else await talk.say(SPEAK[who], a.job.remind);
  }

  async function morningMail(): Promise<void> {
    const names = [...new Set(today(save).map((r) => CAST[r.from].name.split(' ')[0]))];
    await talk.say(SPEAK.gully, LINES.morning(save.day, names));
    save.morningRead = true;
    persist();
  }

  async function useDesk(): Promise<void> {
    const jobs = deskJobs(save);
    if (!jobs.length) {
      toast(save.finished ? 'No writing jobs now. Reread your journal any time!' : 'No writing job right now. Ask a neighbor what they need!', 'hint');
      return;
    }
    const job = jobs.length === 1 ? jobs[0] : await pickJobCard(ui, jobs);
    if (!job) return;
    const kind = job.task.kind;
    const res = await openDesk(ui, job, { level: save.level, name: save.name, island: islandName(save), showModel: !save.modelsSeen.includes(kind), day: save.day });
    if (!save.modelsSeen.includes(kind)) save.modelsSeen.push(kind);
    if (!res) {
      persist();
      return;
    }
    save.pieces[job.id] = { lines: res.lines, rating: res.rating };
    save.jobs[job.id] = 'written';
    save.hints[kind] = (save.hints[kind] ?? 0) + res.misses;
    persist();
    toast(`Bring it to ${CAST[job.deliverTo].name}.`, 'info');
  }

  async function readBoard(id: RequestId): Promise<void> {
    const lines = save.pieces[id]?.lines;
    if (!lines) return;
    await talk.say(ME, lines.map((l) => l));
  }

  async function openShop(): Promise<void> {
    await shopCard(ui, save, (id) => {
      const d = DECOR.find((x) => x.id === id);
      if (!d || save.decor.includes(id) || save.glass < d.cost) return;
      save.glass -= d.cost;
      save.decor.push(id);
      audio.itemGet();
      persist();
      applyAll();
    });
  }

  async function storyCircle(): Promise<void> {
    if (!dayDone(save)) return;
    setEvening(true);
    const nana = npc('nana')!;
    nana.walker.x = PLACES.circle.x + 1.6;
    nana.walker.z = PLACES.circle.z - 0.6;
    nana.walker.y = ground.world.height(nana.walker.x, nana.walker.z);
    if (save.day === DAYS) {
      world.setFestival(true);
      await talk.say(SPEAK.nana, LINES.festival(islandName(save)), 'proud');
      // Each neighbor reads the best piece written for them.
      const by = new Map<CastId, RequestDef>();
      for (const r of REQUESTS) {
        const p = save.pieces[r.id];
        if (!p || r.id === 'festival') continue;
        const cur = by.get(r.deliverTo);
        if (!cur || (save.pieces[cur.id]?.rating ?? 0) < p.rating) by.set(r.deliverTo, r);
      }
      for (const who of ['gully', 'tomas', 'mele', 'kenji', 'jo', 'zuri'] as CastId[]) {
        const r = by.get(who);
        if (!r) continue;
        const lines = save.pieces[r.id]!.lines;
        await talk.say(SPEAK[who], [`My favorite is "${r.title}".`, `"${lines.find((l) => l.length > 12) ?? lines[0]}"`]);
      }
      await talk.say(SPEAK.nana, 'And now, the festival story, told by our new writer.');
      const story = save.pieces.festival?.lines ?? [];
      await readOut(ME, story);
      await talk.say(SPEAK.nana, [...LINES.festivalEnd], 'proud');
      endDay(save);
      persist();
      applyAll();
      talk.end();
      audio.levelUp();
      await doneCard(ui, save);
      return;
    }
    await talk.say(SPEAK.nana, [LINES.circleOpen(islandName(save), save.day), ...(CIRCLE_LINES[save.day] ?? [])]);
    // Nana reads the best piece of the day.
    const best = today(save)
      .filter((r) => save.pieces[r.id])
      .sort((a, b) => (save.pieces[b.id]!.rating ?? 0) - (save.pieces[a.id]!.rating ?? 0))[0];
    if (best) await talk.say(SPEAK.nana, [`Tonight, I\u2019ll read one piece aloud: "${best.title}".`, ...save.pieces[best.id]!.lines.slice(0, 4).map((l) => `"${l}"`)]);
    await talk.say(SPEAK.nana, LINES.goodnight);
    const wasBridge = bridgeFixed(save);
    endDay(save);
    persist();
    talk.end();
    if (bridgeFixed(save) !== wasBridge) ground = buildGround({ bridge: bridgeFixed(save) });
    setEvening(false);
    applyAll();
    placeNpcs();
    player.x = PLACES.porch.x + 1;
    player.z = PLACES.porch.z + 1.2;
    player.y = ground.world.height(player.x, player.z);
    player.route = null;
    cam.snap();
    await dayCard(ui, save.day, STAGE_NAMES[growth(save)]);
    if (save.day === 4) await talk.say(SPEAK.kenji, 'I fixed the old bridge over the creek last night. Orchard Hill is open! Jo is waiting for you up there.', 'proud');
    await morningMail();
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
      { id: 'gully', ...PLACES.gullyAsk, r: 2.0, label: UI.action.gully, go: () => talkTo('gully') },
      { id: 'shop', ...PLACES.shop, r: 1.6, label: UI.action.shop, go: openShop },
      { id: 'desk', ...PLACES.desk, r: 1.7, label: UI.action.desk, go: useDesk },
    ];
    for (const n of npcs) if (n.person.group.visible) out.push({ id: n.id, x: n.walker.x, z: n.walker.z, r: 1.8, label: UI.action[n.id], go: () => talkTo(n.id) });
    for (const id of world.shown) {
      const b = BOARDS[id];
      if (b) out.push({ id: `read-${id}`, x: b.x + Math.sin(b.ry) * 0.8, z: b.z + Math.cos(b.ry) * 0.8, r: 1.3, label: `${UI.action.read}: ${REQUEST[id].title}`, go: () => readBoard(id) });
    }
    if (dayDone(save) && !save.finished) out.push({ id: 'circle', ...PLACES.circle, r: 2.4, label: save.day === DAYS ? 'Start the Story Festival' : UI.action.circle, go: storyCircle });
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
    if (busy || stackTop()) return;
    if (a === 'interact') interact();
    else if (a === 'journal') openJournal();
    else if (a === 'mute') muteBtn.click();
    else if (a === 'menu') opts.onMenu?.();
    else if (a === 'grownups') opts.onGrownups?.();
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
      if (!n.person.group.visible) continue;
      stepWalker(n.walker, ground.world, { x: 0, z: 0 }, dt);
      const d = Math.hypot(player.x - n.walker.x, player.z - n.walker.z);
      if (d < 3.2 && !n.walker.moving) n.walker.facing = Math.atan2(player.x - n.walker.x, -(player.z - n.walker.z));
      placePerson(n.person, n.walker, t);
      const g = toGrid(ground.world, n.walker.x, n.walker.z);
      grid.setBlocker(n.id, g.gx, g.gy, 0.45 / ground.world.cell);
    }
    const mele = npc('mele')!;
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

    // The bakery's shutter rolls up once it opens.
    const sh = world.bakery.shutter;
    const want = jobState(save, 'recipe') === 'done' ? 0.95 : 0;
    sh.position.y += (2.03 + want - sh.position.y) * Math.min(1, dt * 3);

    const step = nextStep(save);
    const target = step.who ? (step.who === 'gully' ? PLACES.gullyAsk : (() => {
      const n = npc(step.who!);
      return n ? { x: n.walker.x, z: n.walker.z + 1.1 } : null;
    })()) : step.place === 'desk' ? PLACES.desk : step.place === 'circle' ? PLACES.circle : null;
    world.marker.visible = !!target && !busy && (step.who !== 'gully' || save.morningRead);
    if (target) world.marker.position.set(target.x, ground.world.height(target.x, target.z) + 0.06, target.z);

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

  const area: GameArea = { lp, save, player, ready: false };
  applyAll();
  placeNpcs();
  if (save.finished) {
    setEvening(true);
    world.setFestival(true);
  }
  lp.start();

  // ── The start ──
  const begin = async () => {
    cam.yaw = 0;
    cam.snap();
    if (save.started) {
      if (save.day > 1 || jobState(save, 'sign') !== 'new') {
        player.x = PLACES.porch.x + 1;
        player.z = PLACES.porch.z + 1.2;
        player.y = ground.world.height(player.x, player.z);
      }
      if (!evening) audio.play('si-day');
      area.ready = true;
      if (!save.morningRead && save.day > 1) await run(morningMail);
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
      save.morningRead = true;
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
