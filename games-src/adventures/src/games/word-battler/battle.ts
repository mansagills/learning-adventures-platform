import { audio } from '../../kit/systems/audio';
import { speak } from '../../kit/systems/speech';
import { h } from '../../kit/ui/dom';
import type { BattleBackdrop } from '../../kit/worlds/storybook/art';
import { battleBackdrop, type BattlePlace } from '../../kit/worlds/storybook/farpages';
import type { BodyPlan } from '../../kit/worlds/storybook/creatures';
import { creatureShadow, paintCreature, type CreatureFrame } from '../../kit/worlds/storybook/creatures';
import { CREATURE, RARITY } from './creatures';
import { FILLS } from './fills';
import { freshWords, knows, noteAnswer, type WordProgress } from './progress';
import * as R from './rules';
import { WORD, type Word } from './words';

/**
 * The battle screen: the meadow with the two creatures on top, and a
 * parchment panel underneath with the message, the moves, the word cards and
 * the questions. The rules live in rules.ts; this file only shows them.
 */

export interface BattleSetup {
  team: string[];
  /** One wild creature, or a trainer's team (two or three, one after another). */
  foe: string | string[];
  /** A trainer battle: no befriending, the trainer's name on the foe's tag. */
  trainer?: string;
  /** The wild creature is already on your team: a friendly practice battle, no bond words. */
  owned?: boolean;
  /** Where the battle is (the backdrop). */
  region?: BattlePlace;
  /** Nicknames for your creatures (Inkpip can be given one when it hatches). */
  names?: Record<string, string>;
  /** Different colors for your creatures (Inkpip's ink color). */
  bodies?: Record<string, BodyPlan>;
  /** Every answer, for the Word Book (mastery) and the Rare Glow. `clean` = right first time with no hint; `way` = which move it was. */
  onAnswer?: (wordId: string, skill: R.Skill, right: boolean, clean: boolean, way: R.Way) => void;
  /**
   * The child's words (mastery, review, words met), so the hand favors words
   * still being learned. Left out (the look preview), the battle keeps its own.
   */
  words?: WordProgress;
  /** Fix the question level (the preview's level buttons), or let the learner model choose. */
  level?: R.Level;
  learner?: R.Learner;
  seed?: number;
  time?: 'day' | 'evening';
}

/** befriended: a wild creature joined; won: a trainer (or a creature you already have) was beaten; lost: your team napped. */
export type BattleEnd = 'befriended' | 'won' | 'lost';

type Side = 'you' | 'foe';

interface Fx {
  lunge: number;
  hurt: number;
  swap: number;
  swapOut: boolean;
  happy: boolean;
}

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  c: string;
}

const W = 320;
const H = 180;

const PLACE_NAME: Record<BattlePlace, string> = {
  meadow: 'in the meadow',
  woods: 'in Whisper Woods',
  lake: 'by Inkwell Lake',
  library: 'in the Crystal Library',
  summit: 'on Lexicon Summit',
};

function stars(n: number): HTMLElement {
  const s = h('span', { class: 'wb-stars', 'aria-label': `${n} power star${n === 1 ? '' : 's'}` });
  for (let i = 1; i <= 5; i++) s.append(h('span', { class: i <= n ? '' : 'off', text: '★', 'aria-hidden': 'true' }));
  return s;
}

/** A word card: the word, its part of speech, its power stars and a Hear it button. */
export function wordCard(w: Word, opts: { meaning?: boolean; example?: boolean; hear?: boolean } = {}): HTMLElement {
  const hear = h('button', { class: 'wb-hear', type: 'button', text: 'Hear it', 'aria-label': `Hear the word ${w.word}` });
  hear.addEventListener('click', (e) => {
    e.stopPropagation();
    speak(w.word, { force: true });
  });
  const card = h(
    'div',
    { class: 'wb-word' },
    h('span', { class: 'w', text: w.word }),
    h('span', { class: 'row' }, h('span', { class: `wb-pos ${w.pos}`, text: w.pos }), stars(w.stars), opts.hear === false ? '' : hear),
  );
  if (opts.meaning) card.append(h('span', { class: 'mean', text: `Means: ${w.meaning}` }));
  if (opts.example) card.append(h('span', { class: 'ex', text: w.example }));
  return card;
}

/**
 * A card in the hand: a word and a move. A Fill the blank card hides its
 * word (finding it is the move): it shows only the part of speech and stars.
 */
