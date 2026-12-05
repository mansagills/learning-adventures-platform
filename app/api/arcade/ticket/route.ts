import type { NextRequest } from 'next/server';
import { createTicket } from '@/lib/arcade/service';
import { body, clientIp, failed, reply } from '../http';

export const dynamic = 'force-dynamic';

/** Start a run: POST { board } returns { ticket }, or { ticket: null } when high scores are off. */
export async function POST(req: NextRequest) {
  try {
    const b = await body(req);
    return reply(await createTicket(b.board, clientIp(req)));
  } catch (err) {
    return failed(err);
  }
}
