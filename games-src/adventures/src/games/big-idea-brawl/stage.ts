import { arenaSvg, FLOOR_Y, STAGE_H, STAGE_W } from './arena';
import { cardArt, INTENT_ICON } from './cardArt';
import type { CardDef, FoeId, Intent, LegendId } from './cards';
import { canPlay, card, currentTurn, endTurn, newDuel, playCard, type Badges, type DuelEvent, type DuelState, type Side } from './duel';
import { einsteinRig } from './legends/einstein';
import { teslaRig } from './legends/tesla';
import { foe as foeDef, isLegend, isVillain, possessive, type FoeDef } from './foes';
import { fxForCard, fxForIntent, isTravel, playSelf, playTravel, type FxHost } from './fx';
import { cardElement, cardFigure, foeCardElement, legendPortrait, notebookPanel, selectPanel, titlePanel } from './menus';
import { idlePose, MOVES, moveLength, poseInMove, type Move } from './poses';
import { apply, drawOrder, matString, mul, scale, solve, translate, type Mat, type Pose, type Rig } from './rig';
import { legend, type LegendDef } from './roster';
import { SpriteFighterView } from './spriteFighter';
import { villain } from './story/villains';

const SVGNS = 'http://www.w3.org/2000/svg';
const FIGHTER_SCALE = 1.15;
/** Stage pixels per sprite pixel for the Sorceress art (Tesla stands about 540 tall). */
const SPRITE_SCALE = 1.02;
export const YOU_X = 470;
export const FOE_X = 1130;
/** Where the status plates end: above the tallest Legend's head (about y 260)
 *  and well clear of the card hand, whose cards reach up to y 716. */
export const PLATE_BOTTOM_Y = 258;
const GLOW_COLOR = '#b8ffb0';

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

export function div(cls: string, html = ''): HTMLDivElement {
  const el = document.createElement('div');
  el.className = cls;
  if (html) el.innerHTML = html;
  return el;
}

/** What the match needs from a fighter, whether it is the code puppet or Sorceress frames. */
export interface Fighter {
  readonly group: SVGGElement;
  play(name: keyof typeof MOVES, now: number): number;
  holdLast(): void;
  reset(): void;
  update(now: number): void;
  handPoint(): [number, number];
  chestPoint(): [number, number];
}

/** Which art the fighters use: the code puppet, or frames made in Sorceress. */
export type FighterArt = 'puppet' | 'sorceress';

/** One fighter on the stage: its parts, where it stands and what it's doing. */
export class FighterView implements Fighter {
  readonly group: SVGGElement;
  private parts = new Map<string, SVGGElement>();
  private move: { m: Move; t0: number; from: Pose } | null = null;
  private pose: Pose;
  readonly place: Mat;

  constructor(
    readonly rig: Rig,
    readonly x: number,
    readonly facing: 1 | -1,
    private phase: number,
  ) {
    this.place = mul(translate(x, FLOOR_Y), scale(FIGHTER_SCALE * facing, FIGHTER_SCALE));
    this.group = svgEl('g');
    for (const p of drawOrder(rig)) {
      const g = svgEl('g', { 'data-part': p.id });
      g.innerHTML = p.svg;
      this.group.append(g);
      this.parts.set(p.id, g);
    }
    this.pose = idlePose(0, phase);
    this.draw();
  }

  play(name: keyof typeof MOVES, now: number): number {
    const m = MOVES[name];
    this.move = { m, t0: now, from: this.pose };
    return moveLength(m);
  }

  /** Keep a final pose (tapping out, the victory pose) instead of going back to idle. */
  private hold = false;
  holdLast(): void {
    this.hold = true;
  }

  reset(): void {
    this.hold = false;
    this.move = null;
  }

  update(now: number): void {
    if (this.move) {
      const t = now - this.move.t0;
      this.pose = poseInMove(this.move.from, this.move.m, t);
      if (t >= moveLength(this.move.m) && !this.hold) {
        // Blend back into breathing from wherever the move ended.
        this.move = null;
      }
    } else {
      this.pose = idlePose(now, this.phase);
    }
    this.draw();
  }

  private draw(): void {
    const mats = solve(this.rig, this.pose, this.place);
    for (const [id, g] of this.parts) g.setAttribute('transform', matString(mats.get(id)!));
  }

  /** Where the front hand is on the stage (for sparks and beams). */
  handPoint(): [number, number] {
    const m = solve(this.rig, this.pose, this.place).get('handF')!;
    const part = this.rig.parts.find((p) => p.id === 'handF')!;
    return apply(m, part.pivot[0] + 6, part.pivot[1] + 40);
  }

  chestPoint(): [number, number] {
    const m = solve(this.rig, this.pose, this.place).get('torso')!;
    return apply(m, 10, -370);
  }
}

interface Fx {
  el: SVGElement;
  t0: number;
  life: number;
  tick: (age: number, el: SVGElement) => void;
}

function jagged(a: [number, number], b: [number, number], n: number, amp: number): string {
  let d = `M${a[0].toFixed(1)},${a[1].toFixed(1)}`;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  for (let k = 1; k < n; k++) {
    const t = k / n;
    const o = (Math.random() * 2 - 1) * amp * Math.sin(Math.PI * t);
    d += ` L${(a[0] + dx * t + nx * o).toFixed(1)},${(a[1] + dy * t + ny * o).toFixed(1)}`;
  }
  return `${d} L${b[0].toFixed(1)},${b[1].toFixed(1)}`;
}

