import type { NextRequest } from 'next/server';
import { adminList, adminRemove, isAdmin } from '@/lib/arcade/service';
import { body, failed, json, reply } from '../http';

export const dynamic = 'force-dynamic';

/**
 * The private remove page's API. Every call needs the secret key saved in
 * Vercel as ARCADE_ADMIN_KEY, sent in the x-arcade-key header.
 */
export async function GET(req: NextRequest) {
  if (!isAdmin(req.headers.get('x-arcade-key'))) return json({ error: 'Wrong key' }, 401);
  try {
    return json(await adminList());
  } catch (err) {
    return failed(err);
  }
}

/** POST { board, member }: take one score off this week's and the all-time board. */
export async function POST(req: NextRequest) {
  if (!isAdmin(req.headers.get('x-arcade-key'))) return json({ error: 'Wrong key' }, 401);
  try {
    return reply(await adminRemove(await body(req)));
  } catch (err) {
    return failed(err);
  }
}
