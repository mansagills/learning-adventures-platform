import { track } from '@vercel/analytics';

/**
 * The events the site counts with Vercel Web Analytics.
 *
 * Every event is anonymous: it says which game (or page) was used, never who
 * used it. Do not add names, emails, ages, scores or anything else about a
 * person to an event.
 */
type SiteEvent =
  | { name: 'Game Opened'; data: { game: string; subject: string } }
  | { name: 'Game Finished'; data: { game: string; subject: string } }
  | { name: 'Newsletter Sign-up'; data: { page: string } };

/**
 * Sends one custom event. It never throws: if analytics isn't switched on,
 * the plan doesn't include custom events, or an ad blocker stops the script,
 * the event is simply dropped and the site carries on as normal.
 */
export function trackEvent(event: SiteEvent): void {
  try {
    track(event.name, event.data);
  } catch {
    // Analytics must never break the page.
  }
}
