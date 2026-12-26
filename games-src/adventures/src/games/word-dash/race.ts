import * as THREE from 'three';
import { ChaseCam } from '../../kit/race/chaseCam';
import { type Lighting, LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { audio } from '../../kit/systems/audio';
import { settings, touchControlsVisible } from '../../kit/systems/settings';
import { speak, stopSpeaking } from '../../kit/systems/speech';
import { h } from '../../kit/ui/dom';
import { portrait } from '../../kit/world/lowpoly/portrait';
import { CAST, GATE_ASK, GATE_TITLE, LINES, MARK_NAMES, PLAYER_LOOK, RACERS, UI, ordinal, type Level } from './content';
import { newControls, readControls, stickFrom } from './controls';
import { doorCenter, splashStart } from './course';
import { iconEl } from './icons';
import { coachRosa, echoParrot, poseRunner, runnerModel, type RunnerModel } from './models';
import { buildCourse } from './scene';
import { SIGN_AHEAD, newSim, nextGate, player, standings, starsFor, stepSim, type Sim } from './sim';

/**
 * One Word Dash race on the Splash Start course: Coach Rosa's start card, a
 * countdown, the run with its word gates (the sign shows about four seconds
 * ahead and Echo reads it out loud), and the finish card with the gate
 * review. The rules live in `sim.ts`; this file only draws and listens.
 */

export interface DashOptions {
  level: Level;
  lighting: Lighting;
  low?: boolean;
  steady?: boolean;
  easy?: boolean;
  seed?: number;
  /** Called with the finish result when the child presses a finish button. */
  onDone?(r: DashResult): void;
}

export interface DashResult {
  place: number;
  time: number;
  firstTry: number;
  gates: number;
  stars: { top: boolean; gates: boolean };
  action: 'again';
}

export interface DashDebug {
  ready: boolean;
  phase: Phase;
  s: number;
  x: number;
  place: number;
  t: number;
  gate: number | null;
  doors: string[];
  right: number | null;
  finished: boolean;
  fps: number;
  /** Pick door `i` of the next gate (as a tap would), for a test player. */
  pick(i: number): void;
  start(): void;
  sim: Sim;
}

type Phase = 'intro' | 'count' | 'race' | 'pause' | 'finish';

declare global {
  interface Window {
    __wd?: DashDebug;
  }
}

let rosaPic: string | null = null;
let echoPic: string | null = null;

export function startDash(stage: HTMLElement, ui: HTMLElement, opts: DashOptions): DashDebug & { destroy(): void } {
  let seed = opts.seed ?? Date.now() % 100000;
  const rng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const course = splashStart();
  const sim = newSim(course, { level: opts.level, racers: RACERS, rng, easy: opts.easy });
  const lp = new LowpolyRenderer(stage, { controls: 'none', lighting: opts.lighting, lowDetail: opts.low, fov: { wide: 58, tall: 74 }, shadowSize: 26 });
  lp.camera.far = 520;
  const world = buildCourse(lp, course, sim.gates.map((g) => ({ kind: g.item.kind, doors: g.doors })), { low: opts.low });
  const steady = !!opts.steady || settings.reducedMotion;
  const cam = new ChaseCam(lp.camera, course.graph, { behind: 6.2, height: 2.9, ahead: 7, steady });
  const listen = new AbortController();
  const on = { signal: listen.signal };
  if (!rosaPic) rosaPic = portrait(coachRosa(), { height: 1.65, distance: 2.4 });
  if (!echoPic) echoPic = portrait(echoParrot().group, { height: 0.75, distance: 1.9 });

  // ── The runners and the cast ──
  const models = new Map<string, RunnerModel>();
  for (const r of sim.runners) {
    const look = r.player ? PLAYER_LOOK : r.spec!;
    const m = runnerModel(look, { ring: r.player });
    lp.scene.add(m.group);
    models.set(r.id, m);
  }
  const rosa = coachRosa();
  rosa.position.copy(world.point(course.start + 4, -9.6, 0.4));
  rosa.lookAt(world.point(course.start, 0, 1));
  lp.scene.add(rosa);
  const echo = echoParrot();
  lp.scene.add(echo.group);

  // ── Screen pieces ──
  const placeNum = h('b', {}, '1st');
  const placeOf = h('span', {}, `of ${sim.runners.length}`);
  const placeBox = h('div', { class: 'wd-place wd-panel', role: 'status' }, h('small', {}, 'Place'), placeNum, placeOf);
  const gateNum = h('b', {}, `0/${sim.gates.length}`);
  const gateBox = h('div', { class: 'wd-chip wd-panel', title: 'Gates passed' }, iconEl('door'), gateNum);
  const clockNum = h('b', {}, '0.0');
  const clockBox = h('div', { class: 'wd-chip wd-panel', title: 'Time' }, iconEl('clock'), clockNum);
  const pauseBtn = h('button', { class: 'wd-chip wd-panel wd-pause-btn', type: 'button', 'aria-label': 'Pause' }, iconEl('pause'));
  const dots = new Map<string, HTMLElement>();
  const strip = h('div', { class: 'wd-strip', 'aria-hidden': 'true' }, h('span', { class: 'wd-strip-line' }));
  for (const g of course.gates) strip.append(h('em', { class: 'wd-strip-gate', style: `left:${(g.s / course.finish) * 100}%` }));
  strip.append(h('em', { class: 'wd-strip-end', style: 'left:100%' }));
  for (const r of sim.runners) {
    const look = r.player ? PLAYER_LOOK : r.spec!;
    const d = h('i', { class: `wd-dot${r.player ? ' me' : ''}`, style: `background:#${look.suit.toString(16).padStart(6, '0')}`, title: r.name });
    dots.set(r.id, d);
    strip.append(d);
  }
  const top = h('div', { class: 'wd-top' }, placeBox, h('div', { class: 'wd-top-mid' }, strip), h('div', { class: 'wd-top-right' }, gateBox, clockBox, pauseBtn));
  ui.append(top);

  // The gate sign: what Echo reads, and a button per door, left to right.
  const signAsk = h('small', {}, '');
  const signText = h('p', { class: 'wd-sign-text' }, '');
  const signDoors = h('div', { class: 'wd-sign-doors' });
  const hearBtn = h('button', { class: 'wd-btn wd-btn-quiet', type: 'button' }, iconEl('speaker'), UI.hear);
  const sign = h(
    'div',
    { class: 'wd-sign wd-panel hide', role: 'region', 'aria-live': 'polite', 'aria-label': 'Gate sign' },
    h('img', { class: 'wd-sign-echo', src: echoPic ?? '', alt: 'Echo the parrot' }),
    h('div', { class: 'wd-sign-body' }, signAsk, signText, signDoors),
    hearBtn,
  );
  ui.append(sign);
  let signGate = -1;
  let doorBtns: HTMLButtonElement[] = [];
  const controls = newControls();
  controls.autoRun = !!opts.easy;
  const pick = (i: number) => {
    const ng = nextGate(sim, player(sim)!);
    if (!ng || ng.gate.s - player(sim)!.run.s > SIGN_AHEAD) return;
    controls.target = doorCenter(i, ng.gate.doors.length);
    doorBtns.forEach((b, k) => b.classList.toggle('picked', k === i));
    audio.click();
  };
  const showSign = (gi: number) => {
    const g = sim.gates[gi];
    signGate = gi;
    signAsk.textContent = `${GATE_TITLE[g.item.kind]}: ${GATE_ASK[g.item.kind]}`;
    signText.textContent = g.item.sign;
    doorBtns = g.doors.map((label, i) => {
      const b = h(
        'button',
        { class: `wd-door${g.item.kind === 'endmark' ? ' mark' : ''}`, type: 'button', 'aria-label': `Door ${i + 1}: ${g.item.kind === 'endmark' ? MARK_NAMES[label] : label}` },
        h('span', { class: 'wd-num' }, String(i + 1)),
        h('b', {}, label),
        g.item.kind === 'endmark' ? h('small', {}, MARK_NAMES[label]) : null,
      );
      b.addEventListener('click', () => pick(i));
      return b;
    });
    signDoors.className = `wd-sign-doors n${g.doors.length}`;
    signDoors.replaceChildren(...doorBtns);
    sign.classList.remove('hide');
    speak(g.item.say);
  };
  hearBtn.addEventListener('click', () => {
    if (signGate >= 0) speak(sim.gates[signGate].item.say, { force: true });
  });

  const toast = h('div', { class: 'wd-toast', role: 'status', 'aria-live': 'polite' });
  ui.append(toast);
  let toastTimer = 0;
  const say = (line: string, who = '', seconds = 3, talk = true) => {
    toast.replaceChildren(...(who ? [h('b', {}, `${who}: `)] : []), line);
    toast.classList.add('show');
    toast.classList.toggle('why', who === CAST.echo.name);
    toastTimer = seconds;
    if (talk) speak(line);
  };
  const countEl = h('div', { class: 'wd-count', 'aria-live': 'assertive' });
  ui.append(countEl);

  // ── Input ──
  window.addEventListener(
    'keydown',
    (e) => {
      const k = e.key.toLowerCase();
      if (phase === 'race' && ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (k === 'escape' && (phase === 'race' || phase === 'pause')) togglePause();
      if (phase === 'race' && /^[1-4]$/.test(k)) pick(Number(k) - 1);
      if (phase === 'race' && k === 'r') hearBtn.click();
      controls.keys.add(k);
    },
    on,
  );
  window.addEventListener('keyup', (e) => controls.keys.delete(e.key.toLowerCase()), on);
  window.addEventListener('blur', () => controls.keys.clear(), on);

  if (touchControlsVisible()) {
    const knob = h('i', { class: 'wd-knob' });
    const pad = h('div', { class: 'wd-stick', 'aria-label': 'Run stick' }, knob);
    let id: number | null = null;
    const move = (e: PointerEvent) => {
      const r = pad.getBoundingClientRect();
      const rad = r.width / 2;
      const s = stickFrom(e.clientX - (r.left + rad), e.clientY - (r.top + rad), rad);
      controls.stick = s;
      knob.style.transform = `translate(${s.x * rad * 0.6}px, ${-s.y * rad * 0.6}px)`;
    };
    pad.addEventListener('pointerdown', (e) => {
      id = e.pointerId;
      pad.setPointerCapture(e.pointerId);
      move(e);
    });
    pad.addEventListener('pointermove', (e) => e.pointerId === id && move(e));
    const end = () => {
      id = null;
      controls.stick = { x: 0, y: 0 };
      knob.style.transform = '';
    };
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointercancel', end);
    const hold = (name: 'jump' | 'dive', label: string) => {
      const b = h('button', { class: `wd-touch-btn wd-touch-${name}`, type: 'button', 'aria-label': label }, iconEl(name), h('span', {}, label));
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        controls.held[name] = true;
      });
      const off = () => (controls.held[name] = false);
      b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off);
      b.addEventListener('pointerleave', off);
      return b;
    };
    ui.append(pad, h('div', { class: 'wd-touch-right' }, hold('dive', 'Dive'), hold('jump', 'Jump')));
  }

  // ── Pause ──
  let phase: Phase = 'intro';
  let pauseCard: HTMLElement | null = null;
  function togglePause(): void {
    if (phase === 'pause') {
      pauseCard?.remove();
      pauseCard = null;
      phase = 'race';
      lp.renderer.domElement.focus();
      return;
    }
    phase = 'pause';
    stopSpeaking();
    const resume = h('button', { class: 'wd-btn wd-btn-main', type: 'button' }, iconEl('play'), UI.resume);
    resume.addEventListener('click', togglePause);
    pauseCard = h('div', { class: 'wd-card wd-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': UI.pause }, h('h2', {}, UI.pause), h('p', { class: 'wd-help' }, touchControlsVisible() ? LINES.controlsTouch : LINES.controlsKeys), resume);
    ui.append(pauseCard);
    resume.focus();
  }
  pauseBtn.addEventListener('click', () => (phase === 'race' || phase === 'pause') && togglePause());

  // ── The start card and the countdown ──
  const go = h('button', { class: 'wd-btn wd-btn-main', type: 'button' }, iconEl('flag'), UI.start);
  const intro = h(
    'div',
    { class: 'wd-card wd-panel wd-intro', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'wd-intro-title' },
    h('div', { class: 'wd-talk' }, h('img', { src: rosaPic ?? '', alt: '' }), h('div', {}, h('b', {}, CAST.rosa.name), h('p', {}, LINES.intro), h('p', {}, LINES.introTwo))),
    h('h2', { id: 'wd-intro-title' }, `${course.title}: the test course`),
    h('ol', { class: 'wd-steps' }, ...LINES.steps.map((st) => h('li', {}, h('b', {}, st.title), h('span', {}, st.text)))),
    h('p', { class: 'wd-help' }, touchControlsVisible() ? LINES.controlsTouch : LINES.controlsKeys),
    go,
  );
  ui.append(intro);
  go.focus();
  speak(`${LINES.intro} ${LINES.introTwo}`);
  let countT = 0;
  const begin = () => {
    if (phase !== 'intro') return;
    audio.unlock();
    intro.remove();
    stopSpeaking();
    phase = 'count';
    countT = 0;
    lp.renderer.domElement.focus();
  };
  go.addEventListener('click', begin);

  // ── The finish card ──
  let finishShown = false;
  const showFinish = () => {
    finishShown = true;
    const me = player(sim)!;
    const stars = starsFor(sim, me);
    const firstTry = me.tries.filter((t, i) => t === 0 && me.passed[i]).length;
    const review = h(
      'ol',
      { class: 'wd-review' },
      ...sim.gates.map((g, i) => {
        const clean = me.tries[i] === 0;
        const tried = me.picked[i].map((d) => g.doors[d]).join(', ');
        return h(
          'li',
          { class: clean ? 'clean' : '' },
          h('small', {}, GATE_TITLE[g.item.kind]),
          h('span', {}, g.item.sign),
          h('b', {}, g.item.options[0]),
          clean ? h('em', {}, iconEl('check'), UI.firstTry) : h('em', {}, `${UI.youPicked} ${tried}. ${g.item.why}`),
        );
      }),
    );
    const again = h('button', { class: 'wd-btn wd-btn-main', type: 'button' }, iconEl('again'), UI.again);
    const card = h(
      'div',
      { class: 'wd-card wd-panel wd-finish', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'wd-finish-title' },
      h('div', { class: 'wd-talk' }, h('img', { src: rosaPic ?? '', alt: '' }), h('div', {}, h('b', {}, CAST.rosa.name), h('p', {}, me.place! <= 3 ? LINES.finishTop : LINES.finishGood), stars.gates ? h('p', {}, LINES.allRight) : null)),
      h('h2', { id: 'wd-finish-title' }, `${ordinal(me.place!)} place, ${me.finished!.toFixed(1)} seconds`),
      h(
        'div',
        { class: 'wd-stars' },
        h('span', { class: stars.top ? 'on' : '' }, iconEl('star'), UI.starTop),
        h('span', { class: stars.gates ? 'on' : '' }, iconEl('star'), UI.starGates),
      ),
      h('h3', {}, UI.review),
      review,
      again,
    );
    again.addEventListener('click', () => {
      stopSpeaking();
      opts.onDone?.({ place: me.place!, time: me.finished!, firstTry, gates: sim.gates.length, stars, action: 'again' });
    });
    setTimeout(() => {
      if (listen.signal.aborted) return;
      ui.append(card);
      again.focus();
      speak(`${ordinal(me.place!)} place! ${me.place! <= 3 ? LINES.finishTop : LINES.finishGood}`);
    }, 1400);
  };

  // ── Every frame ──
  const tmpQ = new THREE.Quaternion();
  const yawQ = new THREE.Quaternion();
  const upY = new THREE.Vector3(0, 1, 0);
  let fps = 0;
  let frames = 0;
  let fpsT = 0;
  const debug = {
    ready: false,
    phase: phase as Phase,
    s: 0,
    x: 0,
    place: 1,
    t: 0,
    gate: null as number | null,
    doors: [] as string[],
    right: null as number | null,
    finished: false,
    fps: 0,
    pick,
    start: begin,
    sim,
    destroy() {
      listen.abort();
      lp.stop();
      stopSpeaking();
      lp.scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.Material | THREE.Material[];
          (Array.isArray(m) ? m : [m]).forEach((x) => {
            (x as THREE.MeshStandardMaterial).map?.dispose();
            x.dispose();
          });
        }
      });
      lp.renderer.dispose();
      lp.renderer.forceContextLoss();
      lp.renderer.domElement.remove();
      ui.replaceChildren();
      if (window.__wd === debug) delete window.__wd;
    },
  };

  const still = { fwd: 0, side: 0, jump: false, dive: false };
  lp.onFrame((dt, t) => {
    frames++;
    fpsT += dt;
    if (fpsT > 1) {
      fps = Math.round(frames / fpsT);
      frames = 0;
      fpsT = 0;
    }
    const me = player(sim)!;
    if (phase === 'count') {
      countT += dt;
      const n = Math.floor(countT / 0.8);
      const word = LINES.countdown[Math.min(n, LINES.countdown.length - 1)];
      if (countEl.textContent !== word) {
        countEl.textContent = word;
        countEl.classList.remove('pop');
        void countEl.offsetWidth;
        countEl.classList.add('pop');
        if (n < 3) audio.click();
        else audio.correct();
      }
      if (n >= 3) {
        phase = 'race';
        setTimeout(() => countEl.classList.remove('pop'), 700);
      }
    }
    if (phase === 'race' || phase === 'finish') {
      const inp = phase === 'race' && me.finished === null ? readControls(controls, me.run.x) : still;
      stepSim(sim, dt, inp);
      for (const ev of sim.events) {
        if (ev.kind === 'pad') world.squish(sim.runners.find((r) => r.id === ev.runner)!.run.s);
        if (ev.runner !== me.id) {
          if (ev.kind === 'wrong' && ev.runner === 'zip' && Math.abs(sim.runners.find((r) => r.id === 'zip')!.run.s - me.run.s) < 20 && toastTimer <= 0) say(LINES.zipWrong, CAST.zip.name, 2.5, false);
          continue;
        }
        if (ev.kind === 'right') {
          audio.correct();
          controls.target = null;
          say(LINES.right[Math.floor(rng() * LINES.right.length)], CAST.rosa.name, 1.6, false);
          world.glowDoor(ev.gate, null);
          sign.classList.add('hide');
        } else if (ev.kind === 'wrong') {
          audio.retry();
          const g = sim.gates[ev.gate];
          say(g.item.why, CAST.echo.name, 4.5);
          world.glowDoor(ev.gate, g.right);
          doorBtns.forEach((b, k) => {
            b.classList.toggle('shut', me.picked[ev.gate].includes(k));
            b.classList.toggle('glow', k === g.right);
          });
          lp.renderer.domElement.focus();
        } else if (ev.kind === 'splash') {
          say(LINES.fell, CAST.rosa.name, 2, false);
          cam.snap();
        } else if (ev.kind === 'knock') {
          cam.shake(0.25);
        } else if (ev.kind === 'jump') audio.hop();
        else if (ev.kind === 'pad') {
          audio.hop(true, true);
          cam.shake(0.15);
        } else if (ev.kind === 'land') audio.land();
        else if (ev.kind === 'finish') {
          phase = 'finish';
          audio.levelUp();
          sign.classList.add('hide');
          showFinish();
        }
      }
      // The sign shows about four seconds before each gate.
      const ng = me.finished === null ? nextGate(sim, me) : null;
      if (ng && ng.gate.s - me.run.s < SIGN_AHEAD && ng.gate.s - me.run.s > -1) {
        if (signGate !== ng.i) showSign(ng.i);
      } else if (!sign.classList.contains('hide') && (!ng || ng.gate.s - me.run.s > SIGN_AHEAD)) sign.classList.add('hide');
    }

    // Draw every runner where the rules say it is.
    for (const r of sim.runners) {
      const m = models.get(r.id)!;
      const run = r.run;
      const lift = world.tiltLift(run.s, run.x, sim.t);
      m.group.position.copy(world.point(run.s, run.x, run.h + (run.falling ? 0 : lift)));
      // Face the way it is moving.
      const turn = Math.atan2(-run.vx, Math.max(0.5, Math.abs(run.v))) * 0.7;
      tmpQ.copy(world.basis(Math.min(run.s, course.graph.path(course.path).length - 0.1)));
      yawQ.setFromAxisAngle(upY, run.v < -1 ? Math.PI + turn : turn);
      m.group.quaternion.copy(tmpQ).multiply(yawQ);
      poseRunner(m, { stride: run.stride, speed: run.v, air: run.air, dive: run.dive > 0, stun: run.stun > 0.2, t });
      if (m.ring) m.ring.visible = !run.air;
      if (r.finished !== null && r.place !== null && r.place <= 3 && run.s > course.finish + 10) {
        m.group.position.copy(world.podium[r.place - 1]);
        m.group.quaternion.copy(world.basis(course.finish + 18));
        m.group.rotateY(Math.PI);
        poseRunner(m, { stride: 0, speed: 0, air: Math.sin(t * 5 + r.place) > 0.6, dive: false, stun: false, t });
      }
      const d = dots.get(r.id)!;
      d.style.left = `${Math.min(100, (run.s / course.finish) * 100)}%`;
    }

    // Echo flies just ahead of the child while a sign is up, then off to the side.
    const echoAt = world.point(Math.min(me.run.s + 5, course.finish + 4), me.run.x * 0.5 - 2.6, 3.4 + Math.sin(t * 3) * 0.2);
    echo.group.position.lerp(echoAt, Math.min(1, dt * 3));
    echo.group.lookAt(world.point(me.run.s, me.run.x, 1.2));
    echo.wings[0].rotation.z = -0.3 - Math.abs(Math.sin(t * 14)) * 0.9;
    echo.wings[1].rotation.z = 0.3 + Math.abs(Math.sin(t * 14)) * 0.9;

    world.update(dt, sim.t, sim.gates.map((g) => g.opened));

    // The top bar.
    const order = standings(sim);
    const place = me.place ?? order.indexOf(me) + 1;
    const pl = ordinal(place);
    if (placeNum.textContent !== pl) placeNum.textContent = pl;
    const passed = me.passed.filter(Boolean).length;
    const gn = `${passed}/${sim.gates.length}`;
    if (gateNum.textContent !== gn) gateNum.textContent = gn;
    const time = (me.finished ?? sim.t).toFixed(1);
    if (clockNum.textContent !== time) clockNum.textContent = time;
    void placeOf;

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) toast.classList.remove('show');
    }

    const follow = me.finished !== null ? Math.min(me.run.s, course.finish + 6) : me.run.s;
    cam.update(dt, course.path, follow, me.run.x, me.run.falling ? 0 : Math.max(0, me.run.h), m3(me.run.s, me.run.x, me.run.h));
    lp.centerShadows(world.point(me.run.s, 0, 0));

    const ng = nextGate(sim, me);
    Object.assign(debug, {
      phase,
      s: me.run.s,
      x: me.run.x,
      place,
      t: sim.t,
      gate: ng && ng.gate.s - me.run.s < SIGN_AHEAD ? ng.i : null,
      doors: ng ? ng.gate.doors : [],
      right: ng ? ng.gate.right : null,
      finished: me.finished !== null,
      fps,
    });
    if (finishShown) debug.phase = 'finish';
  });
  const m3 = (s: number, x: number, hh: number) => {
    const p = world.point(s, x, Math.max(0, hh));
    return { x: p.x, y: p.y, z: p.z };
  };

  cam.snap();
  lp.start();
  debug.ready = true;
  window.__wd = debug;
  return debug;
}
