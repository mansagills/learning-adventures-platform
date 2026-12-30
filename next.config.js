/** @type {import('next').NextConfig} */
const nextConfig = {
  // Disabled typedRoutes as it causes build errors with dynamic routes
  // experimental: {
  //   typedRoutes: true,
  // },
  experimental: {
    // Vercel Flags' client (lib/gameFlags.ts) loads an optional file that
    // only exists on some setups. Loading the package with Node at run time,
    // instead of bundling it, lets that optional file simply be missing.
    serverComponentsExternalPackages: ['@vercel/flags-core'],
    // The whole books for the local full-book preview (private-books/, see
    // lib/books/fullEdition.ts) must never be copied into a built site,
    // even when they sit on the machine that builds it.
    outputFileTracingExcludes: {
      '*': ['private-books/**'],
    },
  },
  images: {
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // Games merged in the UX-4 rebuild (docs/GAMES_3D_UPGRADE_PLAN.md): old
  // links go to the game that replaced them.
  async redirects() {
    return [
      {
        source: '/blog/welcome-to-learning-adventures',
        destination: '/blog/meet-learning-adventures',
        permanent: true,
      },
      {
        source: '/games/number-monster-feeding',
        destination: '/games/counting-carnival',
        permanent: true,
      },
      {
        source: '/games/cafeteria-cashier',
        destination: '/games/money-market-madness',
        permanent: true,
      },
      {
        source: '/games/math-memory-match',
        destination: '/games/math-race-rally',
        permanent: true,
      },
      {
        source: '/games/treasure-hunt-calculator',
        destination: '/games/math-adventure-island',
        permanent: true,
      },
      {
        source: '/games/math-jeopardy-junior',
        destination: '/games/math-adventure-island',
        permanent: true,
      },
      {
        source: '/games/shape-sorting-arcade',
        destination: '/games/geometry-builder-challenge',
        permanent: true,
      },
      {
        source: '/games/fraction-pizza-party',
        destination: '/games/pizza-fraction-frenzy',
        permanent: true,
      },
      {
        source: '/games/multiplication-bingo-bonanza',
        destination: '/games/multiplication-space-quest',
        permanent: true,
      },
      {
        source: '/games/multiplication-tables-adventure',
        destination: '/games/multiplication-space-quest',
        permanent: true,
      },
      {
        source: '/games/planet-explorer-quest',
        destination: '/games/solar-system-explorer',
        permanent: true,
      },
      {
        source: '/games/water-cycle-journey',
        destination: '/games/weather-wizard-battle',
        permanent: true,
      },
      {
        source: '/games/ocean-conservation-heroes',
        destination: '/games/pollution-solution-squad',
        permanent: true,
      },
      {
        source: '/games/volcano-explorer-lab',
        destination: '/games/rock-cycle-racing',
        permanent: true,
      },
      {
        // Kingdom Builders: Africa replaced Ancient Egypt Explorer (its Egypt chapter covers it).
        source: '/games/ancient-egypt-explorer',
        destination: '/games/african-kingdoms-builder',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        // Allow games and lessons to be embedded in iframes (same origin)
        source: '/(games|lessons)/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
      {
        // Games uploaded by the team run locked, even when opened directly:
        // their code runs, but in a blank origin of its own with no access to
        // the site's pages, sign-in or cookies.
        source: '/games/uploads/(.*)',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: 'sandbox allow-scripts allow-pointer-lock allow-modals',
          },
        ],
      },
      {
        // The team upload page's preview of a draft game (served locked by
        // its route) is shown in a frame on the same site.
        source: '/api/team/play/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
        ],
      },
      {
        // All other pages deny framing
        source: '/((?!games|lessons|api/team/play).*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
