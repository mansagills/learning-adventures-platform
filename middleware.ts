import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { prisma } from '@/lib/prisma';
import {
  isCampusDemoBypassPath,
  isNoAuthCampusDemoPath,
} from '@/lib/campusDemoAccess';
import { isAccountOnlyRoute, matchesRoute, siteConfig } from '@/lib/siteConfig';
import {
  flaggedGames,
  flaggedSubjectIds,
  gameFilesPath,
  isFlaggedSlug,
} from '@/lib/content/games';
import { isTesterCookie, TESTER_COOKIE } from '@/lib/testerPass';

// Routes that require a logged-in user
const PROTECTED_ROUTES = [
  '/profile',
  '/progress',
  '/my-library',
  '/my-requests',
  '/courses',
  '/practice',
  '/assessments',
  '/tutorials',
  '/course-request',
  '/parent',
  '/teacher',
  '/world',
];

// Games still behind a Vercel Flag, by the address their files live at.
const FLAGGED_GAME_FILES = flaggedGames.map((game) => ({
  slug: game.slug,
  path: gameFilesPath(game),
}));

/**
 * May this request open the files of a game in development? Yes with the
 * tester pass, or when the game's flag is on for everyone. Vercel Flags
 * can't be read from here, so this asks /api/game-flags/<slug>, which can.
 * Anything that goes wrong counts as "no".
 */
async function mayOpenFlaggedGame(
  request: NextRequest,
  slug: string
): Promise<boolean> {
  if (process.env.NODE_ENV === 'development') return true;
  if (await isTesterCookie(request.cookies.get(TESTER_COOKIE)?.value)) {
    return true;
  }
  try {
    const res = await fetch(new URL(`/api/game-flags/${slug}`, request.url), {
      cache: 'no-store',
      // Pass the visitor's cookies along: on Vercel preview deployments the
      // Vercel sign-in cookie is what lets this request through.
      headers: { cookie: request.headers.get('cookie') ?? '' },
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { on?: unknown };
    return data.on === true;
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // ── Games in development (Vercel Flags) ───────────────────────────────────
  // Their pages, and the pages of their subjects, are made fresh on every
  // visit by app/in-development/ (which checks the flags), so everything
  // else stays pre-built. Visitors keep the usual addresses.
  if (matchesRoute(pathname, '/in-development')) {
    return new NextResponse('Not found', { status: 404 });
  }
  const [, section, id, ...rest] = pathname.split('/');
  if (rest.filter(Boolean).length === 0 && id) {
    if (section === 'games' && isFlaggedSlug(id)) {
      return NextResponse.rewrite(
        new URL(
          `/in-development/games/${id}${request.nextUrl.search}`,
          request.url
        )
      );
    }
    if (section === 'subjects' && flaggedSubjectIds.has(id)) {
      return NextResponse.rewrite(
        new URL(
          `/in-development/subjects/${id}${request.nextUrl.search}`,
          request.url
        )
      );
    }
  }

  // The game files: a hidden game can't be opened by typing their address.
  const flaggedFiles = FLAGGED_GAME_FILES.find((game) =>
    game.path.endsWith('/')
      ? pathname.startsWith(game.path) || pathname === game.path.slice(0, -1)
      : pathname === game.path
  );
  if (flaggedFiles && !(await mayOpenFlaggedGame(request, flaggedFiles.slug))) {
    return new NextResponse('Not found', {
      status: 404,
      headers: { 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' },
    });
  }

  // ── Public site (v1) ──────────────────────────────────────────────────────
  // The old catalog page is replaced by /games.
  if (matchesRoute(pathname, '/catalog')) {
    return NextResponse.redirect(new URL('/games', request.url));
  }

  // The World and its demo are hidden for now.
  if (
    !siteConfig.features.world &&
    (matchesRoute(pathname, '/world') || matchesRoute(pathname, '/demo'))
  ) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // The Powered by Tech Prep page is hidden until it's ready.
  if (!siteConfig.features.techPrep && matchesRoute(pathname, '/tech-prep')) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // ── Team upload area (/team) ──────────────────────────────────────────────
  // A private sign-in for the team. It's on when NEXT_PUBLIC_ENABLE_ADMIN_AREA
  // (or accounts) is on. Here we only check that someone is signed in; the
  // pages and their API routes check the person's team role themselves.
  if (matchesRoute(pathname, '/team')) {
    if (!siteConfig.features.adminArea && !siteConfig.features.accounts) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    const { supabaseResponse, user } = await updateSession(request);
    supabaseResponse.headers.set('X-Robots-Tag', 'noindex, nofollow');
    if (!user && !matchesRoute(pathname, '/team/login')) {
      const loginUrl = new URL('/team/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return supabaseResponse;
  }

  // With accounts switched off, account-only pages send visitors home.
  if (!siteConfig.features.accounts && isAccountOnlyRoute(pathname)) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  if (!siteConfig.features.accounts) {
    // Admin tools need a signed-in admin, which can't exist while accounts
    // are off, so send those home too.
    if (
      matchesRoute(pathname, '/internal') ||
      matchesRoute(pathname, '/staging')
    ) {
      return NextResponse.redirect(new URL('/', request.url));
    }
    // Everything else is public: skip the Supabase session check entirely so
    // page loads never wait on a network call to Supabase.
    return NextResponse.next();
  }

  if (isNoAuthCampusDemoPath(pathname, request.nextUrl.searchParams)) {
    return NextResponse.next();
  }

  // Refresh Supabase session cookie + get current user
  const { supabaseResponse, user } = await updateSession(request);

  // ── Protected routes ──────────────────────────────────────────────────────
  const isProtected =
    PROTECTED_ROUTES.some((r) => pathname.startsWith(r)) &&
    !isCampusDemoBypassPath(pathname, request.nextUrl.searchParams);
  if (isProtected && !user) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── Role-based: /internal and /staging — ADMIN only ──────────────────────
  if (pathname.startsWith('/internal') || pathname.startsWith('/staging')) {
    if (!user) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Always check role in DB — no email-domain shortcuts
    try {
      const profile = await prisma.user.findUnique({
        where: { supabaseId: user.id },
        select: { role: true },
      });
      if (profile?.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/unauthorized', request.url));
      }
    } catch {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }

  // ── Role-based: /parent — PARENT or ADMIN only ────────────────────────────
  if (pathname.startsWith('/parent') && user) {
    try {
      const profile = await prisma.user.findUnique({
        where: { supabaseId: user.id },
        select: { role: true },
      });
      if (profile?.role !== 'PARENT' && profile?.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/unauthorized', request.url));
      }
    } catch {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|site.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
