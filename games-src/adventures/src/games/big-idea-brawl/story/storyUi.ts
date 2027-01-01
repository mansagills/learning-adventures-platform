import type { FoeId, LegendId } from '../cards';
import { card } from '../duel';
import { cardElement, legendPortrait, selectPanel, spritePortrait } from '../menus';
import { legend } from '../roster';
import type { BrawlMatch } from '../stage';
import { CHAPTER_WORDS, FINALE_WORDS, GUIDE, PROLOGUE, type Scene } from './cast';
import { CHAPTERS, chapter, TEAM_CARD, type Chapter } from './chapters';
import { answer, deckFor, finished, finishChapter, fighterOf, helpers, hpFor, isOpen, loadStory, newStory, nextStage, options, question, startChapter, team, writeStory, type StorySave } from './story';
import { villain } from './villains';

/**
 * Story mode's screens: the prologue, the chapter map, each chapter's scenes,
 * fights and Library questions, and the ending. They draw into the match's
 * overlay panel and use the match screen for the fights.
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

/** A small crescent moon: Professor Moon's badge on her lines. */
const MOON_BADGE =
  '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#1f1a24"/><path d="M40 12a22 22 0 1 0 10 34A18 18 0 0 1 40 12z" fill="#ffe59a"/><circle cx="46" cy="18" r="2" fill="#ffe59a"/><circle cx="52" cy="30" r="1.6" fill="#ffe59a"/></svg>';

/** One story fight, ready to hand to the match screen. */
export interface StoryFight {
  you: LegendId;
  foe: FoeId;
  deck: string[];
  hp: number;
  foeHp: number;
  won: string;
  lost: string;
}

export type FightRunner = (fight: StoryFight, done: (won: boolean) => void) => void;

export class StoryScreens {
  data: StorySave;
  private store: Storage | null;
  private runner: FightRunner;

  constructor(
    private match: BrawlMatch,
    opts: { store?: Storage | null; runner?: FightRunner } = {},
  ) {
    this.store = opts.store === undefined ? (globalThis.localStorage ?? null) : opts.store;
    this.data = loadStory(this.store);
    this.runner =
      opts.runner ??
      ((f, done) =>
        this.match.startRunMatch(f.you, f.foe, { deck: f.deck, hp: f.hp, maxHp: f.hp, foeHp: f.foeHp, foePower: 0, rival: false, story: { won: f.won, lost: f.lost }, done: (won) => done(won) }));
    this.hook();
  }

  /** Give the title card its story button. */
  private hook(): void {
    const label = finished(this.data) ? 'Story: play it again' : this.data.step || this.data.done.length ? 'Continue the story' : 'Story: the Collector';
    this.match.storyMenu = { start: () => this.open(), label };
  }

  private save(): void {
    writeStory(this.data, this.store);
    this.hook();
  }

  /** From the title card: the prologue the first time, then the chapter in progress or the map. */
  open(): void {
    if (!this.data.prologue) {
      this.scenes(PROLOGUE, 'Prologue', () => {
        this.data.prologue = true;
        this.save();
        this.showMap();
      });
      return;
    }
    if (this.data.step) this.step();
    else this.showMap();
  }

  // ---- the map --------------------------------------------------------------

  showMap(): void {
    const panel = el('div', 'bib-panel bib-story-map');
    const freed = team(this.data);
    panel.append(el('h2', '', 'The Collector’s jars'), el('p', 'bib-select-sub', freed.length ? `Your team: ${freed.map((id) => legend(id).short).join(', ')}.` : `${GUIDE.name}: “Six jars, six Legends. Let’s start with the first one.”`));
    const grid = el('div', 'bib-chapters');
    for (const c of CHAPTERS) grid.append(this.chapterTile(c));
    panel.append(grid);
    const row = el('div', 'bib-buttons');
    row.append(button('Back to the title', () => this.match.showIntro(), 'alt'), button('Legend’s Notebook', () => this.match.showNotebook(freed[0] ?? 'banneker', () => this.showMap()), 'alt'));
    if (this.data.done.length || this.data.step) row.append(button('Start the story over', () => this.confirmReset(), 'alt'));
    panel.append(row);
    this.match.showPanel(panel);
  }

