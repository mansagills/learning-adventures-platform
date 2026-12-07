import { arcadePanel, arcadeStart, formatScore, type ArcadeRun } from '../../kit/arcade/arcade';
import * as THREE from 'three';
import type { Expression } from '../../kit/art/portraits';
import { mulberry32 } from '../../kit/core/rng';
import { recordAnswer, skill, type SkillRules } from '../../kit/learning/mastery';
import { LIGHTING, LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { audio } from '../../kit/systems/audio';
import { applySettingsToDocument, isTouchDevice, settings, updateSettings } from '../../kit/systems/settings';
import { setReadAloudDefault, speak, stopSpeaking } from '../../kit/systems/speech';
import { choose, h, Modal, stackTop } from '../../kit/ui/dom';
import { openGrownups } from '../../kit/ui/grownups';
import { mountToasts, toast } from '../../kit/ui/hud';
import { openSettings } from '../../kit/ui/settingsPanel';
import { Talk, type Speaker } from '../../kit/ui/talk';
import { showTitle } from '../../kit/ui/title';
import { portrait } from '../../kit/world/lowpoly/portrait';
import { card, ROCK_CARDS } from './collection';
import { CAST, LEG_WORDS, ROCK_FORMS, TRACK_WORDS, UI } from './content';
import type { Rock } from './cycle';
import { GEAR, gearFor, gearOpen, nextGear, type GearId } from './garage';
import { GROWNUPS } from './grownups';
import { iconEl } from './icons';
import { LAB_IDS, openStation, STATIONS, type LabId } from './lab';
import { buildMap } from './map';
import { GP_CHAINS, GP_TRACKS, gpOrder, gpPlace, gpStars, gpStart, gpYears, yearsText } from './gp';
import { anaQuispe, beaLindqvist, noorRahman, rangerTala, scree, sioneTaufa } from './models';
import { BAY_SONG, DEEP_SONG, DESERT_SONG, GP_SONG, LAVA_SONG, PIT_SONG, RIVER_SONG } from './music';
import { DEBRIEFS, MISTAKES, pickQuestion, type Tier } from './problems';
import { startRace, type RaceHandle, type RaceResult } from './race';
import { freshSave, gpOpen, store, totalStars, type RockSave } from './save';
import { buildTrack, LEG_TRACKS, LEGS, TRACK_IDS, type Leg, type TrackId } from './tracks';

/**
 * Rock Cycle Racing, the whole game: the title, the Canyon Raceway pit (the
 * race map turning behind it, with the race menu, the Volcano Lab, the Rock
 * Collection and the Pit Garage), the races, the talk-it-through after each
 * leg, saving, and the grown-ups page.
 */

const RULES: SkillRules = { maxTier: 3, masteryTier: 2, masteryCount: 3 };
const skillId = (leg: Leg) => `rcr-${leg}`;
const SONG: Record<TrackId, string> = {
  'lava-1': 'lava',
  'lava-2': 'lava',
  'river-1': 'river',
  'river-2': 'desert',
  'bay-1': 'bay',
  'bay-2': 'bay',
  'deep-1': 'deep',
  'deep-2': 'deep',
};
const LIGHT: Record<TrackId, typeof LIGHTING.day> = {
  'lava-1': LIGHTING.day,
  'lava-2': LIGHTING.day,
  'river-1': LIGHTING.day,
  'river-2': LIGHTING.evening,
  'bay-1': LIGHTING.day,
  'bay-2': LIGHTING.day,
  'deep-1': LIGHTING.day,
  'deep-2': LIGHTING.evening,
};
/** The Grand Prix races at night: a deep blue sky and moonlight. */
const NIGHT: typeof LIGHTING.day = {
  ...LIGHTING.evening,
  sky: 0x1d2342,
  fog: 0x272c4a,
  sun: 0xc8d4ff,
  sunIntensity: 1.5,
  hemiSky: 0x6a74b0,
  hemiGround: 0x3a3048,
  hemiIntensity: 0.95,
  sunElevation: 42,
};

type SpeakerId = 'ana' | 'noor' | 'bea' | 'sione' | 'tala' | 'scree';

/** A Grand Prix run under way: the Chain Card, the stage, and what each stage did. */
interface GrandPrix {
  chain: number;
  n: number;
  prev: Rock | null;
  results: RaceResult[];
  /** The high-score run: the four stages' race time added up. */
  arcade: ArcadeRun | null;
}

type Mode = 'title' | 'pit' | 'race' | 'busy';

declare global {
  interface Window {
    __rcrGame?: { mode: Mode; save: RockSave; race(id: TrackId): void; grandPrix(): void; ready: boolean };
  }
}

/** The order tracks open in: each one after the one before it. */
export function trackOpen(s: RockSave, id: TrackId): boolean {
  const i = TRACK_IDS.indexOf(id);
  return i === 0 || s.tracksDone.includes(TRACK_IDS[i - 1]);
}

/** The next Order Card on a track: first one not met yet, then they take turns. */
export function nextOrder(s: RockSave, id: TrackId): Rock {
  const orders = TRACK_WORDS[id].orders;
  return orders.find((r) => !s.ordersMet[id].includes(r)) ?? orders[s.raceCount[id] % orders.length];
}

/** Record a finished race in the save. Returns what is new, for the toasts. */
export function recordRace(s: RockSave, r: RaceResult): { newRock: boolean; newTrack: boolean; moreStars: number } {
  const newTrack = !s.tracksDone.includes(r.track);
  if (newTrack) s.tracksDone.push(r.track);
  s.raceCount[r.track]++;
  const newRock = !s.rocks.includes(r.rock);
  if (newRock) s.rocks.push(r.rock);
  const start = buildTrack(r.track).start;
  if (start !== 'magma' && !s.rocks.includes(start)) s.rocks.push(start);
  if (r.orderMet && !s.ordersMet[r.track].includes(r.rock)) s.ordersMet[r.track].push(r.rock);
  const before = s.stars[r.track];
  s.stars[r.track] = Math.max(before, Math.min(2, r.stars));
  return { newRock, newTrack, moreStars: s.stars[r.track] - before };
}

/** A leg is ready for its talk-it-through once both its tracks are done. */
export const legRaced = (s: RockSave, leg: Leg) => LEG_TRACKS[leg].every((id) => s.tracksDone.includes(id));

export class Game {
  private save: RockSave;
  private mode: Mode = 'title';
  private readonly talk: Talk;
  private readonly hubStage: HTMLElement;
  private readonly hubUi: HTMLElement;
  private readonly raceStage: HTMLElement;
  private readonly raceUi: HTMLElement;
  private map: LowpolyRenderer | null = null;
  private race: RaceHandle | null = null;
  private titleEl: HTMLElement | null = null;
  private pitEl: HTMLElement | null = null;
  private readonly speakers: Record<SpeakerId, Speaker>;
  private gp: GrandPrix | null = null;
  private screeLine = 0;
  private talaLine = 0;

  constructor(private readonly host: HTMLElement) {
    applySettingsToDocument();
    setReadAloudDefault(true);
    const had = store.exists();
    this.save = had ? store.load() : freshSave();
    if (!had) this.save.lowDetail = window.innerWidth < 720;
    this.hubStage = h('div', { class: 'rcr-stage rcr-hub-stage' });
    this.hubUi = h('div', { class: 'rcr-ui rcr-hub-ui' });
    this.raceStage = h('div', { class: 'rcr-stage rcr-race-stage hide' });
    this.raceUi = h('div', { class: 'rcr-ui rcr-race-ui hide' });
    host.append(this.hubStage, this.hubUi, this.raceStage, this.raceUi);
    this.talk = new Talk(host);
    const pics = new Map<string, string>();
    const pic = (id: string, make: () => THREE.Object3D, height: number, distance: number) => () => {
      if (!pics.has(id)) pics.set(id, portrait(make(), { height, distance }));
      return pics.get(id)!;
    };
    const who = (id: SpeakerId, get: () => string, voice: number): Speaker => ({
      name: CAST[id].name,
      role: CAST[id].role,
      portrait: (_e: Expression) => get(),
      voice,
    });
    this.speakers = {
      ana: who('ana', pic('ana', () => anaQuispe().group, 1.18, 2.2), 230),
      noor: who('noor', pic('noor', () => noorRahman().group, 1.18, 2.2), 250),
      bea: who('bea', pic('bea', () => beaLindqvist().group, 1.18, 2.2), 240),
      sione: who('sione', pic('sione', () => sioneTaufa().group, 1.18, 2.2), 180),
      tala: who('tala', pic('tala', () => rangerTala().group, 1.18, 2.2), 210),
      scree: who('scree', pic('scree', () => scree(), 0.35, 1.3), 520),
    };
    audio.addSong('pit', PIT_SONG);
    audio.addSong('lava', LAVA_SONG);
    audio.addSong('river', RIVER_SONG);
    audio.addSong('desert', DESERT_SONG);
    audio.addSong('bay', BAY_SONG);
    audio.addSong('deep', DEEP_SONG);
    audio.addSong('gp', GP_SONG);
    mountToasts(host);
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  start(): void {
    this.buildMap();
    this.showTitleScreen();
    window.__rcrGame = { mode: this.mode, save: this.save, race: (id) => this.startTrack(id), grandPrix: () => this.startGrandPrix(), ready: true };
  }

  private setMode(m: Mode): void {
    this.mode = m;
    if (window.__rcrGame) window.__rcrGame.mode = m;
  }

  private persist(): void {
    store.save(this.save);
    if (window.__rcrGame) window.__rcrGame.save = this.save;
  }

  // ── The race map behind the pit ──────────────────────────────────────────

  private buildMap(): void {
    const phone = window.innerWidth < 720;
    const lp = new LowpolyRenderer(this.hubStage, {
      lighting: LIGHTING.day,
      lowDetail: this.save.lowDetail,
      view: { target: new THREE.Vector3(phone ? 0 : -8, -5, 0), distance: phone ? 130 : 96, yaw: 20, pitch: 30 },
      bounds: 20,
      minDistance: 40,
      maxDistance: 160,
      shadowSize: 45,
    });
    lp.scene.fog = null;
    lp.scene.background = new THREE.Color(0x2a2030);
    const { pins } = buildMap(lp, { low: this.save.lowDetail });
    const legFor: Record<string, Leg | null> = { lava: 'lava', canyon: 'river', river: 'river', bay: 'bay', deep: 'deep' };
    const pinEls = pins.map((pin) => {
      const el = h('button', { class: 'rcr-pin', type: 'button', 'aria-label': `${pin.label}: open the race menu` }, h('i', {}), pin.label);
      (el.firstElementChild as HTMLElement).style.background = pin.color;
      el.addEventListener('click', () => this.mode === 'pit' && this.openRaces(legFor[pin.id] ?? undefined));
      this.hubUi.append(el);
      return { el, pin };
    });
    lp.onFrame(() => {
      const show = this.mode === 'pit';
      for (const { el, pin } of pinEls) {
        const p = lp.toScreen(pin.pos);
        el.style.left = `${p.x}px`;
        el.style.top = `${p.y}px`;
        el.style.display = p.visible && show ? '' : 'none';
      }
    });
    lp.start();
    this.map = lp;
  }

  // ── Title ────────────────────────────────────────────────────────────────

  private showTitleScreen(): void {
    this.setMode('title');
    audio.play('title');
    this.titleEl = showTitle(this.host, {
      title: UI.title,
      subtitle: UI.subtitle,
      intro: [
        'You are a rock! Start as melted magma, roll through volcanoes and down rivers, and pick your way at every fork. Where you finish decides which rock you become.',
        'Grades 3 to 5. Four legs (the Lava Run, the River Run, Layer Bay and the Deep Squeeze), the Volcano Lab, the Rock Collection, the Pit Garage, and a Grand Prix all the way round the cycle.',
      ],
      hasSave: store.exists(),
      continueGame: () => {
        audio.unlock();
        this.enterPit();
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
      const ok = await choose(this.host, 'Start a new game?', 'This erases your races, rocks and stars in this browser.', [
        { id: 'yes', label: 'Yes, start again', kind: 'danger' },
        { id: 'no', label: 'No, keep my game' },
      ]);
      if (ok !== 'yes') return;
      this.save = store.reset();
    }
    this.persist();
    this.enterPit();
  }

  // ── The pit ──────────────────────────────────────────────────────────────

  private enterPit(): void {
    this.titleEl?.remove();
    this.titleEl = null;
    this.setMode('pit');
    audio.play('pit');
    this.renderPit();
    if (!this.save.openingSeen) void this.opening();
    else void this.afterPit();
  }

  private async busy(fn: () => Promise<void>): Promise<void> {
    const was = this.mode;
    this.setMode('busy');
    try {
      await fn();
    } finally {
      this.talk.end();
      if (this.mode === 'busy') this.setMode(was === 'busy' ? 'pit' : was);
      this.renderPit();
    }
  }

  private async opening(): Promise<void> {
    await this.busy(async () => {
      const ana = this.speakers.ana;
      await this.talk.say(ana, [
        'Welcome to Canyon Raceway! I am Dr. Ana Quispe. I study volcanoes, and I run the rock races.',
        'Here, you race as a rock. Rocks are always changing: they melt, cool, break and travel. Every fork on a track is one of those changes.',
        'Each race gives you an Order Card: the rock to finish as. Pick the right way at the fork, and you become that rock!',
        isTouchDevice() ? 'Hold the arrows to steer, and tap Push for speed. Ready? Open the race menu and start the Lava Run.' : 'Use the arrow keys to steer and push. Ready? Open the race menu and start the Lava Run.',
      ]);
      await this.talk.say(this.speakers.scree, 'Eep! I am Scree. I keep the race map. Tap me in the pit any time for a tip.');
    });
    this.save.openingSeen = true;
    this.persist();
  }

  /** What the pit says after a race or on return: the leg talk, or the Grand Prix opening. */
  private async afterPit(): Promise<void> {
    const leg = LEGS.find((l) => legRaced(this.save, l) && !this.save.debriefDone.includes(l));
    if (leg) return this.debrief(leg);
    if (!this.save.gpSeen && gpOpen(this.save)) {
      await this.busy(() =>
        this.talk.say(this.speakers.ana, [
          'You have raced every track! You have been melted, cooled, broken, carried, pressed and squeezed.',
          'Tonight is the Grand Prix: four races at night, one after another, all the way round the rock cycle. You start each race as the rock you finished the last one as.',
          'Your Chain Card shows the rock to become in each race. Beat Blaze in most of them for the top of the podium!',
        ]),
      );
      this.save.gpSeen = true;
      this.persist();
    }
  }

  private renderPit(): void {
    this.pitEl?.remove();
    if (this.mode === 'title' || this.mode === 'race') return;
    const s = this.save;
    const stars = totalStars(s);
    const next = TRACK_IDS.find((id) => !s.tracksDone.includes(id));
    const labOpen = s.tracksDone.includes('lava-1');
    const button = (icon: string, label: string, note: string, fn: () => void, opts: { main?: boolean; off?: boolean } = {}) => {
      const b = h('button', { class: `rcr-pit-btn${opts.main ? ' main' : ''}`, type: 'button', disabled: opts.off || undefined }, iconEl(icon), h('span', {}, h('b', {}, label), h('small', {}, note)));
      b.addEventListener('click', () => this.mode === 'pit' && fn());
      return b;
    };
    this.pitEl = h(
      'div',
      { class: 'rcr-pit rcr-panel', role: 'region', 'aria-label': 'Canyon Raceway pit' },
      h('h1', {}, 'Canyon Raceway'),
      h('p', { class: 'rcr-pit-stars' }, iconEl('star'), h('b', {}, String(stars)), ` ${UI.stars}`),
      button('flag', 'Race', next ? `Next: ${TRACK_WORDS[next].title}` : 'Race any track again', () => this.openRaces(), { main: !gpOpen(s) }),
      gpOpen(s) ? button('star', 'Grand Prix', s.gp.runs ? `Best: ${s.gp.best} of 2 stars. Race it again!` : 'Four night races round the cycle', () => this.startGrandPrix(), { main: true }) : null,
      button('clock', 'Volcano Lab', labOpen ? `${s.lab.length} of ${LAB_IDS.length} stations done` : 'Opens after your first race', () => this.openLab(), { off: !labOpen }),
      button('card', 'Rock Collection', `${ROCK_CARDS.filter((c) => s.rocks.includes(c.rock)).length} of ${ROCK_CARDS.length} rocks, ${s.lab.length} postcards`, () => this.openCollection()),
      button('push', 'Pit Garage', gearOpen(stars).length ? `${gearOpen(stars).length} of ${GEAR.length} gear open` : 'Gear opens with stars', () => this.openGarage()),
      h(
        'div',
        { class: 'rcr-pit-row' },
        button('speaker', 'Scree', 'A tip', () => void this.screeTip()),
        button('check', 'Ranger Tala', 'Track marshal', () => void this.talaTalk()),
      ),
      h(
        'div',
        { class: 'rcr-pit-row' },
        h('button', { class: 'btn', type: 'button', onclick: () => this.mode === 'pit' && this.openSettingsPanel() }, 'Settings'),
        h('button', { class: 'btn', type: 'button', onclick: () => this.mode === 'pit' && this.openGrownupsPage() }, 'For grown-ups'),
      ),
    );
    this.hubUi.append(this.pitEl);
  }

  private async screeTip(): Promise<void> {
    const tips = [
      'Steer toward the glowing arrows on the road. They point into each way at the fork.',
      'The signs at the fork tell you which rock each way makes. Your Order Card rock has a white tag.',
      'Answer right the first time for a boost and a Cycle Star. Stars open gear in the Pit Garage.',
      'Blaze always picks the hottest way. That does not mean it is the right way for your order!',
      'Missed your order? Race again. Every rock you become goes in your Rock Collection.',
      'Speed pads give you a push. In the river, the rapids do the same.',
    ];
    await this.busy(() => this.talk.say(this.speakers.scree, tips[this.screeLine++ % tips.length]));
  }

  private async talaTalk(): Promise<void> {
    const lines = [
      'I keep the tracks safe. On the River Run, look at the rocks along the banks: big ones up the canyon, small ones near the sea.',
      'Rocks change so slowly that we hardly ever see it. That is why the Deep Time Clock is sped up for the race.',
      'If a race feels too fast, try Easy mode in the Pit Garage. It is slower and gentler on the walls.',
      'Out in the Wild Lands, pick up a pebble. Round and smooth? Water has rolled it for a long time.',
    ];
    await this.busy(() => this.talk.say(this.speakers.tala, lines[this.talaLine++ % lines.length]));
  }

  // ── The race menu ────────────────────────────────────────────────────────

  private openRaces(focus?: Leg): void {
    const s = this.save;
    const titleId = 'rcr-races-title';
    let modal: Modal | null = null;
    const legCard = (l: (typeof LEG_WORDS)[number]) => {
      const host = CAST[l.host];
      const el = h(
        'section',
        { class: `rcr-leg${focus === l.id ? ' focus' : ''}` },
        h('h3', {}, l.name),
        h('p', {}, l.blurb),
        h('small', {}, `Host: ${host.name}`),
      );
      const leg = l.id;
      for (const id of LEG_TRACKS[leg]) {
        const w = TRACK_WORDS[id];
        const open = trackOpen(s, id);
        const done = s.tracksDone.includes(id);
        const b = h(
          'button',
          { class: `rcr-track${done ? ' done' : ''}`, type: 'button', disabled: !open || undefined },
          h('b', {}, w.title),
          h('span', {}, open ? `Order Card: ${ROCK_FORMS[nextOrder(s, id)]?.name ?? ''}` : 'Finish the track before this one'),
          h('span', { class: 'rcr-track-stars', 'aria-label': `${s.stars[id]} of 2 stars` }, ...[0, 1].map((k) => h('i', { class: k < s.stars[id] ? 'on' : '' }, iconEl('star')))),
        );
        b.addEventListener('click', () => {
          modal?.close();
          this.startTrack(id);
        });
        el.append(b);
      }
      if (legRaced(s, leg))
        el.append(
          h(
            'p',
            { class: 'rcr-leg-done' },
            iconEl('check'),
            s.debriefDone.includes(leg) ? 'Leg done, with its talk-it-through star.' : 'Both tracks raced! Close this menu for the talk-it-through.',
          ),
        );
      return el;
    };
    const root = h(
      'div',
      { class: 'panel modal rcr-races', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      h('header', {}, h('h2', { id: titleId, text: 'Race menu' })),
      h('div', { class: 'content rcr-legs' }, ...LEG_WORDS.map(legCard), this.gpCard(() => modal?.close())),
    );
    modal = new Modal(this.host, root, () => void this.afterPit());
  }

  // ── A race ───────────────────────────────────────────────────────────────

  private startTrack(id: TrackId): void {
    if (!trackOpen(this.save, id)) return;
    this.gp = null;
    this.runRace(id, { order: nextOrder(this.save, id), lighting: LIGHT[id], song: SONG[id] });
  }

  private runRace(id: TrackId, run: { order: Rock; lighting: typeof LIGHTING.day; song: string; start?: Rock; stage?: { n: number; of: number; chain: Rock[] } }): void {
    stackTop()?.close();
    this.talk.end();
    this.race?.destroy();
    this.setMode('race');
    this.pitEl?.remove();
    this.map?.stop();
    this.hubStage.classList.add('hide');
    this.hubUi.classList.add('hide');
    this.raceStage.classList.remove('hide');
    this.raceUi.classList.remove('hide');
    audio.play(run.song);
    const s = this.save;
    const track = buildTrack(id, run.start);
    const leg = track.leg;
    const rng = mulberry32((s.seed + s.raceCount[id] * 977 + TRACK_IDS.indexOf(id) * 31) >>> 0);
    const stars = totalStars(s);
    this.race = startRace(this.raceStage, this.raceUi, {
      track: id,
      order: run.order,
      start: run.start,
      stage: run.stage,
      lighting: run.lighting,
      low: s.lowDetail,
      easy: s.easy,
      gear: gearFor(stars, s.gearOff),
      ask: () => {
        const tier = Math.max(1, Math.min(3, skill(s.learner, skillId(leg)).tier)) as Tier;
        const q = pickQuestion(leg, tier, rng, s.recent[leg]);
        s.recent[leg] = [...s.recent[leg].filter((x) => x !== q.id), q.id].slice(-40);
        return q;
      },
      onAnswer: (_q, info) => {
        const out = recordAnswer(s.learner, skillId(leg), { correct: info.firstTry, hintRung: info.hintRung, misconception: info.mistake }, RULES);
        if (out.tierChange > 0) toast('The questions get a little harder now. Nice thinking!', 'reward');
        this.persist();
      },
      onDone: (r) => this.endRace(r),
    });
    // A way back to the pit at any time.
    const quit = h('button', { class: 'rcr-btn rcr-btn-quiet rcr-quit', type: 'button', 'aria-label': 'Leave the race and go back to the pit' }, iconEl('flag'), 'Pit');
    quit.addEventListener('click', () => void this.leaveRace());
    (this.raceUi.querySelector('.rcr-top-right') ?? this.raceUi).append(quit);
  }

  private async leaveRace(): Promise<void> {
    if (this.mode !== 'race') return;
    const ok = await choose(this.host, 'Leave the race?', 'You can race this track again any time.', [
      { id: 'leave', label: 'Yes, back to the pit' },
      { id: 'stay', label: 'No, keep racing', kind: 'primary' },
    ]);
    if (ok === 'leave') this.backToPit();
  }

  private endRace(r: RaceResult): void {
    if (this.gp) return this.endStage(r);
    const out = recordRace(this.save, r);
    this.persist();
    if (out.newRock) toast(`New card in your Rock Collection: ${ROCK_FORMS[r.rock]?.name ?? r.rock}`, 'reward');
    if (out.moreStars > 0) {
      const now = totalStars(this.save);
      const opened = GEAR.find((g) => g.stars <= now && g.stars > now - out.moreStars);
      if (opened) toast(`New gear in the Pit Garage: ${opened.name}`, 'reward');
    }
    if (r.action === 'again') this.startTrack(r.track);
    else this.backToPit();
  }

  private backToPit(): void {
    this.race?.destroy();
    this.race = null;
    this.raceStage.classList.add('hide');
    this.raceUi.classList.add('hide');
    this.hubStage.classList.remove('hide');
    this.hubUi.classList.remove('hide');
    this.map?.start();
    this.enterPit();
  }

  // ── The talk-it-through after a leg ──────────────────────────────────────

  private async debrief(leg: Leg): Promise<void> {
    const d = DEBRIEFS[leg];
    const who = this.speakers[(['ana', 'noor', 'bea', 'sione'] as const).find((id) => id === d.host) ?? 'ana'];
    await this.busy(async () => {
      await this.talk.say(who, d.intro);
      const right = d.question.answers.find((a) => a.right)!;
      const res = await this.talk.ask(who, {
        text: d.question.text,
        options: d.question.answers.map((a) => ({ text: a.text, correct: a.right, feedback: a.right ? d.bigIdea : a.fix ?? '', misconception: a.mistake })),
        hints: [d.question.hint, d.question.hint, `The answer is: ${right.text}.`],
      });
      recordAnswer(this.save.learner, skillId(leg), { correct: res.tries === 1, hintRung: Math.min(3, res.tries - 1), misconception: res.misconceptions[0] ?? null }, RULES);
      await this.talk.say(who, 'That is the big idea of this leg. Here is a Cycle Star for thinking it through!');
    });
    if (!this.save.debriefDone.includes(leg)) this.save.debriefDone.push(leg);
    this.persist();
    toast('Cycle Star for the talk-it-through!', 'reward');
    this.renderPit();
    void this.afterPit();
  }

  // ── The Grand Prix ───────────────────────────────────────────────────────

  /** The Grand Prix card at the end of the race menu. */
  private gpCard(close: () => void): HTMLElement {
    const s = this.save;
    const open = gpOpen(s);
    const el = h(
      'section',
      { class: 'rcr-leg rcr-gp-card' },
      h('h3', {}, 'Grand Prix'),
      h('p', {}, 'Four night races all the way round the rock cycle. You start each race as the rock you finished the last one as.'),
      h('small', {}, `Host: ${CAST.ana.name}`),
    );
    const b = h(
      'button',
      { class: 'rcr-track', type: 'button', disabled: !open || undefined },
      h('b', {}, 'Race the Grand Prix'),
      h('span', {}, open ? `Chain Card: ${GP_CHAINS[s.gp.runs % GP_CHAINS.length].map((r) => ROCK_FORMS[r]?.name ?? r).join(', ')}` : 'Race all eight tracks to open it'),
      h('span', { class: 'rcr-track-stars', 'aria-label': `${s.gp.best} of 2 stars` }, ...[0, 1].map((k) => h('i', { class: k < s.gp.best ? 'on' : '' }, iconEl('star')))),
    );
    b.addEventListener('click', () => {
      close();
      this.startGrandPrix();
    });
    el.append(b);
    return el;
  }

  private startGrandPrix(): void {
    if (!gpOpen(this.save)) return;
    this.gp = { chain: this.save.gp.runs % GP_CHAINS.length, n: 0, prev: null, results: [], arcade: arcadeStart('rock-cycle-racing') };
    this.runStage();
  }

  private runStage(): void {
    const gp = this.gp!;
    const id = GP_TRACKS[gp.n];
    const chain = GP_CHAINS[gp.chain];
    const start = gpStart(gp.n, gp.prev);
    this.runRace(id, { order: gpOrder(gp.n, start, chain), start, lighting: NIGHT, song: 'gp', stage: { n: gp.n, of: GP_TRACKS.length, chain } });
  }

  private endStage(r: RaceResult): void {
    const gp = this.gp!;
    gp.results.push(r);
    gp.prev = r.rock;
    if (!this.save.rocks.includes(r.rock)) {
      this.save.rocks.push(r.rock);
      toast(`New card in your Rock Collection: ${ROCK_FORMS[r.rock]?.name ?? r.rock}`, 'reward');
    }
    this.persist();
    if (r.action !== 'next') {
      this.gp = null;
      this.backToPit();
      return;
    }
    gp.n++;
    if (gp.n < GP_TRACKS.length) this.runStage();
    else void this.podium();
  }

  /** The finish of the Grand Prix: the podium, the chain, the Deep Time Clock, and stars. */
  private async podium(): Promise<void> {
    const gp = this.gp!;
    this.gp = null;
    const s = this.save;
    const wins = gp.results.filter((r) => r.place === 1).length;
    const place = gpPlace(wins);
    const stars = gpStars(gp.results);
    const before = s.gp.best;
    s.gp.runs++;
    s.gp.best = Math.max(s.gp.best, stars);
    if (gp.results.every((r) => r.orderMet) && !s.gp.chains.includes(gp.chain)) s.gp.chains.push(gp.chain);
    this.persist();
    // The first finished Grand Prix tells the site the game is complete.
    if (s.gp.runs === 1) window.parent?.postMessage({ type: 'game-complete', score: totalStars(s) }, '*');
    this.backToPit();
    const placeWord = place === 1 ? 'first' : place === 2 ? 'second' : 'third';
    const years = yearsText(gpYears(gp.results));
    const titleId = 'rcr-podium-title';
    const raceTime = Math.round(gp.results.reduce((n, r) => n + (r.seconds ?? 0), 0) * 10) / 10;
    const rows = gp.results.map((r) =>
      h('li', { class: r.orderMet ? 'met' : '' }, iconEl(r.orderMet ? 'check' : 'card'), h('b', {}, `${TRACK_WORDS[r.track].title}: `), `you became ${ROCK_FORMS[r.rock]?.name ?? r.rock}.`),
    );
    await new Promise<void>((done) => {
      const root = h(
        'div',
        { class: 'panel modal rcr-races rcr-podium', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
        h('header', {}, h('h2', { id: titleId, text: `Grand Prix: you came ${placeWord}!` })),
        h(
          'div',
          { class: 'content' },
          h('div', { class: 'rcr-podium-steps', 'aria-hidden': 'true' }, ...[2, 1, 3].map((p) => h('i', { class: p === place ? 'you' : '' }, String(p)))),
          h('p', {}, `You beat Blaze in ${wins} of ${GP_TRACKS.length} races.`),
          h('ul', { class: 'rcr-podium-list' }, ...rows),
          h('p', { class: 'rcr-fact' }, `Deep Time Clock: in nature, your trip round the cycle would take ${years}.`),
          h('p', { class: 'rcr-pit-stars' }, iconEl('star'), h('b', {}, `${stars} of 2`), ' Grand Prix stars'),
          h('p', {}, 'Total race time: ', h('b', {}, formatScore(raceTime, 'time', 1)), ' (stops for questions don’t count).'),
          arcadePanel(gp.arcade, raceTime, { kind: 'time' }),
        ),
      );
      new Modal(this.host, root, () => done());
    });
    if (s.gp.best > before) toast(`Grand Prix stars: ${s.gp.best} of 2!`, 'reward');
    await this.busy(() =>
      this.talk.say(this.speakers.ana, [
        `What a night! You went all the way round the rock cycle, and in nature it would take ${years}.`,
        stars === 2
          ? 'You became every rock on your Chain Card. Rocks never stop changing, and neither do you, champion!'
          : 'Race the Grand Prix again any time. Each run has a Chain Card, and there are two different cycles to try.',
      ]),
    );
  }

  // ── The Volcano Lab ──────────────────────────────────────────────────────

  private openLab(): void {
    const s = this.save;
    const titleId = 'rcr-lab-menu';
    let modal: Modal | null = null;
    const root = h(
      'div',
      { class: 'panel modal rcr-races', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      h('header', {}, h('h2', { id: titleId, text: 'The Volcano Lab' })),
      h(
        'div',
        { class: 'content' },
        h('p', {}, 'Dr. Ana’s lab, between races. Each station ends with a postcard of a real volcano.'),
        h(
          'div',
          { class: 'rcr-lab-list' },
          ...LAB_IDS.map((id) => {
            const done = s.lab.includes(id);
            const b = h('button', { class: `rcr-track${done ? ' done' : ''}`, type: 'button' }, h('b', {}, STATIONS[id].title), h('span', {}, done ? `Postcard: ${STATIONS[id].postcard.place}` : 'Not done yet'));
            b.addEventListener('click', () => {
              modal?.close();
              this.runStation(id);
            });
            return b;
          }),
        ),
      ),
    );
    modal = new Modal(this.host, root);
  }

  private runStation(id: LabId): void {
    this.setMode('busy');
    openStation(this.host, id, this.speakers.ana.portrait('smile'), CAST.ana.name, (done) => {
      if (done) {
        const first = !this.save.lab.includes(id);
        if (first) this.save.lab.push(id);
        if (id === 'mixer' && !this.save.rocks.includes('obsidian')) {
          this.save.rocks.push('obsidian');
          toast('New card in your Rock Collection: Obsidian', 'reward');
        }
        if (first) toast(`New postcard: ${STATIONS[id].postcard.place}`, 'reward');
        this.persist();
      }
      this.setMode('pit');
      this.renderPit();
    });
  }

  // ── The Rock Collection ──────────────────────────────────────────────────

  private openCollection(): void {
    const s = this.save;
    const titleId = 'rcr-collection';
    const cards = ROCK_CARDS.map((c) => {
      const form = ROCK_FORMS[c.rock];
      const have = s.rocks.includes(c.rock);
      if (!have) return h('article', { class: 'rcr-rock-card locked' }, h('h3', {}, 'Not found yet'), h('p', {}, c.how));
      return h(
        'article',
        { class: 'rcr-rock-card' },
        h('h3', {}, form?.name ?? c.rock),
        h('small', {}, form?.family ?? ''),
        h('p', {}, h('b', {}, 'How it forms: '), c.forms),
        h('p', {}, h('b', {}, 'Look for: '), c.look),
        h('p', {}, h('b', {}, 'Try this: '), c.test),
        h('p', {}, h('b', {}, 'See it at: '), c.where),
      );
    });
    const postcards = LAB_IDS.filter((id) => s.lab.includes(id)).map((id) => {
      const p = STATIONS[id].postcard;
      return h('div', { class: 'rcr-postcard' }, iconEl('card'), h('div', {}, h('b', {}, p.place), h('p', {}, p.text)));
    });
    const root = h(
      'div',
      { class: 'panel modal rcr-races rcr-collection', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      h('header', {}, h('h2', { id: titleId, text: 'Rock Collection' })),
      h(
        'div',
        { class: 'content' },
        h('div', { class: 'rcr-rock-grid' }, ...cards),
        h('h3', {}, 'Postcard wall'),
        postcards.length ? h('div', { class: 'rcr-postcards' }, ...postcards) : h('p', {}, 'Finish Volcano Lab stations to get postcards.'),
      ),
    );
    new Modal(this.host, root);
    const first = s.rocks.map((r) => card(r)).find(Boolean);
    if (first) speak(`Your Rock Collection has ${ROCK_CARDS.filter((c) => s.rocks.includes(c.rock)).length} rocks.`);
  }

  // ── The Pit Garage ───────────────────────────────────────────────────────

  private openGarage(): void {
    const s = this.save;
    const stars = totalStars(s);
    const titleId = 'rcr-garage';
    const open = gearOpen(stars);
    const nextG = nextGear(stars);
    const toggle = (label: string, on: boolean, set: (v: boolean) => void, note?: string) => {
      const b = h('button', { class: 'rcr-switch', type: 'button', role: 'switch', 'aria-checked': String(on) }, h('i', {}), h('span', {}, h('b', {}, label), note ? h('small', {}, note) : null));
      b.addEventListener('click', () => {
        const v = b.getAttribute('aria-checked') !== 'true';
        b.setAttribute('aria-checked', String(v));
        set(v);
        this.persist();
      });
      return b;
    };
    const gearCards = GEAR.map((g) => {
      const isOpen = open.includes(g.id);
      return h(
        'article',
        { class: `rcr-gear${isOpen ? '' : ' locked'}` },
        h('h3', {}, g.name),
        h('small', {}, isOpen ? g.race : `Opens at ${g.stars} stars`),
        h('p', {}, h('b', {}, `The science (${g.rock}): `), g.science),
        isOpen ? toggle('Use it in races', !s.gearOff.includes(g.id), (v) => this.setGear(g.id, v)) : null,
      );
    });
    const root = h(
      'div',
      { class: 'panel modal rcr-races', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
      h('header', {}, h('h2', { id: titleId, text: 'Pit Garage' })),
      h(
        'div',
        { class: 'content' },
        h('p', {}, `You have ${stars} Cycle Stars. ${nextG ? `${nextG.name} opens at ${nextG.stars}.` : 'All the gear is open!'} Each piece comes from what a real rock is like.`),
        h('div', { class: 'rcr-gear-grid' }, ...gearCards),
        h('h3', {}, 'Race settings'),
        toggle('Easy mode', s.easy, (v) => (s.easy = v), 'Slower, gentler on the walls, and a second jump in the air.'),
        toggle('Simpler graphics', s.lowDetail, (v) => (s.lowDetail = v), 'For slower computers and phones. The race map changes next time you open the game.'),
      ),
    );
    new Modal(this.host, root, () => this.renderPit());
  }

  private setGear(id: GearId, on: boolean): void {
    const off = new Set(this.save.gearOff);
    if (on) off.delete(id);
    else off.add(id);
    this.save.gearOff = [...off];
  }

  // ── Settings and grown-ups ───────────────────────────────────────────────

  private openSettingsPanel(): void {
    openSettings(this.host, {
      grownups: () => this.openGrownupsPage(),
      resetSave: async () => {
        const ok = await choose(this.host, 'Start over?', 'This erases your races, rocks and stars in this browser. Settings are kept.', [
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
    const rows = LEGS.map((leg) => {
      const rec = s.learner[skillId(leg)];
      const name = LEG_WORDS.find((l) => l.id === leg)!.name;
      if (!rec || !rec.attempts) return h('li', {}, h('strong', { text: `${name}: ` }), 'not started yet.');
      const top = Object.entries(rec.misconceptions).sort((a, b) => b[1] - a[1])[0];
      return h(
        'li',
        {},
        h('strong', { text: `${name}: ` }),
        `${rec.correct} of ${rec.attempts} questions right the first time, now at level ${rec.tier}.`,
        top ? ` The idea to talk about most: ${MISTAKES[top[0]] ?? top[0]}.` : '',
      );
    });
    return h(
      'div',
      {},
      h('p', {}, `Tracks raced: ${s.tracksDone.length} of ${TRACK_IDS.length}. Cycle Stars: ${totalStars(s)}. Rocks collected: ${ROCK_CARDS.filter((c) => s.rocks.includes(c.rock)).length} of ${ROCK_CARDS.length}. Volcano Lab stations: ${s.lab.length} of ${LAB_IDS.length}. Grand Prix: ${s.gp.runs ? `raced ${s.gp.runs} time${s.gp.runs === 1 ? '' : 's'}, best ${s.gp.best} of 2 stars` : 'not raced yet'}.`),
      h('ul', { class: 'gu-list' }, ...rows),
    );
  }

  // ── Keys ─────────────────────────────────────────────────────────────────

  private onKey(e: KeyboardEvent): void {
    if (e.defaultPrevented) return;
    if (e.key === 'Escape' && this.mode === 'race' && !stackTop()) {
      e.preventDefault();
      void this.leaveRace();
    } else if (e.key.toLowerCase() === 'm' && !stackTop() && !(e.target instanceof HTMLInputElement)) {
      updateSettings({ muted: !settings.muted });
      if (settings.muted) stopSpeaking();
      toast(settings.muted ? 'Sound off (M to turn it back on)' : 'Sound on');
    }
  }
}
