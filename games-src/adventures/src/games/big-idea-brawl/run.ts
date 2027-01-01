import type { CardDef, LegendId } from './cards';
import { autoTurn, card, newDuel, seeded, shuffle } from './duel';
import { LEGENDS, legend } from './roster';

/**
 * A run through the Hall of Big Ideas, with no drawing in it. Three halls,
 * each a short path of rooms: two friendly matches to choose from, then a
 * Workshop, a Library or a Rest stop, then the hall's rival. Your deck and
 * your Resolve carry from room to room. Every Legend you beat adds one of
 * their cards (their Mentor card) to the cards you can be offered, in this
 * run and every run after. Idea Points come from every run, won or lost, and
 * unlock more Legends to play as.
 *
 * Everything here is plain data, so a run saves to the browser as JSON and
 * picks up where it left off.
 */

export type RoomKind = 'match' | 'workshop' | 'library' | 'rest' | 'rival';

export interface Room {
  kind: RoomKind;
  /** Who you face, for matches and rivals. */
  foe?: LegendId;
}

/** What waits for an answer before you go on. */
export type Pending =
  | { kind: 'reward'; options: string[] }
  | { kind: 'library'; question: LibraryQuestion }
  | { kind: 'libraryResult'; right: boolean; question: LibraryQuestion; prize?: string; healed?: number }
  | { kind: 'restResult'; healed: number }
  | { kind: 'workshop' };

export interface RunState {
  v: 1;
  seed: number;
  /** Bumped by every random choice, so a reloaded run makes the same choices. */
  step: number;
  legend: LegendId;
  deck: string[];
  hp: number;
  maxHp: number;
  /** halls[h][row] lists the rooms to choose from on that row. */
  halls: Room[][][];
  hall: number;
  row: number;
  /** The room picked on each row so far, hall by hall. */
  path: number[][];
  /** The room being played now, if any. */
  room: Room | null;
  pending: Pending | null;
  beaten: LegendId[];
  /** Idea Points earned in this run. */
  points: number;
  matchesWon: number;
  over: 'won' | 'lost' | null;
  /** Set once the run's points have gone into the total. */
  ended?: boolean;
}

/** What lasts between runs. */
export interface Meta {
  v: 1;
  ideaPoints: number;
  unlocked: LegendId[];
  /** Mentor cards from every Legend you have beaten in any run. */
  mentors: string[];
  runsPlayed: number;
  runsWon: number;
}

export const HALLS = ['Hall of Sparks', 'Hall of Motion', 'Hall of Stars'];
export const ROOM_NAMES: Record<RoomKind, string> = {
  match: 'Friendly match',
  workshop: 'Workshop',
  library: 'Library',
  rest: 'Rest stop',
  rival: 'Rival match',
};

/** Each Legend's Mentor card: the one they teach you once you beat them. */
export const MENTOR_CARD: Record<LegendId, string> = {
  tesla: 'boat',
  einstein: 'ein-dilation',
  woods: 'woods-multiplex',
  johnson: 'kj-shepard',
  curie: 'curie-polonium',
  banneker: 'bann-clock',
};

/** Who you can play as in a run from the start, and what the rest cost. */
export const START_UNLOCKED: LegendId[] = ['tesla', 'einstein', 'johnson'];
export const UNLOCK_COST: Record<LegendId, number> = { tesla: 0, einstein: 0, johnson: 0, curie: 40, woods: 60, banneker: 80 };

export const POINTS = { match: 10, rival: 25, library: 5, runWon: 50 };

/**
 * How hard a run is. Opponents in each hall bring a share of their usual
 * Resolve and some extra damage per hit; you heal a little after each
 * friendly match, more at a Rest stop, and back to full after each rival.
 * Tuned with the test player over hundreds of runs (see tests).
 */
export const TUNING = {
  friendlyHp: [0.5, 0.65, 0.8],
  friendlyPower: [0, 0, 1],
  rivalHp: [0.75, 0.95, 1.15],
  rivalPower: [0, 1, 2],
  /** Share of your Resolve back after a friendly match. */
  winHeal: 0.3,
  restHeal: 0.5,
  /** Share of your Resolve back after beating a hall's rival. */
  hallHeal: 1,
  /** Your Resolve in a run, as a share of your Legend's usual Resolve. */
  runHp: 1.5,
};
export const MIN_DECK = 8;
const LIBRARY_WRONG_HEAL = 3;

export function newMeta(): Meta {
  return { v: 1, ideaPoints: 0, unlocked: [...START_UNLOCKED], mentors: [], runsPlayed: 0, runsWon: 0 };
}

