/** How a score shows on the site's boards (the games use the same rules). */
export function formatScore(score: number, kind: 'points' | 'time', decimals = 0): string {
  if (kind === 'time') {
    const m = Math.floor(score / 60);
    const s = (score - m * 60).toFixed(Math.max(1, decimals));
    return m > 0 ? `${m}:${s.padStart(decimals ? 3 + decimals : 2, '0')}` : `${s} s`;
  }
  return score.toLocaleString('en-US');
}

/** "clocks", or "fastest times" for a time board. */
export function unitLabel(kind: 'points' | 'time', unit: string): string {
  return kind === 'time' ? 'fastest times' : unit;
}
