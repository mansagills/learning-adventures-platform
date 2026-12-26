import { BEACH_CLUES, DOME_STEPS, OBJECTIVES, type ClueId, type DomeStepId } from './content';

/**
 * What the player has done in the test area, and what to do next, as plain
 * data so the order of the steps can be tested.
 */
export interface Progress {
  looked: boolean;
  clues: ClueId[];
  /** The tide chart was read and set to low tide at least once. */
  tideLow: boolean;
  domeSolved: boolean;
  hasLens: boolean;
  /** Has the player used the lens at least once? */
  sawPast: boolean;
}

export function newProgress(): Progress {
  return { looked: false, clues: [], tideLow: false, domeSolved: false, hasLens: false, sawPast: false };
}

export type Step = 'look' | 'beach' | 'tide' | 'reef' | 'mosque' | 'dome' | 'lens' | 'done';

export function beachCount(p: Progress): number {
  return BEACH_CLUES.filter((c) => p.clues.includes(c)).length;
}

/** The next thing to do. */
export function nextStep(p: Progress): Step {
  if (!p.looked) return 'look';
  if (beachCount(p) < BEACH_CLUES.length) return 'beach';
  if (!p.clues.includes('reef')) return p.tideLow ? 'reef' : 'tide';
  if (!p.clues.includes('dome')) return 'mosque';
  if (!p.domeSolved) return 'dome';
  if (!p.sawPast) return 'lens';
  return 'done';
}

export function objective(p: Progress): string {
  const s = nextStep(p);
  if (s === 'beach') return OBJECTIVES.beach(beachCount(p));
  return OBJECTIVES[s];
}

/** Can this clue be looked at now? (The reef needs low tide; the dome needs the beach clues.) */
export function clueOpen(p: Progress, id: ClueId): boolean {
  if (id === 'dome') return beachCount(p) === BEACH_CLUES.length && p.clues.includes('reef');
  return true;
}

export function addClue(p: Progress, id: ClueId): boolean {
  if (p.clues.includes(id)) return false;
  p.clues.push(id);
  return true;
}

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
