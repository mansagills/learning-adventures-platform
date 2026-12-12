import { NextResponse } from 'next/server';
import { flaggedGames } from '@/lib/content/games';
import { isGameOnForEveryone } from '@/lib/gameFlags';

// Flag values change without a deploy, so this always runs fresh.
export const dynamic = 'force-dynamic';

/**
 * Is a game in development switched on for everyone? The middleware asks
 * this (it runs where Vercel Flags can't be read directly) before it lets
 * anyone without the tester pass open the game's files.
 * Answers { on: false } for any game that isn't behind a flag.
 */
export async function GET(
  _request: Request,
  { params }: { params: { slug: string } }
) {
  const game = flaggedGames.find((g) => g.slug === params.slug);
  const on = game ? await isGameOnForEveryone(game) : false;
  return NextResponse.json(
    { on },
    { headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }
  );
}
