import type { LegendId } from './cards';
import { card } from './duel';
import { cardElement, legendPortrait } from './menus';
import { LEGENDS, legend } from './roster';
import {
  answerLibrary,
  canRefine,
  canRemove,
  canUnlock,
  choices,
  endRun,
  enter,
  finishMatch,
  HALLS,
  loadSave,
  matchSetup,
  MENTOR_CARD,
  MIN_DECK,
  moveOn,
  newRun,
  ROOM_NAMES,
  type MatchSetup,
  type Room,
  type RunState,
  type SaveData,
  takeReward,
  UNLOCK_COST,
  unlock,
  workshop,
  writeSave,
} from './run';
import type { BrawlMatch } from './stage';

/**
 * The run screens: picking a Legend for a run, the hall map, rewards, the
 * Workshop, the Library, Rest stops, the end of a run and the unlocks. They
 * draw into the match's overlay panel and hand each match room to the
 * match screen. The run saves after every step.
 */

function el(tag: string, cls: string, html = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}

function button(label: string, onClick: () => void, cls = ''): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  if (cls) b.className = cls;
  b.addEventListener('click', onClick);
  return b;
}

const ROOM_ICON: Record<Room['kind'], string> = {
  match: '<path d="M8 30 L24 14 M24 30 L8 14" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  rival: '<path d="M16 4 L20 13 L30 14 L22 21 L25 31 L16 25 L7 31 L10 21 L2 14 L12 13 Z" fill="currentColor"/>',
  workshop: '<path d="M6 26 L18 14 M14 8 a6 6 0 1 0 10 10 l-4 -4 l2 -4 l-4 -4 z" stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  library: '<path d="M4 8 Q16 4 16 10 Q16 4 28 8 L28 28 Q16 24 16 30 Q16 24 4 28 Z" stroke="currentColor" stroke-width="3" fill="none" stroke-linejoin="round"/>',
  rest: '<path d="M6 22 Q16 8 26 22 Z M16 22 L16 30 M10 30 L22 30" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
};

function roomIcon(kind: Room['kind']): string {
  return `<svg class="bib-room-icon" viewBox="0 0 32 34" aria-hidden="true">${ROOM_ICON[kind]}</svg>`;
}

function roomLabel(r: Room): string {
  return r.foe ? `${ROOM_NAMES[r.kind]}: ${legend(r.foe).short}` : ROOM_NAMES[r.kind];
}

const ROOM_HINT: Record<Room['kind'], string> = {
  match: 'Win to pick a new card.',
  rival: 'The hall’s toughest Legend. Win to go on.',
  workshop: 'Refine a card, or take one out.',
  library: 'A history question. Right answers win a rare card.',
  rest: 'Get back some Resolve.',
};

/** How a match room is played: the real match screen, or (in tests) something quicker. */
export type MatchRunner = (setup: MatchSetup, done: (won: boolean, hp: number) => void) => void;

export class RunScreens {
  data: SaveData;
  private runner: MatchRunner;

  constructor(
    private match: BrawlMatch,
    opts: { store?: Storage | null; runner?: MatchRunner; seed?: () => number } = {},
  ) {
    this.store = opts.store === undefined ? (globalThis.localStorage ?? null) : opts.store;
    this.data = loadSave(this.store);
    this.seed = opts.seed ?? (() => Date.now() % 1000003);
    this.runner =
      opts.runner ??
      ((setup, done) =>
        this.match.startRunMatch(setup.you, setup.foe, { deck: setup.deck, hp: setup.hp, maxHp: setup.maxHp, foeHp: setup.foeHp, foePower: setup.foePower, rival: setup.rival, done }));
    this.hook();
  }

  private store: Storage | null;
  private seed: () => number;

  /** Give the title card its run buttons. */
  private hook(): void {
    this.match.runMenu = {
      start: () => this.showPick(),
      ...(this.data.run && !this.data.run.over ? { resume: () => this.resume() } : {}),
    };
  }

  private save(): void {
    if (this.data.run?.over) endRun(this.data.run, this.data.meta);
    writeSave(this.data, this.store);
    this.hook();
  }

  private get run(): RunState {
    if (!this.data.run) throw new Error('No run');
    return this.data.run;
  }

  /** Pick up a saved run where it stopped. */
  resume(): void {
    this.next();
  }

  // ---- picking a Legend ------------------------------------------------------

