/**
 * The arcade high-score boards: one for each game mode that has a real score.
 *
 * A board is either "points" (higher is better) or "time" (lower is better).
 * The limits below are how the server spots a made-up score: a score has to
 * be possible in the time that really passed since the run started (the run
 * ticket records when it began), and never more than the most a child could
 * get. They are deliberately generous so an honest great run is never
 * refused.
 */

export type BoardKind = 'points' | 'time';

export interface ArcadeBoard {
  /** The board's id. It is the game's slug, so the game page can find it. */
  id: string;
  /** The game's slug in lib/content/games.ts. */
  gameSlug: string;
  /** The game's name, as the Arcade page shows it. */
  gameTitle: string;
  /** The mode the board is for, like "Time Attack". */
  mode: string;
  kind: BoardKind;
  /** What the number counts, like "clocks" (points boards only). */
  unit: string;
  /** Points boards: the highest score allowed. */
  maxScore?: number;
  /** Points boards: the most points a run can earn per real second. */
  maxPerSecond?: number;
  /** A run has to last at least this many real seconds. */
  minSeconds?: number;
  /** Time boards: the fastest believable time, in seconds. */
  minTime?: number;
  /** Time boards: the slowest time kept, in seconds (one hour). */
  maxTime?: number;
  /** Decimal places kept (time boards keep tenths of a second). */
  decimals: number;
}

const countMode = (
  id: string,
  gameTitle: string,
  mode: string,
  unit: string,
): ArcadeBoard => ({
  id,
  gameSlug: id,
  gameTitle,
  mode,
  kind: 'points',
  unit,
  // A 60-second round: nobody gets near 2 right answers a second.
  maxScore: 99,
  maxPerSecond: 2,
  decimals: 0,
});

export const BOARDS: ArcadeBoard[] = [
  {
    id: 'math-dash',
    gameSlug: 'math-dash',
    gameTitle: 'Math Dash: Library Rush',
    mode: 'Library Rush',
    kind: 'points',
    unit: 'points',
    maxScore: 2_000_000,
    // Combos multiply points, so a long run earns fast; this is far above it.
    maxPerSecond: 600,
    decimals: 0,
  },
  countMode('pizza-fraction-frenzy', 'Forum Fraction Feast', 'Frenzy', 'loaves'),
  countMode('time-attack-clock', 'Time Attack Clock', 'Time Attack', 'clocks'),
  countMode('multiplication-space-quest', 'Multiplication Space Quest', 'Meteor Run', 'right answers'),
  countMode('animal-kingdom-match', 'Animal Kingdom Match', 'Speed Match', 'animals'),
  countMode('geometry-builder-challenge', 'Shape Town Builders', 'Rush mode', 'shapes'),
  {
    id: 'math-race-rally',
    gameSlug: 'math-race-rally',
    gameTitle: 'Math Race Rally',
    mode: 'Race',
    // Tracks get longer at harder levels, so a plain finish time would favor
    // the easiest level. Average speed is fair at every level.
    kind: 'points',
    unit: 'mph',
    // Top speed with a boost is about 202 mph.
    maxScore: 210,
    // Ten gates take well over 15 seconds even at top speed.
    minSeconds: 15,
    decimals: 0,
  },
  {
    id: 'rock-cycle-racing',
    gameSlug: 'rock-cycle-racing',
    gameTitle: 'Rock Cycle Racing',
    mode: 'Grand Prix',
    kind: 'time',
    unit: 'seconds',
    // Four stages; question stops don't count toward the time. The shortest
    // ways add up to about 1,140 meters, 28.5 seconds at top speed.
    minTime: 25,
    maxTime: 3600,
    decimals: 1,
  },
];

export function getBoard(id: string | null | undefined): ArcadeBoard | undefined {
  return BOARDS.find((b) => b.id === id);
}

/** Round a score to the board's decimals. */
export function roundScore(board: ArcadeBoard, score: number): number {
  const f = 10 ** board.decimals;
  return Math.round(score * f) / f;
}

/** True when score `a` beats score `b` on this board. */
export function beats(board: ArcadeBoard, a: number, b: number): boolean {
  return board.kind === 'points' ? a > b : a < b;
}

/**
 * Is this score believable for a run that started `elapsedSeconds` ago?
 * Returns the reason when it isn't.
 */
export function checkScore(
  board: ArcadeBoard,
  score: number,
  elapsedSeconds: number,
): string | null {
  if (!Number.isFinite(score)) return 'not a number';
  if (board.minSeconds !== undefined && elapsedSeconds < board.minSeconds) return 'too quick';
  if (board.kind === 'points') {
    if (score <= 0 || !Number.isInteger(score)) return 'not a score';
    if (board.maxScore !== undefined && score > board.maxScore) return 'too high';
    if (
      board.maxPerSecond !== undefined &&
      score > board.maxPerSecond * Math.max(1, elapsedSeconds)
    ) {
      return 'too fast';
    }
    return null;
  }
  if (score <= 0) return 'not a time';
  if (board.minTime !== undefined && score < board.minTime) return 'too fast';
  if (board.maxTime !== undefined && score > board.maxTime) return 'too slow';
  // The race can't take longer than the time that really passed (2 s grace).
  if (score > elapsedSeconds + 2) return 'too slow for the ticket';
  return null;
}