function rng(s: RunState): () => number {
  s.step++;
  return seeded(s.seed * 7919 + s.step * 104729);
}

export function newRun(you: LegendId, seed: number): RunState {
  const rand = seeded(seed);
  const others = shuffle(
    LEGENDS.map((l) => l.id).filter((id) => id !== you),
    rand,
  );
  const rivals = others.slice(0, 3);
  const halls: Room[][][] = rivals.map((rival, h) => {
    const pool = shuffle(
      others.filter((id) => id !== rival),
      rand,
    );
    const middle: Room[] = h === 0 ? [{ kind: 'library' }, { kind: 'rest' }] : h === 1 ? [{ kind: 'workshop' }, { kind: 'library' }] : [{ kind: 'workshop' }, { kind: 'rest' }];
    return [[{ kind: 'match', foe: pool[0] }, { kind: 'match', foe: pool[1] }], middle, [{ kind: 'rival', foe: rival }]];
  });
  const l = legend(you);
  const hp = Math.round(l.hp * TUNING.runHp);
  return {
    v: 1,
    seed,
    step: 0,
    legend: you,
    deck: [...l.deck],
    hp,
    maxHp: hp,
    halls,
    hall: 0,
    row: 0,
    path: [[]],
    room: null,
    pending: null,
    beaten: [],
    points: 0,
    matchesWon: 0,
    over: null,
  };
}

/** The rooms you can pick from now. */
export function choices(s: RunState): Room[] {
  if (s.over || s.room || s.pending) return [];
  return s.halls[s.hall][s.row];
}

/** The settings for a match room. */
export interface MatchSetup {
  you: LegendId;
  foe: LegendId;
  deck: string[];
  hp: number;
  maxHp: number;
  foeHp: number;
  foePower: number;
  rival: boolean;
}

export function matchSetup(s: RunState): MatchSetup {
  const room = s.room;
  if (!room?.foe) throw new Error('No match here');
  const rival = room.kind === 'rival';
  const base = legend(room.foe).foeHp;
  return {
    you: s.legend,
    foe: room.foe,
    deck: [...s.deck],
    hp: s.hp,
    maxHp: s.maxHp,
    foeHp: Math.round(base * (rival ? TUNING.rivalHp : TUNING.friendlyHp)[s.hall]),
    foePower: (rival ? TUNING.rivalPower : TUNING.friendlyPower)[s.hall],
    rival,
  };
}

/** Walk into one of the rooms on offer. Library and Rest give their result straight away. */
export function enter(s: RunState, index: number): Room {
  const room = choices(s)[index];
  if (!room) throw new Error(`No room ${index}`);
  s.path[s.hall].push(index);
  s.room = room;
  if (room.kind === 'library') s.pending = { kind: 'library', question: libraryQuestion(s) };
  else if (room.kind === 'rest') {
    const healed = Math.min(s.maxHp - s.hp, Math.round(s.maxHp * TUNING.restHeal));
    s.hp += healed;
    s.pending = { kind: 'restResult', healed };
  } else if (room.kind === 'workshop') s.pending = { kind: 'workshop' };
  return room;
}

/** The cards a reward can offer: your own Legend's cards and every Mentor card you have. */
export function rewardPool(s: RunState, meta: Meta): string[] {
  const own = Object.keys(legend(s.legend).cards);
  const mentors = [...new Set([...meta.mentors, ...s.beaten.map((id) => MENTOR_CARD[id])])].filter((id) => card(id).legend !== s.legend);
  return [...own, ...mentors];
}

/** Three different cards: two of your own and a Mentor card when you have one. A rival's reward has a refined card in it. */
export function rewardOptions(s: RunState, meta: Meta, rival: boolean): string[] {
  const rand = rng(s);
  const own = shuffle(Object.keys(legend(s.legend).cards), rand);
  const mentors = shuffle(
    rewardPool(s, meta).filter((id) => card(id).legend !== s.legend),
    rand,
  );
  const out = mentors.length ? [own[0], own[1], mentors[0]] : [own[0], own[1], own[2]];
  if (rival) out[0] = `${out[0]}+`;
  return out;
}

