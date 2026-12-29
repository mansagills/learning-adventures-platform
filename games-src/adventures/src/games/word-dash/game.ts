import * as THREE from 'three';
import type { Expression } from '../../kit/art/portraits';
import { recordAnswer, skill, type SkillRules } from '../../kit/learning/mastery';
import { LIGHTING, LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { audio } from '../../kit/systems/audio';
import { applySettingsToDocument, settings, updateSettings } from '../../kit/systems/settings';
import { setReadAloudDefault, stopSpeaking } from '../../kit/systems/speech';
import { choose, h, Modal, stackTop } from '../../kit/ui/dom';
import { openGrownups } from '../../kit/ui/grownups';
import { mountToasts, toast } from '../../kit/ui/hud';
import { openSettings } from '../../kit/ui/settingsPanel';
import { Talk, type Speaker } from '../../kit/ui/talk';
import { showTitle } from '../../kit/ui/title';
import { portrait } from '../../kit/world/lowpoly/portrait';
import {
  BIG_SHOW,
  CAST,
  COURSE_IDS,
  COURSE_WORDS,
  GATE_ITEMS,
  GATE_KINDS,
  GRADE_CHOICES,
  HUB_LINES,
  RACERS,
  SHOW_LINES,
  SKILL_NAMES,
  ZIP_AIM,
  ordinal,
  type CourseId,
  type GateItem,
  type GateKind,
  type Level,
} from './content';
import { COURSES, splashStart } from './course';
import { GROWNUPS } from './grownups';
import { iconEl } from './icons';
import { coachRosa, danceRunner, echoParrot, runnerModel, type RunnerModel } from './models';
import { BAY_SONG, BOOK_SONG, NIGHT_SONG, RACE_SONG } from './music';
import { startDash, type DashOptions, type DashResult } from './race';
import { bigShowOpen, courseOpen, freshSave, MAX_STARS, openCourses, showOpen, store, totalStars, type DashSave } from './save';
import { buildCourse, NIGHT_LIGHTING } from './scene';
import { addToShow, newShow, racePoints, recordBigShow, recordRace, showTable, type ShowState } from './show';
import { DEFAULT_OUTFIT, isOpen, lookOf, needText, newlyOpen, PIECES, SLOTS, type Outfit, type Slot } from './wardrobe';

/**
 * Word Dash, the whole game: the title, Bounce Bay (the hub, with the start
 * docks turning slowly behind it), the course menu, single races, the show
 * (three races in a row with points), practice laps, the wardrobe, the race
 * settings, saving, and the grown-ups page.
 */

const RULES: SkillRules = { maxTier: 3, masteryTier: 3, masteryCount: 3 };
export const skillId = (kind: GateKind) => `wd-${kind}`;
const SONG: Record<CourseId, string> = {
  'splash-start': 'race',
  'page-turner': 'book',
  'homophone-hills': 'race',
  'punctuation-peak': 'race',
  'capital-castle': 'book',
  'grand-stage': 'night',
};

/** Shuffle a list with a seeded random number (so a show's mix is the same for the same seed). */
function seededShuffle<T>(list: readonly T[], seed: number): T[] {
  let x = seed >>> 0 || 1;
  const rnd = () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** The courses of a show: three of the open courses, newest first in the mix, in a seeded order. */
export function showCourses(s: Pick<DashSave, 'coursesDone'>, seed: number): CourseId[] {
  const open = openCourses(s);
  return seededShuffle(open.slice(-3), seed);
}

/** The gate types of each Big Show race: every kind of gate, mixed, so each race has a different mix. */
export function bigShowKinds(seed: number, gates: number[]): GateKind[][] {
  // One long shuffled run of every kind (then every kind again), shared out race by race, so all eight come up.
  const total = gates.reduce((a, b) => a + b, 0);
  const run: GateKind[] = [];
  for (let k = 0; run.length < total; k++) run.push(...seededShuffle(GATE_KINDS, seed + k * 101));
  let at = 0;
  return gates.map((n) => run.slice(at, (at += n)));
}

/** The level for a gate type: the learner model's tier for that skill (1 to 3). */
export function levelFor(s: DashSave, kind: GateKind): Level {
  return Math.max(1, Math.min(3, skill(s.learner, skillId(kind)).tier)) as Level;
}

/** Set every gate type's starting level from the grade the child picked. */
export function setGrade(s: DashSave, grade: 1 | 2 | 3): void {
  s.grade = grade;
  for (const k of GATE_KINDS) {
    const rec = skill(s.learner, skillId(k));
    if (!rec.attempts) rec.tier = grade;
  }
}

/** The gate questions of a practice lap: the missed ones, oldest first, at most four. */
export function practiceItems(s: DashSave): GateItem[] {
  return s.missed.map((id) => GATE_ITEMS.find((g) => g.id === id)).filter((g): g is GateItem => !!g).slice(0, 4);
}

type Mode = 'title' | 'hub' | 'race' | 'busy';
type SpeakerId = 'rosa' | 'echo' | 'zip';

declare global {
  interface Window {
    __wdGame?: { mode: Mode; save: DashSave; race(id: CourseId): void; show(): void; bigShow(): void; practice(): void; ready: boolean };
  }
}

export class Game {
  private save: DashSave;
  private mode: Mode = 'title';
  private readonly talk: Talk;
  private readonly hubStage: HTMLElement;
  private readonly hubUi: HTMLElement;
  private readonly raceStage: HTMLElement;
  private readonly raceUi: HTMLElement;
  private hub: { lp: LowpolyRenderer; me: RunnerModel | null; place(): void } | null = null;
  private race: { destroy(): void } | null = null;
  private titleEl: HTMLElement | null = null;
  private panel: HTMLElement | null = null;
  private readonly speakers: Record<SpeakerId, Speaker>;
  private show: ShowState | null = null;
  /** The gate types of each Big Show race (null in any other show). */
  private bigKinds: GateKind[][] | null = null;
  private tip = 0;

  constructor(private readonly host: HTMLElement) {
    applySettingsToDocument();
    setReadAloudDefault(true);
    const had = store.exists();
    this.save = had ? store.load() : freshSave();
    if (!had) this.save.lowDetail = window.innerWidth < 720;
    this.hubStage = h('div', { class: 'wd-stage wd-hub-stage' });
    this.hubUi = h('div', { class: 'wd-ui wd-hub-ui' });
    this.raceStage = h('div', { class: 'wd-stage wd-race-stage hide' });
    this.raceUi = h('div', { class: 'wd-ui wd-race-ui hide' });
    host.append(this.hubStage, this.hubUi, this.raceStage, this.raceUi);
    this.talk = new Talk(host);
    const pics = new Map<string, string>();
    const pic = (id: string, make: () => THREE.Object3D, height: number, distance: number) => () => {
      if (!pics.has(id)) pics.set(id, portrait(make(), { height, distance }));
      return pics.get(id)!;
    };
    const who = (id: SpeakerId, get: () => string, voice: number): Speaker => ({ name: CAST[id].name, role: CAST[id].role, portrait: (_e: Expression) => get(), voice });
    const zip = RACERS.find((r) => r.id === 'zip')!;
    this.speakers = {
      rosa: who('rosa', pic('rosa', () => coachRosa(), 1.65, 2.4), 230),
      echo: who('echo', pic('echo', () => echoParrot().group, 0.75, 1.9), 520),
      zip: who('zip', pic('zip', () => runnerModel(zip).group, 1.25, 2.1), 280),
    };
    audio.addSong('bay', BAY_SONG);
    audio.addSong('race', RACE_SONG);
    audio.addSong('book', BOOK_SONG);
    audio.addSong('night', NIGHT_SONG);
    mountToasts(host);
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  start(): void {
    this.buildHub();
    this.showTitleScreen();
    window.__wdGame = {
      mode: this.mode,
      save: this.save,
      race: (id) => this.startCourse(id),
      show: () => void this.startShow(),
      bigShow: () => void this.startBigShow(),
      practice: () => this.startPractice(),
      ready: true,
    };
  }

  private setMode(m: Mode): void {
    this.mode = m;
    if (window.__wdGame) window.__wdGame.mode = m;
  }

  private persist(): void {
    store.save(this.save);
    if (window.__wdGame) window.__wdGame.save = this.save;
  }

  private get stars(): number {
    return totalStars(this.save);
  }

  // ── Bounce Bay behind the hub: the start docks, the child, Coach Rosa and Echo ──

  private buildHub(): void {
    const lp = new LowpolyRenderer(this.hubStage, { controls: 'none', lighting: LIGHTING.day, lowDetail: this.save.lowDetail, fov: { wide: 46, tall: 64 }, shadowSize: 22 });
    lp.camera.far = 400;
    const course = splashStart();
    const world = buildCourse(
      lp,
      course,
      course.gates.map((g) => ({ kind: g.kind, doors: g.kind === 'endmark' ? ['.', '?'] : ['Word', 'Dash'] })),
      { low: this.save.lowDetail },
    );
    const rosa = coachRosa();
    rosa.position.copy(world.point(course.start + 7, -2.2, 0));
    lp.scene.add(rosa);
    const echo = echoParrot();
    lp.scene.add(echo.group);
    const center = world.point(course.start + 7, 0, 1);
    const hub = { lp, me: null as RunnerModel | null, place: () => {} };
    hub.place = () => {
      if (hub.me) lp.scene.remove(hub.me.group);
      hub.me = runnerModel(lookOf(this.save.outfit));
      hub.me.group.position.copy(world.point(course.start + 7, 0.6, 0));
      lp.scene.add(hub.me.group);
    };
    hub.place();
    const dance = () => lookOf(this.save.outfit).dance;
    lp.onFrame((dt, t) => {
      const a = t * 0.12;
      const phone = window.innerWidth < 720;
      lp.camera.position.set(center.x + Math.sin(a) * (phone ? 11 : 8.5), center.y + 3.2, center.z + Math.cos(a) * (phone ? 11 : 8.5));
      lp.camera.lookAt(center.x, center.y - 0.2, center.z);
      if (hub.me) {
        const base = world.point(course.start + 7, 0.6, 0);
        hub.me.group.lookAt(lp.camera.position.x, base.y, lp.camera.position.z);
        hub.me.group.position.y = base.y + danceRunner(hub.me, dance(), t);
      }
      rosa.lookAt(lp.camera.position.x, rosa.position.y, lp.camera.position.z);
      echo.group.position.set(center.x - 1.4 + Math.sin(t * 0.9) * 0.6, center.y + 1.8 + Math.sin(t * 2.1) * 0.2, center.z + Math.cos(t * 0.9) * 0.6);
      echo.group.lookAt(lp.camera.position);
      echo.wings[0].rotation.z = -0.3 - Math.abs(Math.sin(t * 14)) * 0.9;
      echo.wings[1].rotation.z = 0.3 + Math.abs(Math.sin(t * 14)) * 0.9;
      world.update(dt, t, []);
      lp.centerShadows(center);
    });
    lp.start();
    this.hub = hub;
  }

  // ── Title ──

  private showTitleScreen(): void {
    this.setMode('title');
    audio.play('title');
    this.titleEl = showTitle(this.host, {
      title: 'Word Dash',
      subtitle: 'The reading race at Bounce Bay',
      intro: [
        'Race eight runners across bouncy foam courses. At every gate, only the door with the right word opens. Read first, then run!',
        'Grades 2 to 5. Five courses (Splash Start, Page Turner, Homophone Hills, Punctuation Peak and Capital Castle), shows of three races in a row, the Big Show at night, practice laps and a wardrobe of foam suits.',
      ],
      hasSave: store.exists(),
      continueGame: () => {
        audio.unlock();
        this.enterHub();
      },
      newGame: () => {
        audio.unlock();
        void this.newGame();
      },
      settings: () => openSettings(this.host, { grownups: () => this.openGrownupsPage() }),
      grownups: () => this.openGrownupsPage(),
    });
  }

  private async newGame(): Promise<void> {
    if (store.exists()) {
      const ok = await choose(this.host, 'Start a new game?', 'This erases your races, stars, points and outfit in this browser.', [
        { id: 'yes', label: 'Yes, start again', kind: 'danger' },
        { id: 'no', label: 'No, keep my game' },
      ]);
      if (ok !== 'yes') return;
      this.save = store.reset();
      this.hub?.place();
    }
    this.persist();
    this.enterHub();
  }

  // ── The hub ──

  private enterHub(): void {
    this.titleEl?.remove();
    this.titleEl = null;
    this.setMode('hub');
    audio.play('bay');
    this.renderHub();
    if (!this.save.openingSeen || !this.save.grade) void this.opening();
  }

  private async busy(fn: () => Promise<void>): Promise<void> {
    const was = this.mode;
    this.setMode('busy');
    try {
      await fn();
    } finally {
      this.talk.end();
      if (this.mode === 'busy') this.setMode(was === 'busy' ? 'hub' : was);
      this.renderHub();
    }
  }

  private async opening(): Promise<void> {
    await this.busy(async () => {
      const rosa = this.speakers.rosa;
      await this.talk.say(rosa, HUB_LINES.opening);
      const pick = await this.talk.offer(rosa, HUB_LINES.gradeAsk, GRADE_CHOICES);
      setGrade(this.save, (Math.max(0, Math.min(2, pick)) + 1) as 1 | 2 | 3);
      await this.talk.say(this.speakers.echo, HUB_LINES.echoHello);
      await this.talk.say(this.speakers.zip, HUB_LINES.zipHello);
      await this.talk.say(rosa, HUB_LINES.firstRace);
    });
    this.save.openingSeen = true;
    if (!this.save.grade) setGrade(this.save, 1);
    this.persist();
  }

  private renderHub(): void {
    this.panel?.remove();
    if (this.mode === 'title' || this.mode === 'race') return;
    const s = this.save;
    const next = COURSE_IDS.find((id) => !s.coursesDone.includes(id));
    const practice = practiceItems(s);
    const button = (icon: string, label: string, note: string, fn: () => void, opts: { main?: boolean; off?: boolean; id?: string } = {}) => {
      const b = h(
        'button',
        { class: `wd-hub-btn${opts.main ? ' main' : ''}`, type: 'button', disabled: opts.off || undefined, 'data-id': opts.id ?? '' },
        iconEl(icon),
        h('span', {}, h('b', {}, label), h('small', {}, note)),
      );
      b.addEventListener('click', () => this.mode === 'hub' && fn());
      return b;
    };
    this.panel = h(
      'div',
      { class: 'wd-hub wd-panel', role: 'region', 'aria-label': 'Bounce Bay' },
      h('h1', {}, 'Bounce Bay'),
      h(
        'p',
        { class: 'wd-hub-score' },
        h('span', {}, iconEl('star'), h('b', {}, String(this.stars)), ` of ${MAX_STARS} stars`),
        h('span', {}, iconEl('flag'), h('b', {}, String(s.points)), ' show points'),
      ),
      button('flag', 'Race', next ? `Next: ${COURSE_WORDS[next].title}` : 'Race any course again', () => this.openCourses(), { main: !showOpen(s), id: 'race' }),
      button('star', 'Play a show', showOpen(s) ? (s.shows.runs ? `Best: ${ordinal(s.shows.bestPlace)} place` : 'Three races in a row for points') : 'Opens when three courses are open', () => void this.startShow(), {
        main: showOpen(s) && !bigShowOpen(s),
        off: !showOpen(s),
        id: 'show',
      }),
      button('moon', 'The Big Show', bigShowOpen(s) ? (s.big.runs ? `Best: ${ordinal(s.big.bestPlace)} place` : 'Three night races, every kind of gate') : HUB_LINES.bigLocked, () => void this.startBigShow(), {
        main: bigShowOpen(s),
        off: !bigShowOpen(s),
        id: 'big',
      }),
      button('door', 'Practice lap', practice.length ? `${s.missed.length} ${s.missed.length === 1 ? 'gate' : 'gates'} to practice` : 'Gates you miss come back here', () => this.startPractice(), { off: !practice.length, id: 'practice' }),
      button('suit', 'Wardrobe', `${PIECES.filter((p) => isOpen(p, this.stars, s.points)).length} of ${PIECES.length} pieces open`, () => this.openWardrobe(), { id: 'wardrobe' }),
      h('div', { class: 'wd-hub-row' }, button('speaker', 'Coach Rosa', 'A tip', () => void this.rosaTip(), { id: 'tip' }), button('gear', 'Race settings', 'Easy mode and more', () => this.openRaceSettings(), { id: 'comfort' })),
      h(
        'div',
        { class: 'wd-hub-row' },
        h('button', { class: 'btn', type: 'button', onclick: () => this.mode === 'hub' && this.openSettingsPanel() }, 'Settings'),
        h('button', { class: 'btn', type: 'button', onclick: () => this.mode === 'hub' && this.openGrownupsPage() }, 'For grown-ups'),
      ),
    );
    this.hubUi.append(this.panel);
  }

  private async rosaTip(): Promise<void> {
    const tips = [
      'Read the whole sign before you pick a door. A wrong door costs more time than reading does.',
      'Tap a door on the sign, or press its number, and your runner steers there by itself.',
      'Bounce pads launch you over gaps. Run straight at them!',
      'On Page Turner, watch the pages. They shiver just before they flip up.',
      'Ink puddles are sticky. Steer around them if you can.',
      'Gates you miss come back in a practice lap. Practice makes them easy.',
      'Every gate right the first time gives you 2 more show points.',
      'Need more time to read? Easy mode slows you down near every gate.',
      'On Punctuation Peak, the red belt pushes you back. Keep running, and jump to get across faster.',
      'In Capital Castle, foam rams pop out of the walls. The middle of the path is safe.',
      'Capital doors show the same sentence. Look for names, days, months and the first word.',
      'Comma doors: say the sentence out loud. A comma is where you take a tiny breath.',
    ];
    await this.busy(() => this.talk.say(this.speakers.rosa, tips[this.tip++ % tips.length]));
  }

  // ── The course menu ──

  private openCourses(): void {
    const s = this.save;
    let modal: Modal | null = null;
    const card = (id: CourseId) => {
      const w = COURSE_WORDS[id];
      const open = courseOpen(s, id);
      const best = s.best[id];
      const st = s.stars[id];
      const go = h('button', { class: 'wd-btn wd-btn-main', type: 'button', disabled: !open || undefined, 'data-course': id }, iconEl('flag'), open ? 'Race' : 'Locked');
      go.addEventListener('click', () => {
        modal?.close();
        this.startCourse(id);
      });
      return h(
        'section',
        { class: `wd-course${open ? '' : ' locked'}` },
        h('h3', {}, w.title),
        h('p', { class: 'wd-course-focus' }, w.focus),
        h('p', {}, w.blurb),
        h(
          'p',
          { class: 'wd-course-meta' },
          h('span', { class: 'wd-mini-stars', 'aria-label': `${(st.top ? 1 : 0) + (st.gates ? 1 : 0)} of 2 stars` }, h('i', { class: st.top ? 'on' : '' }, iconEl('star')), h('i', { class: st.gates ? 'on' : '' }, iconEl('star'))),
          open ? (best.place ? `Best: ${ordinal(best.place)} place, ${best.time.toFixed(1)} s` : 'Not raced yet') : 'Finish the course before this one',
        ),
        go,
      );
    };
    const root = h(
      'div',
      { class: 'panel modal wd-courses', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'wd-courses-title' },
      h('header', {}, h('h2', { id: 'wd-courses-title', text: 'Pick a course' })),
      h('div', { class: 'content wd-course-list' }, ...COURSE_IDS.map(card), h('p', { class: 'wd-coming' }, bigShowOpen(s) ? SHOW_LINES.bigOpen : HUB_LINES.bigLocked)),
    );
    modal = new Modal(this.host, root);
  }

  // ── Races ──

  private startCourse(id: CourseId): void {
    if (!courseOpen(this.save, id)) return;
    this.show = null;
    this.bigKinds = null;
    const i = COURSE_IDS.indexOf(id);
    const nextId = COURSE_IDS[i + 1];
    this.runRace(id, {
      buttons: [
        { id: 'again', label: 'Race again' },
        ...(nextId ? [{ id: 'next' as const, label: `Next: ${COURSE_WORDS[nextId].title}`, main: true }] : []),
        { id: 'hub', label: 'Back to Bounce Bay', main: !nextId },
      ],
    });
  }

  private startPractice(): void {
    const items = practiceItems(this.save);
    if (!items.length) return;
    this.show = null;
    this.bigKinds = null;
    this.runRace('splash-start', { items, buttons: [{ id: 'hub', label: 'Back to Bounce Bay', main: true }] });
  }

  private async startShow(): Promise<void> {
    if (!showOpen(this.save)) return;
    if (!this.save.showSeen) {
      await this.busy(() => this.talk.say(this.speakers.rosa, SHOW_LINES.start));
      this.save.showSeen = true;
      this.persist();
    }
    const s = this.save;
    this.bigKinds = null;
    this.show = newShow(showCourses(s, s.seed + s.shows.runs * 13));
    this.nextShowRace();
  }

  /** The Big Show: three night races (Capital Castle, Punctuation Peak and the Grand Stage), every kind of gate mixed in. */
  private async startBigShow(): Promise<void> {
    const s = this.save;
    if (!bigShowOpen(s)) return;
    if (!s.bigSeen) {
      await this.busy(() => this.talk.say(this.speakers.rosa, SHOW_LINES.bigStart));
      s.bigSeen = true;
      this.persist();
    }
    this.show = newShow([...BIG_SHOW]);
    this.bigKinds = bigShowKinds(s.seed + s.big.runs * 7, BIG_SHOW.map((id) => COURSES[id]().gates.length));
    this.nextShowRace();
  }

  private nextShowRace(): void {
    const sh = this.show!;
    const id = sh.courses[sh.n];
    const last = sh.n === sh.courses.length - 1;
    const big = !!this.bigKinds;
    this.runRace(id, {
      show: { n: sh.n + 1, of: sh.courses.length, big },
      buttons: [{ id: last ? 'hub' : 'next', label: last ? 'See the show results' : 'See the points', main: true }],
      ...(big ? { gateKinds: this.bigKinds![sh.n], night: true } : {}),
    });
  }

  private runRace(id: CourseId, extra: Partial<DashOptions>): void {
    stackTop()?.close();
    this.talk.end();
    this.race?.destroy();
    this.setMode('race');
    this.panel?.remove();
    this.hub?.lp.stop();
    this.hubStage.classList.add('hide');
    this.hubUi.classList.add('hide');
    this.raceStage.classList.remove('hide');
    this.raceUi.classList.remove('hide');
    const s = this.save;
    const night = !!extra.night || id === 'grand-stage';
    audio.play(night ? 'night' : SONG[id]);
    const totalRaces = COURSE_IDS.reduce((n, c) => n + s.races[c], 0) + s.big.runs * 3;
    this.race = startDash(this.raceStage, this.raceUi, {
      course: id,
      level: (kind) => levelFor(s, kind),
      lighting: night ? NIGHT_LIGHTING : LIGHTING.day,
      low: s.lowDetail,
      steady: s.steady,
      easy: s.easy,
      seed: (s.seed + totalRaces * 977 + (this.show?.n ?? 0) * 53 + Math.max(0, COURSE_IDS.indexOf(id)) * 31) >>> 0,
      look: lookOf(s.outfit),
      racers: s.lowDetail ? RACERS.slice(0, 5) : RACERS,
      recent: s.recent,
      zipAim: ZIP_AIM[id],
      intro: COURSE_WORDS[id].intro,
      hideSteps: totalRaces > 0,
      onGate: (item, firstTry) => {
        const out = recordAnswer(s.learner, skillId(item.kind), { correct: firstTry, hintRung: 0, misconception: firstTry ? null : item.id }, RULES);
        if (out.tierChange > 0) toast(`${SKILL_NAMES[item.kind]}: the gates get a little harder now. Great reading!`, 'reward');
        if (firstTry && !extra.items) s.missed = s.missed.filter((m) => m !== item.id);
        this.persist();
      },
      onDone: (r) => this.endRace(r),
      ...extra,
    });
    const quit = h('button', { class: 'wd-chip wd-panel wd-quit', type: 'button', 'aria-label': 'Leave the race and go back to Bounce Bay' }, iconEl('home'));
    quit.addEventListener('click', () => void this.leaveRace());
    (this.raceUi.querySelector('.wd-top-right') ?? this.raceUi).append(quit);
  }

  private async leaveRace(): Promise<void> {
    if (this.mode !== 'race') return;
    const ok = await choose(this.host, this.show ? 'Leave the show?' : 'Leave the race?', this.show ? 'The points from this show will not count.' : 'You can race this course again any time.', [
      { id: 'leave', label: 'Yes, back to Bounce Bay' },
      { id: 'stay', label: 'No, keep racing', kind: 'primary' },
    ]);
    if (ok === 'leave') {
      this.show = null;
      this.bigKinds = null;
      this.backToHub();
    }
  }

  private endRace(r: DashResult): void {
    const s = this.save;
    s.recent = [...s.recent.filter((id) => !r.passed.some((g) => g.id === id)), ...r.passed.map((g) => g.id)].slice(-60);
    const gain = recordRace(s, r, !!this.bigKinds);
    this.persist();
    if (!r.practice) {
      toast(`+${gain.points} show points`, 'reward');
      if (gain.newStars > 0) toast(`${gain.newStars === 1 ? 'A new star' : `${gain.newStars} new stars`}! ${this.stars} of ${MAX_STARS}.`, 'reward');
      if (gain.newCourse) {
        const next = COURSE_IDS[COURSE_IDS.indexOf(r.course) + 1];
        if (next) toast(`New course open: ${COURSE_WORDS[next].title}`, 'reward');
        else if (bigShowOpen(s)) toast('The Big Show is open!', 'reward');
      }
      this.toastNewPieces(gain.starsBefore, gain.pointsBefore);
    }
    if (this.show) return this.afterShowRace(r);
    if (r.action === 'again') this.startCourse(r.course);
    else if (r.action === 'next') {
      const next = COURSE_IDS[COURSE_IDS.indexOf(r.course) + 1];
      if (next && courseOpen(s, next)) this.startCourse(next);
      else this.backToHub();
    } else this.backToHub();
  }

  private toastNewPieces(starsBefore: number, pointsBefore: number): void {
    const fresh = newlyOpen(starsBefore, pointsBefore, this.stars, this.save.points);
    if (fresh.length === 1) toast(`New in the wardrobe: ${fresh[0].name}`, 'reward');
    else if (fresh.length > 1) toast(`${fresh.length} new pieces in the wardrobe!`, 'reward');
  }

  private afterShowRace(r: DashResult): void {
    const sh = this.show!;
    addToShow(sh, r.course, r.all);
    const done = sh.n >= sh.courses.length;
    const table = showTable(sh);
    const rows = table.map((row) =>
      h('tr', { class: row.player ? 'me' : '' }, h('td', {}, ordinal(row.place)), h('td', {}, row.player ? 'You' : row.name), h('td', {}, String(row.points))),
    );
    const me = table.find((x) => x.player)!;
    let bonus = 0;
    const big = !!this.bigKinds;
    if (done) {
      const s = this.save;
      bonus = (me.place === 1 ? 10 : me.place <= 3 ? 5 : 0) * (big ? 2 : 1);
      const starsBefore = this.stars;
      const pointsBefore = s.points;
      s.points += bonus;
      if (big) recordBigShow(s, me.place);
      else {
        s.shows.runs++;
        if (me.place === 1) s.shows.wins++;
        if (!s.shows.bestPlace || me.place < s.shows.bestPlace) s.shows.bestPlace = me.place;
      }
      this.persist();
      if (bonus) toast(`+${bonus} show points for the ${big ? 'Big Show' : 'show'} podium`, 'reward');
      const fresh = this.stars - starsBefore;
      if (fresh > 0) toast(`${fresh === 1 ? 'A new star' : `${fresh} new stars`}! ${this.stars} of ${MAX_STARS}.`, 'reward');
      this.toastNewPieces(starsBefore, pointsBefore);
    }
    const line = !done
      ? SHOW_LINES.between(sh.n)
      : big
        ? me.place === 1
          ? SHOW_LINES.bigWin
          : me.place <= 3
            ? SHOW_LINES.bigPodium(me.place)
            : SHOW_LINES.bigFinish(me.place)
        : me.place === 1
          ? SHOW_LINES.winYou
          : me.place <= 3
            ? SHOW_LINES.podiumYou(me.place)
            : SHOW_LINES.finishYou(me.place);
    const go = h('button', { class: 'wd-btn wd-btn-main', type: 'button', 'data-action': done ? 'hub' : 'next' }, iconEl(done ? 'home' : 'play'), done ? 'Back to Bounce Bay' : `Race ${sh.n + 1}: ${COURSE_WORDS[sh.courses[sh.n]].title}`);
    const root = h(
      'div',
      { class: 'panel modal wd-show-table', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'wd-show-title' },
      h('header', {}, h('h2', { id: 'wd-show-title', text: done ? `${big ? 'The Big Show' : 'The show'}: you came ${ordinal(me.place)}` : `${big ? 'The Big Show' : 'The show'} after race ${sh.n} of ${sh.courses.length}` })),
      h(
        'div',
        { class: 'content' },
        h('div', { class: 'wd-talk' }, h('img', { src: this.speakers.rosa.portrait('smile'), alt: '' }), h('div', {}, h('b', {}, CAST.rosa.name), h('p', {}, line))),
        h('p', { class: 'wd-help' }, `This race: ${ordinal(r.place)} place, ${r.firstTry} of ${r.gates} gates right the first time, ${racePoints(r.place, r.firstTry)} points.${bonus ? ` Show podium bonus: ${bonus}.` : ''}`),
        done && big ? h('p', { class: 'wd-help' }, `Big Show stars: ${[this.save.big.podium ? 'podium' : '', this.save.big.win ? 'win' : '', this.save.big.gates ? 'every Grand Stage gate right the first time' : ''].filter(Boolean).join(', ') || 'none yet'}. Win the Big Show, finish in the top three, and get every gate right the first time on the Grand Stage for all three.`) : null,
        h('table', { class: 'wd-table' }, h('thead', {}, h('tr', {}, h('th', {}, 'Place'), h('th', {}, 'Runner'), h('th', {}, 'Points'))), h('tbody', {}, ...rows)),
        go,
      ),
    );
    const modal = new Modal(this.host, root, () => {
      if (this.mode !== 'race') return;
      if (done || !this.show) {
        const wonBig = done && big && me.place === 1;
        this.show = null;
        this.bigKinds = null;
        this.backToHub();
        if (wonBig) void this.busy(() => this.talk.say(this.speakers.zip, SHOW_LINES.bigZip));
      } else this.nextShowRace();
    });
    go.addEventListener('click', () => modal.close());
    stopSpeaking();
  }

  private backToHub(): void {
    this.race?.destroy();
    this.race = null;
    stackTop()?.close();
    this.raceStage.classList.add('hide');
    this.raceUi.classList.add('hide');
    this.hubStage.classList.remove('hide');
    this.hubUi.classList.remove('hide');
    this.hub?.place();
    this.hub?.lp.start();
    this.setMode('hub');
    audio.play('bay');
    this.renderHub();
    void this.afterHub();
  }

  /** What Coach Rosa says back at the hub: once every course is open, and the note about half 2. */
  private async afterHub(): Promise<void> {
    const s = this.save;
    if (bigShowOpen(s) && !s.bigOpenSeen) {
      s.bigOpenSeen = true;
      this.persist();
      await this.busy(() => this.talk.say(this.speakers.rosa, [SHOW_LINES.bigOpen]));
    } else if (showOpen(s) && !s.showSeen && s.coursesDone.length >= 2 && s.coursesDone.length < 3) {
      await this.busy(() => this.talk.say(this.speakers.rosa, [HUB_LINES.allOpen]));
    }
  }

  // ── The wardrobe ──

  private openWardrobe(): void {
    const s = this.save;
    let slot: Slot = 'suit';
    const preview = h('img', { class: 'wd-wardrobe-pic', alt: 'Your runner' });
    const tabs = h('div', { class: 'wd-tabs', role: 'tablist' });
    const grid = h('div', { class: 'wd-pieces' });
    const draw = () => {
      preview.src = portrait(runnerModel(lookOf(s.outfit)).group, { height: 1.0, distance: 3.4, size: 220 });
      tabs.replaceChildren(
        ...SLOTS.map((sl) => {
          const b = h('button', { type: 'button', role: 'tab', 'aria-selected': String(sl.slot === slot), class: sl.slot === slot ? 'on' : '' }, sl.name);
          b.addEventListener('click', () => {
            slot = sl.slot;
            audio.click();
            draw();
          });
          return b;
        }),
      );
      grid.replaceChildren(
        ...PIECES.filter((p) => p.slot === slot).map((p) => {
          const open = isOpen(p, this.stars, s.points);
          const worn = s.outfit[slot] === p.id;
          const swatch = typeof p.value === 'number' ? h('i', { class: 'wd-swatch', style: `background:#${p.value.toString(16).padStart(6, '0')}` }) : null;
          const b = h(
            'button',
            { type: 'button', class: `wd-piece${worn ? ' on' : ''}${open ? '' : ' locked'}`, disabled: !open || undefined, 'aria-pressed': String(worn), 'data-piece': p.id },
            swatch,
            h('b', {}, p.name),
            open ? (worn ? h('small', {}, 'Wearing') : null) : h('small', {}, `Opens with ${needText(p)}`),
          );
          b.addEventListener('click', () => {
            if (!open) return;
            s.outfit = { ...s.outfit, [slot]: p.id } as Outfit;
            this.persist();
            audio.click();
            this.hub?.place();
            draw();
          });
          return b;
        }),
      );
    };
    const reset = h('button', { class: 'btn', type: 'button' }, 'Back to the blue suit');
    reset.addEventListener('click', () => {
      s.outfit = { ...DEFAULT_OUTFIT };
      this.persist();
      this.hub?.place();
      draw();
    });
    const root = h(
      'div',
      { class: 'panel modal wd-wardrobe', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'wd-wardrobe-title' },
      h('header', {}, h('h2', { id: 'wd-wardrobe-title', text: 'Wardrobe' })),
      h(
        'div',
        { class: 'content' },
        h('div', { class: 'wd-wardrobe-top' }, preview, h('p', {}, `Stars and show points open new pieces. You have ${this.stars} stars and ${s.points} show points. Nothing is ever used up.`)),
        tabs,
        grid,
        reset,
      ),
    );
    draw();
    new Modal(this.host, root, () => this.renderHub());
  }

  // ── Race settings ──

  private openRaceSettings(): void {
    const s = this.save;
    const row = (label: string, note: string, get: () => boolean, set: (v: boolean) => void) => {
      const b = h('button', { type: 'button', class: 'wd-toggle', 'aria-pressed': String(get()) }, h('b', {}, label), h('small', {}, note), h('span', { class: 'wd-toggle-state' }, get() ? 'On' : 'Off'));
      b.addEventListener('click', () => {
        set(!get());
        this.persist();
        audio.click();
        b.setAttribute('aria-pressed', String(get()));
        b.querySelector('.wd-toggle-state')!.textContent = get() ? 'On' : 'Off';
      });
      return b;
    };
    const root = h(
      'div',
      { class: 'panel modal wd-comfort', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'wd-comfort-title' },
      h('header', {}, h('h2', { id: 'wd-comfort-title', text: 'Race settings' })),
      h(
        'div',
        { class: 'content' },
        row('Easy mode', 'Your runner runs by itself and slows down near every gate, so there is more time to read.', () => s.easy, (v) => (s.easy = v)),
        row('Simpler graphics', 'Fewer racers and no shadows, for slower computers and phones. Starts with the next race.', () => s.lowDetail, (v) => (s.lowDetail = v)),
        row('Steady camera', 'The camera follows more calmly and does not shake.', () => s.steady, (v) => (s.steady = v)),
      ),
    );
    new Modal(this.host, root, () => this.renderHub());
  }

  private openSettingsPanel(): void {
    openSettings(this.host, {
      grownups: () => this.openGrownupsPage(),
      resetSave: async () => {
        const ok = await choose(this.host, 'Start over?', 'This erases your races, stars, points and outfit in this browser. Settings are kept.', [
          { id: 'yes', label: 'Yes, erase my progress', kind: 'danger' },
          { id: 'no', label: 'No, keep playing' },
        ]);
        if (ok === 'yes') {
          store.reset();
          window.location.reload();
        }
      },
    });
  }

  private openGrownupsPage(): void {
    openGrownups(this.host, GROWNUPS, () => this.progressReport());
  }

  private progressReport(): HTMLElement {
    const s = this.save;
    const rows = GATE_KINDS.map((k) => {
      const rec = s.learner[skillId(k)];
      if (!rec || !rec.attempts) return h('li', {}, h('strong', { text: `${SKILL_NAMES[k]}: ` }), 'not started yet.');
      return h('li', {}, h('strong', { text: `${SKILL_NAMES[k]}: ` }), `${rec.correct} of ${rec.attempts} gates right the first time, now at level ${rec.tier}.`);
    });
    const missed = practiceItems(s);
    return h(
      'div',
      {},
      h(
        'p',
        {},
        `Courses finished: ${s.coursesDone.length} of ${COURSE_IDS.length}. Stars: ${this.stars} of ${MAX_STARS}. Show points: ${s.points}. Shows played: ${s.shows.runs}${s.shows.runs ? `, best place ${ordinal(s.shows.bestPlace)}` : ''}. Big Shows played: ${s.big.runs}${s.big.runs ? `, best place ${ordinal(s.big.bestPlace)}` : ''}. Starting level: ${s.grade ? GRADE_CHOICES[s.grade - 1] : 'not picked yet'}.`,
      ),
      h('ul', { class: 'gu-list' }, ...rows),
      missed.length
        ? h(
            'div',
            {},
            h('p', {}, h('strong', { text: 'Gates to talk about (they come back in a practice lap):' })),
            h('ul', { class: 'gu-list' }, ...missed.map((g) => h('li', {}, `${g.sign.replace(/\*/g, '')} The answer: ${g.options[0]}. ${g.why}`))),
          )
        : null,
    );
  }

  private onKey(e: KeyboardEvent): void {
    if (e.defaultPrevented) return;
    if (e.key.toLowerCase() === 'm' && !stackTop() && !(e.target instanceof HTMLInputElement)) {
      updateSettings({ muted: !settings.muted });
      if (settings.muted) stopSpeaking();
      toast(settings.muted ? 'Sound off (M to turn it back on)' : 'Sound on');
    }
  }
}
