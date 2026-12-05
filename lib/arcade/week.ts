/**
 * The arcade week runs Monday to Sunday, Pacific time (where the team is), so
 * "This week" boards start fresh every Monday at midnight there.
 */

const ZONE = 'America/Los_Angeles';

/** The Monday that starts the week holding `when`, as YYYY-MM-DD in Pacific time. */
export function weekStart(when: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  }).formatToParts(when);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(get('weekday'));
  // The calendar date in Pacific time, as a UTC midnight we can step back from.
  const local = Date.UTC(Number(get('year')), Number(get('month')) - 1, Number(get('day')));
  const monday = new Date(local - Math.max(0, days) * 86_400_000);
  return monday.toISOString().slice(0, 10);
}