/** Report how a match room ended. `hp` is your Resolve when it finished. */
export function finishMatch(s: RunState, meta: Meta, won: boolean, hp: number): void {
  const room = s.room;
  if (!room?.foe) throw new Error('Not in a match');
  if (!won) {
    s.hp = 0;
    s.room = null;
    s.over = 'lost';
    return;
  }
  const rival = room.kind === 'rival';
  s.hp = Math.min(s.maxHp, Math.max(1, hp) + Math.round(s.maxHp * (rival ? TUNING.hallHeal : TUNING.winHeal)));
  s.matchesWon++;
  s.points += rival ? POINTS.rival : POINTS.match;
  if (!s.beaten.includes(room.foe)) s.beaten.push(room.foe);
  const mentor = MENTOR_CARD[room.foe];
  if (!meta.mentors.includes(mentor)) meta.mentors.push(mentor);
  // Beating the last rival finishes the run: no card to pick after that.
  if (rival && s.hall === s.halls.length - 1) {
    advance(s);
    return;
  }
  s.pending = { kind: 'reward', options: rewardOptions(s, meta, rival) };
}

/** Take one of the offered cards, or none (`null`). */
export function takeReward(s: RunState, id: string | null): void {
  if (s.pending?.kind !== 'reward') throw new Error('No reward waiting');
  if (id !== null) {
    if (!s.pending.options.includes(id)) throw new Error(`${id} was not offered`);
    s.deck.push(id);
  }
  s.pending = null;
  advance(s);
}

/** Cards the Workshop can refine: any that is not refined yet. */
export function canRefine(s: RunState, i: number): boolean {
  return !!s.deck[i] && !s.deck[i].endsWith('+');
}

export function canRemove(s: RunState): boolean {
  return s.deck.length > MIN_DECK;
}

/** Workshop: refine one card, remove one card, or leave. */
export function workshop(s: RunState, act: { refine: number } | { remove: number } | 'leave'): void {
  if (s.pending?.kind !== 'workshop') throw new Error('Not in the Workshop');
  if (act !== 'leave') {
    if ('refine' in act) {
      if (!canRefine(s, act.refine)) throw new Error('That card cannot be refined');
      s.deck[act.refine] = `${s.deck[act.refine]}+`;
    } else {
      if (!canRemove(s)) throw new Error(`A deck keeps at least ${MIN_DECK} cards`);
      s.deck.splice(act.remove, 1);
    }
  }
  s.pending = null;
  advance(s);
}

// ---- the Library ------------------------------------------------------------

export interface LibraryQuestion {
  kind: 'first' | 'who';
  prompt: string;
  /** The card (or cards) it asks about. */
  cards: string[];
  options: string[];
  answer: number;
}

/** The first year in a card's year stamp ("1914 to 1918" is 1914). */
export function yearOf(c: CardDef): number {
  const m = c.year.match(/\d{3,4}/);
  return m ? Number(m[0]) : 0;
}

function shortOf(c: CardDef): string {
  return legend(c.legend).short;
}

/** A short history question from the cards: which came first, or whose idea was this. */
export function libraryQuestion(s: RunState): LibraryQuestion {
  const rand = rng(s);
  const all = shuffle(
    LEGENDS.flatMap((l) => Object.values(l.cards)),
    rand,
  );
  if (rand() < 0.5) {
    const a = all[0];
    const b = all.find((c) => c.legend !== a.legend && Math.abs(yearOf(c) - yearOf(a)) >= 5)!;
    const pair = rand() < 0.5 ? [a, b] : [b, a];
    return {
      kind: 'first',
      prompt: 'Which came first?',
      cards: pair.map((c) => c.id),
      options: pair.map((c) => `${shortOf(c)}: ${c.name}`),
      answer: yearOf(pair[0]) < yearOf(pair[1]) ? 0 : 1,
    };
  }
  const c = all[0];
  const others = shuffle(
    LEGENDS.filter((l) => l.id !== c.legend),
    rand,
  ).slice(0, 2);
  const names = shuffle([legend(c.legend), ...others], rand).map((l) => l.name);
  return {
    kind: 'who',
    prompt: `Whose idea was this? ${c.name} (${c.year}): ${c.text}`,
    cards: [c.id],
    options: names,
    answer: names.indexOf(legend(c.legend).name),
  };
}

/** Answer the Library question. Right: a refined card from your pool joins your deck. Wrong: you learn the answer and heal a little. */
export function answerLibrary(s: RunState, meta: Meta, pick: number): void {
  if (s.pending?.kind !== 'library') throw new Error('No question waiting');
  const question = s.pending.question;
  const right = pick === question.answer;
  if (right) {
    const rand = rng(s);
    const pool = rewardPool(s, meta);
    const prize = `${pool[Math.floor(rand() * pool.length)]}+`;
    s.deck.push(prize);
    s.points += POINTS.library;
    s.pending = { kind: 'libraryResult', right, question, prize };
  } else {
    const healed = Math.min(s.maxHp - s.hp, LIBRARY_WRONG_HEAL);
    s.hp += healed;
    s.pending = { kind: 'libraryResult', right, question, healed };
  }
}