  showPick(): void {
    const meta = this.data.meta;
    const panel = el('div', 'bib-panel bib-select bib-run-pick');
    panel.append(
      el('h2', '', 'Start a run'),
      el(
        'p',
        'bib-select-sub',
        `Three halls, two friendly matches and a rival in each. Your deck and your Resolve carry from room to room. Idea Points: <b>${meta.ideaPoints}</b>.`,
      ),
    );
    const grid = el('div', 'bib-tiles');
    for (const l of LEGENDS) {
      const open = meta.unlocked.includes(l.id);
      const tile = el('div', `bib-tile${open ? '' : ' locked'}`);
      tile.style.setProperty('--legend', l.glow);
      const pick = button('', () => (open ? this.begin(l.id) : undefined), 'bib-tile-pick');
      pick.dataset.legend = l.id;
      pick.disabled = !open;
      pick.setAttribute('aria-label', open ? `Start a run as ${l.name}. ${l.style}` : `${l.name} is locked. Unlock for ${UNLOCK_COST[l.id]} Idea Points.`);
      pick.append(legendPortrait(l.id), el('span', 'bib-tile-name', l.name), el('span', 'bib-tile-years', l.years), el('span', 'bib-tile-style', open ? l.style : `Locked: ${UNLOCK_COST[l.id]} Idea Points`));
      tile.append(pick);
      if (!open) {
        const u = button(`Unlock (${UNLOCK_COST[l.id]})`, () => {
          unlock(meta, l.id);
          this.save();
          this.showPick();
        }, 'bib-tile-nb');
        u.dataset.unlock = l.id;
        u.disabled = !canUnlock(meta, l.id);
        tile.append(u);
      }
      grid.append(tile);
    }
    panel.append(grid);
    if (this.data.run && !this.data.run.over) panel.append(el('p', 'bib-nb-note', `Starting a new run ends your run as ${legend(this.data.run.legend).short}.`));
    const row = el('div', 'bib-buttons');
    row.append(button('Back', () => this.match.showIntro(), 'alt'));
    panel.append(row);
    this.match.showPanel(panel);
  }

  begin(id: LegendId): void {
    this.data.run = newRun(id, this.seed());
    this.save();
    this.next();
  }

  // ---- the flow --------------------------------------------------------------

  /** Show whatever the run is waiting on. */
  next(): void {
    const s = this.run;
    if (s.over) return this.showEnd();
    const p = s.pending;
    if (p?.kind === 'reward') return this.showReward();
    if (p?.kind === 'workshop') return this.showWorkshop();
    if (p?.kind === 'library') return this.showLibrary();
    if (p?.kind === 'libraryResult') return this.showLibraryResult();
    if (p?.kind === 'restResult') return this.showRest();
    if (s.room?.foe) return this.playMatch();
    this.showMap();
  }

  private status(): HTMLElement {
    const s = this.run;
    const l = legend(s.legend);
    const bar = el('div', 'bib-run-status');
    bar.style.setProperty('--legend', l.glow);
    bar.innerHTML = `<span class="bib-run-who">${l.name}</span>
      <span class="bib-run-hp"><span class="bib-run-fill" style="width:${(100 * s.hp) / s.maxHp}%"></span><b>${s.hp} / ${s.maxHp} Resolve</b></span>
      <span>Deck: <b>${s.deck.length}</b></span><span>Idea Points this run: <b>${s.points}</b></span>`;
    return bar;
  }

  showMap(): void {
    const s = this.run;
    const panel = el('div', 'bib-panel bib-map');
    panel.append(el('h2', '', `${HALLS[s.hall]} (${s.hall + 1} of ${HALLS.length})`), this.status());
    const halls = el('div', 'bib-halls');
    s.halls.forEach((rows, h) => {
      const col = el('div', `bib-hall${h === s.hall ? ' now' : h < s.hall ? ' done' : ''}`);
      col.append(el('h3', '', HALLS[h]));
      rows.forEach((rooms, r) => {
        const line = el('div', 'bib-hall-row');
        const taken = s.path[h]?.[r];
        rooms.forEach((room, i) => {
          const here = h === s.hall && r === s.row;
          const b = button('', () => this.pickRoom(i), `bib-room kind-${room.kind}${taken === i ? ' taken' : ''}${here ? ' open' : ''}`);
          b.innerHTML = `${roomIcon(room.kind)}<span>${roomLabel(room)}</span>${here ? `<small>${ROOM_HINT[room.kind]}</small>` : ''}`;
          b.disabled = !here;
          b.dataset.room = room.kind;
          if (room.foe) b.style.setProperty('--legend', legend(room.foe).glow);
          line.append(b);
        });
        col.append(line);
      });
      halls.append(col);
    });
    panel.append(halls);
    const row = el('div', 'bib-buttons');
    row.append(button('Your deck', () => this.showDeck(), 'alt'), button('Save and leave', () => this.match.showIntro(), 'alt'));
    panel.append(row);
    this.match.showPanel(panel);
    (panel.querySelector('.bib-room.open') as HTMLButtonElement | null)?.focus();
  }

