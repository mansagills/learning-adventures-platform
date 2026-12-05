import type { NextRequest } from 'next/server';
import { getBoardView, saveScore } from '@/lib/arcade/service';
import { body, clientIp, failed, reply } from '../http';

export const dynamic = 'force-dynamic';

/** GET ?board=<id>: this week's and all-time top 10. */
export async function GET(req: NextRequest) {
  try {
    return reply(await getBoardView(req.nextUrl.searchParams.get('board')));
  } catch (err) {
    return failed(err);
  }
}

/** POST { board, ticket, initials, score }: save a score and return its places. */
export async function POST(req: NextRequest) {
  try {
    const b = await body(req);
    return reply(await saveScore(b, clientIp(req)));
  } catch (err) {
    return failed(err);
  }
}