export function handCard(c: R.Card): HTMLElement {
  const w = WORD[c.word];
  const tag = h('span', { class: `wb-move ${c.move}`, text: R.MOVE[c.move].name });
  if (c.move === 'blank') {
    return h(
      'div',
      { class: 'wb-word mystery' },
      h('span', { class: 'w q', text: '? ? ?' }),
      h('span', { class: 'row' }, h('span', { class: `wb-pos ${w.pos}`, text: w.pos }), stars(w.stars)),
      tag,
      h('span', { class: 'tip', text: R.MOVE[c.move].tip }),
    );
  }
  const card = wordCard(w, { hear: false });
  card.append(tag, h('span', { class: 'tip', text: R.MOVE[c.move].tip }));
  return card;
}

export class BattleScreen {
  readonly root: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly msg: HTMLElement;
  private readonly area: HTMLElement;
  private readonly pops: HTMLElement;
  private readonly tags: Record<Side, HTMLElement>;
  private readonly bd: BattleBackdrop;
  private readonly bg: HTMLCanvasElement;
  private readonly sprites = new Map<string, HTMLCanvasElement>();
  private readonly b: R.Battle;
  readonly learner: R.Learner;
  /** The child's words: the game's, or the battle's own (the look preview). */
  private readonly words: WordProgress;
  private readonly rnd: () => number;
  private readonly fx: Record<Side, Fx> = {
    you: { lunge: -1e9, hurt: -1e9, swap: -1e9, swapOut: false, happy: false },
    foe: { lunge: -1e9, hurt: -1e9, swap: -1e9, swapOut: false, happy: false },
  };
  private bits: Bit[] = [];
  private raf = 0;
  private stopped = false;
  private readonly calm = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.reducedMotion === 'true';
  private keyPick: ((e: KeyboardEvent) => void) | null = null;

