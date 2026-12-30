import { EINSTEIN_INTENTS, TESLA_CARDS, TESLA_DECK, type CardDef, type Intent } from './cards';

/**
 * The rules of one test match, with no drawing in them: draw 5, 3 Spark a
 * turn, play cards, end the turn, then the opponent does what its intent
 * showed. Every action returns a list of events that the stage plays back
 * as animation, each carrying the numbers after it happened.
 */

export type Side = 'you' | 'foe';

export interface Fighter {
  hp: number;
  maxHp: number;
  shield: number;
}

export interface DuelState {
  you: Fighter & { charge: number; boats: number; double: boolean; slowed: number };
  foe: Fighter & { intentIndex: number };
  deck: string[];
  hand: string[];
  discard: string[];
  spark: number;
  turn: number;
  over: Side | null;
  rand: () => number;
}

export type DuelEvent =
  | { t: 'draw'; hand: string[]; deck: number; discard: number }
  | { t: 'shuffle'; deck: number }
  | { t: 'spark'; spark: number }
  | { t: 'play'; card: string; spark: number }
  | { t: 'hit'; target: Side; amount: number; blocked: number; hp: number; shield: number; source: string }
  | { t: 'shield'; who: Side; amount: number; shield: number; source: string }
  | { t: 'charge'; charge: number }
  | { t: 'double' }
  | { t: 'boat'; boats: number }
  | { t: 'slow'; amount: number }
  | { t: 'discard'; discard: number }
  | { t: 'foeTurn'; intent: Intent }
  | { t: 'intent'; intent: Intent }
  | { t: 'shieldReset'; who: Side }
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

export function card(id: string): CardDef {
  const c = TESLA_CARDS[id];
  if (!c) throw new Error(`No card ${id}`);
  return c;
}

export function currentIntent(s: DuelState): Intent {
  return EINSTEIN_INTENTS[s.foe.intentIndex % EINSTEIN_INTENTS.length];
}

export function newDuel(seed = 1): { state: DuelState; events: DuelEvent[] } {
  const rand = seeded(seed);
  const state: DuelState = {
    you: { hp: 50, maxHp: 50, shield: 0, charge: 0, boats: 0, double: false, slowed: 0 },
    foe: { hp: 72, maxHp: 72, shield: 0, intentIndex: 0 },
    deck: shuffle(TESLA_DECK, rand),
    hand: [],
    discard: [],
    spark: 0,
    turn: 0,
    over: null,
    rand,
  };
  const events: DuelEvent[] = [{ t: 'intent', intent: currentIntent(state) }];
  events.push(...startTurn(state));
  return { state, events };
}

function drawCards(s: DuelState, n: number): DuelEvent[] {
  const ev: DuelEvent[] = [];
  for (let k = 0; k < n; k++) {
    if (s.deck.length === 0) {
      if (s.discard.length === 0) break;
      s.deck = shuffle(s.discard, s.rand);
      s.discard = [];
      ev.push({ t: 'shuffle', deck: s.deck.length });
    }
    s.hand.push(s.deck.pop()!);
  }
  ev.push({ t: 'draw', hand: s.hand.slice(), deck: s.deck.length, discard: s.discard.length });
  return ev;
}

function startTurn(s: DuelState): DuelEvent[] {
  s.turn += 1;
  const ev: DuelEvent[] = [{ t: 'turn', turn: s.turn }];
  if (s.you.shield > 0) {
    s.you.shield = 0;
    ev.push({ t: 'shieldReset', who: 'you' });
  }
  s.you.double = false;
  s.spark = Math.max(0, SPARK_PER_TURN - s.you.slowed);
  s.you.slowed = 0;
  ev.push({ t: 'spark', spark: s.spark });
  ev.push(...drawCards(s, HAND_SIZE));
  return ev;
}

