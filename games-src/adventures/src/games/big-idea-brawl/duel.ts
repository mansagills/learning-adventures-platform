import type { CardDef, DeviceDef, FoeId, Intent, LegendId } from './cards';
import { foe as foeDef } from './foes';
import { ALL_CARDS, legend } from './roster';
import { refine } from './refine';

/**
 * The rules of one match, with no drawing in them: draw 5, 3 Spark a turn,
 * play cards, end the turn, then the opponent does what its move showed.
 * Every action returns a list of events that the stage plays back as
 * animation, each carrying the numbers after it happened.
 */

export type Side = 'you' | 'foe';

export interface Fighter {
  hp: number;
  maxHp: number;
  shield: number;
  /** Hurts at the start of this fighter's turn, around Shield, then fades by 1. */
  glow: number;
  /** Big Ideas in play: they act at the end of each of this fighter's turns. */
  devices: DeviceDef[];
  /** How many hits against this fighter will miss. */
  dodge: number;
}

export interface DuelState {
  you: Fighter & { charge: number; double: boolean; slowed: number };
  foe: Fighter & { intentIndex: number; weak: number };
  youLegend: LegendId;
  /** Who you face: a Legend, or one of the Collector's villains. */
  foeLegend: FoeId;
  deck: string[];
  hand: string[];
  discard: string[];
  /** Big Idea cards you have played: they stay in play instead of going back into the deck. */
  inPlay: string[];
  spark: number;
  turn: number;
  over: Side | null;
  rand: () => number;
  /** A tougher opponent's moves (a run's rival hits harder), in place of the Legend's own. */
  foeIntents?: Intent[];
  /** Whether the discard pile has gone back into the deck this turn. */
  shuffledThisTurn?: boolean;
}

/** What the badges under a name plate show. */
export interface Badges {
  shield: number;
  glow: number;
  dodge: number;
  devices: string[];
  charge: number;
  double: boolean;
  slowed: boolean;
  weak: number;
}

export type DuelEvent =
  | { t: 'draw'; hand: string[]; deck: number; discard: number }
  | { t: 'shuffle'; deck: number }
  | { t: 'spark'; spark: number }
  | { t: 'gainSpark'; spark: number }
  | { t: 'play'; card: string; spark: number }
  | { t: 'hit'; target: Side; amount: number; blocked: number; hp: number; shield: number; source: string; pierce?: boolean }
  | { t: 'miss'; target: Side; source: string }
  | { t: 'shield'; who: Side; amount: number; shield: number; source: string }
  | { t: 'heal'; who: Side; amount: number; hp: number }
  | { t: 'charge'; charge: number }
  | { t: 'double' }
  | { t: 'glow'; who: Side; amount: number; glow: number }
  | { t: 'weaken'; amount: number }
  | { t: 'dodge'; who: Side }
  | { t: 'device'; who: Side; device: DeviceDef; count: number }
  | { t: 'deviceAct'; who: Side; device: DeviceDef }
  | { t: 'slow'; amount: number }
  | { t: 'discard'; discard: number }
  /** One card of the opponent's turn: `step` of `of` (a villain can play two or three a turn). */
  | { t: 'foeTurn'; intent: Intent; step: number; of: number }
  /** The opponent's next turn: `intent` is its first card, `turn` every card it will play. */
  | { t: 'intent'; intent: Intent; turn: Intent[] }
  | { t: 'shieldReset'; who: Side }
  | { t: 'status'; you: Badges; foe: Badges }
  | { t: 'turn'; turn: number }
  | { t: 'over'; winner: Side };

export const HAND_SIZE = 5;
export const SPARK_PER_TURN = 3;