  constructor(
    host: HTMLElement,
    private readonly setup: BattleSetup,
  ) {
    this.b = R.newBattle(setup.team, setup.foe);
    this.learner = setup.learner ?? R.newLearner();
    this.words = setup.words ?? freshWords();
    this.rnd = R.seeded(setup.seed ?? (Date.now() & 0xffff));
    this.bd = battleBackdrop(setup.region ?? 'meadow', W, H, setup.time ?? 'day');
    this.bg = this.bd.art.toCanvas(1);
    this.canvas = h('canvas', { class: 'wb-canvas', width: W, height: H, role: 'img', 'aria-label': `The battle ${PLACE_NAME[setup.region ?? 'meadow']}` });
    this.ctx = this.canvas.getContext('2d')!;
    this.ctx.imageSmoothingEnabled = false;
    this.pops = h('div', { class: 'wb-pops', 'aria-hidden': 'true' });
    this.tags = { foe: h('div', { class: 'wb-tag foe' }), you: h('div', { class: 'wb-tag you' }) };
    this.msg = h('p', { class: 'wb-msg', 'aria-live': 'polite' });
    this.area = h('div', { class: 'wb-area' });
    this.root = h(
      'div',
      { class: 'wb' },
      h('div', { class: 'wb-stage' }, this.canvas, this.tags.foe, this.tags.you, this.pops),
      h('div', { class: 'wb-panel' }, this.msg, this.area),
    );
    host.appendChild(this.root);
    this.updateTags();
    const loop = (t: number) => {
      if (this.stopped) return;
      this.draw(t);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  destroy(): void {
    this.stopped = true;
    cancelAnimationFrame(this.raf);
    if (this.keyPick) window.removeEventListener('keydown', this.keyPick);
    this.root.remove();
  }

  // ------------------------------------------------------------------ drawing

  /** A creature's name: your creatures can have nicknames. */
  private nameOf(id: string, side: Side = 'you'): string {
    return (side === 'you' && this.setup.names?.[id]) || CREATURE[id].name;
  }

  private sprite(id: string, frame: CreatureFrame, facing: 'left' | 'right'): HTMLCanvasElement {
    const mine = facing === 'right';
    const key = `${id}-${frame}-${facing}`;
    let c = this.sprites.get(key);
    if (!c) {
      const size = CREATURE[id].rarity === 'legendary' ? 64 : 48;
      const body = (mine && this.setup.bodies?.[id]) || CREATURE[id].body;
      c = paintCreature(body, size, frame, facing).toCanvas(1);
      this.sprites.set(key, c);
    }
    return c;
  }

  private shadow = new Map<number, HTMLCanvasElement>();
  private shadowFor(size: number): HTMLCanvasElement {
    let c = this.shadow.get(size);
    if (!c) this.shadow.set(size, (c = creatureShadow(size).toCanvas(1)));
    return c;
  }

  private draw(t: number): void {
    const g = this.ctx;
    g.drawImage(this.bg, 0, 0);
    this.drawSide(g, t, 'foe', this.b.foe);
    this.drawSide(g, t, 'you', R.activeFighter(this.b));
    // ink splashes and sparkles
    this.bits = this.bits.filter((p) => p.life > 0);
    for (const p of this.bits) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life--;
      g.fillStyle = p.c;
      g.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
    }
  }

  private drawSide(g: CanvasRenderingContext2D, t: number, side: Side, f: R.Fighter): void {
    const fx = this.fx[side];
    const spot = side === 'you' ? this.bd.you : this.bd.foe;
    const size = CREATURE[f.id].rarity === 'legendary' ? 64 : 48;
    let dx = 0;
    let dy = 0;
    // a lunge toward the other side
    const lt = (t - fx.lunge) / 360;
    if (lt >= 0 && lt < 1) {
      const k = Math.sin(lt * Math.PI) * (this.calm ? 4 : 16);
      dx += side === 'you' ? k : -k;
      dy += side === 'you' ? -k * 0.4 : k * 0.4;
    }
    // swapping out and back in
    const st = (t - fx.swap) / 320;
    if (fx.swapOut || (st >= 0 && st < 1)) {
      const k = fx.swapOut ? 1 : 1 - st;
      dx -= (side === 'you' ? 1 : -1) * k * 90;
    }
    // a shake and a blink when hit
    const ht = (t - fx.hurt) / 500;
    let hide = false;
    if (ht >= 0 && ht < 1) {
      if (!this.calm) dx += Math.sin(ht * 40) * 3 * (1 - ht);
      hide = ht < 0.45 && Math.floor(ht * 14) % 2 === 0;
    }
    const nap = R.napping(f);
    let frame: CreatureFrame = 0;
    if (fx.happy) frame = 3;
    else if (nap) frame = 2;
    else if (Math.floor(t / 520 + (side === 'foe' ? 0.5 : 0)) % 2 === 1) frame = 1;
    else if (t % 4200 < 140) frame = 2;
    if (nap) dy += 3;
    const sh = this.shadowFor(size);
    g.drawImage(sh, Math.round(spot.x - sh.width / 2), Math.round(spot.y - sh.height / 2));
    if (hide) return;
    const spr = this.sprite(f.id, frame, side === 'you' ? 'right' : 'left');
    const pad = Math.round(size / 16);
    g.drawImage(spr, Math.round(spot.x - spr.width / 2 + dx), Math.round(spot.y - spr.height + pad + 2 + dy));
    if (nap && Math.floor(t / 600) % 2 === 0) {
      g.fillStyle = '#2a2140';
      g.font = '10px monospace';
      g.fillText('z', Math.round(spot.x + size / 3), Math.round(spot.y - size + 4));
    }
  }

  private splash(side: Side, colors: string[], n = 16, up = false): void {
    const spot = side === 'you' ? this.bd.you : this.bd.foe;
    const cy = spot.y - 22;
    for (let i = 0; i < (this.calm ? 4 : n); i++) {
      const a = this.rnd() * Math.PI * 2;
      const v = 1 + this.rnd() * 2;
      this.bits.push({ x: spot.x, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up ? 2 : 1), life: 26 + Math.floor(this.rnd() * 14), c: colors[i % colors.length] });
    }
  }

  private pop(side: Side, text: string, kind = ''): void {
    const spot = side === 'you' ? this.bd.you : this.bd.foe;
    const el = h('span', { class: `wb-pop ${kind}`, text });
    el.style.left = `${(spot.x / W) * 100}%`;
    el.style.top = `${((spot.y - 56) / H) * 100}%`;
    this.pops.append(el);
    setTimeout(() => el.remove(), 1300);
  }

