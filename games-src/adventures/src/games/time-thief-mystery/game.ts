import * as THREE from 'three';
import type { Expression } from '../../kit/art/portraits';
import { audio } from '../../kit/systems/audio';
import { applySettingsToDocument, settings } from '../../kit/systems/settings';
import { setReadAloudDefault, speak } from '../../kit/systems/speech';
import { h, Modal, stackTop } from '../../kit/ui/dom';
import { openGrownups } from '../../kit/ui/grownups';
import { mountToasts, toast } from '../../kit/ui/hud';
import { openSettings } from '../../kit/ui/settingsPanel';
import { Talk, type Speaker } from '../../kit/ui/talk';
import { showTitle } from '../../kit/ui/title';
import { portrait } from '../../kit/world/lowpoly/portrait';
import {
  canFix,
  check,
  fact,
  factsSaid,
  glowing,
  huddle,
  level,
  linesOf,
  makeSetup,
  peopleAt,
  person,
  proofs,
  rankFor,
  saidBy,
  source,
  sourcesAt,
  starsFor,
  swappable,
  type LevelDef,
  type Setup,
  type Verdict,
} from './case';
import { CAST, CAST_LINES, type CastLine, type CastRole } from './cast';
import { HARLEM, JOBS, LINES, repeat, rumorLines, sighting, TRUE_STORY, WORDS, type JobDef } from './content';
import { GROWNUPS } from './guide';
import { figure, magpie, PEOPLE_LOOKS } from './models';
import { SOLVED_SONG, STREET_SONG } from './music';
import { levelsSolved, newPlay, openLevels, store, type CaseSave } from './save';
import { PLACES, Street, type Spot } from './scene';

/**
 * Time Thief Mystery, case 1 (Harlem, February 1926): the title and the
 * level picker, the campus opening, the snowy street with its people and
 * papers, the Case Book (facts, papers, people, map, Glint's nest) and the
 * Truth Lens, helper jobs, Glint's swaps (level 2 and up), the rumor note
 * (level 3), the Town Huddle, Glint's reveal, the trip home, the true-story
 * pages, saving and the grown-ups page.
 */

type Mode = 'title' | 'play' | 'busy' | 'done';

const WHERE: Record<string, string> = {
  banks: 'by the School Hall',
  whitfield: 'at the barbershop',
  ortiz: 'by the library',
  ruby: 'at the newsstand',
  pearl: 'by the brownstones',
  silas: 'by the bookshop',
  tate: 'by the bakery',
};

/** Seconds of play before Glint's first swap, and between swaps after that. */
export const SWAP_FIRST = 75;
export const SWAP_EVERY = 120;
/** Glint swaps at most this many papers in one play. */
export const SWAP_MAX = 2;

declare global {
  interface Window {
    __ttmGame?: {
      mode: Mode;
      save: CaseSave;
      setup: Setup;
      ready: boolean;
      /** Walk next to a person, paper or item and act on it, as a tap would. */
      visit(id: string): void;
      /** Make Glint swap a paper now (tests and the tester tools). */
      swapNow(): string | null;
      street: Street | null;
    };
  }
}

export const checkKey = (f: string, s: string) => `${f}|${s}`;

export class Game {
  private save: CaseSave;
  private setup: Setup;
  private mode: Mode = 'title';
  private street: Street | null = null;
  private readonly stage: HTMLElement;
  private readonly ui: HTMLElement;
  private readonly talk: Talk;
  private readonly speakers: Record<string, Speaker>;
  private actBtn!: HTMLButtonElement;
  private countEl!: HTMLElement;
  private levelEl!: HTMLElement;
  private jobsEl!: HTMLElement;
  private titleEl: HTMLElement | null = null;
  private ticker = 0;
  private wasReset = false;