/** A small seeded random number generator (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(list: T[], rand: () => number): T[] {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const refinedCache = new Map<string, CardDef>();

export function card(id: string): CardDef {
  if (id.endsWith('+')) {
    let r = refinedCache.get(id);
    if (!r) {
      r = refine(card(id.slice(0, -1)));
      refinedCache.set(id, r);
    }
    return r;
  }
  const c = ALL_CARDS[id];
  if (!c) throw new Error(`No card ${id}`);
  return c;
}

/** The opponent's turns: groups of moves played together. */
export function foeTurns(s: Pick<DuelState, 'foeIntents' | 'foeLegend'>): Intent[][] {
  if (s.foeIntents) return s.foeIntents.map((i) => [i]);
  const f = foeDef(s.foeLegend);
  if (!f.turns) return f.intents.map((i) => [i]);
  const byId = new Map(f.intents.map((i) => [i.id, i]));
  return f.turns.map((ids) =>
    ids.map((id) => {
      const i = byId.get(id);
      if (!i) throw new Error(`${f.id} has no move ${id}`);
      return i;
    }),
  );
}

/** Every move the opponent will play on its next turn. */
export function currentTurn(s: DuelState): Intent[] {
  const list = foeTurns(s);
  return list[s.foe.intentIndex % list.length];
}

/** The first move of the opponent's next turn. */
export function currentIntent(s: DuelState): Intent {
  return currentTurn(s)[0];
}

function intentEvent(s: DuelState): DuelEvent {
  const turn = currentTurn(s);
  return { t: 'intent', intent: turn[0], turn };
}

export function badges(s: DuelState): { you: Badges; foe: Badges } {
  const you = s.you;
  const foe = s.foe;
  return {
    you: { shield: you.shield, glow: you.glow, dodge: you.dodge, devices: you.devices.map((d) => d.name), charge: you.charge, double: you.double, slowed: you.slowed > 0, weak: 0 },
    foe: { shield: foe.shield, glow: foe.glow, dodge: foe.dodge, devices: foe.devices.map((d) => d.name), charge: 0, double: false, slowed: false, weak: foe.weak },
  };
}

function status(s: DuelState): DuelEvent {
  return { t: 'status', ...badges(s) };
}

export interface DuelOptions {
  you?: LegendId;
  foe?: FoeId;
  /** Your deck, if not your Legend's starting deck (a run's deck). */
  deck?: string[];
  /** Your Resolve now and at most, if not your Legend's own (a run carries it between matches). */
  hp?: number;
  maxHp?: number;
  /** The opponent's Resolve, if not their own. */
  foeHp?: number;
  /** Extra damage on every hit of the opponent's attacks (a run's rivals). */
  foePower?: number;
}

/** The opponent's moves with `power` added to each hit that deals damage. */
export function powered(intents: Intent[], power: number): Intent[] {
  if (!power) return intents;
  return intents.map((i) => (i.amount > 0 && i.kind !== 'shield' && i.kind !== 'heal' && i.kind !== 'dodge' ? { ...i, amount: i.amount + power } : i));
}

export function newDuel(seed = 1, opts: DuelOptions = {}): { state: DuelState; events: DuelEvent[] } {
  const rand = seeded(seed);
  const youL = legend(opts.you ?? 'tesla');
  const foeL = foeDef(opts.foe ?? (youL.id === 'einstein' ? 'tesla' : 'einstein'));
  if (youL.id === foeL.id) throw new Error('A Legend cannot fight themselves');
  const state: DuelState = {
    you: { hp: opts.hp ?? youL.hp, maxHp: opts.maxHp ?? youL.hp, shield: 0, glow: 0, devices: [], dodge: 0, charge: 0, double: false, slowed: 0 },
    foe: { hp: opts.foeHp ?? foeL.foeHp, maxHp: opts.foeHp ?? foeL.foeHp, shield: 0, glow: 0, devices: [], dodge: 0, intentIndex: 0, weak: 0 },
    youLegend: youL.id,
    foeLegend: foeL.id,
    deck: shuffle(opts.deck ?? youL.deck, rand),
    hand: [],
    discard: [],
    inPlay: [],
    spark: 0,
    turn: 0,
    over: null,
    rand,
    ...(opts.foePower ? { foeIntents: powered(foeL.intents, opts.foePower) } : {}),
  };
  const events: DuelEvent[] = [intentEvent(state)];
  events.push(...startTurn(state));
  return { state, events };
}

