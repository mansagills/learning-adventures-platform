import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { prisma } from '@/lib/prisma';
import {
  isCampusDemoBypassPath,
  isNoAuthCampusDemoPath,
} from '@/lib/campusDemoAccess';
import { isAccountOnlyRoute, matchesRoute, siteConfig } from '@/lib/siteConfig';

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

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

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