  private chapterTile(c: Chapter): HTMLElement {
    const open = isOpen(this.data, c.n);
    const done = this.data.done.includes(c.n);
    const words = c.legend ? CHAPTER_WORDS[c.legend] : FINALE_WORDS;
    const boss = villain(c.boss);
    const tile = button('', () => this.play(c.n), `bib-chapter${done ? ' done' : ''}${open ? '' : ' locked'}`);
    tile.dataset.chapter = String(c.n);
    tile.disabled = !open;
    tile.style.setProperty('--legend', c.legend ? legend(c.legend).glow : boss.glow);
    const label = c.legend ? `Chapter ${c.n}` : 'Finale';
    const who = c.legend ? (done || open ? legend(c.legend).name : 'A Legend in a jar') : 'Your whole team';
    const status = done ? 'Done' : this.data.step?.n === c.n ? 'In progress' : open ? 'Play' : 'Locked';
    tile.setAttribute('aria-label', `${label}: ${words.title}. ${who} against ${boss.name}. ${status}.`);
    const pic = c.legend && (done || open) ? legendPortrait(c.legend, 'bib-portrait small') : spritePortrait(boss.sprites, boss.glow, 'bib-portrait small', { faceRight: false, full: true });
    if (c.legend && !(done || open)) pic.classList.add('shadow');
    tile.append(pic, el('span', 'bib-ch-num', label), el('span', 'bib-ch-title', words.title), el('span', 'bib-ch-who', `${who} vs ${boss.short}`), el('span', 'bib-ch-status', status));
    return tile;
  }

  private confirmReset(): void {
    const panel = el('div', 'bib-panel');
    panel.append(el('h2', '', 'Start the story over?'), el('p', '', 'Your team goes back into the jars, and you start again at Chapter 1. The Training Room and the Notebook stay open.'));
    const row = el('div', 'bib-buttons');
    row.append(
      button('Start over', () => {
        this.data = { ...newStory(), prologue: true };
        this.save();
        this.showMap();
      }),
      button('Keep my story', () => this.showMap(), 'alt'),
    );
    panel.append(row);
    this.match.showPanel(panel);
  }

  /** Start a chapter (or pick up the one in progress). */
  play(n: number): void {
    if (!isOpen(this.data, n)) return;
    if (this.data.step?.n === n) {
      this.step();
      return;
    }
    const c = chapter(n);
    if (c.legend) {
      startChapter(this.data, n);
      this.save();
      this.step();
      return;
    }
    this.match.showPanel(
      selectPanel({
        heading: 'Who leads the team?',
        sub: 'Pick a Legend to play. The other five each lend you one of their cards for the fight against the Collector.',
        exclude: null,
        pick: (id) => {
          startChapter(this.data, n, id);
          this.save();
          this.step();
        },
        back: () => this.showMap(),
        notebook: (id) => this.match.showNotebook(id, () => this.play(n)),
      }),
    );
  }

  // ---- a chapter ------------------------------------------------------------

  /** Show whatever part of the chapter in progress comes next. */
  step(): void {
    const s = this.data.step;
    if (!s) {
      this.showMap();
      return;
    }
    const c = chapter(s.n);
    const words = c.legend ? CHAPTER_WORDS[c.legend] : FINALE_WORDS;
    const heading = c.legend ? `Chapter ${c.n}: ${words.title}` : `Finale: ${words.title}`;
    const go = () => {
      nextStage(s);
      this.save();
      this.step();
    };
    switch (s.stage) {
      case 'intro':
        this.scenes(words.intro, heading, go, words.place);
        return;
      case 'minion':
        this.fight('minion', go);
        return;
      case 'middle':
        this.scenes(words.middle, heading, go);
        return;
      case 'q0':
      case 'q1':
        this.showQuestion(go);
        return;
      case 'bossIntro':
        this.showVillain(c, () => this.scenes(words.bossIntro, heading, go));
        return;
      case 'boss':
        this.fight('boss', go);
        return;
      case 'outro':
        this.scenes(words.outro, heading, () => {
          const done = finishChapter(this.data);
          this.save();
          if (!done.legend) this.showEnding();
          else this.showJoined(done);
        });
        return;
    }
  }

