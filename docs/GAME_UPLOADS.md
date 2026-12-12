# Team game uploads

A private area where teammates upload games (for example ones made with
ChatGPT) and the owner publishes them. Every upload starts as a **draft** that
only the team can see. **Publish** opens a pull request that adds the game to
the site; it goes live when that pull request merges.

- Sign-in: `/team/login` (email and password; nobody can sign themselves up)
- Uploads: `/team/uploads`

It works while accounts stay off. Nothing on the public site links to it.

## Who can do what

| Role | Upload drafts | See drafts | Publish | Archive |
| --- | --- | --- | --- | --- |
| `UPLOADER` | yes | their own | no | their own drafts |
| `ADMIN` (the owner) | yes | everyone's | yes | any draft |

Roles live in the `User` table in Supabase and are always checked on the
server.

## How an upload works

1. The uploader adds **one `.html` file** (under 3 MB), a **card picture**
   (`.jpg`, `.png` or `.webp`, under 1 MB, wide like 1280 by 800) and the card
   text (title, subject, game or activity, grades, difficulty, description,
   skills, time).
2. The site saves both files to **Vercel Blob** under long random names and
   records the draft in the `UploadedContent` table.
3. An automatic check lists **things to check** (it warns, it doesn't block):
   files loaded from other websites, trackers or ads, sending or fetching data,
   forms, links that leave the game, saving progress in the browser, and code
   built on the fly. Code: `lib/team/checks.ts`.
4. The owner plays the draft on its page. **Publish** opens a pull request that
   adds `public/games/uploads/<slug>.html`, `public/games/thumbnails/<slug>.<ext>`
   and an entry in `lib/content/uploaded-games.json`. Merging it publishes the
   game (and deploys). **Archive** takes a draft off the list.

To take a published upload off the site, remove its entry from
`lib/content/uploaded-games.json` (and its two files).

## Safety: uploaded games run locked

Uploaded games are not written by us, so they never run with the site's own
access:

- On the public player and in the preview, they play in a **sandboxed frame**
  (`allow-scripts allow-pointer-lock allow-modals`, no `allow-same-origin`):
  their code runs, but it can't read the site's pages, sign-in or cookies.
- Their files are served with `Content-Security-Policy: sandbox …`
  (`next.config.js` for `/games/uploads/`, the route for previews), so the same
  holds if someone opens the file directly.
- Drafts are stored on Blob as plain text, so the Blob address doesn't run them
  either.

Side effect: in a sandboxed frame a game **can't save progress or scores in the
browser** (`localStorage`). The check warns when a game tries. The
`game-complete` message still works.

## Setup (once)

### Supabase (project "Learning Adventures")

The tables the upload area needs (`User`, `Course`, `UploadedContent`) were
created on 2026-12-12 from `prisma/sql/0001_upload_tables.sql`, with row level
security on (the site reaches them only through Prisma on the server). The rest
of the account-platform tables come later with `npm run db:push`, when accounts
return.

1. **Authentication > Sign In / Providers:** turn off **Allow new users to sign
   up**, so nobody can make their own login.
2. **Authentication > Users > Add user > Create new user:** one login for the
   owner and one per teammate (tick auto-confirm).
3. Give each login its role: a row in the `User` table with its `supabaseId`,
   email and role. In the **SQL Editor**:

   ```sql
   insert into "User" (id, "supabaseId", email, name, role, "updatedAt")
   select gen_random_uuid()::text, id, email, 'Their name', 'UPLOADER', now()
   from auth.users where email = 'their-email@example.com';
   ```

   Use `'ADMIN'` for the owner. To change a role later:
   `update "User" set role = 'ADMIN' where email = '…';`

### Vercel (project `learning-adventures-platform`)

1. **Storage > Create > Blob:** create a store and connect it to this project
   (Production and Preview). That adds `BLOB_READ_WRITE_TOKEN`.
2. **Settings > Environment Variables** (Production and Preview):
   - `NEXT_PUBLIC_ENABLE_ADMIN_AREA` = `true`
   - `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase
     **Project Settings > API** (Project URL and the anon / publishable key)
   - `DATABASE_URL`: Supabase **Connect** > Transaction pooler (port 6543), with
     `?pgbouncer=true&connection_limit=1` added at the end
   - `DIRECT_URL`: Supabase **Connect** > Session pooler (port 5432)
   - `GITHUB_PUBLISH_TOKEN`: a GitHub fine-grained token
     (**Settings > Developer settings > Fine-grained tokens**) for this
     repository only, with **Contents** and **Pull requests** set to read and
     write
3. Keep the Supabase **integration** disconnected; these are added by hand.
   The build doesn't need the database.
4. Redeploy (the `NEXT_PUBLIC_` switch is read when the site is built).

## Notes

- Vercel takes at most 4.5 MB per request, which is why the limits are 3 MB
  for the game and 1 MB for the picture.
- The older `/internal/content-upload` page (account platform, ADMIN only)
  stays off with accounts. It saves files into `public/` at run time, which
  doesn't work on Vercel; use `/team/uploads` instead.
- Code: `app/team/`, `app/api/team/`, `components/team/`, `lib/team/`,
  `middleware.ts` (the `/team` sign-in check), `lib/content/games.ts`
  (`sandboxed`, uploaded games), `components/play/GamePlayer.tsx`.
- Tests: `tests/team/uploads.test.ts`, `tests/api/auth/signup-off.test.ts`.