  private updateTags(): void {
    const tag = (side: Side, f: R.Fighter) => {
      const c = CREATURE[f.id];
      const r = RARITY[c.rarity];
      const pct = Math.round((f.energy / f.max) * 100);
      const bar = h('div', { class: `wb-bar ${pct <= 25 ? 'low' : pct <= 50 ? 'mid' : ''}`, role: 'meter', 'aria-label': `${this.nameOf(f.id, side)}'s energy`, 'aria-valuemin': 0, 'aria-valuemax': f.max, 'aria-valuenow': f.energy }, h('i', {}));
      (bar.firstChild as HTMLElement).style.width = `${pct}%`;
      const who = side === 'you' ? '' : this.setup.trainer ? `${this.setup.trainer}'s · ` : 'Wild · ';
      const rar = h('span', { class: 'wb-rarity', text: `${who}${r.name}` });
      rar.style.background = r.color;
      rar.style.color = r.text;
      this.tags[side].replaceChildren(h('div', { class: 'top' }, h('span', { class: 'nm', text: this.nameOf(f.id, side) }), rar), bar, h('div', { class: 'num', text: `Energy ${f.energy} / ${f.max}` }));
    };
    tag('foe', this.b.foe);
    tag('you', R.activeFighter(this.b));
  }

  // ------------------------------------------------------------------ the panel

  private say(html: string): void {
    this.msg.innerHTML = html;
  }

  private clear(): void {
    this.area.replaceChildren();
    delete this.area.dataset.word;
    if (this.keyPick) window.removeEventListener('keydown', this.keyPick);
    this.keyPick = null;
  }

  private wait(ms: number): Promise<void> {
    return new Promise((r) => setTimeout(r, this.calm ? Math.min(ms, 250) : ms));
  }

  /** Buttons; resolves with the value of the one pressed (number keys work too). */
  private pick<T>(items: Array<{ el: HTMLButtonElement; value: T }>, focus = true): Promise<T> {
    return new Promise((resolve) => {
      const done = (v: T) => {
        if (this.keyPick) window.removeEventListener('keydown', this.keyPick);
        this.keyPick = null;
        resolve(v);
      };
      items.forEach(({ el, value }) => el.addEventListener('click', () => !el.disabled && done(value)));
      this.keyPick = (e: KeyboardEvent) => {
        const n = Number(e.key);
        if (n >= 1 && n <= items.length && !items[n - 1].el.disabled && !e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          audio.click();
          done(items[n - 1].value);
        }
      };
      window.addEventListener('keydown', this.keyPick);
      if (focus) items.find((i) => !i.el.disabled)?.el.focus({ preventScroll: true });
    });
  }

  private btn(label: string, cls = '', key?: number, sub?: string): HTMLButtonElement {
    const b = h('button', { class: `wb-btn ${cls}`, type: 'button' });
    if (key) b.append(h('span', { class: 'k', text: String(key), 'aria-hidden': 'true' }));
    b.append(label);
    if (sub) b.append(h('span', { class: 'sub', text: sub }));
    return b;
  }

  /** A Next button to read the feedback before going on. */
  private async next(label = 'Next'): Promise<void> {
    const b = this.btn(label, 'next');
    this.area.append(b);
    await this.pick([{ el: b, value: 0 }]);
  }

  /**
   * A question with the hint ladder: 1 show the example sentence (or cross
   * out a wrong choice if it is already shown), 2 cross out a wrong choice,
   * 3 outline the right answer. Any hint counts as hinted.
   */
  private async question(
    prompt: string,
    choices: R.Choice[],
    opts: { word?: Word; about: Word; sentence?: string; showSentence?: boolean; rightNote: string; wrongNote: (c: R.Choice) => string },
  ): Promise<{ right: boolean; hinted: boolean }> {
    this.clear();
    this.say(prompt);
    this.area.dataset.word = opts.about.id;
    if (opts.word) this.area.append(h('div', { class: 'wb-card wb-word-wrap' }, wordCard(opts.word)));
    let sentence: HTMLElement | null = null;
    const showSentence = () => {
      if (sentence || !opts.sentence) return false;
      sentence = h('p', { class: `wb-sentence${opts.sentence.includes('___') ? ' blank' : ''}`, text: opts.sentence });
      this.area.insertBefore(sentence, buttons[0]);
      return true;
    };
    const buttons = choices.map((c, i) => this.btn(c.text, choices.length > 3 || choices[0].text.length > 28 ? 'wide' : '', i + 1));
    this.area.append(...buttons);
    if (opts.showSentence) showSentence();
    let hinted = false;
    let rung = 0;
    const quill = this.btn('Ask Quill for a hint', 'quill');
    quill.addEventListener('click', () => {
      hinted = true;
      rung++;
      audio.hint();
      if (rung === 1 && showSentence()) return;
      const wrong = buttons.filter((b, i) => !choices[i].right && !b.classList.contains('crossed'));
      if (rung <= 2 && wrong.length > 1) {
        const b = wrong[Math.floor(this.rnd() * wrong.length)];
        b.classList.add('crossed');
        b.disabled = true;
        b.setAttribute('aria-label', `${b.textContent} (crossed out by Quill)`);
        return;
      }
      buttons[choices.findIndex((c) => c.right)].classList.add('outlined');
      quill.disabled = true;
    });
    this.area.append(quill);
    const i = await this.pick(buttons.map((el, k) => ({ el, value: k })));
    const c = choices[i];
    quill.remove();
    buttons.forEach((b, k) => {
      b.disabled = true;
      if (choices[k].right) b.classList.add('right');
    });
    if (!c.right) buttons[i].classList.add('wrong');
    if (c.right) audio.correct();
    else audio.retry();
    this.area.append(h('p', { class: `wb-note ${c.right ? 'good' : 'try'}`, text: c.right ? opts.rightNote : opts.wrongNote(c) }));
    return { right: c.right, hinted };
  }

