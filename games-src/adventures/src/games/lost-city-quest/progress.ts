import { BEACH_CLUES, DOME_STEPS, HARBOR_CLUES, LOOK_UNLOCKS, OBJECTIVES, PALACE_CLUES, SONGO_CLUES, TOWN_CLUES, TRADERS, type AreaId, type ClueId, type DomeStepId, type Good, type TraderId } from './content';

/**
 * What the player has done, and what to do next, as plain data so the order
 * of the steps, the stars and the save can be tested without a browser.
 */
export type ToolId = 'trowel' | 'lens' | 'pouch' | 'tradeMap' | 'lantern' | 'tideChart' | 'boat';

export interface Progress {
  looked: boolean;
  clues: ClueId[];
  /** The tide chart on the beach was set to low tide at least once. */
  tideLow: boolean;
  domeSolved: boolean;
  hasLens: boolean;
  /** Has the player used the lens at least once? */
  sawPast: boolean;
  /** Areas whose talk-it-through question is answered. */
  talks: AreaId[];
  tools: ToolId[];
  /** Amani asked for help in the market of 1331. */
  tradeAsked: boolean;
  /** What the player is carrying in the market (one thing at a time). */
  bag: Good | null;
  traded: TraderId[];
  tradeDone: boolean;
  tradeMapDone: boolean;
  /** Dr. Zawadi explained the thicket on the palace road. */
  thicketSeen: boolean;
  /** The tide chart by the cliff was set to low tide. */
  cliffLow: boolean;
  /** Reached the palace up the sea stair (the thicket is cleared after this). */
  palaceIn: boolean;
  planDone: boolean;
  /** Saw the palace in 1331. */
  palacePast: boolean;
  /** The end-of-half card was shown (kept so half 1 saves load). */
  halfDoneSeen: boolean;
  /** Half 2: Nahodha Salim's trip planned with the monsoon winds. */
  seasonDone: boolean;
  /** Landed on Songo Mnara at least once. */
  sailed: boolean;
  houseDone: boolean;
  /** Saw Songo Mnara in the past. */
  songoPast: boolean;
  /** Back on Kilwa after Songo Mnara. */
  homeAgain: boolean;
  battutaDone: boolean;
  museumDone: boolean;
  endSeen: boolean;
  /** Look unlocks already announced (by star count). */
  unlocksSeen: number[];
}

export function newProgress(): Progress {
  return {
    looked: false,
    clues: [],
    tideLow: false,
    domeSolved: false,
    hasLens: false,
    sawPast: false,
    talks: [],
    tools: [],
    tradeAsked: false,
    bag: null,
    traded: [],
    tradeDone: false,
    tradeMapDone: false,
    thicketSeen: false,
    cliffLow: false,
    palaceIn: false,
    planDone: false,
    palacePast: false,
    halfDoneSeen: false,
    seasonDone: false,
    sailed: false,
    houseDone: false,
    songoPast: false,
    homeAgain: false,
    battutaDone: false,
    museumDone: false,
    endSeen: false,
    unlocksSeen: [],
  };
}

export type Step =
  | 'look'
  | 'beach'
  | 'tide'
  | 'reef'
  | 'beachTalk'
  | 'mosque'
  | 'dome'
  | 'lens'
  | 'mosqueTalk'
  | 'town'
  | 'market'
  | 'trade'
  | 'tradeBack'
  | 'townTalk'
  | 'palace'
  | 'palaceTide'
  | 'stair'
  | 'palaceFinds'
  | 'plan'
  | 'palaceLens'
  | 'palaceTalk'
  | 'harbor'
  | 'harborLens'
  | 'harborTalk'
  | 'sail'
  | 'songo'
  | 'house'
  | 'songoLens'
  | 'songoTalk'
  | 'sailHome'
  | 'traveler'
  | 'finaleTalk'
  | 'museum'
  | 'done';

const count = (p: Progress, list: ClueId[]) => list.filter((c) => p.clues.includes(c)).length;
export const beachCount = (p: Progress) => count(p, BEACH_CLUES);
export const townCount = (p: Progress) => count(p, TOWN_CLUES);
export const palaceCount = (p: Progress) => count(p, PALACE_CLUES);
export const harborCount = (p: Progress) => count(p, HARBOR_CLUES);
export const songoCount = (p: Progress) => count(p, SONGO_CLUES);