const wait = (s: number) => new Promise<void>((r) => setTimeout(r, s * 1000));

function emptyBadges(): Badges {
  return { shield: 0, glow: 0, dodge: 0, devices: [], charge: 0, double: false, slowed: false, weak: 0 };
}

function freshDisplay(you: LegendDef, foe: FoeDef) {
  return {
    you: { hp: you.hp, maxHp: you.hp, shield: 0 },
    foe: { hp: foe.foeHp, maxHp: foe.foeHp, shield: 0 },
    badges: { you: emptyBadges(), foe: emptyBadges() },
    spark: 3,
    deck: 0,
    discard: 0,
  };
}

/** A match played as a room of a run: its settings, and who to tell when it ends. */
export interface RunMatch {
  deck: string[];
  hp: number;
  maxHp: number;
  foeHp: number;
  foePower: number;
  rival: boolean;
  done: (won: boolean, hp: number) => void;
  /** Story fights: what the end panel says instead of the run's words. */
  story?: { won: string; lost: string };
}

/** What the title card offers for runs, set by the run screens. */
export interface RunMenu {
  start: () => void;
  /** Set when a saved run can be picked up. */
  resume?: () => void;
}

export interface MatchOptions {
  seed?: number;
  art?: FighterArt;
  you?: LegendId;
  foe?: FoeId;
}

/**
 * The match screen: the arena, two fighters, the hand of cards and the HUD.
 * It runs the duel rules and plays their events back as animation. It also
 * shows the title card, the Legend pickers and the Legend's Notebook in its
 * overlay panel.
 */
export class BrawlMatch {
  readonly root: HTMLDivElement;
  private frame: HTMLDivElement;
  private svg: SVGSVGElement;
  private fx: SVGGElement;
  private you!: Fighter;
  private foe!: Fighter;
  private art: FighterArt;
  private effects: Fx[] = [];
  private raf = 0;
  private state!: DuelState;
  private busy = false;
  private picked = -1;
  /** The card under the mouse, lifted like a picked card. */
  private hovered = -1;
  private seen = new Set<string>();
  private boatEl: SVGGElement;
  private el: Record<string, HTMLElement> = {};
  private seed: number;
  private youL: LegendDef;
  private foeL: FoeDef;
  /** Bumped by every new match, so a match that was replaced stops playing its events. */
  private matchId = 0;
  /** The run room this match is part of, if any. */
  private runMatch: RunMatch | null = null;
  /** Set by the run screens so the title card can start or continue a run. */
  runMenu: RunMenu | null = null;
  /** Set by the story screens so the title card can start or continue the story. */
  storyMenu: { start: () => void; label: string } | null = null;
  private onResize = () => this.fit();
  private onKey = (e: KeyboardEvent) => this.key(e);

  constructor(
    private host: HTMLElement,
    opts: MatchOptions = {},
  ) {
    this.seed = opts.seed ?? Date.now() % 100000;
    this.art = opts.art ?? 'puppet';
    this.youL = legend(opts.you ?? 'tesla');
    this.foeL = foeDef(opts.foe ?? (this.youL.id === 'einstein' ? 'tesla' : 'einstein'));
    this.root = div('bib-root');
    this.frame = div('bib-frame');
    this.root.append(this.frame);
    this.svg = svgEl('svg', { class: 'bib-stage', viewBox: `0 0 ${STAGE_W} ${STAGE_H}`, role: 'img' });
    const bg = svgEl('g');
    bg.innerHTML = arenaSvg();
    this.svg.append(bg);
    for (const x of [YOU_X, FOE_X]) this.svg.append(svgEl('ellipse', { cx: x, cy: FLOOR_Y + 2, rx: 130, ry: 17, fill: '#000', opacity: 0.3 }));
    this.boatEl = svgEl('g', { opacity: 0 });
    this.boatEl.innerHTML = `<g transform="translate(${YOU_X - 200},${FLOOR_Y + 30}) scale(0.9)">${cardArt('boat').replace(/<svg[^>]*>|<\/svg>/g, '').replace(/<rect width="120" height="80"[^>]*\/>/, '').replace(/<rect y="54"[^>]*\/>/, '')}</g>`;
    this.svg.append(this.boatEl);
    this.fx = svgEl('g');
    this.frame.append(this.svg);
    this.buildHud();
    this.host.append(this.root);
    this.newMatch();
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKey);
    this.fit();
    const loop = (ms: number) => {
      this.tick(ms / 1000);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  dispose(): void {
    this.matchId++;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKey);
    this.root.remove();
  }

  /** Who is fighting right now. */
  get legends(): { you: LegendId; foe: FoeId } {
    return { you: this.youL.id, foe: this.foeL.id };
  }

  private fit(): void {
    const w = this.root.clientWidth || window.innerWidth;
    const h = this.root.clientHeight || window.innerHeight;
    const s = Math.min(w / STAGE_W, h / STAGE_H);
    this.frame.style.transform = `scale(${s}) translate(-50%, -50%)`;
  }

