import * as THREE from 'three';
import { recordAnswer, skill } from '../../kit/learning/mastery';
import { LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { audio } from '../../kit/systems/audio';
import { settings } from '../../kit/systems/settings';
import { speak, stopSpeaking } from '../../kit/systems/speech';
import { h, Modal } from '../../kit/ui/dom';
import { botTurn } from './bot';
import { helpQuestions, type HelpAnswer, type HelpShow } from './helper';
import { TUTORIALS, type TutorialStep } from './tutorial';
import { chapterDef } from './chapters';
import { CHAPTERS, GUIDES, LINES, NEEDS } from './content';
import { ICONS, NEED_COLORS } from './icons';
import { C, SKIN, jeliAwa, koko, nebet, person } from './models';
import { makeQuestion, debrief, QUESTIONS_PER_MILESTONE, type Question, type Tier } from './questions';
import { portrait } from './portrait';
import { allDone, freeTown, nextToOpen, store, type AkbSave, type ChapterId } from './save';
import { ChapterScene } from './scene';
import {
  acceptTrade,
  advanceMilestone,
  canPlace,
  cellAt,
  count,
  declineTrade,
  def,
  flows,
  freshState,
  housing,
  milestoneProgress,
  needs,
  place,
  prosperity,
  remove,
  setPriority,
  seasonAt,
  staffing,
  step,
  wonderOpen,
  type SimMessage,
} from './sim';
import type { BuildingId, ChapterDef, Res, ResId, SimState } from './types';

/**
 * One chapter being played: the 3D town, the panels around it, building,
 * Jeli Awa and Koko's lines, trade, the Story Questions at each milestone,
 * and the Golden Age at the end.
 */

type Who = 'awa' | 'koko' | 'guide';

function icon(name: string, cls = ''): HTMLElement {
  const s = document.createElement('span');
  s.innerHTML = ICONS[name] ?? '';
  const el = (s.firstElementChild as HTMLElement) ?? s;
  if (cls) el.classList.add(cls);
  el.setAttribute('aria-hidden', 'true');
  return el;
}

/** The season wheel's colors, one per season (wet seasons blue or green, harvests gold, dry seasons sand). */
const SEASON_COLORS: Record<ChapterId, string[]> = {
  egypt: ['#7f9088', '#6fae3e', '#e3b94b'],
  kush: ['#6fae3e', '#d9a441'],
  aksum: ['#5aa0c8', '#d9a441'],
  zimbabwe: ['#6fae3e', '#d9a441'],
  mali: ['#5aa0c8', '#e3b94b', '#d08e55'],
  dogon: ['#6fae3e', '#e3b94b', '#d08e55'],
  zulu: ['#6fae3e', '#e3b94b', '#b9a27a'],
  maasai: ['#5aa0c8', '#d08e55', '#6fae3e'],
};

const RES_NAME: Record<ResId, string> = {
  food: 'Food',
  water: 'Water',
  wood: 'Wood',
  brick: 'Mud brick',
  stone: 'Stone',
  papyrus: 'Papyrus',
  iron: 'Iron',
  coins: 'Coins',
  gold: 'Gold',
  salt: 'Salt',
  books: 'Books',
  beads: 'Beads',
};

function costLine(cost: Res, have?: Record<ResId, number>): HTMLElement {
  const box = h('span', { class: 'akb-cost' });
  const entries = Object.entries(cost).filter(([, v]) => v);
  if (!entries.length) box.append(h('span', { class: 'akb-free', text: 'Free' }));
  for (const [k, v] of entries) {
    const short = have && have[k as ResId] < (v ?? 0);
    box.append(h('span', { class: short ? 'akb-short' : '', title: RES_NAME[k as ResId] }, icon(k), String(v)));
  }
  return box;
}

function costText(cost: Res): string {
  const parts = Object.entries(cost)
    .filter(([, v]) => v)
    .map(([k, v]) => `${v} ${RES_NAME[k as ResId].toLowerCase()}`);
  return parts.length ? parts.join(' and ') : 'nothing';
}

/** How far (in grid cells) a tap that misses a good spot may move to the nearest good one. */
export const SNAP_CELLS = 2;

export interface PlayHooks {
  /** Go back to the map. */
  leave(): void;
  settings(): void;
  grownups(): void;
  /** Free Build: a sandbox town for a finished chapter (no goals, no questions, every building open). */
  free?: boolean;
}

export class Play {
  readonly ch: ChapterDef;
  readonly s: SimState;
  readonly lp: LowpolyRenderer;
  readonly scene: ChapterScene;
  private readonly ui: HTMLElement;
  private readonly pics: Record<Who, string>;
  private speed: number;
  private placing: BuildingId | null = null;
  private cursor = { cx: 14, cz: 14 };
  private selected = -1;
  private busy = false; // a question, trade or celebration is open: the town waits
  private saveTimer = 0;
  private panelTimer = 0;
  private talkQueue: Array<{ who: Who; text: string }> = [];
  private readonly els: Record<string, HTMLElement> = {};
  private readonly badges = new Map<number, HTMLElement>();
  private tipCooldown: Record<string, number> = {};
  private seasonCount = 0;
  /** The tutorial in progress (null when finished or skipped). */
  private tut: { steps: TutorialStep[]; i: number; base: number; season0: number; done: boolean; note: string } | null = null;
  /** The last spot a building could not go (for the helper's "Why can't I build there?"). */
  private lastFail: { id: BuildingId; why: NonNullable<ReturnType<typeof canPlace>['why']>; cx: number; cz: number } | null = null;
  private glowTimer = 0;
  private glowCard: BuildingId | null = null;
  /** Free Build mode (see PlayHooks.free). */
  readonly free: boolean;

  constructor(
    private readonly host: HTMLElement,
    private readonly save: AkbSave,
    readonly id: ChapterId,
    private readonly hooks: PlayHooks,
  ) {
    this.ch = chapterDef(id);
    this.free = !!hooks.free;
    const existing = this.free ? save.free[id] : save.towns[id];
    this.s = existing ?? (this.free ? freeTown(this.ch, Math.floor(Math.random() * 1e9)) : freshState(this.ch, Math.floor(Math.random() * 1e9)));
    if (this.free) save.free[id] = this.s;
    else save.towns[id] = this.s;
    this.speed = save.speed || 1;
    const stage = h('div', { class: 'akb-stage' });
    this.ui = h('div', { class: 'akb-ui akb-play' });
    host.append(stage, this.ui);
    const home = this.s.buildings.find((b) => b.id === 'house');
    const target = new THREE.Vector3(0, 0, 0);
    if (home) target.set(home.cx * 2 - 28 - 2, 0, home.cz * 2 - 28);
    this.lp = new LowpolyRenderer(stage, {
      view: { target, distance: 40, yaw: 35, pitch: 46 },
      bounds: 24,
      minDistance: 12,
      maxDistance: 75,
      shadowSize: 34,
    });
    this.cursor = home ? { cx: home.cx - 2, cz: home.cz } : this.cursor;
    this.scene = new ChapterScene(this.lp, this.ch, () => this.s);
    const g = GUIDES[id];
    const guideModel =
      id === 'egypt'
        ? nebet()
        : id === 'zimbabwe'
          ? person({ skin: SKIN[1], cloth: 0x9a6a42, band: 0xd9473a, outfit: 'kilt', hair: 'short', collar: 0xe2b23c, scale: 1.08 })
          : id === 'mali'
            ? person({ skin: SKIN[0], cloth: 0x2f4f93, band: 0xe2b23c, outfit: 'robe', hair: 'wrap', wrap: 0xe2b23c, scale: 1.08 })
            : id === 'dogon'
              ? person({ skin: SKIN[3], cloth: 0x26405e, band: 0xe6d6b8, outfit: 'robe', hair: 'wrap', wrap: 0x26405e, scale: 1.08 })
              : id === 'kush'
          ? person({
              skin: SKIN[3],
              cloth: 0xd9473a,
              band: 0xe2b23c,
              outfit: 'kilt',
              hair: 'short',
              collar: C.gold,
              scale: 1.08,
            })
          : person({
              skin: SKIN[2],
              cloth: 0xf3efe6,
              band: 0x3a6fb0,
              outfit: 'dress',
              hair: 'wrap',
              wrap: 0xf3efe6,
              scale: 1.08,
            });
    this.pics = {
      awa: portrait(jeliAwa().group, { height: 1.12, distance: 2.1 }),
      koko: portrait(koko().group, { height: 0.95, distance: 2.3, yaw: 0.9 }),
      guide: portrait(guideModel.group, { height: 1.0, distance: 1.9 }),
    };
    this.buildUI();
    this.bindInput();
    this.lp.onFrame((dt) => this.tick(dt));
    this.lp.start();
    audio.play(id);
    // Towns from before the tutorial existed skip it; new towns start it.
    if (save.tutorial[id] === undefined && existing && save.chapterIntros.includes(id)) save.tutorial[id] = -1;
    if (!save.chapterIntros.includes(id)) save.chapterIntros.push(id);
    const tutAt = save.tutorial[id] ?? 0;
    if (this.free) {
      this.ui.classList.add('akb-free');
      this.say('awa', existing ? LINES.welcomeBack : LINES.freeBuild(this.ch.name));
    } else if (tutAt >= 0 && tutAt < TUTORIALS[id].length) this.startTutorial(tutAt);
    else if (existing) this.say('awa', LINES.welcomeBack);
    else {
      this.say('awa', g.awa);
      this.say('koko', g.koko);
    }
    this.persist();
    (window as unknown as { __akbPlay?: Play }).__akbPlay = this;
  }

  // ── The panels ──

  private buildUI(): void {
    const top = h('div', { class: 'akb-top' });
    this.els.res = h('div', {
      class: 'akb-res akb-panel',
      role: 'group',
      'aria-label': 'Your town’s goods',
    });
    this.els.season = h('div', { class: 'akb-season akb-panel' });
    this.els.speed = h('div', {
      class: 'akb-speed akb-panel',
      role: 'group',
      'aria-label': 'Game speed',
    });
    const btn = (label: string, ic: string, fn: () => void, cls = 'akb-icon-btn') => {
      const b = h('button', { class: cls, type: 'button', 'aria-label': label, title: label }, icon(ic));
      b.addEventListener('click', () => {
        audio.click();
        fn();
      });
      return b;
    };
    const menu = h(
      'div',
      { class: 'akb-menu akb-panel' },
      this.helpButton(),
      btn('Map of Africa', 'map', () => this.leave()),
      btn('Settings', 'gear', () => this.hooks.settings()),
      btn('For grown-ups', 'info', () => this.hooks.grownups()),
    );
    for (const [v, label] of [
      [0, 'Pause (Space)'],
      [1, 'Normal speed'],
      [2, 'Fast'],
      [3, 'Fastest'],
    ] as const) {
      const b = h('button', {
        class: 'akb-speed-btn',
        type: 'button',
        'aria-label': label,
        title: label,
        'data-speed': String(v),
      });
      if (v === 0) b.append(icon('pause'));
      else for (let i = 0; i < v; i++) b.append(icon('play', 'akb-tri'));
      b.addEventListener('click', () => this.setSpeed(v));
      this.els.speed.append(b);
    }
    top.append(this.els.res, h('div', { class: 'akb-top-right' }, this.els.season, this.els.speed, menu));
    this.ui.append(top);

    // Goals, people and needs.
    this.els.goals = h('section', {
      class: 'akb-goals akb-panel',
      'aria-label': 'Goals',
    });
    this.els.goalsHead = h('div', {});
    this.els.goBtn = h('button', {
      class: 'akb-go akb-glow',
      type: 'button',
      'data-action': 'milestone',
      hidden: true,
    });
    this.els.goBtn.addEventListener('click', () => this.startMilestone());
    this.els.goalsBody = h('div', {});
    this.els.goals.append(this.els.goalsHead, this.els.goBtn, this.els.goalsBody);
    this.ui.append(this.els.goals);

    // Build bar and the line about the chosen building.
    this.els.info = h('div', {
      class: 'akb-info akb-panel',
      role: 'status',
      hidden: true,
    });
    this.els.build = h('div', {
      class: 'akb-build akb-panel',
      role: 'toolbar',
      'aria-label': 'Build',
    });
    this.ui.append(this.els.info, this.els.build);
    this.renderBuildBar();

    this.els.talk = h('div', {
      class: 'akb-talk akb-panel',
      role: 'status',
      'aria-live': 'polite',
      hidden: true,
    });
    this.ui.append(this.els.talk);
    this.els.tut = h('div', { class: 'akb-talk akb-tut akb-panel', role: 'region', 'aria-label': 'Tutorial', 'aria-live': 'polite', hidden: true });
    this.ui.append(this.els.tut);
    this.els.trade = h('div', {
      class: 'akb-trade akb-panel',
      role: 'dialog',
      'aria-label': 'Traders have come',
      hidden: true,
    });
    this.ui.append(this.els.trade);
    this.els.sel = h('div', { class: 'akb-sel akb-panel', hidden: true });
    this.ui.append(this.els.sel);
    this.els.badges = h('div', { class: 'akb-badges', 'aria-hidden': 'true' });
    this.ui.append(this.els.badges);
    this.els.toasts = h('div', { class: 'akb-toasts', 'aria-live': 'polite' });
    this.ui.append(this.els.toasts);

    const cam = h(
      'div',
      { class: 'akb-cam akb-panel' },
      btn('Turn left (Q)', 'turn', () => this.lp.turn(-1)),
      btn('Turn right (E)', 'turn', () => this.lp.turn(1)),
      btn('Zoom in', 'plus', () => this.lp.zoom(1 / 1.2)),
      btn('Zoom out', 'minus', () => this.lp.zoom(1.2)),
    );
    (cam.children[1].firstElementChild as HTMLElement).style.transform = 'scaleX(-1)';
    this.ui.append(cam);
    this.refreshPanels();
    this.setSpeed(this.speed);
  }

  private renderBuildBar(): void {
    const bar = this.els.build;
    bar.replaceChildren();
    // While a building is chosen, a Done button leads the bar: tap it to stop building and tap buildings again.
    const done = h('button', { class: 'akb-done-build', type: 'button', 'data-action': 'done-building', hidden: !this.placing }, icon('check'), h('span', { text: 'Done building' }));
    done.addEventListener('click', () => {
      audio.click();
      this.choose(null);
    });
    bar.append(done);
    this.ch.buildings.forEach((b, i) => {
      const locked = b.unlock > this.s.milestone;
      const tutOnly = this.tutBuild();
      const off = !!tutOnly && tutOnly !== b.id;
      const glow = tutOnly === b.id || this.glowCard === b.id;
      const card = h('button', {
        class: `akb-card${locked ? ' akb-locked' : ''}${off ? ' akb-tut-off' : ''}${glow ? ' akb-glow-card' : ''}`,
        'aria-disabled': off ? 'true' : undefined,
        type: 'button',
        'data-build': b.id,
        'aria-pressed': String(this.placing === b.id),
        'aria-label': locked ? `${b.name}: opens at ${this.ch.milestones[b.unlock].name}` : `${b.name}. Costs ${costText(b.cost)}.${i < 9 ? ` Key ${i + 1}.` : ''}`,
      });
      card.append(icon(locked ? 'lock' : b.id), h('span', { class: 'akb-card-name', text: b.name }));
      if (locked)
        card.append(
          h('span', {
            class: 'akb-card-lock',
            text: this.ch.milestones[b.unlock].name,
          }),
        );
      else card.append(costLine(b.cost, this.s.res));
      card.addEventListener('click', () => {
        audio.click();
        if (locked) {
          this.showInfo(`${b.name}: opens when your town becomes a ${this.ch.milestones[b.unlock].name}.`);
          return;
        }
        if (off) {
          this.tutNote(`Not yet! First finish this step: build a ${def(this.ch, tutOnly!).name.toLowerCase()}.`);
          return;
        }
        this.choose(this.placing === b.id ? null : b.id);
      });
      card.addEventListener('pointerenter', () => !this.placing && this.showInfo(this.aboutLine(b.id)));
      bar.append(card);
    });
    bar.onpointerleave = () => !this.placing && this.showInfo(null);
  }

  private aboutLine(id: BuildingId): string {
    const d = def(this.ch, id);
    const bits = [d.about];
    if (d.workers) bits.push(`Needs ${d.workers} worker${d.workers > 1 ? 's' : ''}.`);
    if (d.limit) bits.push(`Up to ${d.limit}.`);
    return `${d.name}: ${bits.join(' ')}`;
  }

  private showInfo(text: string | null): void {
    const el = this.els.info;
    const talking = !this.els.talk.hidden || !this.els.tut.hidden;
    if (!text || (talking && window.innerWidth < 1100)) {
      el.hidden = true;
      return;
    }
    el.hidden = false;
    el.textContent = text;
  }

  /** Update the numbers on the panels (a few times a second). */
  private refreshPanels(): void {
    const s = this.s;
    const ch = this.ch;
    const f = flows(s, ch);
    const res = this.els.res;
    res.replaceChildren();
    res.append(h('span', { class: 'akb-chip', title: 'People / homes' }, icon('people'), `${s.pop}`, h('small', {}, `/ ${housing(s, ch)} homes`)));
    for (const r of ch.resources) {
      const v = Math.floor(s.res[r]);
      const flow = Math.round(f[r]);
      const chip = h('span', { class: 'akb-chip', title: RES_NAME[r] }, icon(r), String(v));
      if (flow)
        chip.append(
          h('small', {
            class: flow > 0 ? 'akb-up' : 'akb-down',
            text: `${flow > 0 ? '+' : ''}${flow}`,
          }),
        );
      chip.append(
        h('span', {
          class: 'sr-only',
          text: ` ${RES_NAME[r]}, ${flow >= 0 ? 'gaining' : 'losing'} ${Math.abs(flow)} a season`,
        }),
      );
      res.append(chip);
    }
    if (ch.forestMax) {
      const pct = Math.round((s.forest / ch.forestMax) * 100);
      res.append(
        h(
          'span',
          {
            class: `akb-chip ${pct < 25 ? 'akb-warn' : ''}`,
            title: ch.forestIsGrass ? 'The grass the herds eat' : 'The woods',
          },
          icon(ch.forestIsGrass ? 'field' : 'nursery'),
          `${pct}%`,
          h('small', {}, ch.forestIsGrass ? 'grass' : 'woods'),
        ),
      );
    }

    this.updateSheet();
    // Keep the goals panel under the top bar, which wraps on narrow screens.
    const topH = (this.ui.querySelector('.akb-top') as HTMLElement | null)?.offsetHeight ?? 60;
    this.els.goals.style.top = `${topH + 20}px`;
    this.els.toasts.style.top = `${topH + 20}px`;
    this.ui.style.setProperty('--akb-bar-h', `${this.els.build.offsetHeight}px`);
    this.ui.style.setProperty('--akb-top-h', `${topH}px`);
    this.measureTalk();
    this.els.trade.style.top = `${topH + 20}px`;

    // Season wheel.
    const se = seasonAt(ch, s.time);
    const season = ch.seasons[se.index];
    this.els.season.replaceChildren(this.seasonWheel(se.index, se.t), h('div', {}, h('b', {}, season.name), h('span', {}, `${season.meaning} · Year ${se.year}`)));

    // Goals. Only rebuilt when something in them changes, so nothing moves under a pointer.
    const n = needs(s, ch);
    const next = ch.milestones[s.milestone + 1];
    const list = milestoneProgress(s, ch);
    const ready = !!next && list.every((g) => g.done);
    const st = staffing(s, ch);
    const vals = [n.food, n.water, n.shelter, n.joy, n.knowledge];
    const lv = Math.floor(s.wonder);
    const key = JSON.stringify([
      s.milestone,
      list.map((g) => [g.have, g.need]),
      vals,
      st.builders,
      st.short,
      lv,
      s.wonder > lv,
      wonderOpen(s, ch),
      Object.entries(ch.wonder.costPerLevel).map(([k, v]) => s.res[k as ResId] >= (v ?? 0)),
    ]);
    const go = this.els.goBtn;
    go.hidden = !ready || !!this.tut;
    if (ready && next) go.replaceChildren(icon('star'), `Become a ${next.name}!`);
    if (this.els.goals.dataset.key !== key) {
      this.els.goals.dataset.key = key;
      this.els.goalsHead.replaceChildren(h('h3', {}, `${ch.milestones[s.milestone].name}`, next ? h('small', {}, ` → ${next.name}`) : null));
      const body = this.els.goalsBody;
      body.replaceChildren();
      if (next) {
        const ul = h('ul', { class: 'akb-goal-list' });
        for (const g of list) ul.append(h('li', { class: g.done ? 'done' : '' }, icon(g.done ? 'check' : 'dot'), h('span', {}, g.label), h('b', {}, `${Math.min(g.have, g.need)} / ${g.need}`)));
        body.append(ul);
      } else body.append(h('p', { class: 'akb-done-note', text: 'Golden Age reached!' }));
      if (wonderOpen(s, ch) && s.wonder < ch.wonder.levels) {
        const bar = h('i', {});
        bar.style.width = `${(s.wonder / ch.wonder.levels) * 100}%`;
        bar.style.background = '#c45a2c';
        body.append(
          h(
            'div',
            { class: 'akb-wonder' },
            h('b', {}, ch.wonder.name),
            h('div', { class: 'akb-bar' }, bar),
            h(
              'span',
              {},
              `Level ${lv} of ${ch.wonder.levels}. ${st.builders} builder${st.builders === 1 ? '' : 's'}. `,
              s.wonder > lv ? 'Building now.' : h('span', {}, 'Next level needs ', costLine(ch.wonder.costPerLevel, s.res)),
            ),
          ),
        );
      }
      body.append(h('h3', { class: 'akb-prosp' }, `Prosperity ${prosperity(n)}`));
      NEEDS.forEach((name, i) => {
        const fill = h('i', {});
        fill.style.width = `${vals[i]}%`;
        fill.style.background = NEED_COLORS[i];
        body.append(
          h(
            'div',
            { class: 'akb-need' },
            h('span', {}, name),
            h(
              'div',
              {
                class: 'akb-bar',
                role: 'meter',
                'aria-label': name,
                'aria-valuenow': String(vals[i]),
                'aria-valuemin': '0',
                'aria-valuemax': '100',
              },
              fill,
            ),
          ),
        );
      });
      body.append(h('p', { class: 'akb-workers' }, `Free workers: ${st.builders}`, st.short ? h('span', { class: 'akb-down' }, ` · ${st.short} jobs need people`) : null));
    }
    // The wonder bar moves smoothly between rebuilds.
    const wbar = this.els.goalsBody.querySelector('.akb-wonder .akb-bar i') as HTMLElement | null;
    if (wbar) wbar.style.width = `${(s.wonder / ch.wonder.levels) * 100}%`;

    // Build bar costs (affordable or not).
    this.els.build.querySelectorAll<HTMLElement>('.akb-card').forEach((card) => {
      const id = card.dataset.build as BuildingId;
      const d = def(ch, id);
      const locked = d.unlock > s.milestone;
      if (locked !== card.classList.contains('akb-locked')) this.renderBuildBar();
      const c = card.querySelector('.akb-cost');
      if (c) c.replaceWith(costLine(d.cost, s.res));
    });
    this.refreshSelected();
  }

  private seasonWheel(index: number, t: number): SVGElement {
    const n = this.ch.seasons.length;
    const colors = SEASON_COLORS[this.ch.id];
    const p = (a: number, r: number) => `${26 + Math.cos(a) * r} ${26 + Math.sin(a) * r}`;
    let arcs = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2 + 0.06;
      const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2 - 0.06;
      arcs += `<path d="M${p(a0, 24)} A24 24 0 ${n === 2 ? 0 : 0} 1 ${p(a1, 24)} L${p(a1, 14)} A14 14 0 0 0 ${p(a0, 14)}Z" fill="${colors[i]}" opacity="${i === index ? 1 : 0.3}"/>`;
    }
    const hand = ((index + t) / n) * Math.PI * 2 - Math.PI / 2;
    const wrap = document.createElement('span');
    wrap.innerHTML = `<svg class="akb-season-wheel" viewBox="0 0 52 52" role="img" aria-label="Seasons of the year">${arcs}<circle cx="26" cy="26" r="10" fill="#fff9ee"/><path d="M26 26L${p(hand, 22)}" stroke="#2b2018" stroke-width="2.4" stroke-linecap="round"/><circle cx="26" cy="26" r="2.5" fill="#2b2018"/></svg>`;
    return wrap.firstElementChild as SVGElement;
  }

  // ── Talking ──

  say(who: Who, text: string): void {
    if (this.tut) return; // the tutorial has its own panel
    if (this.talkQueue.some((l) => l.text === text)) return;
    this.talkQueue.push({ who, text });
    if (this.talkQueue.length > 4) this.talkQueue.splice(1, 1);
    if (this.els.talk.hidden) this.showTalk();
  }

  private showTalk(): void {
    const line = this.talkQueue[0];
    const el = this.els.talk;
    if (!line) {
      el.hidden = true;
      return;
    }
    const name = line.who === 'awa' ? 'Jeli Awa' : line.who === 'koko' ? 'Koko' : GUIDES[this.id].name;
    const more = this.talkQueue.length > 1;
    const next = h('button', { class: 'akb-talk-next', type: 'button', 'data-action': 'talk-next' }, more ? 'Next' : 'OK');
    next.addEventListener('click', () => {
      audio.click();
      stopSpeaking();
      this.talkQueue.shift();
      this.showTalk();
    });
    const read = h(
      'button',
      {
        class: 'akb-icon-btn akb-read',
        type: 'button',
        'aria-label': 'Read aloud',
        title: 'Read aloud',
      },
      icon('speaker'),
    );
    read.addEventListener('click', () => speak(line.text, { force: true }));
    this.showInfo(null);
    el.replaceChildren(h('img', { src: this.pics[line.who], alt: '' }), h('div', {}, h('b', {}, name), h('p', {}, line.text), h('div', { class: 'akb-talk-row' }, read, next)));
    el.hidden = false;
    this.measureTalk();
    speak(line.text);
  }

  private toast(text: string, kind: 'info' | 'good' | 'warn' = 'info'): void {
    const box = this.els.toasts;
    if ([...box.children].some((c) => c.textContent === text)) return;
    const t = h('div', { class: `akb-toast akb-panel ${kind}` }, icon(kind === 'good' ? 'star' : kind === 'warn' ? 'noworker' : 'info'), h('span', { text }));
    box.append(t);
    while (box.children.length > 3) box.firstElementChild?.remove();
    window.setTimeout(() => t.remove(), 3600);
  }

  /** Koko's tips, at most once every so often each. */
  private tip(key: string, text: string, every = 90): void {
    const now = this.s.time;
    if ((this.tipCooldown[key] ?? -1e9) + every > now) return;
    this.tipCooldown[key] = now;
    this.say('koko', text);
  }

  // ── The game loop ──

  private tick(dt: number): void {
    this.tutTick();
    if (this.glowTimer > 0) {
      this.glowTimer -= dt;
      if (this.glowTimer <= 0) {
        this.glowCard = null;
        if (!this.tut) this.scene.showHint(null);
        this.renderBuildBar();
      }
    }
    if (!this.busy && this.speed > 0) {
      // Small steps, so a fast speed doesn't skip past a season start.
      const total = Math.min(dt, 0.1) * this.speed;
      const steps = Math.ceil(total / 0.05);
      for (let i = 0; i < steps; i++) this.handle(step(this.s, this.ch, total / steps));
    }
    this.panelTimer -= dt;
    if (this.panelTimer <= 0) {
      this.panelTimer = 0.25;
      this.refreshPanels();
      this.updateBadges();
    }
    this.saveTimer -= dt;
    if (this.saveTimer <= 0) {
      this.saveTimer = 5;
      this.persist();
    }
  }

  private handle(msgs: SimMessage[]): void {
    const s = this.s;
    const ch = this.ch;
    for (const m of msgs) {
      switch (m.k) {
        case 'season': {
          this.seasonCount++;
          if (this.seasonCount > 1) this.say('awa', ch.seasons[m.index].line);
          break;
        }
        case 'event': {
          const ev = ch.events.find((e) => e.id === m.id)!;
          this.say('awa', ev.text);
          this.say('koko', ev.tip);
          break;
        }
        case 'built':
          audio.itemGet();
          break;
        case 'joined':
          this.toast('A new family has moved in!', 'good');
          break;
        case 'left':
          this.toast(m.why === 'food' ? 'A family moved away: there was no food.' : 'A family moved away: there was no water.', 'warn');
          break;
        case 'offer':
          this.showTrade();
          break;
        case 'forest-low':
          if (ch.tips.forestLow) this.tip('forest', ch.tips.forestLow, 60);
          break;
        case 'wonder-level':
          audio.levelUp();
          this.toast(`${ch.wonder.name}: level ${m.level} of ${ch.wonder.levels}!`, 'good');
          break;
        case 'wonder-done':
          this.say('awa', `${ch.wonder.name} is finished! Now you can reach the Golden Age.`);
          break;
        case 'milestone-ready':
          if (!this.tipCooldown[`ready${m.index}`]) {
            this.tipCooldown[`ready${m.index}`] = 1;
            audio.levelUp();
            this.say('awa', LINES.milestoneReady(ch.milestones[m.index].name));
          }
          break;
        case 'stores-full':
          break;
      }
    }
    // Koko's tips about needs.
    const n = needs(s, ch);
    if (n.food < 35) this.tip('food', ch.tips.lowFood);
    if (n.water < 35) this.tip('water', ch.tips.lowWater);
    if (housing(s, ch) <= s.pop && n.food >= 50) this.tip('homes', ch.tips.noHouses, 120);
    if (staffing(s, ch).short > 0) this.tip('workers', LINES.noWorkers, 120);
  }

  setSpeed(v: number): void {
    const step = this.tut?.steps[this.tut.i];
    if (this.tut && !(step?.kind === 'play' && !this.tut.done)) {
      if (v > 0) this.tutNote('Time waits until you finish this step.');
      v = 0;
    }
    this.speed = v;
    this.save.speed = v;
    this.els.speed.querySelectorAll<HTMLElement>('[data-speed]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === v)));
  }

  persist(): void {
    if (this.free) this.save.free[this.id] = this.s;
    else this.save.towns[this.id] = this.s;
    store.save(this.save);
  }

  // ── Building ──

  private choose(id: BuildingId | null): void {
    this.placing = id;
    this.select(-1);
    this.lp.keysEnabled = !id;
    this.els.build.querySelectorAll<HTMLElement>('.akb-card').forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.build === id)));
    const done = this.els.build.querySelector<HTMLElement>('.akb-done-build');
    if (done) done.hidden = !id;
    if (!id) {
      this.scene.showGhost(null);
      this.scene.showSpots(null);
      this.showInfo(null);
      return;
    }
    this.markSpots();
    this.showInfo(`${this.aboutLine(id)} Tap a light green square to build. Tap Done building, or a building in your town, to stop. Arrow keys and Enter work too, and Esc stops.`);
    // Start the keyboard cursor near what the camera is looking at.
    const c = cellAt(this.lp.goal.target.x, this.lp.goal.target.z);
    this.cursor = {
      cx: Math.max(0, Math.min(27, c.cx)),
      cz: Math.max(0, Math.min(27, c.cz)),
    };
    this.previewAt(this.cursor.cx, this.cursor.cz);
  }

  private previewAt(cx: number, cz: number): ReturnType<typeof canPlace> | null {
    if (!this.placing) return null;
    const check = canPlace(this.s, this.ch, this.placing, cx, cz, this.scene.map.land);
    this.scene.showGhost(this.placing, cx, cz, check.ok);
    return check;
  }

  private why(check: ReturnType<typeof canPlace>, id: BuildingId): string {
    const d = def(this.ch, id);
    switch (check.why) {
      case 'land':
        return this.ch.landHints[d.place];
      case 'busy':
        return 'Something is already here. Try a free spot.';
      case 'cost': {
        const missing = Object.entries(d.cost)
          .filter(([k, v]) => this.s.res[k as ResId] < (v ?? 0))
          .map(([k, v]) => `${Math.ceil((v ?? 0) - this.s.res[k as ResId])} more ${RES_NAME[k as ResId].toLowerCase()}`);
        return `Not enough goods yet: you need ${missing.join(' and ')}.`;
      }
      case 'limit':
        return `You have built as many of these as the town needs (${d.limit}).`;
      case 'locked':
        return `This opens when your town becomes a ${this.ch.milestones[d.unlock].name}.`;
      case 'edge':
        return 'That is too close to the edge of the map.';
      default:
        return '';
    }
  }

  /** Every cell where a building fits on this ground and is free (whether or not it is affordable yet). */
  private fitSpots(id: BuildingId): Array<{ cx: number; cz: number; ok: boolean }> {
    const out: Array<{ cx: number; cz: number; ok: boolean }> = [];
    for (let cx = 0; cx < 28; cx++)
      for (let cz = 0; cz < 28; cz++) {
        const c = canPlace(this.s, this.ch, id, cx, cz, this.scene.map.land);
        if (c.ok || c.why === 'cost') out.push({ cx, cz, ok: c.ok });
      }
    return out;
  }

  /** Light up where the chosen building can go. */
  private markSpots(): void {
    if (!this.placing) return this.scene.showSpots(null);
    this.scene.showSpots(this.fitSpots(this.placing), def(this.ch, this.placing).size ?? 1);
  }

  /**
   * A tap that just misses a good spot (very easy on a phone, and next to a
   * river the right strip is narrow) builds on the nearest good spot close by.
   */
  private snap(id: BuildingId, cx: number, cz: number): { cx: number; cz: number } | null {
    let best: { cx: number; cz: number } | null = null;
    let bestD = SNAP_CELLS + 0.01;
    for (const p of this.fitSpots(id)) {
      if (!p.ok) continue;
      const d = Math.hypot(p.cx - cx, p.cz - cz);
      if (d < bestD) {
        best = p;
        bestD = d;
      }
    }
    return best;
  }

  private tryPlace(cx: number, cz: number): void {
    const id = this.placing!;
    let check = canPlace(this.s, this.ch, id, cx, cz, this.scene.map.land);
    if (!check.ok && (check.why === 'land' || check.why === 'busy')) {
      const near = this.snap(id, cx, cz);
      if (near) {
        cx = near.cx;
        cz = near.cz;
        this.cursor = { cx, cz };
      }
    }
    check = place(this.s, this.ch, id, cx, cz, this.scene.map.land);
    if (check.ok) {
      audio.correct();
      this.lastFail = null;
      this.refreshPanels();
      const d = def(this.ch, id);
      if (!affordableAgain(this.s, d.cost)) this.choose(null);
      else {
        this.markSpots();
        this.previewAt(cx, cz);
      }
    } else {
      audio.retry();
      this.lastFail = { id, why: check.why!, cx, cz };
      this.previewAt(cx, cz);
      let line = this.why(check, id);
      if (check.why === 'land' || check.why === 'busy') {
        const fits = this.fitSpots(id);
        line += fits.length ? ' The light green squares show every spot where it fits.' : ' There is no free spot for it right now: take something down to make room.';
        // Fly the camera to the nearest good spot, so it is easy to tap.
        const near = fits.sort((a, b) => Math.hypot(a.cx - cx, a.cz - cz) - Math.hypot(b.cx - cx, b.cz - cz))[0];
        if (near) {
          const size = def(this.ch, id).size ?? 1;
          this.lp.goal.target.set(near.cx * 2 - 28 + size, 0, near.cz * 2 - 28 + size);
          this.lp.goal.distance = Math.min(this.lp.goal.distance, 30);
        }
      }
      if (this.tut) this.tutNote(line);
      else this.say('koko', line);
    }
  }

  // ── The tutorial ──

  /** The building the current tutorial step asks for, if it is a build step. */
  private tutBuild(): BuildingId | null {
    const st = this.tut?.steps[this.tut.i];
    return st && st.kind === 'build' && !this.tut!.done ? st.build : null;
  }

  /** The tutorial step is the one about job buttons. */
  private tutJobs(): boolean {
    const t = this.tut;
    return !!t && t.steps[t.i].kind === 'jobs';
  }

  /** For the job-buttons step: the first building with workers, to ring on the map. */
  private jobsSpot(): { cx: number; cz: number; size: number } | null {
    const b = this.s.buildings.find((x) => def(this.ch, x.id).workers);
    return b ? { cx: b.cx, cz: b.cz, size: def(this.ch, b.id).size ?? 1 } : null;
  }

  /** A job button was pressed: the job-buttons step is done. */
  private tutJobDone(): void {
    const t = this.tut;
    if (!t || t.done || !this.tutJobs()) return;
    t.done = true;
    t.note = '';
    audio.levelUp();
    this.scene.showHint(null);
    this.renderTutorial();
  }

  private startTutorial(at: number): void {
    this.tut = { steps: TUTORIALS[this.id], i: at, base: 0, season0: 0, done: false, note: '' };
    this.enterStep();
  }

  private enterStep(): void {
    const t = this.tut!;
    const step = t.steps[t.i];
    t.done = step.kind === 'read';
    t.note = '';
    this.save.tutorial[this.id] = t.i;
    this.choose(null);
    if (step.kind === 'build') {
      t.base = count(this.s, step.build, false);
      const spot = this.suggest(step.build);
      if (spot) {
        this.scene.showHint({ ...spot, size: def(this.ch, step.build).size ?? 1 });
        this.lp.goal.target.set(spot.cx * 2 - 28 + 1, 0, spot.cz * 2 - 28 + 1);
        this.lp.goal.distance = Math.min(this.lp.goal.distance, 36);
      }
    } else if (step.kind === 'jobs') {
      const spot = this.jobsSpot();
      this.scene.showHint(spot);
      if (spot) {
        this.lp.goal.target.set(spot.cx * 2 - 28 + spot.size, 0, spot.cz * 2 - 28 + spot.size);
        this.lp.goal.distance = Math.min(this.lp.goal.distance, 36);
      }
    } else this.scene.showHint(null);
    if (step.kind === 'play') t.season0 = Math.floor(this.s.time / this.ch.seasonLength);
    this.setSpeed(0);
    this.renderBuildBar();
    this.renderTutorial();
    this.persist();
  }

  /** A good spot for a building: near the village (or, for a shaduf, near a field). */
  private suggest(id: BuildingId): { cx: number; cz: number } | null {
    const near = this.s.buildings.find((b) => (id === 'shaduf' ? b.id === 'field' : b.id === 'house')) ?? this.s.buildings[0];
    const from = near ? { cx: near.cx, cz: near.cz } : { cx: 14, cz: 14 };
    let best: { cx: number; cz: number } | null = null;
    let bestD = Infinity;
    for (let cx = 1; cx < 27; cx++)
      for (let cz = 1; cz < 27; cz++) {
        const d = Math.hypot(cx - from.cx, cz - from.cz);
        if (d < bestD && canPlace(this.s, this.ch, id, cx, cz, this.scene.map.land).ok) {
          best = { cx, cz };
          bestD = d;
        }
      }
    return best;
  }

  private tutTick(): void {
    const t = this.tut;
    if (!t || t.done) return;
    const step = t.steps[t.i];
    let done = false;
    if (step.kind === 'build') done = count(this.s, step.build, false) > t.base;
    if (step.kind === 'play') done = Math.floor(this.s.time / this.ch.seasonLength) > t.season0;
    if (!done) return;
    t.done = true;
    t.note = '';
    audio.levelUp();
    if (step.kind === 'build') {
      this.choose(null);
      this.scene.showHint(null);
    }
    if (step.kind === 'play') this.speed = 0;
    this.renderBuildBar();
    this.renderTutorial();
  }

  private tutNote(text: string): void {
    if (!this.tut) {
      this.say('koko', text);
      return;
    }
    this.tut.note = text;
    this.renderTutorial();
  }

  private renderTutorial(): void {
    const el = this.els.tut;
    const t = this.tut;
    if (!t) {
      el.hidden = true;
      return;
    }
    const step = t.steps[t.i];
    const who = step.who;
    const name = who === 'awa' ? 'Jeli Awa' : who === 'koko' ? 'Koko' : GUIDES[this.id].name;
    const dots = h('div', { class: 'akb-tut-dots', role: 'img', 'aria-label': `Step ${t.i + 1} of ${t.steps.length}` });
    t.steps.forEach((_, i) => dots.append(h('i', { class: i < t.i || (i === t.i && t.done) ? 'done' : i === t.i ? 'now' : '' })));
    const next = h('button', { class: 'akb-talk-next', type: 'button', 'data-action': 'tut-next' }, t.i === t.steps.length - 1 ? 'Start building!' : 'Next');
    next.hidden = !t.done;
    next.addEventListener('click', () => {
      audio.click();
      stopSpeaking();
      this.tutNext();
    });
    const read = h('button', { class: 'akb-icon-btn akb-read', type: 'button', 'aria-label': 'Read aloud', title: 'Read aloud' }, icon('speaker'));
    read.addEventListener('click', () => speak(step.text, { force: true }));
    const row = h('div', { class: 'akb-talk-row' }, read);
    if (this.save.done.includes(this.id)) {
      const skip = h('button', { class: 'akb-small-btn', type: 'button', 'data-action': 'tut-skip' }, 'Skip tutorial');
      skip.addEventListener('click', () => this.endTutorial());
      row.append(skip);
    }
    row.append(next);
    let status: HTMLElement | null = null;
    if (step.kind !== 'read') {
      if (t.done) status = h('p', { class: 'akb-tut-ok' }, icon('check'), step.kind === 'play' ? 'A new season! Press Next.' : 'Great job! Press Next.');
      else if (step.kind === 'play') status = h('p', { class: 'akb-tut-wait' }, 'Press Play at the top.');
      else if (step.kind === 'jobs') status = h('p', { class: 'akb-tut-wait' }, 'Tap the building in the gold ring, then a job button.');
    }
    el.replaceChildren(
      h('img', { src: this.pics[who], alt: '' }),
      h('div', {}, h('b', {}, name, h('small', {}, ` · Step ${t.i + 1} of ${t.steps.length}`)), dots, h('p', {}, step.text), status, t.note ? h('p', { class: 'akb-tut-note' }, t.note) : null, row),
    );
    el.hidden = false;
    this.els.speed.classList.toggle('akb-glow', step.kind === 'play' && !t.done);
    this.measureTalk();
    if (!t.note) speak(step.text);
    if (t.done) next.focus();
  }

  private tutNext(): void {
    const t = this.tut;
    if (!t || !t.done) return;
    if (t.i >= t.steps.length - 1) {
      this.endTutorial();
      return;
    }
    t.i += 1;
    this.enterStep();
  }

  private endTutorial(): void {
    this.tut = null;
    this.save.tutorial[this.id] = -1;
    this.els.tut.hidden = true;
    this.els.speed.classList.remove('akb-glow');
    this.scene.showHint(null);
    this.renderBuildBar();
    this.persist();
    this.setSpeed(1);
  }

  // ── Help: Ask Jeli Awa ──

  private helpButton(): HTMLElement {
    const b = h(
      'button',
      { class: 'akb-help-btn', type: 'button', 'data-action': 'help', 'aria-label': 'Help: ask Jeli Awa (H)', title: 'Help: ask Jeli Awa (H)' },
      icon('help'),
      h('span', {}, 'Help'),
    );
    b.addEventListener('click', () => {
      audio.click();
      this.openHelp();
    });
    return b;
  }

  /** The help panel: pick a question, get an answer worked out from this town. */
  openHelp(): void {
    if (document.querySelector('.akb-help')) return;
    const wasSpeed = this.speed;
    if (!this.tut) this.setSpeed(0);
    const list = h('div', { class: 'akb-help-list' });
    const answerBox = h('div', { class: 'akb-help-answer', hidden: true });
    const close = h('button', { class: 'akb-small-btn', type: 'button', 'data-action': 'help-close' }, 'Close (Esc)');
    const root = h(
      'div',
      { class: 'akb-help akb-panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'akb-help-h' },
      h(
        'div',
        { class: 'akb-q-head' },
        h('img', { src: this.pics.awa, alt: '' }),
        h('div', {}, h('b', { id: 'akb-help-h' }, 'Ask Jeli Awa'), h('small', {}, 'Pick a question. I’ll look at your town.')),
        close,
      ),
      list,
      answerBox,
    );
    const modal = new Modal(this.host, root, () => {
      stopSpeaking();
      if (!this.tut) this.setSpeed(wasSpeed);
    });
    close.addEventListener('click', () => modal.close());
    const showAnswer = (question: string, a: HelpAnswer) => {
      list.hidden = true;
      answerBox.hidden = false;
      const back = h('button', { class: 'akb-small-btn', type: 'button', 'data-action': 'help-back' }, 'Ask something else');
      back.addEventListener('click', () => {
        audio.click();
        stopSpeaking();
        showList();
      });
      const read = h('button', { class: 'akb-icon-btn akb-read', type: 'button', 'aria-label': 'Read aloud', title: 'Read aloud' }, icon('speaker'));
      read.addEventListener('click', () => speak(a.text, { force: true }));
      const row = h('div', { class: 'akb-row-btns' }, read, back);
      if (a.card || a.show) {
        const show = h('button', { class: 'akb-go', type: 'button', 'data-action': 'help-show' }, 'Show me');
        show.addEventListener('click', () => {
          modal.close();
          this.showMe(a);
        });
        row.prepend(show);
      }
      answerBox.replaceChildren(
        h('p', { class: 'akb-help-asked' }, question),
        h('div', { class: 'akb-help-says' }, h('img', { src: this.pics[a.who], alt: '' }), h('p', {}, h('b', {}, a.who === 'awa' ? 'Jeli Awa: ' : 'Koko: '), a.text)),
        row,
      );
      speak(a.text);
      (row.firstElementChild as HTMLElement | null)?.focus();
    };
    const showList = () => {
      answerBox.hidden = true;
      list.hidden = false;
      list.replaceChildren();
      for (const q of helpQuestions({ s: this.s, ch: this.ch, lastFail: this.lastFail })) {
        const b = h(
          'button',
          { class: `akb-help-q${q.now ? ' now' : ''}`, type: 'button', 'data-q': q.id },
          icon(q.now ? 'star' : 'help'),
          h('span', {}, q.text),
          q.now ? h('small', {}, 'Helpful now') : null,
        );
        b.addEventListener('click', () => {
          audio.click();
          showAnswer(q.text, q.answer);
        });
        list.append(b);
      }
      (list.firstElementChild as HTMLElement | null)?.focus();
    };
    showList();
  }

  /** "Show me": light up the building card, and point the camera and the ring at the place. */
  private showMe(a: HelpAnswer): void {
    if (a.card && !this.tut) {
      this.glowCard = a.card;
      this.glowTimer = 8;
      this.renderBuildBar();
      this.els.build.querySelector<HTMLElement>(`[data-build="${a.card}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' });
      if (!a.show && def(this.ch, a.card).unlock <= this.s.milestone) {
        const spot = this.suggest(a.card);
        if (spot) this.pointAt({ k: 'cell', ...spot }, def(this.ch, a.card).size ?? 1);
      }
    }
    if (a.show) this.pointAt(a.show, 1);
  }

  private pointAt(show: HelpShow, size: number): void {
    let p: { x: number; z: number } | null = null;
    if (show.k === 'cell') {
      p = { x: show.cx * 2 - 28 + 1, z: show.cz * 2 - 28 + 1 };
      if (!this.tut) {
        this.scene.showHint({ cx: show.cx, cz: show.cz, size });
        this.glowTimer = Math.max(this.glowTimer, 8);
      }
    } else if (show.k === 'building') {
      const b = this.s.buildings.find((x) => x.id === show.id);
      if (b) p = { x: b.cx * 2 - 28 + 1, z: b.cz * 2 - 28 + 1 };
    } else {
      const f = this.scene.focusPoint(show.k === 'wonder' ? 'wonder' : show.k === 'woods' ? 'woods' : 'river');
      p = { x: f.x, z: f.z };
    }
    if (p) {
      this.lp.goal.target.set(p.x, 0, p.z);
      this.lp.goal.distance = Math.min(this.lp.goal.distance, 34);
    }
  }

  // ── Selecting a building ──

  private select(index: number): void {
    this.selected = index;
    this.scene.select(index);
    this.refreshSelected();
  }

  /** The goals panel shrinks to stay clear of Jeli Awa's card (or the tutorial card). */
  private measureTalk(): void {
    const talkH = Math.max(this.els.talk.hidden ? 0 : this.els.talk.offsetHeight, this.els.tut.hidden ? 0 : this.els.tut.offsetHeight);
    this.ui.style.setProperty('--akb-talk-h', `${talkH}px`);
  }

  /** On narrow screens only one bottom panel shows at a time (see akb-game.css). */
  private updateSheet(): void {
    this.ui.classList.toggle('akb-sheet-open', !this.els.sel.hidden || !this.els.trade.hidden);
  }

  private refreshSelected(): void {
    queueMicrotask(() => this.updateSheet());
    const el = this.els.sel;
    const b = this.s.buildings[this.selected];
    if (!b) {
      el.hidden = true;
      return;
    }
    const d = def(this.ch, b.id);
    const st = staffing(this.s, this.ch);
    const status =
      b.built < 1
        ? `Being built: ${Math.round(b.built * 100)}%`
        : b.prio === 'pause'
          ? 'Paused. Its workers help somewhere else, or build the great work.'
          : d.workers && !st.staffed[this.selected]
          ? `Needs ${d.workers} worker${(d.workers ?? 0) > 1 ? 's' : ''}: more houses bring more people.`
          : d.workers
            ? b.prio === 'first'
              ? 'Working. It gets its workers before other buildings.'
              : 'Working.'
            : 'Done.';
    const makes = d.makes ? `Makes ${costText(d.makes)} a season${d.seasons ? ' (more or less, by season)' : ''}.` : '';
    const key = `${this.selected}|${status}|${makes}|${b.prio ?? ''}|${this.tut ? 't' : ''}${this.tutJobs() ? 'j' : ''}`;
    if (el.dataset.key === key && !el.hidden) return;
    el.dataset.key = key;
    const rm = h('button', { class: 'akb-small-btn', type: 'button', 'data-action': 'remove' }, 'Take down');
    rm.addEventListener('click', () => {
      remove(this.s, this.ch, this.selected);
      audio.close();
      this.select(-1);
      this.refreshPanels();
    });
    const close = h('button', { class: 'akb-icon-btn', type: 'button', 'aria-label': 'Close' }, icon('close'));
    close.addEventListener('click', () => this.select(-1));
    // Job choices, for buildings that need workers (not in the tutorial, which keeps things simple).
    let jobs: HTMLElement | string = '';
    if (d.workers && (!this.tut || this.tutJobs())) {
      jobs = h('div', { class: 'akb-jobs', role: 'group', 'aria-label': 'Workers here' });
      for (const [v, label] of [
        ['first', 'Work here first'],
        ['normal', 'Normal'],
        ['pause', 'Pause'],
      ] as const) {
        const on = (b.prio ?? 'normal') === v;
        const btn = h('button', { class: `akb-job${on ? ' on' : ''}`, type: 'button', 'aria-pressed': String(on), 'data-job': v }, label);
        btn.addEventListener('click', () => {
          audio.click();
          setPriority(this.s, this.selected, v);
          this.refreshPanels();
          this.refreshSelected();
          this.persist();
          this.tutJobDone();
        });
        jobs.append(btn);
      }
    }
    el.replaceChildren(
      h('div', { class: 'akb-sel-head' }, icon(b.id), h('b', {}, d.name), close),
      h('p', {}, d.about),
      h('p', { class: 'akb-sel-status' }, status),
      makes ? h('p', {}, makes) : '',
      jobs,
      // The tutorial keeps the town it is building: no taking down until it is over.
      this.tut ? '' : h('p', { class: 'akb-note' }, 'Taking it down gives back half its cost.'),
      this.tut ? '' : rm,
    );
    el.hidden = false;
  }

  private updateBadges(): void {
    const st = staffing(this.s, this.ch);
    const seen = new Set<number>();
    this.s.buildings.forEach((b, i) => {
      const d = def(this.ch, b.id);
      const paused = b.built >= 1 && d.workers && b.prio === 'pause';
      const need = b.built >= 1 && d.workers && !st.staffed[i];
      if (!need) return;
      seen.add(i);
      let el = this.badges.get(i);
      if (el && el.dataset.kind !== (paused ? 'pause' : 'need')) {
        el.remove();
        el = undefined;
      }
      if (!el) {
        el = paused
          ? h('span', { class: 'akb-badge akb-badge-pause', title: 'Paused', 'data-kind': 'pause' }, icon('pause'))
          : h('span', { class: 'akb-badge', title: 'Needs workers', 'data-kind': 'need' }, icon('noworker'));
        this.badges.set(i, el);
        this.els.badges.append(el);
      }
      const p = this.scene.screenOf(b);
      el.style.left = `${p.x}px`;
      el.style.top = `${p.y}px`;
      el.hidden = !p.visible;
    });
    for (const [i, el] of this.badges)
      if (!seen.has(i)) {
        el.remove();
        this.badges.delete(i);
      }
  }

  // ── Input ──

  private bindInput(): void {
    const canvas = this.lp.renderer.domElement;
    let down: { x: number; y: number } | null = null;
    canvas.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }));
    canvas.addEventListener('pointermove', (e) => {
      if (!this.placing || e.buttons) return;
      const p = this.scene.pick(e.clientX, e.clientY);
      if (!p) return;
      const c = cellAt(p.x, p.z);
      this.cursor = c;
      const check = this.previewAt(c.cx, c.cz);
      if (check && !check.ok) this.showInfo(this.why(check, this.placing));
      else this.showInfo(this.aboutLine(this.placing));
    });
    canvas.addEventListener('pointerup', (e) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || e.button !== 0) return;
      down = null;
      const p = this.scene.pick(e.clientX, e.clientY);
      if (!p) return;
      const c = cellAt(p.x, p.z);
      if (this.busy) return;
      if (this.placing) {
        // Tapping a building in the town stops building and opens that building (no new building next to it).
        const hit = this.scene.buildingAt(c.cx, c.cz);
        if (hit >= 0) {
          if (this.tut) {
            this.tutNote('That spot has a building already. Tap a light green square.');
            return;
          }
          audio.click();
          this.choose(null);
          this.select(hit);
          return;
        }
        this.cursor = c;
        this.tryPlace(c.cx, c.cz);
      } else {
        if (this.tut && !this.tutJobs()) return;
        const i = this.scene.buildingAt(c.cx, c.cz);
        this.select(i);
      }
    });
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('.modal-back') || this.busy) return;
      const k = e.key;
      if (k === ' ') {
        e.preventDefault();
        this.setSpeed(this.speed === 0 ? 1 : 0);
        return;
      }
      if (k === 'Escape') {
        if (this.placing) this.choose(null);
        else this.select(-1);
        return;
      }
      if (k === 'h' || k === 'H') {
        this.openHelp();
        return;
      }
      if (/^[1-9]$/.test(k) && !(e.target instanceof HTMLInputElement)) {
        const b = this.ch.buildings[Number(k) - 1];
        const only = this.tutBuild();
        if (only && b && b.id !== only) {
          this.tutNote(`Not yet! First finish this step: build a ${def(this.ch, only).name.toLowerCase()}.`);
          return;
        }
        if (b && b.unlock <= this.s.milestone) this.choose(this.placing === b.id ? null : b.id);
        return;
      }
      if (this.placing) {
        const moves: Record<string, [number, number]> = {
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
          ArrowUp: [0, -1],
          ArrowDown: [0, 1],
        };
        if (moves[k]) {
          e.preventDefault();
          // Arrow keys move on screen: turn the move to match the camera.
          const turns = ((Math.round((this.lp.view.yaw - 45) / 90) % 4) + 4) % 4;
          let [dx, dz] = moves[k];
          for (let i = 0; i < turns; i++) [dx, dz] = [dz, -dx];
          this.cursor = {
            cx: Math.max(0, Math.min(27, this.cursor.cx + dx)),
            cz: Math.max(0, Math.min(27, this.cursor.cz + dz)),
          };
          const check = this.previewAt(this.cursor.cx, this.cursor.cz);
          this.showInfo(check && !check.ok ? this.why(check, this.placing) : this.aboutLine(this.placing));
        } else if (k === 'Enter') {
          e.preventDefault();
          this.tryPlace(this.cursor.cx, this.cursor.cz);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    this.cleanup.push(() => window.removeEventListener('keydown', onKey));
  }

  private readonly cleanup: Array<() => void> = [];

  // ── Trade ──

  private showTrade(): void {
    const o = this.ch.trades[this.s.offer];
    if (!o) return;
    const el = this.els.trade;
    const render = () => {
      const canGoods = Object.entries(o.give).every(([k, v]) => this.s.res[k as ResId] >= (v ?? 0));
      const canCoins = o.coins !== undefined && this.s.res.coins >= o.coins;
      const take = h('button', { class: 'akb-go', type: 'button', 'data-action': 'trade-goods' }, 'Trade');
      take.toggleAttribute('disabled', !canGoods);
      take.addEventListener('click', () => this.trade(false));
      const coins =
        o.coins !== undefined
          ? h(
              'button',
              {
                class: 'akb-go akb-alt',
                type: 'button',
                'data-action': 'trade-coins',
              },
              `Pay ${o.coins} coins`,
            )
          : null;
      coins?.toggleAttribute('disabled', !canCoins);
      coins?.addEventListener('click', () => this.trade(true));
      const later = h('button', { class: 'akb-small-btn', type: 'button', 'data-action': 'trade-no' }, 'Not now');
      later.addEventListener('click', () => {
        declineTrade(this.s);
        el.hidden = true;
      });
      el.replaceChildren(
        h('h3', {}, icon('dock'), `Traders from ${o.from}`),
        h('p', {}, o.text),
        h('div', { class: 'akb-swap' }, h('span', {}, 'You give ', costLine(o.give, this.s.res)), h('span', {}, 'You get ', costLine(o.get))),
        h('div', { class: 'akb-row-btns' }, take, coins, later),
        !canGoods && !canCoins
          ? h('p', {
              class: 'akb-note',
              text: 'You don’t have enough to trade yet. They will wait a while.',
            })
          : '',
      );
    };
    const can = () => `${Object.entries(o.give).every(([k, v]) => this.s.res[k as ResId] >= (v ?? 0))}|${o.coins !== undefined && this.s.res.coins >= o.coins}`;
    let last = can();
    render();
    el.hidden = false;
    audio.open();
    this.updateSheet();
    window.clearInterval(this.cleanupTrade);
    this.cleanupTrade = window.setInterval(() => {
      if (this.s.offer < 0) {
        el.hidden = true;
        window.clearInterval(this.cleanupTrade);
      } else if (can() !== last) {
        last = can();
        render();
      }
    }, 500);
  }

  private cleanupTrade = 0;

  private trade(coins: boolean): void {
    if (acceptTrade(this.s, this.ch, coins)) {
      audio.correct();
      this.toast(coins ? 'Paid with coins. Quick and easy!' : 'A good trade!', 'good');
      this.els.trade.hidden = true;
      this.refreshPanels();
      this.persist();
    }
  }

  // ── Milestones and the Story Questions ──

  private async startMilestone(): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.choose(null);
    const next = this.s.milestone + 1;
    const last = next === this.ch.milestones.length - 1;
    const rec = skill(this.save.learner, this.id);
    for (let i = 0; i < QUESTIONS_PER_MILESTONE; i++) {
      // Each milestone asks a little more (Town level 1, City 2, Golden Age 3), moved by how the child is doing.
      const tier = Math.min(3, Math.max(1, Math.round((rec.tier + next) / 2))) as Tier;
      const recent = this.save.recent[this.id] ?? [];
      const q = makeQuestion(this.id, tier, Math.random, recent);
      this.save.recent[this.id] = [...recent, q.id].slice(-8);
      await this.ask(q, `${i + 1} of ${QUESTIONS_PER_MILESTONE + (last ? 1 : 0)}`);
    }
    if (last) await this.ask(debrief(this.id, Math.random), `${QUESTIONS_PER_MILESTONE + 1} of ${QUESTIONS_PER_MILESTONE + 1}`, true);
    advanceMilestone(this.s, this.ch);
    const m = this.ch.milestones[this.s.milestone];
    if (!this.save.cards.includes(m.card.title)) this.save.cards.push(m.card.title);
    this.persist();
    audio.levelUp();
    await this.storyCard(m.card, last ? 'Golden Age!' : `You are now a ${m.name}!`);
    this.renderBuildBar();
    if (last) {
      this.finish();
      return;
    }
    this.busy = false;
    this.say('awa', LINES.milestoneDone(m.name));
    if (this.s.milestone === 1) this.say('koko', LINES.jobsTip);
    if (wonderOpen(this.s, this.ch)) this.say('awa', LINES.wonderOpen(this.ch.wonder.name));
  }

  /** One question with the hint ladder. Resolves when it is answered right. */
  private ask(q: Question, progress: string, isDebrief = false): Promise<void> {
    return new Promise((resolve) => {
      let rung = 0;
      let wrongOnce = false;
      const choices = h('div', { class: 'akb-choices' });
      const feedback = h('p', {
        class: 'akb-feedback',
        role: 'status',
        'aria-live': 'polite',
      });
      const hintBox = h('p', { class: 'akb-hint' });
      hintBox.hidden = true;
      const hintBtn = h('button', { class: 'akb-small-btn', type: 'button', 'data-action': 'hint' }, 'Hint');
      const read = h(
        'button',
        {
          class: 'akb-icon-btn',
          type: 'button',
          'aria-label': 'Read aloud',
          title: 'Read aloud',
        },
        icon('speaker'),
      );
      read.addEventListener('click', () =>
        speak(`${q.text} ${q.choices.map((c) => c.label).join('. ')}`, {
          force: true,
        }),
      );
      const done = h(
        'button',
        {
          class: 'akb-go',
          type: 'button',
          'data-action': 'next',
          hidden: true,
        },
        'Next',
      );
      const root = h(
        'div',
        {
          class: 'akb-q akb-panel',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'akb-q-text',
        },
        h(
          'div',
          { class: 'akb-q-head' },
          h('img', { src: this.pics.awa, alt: '' }),
          h('div', {}, h('b', {}, isDebrief ? 'Talk it through' : 'Jeli Awa’s Story Question'), h('small', {}, progress)),
          read,
        ),
        h('p', { class: 'akb-q-text', id: 'akb-q-text' }, q.text),
        choices,
        hintBox,
        feedback,
        h('div', { class: 'akb-row-btns' }, hintBtn, done),
      );
      const modal = new Modal(this.host, root, undefined, {
        closeOnBackdrop: false,
        escapeCloses: false,
      });
      modal.back.classList.add('akb-q-back');
      const showHint = () => {
        rung = Math.min(3, rung + 1);
        audio.hint();
        hintBox.hidden = false;
        if (rung === 1) hintBox.textContent = q.nudge;
        if (rung === 2) {
          hintBox.textContent = q.model;
          const pt = this.scene.focusPoint(q.focus);
          this.lp.goal.target.set(pt.x, 0, pt.z);
          this.lp.goal.distance = Math.min(this.lp.goal.distance, 30);
          modal.back.classList.add('akb-see-through');
        }
        if (rung === 3) {
          hintBox.textContent = `The answer is outlined. ${q.explain}`;
          choices.querySelectorAll<HTMLElement>('button').forEach((b) => b.dataset.right === '1' && b.classList.add('akb-outline'));
          hintBtn.setAttribute('disabled', '');
        }
        speak(hintBox.textContent ?? '');
      };
      hintBtn.addEventListener('click', showHint);
      q.choices.forEach((c, i) => {
        const b = h(
          'button',
          {
            class: 'akb-choice',
            type: 'button',
            'data-right': c.correct ? '1' : '0',
          },
          h('span', { class: 'akb-num', text: String(i + 1) }),
          c.label,
        );
        b.addEventListener('click', () => {
          if (b.hasAttribute('disabled')) return;
          if (c.correct) {
            audio.correct();
            recordAnswer(this.save.learner, this.id, {
              correct: true,
              hintRung: wrongOnce ? Math.max(rung, 2) : rung,
            });
            b.classList.add('akb-right');
            choices.querySelectorAll('button').forEach((x) => x.setAttribute('disabled', ''));
            feedback.className = 'akb-feedback good';
            feedback.textContent = `Yes! ${q.explain}`;
            hintBtn.hidden = true;
            done.hidden = false;
            done.focus();
            speak(feedback.textContent);
          } else {
            audio.retry();
            wrongOnce = true;
            recordAnswer(this.save.learner, this.id, {
              correct: false,
              hintRung: rung,
              misconception: c.misconception ?? null,
            });
            b.classList.add('akb-wrong');
            b.setAttribute('disabled', '');
            feedback.className = 'akb-feedback try';
            feedback.textContent = `Not quite. ${c.why ?? ''} Try again.`;
            speak(feedback.textContent);
          }
        });
        choices.append(b);
      });
      done.addEventListener('click', () => {
        audio.click();
        stopSpeaking();
        modal.close();
        this.persist();
        resolve();
      });
      root.addEventListener('keydown', (e) => {
        if (/^[1-3]$/.test(e.key)) (choices.children[Number(e.key) - 1] as HTMLElement | undefined)?.click();
      });
      speak(q.text);
    });
  }

  private storyCard(card: { title: string; text: string; evidence: string }, heading: string): Promise<void> {
    return new Promise((resolve) => {
      const ok = h(
        'button',
        {
          class: 'akb-go',
          type: 'button',
          'data-action': 'card-ok',
          'data-autofocus': true,
        },
        'Continue',
      );
      const root = h(
        'div',
        {
          class: 'akb-card-modal akb-panel',
          role: 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'akb-card-h',
        },
        h('p', { class: 'akb-kicker' }, heading),
        h('h2', { id: 'akb-card-h' }, icon('star'), card.title),
        h('p', {}, card.text),
        h('div', { class: 'akb-evidence' }, h('b', {}, 'How do we know? '), card.evidence),
        h('p', { class: 'akb-note' }, 'This story card is saved for the Griot’s Book.'),
        ok,
      );
      const modal = new Modal(this.host, root, () => resolve(), {
        closeOnBackdrop: false,
      });
      ok.addEventListener('click', () => modal.close());
      speak(`${card.title}. ${card.text}`);
    });
  }

  private finish(): void {
    const ch = this.ch;
    const chapter = CHAPTERS.find((c) => c.id === this.id)!;
    if (!this.save.done.includes(this.id)) this.save.done.push(this.id);
    const nextId = nextToOpen(this.save.open, this.id);
    if (nextId) this.save.open.push(nextId);
    this.persist();
    // Fly to the great work and let it shine.
    const w = this.scene.focusPoint('wonder');
    this.lp.goal.target.set(w.x, 0, w.z);
    this.lp.goal.distance = 34;
    this.lp.turn(1);
    const nextName = nextId ? CHAPTERS.find((c) => c.id === nextId)!.name : null;
    const back = h(
      'button',
      {
        class: 'akb-go',
        type: 'button',
        'data-action': 'to-map',
        'data-autofocus': true,
      },
      'Back to the map of Africa',
    );
    const stay = h(
      'button',
      {
        class: 'akb-small-btn',
        type: 'button',
        'data-action': 'keep-building',
      },
      'Keep building here',
    );
    const root = h(
      'div',
      {
        class: 'akb-card-modal akb-golden akb-panel',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': 'akb-gold-h',
      },
      h('p', { class: 'akb-kicker' }, 'Chapter complete'),
      h('h2', { id: 'akb-gold-h' }, `${ch.name}: a Golden Age`),
      h('p', {}, LINES.goldenAge(ch.name, chapter.greatWork.toLowerCase())),
      nextName
        ? h('p', { class: 'akb-next' }, icon('map'), LINES.nextOpen(nextName))
        : h('p', { class: 'akb-next' }, icon('map'), allDone(this.save) ? LINES.tradeMapOpen : 'Finish the other chapters to open the Trade Map.'),
      h('div', { class: 'akb-row-btns' }, back, stay),
    );
    audio.levelUp();
    const modal = new Modal(this.host, root, () => (this.busy = false), {
      closeOnBackdrop: false,
    });
    back.addEventListener('click', () => {
      modal.close();
      this.leave();
    });
    stay.addEventListener('click', () => modal.close());
    speak(LINES.goldenAge(ch.name, chapter.greatWork.toLowerCase()));
  }

  // ── Leaving ──

  leave(): void {
    this.persist();
    this.hooks.leave();
  }

  dispose(): void {
    stopSpeaking();
    window.clearInterval(this.cleanupTrade);
    for (const c of this.cleanup) c();
    this.lp.dispose();
    this.ui.remove();
    this.host.querySelector('.akb-stage')?.remove();
  }

  /** For tests: skip ahead `seconds` of play. */
  fastForward(seconds: number): void {
    for (let t = 0; t < seconds; t += 0.25) this.handle(step(this.s, this.ch, 0.25));
    this.refreshPanels();
  }

  /** For tests: where the tutorial is (null when done). */
  tutorialStep(): { i: number; kind: string; build: string | null; done: boolean } | null {
    const t = this.tut;
    if (!t) return null;
    const st = t.steps[t.i];
    return { i: t.i, kind: st.kind, build: st.kind === 'build' ? st.build : null, done: t.done };
  }

  /** For tests: the tutorial's suggested spot for its building. */
  tutorialSpot(): { cx: number; cz: number } | null {
    if (this.tutJobs()) {
      const j = this.jobsSpot();
      return j ? { cx: j.cx, cz: j.cz } : null;
    }
    const b = this.tutBuild();
    return b ? this.suggest(b) : null;
  }

  /** For tests: the test player builds one thing. */
  botStep(): BuildingId | null {
    const id = botTurn(this.s, this.ch);
    this.refreshPanels();
    return id;
  }

  /** For tests: a cell where this building can go now, or null. */
  findSpot(id: BuildingId): { cx: number; cz: number } | null {
    for (let cx = 1; cx < 27; cx++) for (let cz = 1; cz < 27; cz++) if (canPlace(this.s, this.ch, id, cx, cz, this.scene.map.land).ok) return { cx, cz };
    return null;
  }

  /** For tests: a cell whose ground is wrong for this building. */
  findWrongSpot(id: BuildingId): { cx: number; cz: number } | null {
    for (let cx = 2; cx < 26; cx++) for (let cz = 2; cz < 26; cz++) if (canPlace(this.s, this.ch, id, cx, cz, this.scene.map.land).why === 'land') return { cx, cz };
    return null;
  }

  /** For tests: where a grid cell's middle is on screen. */
  cellScreen(cx: number, cz: number): { x: number; y: number } {
    const c = { x: cx * 2 - 28 + 1, z: cz * 2 - 28 + 1 };
    const p = this.lp.toScreen(new THREE.Vector3(c.x, this.scene.map.heightAt(c.x, c.z), c.z));
    const r = this.lp.renderer.domElement.getBoundingClientRect();
    return { x: r.left + p.x, y: r.top + p.y };
  }

  /** For tests: point the camera at a cell. */
  lookAt(cx: number, cz: number): void {
    this.lp.goal.target.set(cx * 2 - 28 + 1, 0, cz * 2 - 28 + 1);
    this.lp.view.target.copy(this.lp.goal.target);
  }

  /** For tests: how many of a building there are. */
  count(id: BuildingId): number {
    return count(this.s, id, false);
  }

  get reducedMotion(): boolean {
    return settings.reducedMotion;
  }
}

function affordableAgain(s: SimState, cost: Res): boolean {
  return Object.entries(cost).every(([k, v]) => s.res[k as ResId] >= (v ?? 0));
}