  /** A row of story screens, one line each, with Next between them. */
  scenes(list: Scene[], heading: string, done: () => void, place?: string, i = 0): void {
    const sc = list[i];
    const panel = el('div', 'bib-panel bib-scene');
    panel.append(el('p', 'bib-nb-label', heading));
    if (place && i === 0) panel.append(el('p', 'bib-scene-place', place));
    const row = el('div', 'bib-scene-row');
    if (sc.who === 'guide') {
      const badge = el('div', 'bib-portrait small bib-moon', MOON_BADGE);
      row.append(badge);
    } else if (sc.who !== 'narrator') row.append(legendPortrait(sc.who, 'bib-portrait small'));
    const text = el('div', 'bib-scene-text');
    if (sc.who === 'guide') text.append(el('p', 'bib-speaker', `${GUIDE.name}`));
    else if (sc.who !== 'narrator') text.append(el('p', 'bib-speaker', legend(sc.who).name));
    text.append(el('p', sc.who === 'narrator' ? 'bib-narration' : 'bib-line', sc.text));
    row.append(text);
    panel.append(row);
    const buttons = el('div', 'bib-buttons');
    const last = i >= list.length - 1;
    buttons.append(button(last ? 'Go on' : 'Next', () => (last ? done() : this.scenes(list, heading, done, place, i + 1))));
    if (i === 0 && heading !== 'Prologue') buttons.append(button('Back to the map', () => this.showMap(), 'alt'));
    panel.append(buttons);
    this.match.showPanel(panel);
  }

  /** The boss's page: what it looks like and the wrong idea it stands for. */
  private showVillain(c: Chapter, next: () => void): void {
    const v = villain(c.boss);
    const panel = el('div', 'bib-panel bib-villain');
    panel.style.setProperty('--legend', v.glow);
    const top = el('div', 'bib-nb-top');
    const text = el('div', 'bib-nb-text');
    text.append(el('p', 'bib-nb-label', v.rank === 'final' ? 'The final fight' : 'The monster guarding the jar'), el('h2', '', v.name), el('p', 'bib-nb-sub', `Stands for: ${v.standsFor}.`), el('p', '', v.look));
    top.append(spritePortrait(v.sprites, v.glow, 'bib-portrait big', { faceRight: false, full: true }), text);
    panel.append(top);
    const row = el('div', 'bib-buttons');
    row.append(button('Next', next));
    panel.append(row);
    this.match.showPanel(panel);
  }

  private fight(which: 'minion' | 'boss', won: () => void): void {
    const s = this.data.step!;
    const c = chapter(s.n);
    const you = fighterOf(s);
    const foe = which === 'minion' ? c.minion : c.boss;
    const v = villain(foe);
    const deck = deckFor(this.data, s, which);
    const fight: StoryFight = {
      you,
      foe,
      deck,
      hp: hpFor(s),
      foeHp: v.foeHp,
      won: which === 'minion' ? `${legend(you).short} is warmed up. The real guard of the jar is still coming.` : `${legend(you).short} beats ${v.name}!`,
      lost: `${v.short} wins this round. You can try again right away: watch the icon over its head and guard before its big moves.`,
    };
    const start = () => {
      this.match.closePanel();
      this.runner(fight, (w) => {
        if (w) won();
        else this.showRetry(which, won);
      });
    };
    if (which === 'boss' && (deck.length > legend(you).deck.length || helpers(this.data, s).length)) this.showBossDeck(fight, start);
    else start();
  }

  /** Before a boss: the extra cards this fight brings, from right answers and from the team. */
  private showBossDeck(f: StoryFight, start: () => void): void {
    const s = this.data.step!;
    const c = chapter(s.n);
    const panel = el('div', 'bib-panel bib-boss-deck');
    panel.append(el('h2', '', 'Ready for the big fight'));
    const extras = el('div', 'bib-nb-cards');
    const prizes = c.prizes.filter((_, i) => s.right[i]).map((p) => `${p}+`);
    const help = helpers(this.data, s);
    if (prizes.length) panel.append(el('p', '', `Your right answers sharpened ${prizes.length === 1 ? 'a card' : 'two cards'}: ${prizes.length === 1 ? 'it joins' : 'they join'} your deck for this fight.`));
    if (help.length) panel.append(el('p', '', `${help.map((id) => legend(id).short).join(', ')} ${help.length === 1 ? 'lends you a card' : 'each lend you a card'}.`));
    for (const id of [...prizes, ...help.map((h) => TEAM_CARD[h])]) {
      const shown = cardElement(card(id));
      shown.tabIndex = -1;
      shown.setAttribute('aria-hidden', 'true');
      extras.append(shown);
    }
    panel.append(extras);
    const row = el('div', 'bib-buttons');
    row.append(button(`Fight ${villain(f.foe as Parameters<typeof villain>[0]).short}`, start));
    panel.append(row);
    this.match.showPanel(panel);
  }