function drawCards(s: DuelState, n: number): DuelEvent[] {
  const ev: DuelEvent[] = [];
  for (let k = 0; k < n; k++) {
    if (s.deck.length === 0) {
      // The discard pile goes back in at most once a turn, so free draw cards cannot loop forever.
      if (s.discard.length === 0 || s.shuffledThisTurn) break;
      s.shuffledThisTurn = true;
      s.deck = shuffle(s.discard, s.rand);
      s.discard = [];
      ev.push({ t: 'shuffle', deck: s.deck.length });
    }
    s.hand.push(s.deck.pop()!);
  }
  ev.push({ t: 'draw', hand: s.hand.slice(), deck: s.deck.length, discard: s.discard.length });
  return ev;
}

/** Glow hurts at the start of its fighter's turn, around Shield, then fades by 1. */
function glowTick(s: DuelState, who: Side): DuelEvent[] {
  const f = who === 'you' ? s.you : s.foe;
  if (f.glow <= 0 || s.over) return [];
  const ev = hurt(s, who, f.glow, 'glow', true);
  f.glow -= 1;
  ev.push({ t: 'glow', who, amount: -1, glow: f.glow });
  return ev;
}

function startTurn(s: DuelState): DuelEvent[] {
  s.turn += 1;
  s.shuffledThisTurn = false;
  const ev: DuelEvent[] = [{ t: 'turn', turn: s.turn }];
  if (s.you.shield > 0) {
    s.you.shield = 0;
    ev.push({ t: 'shieldReset', who: 'you' });
  }
  ev.push(...glowTick(s, 'you'));
  if (s.over) return ev;
  s.you.double = false;
  s.spark = Math.max(0, SPARK_PER_TURN - s.you.slowed);
  s.you.slowed = 0;
  ev.push({ t: 'spark', spark: s.spark });
  ev.push(...drawCards(s, HAND_SIZE));
  ev.push(status(s));
  return ev;
}

/** Damage to one side: a dodge makes it miss, Shield soaks up the rest first (unless it goes around). */
function hurt(s: DuelState, target: Side, amount: number, source: string, pierce = false): DuelEvent[] {
  const f = target === 'you' ? s.you : s.foe;
  if (f.dodge > 0 && source !== 'glow') {
    f.dodge -= 1;
    return [{ t: 'miss', target, source }];
  }
  const blocked = pierce ? 0 : Math.min(f.shield, amount);
  f.shield -= blocked;
  f.hp = Math.max(0, f.hp - (amount - blocked));
  const ev: DuelEvent[] = [{ t: 'hit', target, amount, blocked, hp: f.hp, shield: f.shield, source, ...(pierce ? { pierce: true } : {}) }];
  if (f.hp === 0 && !s.over) {
    s.over = target === 'you' ? 'foe' : 'you';
    ev.push({ t: 'over', winner: s.over });
  }
  return ev;
}

function heal(f: Fighter, amount: number): number {
  const before = f.hp;
  f.hp = Math.min(f.maxHp, f.hp + amount);
  return f.hp - before;
}

export function canPlay(s: DuelState, handIndex: number): boolean {
  const id = s.hand[handIndex];
  return !s.over && id !== undefined && card(id).cost <= s.spark;
}