/** The next thing to do. */
export function nextStep(p: Progress): Step {
  if (!p.looked) return 'look';
  if (beachCount(p) < BEACH_CLUES.length) return 'beach';
  if (!p.clues.includes('reef')) return p.tideLow ? 'reef' : 'tide';
  if (!p.talks.includes('beach')) return 'beachTalk';
  if (!p.clues.includes('dome')) return 'mosque';
  if (!p.domeSolved) return 'dome';
  if (!p.sawPast) return 'lens';
  if (!p.talks.includes('mosque')) return 'mosqueTalk';
  if (townCount(p) < TOWN_CLUES.length) return 'town';
  if (!p.tradeAsked) return 'market';
  if (!p.tradeDone) return 'trade';
  if (!p.tradeMapDone) return 'tradeBack';
  if (!p.talks.includes('town')) return 'townTalk';
  if (!p.thicketSeen) return 'palace';
  if (!p.cliffLow && !p.palaceIn) return 'palaceTide';
  if (!p.palaceIn) return 'stair';
  if (palaceCount(p) < PALACE_CLUES.length) return 'palaceFinds';
  if (!p.planDone) return 'plan';
  if (!p.palacePast) return 'palaceLens';
  if (!p.talks.includes('palace')) return 'palaceTalk';
  if (harborCount(p) < HARBOR_CLUES.length) return 'harbor';
  if (!p.seasonDone) return 'harborLens';
  if (!p.talks.includes('harbor')) return 'harborTalk';
  if (!p.sailed) return 'sail';
  if (songoCount(p) < SONGO_CLUES.length) return 'songo';
  if (!p.houseDone) return 'house';
  if (!p.songoPast) return 'songoLens';
  if (!p.talks.includes('songo')) return 'songoTalk';
  if (!p.homeAgain) return 'sailHome';
  if (!p.battutaDone) return 'traveler';
  if (!p.talks.includes('finale')) return 'finaleTalk';
  if (!p.museumDone) return 'museum';
  return 'done';
}

export function objective(p: Progress): string {
  const s = nextStep(p);
  if (s === 'beach') return OBJECTIVES.beach(beachCount(p));
  if (s === 'town') return OBJECTIVES.town(townCount(p));
  if (s === 'palaceFinds') return OBJECTIVES.palaceFinds(palaceCount(p));
  if (s === 'harbor') return OBJECTIVES.harbor(harborCount(p));
  if (s === 'songo') return OBJECTIVES.songo(songoCount(p));
  return OBJECTIVES[s];
}

/** The steps after the mosque only open once the one before is done. */
const AFTER: Record<Step, number> = Object.fromEntries(
  (['look', 'beach', 'tide', 'reef', 'beachTalk', 'mosque', 'dome', 'lens', 'mosqueTalk', 'town', 'market', 'trade', 'tradeBack', 'townTalk', 'palace', 'palaceTide', 'stair', 'palaceFinds', 'plan', 'palaceLens', 'palaceTalk', 'harbor', 'harborLens', 'harborTalk', 'sail', 'songo', 'house', 'songoLens', 'songoTalk', 'sailHome', 'traveler', 'finaleTalk', 'museum', 'done'] as Step[]).map((s, i) => [s, i]),
) as Record<Step, number>;
export const stepIndex = (s: Step) => AFTER[s];
export const reached = (p: Progress, s: Step) => stepIndex(nextStep(p)) >= stepIndex(s);

/** Can this clue be looked at now? */
export function clueOpen(p: Progress, id: ClueId): boolean {
  if (id === 'dome') return beachCount(p) === BEACH_CLUES.length && p.clues.includes('reef');
  if (TOWN_CLUES.includes(id)) return p.tools.includes('trowel');
  if (id === 'stair') return p.palaceIn;
  if (PALACE_CLUES.includes(id)) return p.palaceIn;
  if (HARBOR_CLUES.includes(id)) return p.talks.includes('palace');
  if (SONGO_CLUES.includes(id)) return p.sailed;
  return true;
}

export function addClue(p: Progress, id: ClueId): boolean {
  if (p.clues.includes(id)) return false;
  p.clues.push(id);
  return true;
}

export function addTool(p: Progress, id: ToolId): boolean {
  if (p.tools.includes(id)) return false;
  p.tools.push(id);
  return true;
}

// ── The market ──

export type TradeResult = 'traded' | 'wants' | 'done';

/** Talk to a trader: if you carry what they want, they swap; otherwise they say what they want. */
export function trade(p: Progress, who: TraderId): TradeResult {
  if (p.traded.includes(who)) return 'done';
  const t = TRADERS[who];
  if (p.bag !== t.wants) return 'wants';
  p.bag = t.has;
  p.traded.push(who);
  return 'traded';
}