  private showRetry(which: 'minion' | 'boss', won: () => void): void {
    const panel = el('div', 'bib-panel');
    panel.append(el('h2', '', 'Try again?'), el('p', '', `${GUIDE.name}: “Every Legend lost a few before they won. Look at the next move over the monster’s head, and play a guard card before the big ones.”`));
    const row = el('div', 'bib-buttons');
    row.append(button('Try again', () => this.fight(which, won)), button('Back to the map', () => this.showMap(), 'alt'));
    panel.append(row);
    this.match.showPanel(panel);
  }

  private showQuestion(next: () => void): void {
    const s = this.data.step!;
    const q = question(s);
    const i = s.stage === 'q1' ? 2 : 1;
    const panel = el('div', 'bib-panel bib-library');
    panel.append(el('p', 'bib-nb-label', `Library question ${i} of 2`), el('h2', '', q.prompt));
    const row = el('div', 'bib-answers');
    for (const opt of options(s)) {
      const b = button(opt, () => {
        const right = answer(s, opt);
        this.save();
        this.showAnswer(right, opt, next);
      });
      b.dataset.answer = opt;
      row.append(b);
    }
    panel.append(row);
    this.match.showPanel(panel);
  }

  private showAnswer(right: boolean, picked: string, next: () => void): void {
    const s = this.data.step!;
    const q = question(s);
    const c = chapter(s.n);
    const prize = c.prizes[s.stage === 'q1' ? 1 : 0];
    const fact = card(q.card);
    const panel = el('div', 'bib-panel bib-library');
    panel.append(el('h2', '', right ? 'Right!' : 'Not quite'));
    panel.append(el('p', '', right ? `<b>${picked}</b> is right.` : `The answer is <b>${q.right}</b>.`), el('ul', 'bib-lib-facts', `<li><b>${fact.year}, ${legend(fact.legend).short}:</b> ${fact.fact}</li>`));
    if (right) {
      panel.append(el('p', '', `A sharper card joins your deck for the big fight: <b>${card(`${prize}+`).name}</b>.`));
      const shown = cardElement(card(`${prize}+`));
      shown.tabIndex = -1;
      shown.classList.add('bib-prize');
      panel.append(shown);
    } else panel.append(el('p', '', 'No sharper card this time, but now you know. The big fight is still yours to win.'));
    const row = el('div', 'bib-buttons');
    row.append(button('Go on', next));
    panel.append(row);
    this.match.showPanel(panel);
  }

  private showJoined(c: Chapter): void {
    const l = legend(c.legend!);
    const v = villain(c.boss);
    const panel = el('div', 'bib-panel bib-joined');
    panel.style.setProperty('--legend', l.glow);
    const top = el('div', 'bib-nb-top');
    const text = el('div', 'bib-nb-text');
    text.append(el('p', 'bib-nb-label', `Chapter ${c.n} done`), el('h2', '', `${l.name} joins the team!`), el('p', '', `<b>The truth about ${v.standsFor}:</b> ${v.truth}`));
    const next = CHAPTERS.find((x) => x.n === c.n + 1);
    if (next?.legend) text.append(el('p', '', `From now on, ${l.short} lends you <b>${card(TEAM_CARD[l.id]).name}</b> for the big fights.`));
    else if (next) text.append(el('p', '', 'All six Legends are free. The Collector’s workshop is open.'));
    top.append(legendPortrait(l.id, 'bib-portrait big'), text);
    panel.append(top);
    const row = el('div', 'bib-buttons');
    if (next) row.append(button(next.legend ? `On to Chapter ${next.n}` : 'On to the finale', () => this.play(next.n)));
    row.append(button('Back to the map', () => this.showMap(), 'alt'), button(`Read ${l.short}’s Notebook`, () => this.match.showNotebook(l.id, () => this.showMap()), 'alt'));
    panel.append(row);
    this.match.showPanel(panel);
  }

  private showEnding(): void {
    const panel = el('div', 'bib-panel bib-joined');
    panel.append(el('p', 'bib-nb-label', 'The end'), el('h2', '', 'History is safe'));
    const row1 = el('div', 'bib-team');
    for (const c of CHAPTERS) if (c.legend) row1.append(legendPortrait(c.legend, 'bib-portrait small'));
    panel.append(row1, el('p', '', `${GUIDE.name}: “Six Legends, six true stories, and you remember every one. The Legends will wait for you in the Training Room whenever you want a friendly match.”`));
    const row = el('div', 'bib-buttons');
    row.append(button('Training Room', () => this.match.showSelect()), button('Back to the map', () => this.showMap(), 'alt'), button('Back to the title', () => this.match.showIntro(), 'alt'));
    panel.append(row);
    this.match.showPanel(panel);
  }
}
