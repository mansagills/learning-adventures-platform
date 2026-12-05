import * as THREE from 'three';
import { ChaseCam } from '../../kit/race/chaseCam';
import { DEFAULT_ROLL, newRoll, stepRoll, type RollInput, type RollTuning } from '../../kit/race/roll';
import { type Lighting, LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { settings, touchControlsVisible } from '../../kit/systems/settings';
import { speak, stopSpeaking } from '../../kit/systems/speech';
import { h } from '../../kit/ui/dom';
import { portrait } from '../../kit/world/lowpoly/portrait';
import { CAST, GUIDE, HOST_LINES, ROCK_FORMS, TRACK_WORDS, UI, type Question } from './content';
import type { Rock } from './cycle';
import { fill, guideLine, meterFor, pathFor, raceProgress, rockFor, sideOf, sizeFor, steerHelp } from './guide';
import { iconEl } from './icons';
import { anaQuispe, beaLindqvist, blaze, noorRahman, racer, sioneTaufa, steamPuff } from './models';
import { PICS } from './pics';
import { buildWorld } from './scene';
import { buildTrack, type TrackId } from './tracks';

/**
 * One race on any track: roll along the main road, answer the question at
 * each glowing gate, pick a way at the fork, and finish as the rock that
 * way makes. The rival, Blaze, always takes the way his wrong idea points
 * to, and the host puts him right on the finish card.
 */

export interface Gear {
  /** Pumice tires: a little faster on water. */
  float?: boolean;
  /** A basalt heat shield: a little faster on lava. */
  heatShield?: boolean;
  /** Quartz bumpers: lose less speed on the walls. */
  bumpers?: boolean;
}

export interface AnswerInfo {
  correct: boolean;
  firstTry: boolean;
  /** 0 = no help, 1 = the nudge, 2 = the picture and the outline. */
  hintRung: number;
  /** The mistake behind the first wrong answer, if any. */
  mistake: string | null;
}

export interface RaceResult {
  track: TrackId;
  rock: Rock;
  orderMet: boolean;
  place: number;
  /** Gates answered right the first time. */
  stars: number;
  /** The way taken at the fork. */
  path?: string;
  /** Seconds spent racing, from the start to the finish line (question stops don't count). */
  seconds?: number;
  action: RaceAction;
}

/** The finish card's buttons: back to the pit, race again, or (in the Grand Prix) the next stage. */
export type RaceAction = 'pit' | 'again' | 'next';

/** A Grand Prix stage: which one, and the chain of rocks on the Chain Card. */
export interface RaceStage {
  n: number;
  of: number;
  chain: Rock[];
}

export interface RaceOptions {
  track: TrackId;
  /** The rock on the Order Card. */
  order: Rock;
  lighting: Lighting;
  low?: boolean;
  /** Higher, smoother camera (also on with reduced motion). */
  steady?: boolean;
  /** Gentler speed, softer walls and a double jump. */
  easy?: boolean;
  gear?: Gear;
  /** Start as this rock instead of the track's own (the Grand Prix carries your rock on). */
  start?: Rock;
  /** In the Grand Prix: the stage and the Chain Card. */
  stage?: RaceStage;
  /** The question for gate `i` (0 is on the main road). */
  ask(i: number): Question;
  onAnswer?(q: Question, info: AnswerInfo): void;
  onDone?(result: RaceResult): void;
}

export interface RaceDebug {
  ready: boolean;
  phase: Phase;
  track: TrackId;
  path: string;
  s: number;
  x: number;
  speed: number;
  /** Distance to the fork while on the main road (null after it). */
  forkAhead: number | null;
  /** The step the on-screen guide shows (1 to 4). */
  guideStep: number;
  /** The guide's words right now. */
  guideText: string;
  /** Across-the-road places of each fork choice, for a test player. */
  forkTargets: Record<string, number>;
  /** Where each way ends, as a rock. */
  results: Record<string, Rock>;
  finished: Rock | null;
  orderMet: boolean | null;
  place: number | null;
  stars: number;
  gatesAnswered: number;
  fps: number;
  /** Answer the open question (0, 1 or 2), for a test player. */
  answer(i: number): void;
  /** Press a finish card button, for a test player. */
  done(action: RaceAction): void;
}

export interface RaceHandle extends RaceDebug {
  /** Stop the race and free its graphics. */
  destroy(): void;
}

type Phase = 'intro' | 'race' | 'question' | 'finish';

declare global {
  interface Window {
    __rcr?: RaceDebug;
  }
}

const DARK_SKY = new THREE.Color(0x140b08);
const DEEP_SEA = new THREE.Color(0x0e3a5a);

const HOSTS: Record<string, () => { group: THREE.Group }> = { ana: anaQuispe, noor: noorRahman, bea: beaLindqvist, sione: sioneTaufa };
const portraits = new Map<string, string>();
function hostPic(id: string): string {
  if (!portraits.has(id)) portraits.set(id, portrait((HOSTS[id] ?? anaQuispe)().group, { height: 1.18, distance: 2.2 }));
  return portraits.get(id)!;
}


export function startRace(stage: HTMLElement, ui: HTMLElement, opts: RaceOptions): RaceHandle {
  const lp = new LowpolyRenderer(stage, {
    controls: 'none',
    lighting: opts.lighting,
    lowDetail: opts.low,
    fov: { wide: 60, tall: 74 },
    shadowSize: 28,
  });
  lp.camera.far = 420;
  const track = buildTrack(opts.track, opts.start);
  // A Grand Prix stage can start as another rock than usual, so the finish card explains the rock itself.
  const ownStart = !opts.start || opts.start === buildTrack(opts.track).start;
  const words = TRACK_WORDS[track.id];
  const host = CAST[words.host];
  const world = buildWorld(lp, track, { low: opts.low });
  const goal = opts.order;
  const steady = !!opts.steady || settings.reducedMotion;
  const cam = new ChaseCam(lp.camera, track.graph, { steady });
  const listen = new AbortController();
  const on = { signal: listen.signal };
  const gear = opts.gear ?? {};
  const baseTune: RollTuning = opts.easy ? { ...DEFAULT_ROLL, accel: 11, maxSpeed: 30, wallLoss: 0.08 } : { ...DEFAULT_ROLL };
  if (gear.bumpers) baseTune.wallLoss *= 0.35;
  const waterTune: RollTuning = gear.float ? { ...baseTune, accel: baseTune.accel * 1.2 } : baseTune;
  const lavaTune: RollTuning = gear.heatShield ? { ...baseTune, accel: baseTune.accel * 1.2 } : baseTune;
  const trunkId = track.trunk;
  const fork = track.forks.find((f) => f.id === track.fork)!;

  // ── The racers ──
  const me = racer();
  me.setForm(track.start);
  lp.scene.add(me.group);
  const rival = blaze();
  lp.scene.add(rival.group);
  const roll = newRoll(3, 0);
  let path = trunkId;
  let phase: Phase = 'intro';
  let finished: Rock | null = null;
  let raceSeconds = 0;
  let place: number | null = null;
  let stars = 0;
  let gatesAnswered = 0;
  const gatesDone = new Set<number>();
  const boostsUsed = new Set<string>();
  let jumpHeld = false;
  let airJumps = 0;
  const rivalPath = words.rival.path;
  const route = (id: string) => [trunkId, id];
  const rivalLen = track.graph.routeLength(route(rivalPath));
  const trunkLen = track.graph.path(trunkId).length;
  let rivalFrac = 0;
  let rivalSpin = 0;
  let rivalSaid = false;

  // ── Lighting: dark in the tunnels, blue under the sea, bright in the open ──
  const base = { sun: opts.lighting.sunIntensity, hemi: opts.lighting.hemiIntensity, sky: new THREE.Color(opts.lighting.sky), fog: new THREE.Color(opts.lighting.fog) };
  let dark = track.graph.path(track.trunk).samples[0].kind === 'tunnel' ? 1 : 0;
  let wet = 0;

  // ── Screen pieces ──
  const top = h('div', { class: 'rcr-top' });
  const goalForm = ROCK_FORMS[goal];
  const chainLine = opts.stage ? h('span', { class: 'rcr-chain' }, ...opts.stage.chain.map((r, i) => h('i', { class: i === opts.stage!.n ? 'now' : i < opts.stage!.n ? 'done' : '' }, ROCK_FORMS[r]?.name ?? r))) : null;
  const orderBox = h(
    'div',
    { class: 'rcr-order rcr-panel' },
    iconEl('card'),
    h('div', {}, h('small', {}, opts.stage ? `${UI.chain} · ${UI.stage(opts.stage.n, opts.stage.of)}` : UI.order), h('b', {}, `Finish as ${goalForm?.name ?? goal}`), chainLine ?? h('span', {}, goalForm?.fact ?? '')),
  );
  const clockLabel = h('b', {}, words.clock[0]);
  const clockBox = h('div', { class: 'rcr-clock rcr-panel', role: 'status', 'aria-live': 'polite' }, iconEl('clock'), h('div', {}, h('small', {}, UI.clock), clockLabel, h('span', {}, UI.clockNote)));
  const starNum = h('b', {}, '0');
  const starBox = h('div', { class: 'rcr-stars rcr-panel', title: UI.stars }, iconEl('star'), starNum);
  // The meter: size on the River Run, pressed and glued in Layer Bay, heat on the Deep Squeeze.
  const meter0 = meterFor(track, track.trunk, 0);
  const sizeFill = h('i', {});
  const meterName = meter0 ? UI.meter[meter0.kind] : '';
  const bandEl = meter0?.band ? h('b', { class: 'rcr-band', style: `left:${meter0.band[0] * 100}%;width:${(meter0.band[1] - meter0.band[0]) * 100}%`, title: UI.changeBand }) : null;
  const sizeBox = meter0
    ? h(
        'div',
        { class: `rcr-size rcr-size-${meter0.kind} rcr-panel`, title: meterName },
        h('small', {}, meterName),
        h('span', { class: 'rcr-size-bar' }, bandEl, sizeFill),
        meter0.band ? h('em', { class: 'rcr-size-note' }, UI.changeBand) : null,
      )
    : null;
  top.append(orderBox, h('div', { class: 'rcr-top-right' }, starBox, sizeBox, clockBox));
  ui.append(top);

  // The guide: what to do right now, and how far along the race you are.
  const goalPath = pathFor(track, goal);
  const goalSide = sideOf(fork, goalPath);
  const stepLabel = h('small', {}, GUIDE.now(1));
  const guideText = h('b', {}, words.climb);
  const meDot = h('i', { class: 'rcr-dot rcr-dot-me', title: GUIDE.you });
  const rivalDot = h('i', { class: 'rcr-dot rcr-dot-rival', title: GUIDE.rival });
  const branchFill = h('span', { class: 'rcr-strip-branch' });
  const gateAt = (track.gates[0].s / trunkLen) * 50;
  const strip = h(
    'div',
    { class: 'rcr-strip', 'aria-hidden': 'true' },
    h('span', { class: 'rcr-strip-main' }),
    branchFill,
    h('em', { class: 'rcr-mark', style: 'left:0%' }, GUIDE.progress.start),
    h('em', { class: 'rcr-mark rcr-mark-gate', style: `left:${gateAt}%` }, GUIDE.progress.gate),
    h('em', { class: 'rcr-mark rcr-mark-fork', style: 'left:50%' }, GUIDE.progress.fork),
    h('em', { class: 'rcr-mark rcr-mark-end', style: 'left:100%' }, GUIDE.progress.finish),
    rivalDot,
    meDot,
  );
  const guideArrow = h('span', { class: 'rcr-guide-arrow' });
  const guide = h('div', { class: 'rcr-guide rcr-panel hide', role: 'status', 'aria-live': 'polite' }, guideArrow, h('div', { class: 'rcr-guide-words' }, stepLabel, guideText), strip);
  top.append(guide);

  // The fork signs, left to right.
  const signs = h('div', { class: `rcr-signs rcr-signs-${fork.choices.length}`, 'aria-hidden': 'true' });
  const ordered = [...fork.choices].sort((a, b) => a.offset - b.offset);
  const signEls = ordered.map((c) => {
    const side = sideOf(fork, c.path);
    const way = words.ways[c.path];
    const rock = rockFor(track, c.path)!;
    const mine = c.path === goalPath;
    const el = h(
      'div',
      { class: `rcr-sign rcr-sign-${side}${mine ? ' mine' : ''}`, style: `--way:#${way.color.toString(16).padStart(6, '0')}` },
      h('div', { class: 'rcr-sign-dir' }, iconEl(side === 'middle' ? 'push' : side), h('span', {}, GUIDE[side])),
      h('b', {}, way.sign),
      h('span', {}, `Makes ${ROCK_FORMS[rock]?.name ?? rock}, in ${way.time}`),
      mine && h('em', { class: 'rcr-sign-chip' }, iconEl('card'), GUIDE.yourOrder),
      h('em', { class: 'rcr-sign-here' }, GUIDE.heading),
    );
    signs.append(el);
    return { el, path: c.path };
  });
  ui.append(signs);

  const toast = h('div', { class: 'rcr-toast', role: 'status', 'aria-live': 'polite' });
  ui.append(toast);
  let toastTimer = 0;
  const say = (line: string, seconds = 3.5, who?: string) => {
    toast.replaceChildren(...(who ? [h('b', {}, `${who}: `)] : []), line);
    toast.classList.toggle('rival', who === GUIDE.rival);
    toast.classList.add('show');
    toastTimer = seconds;
    speak(line);
  };

  const pic = hostPic(words.host);

  // ── Input ──
  const keys = new Set<string>();
  const held = { left: false, right: false, push: false, brake: false, jump: false };
  window.addEventListener(
    'keydown',
    (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k) && phase === 'race') e.preventDefault();
      keys.add(k);
    },
    on,
  );
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()), on);
  window.addEventListener('blur', () => keys.clear(), on);
  const lanes = fork.choices.map((c) => c.offset);
  const input = (): RollInput => ({
    throttle: phase !== 'race' ? 0 : keys.has('arrowup') || keys.has('w') || held.push ? 1 : 0.6,
    brake: phase === 'finish' || keys.has('arrowdown') || keys.has('s') || held.brake,
    steer:
      phase !== 'race'
        ? 0
        : steerHelp({
            steer: (keys.has('arrowright') || keys.has('d') || held.right ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') || held.left ? 1 : 0),
            x: roll.x,
            vx: roll.vx,
            forkAhead: path === trunkId ? trunkLen - roll.s : null,
            lanes,
          }),
    jump: phase === 'race' && (keys.has(' ') || held.jump),
  });

  if (touchControlsVisible()) {
    const pad = h('div', { class: 'rcr-touch' });
    const hold = (name: keyof typeof held, icon: string, label: string) => {
      const b = h('button', { class: `rcr-touch-btn rcr-touch-${name}`, type: 'button', 'aria-label': label }, iconEl(icon), h('span', {}, label));
      const down = (e: Event) => {
        e.preventDefault();
        held[name] = true;
      };
      const off = () => (held[name] = false);
      b.addEventListener('pointerdown', down);
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
      b.addEventListener('pointerleave', off);
      return b;
    };
    pad.append(h('div', { class: 'rcr-touch-side' }, hold('left', 'left', 'Left'), hold('right', 'right', 'Right')), h('div', { class: 'rcr-touch-side' }, hold('jump', 'jump', 'Jump'), hold('push', 'push', 'Push')));
    ui.append(pad);
  }

  // ── The intro card ──
  const orderLine = fill(HOST_LINES.order, { rock: goal, side: goalSide });
  const startName = ROCK_FORMS[track.start]?.name ?? track.start;
  const introLine = ownStart ? words.intro : fill(HOST_LINES.stageStart, { rock: track.start }).replace('{track}', words.title).replace('{start}', startName);
  const steps = [words.go, ...GUIDE.steps];
  const intro = h(
    'div',
    { class: 'rcr-card rcr-panel rcr-intro', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rcr-intro-title' },
    h('div', { class: 'rcr-talk' }, h('img', { src: pic, alt: '' }), h('div', {}, h('b', {}, host.name), h('p', {}, introLine), h('p', {}, orderLine))),
    h('h2', { id: 'rcr-intro-title' }, opts.stage ? `${UI.stage(opts.stage.n, opts.stage.of)}: ${words.title}` : `${words.title}: ${GUIDE.startTitle.toLowerCase()}`),
    h(
      'ol',
      { class: 'rcr-steps' },
      ...steps.map((st, i) =>
        h(
          'li',
          { class: i === 2 ? `rcr-step-fork rcr-step-${goalSide}` : '' },
          h('b', {}, st.title),
          h('span', {}, fill(st.text, { side: goalSide, rock: goal, host: host.name })),
          i === 2 && iconEl(goalSide === 'middle' ? 'push' : goalSide),
        ),
      ),
    ),
    h('p', { class: 'rcr-help' }, touchControlsVisible() ? UI.controlsTouch : UI.controlsKeys),
  );
  const go = h('button', { class: 'rcr-btn rcr-btn-main', type: 'button' }, iconEl('flag'), 'Start the race');
  intro.append(go);
  ui.append(intro);
  go.focus();
  speak(`${introLine} ${orderLine}`);
  go.addEventListener('click', () => {
    intro.remove();
    stopSpeaking();
    phase = 'race';
    lp.renderer.domElement.focus();
  });

  // ── The question at a gate ──
  let answerFn: (i: number) => void = () => undefined;
  function askQuestion(gate: number): void {
    phase = 'question';
    let tries = 0;
    let rung = 0;
    let mistake: string | null = null;
    const q = opts.ask(gate);
    const help = h('p', { class: 'rcr-hint', role: 'status', 'aria-live': 'polite' });
    const picBox = h('div', { class: 'rcr-pic hide' });
    const list = h('div', { class: 'rcr-answers' });
    const card = h(
      'div',
      { class: 'rcr-card rcr-panel rcr-question', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rcr-q' },
      h('div', { class: 'rcr-talk' }, h('img', { src: pic, alt: '' }), h('div', {}, h('b', {}, host.name), h('p', {}, HOST_LINES.question))),
      h('p', { id: 'rcr-q', class: 'rcr-q' }, q.text),
      list,
      help,
      picBox,
    );
    const buttons = q.answers.map((a, i) => {
      const b = h('button', { class: 'rcr-answer', type: 'button' }, h('span', { class: 'rcr-num' }, String(i + 1)), a.text);
      b.addEventListener('click', () => answerFn(i));
      list.append(b);
      return b;
    });
    const showPic = () => {
      if (q.pic && PICS[q.pic]) {
        picBox.innerHTML = PICS[q.pic];
        picBox.classList.remove('hide');
      }
      buttons[q.answers.findIndex((x) => x.right)].classList.add('outline');
    };
    const readBtn = h('button', { class: 'rcr-btn rcr-btn-quiet', type: 'button', 'aria-label': 'Read the question aloud' }, iconEl('speaker'), 'Read aloud');
    readBtn.addEventListener('click', () => speak(q.text, { force: true }));
    const hintBtn = h('button', { class: 'rcr-btn rcr-btn-quiet', type: 'button' }, 'Hint');
    hintBtn.addEventListener('click', () => {
      rung = Math.min(2, rung + 1);
      if (rung === 1) help.textContent = q.hint;
      else {
        help.textContent = `${q.hint} The right answer is outlined.`;
        showPic();
        hintBtn.disabled = true;
      }
      speak(help.textContent ?? '');
    });
    card.append(h('div', { class: 'rcr-row rcr-row-quiet' }, readBtn, hintBtn));
    const close = () => {
      card.remove();
      window.removeEventListener('keydown', numKeys);
      phase = 'race';
      lp.renderer.domElement.focus();
      if (gate === 0) say(fill(HOST_LINES.afterQuestion, { side: goalSide, rock: goal }), 4);
    };
    answerFn = (i: number) => {
      const a = q.answers[i];
      if (!a || buttons[i].disabled) return;
      if (a.right) {
        buttons[i].classList.add('right');
        buttons.forEach((b) => (b.disabled = true));
        hintBtn.disabled = true;
        const first = tries === 0;
        if (first) {
          stars++;
          starNum.textContent = String(stars);
          roll.boost = 1.6;
        }
        gatesAnswered++;
        opts.onAnswer?.(q, { correct: true, firstTry: first, hintRung: rung, mistake });
        const line = first ? HOST_LINES.right : HOST_LINES.rightLater;
        help.textContent = line;
        speak(line);
        setTimeout(close, 1100);
        return;
      }
      tries++;
      mistake ??= a.mistake ?? null;
      buttons[i].disabled = true;
      buttons[i].classList.add('wrong');
      // First a kind fix and a nudge, then a picture and the right answer outlined.
      rung = Math.max(rung, Math.min(2, tries));
      if (tries === 1) help.textContent = `${a.fix ?? ''} ${q.hint}`.trim();
      else {
        help.textContent = `${a.fix ?? ''} The right answer is outlined.`.trim();
        showPic();
      }
      speak(help.textContent ?? '');
    };
    const numKeys = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= q.answers.length) answerFn(n - 1);
    };
    window.addEventListener('keydown', numKeys, on);
    ui.append(card);
    buttons[0].focus();
    speak(`${HOST_LINES.question} ${q.text}`);
  }

  // ── The finish ──
  const puffs: Array<{ m: THREE.Mesh; age: number; dir: THREE.Vector3 }> = [];
  let doneFn: (a: RaceAction) => void = () => undefined;
  function finish(rock: Rock): void {
    phase = 'finish';
    finished = rock;
    me.setForm(rock);
    me.setHeat(0);
    const at = me.group.position;
    for (let i = 0; i < 10; i++) {
      const m = steamPuff();
      const a = (i / 10) * Math.PI * 2;
      const dir = new THREE.Vector3(Math.cos(a), 0.9 + (i % 3) * 0.3, Math.sin(a)).multiplyScalar(1.4);
      m.position.copy(at).add(new THREE.Vector3(0, 0.6, 0));
      lp.scene.add(m);
      puffs.push({ m, age: 0, dir });
    }
    place = rivalFrac >= 1 ? 2 : 1;
    const met = rock === goal;
    const form = ROCK_FORMS[rock]!;
    const way = words.ways[path];
    const rivalRock = rockFor(track, rivalPath)!;
    const panel = h(
      'div',
      { class: 'rcr-card rcr-panel rcr-finish', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rcr-finish-title' },
      h('small', {}, `${UI.place(place)} · ${UI.stars}: ${stars}`),
      h('h2', { id: 'rcr-finish-title' }, `You are ${form.name}!`),
      h('p', { class: 'rcr-family' }, form.family),
      h('p', {}, ownStart ? (way?.how ?? form.how) : form.how),
      h('p', { class: 'rcr-fact' }, form.fact),
      h('p', { class: `rcr-met ${met ? 'yes' : 'no'}` }, iconEl(met ? 'check' : 'card'), met ? HOST_LINES.finishMet : HOST_LINES.finishMissed),
      h(
        'div',
        { class: 'rcr-rival-note' },
        h('p', {}, h('b', {}, `${GUIDE.rival} became ${ROCK_FORMS[rivalRock]?.name ?? rivalRock}. He said: `), `"${words.rival.idea}"`),
        h('p', {}, h('b', {}, `${host.name}: `), words.rival.fix),
      ),
    );
    const stage = opts.stage;
    const last = !!stage && stage.n >= stage.of - 1;
    const again = stage
      ? h('button', { class: 'rcr-btn', type: 'button' }, iconEl('flag'), UI.pit)
      : h('button', { class: 'rcr-btn', type: 'button' }, iconEl('again'), UI.again);
    const pit = stage
      ? h('button', { class: 'rcr-btn rcr-btn-main', type: 'button' }, iconEl('flag'), last ? UI.podium : UI.nextStage)
      : h('button', { class: 'rcr-btn rcr-btn-main', type: 'button' }, iconEl('flag'), UI.pit);
    let sent = false;
    doneFn = (action) => {
      if (sent) return;
      sent = true;
      stopSpeaking();
      opts.onDone?.({ track: track.id, rock, orderMet: met, place: place ?? 1, stars, path, seconds: raceSeconds, action });
    };
    again.addEventListener('click', () => doneFn(stage ? 'pit' : 'again'));
    pit.addEventListener('click', () => doneFn(stage ? 'next' : 'pit'));
    panel.append(h('div', { class: 'rcr-row' }, pit, again));
    const how = ownStart ? (way?.how ?? form.how) : form.how;
    setTimeout(() => {
      if (listen.signal.aborted) return;
      ui.append(panel);
      pit.focus();
      speak(`You are ${form.name}! ${how} ${met ? HOST_LINES.finishMet : HOST_LINES.finishMissed}`);
    }, 1300);
  }

  // ── Every frame ──
  let fps = 0;
  let frames = 0;
  let fpsTime = 0;
  const basis = new THREE.Matrix4();
  const tmp = { r: new THREE.Vector3(), u: new THREE.Vector3(), t: new THREE.Vector3() };
  const place3 = (obj: THREE.Object3D, id: string, s: number, x: number, hh: number) => {
    const p = track.graph.path(id);
    const f = p.at(s);
    const pos = p.point(s, x, hh);
    obj.position.set(pos.x, pos.y, pos.z);
    tmp.r.set(-f.right.x, -f.right.y, -f.right.z);
    tmp.u.set(f.up.x, f.up.y, f.up.z);
    tmp.t.set(f.tangent.x, f.tangent.y, f.tangent.z);
    basis.makeBasis(tmp.r, tmp.u, tmp.t);
    obj.quaternion.setFromRotationMatrix(basis);
    return f;
  };
  const results = Object.fromEntries(track.branches.map((b) => [b.path, b.rock])) as Record<string, Rock>;

  const debug: RaceHandle = {
    ready: false,
    phase,
    track: track.id,
    path,
    s: roll.s,
    x: 0,
    speed: 0,
    forkAhead: null,
    forkTargets: Object.fromEntries(fork.choices.map((c) => [c.path, c.offset])),
    results,
    guideStep: 1,
    guideText: words.climb,
    finished: null,
    orderMet: null,
    place: null,
    stars: 0,
    gatesAnswered: 0,
    fps: 0,
    answer: (i: number) => answerFn(i),
    done: (a) => doneFn(a),
    destroy() {
      listen.abort();
      lp.stop();
      stopSpeaking();
      lp.scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.Material | THREE.Material[];
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m.dispose();
        }
      });
      lp.renderer.dispose();
      lp.renderer.forceContextLoss();
      lp.renderer.domElement.remove();
      ui.replaceChildren();
      if (window.__rcr === debug) delete window.__rcr;
    },
  };

  lp.onFrame((dt, t) => {
    world.update(dt, t);
    if (phase === 'race') raceSeconds += dt;
    frames++;
    fpsTime += dt;
    if (fpsTime > 1) {
      fps = Math.round(frames / fpsTime);
      frames = 0;
      fpsTime = 0;
    }
    // Small steps keep the physics steady even when frames are slow.
    if (phase === 'race' || phase === 'finish') {
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      for (let k = 0; k < steps; k++) {
        const p = track.graph.path(path);
        const f = p.at(roll.s);
        const inp = input();
        // Easy mode: a second jump in the air, on a fresh press.
        if (opts.easy && inp.jump && !jumpHeld && roll.air && airJumps < 1) {
          roll.vh = DEFAULT_ROLL.jumpSpeed * 0.85;
          airJumps++;
        }
        jumpHeld = inp.jump;
        const tune = f.kind === 'water' ? waterTune : f.kind === 'lava' ? lavaTune : baseTune;
        const ev = stepRoll(roll, inp, f, tune, dt / steps);
        if (ev.landed) airJumps = 0;
        if (ev.hitWall) cam.shake(0.25);
        if (ev.landed) cam.shake(0.15, 0.2);
        // Speed pads.
        for (const b of track.boosts) {
          const key = `${b.path}:${b.s}`;
          if (b.path === path && !boostsUsed.has(key) && roll.s > b.s - 0.8 && roll.s < b.s + 1.2 && Math.abs(roll.x) < 2.4) {
            boostsUsed.add(key);
            roll.boost = 1.3;
            cam.shake(0.2);
          }
        }
        // The question gates.
        const gi = track.gates.findIndex((g, i) => !gatesDone.has(i) && g.path === path && roll.s >= g.s);
        if (gi >= 0 && phase === 'race') {
          gatesDone.add(gi);
          askQuestion(gi);
          break;
        }
        // The fork, and the finish.
        if (roll.s >= p.length) {
          const n = track.graph.next(path);
          if (n.kind === 'fork') {
            const choice = track.graph.pick(n.fork, roll.x);
            roll.s -= p.length;
            roll.x -= choice.offset;
            path = choice.path;
            say(words.ways[path]?.enter ?? '', 4.5);
          } else roll.s = p.length;
        }
        if (phase === 'race' && path !== trunkId && roll.s >= track.graph.path(path).length - 3) finish(results[path]);
      }
    }

    // Place the racer and turn it as it rolls.
    const f = place3(me.group, path, roll.s, roll.x, roll.h);
    me.body.rotation.x = roll.spin;
    const pathObj = track.graph.path(path);
    const frac = Math.min(1, roll.s / pathObj.length);
    const proc = track.branches.find((b) => b.path === path)?.process;
    const meter = meterFor(track, path, frac);
    if (phase !== 'finish' && track.start === 'magma')
      me.setHeat(path === trunkId ? 1 : proc === 'cool-slow' ? 1 - frac * 0.85 : frac < 0.3 ? 1 : Math.max(0, 1 - (frac - 0.3) * 1.3));
    else if (phase !== 'finish' && meter?.kind === 'heat') me.setHeat(Math.max(0, (meter.value - 0.35) / 0.65));
    else if (phase !== 'finish') me.setHeat(0);
    const size = sizeFor(track, path, frac);
    me.group.scale.setScalar(size);
    if (sizeBox && meter) {
      const w = `${Math.round(meter.value * 100)}%`;
      if (sizeFill.style.width !== w) sizeFill.style.width = w;
      if (meter.band) sizeBox.classList.toggle('melting', meter.value > meter.band[1]);
    }

    // The rival keeps close, so the race stays exciting (he waits during questions).
    const myRoute = track.graph.routeLength(route(path === trunkId ? rivalPath : path));
    const myFrac = ((path === trunkId ? 0 : trunkLen) + roll.s) / myRoute;
    if (phase === 'race') {
      const lead = 0.012 + Math.sin(t * 0.45) * 0.022;
      const want = Math.min(1, myFrac + lead);
      rivalFrac = Math.min(1, rivalFrac + Math.max(-0.0005, Math.min(dt * 0.06, (want - rivalFrac) * dt * 1.2)));
    }
    const rd = rivalFrac * rivalLen;
    const rPath = rd < trunkLen ? trunkId : rivalPath;
    const rS = rd < trunkLen ? rd : rd - trunkLen;
    place3(rival.group, rPath, rS, rPath === trunkId ? 1.6 : Math.sin(t * 0.7) * 1.4, 0);
    rivalSpin += dt * (phase === 'race' ? 14 : 0);
    rival.body.rotation.x = rivalSpin;
    if (!rivalSaid && rPath !== trunkId && phase === 'race' && path !== trunkId && toastTimer <= 0) {
      rivalSaid = true;
      say(words.rival.idea, 3.5, GUIDE.rival);
    }

    // Light: dark in tunnels, blue under the sea.
    const want = f.kind === 'tunnel' ? 1 : 0;
    const under = track.sea !== null && f.pos.y < track.sea - 1 && f.kind !== 'tunnel' ? 1 : 0;
    dark += (want - dark) * Math.min(1, dt * 2.5);
    wet += (under - wet) * Math.min(1, dt * 2);
    lp.sun.intensity = base.sun * (1 - 0.9 * dark) * (1 - 0.5 * wet);
    lp.hemi.intensity = base.hemi * (1 - 0.7 * dark);
    const sky = base.sky.clone().lerp(DARK_SKY, dark).lerp(DEEP_SEA, wet);
    (lp.scene.background as THREE.Color).copy(sky);
    const fog = lp.scene.fog as THREE.Fog;
    fog.color.copy(base.fog.clone().lerp(DARK_SKY, dark).lerp(DEEP_SEA, wet));
    fog.near = 30 + (1 - dark) * 40 - wet * 40;
    fog.far = 90 + (1 - dark) * 160 - wet * 120;

    // The Deep Time Clock.
    const stages = path === trunkId ? words.clock : words.ways[path]?.clock ?? words.clock;
    const label = stages[Math.min(stages.length - 1, Math.floor(frac * stages.length))];
    if (clockLabel.textContent !== label) clockLabel.textContent = label;

    // The fork signs: up from the gate to the fork, with the way you are heading lit.
    const forkAhead = path === trunkId ? pathObj.length - roll.s : null;
    const showSigns = forkAhead !== null && gatesDone.has(0) && phase === 'race' && forkAhead < 100;
    signs.classList.toggle('show', showSigns);
    if (showSigns) {
      const pick = track.graph.pick(fork, roll.x).path;
      for (const s of signEls) s.el.classList.toggle('picked', s.path === pick);
    }

    // The guide line and the progress strip.
    const g = guideLine({ track, path, gateDone: gatesDone.has(0), forkAhead, goal, climb: words.climb });
    if (guideText.textContent !== g.text) guideText.textContent = g.text;
    const stepNow = GUIDE.now(g.step);
    if (stepLabel.textContent !== stepNow) stepLabel.textContent = stepNow;
    guide.classList.toggle('urgent', g.urgent);
    guide.classList.toggle('on-way', g.onWay === true);
    guide.classList.toggle('off-way', g.onWay === false);
    guide.dataset.side = g.side ?? '';
    guide.classList.toggle('hide', phase === 'intro' || phase === 'question' || phase === 'finish');
    const arrowName = g.side ? (g.side === 'middle' ? 'push' : g.side) : g.onWay === null ? 'push' : g.onWay ? 'check' : 'card';
    if (guideArrow.dataset.icon !== arrowName) {
      guideArrow.dataset.icon = arrowName;
      guideArrow.replaceChildren(iconEl(arrowName));
    }
    meDot.style.left = `${raceProgress(path === trunkId, roll.s, trunkLen, pathObj.length) * 100}%`;
    rivalDot.style.left = `${raceProgress(rPath === trunkId, rS, trunkLen, track.graph.path(rivalPath).length) * 100}%`;
    if (path !== trunkId) branchFill.style.background = `#${(words.ways[path]?.color ?? 0xf2c232).toString(16).padStart(6, '0')}`;

    // Steam puffs when the racer turns to stone.
    for (const p of puffs) {
      p.age += dt;
      p.m.position.addScaledVector(p.dir, dt);
      p.m.scale.setScalar(1 + p.age * 2.2);
      (p.m.material as THREE.MeshStandardMaterial).opacity = Math.max(0, 0.7 - p.age * 0.45);
    }

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toast.classList.remove('show');
    }

    const ball = me.group.position;
    cam.update(dt, path, roll.s, roll.x, roll.h, ball);
    lp.centerShadows(ball);

    debug.phase = phase;
    debug.path = path;
    debug.s = roll.s;
    debug.x = roll.x;
    debug.speed = roll.v;
    debug.forkAhead = forkAhead;
    debug.guideStep = g.step;
    debug.guideText = g.text;
    debug.finished = finished;
    debug.orderMet = finished ? finished === goal : null;
    debug.place = place;
    debug.stars = stars;
    debug.gatesAnswered = gatesAnswered;
    debug.fps = fps;
  });

  place3(me.group, path, roll.s, 0, 0);
  cam.snap();
  lp.start();
  debug.ready = true;
  window.__rcr = debug;
  return debug;
}