  pickRoom(i: number): void {
    const s = this.run;
    if (!choices(s)[i]) return;
    enter(s, i);
    this.save();
    this.next();
  }

  private playMatch(): void {
    const setup = matchSetup(this.run);
    this.runner(setup, (won, hp) => {
      finishMatch(this.run, this.data.meta, won, hp);
      this.save();
      this.next();
    });
  }

  private cardChoice(id: string, label: string, onPick: () => void): HTMLElement {
    const wrap = el('div', 'bib-choice');
    const c = card(id);
    const shown = cardElement(c);
    shown.addEventListener('click', onPick);
    shown.dataset.card = id;
    wrap.append(shown);
    const info = el('p', 'bib-choice-fact', `<b>${c.year}.</b> ${c.fact}`);
    if (c.legend !== this.run.legend) info.prepend(el('span', 'bib-mentor', `Mentor card from ${legend(c.legend).short}. `));
    wrap.append(info, button(label, onPick));
    return wrap;
  }

  private showReward(): void {
    const s = this.run;
    if (s.pending?.kind !== 'reward') return;
    const panel = el('div', 'bib-panel bib-reward');
    panel.append(el('h2', '', 'Pick a new card'), el('p', 'bib-select-sub', 'It joins your deck for the rest of the run. Mentor cards come from Legends you have beaten.'), this.status());
    const row = el('div', 'bib-choices');
    for (const id of s.pending.options) row.append(this.cardChoice(id, `Take ${card(id).name}`, () => this.take(id)));
    panel.append(row);
    const b = el('div', 'bib-buttons');
    b.append(button('Skip: keep my deck as it is', () => this.take(null), 'alt'));
    panel.append(b);
    this.match.showPanel(panel);
  }

  take(id: string | null): void {
    takeReward(this.run, id);
    this.save();
    this.next();
  }

  private deckGrid(onCard: ((i: number) => void) | null, can: (i: number) => boolean = () => true): HTMLElement {
    const grid = el('div', 'bib-deck');
    this.run.deck.forEach((id, i) => {
      const c = cardElement(card(id));
      c.dataset.card = id;
      c.dataset.index = String(i);
      if (onCard && can(i)) c.addEventListener('click', () => onCard(i));
      else c.classList.add('cant');
      grid.append(c);
    });
    return grid;
  }

  showDeck(): void {
    const panel = el('div', 'bib-panel bib-deckview');
    panel.append(el('h2', '', `Your deck: ${this.run.deck.length} cards`), this.deckGrid(null));
    const b = el('div', 'bib-buttons');
    b.append(button('Back to the map', () => this.next()));
    panel.append(b);
    this.match.showPanel(panel);
  }

  private showWorkshop(mode: 'refine' | 'remove' = 'refine'): void {
    const s = this.run;
    const panel = el('div', 'bib-panel bib-workshop');
    panel.append(
      el('h2', '', 'The Workshop'),
      el(
        'p',
        'bib-select-sub',
        mode === 'refine'
          ? 'Inventors kept improving their ideas. Pick one card to refine: its numbers go up (or it costs less), and a + joins its name.'
          : `Pick one card to take out, so your best cards come up more often. A deck keeps at least ${MIN_DECK} cards.`,
      ),
      this.status(),
    );
    const tabs = el('div', 'bib-buttons');
    tabs.append(button('Refine a card', () => this.showWorkshop('refine'), mode === 'refine' ? '' : 'alt'), button('Take a card out', () => this.showWorkshop('remove'), mode === 'remove' ? '' : 'alt'));
    panel.append(tabs);
    if (mode === 'remove' && !canRemove(s)) panel.append(el('p', 'bib-nb-note', `Your deck has ${s.deck.length} cards, the smallest it can be.`));
    panel.append(
      this.deckGrid(
        (i) => {
          workshop(s, mode === 'refine' ? { refine: i } : { remove: i });
          this.save();
          this.next();
        },
        (i) => (mode === 'refine' ? canRefine(s, i) : canRemove(s)),
      ),
    );
    const b = el('div', 'bib-buttons');
    b.append(
      button('Leave the Workshop', () => {
        workshop(s, 'leave');
        this.save();
        this.next();
      }, 'alt'),
    );
    panel.append(b);
    this.match.showPanel(panel);
  }

