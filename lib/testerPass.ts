/**
 * The tester pass: a cookie that lets one browser see every game that is
 * still behind a Vercel Flag, even while the flag is off for everyone else.
 *
 * Get it by opening /tester-pass?key=<GAME_TESTER_KEY> once (the key is a
 * private phrase kept in the GAME_TESTER_KEY environment variable in
 * Vercel). /tester-pass?off removes it. Without GAME_TESTER_KEY set, there
 * is no tester pass at all.
 *
 * The cookie holds a fingerprint (a SHA-256 hash) of the key, never the key
 * itself, and changing the key in Vercel cancels every pass given out.
 * Works in the middleware (Edge) and in pages (Node): it only uses Web
 * Crypto.
 */

export const TESTER_COOKIE = 'la_tester';

/** How long a pass lasts before the tester opens the link again. */
export const TESTER_PASS_DAYS = 30;

function testerKey(): string | undefined {
  const key = process.env.GAME_TESTER_KEY?.trim();
  // A very short key would be easy to guess, so it doesn't count.
  return key && key.length >= 12 ? key : undefined;
}

export function testerPassEnabled(): boolean {
  return Boolean(testerKey());
}

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** The cookie value for a valid pass, or undefined when passes are off. */
export async function testerCookieValue(): Promise<string | undefined> {
  const key = testerKey();
  return key ? sha256Hex(`learning-adventures-tester:${key}`) : undefined;
}

/** True when `key` (typed into the tester-pass link) is the right one. */
export async function isTesterKey(key: string | null): Promise<boolean> {
  const expected = testerKey();
  if (!expected || !key) return false;
  // Compare fingerprints so the check takes the same time for any guess.
  return (
    (await sha256Hex(`learning-adventures-tester:${key.trim()}`)) ===
    (await sha256Hex(`learning-adventures-tester:${expected}`))
  );
}

/** True when the cookie sent by the browser is a valid tester pass. */
export async function isTesterCookie(
  value: string | undefined
): Promise<boolean> {
  if (!value) return false;
  const expected = await testerCookieValue();
  return Boolean(expected) && value === expected;
}