  private level(skill: R.Skill): R.Level {
    return this.setup.level ?? this.learner.level[skill];
  }

  // ------------------------------------------------------------------ the battle

  async run(): Promise<BattleEnd> {
    const foe = CREATURE[this.b.foe.id];
    this.clear();
    if (this.setup.trainer)
      this.say(`<strong>${this.setup.trainer}</strong> wants a word battle! ${this.setup.trainer} sends out <strong>${foe.name}</strong>.`);
    else if (this.setup.owned) this.say(`A wild <strong>${foe.name}</strong> wants to practice! You already have one, so this is a friendly battle.`);
    else this.say(`A wild <strong>${foe.name}</strong> wants to test your words!`);
    await this.next('Battle!');
    for (;;) {
      const move = await this.chooseMove();
      if (move === 'swap' && !(await this.swap())) continue;
      if (move === 'attack' && !(await this.attack())) continue;
      if (move === 'rest') await this.rest();
      this.b.turns++;
      let end = await this.foeDown();
      if (end) return end;
      await this.foeTurn();
      end = await this.foeDown();
      if (end) return end;
      if (R.outcome(this.b) === 'lost') return this.lost();
    }
  }

  /** When the foe naps: the trainer's next creature comes out, or the battle is over. */
  private async foeDown(): Promise<BattleEnd | null> {
    if (!R.napping(this.b.foe)) return null;
    const was = CREATURE[this.b.foe.id].name;
    if (R.nextFoe(this.b)) {
      this.clear();
      this.say(`<strong>${was}</strong> needs a nap.`);
      await this.wait(900);
      this.fx.foe.swap = performance.now();
      this.updateTags();
      this.say(`${this.setup.trainer ?? 'The other side'} sends out <strong>${CREATURE[this.b.foe.id].name}</strong>!`);
      await this.next();
      return null;
    }
    if (this.setup.trainer || this.setup.owned) return this.won();
    return this.befriend();
  }

  private async won(): Promise<BattleEnd> {
    this.fx.foe.happy = true;
    this.b.foe.energy = Math.max(1, Math.round(this.b.foe.max / 3));
    this.updateTags();
    this.splash('you', ['#f2c14e', '#fffaf0', '#9fc2f2'], 24, true);
    this.clear();
    audio.levelUp();
    if (this.setup.trainer) this.say(`You won the word battle against <strong>${this.setup.trainer}</strong>! Great words.`);
    else this.say(`<strong>${CREATURE[this.b.foe.id].name}</strong> had fun practicing and hops back into the grass. Your Rare Glow got brighter!`);
    return 'won';
  }

  private async chooseMove(): Promise<'attack' | 'rest' | 'swap'> {
    this.clear();
    const me = R.activeFighter(this.b);
    this.say(`What will <strong>${this.nameOf(me.id)}</strong> do?`);
    const canSwap = this.b.team.some((f, i) => i !== this.b.active && !R.napping(f));
    const a = this.btn('Attack', 'move attack', 1, 'Play a word card');
    const r = this.btn('Rest', 'move rest', 2, 'Pick the right sentence to heal');
    const s = this.btn('Swap', 'move swap', 3, canSwap ? 'Change creatures' : 'No one else to swap in');
    s.disabled = !canSwap;
    this.area.append(a, r, s);
    return this.pick([
      { el: a, value: 'attack' as const },
      { el: r, value: 'rest' as const },
      { el: s, value: 'swap' as const },
    ]);
  }