  private buildHud(): void {
    const hud = div('bib-hud');
    const plate = (x: number) => {
      const p = div('bib-plate');
      p.style.left = `${x}px`;
      p.style.bottom = `${STAGE_H - PLATE_BOTTOM_Y}px`;
      p.innerHTML = `<div class="bib-name"><span class="bib-pname"></span><span class="bib-years"></span></div><div class="bib-bar"><div class="bib-fill"></div><div class="bib-hp"></div></div><div class="bib-badges">${['shield', 'charge', 'glow', 'dodge', 'weak', 'device', 'double', 'slow']
        .map((b) => `<span class="bib-badge ${b}" hidden></span>`)
        .join('')}</div>`;
      return p;
    };
    const youPlate = plate(YOU_X);
    const foePlate = plate(FOE_X);
    const intent = document.createElement('button');
    intent.type = 'button';
    intent.className = 'bib-intent';
    intent.addEventListener('click', () => this.showIntentFact());
    const spark = div('bib-spark', '<div><b>3/3</b><span>SPARK</span></div>');
    const deck = div('bib-pile deck', '<b>0</b><small>DRAW PILE</small>');
    const discard = div('bib-pile discard', '<b>0</b><small>DISCARD</small>');
    const end = document.createElement('button');
    end.type = 'button';
    end.className = 'bib-end';
    end.textContent = 'End turn';
    end.addEventListener('click', () => this.endTurn());
    const fact = div('bib-fact');
    const toast = div('bib-toast');
    const hand = div('bib-hand');
    const help = div('bib-help');
    const over = div('bib-over');
    over.hidden = true;
    hud.append(youPlate, foePlate, intent, spark, deck, discard, end, help, fact, toast, hand, over);
    this.frame.append(hud);
    this.el = { youPlate, foePlate, intent, spark, deck, discard, end, fact, toast, hand, over, help };
  }

  /** Pick the two Legends for the next match and start it. */
  setLegends(you: LegendId, foe: LegendId): void {
    this.runMatch = null;
    this.youL = legend(you);
    this.foeL = foeDef(foe);
    this.you?.reset();
    this.foe?.reset();
    this.newMatch();
  }

  /** Play one match of a run: your run deck and Resolve against a run opponent. */
  startRunMatch(you: LegendId, foe: FoeId, run: RunMatch): void {
    this.youL = legend(you);
    this.foeL = foeDef(foe);
    this.you?.reset();
    this.foe?.reset();
    this.runMatch = run;
    this.closePanel();
    this.newMatch();
    if (run.rival) this.toast(`Rival match: ${this.foeL.short}`, 1.8);
  }

  get inRunMatch(): boolean {
    return !!this.runMatch;
  }

  newMatch(): void {
    this.matchId++;
    this.busy = false;
    this.fx.remove();
    this.effects = [];
    this.you?.group.remove();
    this.foe?.group.remove();
    const puppet = (id: FoeId) => (id === 'tesla' ? teslaRig : id === 'einstein' ? einsteinRig : null);
    const yp = puppet(this.youL.id);
    const fp = puppet(this.foeL.id);
    if (this.art === 'puppet' && yp && fp) {
      this.you = new FighterView(yp, YOU_X, 1, 0);
      this.foe = new FighterView(fp, FOE_X, -1, 1.7);
    } else {
      this.you = new SpriteFighterView(this.youL.sprites, YOU_X, 1, 0, SPRITE_SCALE);
      this.foe = new SpriteFighterView(this.foeL.sprites, FOE_X, -1, 0.9, SPRITE_SCALE);
    }
    this.svg.append(this.you.group, this.foe.group, this.fx);
    this.svg.setAttribute('aria-label', `${this.youL.name} and ${this.foeL.name} face each other in the Hall of Big Ideas`);
    this.boatEl.setAttribute('opacity', '0');
    const setName = (plate: HTMLElement, l: { name: string; years: string; glow: string }) => {
      plate.querySelector('.bib-pname')!.textContent = l.name;
      plate.querySelector('.bib-years')!.textContent = l.years;
      plate.style.setProperty('--legend', l.glow);
    };
    setName(this.el.youPlate, this.youL);
    setName(this.el.foePlate, this.foeL);
    this.el.help.textContent = `Play cards to spend your Spark. The icon over ${this.foeL.short} shows ${possessive(this.foeL)} next move. Tap a card to read its true story, tap again to play it. Keys: 1 to 5, E to end the turn.`;
    this.el.over.hidden = true;
    this.el.over.innerHTML = '';
    this.el.hand.innerHTML = '';
    this.seen.clear();
    this.disp = freshDisplay(this.youL, this.foeL);
    const r = this.runMatch;
    const { state, events } = newDuel(this.seed++, {
      you: this.youL.id,
      foe: this.foeL.id,
      ...(r ? { deck: r.deck, hp: r.hp, maxHp: r.maxHp, foeHp: r.foeHp, foePower: r.foePower } : {}),
    });
    this.state = state;
    this.bars();
    void this.run(events);
  }

  private now = 0;
  private tick(t: number): void {
    this.now = t;
    this.you.update(t);
    this.foe.update(t);
    this.effects = this.effects.filter((f) => {
      const age = (t - f.t0) / f.life;
      if (age >= 1) {
        f.el.remove();
        return false;
      }
      f.tick(age, f.el);
      return true;
    });
  }

  /** Lets fx.ts draw into this stage's effect layer. */
  private fxHost: FxHost = { add: (el, life, tick) => this.addFx(el, life, tick) };
  /** The last card or move effect played (for tests). */
  lastFx = '';

  private addFx(el: SVGElement, life: number, tick: Fx['tick']): void {
    this.fx.append(el);
    const f: Fx = { el, t0: this.now, life, tick };
    tick(0, el);
    this.effects.push(f);
  }