export function playCard(s: DuelState, handIndex: number): DuelEvent[] {
  if (!canPlay(s, handIndex)) return [];
  const id = s.hand[handIndex];
  const c = card(id);
  s.hand.splice(handIndex, 1);
  s.spark -= c.cost;
  const ev: DuelEvent[] = [{ t: 'play', card: id, spark: s.spark }];
  const you = s.you;
  for (const e of c.effects) {
    if (s.over) break;
    switch (e.kind) {
      case 'damage': {
        let amount = e.amount + (e.perCharge ?? 0) * you.charge + (e.perDevice ?? 0) * you.devices.length + (e.perGlow ?? 0) * s.foe.glow;
        if (e.plusShield) amount += you.shield;
        if (e.spendCharge && you.charge > 0) {
          you.charge = 0;
          ev.push({ t: 'charge', charge: 0 });
        }
        const times = e.times ?? 1;
        const mult = you.double ? 2 : 1;
        for (let k = 0; k < times && !s.over; k++) ev.push(...hurt(s, 'foe', amount * mult, id, e.pierce));
        you.double = false;
        break;
      }
      case 'shield':
        you.shield += e.amount;
        ev.push({ t: 'shield', who: 'you', amount: e.amount, shield: you.shield, source: id });
        break;
      case 'charge':
        you.charge += e.amount;
        ev.push({ t: 'charge', charge: you.charge });
        break;
      case 'double':
        you.double = true;
        ev.push({ t: 'double' });
        break;
      case 'draw':
        ev.push(...drawCards(s, e.amount));
        break;
      case 'heal':
        ev.push({ t: 'heal', who: 'you', amount: heal(you, e.amount), hp: you.hp });
        break;
      case 'glow':
        s.foe.glow += e.amount;
        ev.push({ t: 'glow', who: 'foe', amount: e.amount, glow: s.foe.glow });
        break;
      case 'weaken':
        s.foe.weak += e.amount;
        ev.push({ t: 'weaken', amount: s.foe.weak });
        break;
      case 'dodge':
        you.dodge += 1;
        ev.push({ t: 'dodge', who: 'you' });
        break;
      case 'spark':
        s.spark += e.amount;
        ev.push({ t: 'gainSpark', spark: s.spark });
        break;
      case 'device':
        you.devices.push(e.device);
        ev.push({ t: 'device', who: 'you', device: e.device, count: you.devices.length });
        break;
    }
  }
  // A Big Idea stays in play; everything else goes to the discard pile.
  if (c.effects.some((e) => e.kind === 'device')) s.inPlay.push(id);
  else s.discard.push(id);
  ev.push(status(s));
  return ev;
}

/** Big Ideas act at the end of their owner's turn. */
function runDevices(s: DuelState, who: Side): DuelEvent[] {
  const ev: DuelEvent[] = [];
  const me = who === 'you' ? s.you : s.foe;
  const other: Side = who === 'you' ? 'foe' : 'you';
  for (const d of me.devices) {
    if (s.over) break;
    ev.push({ t: 'deviceAct', who, device: d });
    if (d.damage) ev.push(...hurt(s, other, d.damage, d.id));
    if (s.over) break;
    if (d.shield) {
      me.shield += d.shield;
      ev.push({ t: 'shield', who, amount: d.shield, shield: me.shield, source: d.id });
    }
    if (d.charge && who === 'you') {
      s.you.charge += d.charge;
      ev.push({ t: 'charge', charge: s.you.charge });
    }
    if (d.glow) {
      const o = who === 'you' ? s.foe : s.you;
      o.glow += d.glow;
      ev.push({ t: 'glow', who: other, amount: d.glow, glow: o.glow });
    }
  }
  return ev;
}

