# Games in development: Vercel Flags

A game that is still being built can be merged to `main` and go live with
the site **hidden**. It stays hidden until its flag is switched on in the
Vercel dashboard, and it can keep getting updates (more PRs) behind the flag
the whole time.

## What "hidden" means

While a game's flag is off, the game doesn't appear anywhere:

- the game list (`/games`), its filters and its search
- its subject page (`/subjects/<subject>`); a subject whose only games are
  flagged (English, with the Word Battler) shows "not found"
- the homepage, menus, footer, game counts, Teachers and About pages
- the sitemap, and search engines (flagged pages say "noindex")
- its own page (`/games/<slug>`) and its game files
  (`/games/play/<slug>/...`): both show "not found"

## Three ways to see a flagged game

1. **The tester pass (just you).** Open
   `https://learningadventures.org/tester-pass?key=YOUR-KEY` once in a
   browser. That browser now sees every game in development, on the real
   site, for 30 days. `/tester-pass?off` takes the pass away. The key is a
   private phrase you choose, kept in the `GAME_TESTER_KEY` environment
   variable in Vercel (12 characters or more). Changing the key cancels every
   pass given out. Without `GAME_TESTER_KEY` there is no tester pass.
2. **Switch the flag on (everyone).** Vercel dashboard > project
   `learning-adventures-platform` > **Flags** > the game's flag > turn it on
   for Production. It takes effect within about a minute, with no new deploy.
   The game then shows on the game list, its subject page and its own page.
   (The homepage, menus, counts and sitemap only pick it up once it is
   published, below.)
3. **Local development.** `npm run dev` shows every flagged game, so it can
   be worked on.

If anything goes wrong reading a flag (Vercel Flags not set up, the flag
missing, a network problem), the game counts as off. A game in development
never shows up by accident.

## Put a game behind a flag

1. Add the game to `lib/content/games.ts` as usual, plus a `flag` line:

   ```ts
   {
     slug: 'word-battler',
     title: 'Word Battler',
     // ...the usual fields...
     flag: 'game-word-battler',
   },
   ```

   Flag keys are lowercase words joined by dashes, starting with `game-`.

2. In the Vercel dashboard, **Flags** > **Create flag**: a boolean flag with
   exactly that key, off in Production. (Optionally put the game's Asana task
   link in the flag's description.)
3. Run `npm test`. The content test checks the flagged game's files and card
   picture exist and that its key is valid.

## Publish a game (take its flag away)

1. Delete the `flag: '...'` line from its entry in `lib/content/games.ts`.
2. Merge that PR. The game is now an ordinary published game: pre-built
   pages, the homepage and menus, counts and the sitemap.
3. In Vercel, archive the game's flag.

## How it works (for developers)

- `lib/content/games.ts`: `games` is the published list (no flagged games),
  so every page built from it stays the same whatever the flags say.
  `flaggedGames` holds the games in development.
- `lib/gameFlags.ts` reads the flags with `@vercel/flags-core` (the Vercel
  Flags client). On Vercel it signs in with the deployment's own OIDC token,
  or the `FLAGS` SDK key when that variable is set. It is server-only.
- `lib/testerPass.ts` and `app/tester-pass/route.ts`: the tester pass, a
  cookie holding a fingerprint (SHA-256) of `GAME_TESTER_KEY`.
- `middleware.ts` sends `/games/<flagged slug>` and
  `/subjects/<subject with a flagged game>` to `app/in-development/...`,
  pages that are made fresh on every visit and check the flags. Everything
  else stays pre-built. It also answers "not found" for a flagged game's
  files unless the visitor has the tester pass or the flag is on; it asks
  `app/api/game-flags/[slug]` for the flag, since the middleware can't read
  Vercel Flags itself.
- `/games` lists the visible games (`getVisibleGames()`), so with flagged
  games it is made fresh on every visit.
- Why not the `flags` SDK (`flags/next`)? Its current version needs Next.js
  15 and this site is on Next.js 14; the older version clashes with the
  site's other packages. `@vercel/flags-core` works on Next.js 14 and reads
  the same Vercel Flags. Switching a flag for just yourself in the Vercel
  Toolbar's Flags Explorer needs the SDK, which is why the tester pass
  exists.

## The book reader flag

The Learning Adventures Reader (`/books/<slug>/read`, UX-7) and the hidden
Books pages use one more boolean flag, `book-reader`. Turn it on in an
environment to open the shelf, the book pages and the reader there. The
tester pass opens them too, and `npm run dev` and Vercel preview
deployments (behind the Vercel sign-in) always do. Code:
`lib/books/access.ts`.