  // ---- effects -------------------------------------------------------------

  private arc(from: () => [number, number], to: [number, number], color: string, life = 0.4): void {
    const g = svgEl('g');
    const glow = svgEl('path', { fill: 'none', stroke: color, 'stroke-width': 16, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.35 });
    const core = svgEl('path', { fill: 'none', stroke: '#ffffff', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const fork = svgEl('path', { fill: 'none', stroke: color, 'stroke-width': 3, 'stroke-linecap': 'round' });
    g.append(glow, core, fork);
    this.addFx(g, life, (age) => {
      const a = from();
      const d = jagged(a, to, 12, 46);
      glow.setAttribute('d', d);
      core.setAttribute('d', d);
      const mid: [number, number] = [(a[0] + to[0]) / 2, (a[1] + to[1]) / 2];
      fork.setAttribute('d', jagged(mid, [mid[0] + 40, mid[1] + 90], 5, 18));
      g.setAttribute('opacity', String(1 - age * age));
    });
  }

  private burst(at: [number, number], color: string, size = 70): void {
    const g = svgEl('g', { transform: `translate(${at[0]},${at[1]})` });
    let d = '';
    for (let k = 0; k < 10; k++) {
      const r = (k / 10) * Math.PI * 2 + Math.random() * 0.3;
      d += `M${(Math.cos(r) * 18).toFixed(1)},${(Math.sin(r) * 18).toFixed(1)} L${(Math.cos(r) * size).toFixed(1)},${(Math.sin(r) * size).toFixed(1)} `;
    }
    const p = svgEl('path', { d, stroke: color, 'stroke-width': 7, 'stroke-linecap': 'round', fill: 'none' });
    const p2 = svgEl('path', { d, stroke: '#ffffff', 'stroke-width': 2.5, 'stroke-linecap': 'round', fill: 'none' });
    g.append(svgEl('circle', { r: 26, fill: color, opacity: 0.5 }), p, p2);
    this.addFx(g, 0.35, (age, el) => {
      el.setAttribute('transform', `translate(${at[0]},${at[1]}) scale(${0.6 + age * 0.8})`);
      el.setAttribute('opacity', String(1 - age));
    });
  }

  /** A soft glow that swells and fades: Glow ticking, healing, a Big Idea switching on. */
  private halo(at: [number, number], color: string, size = 120): void {
    const c = svgEl('circle', { r: size, fill: color, opacity: 0 });
    this.addFx(c, 0.6, (age, el) => {
      el.setAttribute('cx', String(at[0]));
      el.setAttribute('cy', String(at[1]));
      el.setAttribute('r', (size * (0.5 + age * 0.6)).toFixed(1));
      el.setAttribute('opacity', String(0.45 * Math.sin(age * Math.PI)));
    });
  }

  private popNumber(at: [number, number], text: string, color: string): void {
    const t = svgEl('text', {
      'text-anchor': 'middle',
      'font-family': "'Fredoka', sans-serif",
      'font-weight': 700,
      'font-size': 56,
      fill: color,
      stroke: '#1f1a24',
      'stroke-width': 6,
      'paint-order': 'stroke',
    });
    t.textContent = text;
    const x = at[0] + (Math.random() * 40 - 20);
    this.addFx(t, 0.9, (age, el) => {
      el.setAttribute('x', x.toFixed(1));
      el.setAttribute('y', (at[1] - 40 - age * 70).toFixed(1));
      el.setAttribute('opacity', String(age < 0.7 ? 1 : 1 - (age - 0.7) / 0.3));
    });
  }

  // ---- HUD -----------------------------------------------------------------

  private bars(): void {
    const s = this.state;
    const setPlate = (plate: HTMLElement, f: { hp: number; maxHp: number; shield: number }, b: Badges) => {
      (plate.querySelector('.bib-fill') as HTMLElement).style.width = `${(100 * f.hp) / f.maxHp}%`;
      plate.querySelector('.bib-hp')!.textContent = `${f.hp} / ${f.maxHp}`;
      const badge = (cls: string, show: boolean, text: string) => {
        const el = plate.querySelector(`.bib-badge.${cls}`) as HTMLElement;
        el.hidden = !show;
        el.textContent = text;
      };
      badge('shield', f.shield > 0, `${f.shield} Shield`);
      badge('charge', b.charge > 0, `${b.charge} Charge`);
      badge('glow', b.glow > 0, `${b.glow} Glow`);
      badge('dodge', b.dodge > 0, b.dodge > 1 ? `Dodge \u00d7${b.dodge}` : 'Dodge');
      badge('weak', b.weak > 0, `-${b.weak} per hit`);
      const names = [...new Set(b.devices)].map((n) => {
        const k = b.devices.filter((d) => d === n).length;
        return k > 1 ? `${n} \u00d7${k}` : n;
      });
      badge('device', names.length > 0, names.join(', '));
      badge('double', b.double, 'Double!');
      badge('slow', b.slowed, 'Slowed');
    };
    setPlate(this.el.youPlate, this.disp.you, this.disp.badges.you);
    setPlate(this.el.foePlate, this.disp.foe, this.disp.badges.foe);
    this.el.spark.querySelector('b')!.textContent = `${this.disp.spark}/3`;
    this.el.deck.querySelector('b')!.textContent = String(this.disp.deck);
    this.el.discard.querySelector('b')!.textContent = String(this.disp.discard);
    (this.el.end as HTMLButtonElement).disabled = this.busy || !!s.over;
  }

  /** What the HUD shows, updated as events play back (the rules run ahead). */
  private disp = freshDisplay(legend('tesla'), legend('einstein'));

  /** The number shown on a move's icon: damage, damage times hits, or +Shield. */
  private intentNum(intent: Intent): string {
    return intent.kind === 'shield' || intent.kind === 'dodge' || intent.kind === 'heal'
      ? `+${intent.amount}`
      : intent.kind === 'glow'
        ? intent.amount > 0
          ? `${intent.amount}+${intent.glow ?? 0}`
          : `+${intent.glow ?? 0}`
        : intent.kind === 'device'
          ? ''
          : intent.times
            ? `${intent.amount}\u00d7${intent.times}`
            : intent.kind === 'emc2'
              ? `${intent.amount}+`
              : String(intent.amount);
  }

  /** Over the opponent's head: every card it will play next turn. */
  private intentView(turn: Intent[]): void {
    const chips = turn.map((i) => `<span class="bib-ichip">${INTENT_ICON[i.kind] ?? INTENT_ICON.attack}<span class="bib-num">${this.intentNum(i)}</span></span>`).join('<span class="bib-iplus">+</span>');
    this.el.intent.classList.toggle('combo', turn.length > 1);
    this.el.intent.innerHTML = `${chips}<span class="bib-iname">${turn.map((i) => i.name).join(' + ')}</span>`;
    this.el.intent.setAttribute('aria-label', `${this.foeL.short}'s next turn: ${turn.map((i) => `${i.name}. ${i.text}`).join(' Then ')}`);
  }

  private showIntentFact(): void {
    const turn = currentTurn(this.state);
    const lead = turn.length > 1 ? `<b>Next turn, ${turn.length} cards:</b> ` : '<b>Next:</b> ';
    this.fact(`${lead}${turn.map((i) => `<b>${i.name}.</b> ${i.text}`).join(' ')} <b>${turn[0].year}:</b> ${turn[0].fact}`, 6);
  }

  /** The card a foe plays, shown big beside it for a moment: a Legend's own card, or a villain's move card. */
  private showFoeCard(i: Intent, step: number, of: number): void {
    const own = isLegend(this.foeL.id) ? Object.values(legend(this.foeL.id).cards).find((c) => c.name === i.name) : undefined;
    const el = own ? cardElement(own) : foeCardElement(i, this.foeL.glow, this.foeL.short);
    el.tabIndex = -1;
    el.setAttribute('aria-hidden', 'true');
    const box = div('bib-foecard');
    box.style.setProperty('--slot', String(of > 1 ? step - (of - 1) / 2 : 0));
    if (of > 1) box.append(div('bib-foecard-count', `${step + 1} of ${of}`));
    box.append(el);
    this.frame.querySelector('.bib-hud')!.append(box);
    window.setTimeout(() => box.remove(), 1500);
  }

  private factTimer = 0;
  private fact(html: string, seconds = 0): void {
    this.el.fact.innerHTML = html;
    this.el.fact.classList.add('show');
    clearTimeout(this.factTimer);
    if (seconds) this.factTimer = window.setTimeout(() => this.el.fact.classList.remove('show'), seconds * 1000);
  }

  private hideFact(): void {
    this.el.fact.classList.remove('show');
  }

  private toastTimer = 0;
  private toast(text: string, seconds = 1.2): void {
    this.el.toast.textContent = text;
    this.el.toast.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.el.toast.classList.remove('show'), seconds * 1000);
  }

  private renderHand(hand: string[]): void {
    this.el.hand.innerHTML = '';
    this.picked = -1;
    this.hovered = -1;
    const n = hand.length;
    hand.forEach((id, i) => {
      const c = card(id);
      const el = cardElement(c);
      el.dataset.index = String(i);
      el.style.transform = this.cardTransform(i, n, false);
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        // Lift the card under the mouse so its whole rules text shows before it is played.
        this.hovered = i;
        this.cardFact(c);
        this.refreshHand();
      });
      el.addEventListener('pointerleave', (e) => {
        if (e.pointerType !== 'mouse') return;
        if (this.hovered === i) this.hovered = -1;
        if (this.picked < 0) this.hideFact();
        this.refreshHand();
      });
      el.addEventListener('click', (e) => {
        const pe = e as PointerEvent;
        const touch = pe.pointerType === 'touch' || pe.pointerType === 'pen';
        if (touch && this.picked !== i) this.pick(i);
        else this.play(i);
      });
      this.el.hand.append(el);
    });
    this.refreshHand();
  }

  private cardTransform(i: number, n: number, up: boolean): string {
    const mid = (n - 1) / 2;
    const off = i - mid;
    const spread = n > 6 ? 118 : n > 5 ? 138 : 158;
    const x = off * spread;
    const y = Math.abs(off) * 10 - (up ? 70 : 0);
    const r = up ? 0 : off * 4;
    return `translate(${x}px, ${y}px) rotate(${r}deg)${up ? ' scale(1.12)' : ''}`;
  }

  private refreshHand(): void {
    const cards = [...this.el.hand.querySelectorAll<HTMLButtonElement>('.bib-card')];
    cards.forEach((el, i) => {
      el.classList.toggle('cant', !canPlay(this.state, i) || this.busy);
      const up = i === this.picked || (this.picked < 0 && i === this.hovered);
      el.classList.toggle('picked', i === this.picked);
      el.classList.toggle('lifted', up);
      el.style.transform = this.cardTransform(i, cards.length, up);
    });
  }

  private cardFact(c: CardDef): void {
    this.fact(`<b>${c.year}: ${c.name}.</b> ${c.fact}`);
  }

  private pick(i: number): void {
    this.picked = i;
    const id = this.state.hand[i];
    if (id) this.cardFact(card(id));
    this.refreshHand();
  }

  private key(e: KeyboardEvent): void {
    if (!this.el.over.hidden) return;
    if (e.key >= '1' && e.key <= '9') {
      const i = Number(e.key) - 1;
      if (this.picked === i) this.play(i);
      else this.pick(i);
    } else if (e.key === 'Enter' && this.picked >= 0) this.play(this.picked);
    else if (e.key === 'e' || e.key === 'E') this.endTurn();
  }

  private play(i: number): void {
    if (this.busy || this.state.over) return;
    if (!canPlay(this.state, i)) {
      if (this.state.hand[i]) this.toast('Not enough Spark');
      return;
    }
    const id = this.state.hand[i];
    this.seen.add(id);
    const el = this.el.hand.children[i] as HTMLElement | undefined;
    el?.classList.add('leaving');
    const events = playCard(this.state, i);
    void this.run(events, () => this.renderHand(this.state.hand));
  }

  private endTurn(): void {
    if (this.busy || this.state.over) return;
    void this.run(endTurn(this.state));
  }

  /** Play a list of rule events back as animation, then unlock input. */
  private async run(events: DuelEvent[], after?: () => void): Promise<void> {
    const id = this.matchId;
    this.busy = true;
    this.refreshHand();
    this.bars();
    for (const e of events) {
      if (id !== this.matchId) return;
      await this.show(e);
    }
    if (id !== this.matchId) return;
    this.busy = false;
    after?.();
    this.refreshHand();
    this.bars();
  }

  private fighter(side: Side): Fighter {
    return side === 'you' ? this.you : this.foe;
  }

  private legendOf(side: Side): { glow: string } {
    return side === 'you' ? this.youL : this.foeL;
  }

  private async show(e: DuelEvent): Promise<void> {
    const d = this.disp;
    switch (e.t) {
      case 'turn':
        if (e.turn > 1) this.toast(`Turn ${e.turn}`, 0.8);
        return;
      case 'spark':
      case 'gainSpark':
        d.spark = e.spark;
        if (e.t === 'gainSpark') this.popNumber(this.you.handPoint(), '+1 Spark', '#ffd98a');
        this.bars();
        return;
      case 'draw':
        d.deck = e.deck;
        d.discard = e.discard;
        this.renderHand(e.hand);
        this.bars();
        await wait(0.2);
        return;
      case 'shuffle':
        this.toast('Discard pile shuffled into your deck', 1.2);
        await wait(0.4);
        return;
      case 'play': {
        const c = card(e.card);
        d.spark = e.spark;
        this.bars();
        this.cardFact(c);
        const len = this.you.play(c.move, this.now);
        const kind = fxForCard(c);
        this.lastFx = kind;
        if (isTravel(kind)) {
          // Let the clip wind up, then send the card's own effect across.
          await wait(len * 0.3);
          await wait(playTravel(this.fxHost, kind, this.you.handPoint(), this.foe.chestPoint(), this.youL.glow));
        } else {
          await wait(c.move === 'guard' ? 0.1 : len * 0.25);
          playSelf(this.fxHost, kind, this.you.chestPoint(), this.you.handPoint(), this.youL.glow, 1);
          await wait(0.3);
        }
        return;
      }
      case 'hit': {
        const target = this.fighter(e.target);
        const owner = this.legendOf(e.target === 'foe' ? 'you' : 'foe');
        const at = target.chestPoint();
        const ownerX = e.target === 'foe' ? YOU_X : FOE_X;
        const isDevice = [...this.state.you.devices, ...this.state.foe.devices].some((dv) => dv.id === e.source);
        // The card or move already sent its own effect across (see fx.ts);
        // here only Glow and Big Ideas need something drawn.
        if (e.source === 'glow') {
          this.halo(at, GLOW_COLOR, 110);
        } else if (isDevice) {
          this.arc(() => [ownerX - (e.target === 'foe' ? 150 : -150), FLOOR_Y - 20], at, owner.glow);
        }
        await wait(0.06);
        this.burst(at, e.source === 'glow' ? GLOW_COLOR : owner.glow, 60);
        target.play('hit', this.now);
        const lost = e.amount - e.blocked;
        if (e.blocked > 0) this.popNumber([at[0], at[1] - 50], `${e.blocked} blocked`, '#8fd6e6');
        if (lost > 0) this.popNumber(at, `-${lost}`, e.source === 'glow' ? GLOW_COLOR : '#ff8a70');
        const f = e.target === 'foe' ? d.foe : d.you;
        f.hp = e.hp;
        f.shield = e.shield;
        if (e.target === 'foe') d.badges.you.double = false;
        this.bars();
        await wait(0.38);
        return;
      }
      case 'miss': {
        const at = this.fighter(e.target).chestPoint();
        this.popNumber(at, 'Miss!', '#ffd678');
        this.fighter(e.target).play('guard', this.now);
        d.badges[e.target].dodge = Math.max(0, d.badges[e.target].dodge - 1);
        this.bars();
        await wait(0.4);
        return;
      }
      case 'shield': {
        const who = this.fighter(e.who);
        if (e.who === 'foe') who.play('guard', this.now);
        const f = e.who === 'you' ? d.you : d.foe;
        f.shield = e.shield;
        this.popNumber(who.chestPoint(), `+${e.amount} Shield`, '#8fd6e6');
        this.bars();
        await wait(0.45);
        return;
      }
      case 'heal': {
        const who = this.fighter(e.who);
        (e.who === 'you' ? d.you : d.foe).hp = e.hp;
        this.halo(who.chestPoint(), '#8fe08a');
        if (e.amount > 0) this.popNumber(who.chestPoint(), `+${e.amount}`, '#8fe08a');
        this.bars();
        await wait(0.4);
        return;
      }
      case 'charge':
        d.badges.you.charge = e.charge;
        if (e.charge > 0) this.popNumber(this.you.handPoint(), '+Charge', '#bff0ff');
        this.bars();
        await wait(0.2);
        return;
      case 'double':
        d.badges.you.double = true;
        this.toast('Next attack deals double!', 1.2);
        this.bars();
        await wait(0.3);
        return;
      case 'glow':
        d.badges[e.who].glow = e.glow;
        if (e.amount > 0) {
          this.halo(this.fighter(e.who).chestPoint(), GLOW_COLOR, 90);
          this.popNumber(this.fighter(e.who).chestPoint(), `+${e.amount} Glow`, GLOW_COLOR);
          await wait(0.35);
        }
        this.bars();
        return;
      case 'weaken':
        d.badges.foe.weak = e.amount;
        this.toast(`${this.foeL.short}'s next move: ${e.amount} less with each hit`, 1.4);
        this.bars();
        await wait(0.4);
        return;
      case 'dodge':
        d.badges[e.who].dodge += 1;
        this.toast(e.who === 'you' ? 'The next hit against you will miss' : `${this.foeL.short} will see your next hit coming`, 1.4);
        this.bars();
        await wait(0.4);
        return;
      case 'device': {
        d.badges[e.who].devices = [...d.badges[e.who].devices, e.device.name];
        if (e.who === 'you' && e.device.id === 'boat') this.boatEl.setAttribute('opacity', '1');
        const x = e.who === 'you' ? YOU_X - 150 : FOE_X + 150;
        this.halo([x, FLOOR_Y - 60], this.legendOf(e.who).glow, 90);
        this.toast(`Big Idea: ${e.device.name} joins the fight`, 1.3);
        this.bars();
        await wait(0.45);
        return;
      }
      case 'deviceAct': {
        const x = e.who === 'you' ? YOU_X - 150 : FOE_X + 150;
        this.halo([x, FLOOR_Y - 60], this.legendOf(e.who).glow, 70);
        await wait(0.15);
        return;
      }
      case 'slow':
        d.badges.you.slowed = true;
        this.toast('Slowed: 1 less Spark next turn', 1.4);
        this.bars();
        await wait(0.5);
        return;
      case 'discard':
        d.discard = e.discard;
        this.el.hand.innerHTML = '';
        this.bars();
        return;
      case 'status':
        d.badges = { you: e.you, foe: e.foe };
        d.you.shield = e.you.shield;
        d.foe.shield = e.foe.shield;
        this.bars();
        return;
      case 'foeTurn': {
        const i = e.intent;
        this.fact(`<b>${this.foeL.short}: ${i.name}.</b> ${i.fact}`);
        this.toast(e.of > 1 ? `${this.foeL.short} plays ${i.name} (${e.step + 1} of ${e.of})` : `${this.foeL.short} plays ${i.name}`, 1.1);
        this.showFoeCard(i, e.step, e.of);
        await wait(0.45);
        const move = i.kind === 'attack' || i.kind === 'pierce' ? 'strike' : i.kind === 'shield' || i.kind === 'dodge' || i.kind === 'heal' ? 'guard' : 'cast';
        const kind = fxForIntent(this.foeL.id, i);
        this.lastFx = kind;
        if (move !== 'guard') this.foe.play(move, this.now);
        if (isTravel(kind)) {
          await wait(0.35);
          await wait(playTravel(this.fxHost, kind, this.foe.handPoint(), this.you.chestPoint(), this.foeL.glow));
        } else {
          await wait(0.15);
          playSelf(this.fxHost, kind, this.foe.chestPoint(), this.foe.handPoint(), this.foeL.glow, -1);
          await wait(0.3);
        }
        return;
      }
      case 'intent':
        this.intentView(e.turn);
        return;
      case 'shieldReset':
        (e.who === 'you' ? d.you : d.foe).shield = 0;
        this.bars();
        return;
      case 'over':
        await this.finish(e.winner);
        return;
    }
  }

  // ---- menus ---------------------------------------------------------------

  showPanel(panel: HTMLElement): void {
    this.el.over.innerHTML = '';
    this.el.over.append(panel);
    this.el.over.hidden = false;
    this.hideFact();
    (panel.querySelector('button') as HTMLButtonElement | null)?.focus();
  }

  closePanel(): void {
    this.el.over.hidden = true;
    this.el.over.innerHTML = '';
  }

  /** The title card shown over the arena before the first match. */
  showIntro(): void {
    this.showPanel(
      titlePanel({
        choose: () => this.showSelect(),
        quick: () => {
          this.closePanel();
          if (this.youL.id !== 'tesla' || this.foeL.id !== 'einstein') this.setLegends('tesla', 'einstein');
        },
        notebook: () => this.showNotebook(this.youL.id, () => this.showIntro()),
        ...(this.runMenu ? { run: this.runMenu.start, resume: this.runMenu.resume } : {}),
        ...(this.storyMenu ? { story: this.storyMenu.start, storyLabel: this.storyMenu.label } : {}),
      }),
    );
  }

  /** Pick your Legend, then the opponent, then start the match. */
  showSelect(): void {
    this.showPanel(
      selectPanel({
        heading: this.storyMenu ? 'Training Room: choose your Legend' : 'Choose your Legend',
        sub: this.storyMenu ? 'A friendly practice match between two Legends. You play their cards: every card is something they really did.' : 'You play their cards. Every card is something they really did.',
        exclude: null,
        pick: (you) => {
          this.showPanel(
            selectPanel({
              heading: `${legend(you).short} will face...`,
              sub: 'Pick the opponent. Their next move always shows over their head.',
              exclude: you,
              pick: (foe) => {
                this.closePanel();
                this.setLegends(you, foe);
              },
              back: () => this.showSelect(),
              notebook: (id) => this.showNotebook(id, () => this.showSelect()),
            }),
          );
        },
        back: () => this.showIntro(),
        notebook: (id) => this.showNotebook(id, () => this.showSelect()),
      }),
    );
  }

  /** The Legend's Notebook: their life, the hard parts, every card and move, and the sources. */
  showNotebook(id: LegendId, back: () => void): void {
    this.showPanel(notebookPanel(id, (other) => this.showNotebook(other, back), back));
  }

  private async finish(winner: Side): Promise<void> {
    const id = this.matchId;
    const loser = winner === 'you' ? this.foe : this.you;
    const champ = winner === 'you' ? this.you : this.foe;
    await wait(0.4);
    if (id !== this.matchId) return;
    loser.play('tapOut', this.now);
    loser.holdLast();
    await wait(0.5);
    if (id !== this.matchId) return;
    champ.play('victory', this.now);
    champ.holdLast();
    this.el.hand.innerHTML = '';
    this.hideFact();
    await wait(1.2);
    if (id !== this.matchId) return;
    const you = this.youL;
    const foe = this.foeL;
    const loserL = winner === 'you' ? foe : you;
    const facts = [...this.seen].map((cid) => card(cid)).map((c) => `<li><b>${c.year}, ${c.name}:</b> ${c.fact}</li>`);
    const run = this.runMatch;
    if (run) {
      this.runMatch = null;
      const won = winner === 'you';
      const hp = this.state.you.hp;
      const panel = div('bib-panel');
      const bad = isVillain(foe.id) ? villain(foe.id) : null;
      const heading = bad && won ? bad.defeat : `${loserL.short} ${bad && !won ? 'wins this round' : 'taps out'}. ${won ? 'You win!' : 'Good match!'}`;
      const line = run.story ? (won ? run.story.won : run.story.lost) : won ? `You finish with ${hp} of ${run.maxHp} Resolve.` : `${foe.short} wins this one. Your run ends here, and you keep the Idea Points you earned.`;
      const truth = bad ? `<li><b>The truth about ${bad.standsFor}:</b> ${bad.truth}</li>` : '';
      panel.innerHTML = `<h2>${heading}</h2>
        <p>${line}</p>
        <h3>What really happened</h3><ul>${truth}${facts.slice(0, bad ? 3 : 4).join('')}</ul>
        <div class="bib-buttons"><button type="button" data-act="go">Continue</button></div>`;
      panel.querySelector('[data-act="go"]')!.addEventListener('click', () => run.done(won, hp));
      this.showPanel(panel);
      this.bars();
      return;
    }
    const foeFacts = foe.intents.map((i) => `<li><b>${i.year}, ${i.name}:</b> ${i.fact}</li>`);
    const teslaEinstein = (you.id === 'tesla' && foe.id === 'einstein') || (you.id === 'einstein' && foe.id === 'tesla');
    const winLine = teslaEinstein
      ? 'The two shake hands. Two big ideas from the same years: Tesla’s alternating current powered the cities Einstein worked in.'
      : `The two shake hands. Every card you played is something ${you.short} really did.`;
    const loseLine = `The two shake hands. Try guarding before ${foe.short}’s big moves: ${possessive(foe)} next move always shows over ${possessive(foe)} head.`;
    const panel = div('bib-panel');
    panel.innerHTML = `<h2>${loserL.short} taps out. Good match!</h2>
      <p>${winner === 'you' ? winLine : loseLine}</p>
      <h3>What really happened</h3><ul>${facts.join('')}${foeFacts.join('')}</ul>
      <div class="bib-buttons"><button type="button" data-act="again">Play again</button><button type="button" class="alt" data-act="choose">Choose Legends</button><button type="button" class="alt" data-act="notebook">Legend’s Notebook</button></div>`;
    panel.querySelector('[data-act="again"]')!.addEventListener('click', () => {
      this.you.reset();
      this.foe.reset();
      this.newMatch();
    });
    panel.querySelector('[data-act="choose"]')!.addEventListener('click', () => this.showSelect());
    panel.querySelector('[data-act="notebook"]')!.addEventListener('click', () =>
      this.showNotebook(you.id, () => {
        this.you.reset();
        this.foe.reset();
        this.newMatch();
      }),
    );
    this.showPanel(panel);
    this.bars();
  }
}

export { cardElement, cardFigure, legendPortrait };
