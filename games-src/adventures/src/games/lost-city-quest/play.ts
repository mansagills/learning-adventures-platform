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
import { BATTUTA_QUESTIONS, BEACH_CLUES, CAST, CLUES, DIG_CLUES, GOODS, HARBOR_CLUES, LINES, PALACE_CLUES, SONGO_CLUES, TALKS, TOWN_CLUES, TRADERS, UI, type AreaId, type CastId, type ClueId, type TraderId } from './content';
import { areaAt, buildIsland, clearThicket, inPalace, inStores, onSongo, PLACES, REEF, setSea, shoreZ, SONGO, TOWN, walkable } from './island';
import { lensDone, ringRadius } from './lens';
import { amani, battuta as makeBattuta, carried, DEFAULT_LOOK, explorer, kasa, mason, mwana as makeMwana, person, SKINS, swimPose, townsfolk, walkPose, zawadi, C, type ExplorerLook, type Person } from './models';
import { cityMapCard, digCard, domeCard, endCard, houseCard, journalCard, loadLook, lookCard, museumCard, planCard, saveLook, seasonCard, tideCard, tradeMapCard } from './panels';
import { addClue, addTool, beachCount, clueOpen, giveBowls, harborCount, newProgress, newUnlocks, nextStep, objective, palaceCount, reached, songoCount, totalStars, townCount, trade, type Progress, type Step } from './progress';
import { buildWorld } from './scene';
import { registerSongs } from './music';
import { clock, reefOpen, seaAt, tideWord, type TideTime } from './tide';
import type { LcqSave } from './save';

/**
 * Lost City Quest on Kilwa Kisiwani: the Landing Beach, the Great Mosque,
 * the old town and market, Husuni Kubwa on its cliff and the harbor, then
 * a boat trip to Songo Mnara and a visit from Ibn Battuta. Walk with the
 * keys, the thumb stick or a click; find the clues; set the tide; work out
 * the puzzles; and use the Story Lens to see each place long ago.
 */

/** Light for 1331: the same sun, a touch warmer. */
const PAST_LIGHT: Lighting = { ...LIGHTING.day, sun: 0xffe7bf, hemiGround: 0xd4ae72, sky: 0xbfe0f4, exposure: 1.05 };

export interface GameHandle {
  lp: LowpolyRenderer;
  progress: Progress;
  /** For tests and screenshots. */
  player: Walker;
  ready: boolean;
  /** Change the explorer's look (from the menu). */
  changeLook(): void;
}
/** The earlier name, kept for the look preview page. */
export type TestArea = GameHandle;

export type StartAt = 'beach' | 'mosque' | 'town' | 'market' | 'palace' | 'harbor' | 'songo' | 'finale';

export interface GameOptions {
  low?: boolean;
  /** Skip the make-your-explorer card and the opening talk (for screenshots). */
  quick?: boolean;
  /** Start partway through, with everything before done (for the look preview). */
  startAt?: StartAt;
  past?: boolean;
  /** A saved game to continue. */
  save?: LcqSave;
  /** Called whenever there is something worth saving. */
  onSave?: (s: LcqSave) => void;
  /** The game's menu (settings, For grown-ups, back to the title). */
  onMenu?: () => void;
}

interface Npc {
  id: CastId | 'builder';
  person: Person;
  walker: Walker;
  /** Shown today or in 1331. */
  when: 'today' | 'past';
}

/** Fill progress up to the start of a later part (look preview pages only). */
export function progressAt(at: StartAt): Progress {
  const p = newProgress();
  p.looked = true;
  if (at === 'beach') return p;
  for (const c of [...BEACH_CLUES, 'reef'] as ClueId[]) addClue(p, c);
  p.tideLow = true;
  p.talks.push('beach');
  if (at === 'mosque') return p;
  addClue(p, 'dome');
  p.domeSolved = p.hasLens = p.sawPast = true;
  p.talks.push('mosque');
  addTool(p, 'lens');
  addTool(p, 'trowel');
  if (at === 'town') return p;
  for (const c of TOWN_CLUES) addClue(p, c);
  if (at === 'market') return p;
  p.tradeAsked = p.tradeDone = p.tradeMapDone = true;
  p.traded = ['rehema', 'juma', 'salim'];
  p.talks.push('town');
  addTool(p, 'pouch');
  addTool(p, 'tradeMap');
  p.thicketSeen = p.cliffLow = true;
  if (at === 'palace') return p;
  p.palaceIn = p.planDone = p.palacePast = p.halfDoneSeen = true;
  for (const c of PALACE_CLUES) addClue(p, c);
  p.talks.push('palace');
  addTool(p, 'lantern');
  addTool(p, 'tideChart');
  if (at === 'harbor') return p;
  for (const c of HARBOR_CLUES) addClue(p, c);
  p.seasonDone = true;
  p.talks.push('harbor');
  addTool(p, 'boat');
  p.sailed = true;
  if (at === 'songo') return p;
  for (const c of SONGO_CLUES) addClue(p, c);
  p.houseDone = p.songoPast = p.homeAgain = true;
  p.talks.push('songo');
  return p;
}

