import { SEA_HIGH, SEA_LOW } from './island';

/**
 * The tide on the test area's beach. On this coast the sea goes out and
 * comes back in about twice a day (a tide takes about 12 hours and 25
 * minutes). The game day has high tide at noon, so low tide falls near 6 in
 * the morning and 6 in the evening.
 */
export const TIDE_PERIOD = 12.42;
export const HIGH_AT = 12;

/** The times on the tide chart, in hours (24-hour clock). */
export const TIDE_TIMES = [6, 9, 12, 15, 18, 21] as const;
export type TideTime = (typeof TIDE_TIMES)[number];

/** How full the tide is at an hour: 1 at high tide, -1 at low tide. */
export function tideLevel(hour: number): number {
  return Math.cos((2 * Math.PI * (hour - HIGH_AT)) / TIDE_PERIOD);
}

/** The sea's height at an hour. */
export function seaAt(hour: number): number {
  const t = (tideLevel(hour) + 1) / 2;
  return SEA_LOW + (SEA_HIGH - SEA_LOW) * t;
}

/** Is the tide low enough at this hour for the rocks out to the reef to be dry? */
export function reefOpen(hour: number): boolean {
  return tideLevel(hour) < -0.85;
}

export function clock(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12} ${ampm}`;
}

/** A word for the tide at an hour, for the chart's labels. */
export function tideWord(hour: number): 'high' | 'low' | 'halfway' {
  const l = tideLevel(hour);
  if (l > 0.85) return 'high';
  if (l < -0.85) return 'low';
  return 'halfway';
}

/** Points along the tide curve for the chart: x from 0 (midnight) to 1, y from 0 (low) to 1 (high). */
export function tideCurve(samples = 48): Array<{ x: number; y: number }> {
  const out: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= samples; i++) {
    const hour = (24 * i) / samples;
    out.push({ x: i / samples, y: (tideLevel(hour) + 1) / 2 });
  }
  return out;
}