  /** Record an answer: the learner model, the battle's own word list and the game. */
  private answered(w: Word, skill: R.Skill, right: boolean, clean: boolean, way: R.Way): void {
    R.record(this.learner, skill, right, clean, w.id);
    if (!this.setup.words) noteAnswer(this.words, w.id, right, clean, way);
    this.setup.onAnswer?.(w.id, skill, right, clean, way);
  }

  /** Deal from the active creature's words, favoring the ones still being learned. */
  private deal(n = 3): R.Card[] {
    const me = R.activeFighter(this.b);
    const k = knows(this.words);
    // The look preview has no record of words met: let every move show.
    if (!this.setup.words) delete k.seen;
    const { pool, own } = R.handPool(me.id, k.mastered);
    const hand = R.dealHand(pool, this.b, k, this.rnd, n, own);
    R.dealt(this.b, hand);
    return hand;
  }

  /** Play one card from a dealt hand of three. False if the child went back. */
  private async attack(): Promise<boolean> {
    this.clear();
    const me = R.activeFighter(this.b);
    const hand = this.deal();
    this.say(`Pick a card for <strong>${this.nameOf(me.id)}</strong>. Each card is a word and a move. More stars hit harder.`);
    const cards = hand.map((c, i) => {
      const w = WORD[c.word];
      const b = h('button', {
        class: `wb-btn wb-card ${c.move}`,
        type: 'button',
        'data-move': c.move,
        'aria-label': c.move === 'blank' ? `Fill the blank: a hidden ${w.pos}, ${w.stars} power stars` : `${R.MOVE[c.move].name}: ${w.word}, ${w.pos}, ${w.stars} power stars`,
      });
      b.append(h('span', { class: 'k', text: String(i + 1), 'aria-hidden': 'true' }), handCard(c));
      return b;
    });
    const back = this.btn('Back', 'quill');
    this.area.append(h('div', { class: 'wb-hand' }, ...cards), back);
    const pickIdx = await this.pick([...cards.map((el, i) => ({ el, value: i })), { el: back, value: -1 }]);
    if (pickIdx < 0) return false;
    const card = hand[pickIdx];
    const w = WORD[card.word];
    R.playCard(this.b, w.id);
    const { right, hinted } = await this.play(card);
    this.answered(w, R.MOVE[card.move].skill, right, right && !hinted, card.move);
    if (right) {
      const dmg = R.attackDamage(w.stars, hinted);
      this.fx.you.lunge = performance.now();
      await this.wait(260);
      R.hit(this.b.foe, dmg);
      this.fx.foe.hurt = performance.now();
      this.splash('foe', ['#3d63c9', '#2a2140', '#9fc2f2']);
      this.pop('foe', `-${dmg}`);
      this.updateTags();
      this.say(`<strong>${w.word}</strong> hits for ${dmg}!${hinted ? ' (Half power after a hint.)' : ''}`);
    } else {
      this.splash('you', ['#2a2140', '#8a7a9a'], 8, true);
      this.pop('you', 'Fizzle', 'block');
      this.say(`The word fizzled. <strong>${w.word}</strong> goes in your review list.`);
    }
    await this.next();
    return true;
  }

  /** Ask a card's question: its move decides what kind. */
  private play(card: R.Card): Promise<{ right: boolean; hinted: boolean }> {
    const w = WORD[card.word];
    const means = `${cap(w.word)} means ${w.meaning}.`;
    if (card.move === 'blank') {
      const f = FILLS[w.id];
      return this.question('Fill the blank: which word fits the sentence?', R.blankChoices(w, this.rnd), {
        about: w,
        sentence: f.sentence,
        showSentence: true,
        rightNote: `Yes! ${cap(f.answer)} fits. ${means}`,
        wrongNote: (c) => `${c.note ?? ''} The hidden word was ${f.answer}. ${means}`,
      });
    }
    if (card.move === 'sentence')
      return this.question(`Use it: which sentence uses <strong>${w.word}</strong> the right way?`, R.restChoices(w, this.rnd), {
        word: w,
        about: w,
        rightNote: `Yes! ${means}`,
        wrongNote: (c) => c.note ?? means,
      });
    if (card.move === 'opposite')
      return this.question(`Opposite: which word means the <strong>opposite</strong> of ${w.word}?`, R.relationChoices(w, 'opposite', this.rnd), {
        word: w,
        about: w,
        sentence: w.example,
        rightNote: `Yes! ${cap(w.antonyms[0])} is the opposite of ${w.word}. ${means}`,
        wrongNote: (c) => `${c.note ?? ''} ${means}`,
      });
    const lv = this.level('meaning');
    return this.question(`Define: what does <strong>${w.word}</strong> mean?`, R.meaningChoices(w, lv, this.rnd), {
      word: w,
      about: w,
      sentence: w.example,
      showSentence: lv === 1,
      rightNote: `Yes! ${means}`,
      wrongNote: (c) => `${c.note ?? ''} ${means}`,
    });
  }