/** One of the opponent's moves. `stored` is the Shield it had before its turn (E = mc\u00b2 and Shield Slam use it). */
function foeMove(s: DuelState, intent: Intent, stored: number): DuelEvent[] {
  const ev: DuelEvent[] = [];
  const hit = (n: number) => Math.max(0, n - s.foe.weak);
  switch (intent.kind) {
    case 'attack':
      for (let k = 0; k < (intent.times ?? 1) && !s.over; k++) ev.push(...hurt(s, 'you', hit(intent.amount), intent.id));
      break;
    case 'pierce':
      ev.push(...hurt(s, 'you', hit(intent.amount), intent.id, true));
      break;
    case 'shield':
      s.foe.shield += intent.amount;
      ev.push({ t: 'shield', who: 'foe', amount: intent.amount, shield: s.foe.shield, source: intent.id });
      break;
    case 'emc2':
      ev.push(...hurt(s, 'you', hit(intent.amount + stored + s.foe.shield), intent.id));
      break;
    case 'slow':
      ev.push(...hurt(s, 'you', hit(intent.amount), intent.id));
      if (!s.over) {
        s.you.slowed = 1;
        ev.push({ t: 'slow', amount: 1 });
      }
      break;
    case 'device':
      if (intent.device) {
        s.foe.devices.push(intent.device);
        ev.push({ t: 'device', who: 'foe', device: intent.device, count: s.foe.devices.length });
      }
      break;
    case 'glow':
      if (intent.amount > 0) ev.push(...hurt(s, 'you', hit(intent.amount), intent.id));
      if (!s.over && intent.glow) {
        s.you.glow += intent.glow;
        ev.push({ t: 'glow', who: 'you', amount: intent.glow, glow: s.you.glow });
      }
      break;
    case 'heal':
      ev.push({ t: 'heal', who: 'foe', amount: heal(s.foe, intent.amount), hp: s.foe.hp });
      break;
    case 'dodge':
      s.foe.shield += intent.amount;
      ev.push({ t: 'shield', who: 'foe', amount: intent.amount, shield: s.foe.shield, source: intent.id });
      s.foe.dodge += 1;
      ev.push({ t: 'dodge', who: 'foe' });
      break;
  }
  return ev;
}

export function endTurn(s: DuelState): DuelEvent[] {
  if (s.over) return [];
  const ev: DuelEvent[] = [];
  ev.push(...runDevices(s, 'you'));
  s.discard.push(...s.hand);
  s.hand = [];
  ev.push({ t: 'discard', discard: s.discard.length });
  if (s.over) return ev;

  // The opponent's turn: Glow first, then do what the move showed.
  const turn = currentTurn(s);
  const stored = s.foe.shield;
  if (s.foe.shield > 0) {
    s.foe.shield = 0;
    ev.push({ t: 'shieldReset', who: 'foe' });
  }
  ev.push(...glowTick(s, 'foe'));
  if (s.over) return ev;
  turn.forEach((intent, step) => {
    if (s.over) return;
    ev.push({ t: 'foeTurn', intent, step, of: turn.length });
    ev.push(...foeMove(s, intent, stored));
  });
  if (!s.over) ev.push(...runDevices(s, 'foe'));
  if (s.over) return ev;
  s.foe.weak = 0;
  s.foe.intentIndex += 1;
  ev.push(intentEvent(s));
  ev.push(...startTurn(s));
  return ev;
}

/**
 * How the test player ranks a card: Spark and card draw first, then the
 * costliest. When the opponent will dodge the next hit, it pops the dodge
 * with its cheapest attack first, as a player reading the badge would.
 */
function botScore(c: CardDef, s: DuelState): number {
  if (c.effects.some((e) => e.kind === 'spark' || e.kind === 'draw')) return 100 - c.cost;
  if (s.foe.dodge > 0 && c.effects.some((e) => e.kind === 'damage')) return 50 - c.cost;
  return c.cost;
}

/** A simple player for tests: plays Spark and draw cards first, then the costliest it can afford. */
export function autoTurn(s: DuelState): DuelEvent[] {
  const ev: DuelEvent[] = [];
  for (;;) {
    let best = -1;
    for (let i = 0; i < s.hand.length; i++) if (canPlay(s, i) && (best < 0 || botScore(card(s.hand[i]), s) > botScore(card(s.hand[best]), s))) best = i;
    if (best < 0) break;
    ev.push(...playCard(s, best));
  }
  ev.push(...endTurn(s));
  return ev;
}

/** Plays whole matches with the test player and returns how often you win. */
export function winRate(you: LegendId, foe: FoeId, games = 200, maxTurns = 60, opts: Pick<DuelOptions, 'deck' | 'hp'> = {}): number {
  let wins = 0;
  for (let seed = 1; seed <= games; seed++) {
    const { state } = newDuel(seed, { you, foe, ...opts, ...(opts.hp ? { maxHp: opts.hp } : {}) });
    for (let g = 0; g < maxTurns && !state.over; g++) autoTurn(state);
    if (state.over === 'you') wins++;
  }
  return wins / games;
}
