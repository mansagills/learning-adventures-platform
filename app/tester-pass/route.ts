import { NextResponse, type NextRequest } from 'next/server';
import {
  isTesterKey,
  testerCookieValue,
  testerPassEnabled,
  TESTER_COOKIE,
  TESTER_PASS_DAYS,
} from '@/lib/testerPass';

// Reads the address on every visit, so it is never cached.
export const dynamic = 'force-dynamic';

const notFound = () =>
  new NextResponse('Not found', {
    status: 404,
    headers: { 'X-Robots-Tag': 'noindex' },
  });

/**
 * The tester pass link (see lib/testerPass.ts):
 * - /tester-pass?key=<GAME_TESTER_KEY> gives this browser the pass for 30
 *   days and opens the game list, where games in development now show.
 * - /tester-pass?off takes the pass away again.
 * Any other visit, a wrong key, or no GAME_TESTER_KEY set gives "not found",
 * so the page gives nothing away.
 */
export async function GET(request: NextRequest) {
  if (!testerPassEnabled()) return notFound();
  const params = request.nextUrl.searchParams;

  if (params.has('off')) {
    const response = NextResponse.redirect(new URL('/games', request.url));
    response.cookies.delete(TESTER_COOKIE);
    return response;
  }

  if (!(await isTesterKey(params.get('key')))) return notFound();

  const response = NextResponse.redirect(new URL('/games', request.url));
  response.cookies.set(TESTER_COOKIE, (await testerCookieValue())!, {
    httpOnly: true,
    secure: request.nextUrl.protocol === 'https:',
    sameSite: 'lax',
    path: '/',
    maxAge: TESTER_PASS_DAYS * 24 * 60 * 60,
  });
  response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}
