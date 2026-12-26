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
import { check, fact, factsSaid, huddle, makeSetup, person, saidBy, source, starsFor, type Setup, type Verdict } from './case';
import { HARLEM, LINES, sighting, WORDS } from './content';
import { GROWNUPS } from './guide';
import { figure, imani, kenji, magpie, PEOPLE_LOOKS, spark, tobi } from './models';
import { SOLVED_SONG, STREET_SONG } from './music';
import { newPlay, store, type CaseSave } from './save';
import { Street, type Spot } from './scene';

/**
 * Time Thief Mystery, the Harlem test slice: the title, the campus opening,
 * the snowy street with five people and five sources, the Case Book and the
 * Truth Lens, the Town Huddle, Glint's reveal, the true-story page, saving
 * and the grown-ups page.
 */

type Mode = 'title' | 'play' | 'busy' | 'done';
type SpeakerId = 'tobi' | 'imani' | 'kenji' | 'spark' | 'glint' | 'banks' | 'whitfield' | 'ortiz' | 'pearl' | 'silas';

const WHERE: Record<string, string> = {
  banks: 'by the School Hall',
  whitfield: 'at the barbershop',
  ortiz: 'by the library',
  pearl: 'by the newsstand',
  silas: 'by the bookshop',
};

declare global {
  interface Window {
    __ttmGame?: {
      mode: Mode;
      save: CaseSave;
      ready: boolean;
      /** Walk next to a person or source and act on it, as a tap would. */
      visit(id: string): void;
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
  private readonly speakers: Record<SpeakerId, Speaker>;
  private actBtn!: HTMLButtonElement;
  private countEl!: HTMLElement;
  private titleEl: HTMLElement | null = null;

  constructor(private readonly host: HTMLElement) {
    applySettingsToDocument();
    setReadAloudDefault(true);
    this.save = store.load();
    this.setup = { glint: this.save.glint, change: this.save.change };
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
    const adult = (id: string) => pic(id, () => figure(PEOPLE_LOOKS[id]).group, 1.14, 2.1);
    const p = (id: string) => person(HARLEM, id);
    this.speakers = {
      tobi: who('Tobi', 'The Asker', pic('tobi', () => tobi().group, 0.98, 1.8), 200),
      imani: who('Imani', 'The Looker', pic('imani', () => imani().group, 0.92, 1.7), 300),
      kenji: who('Kenji', 'The Listener', pic('kenji', () => kenji().group, 0.86, 1.6), 330),
      spark: who('S.P.A.R.K.', 'Spark Bot', pic('spark', () => spark(), 0.3, 1.3), 520),
      glint: who('Glint', 'Rift magpie', pic('glint', () => magpie().group, 0.45, 1.4), 600),
      banks: who(p('banks').name, p('banks').role, adult('banks'), 230),
      whitfield: who(p('whitfield').name, p('whitfield').role, adult('whitfield'), 150),
      ortiz: who(p('ortiz').name, p('ortiz').role, adult('ortiz'), 180),
      pearl: who(p('pearl').name, p('pearl').role, adult('pearl'), 250),
      silas: who(p('silas').name, p('silas').role, adult('silas'), 160),
    };
    audio.addSong('street', STREET_SONG);
    audio.addSong('solved', SOLVED_SONG);
    mountToasts(host);
    window.addEventListener('keydown', (e) => this.onKey(e));
  }

  start(): void {
    this.street = new Street(this.stage, {
      arrive: (spot) => void this.act(spot),
      focus: (spot) => this.showFocus(spot),
      chip: (spot) => this.chip(spot),
    });
    this.buildHud();
    this.showTitleScreen();
    window.__ttmGame = {
      mode: this.mode,
      save: this.save,
      ready: true,
      street: this.street,
      visit: (id: string) => {
        const spot = this.street?.spots.find((s) => s.id === id);
        if (!spot || !this.street) return;
        this.street.jumpTo(spot);
        void this.act(spot);
      },
    };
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
    if (window.__ttmGame) window.__ttmGame.save = this.save;
    this.refreshCount();
  }

  // ── Title and opening ────────────────────────────────────────────────────

  private showTitleScreen(): void {
    this.titleEl?.remove();
    this.setMode('title');
    this.ui.classList.add('hide');
    audio.play('title');
    const hasSave = store.exists() && !!this.save.change && !this.save.solved;
    this.titleEl = showTitle(this.host, {
      title: WORDS.title,
      subtitle: WORDS.subtitle,
      intro: WORDS.intro,
      hasSave,
      continueGame: () => this.begin(false),
      newGame: () => this.begin(true),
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

  private wasReset = false;

  private resetSave(): void {
    this.save = store.reset();
    this.setup = { glint: '', change: '' };
    this.wasReset = true;
    toast('Progress erased.');
  }

  private async begin(fresh: boolean): Promise<void> {
    audio.unlock();
    this.titleEl?.remove();
    this.titleEl = null;
    if (fresh || !this.save.change || this.save.solved) {
      const firstPlay = this.save.plays === 0;
      this.save = newPlay(this.save, Math.floor(Math.random() * 1e9));
      this.setup = makeSetup(HARLEM, this.save.seed, firstPlay);
      this.save.glint = this.setup.glint;
      this.save.change = this.setup.change;
      this.save.plays++;
      this.persist();
      this.resetStreet();
    } else this.setup = { glint: this.save.glint, change: this.save.change };
    this.ui.classList.remove('hide');
    this.refreshCount();
    audio.play('street');
    this.setMode('busy');
    if (!this.save.openingSeen) {
      await this.opening();
      this.save.openingSeen = true;
      this.persist();
    } else await this.talk.say(this.speakers.spark, 'Welcome back, detectives. Someone on this street is not who they seem.');
    this.talk.end();
    this.setMode('play');
  }

  /** A new play: everyone back on the street. */
  private resetStreet(): void {
    if (!this.street) return;
    for (const f of this.street.figures.values()) f.group.visible = true;
  }

  private async opening(): Promise<void> {
    const card = h('div', { class: 'ttm-scene-card', role: 'status' }, h('b', { text: 'On campus' }), h('span', { text: 'The Academy, today' }));
    this.host.append(card);
    for (const l of WORDS.campus) await this.talk.say(this.speakers[l.who as SpeakerId], l.text);
    card.querySelector('b')!.textContent = 'Through the rift';
    card.querySelector('span')!.textContent = WORDS.date;
    audio.levelUp();
    for (const l of WORDS.arrive) await this.talk.say(this.speakers[l.who as SpeakerId], l.text);
    card.remove();
  }

  // ── The HUD ──────────────────────────────────────────────────────────────

  private buildHud(): void {
    this.countEl = h('div', { class: 'ttm-count' });
    const date = h('div', { class: 'ttm-panel ttm-date' }, h('b', { text: 'Harlem, 1926' }), h('span', { text: 'Monday, February 8' }), this.countEl);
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

  private refreshCount(): void {
    if (!this.countEl) return;
    this.countEl.textContent = `${this.save.saved.length} facts saved · ${this.save.read.length} of ${HARLEM.sources.length} sources read`;
  }

  private spotName(spot: Spot): string {
    return spot.kind === 'person' ? person(HARLEM, spot.id).name : source(HARLEM, spot.id).name;
  }

  private showFocus(spot: Spot | null): void {
    if (!this.actBtn) return;
    if (!spot || this.mode !== 'play') {
      this.actBtn.hidden = true;
      return;
    }
    this.actBtn.hidden = false;
    this.actBtn.textContent = spot.kind === 'person' ? `Talk to ${this.spotName(spot)} (Space)` : `Read the ${this.spotName(spot).replace(/^The /, '')} (Space)`;
  }

  private chip(spot: Spot): { text: string; fresh: boolean } {
    if (spot.kind === 'person') return { text: person(HARLEM, spot.id).name, fresh: !this.save.talked.includes(spot.id) };
    return { text: this.save.read.includes(spot.id) ? source(HARLEM, spot.id).name : 'Read me', fresh: !this.save.read.includes(spot.id) };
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
    else if (k === 'h') this.openHuddle();
    else if (k === '?' || k === '/') void this.hint();
    else if (k === 'o') this.openSettingsPanel();
  }

  private openSettingsPanel(): void {
    this.setMode('busy');
    openSettings(this.host, { grownups: () => this.openGrownupsPage(), resetSave: () => this.resetSave() }, () => {
      if (this.wasReset) {
        this.wasReset = false;
        this.resetStreet();
        this.showTitleScreen();
      } else this.setMode('play');
    });
  }

  private openGrownupsPage(): void {
    openGrownups(this.host, GROWNUPS, () =>
      h(
        'div',
        {},
        h('p', { text: `Cases solved: ${this.save.casesSolved}. Best stars: ${this.save.bestStars} of 3.` }),
        h('p', { text: `This case so far: ${this.save.saved.length} facts saved, ${this.save.read.length} sources read, ${Object.keys(this.save.checks).length} Truth Lens checks, ${this.save.huddleTries} Town Huddle tries.` }),
      ),
    );
  }

  // ── Talking and reading ──────────────────────────────────────────────────

  private async act(spot: Spot): Promise<void> {
    if (this.mode !== 'play') return;
    this.setMode('busy');
    try {
      if (spot.kind === 'person') await this.talkTo(spot.id);
      else {
        this.talk.end();
        await this.readSource(spot.id);
      }
    } finally {
      this.talk.end();
      if ((this.mode as Mode) === 'busy') this.setMode('play');
    }
  }

  private async talkTo(id: string): Promise<void> {
    const who = this.speakers[id as SpeakerId];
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
      }
    }
    if (id === 'whitfield') await this.talk.say(who, sighting(person(HARLEM, this.setup.glint).coatWord));
    if (first && lines.after) await this.talk.say(who, lines.after);
    if (first) {
      this.save.talked.push(id);
      this.persist();
    }
  }

  private readSource(id: string): Promise<void> {
    const s = source(HARLEM, id);
    if (!this.save.read.includes(id)) {
      this.save.read.push(id);
      audio.open();
      this.persist();
    }
    return new Promise((resolve) => {
      const paper = h('div', { class: `ttm-paper ttm-paper-${id}` }, ...s.lines.map((l) => h('p', { text: l })));
      const tag = h(
        'dl',
        { class: 'ttm-tag' },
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
        h('div', { class: 'content' }, h('p', { class: 'ttm-place', text: s.place }), paper, tag, actions),
      );
      const facts = this.save.saved;
      actions.append(
        h('button', {
          class: 'btn primary',
          type: 'button',
          'data-autofocus': true,
          text: facts.length ? 'Check a fact with the Truth Lens' : 'Save some facts first, then check them here',
          disabled: !facts.length,
          onclick: () => this.pickFactFor(id, modal),
        }),
        h('button', { class: 'btn', type: 'button', text: 'Read it aloud', onclick: () => speak(s.lines.join(' '), { force: true }) }),
      );
      const modal = new Modal(this.host, root, () => resolve());
    });
  }

  // ── The Truth Lens ───────────────────────────────────────────────────────

  private pickFactFor(sourceId: string, parent: Modal): void {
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
            this.lens(f, sourceId, parent);
          },
        }),
      );
    const modal = new Modal(this.host, root);
  }

  private pickSourceFor(factId: string, parent: Modal): void {
    const list = h('div', { class: 'ttm-pick' });
    const root = h(
      'div',
      { class: 'panel modal ttm-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-pick-title' },
      h('header', {}, h('h2', { id: 'ttm-pick-title', text: 'Check it against which source?' }), h('button', { class: 'btn small', type: 'button', text: 'Back (Esc)', onclick: () => modal.close() })),
      h('div', { class: 'content' }, h('p', { class: 'ttm-quote', text: `"${fact(HARLEM, factId).text}"` }), list),
    );
    if (!this.save.read.length) list.append(h('p', { text: 'Read a source first: walk up to a paper on the street and read it.' }));
    for (const s of this.save.read) {
      const says = check(HARLEM, factId, s) !== 'silent';
      list.append(
        h(
          'button',
          {
            class: `btn ttm-choice${says ? ' ttm-glow' : ''}`,
            type: 'button',
            onclick: () => {
              modal.close();
              this.lens(factId, s, parent);
            },
          },
          h('b', { text: source(HARLEM, s).name }),
          h('small', { text: says ? 'This source talks about the same thing' : source(HARLEM, s).place }),
        ),
      );
    }
    const modal = new Modal(this.host, root);
  }

  private lens(factId: string, sourceId: string, parent?: Modal): void {
    const v: Verdict = check(HARLEM, factId, sourceId);
    const fresh = !(checkKey(factId, sourceId) in this.save.checks);
    this.save.checks[checkKey(factId, sourceId)] = v;
    this.persist();
    if (v === 'mismatch') audio.levelUp();
    else if (v === 'match') audio.correct();
    else audio.click();
    const text = { match: WORDS.lens.matchText, mismatch: WORDS.lens.mismatchText, silent: WORDS.lens.silentText }[v];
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
      if (v === 'mismatch' && fresh) toast('A fact that does not match! Ring the bell for the Town Huddle when you are sure.', 'hint');
    });
    void parent;
  }

  // ── The Case Book ────────────────────────────────────────────────────────

  private openCaseBook(tab: 'facts' | 'sources' | 'people'): void {
    if (this.mode !== 'play') return;
    this.setMode('busy');
    const content = h('div', { class: 'content ttm-book', role: 'tabpanel', tabindex: '0' });
    const tabs: Array<{ id: typeof tab; label: string }> = [
      { id: 'facts', label: 'Facts' },
      { id: 'sources', label: 'Sources' },
      { id: 'people', label: 'People' },
    ];
    const verdictChip = (v: Verdict) => h('span', { class: `ttm-v ttm-v-${v}`, text: WORDS.lens[v] });
    const render = (t: typeof tab) => {
      tabBtns.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === t)));
      content.replaceChildren();
      if (t === 'facts') {
        if (!this.save.saved.length) content.append(h('p', { text: 'No facts yet. Talk to people on the street and tap Save this fact.' }));
        for (const f of this.save.saved) {
          const by = saidBy(HARLEM, this.setup, f)!;
          const results = HARLEM.sources.filter((s) => checkKey(f, s.id) in this.save.checks);
          content.append(
            h(
              'div',
              { class: 'ttm-card' },
              h('p', { class: 'ttm-quote', text: `"${fact(HARLEM, f).text}"` }),
              h('p', { class: 'ttm-by', text: `Told by ${person(HARLEM, by).name}, ${WHERE[by]}` }),
              h('div', { class: 'ttm-results' }, ...results.map((s) => h('span', { class: 'ttm-result' }, `${s.name}: `, verdictChip(this.save.checks[checkKey(f, s.id)])))),
              h('button', { class: 'btn small primary', type: 'button', text: 'Check with the Truth Lens', onclick: () => this.pickSourceFor(f, modal) }),
            ),
          );
        }
      } else if (t === 'sources') {
        if (!this.save.read.length) content.append(h('p', { text: 'No sources read yet. Look for papers on the street marked Read me.' }));
        for (const s of this.save.read) {
          const src = source(HARLEM, s);
          content.append(
            h(
              'div',
              { class: 'ttm-card' },
              h('b', { text: src.name }),
              h('p', { class: 'ttm-by', text: `${src.place}. Made by ${src.madeBy}, ${src.when}.` }),
              h('div', { class: 'ttm-paper ttm-paper-small' }, ...src.lines.map((l) => h('p', { text: l }))),
            ),
          );
        }
      } else {
        content.append(h('p', { class: 'ttm-by', text: "Kenji's headphones: everything people have told you, to listen back to." }));
        for (const pp of HARLEM.people) {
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
      }
    };
    const tabBtns = tabs.map((t) => h('button', { role: 'tab', type: 'button', 'data-tab': t.id, text: t.label, onclick: () => render(t.id) }));
    const root = h(
      'div',
      { class: 'panel modal ttm-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ttm-book-title' },
      h('header', {}, h('h2', { id: 'ttm-book-title', text: "Tobi's Case Book" }), h('button', { class: 'btn small', type: 'button', text: 'Close (Esc)', 'data-autofocus': true, onclick: () => modal.close() })),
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

  // ── Hints ────────────────────────────────────────────────────────────────

  private hintText(): string {
    const s = this.save;
    if (!s.saved.length) return WORDS.hint.talk;
    if (!s.read.length) return WORDS.hint.read;
    if (!Object.keys(s.checks).length) return WORDS.hint.check;
    if (Object.values(s.checks).includes('mismatch')) return WORDS.hint.red;
    const notMet = HARLEM.people.find((p) => !s.talked.includes(p.id));
    if (notMet) return `${WORDS.hint.people(notMet.name)} ${WORDS.hint.more}`;
    if (s.read.length < HARLEM.sources.length) return `${WORDS.hint.read} You have read ${s.read.length} of ${HARLEM.sources.length}.`;
    return WORDS.hint.more;
  }

  private async hint(): Promise<void> {
    if (this.mode !== 'play') return;
    this.setMode('busy');
    audio.hint();
    await this.talk.say(this.speakers.spark, this.hintText());
    this.talk.end();
    this.setMode('play');
  }

  // ── The Town Huddle ──────────────────────────────────────────────────────

  private openHuddle(): void {
    if (this.mode !== 'play') return;
    if (!this.save.saved.length || !this.save.read.length) {
      toast('Save some facts and read some sources before you call the Town Huddle.', 'hint');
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
        HARLEM.people.forEach((p, i) =>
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
    const r = huddle(HARLEM, this.setup, pick);
    if (r.ok) {
      await this.solve();
      return;
    }
    audio.retry();
    if (r.why === 'fact-true') {
      const by = saidBy(HARLEM, this.setup, pick.fact)!;
      await this.talk.say(this.speakers[by as SpeakerId], WORDS.huddle.factTrue(person(HARLEM, by).name, r.backer ? source(HARLEM, r.backer).name : undefined));
      await this.talk.say(this.speakers.spark, 'That fact checks out. Look for a fact that does not match a source. A red Truth Lens result is the clue.');
    } else if (r.why === 'source-agrees') await this.talk.say(this.speakers.imani, WORDS.huddle.sourceAgrees);
    else if (r.why === 'source-silent') await this.talk.say(this.speakers.imani, WORDS.huddle.sourceSilent);
    else await this.talk.say(this.speakers[pick.person as SpeakerId], WORDS.huddle.wrongPerson(person(HARLEM, pick.person).name));
    await this.talk.say(this.speakers.tobi, "Don't guess. Read the clues. We can call the Huddle again when we're ready.");
    this.talk.end();
    this.setMode('play');
  }

  private async solve(): Promise<void> {
    const changed = fact(HARLEM, this.setup.change);
    audio.levelUp();
    await this.talk.say(this.speakers.tobi, `It was this fact: "${changed.text}" The ${source(HARLEM, HARLEM.sources.find((s) => check(HARLEM, changed.id, s.id) === 'mismatch')!.id).name} proves it.`);
    this.talk.end();
    this.street?.revealGlint(this.setup.glint);
    await wait(settings.reducedMotion ? 200 : 900);
    await this.talk.say(this.speakers.glint, WORDS.glint);
    await this.talk.say(this.speakers.spark, `The true fact: ${changed.truth}`);
    this.talk.end();
    this.street?.glintFliesHome();
    const changedChecks = HARLEM.sources.filter((s) => checkKey(changed.id, s.id) in this.save.checks).length;
    const stars = starsFor({ huddleTries: this.save.huddleTries, changedChecks });
    this.save.solved = true;
    this.save.stars = stars;
    this.save.bestStars = Math.max(this.save.bestStars, stars);
    this.save.casesSolved++;
    this.persist();
    audio.play('solved');
    window.parent?.postMessage({ type: 'game-complete', score: stars }, '*');
    this.setMode('done');
    this.endCard(stars, changed.text, changed.truth ?? '', changedChecks);
  }

  private endCard(stars: number, changed: string, truth: string, changedChecks: number): void {
    const star = (on: boolean, label: string) => h('li', { class: on ? 'on' : '' }, h('span', { class: 'ttm-star', 'aria-hidden': 'true' }), label);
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
          star(changedChecks >= 2, 'Double-checked: tested the changed fact against two sources'),
        ),
        h('h3', { text: 'The changed fact' }),
        h('p', { class: 'ttm-quote ttm-strike', text: `"${changed}"` }),
        h('h3', { text: 'What is true' }),
        h('p', { text: truth }),
        h('h3', { text: 'The true story' }),
        ...WORDS.end.trueStory.map((t) => h('p', { text: t })),
        h('h3', { text: 'Talk about it' }),
        h('ul', {}, ...WORDS.end.questions.map((q) => h('li', { text: q }))),
        h(
          'div',
          { class: 'ttm-row' },
          h('button', { class: 'btn primary', type: 'button', 'data-autofocus': true, text: 'Play again with a new changed fact', onclick: () => ((next = 'again'), modal.close()) }),
          h('button', { class: 'btn', type: 'button', text: 'Back to the title', onclick: () => ((next = 'title'), modal.close()) }),
        ),
      ),
    );
    let next: 'again' | 'title' = 'title';
    const modal = new Modal(
      this.host,
      root,
      () => {
        if (next === 'again') void this.begin(true);
        else this.showTitleScreen();
      },
      { escapeCloses: false, closeOnBackdrop: false },
    );
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((r) => window.setTimeout(r, ms));
}