  constructor(private readonly host: HTMLElement) {
    applySettingsToDocument();
    setReadAloudDefault(true);
    this.save = store.load();
    this.setup = { glint: this.save.glint, change: this.save.change, level: this.save.level };
    this.stage = h('div', { class: 'ttm-stage' });
    this.ui = h('div', { class: 'ttm-ui hide' });
    host.append(this.stage, this.ui);
    this.talk = new Talk(host);
    const pics = new Map<string, string>();
    const pic = (id: string, make: () => THREE.Object3D, height: number, distance: number) => () => {
      if (!pics.has(id)) pics.set(id, portrait(make(), { height, distance }));
      return pics.get(id)!;
    };
    const who = (name: string, role: string, get: () => string, voice: number): Speaker => ({ name, role, portrait: (_e: Expression) => get(), voice });
    const voices: Record<string, number> = { banks: 230, whitfield: 150, ortiz: 180, ruby: 340, pearl: 250, silas: 160, tate: 220 };
    this.speakers = {
      glint: who('Glint', 'Rift magpie', pic('glint', () => magpie().group, 0.45, 1.4), 600),
    };
    for (const r of Object.keys(CAST) as CastRole[]) {
      const c = CAST[r];
      this.speakers[r] = who(c.name, c.role, pic(r, () => figure(c.look).group, c.portrait.height, c.portrait.distance), c.voice);
    }
    for (const p of HARLEM.people) {
      const big = p.id === 'ruby' ? 0.98 : 1.14;
      this.speakers[p.id] = who(p.name, p.role, pic(p.id, () => figure(PEOPLE_LOOKS[p.id]).group, big, 2.1), voices[p.id] ?? 200);
    }
    audio.addSong('street', STREET_SONG);
    audio.addSong('solved', SOLVED_SONG);
    mountToasts(host);
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  private get lv(): LevelDef {
    return level(HARLEM, this.setup.level);
  }

  start(): void {
    this.street = new Street(this.stage, {
      arrive: (spot) => void this.act(spot),
      focus: (spot) => this.showFocus(spot),
      chip: (spot) => this.chip(spot),
    });
    this.street.setLevel(this.setup.level, this.lv.people, this.lv.sources);
    this.buildHud();
    this.showTitleScreen();
    window.__ttmGame = {
      mode: this.mode,
      save: this.save,
      setup: this.setup,
      ready: true,
      street: this.street,
      visit: (id: string) => {
        const spot = this.street?.spots.find((s) => s.id === id);
        if (!spot || !this.street) return;
        this.street.jumpTo(spot);
        void this.act(spot);
      },
      swapNow: () => this.swap(),
    };
    this.ticker = window.setInterval(() => this.tick(), 1000);
  }

  private setMode(m: Mode): void {
    this.mode = m;
    if (this.street) this.street.paused = m !== 'play';
    if (m !== 'play') this.street?.halt();
    if (window.__ttmGame) window.__ttmGame.mode = m;
    this.showFocus(m === 'play' ? (this.street?.focus ?? null) : null);
  }

  private persist(): void {
    store.save(this.save);
    if (window.__ttmGame) {
      window.__ttmGame.save = this.save;
      window.__ttmGame.setup = this.setup;
    }
    this.refreshHud();
  }

  // ── Title, levels and the opening ────────────────────────────────────────

  private showTitleScreen(): void {
    this.titleEl?.remove();
    this.setMode('title');
    this.ui.classList.add('hide');
    audio.play('title');
    const hasSave = store.exists() && !!this.save.change && !this.save.solved;
    const solved = levelsSolved(this.save);
    const intro: Array<string | Node> = [...WORDS.intro];
    if (solved.length) intro.push(h('p', { class: 'ttm-rank', text: `Detective rank: ${rankFor(solved)}` }));
    this.titleEl = showTitle(this.host, {
      title: WORDS.title,
      subtitle: WORDS.subtitle,
      intro,
      hasSave,
      continueGame: () => this.begin(false, this.save.level),
      newGame: () => this.pickLevel(),
      settings: () =>
        openSettings(this.host, {
          grownups: () => this.openGrownupsPage(),
          resetSave: () => {
            this.resetSave();
            this.wasReset = false;
          },
        }),
      grownups: () => this.openGrownupsPage(),
    });
  }

  /** The level picker. With only level 1 open, it goes straight in. */
  private pickLevel(): void {
    const open = openLevels(this.save);
    if (open.length === 1) {
      void this.begin(true, 1);
      return;
    }
    const list = h('div', { class: 'ttm-pick ttm-levels' });
    let chosen = 0;
    HARLEM.levels.forEach((lv, i) => {
      const isOpen = open.includes(lv.n);
      const stars = this.save.levelStars[String(lv.n)];
      list.append(
        h(
          'button',
          {
            class: `btn ttm-choice${isOpen ? '' : ' ttm-locked'}`,
            type: 'button',
            disabled: !isOpen,
            'data-level': String(lv.n),
            'data-autofocus': (lv.n === Math.max(...open) && true) || undefined,
            onclick: () => {
              chosen = lv.n;
              modal.close();
            },
          },
          h('b', { text: lv.name }),
          h('small', { text: isOpen ? WORDS.levels.blurbs[i] : WORDS.levels.locked }),
          stars ? h('small', { class: 'ttm-level-stars', text: WORDS.levels.solvedWith(stars) }) : null,
        ),
      );
    });
    const root = h(
      'div',
      { class: 'panel modal ttm-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-levels-title' },
      h('header', {}, h('h2', { id: 'ttm-levels-title', text: WORDS.levels.title }), h('button', { class: 'btn small', type: 'button', text: 'Back (Esc)', onclick: () => modal.close() })),
      h('div', { class: 'content' }, list),
    );
    const modal = new Modal(this.host, root, () => {
      if (chosen) void this.begin(true, chosen);
    });
  }

  private resetSave(): void {
    this.save = store.reset();
    this.setup = { glint: '', change: '', level: 1 };
    this.wasReset = true;
    toast('Progress erased.');
  }

  private async begin(fresh: boolean, n: number): Promise<void> {
    audio.unlock();
    this.titleEl?.remove();
    this.titleEl = null;
    if (fresh || !this.save.change || this.save.solved) {
      const firstPlay = n === 1 && !this.save.levelStars['1'] && this.save.plays === 0;
      const last = this.save.change;
      this.save = newPlay(this.save, Math.floor(Math.random() * 1e9), n);
      this.setup = makeSetup(HARLEM, this.save.seed, firstPlay, n, last);
      this.save.glint = this.setup.glint;
      this.save.change = this.setup.change;
      this.save.plays++;
      this.persist();
    } else this.setup = { glint: this.save.glint, change: this.save.change, level: this.save.level };
    this.street?.setLevel(this.setup.level, this.lv.people, this.lv.sources);
    this.refreshStreet();
    this.ui.classList.remove('hide');
    this.refreshHud();
    audio.play('street');
    this.setMode('busy');
    if (!this.save.openingSeen) {
      await this.opening();
      this.save.openingSeen = true;
      this.persist();
    } else if (fresh) await this.say(CAST_LINES.welcomeBack);
    const intro = CAST_LINES.levelIntro[this.setup.level];
    if (intro && !this.save.levelIntros.includes(this.setup.level)) {
      await this.say(intro);
      this.save.levelIntros.push(this.setup.level);
      this.persist();
    }
    this.talk.end();
    this.setMode('play');
  }

  /** One line from a detective or their guide. */
  private say(l: CastLine): Promise<void> {
    return this.talk.say(this.speakers[l.who], l.text);
  }

  private async opening(): Promise<void> {
    const card = h('div', { class: 'ttm-scene-card', role: 'status' }, h('b', { text: 'On campus' }), h('span', { text: 'The Academy, today' }));
    this.host.append(card);
    for (const l of CAST_LINES.campus) await this.say(l);
    card.querySelector('b')!.textContent = 'Through the rift';
    card.querySelector('span')!.textContent = WORDS.date;
    audio.levelUp();
    for (const l of CAST_LINES.arrive) await this.say(l);
    card.remove();
  }

  // ── Every second: Glint's swaps ──────────────────────────────────────────

  private tick(): void {
    if (this.mode !== 'play' || !this.lv.swaps || this.save.solved || !this.setup.change) return;
    if (this.save.swapsMade.length >= SWAP_MAX) return;
    this.save.swapClock++;
    const due = this.save.swapsMade.length ? SWAP_EVERY : SWAP_FIRST;
    if (this.save.swapClock >= due) this.swap();
    else if (this.save.swapClock % 10 === 0) store.save(this.save);
  }

  /** Glint changes one line on a paper. Returns the paper, or null when none can be swapped. */
  private swap(): string | null {
    const options = swappable(HARLEM, this.setup, this.save.swapsMade);
    this.save.swapClock = 0;
    if (!options.length || this.save.swapsMade.length >= SWAP_MAX) return null;
    const id = options[Math.floor(Math.random() * options.length)];
    this.save.swapsMade.push(id);
    this.save.swapped.push(id);
    audio.hint();
    toast(WORDS.swap.toast, 'hint');
    this.persist();
    this.refreshStreet();
    return id;
  }

  // ── The HUD ──────────────────────────────────────────────────────────────

  private buildHud(): void {
    this.countEl = h('div', { class: 'ttm-count' });
    this.levelEl = h('span', {});
    this.jobsEl = h('ul', { class: 'ttm-jobs', 'aria-label': 'Helper jobs' });
    const date = h('div', { class: 'ttm-panel ttm-date' }, h('b', { text: 'Harlem, 1926' }), h('span', { text: 'Monday, February 8' }), this.levelEl, this.countEl, this.jobsEl);
    const tool = (label: string, key: string, cls: string, on: () => void) =>
      h('button', { class: `btn ttm-tool ${cls}`, type: 'button', 'aria-keyshortcuts': key, onclick: () => on() }, h('span', { text: label }), h('kbd', { text: key }));
    const bar = h(
      'div',
      { class: 'ttm-bar', role: 'toolbar', 'aria-label': 'Detective tools' },
      tool('Case Book', 'B', 'ttm-book-btn', () => this.openCaseBook('facts')),
      tool('Hint', '?', 'ttm-hint-btn', () => void this.hint()),
      tool('Town Huddle', 'H', 'ttm-huddle-btn', () => this.openHuddle()),
      tool('Settings', 'O', 'ttm-settings-btn', () => this.openSettingsPanel()),
    );
    this.actBtn = h('button', { class: 'btn primary ttm-act', type: 'button', hidden: true, onclick: () => this.street?.focus && void this.act(this.street.focus) });
    this.ui.append(date, bar, this.actBtn);
  }

  private refreshHud(): void {
    if (!this.countEl) return;
    this.levelEl.textContent = this.lv.name;
    this.countEl.textContent = `${this.save.saved.length} facts saved · ${this.save.read.length} of ${this.lv.sources.length} papers read`;
    this.jobsEl.replaceChildren(
      ...this.jobsHere()
        .filter((j) => this.save.jobs[j.id] === 'given')
        .map((j) => h('li', { text: this.jobLine(j) })),
    );
  }

  private jobLine(j: JobDef): string {
    const to = person(HARLEM, j.to ?? j.giver).name;
    if (!j.items.length) return WORDS.jobs.carry(j.thing, to);
    const got = j.items.filter((i) => this.save.picked.includes(i)).length;
    if (got < j.items.length) return `Find the ${WORDS.jobs.progress(got, j.items.length, j.thing)}`;
    return WORDS.jobs.carry(j.thing, to);
  }

  /** Show glowing and shimmering papers and the items lying on the street. */
  private refreshStreet(): void {
    if (!this.street) return;
    const checked = (f: string, s: string) => checkKey(f, s) in this.save.checks;
    this.street.setGlow(this.lv.glow && this.setup.change ? glowing(HARLEM, this.setup, this.save.saved, checked) : []);
    this.street.setShimmer(this.save.swapped);
    const items = this.jobsHere()
      .filter((j) => this.save.jobs[j.id] === 'given')
      .flatMap((j) => j.items.filter((i) => !this.save.picked.includes(i)));
    this.street.setItems(items);
  }

  private spotName(spot: Spot): string {
    if (spot.kind === 'person') return person(HARLEM, spot.id).name;
    if (spot.kind === 'item') return spot.id.startsWith('book') ? 'library book' : 'class programs';
    return source(HARLEM, spot.id).name;
  }

  private showFocus(spot: Spot | null): void {
    if (!this.actBtn) return;
    if (!spot || this.mode !== 'play') {
      this.actBtn.hidden = true;
      return;
    }
    this.actBtn.hidden = false;
    this.actBtn.textContent =
      spot.kind === 'person' ? `Talk to ${this.spotName(spot)} (Space)` : spot.kind === 'item' ? `Pick up the ${this.spotName(spot)} (Space)` : `Read the ${this.spotName(spot).replace(/^The /, '')} (Space)`;
  }

  private chip(spot: Spot): { text: string; fresh: boolean } {
    if (spot.kind === 'person') return { text: person(HARLEM, spot.id).name, fresh: !this.save.talked.includes(spot.id) };
    if (spot.kind === 'item') return { text: this.spotName(spot), fresh: true };
    const read = this.save.read.includes(spot.id);
    if (this.save.swapped.includes(spot.id)) return { text: 'Shimmering!', fresh: true };
    return { text: read ? source(HARLEM, spot.id).name : 'Read me', fresh: !read };
  }

  private onKey(e: KeyboardEvent): void {
    if (this.mode !== 'play' || stackTop() || this.talk.isOpen) return;
    if (e.target instanceof HTMLInputElement) return;
    const k = e.key.toLowerCase();
    if ((k === ' ' || k === 'enter') && this.street?.focus && document.activeElement?.tagName !== 'BUTTON') {
      e.preventDefault();
      void this.act(this.street.focus);
    } else if (k === 'b') this.openCaseBook('facts');
    else if (k === 'k') this.openCaseBook('people');
    else if (k === 'm') this.openCaseBook('map');
    else if (k === 'h') this.openHuddle();
    else if (k === '?' || k === '/') void this.hint();
    else if (k === 'o') this.openSettingsPanel();
  }

  private openSettingsPanel(): void {
    this.setMode('busy');
    openSettings(this.host, { grownups: () => this.openGrownupsPage(), resetSave: () => this.resetSave() }, () => {
      if (this.wasReset) {
        this.wasReset = false;
        this.street?.setLevel(1, level(HARLEM, 1).people, level(HARLEM, 1).sources);
        this.showTitleScreen();
      } else this.setMode('play');
    });
  }

  private openGrownupsPage(): void {
    const stars = HARLEM.levels.map((l) => `level ${l.n}: ${this.save.levelStars[String(l.n)] ? `${this.save.levelStars[String(l.n)]} of 3 stars` : 'not solved yet'}`).join(', ');
    openGrownups(this.host, GROWNUPS, () =>
      h(
        'div',
        {},
        h('p', { text: `Cases solved: ${this.save.casesSolved}. Best stars by level: ${stars}. Detective rank: ${rankFor(levelsSolved(this.save))}.` }),
        h('p', {
          text: `This case so far (level ${this.setup.level}): ${this.save.saved.length} facts saved, ${this.save.read.length} papers read, ${Object.keys(this.save.checks).length} Truth Lens checks, ${this.save.huddleTries} Town Huddle tries.`,
        }),
        h('p', { text: `Papers fixed after Glint's swaps: ${this.save.papersFixed}. Helper jobs done: ${this.save.jobsDone}. True facts won back: ${this.save.nest.length} of ${HARLEM.changes.length}.` }),
      ),
    );
  }

  // ── Talking, reading and helping ─────────────────────────────────────────

  private async act(spot: Spot): Promise<void> {
    if (this.mode !== 'play') return;
    this.setMode('busy');
    try {
      if (spot.kind === 'person') await this.talkTo(spot.id);
      else if (spot.kind === 'item') this.pickUp(spot.id);
      else {
        this.talk.end();
        await this.readSource(spot.id);
      }
    } finally {
      this.talk.end();
      if ((this.mode as Mode) === 'busy') this.setMode('play');
    }
  }

  /** The helper jobs at this level: everyone in them is on the street. */
  private jobsHere(): JobDef[] {
    return JOBS.filter((j) => this.lv.people.includes(j.giver) && this.lv.people.includes(j.to ?? j.giver));
  }

  private jobReady(j: JobDef): boolean {
    return j.items.every((i) => this.save.picked.includes(i));
  }

  private pickUp(id: string): void {
    const job = this.jobsHere().find((j) => j.items.includes(id) && this.save.jobs[j.id] === 'given');
    if (!job || this.save.picked.includes(id)) return;
    this.save.picked.push(id);
    audio.itemGet();
    const got = job.items.filter((i) => this.save.picked.includes(i)).length;
    toast(job.items.length > 1 ? `${WORDS.jobs.progress(got, job.items.length, job.thing)}` : WORDS.jobs.got(job.thing), 'reward');
    this.persist();
    this.refreshStreet();
  }

  private async jobsAt(id: string): Promise<void> {
    const who = this.speakers[id];
    for (const j of this.jobsHere()) {
      const state = this.save.jobs[j.id];
      const to = j.to ?? j.giver;
      if (state === 'given' && to === id && this.jobReady(j)) {
        await this.talk.say(who, [j.thanks, j.tip]);
        this.save.jobs[j.id] = 'done';
        this.save.jobsDone++;
        audio.levelUp();
        toast(WORDS.jobs.done, 'reward');
        this.persist();
        this.refreshStreet();
      } else if (!state && j.giver === id) {
        const pick = await this.talk.offer(who, j.ask, [WORDS.jobs.take, WORDS.jobs.later]);
        if (pick === 0) {
          this.save.jobs[j.id] = 'given';
          if (!j.items.length) toast(WORDS.jobs.got(j.thing), 'reward');
          audio.itemGet();
          this.persist();
          this.refreshStreet();
        }
      } else if (state === 'given' && j.giver === id && (to !== id || !this.jobReady(j))) await this.talk.say(who, `${this.jobLine(j)}, please. Thank you!`);
    }
  }

  private async talkTo(id: string): Promise<void> {
    const who = this.speakers[id];
    const lines = LINES[id];
    const first = !this.save.talked.includes(id);
    if (first) await this.talk.say(who, lines.hello);
    else await this.talk.say(who, lines.again);
    const said = factsSaid(HARLEM, this.setup, id);
    for (const f of said) {
      if (this.save.saved.includes(f)) {
        if (first) await this.talk.say(who, fact(HARLEM, f).text);
        continue;
      }
      const pick = await this.talk.offer(who, fact(HARLEM, f).text, ['Save this fact', 'Keep listening']);
      if (pick === 0) {
        this.save.saved.push(f);
        audio.itemGet();
        toast('Fact saved in the Case Book', 'reward');
        this.persist();
        this.refreshStreet();
      }
    }
    const glintCoat = person(HARLEM, this.setup.glint).coatWord;
    if (id === 'whitfield') await this.talk.say(who, sighting(glintCoat));
    if (this.lv.repeaters && person(HARLEM, id).visitor && id !== this.setup.glint) await this.talk.say(who, repeat(fact(HARLEM, this.setup.change).text, glintCoat));
    if (first && lines.after) await this.talk.say(who, lines.after);
    await this.jobsAt(id);
    if (first) {
      this.save.talked.push(id);
      this.persist();
    }
  }

  /** The words on a paper right now (the rumor note repeats Glint's fact; a swapped paper has one fake line). */
  private linesNow(id: string): string[] {
    const s = source(HARLEM, id);
    if (s.rumor) return rumorLines(fact(HARLEM, this.setup.change).text);
    return linesOf(s, this.save.swapped.includes(id));
  }

  private paper(id: string, small = false): HTMLElement {
    const s = source(HARLEM, id);
    const swapped = this.save.swapped.includes(id);
    return h(
      'div',
      { class: `ttm-paper ttm-paper-${id}${small ? ' ttm-paper-small' : ''}${swapped ? ' ttm-swapped' : ''}` },
      ...this.linesNow(id).map((l, i) =>
        swapped && s.swap && i === s.swap.line ? h('p', { class: 'ttm-fake', title: WORDS.swap.marker, 'aria-label': `${l}. ${WORDS.swap.marker}`, text: l }) : h('p', { text: l }),
      ),
    );
  }

  private readSource(id: string): Promise<void> {
    const s = source(HARLEM, id);
    if (!this.save.read.includes(id)) {
      this.save.read.push(id);
      audio.open();
      this.persist();
    }
    const swapped = this.save.swapped.includes(id);
    return new Promise((resolve) => {
      const tag = h(
        'dl',
        { class: `ttm-tag${s.rumor ? ' ttm-tag-unsigned' : ''}` },
        h('dt', { text: 'Who made it' }),
        h('dd', { text: s.madeBy }),
        h('dt', { text: 'When' }),
        h('dd', { text: s.when }),
        h('dt', { text: 'How they knew' }),
        h('dd', { text: s.how }),
      );
      const actions = h('div', { class: 'ttm-row' });
      const root = h(
        'div',
        { class: 'panel modal ttm-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-src-title' },
        h('header', {}, h('h2', { id: 'ttm-src-title', text: s.name }), h('button', { class: 'btn small', type: 'button', text: 'Close (Esc)', onclick: () => modal.close() })),
        h('div', { class: 'content' }, h('p', { class: 'ttm-place', text: s.place }), swapped ? h('p', { class: 'ttm-swap-note', text: WORDS.swap.marker }) : null, this.paper(id), tag, actions),
      );
      const facts = this.save.saved;
      if (swapped)
        actions.append(
          h('button', {
            class: 'btn primary',
            type: 'button',
            'data-autofocus': true,
            text: facts.length ? WORDS.swap.fixButton : 'Save some facts first, then fix it here',
            disabled: !facts.length,
            onclick: () => this.pickFixFact(id, modal),
          }),
        );
      else
        actions.append(
          h('button', {
            class: 'btn primary',
            type: 'button',
            'data-autofocus': true,
            text: facts.length ? 'Check a fact with the Truth Lens' : 'Save some facts first, then check them here',
            disabled: !facts.length,
            onclick: () => this.pickFactFor(id),
          }),
        );
      actions.append(h('button', { class: 'btn', type: 'button', text: 'Read it aloud', onclick: () => speak(this.linesNow(id).join(' '), { force: true }) }));
      const modal = new Modal(this.host, root, () => resolve());
    });
  }

  /** Fix a swapped paper: pick a saved fact the paper should agree with. */
  private pickFixFact(sourceId: string, parent: Modal): void {
    const list = h('div', { class: 'ttm-pick' });
    const any = this.save.saved.some((f) => canFix(HARLEM, f, sourceId));
    const root = h(
      'div',
      { class: 'panel modal ttm-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-fix-title' },
      h('header', {}, h('h2', { id: 'ttm-fix-title', text: WORDS.swap.fixTitle }), h('button', { class: 'btn small', type: 'button', text: 'Back (Esc)', onclick: () => modal.close() })),
      h('div', { class: 'content' }, any ? null : h('p', { class: 'ttm-by', text: WORDS.swap.none }), list),
    );
    for (const f of this.save.saved)
      list.append(
        h('button', {
          class: 'btn ttm-choice',
          type: 'button',
          text: fact(HARLEM, f).text,
          onclick: () => {
            if (canFix(HARLEM, f, sourceId)) {
              this.save.swapped = this.save.swapped.filter((x) => x !== sourceId);
              this.save.papersFixed++;
              audio.correct();
              toast(WORDS.swap.fixed, 'reward');
              this.persist();
              this.refreshStreet();
              modal.close();
              parent.close();
            } else {
              audio.retry();
              toast(WORDS.swap.notFixed, 'hint');
            }
          },
        }),
      );
    const modal = new Modal(this.host, root);
  }

  // ── The Truth Lens ───────────────────────────────────────────────────────

  private pickFactFor(sourceId: string): void {
    const list = h('div', { class: 'ttm-pick' });
    const root = h(
      'div',
      { class: 'panel modal ttm-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-pick-title' },
      h('header', {}, h('h2', { id: 'ttm-pick-title', text: `Which fact? (${source(HARLEM, sourceId).name})` }), h('button', { class: 'btn small', type: 'button', text: 'Back (Esc)', onclick: () => modal.close() })),
      h('div', { class: 'content' }, list),
    );
    for (const f of this.save.saved)
      list.append(
        h('button', {
          class: 'btn ttm-choice',
          type: 'button',
          text: fact(HARLEM, f).text,
          onclick: () => {
            modal.close();
            this.lens(f, sourceId);
          },
        }),
      );
    const modal = new Modal(this.host, root);
  }

  private pickSourceFor(factId: string): void {
    const list = h('div', { class: 'ttm-pick' });
    const root = h(
      'div',
      { class: 'panel modal ttm-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-pick-title' },
      h('header', {}, h('h2', { id: 'ttm-pick-title', text: 'Check it against which paper?' }), h('button', { class: 'btn small', type: 'button', text: 'Back (Esc)', onclick: () => modal.close() })),
      h('div', { class: 'content' }, h('p', { class: 'ttm-quote', text: `"${fact(HARLEM, factId).text}"` }), list),
    );
    if (!this.save.read.length) list.append(h('p', { text: 'Read a paper first: walk up to one on the street and read it.' }));
    for (const s of this.save.read) {
      // Level 1 helps: papers that talk about the same thing glow in the list too.
      const says = this.lv.glow && check(HARLEM, factId, s, this.setup) !== 'silent';
      const swapped = this.save.swapped.includes(s);
      list.append(
        h(
          'button',
          {
            class: `btn ttm-choice${says ? ' ttm-glow' : ''}`,
            type: 'button',
            onclick: () => {
              modal.close();
              this.lens(factId, s);
            },
          },
          h('b', { text: source(HARLEM, s).name }),
          h('small', { text: swapped ? 'Shimmering: Glint changed it' : says ? 'This paper talks about the same thing' : source(HARLEM, s).place }),
        ),
      );
    }
    const modal = new Modal(this.host, root);
  }

  private lens(factId: string, sourceId: string): void {
    if (this.save.swapped.includes(sourceId)) {
      audio.retry();
      const root = h(
        'div',
        { class: 'panel modal ttm-modal ttm-lens ttm-lens-silent', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-lens-title' },
        h('header', {}, h('h2', { id: 'ttm-lens-title', text: 'Truth Lens: shimmering' }), h('button', { class: 'btn small', type: 'button', text: 'OK (Esc)', 'data-autofocus': true, onclick: () => modal.close() })),
        h('div', { class: 'content' }, h('div', { class: 'ttm-lens-ring', 'aria-hidden': 'true' }), h('p', { class: 'ttm-lens-text', text: WORDS.swap.lensBlocked })),
      );
      speak(WORDS.swap.lensBlocked);
      const modal = new Modal(this.host, root);
      return;
    }
    const v: Verdict = check(HARLEM, factId, sourceId, this.setup);
    const fresh = !(checkKey(factId, sourceId) in this.save.checks);
    this.save.checks[checkKey(factId, sourceId)] = v;
    this.persist();
    this.refreshStreet();
    if (v === 'mismatch') audio.levelUp();
    else if (v === 'match') audio.correct();
    else audio.click();
    const rumor = !!source(HARLEM, sourceId).rumor;
    let text = { match: WORDS.lens.matchText, mismatch: WORDS.lens.mismatchText, silent: WORDS.lens.silentText }[v];
    if (rumor && v !== 'silent') text = `${text} But look at the tag: nobody signed this note. ${WORDS.hint.rumor}`;
    const root = h(
      'div',
      { class: `panel modal ttm-modal ttm-lens ttm-lens-${v}`, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-lens-title' },
      h('header', {}, h('h2', { id: 'ttm-lens-title', text: `Truth Lens: ${WORDS.lens[v]}` }), h('button', { class: 'btn small', type: 'button', text: 'OK (Esc)', 'data-autofocus': true, onclick: () => modal.close() })),
      h(
        'div',
        { class: 'content' },
        h('div', { class: 'ttm-lens-ring', 'aria-hidden': 'true' }),
        h('p', { class: 'ttm-quote', text: `"${fact(HARLEM, factId).text}"` }),
        h('p', { text: `Checked against: ${source(HARLEM, sourceId).name}` }),
        h('p', { class: 'ttm-lens-text', text }),
      ),
    );
    speak(`${WORDS.lens[v]}. ${text}`);
    const modal = new Modal(this.host, root, () => {
      if (v === 'mismatch' && fresh && !rumor) toast('A fact that does not match! Ring the bell for the Town Huddle when you are sure.', 'hint');
    });
  }

  // ── The Case Book ────────────────────────────────────────────────────────

  private openCaseBook(tab: 'facts' | 'sources' | 'people' | 'map' | 'nest'): void {
    if (this.mode !== 'play') return;
    this.setMode('busy');
    const content = h('div', { class: 'content ttm-book', role: 'tabpanel', tabindex: '0' });
    const tabs: Array<{ id: typeof tab; label: string }> = [
      { id: 'facts', label: 'Facts' },
      { id: 'sources', label: 'Papers' },
      { id: 'people', label: 'People' },
      { id: 'map', label: 'Map' },
      { id: 'nest', label: 'Nest' },
    ];
    const verdictChip = (v: Verdict) => h('span', { class: `ttm-v ttm-v-${v}`, text: WORDS.lens[v] });
    const render = (t: typeof tab) => {
      tabBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
      content.replaceChildren();
      if (t === 'facts') {
        if (!this.save.saved.length) content.append(h('p', { text: 'No facts yet. Talk to people on the street and tap Save this fact.' }));
        for (const f of this.save.saved) {
          const by = saidBy(HARLEM, this.setup, f);
          const results = sourcesAt(HARLEM, this.setup.level).filter((s) => checkKey(f, s.id) in this.save.checks);
          content.append(
            h(
              'div',
              { class: 'ttm-card' },
              h('p', { class: 'ttm-quote', text: `"${fact(HARLEM, f).text}"` }),
              by ? h('p', { class: 'ttm-by', text: `Told by ${person(HARLEM, by).name}, ${WHERE[by]}` }) : null,
              h('div', { class: 'ttm-results' }, ...results.map((s) => h('span', { class: 'ttm-result' }, `${s.name}: `, verdictChip(this.save.checks[checkKey(f, s.id)])))),
              h('button', { class: 'btn small primary', type: 'button', text: 'Check with the Truth Lens', onclick: () => this.pickSourceFor(f) }),
            ),
          );
        }
      } else if (t === 'sources') {
        if (!this.save.read.length) content.append(h('p', { text: 'No papers read yet. Walk up to a letter, poster or calendar and read it.' }));
        for (const id of this.save.read) {
          const src = source(HARLEM, id);
          content.append(
            h('div', { class: 'ttm-card' }, h('b', { text: src.name }), h('p', { class: 'ttm-by', text: `${src.place}. Made by: ${src.madeBy.replace(/\.$/, '')}. When: ${src.when.replace(/\.$/, '')}.` }), this.paper(id, true)),
          );
        }
      } else if (t === 'people') {
        content.append(h('p', { class: 'ttm-by', text: CAST_LINES.peopleTab }));
        for (const pp of peopleAt(HARLEM, this.setup.level)) {
          const talked = this.save.talked.includes(pp.id);
          const said = factsSaid(HARLEM, this.setup, pp.id).filter((f) => this.save.saved.includes(f));
          content.append(
            h(
              'div',
              { class: 'ttm-card' },
              h('b', { text: `${pp.name}, ${pp.role}` }),
              h('p', { class: 'ttm-by', text: talked ? `Met ${WHERE[pp.id]}.` : `Not met yet. Look ${WHERE[pp.id]}.` }),
              ...said.map((f) => h('p', { class: 'ttm-quote', text: `"${fact(HARLEM, f).text}"` })),
              said.length ? h('button', { class: 'btn small', type: 'button', text: 'Listen back', onclick: () => speak(said.map((f) => fact(HARLEM, f).text).join(' '), { force: true }) }) : null,
            ),
          );
        }
      } else if (t === 'map') content.append(this.mapView());
      else {
        content.append(h('p', { class: 'ttm-by', text: WORDS.nest.intro }));
        if (!this.save.nest.length) content.append(h('p', { text: WORDS.nest.empty }));
        for (const c of this.save.nest) content.append(h('div', { class: 'ttm-card ttm-nest-card' }, h('p', { text: fact(HARLEM, c).truth ?? '' })));
      }
    };
    const tabBtns = tabs.map((t) => h('button', { role: 'tab', type: 'button', 'data-tab': t.id, text: t.label, onclick: () => render(t.id) }));
    const root = h(
      'div',
      { class: 'panel modal ttm-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-book-title' },
      h('header', {}, h('h2', { id: 'ttm-book-title', text: CAST_LINES.caseBookTitle }), h('button', { class: 'btn small', type: 'button', text: 'Close (Esc)', 'data-autofocus': true, onclick: () => modal.close() })),
      h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Case Book' }, ...tabBtns),
      content,
    );
    // Re-draw when a lens check comes back, so new results show.
    const observer = new MutationObserver(() => {
      if (stackTop() === modal) render(tabBtns.find((b) => b.getAttribute('aria-selected') === 'true')?.dataset.tab as typeof tab);
    });
    render(tab);
    const modal = new Modal(this.host, root, () => {
      observer.disconnect();
      this.setMode('play');
    });
    observer.observe(this.host, { childList: true });
  }

  /** A map of the street from above: everyone met, every paper read, and where you are. */
  private mapView(): HTMLElement {
    const x = (v: number) => `${((v + 20) / 40) * 100}%`;
    const y = (v: number) => `${((v + 7) / 14) * 100}%`;
    const pin = (cls: string, px: number, pz: number, label: string) => h('span', { class: `ttm-pin ${cls}`, style: `left:${x(px)};top:${y(pz)}`, title: label }, h('i', { text: label }));
    const map = h('div', { class: 'ttm-map', role: 'img', 'aria-label': 'Map of the street' }, h('div', { class: 'ttm-map-road' }), h('span', { class: 'ttm-map-name ttm-n', text: 'School Hall, barbershop, bookshop' }), h('span', { class: 'ttm-map-name ttm-s', text: 'Library, newsstand, bakery' }));
    for (const id of this.lv.people) {
      const p = PLACES.people[id];
      const met = this.save.talked.includes(id);
      map.append(pin(met ? 'met' : 'unmet', p.x, p.z, met ? person(HARLEM, id).name.replace(/^(Mrs?\.|Miss|Mr\.) /, '') : '?'));
    }
    for (const id of this.lv.sources) {
      const p = PLACES.sources[id];
      const read = this.save.read.includes(id);
      map.append(pin(`paper${read ? ' read' : ''}${this.save.swapped.includes(id) ? ' swapped' : ''}`, p.x, p.z + (p.z > 0 ? 0.6 : -0.6), read ? source(HARLEM, id).name : 'Paper'));
    }
    const me = this.street?.playerPos;
    if (me) map.append(pin('you', me.x, me.z, 'You'));
    const unmet = this.lv.people.filter((id) => !this.save.talked.includes(id)).length;
    const unread = this.lv.sources.filter((id) => !this.save.read.includes(id)).length;
    return h('div', {}, map, h('p', { class: 'ttm-by', text: `People not met yet: ${unmet}. Papers not read yet: ${unread}.` }));
  }

  // ── Hints ────────────────────────────────────────────────────────────────

  hintText(): string {
    const s = this.save;
    const lv = this.lv;
    if (!s.saved.length) return WORDS.hint.talk;
    if (s.swapped.length) return WORDS.hint.swap;
    if (!s.read.length) return WORDS.hint.read;
    const checked = (f: string, src: string) => checkKey(f, src) in s.checks;
    if (lv.glow && glowing(HARLEM, this.setup, s.saved, checked).length && !Object.keys(s.checks).length) return WORDS.hint.glow;
    if (!Object.keys(s.checks).length) return WORDS.hint.check;
    const signedRed = Object.entries(s.checks).some(([k, v]) => v === 'mismatch' && !source(HARLEM, k.split('|')[1]).rumor);
    if (signedRed) return WORDS.hint.red;
    if (lv.repeaters && s.read.includes('rumor')) return WORDS.hint.rumor;
    if (lv.trap && s.saved.some((f) => fact(HARLEM, f).noSource)) {
      const grayOnly = s.saved.filter((f) => fact(HARLEM, f).noSource && Object.keys(s.checks).some((k) => k.startsWith(`${f}|`)));
      if (grayOnly.length) return WORDS.hint.gray;
    }
    const notMet = peopleAt(HARLEM, this.setup.level).find((p) => !s.talked.includes(p.id));
    if (notMet) return `${WORDS.hint.people(notMet.name)} ${WORDS.hint.more}`;
    if (s.read.length < lv.sources.length) return `${WORDS.hint.read} You have read ${s.read.length} of ${lv.sources.length}.`;
    const job = this.jobsHere().find((j) => !s.jobs[j.id]);
    if (job) return `${WORDS.hint.job(person(HARLEM, job.giver).name)} ${WORDS.hint.more}`;
    return WORDS.hint.more;
  }

  private async hint(): Promise<void> {
    if (this.mode !== 'play') return;
    this.setMode('busy');
    audio.hint();
    await this.talk.say(this.speakers[CAST_LINES.hintGiver], this.hintText());
    this.talk.end();
    this.setMode('play');
  }

  // ── The Town Huddle ──────────────────────────────────────────────────────

  private openHuddle(): void {
    if (this.mode !== 'play') return;
    if (!this.save.saved.length || !this.save.read.length) {
      toast('Save some facts and read some papers before you call the Town Huddle.', 'hint');
      return;
    }
    this.setMode('busy');
    const pick: { fact?: string; source?: string; person?: string } = {};
    const content = h('div', { class: 'content' });
    const steps = h('ol', { class: 'ttm-steps', 'aria-label': 'Town Huddle steps' });
    const root = h(
      'div',
      { class: 'panel modal ttm-modal ttm-huddle', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-huddle-title' },
      h('header', {}, h('h2', { id: 'ttm-huddle-title', text: 'Town Huddle' }), h('button', { class: 'btn small', type: 'button', text: 'Not yet (Esc)', onclick: () => modal.close() })),
      h('div', { class: 'content' }, h('p', { text: WORDS.huddle.open }), steps),
      content,
    );
    let submitted = false;
    const step = (n: number) => {
      steps.replaceChildren(
        ...[WORDS.huddle.stepFact, WORDS.huddle.stepSource, WORDS.huddle.stepPerson].map((t, i) => h('li', { class: i === n ? 'now' : i < n ? 'done' : '', text: t })),
      );
      content.replaceChildren();
      const list = h('div', { class: 'ttm-pick' });
      content.append(list);
      const choice = (label: string, sub: string | null, on: () => void, first: boolean) =>
        list.append(h('button', { class: 'btn ttm-choice', type: 'button', 'data-autofocus': first || undefined, onclick: on }, h('b', { text: label }), sub ? h('small', { text: sub }) : null));
      if (n === 0)
        this.save.saved.forEach((f, i) =>
          choice(`"${fact(HARLEM, f).text}"`, null, () => {
            pick.fact = f;
            step(1);
          }, i === 0),
        );
      if (n === 1)
        this.save.read.forEach((s, i) =>
          choice(source(HARLEM, s).name, source(HARLEM, s).place, () => {
            pick.source = s;
            step(2);
          }, i === 0),
        );
      if (n === 2)
        peopleAt(HARLEM, this.setup.level).forEach((p, i) =>
          choice(p.name, p.role, () => {
            pick.person = p.id;
            submitted = true;
            modal.close();
          }, i === 0),
        );
      (list.querySelector('button') as HTMLElement | null)?.focus();
    };
    step(0);
    const modal = new Modal(this.host, root, () => {
      if (submitted) void this.judge(pick as { fact: string; source: string; person: string });
      else this.setMode('play');
    });
  }

  private async judge(pick: { fact: string; source: string; person: string }): Promise<void> {
    this.save.huddleTries++;
    this.persist();
    const r = huddle(HARLEM, this.setup, pick, this.save.swapped);
    if (r.ok) {
      await this.solve();
      return;
    }
    audio.retry();
    const looker = this.speakers[CAST_LINES.huddle.sourceWho];
    if (r.why === 'fact-true') {
      const by = saidBy(HARLEM, this.setup, pick.fact);
      if (by) await this.talk.say(this.speakers[by], WORDS.huddle.factTrue(person(HARLEM, by).name, r.backer ? source(HARLEM, r.backer).name : undefined));
      if (fact(HARLEM, pick.fact).noSource) await this.talk.say(this.speakers[CAST_LINES.hintGiver], WORDS.huddle.noSource);
      else await this.say(CAST_LINES.huddle.factTrue);
    } else if (r.why === 'source-agrees') await this.talk.say(looker, WORDS.huddle.sourceAgrees);
    else if (r.why === 'source-silent') await this.talk.say(looker, WORDS.huddle.sourceSilent);
    else if (r.why === 'source-unsigned') await this.talk.say(looker, WORDS.huddle.sourceUnsigned);
    else if (r.why === 'source-swapped') await this.talk.say(looker, WORDS.huddle.sourceSwapped);
    else await this.talk.say(this.speakers[pick.person], WORDS.huddle.wrongPerson(person(HARLEM, pick.person).name));
    await this.say(CAST_LINES.huddle.tryAgain);
    this.talk.end();
    this.setMode('play');
  }

  private async solve(): Promise<void> {
    const changed = fact(HARLEM, this.setup.change);
    audio.levelUp();
    const proof = source(HARLEM, proofs(HARLEM, changed.id, this.setup.level)[0]).name;
    await this.talk.say(this.speakers[CAST_LINES.solve.caseWho], CAST_LINES.solve.caseText(changed.text, proof));
    this.talk.end();
    this.street?.revealGlint(this.setup.glint);
    await wait(settings.reducedMotion ? 200 : 900);
    await this.talk.say(this.speakers.glint, WORDS.glint);
    await this.talk.say(this.speakers[CAST_LINES.solve.truthWho], CAST_LINES.solve.truthText(changed.truth ?? ''));
    this.talk.end();
    this.street?.glintFliesHome();
    // Any paper Glint swapped goes back to the true words.
    this.save.swapped = [];
    this.refreshStreet();
    const changedChecks = sourcesAt(HARLEM, this.setup.level).filter((s) => !s.rumor && checkKey(changed.id, s.id) in this.save.checks).length;
    const stars = starsFor({ huddleTries: this.save.huddleTries, changedChecks });
    const before = levelsSolved(this.save);
    this.save.solved = true;
    this.save.stars = stars;
    this.save.bestStars = Math.max(this.save.bestStars, stars);
    this.save.casesSolved++;
    const key = String(this.setup.level);
    this.save.levelStars[key] = Math.max(this.save.levelStars[key] ?? 0, stars);
    const newTruth = !this.save.nest.includes(changed.id);
    if (newTruth) this.save.nest.push(changed.id);
    this.persist();
    audio.play('solved');
    window.parent?.postMessage({ type: 'game-complete', score: stars }, '*');
    await this.goHome();
    this.setMode('done');
    const rankUp = rankFor(levelsSolved(this.save)) !== rankFor(before) ? rankFor(levelsSolved(this.save)) : null;
    this.endCard(stars, changed.text, changed.truth ?? '', changedChecks, rankUp, newTruth);
  }

  /** Back on campus: the board in the hall is right again. */
  private async goHome(): Promise<void> {
    const card = h('div', { class: 'ttm-scene-card', role: 'status' }, h('b', { text: 'Back on campus' }), h('span', { text: 'The Academy, today' }));
    this.host.append(card);
    for (const l of CAST_LINES.home) await this.say(l);
    this.talk.end();
    card.remove();
  }

  private endCard(stars: number, changed: string, truth: string, changedChecks: number, rankUp: string | null, newTruth: boolean): void {
    const star = (on: boolean, label: string) => h('li', { class: on ? 'on' : '' }, h('span', { class: 'ttm-star', 'aria-hidden': 'true' }), label);
    const nextLevel = HARLEM.levels.find((l) => l.n === this.setup.level + 1);
    const root = h(
      'div',
      { class: 'panel modal ttm-modal ttm-end', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-end-title' },
      h('header', {}, h('h2', { id: 'ttm-end-title', text: WORDS.end.title })),
      h(
        'div',
        { class: 'content' },
        h('p', { class: 'ttm-stars-line', text: `${stars} of 3 stars` }),
        h(
          'ul',
          { class: 'ttm-stars' },
          star(true, 'Solved the case'),
          star(this.save.huddleTries <= 1, 'First try at the Town Huddle'),
          star(changedChecks >= 2, 'Double-checked: tested the changed fact against two papers'),
        ),
        rankUp ? h('p', { class: 'ttm-rank', text: `New detective rank: ${rankUp}!` }) : null,
        h('h3', { text: 'The changed fact' }),
        h('p', { class: 'ttm-quote ttm-strike', text: `"${changed}"` }),
        h('h3', { text: 'What is true' }),
        h('p', { text: truth }),
        newTruth ? h('p', { class: 'ttm-by', text: `This true fact is in Glint's nest now (${this.save.nest.length} of ${HARLEM.changes.length}).` }) : null,
        h('h3', { text: 'Talk about it' }),
        h('ul', {}, ...WORDS.end.questions.map((q) => h('li', { text: q }))),
        h(
          'div',
          { class: 'ttm-row' },
          h('button', { class: 'btn primary', type: 'button', 'data-autofocus': true, text: 'Read the true story', onclick: () => this.openStory() }),
          nextLevel ? h('button', { class: 'btn', type: 'button', text: `Play ${nextLevel.name.split(':')[0].toLowerCase()}`, onclick: () => ((next = 'next'), modal.close()) }) : null,
          h('button', { class: 'btn', type: 'button', text: 'Play this level again', onclick: () => ((next = 'again'), modal.close()) }),
          h('button', { class: 'btn', type: 'button', text: 'Back to the title', onclick: () => ((next = 'title'), modal.close()) }),
        ),
      ),
    );
    let next: 'again' | 'next' | 'title' = 'title';
    const modal = new Modal(
      this.host,
      root,
      () => {
        if (next === 'again') void this.begin(true, this.setup.level);
        else if (next === 'next' && nextLevel) void this.begin(true, nextLevel.n);
        else this.showTitleScreen();
      },
      { escapeCloses: false, closeOnBackdrop: false },
    );
  }

  /** The true-story pages, one at a time, like the last pages of a book. */
  private openStory(): void {
    let page = 0;
    const body = h('div', { class: 'ttm-story' });
    const count = h('span', { class: 'ttm-by' });
    const prev = h('button', { class: 'btn', type: 'button', text: 'Back', onclick: () => go(page - 1) });
    const nextBtn = h('button', { class: 'btn primary', type: 'button', text: 'Next', onclick: () => (page < TRUE_STORY.length - 1 ? go(page + 1) : modal.close()) });
    const root = h(
      'div',
      { class: 'panel modal ttm-modal ttm-story-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-story-title' },
      h('header', {}, h('h2', { id: 'ttm-story-title', text: 'The true story' }), h('button', { class: 'btn small', type: 'button', text: 'Close (Esc)', onclick: () => modal.close() })),
      h(
        'div',
        { class: 'content' },
        body,
        h(
          'div',
          { class: 'ttm-row' },
          prev,
          nextBtn,
          h('button', { class: 'btn', type: 'button', text: 'Read it aloud', onclick: () => speak([TRUE_STORY[page].title, ...TRUE_STORY[page].lines].join('. '), { force: true }) }),
          count,
        ),
      ),
    );
    const go = (n: number) => {
      page = Math.max(0, Math.min(TRUE_STORY.length - 1, n));
      const p = TRUE_STORY[page];
      body.replaceChildren(h('h3', { text: p.title }), ...p.lines.map((l) => h('p', { text: l })));
      prev.disabled = page === 0;
      nextBtn.textContent = page === TRUE_STORY.length - 1 ? 'Done' : 'Next';
      count.textContent = `Page ${page + 1} of ${TRUE_STORY.length}`;
      nextBtn.focus();
    };
    const modal = new Modal(this.host, root);
    go(0);
  }

  dispose(): void {
    window.clearInterval(this.ticker);
    this.street?.dispose();
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((r) => window.setTimeout(r, ms));
}