/** Damage to one side: Shield soaks it up first. */
function hurt(s: DuelState, target: Side, amount: number, source: string): DuelEvent[] {
  const f = target === 'you' ? s.you : s.foe;
  const blocked = Math.min(f.shield, amount);
  f.shield -= blocked;
  f.hp = Math.max(0, f.hp - (amount - blocked));
  const ev: DuelEvent[] = [{ t: 'hit', target, amount, blocked, hp: f.hp, shield: f.shield, source }];
  if (f.hp === 0 && !s.over) {
    s.over = target === 'you' ? 'foe' : 'you';
    ev.push({ t: 'over', winner: s.over });
  }
  return ev;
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
  for (const e of c.effects) {
    if (s.over) break;
    switch (e.kind) {
      case 'damage': {
        const amount = e.amount + (e.perCharge ?? 0) * s.you.charge;
        if (e.spendCharge && s.you.charge > 0) {
          s.you.charge = 0;
          ev.push({ t: 'charge', charge: 0 });
        }
        const times = e.times ?? 1;
        for (let k = 0; k < times && !s.over; k++) {
          let hitAmount = amount;
          if (s.you.double) hitAmount *= 2;
          ev.push(...hurt(s, 'foe', hitAmount, id));
        }
        if (s.you.double) s.you.double = false;
        break;
      }
      case 'shield':
        s.you.shield += e.amount;
        ev.push({ t: 'shield', who: 'you', amount: e.amount, shield: s.you.shield, source: id });
        break;
      case 'charge':
        s.you.charge += e.amount;
        ev.push({ t: 'charge', charge: s.you.charge });
        break;
      case 'boat':
        s.you.boats += 1;
        ev.push({ t: 'boat', boats: s.you.boats });
        break;
      case 'double':
        s.you.double = true;
        ev.push({ t: 'double' });
        break;
    }
  }
  s.discard.push(id);
  return ev;
}

export function endTurn(s: DuelState): DuelEvent[] {
  if (s.over) return [];
  const ev: DuelEvent[] = [];
  // Radio boats strike at the end of your turn.
  for (let b = 0; b < s.you.boats && !s.over; b++) ev.push(...hurt(s, 'foe', 3, 'boat'));
  s.discard.push(...s.hand);
  s.hand = [];
  ev.push({ t: 'discard', discard: s.discard.length });
  if (s.over) return ev;

  // The opponent's turn: do what the intent showed.
  const intent = currentIntent(s);
  ev.push({ t: 'foeTurn', intent });
  const stored = s.foe.shield;
  if (s.foe.shield > 0) {
    s.foe.shield = 0;
    ev.push({ t: 'shieldReset', who: 'foe' });
  }
  switch (intent.kind) {
    case 'attack':
      for (let k = 0; k < (intent.times ?? 1) && !s.over; k++) ev.push(...hurt(s, 'you', intent.amount, intent.id));
      break;
    case 'shield':
      s.foe.shield += intent.amount;
      ev.push({ t: 'shield', who: 'foe', amount: intent.amount, shield: s.foe.shield, source: intent.id });
      break;
    case 'emc2':
      ev.push(...hurt(s, 'you', intent.amount + stored, intent.id));
      break;
    case 'slow':
      ev.push(...hurt(s, 'you', intent.amount, intent.id));
      if (!s.over) {
        s.you.slowed = 1;
        ev.push({ t: 'slow', amount: 1 });
      }
      break;
  }
  if (s.over) return ev;
  s.foe.intentIndex += 1;
  ev.push({ t: 'intent', intent: currentIntent(s) });
  ev.push(...startTurn(s));
  return ev;
}

/** A simple player for tests: plays the costliest affordable card first. */
export function autoTurn(s: DuelState): DuelEvent[] {
  const ev: DuelEvent[] = [];
  for (;;) {
    let best = -1;
    for (let i = 0; i < s.hand.length; i++) if (canPlay(s, i) && (best < 0 || card(s.hand[i]).cost > card(s.hand[best]).cost)) best = i;
    if (best < 0) break;
    ev.push(...playCard(s, best));
  }
  ev.push(...endTurn(s));
  return ev;
}