  private async rest(): Promise<void> {
    const me = R.activeFighter(this.b);
    const w = WORD[this.deal(1)[0].word];
    const { right, hinted } = await this.question(`Rest: which sentence uses <strong>${w.word}</strong> the right way?`, R.restChoices(w, this.rnd), {
      word: w,
      about: w,
      rightNote: `Yes! ${cap(w.word)} means ${w.meaning}.`,
      wrongNote: (c) => c.note ?? '',
    });
    this.answered(w, 'context', right, right && !hinted, 'sentence');
    if (right) {
      const got = R.heal(me, R.REST_HEAL);
      this.splash('you', ['#b8f0a0', '#fffaf0'], 10, true);
      this.pop('you', `+${got}`, 'heal');
      this.updateTags();
      this.say(`<strong>${this.nameOf(me.id)}</strong> rests and gets back ${got} energy.`);
    } else this.say(`No rest this time. Try that word again later.`);
    await this.next();
  }

  /** Change creatures. False if the child went back. */
  private async swap(forced = false): Promise<boolean> {
    this.clear();
    const opts = this.b.team.map((f, i) => ({ f, i })).filter(({ f, i }) => i !== this.b.active && !R.napping(f));
    let to = opts[0]?.i ?? -1;
    if (!forced) {
      this.say('Who will you swap in?');
      const btns = opts.map(({ f }) => this.btn(this.nameOf(f.id), '', undefined, `Energy ${f.energy} / ${f.max}`));
      const back = this.btn('Back', 'quill');
      this.area.append(...btns, back);
      to = await this.pick([...btns.map((el, k) => ({ el, value: opts[k].i })), { el: back, value: -1 }]);
      if (to < 0) return false;
      this.say(`Come back, <strong>${this.nameOf(R.activeFighter(this.b).id)}</strong>!`);
    }
    if (to < 0) return false;
    this.clear();
    this.fx.you.swapOut = true;
    await this.wait(420);
    this.b.active = to;
    this.fx.you.swapOut = false;
    this.fx.you.swap = performance.now();
    this.updateTags();
    this.say(`Go, <strong>${this.nameOf(R.activeFighter(this.b).id)}</strong>!`);
    await this.wait(700);
    return true;
  }

  private async foeTurn(): Promise<void> {
    const foe = CREATURE[this.b.foe.id];
    const w = R.foeWord(this.b);
    const lv = this.level('relation');
    const counter = R.isCounter(w, lv);
    const prompt = counter
      ? `${foe.name} uses <strong>${w.word}</strong>! Counter it: pick the word that means the <strong>opposite</strong> of ${w.word}.`
      : `${foe.name} uses <strong>${w.word}</strong>! Block it: pick the word that means <strong>almost the same</strong> as ${w.word}.`;
    const { right, hinted } = await this.question(prompt, R.blockChoices(w, lv, this.rnd), {
      word: w,
      about: w,
      rightNote: counter ? `Yes! ${cap(w.antonyms[0])} is the opposite of ${w.word}.` : `Yes! ${cap(w.synonyms[0])} means almost the same as ${w.word}: ${w.meaning}.`,
      wrongNote: (c) => `${c.note ?? ''} ${cap(w.word)} means ${w.meaning}.`,
    });
    this.answered(w, 'relation', right, right && !hinted, counter ? 'opposite' : 'same');
    const me = R.activeFighter(this.b);
    const full = R.foeDamage(w.stars);
    this.fx.foe.lunge = performance.now();
    await this.wait(260);
    if (right && !hinted) {
      this.pop('you', 'Blocked!', 'block');
      this.splash('you', ['#bcd6ff', '#fffaf0'], 10, true);
      if (counter) {
        const back = Math.round(full * R.COUNTER_SHARE);
        await this.wait(300);
        R.hit(this.b.foe, back);
        this.fx.foe.hurt = performance.now();
        this.pop('foe', `-${back}`);
        this.say(`Countered! ${foe.name}'s word bounces back for ${back}.`);
      } else this.say(`Blocked! ${this.nameOf(me.id)} takes no damage.`);
    } else {
      const dmg = right ? Math.round(full / 2) : full;
      R.hit(me, dmg);
      this.fx.you.hurt = performance.now();
      this.splash('you', ['#7a6a5a', '#2a2140']);
      this.pop('you', `-${dmg}`);
      this.say(right ? `Half blocked: ${this.nameOf(me.id)} takes ${dmg}.` : `${this.nameOf(me.id)} takes ${dmg}.`);
    }
    this.updateTags();
    await this.next();
    if (R.napping(me) && R.outcome(this.b) !== 'lost') {
      this.clear();
      this.say(`<strong>${this.nameOf(me.id)}</strong> needs a nap.`);
      await this.wait(900);
      const i = R.nextAwake(this.b);
      if (i >= 0) {
        this.b.active = i;
        this.fx.you.swap = performance.now();
        this.updateTags();
        this.say(`Go, <strong>${this.nameOf(R.activeFighter(this.b).id)}</strong>!`);
        await this.wait(800);
      }
    }
  }

