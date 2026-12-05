# Arcade high scores: setup and running

The arcade lets a player who makes the top 10 in one of eight games save their
score with three letters, like an arcade machine. Each game has a This week board
(starts fresh every Monday, Los Angeles time) and an All time board. The Arcade
page (`/arcade`) shows every game's top 3.

Until a score store is connected, high scores are **off**: the games and pages
work exactly as before, the save box never appears, and `/arcade` says the
boards are coming soon. Nothing breaks if the setup below is never done.

## Turning it on (the owner's steps, once)

1. **Add Upstash Redis to the Vercel project.** In the Vercel dashboard, open the
   `learning-adventures-platform` project, then **Storage** (or **Integrations**,
   then **Marketplace**), pick **Upstash for Redis**, choose the **Free** plan and
   connect it to this project for Production and Preview. Vercel then adds
   `KV_REST_API_URL` and `KV_REST_API_TOKEN` to the project by itself. (The code
   also accepts `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.)
2. **Add the remove-page key.** In the project's **Settings, Environment
   Variables**, add `ARCADE_ADMIN_KEY` with a long secret phrase you make up (at
   least 12 characters; a password manager can make one). Keep it private: it
   opens the page that takes scores off.
3. **Redeploy** (Deployments, the newest one, Redeploy) so the site picks up the
   new settings.
4. Play one of the eight games, save a score, and check it on `/arcade`.

The free Upstash plan is far more than this site needs (each saved score is a
handful of commands; the free plan allows hundreds of thousands a month). If it
were ever used up, saving would stop and the boards would hide; nothing is
charged unless you choose a paid plan.

## Taking a score off

Open `/arcade/admin` (not linked anywhere, hidden from search engines), enter the
`ARCADE_ADMIN_KEY`, and press **Remove** next to the score. It comes off This
week and All time. The key is kept only in that browser tab until you press
**Lock** or close the tab.

## How it works (for developers)

- **Boards:** `lib/arcade/boards.ts` lists the eight boards, what each one
  ranks, and the limits a real score must fit (for example, at most 99 in a
  60-second round).
- **Storage:** `lib/arcade/store.ts`. Upstash's REST API through `fetch`, so no
  new package. Each board is a sorted set (`arcade:<board>:all` and
  `arcade:<board>:w:<Monday date>`, the weekly ones deleted after 21 days); each
  keeps its top 100. Locally (`npm run dev`) and with `ARCADE_MEMORY=true` it
  uses an in-memory store instead, so you can try it with no account.
- **Rules:** `lib/arcade/service.ts`. A game asks for a one-time **ticket** when
  a run starts (`POST /api/arcade/ticket`) and spends it to save
  (`POST /api/arcade/scores`). A ticket works once, lasts two hours, and the
  time since it was made caps the score (nobody clears 50 clocks in 10 seconds).
  Initials must be three letters A to Z and not on the blocked list
  (`lib/arcade/initials.ts`). Each internet address may save 30 scores and start
  200 runs an hour; only a salted one-way hash of the address is stored, for an
  hour.
- **Reading:** `GET /api/arcade/scores?board=<id>` (one game's boards) and
  `GET /api/arcade/summary` (every top 3). Both say `enabled: false` while off.
- **In the games:** `games-src/adventures/src/kit/arcade/` has `arcadeStart`
  (asks for the ticket), `arcadePanel` (the results-card box with the three
  letter slots and the two boards) and `arcadeShow` (the same in its own window).
  Add `?arcade=demo` to a game's address to try the save box with a pretend
  board kept in the browser (used for previews).
- **Adding a game:** give it a timed or scored mode, add a board to `BOARDS`,
  call `arcadeStart('<board id>')` when a run begins and put
  `arcadePanel(run, score, { unit })` on its results.
- **Tests:** `tests/arcade/arcade.test.ts` (site) and
  `games-src/adventures/tests/arcade.test.ts` (the save box).

## Keeping it kid-safe

- Saving is always a choice and only for a top 10 score; Skip is right there.
- Only the three letters, the score and the time are kept. No names, no
  accounts, no cookies, and scores never go to analytics.
- The blocked list catches rude three-letter words and look-alikes; anything it
  misses can be removed on the admin page.
