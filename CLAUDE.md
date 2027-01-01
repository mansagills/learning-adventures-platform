# Learning Adventures Platform - Claude Instructions

## 🚀 Platform Development Sessions

### Current Development Status

**Active Development Plan**: docs/V1_WEBSITE_REBUILD_PLAN.md (v1 public site: games by subject, interactive ebooks, Learning Adventures World demo)
**Last Completed**: UX-1 ✅: custom icon set (Jaylen & S.P.A.R.K. style), real game screenshots on cards, bolt logo (replaced by the Rift Crew logo in UX-6) (PR #200 merged 2026-09-26 as `11f8406`). v1 went live in PR #198.
**Next Phase**: v1 UX changes. The site owner will describe them at the start of the session; ask for the page, the problem and the desired result (screenshots help) before coding. Record them as a "UX changes" section in docs/V1_WEBSITE_REBUILD_PLAN.md and work through them one at a time on a feature branch off `main`, with a PR to `main` (merging to `main` deploys to production).
**Current Focus**: Public site that runs with no backend; accounts are hidden behind `siteConfig.features.accounts`
**Earlier plan**: COMPREHENSIVE_PLATFORM_PLAN.md (account-based platform, paused for v1)
**Vercel**: the `learning-adventures-platform` project deploys again (fixed 2026-09-26: paused Supabase integration + stale `pnpm-lock.yaml`; see docs/VERCEL_DEPLOY_FAILURE_NOTES.md). Use **npm** only (no pnpm/yarn lockfiles), and keep the Supabase integration disconnected from this project while accounts are off.

### 🌐 v1 Public Site: How It's Organized

- **Content lives in `lib/content/`**: `subjects.ts` (5 subjects and their colors), `games.ts` (every playable game/activity), `books.ts` (interactive ebooks). Pages are built from these files, including the sitemap.
- **Add a game**: save the HTML to `public/games/` (or `public/lessons/`), add an entry to `games` in `lib/content/games.ts`, then run `npm run thumbnails -- --only <slug>` to screenshot it for its card. To show it in the homepage "Featured games" section, add its slug to `homeFeaturedSlugs` in the same file (the first slug gets the big spotlight card). `lib/catalogData.ts` is the old catalog, used only by the hidden account features.
- **Add or publish a book**: edit `lib/content/books.ts`. To publish, set `status: 'available'`, `ebookUrl`, `coverImage` and `samplePages` (images in `public/books/<slug>/`). Visitor-facing text calls them "interactive ebooks" and never names the ebook platform.
- **Add a blog post**: add an entry to `posts` in `lib/content/blog.ts` and write its text in `content/blog/<slug>.md` (Markdown). `status: 'draft'` keeps it off the site.
- **Games in development (Vercel Flags)**: add `flag: 'game-<name>'` to a game's entry in `lib/content/games.ts` and it can merge to `main` hidden everywhere (list, subject page, search, sitemap, homepage, its page and its files) until that boolean flag is on in the Vercel dashboard (Flags). The tester pass (`/tester-pass?key=<GAME_TESTER_KEY>`) shows every flagged game to one browser; `npm run dev` shows them too. To publish, delete the `flag` line. Guide: `docs/GAME_FLAGS.md`. Code: `lib/gameFlags.ts`, `lib/testerPass.ts`, `middleware.ts`, `app/in-development/`.
- **Run `npm test` after content changes**: `tests/content/content.test.ts` checks files exist, slugs are unique and cross-links are valid.
- **Routes**: `/`, `/games`, `/games/[gameId]`, `/subjects/[subject]`, `/books`, `/books/[slug]`, `/demo`, `/demo/play`, `/blog`, `/blog/[slug]`, `/newsletter`, `/about`, `/privacy`, `/terms`.
- **Components**: `components/home/`, `components/play/`, `components/books/`, `components/blog/`, `components/newsletter/`, `components/demo/` (`CampusDemoExperience` is the playable demo).
- **Newsletter env vars** (server-only, set in Vercel): `NEWSLETTER_API_KEY` (Kit v4 API key, secret), `NEWSLETTER_FORM_ID`, optional `NEWSLETTER_TAG_PARENT_ID` and `NEWSLETTER_TAG_EDUCATOR_ID`. Without them `/newsletter` shows a preview (laptop, Vercel preview) or "Sign-ups open soon" (production).
- **Game flags env vars** (server-only, set in Vercel): `GAME_TESTER_KEY` (the tester pass phrase, 12+ characters; no tester pass without it). Vercel Flags itself signs in with the deployment's OIDC token, or `FLAGS` (an SDK key) when set.
- **Optional env vars** (all `NEXT_PUBLIC_`): `CONTACT_EMAIL` (defaults to info@learningadventures.org), `EBOOK_STORE_URL`, `NEWSLETTER_URL`, `DEMO_TRAILER_URL`, `ENABLE_ACCOUNTS` (`true` restores accounts/dashboards/admin; off in v1), `ENABLE_TECH_PREP` (`true` brings back the hidden "Powered by Tech Prep" page at `/tech-prep` and its header link; off until the page is ready). The site builds and runs with none set.
- **Keep it backend-free**: public pages must not need Supabase, Prisma or secrets. Check with `npm run build` and no env vars.
- **Icons**: use `SiteIcon` (sticker icons: subjects, sections, big buttons, logo) or `UiIcon` (small controls: arrows, close, search) from `components/icons/`; preview them all at `/dev/icons`. No emoji, Lucide or `components/Icon` on public pages: lint and `npm test` fail if they come back. The icon guide is in `docs/V1_WEBSITE_REBUILD_PLAN.md` (UX-1).
- **Colors**: text on colored backgrounds must pass WCAG AA contrast. Use `subject.theme.onSolid` for text on a subject's solid color.
- **Going live**: `docs/V1_GO_LIVE_CHECKLIST.md`.

### 🧭 Handoff notes (read first)

- **Where things stand**: the v1 site is live. Production = Vercel project `learning-adventures-platform`, which deploys `main` automatically. Every PR gets a Vercel preview (behind Vercel login).
- **UX changes so far**: UX-1 (icons + game screenshots, #200), the World Demo name-box fix (#201) and UX-3 (homepage "Featured games" section, in #205) are done. **UX-2 is in progress**: a newsletter sign-up page for parents (stored in Kit, an email marketing service, not Supabase) and a blog. Phase 1 (the blog, with the first welcome post) and Phase 2 (the `/newsletter` page, a preview until Kit is connected) are done. Phase 3's code is built (2026-11-25): `/api/newsletter` sends sign-ups to Kit, the form asks parent or educator (each a Kit tag), and the Privacy page covers the newsletter. It goes live once `NEWSLETTER_API_KEY` and `NEWSLETTER_FORM_ID` (plus optional `NEWSLETTER_TAG_PARENT_ID`, `NEWSLETTER_TAG_EDUCATOR_ID`) are set in Vercel, after the owner creates the Kit account. The phases are in the UX-2 section of `docs/V1_WEBSITE_REBUILD_PLAN.md`; start at the first phase not marked done. UX-1 left three tools: `npm run thumbnails`, the `/dev/icons` preview page, and lint + `npm test` guards against emoji or stock icons on public pages.
- **Logo (UX-6, 2026-12-10)**: the Crew Badge (`BrandLogo`, `public/images/brand/crew-badge.png`) in the header and footer; the Crew Icon for the favicon and app icons. Details in the UX-6 section of `docs/V1_WEBSITE_REBUILD_PLAN.md`.
- **Owner decisions that still hold**:
  - accounts stay off until paid features exist (it's a kids' site)
  - the site's characters are the Rift Crew (six students, Professor Grace Moon and the Spark Bots S.P.A.R.K., Volt and Dot; `docs/lore/`, start at its README), which replaced Jaylen in December 2026; Imani is the (paused) world game's guide. The Hush and the world game story are not canon and live in `docs/lore/archive/world-game/`
  - the Books page lists the two real Rift Crew books, _The Plant Doctor_ and _Tracks in Time_, as coming soon; the Books section stays hidden (`BOOKS_LIVE` in `lib/content/books.ts`) until they are published
  - the demo is called "Learning Adventures World demo" (header: "World Demo")
  - never name the ebook platform
  - the legal pages are approved for now and will be refined later
  - the contact email is info@learningadventures.org (pending team confirmation)
- **Run it locally**: `npm install && npm run dev` (http://localhost:3000). For real speed, use `npm run build && npm start`; dev mode compiles each page on first visit.
- **Before pushing**: `npx tsc --noEmit`, `npm run lint` (0 errors; 6 known warnings), `npm test`, `npm run build`.
- **Seeds of Genius (Carver game)**: a separate project in `games-src/seeds-of-genius/` (Vite + Three.js; its README explains how it's built). It is built into `public/games/seeds-of-genius/` and listed on the site (`lib/content/games.ts`, slug `seeds-of-genius`, History). All phases (0–8) are complete and owner-approved; further changes are post-release fixes (see `docs/SEEDS_OF_GENIUS_PLAN.md`; player guide: `docs/SEEDS_OF_GENIUS_PLAYER_GUIDE.md`). After changing the game, run `npm run game:carver:build` and commit the build; `node scripts/e2e-phase8.mjs` (in the game folder, with `npx vite preview --port 4173` running) plays the whole game from a new save.
- **UX-4 (in progress)**: rebuild the games in Three.js pixel art to the Seeds of Genius standard, merged from 43 into 27, one subject at a time (Math first). Plan, merge map, rubric and phase status: `docs/GAMES_3D_UPGRADE_PLAN.md`. Code: `games-src/adventures/` (shared Adventure Kit in `src/kit/`, one folder per game; builds to `public/games/play/<slug>/`; see its README). Phase 0 (kit + Number Line Ninja pilot, with ninja gear) is COMPLETED ✅ and owner-approved (PR #207); Math batch M1 (Counting Carnival, with Number Monster Feeding merged in; old link redirects in `next.config.js`) is COMPLETED ✅ and owner-approved (PR #208). M2 (Math Dash, redesigned by the owner as "Library Rush", a Vampire Survivors-style action game with library power-ups, same slug `math-dash`) is COMPLETED ✅ and owner-approved (PR #209); M3 is COMPLETED ✅ and owner-approved (PR #210): Money Market Madness (Cafeteria Cashier merged in, old link redirects; an upgrade shop for food, drinks, toppings and the stand, paid for with money earned) and Time Attack Clock (a town clock tower fixed by three jobs: read, set, elapsed time; plus a 60-second Time Attack). M4 is COMPLETED ✅: Math Race Rally (a behind-the-car pixel racer with Math Memory Match as the pit stop that earns cosmetic car upgrades; the old memory-match link redirects) is COMPLETED ✅ and owner-approved (PR #211); Math Adventure Island (an island with four word-problem zones that light torches, a treasure hunt with Pip the parrot, and a Quiz Show finale; Treasure Hunt Calculator and Math Jeopardy Junior merged in, old links redirect) is COMPLETED ✅ and owner-approved (PR #212). M5 (Geometry) is COMPLETED ✅ and owner-approved: Shape Town Builders (slug `geometry-builder-challenge`, K–4; Shape Sorting Arcade merged in, old link redirects; PRs #213 and #214). M6 (Fractions) is COMPLETED ✅ and owner-approved: Forum Fraction Feast (slug `pizza-fraction-frenzy`, in the Ancient Kingdoms world; Fraction Pizza Party merged in, old link redirects; PR #220). M7 (Multiplication Space Quest and Equation Balance Scale, in the Star Station world) is COMPLETED ✅ and owner-approved (PRs #224, #225 and #226). **Phase 1 (Math) is COMPLETED ✅: all 11 Math games are rebuilt**, and the team is doing QA on the finished games. Phase 2 (Science) is in progress: **Body System Heroes is COMPLETED ✅** and owner-approved (PRs #228 and #229, merged 2026-10-13). **Solar System Explorer is COMPLETED ✅** and owner-approved (PR #231, merged 2026-10-17); **2 of 14 Science games done.** Solar System Explorer (S1 Space, Star Station world, grades 2–5; Planet Explorer Quest merged in and its link redirects): the owner picked it on 2026-10-13; its plan (a walking observatory with four hands-on space models, hops to every planet, a Grand Tour finale) is in the S1 section of the Phase 2 plan and was **approved with Claude's picks on 2026-10-15** (host Navigator Sol; helpers Lumi Reyes, Kofi Mensah, Tess Rocket; Vee the probe; two halves). The owner approved the look (`/lookdev/#space-cast` and friends; code in `src/kit/worlds/star-station/space-art.ts`, `observatory.ts` and `surfaces.ts`, kept out of the shared settings list). **Half 1 is built (2026-10-15) and owner-approved (2026-10-16: "It works now and plays well. Build half 2").** **Half 2 is built (2026-10-16) and was merged in PR #231 on 2026-10-17:** the Star Dome (Lumi's season dial), the Launch Bay (Tess's cannon with real gravity, `physics.ts`), the Grand Tour (plot the route, photograph every planet, a question from each station, the Pale Blue Dot) and the star party; bonus postcards for the Sun, the Moon and Pluto; 105 questions; 77/77 browser checks in `scripts/e2e-solar-system-explorer.mjs`; 9.3/10. It now replaces the old game at `/games/solar-system-explorer` (new card picture) and `/games/planet-explorer-quest` redirects to it. To open a built game directly, use `/games/play/<slug>/index.html` (the site drops a slash at the end, so the folder address alone shows a blank page). **Next: the Wild Lands nature world** (the owner's choice, 2026-10-13 and 2026-10-17): most of S2–S4 goes there. **Its plan (section 7c of `docs/GAME_WORLDS_PROPOSAL.md`) was approved with Claude's picks on 2026-10-17**: the name Wild Lands, the proof settings `field-camp` (a rainforest research camp where a river meets the sea) and `coral-reef` (drawn as a side view), living light as the glow (fireflies, glowing mushrooms, blue plankton), the test guide Ranger Tala, eight games, and **Ocean Depth Diver first** (S4; its plan, approved after a walkthrough, is in the S4 section of the Phase 2 plan: four expeditions down through the ocean zones, the Creature Designer the owner especially likes, the Trench Dive and the Glow Show; draft names Dr. Lani Kahale, Finn the robot camera and the Little Nautilus). The owner approved the look (PR #235, 2026-10-20: "Keep the names, build half 1"; `/lookdev/#wild-cast` and friends; code in `src/kit/worlds/wild-lands/`, still kept out of `WORLD_STYLES`, `SETTINGS` and `worlds.css`). **Ocean Depth Diver is COMPLETED ✅** and owner-approved (half 1 in PR #238, half 2 in PR #240, both merged 2026-10-21): four expeditions down through the ocean zones, the Creature Designer, the Trench Dive and the Glow Show; it replaced the old game at `/games/ocean-depth-diver`; 92/92 browser checks in `scripts/e2e-ocean-depth-diver.mjs`; 9.2/10. **3 of 14 Science games done.** Solar System Explorer's browser check stops at the Mars question on `main` too (a timing problem in that test; fix it separately when asked). **Next Wild Lands game: Fossil Dig Adventure** (the owner's pick, 2026-10-26). Its plan is in the S2 section of `docs/GAMES_3D_UPGRADE_PLAN.md` and was **approved with Claude's picks on 2026-10-29** ("1a, 2a, 3a, 4 keep"): a walking `dig-site` in the badlands (a new Wild Lands setting) with the Quarry, the Cliff Wall, the Prep Lab and the Trackway, and a Museum Night finale with an ultraviolet Glow Room; draft names Dr. Mateo Ruiz, Hana Sato, Sam Bello and Pebble the sniffer dog. The owner approved the look (PR #248, 2026-10-29: "This is good"; `/lookdev/#dig-*`; code in `src/kit/worlds/wild-lands/dig-art.ts`, `dig.ts` and `dig-views.ts`, kept out of the shared lists). **Fossil Dig Adventure is COMPLETED ✅** (half 1 in PR #249, half 2 merged 2026-10-29 under the owner's standing approval): the Quarry (a grid dig with the shovel, the rock pick and the brush, and Pebble's sniff), the Cliff Wall (stack the layers, place the fossils, match across the valley), the Prep Lab (clean a find with the air chisel, the brush and glue), the Trackway (a tape measure, Pebble's prints, the hip height rule), 72 questions, the Fossil Drawer, and Museum Night (build and name the Triceratops, the valley mural, the ultraviolet Glow Room); it replaced the old game at `/games/fossil-dig-adventure`; 91/91 browser checks in `scripts/e2e-fossil-dig-adventure.mjs`; 9.1/10. **4 of 14 Science games done. Next Wild Lands game: Animal Kingdom Match** (the owner's pick, 2026-10-29; grades 1–4). Its plan is in the S3 section of `docs/GAMES_3D_UPGRADE_PLAN.md` (the field camp with a Wildlife Rescue Center, four habitat trips, a Ranger Journal and a Night Safari finale; draft names Ranger Tala as host, Dr. Amara Osei and Kiki the kinkajou) and was **approved on 2026-10-29** ("1a, 2a, 3a, 4a, 5 keep"). The owner approved the look (PR #252, 2026-11-03: "yes"; `/lookdev/#animal-*`; code in `src/kit/worlds/wild-lands/animal-art.ts` and `habitats.ts`, kept out of the shared lists). **Animal Kingdom Match is COMPLETED ✅** (half 1 in PR #253, half 2 merged 2026-11-03 under the owner's standing approval; code in `src/games/animal-kingdom-match/`): four habitat trips (the Rainforest, the Desert, the Poles with a research boat between the Arctic and Antarctica, the Wetland and Sea), each with spotting through the binoculars, the Rescue Center (pick the home; level 2 adds what the home gives, level 3 the body part) and 18 Ranger Journal questions; the Night Safari finale (a flashlight, eye shine, five night animals, every animal on the lit map); an optional 60-second Speed Match; it replaced the old game at `/games/animal-kingdom-match`; 71/71 browser checks in `scripts/e2e-animal-kingdom-match.mjs`; 9.0/10. **5 of 14 Science games done.** **Next: Weather Wizard Battle** (the owner's pick, 2026-11-03, with the request that games be "a little more action oriented, but still educational", for example a side-scroller). Its plan is in the Weather Wizard Battle section of `docs/GAMES_3D_UPGRADE_PLAN.md` (S2 Earth): the first side-scroller in the kit, following Drip the water droplet round the water cycle through five Wild Lands regions (Sunny Shore, Cloud Heights, Mountain Pass, River Run, Storm Front), with the weather powers as the platforming tools, Water Cycle Journey merged in, names Professor Nimbus, Dr. Iris Okoro and Drip. **The owner chose "1a, 2a, 3a, 4 keep" on 2026-11-04** (a platformer at your own pace plus a river raft ride, the Storm Front finale, gentle falls with no lives, the names kept). **Step 1 (look preview and movement test) is built**: the side-scroller physics in `src/kit/scroller/physics.ts` (13 unit tests), the art in `src/kit/worlds/wild-lands/weather-art.ts` (kept out of the shared lists), and the pages `/lookdev/#weather-cast`, `#weather-<region>` and `#weather-play` (a playable test level; `scripts/weather-lookdev-shots.mjs` plays it to the flag). The owner approved the jump and the look (2026-11-04: "The jump feels good, build half 1"). **Half 1 is built (2026-11-05)**: code in `src/games/weather-wizard-battle/` (play screen `play.ts`, levels as letter grids in `levels.ts`, the weather rules in `powers.ts`, 54 questions); the camp, six levels (two each in Sunny Shore, Cloud Heights and Mountain Pass) with villager requests, forecast stops, the Weather Book, saving and the grown-ups page; 15 unit tests in `tests/wwb.test.ts`; 97 browser checks in `scripts/e2e-weather-wizard-battle.mjs` (it plays every level with the keyboard; kill leftover test browsers before re-running, since they slow the machine and make the jump timing flaky); provisional 8.8/10. Half 1 merged in PR #257. After reading the learning goals, the owner chose **power cards and a Weather Shop** ("Given + shop", "Droplets + quiz bonus"): the five weather powers stay story rewards, each with a card (the game use, the science, when it won't work), and the shop (P) sells five optional power-ups (radar, grip boots, sticky drops, big clouds, maple wings), each with its science, paid for with droplets plus answer bonuses; code in `shop.ts`, see the plan's "Power cards and the Weather Shop". **Half 2 is built and Weather Wizard Battle is COMPLETED ✅** (the owner: "Build half 2"): River Run (a raft the river carries downstream, dry stretches filled by rain, a waterfall; a tree’s vapor, a groundwater cave and a refilled well) and the Storm Front (villagers indoors, Dr. Iris’s flash-to-thunder count, pushing the storm out to sea past the lighthouse’s rod, the finale and the Water Cycle badge); 90 questions; 28 unit tests; 157 browser checks (`ONLY=shore,clouds,mountain,river,storm,extras`); 9.1/10. It replaced the old game at `/games/weather-wizard-battle`, and `/games/water-cycle-journey` redirects to it. **6 of 14 Science games done (with Weather Wizard Battle). Then Ecosystem Building Tycoon** (the owner's pick, 2026-11-08), rebuilt as a **roguelike ecosystem builder** (the owner's idea): runs of islands where you place a hand of plant, animal and decomposer tiles each season, neighbor combos from real ecology (food chains, pollination, decomposers making rich soil) raise the island's health to a target, and failing ends gently with Warden Nia explaining what went wrong (unlocks are kept). Its plan is the S3 Ecosystem Building Tycoon section of `docs/GAMES_3D_UPGRADE_PLAN.md`, **approved 2026-11-08** ("1a, 2a, 3a, 4 keep, but we should use 1a and 1b": children pick a short run (one island, 3 targets over 12 seasons) or a long run (5 targets over 20 seasons); square tiles; gentle failure; names Warden Nia Achieng, Lupe Fonoti, Theo Park and Bramble the hedgehog). The look was approved (PR #260 merged: "You can proceed with building half 1"; `/lookdev/#eco-*`; art in `src/kit/worlds/wild-lands/eco-art.ts`). **Half 1 is built** (code in `src/games/ecosystem-building-tycoon/`: the scoring rules in `rules.ts`, the run screen in `board.ts`; the ranger station, Meadow Island and Pond Island, milestone questions with research cards, the census, 36 questions; 55 unit tests in `tests/ebt.test.ts`; 47 browser checks in `scripts/e2e-ecosystem-building-tycoon.mjs`; merged in PR #262). **Half 2 is built and Ecosystem Building Tycoon is COMPLETED ✅** (the owner: "Build half 2"): Woods Island (autumn leaf fall, leaf piles that need decomposers), Wetland Island (too many snails; hunters next to prey keep plant-eaters in check), the Archipelago finale (16 by 10, a two-season drought dries the east pond, Open Day), islands opening in order, a census in the side panel, the research hut (the Field Guide and the food web board, `guide.ts`), 72 questions, 74 unit tests, 66 browser checks; 9.0/10. It is listed on the site again at `/games/ecosystem-building-tycoon` (the old entry was hidden in PR #261). **7 of 14 Science games done. Next: Pollution Solution Squad** (the owner's pick, 2026-11-09, with Ocean Conservation Heroes merged in; the owner chose a side-view crafting adventure with hand-built stretches plus a free-building area, "C2 with a free building area"). Its plan is the S4 Pollution Solution Squad section of `docs/GAMES_3D_UPGRADE_PLAN.md` (follow the trash upstream from Turtle Beach to Farm and Town in the new `coastline` setting, craft and test fixes at the Workbench, The Big Rain finale, the Nature Center to build in; names Marisol Vega, Rafi Haddad, Dr. Wen Li, Rosa Delgado and Ollie the river otter). **The owner approved it on 2026-11-15 ("1a, 2a, 3a, 4a, 5 keep")**: follow the trash upstream, blueprints with designs to test and improve, a cut-away Nature Center with visitors, air as a small part of the town, the names kept. **Step 1 (look preview and crafting test) is built**: the crafting rules in `src/kit/craft/workbench.ts` (unit tests in `tests/craft.test.ts`), the art in `src/kit/worlds/wild-lands/coast-art.ts` and `coast-craft.ts` (kept out of the shared lists), the pages `/lookdev/#coast-cast`, `#coast-<stretch>[-clean]`, `#coast-nature` and `#coast-play` (the playable crafting test; `scripts/coast-lookdev-shots.mjs` plays it through). The owner approved it (PR #264 merged: "Build half 1"). **Pollution Solution Squad is COMPLETED ✅** (half 1 in PR #265, half 2 built 2026-11-24 after the owner's "Build half 2"; code in `src/games/pollution-solution-squad/`: play screen `play.ts`, levels as letter grids in `levels.ts`, questions, sorting and blueprints in `problems.ts`, Nature Center rules in `nature.ts`): Beach Camp, four stretches followed upstream with two levels each (Turtle Beach, the Harbor and River Mouth with the kayak, the Wetland, Farm and Town), ten blueprints with designs to test and improve, the sorting station, 72 questions, the Nature Center (16 pieces, 8 visitors), and The Big Rain and Clean Coast Day finale; it replaced the old game at `/games/pollution-solution-squad`, and `/games/ocean-conservation-heroes` redirects to it; 42 unit tests in `tests/pss.test.ts`; the browser test `scripts/e2e-pollution-solution-squad.mjs` plays the whole game (`ONLY=beach,harbor,wetland,town,nature,extras`; don't edit `src/` while it runs, the dev server reloads the page); 9.0/10. **8 of 14 Science games done.** The other Wild Lands games still to do are Rock Cycle Racing and Plant Growing Championship. **Next: Rock Cycle Racing** (the owner's pick, 2026-11-27, Volcano Explorer Lab merged in), the second game in the low-poly 3D style of Kingdom Builders: you race as a rock down tracks whose forks are the rock cycle's processes. Its plan is the S2 Earth Rock Cycle Racing section of `docs/GAMES_3D_UPGRADE_PLAN.md`, **approved 2026-11-27** ("a" on all six, names kept: Dr. Ana Quispe, Noor Rahman, Captain Bea Lindqvist, Dr. Sione Taufa, Ranger Tala, Blaze and Scree the pika). **Step 1 (look preview and test track) is built**: the race kit in `src/kit/race/` (`track.ts`, `roll.ts`, `chaseCam.ts`), the game code in `src/games/rock-cycle-racing/`, unit tests in `tests/rcr.test.ts`, the pages `/lookdev/rocks/#play`, `#play-basalt`, `#cast`, `#canyon` and `#map`, and `scripts/rcr-lookdev-shots.mjs` (plays the test track to both finishes). The owner approved the look after the race was made clearer ("This plays better", then "Yes"; PR #270 merged 2026-11-28). **Half 1 is built (2026-11-28)**: code in `src/games/rock-cycle-racing/` (`game.ts` the pit and menus, `race.ts` the race, `lab.ts` the Volcano Lab, `garage.ts`, `collection.ts`, `save.ts`); the Canyon Raceway pit, the Lava Run and the River Run (two tracks each), 36 questions, the leg talks, the Volcano Lab, the Rock Collection, the Pit Garage, saving and the grown-ups page; unit tests in `tests/rcr-game.test.ts` and `tests/rcr-play.test.ts`. **Half 2 is built (2026-12-03)** on the same draft PR #271 (the owner: "Build half 2"; not merged, waiting for the owner's look): Layer Bay and the Deep Squeeze (four more tracks, with a pressed meter and a heat meter), 72 questions, four leg talks, 17 rock cards, and the night Grand Prix finale (`gp.ts`: four races in a row, each starting as the last rock, Chain Cards, the podium and the Deep Time Clock); 22 stars; it replaces the old game at `/games/rock-cycle-racing` and `/games/volcano-explorer-lab` redirects to it (the card picture is still the old one: no browser here to take a new one). New games and partner submissions are remastered with the `remaster-game` skill (`.claude/skills/remaster-game/`; partners put one HTML file in `games-src/submissions/`, see its README). Start at the first phase not marked done. After changing a game, run `npm run games:build` and commit `public/games/play/`.
- **Word Battler (E1, English, COMPLETED ✅ behind its flag)**: the owner's idea (2026-12-05): a turn-based vocabulary battle in the pixel style where children collect original word creatures (rarer creatures carry harder words; more get added over time). Plan approved with the owner's choices (Storybook Realm world, bond words to befriend, grades 2 to 5, part-of-speech badges, browser save plus a save file, the Word Tower ranked mode in half 2 after PR #276, names Inkpip, Keeper Amara Nwosu, Quill, Rook); details in the E1 section of `docs/GAMES_3D_UPGRADE_PLAN.md`. **The look preview and test battle are built** (2026-12-06, on a draft PR): rules in `src/games/word-battler/rules.ts`, the battle screen in `battle.ts`, words and creatures in `words.ts` and `creatures.ts`, art in `src/kit/worlds/storybook/` (kept out of the shared lists), the page `/lookdev/words/` (`#play`, `#cast`, `#meadow`), tests in `tests/wb.test.ts` and `tests/wb-battle.test.ts`. Burrowbun was renamed Nookbun (the name was taken). Creature names and looks must stay original. The owner approved the look and said "Build half 1". **Half 1 is built (2026-12-06) on the same draft PR #277, not merged**: code in `src/games/word-battler/` (`game.ts`, `game.css`, `world.ts` the walking map, `content.ts`, `progress.ts`, `save.ts`), map art in `src/kit/worlds/storybook/inkwood.ts`; Inkwell Camp, hatching Inkpip, the Meadow Margins and Whisper Woods, wild battles with bond words and the Rare Glow, four trainer battles (Ravi, Rook at the fence, Mei, Rook at the edge), 10 creatures and 52 words, the Word Book (creatures, words, practice, story), saving plus a save file, the grown-ups page; tests in `tests/wb-game.test.ts` and `tests/wb-flow.test.ts`. It opens at `/games/play/word-battler/index.html` and is listed behind the Vercel Flag `game-word-battler` (hidden until the flag is on; placeholder card picture). Since 2026-12-10 attacks are a dealt hand of three word cards (Define, Fill the blank, Use it, Opposite) drawn from the whole grade pool, mastery is three different ways, and rare creatures swap a mastered word for a harder one (see "Word cards and growing words" in the E1 section). **Half 2 is built (2026-12-24)** (the owner: "let's continue building Word Battler"): the map runs on past the woods (a row of blank pages that folds away after Rook at the edge) to Inkwell Lake (Joaquín, page 3), Rook on the lake bridge, the Crystal Library (Dr. Sela, page 4) and, through a stone arch whose book door opens with the four pages, Lexicon Summit: the Word Festival at lantern time, Rook's full team, then Thesaurex with five bond words (the ending). Five new creatures (Ripplet, Bookback, Pleatcrab, Prismew, Scrollwyrm; 18 in all), 33 new words (93 in all), Glimmoth, Prismew and Tomebeak grow (Thesaurex does not: its words are already the hardest). Half 2 art in `src/kit/worlds/storybook/farpages.ts` (ground, props, backdrop, the lake, library and summit battle backdrops), words in `words-lake.ts` and `words-rare.ts`. **The whole game merged in PR #277 on 2026-12-25** (the owner: "merge it behind the flag now for testing"); it is still hidden on the live site until the Vercel Flag `game-word-battler` is turned on (or through the tester pass). The Word Tower ranked mode is not built: the owner chose (2026-12-24) to wait until the arcade leaderboard (PR #276, unmerged, conflicts with `main`) is tested and merged.
- **Lost City Quest (H2, History, COMPLETED ✅ behind its flag)**: the owner's pick (2026-12-26) of four "inspired by a popular game" ideas: an original 3D exploring adventure (Zelda-like) where kids walk the ruins of Kilwa Kisiwani (Tanzania), find clues, solve puzzles, and use a Story Lens to see 1331. Plan: the owner's Claude Doc "Lost City Quest: game plan". Half 1 (the beach, the Great Mosque, the old town and market, Husuni Kubwa) and half 2 (the harbor and its wind calendar, a boat trip to Songo Mnara with a house plan puzzle, Ibn Battuta's visit in 1331, the museum display; 21 stars) are merged (PR #297, 2026-12-29, under the owner's go-ahead to build with automated tests and merge behind the flag). Hidden until the Vercel Flag `game-lost-city-quest` is on; placeholder card picture. Game at `/games/play/lost-city-quest/index.html`; code in `src/games/lost-city-quest/` and the walking kit `src/kit/explore/`; look pages `/lookdev/kilwa/`; details in the H2 section of `docs/GAMES_3D_UPGRADE_PLAN.md`. Next: the team's QA, then the owner turns the flag on.
- **Story Island (English writing, COMPLETED ✅ behind its flag)**: an original cozy low-poly 3D island game (grades 2 to 5, three levels): six days, 18 writing jobs for the neighbors (sentences, steps, letters, joining ideas, paragraphs, opinions, describing words, stories), no typing, Works/Better/Best with revising, and the Story Festival finale. Built with automated tests only (the owner, 2026-12-29) and merged behind the Vercel Flag `game-story-island` for the team's QA. Plan and status: `docs/STORY_ISLAND_PLAN.md`; code `games-src/adventures/src/games/story-island/`.
- **Game worlds (in progress)**: the owner wants themed worlds beyond today's cozy town that children choose to play in. Pixel art stays, but **the new worlds get a more refined, colorful 16-bit look**. **Sunny Town and its games stay exactly as they are** (no moving, no skins). **The owner and team decide which game goes in which world**: so far, M6 Fractions goes to **Ancient Kingdoms** and M7 (Multiplication Space Quest, Equation Balance Scale) to **Star Station**. QA is the owner's separate process, not part of this work. Phases: W0 look development, W1 theme layer in the kit, W2 games in their worlds, W3 the site (Echoes and a world map). **W0 is COMPLETED ✅** (PR #217): the owner chose character level (b) (24x36 sprites, 24 pixels per tile) and approved Star Station and Ancient Kingdoms. Rule: **one style per world, many settings** (an Ancient Kingdoms game can be set in Rome or Egypt, a Star Station game on an alien planet; the world's style stays the same). **W1 (theme layer) is COMPLETED ✅** (PR #220; the owner approved the Roman forum and alien planet): `games-src/adventures/src/kit/worlds/` (see its README) has the world styles (Sunny Town 16 px; Star Station and Ancient Kingdoms 24 px, 16-bit) and settings: `station-deck`, `alien-planet`, `river-market`, `roman-forum` (the forum and planet are the owner-chosen proof settings). The eight finished games were not touched (game build byte-identical). **W2 is in progress**: M6 is **Forum Fraction Feast** (slug `pizza-fraction-frenzy`, grades 2–4, Roman forum; plan approved 2026-10-08 in the M6 section of `docs/GAMES_3D_UPGRADE_PLAN.md`). **M6 is COMPLETED ✅** (owner approved and merged PR #220 on 2026-10-09): the Bakery, Milestone Road, the Market Stall and the Mosaic light four braziers, then the Festival Feast at dusk, plus a 60-second Frenzy mode (score 9.1). **Next: M7 in Star Station** (Multiplication Space Quest with Bingo Bonanza and Tables Adventure merged in, and Equation Balance Scale), plan first. **The M7 plan is approved** (the M7 section of `docs/GAMES_3D_UPGRADE_PLAN.md`, 2026-10-09): Multiplication Space Quest becomes a vertical space shooter (the owner's choice) with the station deck as home base and a landing on the alien planet; **Multiplication Space Quest is COMPLETED ✅** and owner-approved (PR #224, merged 2026-10-11; Bingo Bonanza and Tables Adventure merged in, old links redirect; 9.1/10). That makes **10 of the 11 Math games done**. **Equation Balance Scale is COMPLETED ✅** and owner-approved (PRs #225 and #226, merged 2026-10-11): a walking outpost on the alien planet with Ranger Kiri's Weigh Station, Mechanic Juno's Rover, Botanist Pax's Dome (two-step stories, the letter p and boxes at level 3) and The Big Weigh-in finale with Gloop on the scale; 8.9/10. **M7 is COMPLETED ✅, and with it Phase 1 (Math) is COMPLETED ✅: all 11 Math games are rebuilt.** **Next: Phase 2 (Science).** The first game is the owner's idea: **Body System Heroes** rebuilt as a microscopic ship exploring inside the body (Star Station world, a new `inside-body` setting, free flying in every direction, organ missions with germs to clear and healthy habits, replacing the old game at the same slug, grades 3–5). Its plan is in the Phase 2 section of `docs/GAMES_3D_UPGRADE_PLAN.md` (2026-10-12) and was approved with Claude's draft names (2026-10-12: the ship Micro-Scout, host Dr. Ama Okafor, co-pilot Nib, patient Commander Ayo, the Grime Gang germs; the title stays Body System Heroes). The owner approved the look (lookdev pages `/lookdev/#body-cast` and `#body-<area>`; code in `src/kit/worlds/star-station/body.ts` and `body-art.ts`, kept out of the shared settings list). **Body System Heroes is COMPLETED ✅** (half 1 in PR #228, half 2 in PR #229, merged 2026-10-13; it replaced the old game at the same address). What half 2 added:
- The gut mission (protect the good bacteria; gut buddies) and the heart mission (the blood pushes in beats; jump rope; antibody darts).
- The finale, The Big Defense: a new `body-brain` area, five nerve relays in order, the whole Grime Gang and a fever.
- Free exploring with 18 body fact cards.
- The site listing at the same address (it replaces the old game) and a new card picture.
- 108 questions; 73/73 browser checks in `scripts/e2e-body-system-heroes.mjs`; 9.2/10.
- Speed lesson: build big glows (256 pixels or wider) with ImageData, not one pixel at a time (see `feverPool` in `flight.ts`), and free each dive's graphics.

Question wording rule (owner, 2026-10-10): short sentences, facts first, then one plain question, in words that match the picture and with no game jargon. `docs/M7_STAR_STATION_HANDOFF.md` (M7 is done) still has useful practical lessons for building a game in a world. Details: sections 2a, 4b, 6, 7, 7a and 7b of `docs/GAME_WORLDS_PROPOSAL.md`. The look development pages are in `games-src/adventures/lookdev/` and `src/lookdev/` (dev server only, left out of the build).

- **Word Dash (E2, English, working title, COMPLETED ✅ behind its flag)**: the owner's pick (2026-12-26) among four game ideas inspired by popular games: an original 3D party obstacle racer at Bounce Bay where kids run through the door with the right spelling, word or punctuation mark (grades 2 to 5, 2 to 4 doors a gate; a wrong door bounces you back with a why line; nobody is knocked out). Plan approved with all of Claude's picks (rename before launch; names Coach Rosa Ibarra, Echo the parrot, Zip the rival; Weekly Dash board after PR #276). Built on PR #296: step 1 (runner physics `src/kit/runner/runner.ts`, look preview `/lookdev/dash/`), half 1 (Bounce Bay hub, Splash Start, Page Turner, Homophone Hills, shows, practice laps, wardrobe, saving, grown-ups page) and half 2 (2026-12-29, after the owner said to build every phase with automated tests and merge the full game behind its flag: comma, apostrophe and capital gates, Punctuation Peak, Capital Castle with bouncy floors and wall rams, and the Big Show finale at night with the Grand Stage; 195 questions, 13 stars). Code in `src/games/word-dash/` (entry `word-dash/index.html`), tests `tests/wd*.test.ts`; listed behind the Vercel Flag `game-word-dash` (placeholder card picture). Details in the E2 section of `docs/GAMES_3D_UPGRADE_PLAN.md`. Next: the team's QA, a new name before launch, a real card picture.
- **Kingdom Builders: Africa** (History, slug `african-kingdoms-builder`, low-poly 3D city builder; plan `docs/AFRICAN_KINGDOMS_BUILDER_PLAN.md`): all three parts are built and merged (PR #272, 2026-12-25, the owner: "Let merge the PR for the game so far"): eight chapters (Egypt, Kush, Aksum, Great Zimbabwe, Mali, the Dogon, the Zulu Kingdom, the Maasai; new players start in Egypt or Great Zimbabwe), the Griot's Book, the Trade Map finale and Free Build. Still hidden behind the Vercel Flag `game-african-kingdoms-builder`. It replaced Ancient Egypt Explorer (deleted; its address redirects). Job choices on a building (Work here first, Normal, Pause; taught by a tutorial step and a Help question), the Done building button and tap-a-building-to-open are merged too (PR #293, 2026-12-25, the owner: "merge this with the main game and keep it in the flag stage for QA before publishing"). QA is next, then the owner turns the flag on. The card picture is still a placeholder.
- **Time Thief Mystery** (History, slug `time-thief-mystery`, low-poly 3D detective game, grades 3 to 5; plan `docs/TIME_THIEF_MYSTERY_PLAN.md`): the owner approved the plan on 2026-12-26 with all of Claude's picks ("Build the Harlem slice"). On 2026-12-27 the owner kept the gameplay and asked to take out the Rift Crew kids and S.P.A.R.K.: the detectives are Zay, Luna and Ayaan (Maplewood kids) with Professor Moon as the guide, and all their names, looks and lines are in `src/games/time-thief-mystery/cast.ts` so the cast is easy to swap. On 2026-12-29 the owner said to build the full game with automated tests only and merge it behind its flag for team QA ("Your only check in should come at the end of a build phase"). **Case 1 is COMPLETED ✅ behind the Vercel Flag `game-time-thief-mystery`** (PR #298): Harlem, February 1926, seven people, five papers, three levels (glowing papers; Glint's swaps and a gray-trap fact; an unsigned rumor note), helper jobs, the Case Book map and Glint's nest, ranks and the true-story pages. `tests/ttm-play.test.ts` plays all three levels in jsdom. The card picture is still a placeholder. Next: the owner's team QA, then the owner turns the flag on.
- **Big Idea Brawl (working title, Phases 1 and 2 on draft PR #305, not merged)**: the owner's idea (2026-12-30): a 2D card battler where historical figures (well known and underrepresented, all deceased) fight with cards based on their real contributions. The owner chose **Sorceress art** for the fighters (2026-12-30); code art is the repair tool when regenerating a clip doesn't fix it. Phase 2 (2026-12-31): six Legends (Tesla, Einstein, Granville Woods, Katherine Johnson, Marie Curie, Benjamin Banneker), 10 cards each with checked sources (`roster/sources.ts`), Legend and opponent pickers, the Legend's Notebook, all 30 matchups balanced by a test player. Game page `games-src/adventures/big-idea-brawl/` (code in `src/games/big-idea-brawl/`, frames in its `sorc/` folder, sprite tools in `scripts/brawl-sprites/`), listed behind the Vercel Flag `game-big-idea-brawl`. The Phase 0 look pages stay at `/lookdev/brawl/`. Plan: `docs/BIG_IDEA_BRAWL_PLAN.md` and the owner's Claude Doc. Phase 3 story mode (2026-12-31, on draft PR #306 with the paused run code): the Collector and eight monsters made in Sorceress (252 credits), Professor Moon as guide (all story words in `story/cast.ts`), six chapters starting with Banneker and a finale against the Collector, Library questions, freed Legends lending cards, Legend vs Legend kept as the Training Room; details in the plan's "Story mode" section. Not merged.
- **Learning Adventures Reader (UX-7, in progress)**: the owner's branded interactive ebook reader (spec `docs/LEARNING_ADVENTURES_READER_TECH_SPEC.md`), with The Plant Doctor as the first book. Milestone 1 (the free sample: cover and pages 1 to 3, the 3D page curl, saved place, page picker, the page 3 find-the-rift activity) is merged (PRs #300 to #302) but hidden on the live site; it opens at `/books/the-plant-doctor/read` in dev, on Vercel previews, with the tester pass, or with the Vercel Flag `book-reader`. Milestone 2 (the whole book, page 10 question, Seeds of Genius link and way back) reads the full book from the git-ignored `private-books/` folder, only with `npm run dev:full-book`; the repo is public, so the full text and art never go in it. Details and next steps in the UX-7 section of `docs/V1_WEBSITE_REBUILD_PLAN.md`; code in `lib/books/` and `components/books/reader/`.
- **Open follow-ups** (not UX; do only when asked):
  - retire `demo/la-campus-demo` and its Vercel project `learning-adventures-platform-2mxb` in a separate PR
  - the owner will rotate the flagged `GEMINI_API_KEY` in Vercel
  - reconnect Supabase only when accounts return
- **Merging (owner, 2026-10-29):** "I'm giving you approval moving forward to approve and merge the PRs after automated testing if all test pass." So once every automated check on a PR is green, mark it ready and squash-merge it (merging to `main` deploys to production).
- **The owner is new to coding**: explain changes and the reasons for them in plain language.

### 📋 Development Session Protocol

**IMPORTANT**: When starting any development session, ALWAYS:

1. **Check Development Status**: Read `docs/V1_WEBSITE_REBUILD_PLAN.md` (current work) and the status lines above. `COMPREHENSIVE_PLATFORM_PLAN.md` is the paused account-platform plan; read it only for account/dashboard work
2. **Review Last Completed Phase**: Look for the "COMPLETED" marker in the plan
3. **Continue from Next Phase**: Pick up from the next uncompleted phase/day
4. **Update Progress**: When completing a phase, mark it as "COMPLETED ✅" in the plan
5. **Track Session Work**: Update the plan with detailed progress notes

### 🎯 Session Continuation Instructions

When asked to continue development work:

- Read the comprehensive plan to understand the current state
- Continue from the next uncompleted phase
- Use TodoWrite to track current session progress
- Update the comprehensive plan when phases are completed
- Commit changes with descriptive messages including phase completion status

### 📊 Current Platform Architecture

**Completed Features**:

- ✅ Authentication system with NextAuth.js
- ✅ Database schema design (Prisma)
- ✅ PostgreSQL database (local installation via Homebrew)
- ✅ User roles: Admin, Teacher, Parent, Student
- ✅ Login/signup modals with role selection
- ✅ Header integration with auth status
- ✅ UserMenu dropdown with profile access
- ✅ ProtectedRoute HOC for authenticated pages
- ✅ ProfileSettings component with preferences management
- ✅ Profile page with comprehensive user information
- ✅ RoleGuard and PermissionProvider for role-based access control
- ✅ AdminPanel navigation and TeacherDashboard routes
- ✅ User progress tracking with API routes and hooks
- ✅ Achievement system with automatic badge awarding
- ✅ Progress indicators (linear & circular) and stats dashboard
- ✅ User dashboard with progress overview and recent activity
- ✅ 5-subject catalog system (Math, Science, English, History, Interdisciplinary)
- ✅ Adventure preview system with horizontal scrolling cards
- ✅ Subject-specific preview sections with featured content
- ✅ Homepage integration with loading states and error handling
- ✅ Authentication gating (3 adventures for unauthenticated, 5 for authenticated)
- ✅ Continue Learning section for in-progress adventures
- ✅ Progress indicators on adventure preview cards
- ✅ Smart loading states to prevent skeleton flash
- ✅ Intersection Observer animations for preview sections
- ✅ Touch-friendly scrolling for mobile devices

**In Progress**: Complete remaining Phase 2C features (content rotation, save for later, social sharing)
**Next Up**: Admin panel and content management system

### 🔄 Development Commands

```bash
# Start development server
npm run dev

# Database operations
npx prisma generate
npx prisma db push
npx prisma studio
npm run db:seed  # Seed test users and sample data

# PostgreSQL management (if installed via Homebrew)
brew services start postgresql@14
brew services stop postgresql@14
brew services restart postgresql@14

# Type checking and linting
npm run lint
npm run type-check
```

### 🗄️ Database Configuration

**Local PostgreSQL Setup**:

- Database: `template1` (default PostgreSQL database)
- Username: `mansagills` (system username)
- Connection: `postgresql://mansagills@localhost:5432/template1?sslmode=disable`
- Environment files: `.env` and `.env.local` (must have matching DATABASE_URL)

**Test Credentials** (created by seed script):

- Student: `student@test.com` / `password123`
- Teacher: `teacher@test.com` / `password123`
- Parent: `parent@test.com` / `password123`
- Admin: `admin@test.com` / `password123`

---

## Game/Lesson Creation Workflow

The v1 public site lists games from **`lib/content/games.ts`**. `lib/catalogData.ts` is the old catalog and only feeds the hidden account features (`NEXT_PUBLIC_ENABLE_ACCOUNTS`), so a game added only there will **not** appear on the site.

### 📋 Step-by-Step Process

1. **Look at existing games** in `public/games/` and activities in `public/lessons/` for patterns (single HTML file, embedded CSS/JS).
2. **Create the game** as one HTML file (see Design Patterns and Content Creation Guidelines below).
3. **Save it** to `public/games/[game-name].html` (games) or `public/lessons/[lesson-name].html` (activities).
4. **Test it on its own** before listing it (see Test Games Workflow below).
5. **Publish it** by adding an entry to `lib/content/games.ts` and running `npm run thumbnails -- --only <slug>` (see Integration Process below).
6. **Run the checks**: `npm test` (content test), `npx tsc --noEmit`, `npm run lint`.
7. **Check it on the site** (see Testing Checklist below).

### 🧪 Test Games Workflow

**Key Concept**: Saved ≠ Listed

- **Saved**: the HTML file is in `public/games/` and opens directly at its file URL, so it can be tested. Visitors won't find it.
- **Listed**: the game has an entry in `lib/content/games.ts`, so it appears on `/games`, its subject page, the homepage rows and the sitemap, and plays inside the site's player at `/games/[slug]`.

**For HTML games/lessons (the normal case):**

1. Save the file to `public/games/` or `public/lessons/`
2. Open `http://localhost:3000/games/[game-name].html` (or `/lessons/...`) and play it through
3. Optionally note it in `platform-docs/test-games.md`
4. Only add it to `lib/content/games.ts` once it works

**For React component games** (rare; the v1 site has none listed): create it in `components/games/[game-name]/`, register it in `lib/gameLoader.ts` `initializeGameRegistry()`, and test at `http://localhost:3000/games/[game-id]`. Ids that aren't in `lib/content/games.ts` fall through to the React loader (`app/games/[gameId]/ReactGamePage.tsx`).

**Testing Reference**: `platform-docs/test-games.md`

### 📁 Directory Structure

```
learning-adventures-platform/
├── public/
│   ├── games/                  # HTML game files
│   ├── lessons/                # HTML activity files
│   └── books/<slug>/           # Interactive ebook sample pages
├── lib/content/
│   ├── subjects.ts             # The 5 subjects
│   ├── games.ts                # ✏️ Every game/activity listed on the site
│   └── books.ts                # Interactive ebooks
├── tests/content/content.test.ts   # Checks the content files
└── lib/catalogData.ts          # Old catalog (hidden account features only)
```

### 🎯 File Locations for New Content

- **Games**: `/public/games/[game-name].html`
- **Activities (lessons)**: `/public/lessons/[lesson-name].html`
- **Listing on the site**: `/lib/content/games.ts`

### 🔄 Integration Process

1. Save the HTML file in the right `public/` folder.
2. Add an entry to the `games` array in `lib/content/games.ts`:
   - Required: `slug` (unique, used in the URL `/games/[slug]`), `title`, `subject` (`math`, `science`, `english`, `history`, `interdisciplinary`), `kind` (`'game'` or `'activity'`), `thumbnail` (`/games/thumbnails/<slug>.jpg`, its card picture), `grades` (e.g. `"2–5"`), `difficulty` (`'easy'`, `'medium'`, `'hard'`), `description`, `skills`, `estimatedTime`, `htmlPath` (e.g. `/games/my-game.html`)
   - Optional: `featured: true` (shown first)
3. Make its card picture: `npm run thumbnails -- --only <slug>`. This opens the game in Chromium, presses its Start button and saves a screenshot to `public/games/thumbnails/<slug>.jpg`. If the picture doesn't show the game well, add an entry for the slug to `overrides` in `scripts/capture-game-thumbnails.ts` (buttons to click, extra wait). On a new machine run `npx playwright install chromium` once.
4. If the game goes with an interactive ebook, add its slug to that book's `companionGameSlugs` in `lib/content/books.ts`. That one list links them both ways (the game's page shows the book, and the book's page shows the game).
5. Run `npm test`. The content test fails if the HTML file or card picture is missing, the slug is already used, or a book's `companionGameSlugs` names a game that doesn't exist.
6. Optional: if the game posts `window.parent.postMessage({ type: 'game-complete', score }, '*')` when finished, the player shows a "Nice work!" banner.

### ✅ Testing Checklist

- [ ] The file opens at its direct URL and plays with no console errors
- [ ] It appears on `/games` (and the count went up) and under the right subject filter
- [ ] It appears on `/subjects/[subject]`
- [ ] `/games/[slug]` plays it in the site player, including full screen
- [ ] Title, description, grades and time display correctly on its card
- [ ] It works at phone width (390px) with no sideways scrolling

### 🎨 Design Patterns to Follow

- Single HTML files with embedded CSS and JavaScript
- Child-friendly, colorful interfaces
- Interactive elements with immediate feedback
- Progress tracking and educational objectives
- Mobile-responsive design
- Accessibility considerations
- No sign-in, no external trackers, and nothing that needs a backend (the public site has none)

### 🧪 Development Commands

```bash
# Start development server
npm run dev

# Open a game/activity file directly
curl http://localhost:3000/games/[game-name].html
curl http://localhost:3000/lessons/[lesson-name].html

# Check it is listed and plays in the site player
curl http://localhost:3000/games
curl http://localhost:3000/games/[slug]

# Content checks
npm test
```

## 📝 Content Creation Guidelines

### For Interactive Lessons:

- Use educational best practices with scaffolded learning
- Include multiple learning modalities (visual, auditory, kinesthetic)
- Provide immediate feedback and progress tracking

### For Educational Games:

- Balance 70% entertainment with 30% obvious learning
- Include progressive difficulty and achievable challenges
- Provide meaningful choices that affect learning outcomes

---

**Last Updated**: October 2025
**Total Adventures**: 85+ games and lessons across 5 categories
**Development Status**: Phase 3A Complete - Dashboard Infrastructure Built
**Platform Features**: NextAuth.js, PostgreSQL, Prisma, User Roles, Permission System, Progress Tracking, Achievement System, Continue Learning Section, Authentication Gating, Preview Components with Progress Indicators, Save for Later, Social Sharing, Content Rotation, Dashboard Infrastructure
**Database**: PostgreSQL 14 (local via Homebrew)

- Always check the comprehensive_platform_plan to see which phase we last worked on from previous sessions.

<!-- ROCKETRIDE:BEGIN -->

# RocketRide — AI Pipeline Builder

Use RocketRide when building AI pipelines, document processing, RAG systems, or data integration.

## Documentation

Full docs: `.rocketride/docs/`

**Read the relevant doc(s) before generating any RocketRide code.**

| File                              | Read when...                                                      |
| --------------------------------- | ----------------------------------------------------------------- |
| ROCKETRIDE_README.md              | Starting any RocketRide work — overview + mandatory setup steps   |
| ROCKETRIDE_QUICKSTART.md          | Writing first pipeline — complete working examples (Python & TS)  |
| ROCKETRIDE_PIPELINE_RULES.md      | Defining pipelines — structure, lane wiring, config rules         |
| ROCKETRIDE_COMPONENT_REFERENCE.md | Choosing/configuring components — all providers and config fields |
| ROCKETRIDE_COMMON_MISTAKES.md     | Before finalizing — known pitfalls to avoid                       |
| ROCKETRIDE_python_API.md          | Python SDK — client methods, types, patterns                      |
| ROCKETRIDE_typescript_API.md      | TypeScript SDK — client methods, types, patterns                  |

## Before Writing ANY RocketRide Code

1. Read `.rocketride/docs/ROCKETRIDE_README.md` for mandatory setup requirements
2. Read the relevant API doc (Python or TypeScript) for your language
3. Read `.rocketride/docs/ROCKETRIDE_PIPELINE_RULES.md` + `.rocketride/docs/ROCKETRIDE_COMPONENT_REFERENCE.md`
4. Read `.rocketride/docs/ROCKETRIDE_COMMON_MISTAKES.md` before finalizing
<!-- ROCKETRIDE:END -->