  private showLibrary(): void {
    const s = this.run;
    if (s.pending?.kind !== 'library') return;
    const q = s.pending.question;
    const panel = el('div', 'bib-panel bib-library');
    panel.append(el('h2', '', 'The Library'), el('p', 'bib-select-sub', 'A right answer wins a rare refined card. A wrong one teaches you the answer and gives back a little Resolve.'), this.status());
    panel.append(el('p', 'bib-question', q.prompt));
    const row = el('div', 'bib-buttons bib-answers');
    q.options.forEach((o, i) => {
      const b = button(o, () => {
        answerLibrary(s, this.data.meta, i);
        this.save();
        this.next();
      });
      b.dataset.answer = String(i);
      row.append(b);
    });
    panel.append(row);
    this.match.showPanel(panel);
  }

  private showLibraryResult(): void {
    const s = this.run;
    if (s.pending?.kind !== 'libraryResult') return;
    const { right, question, prize, healed } = s.pending;
    const panel = el('div', 'bib-panel bib-library');
    panel.append(el('h2', '', right ? 'Right!' : 'Not quite'));
    const facts = question.cards.map((id) => card(id)).map((c) => `<li><b>${c.year}, ${legend(c.legend).short}: ${c.name}.</b> ${c.fact}</li>`);
    panel.append(el('p', '', `The answer: <b>${question.options[question.answer]}</b>.`), el('ul', 'bib-lib-facts', facts.join('')));
    if (prize) {
      panel.append(el('p', '', `A rare card joins your deck: <b>${card(prize).name}</b>.`));
      const shown = cardElement(card(prize));
      shown.tabIndex = -1;
      shown.classList.add('bib-prize');
      panel.append(shown);
    } else if (healed) panel.append(el('p', '', `You get back ${healed} Resolve.`));
    const b = el('div', 'bib-buttons');
    b.append(
      button('Go on', () => {
        moveOn(s);
        this.save();
        this.next();
      }),
    );
    panel.append(b);
    this.match.showPanel(panel);
  }

  private showRest(): void {
    const s = this.run;
    if (s.pending?.kind !== 'restResult') return;
    const panel = el('div', 'bib-panel bib-rest');
    panel.append(
      el('h2', '', 'Rest stop'),
      el('p', '', s.pending.healed ? `A cup of tea and a quiet bench. You get back ${s.pending.healed} Resolve.` : 'A cup of tea and a quiet bench. Your Resolve is already full.'),
      this.status(),
    );
    const b = el('div', 'bib-buttons');
    b.append(
      button('Go on', () => {
        moveOn(s);
        this.save();
        this.next();
      }),
    );
    panel.append(b);
    this.match.showPanel(panel);
  }

  private showEnd(): void {
    const s = this.run;
    const meta = this.data.meta;
    const l = legend(s.legend);
    const panel = el('div', 'bib-panel bib-runend');
    panel.style.setProperty('--legend', l.glow);
    const won = s.over === 'won';
    panel.append(
      el('h2', '', won ? `${l.short} wins the Hall of Big Ideas!` : 'The run ends here'),
      el(
        'p',
        '',
        won
          ? `You beat all three rivals with a deck of ${s.deck.length} cards.`
          : `You reached the ${HALLS[Math.min(s.hall, HALLS.length - 1)]} and won ${s.matchesWon} ${s.matchesWon === 1 ? 'match' : 'matches'}. Every run teaches you something.`,
      ),
      el('p', '', `Idea Points from this run: <b>${s.points}</b>. Your total: <b>${meta.ideaPoints}</b>.`),
    );
    const mentors = s.beaten.map((id) => `<li><b>${legend(id).short}</b> taught you <b>${card(MENTOR_CARD[id]).name}</b>.</li>`);
    if (mentors.length) panel.append(el('h3', '', 'Mentor cards'), el('ul', '', mentors.join('')), el('p', 'bib-nb-note', 'They can now show up as card rewards in every run.'));
    const next = LEGENDS.filter((x) => !meta.unlocked.includes(x.id));
    if (next.length) panel.append(el('p', 'bib-nb-note', `Still locked: ${next.map((x) => `${x.short} (${UNLOCK_COST[x.id]})`).join(', ')}. Unlock them when you start a run.`));
    const b = el('div', 'bib-buttons');
    b.append(button('Start a new run', () => this.showPick()), button('Back to the title', () => this.match.showIntro(), 'alt'));
    panel.append(b);
    this.match.showPanel(panel);
  }
}