  // ------------------------------------------------------------------ after the battle

  /** Befriending: learn the bond words (three, or five for Thesaurex), then answer each one. Misses come back at the end. */
  private async befriend(): Promise<BattleEnd> {
    const foe = CREATURE[this.b.foe.id];
    this.fx.foe.happy = true;
    this.b.foe.energy = Math.max(1, Math.round(this.b.foe.max / 3));
    this.updateTags();
    this.splash('foe', ['#f2c14e', '#fffaf0', '#e58a7a'], 20, true);
    this.clear();
    const bond = R.bondWords(foe.id);
    this.say(`<strong>${foe.name}</strong> had a great battle and wants to be friends! Learn its ${bond.length === 3 ? 'three' : 'five'} bond words.`);
    for (const w of bond) this.area.append(h('div', { class: 'wb-card' }, wordCard(w, { meaning: true, example: true })));
    await this.next("I'm ready");
    const queue = bond.slice();
    const done = new Set<string>();
    const missed = new Set<string>();
    while (queue.length) {
      const w = queue.shift()!;
      const dots = h('div', { class: 'wb-progress', 'aria-label': `${done.size} of ${bond.length} bond words` }, ...bond.map((b) => h('i', { class: done.has(b.id) ? 'done' : '' })));
      const { right, hinted } = await this.question(`Bond word: what does <strong>${w.word}</strong> mean?`, R.meaningChoices(w, 1, this.rnd), {
        word: w,
        about: w,
        sentence: w.example,
        showSentence: true,
        rightNote: `Yes! ${cap(w.word)} means ${w.meaning}.`,
        wrongNote: (c) => `${c.note ?? ''} ${cap(w.word)} means ${w.meaning}. We'll come back to it.`,
      });
      this.area.prepend(dots);
      const clean = right && !hinted && !missed.has(w.id);
      if (!this.setup.words) noteAnswer(this.words, w.id, right, clean, 'define');
      this.setup.onAnswer?.(w.id, 'meaning', right, clean, 'define');
      if (!right) missed.add(w.id);
      if (right) {
        done.add(w.id);
        (dots.children[bond.indexOf(w)] as HTMLElement).className = 'done';
        this.splash('foe', ['#f2c14e', '#fffaf0'], 8, true);
      } else queue.push(w);
      await this.next();
    }
    this.clear();
    this.splash('foe', ['#f2c14e', '#fffaf0', '#e58a7a', '#9fc2f2'], 30, true);
    audio.levelUp();
    this.say(`<strong>${foe.name}</strong> joined your team!${foe.grows ? ' It is a rare creature: as you master its words, it grows and learns harder ones.' : ''} Its words are in your Word Book.`);
    return 'befriended';
  }

  private async lost(): Promise<BattleEnd> {
    this.clear();
    const foe = CREATURE[this.b.foe.id];
    this.say(`Your team needs a nap${this.setup.trainer ? '' : `, and ${foe.name} wanders off`}. That's OK: every battle teaches you words.`);
    const review = this.learner.review.slice(-3);
    if (review.length) {
      this.area.append(h('p', { class: 'wb-note try', text: 'Words to practice:' }));
      for (const id of review) {
        const w = WORD[id];
        if (w) this.area.append(h('div', { class: 'wb-card' }, wordCard(w, { meaning: true, example: true })));
      }
    }
    return 'lost';
  }

  /** Something extra for the end buttons. */
  get panel(): HTMLElement {
    return this.area;
  }

}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
