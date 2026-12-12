/**
 * Vercel Flags for games in development.
 *
 * A game with `flag: '<key>'` in lib/content/games.ts stays hidden until
 * that flag is on. Each flag is a boolean flag made in the Vercel dashboard
 * (project learning-adventures-platform > Flags) with the same key. The
 * flag's value is read on every request, so switching it on or off in the
 * dashboard takes effect within a minute, with no new deploy.
 *
 * Three ways a flagged game becomes visible:
 * - its flag is on (for everyone in that environment);
 * - the browser has the tester pass (lib/testerPass.ts), which shows every
 *   flagged game;
 * - local development (`npm run dev`), so games can be worked on.
 *
 * Anything that goes wrong (Vercel Flags not set up yet, the flag missing,
 * a network problem) counts as "off": a game in development never shows up
 * by accident.
 *
 * Server only: call these from server components, route handlers and
 * generateMetadata, never from client components.
 */

import { cookies } from 'next/headers';
import { createClient } from '@vercel/flags-core';
import { flaggedGames, games, type PlayableGame } from '@/lib/content/games';
import type { SubjectId } from '@/lib/content/subjects';
import { isTesterCookie, TESTER_COOKIE } from '@/lib/testerPass';

const isLocalDev = process.env.NODE_ENV === 'development';

type FlagsClient = ReturnType<typeof createClient>;
let client: FlagsClient | null | undefined;

function flagsClient(): FlagsClient | null {
  if (client !== undefined) return client;
  try {
    // On Vercel the client signs in with the deployment's own OIDC token;
    // the FLAGS environment variable (an SDK key) is used when it is set.
    client = process.env.FLAGS
      ? createClient(process.env.FLAGS)
      : createClient();
  } catch (error) {
    console.warn('[gameFlags] Vercel Flags is not available:', error);
    client = null;
  }
  return client;
}

/** Is this flag on for everyone? Off when anything goes wrong. */
export async function isFlagOn(key: string): Promise<boolean> {
  const flags = flagsClient();
  if (!flags) return false;
  try {
    const result = await flags.evaluate<boolean>(key, false);
    return result.value === true;
  } catch (error) {
    console.warn(`[gameFlags] Could not read flag "${key}":`, error);
    return false;
  }
}

/** Does this browser have a valid tester pass? (Reads a cookie.) */
export async function hasTesterPass(): Promise<boolean> {
  return isTesterCookie(cookies().get(TESTER_COOKIE)?.value);
}

/** Is this flagged game visible to everyone (no tester pass counted)? */
export async function isGameOnForEveryone(
  game: PlayableGame
): Promise<boolean> {
  if (!game.flag) return true;
  if (isLocalDev) return true;
  return isFlagOn(game.flag);
}

/** Is this flagged game visible to the browser making this request? */
async function isGameVisible(game: PlayableGame): Promise<boolean> {
  if (!game.flag || isLocalDev) return true;
  if (await hasTesterPass()) return true;
  return isFlagOn(game.flag);
}

/** The flagged games this request may see, in their usual order. */
async function visibleFlaggedGames(
  pool: PlayableGame[]
): Promise<PlayableGame[]> {
  if (pool.length === 0) return [];
  const shown = await Promise.all(pool.map(isGameVisible));
  return pool.filter((_, index) => shown[index]);
}

/**
 * Every game this request may see: the published games, plus any flagged
 * game whose flag is on (or every flagged game with the tester pass).
 * Without flagged games this reads no cookies, so pages stay static.
 */
export async function getVisibleGames(): Promise<PlayableGame[]> {
  return [...games, ...(await visibleFlaggedGames(flaggedGames))];
}

/** Like getGamesBySubject, plus the flagged games this request may see. */
export async function getVisibleGamesBySubject(
  subject: SubjectId
): Promise<PlayableGame[]> {
  return [
    ...games.filter((game) => game.subject === subject),
    ...(await visibleFlaggedGames(
      flaggedGames.filter((game) => game.subject === subject)
    )),
  ];
}

/**
 * A flagged game by slug, if this request may see it. Published games are
 * looked up with getGame() instead (no flag check, so their pages stay
 * static).
 */
export async function getVisibleFlaggedGame(
  slug: string
): Promise<PlayableGame | undefined> {
  const game = flaggedGames.find((g) => g.slug === slug);
  if (!game) return undefined;
  return (await isGameVisible(game)) ? game : undefined;
}