/** Go on after a Library or Rest result. */
export function moveOn(s: RunState): void {
  if (s.pending?.kind !== 'libraryResult' && s.pending?.kind !== 'restResult') throw new Error('Nothing to move on from');
  s.pending = null;
  advance(s);
}

function advance(s: RunState): void {
  const wasRival = s.room?.kind === 'rival';
  s.room = null;
  s.row++;
  if (s.row < s.halls[s.hall].length) return;
  if (!wasRival) return;
  s.hall++;
  s.row = 0;
  if (s.hall >= s.halls.length) {
    s.over = 'won';
    s.points += POINTS.runWon;
    return;
  }
  s.path.push([]);
}

/** Close a finished run: its points go to your total. Returns the points added. */
export function endRun(s: RunState, meta: Meta): number {
  if (!s.over) throw new Error('The run is not over');
  if (s.ended) return 0;
  s.ended = true;
  meta.ideaPoints += s.points;
  meta.runsPlayed++;
  if (s.over === 'won') meta.runsWon++;
  return s.points;
}

export function canUnlock(meta: Meta, id: LegendId): boolean {
  return !meta.unlocked.includes(id) && meta.ideaPoints >= UNLOCK_COST[id];
}

export function unlock(meta: Meta, id: LegendId): void {
  if (!canUnlock(meta, id)) throw new Error(`Cannot unlock ${id}`);
  meta.ideaPoints -= UNLOCK_COST[id];
  meta.unlocked.push(id);
}

// ---- saving -----------------------------------------------------------------

export const SAVE_KEY = 'big-idea-brawl-save-v1';

export interface SaveData {
  meta: Meta;
  run: RunState | null;
}

export function loadSave(store: Pick<Storage, 'getItem'> | null = globalThis.localStorage ?? null): SaveData {
  try {
    const raw = store?.getItem(SAVE_KEY);
    if (raw) {
      const data = JSON.parse(raw) as SaveData;
      if (data?.meta?.v === 1) return { meta: data.meta, run: data.run?.v === 1 ? data.run : null };
    }
  } catch {
    // A broken save starts fresh.
  }
  return { meta: newMeta(), run: null };
}

export function writeSave(data: SaveData, store: Pick<Storage, 'setItem'> | null = globalThis.localStorage ?? null): void {
  try {
    store?.setItem(SAVE_KEY, JSON.stringify(data));
  } catch {
    // Private browsing can refuse storage; the run still plays.
  }
}

// ---- the test player --------------------------------------------------------

/** Plays a whole run with the test player and returns how it went. Used by the balance tests. */
export function simulateRun(you: LegendId, seed: number, meta: Meta = newMeta(), maxTurns = 60): { won: boolean; matches: number; hall: number; hpLeft: number } {
  const s = newRun(you, seed);
  const rand = seeded(seed * 31 + 7);
  let guard = 0;
  while (!s.over && guard++ < 100) {
    if (s.pending) {
      const p = s.pending;
      if (p.kind === 'reward') takeReward(s, p.options[0]);
      else if (p.kind === 'workshop') {
        let best = -1;
        s.deck.forEach((id, i) => {
          if (canRefine(s, i) && (best < 0 || card(id).cost > card(s.deck[best]).cost)) best = i;
        });
        workshop(s, best >= 0 ? { refine: best } : 'leave');
      } else if (p.kind === 'library') answerLibrary(s, meta, rand() < 0.75 ? p.question.answer : (p.question.answer + 1) % p.question.options.length);
      else moveOn(s);
      continue;
    }
    if (s.room) {
      const m = matchSetup(s);
      const { state } = newDuel(seed * 13 + s.step++, { you: m.you, foe: m.foe, deck: m.deck, hp: m.hp, maxHp: m.maxHp, foeHp: m.foeHp, foePower: m.foePower });
      for (let t = 0; t < maxTurns && !state.over; t++) autoTurn(state);
      finishMatch(s, meta, state.over === 'you', state.you.hp);
      continue;
    }
    const rooms = choices(s);
    let pick = 0;
    if (rooms.length > 1 && rooms[1].kind === 'rest' && s.hp < s.maxHp * 0.5) pick = 1;
    enter(s, pick);
  }
  return { won: s.over === 'won', matches: s.matchesWon, hall: s.hall, hpLeft: s.hp };
}