export function startGame(host: HTMLElement, opts: GameOptions = {}): GameHandle {
  registerSongs();
  const stage = h('div', { class: 'lcq-stage' });
  const ui = h('div', { class: 'lcq-ui' });
  host.append(stage, ui);
  mountToasts(ui);
  const low = !!opts.low;
  const lp = new LowpolyRenderer(stage, {
    lighting: LIGHTING.day,
    lowDetail: low,
    controls: 'none',
    fov: { wide: 50, tall: 64 },
    shadowSize: 26,
  });
  const world = buildWorld(lp, { low });
  const island = buildIsland();
  const progress: Progress = opts.save ? opts.save.progress : opts.startAt ? progressAt(opts.startAt) : newProgress();
  const input = new Input();
  const talk = new Talk(ui);
  const cam = new FollowCam(lp.camera, { distance: 6.4, height: 3.2 });

  // ── People ──
  let look: ExplorerLook = opts.save?.look ?? loadLook() ?? DEFAULT_LOOK;
  let me = explorer(look);
  lp.scene.add(me.group);
  const player = newWalker(PLACES.start.x, PLACES.start.z, 0, island.world);
  // What the explorer carries in the market, held in front.
  const holding = new THREE.Group();
  lp.scene.add(holding);
  const setLook = (l: ExplorerLook) => {
    look = l;
    lp.scene.remove(me.group);
    me = explorer(l);
    lp.scene.add(me.group);
    portraits.delete('me');
  };

  const npcs: Npc[] = [];
  const addNpc = (id: Npc['id'], p: Person, at: { x: number; z: number }, facing: number, when: Npc['when']) => {
    const walker = newWalker(at.x, at.z, facing, island.world);
    lp.scene.add(p.group);
    npcs.push({ id, person: p, walker, when });
    return walker;
  };
  const npc = (id: Npc['id']) => npcs.find((n) => n.id === id)!;
  const makeRehema = () => person({ skin: SKINS[2], top: C.teal, trim: C.yellow, outfit: 'kanga', hat: 'wrap', hatColor: C.teal, scale: 1.12 });
  const makeJuma = () => person({ skin: SKINS[0], top: C.white, bottom: C.khaki, trim: C.red, outfit: 'kikoi', carry: 'block', scale: 1.14 });
  const makeSalim = () => person({ skin: SKINS[3], top: C.white, outfit: 'kanzu', hat: 'wrap', hatColor: C.purple, scale: 1.2 });
  const makeHalima = () => person({ skin: SKINS[1], top: C.purple, trim: C.gold, outfit: 'kanga', hat: 'wrap', hatColor: C.purple, carry: 'clipboard', scale: 1.14 });
  addNpc('zawadi', zawadi(), PLACES.zawadi, Math.PI * 0.9, 'today');
  addNpc('amani', amani(), PLACES.amani, Math.PI * 0.2, 'past');
  addNpc('mason', mason(), PLACES.mason, 0, 'past');
  addNpc('rehema', makeRehema(), PLACES.rehema, Math.PI, 'past');
  addNpc('juma', makeJuma(), PLACES.juma, 0, 'past');
  addNpc('salim', makeSalim(), PLACES.salim, Math.PI, 'past');
  addNpc('halima', makeHalima(), PLACES.halima, Math.PI * 0.8, 'past');
  addNpc('builder', mason(), PLACES.builder, -Math.PI / 2, 'past');
  addNpc('mwana', makeMwana(), PLACES.mwana, Math.PI, 'past');
  addNpc('battuta', makeBattuta(), PLACES.battuta, Math.PI * 0.6, 'past');
  /** Some people only turn up once the story reaches them. */
  const present = (id: Npc['id']) => (id === 'battuta' ? reached(progress, 'traveler') : true);
  // Townspeople in 1331 walk between two points, just to make the lanes busy.
  const routes: Array<[{ x: number; z: number }, { x: number; z: number }]> = [
    [
      { x: -6, z: -10 },
      { x: 2, z: 2 },
    ],
    [
      { x: 5, z: -8 },
      { x: -3, z: -11 },
    ],
    [
      { x: -10, z: -6 },
      { x: -12, z: 4 },
    ],
    [
      { x: 3, z: -30 },
      { x: -8, z: -30 },
    ],
    [
      { x: -27, z: -22.5 },
      { x: -15, z: -23.5 },
    ],
    [
      { x: -20.5, z: -19 },
      { x: -11, z: -19.5 },
    ],
  ];
  const strollers = routes.map(([a, b], i) => {
    const p = townsfolk(i);
    lp.scene.add(p.group);
    return { p, a, b, w: newWalker(a.x, a.z, 0, island.world), toB: true };
  });
  const turtle = kasa();
  lp.scene.add(turtle.group);
  const kasaPos = new THREE.Vector3(-3, 0, shoreZ(-3) + 1.6);

  // ── Portraits for the talk box ──
  const portraits = new Map<string, string>();
  const makers: Record<CastId, () => THREE.Object3D> = {
    zawadi: () => zawadi().group,
    kasa: () => kasa().group,
    amani: () => amani().group,
    mason: () => mason().group,
    rehema: () => makeRehema().group,
    juma: () => makeJuma().group,
    salim: () => makeSalim().group,
    halima: () => makeHalima().group,
    mwana: () => makeMwana().group,
    battuta: () => makeBattuta().group,
  };
  const speaker = (id: CastId): Speaker => ({
    name: CAST[id].name,
    role: CAST[id].role,
    voice: CAST[id].voice,
    portrait: () => {
      if (!portraits.has(id)) portraits.set(id, id === 'kasa' ? portrait(makers[id](), { height: 0.2, distance: 1.8, yaw: -0.6 }) : portrait(makers[id](), { height: 1.12, distance: 2.0 }));
      return portraits.get(id)!;
    },
  });
  const SPEAK = Object.fromEntries((Object.keys(CAST) as CastId[]).map((id) => [id, speaker(id)])) as Record<CastId, Speaker>;
  const BUILDER: Speaker = { name: 'A builder', role: 'Palace builder, 1331', voice: 175, portrait: () => SPEAK.mason.portrait('neutral') };

  // ── The screen around the world ──
  const goal = h('div', { class: 'lcq-goal', 'aria-live': 'polite' });
  const year = h('div', { class: 'lcq-year', text: UI.year.today });
  const carry = h('div', { class: 'lcq-carry', hidden: true });
  const top = h('div', { class: 'lcq-top panel' }, year, goal, carry);
  const journalBtn = h('button', { class: 'btn lcq-tool', type: 'button', text: 'Journal', 'aria-label': `${UI.journal} (J)`, onclick: () => openJournal() });
  const mapBtn = h('button', { class: 'btn lcq-tool', type: 'button', text: UI.map, 'aria-label': `${UI.map} (Tab)`, onclick: () => openMap() });
  const lensBtn = h('button', { class: 'btn primary lcq-tool lcq-lens-btn', type: 'button', text: UI.lens, hidden: true, onclick: () => useLens() });
  const tideBtn = h('button', { class: 'btn lcq-tool', type: 'button', text: UI.tideTool, hidden: true, onclick: () => void run(() => readTide('chart')) });
  const muteBtn = h('button', {
    class: 'btn lcq-tool',
    type: 'button',
    text: settings.muted ? 'Sound off' : 'Sound on',
    onclick: () => {
      updateSettings({ muted: !settings.muted });
      muteBtn.textContent = settings.muted ? 'Sound off' : 'Sound on';
    },
  });
  const menuBtn = h('button', { class: 'btn lcq-tool', type: 'button', text: UI.menu, hidden: !opts.onMenu, onclick: () => !busy && !stackTop() && opts.onMenu?.() });
  const tools = h('div', { class: 'lcq-tools' }, lensBtn, tideBtn, mapBtn, journalBtn, muteBtn, menuBtn);
  const prompt = h('div', { class: 'lcq-prompt', hidden: true });
  const act = h('button', { class: 'btn primary lcq-act', type: 'button', hidden: true, onclick: () => interact() });
  const keys = h('p', { class: 'lcq-keys', text: UI.keys });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 64), mat(0xfff2c4, { emissive: 0xffd36b, transparent: 0.75 }));
  ring.rotation.x = Math.PI / 2;
  ring.visible = false;
  lp.scene.add(ring);
  ui.append(top, tools, prompt, act, keys);
  const stick = new Stick(ui, (x, y) => input.setVirtual(x, y));
  // The lantern's glow in the dark storerooms.
  const glow = new THREE.PointLight(0xffc56b, 0, 5, 1.6);
  lp.scene.add(glow);

  // ── Time: today or 1331 ──
  let past = false;
  let lensT = -1;
  let lensFrom = { x: 0, z: 0 };
  let lensToPast = true;

  const objectiveText = () => {
    const s = nextStep(progress);
    if (s === 'market' && past) return 'Talk to Amani in the market';
    if (s === 'trade' && progress.bag === 'bowls') return 'Take the bowls to Amani';
    if (s === 'harborLens' && past) return 'Talk to Nahodha Salim on the harbor pier';
    if (s === 'traveler' && past) return 'Talk to Ibn Battuta on the beach by the harbor';
    return objective(progress);
  };

  const refreshGoal = () => {
    goal.textContent = objectiveText();
    lensBtn.hidden = !progress.hasLens;
    tideBtn.hidden = !progress.tools.includes('tideChart');
    carry.hidden = !progress.bag || !past;
    carry.textContent = progress.bag ? UI.carry(GOODS[progress.bag]) : '';
    holding.clear();
    if (progress.bag && past) holding.add(carried(progress.bag));
    placeZawadi();
    placeAmani();
    if (progress.palaceIn) {
      clearThicket(island);
      for (const b of world.thicket) b.visible = false;
    }
    for (const [id, m] of world.mounds) m.visible = !progress.clues.includes(id as ClueId) && progress.tools.includes('trowel');
    world.museum.visible = reached(progress, 'museum');
    placeSalim();
  };

  // Where Dr. Zawadi waits, by step. She walks there, or appears there if it is far or cut off.
  let zawadiGoal = '';
  function placeZawadi(teleport = false): void {
    const s = nextStep(progress);
    // She stays where she is while she asks about the beach, then walks up to the mosque.
    if (s === 'beachTalk') return;
    // The furthest step reached decides where she waits.
    const stops: Array<[Step, { x: number; z: number }]> = [
      ['museum', PLACES.museum],
      ['traveler', PLACES.zawadiHarbor],
      ['songo', PLACES.zawadiSongo],
      ['harbor', PLACES.zawadiHarbor],
      ['palaceFinds', PLACES.zawadiPalace],
      ['palace', PLACES.zawadiThicket],
      ['town', PLACES.zawadiTown],
      ['mosque', PLACES.zawadiMosque],
    ];
    const at = stops.find(([st]) => reached(progress, st))?.[1] ?? PLACES.zawadi;
    const key = `${at.x},${at.z}`;
    if (key === zawadiGoal) return;
    zawadiGoal = key;
    const w = npc('zawadi').walker;
    const far = Math.hypot(w.x - at.x, w.z - at.z) > 30;
    if (teleport || far || !routeTo(w, island.world, at)) {
      w.x = at.x;
      w.z = at.z;
      w.y = island.world.height(at.x, at.z);
      w.route = null;
    }
  }
  /** Nahodha Salim moves to his dhow at the harbor once his trade is done and the harbor is open. */
  function placeSalim(): void {
    const w = npc('salim').walker;
    const at = reached(progress, 'harbor') && progress.tradeDone ? PLACES.salimHarbor : PLACES.salim;
    if (Math.hypot(w.x - at.x, w.z - at.z) > 1) {
      w.x = at.x;
      w.z = at.z;
      w.y = island.world.height(at.x, at.z);
      w.route = null;
      w.facing = at === PLACES.salimHarbor ? 0 : Math.PI;
    }
  }
  function placeAmani(): void {
    const w = npc('amani').walker;
    const at = reached(progress, 'market') ? PLACES.amaniMarket : PLACES.amani;
    if (Math.hypot(w.x - at.x, w.z - at.z) > 1) {
      w.x = at.x;
      w.z = at.z;
      w.y = island.world.height(at.x, at.z);
    }
  }

  const setPast = (p: boolean) => {
    past = p;
    world.showTime(p);
    year.textContent = p ? (onSongo(player.x, player.z) ? UI.year.songo : UI.year.past) : UI.year.today;
    lensBtn.textContent = p ? UI.lensToToday : UI.lensToPast;
    lp.setLighting(p ? PAST_LIGHT : LIGHTING.day);
    audio.play(p ? 'lcq-1331' : 'lcq-today');
    syncSparkles();
    refreshGoal();
  };
  const syncSparkles = () => {
    for (const [id, sp] of world.sparkles) sp.visible = !past && !progress.clues.includes(id as ClueId) && clueOpen(progress, id as ClueId);
  };

  // ── Saving ──
  let hour: TideTime = opts.save?.hour ?? 12;
  const persist = () => {
    if (!opts.onSave) return;
    opts.onSave({ version: 1, progress, look, hour, pos: { x: player.x, z: player.z }, lowDetail: low });
  };
  const checkUnlocks = () => {
    for (const u of newUnlocks(progress)) {
      progress.unlocksSeen.push(u.stars);
      toast(UI.unlocked(u.label), 'reward');
    }
  };

  // ── Tide ──
  const setHour = (t: TideTime) => {
    hour = t;
    const level = seaAt(t);
    setSea(island, level);
    world.setSea(level);
    // Never leave the explorer standing in deep water.
    if (!walkable(island, player.x, player.z)) {
      const post = player.x > 28 ? PLACES.tidePost2 : PLACES.tideBoard;
      player.x = post.x;
      player.z = post.z + 1.2;
      player.route = null;
    }
  };
  setHour(hour);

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
      checkUnlocks();
      refreshGoal();
      syncSparkles();
      persist();
    }
  };

  interface Use extends Spot {
    label: string;
    go: () => Promise<void>;
  }

  const spot = (id: string) => world.spots.find((p) => p.id === id)!;
  const ALL_CLUES: ClueId[] = ['coral', 'lime', 'bowl', 'reef', 'dome', ...TOWN_CLUES, ...PALACE_CLUES, ...HARBOR_CLUES, ...SONGO_CLUES];

  const clueUse = (id: ClueId): Use | null => {
    const s = world.spots.find((p) => p.id === id);
    if (!s || past || progress.clues.includes(id) || !clueOpen(progress, id)) return null;
    return { ...s, label: UI.action[id], go: () => lookAtClue(id) };
  };

  const uses = (): Use[] => {
    const out: Use[] = [];
    for (const id of ALL_CLUES) {
      const u = clueUse(id);
      if (u) out.push(u);
    }
    const step = nextStep(progress);
    if (!past && progress.clues.includes('dome') && !progress.domeSolved) out.push({ ...spot('dome'), id: 'domePuzzle', label: UI.action.domePuzzle, go: () => solveDome() });
    if (!past) out.push({ ...spot('tide'), label: UI.action.tide, go: () => readTide('beach') });
    if (!past) out.push({ ...spot('tide2'), label: UI.action.tide2, go: () => readTide('cliff') });
    if (!past && !progress.palaceIn) out.push({ ...spot('thicket'), label: UI.action.thicket, go: () => seeThicket() });
    const onIsle = onSongo(player.x, player.z);
    if (!past && progress.tools.includes('boat') && !onIsle) out.push({ ...spot('sail'), label: UI.action.sail, go: () => sailTo('songo') });
    if (!past && onIsle) out.push({ ...spot('sailBack'), label: UI.action.sailBack, go: () => sailTo('kilwa') });
    for (const n of npcs) {
      if ((n.when === 'past') !== past || !present(n.id)) continue;
      if (n.id === 'amani' && step === 'market' && !past) continue;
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

  async function ask(area: AreaId): Promise<void> {
    if (progress.talks.includes(area)) return;
    await talk.say(SPEAK.zawadi, TALKS[area].lead);
    await talk.ask(SPEAK.zawadi, TALKS[area].question);
    progress.talks.push(area);
    toast(`Star earned: ${UI.stars} ${totalStars(progress)}`, 'reward');
  }

  async function lookAtClue(id: ClueId): Promise<void> {
    const clue = CLUES[id];
    if (id === 'store' && !progress.tools.includes('lantern')) {
      await talk.say(SPEAK.kasa, UI.tooDark);
      return;
    }
    if (DIG_CLUES.includes(id)) {
      talk.end();
      await digCard(ui, id as 'coin' | 'bead' | 'cache');
      world.mounds.get(id)!.visible = false;
    }
    audio.hint();
    await talk.say(SPEAK.zawadi, clue.card, 'curious');
    await talk.ask(SPEAK.zawadi, clue.question);
    addClue(progress, id);
    toast(`Added to your ${UI.journal}: ${clue.title}`, 'reward');
    if (BEACH_CLUES.includes(id) && beachCount(progress) === BEACH_CLUES.length) await talk.say(SPEAK.zawadi, [...LINES.beachDone]);
    if (id === 'reef') {
      await talk.say(SPEAK.zawadi, [...LINES.reefDone]);
      await ask('beach');
      placeZawadi();
    }
    if (TOWN_CLUES.includes(id) && townCount(progress) === TOWN_CLUES.length) await talk.say(SPEAK.zawadi, LINES.townClues);
    if (PALACE_CLUES.includes(id) && palaceCount(progress) === PALACE_CLUES.length) await talk.say(SPEAK.zawadi, LINES.palaceClues);
    if (HARBOR_CLUES.includes(id) && harborCount(progress) === HARBOR_CLUES.length && !progress.seasonDone) await talk.say(SPEAK.zawadi, LINES.harborClues);
    if (SONGO_CLUES.includes(id) && songoCount(progress) === SONGO_CLUES.length) await talk.say(SPEAK.zawadi, LINES.songoClues);
    if (id === 'dome') await solveDome();
  }

  async function solveDome(): Promise<void> {
    talk.end();
    await domeCard(ui);
    progress.domeSolved = true;
    progress.hasLens = true;
    addTool(progress, 'lens');
    await talk.say(SPEAK.zawadi, [...LINES.lensGive], 'proud');
  }

  async function readTide(which: 'beach' | 'cliff' | 'chart'): Promise<void> {
    if (which === 'beach' && beachCount(progress) < BEACH_CLUES.length && !progress.tideLow) {
      await talk.say(SPEAK.kasa, 'The tide chart! Find the clues on the sand first, then come back.');
      return;
    }
    if (which === 'beach' && !progress.tideLow) {
      await talk.say(SPEAK.zawadi, [LINES.tideIntro, LINES.tideAsk]);
      talk.end();
    }
    const openLine = which === 'cliff' ? LINES.tide2Open : LINES.tideOpen;
    const stillUnder = which === 'cliff' ? 'The rocks under the cliff are still under water.' : 'The rocks to the reef are still under water.';
    await tideCard(ui, hour, (t) => {
      setHour(t);
      if (reefOpen(t)) {
        if (which === 'beach' || (which === 'chart' && !progress.tideLow)) progress.tideLow = true;
        if (which === 'cliff' || (which === 'chart' && progress.thicketSeen)) progress.cliffLow = true;
        return `${clock(t)}: ${openLine}`;
      }
      return `${clock(t)}: the tide is ${tideWord(t)}. ${stillUnder}`;
    });
    if (reefOpen(hour)) await talk.say(SPEAK.kasa, which === 'cliff' ? LINES.kasaCliff : LINES.kasaReef);
  }

  async function seeThicket(): Promise<void> {
    if (!reached(progress, 'palace')) {
      await talk.say(SPEAK.kasa, 'Those bushes are full of thorns. Nobody can get through there.');
      return;
    }
    await talk.say(SPEAK.zawadi, [...LINES.thicket]);
    progress.thicketSeen = true;
  }

  async function tradeWith(id: TraderId): Promise<void> {
    const t = TRADERS[id];
    if (!progress.tradeAsked) {
      await talk.say(SPEAK[id], t.ask);
      return;
    }
    const r = trade(progress, id);
    if (r === 'done') await talk.say(SPEAK[id], t.done);
    else if (r === 'wants') {
      await talk.say(SPEAK[id], t.ask);
      if (progress.bag) toast(UI.carry(GOODS[progress.bag]), 'hint');
    } else {
      audio.correct();
      await talk.say(SPEAK[id], t.deal);
      toast(UI.carry(GOODS[progress.bag!]), 'reward');
    }
  }

  async function talkTo(id: Npc['id']): Promise<void> {
    const step = nextStep(progress);
    if (id === 'zawadi') {
      if (step === 'beachTalk') return ask('beach');
      if (step === 'mosqueTalk') return mosqueWrapUp();
      if (step === 'tradeBack') return townWrapUp();
      if (step === 'townTalk') return townWrapUp();
      if (step === 'plan') return palacePlan();
      if (step === 'palaceTalk') return palaceWrapUp();
      if (step === 'harborTalk') return harborWrapUp();
      if (step === 'house') return songoHouse();
      if (step === 'songoTalk') return songoWrapUp();
      if (step === 'finaleTalk') return finaleWrapUp();
      if (step === 'museum') return museumFinale();
      if (step === 'done' && progress.museumDone) {
        talk.end();
        await museumCard(ui, true);
        return;
      }
      if (step === 'palace' && Math.hypot(player.x - PLACES.zawadiThicket.x, player.z - PLACES.zawadiThicket.z) < 4) return seeThicket();
      if (step === 'mosque') return talk.say(SPEAK.zawadi, LINES.mosqueHello);
      return talk.say(SPEAK.zawadi, LINES.zawadiHint[step]);
    }
    if (id === 'amani') {
      if (step === 'market') {
        await talk.say(SPEAK.amani, [...LINES.amaniMarket]);
        progress.tradeAsked = true;
        progress.bag = 'coins';
        addTool(progress, 'pouch');
        toast(UI.carry(GOODS.coins), 'reward');
        return;
      }
      if (step === 'trade') {
        if (giveBowls(progress)) {
          audio.correct();
          await talk.say(SPEAK.amani, [...LINES.amaniThanks], 'proud');
          toast(`Star earned: ${UI.stars} ${totalStars(progress)}`, 'reward');
          await talk.say(SPEAK.amani, LINES.tradeBack);
          return;
        }
        return talk.say(SPEAK.amani, LINES.amaniWaiting);
      }
      return talk.say(SPEAK.amani, [...LINES.amani]);
    }
    if (id === 'mason') return talk.say(SPEAK.mason, [...LINES.mason]);
    if (id === 'salim' && reached(progress, 'harbor') && progress.tradeDone) return salimTrip();
    if (id === 'rehema' || id === 'juma' || id === 'salim') return tradeWith(id);
    if (id === 'mwana') return talk.say(SPEAK.mwana, [...LINES.mwana]);
    if (id === 'battuta') return battutaVisit();
    if (id === 'halima') return talk.say(SPEAK.halima, [...LINES.halima]);
    if (id === 'builder') return talk.say(BUILDER, LINES.builder);
  }

  async function mosqueWrapUp(): Promise<void> {
    await ask('mosque');
    addTool(progress, 'trowel');
    persist();
    await talk.say(SPEAK.zawadi, [...LINES.trowelGive]);
  }

  async function townWrapUp(): Promise<void> {
    if (!progress.tradeMapDone) {
      await talk.say(SPEAK.zawadi, LINES.zawadiTrade);
      talk.end();
      await tradeMapCard(ui);
      progress.tradeMapDone = true;
      addTool(progress, 'tradeMap');
      await talk.say(SPEAK.zawadi, LINES.mapGive);
    }
    await ask('town');
    await talk.say(SPEAK.zawadi, [...LINES.palaceGo]);
  }

  async function palaceArrive(): Promise<void> {
    progress.palaceIn = true;
    addTool(progress, 'lantern');
    placeZawadi(true);
    refreshGoal();
    addClue(progress, 'stair');
    persist();
    await talk.say(SPEAK.zawadi, [...LINES.palaceArrive]);
    toast(LINES.palaceArrive[2].replace('Take this', 'You got a'), 'reward');
    await talk.say(SPEAK.zawadi, CLUES.stair.card, 'curious');
    await talk.ask(SPEAK.zawadi, CLUES.stair.question);
    toast(`Added to your ${UI.journal}: ${CLUES.stair.title}`, 'reward');
  }

  async function palacePlan(): Promise<void> {
    talk.end();
    await planCard(ui);
    progress.planDone = true;
    toast(`Star earned: ${UI.stars} ${totalStars(progress)}`, 'reward');
    await talk.say(SPEAK.zawadi, LINES.palacePlanDone);
  }

  async function palaceWrapUp(): Promise<void> {
    await ask('palace');
    addTool(progress, 'tideChart');
    progress.halfDoneSeen = true;
    persist();
    await talk.say(SPEAK.zawadi, [...LINES.halfDone], 'proud');
    toast('You got a tide chart. Press Tide to read it anywhere.', 'reward');
  }

  // ── The harbor, Songo Mnara and the finale ──

  async function salimTrip(): Promise<void> {
    if (progress.seasonDone) return talk.say(SPEAK.salim, LINES.salimDone);
    await talk.say(SPEAK.salim, [...LINES.salimHarbor]);
    talk.end();
    await seasonCard(ui);
    progress.seasonDone = true;
    toast(`Star earned: ${UI.stars} ${totalStars(progress)}`, 'reward');
    await talk.say(SPEAK.salim, LINES.salimDone, 'proud');
  }

  async function harborWrapUp(): Promise<void> {
    await ask('harbor');
    // The boat comes with the star, so leaving mid-talk never strands the explorer.
    addTool(progress, 'boat');
    persist();
    await talk.say(SPEAK.zawadi, [...LINES.boatGive]);
  }

  /** The boat trip between the harbor and Songo Mnara. */
  let voyage: { from: THREE.Vector3; mid: THREE.Vector3; to: THREE.Vector3; t: number; dur: number; done: () => void } | null = null;
  const bezier = (v: NonNullable<typeof voyage>, k: number, out: THREE.Vector3) => {
    const a = (1 - k) * (1 - k);
    const b = 2 * (1 - k) * k;
    const c = k * k;
    return out.set(a * v.from.x + b * v.mid.x + c * v.to.x, 0, a * v.from.z + b * v.mid.z + c * v.to.z);
  };
  async function sailTo(dest: 'songo' | 'kilwa'): Promise<void> {
    const home = { x: PLACES.harborBoat.x, z: PLACES.harborBoat.z };
    const isle = { x: PLACES.songoBoat.x, z: PLACES.songoBoat.z };
    const [a, b] = dest === 'songo' ? [home, isle] : [isle, home];
    toast(LINES.sailing, 'hint');
    audio.hint();
    await new Promise<void>((resolve) => {
      voyage = {
        from: new THREE.Vector3(a.x, 0, a.z),
        mid: new THREE.Vector3(-16, 0, 31),
        to: new THREE.Vector3(b.x, 0, b.z),
        t: 0,
        dur: settings.reducedMotion ? 1.2 : 5,
        done: resolve,
      };
    });
    voyage = null;
    if (dest === 'songo') {
      placePlayer(PLACES.songoPier.x, PLACES.songoPier.z + 1.2, Math.PI);
      if (!progress.sailed) {
        progress.sailed = true;
        placeZawadi(true);
        await talk.say(SPEAK.zawadi, [...LINES.songoArrive]);
      }
    } else {
      placePlayer(PLACES.harborPier.x, PLACES.harborPier.z - 1.2, 0);
      if (!progress.homeAgain && reached(progress, 'sailHome')) {
        progress.homeAgain = true;
        placeZawadi(true);
        await talk.say(SPEAK.zawadi, [...LINES.travelerNews]);
      }
    }
    cam.yaw = -player.facing;
    cam.snap();
  }

  async function songoHouse(): Promise<void> {
    talk.end();
    await houseCard(ui);
    progress.houseDone = true;
    toast(`Star earned: ${UI.stars} ${totalStars(progress)}`, 'reward');
    await talk.say(SPEAK.zawadi, LINES.songoPlanDone);
  }

  async function songoWrapUp(): Promise<void> {
    await ask('songo');
    await talk.say(SPEAK.zawadi, LINES.sailBack);
  }

  async function battutaVisit(): Promise<void> {
    if (progress.battutaDone) return talk.say(SPEAK.battuta, LINES.battutaAfter);
    await talk.say(SPEAK.battuta, [...LINES.battutaHello]);
    for (const q of BATTUTA_QUESTIONS) await talk.ask(SPEAK.battuta, q);
    await talk.say(SPEAK.battuta, [...LINES.battutaDone], 'proud');
    progress.battutaDone = true;
    toast(LINES.battutaNote, 'hint');
    toast(`Star earned: ${UI.stars} ${totalStars(progress)}`, 'reward');
  }

  async function finaleWrapUp(): Promise<void> {
    await ask('finale');
    await talk.say(SPEAK.zawadi, LINES.zawadiHint.museum);
  }

  async function museumFinale(): Promise<void> {
    await talk.say(SPEAK.zawadi, [...LINES.museumIntro]);
    talk.end();
    await museumCard(ui);
    progress.museumDone = true;
    persist();
    toast(`Star earned: ${UI.stars} ${totalStars(progress)}`, 'reward');
    // Tell the site's player the game is finished (it shows a "Nice work!" banner).
    window.parent?.postMessage({ type: 'game-complete', score: totalStars(progress) }, '*');
    await talk.say(SPEAK.zawadi, [...LINES.ending], 'proud');
    talk.end();
    if (!progress.endSeen) {
      progress.endSeen = true;
      persist();
      await endCard(ui, totalStars(progress));
    }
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
    const step = nextStep(progress);
    if (lensToPast && !progress.sawPast) {
      progress.sawPast = true;
      void run(async () => {
        await talk.say(SPEAK.amani, [...LINES.amani]);
      });
    } else if (lensToPast && step === 'palaceLens' && inPalace(player.x, player.z)) {
      progress.palacePast = true;
      void run(() => talk.say(SPEAK.halima, [...LINES.halima]));
    } else if (lensToPast && step === 'songoLens' && onSongo(player.x, player.z)) {
      progress.songoPast = true;
      void run(() => talk.say(SPEAK.mwana, [...LINES.mwana]));
    } else if (lensToPast && step === 'harborLens' && areaAt(player.x, player.z) === 'harbor') {
      toast('Nahodha Salim is by his dhow on the pier.', 'hint');
    } else if (lensToPast && step === 'traveler' && areaAt(player.x, player.z) === 'harbor') {
      toast('A ship has just come in. Ibn Battuta is on the beach by the pier.', 'hint');
    } else if (lensToPast && step === 'market' && areaAt(player.x, player.z) !== 'town') {
      toast('The market is in the old town, west of the mosque.', 'hint');
    } else if (!lensToPast) {
      if (step === 'mosqueTalk') void run(async () => {
        await talk.say(SPEAK.zawadi, LINES.backToToday);
        await mosqueWrapUp();
      });
      else if (step === 'tradeBack') void run(townWrapUp);
      else if (step === 'palaceTalk') void run(palaceWrapUp);
      else if (step === 'harborTalk') void run(harborWrapUp);
      else if (step === 'songoTalk') void run(songoWrapUp);
      else if (step === 'finaleTalk') void run(finaleWrapUp);
      else void run(() => talk.say(SPEAK.zawadi, LINES.backToToday));
    }
    refreshGoal();
    persist();
  };

  function openJournal(): void {
    if (busy || stackTop()) return;
    journalCard(ui, progress.clues, ALL_CLUES, progress);
  }

  /** Where the next goal is, for the map's red ring. */
  const goalSpot = (): { x: number; z: number } | null => {
    const s: Step = nextStep(progress);
    const firstMissing = (list: ClueId[]) => list.find((c) => !progress.clues.includes(c));
    const where: Partial<Record<Step, { x: number; z: number } | null>> = {
      beach: firstMissing(BEACH_CLUES) ? spot(firstMissing(BEACH_CLUES)!) : null,
      tide: PLACES.tideBoard,
      reef: REEF,
      mosque: PLACES.domeRoom,
      dome: PLACES.domeRoom,
      town: firstMissing(TOWN_CLUES) ? spot(firstMissing(TOWN_CLUES)!) : null,
      market: { x: (TOWN.market.x0 + TOWN.market.x1) / 2, z: (TOWN.market.z0 + TOWN.market.z1) / 2 },
      trade: PLACES.amaniMarket,
      palace: PLACES.zawadiThicket,
      palaceTide: PLACES.tidePost2,
      stair: PLACES.stairTop,
      palaceFinds: firstMissing(PALACE_CLUES) ? spot(firstMissing(PALACE_CLUES)!) : null,
      plan: PLACES.zawadiPalace,
      palaceLens: PLACES.zawadiPalace,
      harbor: firstMissing(HARBOR_CLUES) ? spot(firstMissing(HARBOR_CLUES)!) : null,
      harborLens: PLACES.salimHarbor,
      harborTalk: PLACES.zawadiHarbor,
      sail: PLACES.harborPier,
      songo: firstMissing(SONGO_CLUES) ? spot(firstMissing(SONGO_CLUES)!) : null,
      house: PLACES.zawadiSongo,
      songoLens: { x: (SONGO.house.x0 + SONGO.house.x1) / 2, z: (SONGO.house.z0 + SONGO.house.z1) / 2 },
      songoTalk: PLACES.zawadiSongo,
      sailHome: PLACES.songoPier,
      traveler: PLACES.battuta,
      finaleTalk: PLACES.zawadiHarbor,
      museum: PLACES.museum,
    };
    return where[s] ?? null;
  };

  function openMap(): void {
    if (busy || stackTop()) return;
    cityMapCard(ui, progress, { x: player.x, z: player.z }, goalSpot());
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
    else if (k === 'tab' && !e.shiftKey && document.activeElement === document.body) {
      e.preventDefault();
      openMap();
    }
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
  window.addEventListener('pagehide', () => persist());

  // ── Every frame ──
  const tmp = new THREE.Vector3();
  const placePerson = (p: Person, w: Walker, t: number) => {
    p.group.position.set(w.x, w.y, w.z);
    p.group.rotation.y = Math.PI - w.facing;
    walkPose(p, w.phase, w.moving, t);
  };
  let saveClock = 0;
  lp.onFrame((dt, t) => {
    // Characters stand in the way (round blockers); the grid forgets them each frame.
    const grid = island.world.grid;
    grid.clearDynamic();
    for (const n of npcs) {
      const shown = (n.when === 'past') === past && present(n.id);
      n.person.group.visible = shown;
      if (!shown && n.id !== 'zawadi') continue;
      stepWalker(n.walker, island.world, { x: 0, z: 0 }, dt);
      if (!shown) continue;
      // Face the explorer when close, otherwise the way they walk.
      const d = Math.hypot(player.x - n.walker.x, player.z - n.walker.z);
      if (d < 3 && !n.walker.moving) n.walker.facing = Math.atan2(player.x - n.walker.x, -(player.z - n.walker.z));
      placePerson(n.person, n.walker, t);
    }
    for (const n of npcs)
      if ((n.when === 'past') === past && present(n.id)) {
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
    if (voyage) {
      // On the boat: the ferry follows a curve round the reefs, with the explorer on deck.
      voyage.t += dt;
      const k = Math.min(1, voyage.t / voyage.dur);
      const e = k * k * (3 - 2 * k);
      const p0 = bezier(voyage, e, new THREE.Vector3());
      const p1 = bezier(voyage, Math.min(1, e + 0.02), new THREE.Vector3());
      const sea = world.sea.position.y;
      world.ferry.position.set(p0.x, sea - 0.15 + Math.sin(t * 1.4) * 0.04, p0.z);
      if (p1.distanceToSquared(p0) > 1e-6) world.ferry.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      player.x = p0.x;
      player.z = p0.z;
      player.y = sea + 0.25;
      player.facing = Math.PI - world.ferry.rotation.y;
      player.moving = false;
      if (k >= 1) voyage.done();
    } else {
      stepWalker(player, island.world, dir, dt);
      // The boat waits at whichever pier the explorer is near.
      const dock = onSongo(player.x, player.z) ? PLACES.songoBoat : PLACES.harborBoat;
      world.ferry.position.set(dock.x, world.sea.position.y - 0.15 + Math.sin(t * 1.3) * 0.03, dock.z);
      world.ferry.rotation.y = onSongo(player.x, player.z) ? Math.PI : 0;
    }
    placePerson(me, player, t);
    holding.position.set(player.x + Math.sin(player.facing) * 0.35, player.y + 0.75, player.z - Math.cos(player.facing) * 0.35);
    holding.rotation.y = Math.PI - player.facing;

    // Arriving at the top of the sea stair.
    if (free && !progress.palaceIn && Math.hypot(player.x - PLACES.stairTop.x, player.z - PLACES.stairTop.z) < 1.6) void run(palaceArrive);
    // Walking up to the thicket the first time.
    if (free && !progress.thicketSeen && nextStep(progress) === 'palace' && Math.hypot(player.x - PLACES.zawadiThicket.x, player.z - PLACES.zawadiThicket.z) < 3.5) void run(seeThicket);
    // Seeing the palace in 1331.
    if (past && free && nextStep(progress) === 'palaceLens' && inPalace(player.x, player.z)) {
      progress.palacePast = true;
      refreshGoal();
    }
    if (past && free && nextStep(progress) === 'songoLens' && onSongo(player.x, player.z)) {
      progress.songoPast = true;
      refreshGoal();
    }

    // The lantern lights the storerooms.
    const lit = progress.tools.includes('lantern') && inStores(player.x, player.z);
    glow.intensity += ((lit ? 2.2 : 0) - glow.intensity) * Math.min(1, dt * 4);
    glow.position.set(player.x, player.y + 1.4, player.z);

    // Kasa swims along the shore near the explorer, or beside the rocks.
    let wantX: number;
    let wantZ: number;
    if (voyage) {
      // Kasa swims ahead of the boat and shows the way.
      const ahead = bezier(voyage, Math.min(1, voyage.t / voyage.dur + 0.12), new THREE.Vector3());
      wantX = ahead.x;
      wantZ = ahead.z;
    } else if (onSongo(player.x, player.z)) {
      // Off the north shore of Songo Mnara.
      wantX = THREE.MathUtils.clamp(player.x, -14, 14);
      const f = Math.max(0, 1 - (wantX / SONGO.rx) ** 2);
      wantZ = SONGO.c.z - SONGO.rz * Math.sqrt(f) - 2;
    } else {
      const onRocks = player.z > shoreZ(player.x) - 0.5;
      wantX = onRocks ? player.x + 1.6 : THREE.MathUtils.clamp(player.x, -28, 66);
      wantZ = onRocks ? player.z + 0.6 : Math.max(shoreZ(wantX) + 1.6, Math.min(player.z + 4, wantX > 30 ? shoreZ(wantX) + 3 : REEF.z - REEF.r - 1));
    }
    tmp.set(wantX, 0, wantZ);
    const before = kasaPos.clone();
    kasaPos.lerp(tmp, Math.min(1, dt * (voyage ? 3 : 0.9)));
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
    // Lift away the roof over the explorer so the camera can see inside.
    if (lensT < 0)
      for (const r of world.roofs) {
        if (r.past !== past) continue;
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

    saveClock += dt;
    if (saveClock > 20) {
      saveClock = 0;
      if (free) persist();
    }
  });

  const area: GameHandle = { lp, progress, player, ready: false, changeLook: () => {} };
  lp.start();

  // ── The start ──
  const placePlayer = (x: number, z: number, facing = 0) => {
    player.x = x;
    player.z = z;
    player.y = island.world.height(x, z);
    player.facing = facing;
    player.route = null;
  };
  const begin = async () => {
    refreshGoal();
    placeZawadi(true);
    syncSparkles();
    cam.yaw = 0;
    if (opts.save) {
      const pos = opts.save.pos;
      if (pos && walkable(island, pos.x, pos.z)) placePlayer(pos.x, pos.z);
      else if (progress.palaceIn) placePlayer(PLACES.zawadiPalace.x, PLACES.zawadiPalace.z + 2);
      cam.yaw = -player.facing;
      cam.snap();
      audio.play('lcq-today');
      area.ready = true;
      if (!progress.looked) void run(makeExplorer);
      return;
    }
    if (opts.startAt && opts.startAt !== 'beach') {
      const at = {
        mosque: { x: PLACES.mosqueDoor.x, z: PLACES.mosqueDoor.z + 1.5 },
        town: { x: PLACES.zawadiTown.x - 1.5, z: PLACES.zawadiTown.z },
        market: { x: -21.5, z: -21 },
        palace: { x: PLACES.zawadiThicket.x - 1.5, z: PLACES.zawadiThicket.z + 1 },
        harbor: { x: PLACES.zawadiHarbor.x - 1.5, z: PLACES.zawadiHarbor.z + 0.5 },
        songo: { x: PLACES.songoLand.x, z: PLACES.songoLand.z },
        finale: { x: PLACES.zawadiHarbor.x - 1.5, z: PLACES.zawadiHarbor.z + 0.5 },
      }[opts.startAt];
      const face: Partial<Record<StartAt, number>> = { town: -Math.PI / 2, market: -Math.PI / 2, palace: Math.PI / 2, songo: Math.PI, harbor: -Math.PI / 2, finale: -Math.PI / 2 };
      placePlayer(at.x, at.z, face[opts.startAt] ?? 0);
      if (opts.startAt === 'palace' && opts.past) {
        // Straight into the palace in 1331, with its clues done.
        progress.palaceIn = true;
        for (const c of PALACE_CLUES) addClue(progress, c);
        addTool(progress, 'lantern');
        progress.planDone = true;
        placePlayer(51.5, -6, 0);
        setPast(true);
      } else if (opts.past) {
        if (opts.startAt === 'mosque') {
          addClue(progress, 'dome');
          progress.domeSolved = progress.hasLens = progress.sawPast = true;
          addTool(progress, 'lens');
        }
        setPast(true);
      }
      placeZawadi(true);
      cam.yaw = -player.facing;
      cam.snap();
      refreshGoal();
      syncSparkles();
      area.ready = true;
      return;
    }
    cam.snap();
    if (opts.quick) {
      progress.looked = true;
      refreshGoal();
      area.ready = true;
      return;
    }
    area.ready = true;
    await run(makeExplorer);
  };
  async function makeExplorer(): Promise<void> {
    const l = await lookCard(ui, look, (v) => setLook(v), totalStars(progress));
    setLook(l);
    saveLook(l);
    progress.looked = true;
    audio.unlock();
    audio.play('lcq-today');
    await talk.say(SPEAK.zawadi, [...LINES.intro]);
    await talk.say(SPEAK.zawadi, LINES.kasaHello);
    await talk.say(SPEAK.kasa, LINES.kasaTip);
    await talk.say(SPEAK.zawadi, LINES.firstJob);
  }
  area.changeLook = () =>
    void run(async () => {
      const l = await lookCard(ui, look, (v) => setLook(v), totalStars(progress));
      setLook(l);
    });
  void begin();
  return area;
}

/** The look preview page's name for the game. */
export const startTestArea = startGame;