/** Give Amani the bowls. */
export function giveBowls(p: Progress): boolean {
  if (p.bag !== 'bowls') return false;
  p.bag = null;
  p.tradeDone = true;
  return true;
}

// ── Stars ──

export const AREAS: AreaId[] = ['beach', 'mosque', 'town', 'palace', 'harbor', 'songo', 'finale'];
const AREA_CLUES: Record<AreaId, ClueId[]> = { beach: [...BEACH_CLUES, 'reef'], mosque: ['dome'], town: TOWN_CLUES, palace: PALACE_CLUES, harbor: HARBOR_CLUES, songo: SONGO_CLUES, finale: [] };

/**
 * Three stars per place: all its clues, its puzzle, and its talk-it-through
 * (21 in all). The finale's "finds" star is the museum display, and its
 * puzzle is Ibn Battuta's questions. Hints never lower a star.
 */
export function areaStars(p: Progress, a: AreaId): { finds: boolean; puzzle: boolean; talk: boolean } {
  const puzzle: Record<AreaId, boolean> = { beach: p.tideLow, mosque: p.domeSolved, town: p.tradeDone, palace: p.planDone, harbor: p.seasonDone, songo: p.houseDone, finale: p.battutaDone };
  const finds = a === 'finale' ? p.museumDone : AREA_CLUES[a].every((c) => p.clues.includes(c));
  return { finds, puzzle: puzzle[a], talk: p.talks.includes(a) };
}

export function totalStars(p: Progress): number {
  return AREAS.reduce((n, a) => {
    const s = areaStars(p, a);
    return n + Number(s.finds) + Number(s.puzzle) + Number(s.talk);
  }, 0);
}

/** Has a place been worked out (its puzzle solved)? It turns from gray to color on the map. */
export function restored(p: Progress, a: AreaId): boolean {
  return areaStars(p, a).puzzle;
}

/** Look unlocks reached but not yet announced. */
export function newUnlocks(p: Progress): typeof LOOK_UNLOCKS {
  const n = totalStars(p);
  return LOOK_UNLOCKS.filter((u) => u.stars <= n && !p.unlocksSeen.includes(u.stars));
}

export function lookOpen(stars: number, part: 'hat' | 'outfit' | 'pack', value: string | number): boolean {
  const u = LOOK_UNLOCKS.find((x) => x.part === part && x.value === value);
  return !u || stars >= u.stars;
}

// ── The monsoon puzzle ──

export type SeasonAnswer = 'good' | 'storm' | 'wrongWay' | 'changing';

/** Is a month (0 = January) a good one for this leg of the trip (0 out to India, 1 home)? */
export function seasonPick(leg: 0 | 1, month: number, wind: readonly number[], good: readonly number[]): SeasonAnswer {
  if (good.includes(month)) return 'good';
  const w = wind[month];
  if (w === 0) return 'changing';
  const want = leg === 0 ? 1 : -1;
  if (w !== want) return 'wrongWay';
  return 'storm';
}

// ── The dome puzzle ──

/** The dome puzzle: picks are checked against the building order. */
export interface DomePuzzle {
  placed: DomeStepId[];
  misses: number;
}

export function newDomePuzzle(): DomePuzzle {
  return { placed: [], misses: 0 };
}

/** Try the next part. Returns whether it was right; the puzzle is solved when all three are placed. */
export function pickDomePart(d: DomePuzzle, id: DomeStepId): boolean {
  const want = DOME_STEPS[d.placed.length]?.id;
  if (id === want) {
    d.placed.push(id);
    return true;
  }
  d.misses++;
  return false;
}

export function domeSolved(d: DomePuzzle): boolean {
  return d.placed.length === DOME_STEPS.length;
}

// ── Matching puzzles (the trade map and the palace plan) ──

/** A puzzle where each item goes with one answer. `pick` checks one pair. */
export interface MatchPuzzle<I extends string, A extends string> {
  answers: Record<I, A>;
  done: I[];
  misses: number;
}

export function newMatch<I extends string, A extends string>(answers: Record<I, A>): MatchPuzzle<I, A> {
  return { answers, done: [], misses: 0 };
}

export function pickMatch<I extends string, A extends string>(m: MatchPuzzle<I, A>, item: I, answer: A): boolean {
  if (m.done.includes(item)) return true;
  if (m.answers[item] === answer) {
    m.done.push(item);
    return true;
  }
  m.misses++;
  return false;
}

export function matchSolved<I extends string, A extends string>(m: MatchPuzzle<I, A>): boolean {
  return m.done.length === Object.keys(m.answers).length;
}
