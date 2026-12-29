# Games 3D Upgrade: rebuild every game to the Seeds of Genius standard

**Request (owner, 2026-10-01):** "All the Learning Adventure games are playable, but they are all basic and use the same free icons." Rebuild every game with Three.js, replace the stock icons, and improve the learning challenges for each game's grade level. Every game should reach the quality of **Seeds of Genius** (the George Washington Carver game). Build to a high standard, score each part of the work out of 10 and keep improving it until it scores **8.5 or higher**. Send screenshots in chat. Work **one subject at a time**.

**Branch:** `claude/elegant-clarke-hlzflj` (this plan). Each later phase gets its own branch off `main` and its own PR.
**Tracked in:** `docs/V1_WEBSITE_REBUILD_PLAN.md` → UX changes → UX-4.

---

## 1. Where we start (audit, 2026-10-01)

**43 games and activities need rebuilding.** The 44th listed game, Seeds of Genius, is the quality bar and is not touched.

| Subject | Games | Activities | Total | Notes |
|---|---|---|---|---|
| Math | 18 | 2 | **20** | Several overlap (4 multiplication, 2 fraction pizza, 2 money) |
| Science | 18 | 3 | **21** | Two simple-machines and two solar-system titles overlap |
| English | 0 | 1 | **1** | Spelling Bee only |
| History | 0 | 1 | **1** | Ancient Egypt (Seeds of Genius is the bar) |
| Interdisciplinary | 0 | 0 | 0 | Nothing to rebuild yet |

What every current game has in common (measured, not guessed):

- **One HTML page built from standard web elements (buttons, text, CSS).** None use Three.js or 3D. Only 2 use a drawing canvas.
- **Emoji are the artwork.** The files hold between 4 and 82 emoji each (Pollution Solution Squad has 82, Weather Wizard Battle 62). On the website itself, UX-1 already replaced emoji with our own art; the games never got that treatment.
- **They load fonts from Google** at play time. Seeds of Genius builds its fonts in and makes no network requests. For a kids' site, the rebuilt games should do the same.
- **Thin learning design.** Most are a short run of random questions with right/wrong feedback. Few have a hint ladder, mistakes that teach the misconception behind a wrong answer, levels that adapt to the player, or a note for grown-ups. Seeds of Genius has all of these.
- **No saves, no settings, and few accessibility options** (reduced motion, text size, mute, keyboard play).

Screenshots of the "before" state are in the PR for this plan (every game's card, plus Math Dash at full size next to Seeds of Genius).

## 2. What "the Seeds of Genius standard" means for these games

Seeds of Genius is a ~24,000-line, nine-chapter adventure. The other games are shorter (10 to 30 minutes), so the bar is **quality, not length**. Every rebuilt game must have all of the following:

**Look and feel**
- A real **Three.js** scene in the **2D retro pixel-art style** of Seeds of Genius (owner decision, 2026-10-01): the same crisp, integer-scaled pixels, warm palette, readable fonts (Pixelify Sans for titles, Atkinson Hyperlegible for reading) and wood-and-parchment panels. Each game gets its own setting (a carnival, a space station, a reef, a pyramid).
- **Each game has its own host character** (owner decision). The Rift Crew and the Spark Bots (`docs/lore/`; they replaced Jaylen in December 2026) stay the site-wide theme, not the game hosts.
- **No emoji, no stock icons.** All art is drawn for the game in code (sprites, props, item icons, portraits), like Seeds of Genius's `src/art/`.
- Sound effects and a short music loop, with music and effects volume controls and mute (M).
- Animation with game feel: things squash, bounce and sparkle when you are right, and react gently (never harshly) when you are wrong. Reduced motion turns this down.

**Learning**
- A written **learning spec** per game: grade band, the standards it teaches (Common Core Math, NGSS, Common Core ELA, C3 for history), 3 to 5 levels that build the skill step by step, and the common mistakes it targets.
- **Wrong answers are built from real misconceptions** (for example, 1/3 > 1/2 "because 3 is bigger"), and the feedback explains the misconception.
- A **hint ladder** on every challenge: a nudge first, then a model (a picture or worked step), then the answer with an explanation. Hints never cost progress.
- **Adapts to the player:** a small mastery model moves a player up after a streak of correct answers and down (with more scaffolding) after repeated mistakes.
- A short **"talk it through" moment** at the end of each level (explain or choose a reason, not just an answer), like Carver's debriefs.
- A **For grown-ups** page: what the game teaches, the standards, a talking point, and how to help.
- Facts checked against reliable sources (NASA, NOAA, USGS, NPS, Smithsonian and similar) and listed in-game.

**Kid-safe and reliable**
- Works offline and makes **no network requests**. No sign-in, no names and no trackers. Saves and settings stay in the browser.
- Keyboard, mouse and touch all work. Works at 1280×720 and on a 390px-wide phone with no sideways scrolling and no clipped text.
- Reduced motion, larger text and mute settings that survive a reload.
- 60 fps target on an ordinary laptop, 30 fps floor. Small downloads: three.js is shared by all games, so it is cached after the first game.
- Unit tests for the learning logic (question generators, answer checking, mastery) and a browser test that plays the game from start to finish.

## 3. How the work is organized

### 3.1 One shared engine, one project for all games

Copying Seeds of Genius 43 times would be slow and hard to maintain. Instead:

- **`games-src/adventures/`**: one Vite + TypeScript project holding every rebuilt game.
  - **The Adventure Kit** (`src/kit/`) is the shared engine, built from the proven parts of Seeds of Genius: the pixel renderer and camera, the art helpers (sprites, characters, portraits, pixel digits), panels and talk boxes, the hint ladder, the mastery model, audio, settings, saving, the For grown-ups page, and the browser-test helpers.
  - Seeds of Genius itself is **not changed**. The kit starts as a copy, so the finished game can't break.
  - Each game has its own folder (`src/games/<slug>/` plus `<slug>/index.html`).
  - One build writes every game to `public/games/play/<slug>/index.html`. It has to live under `/games/`, because the site only lets `/games/` and `/lessons/` pages be embedded in its game player.
  - Shared code (three.js and the kit) is split into shared files under `public/games/play/assets/`, so a player who has opened one game loads the next one faster.
- **Shared question generators** per skill family (for example comparing numbers, money, fractions, multiplication facts). Each one has unit tests showing every question is correct, at the right level, and offers only plausible wrong answers.

### 3.2 Site changes when a game ships

- Its entry in `lib/content/games.ts` points `htmlPath` to `/games/play/<slug>/index.html`. The slug and URL stay the same, so links, the sitemap and search results keep working.
- When games are merged, the merged game keeps one of the old slugs. The other old addresses (`/games/<old-slug>`) redirect to it permanently (in `next.config.js`), so bookmarks and search results still land on a game.
- New card picture with `npm run thumbnails -- --only <slug>`.
- The old single-file HTML is deleted in the same PR, once the new game is approved.
- A new content test checks that rebuilt games contain no emoji and load nothing from the internet.

### 3.3 Scoring (the same rubric as Seeds of Genius)

Each game is scored out of 10, one sentence of evidence per category:

| Category | Points |
|---|---|
| Gameplay and feel (fun, pacing, game feel, replay) | 2.5 |
| Learning accuracy and clarity (grade fit, standards, misconceptions, hints) | 2.0 |
| Visual and audio polish (Three.js scene, original art, sound) | 1.5 |
| Usability and accessibility (controls, phone, text, reduced motion) | 1.5 |
| Technical reliability (no errors, offline, performance, tests) | 1.5 |
| Completeness against this plan's standard (section 2) | 1.0 |

**A game passes only when it scores 8.5 or more, meets every point in section 2, has no blocking bugs and has real screenshots.** If it scores below 8.5, the weakest category is improved and the game is scored again; the score history goes in the check-in. **A passing self-score is not approval.** The owner approves each batch.

### 3.4 Check-in after every batch

Each batch ends with screenshots in chat (title screen, gameplay, a hint, a wrong-answer explanation, the end-of-level debrief, the For grown-ups page, and a phone-width capture), the scores with evidence, test results and known issues. Then work stops until the owner approves.

## 4. Phases

Order: **engine and pilot → Math → Science → English and History.** Math goes first because it has the most games and the most reusable question generators. Science reuses the art and engine built for Math.

### Phase 0: Adventure Kit and a pilot game: COMPLETED ✅ (owner approved 2026-10-02)

- Build `games-src/adventures/` with the Adventure Kit (section 3.1), with the build writing to `public/games/play/<slug>/`.
- Rebuild **one pilot game, Number Line Ninja** (grades 1–3). It is small but uses most of the kit: a 3D scene, a character, a number line the player moves along, levels, hints, misconception feedback and a debrief.
- Publish it on its existing slug and add the content tests (no emoji, no network).
- **Owner check:** the look, the feel and the level of challenge. Every later game copies what is approved here, so this is the most important check-in.

**Built (2026-10-02):**

- [x] **Adventure Kit** in `games-src/adventures/src/kit/`, mostly copied from Seeds of Genius (Seeds itself is unchanged):
  - the pixel renderer, now with a fix for a half-pixel offset that could drop a column of pixels (a 9 could read as a 3)
  - pixel buffers (now much faster for big pictures), the palette, characters (with a new belt), portraits, a 3x5 number font
  - pixel UI icons: no emoji, no stock icons
  - the talk box with questions that never fail (feedback, then the next hint, then the answer outlined)
  - the learner model: up a level after two clean answers, down after two misses, and a count of which mistakes come up
  - sound made in code (each game adds its own songs), settings shared by every game, a versioned save with a backup
  - title screen, character creator, settings, the For grown-ups page (with a "How it is going" progress tab), toolbar and toasts
- [x] **One project for every game** (`games-src/adventures/`). It builds to `public/games/play/<slug>/index.html`, with shared code in `public/games/play/assets/`. Root scripts: `npm run games`, `npm run games:build`, `npm run games:test`. See its README.
- [x] **Number Line Ninja rebuilt** (grades 1–3, host: Sensei Rio):
  - five belts in five riverside places (Blossom Pond, Bamboo Creek, Maple Falls, Long River to 100, and Lantern River at night)
  - each belt has three levels chosen by the learner model:
    - White: find numbers using landmarks
    - Yellow: add by counting on, up to making ten
    - Orange: subtract by counting back, across 10
    - Green: tens and ones to 100, including crossing a ten
    - Black: the missing gap, as in 27 + ? = 45
  - every hop is drawn as an arc with its size (the classroom number-line model)
  - eight common mistakes are recognized and explained, for example counting the starting stone or treating tens as ones
  - hints: a nudge, then Sensei draws the first hops, then the whole path with the landing stone glowing
  - stars for clean first landings, a talk-it-through question before each belt is tied on, and the belt shows on the ninja
  - Standards: 1.OA.5, 1.OA.6, 1.OA.8, 1.NBT.1, 2.NBT.5, 2.MD.6, 2.OA.1
- [x] **Listed on the site** at its old slug (`/games/number-line-ninja`), with a new card picture and description. The old `public/games/number-line-ninja.html` stays for now, because the hidden account features (`lib/catalogData.ts`) and the test-game seed still point at it; Phase 4 removes it.
- [x] **Site guards:** the content test checks that rebuilt games contain no emoji and load nothing from other websites. Lint ignores the built `public/games/play/`.

**Tests:**

- Game unit tests: 22 in total, including every challenge generator at every level (600 seeds each), the mistake diagnosis, the "how far?" choices, the learner model and the save cleaner.
- Browser test `scripts/e2e-number-line-ninja.mjs`: 27 of 27 pass. It plays a new game with real keyboard, mouse and touch input:
  - character creator, Sensei's welcome, a wrong landing, all three hints
  - earning the White Belt, moving on to Bamboo Creek, then a reload
  - settings that persist, mute, the grown-ups page, the belt scroll
  - clicking and tapping stones, the phone layout
  - no console errors and no requests to other websites
- Site checks: `npx tsc --noEmit`, `npm run lint` (0 errors, the 6 known warnings), `npm test` (91), `npm run build` with no environment variables.

**Size and speed:**

- 157 KB of compressed script (three.js included), plus fonts. Nothing is loaded from the internet.
- 41–43 frames per second on the test machine. It has no graphics card (software rendering): a worst case. Seeds of Genius measured 48–53 there. A normal laptop should reach 60.

**Score (Seeds of Genius rubric):**

| Category | First build | After fixes |
|---|---|---|
| Gameplay and feel (2.5) | 1.7 | 2.0 |
| Learning accuracy and clarity (2.0) | 1.8 | 1.85 |
| Visual and audio polish (1.5) | 1.0 | 1.3 |
| Usability and accessibility (1.5) | 1.0 | 1.35 |
| Technical reliability (1.5) | 1.2 | 1.3 |
| Completeness (1.0) | 0.9 | 0.95 |
| **Total** | **7.6** | **8.75** |

The first build had these problems, all fixed:

- a 5 looked like an S in the pixel font
- the ninja's feet covered the stone numbers
- some digits lost a column of pixels
- the hop labels were too small to read
- the character creator lost its layout
- the phone toolbar covered the "Next" button
- pressing Space twice right after Sensei spoke counted as a miss

**Owner check-in (2026-10-02):** "Number Line Ninja looks great, and the learning is appropriate." One change was requested: make the outfits fit the ninja theme. Done:

- The character creator now offers ninja gear in place of the general outfit color and accessory:
  - **Gi color** (8): a top and trousers in one color, with a crossed collar
  - **Ninja mask**: none, a face mask over the nose and mouth, or a full hood that shows only the eyes
  - **Headband** (7 colors, or none): tied at the back, with tails
- The earned belt is worn over the gi. A light belt on the white gi gets a darker edge so it still shows.
- The kit's characters can now wear a gi, a mask and a headband. The creator can swap in each game's own clothing choices, so later games (a chef, an astronaut) can do the same.
- Saves keep the gear; older saves get the default gear.
- Tests: 24 unit tests and 29 browser checks pass, including that the gear choices appear and survive a reload.

Known issues (none blocking):

| # | Issue | Severity |
|---|---|---|
| 1 | On a phone the stones are small to tap (about 26 px). The big hop buttons are the main control there | Low |
| 2 | Frame rate measured with software rendering only; the owner should check on a real device | Low |
| 3 | The hint's dotted arcs are busy when there are many single hops | Low |
| 4 | The old HTML file stays until Phase 4 (hidden account features still use it) | Low |

### Merge map (owner decision: fewer, deeper games)

43 games and activities become **27 games** (Math 11, Science 14, English 1, History 1). Each merged game has levels that cover the full grade range of the games it replaces. Final titles are chosen when each batch starts; the slug that survives is in bold.

| Subject | Merged game (surviving slug in bold) | Replaces |
|---|---|---|
| Math | **counting-carnival** (K–2) | counting-carnival, number-monster-feeding |
| Math | **math-race-rally** (1–5): fact strategies and fluency | math-race-rally, math-memory-match |
| Math | **math-adventure-island** (2–5): word problems, estimation, a game-show finale | math-adventure-island, treasure-hunt-calculator, math-jeopardy-junior |
| Math | **money-market-madness** (1–4): coins, bills, then a cafeteria shift making change | money-market-madness, cafeteria-cashier |
| Math | **geometry-builder-challenge** (K–4): sort shapes, then build, perimeter and area | shape-sorting-arcade, geometry-builder-challenge |
| Math | **pizza-fraction-frenzy** (2–4) | pizza-fraction-frenzy, fraction-pizza-party |
| Math | **multiplication-space-quest** (3–5): multiplication, division, fact families | multiplication-space-quest, multiplication-bingo-bonanza, multiplication-tables-adventure |
| Science | **solar-system-explorer** | solar-system-explorer, planet-explorer-quest |
| Science | **rock-cycle-racing** (rocks, volcanoes, the rock cycle) | rock-cycle-racing, volcano-explorer-lab |
| Science | **weather-wizard-battle** (weather and the water cycle) | weather-wizard-battle, water-cycle-journey |
| Science | **pollution-solution-squad** (pollution and ocean conservation) | pollution-solution-squad, ocean-conservation-heroes |
| Science | **states-of-matter-mixer** (matter, mixtures, crystals) | states-of-matter-mixer, crystal-cave-chemistry |
| Science | **simple-machines-construction** | simple-machines-construction, simple-machines-lab |
| Science | **light-laboratory-escape** (light and sound waves) | light-laboratory-escape, sound-wave-surfer |

Not merged (each is distinct): Number Line Ninja, Math Dash, Time Attack Clock, Equation Balance Scale, Fossil Dig Adventure, Animal Kingdom Match, Plant Growing Championship, Body System Heroes, Ecosystem Building Tycoon, Ocean Depth Diver, Magnet Power Puzzle, Spelling Bee Challenge, Ancient Egypt Explorer.

### Phase 1: Math (11 games, from 20): COMPLETED ✅ (all seven batches owner-approved and merged; the last, M7, on 2026-10-11 in PR #226)

Batches group games that share skills, so each batch also builds a question generator that the next batch reuses. Where the table lists two or three old games in one batch, they become the single merged game from the merge map. The "Upgrade" column is a starting idea, to be refined in the game's learning spec.

| Batch | Game (grades) | Today | Upgrade (grade-level focus) |
|---|---|---|---|
| **M1 Counting and early number (K–2)** | Counting Carnival (K–1) | Count items | Carnival booths in 3D: count to 20, one-to-one counting, "how many more to make 10", subitizing dots (K.CC, K.OA) |
| | Number Monster Feeding (K–2) | Feed matching numbers | Monsters ask for "more than / less than / 1 more / 10 more"; ten-frame food trays (K.CC, 1.NBT) |
| **M2 Place value and ordering (1–3)** | Math Dash: Library Sorter (1–3) | Sort 5 numbers | **Changed by the owner (2026-10-02):** "Library Rush", a Vampire Survivors-style action game. See the M2 section below |
| | Number Line Ninja (1–3) | Number line jumps | Done in Phase 0 |
| | Math Memory Match (1–3) | Match facts | Moved to M4: the merge map folds it into Math Race Rally (fact strategies and fluency) |
| **M3 Money and time (1–4)** | Money Market Madness (1–3) | Pay with coins | A 3D market: count coins and bills, fewest coins, "can I afford it?" (2.MD.8) |
| | Cafeteria Cashier (2–4) | Make change | Make change by counting up, with multi-item orders and a two-step word problem (2.MD.8, 3.OA.8) |
| | Time Attack Clock (1–3) | Read a clock | A 3D clock tower: half hours, then 5 minutes, then to the minute, plus elapsed time ("the bus leaves in 15 minutes") (1.MD.3, 2.MD.7, 3.MD.1) |
| **M4 Addition, subtraction and mixed operations (2–5)** | Math Race Rally (2–5) | Speed questions | A 3D kart race where strategies boost speed: make-a-ten, compensation, regrouping; levels by grade (2.NBT.5, 3.NBT.2) |
| | Math Adventure Island (2–4) | Mixed questions | An island map with one zone per operation and word problems with a "what's the question asking?" step (2.OA.1, 3.OA.8) |
| | Treasure Hunt Calculator (2–4) | Solve to dig | Grid coordinates and estimation: estimate first, then calculate, then check whether the answer is reasonable (3.NBT, 3.OA.8) |
| | Math Jeopardy Junior (2–5) | Quiz board | A 3D game show with categories by strand and a "show your strategy" bonus round (mixed) |
| **M5 Geometry (K–4)** | Shape Sorting Arcade (K–2) | Sort shapes | 3D shapes on a conveyor: sort by sides, corners, and flat vs solid shapes (K.G, 1.G.1, 2.G.1) |
| | Geometry Builder Challenge (2–4) | Build with shapes | Build blueprints from shapes, then perimeter and area on a grid; right angles and quadrilaterals (3.MD.7, 3.MD.8, 3.G.1) |
| **M6 Fractions (2–4)** | Pizza Fraction Frenzy (2–4) | Pizza fractions | Built as **Forum Fraction Feast** in the Ancient Kingdoms world (Roman forum): equal shares, unit fractions, fractions on a number line (2.G.3, 3.NF.1, 3.NF.2) |
| | Fraction Pizza Party (activity, 2–4) | Slice and compare | Compare and find equivalent fractions with the "bigger denominator, smaller piece" misconception (3.NF.3, 4.NF.1, 4.NF.2) |
| **M7 Multiplication and equations (3–5)** | Multiplication Space Quest (3–5) | Times tables | Arrays and equal groups as a space fleet, then strategies (doubles, ×9 patterns) (3.OA.1, 3.OA.7) |
| | Multiplication Bingo Bonanza (3–5) | Bingo | Bingo with the inverse: division facts and missing factors (3.OA.4, 3.OA.6) |
| | Multiplication Tables Adventure (activity, 3–5) | Step through tables | Structured practice with the mastery model choosing the facts that need work; a fact-family map (3.OA.7) |
| | Equation Balance Scale (3–5) | Balance a scale | A 3D balance with weights: the equals sign as "same as", missing numbers, then two-step (1.OA.7, 3.OA.4, 4.OA.3) |

#### M1 Counting Carnival: COMPLETED ✅ (owner approved and merged 2026-10-02 in PR #208)

Counting Carnival and Number Monster Feeding are now one game, **Counting Carnival** (K–2), slug `counting-carnival`. The old `/games/number-monster-feeding` link redirects to it (`next.config.js`), and the ebook *Jaylen and the Frozen Numbers* now lists it as a companion game in place of Number Monster Feeding.

**How it plays.** The player makes a "carnival kid" and walks around a fairground (arrow keys, WASD, tap-to-walk or the touch pad). Ringmaster Rosa runs the carnival; Munch, a purple snack monster from the old game, runs one booth. Each booth has three levels. The game moves a player up after two clean answers and back down after two misses.

| Booth (host) | Level 1 | Level 2 | Level 3 |
|---|---|---|---|
| Duck Pond (Rosa) | Count 2–5 ducks in a row; tapping a duck says its number | 6–10 scattered ducks; the number tags fade | 11–20: a full row of ten plus more; count on from 10 |
| Ring Toss (Rosa) | How many rings on a ten-frame (1–5) | Quick look: the frame is covered after 2 seconds (6–10) | How many more rings make 10 |
| Munch's Snack Stand (Munch) | Which plate has more or fewer, with a trap: big cookies that look like more | 1 more or 1 less within 20 | 10 more or 10 less |
| Prize Counter (Rosa) | Count strips of ten | Tens and ones | Build a price (21–120) with strips and single tickets, then pay |

- **Mistakes get a reason.** Each wrong answer is matched to a likely mistake (skipped one, counted one twice, said the count instead of how many more, swapped the digits, picked the bigger cookies, and others), and the game explains it in one sentence. Wrong answers are crossed out so the next try is a real choice.
- **Hint ladder** (H or the Hint button): 1 = a tip, 2 = a picture helper (numbers on the rings, a counting line, the row of ten boxed), 3 = the answer is outlined. A second miss gives a hint automatically.
- **Stars and tickets:** a star only for a first-try answer with no picture hint; tickets for every answer. Five stars light a booth after a short question about the idea (for example "Pip said five last. How many ducks?"). Each lit booth brings evening closer. All four bring night, glowing booths and a finale.
- **Tickets buy balloons** from Rosa (just for fun) and the player carries one around.
- **Read-aloud is on by default** (it's a K–2 game): questions, feedback, hints and the numbers as ducks are tapped. It uses only voices on the device; nothing is sent online. It can be turned off in Settings.
- **Grown-ups report**: what each booth teaches, standards (K.CC.4–7, K.OA.3–4, 1.NBT.1–3, 1.NBT.5), progress per booth and the most common mistake.

**Kit additions (reused by later games):** walking with collision and A* paths (`kit/world/walk.ts`), keyboard actions (`kit/systems/input.ts`), an on-screen touch pad (`kit/ui/touch.ts`), read-aloud (`kit/systems/speech.ts`, with a Settings row), and `stackTop()` for modal keyboard handling.

**Checks:** 7 unit tests for the question generator (every level, every booth, answers always among the choices, the cookie trap appears), 28 browser checks (`scripts/e2e-counting-carnival.mjs`: a full game from the title screen to the finale, plus saving, the grown-ups report and the phone layout), about 41 fps with software rendering. Site checks: type-check, lint (0 errors), `npm test`, `npm run build` with no env vars.

**Self-score**

| Category | First build | After fixes |
|---|---|---|
| Gameplay and fun (2.5) | 1.7 | 2.0 |
| Learning quality (2.0) | 1.7 | 1.9 |
| Visual and audio polish (1.5) | 1.0 | 1.3 |
| Usability and accessibility (1.5) | 1.0 | 1.4 |
| Technical reliability (1.5) | 1.0 | 1.4 |
| Completeness (1.0) | 0.8 | 0.9 |
| **Total** | **7.2** | **8.9** |

Problems found in the first build, all fixed:

- the player started hidden under the entrance arch
- keyboard shortcuts stopped working after a wrong answer (focus fell off the panel)
- the rings looked like bug faces; they now sit around the peg
- every button looked crossed out after a right answer
- the "fewer cookies" trap gave the wrong explanation
- the duck sparkle hint was too faint to see
- walking up to Munch could stop one step short without opening his booth
- the night finale looked grey; finished booths now glow

Known issues (none blocking):

| # | Issue | Severity |
|---|---|---|
| 1 | The booths are mostly "pick the number" with a picture; a later polish pass could add more hands-on moves (dragging rings or cookies) | Low |
| 2 | On a laptop the camera follows the player, so the Ferris wheel and big top show only near the top of the fair | Low |
| 3 | The old `number-monster-feeding.html` and `counting-carnival.html` files stay until Phase 4 (the World demo and the hidden account features still use them) | Low |

#### M2 Math Dash: Library Rush: COMPLETED ✅ (owner tested, approved and merged 2026-10-03 in PR #209)

**Owner request (2026-10-02):** turn Math Dash into a game like Vampire Survivors. You are a student working in the library who collects and sorts books while avoiding other students, who drain you when you run into them. Power-ups work like the ones in Vampire Survivors but are library-themed. It must still use Three.js; the style may change a little.

**Owner decisions (2026-10-02):**

- Same pixel art, with more action: a closer camera, lamp lighting, particles and screen shake
- Books are sorted by number range: carry each book to the shelf whose range fits
- The "other students" are friendly, chatty students. Bumping into one drains Focus. Power-ups calm them; there is no fighting.
- Runs are endless: play until Focus runs out and try to beat your best score

**Design (slug stays `math-dash`; title "Math Dash: Library Rush", grades 1–3):**

- **Moving:** walk anywhere in a big library that scrolls with you (arrow keys, WASD, or drag anywhere on a touch screen). Books appear on the floor, carts and tables. Walking over a book picks it up, up to what your cart can hold.
- **Sorting (the math):** the book in your hands shows its call number above your head and on the HUD. Walk into a shelf to shelve it:
  - Right shelf: points, a combo, and the Sorting meter fills.
  - Wrong shelf: the book bounces back with a one-line reason (for example, "247 has 2 hundreds, so it goes on 200–299"). Q or the Swap button changes which book is in your hands.
  - Two misses on the same book make the right shelf sign glow.
- **Stages grow during a run:**
  - Picture Books: 0–59, one shelf per ten
  - Chapter Books: 100–599, one shelf per hundred
  - Reference: 0–999 with shelves such as "< 250", "250 to 399", "> 399" (comparing three-digit numbers and the < > symbols)
  - Each stage moves on after 12 right answers. A run starts at the highest stage you have mastered.
- **Focus:** this is your health bar. A bump costs Focus, gives a short break with no bumps, and the student says something chatty. When Focus runs out, the shift is over and the game shows a summary (books shelved, best combo, score, best score, the mistake to practice).
- **Students:** they get more numerous and faster as the run goes on:
  - chatty walkers who drift toward you
  - runners who cross the room in a straight line
  - friend groups
  - Calmed students sit down at a table and read, so the room fills with readers.
- **Power-ups:** a full Sorting meter lets you pick 1 of 3. Each has 5 levels.
  - **Shush Bell** (you start with it): a calming wave around you every few seconds
  - **Paper Notes:** a note flies to the nearest student and calms them
  - **Story Rug:** students near you slow down to listen
  - **Bookmark Magnet:** picks up books from farther away
  - **Book Cart:** carry more books
  - **Sneakers:** move faster
  - **Reading Glasses:** book labels show hundreds, tens and ones in color
  - **Cocoa Break:** Focus comes back slowly
  - **Library Card:** blocks one bump now and then
- **Host:** Librarian Mx. Okafor gives a 20-second calm start with a short tutorial on the first run.
- **Learning model:** one skill per stage. Each book's first shelving attempt is recorded. Mistakes that are diagnosed:
  - reading the last digit
  - the middle digit
  - reading a 2-digit number as hundreds
  - the next shelf over, or a range boundary
  - flipping < and >
- **Standards:** 1.NBT.2, 1.NBT.3, 2.NBT.1, 2.NBT.4.

**Build notes (2026-10-02):**

- **Code:** `games-src/adventures/src/games/math-dash/`:
  - `problems.ts`: shelves, book numbers, mistake diagnosis
  - `powers.ts`: power-up levels to numbers
  - `world.ts`: the library and everything that moves
  - `game.ts`: rules, HUD, level-ups, the end-of-shift summary
  - `content.ts`: all the words
- **Kit additions:**
  - a camera zoom option
  - `<`, `>` and `s` in the pixel font
  - repeated toasts no longer stack
- **Site:**
  - the listing points to `/games/play/math-dash/index.html` (same slug, so old links still work)
  - new card picture
  - the old `public/games/math-dash.html` stays until Phase 4 (the World demo still uses it)
- **Checks:**
  - 12 unit tests: every book has exactly one shelf, the traps appear, the mistakes are diagnosed, the power-up rules hold
  - 34 browser checks (`scripts/e2e-math-dash.mjs`): a full shift from the title screen, a wrong and a right shelf, the hint arrow, a level-up, the stage change, students and bumps, the Shush Bell, pause, the grown-ups page, the end of the shift, saving, and the phone joystick and layout
  - about 46 fps with 36 students on screen (software rendering)

**Self-score**

| Category | First build | After fixes |
|---|---|---|
| Gameplay and fun (2.5) | 1.7 | 2.1 |
| Learning quality (2.0) | 1.6 | 1.8 |
| Visual and audio polish (1.5) | 0.9 | 1.3 |
| Usability and accessibility (1.5) | 0.9 | 1.3 |
| Technical reliability (1.5) | 1.0 | 1.4 |
| Completeness (1.0) | 0.9 | 0.95 |
| **Total** | **7.0** | **8.85** |

Problems found in the first build, all fixed:

- the shelf signs were blank
- the camera was too close to plan a route
- the front-row bookcases hid the player and the readers behind them
- "30–39" and "250 to 399" could not be drawn in the pixel font
- "500s" looked like "5005"
- holding a key after a wrong shelf counted two misses
- the front-row shelves could be "touched" from behind
- the glowing hint sign could be off screen (an arrow now points to it)
- the same tip stacked three times
- books appeared behind the librarian's desk
- on phones, the stage banner and the tips covered the top of the screen

Known issues (none blocking):

| # | Issue | Severity |
|---|---|---|
| 1 | When a right book is shelved, any next books in hand that belong on the same shelf are shelved too (and count as right). This keeps the game fast but gives a little less practice per book | Low |
| 2 | Students walk straight at you and can bunch up behind tables. That is fine for a survivors game, but they could path around furniture | Low |
| 3 | Tips appear as text at the top during action. Read-aloud is off by default for this grade band (it can be turned on in Settings) | Low |
| 4 | Frame rate measured with software rendering only; check on a real device | Low |

#### M3 Money and time: COMPLETED ✅ (owner tested, approved and merged 2026-10-03 in PR #210)

**Owner decisions (2026-10-03):**

- **Money Market:** the player earns coins by getting the money math right and spends them to upgrade what the stand serves: food, drinks and condiments. The more math they get right, the more coins they have for upgrades.
- **Time Attack Clock:** build the proposed design (a town clock tower that keeps the town on schedule). The owner will test it and suggest changes.

**Money Market Madness (slug `money-market-madness`, grades 1–4; Cafeteria Cashier merged in, and its old link redirects):**

- **Running the stand:**
  - Each market day has a line of customers.
  - Each customer orders from your menu. You take their money, and at higher levels you make change.
  - A customer's patience only runs down while they wait in line, never while you are serving them.
- **The math, by level (one learner skill, 4 tiers):**
  1. Count the coins a customer hands over (pennies, nickels, dimes; up to 50¢).
  2. Count coins with quarters up to $1, and answer "Is it enough?" for the price.
  3. The customer pays with a $1 bill: make change by tapping coins into the change tray (counting up).
  4. Two items: add the total, then make change from $5 with bills and coins.
- **Mistakes that are diagnosed:**
  - counting coins instead of their value
  - a nickel/dime mix-up (the bigger coin is worth less)
  - a quarter counted as 20¢
  - giving the price instead of the change
  - change off by 10¢ or by $1
- **Earning and upgrades:**
  - Every sale's money goes into the till, with a tip for a first-try answer.
  - Between days you spend it in the upgrade shop:
    - **Food** (popcorn, then pretzels, hot dogs, tacos, pizza)
    - **Drinks** (water, then lemonade, fruit punch, smoothies, hot cocoa)
    - **Condiments and toppings** (salt, ketchup, mustard, cheese, sprinkles), which customers can add to orders
    - **Stall looks** (awning, lights, sign, plants)
  - New items bring more customers and bigger tips, and the stand looks fancier. Prices on the menu follow the learner's level, so the math stays at the right grade.
- **Standards:** 1.MD (counting coins), 2.MD.8, 3.OA.8 (two-step), 4.MD.2 (money with decimals).

**Money Market as built:** Chef Amara hands the player the stand. A market day has 6 to 14 customers (more with upgrades). Each one orders from the menu, and the till panel walks through the steps for the player's level. Money and tips go in the till, and between days the upgrade shop sells 19 upgrades on four lines:

| Line | Items, in order |
|---|---|
| Food | popcorn (free), pretzels, hot dogs, tacos, pizza |
| Drinks | water (free), lemonade, fruit punch, smoothies, hot cocoa |
| Toppings | salt, ketchup, mustard, cheese, sprinkles |
| Stall | awning, sign, flower pots, string lights |

Every purchase shows on the stand, and the shop shows the subtraction ("$25.00 − $1.50 = $23.50 left"). Hints: a tip, then coin values and running totals (or the count-up path for change), then the answer filled in. Code: `games-src/adventures/src/games/money-market-madness/`. Self-score 8.9/10 (11 unit tests, 20 browser checks).

**Time Attack Clock (slug `time-attack-clock`, grades 1–3), as built:**

- **The story:** the town clock tower has stopped. Mr. Tock the clockmaker asks the player (a "time keeper") to help three people in the square. Each job finished with 5 stars brings back one part of the tower, and the day moves toward evening:

  | Place (person) | Skill | Level 1 | Level 2 | Level 3 | Fixes |
  |---|---|---|---|---|---|
  | School Bell (Ms. Rivera) | Read a clock | hours and half hours | five-minute steps, "quarter past/to" | to the minute | the hands |
  | Bus Stop (Driver Dee) | Set a clock by dragging the hands | hours and half hours | five-minute steps | to the minute | the bell |
  | Bakery (Baker Bo) | How long? (elapsed time) | whole hours | minutes inside one hour | across the hour (2:50 to 3:15) | the lights |

- **The clock:** pixel art with a short navy hour hand and a long red minute hand. Dragging the minute hand moves the hour hand too, like a real clock, so going past 12 changes the hour. Arrow buttons and arrow keys do the same.
- **Mistakes that are diagnosed:** hands swapped; the hour hand read as the next hour (2:45 as 3:45); the number the minute hand points to read as minutes (on the 4 = 4 minutes); counting backwards; "past" and "to" mixed up; "quarter to 2" for 2:45; subtracting times like ordinary numbers (3:15 − 2:50 = 65); 2:75; keeping the old hour.
- **Hints:** a tip, then a picture helper (the hour shaded yellow, the minutes counted by fives round the clock, or the count-on jumps), then the answer (or green "ghost" hands to copy).
- **Time Attack:** Mr. Tock's 60-second round of reading clocks near the player's level, with a best score and bronze, silver and gold medals. It is the only timer in the game.
- **Finale:** all three parts back, Mr. Tock rings the bell, and the town lights up for the evening.
- **Standards:** 1.MD.3, 2.MD.7, 3.MD.1.
- Code: `games-src/adventures/src/games/time-attack-clock/`. Self-score 9.0/10 (11 unit tests, 37 browser checks).

#### M4 Addition, subtraction and mixed operations: COMPLETED ✅

**Owner decisions (2026-10-03):**

- The plans for both M4 games are approved. The owner especially likes Math Adventure Island (Treasure Hunt Calculator and Math Jeopardy Junior merged in).
- **Math Race Rally should feel like a real racing game:**
  - You steer the car all the time and it never stops moving.
  - Questions appear, and you race toward the answer on the track.
  - A right answer speeds you up; a wrong one slows you down.
  - You race a CPU car.
- **Math Memory Match is the pit stop at the end of every race.** Correct matches earn cosmetic upgrades for the car (paint color, style, type of car and more).
- **View:** behind the car (classic arcade racer), picked over a top-down track.
- The games are built one at a time: Math Race Rally first, then Math Adventure Island.

**Math Race Rally (slug `math-race-rally`, grades 1–5; Math Memory Match merged in, and its old link redirects):**

- **The race:**
  - A pixel-art road seen from behind the car, with curves and hills, drawn with Three.js at low resolution and scaled up into crisp pixels.
  - The car always drives forward. The player steers left and right with the arrow keys, A/D, or on-screen buttons. Number keys 1–3 (or tapping an answer) steer to that lane for players who find steering hard.
- **The questions:**
  - Each question appears at the top with three answer gates ahead, one per lane. Driving through the right gate gives a boost and raises the speed level; the wrong gate slows the car one level, never to a stop.
  - The gates are placed far enough ahead to give real thinking time at any speed.
  - After two misses in a row, the next question shows a strategy hint.
- **The rival:**
  - A CPU car drives the same road at a steady pace.
  - Getting most answers right is how you pass it.
  - Winning races unlocks new tracks: Sunny Hills, Desert Canyon, Seaside and Neon City at night.
- **The math, by level (one learner skill, five tiers):**
  1. Add and subtract within 10.
  2. Within 20, with make-a-ten and doubles.
  3. Two-digit and one-digit numbers, and adding or subtracting tens.
  4. Two-digit numbers with regrouping.
  5. Three-digit numbers.
- **Mistakes that are diagnosed:**
  - counting on from the first number (off by one)
  - forgetting to regroup
  - taking the smaller digit from the bigger (52 − 27 = 35)
  - adding instead of subtracting
  - mixing up tens and ones
- **After the finish:**
  - A results card with your place and your answers.
  - A review of missed questions, each with the strategy that solves it.
- **The pit stop (Math Memory Match):**
  - Flip cards to match each fact with its answer. The facts come from the race, with missed ones first.
  - Each match earns bolts. The garage spends bolts on cosmetics:
    - paint colors
    - stripes and decals
    - wheels
    - spoilers
    - car types (kart, roadster, pickup truck, bubble car, rocket)
- **Standards:** 1.OA.6, 2.OA.2, 2.NBT.5, 2.NBT.7, 3.NBT.2.
- **Status: COMPLETED ✅** (owner tested, approved and merged 2026-10-03 in PR #211). Code: `games-src/adventures/src/games/math-race-rally/`. Self-score 9.0/10 (15 unit tests, 29 browser checks).
- **Owner feedback (2026-10-03):** "This actually plays really well." One change: after you pass Dash, a couple of wrong answers should let Dash pass you again.
  - **Done:** Dash now follows your momentum. It goes up 1 for each right answer and down 2 for each wrong one, and stays between −3 and +3.
  - After a run of right answers he sits well behind. One miss lets him close right in, two misses in a row and he passes, and a few right answers in a row put you back in front.
  - A message says when Dash passes you.
  - Races now stay close to the finish: 5–6 right answers out of 10 loses, and 8 or more wins.

**Math Adventure Island (slug `math-adventure-island`, grades 2–5; Treasure Hunt Calculator and Math Jeopardy Junior merged in, and their old links redirect). COMPLETED ✅ (owner tested, approved and merged 2026-10-05 in PR #212):**

- **The story:**
  - The player is an explorer on an island with Captain Zuri.
  - Four zones each have a helper with word problems for one operation.
  - The Treasure Hunt beach hides four map pieces.
  - The Quiz Show stage opens once all four zone torches are lit.
- **Word problems, in three steps:**
  1. **What is the question asking?** Pick the right restatement ("How many more shells does Mia have than Leo?").
  2. **Which operation?** Pick +, −, × or ÷. Some problems are built so the key word is a trap (they "got more" but you subtract to find what they started with).
  3. **Solve**, with wrong answers made from real mistakes.
  - The hints are a tip, then a picture model (a bar model or an array), then the answer.
  - A star needs every step right the first time. Five stars light the zone's torch.
- **The zones** (one learner skill each, three tiers):

  | Zone (helper) | Tier 1 | Tier 2 | Tier 3 |
  |---|---|---|---|
  | Shell Hut, + (Mo) | join within 100 | missing part: start + ? = end | three-digit, start unknown |
  | Fishing Boat, − (Ana) | take away within 100 | compare: how many more or fewer | bigger numbers, how many more needed |
  | Coconut Grove, × (Tavi) | equal groups of 2, 5 and 10 | arrays and facts to 10 × 10 | two-digit × one-digit, "times as many" |
  | Mango Stall, ÷ (Bao) | share equally (facts) | how many groups | remainders: how many boats (round up) or full bags (drop the rest) |

- **Treasure Hunt (Treasure Hunt Calculator):**
  - Each clue is estimate first, then calculate, then a reasonableness check ("Pip got 1,699. Is that reasonable?").
  - The clue then gives a grid square (B3, or (3, 4) at the top level). The player walks to that square on the beach grid and digs.
  - Four dig sites give four map pieces, which lead to the island's hidden treasure.
- **The Quiz Show finale (Math Jeopardy Junior):**
  - A board of 4 categories × 3 point values, against Pip the parrot. Pip scores on the questions you miss.
  - After a right answer on a 200- or 300-point tile comes a **"Show your strategy"** bonus: which strategy works for this problem?
  - Beating Pip wins the island trophy.
- **Standards:** 2.OA.1, 2.NBT.5, 2.NBT.7, 3.OA.3, 3.OA.8, 3.NBT.1, 3.NBT.2, 4.OA.2, 4.OA.3, 4.NBT.5, 5.G.1.
- **How it was built:**
  - The island is a walking world like Time Attack Clock: Captain Zuri in the middle, the four zones around her, Pip the parrot on a perch by the beach grid, and the Quiz Show stage at the top with a tiki torch for each zone.
  - The beach grid has letters A–E along the bottom (with 1–5 under them for the (across, up) clues) and 1–4 up the side. The player walks onto a square and presses Dig; a wrong square says why (swapped across and up, or just the wrong square).
  - Digging all four map pieces shows the pirate's chest next to Pip, with the golden coconut inside. Pip offers new hunts afterwards for practice.
  - The Quiz Show gives one try per question. A wrong answer gives Pip the points and shows the explanation. Winning the first time plays the finale: night falls and the torches blaze. Rematches are always open.
  - The picture hints: a bar model for joining, missing parts and comparing; equal groups or an array of dots for multiplying; sharing boxes (with a "left over?" box) for dividing. When a problem is solved, the "?" in the picture fills in with the answer.
- **Status: COMPLETED ✅** (merged 2026-10-05 in PR #212). Code: `games-src/adventures/src/games/math-adventure-island/`. 12 unit tests, 49 browser checks (`scripts/e2e-math-adventure-island.mjs` plays a new game through all four torches, a whole treasure hunt with a wrong dig, and a winning Quiz Show to the finale).
- **Score (Seeds of Genius rubric): 9.0/10.**

  | Category | Score | Evidence |
  |---|---|---|
  | Gameplay and feel (2.5) | 2.15 | Three different kinds of play (helping islanders, a treasure hunt where you walk to the square and dig, a game show against a cheeky parrot), and the torches and map pieces show progress on screen. Nothing is timed. |
  | Learning accuracy and clarity (2.0) | 1.9 | Every word problem is split into "what is it asking", "which operation", "solve", so a slip shows where it happened. Key-word traps, regrouping, remainders and place value each get their own sentence. |
  | Visual and audio polish (1.5) | 1.3 | Pixel-art island with a hut, boat, grove, mango stall, game-show stage with curtains, lit tiki torches and Pip in two frames; three songs. The finale is a night scene, not an animation. |
  | Usability and accessibility (1.5) | 1.35 | Number keys, H for hints, read-aloud on every line, tap to walk, all four operation buttons in one row on a phone, 0 sideways scrolling at 390 px. |
  | Technical reliability (1.5) | 1.35 | 12 unit tests (every zone and tier for 300 seeds), 49 browser checks, no console errors, nothing loaded from the internet. |
  | Completeness (1.0) | 0.95 | Own characters (Captain Zuri, Mo, Ana, Tavi, Bao, Pip), grown-ups page with standards and a progress table, save and continue, old links redirect. |

#### M5 Geometry: COMPLETED ✅ (owner-approved and merged: half 1 in PR #213, half 2 in PR #214, 2026-10-06)

**Owner decisions (2026-10-05):** a walking world (A); the building yard and clubhouse setting; built in two halves (first the yard, the Shape Sorting Arcade and the Block Shop for a quick look, then the Blueprint Workshop, the Garden Yard and The Big Build); the Garden Yard's top level includes grade 4 (4.MD.3). Working title "Shape Town Builders" (the owner can rename it).

**Shape Town Builders (slug `geometry-builder-challenge`, grades K–4; Shape Sorting Arcade merged in, and its old link redirects)**

> Source: the old site games `public/games/shape-sorting-arcade.html` (K–2) and `public/games/geometry-builder-challenge.html` (2–4).
> Merge (from the merge map in section 4): **geometry-builder-challenge** survives; `/games/shape-sorting-arcade` redirects to it. Shape Sorting Arcade lives on as the arcade machine inside the game. The working title "Shape Town Builders" is a suggestion; the owner picks the final name (see Choices).

##### What the originals do

- **Shape Sorting Arcade teaches:** naming 2D shapes and counting their sides (K.G.2, 1.G.1). One screen, endless random questions of two kinds: "What shape is this?" (4 name bins) and "How many sides?" (4 number bins). Score, streak, and a "Level" that goes up every 100 points but changes nothing.
- **Geometry Builder Challenge teaches (in intent):** composing pictures from shapes. Five fixed challenges (house: 1 triangle roof, robot: 2 squares for the body, car: 4 circle wheels, castle: 4 rectangle towers, tree: 3 circle leaves), each answered by typing a number.
- **Keeps (the learning content):**
  - the five shapes and the two question types from Shape Sorting Arcade (name it, count its sides) as level 1–2 of the sorting station
  - the "drop the shape in the right bin" action, now on a conveyor in an arcade machine
  - score, streak and a reason to beat your best, as the arcade machine's high score
  - the five blueprints (house, robot, car, castle, tree) and their shape counts, as the first blueprints in the workshop
- **Missing against the standard (checked 2026-10-05):**
  - **Geometry Builder Challenge shows no picture.** "How many circles for leaves?" can only be guessed (the answer is 3, but nothing on screen says so). Every question needs a drawn blueprint.
  - Shape Sorting Arcade draws only regular shapes pointing up, all the same size. There are no circles, rectangles, irregular or turned shapes, so the classic mistakes ("a turned square is a diamond", "a skinny triangle isn't a triangle") are never tested. (Its square is always drawn standing on a corner, so a child who calls it a "diamond" is marked wrong with no explanation of why it is still a square.)
  - Wrong "how many sides" choices are random numbers from 3 to 10 (for a triangle: 3, 6, 4, 7), not real mistakes. Feedback is "Wrong! Correct: pentagon".
  - Neither game ends (the Game Over screen is never reached), and neither covers the top of the K–4 band: no 3D shapes, composing, area or perimeter.
  - No levels that adapt, hints, debrief, grown-ups page, saves, sound, keyboard shortcuts or read-aloud. Emoji are the art (9 and 8 emoji); the bins are 📦 emoji.
  - Good: no console errors, no network requests, no sideways scrolling at 390 px.

##### The game

- **Setting:** Shape Town, a sunny building yard where the town is putting up a new clubhouse, with an arcade, a block shop, a carpenter's workshop and a garden yard around the empty building site.
- **Characters:**
  - **Host: Master Builder Odette**, the town's chief builder: older, dark brown skin, grey locs under a yellow hard hat, orange safety vest, a rolled-up blueprint under one arm. She explains the clubhouse, hands out jobs and cuts the ribbon at the end.
  - **Kofi** runs the Shape Sorting Arcade (teen, red cap, arcade-token apron).
  - **Lupe** runs the Block Shop of solid shapes (young woman, curly black hair, green apron).
  - **Mr. Haruto** runs the Blueprint Workshop (older man, glasses, grey beard, tool belt).
  - **Priya** runs the Garden Yard, where fences and tiles are measured (sun hat, measuring tape, overalls).
  - **Chip the beaver**, the cheeky sidekick, "helps" by chewing blocks into the wrong shapes and offering wrong ideas the player corrects ("That one's turned, so it's a diamond, not a square!"). Chip is the rival in the arcade's Rush mode. Own 48×48 portrait.
  - The story text uses names, not "he" or "she".
- **How it plays:**
  - The player walks the yard (arrow keys, WASD, tap to walk). A sign over a person marks a job. Talking opens that station's panel of challenges.
  - Each station has 3 levels picked by the learner model. Five stars at a station delivers a part of the clubhouse, which appears on the building site in the middle: walls (Kofi), pillars and blocks (Lupe), roof and windows (Mr. Haruto), garden and fence (Priya).
  - **The arcade machine (Shape Sorting Arcade):** shapes ride a conveyor towards bins with labels ("3 sides", "4 sides", "curved"). The player sends each shape to a bin with 1–3, the arrow keys or a tap. In the normal mode the belt waits for you. An optional 60-second **Rush** mode against Chip keeps a best score (nothing on the main path is timed).
  - **Finale, "The Big Build":** when all four parts are in, Odette lays out the final blueprint. The player fits the last pieces: each piece is one mixed challenge from the four stations at the player's current level. Then the clubhouse opens at sunset: lanterns light up, the townsfolk gather, Odette cuts the ribbon and the finale song plays.
  - **Replay:** Arcade Rush best score, new blueprints in the workshop, new garden plans from Priya, and cosmetic hard hat and vest colors earned from stars.
- **Modeled on:** `time-attack-clock` (a walking world where each job delivers a part of one big building, then a finale at the tower), with the station panels and multi-step `StepDef` from `math-adventure-island` and the 60-second challenge mode from Time Attack. The conveyor is a small new scene inside the arcade panel.

##### Learning design

| Station (helper) | Skill | Level 1 | Level 2 | Level 3 | Standards |
|---|---|---|---|---|---|
| Shape Sorting Arcade (Kofi) | 2D shapes and their attributes | Name triangle, square, rectangle, circle, hexagon, drawn in **different sizes, colors and turns**, plus skinny and upside-down triangles | Count sides and corners, including irregular pentagons and hexagons and the original's octagon. "Is it a shape?" sorts with a gap or a curved side | Sort by rules: "4 sides" vs "4 equal sides" vs "4 square corners"; a square belongs in the rectangle bin too; spot the odd one out | K.G.2, K.G.4, 1.G.1, 2.G.1, 3.G.1 |
| Block Shop (Lupe) | 3D solid shapes | Flat or solid? Name cube, sphere, cone, cylinder, box (rectangular prism) | Roll, stack or slide? Match everyday things (a can, a ball, an ice cream cone, a dice) | Faces: how many flat faces, and which flat shape is each face (a cube's faces are squares; a cylinder's are circles), counting the faces you can't see | K.G.1, K.G.2, K.G.3, K.G.4, 1.G.2 |
| Blueprint Workshop (Mr. Haruto) | Composing and partitioning | Count the shapes in a drawn blueprint (the original five: house, robot, car with all 4 wheels shown, castle, tree, plus new ones) | Compose: which pieces fill the outline (2 triangles make a square, 3 triangles make a trapezoid, 6 triangles make a hexagon) | Partition a rectangle into rows and columns of same-size squares and count them | K.G.6, 1.G.2, 2.G.1, 2.G.2 |
| Garden Yard (Priya) | Area and perimeter on a grid | Area by counting unit squares; perimeter by counting the fence pieces around a garden on a grid | Area of a rectangle as rows × columns; perimeter of a rectangle with labeled sides | L-shaped gardens split into two rectangles (area), a missing side length, and "same area, different fence" (3 × 4 and 2 × 6 both make 12, but the fences are 14 and 16) | 3.MD.5, 3.MD.6, 3.MD.7, 3.MD.8, 4.MD.3 |

(Level 3 of the arcade is the top of grade 2 and the start of 3.G.1: no parallel-sides wording, only sides, equal sides and square corners.)

- **Mistakes the wrong answers come from** (each wrong choice carries one tag, and each tag has a sentence in `content.ts`):
  1. **turned-not-same**: a square on its corner is called a "diamond", not a square. "Turning a shape doesn't change it. Count: still 4 equal sides and 4 square corners."
  2. **only-the-usual-one**: a skinny or upside-down triangle is "not a triangle". "Any closed shape with 3 straight sides is a triangle, even a skinny one."
  3. **size-or-color**: a big shape is picked as a different shape from a small one. "Size and color don't change a shape's name."
  4. **sides-vs-corners**: counts corners when asked for sides, or the other way (they differ for open shapes and for a circle, which has no corners). "Sides are the straight edges. Corners are where two sides meet."
  5. **count-slip**: one side counted twice or skipped (the answer is one off). "Start at the dot and touch each side once."
  6. **open-or-curved**: a shape with a gap or a curved side sorted as a triangle or square. "A triangle needs its sides closed up and straight."
  7. **square-not-rectangle**: "a square can't be a rectangle". "A rectangle needs 4 square corners. A square has them too!"
  8. **flat-name-for-solid**: a cube called a "square", a sphere a "circle". "Square is flat. This one is solid, so it's a cube."
  9. **visible-faces-only**: counts the 3 faces you can see on a cube. "Some faces hide at the back and bottom."
  10. **roll-stack**: thinks a cone can't roll, or a sphere can stack.
  11. **missed-hidden-or-double**: in a blueprint, counts the same piece twice or misses the back wheels.
  12. **pieces-make-bigger**: thinks two triangles that make a square make a bigger square.
  13. **area-perimeter-swap**: gives the area when asked for the fence, or the other way.
  14. **perimeter-counts-squares**: counts the squares along the edge (corners twice or missed) instead of the edges.
  15. **two-sides-only**: adds length + width once (7 instead of 14).
  16. **add-for-area**: adds the sides for area (3 + 4 = 7 instead of 12).
  17. **missing-side / overlap-double**: in an L-shape, forgets an unlabeled side, or counts the overlap twice.
- **Steps** (multi-step, Garden Yard level 3 only): which rectangles make the L? → area of each part → add them. A star needs all three right first time.
- **Hint ladder** (H or the Hint button; a second miss opens the next rung):
  - nudge: "Count the corners. Does turning it change them?" · "Is the fence around the garden, or the ground inside it?"
  - picture: the shape's corners light up one by one with numbers; a cube unfolds into its net of 6 squares; the blueprint pieces are outlined in color; the garden's fence pieces are numbered around the edge, or the rows are shaded one at a time (the last count is left to the child)
  - answer: the right choice is outlined with its explanation
- **Debriefs** (`talk.ask`, one per station, recorded as `<skill>-talk`):
  - Kofi: "Chip turned this square on its corner. Is it still a square?" → yes, the sides and corners didn't change / no, it's a diamond now (turned-not-same) / only if it's big (size-or-color)
  - Lupe: "Why can a cylinder roll AND stack?" → it has a curved side and flat faces / it's light / it's round all over (roll-stack)
  - Mr. Haruto: "Two triangles made this square. Is the square bigger than the two triangles together?" → no, same space / yes (pieces-make-bigger) / depends on the color
  - Priya: "Two gardens both cover 12 squares. Do they need the same fence?" → not always (3 × 4 needs 14, 2 × 6 needs 16) / yes, same area means same fence (area-perimeter-swap) / the bigger number always needs less
- **Progress and finale:** 5 stars per station (a star is a clean first try with at most the first hint), plus level 2 or 12 questions played, unlocks that station's clubhouse part, shown on the building site and in the top-left HUD. All four parts open The Big Build. The arcade, new blueprints and garden plans stay open afterwards.
- **Where to start:** all four stations are open from the start. The job list suggests a path by grade (K–1: Kofi and Lupe, 2: Mr. Haruto, 3–4: Priya), and each station's level adapts, so a kindergartner and a fourth grader both finish.
- **Difficulty change from the originals:** from one question type at the bottom of K–2 (and five unanswerable questions for 2–4) to the full K–4 band: turned and irregular shapes, rule-based sorting and the square-is-a-rectangle idea, 3D solids and hidden faces, composing and partitioning, and area and perimeter up to L-shapes and "same area, different perimeter". Harder by structure (rules, steps, hidden parts), never by speed; only the optional Rush mode has a timer.

##### Choices for the owner

1. **The kind of game.**
   - **A. Walking world with an arcade inside (recommended):** the building yard with four stations and the clubhouse, as above. The conveyor arcade is one station plus an optional Rush mode. Fits the K–4 mix of skills best and gives the youngest players time to think.
   - **B. Arcade-first factory:** a Library Rush-style action game. The player runs around a toy factory catching shapes off conveyors and carrying them to the right bins while dodging Chip, with blueprint and garden rounds between stages. More action, but it suits the older half of the band better than kindergartners, and area and perimeter fit awkwardly into a run.
   - **C. Don't merge:** rebuild Shape Sorting Arcade on its own (K–2, arcade only) now, and Geometry Builder Challenge (2–4) as a separate game later. That changes the merge map (Math would end with 12 games instead of 11).
2. **The name.** "Shape Town Builders" (new), "Geometry Builder Challenge" (keep the old title), or "Shape Sorting Arcade" (the name you used). The address stays `/games/geometry-builder-challenge` either way, and `/games/shape-sorting-arcade` redirects.
3. **Top of the band.** Stop at grade 3 area and perimeter (3.MD.5–8), or also include 4.MD.3 (the area and perimeter formulas with bigger numbers) at level 3 of the Garden Yard, as planned above.

4. **Build in two halves?** It's a big game (four stations, K–4). Recommended: build the yard, the Shape Sorting Arcade and the Block Shop first (the K–2 half) for a quick look from you, then the Blueprint Workshop, the Garden Yard and The Big Build.
5. **Setting.** The building yard and clubhouse above, or a toy factory getting ready for a Toy Parade (Foreman Tess and Cubby the robot), with the same four stations.

##### Half 1 built (2026-10-05): the yard, the Shape Sorting Arcade and the Block Shop

- **The yard:** a walking world with the clubhouse on its site in the middle, scaffolding at first. Each finished job adds a part: walls from the arcade, pillars and steps from the block shop (the roof and the garden come in half 2). Odette in a hard hat, Kofi, Lupe, Mr. Haruto and Priya (the last two say their places open soon), and Chip the beaver (two frames, his own portrait).
- **Kofi's Shape Sorting Arcade:** each shape slides in on a moving conveyor belt; the player sends it to one of three bins (number keys, click or tap). Right: it drops into the bin. Wrong: it wobbles and the reason appears. Level 1 naming (squares on a corner, skinny and upside-down triangles, long rectangles, circles); level 2 counting sides and corners, and "is it a real triangle?" (gaps, curved sides, slanted corners); level 3 rule bins ("4 square corners": the square goes in too) and odd-one-out from three shapes. Hint 2 numbers every corner on the shape.
- **Lupe's Block Shop:** a block on her counter. Level 1 flat or solid and naming solids (a cube is not "a square"); level 2 roll, stack or both, and everyday things (a soup can is a cylinder); level 3 flat faces, including the hidden ones (dashed edges in hint 2), and the shape of a face (a cone's face is a circle, not a triangle).
- **Rush mode with Chip:** 60 seconds of quick naming and counting against Chip's steady score; best score saved, a gold hard hat for a win. The only timer in the game.
- **Tests:** 9 unit tests (every level over 400 seeds: one right bin, every wrong bin tagged with its mistake, a turned square is always a square, a square fits "4 square corners"); browser test `scripts/e2e-geometry-builder-challenge.mjs` 28/28 (title → Kofi by walking → wrong bin, hints, star rules → walls → pillars → a coming-soon helper → Chip → Rush → reload → grown-ups → phone layout); screenshot tour `scripts/stb-tour.mjs`.
- **Not yet:** the site still lists the old Geometry Builder Challenge; the new game replaces it (and Shape Sorting Arcade's link redirects) when half 2 ships. Try it at `/games/play/geometry-builder-challenge/index.html` on the PR's preview.
- Half 1 merged by the owner in PR #213 (2026-10-06). The owner is collecting full team QA feedback on all the remastered games and asked to carry on with half 2 meanwhile.

##### Half 2 built (2026-10-06): the Blueprint Workshop, the Garden Yard and The Big Build

- **Mr. Haruto's Blueprint Workshop** (blueprints on blue paper):
  - Level 1: count one kind of shape in a blueprint. The original five builds are kept (house, robot, car with all 4 wheels, castle with 4 rectangle towers, tree with 3 circle leaves) and three are new (rocket, train, flower). The car's two back wheels peek out from behind the body. The game never asks for rectangles when squares are in the picture, because a square is a rectangle too.
  - Level 2: how many pieces fill a shape (2 triangles make a square, 3 make a trapezoid, 6 make a hexagon, 2 trapezoids make a hexagon, 4 small triangles make a big one), with the piece drawn beside the shape at the same size.
  - Level 3: rows and columns of window panes, and a floor with only its first row and column of tiles drawn.
  - Wrong answers come from real mistakes: missing a hidden piece, counting one twice, counting every piece, counting a square door as a square, counting the big shape's corners, adding rows and columns, counting only the drawn tiles.
  - Hint 2 colors in and numbers the asked shapes (with dashed outlines for hidden ones), draws dashed lines where the pieces meet, or shades the rows.
- **Priya's Garden Yard** (garden plans):
  - Level 1: count the grass squares (area), or the fence pieces all the way round (perimeter), on a grid with a fence and posts.
  - Level 2: a garden with labelled sides. Multiply for area; add all four sides for the fence.
  - Level 3:
    - L-shaped gardens in three steps: which two rectangles, the area of the tall part, then the whole L. A star needs all three steps right.
    - Missing side lengths from the area or the fence (4.MD.3, sides up to 12).
    - "Same area, different fence": two gardens of 12 to 24 squares.
  - Wrong answers: area and perimeter swapped, edge squares counted instead of fence pieces, only two sides added, sides added for area, the notch left out, the overlap counted twice, and "same area means same fence".
  - Hint 2 numbers the squares or fence pieces, draws the grid inside, labels all four sides, or colors the two parts of the L.
- **The Big Build:** once all four parts are in, Odette offers the finale: four pieces of the final blueprint, one question from each job at the player's level (no stars, nothing timed). Then the sun sets, the four helpers and Odette gather in front of the clubhouse, bunting and lanterns appear and Odette cuts the ribbon (Chip "helped" by chewing it). After that the yard stays in the evening and every job stays open.
- **Debriefs:** Mr. Haruto ("Is the square bigger than the two triangles put together?") and Priya ("Two gardens both cover 12 squares. Same fence?").
- **Site:** listed as "Shape Town Builders" (grades K–4) at `/games/geometry-builder-challenge`, with a new card picture. `/games/shape-sorting-arcade` redirects there, and the old Shape Sorting Arcade listing is gone. The old HTML files stay until the Phase 4 cleanup.
- **Tests:**
  - 16 unit tests (7 new): blueprint counts match the drawing; every composition's pieces cover the shape exactly (checked by area); every level over 400 seeds has one right answer, and every wrong answer is tagged with its mistake; the L's answer equals the whole rectangle minus the notch; same-area pairs really have the same area and different fences.
  - Browser test `scripts/e2e-geometry-builder-challenge.mjs`: 46/46. It covers title → all four jobs (Mr. Haruto reached by walking, a three-step L-shaped garden) → Chip and Rush → The Big Build → the opening at sunset → reload → grown-ups (four jobs) → phone layout for all four panels.
- **Score: 9.1/10** (gameplay 2.2, learning 1.9, look and sound 1.25, ease of use 1.4, reliability 1.4, completeness 0.95). It loses points on: a lot of the play is answering in panels (but with four kinds of pictures and a finale), the evening tint is gentle, and the card picture shows the yard before building starts.

##### Checks it will ship with

Unit tests for every station, level and step over 300 random seeds (one correct choice, every wrong choice tagged, blueprint counts match the drawing, area and perimeter checked); a browser test playing title → all four stations → The Big Build → a Rush round; screenshots at 1280×720 and 390×844 reviewed by eye; a score against the rubric (8.5 to pass).

#### M6 Fractions: Forum Fraction Feast COMPLETED ✅ (owner approved and merged 2026-10-09 in PR #220)

The first game built in a new world (game worlds phase W2, `docs/GAME_WORLDS_PROPOSAL.md`). The owner placed M6 in **Ancient Kingdoms**, and approved the **Roman forum** setting from the kit (`src/kit/worlds/ancient-kingdoms/forum.ts`), so this game is set there: 24 pixels per tile, 16-bit characters, the forum's day and dusk light.

##### "Forum Fraction Feast" (slug `pizza-fraction-frenzy`, grades 2–4)

> Source: the old site game `public/games/pizza-fraction-frenzy.html`; merges the activity `public/lessons/fraction-pizza-party.html` (its link will redirect). The final name is an owner choice (below); the slug stays so the old link keeps working.

##### What the originals do

- **Pizza Fraction Frenzy (game, 2–4) teaches:** matching a fraction (1/2, 1/3, 2/3, 1/4, 3/4, 1/8, 3/8, 5/8, 7/8) to a pizza drawing, against a 60-second timer, for points.
- **Fraction Pizza Party (activity, 2–4) teaches:** naming the fraction eaten or left of a pizza cut into 3, 4, 6 or 8 slices (10 fixed word problems), plus a pizza you tap to eat slice by slice while the fraction counts down from 8/8.
- **Answers checked:** all 10 Fraction Pizza Party answers and all 9 Frenzy fractions are correct.
- **Kept:** the nine Frenzy fractions as the level 1–2 set, every Pizza Party word problem (eaten vs left, "three friends share", "the whole is 4/4"), the tap-to-eat demo (it becomes the opening with the goose), the serving loop and the 60-second race (it becomes the optional Frenzy mode).
- **Missing against the standard:**
  - Both games print the fraction under or on the picture, so a child can match symbols without reading the picture at all.
  - One level, no equal-shares, number line, comparing or equivalence work, although the merge map gives this game all of them.
  - Wrong answers are random fractions, with "Oops" or "The correct answer is…" as the only feedback.
  - No hints, debrief, grown-ups page, saves, pixel art or music; emoji throughout; the main game is timed.

##### The game

- **Setting:** a Roman forum on a festival day. The bakery has to feed the whole festival, and every job in the forum is about sharing fairly. The Romans really did this: loaves found at Pompeii are scored into eight equal wedges before baking (a fact for the grown-ups page, checked against museum sources when built).
- **Characters** (all new, all in the 16-bit style, varied skin tones and ages):
  - **Host: Baker Livia**, who runs the forum bakery (flour-dusted apron, headscarf). Explains the festival and opens and closes the game.
  - **Marcus the road surveyor** at the milestone road (Roman surveyors measured roads with a pole and markers).
  - **Cornelia** at the market stall (fruit, cheese, loaves).
  - **Tullia the mosaic maker** in the middle of the forum, laying tile strips.
  - **Anser the goose** (Latin for goose; Rome's geese were famous for honking the alarm). A cheeky sidekick who steals slices, which is where the "how much is left?" questions come from.
- **How it plays:** the player walks around the forum (arrow keys, WASD, tap-to-walk or the touch pad). A sign over a person marks a job. Talking opens a panel with a picture to read: a loaf to cut, a road to mark, two shares to compare, two tile strips to match. Each job has 3 levels that adapt to the player. Five stars at a job lights one of the forum's four bronze braziers. With all four lit, dusk falls and the **Festival Feast** finale starts: a line of customers, each with an order from one job at the player's level (nothing timed). Then the braziers blaze, everyone gathers at the bakery, and Anser steals the last slice.
- **Replay:** **Frenzy mode** (the original game's name and race): 60 seconds of quick orders for a personal best. Optional and kept separate, because the main path is never timed.
- **Modeled on:** `time-attack-clock` and `geometry-builder-challenge` (a walking world with jobs, a finale, the grown-ups page and saves), with the scene, characters and camera from the new world kit (`src/kit/worlds/`). This is the first game at 24 pixels per tile, so the walking, tap-to-walk and the "talk to this person" sign get adapted to the world kit's camera in this game.

##### Learning design

Each job covers its own part of the grade band, and the grown-ups page says which grades each job is for.

| Job (helper) | Skill | Level 1 | Level 2 | Level 3 | Standards |
|---|---|---|---|---|---|
| Bakery (Livia), grades 2–3 | Equal shares and naming fractions | Which loaf is cut fairly? Halves, thirds and fourths (equal vs unequal cuts) | Name the part: "Anser ate 2 of the 8 pieces. What fraction did Anser eat? What is left?" (the Pizza Party problems, plus 6ths) | The whole: "4/4 is how much loaf?"; build the whole from one piece ("this piece is 1/3; how many make a loaf?"); 1/b vs a/b | 2.G.3, 3.NF.1 |
| Milestone road (Marcus), grade 3 | Fractions on a number line | Put a marker at 1/2, 1/3 or 1/4 of the way to the next milestone | Put a/b (3/4, 5/8, 2/6) on the road; the road is cut into equal stretches | Past 1 (5/4, 3/2, 6/4) and the classic trap: count the stretches, not the posts | 3.NF.2 |
| Market stall (Cornelia), grades 3–4 | Comparing fractions | Same bottom number: 3/8 or 5/8 of a loaf? | Same top number: 1/4 or 1/8? ("bigger number, smaller piece") | Different tops and bottoms against 1/2 (3/8 vs 4/6), and "only fair if the wholes are the same size" | 3.NF.3d, 4.NF.2 |
| Mosaic (Tullia), grades 3–4 | Equivalent fractions | Match tile strips: 1/2 = 2/4, 1/3 = 2/6 | Find the missing number: 3/4 = ?/8; whole numbers as fractions (4/4 = 1, 3/1 = 3) | Make equivalents by multiplying top and bottom (2/3 = 8/12), and spot the false one | 3.NF.3a–c, 4.NF.1 |

- **Mistakes the wrong answers come from:**
  - *Unequal parts:* calls 4 pieces "fourths" when the pieces are different sizes.
  - *Part over part:* writes eaten over left (2/6) instead of eaten over all pieces (2/8).
  - *Eaten vs left swap:* gives 6/8 when the question asks what Anser ate.
  - *Upside down:* 8/2 for 2/8.
  - *Counting posts, not stretches:* puts 1/4 at the first of four posts, as if the road had five parts.
  - *Starting at the wrong place:* counts from the first post instead of from 0.
  - *Bigger bottom, bigger piece:* thinks 1/8 is more than 1/4.
  - *Top number only:* thinks 3/8 is more than 2/3 because 3 is more than 2.
  - *Adding to top and bottom:* thinks 1/2 = 2/3 (added 1 to each).
  - *A whole isn't a fraction:* doesn't see 4/4 as one whole loaf.
- **Hint ladder:** a nudge question ("Are all the pieces the same size?", "Count the stretches between the posts") → a picture with a worked step (the cuts numbered, the road's stretches colored, the two shares stacked side by side, the tile strips lined up) → the answer outlined with its explanation.
- **Debriefs** (one "why" question per helper):
  - Livia: "This loaf is cut into 4 pieces of different sizes. Is each piece a fourth?"
  - Marcus: "Where does 4/4 go on the road?"
  - Cornelia: "Why is 1/8 smaller than 1/4 when 8 is bigger than 4?"
  - Tullia: "1/2 and 2/4 cover the same tiles. Why?"
- **Progress and finale:** five stars per job lights its brazier; a job is done after 5 stars and level 2 (or 12 questions played), so a child who struggles still finishes. The Festival Feast mixes all four jobs, then the forum stays at dusk with every job open. Frenzy mode gives a reason to come back.
- **Difficulty change from the originals:** from one level of picture matching up to the top of grade 4 (comparing unlike fractions with 1/2, and equivalence by multiplying); the fraction is never printed on the picture, so the child has to read the picture; the timer moves to an optional mode.

##### Choices for the owner

**Owner answers (2026-10-08):** the name is **Forum Fraction Feast**; a **walking forum with four jobs**; built in **two halves** (bakery and road first). **The owner approved the plan as written (2026-10-08)** and asked for the first half.

1. **The name.** Pizza did not exist in ancient Rome, so the game uses Roman loaves and flatbreads. Options: a new name such as "Forum Fraction Feast" (recommended, same link), or keep "Pizza Fraction Frenzy" with the bakery making flatbread "pizzas" (the ancestors of pizza).
2. **The kind of game.** A walking forum with four jobs and a finale (recommended: it uses the new world, and it gives each fraction skill its own picture), or a bakery shop where customers order fractions and the player earns coins for bakery upgrades (closer to the original Frenzy, but much like Money Market Madness).
3. **Build in two halves** (recommended for four jobs): the forum, Livia's bakery and Marcus's road first, for a quick look; then Cornelia, Tullia, the finale and Frenzy mode.

##### Half 1: COMPLETED ✅ (the owner looked and said to go ahead with half 2; merged 2026-10-09 in PR #220)

- **What is playable:** the title, the character creator (now showing the 16-bit player), Livia's opening, walking the forum (keys, tap-to-walk, the touch pad), **the Bakery** and **Milestone Road** at all three levels with hints, debriefs and stars, two of the four braziers lighting up, Anser the goose, the job list, saving and the grown-ups page. Cornelia's stall, Tullia's mosaic, the Festival Feast and Frenzy mode are half 2.
- **Not listed on the site yet:** the old Pizza Fraction Frenzy stays on `/games` until the whole game is done. The new one plays at `/games/play/pizza-fraction-frenzy/index.html` (also on the PR's Vercel preview).
- **New in the kit** (used by this game, available to every 16-bit world): `Walker16` (a walking 16-bit character with markers), `look16FromAppearance`, `Stage.project` / `screenToTile` / smooth follow, the setting's `walk` and `blocks` (what is solid) and `omit`, an unlit brazier, and the customize screen's `paint` and `only` options. Sunny Town games are unaffected (their code paths did not change; all their browser tests were re-run).
- **Fixed after looking at the screenshots:** the plate under eaten pieces was the same color as the crust (now pale glazed clay with a blue rim and faint lines where each piece was); the counting dots were too small; Livia's white headscarf looked like a chef's hat (now indigo); a phone could see past the top of the sky; the game now opens on a wide shot of the temple and basilica, then pans down to the player.
- **Tests:** 15 unit tests for the fraction logic (every job and level over 400 seeds, all ten Fraction Pizza Party answers checked again, the classic road mistakes), 3 new kit tests, and the browser test `scripts/e2e-pizza-fraction-frenzy.mjs` (35/35).
- **Score:** given at the end of half 2 (below).

##### Half 2: COMPLETED ✅ (merged 2026-10-09 in PR #220)

- **The Market Stall** (Cornelia, grades 3–4): which share of the same size loaf is bigger (or, now and then, smaller). Level 1 has the same bottom number (3/8 or 5/8), level 2 the same top number (1/4 or 1/8), level 3 different tops and bottoms compared with one half (3/8 or 2/3, 3/10 or 2/3) and pairs that are equal (2/4 and 3/6). "They are the same" is always a choice. The hint picture puts a same-length strip under each share. Mistakes named: "bigger bottom number, bigger piece", comparing only the top numbers, picking the share with fewer same-size pieces, and calling different shares the same.
- **The Mosaic** (Tullia, grades 3–4): tile strips that are always the same length. Level 1: which strip covers the same as 1/2 (or 1/3, 2/3, 3/4); level 2: the missing number (3/4 = ?/8) and whole numbers as fractions (4/4 = 1, 6/3 = 2); level 3: multiply top and bottom (2/3 = 8/12, 2/5 = 4/?) and spot the one that is not equal. The hint lines every strip up under the first one. Mistakes named: adding the same number to the top and bottom (1/2 = 2/3), changing only the bottom number, multiplying the top and bottom by different numbers, reading 6/3 as 3 or 4/4 as 4, and not seeing 2/4 and 1/2 as equal.
- **The Festival Feast:** once all four braziers burn, the day turns to dusk and Livia calls the player back. The feast is four orders, one from each job at the player's level, with no stars and nothing timed. Then the braziers blaze, the sky turns to evening, and Anser steals the last slice. The forum stays at dusk afterwards, with every job still open.
- **Frenzy mode** (the old Pizza Fraction Frenzy race), from Livia once the bakery is done: 60 seconds of orders ("2/5 of a loaf"). The player picks the loaf with the right golden pieces from three. The wrong loaves are real mistakes: the pieces left instead of the golden ones, the right count of a differently cut loaf, or unequal pieces. A miss shows the right loaf for a moment. The best score is saved.
- **Site:** listed as "Forum Fraction Feast" (grades 2–4) at `/games/pizza-fraction-frenzy` with a new card picture. `/games/fraction-pizza-party` redirects there, and the old Fraction Pizza Party listing is gone. The ebook *Jaylen and the Frozen Numbers* keeps the game as a companion (same slug). The old HTML files stay until the Phase 4 cleanup.
- **New in the kit:** a setting can switch its painted sky (`setTime('evening')`), used for the feast at dusk.
- **Fixed after looking at the screenshots:** the golden loaf pieces were hard to tell from the plain crust in Frenzy (now flat honey-yellow with sesame seeds against darker crust); the tile strips' shading made one tile look like three (now flat tiles with clear grout); the mosaic hint now really lines the strips up at the same length; on a phone at dusk the sky stayed daytime blue.
- **Tests:**
  - 27 unit tests for the fraction logic (12 new): every comparison checked with exact fractions, level 1 and 2 pairs share a bottom or top number, every mosaic answer truly equal and every trap not, the "add the same number" trap really adds, and every Frenzy order has exactly one fair loaf with the right golden pieces.
  - Browser test `scripts/e2e-pizza-fraction-frenzy.mjs`: 51/51. It covers title → the bakery (reached by walking) → the road → the market stall → the mosaic (reached from the job list) → the Festival Feast with one order from each job → the finale at dusk → a Frenzy round with a miss → Anser → grown-ups (four rows) → reload → phone layout.
- **Score: 9.1/10** (gameplay 2.2, learning 1.9, look and sound 1.35, ease of use 1.35, reliability 1.4, completeness 0.9). It loses points on:
  - most of the play is answering in panels (but with four kinds of pictures and a walking world)
  - the finale is a dusk scene with dialogue, not an animation
  - the debrief questions have no picture
  - the road's posts are small targets on a phone (22 px wide)

##### Checks it will ship with

Unit tests for every job and level over 300 random seeds (one correct choice, every wrong choice tagged with its mistake and computed from it, every number-line answer and every comparison checked with exact fractions); a browser test playing title → all four jobs → the Festival Feast → a Frenzy round → reload → grown-ups page; screenshots at 1280×720 and 390×844 reviewed by eye; a score against the rubric (8.5 to pass).

#### M7 Multiplication and equations: COMPLETED ✅ (owner approved and merged 2026-10-11: Multiplication Space Quest in PR #224, Equation Balance Scale in PRs #225 and #226)

The last Math batch, and the first in the **Star Station** world (game worlds phase W2, `docs/GAME_WORLDS_PROPOSAL.md`). It is set at 24 pixels per tile, with 16-bit characters and the station's day and night-shift light. M7 becomes **two games**, which makes 11 Math games:

- **Multiplication Space Quest**, with Multiplication Bingo Bonanza and Multiplication Tables Adventure merged into it
- **Equation Balance Scale**

The names, settings and kind of game are owner choices (see "Choices for the owner" below).

##### What the originals do (studied and played 2026-10-09)

| Original (grades) | What it teaches | Answers checked |
|---|---|---|
| **Multiplication Space Quest** (game, 3–5) | Random times-table facts typed into a box: Easy 2–5, Medium 2–10, Hard 2–12. A timer (90/60/45 s) and a rocket that moves toward a planet with each right answer. Three hints ("4 groups of 2", "count by 2s, 4 times", "between 3 and 13") | **Correct.** Every answer is `a × b`. |
| **Multiplication Bingo Bonanza** (game, 3–5) | A 5x5 card of products from 2–12 times 2–12 and a FREE middle. A random fact is called, and the child clicks its product. Up to 3 Bingos | **Correct, but the game often can't be won.** The card holds 24 of the 53 possible products, but the called fact is drawn from all of them. **About 55% of calls have no right square on the card** (23 of 40 in a browser test), and there is no skip. The child can only click squares that are all "wrong". |
| **Multiplication Tables Adventure** (activity, 3–5) | Pick a table from 1 to 12 and type answers. Ten right answers "masters" a table. | **Correct.** One flaw: after a wrong answer it shows the answer and keeps the same question. The child can type the answer just shown and have it count toward mastering the table. |
| **Equation Balance Scale** (game, 3–5) | `a + b = ?` or `a − b = ?` with a and b from 1 to 10, picked from 6 buttons. "Level" goes up every 10, but nothing else changes. | **Correct, but out of the grade band, and it freezes.** About 1 in 4 questions is a subtraction with a negative answer (`3 − 8 = −5`), and grades 3–5 don't do negative numbers. On those questions the wrong-answer maker can never find 6 different choices, so **the page freezes** (it froze on question 8 in a browser test). It also never asks about a balance: every question is "a + b = ?", the "= means the answer comes next" habit the merge map wants this game to fix. |

**Flagged for the owner:** the Bingo and Balance Scale problems are in the live games today. They go away when the new games replace them, so this plan doesn't fix the old files separately (say if you'd like a quick fix sooner).

- **Kept:**
  - the space story, the rocket's journey and the three-step hint idea from Space Quest
  - **Bingo**, as the finale and a replay mode, now fair: every call has its answer on the card
  - the table-by-table practice and the "mastered" table from Tables Adventure, as the Star Map, where the game picks the facts that need work
  - the balance and the missing number from the Balance Scale
  - the 60-second race, as one optional timed mode
- **Missing against the standard:**
  - one level of random facts; no arrays, strategies, division, fact families or remainders, although the merge map gives this game all of them
  - wrong answers are the child's typing, with "Not quite! The answer is…" as the only feedback
  - no debrief, grown-ups page, saves, pixel art or music; emoji throughout
  - the main path is timed

##### Game 1: "Multiplication Space Quest" (slug `multiplication-space-quest`, grades 3–5): a space shooter

> **Revised 2026-10-09 after the owner's first answers:** the main game is a **space shooter** built around multiplication. The station deck and the alien planet are where it starts and ends. Name kept. The first draft (a walking station with four jobs) is replaced.

- **Setting:** three places, in the Star Station style.
  - **Home base:** the **observation deck** (`station-deck`).
  - **The main game:** **space flight**, a new scrolling space scene with the nebula and the ringed planet from the deck's window.
  - **The goal:** the **alien planet** (`alien-planet`).

  The story: a cloud of gray space rocks called **the Static** has drifted across the route to the alien planet's outpost. The rocks drain the color and power out of everything they touch, and a fleet of little supply ships is stranded inside the cloud. The player's ship flies out to clear the way and bring the stranded ships home. Nothing is hurt: rocks break into sparkles, and stranded ships light up and join the player's fleet. This is the same "friendly, no fighting" rule as Library Rush.
- **Characters** (all new, 16-bit, varied skin tones and ages; names are drafts):
  - **Host: Commander Ayo**, who runs the station. Gives the mission and the launch order.
  - Four mission chiefs on the deck, one per sector:
    - **Pilot Mei** (formations)
    - **Engineer Rafi** (engines and power-ups)
    - **Quartermaster Dot** (cargo)
    - **Navigator Sol** (the Star Map)
  - **Blip**, a friendly little floating alien who rides along, chats during flights and calls the Bingo numbers in the finale.
- **How it plays:**
  - **On the deck (home base):** the player walks the deck and talks to a chief to start that chief's mission.
    - Chiefs give the short briefing before a flight and the debrief question after it.
    - Rafi's **upgrade bay** spends stars on ship upgrades.
    - Sol's **Star Map** shows every fact learned.
    - The player launches from the hangar.
  - **In flight (the main game):** a vertical shooter, with the player's ship at the bottom of the screen.
    - **Moving:** arrow keys or WASD, or drag a finger. The ship fires on its own, so a child only steers.
    - **Dodging:** small gray rocks drift down. Bumping one costs a bit of **shield**.
    - **Each question:** a question appears in a banner at the top (it is read aloud), and a row of big **answer rocks** floats in. Each rock carries a number.
      - **Right rock:** it bursts into sparkles, a stranded ship lights up and joins the fleet behind the player, and the star meter fills.
      - **Wrong rock:** the ship bounces back and a one-line reason appears ("4 groups of 3 isn't 7: that adds the numbers").
    - **No time pressure on answers:** answer rocks wait for the player and never fly off. Only the small rocks move, so there is action but **no time limit on answers**.
    - **Phone:** tapping a rock also fires at it, so a phone player can aim without fine steering.
  - **Pictures come from the game itself.** In the formations sector, the stranded ships drift in **as the array or equal groups the question asks about** (4 rows of 6 ships), so the child reads the picture to answer. Cargo questions show crates dropping into ships. The fact-family questions are constellations.
  - **A flight** is about 8 questions, ending with a mini-boss: a big Static rock with one two-step question. Then the ship docks for the debrief on the deck.
  - **Five stars in a sector** (a star is a right first try without the picture hint) clears that sector of the route. With all four cleared, the route to the planet is open for the finale.
  - **The finale, Bingo Boss:**
    - The heart of the Static cloud is a huge rock with a 5x5 **Bingo shield** of numbers.
    - Blip calls facts (×, ÷ and missing factors at the player's level), and the player shoots the matching shield tile. **Every call has its answer on the shield.**
    - Five in a row (a Bingo) breaks the shield. The cloud clears, the whole rescued fleet flies down to the **alien planet**, and the outpost's lights come on at the night-shift party.
  - **Upgrades** (stars earned in flight): a wider beam, a second wing ship, a stronger shield, faster steering, and cosmetic paint and trails. They make flying more fun, never the math easier.
  - **Shield:** when the shield runs out, the ship tows home to the deck with everything already earned (nothing is lost) and can launch again.
- **Replay:**
  - **Bingo Boss** rematch with a new shield (best: fewest calls to a Bingo).
  - **Meteor Run** (the old Space Quest race), from Rafi once his sector is cleared: 60 seconds of quick facts chosen from the ones the player finds hardest, for a personal best. Optional and separate; the main path is never timed.
  - The Star Map's unlit stars.
- **Modeled on:**
  - `math-race-rally`, for a game with its own flight scene and camera next to the kit's normal one, plus upgrades for stars.
  - `math-dash` (Library Rush), for action with a shield-like meter, dodging, and no fighting.
  - `pizza-fraction-frenzy`, for walking the 16-bit deck.

  The flight scene is new: a top-down scrolling space scene drawn at the Star Station pixel size (24 pixels per tile) with its palette and neon glows.

**Learning design** (each sector covers its own part of the band, and the grown-ups page says which grades each sector is for):

| Sector (chief) | Skill | Level 1 | Level 2 | Level 3 | Standards |
|---|---|---|---|---|---|
| Formations (Mei), grade 3 | Equal groups and arrays | Stranded ships in equal groups: "4 groups of 3 ships. How many ships?" and "Which times sentence matches?" | Formations (arrays): rows × columns, and a formation that turns on its side (6 × 4 = 4 × 6) | A big formation splits in two: 7 × 8 = 7 × 5 + 7 × 3. Shoot the split that matches the picture | 3.OA.1, 3.OA.3, 3.OA.5 |
| Engines (Rafi), grades 3–4 | Fact strategies | ×2 (doubles), ×5 (half of ×10), ×10, ×1 and ×0 | ×4 (double, then double again), ×9 (ten groups take away one), ×3 (double plus one more group). First shoot the shortcut rock, then the answer | ×6, ×7, ×8 from a fact you know (6 × 7 = 5 × 7 + 7), and the 11s and 12s as a stretch | 3.OA.5, 3.OA.7, 3.OA.9 |
| Cargo (Dot), grades 3–4 | Division and the missing factor | Crates drop into ships equally: "24 crates, 4 ships. How many on each ship?" | The missing factor: ? × 6 = 42, so 42 ÷ 6 = 7. Plus "how many groups?" stories next to "how many in each?" stories | Leftovers: "29 crew, 4 seats per shuttle. How many shuttles?" (one more for the leftover crew), "How many full crates?", "How many left over?" | 3.OA.2, 3.OA.4, 3.OA.6, 4.OA.3 |
| Constellations (Sol), grades 3–5 | Fact families and factors | Finish the family: 3, 4 and 12 make 3 × 4, 4 × 3, 12 ÷ 3, 12 ÷ 4 (shoot the missing fact) | Which fact doesn't belong? (3 ÷ 12 = 4 sneaks in) | Every way to park 24 ships in a rectangle (factor pairs), "Is 7 a factor of 42?", prime or not | 3.OA.6, 3.OA.7, 4.OA.4 |

- **The Star Map** (Tables Adventure merged in): a 10x10 chart on Sol's console where each fact is a star.
  - A star lights up when the player answers that fact cleanly in any flight.
  - Flights and Meteor Run mix in the facts the player has missed or not seen yet.
  - A row lights up fully when that table is mastered.
  - The grown-ups page shows the map.
- **Mistakes the wrong answer rocks come from** (each wrong rock is built from one of these):
  - *Added instead:* 4 groups of 3 → 7.
  - *Group size or group count only:* 4 groups of 3 → 3, or 4.
  - *One group off:* 7 × 8 → 49 or 63 (a neighboring fact).
  - *Times zero keeps the number:* 6 × 0 → 6.
  - *Times one makes one:* 9 × 1 → 1.
  - *Nines flipped:* 9 × 7 → 36 instead of 63.
  - *Doubled only once for ×4:* 4 × 7 → 14.
  - *Split both numbers:* 7 × 8 = 7 × 5 + 8 × 3.
  - *Multiplied or subtracted instead of dividing:* 42 ÷ 6 → 252, or 36.
  - *Leftovers:* gives the leftover as the answer, or forgets that the leftover crew still need a shuttle.
  - *Backwards division:* 3 ÷ 12 = 4.
  - *Odd means prime:* thinks 9 is prime; forgets that 1 × 24 is a factor pair.
- **Hint ladder in flight:** the Hint button (or H) **pauses the flight**. Rung 1 is a nudge ("How many groups? How many in each?"). Rung 2 is a picture panel with a worked step: the ships grouped with the rows numbered, the formation split in two colors, crates dealt into ships one by one, the fact-family triangle. Rung 3 outlines the right rock with its explanation. After two misses on one question, the flight pauses and the next rung opens by itself.
- **Reading and pace:** the question banner stays on screen and is read aloud. The small rocks slow down while a question is new. Reduced motion slows everything and turns off screen shake.
- **Debriefs** (back on the deck, one "why" question per chief):
  - Mei: "I turned a 3-by-5 formation on its side. Is it still 15 ships? Why?"
  - Rafi: "Why is 9 × 6 the same as 10 × 6 take away 6?"
  - Dot: "29 crew, 4 seats per shuttle. Seven shuttles leave 1 crew member behind. What do we do?"
  - Sol: "If you know 6 × 8 = 48, which division facts do you know for free?"
- **Progress and finale:**
  - **What shows progress:** the rescued fleet growing behind the ship, the route map clearing sector by sector, the Star Map, and upgrades.
  - **When a sector is done:** after 5 stars and level 2, or 12 questions played, so a child who struggles still finishes.
  - **The finale:** Bingo Boss, then the landing on the alien planet at the night-shift party.
- **Difficulty change from the originals:** from one level of random facts to all of grade 3's multiplication and division (equal groups, arrays, strategies, the inverse, fact families), up to grade 4's leftovers and factor pairs. The 60-second timer moves to the optional Meteor Run.

##### Game 2: "Equation Balance Scale" (slug `equation-balance-scale`, grades 3–5)

- **Setting:** the **alien planet** outpost (`alien-planet`, approved in W1). The outpost weighs its glowing crystals on a big balance scale before they go up to the station. A smaller game than Space Quest: 3 jobs, 15–25 minutes.
- **Characters** (drafts):
  - **Host: Ranger Kiri**, who runs the outpost's weigh station.
  - **Mechanic Juno** at the rover, loading crystal crates.
  - **Botanist Pax** at the habitat dome, packing seed pods.
  - **Gloop**, the planet's friendly critter (already in the setting), who loves to sit on the scale.
- **How it plays:** the player walks the outpost. At each job, the player **drags crystal weights onto the pans and watches the scale tip** (keyboard and tap also work), or picks the number that balances it. The scale is the picture for every question: the two sides of an equation are the two pans. Five stars per job lights one part of the outpost's beacon. With all three lit, evening falls (the aurora comes out) and **The Big Weigh-in** finale starts: Gloop sits on the scale, and the player balances one problem from each job. Then the beacon shines up to the station.
- **Modeled on:** `pizza-fraction-frenzy` (walking world, jobs and finale), with a new balance-scale model that can be dragged.

| Job (helper) | Skill | Level 1 | Level 2 | Level 3 | Standards |
|---|---|---|---|---|---|
| Weigh Station (Kiri), grades 3–4 | The equals sign means "the same as" | Is it balanced? Crystals on each pan (5 + 3 and 8). Which pan is heavier? | True or false with numbers on both sides: 7 + 2 = 4 + 5, 9 = 9, 6 + 4 = 10 + 1 | With × and ÷: 3 × 4 = 2 × 6? 20 ÷ 4 = 10 − 5? | 1.OA.7 (warm-up), 3.OA.7 |
| Rover (Juno), grades 3–4 | The missing number, anywhere | 7 + ? = 12, ? − 6 = 9 | ? × 4 = 24, 36 ÷ ? = 9 | Unknowns with something on both sides: 8 + 4 = ? + 5, 3 × 8 = 6 × ?, 15 − 7 = ? − 10 | 1.OA.8, 3.OA.4 |
| Dome (Pax), grades 4–5 | Two-step problems with a letter for the unknown | Two steps of + and −: pick the equation, then solve | × then + or −: "3 bags of 6 pods and 4 more" → 3 × 6 + 4 = p | Pick the equation that matches the story, check if an answer is reasonable, and balance boxes: "2 boxes and 3 crystals balance 11 crystals. What does one box weigh?" (take the same off both pans) | 3.OA.8, 4.OA.3, 5.OA.2 |

- **Mistakes the wrong answers come from:**
  - *"=" means "the answer comes next":* 8 + 4 = ? + 5 → 12.
  - *Added everything:* 8 + 4 = ? + 5 → 17.
  - *Wrong operation for a missing number:* ? − 6 = 9 → 3.
  - *A number alone can't be on the left:* thinks 9 = 4 + 5 is "backwards" and false.
  - *Looked at one pan only:* calls 6 + 4 = 10 + 1 true because 6 + 4 is 10.
  - *Did one step only:* 3 × 6 + 4 → 18.
  - *The letter in the wrong place:* picks 3 + 6 × 4 = p for "3 bags of 6 and 4 more".
  - *Took weight off one pan only:* 2 boxes + 3 = 11 → each box is 7.
- **Hint ladder:** a nudge ("Both pans must weigh the same. What does the left pan weigh?") → a picture (the crystals on each pan counted and grouped, or a bar model under the scale) → the answer outlined with its explanation.
- **Debriefs:**
  - Kiri: "What does the = sign tell us?"
  - Juno: "Why isn't 12 the answer to 8 + 4 = ? + 5?"
  - Pax: "Why did we need two steps?"
- **Progress and finale:** five stars per job lights a part of the beacon (done after 5 stars and level 2, or 12 questions). The Big Weigh-in, then the outpost stays in the evening with every job open. No timed mode (the old game had none, and this skill is about care, not speed).
- **Difficulty change from the original:** from "a + b = ?" (one level, negative answers by accident) to the equals sign as balance, unknowns in every position, × and ÷, and two-step problems with a letter for the unknown, with no negative numbers anywhere.

**Owner answers for the Balance Scale (2026-10-11):**
- **Kind of game:** the walking outpost, as drafted above (not a puzzle-level or action game).
- **Names:** keep Ranger Kiri, Mechanic Juno, Botanist Pax and Gloop.
- **Letters:** a letter for the unknown (like `3 × 6 + 4 = p`) only at the Dome's level 3 (4.OA.3); everything else keeps `?` or a box.
- **Halves:** half 1 is the outpost (walking, with the kit's walking pieces added to the `alien-planet` setting), the Weigh Station and the Rover; half 2 is the Dome, The Big Weigh-in finale, and listing the game on the site with a new card picture. The owner tries half 1 on the preview before half 2.
- **Wording:** the owner's rule from Space Quest applies to every question: short sentences, the facts first, then one plain question, in words that match the picture ("the left pan", "the right pan") and with no game jargon.

##### Balance Scale half 1: COMPLETED ✅ (the owner merged PR #225 on 2026-10-11 and asked for half 2)

- **What is playable:**
  - the title and the character creator (16-bit player)
  - Ranger Kiri's opening, with Gloop
  - walking the outpost (keys, tap-to-walk, the touch pad) to Kiri, Juno, Pax and Gloop
  - **the Weigh Station** at all three levels: "Is 7 + 2 = 4 + 5 true?" with three answers that never move ("True: it balances", "False: the left is heavier", "False: the right is heavier"). The scale stays locked while the child thinks, and after a wrong answer, so it never gives the answer away; a right answer lets it go and it tips (or stays level) to show why.
  - **the Rover** at all three levels: the missing number anywhere (7 + ? = 12, ? − 6 = 9, ? × 4 = 24, 36 ÷ ? = 9, then 8 + 4 = ? + 5, 3 × 8 = 6 × ?, 15 − 7 = ? − 10). The child drags a crystal weight into the gap (or clicks, taps or presses 1–3). A wrong crystal tips the scale and gets a sentence ("Try it: 13 + 8 = 21, not 13. The left pan is too heavy."), then comes back out.
  - a sentence for every wrong answer, three hints (a nudge; what each pan weighs, shown under the scale; the answer outlined with its reason), and a debrief per job
  - the outpost beacon: one lamp per finished job, also in the HUD
  - the job list (J), saving and the grown-ups page
- **Half 2:** Botanist Pax and the Dome (two-step problems, a letter for the unknown at level 3), The Big Weigh-in finale at evening, the site listing and a card picture. Pax already stands at the dome and says the seed pods are still growing.
- **Not listed on the site yet:** the old Equation Balance Scale stays on `/games` until the whole game is done. The new one plays at `/games/play/equation-balance-scale/index.html` (also on the PR's Vercel preview).
- **New in the kit:** the `alien-planet` setting got the walking pieces the deck and the forum have: `walk`, `blocks` (each prop's footprint), `omit` (`beacon`, `critter`, `drone`) and `setTime`. **The Sunny Town games' built files are byte-for-byte unchanged.** Forum Fraction Feast's game file was only renamed (it shares the world code file); its only change is the name it imports. Space Quest's landing uses the planet as before (66/66 browser checks).
- **Fixed after looking at the screenshots:**
  - Kiri's weigh-station scale was too small to notice (now 1.6 times bigger)
  - at level 2 one pan showed 12 loose crystals next to weights on the other (only level 1 uses loose crystals now)
  - a wrong answer at the Weigh Station let the scale tip and showed the answer (it stays locked now)
  - "32 ÷ 256 does not come out even" was vague (now "is less than 1, not 8")
  - the level 1 crystals were small (a third bigger)
- **Tests:**
  - 9 unit tests over 2,400 questions: one right answer and three different choices; no number ever below zero; the Weigh Station's answer is what the scale really does; each wrong answer comes from its mistake ("the answer comes next" is the other pan's weight, "added everything" adds every number); the right crystal balances and every wrong one tips; level 1 balances about half the time.
  - The browser test `scripts/e2e-equation-balance-scale.mjs` (41/41).
  - `scripts/ebs-tour.mjs` takes 31 screenshots at 1280×720 and 390×844, reviewed by eye.
- **Score so far: 8.6/10, provisional** (the final score comes at the end of half 2):
  - gameplay 1.9
  - learning 1.95
  - look and sound 1.3
  - ease of use 1.35
  - reliability 1.4
  - completeness 0.7 (two of three jobs, no finale yet)

  It loses points on:
  - most of the play is answering on a panel (but the scale moves, and the Rover's crystals are dragged)
  - the level 1 crystal piles are wide for 10 or more crystals
  - Gloop doesn't sit on the scale yet (that comes with The Big Weigh-in)

##### Balance Scale half 2: COMPLETED ✅ (the owner merged PR #226 on 2026-10-11)

- **Botanist Pax's Dome** (grades 4–5, two-step problems; 3.OA.8, 4.OA.3, 5.OA.2). Every Dome question is a little story with two parts, played in two steps:
  1. **Pick the equation that tells the story.** The scale's pans stay empty while the child picks, so they do not give the answer away. A wrong equation gets a sentence ("That equation only tells the first part of the story. What happens next?").
  2. **Solve it on the scale.** The right equation goes onto the pans (the story on the left, the unknown alone on the right), and the child drags the crystal that balances it into the gap, as at the Rover.
  - level 1: two steps of + and − ("Pax has 12 seed pods. She picks 4 more. Then she plants 7 of them. How many pods are left?" → 12 + 4 − 7 = ?)
  - level 2: groups, then one more step ("Pax packs 3 bags. Each bag holds 6 pods. Then she adds 4 more pods." → 3 × 6 + 4 = ?; and pots of pods, then Gloop eats some: 5 × 4 − 5 = ?)
  - level 3, as the owner chose: **a letter for the unknown** (3 × 6 + 4 = p, "p is the number of pods"), with bigger numbers; and **boxes on a pan**: "Left pan: 2 boxes and a weight of 3. Right pan: 11. All the boxes weigh the same. Which crystal weighs the same as one box?" The boxes are green seed-pod crates marked b (b + b + 3 = 11). One crystal dropped on a box fills both boxes, because they weigh the same.
  - mistakes named: doing only the first step (3 × 6 + 4 → 18), the numbers in the wrong places (3 + 6 × 4), the wrong sign, adding every number, and for boxes taking weight off one pan only (b + b + 3 = 11 → 7) or forgetting to share between the boxes (→ 8)
  - each step has its own hints: "The story has two parts. What happens first? What happens next?", then the two parts written out; on step 2, "Do the first step: what is 3 × 6?", then "3 × 6 = 18. Now work out 18 + 4." The scale does not show what the pans weigh on a story, because that would be the answer. For boxes: "Take 3 off both pans. The scale still balances. What do the 2 boxes weigh?"
  - a star still needs a clean first try on both steps (at most hint 1)
  - Pax's debrief: "Pax packs 3 bags of 6 pods, then adds 4 more. Why do we need two steps?"
- **The Big Weigh-in** (the finale): when the third beacon lamp lights, evening falls on the outpost (the planet's evening sky) and Kiri calls The Big Weigh-in ("Start The Big Weigh-in!" or "Not yet"; Kiri asks again later, with a marker over her head). Gloop climbs up and sits on top of the big weigh-station scale in the outpost, and on top of every scale in the panel. Kiri explains why Gloop doesn't tip it: Gloop sits right above the post, so Gloop pushes both sides the same. Then three scales, one from each job in order (the Weigh Station, the Rover, the Dome), each asked by its own helper, at the child's level, with no stars and nothing timed. After the third, the beacon shines a beam of light up to the Star Station, Gloop does a happy dance, and the game tells the site player it is complete ("Nice work!"). The outpost stays in the evening, with the beam, and every job stays open for practice.
- **Site:** `/games/equation-balance-scale` now plays the new game (grades 3–5, 20–30 min), with a new description, skills and card picture (the outpost with Kiri's scale, the three helpers and Gloop). The slug is the same, so no redirect is needed; the old HTML file stays until the Phase 4 cleanup, as for M6 and Space Quest.
- **Grown-ups page:** three jobs in the progress table, the Dome in "what it teaches" (with the letter and the boxes), The Big Weigh-in in the summary, three new mistakes in "most common slip", a two-part story idea to try at home, and the standards 3.OA.8, 4.OA.3 and 5.OA.2.
- **No kit changes in half 2.** The Sunny Town games, Forum Fraction Feast and Space Quest are byte-for-byte unchanged (only Equation Balance Scale's own files were rebuilt).
- **Fixed after looking at the screenshots:**
  - three boxes on one pan did not fit at a size that can be read (the boxes are now always two, as in the plan's example)
  - three weights on a pan touched the edge of the scale's frame (each pan's load now sits a little toward the middle)
  - a wrong-sign sentence talked about "bags" when the story was about pots (it now fits every story)
  - a story could repeat a number ("Gloop eats 3. Then Pax adds 3."): the numbers in a story are now different
  - Kiri's marker stayed up during the finale
- **Tests:**
  - 11 unit tests (2 new) over 3,600 questions: the right equation is exactly what goes on the pans; every number in it comes from the story; the right crystal balances and every wrong one tips; "did one step only" is the first part worked out; a letter only at level 3 (and never "?" there); boxes balance when the same is taken off both pans; every hint and explanation is there for both steps.
  - The browser test `scripts/e2e-equation-balance-scale.mjs` (62/62, 21 new) adds: the Dome with empty pans while the equation is picked, a wrong equation, the right one going on the scale, a one-step crystal that tips it and says so, the letter p at level 3, a real drag onto a box that fills both boxes, five stars and Pax's debrief, evening and Kiri's call, Gloop on the scale, The Big Weigh-in (one scale from each job, in order), the beam and the "game complete" message, three rows on the grown-ups page, a reload that keeps the evening and the beam, and a Dome story on a phone.
  - `scripts/ebs-tour.mjs` now takes both steps of each Dome question and the whole finale (37 screenshots for the Dome and The Big Weigh-in), all reviewed by eye.
- **Score: 8.9/10** (gameplay 1.95, learning 2.0, look and sound 1.3, ease of use 1.35, reliability 1.4, completeness 0.9). It loses points on:
  - most of the play is answering on a panel (the scale moves, and crystals are dragged, but the outpost itself is only for walking between jobs)
  - the Dome's stories have no picture of their own (the pods, bags and pots are only words until the equation is on the scale)
  - the level 1 crystal piles are wide for 10 or more crystals
  - the beam to the station is a simple line of light

##### Choices for the owner

**Owner answers (2026-10-09):**
- **Order:** build Multiplication Space Quest first.
- **Settings:** the deck and the planet.
- **Kind of game:** "Station + flying cockpit", with the main game played as a **space shooter** built around multiplication, so the fleet launches as spaceships and the station and planet are involved too.
- **Names:** keep both names.

Game 1 above was rewritten to match. **Second answers (2026-10-09): a vertical shooter, the friendly Static rocks, and the two halves below. The owner approved the revised plan and asked for half 1.** The questions were:

1. **The shooter's direction:** vertical, with the ship at the bottom (recommended: it fits a phone held upright and leaves room for the question banner), or side-scrolling, with the ship on the left.
2. **What the player fires at:** gray Static rocks that burst into sparkles while stranded ships are rescued (recommended, friendly like Library Rush), or classic asteroids and alien drones.
3. **Halves:** half 1 is the deck (home base), the flight scene, the Formations and Engines sectors, upgrades and saving; half 2 is Cargo, Constellations, Bingo Boss, the landing on the planet and Meteor Run. Equation Balance Scale follows in its own PR, still on the alien planet.

##### Space Quest half 1: COMPLETED ✅ (the owner played it on the PR preview and said it plays well, 2026-10-10)

- **What is playable:**
  - the title and the character creator (16-bit player)
  - Commander Ayo's opening with Blip
  - walking the station deck (keys, tap-to-walk, the touch pad) to the five crew members
  - **the Formations and Engines missions**, flown as a vertical shooter:
    - steer with the arrow keys or A and D, or drag
    - the blaster fires by itself at the gray Static pebbles
    - answer with the charge beam: Space under a rock, keys 1–3, or a click or tap on the rock
    - the stranded ships fly in as the picture (equal groups in docking rings, a formation, a formation split by a line) and join the fleet when the answer is right
    - a mistake sentence for every wrong rock
    - hints that pause the flight, with a dot picture at rung 2
    - two-step questions (pick the split or the shortcut, then the answer)
    - the Static core as the 8th question
    - a shield; the tow beam brings the ship home with everything earned
  - each sector's debrief when it is cleared
  - Rafi's upgrade bay (twin blaster, rapid fire, two extra shields, thrusters, four paint jobs, paid with stardust)
  - Sol's Star Map (55 facts)
  - the mission list (J), saving and the grown-ups page with its progress table
- **Half 2:** Quartermaster Dot (Cargo), the Constellations sector, Bingo Boss, the landing on the alien planet and Meteor Run (built, see below).
- **New in the kit:**
  - the station deck now has `walk` and `blocks` (each prop's footprint, worked out from its picture) and can leave out its drone (`omit: ['drone']`)
  - the world camera can cap how many rows show top to bottom (`Stage.maxTilesTall`, off unless a game sets it), so a tall phone never sees past the deck
  - **The eight Sunny Town games' built files are byte-for-byte unchanged.** Forum Fraction Feast's files were renamed (its world code now sits in a file shared with this game), so its browser test was re-run.
- **Fixed after looking at the screenshots:**
  - the stranded ships sat under the question banner and the status row (now measured, with the banner kept at a fixed height)
  - big formations were drawn by shrinking the ships, which smeared them into gray bars; there is now a small ship painted at its own size, and the powered-down gray is lighter
  - a crossed-out rock was hard to see (now a red X)
  - pop-up messages covered the status row
  - on a phone the flight was drawn at 1 screen pixel per art pixel (tiny rocks), and the deck showed black space above the wall
- **Tests:**
  - 10 unit tests over 3,000 questions. They found and fixed two traps that turned into right answers: "split both numbers" on a square formation, and "a double plus 3" for 3 × 3.
  - The browser test `scripts/e2e-multiplication-space-quest.mjs` (41/41) covers title → deck → Mei (by walking) → a whole Formations flight with keys, Space, clicks and hints → the sector cleared with its debrief → an Engines two-step question → towed home → upgrades and paint → missions → the Star Map → grown-ups → reload → phone (rocks on screen and tappable, no sideways scrolling).
  - The flight runs at 44 frames a second on the test machine's software rendering.
- **Score so far: 8.7/10, provisional** (the final score comes at the end of half 2):
  - gameplay 2.1
  - learning 1.85
  - look and sound 1.3
  - ease of use 1.35
  - reliability 1.4
  - completeness 0.7 (half the sectors, no finale yet)

  It loses points on:
  - the Engines questions have no picture in flight (only in the hint), so the top of the screen is empty
  - the small gray ships in a 9-row formation are only 12 pixels wide
  - steering by dragging on a phone was checked by hand in the code, not by the browser test (the test taps the rocks)
  - the debrief questions have no picture

##### Space Quest half 2: COMPLETED ✅ (the owner approved it after the simpler-wording change and merged PR #224 on 2026-10-11)

- **Cargo with Quartermaster Dot** (grades 3–4, division as sharing and grouping):
  - level 1: share crates equally ("24 crates shared between 4 ships"), and the missing factor (4 × ? = 24)
  - level 2: how many groups ("30 crates, 5 to a ship: how many ships?")
  - level 3: two-step word problems with a remainder: round up ("27 crew, 4 seats to a shuttle: how many shuttles?"), how many full crates, and how many left over
  - the crates fly in as the picture: rows of 10 with a gap after 5, and on level 1 the empty docking rings of the ships they are shared between
  - mistakes named: subtracting or multiplying instead of dividing, swapping the numbers, ignoring the left-over, giving the remainder as the answer, rounding when you should not, and giving the number of groups when the question asks for what is left
- **Constellations with Navigator Sol** (grades 3–4, fact families and factors):
  - level 1: the missing fact of a family (whole facts on the rocks, like "18 ÷ 9 = 2"), and the fact that is not in the family
  - level 2: missing factor pairs, and "is 6 a factor of 42?"
  - level 3: primes (which number has exactly two factors)
  - mistakes named: dividing the small number by the big one (4 ÷ 12), not seeing division as part of the family, counting a turned pair (12 × 2 after 2 × 12) as a new pair, picking a number that does not divide evenly, mixing up factors and multiples, thinking every odd number is prime, and thinking 1 is prime
- **The Bingo Boss** (Bingo Bonanza merged in): when all four sectors are clear, the night shift starts and Commander Ayo calls the player. The Static's last shield is a 5 × 5 Bingo card (a free middle, 8 small numbers and 16 products). Blip calls a fact ("7 × 6" or "42 ÷ 7"); the player beams the square with its answer (a click, a tap, or the arrow keys and Space). **Every call's answer is on the card**, which fixes the old game's bug where about 55% of calls had no answer. A wrong square shakes and says what went wrong. Three hints in the banner, so the card stays in view; the third outlines the square in gold. Five in a row breaks the shield. The number of calls it took is saved as the best Bingo, and Ayo offers a rematch.
- **The landing on the alien planet:** the whole fleet flies down to the outpost for the night-shift party. The player's ship sits on the landing pad, the rescued supply ships park in rows with their lights on, and the crew and Blip gather in front of the outpost while Ayo and Blip talk. Then back to the deck, which stays at night. The game tells the site player it is complete ("Nice work!").
- **Meteor Run** (Tables Adventure's speed practice), from Rafi once the Engines sector is clear: 60 seconds of quick facts, three out of four from facts not yet lit on the Star Map. The only timed part of the game. When time is up the rocks clear and Rafi gives the score; the best is saved.
- **Site:** listed at `/games/multiplication-space-quest` (grades 3–5, 30–45 min) with a new description and card picture (the station deck). `/games/multiplication-bingo-bonanza` and `/games/multiplication-tables-adventure` redirect to it, and their listings are gone. No ebook lists them as companions. The old HTML files stay until the Phase 4 cleanup, as for M6.
- **Grown-ups page:** four sectors in the progress table, the Bingo and Meteor Run in "what it teaches", and the standards 3.OA.2, 3.OA.4, 3.OA.6, 4.OA.3 and 4.OA.4 added.
- **No kit changes in half 2.** The landing uses the alien planet setting as it is, with `Stage.maxTilesTall` from half 1. The Sunny Town games and Forum Fraction Feast are byte-for-byte unchanged by half 2.
- **Fixed after looking at the screenshots:**
  - when Meteor Run's time ran out, a new question and its rocks still showed behind Rafi's message (now cleared, with "Time!" in the banner)
  - on the Bingo card, the keyboard cursor and the hint's answer were both outlined in gold (the cursor is now white)
- **Tests:**
  - 15 unit tests (5 new) over thousands of questions: every Cargo and Constellations answer worked out again from the numbers; every wrong choice computed from its mistake; a missing factor pair is never a square shown as "turned"; every Bingo call over 300 seeds per level has its answer on the card and unmarked; every Meteor Run fact is right.
  - The browser test `scripts/e2e-multiplication-space-quest.mjs` (66/66, 25 new) adds: a Cargo flight with crates, a Constellations flight with whole facts on the rocks, the night shift, the Bingo Boss (the card, a call on the card, a wrong square, three hints, marking squares to Bingo), the landing on the planet, back on the deck with the Boss beaten, Meteor Run (the clock runs, a right answer scores, time up clears the rocks, the best is saved), the mission list with nothing locked, four rows on the grown-ups page, and on a phone the whole Bingo card on screen with squares big enough to tap.
  - The flight runs at 53 frames a second on the test machine's software rendering.
  - `scripts/msq-tour.mjs` takes 70 screenshots at 1280×720 and 390×844 (every sector and level: question, wrong, hint, right; the boss; the landing; Meteor Run), all reviewed by eye.
- **Score: 9.1/10** (gameplay 2.2, learning 1.95, look and sound 1.35, ease of use 1.35, reliability 1.4, completeness 0.85). It loses points on:
  - the Constellations questions have no picture in flight (the top of the screen is empty), like Engines
  - the landing is a still scene with dialogue, not an animation of the fleet flying down
  - the debrief questions have no picture
  - the Bingo Boss is played on a card over the flight, so it feels less like a shooter than the sectors
  - Equation Balance Scale is still to come (its own PR)

##### Kit work for half 2 (after approval)

Only the Roman forum has the walking pieces (`walk`, `blocks`, `setTime`, `omit`). The station deck (Space Quest's home base) and the alien planet (the landing, and later the Balance Scale) need the same, following `ancient-kingdoms/forum.ts`. Space Quest also needs a new flight scene: top-down scrolling space at 24 pixels per tile, with the Star Station palette and glows. The Sunny Town games' build output must not change; it is checked after the kit work.

##### Site changes when it ships

- `/games/multiplication-space-quest` plays the new game.
- `/games/multiplication-bingo-bonanza` and `/games/multiplication-tables-adventure` redirect to it, and their listings are removed.
- `/games/equation-balance-scale` plays the new Balance Scale.
- New card pictures. The old HTML files stay until the Phase 4 cleanup, as for M6.

##### Checks it will ship with

- Unit tests for every job and level over 300+ random seeds:
  - one correct choice
  - every wrong choice tagged with its mistake and computed from it
  - every Bingo call's answer on the card
  - no negative numbers anywhere in the Balance Scale
  - every equation's two sides checked
- A browser test for each game. For Space Quest: the title, the deck, a flight in every sector (steering, a wrong rock, a hint that pauses the flight), upgrades, Bingo Boss, the landing, Meteor Run, a reload and the grown-ups page. For the Balance Scale: every job, the finale, a reload and the grown-ups page. Plus a frame-rate check of the flight scene (30+ fps).
- Screenshots at 1280×720 and 390×844, reviewed by eye, with extra contrast checks on the dark night shift.
- A score against the rubric (8.5 to pass).

### Phase 2: Science (14 games, from 21): IN PROGRESS (Body System Heroes, Solar System Explorer, Ocean Depth Diver, Fossil Dig Adventure, Animal Kingdom Match, Weather Wizard Battle, Ecosystem Building Tycoon and Pollution Solution Squad are COMPLETED ✅; 8 of 14 done)

Detailed learning specs are written at the start of this phase, aligned to NGSS. Proposed batches (merged games follow the merge map):

| Batch | Games |
|---|---|
| **S1 Space** | Solar System Explorer, Planet Explorer Quest |
| **S2 Earth** | Rock Cycle Racing, Fossil Dig Adventure, Volcano Explorer Lab (activity), Weather Wizard Battle, Water Cycle Journey (activity) |
| **S3 Life** | Animal Kingdom Match, Plant Growing Championship, Body System Heroes, Ecosystem Building Tycoon |
| **S4 Ocean and environment** | Ocean Depth Diver, Ocean Conservation Heroes, Pollution Solution Squad |
| **S5 Matter and chemistry** | States of Matter Mixer, Crystal Cave Chemistry |
| **S6 Forces, energy and waves** | Magnet Power Puzzle, Simple Machines Construction, Simple Machines Lab (activity), Light Laboratory Escape, Sound Wave Surfer |

#### S3 first: Body System Heroes, the owner's inside-the-body idea: PLAN APPROVED (2026-10-12), look APPROVED, COMPLETED ✅ (half 1 in PR #228, half 2 in PR #229, merged 2026-10-13)

The owner proposed a new Science game: children fly a microscopic ship through the human body, learn what each organ does, find out which germ is making it sick, then heal it and earn upgrades, mission by mission, with a sense of growth like *Spore*. One mission is the flu: learn how it spreads and why handwashing matters, then clear the germs from the lungs.

The review (2026-10-12) scored the idea as first described at about **7.95/10**: a strong hook, but the learning came before the play instead of driving it. With the changes below, the projected score is about **9.2**. The owner liked the direction and answered:

- **World:** Star Station, with a **new "inside the body" setting** in that world (one style per world, many settings).
- **How the flying plays:** **free exploring in all directions**, like *Spore* (not a vertical shooter).
- **Replace Body System Heroes:** the new game takes over the slug `body-system-heroes` (the same web address), and the grades widen from 4–5 to **3–5**.
- **Names:** draft them (below) for the owner to pick.

##### What the original does

- **Teaches:** grades 4–5, five body systems (heart and blood, lungs, digestion, brain and nerves, muscles and bones) as twelve multiple-choice questions, two per system, with points and a health bar. One level, no hints, no explanations, emoji art.
- **Keeps:** the facts that are right. The heart pumps blood; red blood cells carry oxygen; we breathe in oxygen; oxygen enters the blood in the lungs; most digestion happens in the small intestine; stomach acid helps break down food; the brain is the control center; nerves carry messages; adults have 206 bones; the skull protects the brain.
- **Drops or fixes two wrong facts:**
  - "How many muscles does it take to smile?" is a myth with no real answer. **Dropped.**
  - "Which muscle never gets tired? → the heart" is too simple. **Fixed** to the true fact: heart muscle rests a little between every beat.
- **Missing against the standard:** levels, wrong answers built from real mistakes, hints, debriefs, the pixel art, sound, a phone layout, saving and the grown-ups page.

##### The game

- **Setting:** the Star Station's med bay (home base), and the new **inside-the-body setting** of Star Station. Each organ is its own area to fly around: the tiny air sacs of the lungs, the tunnels of the blood vessels, the stomach and the gut, the gums and teeth, a scraped patch of skin and the nerve network of the brain. The 16-bit Star Station look, 24 pixels per tile, glowing and colorful, never gory.
- **Characters (drafts for the owner to pick from; see the choices below):** a host scientist in the med bay who shrinks the ship and briefs each mission; a tiny co-pilot who rides along, scans cells and gives hints; the patient, a friendly station crew member who is feeling unwell (the body we fly through); good cells who help (white blood cells, red blood cells, the gut's good bacteria); and the **Grime Gang**, goofy, gloopy germ villains (one per mission), never scary.
- **How it plays:** each mission has five beats.
  1. **Briefing in the med bay:** the host shows the patient's symptoms and the organ on a body map, with one or two facts about what the organ does.
  2. **Shrink and explore:** the ship flies freely in every direction around the organ. Children steer by **how the organ works**: air flows one way into the lungs, blood flows one way through the heart (the valves close behind you), and food moves through the gut.
  3. **Scan and diagnose:** the co-pilot scans cells. The child answers what is wrong (virus or bacteria? which organ part?) before healing. This is where most questions live.
  4. **Heal:** use the right defense on the germs while protecting the good cells. Zapping the gut's good bacteria hurts your score.
  5. **Back in the med bay:** a quick **healthy-habit mini-game** (for example, scrub hands for 20 seconds: the length of "Happy Birthday" sung twice), a talk-it-through debrief, a "wanted poster" for the germ (the body remembers it) and a ship upgrade.
- **The *Spore* feeling:** the **ship grows** mission by mission with the body's own defenses as upgrades:
  - **Scanner** (start): reads cells and shows what each organ does
  - **Mucus net** (lungs): traps germs, like the sticky lining of the airways
  - **Cilia sweepers** (lungs): tiny brushes that sweep trapped germs out
  - **Antibody darts** (gut, heart): stick only to the matching germ, like a key in a lock (a shape-matching puzzle)
  - **White blood cell escorts** (heart and blood): friendly cells that follow the ship and help
  - **Fever booster** (finale): the brain turns up the heat to slow germs down

  The **body map** fills in as organs heal, like *Spore*'s galaxy. Healed organs stay open to explore freely and collect **body fact cards**.
- **Modeled on:**
  - **Library Rush** for free movement in every direction and enemies that swarm
  - **Multiplication Space Quest** for the ship, the flight controls and the Star Station look
  - **Equation Balance Scale** for the walking hub, the jobs and the finale pattern

##### Missions (grades 3–5)

| Mission | Organ | The problem (the germ) | What it teaches | Healthy habit |
|---|---|---|---|---|
| 1 | Skin | A scraped knee lets bacteria in | Skin is the body's biggest organ and its first wall; a scab protects the cut while it heals | Clean a cut, cover it, don't pick the scab |
| 2 | Mouth and teeth | Cavity bacteria feast on sugar and make acid | Teeth start digestion by chewing; acid from bacteria makes holes in enamel | Brush twice a day, fewer sugary snacks |
| 3 | Nose and lungs | **The flu** (a virus) | The airway (nose → windpipe → lungs → tiny air sacs), where oxygen enters the blood | **Wash hands for 20 seconds**, cough into your elbow, rest |
| 4 | Stomach and gut | Food-poisoning bacteria (and the good gut bacteria to protect) | Chewing → stomach acid → small intestine (where most digestion happens) → large intestine; most gut bacteria are helpers | Wash hands before eating, cook food well |
| 5 | Heart and blood | A germ riding through the blood | The heart has four chambers and pumps one way; red blood cells carry oxygen; white blood cells fight germs and are made in the bone marrow | Exercise keeps the heart strong |
| Finale | Brain and nerves | **The Big Defense:** the whole body works together | The brain is the control center: nerves carry its messages, the skull protects it, and it can turn on a fever to fight germs | Sleep, and tell a grown-up when you feel sick |

##### Learning design

| Mission | Level 1 (grade 3) | Level 2 (grade 4) | Level 3 (grade 5) | Standards |
|---|---|---|---|---|
| Each mission | **Name it:** which part is this, and what does it do? ("Which part takes in oxygen?") | **How it works:** put the steps in order or follow the path (nose → windpipe → lungs → air sacs; chew → stomach → small intestine) | **Cause and effect across systems:** what happens if this part is sick or missing? ("The lungs can't get oxygen into the blood. What happens to the muscles?") | NGSS **4-LS1-1** (internal structures support survival), **5-LS1-1** stretch and **MS-LS1-3** as a top-level preview (body systems working together); National Health Education Standards 1 and 7 (disease prevention, healthy habits) |

- **Mistakes the wrong answers come from:**
  - *Antibiotics cure the flu:* they work on bacteria, not on viruses like the flu.
  - *All germs are bad:* most of the bacteria in the gut are helpers.
  - *You catch a cold or the flu from cold weather:* you catch it from a virus, spread by coughs, sneezes and hands.
  - *Rinsing hands with water is enough:* soap and 20 seconds of scrubbing remove the germs.
  - *The stomach does all the digesting:* most digestion happens in the small intestine.
  - *Lungs are like two empty balloons:* they are made of millions of tiny air sacs.
  - *Blood in your veins is blue:* blood is always red; veins only look blue through skin.
  - *A fever is the sickness:* a fever is the body fighting the germs.
  - *The brain only does thinking:* it also runs breathing and the heartbeat without you thinking about it.
  - *A scab is bad, so pick it off:* the scab protects the cut while new skin grows.
- **Diagnose before healing:** the scan asks what the problem is (a virus or bacteria? which part of the organ?) and which defense will work. The wrong defense bounces off, with a sentence why: "Antibody darts only stick to the germ they match. This one has a different shape."
- **Hint ladder:**
  1. A nudge from the co-pilot: "What does this organ do? Look at where the air is flowing."
  2. A picture: the ship's scanner shows the organ diagram with the right part glowing.
  3. The answer outlined, with its reason.
- **Debriefs** (one per mission, the child picks the best reason):
  - Skin: "Why does a cut need to be cleaned and covered?"
  - Mouth: "Why do sugary snacks make cavities more likely?"
  - Lungs: "Why does washing your hands help stop the flu?"
  - Gut: "Why didn't we zap the good bacteria?"
  - Heart: "Why does the blood need to flow in one direction?"
  - Finale: "How did the brain help the whole body fight back?"
- **Progress and finale:**
  - 5 stars per mission heals that organ on the body map and gives a ship upgrade (done after 5 stars and level 2, or 12 questions, so a child who struggles still finishes).
  - **The finale, The Big Defense:** in the brain, a message race along the nerves calls every defense the ship has collected to the patient's aid. The patient gets well, the crew cheers in the med bay, and the game tells the site it is complete.
  - **Replay:** free exploring in every healed organ to collect body fact cards, and harder levels.
- **Difficulty change from the original:** from one level of twelve recall questions (grades 4–5) to three levels across grades 3–5: naming parts, then how each organ works, then how the body systems depend on each other. Healthy habits are tied to each germ. Every wrong answer is named and explained.
- **Kid-friendly rules:**
  - The germs are goofy and gloopy, never scary. No blood, gore or needles.
  - Being sick is normal; nobody is blamed for catching a germ. The message is "tell a grown-up."
  - The grown-ups page says it is a learning game, not medical advice.
- **Facts checked against:** CDC (handwashing and how flu spreads), NIH MedlinePlus, Nemours KidsHealth, NIH NIDCR (teeth and cavities) and the Smithsonian. They are listed in the grown-ups page credits.

##### How it would be built (three steps, each with an owner look)

1. **Look development for the new setting** (like W0 and W1 for the other settings): a preview page with the med bay, the ship, the co-pilot, two Grime Gang germs and three inside-the-body areas (the lungs' air sacs, a blood vessel tunnel, the stomach). The owner approves the look before the game is built. The setting goes into the world kit as `inside-body`, part of Star Station; the other games stay byte-for-byte unchanged.
2. **Half 1:** the med bay hub, free flight in every direction (keys, mouse and touch: drag to steer on a phone), scanning, the first three missions (skin, mouth, lungs with the flu), the first ship upgrades, the body map, saving and the grown-ups page.
3. **Half 2:** the gut and heart missions, the finale, free exploring and body fact cards, the site listing (replacing the old game at the same address), the card picture and the final score.

**Owner answers (2026-10-12):** "Go with your picks and start the look preview." So:
- the ship is the **Micro-Scout**
- the host is **Dr. Ama Okafor**, the station's doctor and inventor of the shrink beam
- the co-pilot is **Nib**, a tiny round nanobot with one big eye
- the patient is **Commander Ayo** from Multiplication Space Quest
- the germs are the **Grime Gang**: Sniffles, Plaque Jack, Scrapes McGee, Queasy Louie and the Blood Bandit
- the title stays **Body System Heroes**

The plan is approved, and the look preview for the new setting comes first.

##### Look preview: APPROVED (2026-10-12)

The new **inside-the-body setting** of Star Station and the cast, on the look development pages (dev server only, not in the site build: `npm run games` in the repo root, then `/lookdev/#body-cast`, `#body-lungs`, `#body-blood` and `#body-stomach`):
- **The cast sheet:**
  - the Micro-Scout, resting, thrusting and facing left
  - Nib, in flight and in the talk box (happy and thinking)
  - Dr. Ama Okafor, in a white coat and teal headwrap, with a portrait
  - Commander Ayo, the patient
  - two of the Grime Gang: Sniffles the flu virus (covered in knobby spikes, like the real virus) and Plaque Jack the cavity bacteria (a rod with a sugar-cube hat)
  - the body's helpers: red blood cells, a white blood cell, good gut bacteria, oxygen bubbles and mucus
  - the med bay: the shrink beam with the Micro-Scout being shrunk, the med bed, and the body map with the lungs lit
- **Three areas to fly in** (Three.js scenes at 24 pixels per tile, with the Micro-Scout flying a loop and Nib alongside, plus a talk box from Nib):
  - **the lungs:** an airway lined with cilia across the middle, bunches of air sacs wrapped in tiny blood vessels, oxygen bubbles drifting by, mucus, and three Sniffles
  - **a blood vessel:** red blood cells streaming one way, flow streaks on the vessel wall, and a white blood cell on patrol
  - **the stomach:** soft folds, a glowing pool of stomach acid with rising bubbles, bits of food, the valve that opens into the small intestine, and good gut bacteria waiting there
- **Code:**
  - `src/kit/worlds/star-station/body-art.ts` (the cast and props)
  - `src/kit/worlds/star-station/body.ts` (the settings `body-lungs`, `body-blood` and `body-stomach`)
  - `src/lookdev/body.ts` (the pages)
  - `scripts/body-lookdev-shots.mjs` (screenshots)

  The new settings are **not in the shared settings list yet**, so the finished games' built files are byte-for-byte unchanged. They join the list when the game is built.
- **Fixed after looking at the screenshots:**
  - the camera showed mostly the back wall instead of the floor where the ship flies
  - the lungs' air-sac pattern was too busy
  - the air-sac bunches stood on stems like trees
  - the stomach's folds were too bold
  - Dr. Ama had the same hair puffs as the default player (now a teal headwrap)

##### Half 1: BUILT and MERGED (2026-10-12, PR #228)

The owner approved the look ("I like the look of the inside of the body and it's kid friendly. The germs aren't scary, and the ship looks good") and asked for half 1.

**What a child does:**
1. **The med bay** (the station deck, walked like the other Star Station games). Dr. Ama Okafor explains that Commander Ayo is sick. Nib the nanobot says hello. The body map on its stand shows which parts are healed. Talk to Dr. Ama or step onto the shrink beam to pick a mission.
2. **The dive.** The Micro-Scout shrinks and flies inside Commander Ayo. It flies freely in every direction: arrow keys or WASD, holding the mouse (the ship flies toward it), or the touch pad on a phone. In the lungs the air flow gently pushes the ship.
3. **Scan three spots.** Each glowing ring opens a question from Nib about what this part of the body does. A wrong answer is crossed out, with one sentence about the mix-up. Hints come in three steps: the first two never give the answer away, the third outlines it. Leave closes the question and the spot stays open for later.
4. **The germs' nest.** It stays locked until the three spots are scanned. Then Nib asks a question about the germ (for example, why we rinse a scrape, or why antibiotics do not work on the flu).
5. **The heal.** The germs scatter. Fly close and the ship's cleaning beam zaps them. Germs bump the ship, but nothing is ever lost. When they are all gone, the spot glows green and a ring takes the ship home.
6. **The healthy habit**, back in the med bay (the first time, and again from the body map):
   - **Skin:** rinse the dirt out of a scraped knee with water, then put on a bandage.
   - **Mouth:** brush the plaque off every tooth (two minutes of brushing, sped up to 15 seconds).
   - **Lungs:** scrub every germ off both hands with soap for a real 20 seconds ("Happy Birthday" sung twice). It cannot be finished early, even when every germ is gone.
7. **Healed!** After 5 stars (and level 2, or 12 questions), Dr. Ama asks one debrief question. Then the organ lights up on the body map, a "germ file" (a wanted poster: what it is, where it lives, how to stop it) opens, and the ship gets an upgrade.

**The three missions and their upgrades** (the plan's upgrade list was matched to the missions that come first):

| Mission | Germ | Upgrade earned | What it does |
|---|---|---|---|
| The Scraped Knee (skin) | Scrapes McGee (bacteria) | **White blood cell escort** | A white blood cell flies along and zaps germs too |
| The Sugar Trap (mouth and teeth) | Plaque Jack (cavity bacteria) | **Saliva wave** (E, Space or the Wave button) | A wave that washes over nearby germs, then fills up again |
| The Flu (nose and lungs) | Sniffles (the flu virus) | **Mucus net** | Sticky mucus that slows germs down, like the lining of the airways |

The gut, heart and brain missions show on the body map as "coming soon".

**Questions:** 18 per mission (54 in all): 6 per level, 4 about the body part (scan) and 2 about the germ (nest). Every wrong answer names a mix-up (for example "virus or bacteria", "antibiotics for a virus", "cold weather causes the flu", "water is enough", "pick the scab"). The grown-ups page shows each mission's most common mix-up. The standards are NGSS 4-LS1-1 (structures and their jobs) and the National Health Education Standards 1 and 7 (health facts and healthy habits), with a preview of MS-LS1-3 (body systems working together). Facts were checked against the CDC, NIH MedlinePlus, Nemours KidsHealth and the American Dental Association.

**Code:**
- `games-src/adventures/body-system-heroes/` (the page)
- `src/games/body-system-heroes/`:
  - `game.ts` (the flow)
  - `world.ts` (the med bay)
  - `flight.ts` (the dive)
  - `habit.ts` (the habit games)
  - `problems.ts` (the questions)
  - `content.ts` (the words)
  - `art.ts`, `save.ts`, `music.ts` and the CSS
- The kit gained the skin and mouth areas (`body-skin`, `body-mouth`) and Scrapes McGee. The body settings are still kept out of the shared settings list.
- Adding a new game makes the bundler reorder the shared code files, so their names change. The finished games' own code is unchanged, and all 12 games were loaded in a browser with no errors.

**Checks:**
- 7 unit tests for the questions. They check:
  - the wording rule (facts first, one question, short sentences)
  - that hints never contain the answer
  - that there are no he/she pronouns
  - that a question doesn't repeat until all have been shown
- A browser playthrough of the whole of half 1, with real keys, mouse and scrubbing (`scripts/e2e-body-system-heroes.mjs`, 52/52 checks, including a phone check).
- A screenshot tour (`scripts/bsh-tour.mjs`) at desktop and phone size.
- 34 fps in the lungs with software rendering (the slow worst case on this machine).

**Fixed after looking at the screenshots:**
- the knee in the clean-and-cover game looked like stripes (it is now a leg seen from the front)
- the healed spot now glows green with a burst of sparkles
- on a phone, the action button now sends the saliva wave
- "practise" became "practice"

**Provisional score: 8.7/10:**
- gameplay and feel 2.15/2.5 (no finale until half 2)
- learning 1.85/2.0
- visual and audio 1.35/1.5
- usability 1.35/1.5
- technical 1.35/1.5
- completeness 0.65/1.0 (three of six missions, not yet listed on the site)

**Not yet:** the game is not listed on the site until half 2, so the old Body System Heroes still plays at its address.

##### Half 2: COMPLETED ✅ (built 2026-10-12, owner merged PR #229 on 2026-10-13)

The owner merged half 1 and asked for half 2.

**The two new missions:**

| Mission | Germ | Area | What is new in the play | Habit | Upgrade |
|---|---|---|---|---|---|
| The Tummy Trouble (stomach and gut) | Queasy Louie, food-poisoning bacteria in a chef's hat | the stomach | Good gut bacteria wander near the germs. The beam zaps whatever cell is closest, so the child steers until the germs are closer than the helpers. Hitting a helper only pauses the beam, with a line from Nib. | Keep food safe: rinse the dirt off fruit and vegetables, then put the milk in the fridge | **Gut buddies**: two good bacteria fly with the ship and slow nearby germs |
| The Blood Bandit (heart and blood) | The Blood Bandit, a germ in a bandit mask riding a red blood cell | a blood vessel | The blood flows one way and pushes the ship in beats, about 72 a minute | Get moving: a jump-rope game, where every jump raises the heart rate from 80 to up to 140 beats a minute | **Antibody darts**: every few seconds a dart sticks to one germ, and the beam clears it twice as fast |

(The plan's upgrade list was matched to the missions: the white blood cell escort came from the skin in half 1, and "cilia sweepers" and the "fever booster" were folded into the mucus net and the finale's fever.)

**The finale, The Big Defense** (opens when the five organs are healed):
- **The brain:** a new area of the inside-the-body setting (`body-brain`). Its floor is soft folds of brain tissue, crossed by nerve cells and glowing nerve paths with sparks (messages) running along them, and the skull sits at the back.
- **The nerve relays:** five relays light up one at a time. Each asks a "whole body" question, and answering sends the brain's call to one part of the body (the skin, the airways, the bone marrow, the stomach, then a fever for the whole body).
- **The last stand:** the whole Grime Gang comes out together, every upgrade helps, and the fever slows every germ down.
- **The ending:** back in the med bay comes the last debrief ("How did the brain help the whole body fight back?"). Then Commander Ayo is well, the crew cheers, the Grime Gang's germ file is added, and the game tells the site it is complete.

**Free exploring and body fact cards:**
- Every healed part of the body has an **Explore** button on the body map: fly in with no questions and no germs.
- Find the three gold **fact cards** in each part (18 in all, for example "Your heart beats about 100,000 times a day").
- The body map keeps the collection.

**On the site:** the game is now listed at its old address (`/games/body-system-heroes`, grades 3–5) and replaces the old game. Its card picture shows the Micro-Scout and Nib flying through the airway toward three Sniffles.

**Questions:** 108 in all, 18 per mission (6 per level). The gut and heart add mix-ups such as "all bacteria are bad", "blood in the veins is blue" and "the heart gets tired and stops to rest". The finale adds "the brain only does thinking". The 7 unit tests now check all six missions.

**Code:**
- `src/kit/worlds/star-station/body.ts` gained the brain area (`BRAIN_NEURONS`, `BRAIN_PATHS`).
- `body-art.ts` gained Queasy Louie, the Blood Bandit and a nerve cell.
- In the game folder:
  - `flight.ts` gained the helpers, buddies, darts, pulse, relays, fever and fact cards
  - `habit.ts` gained the food game and the jump-rope game
  - `content.ts` gained the missions, the relays and the fact cards
- The body settings are still kept out of the shared settings list.

**Testing:** `scripts/e2e-body-system-heroes.mjs` passes 73 of 73 browser checks with no console errors. It plays the whole game from a new save: every mission, both new habits, the finale, free exploring, the body map, the grown-ups page and the save. The tour (`scripts/bsh-tour.mjs`) screenshots were reviewed. There are 180 game unit tests and 94 site tests.

**Two speed fixes found while testing:**
- **Graphics memory:** each dive used to build a new copy of its body area and never freed the old one, so the game got slower after many dives (44 down to 24 frames a second after 12 dives). Each body area is now built once and reused, and everything made for a dive goes in one group that is freed when the next dive starts. It stays at about 50 frames a second.
- **The fever glow:** the kit draws a glow one pixel at a time. The finale's fever glow is wide enough (576 pixels) that the browser hands that drawing to the graphics chip, and on computers without a strong one (including the test browser) the finale dropped to half a frame a second. The game now builds that one glow with all its pixels in one step (`feverPool` in `flight.ts`), and the finale runs at about 40 frames a second. Every other glow in the game is under 256 pixels and is not affected. The kit's `glowCanvas` was left alone so the finished games stay unchanged.

**Self-score (provisional, the owner decides): 9.2 / 10.** It is the biggest game so far: six missions, two new kinds of play in the gut and heart, a finale that ties the body systems together, and free exploring with fact cards. It is held back by reading load for grade 3 in the finale's "whole body" questions.

##### Choices for the owner (answered above)

1. **The ship's name** (drafts):
   - **Micro-Scout** (recommended: says what it does, easy to read aloud)
   - **The Pocket Comet** (fun and space-y)
   - **The Tiny Titan** (sounds brave)
2. **The host**, the med bay scientist who shrinks the ship and briefs each mission (drafts):
   - **Dr. Ama Okafor**, the station's doctor and inventor of the shrink beam (recommended)
   - **Medic Rio Tan**, a young station medic on their first big case
   - **Professor Bea Quill**, an excited scientist who loves body facts
3. **The co-pilot**, who rides in the ship, scans cells and gives hints (drafts):
   - **Nib**, a tiny round nanobot with one big eye (recommended: a robot fits Star Station and can't be confused with a germ)
   - **Dot**, a friendly white blood cell who joined the crew
   - **Zip**, a speedy little scanner drone
4. **The patient** (drafts): **Commander Ayo** from Multiplication Space Quest (recommended: links the two Star Station games), or a new crew member such as **Chef Bruno**.
5. **The Grime Gang** (germ villain drafts):
   - **Sniffles** the flu virus
   - **Plaque Jack** the cavity bacteria
   - **Scrapes McGee** for the cut
   - **Queasy Louie** for food poisoning
   - **The Blood Bandit** for the heart mission
6. **The title:** keep **Body System Heroes** (the same name and address), or rename it, for example **Micro-Scout: Inside the Body**. The address stays the same either way.


#### S1 Space: Solar System Explorer: COMPLETED ✅ (owner merged PR #231 on 2026-10-17; both halves, 9.3/10)

> Source: the old site games `public/games/solar-system-explorer.html` (grades 2–5) and `public/games/planet-explorer-quest.html` (grades 3–5). They merge into one game at the surviving slug **`solar-system-explorer`**, grades **2–5**; `/games/planet-explorer-quest` redirects to it.
>
> The owner picked this game on 2026-10-13 (option A: the Star Station world is already built, and it finishes the S1 Space group with one game). **Wild Lands, the nature world, comes right after it** (owner, 2026-10-13), because most of S2–S4 belongs there.

##### What the originals do (studied 2026-10-13)

- **Solar System Explorer** (grades 2–5) shows the 8 planets in order, one fact each, then one recall question per planet ("Which planet is the Red Planet?"). There's one level and a skip button. A wrong answer only shows the right one and moves on. Emoji art, no saving.
- **Planet Explorer Quest** (grades 3–5) shows a click-to-fly map of the solar system with a ship. Each planet opens a fact card (distance from the Sun, day length, year length, moons), one "why" question with a short explanation, and a fun fact. Its fuel counter goes down but never matters, and the orbits are drawn evenly spaced, which hides the real pattern (the gaps grow hugely farther out).
- **Keeps:** the planet order and each planet's headline fact (Mercury smallest and closest; Venus hottest with thick clouds; Earth with liquid water and life; Mars red from rusty soil, with the biggest volcano; Jupiter biggest, with the Great Red Spot storm; Saturn's rings of ice and rock, and it's less dense than water; Uranus on its side; Neptune windiest, found by math first). Also the "why" questions and the fact cards (distance, day, year), which become the planet postcards.
- **Fixes (facts that are wrong or out of date, checked against NASA):**
  - *"Mercury is the fastest planet because it has less distance to travel."* That explains its short **year**, not its **speed**. It moves fastest because the Sun's gravity pulls hardest close in. **Fixed.**
  - *Uranus: "rotates on its side" vs the wrong answer "rotates backwards".* Uranus really does spin backwards too (like Venus), so that wrong answer is also true. **Fixed** with a wrong answer that is really wrong.
  - *The Great Red Spot "has been raging for over 400 years".* NASA says it has been watched since at least the 1830s, so that is more than 150 years. Older sightings are uncertain. **Fixed** to "more than 150 years".
  - *Olympus Mons is "3 times taller than Mount Everest".* NASA says about two and a half times. **Fixed.**
  - *Moon counts* (Jupiter "95+", Saturn "146+", Uranus 28). These are out of date: in 2025 NASA counted 274 for Saturn, and Uranus got a 29th. **Replaced** with "dozens" or "hundreds", and "scientists keep finding more", which teaches something true about science.
  - *"Day length: 59 Earth days" (Mercury), "243" (Venus).* Those are one full **spin**. Sunrise to sunrise is longer (176 Earth days on Mercury). The postcards say "one spin" so the numbers stay right.
- **Missing against the standard:** levels, wrong answers built from real mistakes, hints, debriefs, anything about the Sun, stars, day and night, shadows or gravity (the grade 5 standards), the pixel art, sound, a phone layout, saving and the grown-ups page.

##### The game

- **Setting:** the **Star Station observatory**, a new walking area on the station (part of the Star Station world): a big glass dome with a telescope, a working model of the solar system (an orrery), a globe lab and a planetarium. From the observatory the ship hops to the planets on Navigator Sol's star map. The 16-bit Star Station look, 24 pixels per tile. Rocky planets reuse the alien-planet setting's walking pieces with each planet's own colors and sky (grey craters on Mercury, orange haze on Venus, red dust on Mars). The giant planets get a cloud-dive view instead, because **there's no ground to land on**.
- **Characters (drafts for the owner to pick from; see the choices below):**
  - **Host: Navigator Sol**, "Keeper of the Star Map" from Multiplication Space Quest, now running the observatory. This links the Star Station games.
  - **Station helpers, one per station:** an astronomer at the planetarium, an Earth scientist at the globe lab, and a launch engineer at the launch bay.
  - **Sidekick:** a small probe robot that flies the planet hops with you, takes the postcards and gives hints. It is the star of the finale.
  - Commander Ayo, Dr. Ama and Gloop can appear at the finale's star party.
- **How it plays:** walk the observatory and talk to people with a "!" over them, as at the outpost in Equation Balance Scale. Each station is a hands-on **space model** you play with, not a quiz panel:
  1. **The Orrery (Planet Tour):** drag the planets onto their orbits in the right order. Then the model runs, and you can see that close planets go round faster. From here, **hop to a planet** on the star map (a short hop, not a shooter). On a rocky planet you drive the probe's little rover over a patch of ground (people could not survive on Venus or Mercury, but robots have landed on them) to find three things: a sample, a fact card and a question. On a giant planet the probe dives through the cloud bands. Every planet visited adds a **planet postcard** to your album. This is where Planet Explorer Quest lives on.
  2. **The Sunrise Lab (day and night):** a big globe with a tiny pixel town on it and a lamp for the Sun. Turn the crank to spin Earth and watch the town go from sunrise to night. Then the **shadow puzzles**: drag the Sun across the sky over a flagpole and pick where its shadow falls and how long it is.
  3. **The Star Dome (the Sun and stars):** a planetarium. Find out the Sun is a star, why it looks so much bigger and brighter than the others (two lamps at different distances), and turn the season dial to see which star pictures are up on winter nights and on summer nights.
  4. **The Launch Bay (gravity and orbits):** a launch cannon on a little planet. Too slow and the probe falls back; just right and it falls *around* the planet: that's an orbit. Drop balls from people standing all around a globe: "down" always means toward the middle. Farther planets take longer to go round, so their years are longer.
- **Finale: The Grand Tour.** Plot the probe's route from the Sun out to Neptune in order, then launch. The probe flies past each planet (a gentle flyby where you tap to take its photo, with one mixed question from every station). At the edge it turns round to take a picture of Earth as a tiny dot, like the real Voyager 1 "Pale Blue Dot" photo from 1990. Then the dome opens at night for a **star party** where the whole crew looks at your photos, and the game tells the site it's complete.
- **Replay:** the postcard album (8 planets, plus the Sun, the Moon and Pluto as a dwarf planet), harder levels, and every model stays free to play with.
- **Modeled on:**
  - **Equation Balance Scale** for the walking hub on Star Station, the jobs with a scale you drag things onto, and the finale pattern
  - **Multiplication Space Quest** for the star map, the ship and the landing on the alien planet
  - **Shape Town Builders** for drag-to-place building (the orrery)

##### Learning design

The space standards in NGSS sit in grade 1 (patterns of the Sun, Moon and stars) and grade 5 (the Sun is a star, day and night, shadows, seasonal stars, gravity). So **level 1 is grades 2–3** (names, order, the basic patterns), **level 2 is grade 4** (comparing and explaining patterns), and **level 3 is grade 5**, with a little middle-school preview (scale, why we have seasons).

| Station (helper) | Skill | Level 1 (grades 2–3) | Level 2 (grade 4) | Level 3 (grade 5) | Standards |
|---|---|---|---|---|---|
| The Orrery (Navigator Sol) | The planets: order, kinds, what makes each one special | Name the planet from its picture and one fact; put Mercury to Mars in order | All 8 in order; rocky planets vs giant planets; the planet-postcard "why" questions (why is Mars red?) | Patterns and scale: farther out = colder and slower, with Venus as the trap; you can't land on a giant; how far apart they really are | 5-ESS1-1 (stretch), MS-ESS1-3 (scale, preview) |
| The Sunrise Lab (Earth scientist) | Day and night, and shadows | Day on the side facing the Sun; the Sun rises in the east and sets in the west | Earth spins once a day, so the Sun only *seems* to move; a shadow points away from the Sun | Shadow length through the day (long in the morning, shortest near midday, long again in the evening); which way it points at each time | 1-ESS1-1, **5-ESS1-2** |
| The Star Dome (astronomer) | The Sun and other stars | The Sun is a star; stars are still there in the daytime, the Sun's light just hides them | The Sun looks biggest and brightest because it is the closest star; the Moon shines with reflected sunlight | Some star pictures are seen only in some seasons, because Earth goes round the Sun (Orion on winter nights, Scorpius on summer nights, from the northern half of Earth) | 1-ESS1-1, **5-ESS1-1**, **5-ESS1-2** |
| The Launch Bay (launch engineer) | Gravity, orbits and years | Gravity pulls things down; one trip round the Sun = one year | "Down" means toward the middle of Earth, everywhere on Earth; farther planets have longer years | Orbits: moving sideways fast enough, the probe falls *around* the planet; astronauts float because they are falling round Earth, not because there's no gravity; seasons come from Earth's tilt, not its distance from the Sun (preview) | **5-PS2-1**, MS-ESS1-1 (seasons, preview) |

- **Mistakes the wrong answers come from:**
  - *The Sun moves around Earth:* day and night come from Earth spinning.
  - *The Sun goes away at night:* it is shining on the other side of Earth.
  - *The closest planet is the hottest:* Venus is hotter than Mercury, because its thick air traps heat.
  - *The Sun isn't a star (or it's the biggest star):* it's a medium-sized star that looks big because it's close.
  - *Stars aren't there in the daytime:* the bright sky hides them.
  - *Seasons happen because Earth gets closer to the Sun:* it's the tilt. Earth is actually closest to the Sun in early January, during northern winter.
  - *The planets are evenly spaced:* the gaps get much bigger farther out.
  - *A shadow points toward the Sun, or stays the same length all day.*
  - *People at the bottom of Earth would fall off:* "down" is always toward the middle.
  - *There's no gravity in space:* gravity keeps the Moon and the planets in orbit.
  - *You can land on Jupiter:* the giant planets have no solid surface to stand on.
  - *Pluto is the ninth planet, or the Moon is a planet:* Pluto has been a dwarf planet since 2006, and the Moon goes round Earth.
- **Hint ladder:**
  1. A nudge from the probe: "Where is the Sun's light shining?"
  2. A picture: the station's own model shows it, such as the globe with the lit half glowing, the orrery with one orbit lit, two lamps at different distances, or the probe's path curving round the planet.
  3. The answer outlined, with its reason.
- **Debriefs** (one per station, the child picks the best reason):
  - Orrery: "Mercury is closest to the Sun. Why is Venus hotter?"
  - Sunrise Lab: "Why does the Sun seem to cross the sky every day?"
  - Star Dome: "Why does the Sun look so much bigger and brighter than other stars?"
  - Launch Bay: "Why doesn't the probe in orbit fall back down?"
- **Progress and finale:** 5 stars per station lights one of the dome's four big **telescope lenses**. A station counts as done after 5 stars and level 2, or after 12 questions, so a child who struggles still finishes. All four lenses unlock the Grand Tour. Planet postcards fill the album as you go.
- **Question wording** (the owner's rule from 2026-10-10): short sentences, facts first, then one plain question, in words that match the picture, with no game jargon. For example: "The Sun is on this side. Which side of Earth has day?"
- **Difficulty change from the original:** from one level of 8 recall questions to three levels across grades 2–5 and four skills. The old games only covered planet facts. The new one adds the grade 5 standards on the Sun, stars, day and night, shadows and gravity, with hands-on models, named mistakes, hints and debriefs.
- **Facts checked against:** NASA Science (Solar System Exploration, planet fact sheets, Voyager), the NASA Space Place pages for kids, NOAA (seasons) and the IAU (Pluto as a dwarf planet). They're listed in the grown-ups page credits.

##### How it would be built (three steps, each with an owner look, as for Body System Heroes)

1. **Look preview:** a lookdev page with the observatory (the dome, telescope, orrery, globe lab, planetarium and launch bay), the cast, the probe, the star map, two rocky planet surfaces (Mars and Mercury) and one giant planet's cloud dive (Jupiter). The owner approves the look before the game is built. The observatory goes into the world kit as a new Star Station setting; the other games stay byte-for-byte unchanged.
2. **Half 1:** the observatory, the Orrery with the star-map hops, all 8 planet stops and the postcard album, the Sunrise Lab, saving and the grown-ups page.
3. **Half 2:** the Star Dome, the Launch Bay, the Grand Tour finale and star party, the site listing (with `/games/planet-explorer-quest` redirecting), the card picture and the final score.

##### Choices for the owner

1. **The kind of game:**
   - **(a) Walking observatory with hands-on space models, plus short hops to the planets** (recommended). It plays differently from the last two games, which were both flying games, and the models are what actually teach the grade 5 ideas (spinning Earth, shadows, orbits).
   - **(b) Free flight round a big solar system**, like Body System Heroes, with each station on a planet. This is more action, but it would be the third flying game in a row, and day and night or shadows are hard to teach from a ship.
   - **(c) Just the orrery and star map** (a smaller game, like the old ones but deeper). It would be quicker to build, but it would score lower on variety and leave out the grade 5 standards.
2. **The host:** **Navigator Sol** from Multiplication Space Quest (recommended), or a new astronomer.
3. **The helpers** (drafts):
   - Star Dome astronomer: **Astronomer Lumi Reyes** (recommended), or **Stargazer Oona**
   - Sunrise Lab Earth scientist: **Dr. Kofi Mensah** (recommended), or **Professor Hana Ito**
   - Launch Bay engineer: **Engineer Tess Rocket** (recommended), or **Chief Bolt**
4. **The probe sidekick** (drafts): **Vee** (recommended: short for Voyager, and easy to read aloud), **Comet** or **Blink**.
5. **The title:** keep **Solar System Explorer** (recommended; the same address either way), or something like **Sol's Observatory: Solar System Explorer**.
6. **Two halves**, with a quick look in between (recommended, as for the last games), or all at once.

**Owner answer (2026-10-15):** "This is a good use of updating the old games. I'll go with your picks." So:
- **(a)** the walking observatory with hands-on space models and short hops to the planets
- the host is **Navigator Sol**; the helpers are **Astronomer Lumi Reyes** (Star Dome), **Dr. Kofi Mensah** (Sunrise Lab) and **Engineer Tess Rocket** (Launch Bay)
- the probe is **Vee**
- the title stays **Solar System Explorer**
- built in **two halves**, with a look preview first

##### Look preview: APPROVED (2026-10-15: the owner said "Build half 1")

Open with `cd games-src/adventures && npm run dev`, then `/lookdev/#space-cast`, `#space-observatory`, `#space-mars`, `#space-mercury` and `#space-jupiter`. `node scripts/space-lookdev-shots.mjs` saves the screenshots to `test-output/space-lookdev/`.

- **The cast sheet:**
  - Vee (hovering, thrusting, facing left, blinking, and in the talk box)
  - the crew and the player
  - the Sun, the eight planets, the Moon and Pluto
  - the space models: the orrery running, the globe lab turning from day to night, the star projector, the launch cannon and the big telescope with its lenses dark and lit
  - Navigator Sol's star map and three postcards
  - the three finds and the Jupiter cloud dive
- **The observatory:** a domed room with an arched window onto the stars, the Milky Way, the Moon and Earth's blue edge. The telescope stands in the middle, with the models and their helpers round it, the Star Dome door on the left and the Launch Bay hatch on the right.
- **Mars:** rusty dust, dark boulders and craters, a butterscotch sky with a small Sun, and Olympus Mons as a long, low hill on the horizon. The rover, Vee and the three finds are there.
- **Mercury:** grey craters and long cliffs, a black sky even in the day, and a big Sun.
- **Jupiter:** Vee dives through cloud bands that blow in opposite directions. It gets darker deeper down, with lightning.
- **Code:**
  - `src/kit/worlds/star-station/space-art.ts` (the crew, Vee, the planets, the models, the star map and postcards)
  - `observatory.ts` (the observatory setting)
  - `surfaces.ts` (the planet stops and the cloud dive)
  - `src/lookdev/space.ts`
  - These are kept out of the shared settings list, so the other games stay unchanged (all 180 unit tests pass).

##### Half 1: BUILT (2026-10-15), APPROVED (2026-10-16: the owner said "It works now and plays well. Build half 2")

What a child can do now (not listed on the site yet; it opens at `/games/play/solar-system-explorer/index.html`; the address needs the `index.html`, because the site drops a slash at the end):

- **The observatory:** walk round the domed room with Vee following.
  - Navigator Sol stands by the big telescope. Its four lenses light up one per finished station, in each station's own color.
  - Lumi and Tess say their stations open soon (half 2).
- **The Orrery (Navigator Sol): 27 questions.**
  - Level 1: name a planet from its picture, and "which planet goes on the glowing ring" for the first four rings.
  - Level 2: all eight in order, rocky planets and giants, and the old games' "why" questions with the facts fixed.
  - Level 3: the patterns: longer years far out, Mercury fastest because the Sun's pull is strongest close in, Venus hotter than Mercury, no ground on a giant, the gaps grow, Pluto, cold Neptune.
  - The debrief: "Why is Venus hotter than Mercury?"
- **The Sunrise Lab (Dr. Kofi Mensah): 18 questions.**
  - A globe lit by a lamp. The lamp is on the right and the globe turns like the real Earth, so the town comes out of the night at the front: a sunrise.
  - A flagpole with East and West labels, for shadows.
  - Level 1: the lit half has day; sunrise in the east and sunset in the west; a shadow falls away from the Sun.
  - Level 2: one spin is about 24 hours; the Sun only seems to move; why we have night; which way a shadow points in the morning and the evening.
  - Level 3: shadow length through the day; a sundial; midnight on the far side of Earth.
  - The debrief: "Why does the Sun seem to cross the sky?"
- **The star map and all 8 planet stops.**
  - On Mercury, Venus, Earth and Mars, drive the rover to three finds: a sample (Vee says what it is), a fact card (distance, one spin, one year, moons) and a question.
  - On Jupiter, Saturn, Uranus and Neptune there is no ground, so Vee dives into the clouds. The child steers with the arrow keys or a finger to catch the three finds. It gets darker deeper down, with lightning.
  - Three finds earn a postcard for the album (B).
  - Leaving early keeps the finds already collected.
  - New surfaces for Venus (an orange sky with the Sun hidden by clouds, flat dark rocks) and Earth (grass, ponds, flowers, a blue sky with clouds).
- **Hints** go from a nudge, to a picture, to the answer outlined. The picture is one of:
  - the planets in a row, with the asked one hidden behind a "?"
  - the rocky and giant groups
  - the lamp's rays on the globe
  - the Sun's rays past the flagpole to the shadow's tip
  - the Sun's path across the sky
- **Saving and the grown-ups page:** progress rows for the two stations and the planet stops, the standards, talking points and what the game simplifies.
- **Checks:**
  - 10 unit tests (`tests/sse-problems.test.ts`). They also make sure the old games' mistakes cannot come back.
  - 51/51 browser checks (`scripts/e2e-solar-system-explorer.mjs`).
  - 49 fps in the observatory, 55 on Mars and 60 in a dive, even with the slow software rendering on the test machine.
  - The other Star Station games still pass all their browser checks (Equation Balance Scale 62/62, Body System Heroes 73/73, Multiplication Space Quest 66/66).

Provisional score (half 1): 8.75/10.

| Category | Points | Evidence |
|---|---|---|
| Gameplay and feel | 2.2 / 2.5 | Walking, driving the rover, steering a dive and collecting postcards give real variety. The weakest point: the stations are answered with buttons, and the orrery and globe models move on their own rather than being dragged or cranked by the child. |
| Learning accuracy and clarity | 1.85 / 2.0 | 69 questions across three levels. Every wrong answer names a real misconception. Hint 2 always adds a picture, and both stations have a debrief. Facts were checked against NASA. |
| Visual and audio polish | 1.35 / 1.5 | New 16-bit art for the observatory, four surfaces and four cloud palettes, plus three songs. The orrery picture in the panel is small next to the planet pictures. |
| Usability and accessibility | 1.35 / 1.5 | Keyboard, mouse and touch all work, read-aloud is on, the phone layout fits (51 checks include a phone), and reduced motion stills the bands and the bobbing. |
| Technical reliability | 1.4 / 1.5 | No console errors, no requests to other websites, smooth on software rendering, and saves are checked when loaded. |
| Completeness | 0.6 / 1.0 | Half 1 only: the Star Dome, the Launch Bay, the Grand Tour, the site listing and the redirect come in half 2. |

##### Half 2: BUILT (2026-10-16), merged by the owner in PR #231 (2026-10-17)

What half 2 adds (the game is now listed on the site at `/games/solar-system-explorer`, replacing the old one, and `/games/planet-explorer-quest` redirects to it):

- **The Star Dome (Astronomer Lumi Reyes): 18 questions** and a hands-on **season dial**.
  - The dial: turn it to each season. A picture from above shows Earth on its trip round the Sun, with its night side looking out at that season's star picture (Orion in winter, Leo in spring, Scorpius in summer, Pegasus in autumn), next to that evening's sky.
  - Level 1: the Sun is a star (the closest one); the stars are still there in the daytime; only the Sun makes its own light; star pictures are called constellations.
  - Level 2: the Sun looks biggest and brightest because it is closest (two lamps that are just the same, one close and one far away); the Moon and Venus shine with reflected sunlight; the Sun and the Moon look the same size because the Sun is about 400 times wider and about 400 times farther away.
  - Level 3: star pictures come and go with the seasons because Earth goes round the Sun; Scorpius is in the day sky in winter; the stars are very far apart (the next closest star is about 270,000 times farther away than the Sun).
  - The debrief: "Why does the Sun look so much bigger and brighter than the other stars?" Finishing earns the Sun's bonus postcard.
- **The Launch Bay (Engineer Tess Rocket): 18 questions** and a hands-on **launch cannon** worked out with real gravity (Isaac Newton's thought experiment).
  - The cannon: pick a speed and fire. Too slow and the probe lands; just right and it falls all the way round (an orbit); super fast and it flies off into space. Finding an orbit finishes it.
  - Level 1: gravity pulls things down; the Sun's gravity keeps the planets going round; one trip round the Sun is a year (eight birthdays, eight trips).
  - Level 2: "down" means toward the middle of Earth, even for a child on the bottom of the globe; farther planets have longer years (Mars 687 days, Neptune about 165 years); Earth's gravity keeps the Moon going round; you could jump about six times higher on the Moon.
  - Level 3: orbits (the probe falls but the ground curves away); astronauts float because they are falling round Earth with the station; a super fast probe gets away; the seasons come from Earth's tilt, not its distance (Earth is closest to the Sun in early January).
  - The debrief: "Why doesn't a probe in orbit fall back down?" Finishing earns the Moon's bonus postcard.
- **Hint pictures for the new stations:** the two lamps (labelled close and far away), the day sky with the hidden stars drawn faintly, Earth's trip past the star pictures, the sunlight's path to the Moon and on to Earth, the cannon's three paths (too slow, just right, too fast), arrows from every child's ball to the middle of Earth, each planet's year under the row of planets, and tilted Earth in December and June.
- **The Grand Tour (the finale)**, once all four lenses are lit:
  1. Plot the route: tap the planets in order from the Sun. A planet out of order is not placed, with a reason; after two misses the next one is outlined.
  2. Fly: each planet glides past, Vee says one thing about it, and the child takes its photo (Space or Enter, a click or a tap). On the way Sol, Kofi, Lumi and Tess each radio one question from their station (four in all, no stars to lose).
  3. Past Neptune, Vee turns round and photographs Earth as a tiny blue dot in a sunbeam, like the real Voyager 1 "Pale Blue Dot" photo from 1990.
  4. The star party: the crew under the open dome with the Milky Way overhead and the nine photos pinned up. Each crew member says one line, Pluto's bonus postcard goes into the album, and the game tells the site it is complete.
  - "End the flight" stops the tour at any photo. The tour can be flown again any time from Navigator Sol.
- **The album** now has the eight planets plus three bonus postcards (the Sun, the Moon and Pluto). **The grown-ups page** covers all four stations, the planet stops and the Grand Tour, with 5-PS2-1 and the seasons preview added to the standards.
- **Code:** `toys.ts` (the season dial and the cannon), `physics.ts` (the cannon's gravity), `tour.ts` (the Grand Tour flight), new pictures in `art.ts`, and two new songs (the tour and the star party).
- **Checks:**
  - 18 unit tests (`tests/sse-problems.test.ts`), including the cannon's physics (slow lands, just right orbits, super fast flies away, and the circle stays round) and the tricky facts (the Sun is not the biggest star, seasons come from the tilt, astronauts are falling).
  - 77/77 browser checks (`scripts/e2e-solar-system-explorer.mjs`), which now play all four stations, the dial, three cannon shots, the whole Grand Tour and the star party.

Score (both halves): **9.3/10.**

| Category | Points | Evidence |
|---|---|---|
| Gameplay and feel | 2.3 / 2.5 | Walking, driving, steering a dive, the season dial, a cannon with real gravity, plotting the route and taking photos on the flyby. The orrery and globe still move on their own, and the station questions are answered with buttons. |
| Learning accuracy and clarity | 1.85 / 2.0 | 105 questions (81 at the stations, 24 at the planet stops) across three levels, four debriefs, every wrong answer names a real mistake, and hint 2 always adds a picture. Facts checked against NASA Science and NASA Space Place. |
| Visual and audio polish | 1.35 / 1.5 | New 16-bit pictures for every question type, the flyby, the Pale Blue Dot and the star party, and five songs. The children on the "down" globe are small. |
| Usability and accessibility | 1.4 / 1.5 | Keyboard, mouse and touch everywhere (the dial turns with the arrow keys, F fires the cannon), read-aloud, reduced motion, and the phone layout fits (the browser checks include the route planner on a phone). |
| Technical reliability | 1.4 / 1.5 | No console errors, no requests to other websites, and saves are checked when loaded. |
| Completeness | 1.0 / 1.0 | Both halves, the site listing, the redirect and a new card picture. |

#### S4 Ocean: Ocean Depth Diver: COMPLETED ✅ (owner merged PR #238 and PR #240 on 2026-10-21; both halves, 9.2/10)

The first game in the **Wild Lands** world (section 7c of `docs/GAME_WORLDS_PROPOSAL.md`). Grades 3–5, slug `ocean-depth-diver` (the old game is replaced at the same address when the new one ships). The owner accepted Claude's picks for the world, asked for a walkthrough of how the game plays, and said: "I like all of these ideas, especially the creature design. Let's start building" (2026-10-17). The owner kept the draft names after the look preview (2026-10-20: "Keep the names, build half 1").

##### The game
- **Home base:** Ranger Tala's field camp, where a rainforest river meets the sea (the `field-camp` setting). The host is the marine biologist **Dr. Lani Kahale**, who works in the lab tent by the dock. **Finn** is the robot camera that takes the photos for the field guide and gives hints. The submarine is the **Little Nautilus**.
- **The dive:** a side view. The child steers the submarine freely and goes deeper, with dials for depth, temperature and pressure. Below the sunlight the only lights are the headlamp's cone and the animals' own living light.
- **Four expeditions**, each opened from the camp:
  1. **The sunlight zone and the reef** (0–200 m): food chains start with sunlight (seaweed and tiny plankton make food).
  2. **The twilight zone** (200–1000 m): big eyes, glowing bellies, dim blue light, and a chase following the lanternfish on their nightly trip up to feed.
  3. **The midnight zone** (1000–4000 m): no sunlight at all; anglerfish lures, and marine snow (bits of food drifting down from above).
  4. **The deep sea floor and the vents** (grade 5): life that gets its energy from chemicals instead of sunlight.
- **The Creature Designer** (the owner's favorite) in the lab tent: pick body parts (eyes, mouth, color, light organs, fins), then test-dive the creature in a zone and see whether it can find food, stay hidden and keep safe there (3-LS4-3).
- **Questions:** three levels, wrong answers that name a real misconception, and the hint ladder (hint 2 always adds a picture). A **field guide** fills up with Finn's photos of every animal met.
- **The finale, the Trench Dive:** all the way down (about 11 km) with one question from each zone, then the **Glow Show**: back at camp at night, the bay lights up blue with plankton.
- **Facts fixed from the old game:** sharks do not smell blood "from miles away" (a myth); the deepest fish ever filmed was at 8,336 m (2023); the 250-year tube worm is a cold-seep species, not the giant tube worm at hot vents; the Portuguese man-of-war floats at the surface, not in the twilight zone.

##### How it is built (each step ends with the owner's look)
1. **Look preview: APPROVED (2026-10-20; the owner merged PR #235 and said "Keep the names, build half 1").** The Wild Lands style, the cast (Ranger Tala, Dr. Lani Kahale, Finn, the submarine), 14 animals, the field camp by day and at dusk, and the side-view dive through the sunlight, twilight and midnight zones. Pages: `/lookdev/#wild-cast`, `#wild-camp`, `#wild-camp-evening`, `#wild-reef` (and `-sunlight`, `-twilight`, `-midnight`); dev server only. Details in section 7c of `docs/GAME_WORLDS_PROPOSAL.md`.
2. **Half 1: APPROVED (built 2026-10-20; the owner merged PR #238 and said "Go for half 2").** The camp, the sunlight and twilight expeditions, the Creature Designer, the field guide, saving and the grown-ups page (details below).
3. **Half 2: COMPLETED ✅ (built 2026-10-21; the owner merged PR #240 the same day):** the midnight and sea floor expeditions, the Trench Dive, the Glow Show, the site listing and a new card picture (details below).

##### Half 2: COMPLETED ✅ (PR #240, merged 2026-10-21)

The game now replaces the old one at `/games/ocean-depth-diver` (new card picture: the field camp). Play it directly at `/games/play/ocean-depth-diver/index.html`. The old file `public/games/ocean-depth-diver.html` stays in the repo but is no longer listed.

- **The midnight zone** (expedition 3, after the twilight zone): pitch black below 1,000 meters and near freezing. Three photos: an atolla jelly (when Finn photographs it, its ring of blue lights flashes like a burglar alarm), an anglerfish with its glowing lure, and a gulper eel with its giant mouth and glowing tail tip. Flashes of living light blink in the dark all the way down. When the photos are done, Dr. Lani winches the sub back up (a long climb would be dull).
- **The deep sea floor and its hot vents** (expedition 4, a grade 5 stretch): the sub goes all the way to the bottom, about 2,600 meters down on an undersea ridge (where many vents are). Two vent chimneys pour out black "smoke"; the sea floor is soft gray ooze, seen in the sub's lights. Three photos (vent shrimp crowding the big chimney, giant tube worms, a yeti crab), and a **water sample**: steer to the top of the big chimney and press Space. Finn reads the thermometer: 360 °C, more than three times as hot as boiling water, but it does not boil because of the huge pressure.
- **The logbook:** 36 more questions (18 per zone, 6 at each level, 72 in all), with new pictures: a hot vent, marine snow drifting down to the sea floor, two food chains side by side (one starting with sunlight, one with vent chemicals), and the trench with Mount Everest standing on its floor. New mistakes the wrong answers name: the deep glow is lava, living light is hot, sunlight reaches the deep, vent life runs on sunlight, the deep sea floor is empty, and more.
- **The Creature Designer, midnight zone:** test dives in the midnight zone open after the midnight dive. In the dark, eyes barely help: a glowing lure or a huge mouth finds food, deep red or see-through skin hides (a lure gives an animal away), and a soft round body saves energy where meals are rare. Two new challenges (find food in the midnight zone; thrive there), six in all. Saves from half 1 that already finished the designer keep it finished.
- **The Trench Dive (the finale),** once all four expeditions and the designer are done: all the way down a trench to about 10,900 meters. Dr. Lani radios a question at the bottom of each zone (200, 1,000, 4,000 and 6,000 meters) and one on the trench floor, with the question's picture above the talk box. These are review questions with no stars; the top one fixes an old-game myth (sharks smelling blood from miles away, or the man-of-war), the middle ones come from that zone's logbook at the child's level, and the bottom one is about the trench (the deepest fish, Mount Everest, the pressure). Below 6,000 meters the trench walls close in (a gentle current keeps the sub off them). The bottom waits until Finn has photographed the **snailfish** near 8,300 meters (the deepest fish ever seen, 8,336 m in 2023). The sub slows down near an animal still to photograph, so nobody shoots past it; the whole dive takes about a minute and a half.
- **The Glow Show:** back at camp at night, the waves on the beach glow bright blue (tiny plankton flash when the water moves). Ranger Tala and Dr. Lani explain bioluminescence and look back on the living light met in every dark zone, with a summary of the child's zones, photos, challenges and creatures. The game then tells the site player it is complete (the "Nice work!" banner).
- **Everything else updated:** the field guide has all five zones (16 animals); Expeditions (J) lists the four expeditions, the designer and the Trench Dive; the badges at the top show "x of 5"; the grown-ups page covers the midnight zone, the vents and the trench, with its progress table and facts list.
- **Facts fixed from the old game (all four now):** the shark myth (a Trench Dive question), the deepest fish (the snailfish card and a question), the 250-year tube worm is the cold-seep kind (a logbook question), and the man-of-war at the surface.
- **Checks:**
  - 16 unit tests (`tests/odd-problems.test.ts`): all four question banks and the Trench Dive questions follow the rules (the trench myths are checked), every animal is in its zone, the dials stay near freezing in the deep, the midnight designer rules, the midnight challenges open with the zone, and a half 1 save loads with the new expeditions empty.
  - 92/92 browser checks (`scripts/e2e-ocean-depth-diver.mjs`), which play the whole game from the title screen: both halves, the water sample, all six challenges, the five Trench Dive questions, the snailfish, the Glow Show and the game-complete message, then a reload and a phone.
  - A full Trench Dive held at top speed runs at about 55 fps on the test machine's slow software rendering (sea tiles far from the view are freed, so memory stays flat).
  - Body System Heroes 73/73 browser checks with this build. Solar System Explorer's built files are byte-for-byte the same as on `main`; its browser check now stops at the Mars question on `main` too (a timing problem in that test, not in the game), so it is left for a separate fix.

Score (both halves): 9.2/10.

| Category | Points | Evidence |
|---|---|---|
| Gameplay and feel | 2.3 / 2.5 | Walking the camp, steering in every direction, photo hunts with the sonar, the night trip, the water sample, building and testing creatures, and a Trench Dive with radio checkpoints all the way down. The logbook is still answered with buttons. |
| Learning accuracy and clarity | 1.9 / 2.0 | 72 logbook questions plus 5 Trench Dive questions, every wrong answer names a real misconception, pictures for every question, five debriefs, the designer explains every result in three zones, and all four old-game facts fixed. Facts checked against NOAA, the Smithsonian Ocean portal and MBARI. |
| Visual and audio polish | 1.35 / 1.5 | The deep zones, vent chimneys with their plumes, the trench walls, seven new animals and the Glow Show. Still no sound effects of the dive's own (bubbles, the camera's click). |
| Usability and accessibility | 1.35 / 1.5 | Keyboard, mouse and touch, read-aloud, the sonar arrow, slowing near animals, no way to lose a dive, reduced motion, and the phone layout fits (the sea floor stays near the bottom of a tall screen). |
| Technical reliability | 1.45 / 1.5 | No console errors, no requests to other websites, smooth all the way down the trench, tiles freed on long dives, and old saves load. |
| Completeness | 0.95 / 1.0 | Everything in the plan is in. |

##### Half 1: APPROVED (built 2026-10-20; PR #238)

Play it at `/games/play/ocean-depth-diver/index.html`.

- **The field camp** (the `field-camp` setting): walk round the camp. Ranger Tala opens the story by the campfire, Dr. Lani Kahale waits on the boardwalk by the dock, and Finn the robot camera floats along behind the player. The lab tent holds the Creature Designer (it lights up green once it is open). The camp turns to dusk after the twilight dive: fireflies, glowing mushrooms and blue plankton in the bay.
- **The dives** (`dive.ts`): a side view, steered freely with the arrow keys or WASD, or by holding a finger or the mouse where the sub should go. The sea is the Wild Lands ocean painter, painted once in tiles at a fixed scale, so it scrolls smoothly; the animals, marine snow, living light and the headlamp are drawn on top. The dials show the depth, the water temperature and the pressure. Finn takes a photo when the sub is close to an animal (Space, or a tap); each photo opens the animal's field guide card. Finn's sonar arrow points to the next animal still to find.
  - **The sunlight zone (the reef):** six photos (seagrass, phytoplankton, a clownfish in its anemone, an octopus, a green sea turtle, a spotted eagle ray), then back up to the surface.
  - **The twilight zone:** the headlamp comes on by itself below 120 meters and things fade into the dark unless the headlamp or their own light shows them. Three photos (a comb jelly, lanternfish, a hatchetfish), then Dr. Lani radios that the Sun is setting: **the night trip**. A school of lanternfish swims up to feed, and the child keeps the sub with them all the way to the top (they wait if the sub falls behind; a meter shows the way up).
- **The logbook** (Dr. Lani's questions, after each dive): 36 questions (18 per zone, 6 at each of three levels), three answers each, every wrong answer naming a real mistake, a picture above each question, and the hint ladder (a nudge, then labels or a model picture, then the answer outlined). Pictures: the animal's card, a coral head with its algae, the zone chart, food chains (the arrows mean "is eaten by"), sunlight losing its colors going down, a fish seen from below with and without belly lights, the sub's dials, and lanternfish by day and by night. Five stars and a talk-it-through question finish each zone.
- **The Creature Designer** (`designer.ts`, `designerUi.ts`; the owner's favorite), open after the first dive: choose a body (sleek, flat, round), eyes (small, big), skin (bright, silver, deep red, see-through), lights (none, a glowing belly, a glowing lure) and a mouth, then test-dive it on the reef or in the twilight zone. Three checks (find food, hide, stay safe) each say Great, OK or Hard, with one sentence naming the part responsible. Dr. Lani's four challenges (hide on the bright reef; find food in dim light; hide from hunters below; thrive in the twilight zone) lead to the big idea, checked in a debrief: features that help in one place may not help in another (3-LS4-3, 4-LS1-1). Creatures get a fun name and can be saved to the field guide (up to six).
- **The field guide** (B): every photographed animal with its card, the zones' depths, "deeper down" for half 2, and the saved creatures. **Expeditions** (J) lists the two zones and the designer with what is left to do.
- **Facts fixed from the old game:** the Portuguese man-of-war floats at the surface (noted on the grown-ups page); the other three fixes (the shark myth, the deepest fish, the cold-seep tube worm) belong to the deeper zones in half 2.
- **Saving and the grown-ups page:** progress rows for both zones and the designer, the standards (3-LS4-3, 4-LS1-1, 5-PS3-1, 5-LS2-1), talking points and what the game simplifies.
- **Checks:**
  - 12 unit tests (`tests/odd-problems.test.ts`): the question banks (three answers, misconceptions and reasons, the wording rule), the tricky facts, the dials, and the designer (every challenge can be met; the same creature thrives in one zone and struggles in the other).
  - 56/56 browser checks (`scripts/e2e-ocean-depth-diver.mjs`), which play all of half 1 from the title screen, including a phone.
  - `scripts/odd-question-shots.mjs` takes screenshots of every kind of question picture, with hint 2, at desktop and phone size.
  - About 55 fps while diving, on the slow software rendering of the test machine.

Provisional score (half 1): 8.8/10.

| Category | Points | Evidence |
|---|---|---|
| Gameplay and feel | 2.25 / 2.5 | Walking the camp, steering the sub in every direction, hunting for animals to photograph with the sonar, following the lanternfish on the night trip, and building and testing creatures. The logbook is still answered with buttons. |
| Learning accuracy and clarity | 1.85 / 2.0 | 36 questions at three levels, every wrong answer names a real misconception, every question has a picture and hint 2 adds labels or a model, three debriefs, and the designer explains every result. Facts checked against NOAA, the Smithsonian Ocean portal and MBARI. |
| Visual and audio polish | 1.35 / 1.5 | The field camp by day and dusk, the reef and the darkening deep with the headlamp and living light, new animals (hatchetfish, comb jelly, plankton), the creatures, and four songs. The dive has no sound effects of its own yet (bubbles, the camera's click). |
| Usability and accessibility | 1.35 / 1.5 | Keyboard, mouse and touch, read-aloud, the sonar arrow, no way to lose a dive, reduced motion, and the phone layout fits (the dive fills a phone screen and shows more of the sea). |
| Technical reliability | 1.4 / 1.5 | No console errors, no requests to other websites, smooth on software rendering, and saves are checked when loaded. |
| Completeness | 0.6 / 1.0 | Half 1 only: the midnight zone, the vents, the Trench Dive, the Glow Show and the site listing come in half 2. |

#### S2 Earth: Fossil Dig Adventure, the second Wild Lands game: COMPLETED ✅ (both halves, 2026-10-29; 9.1/10)

> Source: the old site game `public/games/fossil-dig-adventure.html` (no merges: the merge map keeps it as its own game). The owner picked it as the next Wild Lands game on 2026-10-26, over Animal Kingdom Match, Pollution Solution Squad and Rock Cycle Racing. Grades 3–5, slug `fossil-dig-adventure` (the new game replaces the old one at the same address when it ships).

##### What the original does
- **Teaches:** almost nothing directly. It is a 6x6 or 8x8 grid of dirt squares. The player clicks squares with a brush (1 layer), a pickaxe (2) or a shovel (3, "may damage fossils", though nothing is ever damaged) until six hidden fossils turn up. Each fossil opens a card with a fact, a time period and an age. There are no questions, no levels and no hints, and the "layer 1 of 3" counter is just a click count. Nothing is about rock layers, how fossils form or what they tell us.
- **Keeps:**
  - the dig with three tools, and the idea that careful tools matter near a fossil (it will now really matter)
  - the eight fossils and their facts: T. rex tooth, trilobite, ammonite, fern, raptor claw, ancient fish, mammoth tusk, pterosaur wing bone
  - the museum collection
- **Facts checked:** most are right. Fixes for the new game:
  - Woolly mammoth tusks grew up to about 4 meters (13 feet), not 16 feet.
  - "Paleozoic" and "Mesozoic" are eras, not periods like the other labels. The new game names the times simply ("long before the dinosaurs", "the time of the dinosaurs", "the Ice Age") and gives rounded ages.
  - Pterosaurs are flying reptiles, not dinosaurs. The old game doesn't say they are dinosaurs, but children often think so, so it becomes a question.
- **Missing against the standard:** questions and levels, misconceptions, hints, debriefs, characters, a story, the Carver pixel art (it uses emoji), sound, saving, a grown-ups page, and anything about rock layers (4-ESS1-1), which is half of what the grade band asks about fossils.

##### The game
- **Setting:** a new Wild Lands setting, `dig-site`: a field camp in dry, striped badlands, with the tents and jeep of the world style, a roped-off quarry, a tall cliff with colored rock layers, a creek with a flat rock slab of dinosaur footprints, and the lab tent. By day it is sun-baked and dusty; at dusk the cliffs glow orange and the stars come out. The valley is made up, but each layer is true to life: a shallow sea at the bottom, then a swampy fern forest, then a dinosaur river plain, then an Ice Age grassland, then today's badlands.
- **Characters (draft names, as before):**
  - **Dr. Mateo Ruiz**, the paleontologist who runs the dig (host; the Quarry)
  - **Hana Sato**, a geologist who reads rock layers (the Cliff Wall)
  - **Sam Bello**, a fossil preparator who cleans and studies fossils (the Prep Lab)
  - **Ranger Tala**, the Wild Lands guide, visiting for the footprints (the Trackway)
  - **Pebble**, the camp's sniffer dog, who points out good places to dig (a game idea; real dogs have been trained to find old bones at dig sites). Pebble also leaves prints in the creek mud, walking and running, which the Trackway uses.
- **How it plays:** walk round the dig site like the Ocean Depth Diver camp, and visit four stations.
  - **The Quarry (dig):** the original's grid, redrawn as a real quarry square marked with grid strings. Loose dirt comes off with the shovel and hard rock with the pick. Close to a bone (Pebble sniffs, and the dirt changes color) only the brush is safe. A shovel or pick next to a bone chips it: the bone is never lost, but it isn't perfect. Each find is mapped on the grid, wrapped in a plaster jacket and carried to the lab.
  - **The Cliff Wall:** put fossils into the layer they came from, put layers in order, and match the same layer across the canyon.
  - **The Prep Lab:** clean a fossil out of its rock (brush, then a tiny air chisel, then glue), then work out what it tells us.
  - **The Trackway:** measure footprints with a tape (click toe to heel, then print to print), compare them with Pebble's walking and running prints, and tell the story of the tracks.
  - Each station has a logbook of questions (three levels), and five stars plus a talk-it-through question finish it.
  - Finds go into the **Fossil Drawer**, the game's field guide: 16 fossils, including trace fossils such as a footprint, a burrow and fossil poop (coprolite), plus amber, petrified wood and a dinosaur eggshell.
- **Finale, the Museum Night:**
  - Every station gave a bone of the skeleton found in the quarry (draft: a young Triceratops, nicknamed by the child). The child puts the skeleton together in the camp's little field museum.
  - Then the child orders the valley's story on a mural, oldest scene to youngest, with one question per scene.
  - At night, Sam turns on an ultraviolet lamp in the **Glow Room**: some fossils and minerals glow under ultraviolet light, which scientists really use to spot hidden details. It is this game's glow: Wild Lands' glow is living light, and in a desert at night it comes from the rocks instead.
  - Then the game tells the site it is complete.
- **Modeled on:**
  - Ocean Depth Diver: the walking camp, Talk, the logbook panel with pictures and the hint ladder, the field guide, the debriefs, the save and the grown-ups page.
  - Solar System Explorer's orrery: putting things in order in slots (the cliff layers and the mural).
  - New code: the quarry grid (top-down, painted with `PixelBuffer`), the prep bench and the trackway tape.

##### Learning design

| Station (helper) | Skill | Level 1 | Level 2 | Level 3 | Standards |
|---|---|---|---|---|---|
| The Quarry (Dr. Mateo) | What a fossil is and how it forms | A fossil is what is left of a living thing from long ago, or a sign it left; bones, teeth and shells last best; the right tool near a bone | It forms when mud or sand buries it quickly and, over a very long time, minerals turn it to stone; most living things never become fossils; wind and water wear rock away and uncover fossils | Why jellyfish fossils are rare but shells are common; which place makes a fossil (a quickly buried river bend or open ground); why mapping each bone's spot matters | 3-LS4-1, 4-ESS2-1 |
| The Cliff Wall (Hana) | Rock layers as a time record | Layers stack up: the bottom one is the oldest | The same fossil in two cliffs means the same layer (an "index fossil"); what each rock tells about the place (shells = sea, ferns and coal = swamp, ripples = river or beach) | A crack (fault) that cuts the layers is younger than them; the river carved the canyon after the layers formed; a missing layer was worn away | 4-ESS1-1, 4-ESS2-1 |
| The Prep Lab (Sam) | What fossils tell about life long ago | Match a fossil to a living relative or look-alike (mammoth and elephant, ammonite and nautilus, trilobite and horseshoe crab, fern and fern) | Teeth tell what it ate (sharp for meat, flat for plants); sea fossils high on a hill mean the sea was once there; fern fossils in a cold place mean it was once warm | Extinct means gone forever; birds are living dinosaurs (feathers, wishbones); body fossils and trace fossils; pterosaurs flew but were not dinosaurs | 3-LS4-1, 4-LS1-1 |
| The Trackway (Ranger Tala, Pebble) | Footprints as clues | Three pointed toes or round prints; a bigger print means a bigger animal; tracks in a line mean one animal walking | Prints farther apart mean running; many tracks going the same way mean a group travelling together | Hip height is about 4 times the footprint's length (a rule paleontologists use), so a 50 cm print means hips about 2 meters up; reading crossing trackways (prints pressed on top of other prints came later) | 3-LS4-1, 4-ESS1-1 |

- **Mistakes the wrong answers come from:**
  - fossils are the real, original bones
  - every animal becomes a fossil
  - fossils form in a few days or years
  - people and dinosaurs lived at the same time
  - the deepest layer is the youngest
  - every fossil is a dinosaur (mammoths, trilobites, pterosaurs)
  - sea fossils on land were carried there by animals or people
  - prints far apart mean walking slowly
  - a bigger print means an older animal
  - extinct means hiding somewhere
  - birds are not related to dinosaurs
  - footprints and fossil poop are not "real" fossils
  - Velociraptor was huge, as in films (it was about the size of a turkey)
- **Steps** (level 3 at the Trackway): measure the print → multiply by 4 → compare with Pebble or a grown-up.
- **Hint ladder:** a nudge ("Which layer was laid down first?") → a picture (the cliff with "oldest" and "youngest" labels, the fossil next to its living cousin, the stride drawn on the slab) → the answer outlined.
- **Debriefs:** one reason question per station, for example "Shells of sea animals are high up in this dry cliff. How did they get there?" (the sea once covered this place).
- **Progress and finale:**
  - Five stars and a debrief finish a station. Each finished station adds a bone to the skeleton and lights a case in the field museum.
  - The Museum Night opens when all four are done.
  - Replay: new digs (fossils in new places), logbook practice and a free dig mode.
- **Difficulty change from the original:** from a clicking game with facts to three levels per station that reach grade 5: superposition with faults and erosion gaps, index fossils, reading past environments, and a multiplication rule for dinosaur size. Every wrong answer names a real mistake.

**Owner answers (2026-10-29: "1a, 2a, 3a, 4 keep"):** the walking dig site with four stations, the ultraviolet Glow Room, a young Triceratops, and the draft names (Dr. Mateo Ruiz, Hana Sato, Sam Bello, Pebble) and the title Fossil Dig Adventure.

##### How it would be built (each step ends with the owner's look)
1. **Look preview: APPROVED (2026-10-29, "This is good"; PR #248).** The `dig-site` setting by day and at dusk, the cast (Dr. Mateo, Hana, Sam, Pebble, with Ranger Tala), the quarry grid, the cliff wall, the trackway slab, the 16 fossils and the Glow Room. Dev server only (`/lookdev/#dig-*`), kept out of the shared lists like the other previews.
   - Pages: `#dig-cast` (the people, Pebble, the 16 fossils, the same fossils under the ultraviolet lamp, the skeleton as it fills in, the props), `#dig-site` and `#dig-site-evening` (the walkable dig site), `#dig-quarry`, `#dig-cliff`, `#dig-trackway`, `#dig-glow` and `#dig-glow-uv` (the station close-ups). Screenshots: `node scripts/dig-lookdev-shots.mjs`.
   - Code: `src/kit/worlds/wild-lands/dig-art.ts` (the cast, Pebble, the fossils, the skeleton, the props), `dig.ts` (the setting and the cliff face) and `dig-views.ts` (the close-ups). Five more unit tests in `tests/wild-lands.test.ts`. The finished games build byte-for-byte the same.
2. **Half 1: MERGED (PR #249, 2026-10-29).** The dig site, the Quarry and the Cliff Wall, the Fossil Drawer, saving and the grown-ups page.
   - **The dig site** (`world.ts`): walk the `dig-site` setting; Dr. Mateo waits by the quarry, Hana at the Cliff Wall, Sam outside the lab tent and Ranger Tala by the footprint slab. Pebble trots along behind the player. Sam's lab and the field museum say they open in the next part.
   - **The Quarry** (`quarryUi.ts`, rules in `dig-logic.ts`): a quarry square from above, 8 x 6 grid squares named like a map (A1 to H6), with four finds hidden in it. Each square has three layers: loose dirt (the shovel; the brush is too slow), hard rock (the rock pick; the shovel bounces off) and a thin last layer (the brush; a shovel or pick chips the find, which still counts). Pebble sniffs three times a dig and marks the nearest find's square and the squares round it. Keys: 1, 2, 3 for the tools, the arrow keys and Space to dig, P for Pebble. Each find shows its square and goes into the Fossil Drawer, and Dr. Mateo explains the plaster jacket and the map.
   - **The Cliff Wall** (`cliffUi.ts`): build the cliff from the bottom up with five layer cards (levels 1 and 2 give each layer's age; level 3 only what lived there), then put three fossils into the layers they came from, then (level 2 and up) find the layer that matches across the valley. Every wrong pick is crossed out with one sentence about the mistake.
   - **The logbook** (as in Ocean Depth Diver): 18 questions per station at three levels (`problems.ts`), the hint ladder with pictures (how a fossil forms in four steps, the three tools, the cliff with its layers named, the stack of newspapers, two cliffs with the same layer), five stars and a talk-it-through question (why jellyfish fossils are rare; how sea shells got into a dry cliff). Each finished station adds a part to the Triceratops skeleton (the skull, then the backbone).
   - **The Fossil Drawer** (B): the 16 fossils by layer, youngest first, with the skeleton on top; each card has two facts and where it was found.
   - **Checks:** 11 unit tests (`tests/fda-problems.test.ts`); 58/58 browser checks in `scripts/e2e-fossil-dig-adventure.mjs` (title → both stations → the drawer, the level 3 cliff, the grown-ups page, a reload and the phone layout). The score against the rubric comes with half 2.
3. **Half 2: BUILT (2026-10-29).** The owner said "Build half 2". It replaces the old game at `/games/fossil-dig-adventure` (new card picture; same address, so no redirect is needed). Play it directly at `/games/play/fossil-dig-adventure/index.html`.
   - **The Prep Lab** (`prepUi.ts`; rules in `dig-logic.ts`): Sam opens after the Cliff Wall. One of the child's own quarry finds sits in a block of rock on the bench, split into 10 x 7 squares. The tiny air chisel takes off plain rock fast (and the plain rock round it); rock touching the fossil needs the soft brush, because the chisel's buzz cracks the bone next to it; dust on the bone comes off with the brush; old cracks from being buried, and any new ones, are fixed with glue. Then Sam says what that fossil tells us (the jagged T. rex tooth means meat, the hollow pterosaur bone means light for flying, the insect in the amber, and so on).
   - **The Trackway** (`trackUi.ts`): Ranger Tala opens after the Prep Lab. Tap a print's toe tip, then its heel, to lay the tape (40 centimeters); then a walking step (1.5 meters) and a running step (3 meters); then "what was it doing at the end?" compared with Pebble's prints in the mud. From level 2: which animal walked there first (the round prints are pressed on top). At level 3: the hip height rule (about 4 times the print: 1.6 meters). The footprint goes into the drawer.
   - **The logbooks:** 18 more questions each (72 in all), with new pictures: a fossil next to its living cousin (mammoth and elephant, ammonite and nautilus, trilobite and its look-alike the horseshoe crab, ferns), knife teeth and plant-eater teeth, the prep bench, the skeleton, the trackway, the two kinds of prints, Pebble walking and running, and the hip height drawing. New mistakes the wrong answers name: birds are not dinosaurs, Velociraptor was huge, a bigger print means an older animal, prints far apart mean walking slowly, a print on top came first, adding instead of multiplying, and more. Debriefs: what fossils can tell us; how we know the dinosaur started to run.
   - **Museum Night (the finale):** when all four stations are done the sun sets and Dr. Mateo calls everyone to the field museum. The child puts the young Triceratops together part by part (the backbone, the legs, the tail, the skull), gives it a nickname (letters only), puts Hana's mural of the valley's story in order (the old sea, the swamp forest, the dinosaur river plain, the Ice Age, today), with a review question as each scene goes up, and then Sam switches on the ultraviolet lamp in the Glow Room and the fossils glow. The game then tells the site player it is complete.
   - **Everything else updated:** the badges show the four stations and the museum, Stations (J) lists all four plus Museum Night, the drawer shows the named Triceratops, and the grown-ups page covers all four stations and Museum Night (standards now include 4-LS1-1), with notes on what the game simplifies (the time a real preparator needs, the horseshoe crab as a look-alike, the hip rule as a rule of thumb, casts in real skeletons).
   - **Checks:** 16 unit tests (`tests/fda-problems.test.ts`: all four banks, the bench's rules including the chisel's burst and cracks, the hip rule, the trackway layout); 91/91 browser checks in `scripts/e2e-fossil-dig-adventure.mjs` (the whole game from the title screen through Museum Night, the level 3 cliff and trackway, the grown-ups page, a reload and three phone screens); Ocean Depth Diver still 92/92 with this build, and every other game's built files are byte-for-byte the same.

Score (both halves): 9.1/10.

| Category | Points | Evidence |
|---|---|---|
| Gameplay and feel | 2.2 / 2.5 | Four different hands-on jobs (a grid dig where the tool matters and Pebble sniffs, stacking the cliff, cleaning a fossil with the right tool for each square, measuring a trackway with a tape), and a finale that builds, names and celebrates the skeleton. New digs hide new finds. The logbooks are still answered with buttons. |
| Learning accuracy and clarity | 1.9 / 2.0 | 72 logbook questions plus 5 museum questions and the jobs' own checks; every wrong answer names a real misconception; a picture for every question; four debriefs. The old game's facts fixed (mammoth tusks, eras, pterosaurs). Facts checked against the Smithsonian, the National Park Service, the Natural History Museum and the American Museum of Natural History. |
| Visual and audio polish | 1.3 / 1.5 | The badlands dig site by day and dusk, the cast with Pebble, 16 fossils, the bench, the slab with its tape, the mural and the ultraviolet Glow Room. The living-cousin and mural paintings are simple, and there are no new sound effects of the stations' own (the chisel's buzz, the tape). |
| Usability and accessibility | 1.4 / 1.5 | Keyboard (number keys, arrows and Space), mouse and touch everywhere; read-aloud; gentle feedback with no way to lose; reduced motion stops the pulsing tape spot; the dig, bench, cliff and trackway fit a phone with no sideways scrolling. |
| Technical reliability | 1.4 / 1.5 | No console errors and no requests to other websites in the full run; old saves load (new fields start empty); other games' builds unchanged. |
| Completeness | 0.9 / 1.0 | Everything in the plan is in. "Then work out what it tells us" at the Prep Lab is Sam's line about the cleaned fossil plus the logbook, not a separate puzzle on the bench. |

##### Choices for the owner
1. **How it plays:**
   - **(a) A walking dig site with four stations, as above** (recommended). It keeps the original's dig and adds the rock layers, the lab and the footprints, each with its own hands-on job.
   - (b) "Dig down through time": a side-view digger that tunnels down through the layers, where deeper means older, collecting fossils on the way. This is very clear for superposition, but it plays a lot like Ocean Depth Diver's dives.
   - (c) Keep the original's dig grid as the whole game and add the logbook questions. This is the smallest job, but it has the least play.
2. **The glow at the finale:** **an ultraviolet Glow Room for fossils and minerals** (recommended; true to life and new), or no glow (a starry sky and lanterns only).
3. **The skeleton to rebuild:** **a young Triceratops** (recommended: a plant-eater with a famous horned skull), a T. rex, or a duck-billed dinosaur.
4. **Names:** Dr. Mateo Ruiz, Hana Sato, Sam Bello and Pebble the dog are drafts, and the title stays **Fossil Dig Adventure**. Keep them, or change any.

##### Checks it will ship with
Unit tests for every station and level; a browser test playing title → Museum Night; screenshots at desktop and phone width; a score against the rubric (8.5 to pass; projected about 9.1, scored 9.1).

#### S2 Earth: Weather Wizard Battle, the fourth Wild Lands game and the first side-scroller: PLAN APPROVED (2026-11-04); look APPROVED (2026-11-04: "The jump feels good, build half 1"); half 1 MERGED (PR #257); power cards and Weather Shop MERGED (PR #258); half 2 BUILT: COMPLETED ✅ with its merge

> Source: the old site game `public/games/weather-wizard-battle.html`, with the activity `public/lessons/water-cycle-journey.html` merged in (the merge map in section 4). The owner picked it on 2026-11-03 and asked for games that are "a little more action oriented, but still educational", suggesting "some kind of side scroller". Grades 3–5, slug `weather-wizard-battle` (the new game replaces the old one at the same address, and `/games/water-cycle-journey` redirects to it when it ships).

##### What the originals do
- **Weather Wizard Battle teaches:** what each kind of weather is for, and little else. A village asks for weather ("Our crops need water! Make it rain!") and the child taps one of eight buttons (sunshine, clouds, rain, storm, snow, wind, fog, rainbow). A right pick gives points and a fact; a wrong one gives a hint. Five levels, no movement, no "why", and no battle at all. 62 emoji are the art.
- **The Water Cycle Journey teaches:** the four stages (evaporation, condensation, precipitation, collection) as four pages of reading, each with one multiple-choice question. It follows a water droplet, which is a good idea, but there is nothing to play.
- **Keeps:**
  - the village requests, as short bonus jobs inside the levels
  - the weather powers, now tied to what really causes each kind of weather
  - the droplet's journey round the water cycle, which becomes the route through the whole game
  - the good facts (a typical cumulus cloud weighs about 1.1 million pounds, no two snowflakes are alike, rainbows are really full circles, lightning is about five times hotter than the Sun's surface)
- **Facts to fix:**
  - "The fastest wind ever recorded was 253 mph during a tornado": 253 mph is the fastest gust measured *outside* a tornado (Barrow Island, Australia, 1996). Radar has measured winds over 300 mph inside a tornado (Oklahoma, 1999). It is reworded.
  - "Snow brings cold temperatures": it is the other way round. Cold air makes snow. This becomes a question, because it is a common mix-up.
  - "Hurricanes release energy equal to 10 atomic bombs per second" does not match the National Weather Service's figure. It is dropped.
  - "A single thunderstorm can produce 500 million gallons of water" is too rough to check. It is dropped.
  - The fog request ("Airport needs mystery: create low visibility!") would be dangerous for planes. It is dropped.
  - The premise itself: people cannot make or stop the weather. The game keeps the wizard as make-believe and says so plainly. Professor Nimbus's "spells" are nature's own processes (the Sun's heat, cooling air, wind), and Dr. Iris, a meteorologist, shows the real job: measuring and forecasting the weather.
- **Missing against the standard:** action, levels and misconceptions, hints, debriefs, characters, a story, the pixel art, sound, saving, a grown-ups page, and the "why": the Sun drives the water cycle, water vapor is invisible, clouds are tiny drops, the temperature decides rain or snow, and weather can be measured and forecast.

##### The game
- **A side-scroller (new for the kit):** the child runs and jumps left to right through five regions of the Wild Lands, following the real path water takes: the warm sea, up into the clouds, over the mountains, down the river and back to the sea. It is drawn side on, like Ocean Depth Diver's dives, in the Wild Lands style.
- **The weather powers are the platforming tools,** so the science is how you move, not a quiz that stops the action:
  - **Sun (heat):** warms a puddle or the sea, and the water rises as invisible vapor. **Cool air** turns vapor into a cloud you can stand on. That is evaporation and condensation.
  - **Wind:** pushes clouds into place as moving platforms, and carries your glider. Warm air rises, so warm spots lift you up.
  - **Cold:** freezes a river into an ice bridge, or turns the rain to snow. **Sun** melts it again.
  - **Rain:** only falls from a cloud that is full and heavy. It fills a dry riverbed so a raft can float, or waters seeds into vines you can climb.
  - Each power only works where it really would: you cannot make rain from a clear sky, or snow when the thermometer reads 20 °C. A small thermometer and a cloud gauge on the screen show why.
- **Characters (draft names):**
  - **Professor Nimbus,** an old weather wizard (make-believe) who teaches each power and the real process behind it
  - **Dr. Iris Okoro,** a meteorologist at the weather station by the field camp, who reads the forecasts (the real science job)
  - **Drip,** a water droplet who travels with the player round the whole water cycle (from the Water Cycle Journey). Drip changes with each stage: vapor, a cloud drop, a snowflake, a river drop.
  - Ranger Tala appears at the field camp, as in the other Wild Lands games.
- **The five regions** (each with two or three short levels, a map between them):
  1. **Sunny Shore (evaporation):** warm the sea and the tide pools to make vapor steps; crabs and rolling coconuts to dodge; the Sun powers the whole water cycle.
  2. **Cloud Heights (condensation):** cool vapor into clouds, push them with wind and climb above the camp. Cloud types tell the weather (puffy cumulus: fair; tall, dark cumulonimbus: a storm is coming).
  3. **Mountain Pass (precipitation):** high up it is colder. Rain at 5 °C, snow at −5 °C; freeze a waterfall into a ladder, melt an ice wall with the Sun. Avalanche-free, but slippery.
  4. **River Run (collection):** a fast, auto-scrolling raft ride down the river (the original's arcade feel). Rain fills the dry stretches; some water soaks into the ground, and a cave shows the groundwater under the hills; plants pull water up and breathe it out from their leaves.
  5. **Storm Front (the finale):** a big thunderstorm heads for the village by the sea. Dr. Iris reads the radar; the child counts the seconds from flash to thunder to know how far away it is (about 3 seconds for every kilometer), gets the villagers to shelter ("When thunder roars, go indoors"), and guides the storm out over the sea, where it rains itself out. Drip lands back in the ocean, and the cycle starts again.
- **Forecast stops:** between levels, Dr. Iris shows one real tool (a thermometer, a rain gauge, a wind vane, a weather map, a graph of a week's weather) and asks one question, at three levels. The right forecast picks the power you start the next level with.
- **Village requests (from the original):** each level hides a villager who needs something: a farmer whose crops need rain, a sailor who needs wind, children who want a rainbow (the Sun behind you and rain in front). Getting it right earns a badge for the Weather Book.
- **The Weather Book (the logbook):** every power, cloud type and tool you meet goes in, with a picture and two facts, and the questions at three levels with the hint ladder, five stars and a talk-it-through question per region.
- **Gentle by default:** no lives and no game over. A fall into the water returns you to the last checkpoint and Drip loses a few drops, which you collect back. An easy setting slows the action and adds a double jump.
- **Modeled on:** Multiplication Space Quest's action screen (a small pixel canvas drawn with Three.js and scaled up by whole numbers) and Ocean Depth Diver's side view; the Wild Lands logbook, hint ladder and save from the last three games.

##### Learning design

| Region (host) | Skill | Level 1 | Level 2 | Level 3 | Standards |
|---|---|---|---|---|---|
| Sunny Shore (Professor Nimbus) | The Sun drives the water cycle | The Sun's heat makes water evaporate; water vapor is an invisible gas; puddles dry up on sunny days | Evaporation happens without boiling (warm is enough); warmer water evaporates faster; the salt stays behind when sea water evaporates | Most of Earth's water is salty sea water (about 97%); most fresh water is frozen in ice or under the ground; water is used again and again, never made new | 5-ESS2-1, 5-ESS2-2, 5-PS1-1 |
| Cloud Heights (Professor Nimbus) | Clouds and condensation | Clouds are made of tiny water drops (or ice), not smoke or cotton; cooling vapor makes clouds | Water on the outside of a cold glass is condensation, not a leak; cloud types and the weather they bring; warm air rises | Dew and fog are clouds on the ground; why a tall, dark cumulonimbus means a storm; air cools as it rises, so mountaintops are colder | 5-ESS2-1, 3-ESS2-1 |
| Mountain Pass (Dr. Iris) | Rain, snow and temperature | Below 0 °C (32 °F) water freezes; snow falls when the air is cold; rain, snow, sleet and hail are all precipitation | Cold air makes snow, not the other way round; reading a thermometer to say rain or snow; hail grows in storm clouds | Why one mountain side is wet and the other dry; snow on mountains melts into rivers in spring; every snowflake has six sides | 3-ESS2-1, 5-PS1-1 |
| River Run (Dr. Iris) | Where water goes | Rain flows downhill into rivers, lakes and the sea; some soaks into the ground | Groundwater; plants pull water up and give it off from their leaves; reading a rain gauge and a bar graph of a week's rain | Why a desert river can be dry for months; what a dam or a reservoir is for; weather (today) and climate (over many years) are different | 3-ESS2-1, 3-ESS2-2, 5-ESS2-1 |
| Storm Front (Dr. Iris and Professor Nimbus) | Storms and staying safe | Lightning is a giant spark; thunder is the sound it makes; go indoors when thunder roars | Light is faster than sound, so you see the flash first; count the seconds to find the distance; a weather map shows a storm moving | Storms lose strength over cold water or land; how forecasts and warnings keep people safe; what people build to stay safe (lightning rods, storm shelters) | 3-ESS3-1, 3-ESS2-1 |

- **Mistakes the wrong answers come from:**
  - water vapor is visible (steam, clouds and mist are tiny liquid drops; vapor itself is invisible)
  - water only evaporates when it boils
  - clouds are made of smoke, cotton or vapor
  - a cloud is a sponge that gets squeezed, or clouds "break" to make rain
  - snow makes the air cold (cold air makes snow)
  - the water cycle makes new water, or water gets used up
  - a puddle disappears only because the ground drinks it
  - most of Earth's water is fresh
  - a rainbow needs only rain, or the Sun in front of you
  - lightning never strikes the same place twice
  - you hear thunder and see lightning at the same time
  - weather and climate are the same thing
  - people can make or stop the weather
- **Steps** (level 3 forecasts): read the tool → say what the weather will be → pick the power that fits.
- **Hint ladder:** a nudge ("What does the thermometer say?") → a picture (the water cycle diagram with the stage marked, or the thermometer with 0 °C outlined) → the answer outlined.
- **Debriefs:** one reason question per region, for example "Why can't Professor Nimbus make rain from a clear blue sky?" (rain falls from clouds full of heavy drops; with no water vapor to cool, there is no cloud and no rain).

##### How it would be built (each step ends with the owner's look)
1. **Look preview and a movement test:**
   - the cast (Professor Nimbus, Dr. Iris, Drip in its five forms, the player as a young wizard running, jumping and casting)
   - the five regions side on, with layered backgrounds and day and storm skies
   - the power effects
   - the storm
   - **a short playable test level**, so the owner can try the running and jumping before any level is built. In a side-scroller, the feel of the jump matters most.
   - New kit code: a side-scroller module (a tile map, gravity, jumping, moving platforms, checkpoints, a camera that follows), kept out of the shared lists like the other previews so the finished games build the same.
2. **Half 1:** the field camp start, Sunny Shore, Cloud Heights and Mountain Pass, the powers, the forecast stops, the village requests, the Weather Book, saving and the grown-ups page.
3. **Half 2:** River Run, the Storm Front finale, the last two regions' questions, the site listing at the same address with a new card picture, and `/games/water-cycle-journey` redirecting to it.

##### Choices for the owner
1. **How it plays:**
   - **(a) A platformer at your own pace** (run, jump and use powers to cross each level), plus one fast auto-scrolling river ride and the storm finale (recommended). Children can stop and think, and still get the action.
   - (b) An auto-runner the whole way (always moving; jump and cast at the right moment). It is more arcade, but harder for some children, and there is less time to think.
   - (c) Shorter levels with more puzzles than action.
2. **The finale:**
   - **(a) Storm Front: protect the village and guide the storm out to sea** (read the radar, count flash to thunder, get everyone to shelter; the storm weakens over cold water) (recommended). It is true to science.
   - (b) A classic boss fight against a storm monster called the Thunderhead, countered with the right weather. It is more of a "battle", but it is less true to how storms work.
3. **Falling and lives:**
   - **(a) Gentle: no lives.** A fall returns you to the last checkpoint and Drip drops a few droplets to collect again (recommended for grades 3–5).
   - (b) Classic: three hearts, then restart the level.
4. **Names:** the title stays Weather Wizard Battle; Professor Nimbus, Dr. Iris Okoro and Drip the droplet are drafts. Keep them, or change any.

##### Owner answers (2026-11-04: "1a, 2a, 3a, 4 keep")
- **How it plays: (a)** a platformer at your own pace, plus one fast auto-scrolling river ride (River Run) and the storm finale.
- **The finale: (a)** Storm Front: protect the village and guide the storm out to sea. The storm stays a cloud, not a monster.
- **Falling: (a)** gentle, no lives. A fall returns you to the last weather vane, and Drip drops up to three droplets to collect again.
- **Names: keep** Weather Wizard Battle, Professor Nimbus, Dr. Iris Okoro and Drip.

##### Step 1 built (2026-11-04): the look preview and the movement test
- **New kit code:** `src/kit/scroller/physics.ts`, the side-scroller's physics (a tile map with ground, ledges you jump up through, water and ice; gravity; a jump about 2.4 tiles high, lower when the button is let go early; a little coyote time and a jump buffer; moving platforms you ride; a camera that follows and stays inside the map). The easy setting runs slower and adds a double jump. 13 unit tests in `tests/scroller.test.ts`.
- **Art:** `src/kit/worlds/wild-lands/weather-art.ts`: Professor Nimbus (tall hat), Dr. Iris Okoro, villagers, the player as a young wizard (small hat, a staff that glows in each power's color; standing, running, jumping, falling, casting), Drip in five forms (a drop, vapor shown only as a shimmer because vapor is invisible, a cloud drop, a snowflake, a river drop), the ground and layered backgrounds of all five regions (with a storm sky), the power icons, tide pools, clouds (white, and grey ones that are full enough to rain), gusts, ice, waterfalls, the thermometer, rain and snow, the storm cloud with its anvil top, lightning, the lighthouse, houses, the weather-vane checkpoint, droplets, a crab, a coconut, pines, the raft and the finish flag. Kept out of the shared lists, so the finished games build the same.
- **Pages** (dev server only): `/lookdev/#weather-cast`, `#weather-shore`, `#weather-clouds`, `#weather-mountain`, `#weather-river`, `#weather-storm` (`#weather-shore-storm` for the storm sky) and **`#weather-play`, the movement test**: Sunny Shore into Mountain Pass, with 14 droplets, three weather vanes, two crabs, a tide pool to warm with the Sun and cool into a cloud, Wind to push the cloud across the sea, Cold to freeze the river (it only works up the mountain, at −6 °C; at the shore it says 26 °C is too warm), and Sun to melt an ice wall. Keys: arrows or A/D, Space/W/Up, 1–4 for the powers, E for the easy setting; on-screen buttons for touch.
- **Checks:** `scripts/weather-lookdev-shots.mjs` takes the screenshots and plays the test level to the flag with the keyboard (19/19 checks, no console errors, no sideways scrolling on a phone held sideways).
- **Still to do in half 1:** the Professor's talk-box portrait gets a hat; sound; the real levels.

##### Half 1 built (2026-11-05): the camp, Sunny Shore, Cloud Heights and Mountain Pass
- **Code:** `src/games/weather-wizard-battle/` (built to `public/games/play/weather-wizard-battle/`; not listed on the site yet, so the old game still plays at `/games/weather-wizard-battle` until half 2):
  - `play.ts`, the side-scrolling play screen
  - `levels.ts`, the levels drawn as grids of letters
  - `powers.ts`, the weather rules
  - `problems.ts`, 54 questions
  - `art.ts`, the question pictures
  - `content.ts`, `save.ts`, `music.ts` and `game.ts`
- **The camp:** a side-on field camp. Professor Nimbus says what is next, Dr. Iris runs the forecast stops and Weather Book practice, Ranger Tala gives tips, and the map board opens the water cycle map.
- **Six levels, two per region,** each with droplets to collect, weather vanes (checkpoints), tips along the way and a villager with a request:
  - **Sunny Shore** (Professor Nimbus; 25–26 °C). *The Beach:* run, jump, ledges and crabs, then the Sun on a tide pool makes rising warm air that carries you up a cliff; the Sun dries Mrs. Adebayo's washing. *The Tide Pools:* Sun then Cool air makes a cloud over the sea, and a sea breeze carries it once you stand on it; a cloud gives Koa's picnic shade.
  - **Cloud Heights** (12 and 9 °C). *Island Hopping:* Wind pushes clouds across the gaps between floating islands, and Wind turns Mr. Tanaka's windmill. *The Grey Clouds:* Rain falls only from full, grey clouds (white ones are "not full enough"), grows seeds into vines to climb walls, and waters Farmer Okafor's beans; a cloud that has rained turns small and white.
  - **Mountain Pass** (Dr. Iris). *The Foothills* (8, 2 and −6 °C as you climb): Cold will not freeze the 2 °C pond (it says why), but freezes the −6 °C river and a waterfall into icy steps; rain from a grey cloud falls as snow for Amara and Leo's sled. *The High Pass* (−5 °C, then 4 °C in the valley): the Sun melts an ice wall, Cold freezes a waterfall, the Sun melts a snowbank whose water fills Mr. Petrov's dry stream (spring melt), and the warm valley river is crossed on a cloud.
- **The powers** (keys 1–5, or the buttons under the game): Sun, Cool air, Wind, Rain, Cold, learned one or two per level. Each says in one sentence what happened or why nothing did.
- **Between levels:**
  - Dr. Iris's forecast stop: two right answers, then an offer to play level 2.
  - After level 2, the Weather Book questions until five stars, then a talk-it-through question and the region's badge.
  - The questions have pictures (the water cycle with the stage outlined, a thermometer, cloud types, a kettle, a cold glass, a mountain, 100 drops of Earth's water) and the three-step hint ladder.
- **The Weather Book (B):** 14 pages (powers, cloud types, tools, facts) that fill in as levels are finished, plus the badges.
- **Also:** gentle falls (back to the last weather vane, up to 3 droplets dropped to collect again), Easy jumps (a slower run and a double jump), saving, music for each region, and the grown-ups page with a progress table and the misconception names.
- **Fixed while testing, all found by the browser test playing like a child would:**
  - The first gap came straight after a step, so a running player landed in it; it was moved.
  - Clouds drifted away on the breeze before you could jump on.
  - A cloud at the second sea counted as the picnic's shade and paused you mid-ride.
  - The vines grew one tile short of their walls.
  - Wind pushed the wrong cloud.
  - The Sun's warm air could carry you out over the water, and the cloud then formed above your feet. Now it forms under your feet.
  - The question text overlapped the panel's title.
- **Checks:**
  - 15 unit tests (`tests/wwb.test.ts`: the questions, the powers' rules, the levels).
  - `scripts/e2e-weather-wizard-battle.mjs` plays from the title screen through all six levels with the keyboard, every request, the forecast stops, the Weather Book and the three talk-it-through questions, then checks the Book, saving, Easy jumps, the grown-ups page and a phone (97 checks).
- **Score so far: 8.8/10, provisional** (gameplay 2.1, learning 1.9, look and sound 1.3, ease of use 1.3, reliability 1.35, completeness 0.85). It loses points on:
  - River Run and the Storm Front finale are still to come (half 2).
  - There are no sound effects for rain and wind yet.
  - On a phone the power buttons are small.
  - The old game still shows on the site until half 2.

##### Power cards and the Weather Shop (the owner's idea after reading the learning goals)
The owner asked whether questions popping up in a side-scroller would distract, and suggested buying power-ups with what a level earns, each one explaining what it does. Half 1 already keeps questions out of the levels (they come at Dr. Iris's forecast stop and in the Weather Book), so the change is about rewards and explaining the powers. The owner chose **"Given + shop"** and **"Droplets + quiz bonus"**:
- **The five weather powers stay story rewards** (the levels need them). The first time a level gives a power, a **power card** opens: what it does in the game, the real science, and when it will not work (for example, Cold only below 0 °C). It is read aloud when read-aloud is on.
- **The Weather Shop** (P, or the Shop button at camp; it also opens after a level's questions when something new can be bought) sells optional power-ups. None is needed to finish a level, each can be switched off, and each comes with a science card and a page in the Weather Book:
  - Weather Radar (12): an arrow points to missed droplets. *Radar's radio waves bounce off raindrops.*
  - Grip Boots (20): no sliding on ice. *Rough soles make more friction; sand on icy paths.*
  - Sticky Drops (25): droplets nearby float over. *Water drops pull on each other and join.*
  - Big Clouds (30): clouds you make are half as wide again. *More water vapor makes a bigger cloud.*
  - Maple Wings (35): hold jump to float down. *Air resistance, like a maple seed or a parachute.*
- **Paying:** the droplets brought to the flag, plus a bonus for right answers: forecast 5 (2 if not first try), Weather Book 3 (1), talk-it-through 10 (5).
- **Code:** `shop.ts` (the cards, the power-ups, prices and bonuses), the shop and cards in `game.ts`, the power-up effects in `play.ts`, icons in `art.ts`; the save keeps the purse, the power-ups, the ones switched off and the cards seen.
- **Checks:** 6 more unit tests (21 in `tests/wwb.test.ts`), and the browser test now checks the Sun card, the shop after the forecast stop, buying the radar and its science card, the radar on in the next level, the shop from P at camp, switching a power-up off, and the Book's power-up pages. It also waits for a landing before checking, which fixed two timing flakes.

##### Half 2 built: River Run, the Storm Front, and the site listing
The owner said "Build half 2". The game now replaces the old one at `/games/weather-wizard-battle` (a new card picture; same address, so no redirect is needed), and `/games/water-cycle-journey` redirects to it (`next.config.js`; its entry is gone from `lib/content/games.ts`).
- **River Run** (Dr. Iris; 16 and 14 °C, so Cold will not freeze the river, and it says why):
  - *The Raft Ride:* step onto the raft and the river carries it downstream. Two dry stretches stop the raft until a full, grey cloud rains on them (the second needs Wind first), and a waterfall drops it to the lower river. Mr. Okoye’s boat is stuck by his pier until the river is full again. A vane in the river brings the raft back after a fall.
  - *Under the Hills:* the Sun on a tree’s leaves makes rising water vapor that lifts you onto the hills; a cave with groundwater pools in its floor; ledges up a shaft; rain on the ground refills Mrs. Mensah’s dry well (groundwater); a raft on to the sea.
- **The Storm Front** (Dr. Iris and Professor Nimbus; a storm sky with lightning):
  - *Storm Warning:* touch three villagers to send them indoors (Mayor Bello’s request; the flag waits until everyone is inside). At Dr. Iris’s weather station: a flash, the seconds counted on screen, the thunder, then "how far away is the storm?" (6 seconds ÷ 3 = about 2 kilometers). Warm air from a tide pool lifts you over the sea wall. Lightning flashes now and then, with the count shown each time.
  - *Out to Sea* (the finale): push the storm cloud with Wind (the game says this part is make-believe: real storms are steered by winds high up). Lightning strikes the lighthouse’s rod on the way (the wire carries it into the ground). Over the cold sea the storm rains itself out and fades, the sky clears, Keeper Larsen’s light shines again, and Drip is back in the sea. Then the Weather Book, a talk-it-through question about counting to the thunder, and the finale: Drip and Professor Nimbus, and the Water Cycle badge.
- **36 more questions** (`problems.ts`, 90 in all), with new pictures: groundwater under a field with a well, a tree giving off vapor, a rain gauge, a bar graph of a week of rain, a lightning flash with a clock counting the seconds, a weather radar map, and a dam with its reservoir. New mistakes the wrong answers name: water flowing uphill, where well water comes from, plants keeping all their water, what a rain gauge measures, misreading the bar graph, weather and climate, what lightning and thunder are, light and sound, unsafe places in a storm, "lightning never strikes twice", not dividing the seconds by 3, storms growing over cold water, and "no one can tell where a storm is going".
- **Also:** 8 Weather Book pages (water flows downhill, the rain gauge, groundwater, plants give off water, lightning and thunder, flash to thunder, radar and warnings, lightning rods), river and storm music, a thunder sound, the grown-ups page for all five regions (with NGSS 3-ESS2-2 and 3-ESS3-1, and two more "what it simplifies" notes), and the "come back soon" message replaced by a real ending.
- **Fixed while testing:**
  - A grey cloud that rained in the wrong place left the raft stuck for good. Now a level’s own grey cloud grows full again after a few seconds ("More water vapor has condensed into the cloud"), so no puzzle can be lost.
  - The hill top above the cave shaft bumped the wizard’s head, so the jump to the next ledge fell short; the opening is wider now.
  - The storm cloud sat too high to see, and the seconds counter covered the tips; both moved.
- **Checks:** 28 unit tests in `tests/wwb.test.ts` (the new banks, every flash-to-thunder question divides by 3, the week of rain, a grey cloud near every dry stretch, the river too warm to freeze, a house for everyone in the storm, the storm, lighthouse and sea in order). `scripts/e2e-weather-wizard-battle.mjs` now plays all ten levels from the title screen (157 checks; `ONLY=shore,clouds,mountain,river,storm,extras` picks parts).
- **Score: 9.1/10** (gameplay 2.2, learning 1.9, look and sound 1.35, ease of use 1.35, reliability 1.3, completeness 1.0). It still loses a little on: no extra power-ups for the Storm Front in the shop yet, small power buttons on a phone, and the card picture shows the camp rather than the action.

##### Checks it will ship with
Unit tests for the questions, the powers' rules (no rain without a full cloud, snow only below 0 °C) and the side-scroller's physics (jump height, landing, moving platforms); a browser test that plays from the title screen through the Storm Front; a speed check (the side-scroller must keep a smooth 60 frames a second on a school laptop); screenshots at desktop and phone width; a score against the rubric (8.5 to pass; projected about 9.1).

#### S3 Life: Ecosystem Building Tycoon, the fifth Wild Lands game and the first roguelike builder: PLAN APPROVED (2026-11-08: "1a, 2a, 3a, 4 keep, but we should use 1a and 1b"); look APPROVED (2026-11-08, PR #260: "You can proceed with building half 1"); half 1 MERGED (PR #262); half 2 BUILT (2026-11-09): COMPLETED ✅ with its merge

> Source: the old site game `public/games/ecosystem-building-tycoon.html` (no merges: the merge map keeps it as its own game). The owner asked about it on 2026-11-08 and chose the direction: a builder, not an action game, and then a roguelike builder (see The game). Slug `ecosystem-building-tycoon` (the new game replaces the old one at the same address). Grades 3–5 (the old game said 4–5; level 1 reaches down to grade 3 for 3-LS4-4).

##### What the original does
- **Teaches:** producers, herbivores, carnivores and decomposers, and that an ecosystem needs more plants than plant-eaters and more plant-eaters than meat-eaters. You spend 100 "energy" points on grass, flowers, a tree, a rabbit, a deer, a butterfly, a fox, an owl, a wolf and a mushroom, press "Next Year" and watch a balance meter; you win with 20 living things above 70% balance for 10 years.
- **Keeps:** the builder idea, the four roles (producers, herbivores, carnivores, decomposers), the animals and plants it names, the balance meter, the years going by, and the goal of a balanced ecosystem.
- **Fixes:** it spends "energy" like money, which mixes up a real science idea (energy flowing from the Sun to plants to animals) with shopping; the 5:3:1 ratio is made up; the mushroom does almost nothing; there is no way to see why a population crashed; no questions, levels, hints, characters, saving or sound; emoji art.
- **Answer check:** the facts it states are right (wolves, foxes and owls are carnivores; rabbits, deer and butterflies eat plants; mushrooms are decomposers). Nothing to flag.

##### The game
- **The owner's direction (2026-11-08):** first "a kid-friendly city builder game like Sim City, or some of the city-builder mobile games"; then, the same day, **"a roguelike city builder"** in the style of the indie game Combolands. That kind of game: a small new map every run, tiles placed so that neighbors set off combos, a target to reach in a limited number of turns, and new tiles unlocked between runs. We build our own game in that genre; the tiles, rules and scoring all come from real ecology, not from that game.
- **Setting:** small **islands of the Wild Lands**, each one bare after a storm, a fire or an old quarry. Every run is a new island with a different shape, soil, water and weather. The camp's research boat drops the player off; the player rebuilds the island's ecosystem one tile at a time.
- **Characters (draft names, the owner can change them):**
  - **Warden Nia Achieng**, an ecologist who runs the restoration program (the host).
  - **Lupe Fonoti**, a botanist (plants and the Sun).
  - **Theo Park**, a pond biologist (food chains and webs).
  - **Bramble**, a hedgehog who comes on every run, sniffs out combos and points at problems (the sidekick).
- **How a run plays (10–15 minutes):**
  1. **The island.** A small grid of plots: soil, rock, water, sand. The weather this run (a dry year, a wet year) changes which tiles do well.
  2. **Each season, a hand of tiles.** The player is offered 3 tiles (a plant, an animal, a decomposer, a habitat feature like a pond or a log) and places one. A limited number of rerolls swaps the hand. Each season is one turn.
  3. **Neighbors make combos, and every combo is real science:**
     - a plant scores more in sunshine and next to water;
     - a rabbit scores when it is next to grass it can eat; a fox scores when it is next to rabbits; the chain grass → rabbit → fox scores a **food chain combo**;
     - a bee next to flowers makes the flowers spread (pollination);
     - a mushroom or worms next to a fallen log or dead leaves turn them into rich soil, which **boosts every plant around it** (decomposers close the loop);
     - a complete loop (Sun → plant → plant-eater → meat-eater → decomposer → soil) is the big multiplier, the **circle of life combo**.
  4. **Bad placements teach too.** A fox with no prey nearby scores nothing and Bramble says why. Too many foxes for the rabbits make the fox score drop (more predators than prey can feed). An invasive plant spreads and crowds out the others unless a native plant is placed next to it.
  5. **Milestones.** Each run has three **health targets** to reach by a set season (like a city builder's population milestones). Reaching one opens a **research choice**: pick 1 of 3 upgrades ("Frogs score +2 next to ponds", "One more reroll", "Owls hunt from 2 tiles away"). Answering Field Notebook questions right earns a better choice (a 4th card or a free reroll).
  6. **End of the run.** Hit all three targets and the island is restored: a census of the animals (read the bar chart), the island's food web drawn on the board, and fireflies and glowing mushrooms at night. Miss a target and the run ends gently: Warden Nia explains what held the island back ("No decomposers, so the soil ran out of nutrients"). Either way, the player keeps what they unlocked.
- **Between runs:** new tiles unlock in the **Field Guide** (a collection with a page and a fact for every living thing), new island types open (meadow island, pond island, forest island, wetland), and harder targets appear. The **food web board** in the research hut lets the player draw arrows between the living things they have found.
- **Finale: the Archipelago.** After the four island types, the last run joins them all: a big island with a meadow, a pond, a forest and a wetland, a surprise event (a drought), and an Open Day with visitors at the end. After it, endless runs with a high score for replay.
- **Modeled on:** Shape Town Builders (`geometry-builder-challenge`: placing things on a town grid) for the map and placing, and the Weather Shop (`weather-wizard-battle/shop.ts`) for upgrade cards. The scoring is a new set of pure functions (each combo rule is one small, unit-tested function), so every rule can be checked against the science.

##### Learning design

| Island type (helper) | Skill | Level 1 | Level 2 | Level 3 | Standards |
|---|---|---|---|---|---|
| The Meadow (Lupe) | Producers and the Sun | Plants make their own food from sunlight, water and air; animals cannot | The energy in every animal's food came from the Sun; plants need light, water, air and space (not food from the soil) | Bees and flowers need each other (pollination, seeds); what happens to the meadow without bees | 5-PS3-1, 5-LS1-1, 3-LS4-3 |
| The Pond (Theo) | Food chains and food webs | Who eats whom; the arrow points to the eater | A food web with several links; herbivore, carnivore or omnivore | Take one living thing away and follow what changes (fewer frogs, more insects, less algae); the algae bloom | 5-LS2-1, 3-LS4-4 |
| The Woods (Lupe and Bramble) | Decomposers and recycling | Mushrooms, worms and bacteria break down dead things into soil | Matter goes round and round: soil to plant to animal to soil | With no decomposers, dead leaves pile up and plants run out of nutrients; energy flows one way, matter cycles | 5-LS2-1 |
| Balance (Warden Nia) | Populations and change | More plants than plant-eaters, more plant-eaters than meat-eaters | Predator and prey numbers rise and fall in turns (read the graph) | Only a little energy passes up each step, so there are few top predators; invasive species and how people help (5-ESS3-1) | 5-LS2-1, 3-LS4-4, 5-ESS3-1 |

- **Mistakes the wrong answers come from:**
  - plants get their food from the soil
  - food chain arrows point from the eater to the eaten
  - predators are bad, so removing them helps
  - more animals is always better
  - dead things just disappear (decomposers do nothing)
  - energy is recycled like matter
  - a change only affects the animals that touch it directly
  - mixing up herbivores, carnivores and omnivores
  - the food chain starts with an animal (forgetting the Sun and plants)
  - an invasive species is good because it adds more life
- **Hint ladder:** nudge ("What does the frog eat?") → picture (the food web board with that link lit) → the answer outlined.
- **Debriefs:** one talk-it-through question per habitat, e.g. "The foxes moved away and soon the meadow had no flowers. Why?"
- **Progress:** each island type has five Field Notebook stars and a restored-island badge; all four open the Archipelago finale. Questions come at the research choice between milestones and in the Field Notebook in the research hut, never in the middle of placing tiles.
- **Difficulty change from the original:** from one balance rule to three levels per island, cause and effect ("what happens if"), reading the census graph, the one-way flow of energy and the cycling of matter (grade 5), and combo rules that are themselves the science, so planning a good island means understanding the food web.

##### Choices for the owner
1. **Run length:** **(a) short runs of 10–15 minutes, 3 targets each (recommended for grades 3–5)**; or (b) longer runs of 25–30 minutes with 5 targets.
2. **The grid:** **(a) square tiles on the kit's 45° view (recommended)**, the same look as the other Wild Lands games; or (b) hexagon tiles (six neighbors each, common in this kind of game), which means more drawing and a new look for the kit.
3. **When a run fails:** **(a) the run ends, Warden Nia explains what held the island back, and the player keeps every unlock (recommended)**; or (b) no failing at all: missing a target only lowers the final score.
4. **Names:** keep the title "Ecosystem Building Tycoon" and the draft names (Warden Nia Achieng, Lupe Fonoti, Theo Park, Bramble the hedgehog), or change them.

**The owner's choices (2026-11-08): "1a, 2a, 3a, 4 keep, but we should use 1a and 1b. Kids can select between a short or longer version."**
- **Run length: both.** At the start of each run the child picks a **short run** (10–15 minutes, 3 targets) or a **long run** (25–30 minutes, 5 targets). Long runs have more seasons, more research choices and bigger targets, and count the same for unlocks.
- **Square tiles** on the kit's 45° view.
- **A failed run ends gently**: Warden Nia explains what held the island back, and the player keeps every unlock.
- **Names kept:** Ecosystem Building Tycoon, Warden Nia Achieng, Lupe Fonoti, Theo Park and Bramble the hedgehog.

Built in two halves, with a look preview first (an island, the tiles, the plants and animals, and a combo going off): **half 1** is the run (hand, placing, combos, targets, research choices), the meadow island and the pond island; **half 2** is the forest and wetland islands, the Field Guide and food web board, the Archipelago finale, and the site listing.

##### Checks it will ship with
Unit tests for every combo rule (each checked against the science), the seasons and targets, seeded islands that can always be won and for every habitat's questions at every level; a browser test that plays a run from the title screen to a restored island, and the Archipelago finale; screenshots at desktop and phone width; a score against the rubric (8.5 to pass).

#### S4 Environment: Pollution Solution Squad, the sixth Wild Lands game and the first crafting adventure: PLAN APPROVED (2026-11-15: "1a, 2a, 3a, 4a, 5 keep"); step 1 (look preview and crafting test) MERGED (PR #264, the owner: "Build half 1"); half 1 MERGED (PR #265); half 2 BUILT (2026-11-24): COMPLETED ✅ with its merge

> Source: the old site game `public/games/pollution-solution-squad.html`, with `public/games/ocean-conservation-heroes.html` merged in (the merge map in section 4). The owner picked it after Ecosystem Building Tycoon and asked for "a different style of game… a platformer adventure game style, or a sandbox crafting style game". Of three styles (A a platformer adventure, B a top-down sandbox, C a side-view crafting adventure), the owner chose **C2 with a free-building area** (2026-11-09). C2 is our own game in the side-scrolling crafting genre: hand-built stretches of coastline with set places to build fixes, not a world of diggable blocks. Grades 3–5, slug `pollution-solution-squad`. The new game replaces the old one at the same address, and `/games/ocean-conservation-heroes` redirects to it when it ships. Setting: the new Wild Lands setting `coastline` (a beach, a river mouth and a wetland, section 7c of `docs/GAME_WORLDS_PROPOSAL.md`).

##### What the originals do
- **Pollution Solution Squad teaches:** that pollution exists and can be cleaned. You tap trash, oil and smog on a picture with four tools (Trash Picker, Oil Cleaner, Air Purifier, Tree Planter) against a timer. An Environment Health bar fills, and animals appear as it rises. Three timed levels, a fact at the end of each, 82 emoji as the art. The pollution never comes from anywhere, so cleaning up is the whole story.
- **Ocean Conservation Heroes teaches:** that the ocean has zones and that trash ends up in them. A submarine moves up and down through four zones collecting bottles, oil, bags and fishing nets, with an Ocean Health bar and facts about each zone.
- **Keeps:**
  - the four kinds of pollution (trash and plastic, oil, dirty air, lost habitat) and the matching fixes, which become things you craft and build
  - the health bar, which becomes a water test you can see: trash, oil, cloudiness and oxygen at each stretch of the coast
  - animals coming back as the coast gets cleaner
  - the fishing nets (ghost nets) and plastic bags from Ocean Conservation Heroes, and the turtle that mistakes a bag for a jellyfish
  - the good facts: millions of tons of plastic reach the sea each year; only about 3% of Earth's water is fresh; ocean plankton make about half of the oxygen we breathe
- **Facts to fix:**
  - "Plastic pollution kills over 1 million sea birds and 100,000 marine animals yearly" is quoted widely, but nobody has found where the numbers come from. The game keeps the idea (plastic harms seabirds, turtles and whales) and drops the numbers.
  - "Bees pollinate 80% of flowering plants": most flowering plants need animals to carry their pollen, and bees are only one of those animals. It is reworded.
  - "Recycling one aluminum can saves enough energy to run a TV for 3 hours" and the glass bottle and computer fact depend on the TV and the computer. They become a fact that holds: making a can from recycled metal uses about 95% less energy than making it new.
  - "Planting trees is one of the best ways to fight climate change" is too simple, and climate isn't this game's topic. It is dropped. Trees stay in the game for shade, roots that hold soil, and homes for animals.
  - The Air Purifier cleaned the air in one tap. In the new game, air gets cleaner when the smoke stops at its source (a filter on the mill chimney, buses that don't idle), not when the sky is wiped.
  - The ocean-zone facts from Ocean Conservation Heroes are left out, because Ocean Depth Diver teaches the zones properly.
- **Missing against the standard:** where pollution comes from, why prevention beats cleanup, levels and misconceptions, hints, debriefs, characters, a story, the pixel art, sound, saving and a grown-ups page. Above all, the engineering side: designing a fix, testing it and making it better.

##### The game
- **The big idea:** every morning, trash washes up on Turtle Beach again. The Squad cleans it, but it keeps coming back. Where is it coming from? You follow the pollution **upstream**, from the sea to its sources, and the beach only stays clean when the fixes stop the pollution where it starts. Cleaning up helps, and stopping it at the source helps more.
- **How it plays (a side-scroller, built on the physics from Weather Wizard Battle):**
  - **Explore:** run, jump, wade, swim in the shallows and paddle a kayak along one connected coastline, drawn side on in the Wild Lands style.
  - **Gather:** pick up trash with your grabber. Most of it is material for crafting: bottles, cans, rope and old nets, scrap wood, tires, glass. Natural things (shells, driftwood homes, plants) stay where they are: "take only trash". Seeds and native plants come from the Squad's seed library.
  - **Test the water:** at each stretch, a water test kit shows trash, oil, cloudiness (mud) and oxygen as four gauges, and one question asks what the readings mean.
  - **Craft at the Workbench:** blueprints from the Squad's engineer turn materials into fixes. For each problem you **pick between two or three designs**, using the problem's goals and limits (for example: "keep the oil in when waves come, and use what we found"). Then you build it in the world and watch it work. A weaker design only half works, the game shows why, and you can improve it. That is the engineering loop: problem → design → test → improve.
  - **Build the fix:** place it at the build spot (a blueprint stake) in the level. The water changes where you can see it: oil gathers behind the boom, the river turns from brown to clear, fish come back, birds land. Each fix also opens the way upstream.
- **Gentle by default:** no lives and no timer. A fall into deep water brings you back to the last checkpoint (a Squad flag). An easy setting slows the action and adds a double jump, as in Weather Wizard Battle.
- **Characters (draft names):**
  - **Marisol Vega,** the Squad leader, a marine biologist at Beach Camp, who hosts and tells the story
  - **Rafi Haddad,** the Squad's engineer, who runs the Workbench and gives the blueprints
  - **Dr. Wen Li,** a water scientist at the wetland, who runs the water tests
  - **Rosa Delgado,** a farmer and town council member upstream, who helps fix the sources
  - **Ollie,** a river otter you free from a plastic six-pack ring on the first day, who follows you, sniffs out hidden trash and reacts to the water
  - Ranger Tala appears at Beach Camp, as in the other Wild Lands games.
- **Beach Camp (home base):** the Squad's hut, the Workbench, a sorting station (each bag of trash is sorted into recycling, compost, trash and hazardous waste such as batteries; a quick sort with a reason for each), the Squad Journal, the map, and the Nature Center lot next door.
- **The four stretches, followed upstream** (each with two levels, a map between them):
  1. **Turtle Beach (trash and plastic):** clean the beach, free Ollie, find the turtle nest. Plastic doesn't rot away; it breaks into tiny pieces (microplastics) that last hundreds of years. The trash keeps coming back, and its path leads to a storm drain pipe on the beach. *Fixes:* a trash net on the drain outlet (pick the net size: too big lets bottles through, too small clogs with leaves), recycling bins with lids so the wind can't empty them, a "take your trash home" sign.
  2. **The Harbor and River Mouth (oil and ghost nets):** a fishing boat leaks fuel, and old nets tangle the rocks. Oil floats and spreads into a thin layer. *Fixes:* an oil boom (a floating fence) made of rope and sealed bottles, absorbent pads to soak up oil, a patch for the boat's leaking tank (the source), and a net bin at the dock so old nets get recycled. A seabird is cleaned with dish soap at the vet station. The level has a kayak paddle through the harbor.
  3. **The Wetland (muddy water and algae):** the water is green and cloudy, and fish gasp at the surface. Fertilizer from upstream feeds too much algae; when the algae dies, decomposers use up the oxygen. Wetlands are nature's water filter and sponge. *Fixes:* replant native reeds and cattails, build a sand-and-gravel filter (pick the layer order), clear a blocked channel so the water flows through the reeds.
  4. **Farm and Town (the sources):** the end of the trail. Rain washes fertilizer and soil off bare fields, and litter and car oil off the streets into storm drains, which run **straight to the river** with no cleaning. The mill chimney smokes. *Fixes with Rosa:* a strip of plants along the riverbank (a buffer strip), cover crops so fields aren't bare, a rain garden and rain barrels in town, "drains to river" markers painted by the storm drains, a filter on the mill chimney, and a plan for using fertilizer at the right time and in the right amount.
- **The finale, The Big Rain:** a storm rolls in from the hills. The camera follows the rainwater downstream past every fix you built: the buffer strip catches the soil, the rain garden soaks up the street water, the reeds clean the wetland, the drain net catches the bottles, and the boom holds. The water test is green at every stretch. The next morning, Turtle Beach is clean and **stays clean**. Then **Clean Coast Day**: the town comes to the beach, the Squad gives out badges, and at night, with the beach lights switched to turtle-safe amber, the hatchlings make it to the sea.
- **The Nature Center (the free-building area):** a lot beside Beach Camp, drawn side on as a cut-away, so you build above and below the ground: a little dune, a pond and the soil underneath. You place pieces on a grid, move them and take them away freely. There is no score and no way to lose. Pieces come from what you craft with spare materials and what the story unlocks:
  - plants: beach grass for the dune, milkweed, sunflowers, a shade tree, cattails for the pond
  - homes: a bird box, a bat box, a bee hotel, a turtle-safe dune fence
  - things that help: a compost bin with worms in the soil below, a rain barrel, solar lights in amber
  - things for people: benches and paths made from recycled plastic, signs, a lookout
  
  Animals visit depending on what you build (butterflies come to the milkweed, a frog to the pond, a heron to the cattails, bats at night), and each first visit adds a card to the Visitor Book with one fact. Every piece has a card that says how it helps. This is the sandbox part of the game: a place to be creative, and a quiet reminder that the same choices help a real garden or school yard.
- **The Squad Journal (the logbook):** every fix, material and animal, with a picture and two facts, and the questions at three levels with the hint ladder, five stars per stretch and a talk-it-through question per stretch.
- **Modeled on:** Weather Wizard Battle (the side-scroller physics in `src/kit/scroller/physics.ts`, levels drawn as letter grids, the play screen, the shop panel), Ecosystem Building Tycoon (placing pieces on a grid, for the Nature Center), and the Wild Lands logbook, hint ladder and save from the last four games.

##### Learning design

| Stretch (host) | Skill | Level 1 | Level 2 | Level 3 | Standards |
|---|---|---|---|---|---|
| Turtle Beach (Marisol) | Trash and plastic: where it comes from and where it goes | Litter on land can reach the sea through wind, rain and drains; animals mistake plastic for food (a bag looks like a jellyfish); sort recycling, compost and trash | Plastic breaks into tiny pieces but doesn't rot; most ocean trash starts on land; reduce and reuse come before recycling | Compare two fixes for the beach drain by their goals and limits; why the beach got dirty again after a cleanup; why a community plan works better than one cleanup | 5-ESS3-1, 3-5-ETS1-1, 3-5-ETS1-2 |
| The Harbor and River Mouth (Rafi) | Oil and ghost nets; designing a fix | Oil floats on water and spreads; oil sticks to feathers and fur, so animals get cold; old nets keep catching animals | How a boom and absorbent pads work; why you fix the leak first; choose a boom design that holds in waves | Test a design, read what went wrong and improve it; compare designs by cost, materials and how well they work; why preventing a spill beats cleaning one | 3-5-ETS1-2, 3-5-ETS1-3, 3-LS4-4 |
| The Wetland (Dr. Wen Li) | Clean water and the wetland | Wetlands filter water and soak up floods; muddy water blocks sunlight; read the four gauges | Too much fertilizer makes too much algae; dead algae uses up the oxygen, so fish gasp; water can look clear and still be polluted | Put the filter layers in order and explain why; read a bar graph of oxygen before and after the fix; how a changed habitat affects the animals that live there | 3-LS4-4, 5-ESS2-1, 5-ESS3-1 |
| Farm and Town (Rosa) | Fixing it at the source | Storm drains go straight to the river; rain washes soil and fertilizer off bare fields; smoke from chimneys and cars dirties the air | Plant strips and rain gardens catch runoff; cover crops hold the soil; the right amount of fertilizer at the right time | Trace pollution from source to sea on a map; choose the best place for a fix; pick a town plan that meets every goal; how communities protect their water and air | 5-ESS3-1, 3-5-ETS1-1, 4-ESS3-1 |

- **Mistakes the wrong answers come from:**
  - most ocean trash is dropped by people at the beach or from ships (most of it comes from land, carried by rivers, drains and the wind)
  - plastic rots away like food (it breaks into smaller pieces that last for hundreds of years)
  - storm drains go to a water-cleaning plant (in most towns they flow straight to the river)
  - if water looks clear, it is clean (fertilizer and some chemicals can't be seen; you need a test)
  - fertilizer helps plants, so more is better for the river too (it feeds algae, and the algae uses up the oxygen when it dies)
  - oil sinks or mixes into water (it floats and spreads into a thin layer)
  - cleaning up is enough (pollution keeps coming until it is stopped at the source)
  - wetlands are useless swamps (they clean water, stop floods and are nurseries for fish and birds)
  - anything with a recycling symbol can go in the recycling bin, dirty or not; recycling is the first thing to do (reduce and reuse come first)
  - air pollution only comes from factories (cars, buses and burning also make it)
  - one person can't make a difference (many small actions add up, and towns can make rules together)
  - the first design is the final one, or the biggest and most expensive design is the best (engineers test, compare against the goals and limits, and improve)
- **Steps** (level 3 design questions): what is the problem → what must the fix do (goals) and what can we use (limits) → which design meets them best → test → improve.
- **Hint ladder:** a nudge ("Where does the water in the drain come from?") → a picture (the map of the river with the arrow of the water's path, or the design's test with the leak circled) → the answer outlined.
- **Debriefs:** one reason question per stretch, for example "The beach was clean on Monday and dirty on Tuesday. Why?" (the trash keeps coming down the river and out of the drain until it is stopped upstream).
- **Progress and finale:** the four gauges at each stretch turn from red to green as the fixes go in; animals come back; each stretch has five stars for clean first answers; the stretches open one by one going upstream; the finale, The Big Rain, needs every stretch fixed. The Nature Center stays open after the end, and every level can be replayed to find missed trash and Visitor Book animals.
- **Difficulty change from the original:** the old games only asked you to tap the pollution away. The new one asks where it came from, why it is harmful, and which fix works best and why, in three levels that reach the top of grade 5: reading gauges and graphs, tracing a path on a map, and comparing designs by their goals and limits (the 3–5 engineering standards).

##### How it would be built (each step ends with the owner's look)
1. **Look preview and a crafting test:**
   - the cast (Marisol, Rafi, Dr. Wen Li, Rosa, Ollie the otter, the player as a Squad cadet with a grabber and a backpack, running, jumping, swimming and paddling)
   - the four stretches side on, dirty and clean, with layered backgrounds
   - the trash and materials, the fixes (net, boom, pads, reeds, filter, buffer strip, rain garden), the water gauges
   - the Nature Center lot with some pieces placed
   - **a short playable test level:** gather trash on the beach, craft the drain net at the Workbench and build it, then place a few pieces in the Nature Center, so the owner can try gathering, crafting and building before any level is made
   - new art in `src/kit/worlds/wild-lands/` (`coast-art.ts` and a `coastline.ts` setting), kept out of the shared lists like the other previews so the finished games build the same
2. **Half 1:** Beach Camp, the Workbench and sorting station, the Nature Center, Turtle Beach and the Harbor and River Mouth, the water tests, the Squad Journal, saving and the grown-ups page.
3. **Half 2:** the Wetland, Farm and Town, The Big Rain and Clean Coast Day, the rest of the questions and Nature Center pieces, the site listing at the same address with a new card picture, and `/games/ocean-conservation-heroes` redirecting to it.

##### Choices for the owner
1. **Which way you travel:**
   - **(a) Start at the beach and follow the trash upstream to its sources** (recommended). It is a mystery with a clear answer at the end, and the beach getting dirty again is a lesson children remember.
   - (b) Start at the town and travel downstream with the water to the sea. Simpler to follow, but you meet the sources before you know why they matter.
2. **How crafting works:**
   - **(a) Blueprints with design choices you test** (pick a design, build it, see how well it works, improve it) (recommended). This is how engineers work, and it covers the grades 3–5 engineering standards.
   - (b) Fixed recipes only (gather the materials, craft the one fix). Quicker, but less to think about.
3. **The Nature Center:**
   - **(a) A cut-away lot above and below the ground** (a dune, a pond, roots and worms in the soil), where animals visit depending on what you build (recommended).
   - (b) A flat beach lot you decorate above the ground only.
4. **Air pollution (from the original game):**
   - **(a) A small part of Farm and Town** (the mill chimney filter, buses that don't idle, trees for shade) (recommended). It keeps the original's air idea, with the focus on water.
   - (b) Leave air out and keep the game only about water.
5. **Names:** the title stays Pollution Solution Squad. Marisol Vega, Rafi Haddad, Dr. Wen Li, Rosa Delgado and Ollie the river otter are drafts. Keep them, or change any.

##### Owner answers (2026-11-15: "1a, 2a, 3a, 4a, 5 keep")
- **Which way you travel: (a)** start at Turtle Beach and follow the trash upstream to its sources.
- **How crafting works: (a)** blueprints with two or three designs to pick from, build and test in the world, and improve.
- **The Nature Center: (a)** a cut-away lot above and below the ground, where animals visit depending on what you build.
- **Air pollution: (a)** a small part of Farm and Town (the mill chimney filter, buses that don't idle, trees for shade).
- **Names: keep** Pollution Solution Squad, Marisol Vega, Rafi Haddad, Dr. Wen Li, Rosa Delgado and Ollie the river otter.

##### Step 1 built (2026-11-15): the look preview and the crafting test
- **New kit code:** `src/kit/craft/workbench.ts`, the crafting rules: a backpack of materials, recipes, blueprints with two or three designs, crafting, and taking a fix down to get the materials back. 9 unit tests in `tests/craft.test.ts` (with the drain net blueprint and the Nature Center's visitors).
- **Art:** `src/kit/worlds/wild-lands/coast-art.ts`, kept out of the shared lists, so the finished games build the same:
  - the cast: Marisol Vega, Rafi Haddad, Dr. Wen Li, Rosa Delgado, townsfolk
  - the player as a Squad cadet: a backpack and a litter grabber; standing, running, jumping, grabbing, swimming, paddling a kayak
  - Ollie the river otter: tangled in a six-pack ring (worried, not hurt), running, sniffing out hidden trash, swimming, happy, two portraits
  - 12 kinds of trash, each with what it becomes or which bin it goes in
  - natural things to leave alone ("take only trash")
  - Beach Camp: the hut, the Workbench, the four sorting bins, the Squad flag checkpoint and the blueprint stake
  - the drain pipe with no net and with each net design
  - the harbor: the fishing boat (leaking, then patched), an oil slick, the oil boom, absorbent pads, a ghost net, the net bin
  - the wetland: reeds and cattails, the filter (layers in the right and wrong order), fish (swimming and gasping)
  - Farm and Town: fields (bare, cover crop, crop), the buffer strip, the rain garden, the rain barrel, the storm drain (plain and marked), the mill (smoking, then filtered), the bus (idling, then off), a house and a shade tree
  - the four gauge icons and the test kit, and gulls
  - the ground and layered backgrounds of each stretch, with clean and dirty water (oil sheen, algae, mud) and a hazy sky over the dirty town
  - 16 Nature Center pieces with their cards, the cut-away lot tiles, and 8 visitors with what brings them
  - `coast-craft.ts` holds the drain net blueprint.
- **Pages** (dev server only):
  - `/lookdev/#coast-cast`
  - `#coast-beach`, `#coast-harbor`, `#coast-wetland`, `#coast-town` (add `-clean` for after the fixes)
  - `#coast-nature`, the Nature Center build view
  - **`#coast-play`, the crafting test:** start at Beach Camp, then on Turtle Beach:
    1. grab trash (G); a shell is left alone
    2. jump a tide channel, free Ollie from the ring, climb a dune step and the driftwood ledges for the net, rope and wood
    3. Ollie sniffs out buried wood
    4. craft a drain net at Rafi's Workbench, choosing big, tiny or medium holes against the goals and limits
    5. build it on the blueprint stake and watch the test: the drain keeps washing trash out until a net that works is on it
    6. read the result: big and tiny half work, medium works; take a weak net down to get the materials back and improve it
    7. finally, build freely in the Nature Center (press E at its sign), where animals visit
  - Keys: arrows or A/D, Space/W/Up, G to grab, E to use, the easy setting; on-screen buttons for touch.
- **Checks:** `scripts/coast-lookdev-shots.mjs` takes the screenshots and plays the test level with the keyboard: 29 checks, no console errors, and no sideways scrolling on a phone, upright or held sideways. 383 unit tests pass, and the game build is unchanged.

##### Half 1 built (2026-11-16): Beach Camp, Turtle Beach, and the Harbor and River Mouth
- **Code:** `src/games/pollution-solution-squad/` (built to `public/games/play/pollution-solution-squad/`; not listed on the site yet, so the old game still plays at `/games/pollution-solution-squad` until half 2; play the new one at `/games/play/pollution-solution-squad/index.html`):
  - `play.ts`, the side-view play screen (levels, grabbing, Ollie, the Workbench, the blueprint stakes and their tests, the kayak, the oil slick, the camp and the Nature Center build mode)
  - `levels.ts`, the levels drawn as grids of letters
  - `problems.ts`, 36 questions, the sorting rules and the five blueprints
  - `nature.ts`, the Nature Center rules (prices, what each level unlocks, where pieces may go, which animals visit)
  - `art.ts`, the fixes and the question pictures
  - `content.ts`, `save.ts`, `music.ts` and `game.ts`
- **Beach Camp:** the hut, Rafi's Workbench, the sorting station, the Squad Journal board, the map board and the Nature Center sign. Marisol says what is next, Rafi explains the Workbench and Ranger Tala gives tips.
- **Four levels,** each with trash to grab (G), Squad flags (checkpoints), a blueprint to build and test, and a gauge that drops as the place gets cleaner:
  - **Turtle Beach.** *The Tide Line:* grab trash but leave shells, free Ollie from a six-pack ring, Ollie sniffs out buried trash, and lids for the beach bins (no lid, a loose lid the wind lifts, a clip-shut lid that works). *The Drain Pipe:* the storm drain keeps washing trash onto the beach until it has a net; big holes let small trash through, tiny holes clog, medium holes work.
  - **The Harbor and River Mouth.** *The Leaky Boat:* patch the leaking fuel tank (tape peels, a bucket overflows, a proper patch works), then an oil boom from sealed bottles and rope (a rope alone and open bottles only half work). *The River Mouth:* paddle a kayak to four ghost nets, then build a net bin (a crate, a sack, a bin with a lid).
- **Crafting:** a blueprint shows the goal, the limits and the materials. You pick a design, craft it, build it on the stake and watch the test. A design that half works can be taken down to get the materials back and try another. The Journal remembers every design tried.
- **After each level:** the sorting station (recycling, compost, trash, hazardous waste; every choice gets a reason), then Dr. Wen's water test (two right answers) or the Squad Journal questions until five stars, a talk-it-through debrief and the stretch's badge.
- **The questions** have pictures (the beach, the drain, the harbor, graphs, the trash path, the four bins, the water loop) and the three-step hint ladder. Each wrong answer names the likely mistake (for example "plastic rots away", "the boom sinks the oil", "the biggest design is best").
- **The Nature Center:** a cut-away lot by the camp where you place 14 pieces (plants, boxes, a bench made from bottles, a pond lookout), paid for with spare materials. 8 visitors come when what they need is there; a Visitor Book counts them.
- **Also:** gentle falls (back to the last flag), Easy jumps, saving, music for each stretch and the Journal, the Squad Journal page (trash found, fixes, visitors, badges) and the grown-ups page with a progress table and the misconception names.
- **Fixed while testing, all found by the browser test playing like a child would:**
  - The driftwood ledges were too high to jump to; they are now two tiles up.
  - You could not get out of the kayak; pushing on at either dock now steps out.
  - Ollie floated in the air above steps; Ollie now follows the ground.
  - Grabbing took the farther of two pieces of wood; it now takes the nearest.
  - On a sideways phone the toolbar covered the level name; it moves under the backpack line.
  - The Nature Center's piece bar wrapped onto two rows and pushed the scene under the toolbar; it is one row that scrolls.
  - The backpack said "2 plastic bottle"; plurals are fixed.
- **Checks:**
  - 24 unit tests (`tests/pss.test.ts`: the questions, sorting, the blueprints, every level has the materials it needs, the Nature Center rules, saving) plus the 9 crafting tests.
  - `scripts/e2e-pollution-solution-squad.mjs` plays from the title screen through all four levels with the keyboard and real clicks: every grab, Ollie, every blueprint (designs that half work, taking down, the one that works), sorting, the water tests and the Journal, then the Nature Center, the map, saving, the grown-ups page and a phone upright and sideways (117 checks, no console errors). Run parts with `ONLY=beach,harbor,nature,extras`.
- **Score so far: 8.7/10, provisional** (gameplay 2.1, learning 2.0, look and sound 1.3, ease of use 1.2, reliability 1.3, completeness 0.8). It loses points on:
  - The Wetland, Farm and Town and The Big Rain finale are still to come (half 2).
  - On an upright phone the play screen is small.
  - Badge and Visitor Book messages can stack up when several arrive at once.
  - The old game still shows on the site until half 2.

##### Half 2 built (2026-11-24): the Wetland, Farm and Town, and The Big Rain
The owner merged half 1 (PR #265) and said "Build half 2".
- **The Wetland** (Dr. Wen Li; the oxygen and cloudiness gauges):
  - *The Green Pond:* a pond thick with green algae, fish gasping at the surface, and an old boardwalk with gaps to jump. The blueprint is wetland plants: lawn grass (drowns in the mud), garden flowers from far away (rot, and feed no local animals) or native reeds and cattails (work). When the reeds go in, the water turns clear, the fish swim down, and the oxygen gauge turns green.
  - *The Filter:* a brown, muddy pool below a stream. The blueprint is a filter of stones, gravel and sand: sand on top (clogs), all mixed (comes out brown) or big to small (clear water out of the pipe). Then stepping stones across the clear pool.
- **Farm and Town** (Rosa Delgado; the cloudiness gauge):
  - *The Farm:* bare fields, a ditch and a hay wagon, and a muddy river under a bridge. The blueprint is a riverbank strip: mowed grass (the rain runs straight over it), a wooden fence (the mud flows under it) or a wide strip of native plants (works). The river runs clear and the fields turn green with a cover crop.
  - *Main Street:* houses, a storm drain, a waiting bus and the mill. Two blueprints: something for the roof and street water (a pipe to the drain sends it to the river faster, a gravel patch overflows, a rain garden soaks it in), then the mill chimney (a taller chimney sends the smoke farther, white paint only looks clean, a smoke filter stops it at its source). When both work, the bus switches off its engine and the storm drains are marked "drains to river".
- **Fixes tested in the rain:** the wetland plants, the filter, the strip and the rain garden are tested in a rainstorm.
- **36 more questions** (18 per stretch, three levels each), with 20 new pictures (the reeds cleaning muddy water, the wetland as a sponge, sunlight in clear and muddy water, gasping fish, two clear glasses and a test strip, three filters, a bare field in the rain, the mill and the bus, a buffer strip, a cover crop, a rain garden, a rain barrel, three chimneys, the town council, the whole valley) and two bar graphs (the oxygen after the reeds, the mud after the plants). New mistakes the wrong answers target: a wetland is a useless swamp, muddy water does no harm, any plant will do, more fertilizer is better, lots of algae is good for fish, clear water is clean, the filter order doesn't matter, bare soil stays put, only factories pollute the air, and a fix in the wrong place.
- **The Big Rain and Clean Coast Day (the finale):** after the Farm and Town debrief, a storm follows the water from the hills to the sea in eight pictures: the town and fields, the strip and the cover crops, the rain garden and the mill filter, the wetland, the harbor, Turtle Beach the morning after (still clean), Clean Coast Day with the whole cast, and the hatchlings heading to the sea under amber lights at night. Then the Clean Coast badge and a closing word from Marisol; the game tells the site it is complete. Marisol offers to show the finale again.
- **Also:** music for the wetland, the town and the finale; the shade tree and the rain barrel join the Nature Center (all 16 pieces); the map shows all four stretches; the grown-ups page covers the whole game (two more standards: 5-ESS2-1 and 4-ESS3-1).
- **On the site:** the new game replaces the old one at `/games/pollution-solution-squad` with a new card picture, and `/games/ocean-conservation-heroes` redirects to it.
- **Fixed while testing:**
  - The mill was written with the letter the level reader uses for ice, so it was an invisible ice block. It has its own letter now.
  - The muddy pool looked like solid ground; it now has a waterline and ripples.
  - On Main Street the second piece of wood came after the rain garden's build spot; a piece was added before it.
  - On Clean Coast Day the lamps stood in front of the people.
- **Checks:**
  - 42 unit tests (`tests/pss.test.ts`): every question, picture, blueprint and level (including the materials for every fix), the bar graphs, the Nature Center, the save and the finale.
  - `scripts/e2e-pollution-solution-squad.mjs` plays the whole game with the keyboard and real clicks, from the title screen through all eight levels, every blueprint (designs that half work, taking them down, the one that works), the water tests, the Journals, the debriefs and The Big Rain, then the Nature Center, the map, saving, the grown-ups page and a phone (`ONLY=beach,harbor,wetland,town,nature,extras`).
- **Score: 9.0/10** (gameplay 2.1, learning 2.1, look and sound 1.3, ease of use 1.25, reliability 1.3, completeness 0.95). It loses points on:
  - The Big Rain is a picture story with words, not something you play.
  - On an upright phone the play screen is small (as in Weather Wizard Battle).
  - Badge and Visitor Book messages can stack up when several arrive at once.

##### Checks it will ship with
Unit tests for every stretch and level (questions, wrong answers with a reason, hints), the crafting rules (every recipe can be made from the materials in its level, every design's test result matches the science), the water gauges and the levels (every level can be finished, every build spot can be reached); a browser test that plays from the title screen through The Big Rain with the keyboard and real clicks, including the Nature Center; screenshots at desktop and phone width; a score against the rubric (8.5 to pass).

#### S2 Earth: Rock Cycle Racing, the first 3D racer: PLAN APPROVED (2026-11-27: "a" on all six, names kept); look APPROVED (2026-11-28, PR #270 merged); half 1 BUILT (2026-11-28); half 2 BUILT (2026-12-03), waiting for the owner's look

> Source: the old site game `public/games/rock-cycle-racing.html`, with the activity `public/lessons/volcano-explorer-lab.html` merged in (as the merge map says). Grades 3–5, slug `rock-cycle-racing` (the new game replaces the old one at the same address when it ships). The full plan is the owner's Claude Doc "Rock Cycle Racing: game plan". It is the second game in the low-poly 3D style that Kingdom Builders: Africa started (the owner's idea, 2026-11-27).

##### The game in short
You race as a rock. You start as magma and roll down tracks that are the paths of the rock cycle: each fork is a real process (cool slowly underground, erupt, weather, wash downstream, get buried and pressed, get squeezed and heated). Where you finish decides what rock you become. Each race has an Order Card (a rock you have to finish as), a Deep Time Clock that shows how long the change really takes, and a rival, Blaze, a hot-headed scoria rock. Four legs with two tracks each (the Lava Run, the River Run, Layer Bay and the Deep Squeeze), the Volcano Lab between races, and a Grand Prix finale that goes all the way round the cycle. The setting is `volcano-canyon` in the Wild Lands (section 7c of `docs/GAME_WORLDS_PROPOSAL.md`).

##### Owner answers (2026-11-27: "a" on all six)
- **The view: (a)** 3D, with the camera behind the racer, like a marble run: the track dives into the volcano, through magma tubes and glowing tunnels.
- **Who you race as: (a)** the rock itself, which changes form as it races.
- **Grades: (a)** 3–5.
- **Between races: (a)** the Pit Garage, with rock powers that come from what each rock is really like.
- **Length: (a)** two halves, like the other games.
- **Names: keep** Rock Cycle Racing, Dr. Ana Quispe (host), Noor Rahman, Captain Bea Lindqvist, Dr. Sione Taufa, Ranger Tala, Blaze and Scree the pika.

##### Step 1 built (2026-11-27): the look preview and the test track
- **New kit code** (plain logic, no drawing):
  - `src/kit/race/track.ts`: a 3D track made of paths that split at forks, measured evenly along their length, with the slope, the bend and the kind (tunnel, lava, road) at each point.
  - `src/kit/race/roll.ts`: the rolling physics (pushing, braking, slopes, bends, walls, a small jump), and `chaseCam.ts`, the camera behind the racer.
  - `src/kit/render/lowpolyRenderer.ts` gains a camera with no dragging (`controls: 'none'`), a field of view that widens on tall phone screens, and shadows that follow the racer. Kingdom Builders works exactly as before.
- **Game code** in `src/games/rock-cycle-racing/`: the rock cycle rules (`cycle.ts`, every change a rock can really go through), the words (`content.ts`), the test track (`tracks.ts`), the 3D models (`models.ts`: the racer in eight rock forms, Blaze, the cast, Scree), the canyon and the volcano (`scene.ts`), the race map (`map.ts`, a cut-away block of the Earth with the rock cycle drawn on it), the race itself (`race.ts`) and its look (`rcr.css`).
- **Pages** (dev server only, at `/lookdev/rocks/`):
  - `#cast`: the cast and the racer in eight of its rock forms
  - `#canyon`, `#canyon-dusk`, `#canyon-night`: the canyon and the volcano from above
  - `#map`: the race map
  - **`#play`, the test track:** start as magma in the chamber under the volcano, answer the gate question on the way up the vent, and at the fork either stay deep and cool slowly in a crystal cave (granite, about a million years on the Deep Time Clock) or erupt up the volcano's throat, out over the crater and down the mountain as a lava flow (basalt, a few days). `#play-basalt` gives you the basalt Order Card instead.
  - Flags: `-low` for the low-detail mode, `-steady` for a calmer camera (also on with reduced motion).
  - Keys: Up or W to push, Down or S to brake, Left/Right or A/D to steer, Space to jump, 1 to 3 to answer; on-screen buttons for touch.
- **Checks:** 33 unit tests in `tests/rcr.test.ts` (the track, the physics, the rock cycle rules, the words, and a simple driver that reaches both finishes: about 13 seconds staying deep, 21 seconds erupting) and `tests/rcr-scene.test.ts` (the canyon, the map, the cast and the props build with no broken points, in full and low detail). 466 unit tests pass, and the game build is unchanged. `scripts/rcr-lookdev-shots.mjs` takes the screenshots at desktop and phone width and plays the test track to both finishes with the keyboard; it was not run when step 1 was built, because the cloud computer could not download a test browser, so the first look in a real browser is the owner's.

##### Clearer race (2026-11-28, the owner's first look)
The owner played the test track on a private preview page and said it was "a little hard to navigate and understand what's happening". Changes, so it is always clear what to do:
- **The start card** lists the race's four steps (roll up the vent, answer at the gate, pick your way at the fork, roll to the finish), with the side to steer for the Order Card's rock (LEFT for granite, RIGHT for basalt). Dr. Ana says the same.
- **A guide panel** under the Order Card says what to do right now ("Step 3 of 4: Fork ahead! Steer LEFT to make Granite."), with a big arrow in the way's color that pulses just before the fork, and after the fork says whether this way makes the Order Card's rock. Under it, a progress strip shows Start, the gate, the fork and the finish, with your dot and Blaze's.
- **The fork signs** show from the gate to the fork (they used to show for about a second), with LEFT and RIGHT arrows, what each way makes, a "Your order" tag on the right one, and "You are heading here" on the way you are steering toward. Glowing violet and orange arrows on the road point into each lane.
- **The gate** moved earlier on the vent (24 instead of 36), so there is time after the question to read the signs and steer, and Dr. Ana says which way to go as the question closes.
- **Steering help:** when nobody is steering, a gentle nudge keeps the racer off the walls, and close to the fork it keeps the side the player already picked. A player who steers always wins (`guide.ts`, `steerHelp`).
- **The look preview's page list** folds into one small Pages button on the race, so it no longer covers the track (and phones can now switch pages from the race).
- **Checks:** `tests/rcr-guide.test.ts` (the four steps, the sides, the progress strip, the steering help, and a racer who taps once at the fork and still reaches the right finish); 472 unit tests pass and the game build is unchanged.

##### Half 1 built (2026-11-28)
The owner tried the clearer race ("This plays better") and said "Yes" to merging the look preview (PR #270) and starting half 1. Code in `src/games/rock-cycle-racing/`, page `rock-cycle-racing/index.html` (it builds to `public/games/play/rock-cycle-racing/`). Not listed on the site until half 2, so the old game stays at `/games/rock-cycle-racing` for now.
- **The pit** (`game.ts`): the title, Dr. Ana's welcome and Scree's tip, then the Canyon Raceway pit over the turning race map (its pins open the race menu). The pit panel shows the Cycle Stars and opens the race menu, the Volcano Lab, the Rock Collection, the Pit Garage, Scree's tips and Ranger Tala.
- **Four tracks, two legs** (`tracks.ts`, `race.ts`): the Lava Run (Inside the Volcano: granite or basalt; Island Volcano: three ways, pumice, basalt or granite) and the River Run with Noor Rahman (Down the Canyon: gravel, sand or mud, with a size meter that shrinks the rock as it weathers; Desert Winds at evening, starting as sandstone: sand or mud). Tracks open in order. Each race deals an Order Card (every card on a track before any repeats), has a question gate on the trunk and on each way, a rival (Blaze), and a finish card with Pit and Again. A Pit button (or Escape) leaves a race.
- **Questions** (`problems.ts`): 36, six for each leg at each of three levels, short sentences, facts first, one plain question. The level follows the kit's mastery rules per leg. A wrong answer gets a fix and a hint; the second shows a picture and outlines the right answer. After both tracks of a leg, a talk-it-through question with the leg's big idea gives one more star.
- **Stars and the Pit Garage** (`garage.ts`): two stars a track (right the first time at the gates) and one per leg talk, ten in half 1. Gear opens with stars, each piece from a real rock property, with a science card and an on/off switch: Pumice tires (2 stars, faster on water), Basalt heat shield (4, faster on lava), Quartz bumpers (7, lose less speed on walls). The garage also has Easy mode and Simpler graphics.
- **The Volcano Lab** (`lab.ts`, opens after the first race): four stations with Dr. Ana, each ending with a postcard of a real place: Inside a volcano (the parts; Kilauea), the lava mixer (runny or sticky lava and the eruption make a shield volcano, a composite volcano or a cinder cone; Mount Fuji; finishing it gives the obsidian card), Volcano Watch (warning signs, Mount St. Helens, Vesuvius; Pompeii) and the Ring of Fire.
- **The Rock Collection** (`collection.ts`): a card for each of granite, basalt, pumice, obsidian, gravel, sand, mud and sandstone (how it forms, what to look for, a safe test, where to see it), and the postcard wall.
- **Saving and grown-ups** (`save.ts`, `grownups.ts`): everything is kept in the browser and checked on load; the grown-ups page has what it teaches by level, the standards (4-ESS2-1, 4-ESS2-2, 4-ESS3-2, 4-ESS1-1, MS-ESS2-1 as a stretch), talk ideas, what it simplifies, and a progress report per leg with the idea to talk about most.
- **The half-way note:** once both legs are talked through, Dr. Ana says that Layer Bay and the Deep Squeeze open in the next part.
- **Checks:** 521 unit tests pass, including `tests/rcr-game.test.ts` (save cleaning, track order, Order Cards, recording a race, the garage, the lab, the collection) and `tests/rcr-play.test.ts` (title to pit, every menu, a race with the 3D part stubbed, the talk-it-through, saving). The browser test could not run, because the cloud computer still cannot download a test browser, so the first real play is the owner's.

##### Half 2 built (2026-12-03)
The owner said "Build half 2". It is on the same draft PR as half 1 (PR #271), so that PR is now the whole game. Nothing merges without the owner's yes.
- **Layer Bay** with Captain Bea Lindqvist (`bayOne`, `bayTwo` in `tracks.ts`): Into the Bay, starting as gravel, with three ways that settle and are pressed and glued (the shore makes conglomerate, the shallows sandstone, the deep water shale), and Layer Cake Cliffs, starting as shells, past a cliff of colored layers (the reef makes limestone; buried deep and heated it becomes marble). A pressed meter shows the pieces being pressed and glued along the way.
- **The Deep Squeeze** with Dr. Sione Taufa (`deepOne`, `deepTwo`): the Squeeze Tunnel, all underground, starting as shale (warm makes slate, hotter schist, hottest gneiss), and Mountain Rise, starting as sandstone (lifted up and weathered back to sand, a band of heat that makes quartzite, or melted all the way to magma). A heat meter has a marked band where rock changes without melting; the tunnel glows hotter the deeper you go.
- **New worlds and props** (`scene.ts`, `models.ts`): a bay with a research boat, pebbles and shells; a lagoon with coral and a layered cliff; a hot squeeze tunnel with glowing chips and crystals; a mountain with pines and a magma chamber at the melting end. The race map has a Layer Bay pin, and every pin opens its leg.
- **Questions and talks** (`problems.ts`): 36 more (six per level for Layer Bay and the Deep Squeeze), 72 in all, with new fixes for common mix-ups (the top layer is the oldest, sandstone forms fast, fossils can be in any rock, squeezed rock melts). After each leg, a talk-it-through: Captain Bea on the bottom layer being the oldest, Dr. Sione on marble changing without melting.
- **The Grand Prix finale** (`gp.ts`, `game.ts`): opens after all eight tracks, with Dr. Ana's welcome. Four night races in a row (Inside the Volcano, Down the Canyon, Into the Bay, Mountain Rise) with a new night tune. You start each race as the rock you finished the last one as, and a Chain Card asks for one rock per race (granite, sand, sandstone, quartzite on the first run; basalt, mud, shale, slate on the next). If a race goes another way, the next order is still one you can reach. At the end, the podium (place from the races won against Blaze), the list of rocks you became, the Deep Time Clock's total for the whole trip (about 31 million years on the first card), and up to two Grand Prix stars. The first finished Grand Prix tells the site the game is complete.
- **Rock Collection:** nine new cards (conglomerate, shale, limestone, marble, slate, schist, gneiss, quartzite and magma), 17 in all.
- **Stars:** two a track, one per leg talk, and two in the Grand Prix: 22 in all. The gear still opens at 2, 4 and 7.
- **Songs:** a sea tune for Layer Bay, a heavy one for the Deep Squeeze, and a fast one for the Grand Prix.
- **Grown-ups page:** covers all four legs and the Grand Prix, with 2-ESS1-1 (fast and slow Earth events) added to the standards, and two new talk ideas.
- **On the site:** the game replaces the old one at `/games/rock-cycle-racing` (grades 3–5), Volcano Explorer Lab is no longer listed, and `/games/volcano-explorer-lab` redirects to it. The card picture is still the old game's, because the cloud computer cannot download a browser to take a new one; run `npm run thumbnails -- --only rock-cycle-racing` on a computer that can.
- **Checks:** 568 unit tests pass, including `tests/rcr-gp.test.ts` (both Chain Cards can be finished, every way out of a stage leaves a reachable order, the clock, podium and stars, the meters) and a Grand Prix run in `tests/rcr-play.test.ts`. Every one of the eight tracks is driven to every finish in `tests/rcr.test.ts`. The browser test still could not run, so the first real play is the owner's.

#### S3 Life: Animal Kingdom Match, the third Wild Lands game: PLAN APPROVED (2026-10-29); look APPROVED (2026-11-03); half 1 MERGED (PR #253); half 2 BUILT (2026-11-03): COMPLETED ✅ with its merge

> Source: the old site game `public/games/animal-kingdom-match.html` (no merges: the merge map keeps it as its own game). The owner picked it as the next Wild Lands game on 2026-10-29, over Rock Cycle Racing, Weather Wizard Battle and Pollution Solution Squad. Grades 1–4, slug `animal-kingdom-match` (the new game replaces the old one at the same address when it ships). It is the youngest Wild Lands game so far, so everything is read aloud, answers can be pictures as well as words, and nothing is timed.

##### What the original does
- **Teaches:** almost nothing beyond names. Three rounds against the clock (60, 75 and 90 seconds): drag 4, 6 or 8 emoji animals onto habitat boxes (savanna, arctic, ocean, rainforest, desert, forest, wetland, grassland, mountains). A right drop gives points plus a time bonus; a wrong drop takes 25 points away, with no reason given. A fun fact pops up between rounds. There are no questions, no hints and no "why".
- **Keeps:**
  - the core idea: matching an animal with the place it lives
  - the round-by-round feel (now three levels that adapt to the child)
  - a fast replay mode for children who loved racing the clock (optional, see choice 4)
- **Facts to fix:**
  - **The penguin is put in the Arctic.** Wild penguins live in the southern half of the world (Antarctica, and coasts as far north as the Galápagos), never in the Arctic. Polar bears live only in the Arctic, so the two never meet in the wild. This is a very common mix-up, so it becomes a question.
  - "Parrots can live for over 80 years in the wild": that is a record for parrots kept by people. Wild parrots live much less. It is dropped.
  - "Lions are the only cats that live in groups": lions are the only cats that live in big family groups called prides (male cheetahs can team up in small groups). It is reworded.
  - "Fish → ocean" and "Bear → forest" are too simple (many fish live in rivers and lakes, and bears live in many places). The new game asks what an animal needs, not just one box.
- **Missing against the standard:** questions and levels, misconceptions, hints, debriefs, characters, a story, the Carver pixel art (it uses emoji), sound, saving, a grown-ups page, and anything about *why* an animal lives where it does: food, water, shelter and space, and the body parts that help it there.

##### The game
- **Setting:** the `field-camp` from Ocean Depth Diver is the home base (it is already built, and children who played Ocean Depth Diver will know it). A **Wildlife Rescue Center** tent is added there, with a big map of the Wild Lands on its wall. From the camp the child goes on **four habitat trips**, each one a small walkable scene in a new Wild Lands setting:
  - `rainforest`: the forest floor, the understory and the canopy, with rope bridges between the trees (in the world plan already)
  - `desert`: red dunes, rocky outcrops, cactus and a water hole, hot by day and cool at night (new)
  - `polar`: a two-sided map, the Arctic in the north (sea ice, tundra) and Antarctica in the south (ice shelf, penguin colony), with a globe at the camp showing which is which (new)
  - `wetland`: the camp's own river, a pond with lily pads, a beaver dam and the river mouth into the sea, with a short snorkel down the reef view built for Ocean Depth Diver (new, reusing the reef)
- **Characters (draft names):**
  - **Ranger Tala**, the Wild Lands ranger children already know from the other two games, as the host for the first time
  - **Dr. Amara Osei**, a wildlife vet who runs the Rescue Center
  - **Kiki**, a kinkajou (a small, friendly rainforest night animal) who rides on the child's backpack and points with her tail
- **How it plays:** walk round the camp like the other Wild Lands games, and pick a trip on the map. Each trip has three parts:
  - **Spot them (look and find):** walk through the habitat with binoculars. Animals hide where they really live, many of them camouflaged. Tap or press Space to snap a photo for the **Ranger Journal**, the game's field guide (about 28 animals, each with a picture card and two facts read aloud). Kiki's tail twitches near an animal still to find, so nobody gets stuck.
  - **Bring them home (the original's match, with reasons):** back at the Rescue Center, Dr. Amara has animals that wandered off and are ready to go home (always healthy and happy; animals are never shown hurt). The child picks the right habitat on the map, and for each one says what it gives the animal: food, water, shelter or space. A wrong habitat gets a gentle reason ("A camel needs dry, sandy ground. The rainforest is wet all year.").
  - **The Ranger Journal (logbook):** questions at three levels with a picture for each, the hint ladder, five stars and a talk-it-through question with Ranger Tala.
  - Each finished trip earns a **Junior Ranger patch** and lights that habitat on the map.
- **Finale, the Night Safari:**
  - Once all four habitats are lit, the sun sets over the camp and the fireflies come out (the world's living light).
  - With a flashlight, the child finds night animals by their eye shine (an owl, a frog, a bat, a kinkajou like Kiki, a jaguar resting far off) and learns why some animals are busy at night.
  - Then every animal in the journal comes together on the lit map, and the game tells the site it is complete.
- **Modeled on:**
  - Ocean Depth Diver: the camp, the field guide, the photo cards and the logbook.
  - Fossil Dig Adventure: walking stations, the hint ladder, the debriefs and the save.
  - New code: the binoculars scan, the Rescue Center map and three new settings (`rainforest`, `desert`, `polar`), plus a `wetland` built from the camp's river.

##### Learning design

| Trip (helper) | Skill | Level 1 | Level 2 | Level 3 | Standards |
|---|---|---|---|---|---|
| The Rainforest (Ranger Tala) | What a habitat gives an animal | Which animals live here; every animal needs food, water, shelter and space; the rainforest is warm and wet all year | The layers (floor, understory, canopy) and who lives in each; camouflage (a green tree frog, a sloth with green algae in its fur); bright colors can mean "don't eat me" (poison dart frogs) | More kinds of animals live in rainforests than anywhere else on land; what happens to an animal if its trees are cut down; body parts that fit the forest (a monkey's gripping tail, a toucan's long beak) | K-ESS3-1, 2-LS4-1, 3-LS4-3 |
| The Desert (Dr. Amara) | Living with heat and little water | Deserts get very little rain; which animals live here; animals find shade and come out when it is cool | A camel's hump stores fat, not water; a fennec fox's big ears let out heat; many desert animals are busy at night; a cactus stores water in its stem | Deserts can be cold at night; not every desert is hot (Antarctica is the biggest desert of all, because it gets so little snow and rain); which body part helps in the desert, and why it would not help in the Arctic | 1-LS1-1, 3-LS4-3, 4-LS1-1 |
| The Poles (Ranger Tala) | North and south, and staying warm | Polar bears live in the Arctic (north); penguins live in the south; both places are very cold and icy | Polar bears and wild penguins never meet; thick fur and a layer of fat called blubber keep animals warm; white fur helps a polar bear hide on the snow | Some animals travel long ways each year (migration); polar bears hunt from sea ice, so less ice makes hunting harder (said gently); a penguin's wings are flippers for swimming | 1-LS1-1, 3-LS4-3, 4-LS1-1 |
| The Wetland and the Sea (Dr. Amara and Kiki) | Water homes | Fish breathe underwater with gills; frogs need water to lay their eggs; some water is fresh (rivers, ponds) and some is salty (the sea) | A frog's life cycle (egg, tadpole, froglet, frog); whales and dolphins are mammals that breathe air at the surface; a beaver builds a dam and a lodge for shelter | A sea fish could not live in a river (salt), and most river fish could not live in the sea; a pond's food chain; a wetland is a nursery for young animals | K-ESS3-1, 2-LS4-1, 3-LS4-3 |

- **Mistakes the wrong answers come from:**
  - penguins live in the Arctic, or polar bears and penguins live together
  - any animal could live anywhere if it tried
  - a habitat is just a place, not food, water, shelter and space
  - a camel's hump holds water
  - every desert is hot, all the time
  - a whale is a fish, or a dolphin breathes water
  - an animal changes its body because it wants to (body parts come with the animal, passed down from its parents)
  - camouflage means an animal can change color whenever it likes (only a few can, like a chameleon or an octopus)
  - bats are blind; owls can see in total darkness
  - all fish live in the sea
- **Steps** (level 3 at the Rescue Center): name the animal's needs → find the habitat that meets all of them → say which body part helps it there.
- **Hint ladder:** a nudge ("Where can a camel find dry, sandy ground?") → a picture (the habitat map with each place's weather and food, or the animal next to its home) → the answer outlined.
- **Debriefs:** one reason question per trip, for example "Why can't a polar bear live in the desert?" (its thick fur and blubber are for the cold; the desert is hot and dry, with no ice to hunt from).
- **For grades 1–2:** every question and answer is read aloud, answers can be picture buttons, sentences stay very short, and level 1 never asks for reading alone. Grades 3–4 meet levels 2 and 3, which reach 3-LS4-3 and 4-LS1-1.
- **Progress and finale:**
  - Photos, the Rescue Center and five stars plus a debrief finish a trip. Each finished trip lights its habitat on the map and earns a patch.
  - The Night Safari opens when all four are done.
  - Replay: new animals hide in new places each trip, journal practice, and an optional Speed Match mode (choice 4).
- **Difficulty change from the original:** from a timed drag-and-drop with names only to three levels per trip that reach grade 4: what a habitat provides, adaptations, survive well / less well / not at all, and mammals in the water. Every wrong answer names a real mistake.

##### How it would be built (each step ends with the owner's look)
1. **Look preview: APPROVED (2026-11-03, "yes"; PR #252).** Dev server only, kept out of the shared lists like the other previews; the finished games build byte-for-byte the same.
   - **Pages:**
     - `#animal-cast`: Dr. Amara Osei, Kiki the kinkajou (sitting, pointing with her tail, blinking, walking, and in the talk box), the 20 new animals in three frames each, grouped by habitat, and the props.
     - `#animal-camp`: the field camp with the Rescue Center tent and the Wild Lands map.
     - `#animal-rainforest`, `#animal-desert`, `#animal-polar` and `#animal-wetland`: each habitat, and each also at dusk (`-evening`).
   - **The places:**
     - **The rainforest:** giant trees, ferns, a stream and glowing mushrooms; the canopy and a rope bridge behind; animals on the floor, in the middle and high in the trees.
     - **The desert:** rippled sand and red rock, saguaros and a water hole with palms.
     - **The poles:** the Arctic on the left and Antarctica on the right, with the sea between, so polar bears and penguins are never together; a green aurora at dusk.
     - **The wetland and sea:** a pond with lily pads and a beaver lodge, a river with a resting crocodile, the beach, and the sea with a dolphin and a humpback whale; fireflies and glowing plankton at dusk.
   - **New animals:** a poison dart frog, a tapir, a camel, a fennec fox, a gecko, a desert tortoise, a roadrunner, a polar bear, an Arctic fox, a walrus, emperor penguins, a Weddell seal, a snowy owl, a beaver, a crocodile, a duck, a dolphin, a humpback whale, a spectacled owl and a fruit bat. Big animals are drawn bigger (a camel is taller than a child). Eye shine for the Night Safari.
   - **Code:** `src/kit/worlds/wild-lands/animal-art.ts` (the cast, Kiki, the animals, the Rescue Center, the map and the props) and `habitats.ts` (the four settings); pages in `src/lookdev/animal.ts`; screenshots with `node scripts/animal-lookdev-shots.mjs`; five more unit tests in `tests/wild-lands.test.ts`.
2. **Half 1: MERGED (PR #253, 2026-11-03).** The camp with the Rescue Center, the Rainforest and the Desert trips (spot, bring home, journal), the Ranger Journal, saving and the grown-ups page. Not listed on the site yet (the old game stays at `/games/animal-kingdom-match` until half 2); play it directly at `/games/play/animal-kingdom-match/index.html`. Code in `src/games/animal-kingdom-match/`.
   - **The camp** (`world.ts`): the `field-camp` setting with the Rescue Center tent by the beach path and the Wild Lands map by the campfire (each habitat lights up when its trip is done). Ranger Tala waits by the map, Dr. Amara at the tent. Kiki the kinkajou trots behind the player. The world loads one area at a time: the camp or a trip, built from the kit's habitat settings (`habitats.ts` now exports each habitat's animals and where they stand, so the game knows what to spot).
   - **A trip:** the host waits at the start (Ranger Tala in the rainforest, Dr. Amara in the desert). Walk close to an animal and the prompt offers the binoculars. Kiki points her tail when an animal still to spot is near, and the Kiki button (K) says where to look ("Look up! High in a big tree on the left."). The HUD counts the animals spotted. Seven in the rainforest (in their layers: the jaguar, tapir and poison dart frog on the floor, the red-eyed tree frog by the stream, the spider monkey, sloth and toucan high in the trees), five in the desert (the camel, fennec fox, gecko, desert tortoise and roadrunner).
   - **The binoculars** (`spotUi.ts`): the animal is blurry at first; turn the focus (the slider, the − and + buttons, or the arrow keys) until it is sharp, then snap the photo (Space). The card shows the animal's name and two facts, read aloud, and goes into the Ranger Journal. Nothing is timed.
   - **The Rescue Center** (`rescueUi.ts`, rules in `rescue.ts`): after a trip's animals are all spotted, it is back to camp, where Dr. Amara has three animals ready to go home (from that trip; after the first trip, one comes from an earlier trip). Pick its home on the map (four habitat cards; the Poles and the Wetland are there too). A wrong home is greyed out with a gentle reason ("The toucan needs tall trees with fruit and holes to nest in. The desert is very dry, with sand, rocks and very little rain."); after two misses the right one is outlined. Level 2 adds "What does the rainforest give the toucan?", level 3 also "Which body part helps it live there?" (wrong answers are another home's animal's needs or body parts). Practice visits any time after.
   - **The Ranger Journal's questions** (`problems.ts`): 18 per trip at three levels (the Learning design table above), the hint ladder with pictures (the four needs, the rainforest's layers labeled, the four habitat cards, the desert by day and by night, an animal's journal facts), five stars and a talk-it-through question (why a spider monkey cannot live in the desert; why a polar bear cannot). Every question and its answers are read aloud. Each finished trip earns a Junior Ranger patch and lights the map; after the desert, Ranger Tala says the Poles and the Wetland open soon.
   - **The Ranger Journal's cards** (B): the twelve animals by habitat, each card with its home (and rainforest layer), two facts and the body part that helps it.
   - **Saving and the grown-ups page:** progress per trip and for the Rescue Center (animals taken home, first-try answers, the level, the most common slip), the standards (K-ESS3-1, 1-LS1-1, 2-LS4-1, 3-LS4-3, 4-LS1-1), talking points and what the game simplifies.
   - **Checks:** 12 unit tests (`tests/akm-problems.test.ts`: the banks, the wording rule, the tricky facts, the animal cards, no penguins in the north, the Rescue Center's rules); browser checks in `scripts/e2e-animal-kingdom-match.mjs` (title → both trips → the journal, the trip list, the grown-ups page, a reload and the phone layout). The score against the rubric comes with half 2.
3. **Half 2: BUILT (2026-11-03).** The owner said "Build half 2". It replaces the old game at `/games/animal-kingdom-match` (new card picture; same address, so no redirect is needed). Play it directly at `/games/play/animal-kingdom-match/index.html`.
   - **The Poles** (Ranger Tala): four Arctic animals (the polar bear, Arctic fox, walrus and snowy owl) on the left, and the research boat in the sea between: walk up to it and it sails to Antarctica (the emperor penguins and the Weddell seal). The first crossing, Ranger Tala says that in real life the trip is more than 15,000 kilometers, and that polar bears never live there.
   - **The Wetland and Sea** (Dr. Amara): the beaver, the duck, the heron and the crocodile in the fresh water of the pond and river, and the dolphin and the humpback whale in the sea, spotted from the beach. The wetland's tree frog belongs to the rainforest's journal page.
   - **36 more questions** (`problems.ts`; the Learning design table above), with new pictures: the globe (a polar bear at the top, a penguin at the bottom), a frog's life cycle in four steps, and fresh water next to salt water. New mistakes the wrong answers name: penguins in the Arctic, polar bears and penguins together, a whale is a fish, dolphins breathe water, fresh and salt water mixed up, all fish live in the sea, the frog's life cycle, migration and hibernation mixed up, and losing sea ice would not matter. Talk-it-through questions: why a wild polar bear never meets a wild penguin; why a dolphin cannot stay under water like a fish.
   - **The Night Safari (the finale, `nightUi.ts`, rules in `night.ts`):** after the fourth patch the sun sets over the camp and Ranger Tala hands over a flashlight. In the dark forest beyond the camp, the beam follows the mouse, a finger or the arrow keys; two dots of eye shine give each of five night animals away (a spectacled owl, a fruit bat, a red-eyed tree frog, a kinkajou like Kiki and a jaguar far off). Shining on the eyes (Space, the Shine button or a tap) shows the animal, a fact and one question (owls need a little light; bats are not blind; why a frog is out at night; nocturnal; why eyes shine). Kiki (K) points to the nearest eyes. Then every animal in the journal appears around the lit Wild Lands map, and the game tells the site player it is complete.
   - **Speed Match (`speedUi.ts`):** the optional replay for children who loved the old game's clock, at the Rescue Center after the Night Safari: 60 seconds to send as many journal animals home as possible (four buttons, keys 1 to 4; a wrong home only costs time, with the reason). The best score is saved. The trips themselves are never timed.
   - **Everything else updated:** all four patches on the HUD and the trip list, 24 animals in the Ranger Journal, the camp stays at dusk once every trip is done, new music for the Poles, the wetland and the night, and the grown-ups page covers all four trips, the Rescue Center and the Night Safari (standards now include 3-LS1-1, life cycles).
   - **Checks:** 14 unit tests (`tests/akm-problems.test.ts`: all four banks, the animal cards, no penguins in the north, the Rescue Center's rules, the Night Safari's beam and eyes); 71/71 browser checks in `scripts/e2e-animal-kingdom-match.mjs` (the whole game from the title screen: four trips, the boat to Antarctica, the dolphin from the beach, the Night Safari, the finale and the message to the site player, Speed Match, the journal, the trip list, the grown-ups page, a reload and the phone layout).
   - **Left out:** the plan's short snorkel down the reef view from the wetland. The dolphin and the whale are spotted from the beach instead.

Score (both halves): 9.0/10.

| Category | Points | Evidence |
|---|---|---|
| Gameplay and feel | 2.1 / 2.5 | Four habitats to walk and search, with Kiki's tail as a gentle guide, the binoculars' focus and photo, the boat across the polar sea, the Rescue Center at three levels, and a Night Safari with a real flashlight beam. Spotting is the same small job on every trip, and the journal questions are answered with buttons. |
| Learning accuracy and clarity | 1.9 / 2.0 | 72 journal questions, the Rescue Center's home, needs and body-part steps, 5 Night Safari questions and four debriefs; every wrong answer names a real misconception; a picture for every question. The old game's mistakes fixed (penguins in the Arctic, the 80-year parrot). Facts checked against the Smithsonian's National Zoo, the San Diego Zoo Wildlife Alliance, National Geographic Kids and the National Park Service. |
| Visual and audio polish | 1.3 / 1.5 | Four habitats by day, the camp at dusk with fireflies, 24 animals plus the night animals, the globe, the life cycle, the night forest and the lit map. The night forest is simpler than the habitats, and there are no new sound effects of its own (the camera's click, the flashlight). |
| Usability and accessibility | 1.4 / 1.5 | Keyboard (arrows, Space, number keys, K for Kiki), mouse and touch everywhere; every question and answer read aloud for grades 1 and 2; nothing is timed except the optional Speed Match; gentle feedback with no way to lose; the binoculars, the Rescue Center and the Night Safari fit a phone. |
| Technical reliability | 1.4 / 1.5 | No console errors and no requests to other websites in the full run; half 1 saves load (the new fields start empty); the other games' builds are unchanged. |
| Completeness | 0.9 / 1.0 | Everything in the plan is in except the short snorkel down the reef from the wetland. |

##### Choices for the owner
1. **How it plays:**
   - **(a) The camp as home base, with four habitat trips, each with spotting, the Rescue Center and the journal, as above** (recommended). It keeps the original's matching but adds the "why", and every trip feels different.
   - (b) One big walkable map with all the habitats side by side, and no trips. It is simpler, but each habitat gets less room and fewer animals.
   - (c) Keep the original's drag-and-drop as the whole game and add the journal questions. This is the smallest job, but it has the least play.
2. **The four habitats:** **Rainforest, Desert, the Poles, and the Wetland and Sea** (recommended: very different places, and the Poles fix the penguin mix-up), or swap one for a **grassland/savanna** (lions, zebras, elephants).
3. **The finale:** **the Night Safari with a flashlight and eye shine** (recommended: it uses the world's living light and teaches night animals), or a Release Day parade where every animal goes home.
4. **The clock:** **no timer in the trips** (recommended for grades 1–4), **plus an optional Speed Match** after the game is finished for children who loved racing the clock; or no timer anywhere.
5. **Names:** Ranger Tala as the host, Dr. Amara Osei, Kiki the kinkajou, and the title **Animal Kingdom Match** are drafts. Keep them, or change any.

**Owner answers (2026-10-29: "1a, 2a, 3a, 4a, 5 keep"):** the camp as home base with four habitat trips; the Rainforest, the Desert, the Poles, and the Wetland and Sea; the Night Safari finale; no timer in the trips, plus an optional Speed Match after the game is finished; and the draft names (Ranger Tala as host, Dr. Amara Osei, Kiki the kinkajou) and the title Animal Kingdom Match.

##### Checks it will ship with
Unit tests for every trip and level, the Rescue Center's rules and the animal list (every animal in a real habitat, no penguins in the north); a browser test playing title → Night Safari; screenshots at desktop and phone width; a score against the rubric (8.5 to pass; projected about 9.1).

### Phase 3: English and History: IN PROGRESS

- **Spelling Bee Challenge** (3–5): spelling patterns (vowel teams, prefixes and suffixes, homophones) with word meaning in context, not just memorizing lists (L.3.2, L.4.2).
- **Kingdom Builders: Africa** (3–5, slug `african-kingdoms-builder`): PLAN APPROVED (2026-11-25). A peaceful low-poly 3D city builder with eight chapters (Egypt, Kush, Aksum, Great Zimbabwe, Mali, the Dogon, the Zulu Kingdom, the Maasai) on an Africa map and timeline: gather, farm, build, trade and complete each people's great work, with "how do we know?" evidence questions (C3 D2.His, D2.Geo, D2.Eco). It **replaces Ancient Egypt Explorer** (its Egypt chapter covers it; `/games/ancient-egypt-explorer` will redirect). The owner chose a modern low-poly 3D look for this game instead of the pixel-art style. Full design: [`AFRICAN_KINGDOMS_BUILDER_PLAN.md`](AFRICAN_KINGDOMS_BUILDER_PLAN.md). Look preview merged (PR #269). Part 1 BUILT (2026-11-27): Egypt, Kush and Aksum playable. Part 2 BUILT (2026-12-24, the owner: "Build Part 2 of Kingdom Builders"): Great Zimbabwe, the Mali Empire, the Dogon and the Griot's Book, on PR #272 (listed behind the Vercel Flag `game-african-kingdoms-builder`, not merged) Part 3 BUILT (2026-12-24): the Zulu Kingdom, the Maasai, the Trade Map finale and Free Build, on the same PR; Ancient Egypt Explorer removed and redirected. All eight chapters built; waiting for the owner's play test.

- **Word Battler** (E1, grades 2–5, slug `word-battler`, a new game): PLAN APPROVED (2026-12-05), look preview and test battle BUILT (2026-12-06), **half 1 BUILT (2026-12-06)** on draft PR #277, waiting for the owner to play it. The owner's idea: a kid-friendly, turn-based vocabulary battle in the pixel style, where children **collect friendly word creatures** (all original designs), rarer creatures carry harder words, and more creatures and words are added over time. Details below.

#### E1 Word Battler

**The owner's choices (2026-12-05):** the Storybook Realm world (a new world: a land drawn inside a giant storybook); **bond words** to befriend a creature (after a battle, learn its three bond words and answer each one); grades 2 to 5 (a K to 5 version for younger children may come later); part-of-speech badges only (noun, verb, adjective); saving in the browser plus a save file; the **Word Tower** ranked mode in half 2, after the arcade leaderboard (PR #276); the draft names kept (Inkpip the starter, Keeper Amara Nwosu, Quill the ink sprite, Rook the friendly rival).

**How a battle works** (rules in `src/games/word-battler/rules.ts`, the screen in `battle.ts`, styles in `wb.css`):

- **Attack (since 2026-12-10, see "Word cards and growing words" below):** pick one of three **word cards** dealt from the whole grade pool; each card is a word and a move (Define, Fill the blank, Use it or Opposite). More power stars hit harder: 10, 14, 19, 25 or 32. A hint halves the hit; a wrong answer fizzles with a short note on why, and the word goes in the review list.
- **Block:** when the wild creature attacks with its word, pick the word that means almost the same. At level 3 some attacks are a **Counter**: pick the opposite, and half the hit bounces back.
- **Rest:** pick the sentence that uses a word the right way, to get 15 energy back. **Swap:** change creatures (uses the turn). A creature at 0 energy naps and the next one comes in; losing is gentle and lists the words to practice.
- **Ask Quill:** the example sentence, then one wrong answer crossed out, then the right answer outlined.
- **Levels:** each skill (meaning, synonym or opposite, sentence) goes up after two clean answers and down after two misses; level 1 has three choices with the example showing, level 3 has four choices and Counters.

**Creatures** (`src/games/word-battler/creatures.ts`, art in `src/kit/worlds/storybook/creatures.ts`): Inkpip (starter, an ink drop), Mossnib (common, a moss-shelled snail), Nookbun (uncommon, a burrowing bun with page-edge ears; first drafted as Burrowbun, renamed because that name is already used by another game), Glimmoth (rare, a lantern-winged moth), Tomebeak (epic, an owl with a book beak) and Thesaurex (legendary, a giant of stacked books). Rarity sets the words' grade and power stars; each creature has four words, the first three are its bond words. 24 words so far (`words.ts`), each with a meaning, an example, a misuse, synonyms, opposites and three wrong meanings with notes.

**Storybook Realm art** (`src/kit/worlds/storybook/`, kept out of `WORLD_STYLES`, `SETTINGS` and `worlds.css` until the owner approves the look): `style.ts` (24 px, 16-bit, lantern time in the evening), `art.ts` (the cast, Quill, the ink egg, the Meadow Margins battle backdrop by day and at lantern time), `creatures.ts` (the six creature painters, four frames each).

**Look preview:** `/lookdev/words/` (`#play`, `#play-evening`, `#cast`, `#meadow`, `#meadow-evening`; code in `src/lookdev/words.ts`). The test battle: Inkpip and Nookbun against a wild Mossnib, then befriending it. 22 unit tests in `tests/wb.test.ts`; `tests/wb-battle.test.ts` plays the battle screen through a win with befriending, a gentle loss and the hint ladder.

**Half 1 built (2026-12-06, the owner: "Build half 1")** on the same draft PR #277 (not merged; not listed on the site yet, because a card picture needs a browser). Open it at `/games/play/word-battler/index.html`. Code in `src/games/word-battler/`:

- `game.ts` the game (title, story, egg, talks, battles over the world, the Word Book, the save file, the grown-ups page), `game.css` its styles (the Storybook Realm's talk-box colors live here, not in `worlds.css`), `world.ts` the walking map (`inkGrid()` builds its walls), `content.ts` every line people say, the Story Book pages and the grown-ups page, `progress.ts` the encounter, trainer, mastery and Rare Glow rules, `save.ts` saving and the save file, `music.ts` the songs; the map art in `src/kit/worlds/storybook/inkwood.ts`.
- **The Inkwood:** Inkwell Camp (Keeper Amara, the Word Book lectern, the ink well), the Meadow Margins (Ravi) and Whisper Woods (Mei), with the pencil fence between them. Rook guards the fence gap; beating Rook opens the woods, and Rook waits again at the edge of the woods, where the paper is still blank.
- **Hatching:** pick the ink color and a nickname; Inkpip follows you around.
- **Wild battles:** walking in tall grass brings out a creature after a few steps. Win, then answer its three bond words to befriend it. A creature you already have gives a practice battle. **Rare Glow:** clean answers (right first time, no hint) fill an 8-pip meter; a full glow brings out a shy creature you do not have yet.
- **10 creatures** in half 1 (52 words): Inkpip; Mossnib, Puddlehop, Speckledrop, Thimblebug and Commawren in the meadow; Fernling, Hushfox, Mistnewt and Nookbun in the woods. A web search found no well-known game using these names.
- **Four trainer battles in order:** Ravi (Story Book page 1), Rook at the fence, Mei (page 2), Rook at the edge (the half-1 ending). Losing sends the team to nap at camp; nothing is lost.
- **The Word Book** (B, the Book button or the lectern): Creatures (team of up to three, leader, met and not-met cards), Words (four per creature, a gold star after clean answers in three different battles), Practice (missed words, a short quiz with the same mix-up notes), Story (the pages, read aloud).
- **Saving:** in the browser, plus a Save button that downloads a save file and loads one back (checked and cleaned before use). The grown-ups page shows creatures, battles, words seen and mastered, skill levels and the practice list. Lantern time (evening) can be switched on by Keeper Amara.
- **Tests:** `tests/wb-game.test.ts` (the map: the woods are closed while Rook stands at the fence and open after; every grass patch can be reached; encounters, trainer order, mastery, practice, the save file) and `tests/wb-flow.test.ts` (plays half 1 in a pretend browser with a stand-in map: the egg, the Word Book, beating Ravi, befriending a wild creature, the save file and the grown-ups page). 607 game tests pass in all.
- Not checked in a real browser here (none available): the look and feel of walking, which the owner checks on the preview page.
- **Words take turns (2026-12-06, after the owner played half 1):** the owner found that children could keep attacking with the one word they already knew. Now a word used for an attack (right or wrong) **rests** until the creature's other words have had a turn: its card is greyed with a Resting tag and can't be picked. When all four have had a turn they wake up again, except the one just used, so no word goes twice in a row. Each creature keeps its own resting words for the whole battle (`resting` and `useWord` in `rules.ts`; tests in `tests/wb.test.ts` and `tests/wb-battle.test.ts`).

- **Word cards and growing words (2026-12-10, the owner's picks "option 1" and "option 4"):** resting words were not enough: each creature still had the same four words, and children kept picking words they already knew. Now:
  - **A dealt hand.** Each attack deals three word cards. A card is a word plus a move: **Define** (pick the meaning), **Fill the blank** (a sentence with a gap; the card hides the word, so the child has to find it), **Use it** (pick the sentence that uses it right) or **Opposite**. Words come from all the words of the creature's rarity (24 grade-2 words for the starter and common creatures, 16 grade-3 words for uncommon ones), not from four fixed words. The creature's own four words still are its bond words, and what it says when it is wild or a trainer's.
  - **The dealer** (`dealHand` in `rules.ts`) favors words the child is still learning: one missed word to review, words not played yet this battle, words dealt least, and words not in the last hand; mastered words come last. A new word always comes as Define, and at most one new word a hand while there are words to practice. A word gets a move it hasn't been answered with yet. The word just played is never dealt next.
  - **Mastery** now means answering a word cleanly in **three different ways** (`MASTER_WAYS` in `progress.ts`; Block and Counter count as ways too). The Word Book shows each word's ways.
  - **Rare creatures grow their words.** When a rare creature's word is mastered, it swaps for a harder grade-4 word, which it learns with a toast, and its hand always holds one of its own words to learn. In half 1 that is Commawren (hesitate, nestle, warble, ascend) and Mistnewt (meander, dense, dissolve, inquisitive): **8 new words** (`words-rare.ts`), 60 in all. Glimmoth, Tomebeak and Thesaurex in half 2 will need about 12 more. The Word Book shows the grown words, locked until the word before is mastered.
  - **Fill-the-blank sentences** for all 60 words in `fills.ts`.
  - Removed: the resting cards (`resting`, `useWord`). Old saves keep their words: each mastered word counts one way (Define).
  - **Tests:** `tests/wb.test.ts` (the hand, the dealer, the sentences, growing), `tests/wb-game.test.ts`, `tests/wb-battle.test.ts`, `tests/wb-flow.test.ts`; 630 game tests pass. Not checked in a real browser here: how the cards look and feel on a phone.

**Half 2 built (2026-12-24, the owner: "let's continue building Word Battler")** on the same draft PR #277 (not merged; listed behind the Vercel Flag `game-word-battler`, so it stays hidden when it merges):

**Merged (2026-12-25, PR #277)** behind the Vercel Flag `game-word-battler` for testing (the owner: "You can merge it behind the flag now for testing behind the flag"). The live site hides it (its page and its files return 404) until the flag is on. Word Tower waits for the arcade leaderboard (PR #276), the owner's choice on 2026-12-24.

- **The far pages** (one long map, `inkwood.ts` plus the new `src/kit/worlds/storybook/farpages.ts`): at the woods' edge a row of blank pages stands across the map until Rook is beaten there, then folds away. Past it: **Inkwell Lake** (a lake of ink with lily pads, a dock and reed patches; Joaquín Herrera, Story Book page 3), **Rook on the lake bridge**, **the Crystal Library** (a stone floor, a red reading carpet, crystal bookshelves and glowing crystals, crystal-moss patches; Dr. Sela Mataele, page 4), and a **stone arch** whose book door has four page slots and opens with all four pages. Behind it is **Lexicon Summit**: festival flags, lanterns and the giant book stack where Thesaurex sits.
- **The finale:** the fourth page opens the arch and starts the **Word Festival** at lantern time. Rook waits on the summit with a full team of three; after that, Thesaurex wakes up for a battle and then teaches **five bond words** (its four plus *eloquent*). Befriending it is the ending.
- **Trainers in order** (`TRAINERS` in `progress.ts`): Ravi, Rook (fence), Mei, Rook (woods' edge), Joaquín, Rook (lake bridge), Dr. Sela, Rook (summit). `rookSpot()` and `gatesOpen()` set where Rook stands and which gates are open from the battles won.
- **Five new creatures** (18 in all; a web search found no well-known game using these names): Ripplet (common, a fish drawn in one ink swirl), Bookback (uncommon, a turtle whose shell is a closed book), Pleatcrab (rare, a folded-paper crab) at the lake; Prismew (rare, a crystal kitten) and Scrollwyrm (epic, a dragon made of a scroll) in the library. Lake grass: Ripplet, Bookback, Pleatcrab, shy Glimmoth. Library grass: Prismew, Bookback, Scrollwyrm, shy Tomebeak.
- **33 new words** (93 in all): 21 for the new creatures and Thesaurex's fifth bond word (`words-lake.ts`), and 12 growing words (`words-rare.ts`): Glimmoth grows into *bizarre, apprehensive, camouflage, luminous*, Prismew into *mesmerize, contemplate, visible, elegant*, Tomebeak into *endure, aftermath, negotiate, meticulous*. A grown word keeps its word type and is harder. **Thesaurex does not grow**: its words (grade 6 and 7) are already the hardest in the game. Fill-the-blank sentences for all 33 in `fills.ts`.
- **Hand pools now:** 28 grade 2 words, 20 grade 3, 12 grade 4, 8 grade 5; Thesaurex borrows grade 5 words to fill its hand.
- **Battle backdrops** for the lake, the library and the summit (`battleBackdrop()` in `farpages.ts`).
- The Word Book lists all 18 creatures and four Story Book pages; saves keep pages 1 to 4 and the whole map.
- **Tests:** `tests/wb-game.test.ts` (the blank pages and the arch block the way until they open; every grass patch can be reached; every creature but Thesaurex lives in some grass; Rook's spots; the gates; trainer order), `tests/wb-flow.test.ts` (the gates open in the pretend browser, a lake battle, and the finale: Thesaurex sleeps until Rook is beaten on the summit, then five bond words and the ending). 639 game tests pass.
- **Not built: the Word Tower** ranked mode. It needs the arcade leaderboard from PR #276, which is not merged yet.
- Not checked in a real browser here (none available): walking the far pages, how the new art looks on screen, and the finale's feel. The art was checked as pictures rendered in node.

**Next:** the owner plays half 2 on the preview page; then the Word Tower once PR #276 merges.

#### E2 Word Dash (working title): COMPLETED ✅ (2026-12-29, behind its flag): plan approved (2026-12-26), step 1 built (2026-12-26), half 1 built (2026-12-27), half 2 built (2026-12-29)

> A new English game (slug to come, `word-dash` for now), grades 2 to 5. The owner asked for more engaging games inspired by popular games (2026-12-26) and picked all four ideas; Word Dash is the party obstacle racer. All characters, courses and art are original. The full plan is the owner's Claude Doc "Word Dash: game plan". It is the third game in the low-poly 3D style of Kingdom Builders: Africa and Rock Cycle Racing.

##### The game in short
Kids race eight other foam-suited runners across a floating toy-fair stadium, Bounce Bay. Stretches of pure play (bounce pads, a spinning foam sweeper, a wobble bridge, rolling letter blocks, conveyor belts) are broken up by word gates. Before each gate a sign shows the question (about four seconds ahead) and Echo the parrot reads it aloud. Only the door with the right answer opens: it gives a speed boost; a wrong door is a soft foam wall that bounces the runner back about a second and a half, lights the right door and Echo says why. Nobody is knocked out. Coach Rosa Ibarra hosts; Zip is the friendly rival who guesses at gates.

##### Owner answers (2026-12-26: all of Claude's picks)
- **Name:** pick a new one before launch (several app store games already use "Word Dash"); Word Dash stays the working title.
- **Grades:** 2 to 5 with three levels (2, 3 or 4 doors a gate).
- **Show format:** points by place, nobody knocked out.
- **Wrong door:** a soft bounce back and a why line.
- **Setting:** a new world, Bounce Bay.
- **Names:** keep Coach Rosa Ibarra, Echo and Zip.
- **Leaderboard:** a Weekly Dash board once PR #276 is tested and merged.

##### Step 1 built (2026-12-26): the look preview and the test course
- **New kit code:** `src/kit/runner/runner.ts`, the running physics (run, stop, jump, dive, bumpers, open edges and gaps you fall through, conveyor push, a tipping floor). It sits beside the race kit and uses its `TrackPath` for the course's shape.
- **Game code** in `src/games/word-dash/`: `content.ts` (the cast, the lines, 60 gate questions: spelling, end marks and fill the gap, 6 or more per level each, every one with a why line), `course.ts` (the Splash Start course as data and pure rules: stretches, pads, the sweeper, the blocks, gates, checkpoints), `sim.ts` (a whole race as plain state: every runner on the same physics, computer racers that read the sign and sometimes guess, gates, bumps, splashes, places), `controls.ts` (keys, the touch stick, tap a door to run to it), `models.ts` (the runners in foam suits with letter and punctuation crests, Coach Rosa, Echo), `scene.ts` (Bounce Bay: docks, sea, bumpers, bridge, sweeper, blocks, belt, gates with their words on the doors, start and finish arches, podium, stands, balloons, a lighthouse), `race.ts` (the race screen: start card, countdown, the gate sign with a button per door, the why toast, pause, the finish card with stars and the gate review) and `wd.css`.
- **Pages** (dev server only, at `/lookdev/dash/`): `#play` (the test race, two doors a gate), `#play-level2`, `#play-level3`, `#play-easy` (slower near gates and runs by itself), `#cast`, `#course`; flags `-low`, `-steady`, `-evening`.
- **Keys:** arrows or WASD to run, Space to jump, Shift to dive, 1 to 4 to run to a door, R to hear the sign again, Escape to pause. Touch: a stick on the left, Jump and Dive on the right, tap a door on the sign.
- **The test course** runs about 45 to 60 seconds: start, a bounce pad over a gap, the spelling door, the sweeper, the wobble bridge, the end mark door, the block ramp, the conveyor belt, fill the gap, a fun pad, the finish and the podium. Five computer racers (Zip, Mila, Theo, Ana, Kai).
- **Checks:** `tests/wd.test.ts` (the physics, the course, the words, whole races at every level where every racer finishes, a careful reader beats a guesser of the same speed, the controls, the models and the scene build) and `tests/wd-race.test.ts` (the race screen from the start card through the three gates, a wrong door's why line, to the finish card and its gate review, with the 3D stubbed). 762 game tests pass and the type check is clean. The first real play in a browser is the owner's, on a private preview page (no browser on the cloud computer).
- Not listed on the site yet, and not behind its flag yet: the test course is only on the look preview. The flag `game-word-dash` comes with half 1.

##### Half 1 built (2026-12-27, the owner: "I approve of building the first half")
- **The game** opens at `/games/play/word-dash/index.html` (entry `word-dash/index.html`, code `src/games/word-dash/main.ts` and `game.ts`). It is listed on the site behind the Vercel Flag `game-word-dash` (English, grades 2 to 5, a placeholder card picture until `npm run thumbnails -- --only word-dash`).
- **Bounce Bay** (`game.ts`): the hub over the start docks, with the child's runner dancing, Coach Rosa and Echo. Coach Rosa's opening asks the child's grade (grade 2, 3, or 4 and 5), which sets the starting level of every gate type; after that each gate type moves on its own with the kit's mastery rules (`skillId` is `wd-<kind>`). Buttons: Race (the course menu), Play a show, Practice lap, Wardrobe, a tip from Coach Rosa, race settings (Easy mode, Simpler graphics, Steady camera), Settings and For grown-ups.
- **Three courses** (`course.ts`, drawn by `scene.ts` with a look per course): Splash Start (spelling and end marks, 3 gates), Page Turner (a giant book: flip-page floors that toss you back if a page lifts under you, ink puddles that slow you, two sweepers, a gap with a pad; meaning and word type gates, 4 gates) and Homophone Hills (green slopes with two runs of rolling letter blocks, a wobble bridge, two sweepers, a belt; fill the gap, 4 gates). Courses open in order. Races take about 45 to 90 seconds.
- **Gates** (`content.ts`): 126 questions. New gate types: meaning doors (a short meaning on the sign, words on the doors) and word type doors (a sentence with one word lit up; noun or verb at level 1, adjective at level 2, adverb at level 3). Every gate has a why line.
- **Racers:** the child plus eight computer racers (five with simpler graphics). Zip guesses less on each course (`ZIP_AIM`), as the plan says.
- **The show** (`show.ts`): the three courses in a row; points by place (10, 8, 6, 5, 4, 3, 2, 1, 1) plus 2 for every gate right the first time; a points table after each race and the show result at the end (a show podium adds 5 or 10 show points). It opens once all three courses are open.
- **Stars and show points:** two stars per course (top three, every gate right the first time), 6 in half 1. Every race adds its points to the child's show points, which are never spent.
- **Practice lap:** gates the child got wrong are saved (up to 12). A practice lap on Splash Start, with no racers, brings back up to four of them; passing a gate (or getting it right the first time in a race) clears it.
- **Wardrobe** (`wardrobe.ts`): 44 pieces opened by stars or show points: suit and trim colors, crests (letters and marks), skin tones, hats (cap, bow, bucket hat, party hat, foam crown), trails (bubbles, stars, confetti, sparkles) and finish dances (hop, wave, spin, wiggle, flip).
- **Saving** (`save.ts`, key `wordDash.save`, checked on the way in) and the **grown-ups page** (`grownups.ts`: what each level teaches, the standards, talk ideas, help, what it simplifies, and a progress report with the gates to talk about).
- **Checks:** `tests/wd.test.ts` (every course, the flip pages and ink, every gate type and level, whole races on every course where every racer finishes in under 150 seconds), `tests/wd-race.test.ts` and `tests/wd-game.test.ts` (the save, points, the show table, the wardrobe, levels, practice, and the whole game in a fake browser: title, Bounce Bay, a race, Next to Page Turner, and a whole three-race show). 785 game tests pass. Not yet played in a real browser here; the owner plays it on the private preview page.

##### Half 2 built (2026-12-29, the owner: build every phase with automated tests and merge the full game behind its flag for the team's QA)
- **Code review fixes first** (Codex on PR #296): a practice lap with one or two missed gates now builds only the gates in play (it used to crash), the race screen frees the renderer with its own clean-up (so old races no longer stay in memory through the resize watcher), and show points come from a snapshot taken the moment the child finishes (so waiting on the finish card can't change them).
- **Three new gate types** (`content.ts`, 69 new questions, 195 in all): comma doors (the sign shows the sentence with no commas, each door puts them somewhere else: lists, dates and letters at level 1; city and state, yes and no, names and first words at level 2; joined sentences, opening parts, extra words and speech at level 3), apostrophe doors (short forms like don't at level 1, one owner at level 2, more than one owner and its or it's at level 3) and capital doors (the same sentence written different ways: names, days, months, I and the first word; places, holidays, languages and titles; book titles, speech, and words that stay small like seasons and directions). Plus six more end mark questions. Long doors wrap onto a few lines (`doorText`, `wrapWords`). Each kind moves level on its own, as before.
- **Punctuation Peak** (`course.ts`): a tall foam mountain that climbs 16 units, with foam dots rolling down two slopes (each dot carries a mark), two wobble bridges, a pad over a gap, a red belt that pushes you back, and a sweeper near the top; comma, end mark and apostrophe gates (5). Snowy mountains, clouds and giant punctuation marks around it.
- **Capital Castle**: a giant bouncy castle with two bouncy floors (every landing bounces you up again), four foam rams that pop out of the walls in turn (the middle of the path is safe, and they peek out first so you can see them coming), a moat with a pad, a drawbridge, rolling capital letter blocks and a sweeper; four capital gates. Towers with pointed roofs and flags.
- **The Big Show** (the finale, opens once all five courses are finished): three races at night (Capital Castle, Punctuation Peak, then the new Grand Stage), with every kind of gate mixed in (every one of the eight kinds comes up across the three races). Night lighting, bulbs along the course, sweeping spotlights and stars, its own tune. The Grand Stage has a little of every course: a pad over a gap, flip pages, a sweeper, a bouncy floor, ink, rams, a wobble bridge, rolling blocks, a belt and a second sweeper, with five gates. A double show bonus (20 or 10). Three stars: finish the Big Show in the top three, win it, and get every Grand Stage gate right the first time. 13 stars in all. Big Show races give show points but no course stars.
- **Shows** now use the newest three open courses. **Wardrobe:** 8 new pieces (Snowcap and Starlight suits, Apostrophe and Capital C crests, a show top hat, a fireworks trail, a Take a bow dance), opened by 7 to 13 stars. **Grown-ups page** covers the new skills and standards. Coach Rosa has new tips.
- **Checks:** `tests/wd-half2.test.ts` (the new questions, the new courses, the rams and bouncy floors, every gate and checkpoint off bouncy floors, belts and bridges, a perfect reader finishing every new course at every level, the scene by day and at night, the Big Show's mix, opening and stars, old saves still loading) and a whole Big Show in a fake browser in `tests/wd-game.test.ts`; the existing tests now cover all six courses. 814 game tests pass. Not played in a real browser here: the team's QA is next.
- A bug the tests found and fixed: a checkpoint on Capital Castle's drawbridge put a fallen runner straight back on the tipping bridge, so it could fall again and again. Checkpoints now never sit on a bridge or a bouncy floor.

**Next:** the team's QA (the game is merged and hidden behind the Vercel Flag `game-word-dash`; open it with the tester pass). Pick a new name before launch, and take a real card picture with `npm run thumbnails -- --only word-dash`. The Weekly Dash board waits for the arcade leaderboard (PR #276).

- **Lost City Quest** (H2, History, grades 3–5 with a stretch to 6, slug `lost-city-quest`, a new game): PLAN APPROVED (2026-12-26, the owner: "Build with your picks"), test area built (2026-12-26), half 1 built (2026-12-27), **half 2 built and the game COMPLETED ✅ (2026-12-29)**, merged with PR #297 behind the Vercel Flag `game-lost-city-quest` for the team's QA. Details below.

#### H2 Lost City Quest

The owner asked for more engaging games that take a popular game as inspiration, and picked four ideas to build one or two at a time (2026-12-26). This one is an original 3D exploring adventure in the feel of games like Zelda: kids walk the real ruins of one city, find clues the way archaeologists do, solve puzzles, and use a **Story Lens** that shows each place as it was. The full plan is the owner's Claude Doc "Lost City Quest: game plan", with its facts and sources.

**The owner's choices (2026-12-26, all of Claude's picks):** the first city is **Kilwa Kisiwani** (Tanzania), not Timbuktu, because Kingdom Builders' Mali chapter already teaches Timbuktu, and Kilwa adds the Swahili Coast and the Indian Ocean trade that Kingdom Builders left for later; grades 3 to 5 with a stretch to 6; today's ruins with the Story Lens showing 1331; kids design their own explorer; more cities can be added later as chapters (Timbuktu next); a test area first, then two halves; the draft names kept (Dr. Zawadi Mbwana the archaeologist, Kasa the green sea turtle, Amani an apprentice coral cutter in 1331, Fundi Bakari a mason). Ibn Battuta's visit in 1331 is the planned finale. It ships behind the Vercel Flag `game-lost-city-quest`.

**How it differs from Kingdom Builders:** one city deeply, on foot, with the camera behind the explorer, about how we know the past; Kingdom Builders covers eight peoples lightly from above, about how the land shaped their lives.

**Test area built (2026-12-26)**, the Landing Beach and the Great Mosque, as a look preview page only (not part of the site build, so the site does not change):

- **New kit code** (`src/kit/explore/`, plain logic, used by no other game yet): `walker.ts` walks on foot over a `CollisionGrid` (camera-relative movement, sliding along walls, climbing low steps by walking into them, tap-to-walk routes planned on cells the whole footprint fits in, the nearest thing to use), `followCam.ts` a camera behind the walker that drifts back behind it after a manual turn (steadier with reduced motion), `stick.ts` a thumb stick for phones.
- **Game code** in `src/games/lost-city-quest/`: `island.ts` the ground, the tide bands, the mosque's walls, doors and columns, and where everything stands; `tide.ts` the tide (low near 6 AM and 6 PM); `lens.ts` the Story Lens sweep; `progress.ts` the order of the steps and the dome puzzle; `content.ts` every word; `models.ts` the cast, Kasa, the beach and reef props and the buildings as ruin and as built in 1331; `scene.ts` the world; `panels.ts` the cards (make your explorer, the tide chart, the dome puzzle, the Field Journal, the end card); `play.ts` the test area; `music.ts` two tunes; `lcq.css`.
- **What it plays:** make your explorer; Dr. Zawadi's welcome and Kasa; three beach clues (a cut coral block, an old lime kiln, a piece of a Chinese bowl), each a short question with the hint ladder; the tide chart (pick a time; at 6 AM or 6 PM the flat rocks to the reef come out); the reef at low tide; up the hill into the Great Mosque's dome room (bowls in the plaster date the dome); the dome puzzle (square room, corner arches, dome); the Story Lens, whose ring sweeps out from the explorer as the ruins sink and the 1331 buildings rise; Amani, Fundi Bakari and townspeople in 1331; the Lens back to today.
- **Page:** `/lookdev/kilwa/` (`#play`, `#play-mosque`, `#play-1331`, `#cast`; flags `-low` and `-quick`; code in `src/lookdev/kilwa.ts`). The owner tries it on a private preview page.
- **Tests:** `tests/lcq.test.ts` (walking, the stick, the island: every spot open at low tide, the reef reachable only at low tide, a route from the beach into the dome room, walls and doors; the tide; the lens; the steps; the dome puzzle; the words; the 3D pieces build with no broken points) and `tests/lcq-play.test.ts` (plays the whole test area in a pretend browser). 761 game tests pass, and the game build is unchanged.
- **Not checked in a real browser here** (none can be downloaded): the look, the camera, walking feel and the phone layout. The first real look is the owner's.

**The owner played the test area and said it plays well (2026-12-27, on a voice call), and approved half 1.**

**Half 1 built (2026-12-27)** on the same draft PR #297, not merged:

- **The island grows** (`island.ts`): the old town west of the mosque (four coral houses around the market square), and the headland to the east with Husuni Kubwa on its cliff. Cliff faces are blocked in the walking grid (`tooSteep`, headland only); a rock strip at the foot of the cliff and the stair cut up it only dry out at low tide (tide band 2, like the reef). A thorny thicket closes the road from town until the explorer arrives up the sea stair, when Dr. Zawadi cuts a way through. Walls are plain data (`Seg`, `rectSegs`, `townSegs`, `palaceSegs`) shared by the collision and the 3D models. `routeTo` (kit) now searches up to 30,000 cells, so tap-to-walk works across the wider island.
- **The steps** (`progress.ts`): beach, tide, reef, beach talk, mosque, dome, lens, mosque talk, town (3 finds), market (Story Lens, Amani), trade, back to today (trade map), town talk, palace road (thicket), cliff tide, sea stair, palace finds (4), plan, palace in 1331, palace talk, done. Three stars per place (finds, puzzle, talk-it-through; 12 in half 1), and stars open new explorer looks (a kofia cap at 3, an orange outfit at 6, a purple pack at 9, a gold outfit at 12).
- **The old town and market:** Dr. Zawadi gives the trowel and brush; two dig spots (brush three layers away: a copper coin of Kilwa with a sultan's name, a glass bead from India) and the square holes for mangrove roof poles. In the market of 1331, Amani asks for blue and white bowls for the dome and gives a pouch of copper coins; the traders swap one thing for another (Mama Rehema's fish for coins, Juma's mangrove poles for fish, Nahodha Salim's bowls from China for poles), so kids work out the order. Back in today, the trade map matches gold (Great Zimbabwe through Sofala), cloth and beads (India), bowls (China) and poles going out (Arabia), and stays open from the Map button.
- **Husuni Kubwa:** the thicket and the tide chart by the cliff, the walk under the cliff at low tide, the sea stair; then the lantern for the dark storerooms (lit only by small square holes, as Archnet describes), the eight-sided pool (about 8 meters across), the low walls of the unfinished east wing, and the palace plan puzzle (label the storerooms, the pool, the courtyard and the stair on the plan). Through the Story Lens: plastered walls, the pool full, the east wing under scaffolding, and Bi Halima, keeper of the stores.
- **Talk-it-through questions** (`TALKS` in `content.ts`), one per place: why coral and lime, what a mosque still in use says about the people (they never vanished), why many Kilwa coins at Great Zimbabwe point to trade, and whether we know why the palace was left unfinished (not for sure: say what the evidence shows).
- **The game page** (`lost-city-quest/index.html`, `main.ts`, `game.ts`): the title card (Continue, New game, Settings, For grown-ups), the menu (change your explorer, settings, For grown-ups, back to the title), saving in this browser (`save.ts`, every milestone and every 20 seconds, cleaned on the way in), the Field Journal with empty pages that say where to look, the city map (places gray until worked out, the next goal ringed, stars per place), the For grown-ups page (`grownups.ts`, with sources and the later history as a talking point), and a Tide button after half 1 for the harbor in half 2.
- **On the site:** listed in `lib/content/games.ts` behind the flag `game-lost-city-quest` (hidden until the flag is on), with a placeholder card picture. Built to `public/games/play/lost-city-quest/`.
- **Look preview pages:** `/lookdev/kilwa/` adds `#play-town`, `#play-market`, `#play-palace` and `#play-palace-1331`.
- **Tests:** `tests/lcq-half1.test.ts` (routes into every house and the market, the palace behind the thicket and the stair at low tide only, the cliff, the palace walls and pool, the full step order, the market swaps, stars and look unlocks, the trade map answers, a broken save cleaned, the words) and `tests/lcq-play.test.ts` (now plays all of half 1 in a pretend browser and checks the save). 772 game tests pass.
- **Facts checked for half 1:** World History Encyclopedia (Kilwa minted its own copper coins; fine cloth and glass beads from India; mangrove poles exported; gold from Zimbabwe through Sofala), Archnet sites/3780 (the south court's storerooms likely a center of trade, back rooms lit only by small square holes; the pool octagonal, about 8 meters across, with seats, steps and a drain over the cliff; steps winding down to the beach), Archaeology magazine (about 100 rooms; the palace occupied only a short time and left unfinished; reached today by a staircase cut from the water).
- **Not checked in a real browser here:** the look of the town and the palace, and the phone layout of the new cards.

**The owner's go-ahead (2026-12-29):** "I'm giving you permission to proceed with automated tests and without my manual play testing moving forward. I want you to continue building the game, self improve with testing, and then merge the full game when done so it's behind our feature flag." So half 2 was built and checked with automated tests only, and merged behind the flag for the team's QA.

**Half 2 built (2026-12-29). Lost City Quest is COMPLETED ✅ behind its flag** (merged with PR #297, hidden until `game-lost-city-quest` is on):

- **The harbor** (west end of the Landing Beach, after the palace talk): a half-built wooden boat on the sand and a wind flag on a wooden pier (the `boat` and `wind` clues). Through the Story Lens, Nahodha Salim waits by his dhow; the **wind calendar** (`seasonCard`, rules in `seasonPick`) plans his trip: out to India in April, May or August on the southwest wind (June and July blow the right way but are too stormy), home from December to March on the northeast wind. Talk-it-through: traders planned around the winds and often stayed in Kilwa for months. Dr. Zawadi then lends a boat.
- **The boat trip:** walk to the end of the harbor pier; the boat follows a curve round the reefs to Songo Mnara (about 5 seconds, quicker with reduced motion), with Kasa swimming ahead. The sea between the islands is too deep to walk at any tide.
- **Songo Mnara** (`SONGO` in `island.ts`, `songo()` in `scene.ts`): its own island to the south, with a low town wall and gates, a family house (a stepped court by the street door, then a front room, a main room with carved coral niches, and an inner room, each further from the door), a palace, three mosques, and earth-and-wood houses outside the wall that are low mounds today and thatched houses in the past. Clues: the court, the niches, and a pot of coins dug from the inner room's floor. The **house plan** puzzle (`houseCard`) names the four rooms. The Story Lens shows the town in the late 1300s with Bi Mwana greeting guests in her court. Talk-it-through: the Kilwa Chronicle says the founders came from Persia, the evidence shows African origins; the best answer fits both.
- **The finale:** back at the harbor, the Story Lens shows Ibn Battuta just landed; he asks four questions (coral and lime walls, gold from inland Africa through Sofala, the southwest wind from around April, the Chinese bowls in the dome), and his closing words are based on his own book (the game says so). Back in today, Dr. Zawadi asks the last puzzle: he wrote that the buildings were of wood, but stone ones survive; both are true, because wood and earth rot away. Then the **museum display** (`museumCard`): eight finds into three glass cases (How they built, Trade across the ocean, Life by the sea), and the end card. Both islands stay open to explore.
- **Stars:** 7 places × 3 = 21 (the finale's finds star is the museum display, its puzzle Ibn Battuta's questions). New looks at 15 (red pack), 18 (ocean blue outfit) and 21 (gold pack). The half 1 end card is gone; finishing the palace gives the tide chart and points to the harbor.
- **Look preview pages:** `/lookdev/kilwa/` adds `#play-harbor`, `#play-songo` and `#play-finale`; the cast page adds Bi Mwana and Ibn Battuta.
- **Tests:** `tests/lcq-half2.test.ts` (both piers dry at high tide, no walking across to Songo Mnara, routes from the pier into every room of the house, the walls and gate, the step order to the end and 21 stars, the monsoon rules, one right answer and three hints for every new question, the words, saving) and `tests/lcq-play.test.ts` (now plays the whole game, beach to museum, in a pretend browser). 780 game tests pass.
- **Facts checked for half 2:** Archaeology magazine, "Stone Towns of the Swahili Coast" (Songo Mnara founded from Kilwa in the 1300s and lived in about 150 years; a stepped court near the entrance for greeting guests, especially traveling merchants; doorways and niches carved from large heads of coral; coin caches as foundation deposits; several mosques; the Chronicle's Persian founders against the African origins shown by later work), Fordham Medieval Sourcebook, Ibn Battuta (Gibb translation: Kilwa "a very fine and substantially built town, and all its buildings are of wood"; the sultan noted for his gifts and generosity), and the monsoon seasons used in half 1's plan.
- **Not checked in a real browser here** (none can be downloaded): the look of the harbor, the boat trip and Songo Mnara, and the phone layout of the wind calendar. That is part of the team's QA.

**Next:** the team's QA; then the owner turns on the flag `game-lost-city-quest`, and the placeholder card picture is replaced with `npm run thumbnails -- --only lost-city-quest`.

### Phase 4: Wrap-up: NOT STARTED

Final pass over all 27: new card pictures, homepage featured games, the player guide, the speed and size report, and the cleanup of the old HTML files and the old Google Fonts links.

## 5. Owner decisions (answered 2026-10-01)

1. **Art style:** keep the Seeds of Genius look, **2D retro pixel art** rendered with Three.js.
2. **Overlapping games:** **merge them into fewer, deeper games** (see the merge map in section 4).
3. **Subject order:** Math → Science → English and History.
4. **Characters:** **each game has its own host character.** The Rift Crew and the Spark Bots (Jaylen until December 2026) are the overarching theme of the site.
5. **Batches and approvals:** one PR per batch, with an owner check-in after each (recommended default; not changed).

## 6. Risks and how we handle them

| Risk | How we handle it |
|---|---|
| 43 games is a lot of work; quality could slip toward the end | The shared kit and question generators carry most of the load; every game gets the same scoring gate and owner check-in |
| The test machine has no graphics card, so measured speed is lower than real laptops | Measure on the test machine (software rendering) as a worst case, and the owner spot-checks on a real device per batch |
| A rebuilt game is worse than the old one for some players (for example, slower on old tablets) | The old file stays until the new game is approved; a low-detail mode is part of the kit |
| Changing a live game breaks links | Slugs and URLs stay the same; the content test checks every listed file exists |
| Factual errors in Science and History | A sources list per game, and a fact review in every check-in |

## 7. Progress log

- **2026-10-01:** Plan written. Games audited (43 to rebuild, emoji counts, no Three.js, Google Fonts loaded at play time). "Before" screenshots captured.
- **2026-10-01:** Owner answered section 5 (pixel art, merge into 27 games, Math first, a host per game). Phase 0 started.
- **2026-10-02:** Phase 0 built: Adventure Kit and Number Line Ninja (8.75/10 self-score; 22 unit tests, 27 browser checks). Waiting for the owner's check-in on look, feel and challenge level before Math batch M1.
- **2026-10-02:** Owner check-in: look and learning approved; asked for ninja outfits. Added gi colors, ninja masks (face mask or hood) and headbands. Owner approved Phase 0 (look, learning and ninja gear). Next: Math batch M1 on a fresh branch off `main` once this PR is merged.
- **2026-10-02:** Math batch M1 built: Counting Carnival (with Number Monster Feeding merged in), 8.9/10 self-score, 7 unit tests and 28 browser checks. Waiting for the owner's check-in before M2.
- **2026-10-02:** Owner tested Counting Carnival, approved it and merged PR #208. M1 COMPLETED ✅. Next: M2 (Math Dash: Library Sorter; Math Memory Match moves to M4 with Math Race Rally, as the merge map says).
- **2026-10-02:** The owner redesigned M2: Math Dash becomes "Library Rush", a Vampire Survivors-style game: pixel art with more action, books sorted by number range, chatty students, endless runs. The design is in the M2 section.
- **2026-10-02:** M2 built: Math Dash: Library Rush, 8.85/10 self-score, 12 unit tests and 34 browser checks. Waiting for the owner's check-in.
- **2026-10-03:** Owner tested Library Rush ("it plays really well"), approved it and merged PR #209. M2 COMPLETED ✅. Next: M3, Money and time (Money Market Madness with Cafeteria Cashier merged in, then Time Attack Clock).
- **2026-10-03:** Owner decisions for M3: Money Market gets an upgrade shop (food, drinks, condiments) paid for with the money earned; Time Attack Clock is built as proposed. M3 started.
- **2026-10-03:** M3 built: Money Market Madness (Cafeteria Cashier merged in; the old link redirects), 8.9/10, 11 unit tests and 20 browser checks; Time Attack Clock, 9.0/10, 11 unit tests and 37 browser checks. Waiting for the owner's check-in.
- **2026-10-03:** Owner tested both games ("they play well"), approved them and merged PR #210. M3 COMPLETED ✅. Next: M4, addition, subtraction and mixed operations (Math Race Rally with Math Memory Match merged in, Math Adventure Island, Treasure Hunt Calculator, Math Jeopardy Junior; merges follow the merge map).
- **2026-10-03:** M4 started. Owner decisions: Math Race Rally becomes a behind-the-car arcade racer (always moving, steer into the answer gate, boost or slow down, race a CPU car), with Math Memory Match as the pit stop after each race that earns cosmetic car upgrades. Math Race Rally built: 9.0/10, 12 unit tests and 27 browser checks. Waiting for the owner's check-in.
- **2026-10-03:** Owner tested Math Race Rally ("plays really well") and asked that a couple of wrong answers let Dash pass you again. Done with a momentum rule (see the M4 section); 15 unit tests and 29 browser checks.
- **2026-10-03:** Owner tested Math Race Rally again, approved it and merged PR #211. Math Adventure Island built (Treasure Hunt Calculator and Math Jeopardy Junior merged in): 9.0/10, 12 unit tests and 49 browser checks. Waiting for the owner's check-in.
- **2026-10-05:** Owner tested Math Adventure Island, approved it and merged PR #212 (with the new `remaster-game` skill). M4 COMPLETED ✅. M5 Geometry plan written with the skill (Shape Sorting Arcade merged into Geometry Builder Challenge). Owner approved: walking world, building yard, two halves, up to grade 4. Half 1 started.
- **2026-10-05:** M5 half 1 built (yard, Shape Sorting Arcade with a conveyor belt, Block Shop, Rush mode with Chip): 9 unit tests, 28 browser checks. Waiting for the owner's quick look before half 2.
- **2026-10-06:** Owner merged half 1 (PR #213) and asked to carry on; full team QA feedback on all the remastered games comes later. M5 half 2 built (Blueprint Workshop, Garden Yard up to 4.MD.3 with three-step L-shapes, The Big Build and the clubhouse opening), and the site now lists Shape Town Builders (Shape Sorting Arcade redirects). 9.1/10, 16 unit tests and 46 browser checks. Waiting for the owner's check-in.
- **2026-10-06:** Owner merged half 2 (PR #214). M5 COMPLETED ✅: 8 of the 11 Math games are done, and M6 (Fractions) and M7 (Multiplication and equations) remain. The team is doing QA on the finished games. The owner decided to add **game worlds** (a sci-fi world, an ancient world and more, chosen by children), with the owner and team placing each game in a world. Order: design the worlds, then build M6, M7 and the other subjects inside them, then the Echo narrative and an interactive world map on the site. Details and the handoff: `docs/GAME_WORLDS_PROPOSAL.md`.
- **2026-10-08:** Game worlds W1 approved. M6 plan written with the `remaster-game` skill; owner chose the name Forum Fraction Feast, a walking Roman forum with four jobs, built in two halves. Half 1 (the Bakery and Milestone Road) built.
- **2026-10-09:** Half 2 built (the Market Stall, the Mosaic, the Festival Feast and Frenzy mode); the site lists Forum Fraction Feast and `/games/fraction-pizza-party` redirects. 9.1/10, 27 unit tests and 51 browser checks. Owner approved and merged PR #220. **M6 COMPLETED ✅: 9 of the 11 Math games are done.** Next: M7 (Multiplication Space Quest with Multiplication Bingo Bonanza and Multiplication Tables Adventure merged in, and Equation Balance Scale) in the Star Station world, plan first. Handoff: `docs/M7_STAR_STATION_HANDOFF.md`.
- **2026-10-09:** M7 plan written (the M7 section above), after studying and playing the four originals. Found two problems in the live games: about 55% of Bingo Bonanza's calls have no answer on the card, and the Balance Scale freezes on subtraction with a negative answer. Waiting for the owner's choices and approval.
- **2026-10-29:** The owner merged the plan (PR #245) and answered "1a, 2a, 3a, 4 keep": the walking dig site, the ultraviolet Glow Room, a young Triceratops and the draft names. The look preview is built: the dig site by day and at dusk (the striped cliff with its five layers, the quarry with grid strings, the lab tent, the field museum, the footprint slab by the creek), the cast with Pebble the dog, the 16 fossils (and how they look under the ultraviolet lamp), the Triceratops skeleton, and close-ups of the four stations. Waiting for the owner's look before half 1.
- **2026-10-29:** The owner approved the look ("This is good") and PR #248 was merged, with the owner's standing approval to merge PRs once every automated check passes. **Fossil Dig Adventure half 1 is built:** the dig site, the Quarry dig with three tools and Pebble's sniff, the Cliff Wall puzzles, the two logbooks, the Fossil Drawer, saving and the grown-ups page (58/58 browser checks). Next: half 2 (the Prep Lab, the Trackway, and the Museum Night with the Glow Room).
- **2026-10-29:** PR #249 (half 1) merged under the owner's standing approval. The owner said "Build half 2". **Fossil Dig Adventure half 2 is built:** the Prep Lab bench, the Trackway tape, 36 more questions, Museum Night with the skeleton, the nickname, the mural and the ultraviolet Glow Room, and the site listing at the same address with a new card picture. 91/91 browser checks; 9.1/10. With its merge, **Fossil Dig Adventure is COMPLETED ✅**: 4 of the 14 Science games.
- **2026-10-29:** The owner merged half 2 (PR #250) under the standing approval, asked for the next Wild Lands game and picked **Animal Kingdom Match** (over Rock Cycle Racing, Weather Wizard Battle and Pollution Solution Squad). Its plan is written (the S3 section above): the field camp as home base with a Wildlife Rescue Center, four habitat trips (the Rainforest, the Desert, the Poles, the Wetland and Sea), each with spotting, bringing lost animals home with reasons and a Ranger Journal, and a Night Safari finale. Waiting for the owner's choices.
- **2026-10-29:** The owner answered "1a, 2a, 3a, 4a, 5 keep". The plan was merged (PR #251), and the look preview is built: the cast with Kiki the kinkajou, 20 new animals, the Rescue Center and the four habitats (the rainforest, the desert, the poles and the wetland and sea) by day and at dusk. It is waiting for the owner's look before half 1.
- **2026-11-03:** The look preview was merged (PR #252) and the owner approved the look ("yes"). **Animal Kingdom Match half 1 is built:** the camp with the Rescue Center and the Wild Lands map, the Rainforest and Desert trips with Kiki and the binoculars, the Rescue Center at three levels, 36 Ranger Journal questions, the journal's cards, saving and the grown-ups page. Next: half 2 (the Poles, the Wetland and Sea, the Night Safari, the optional Speed Match and the site listing).
- **2026-11-03:** PR #253 (half 1) merged under the owner's standing approval. The owner said "Build half 2". **Animal Kingdom Match half 2 is built:** the Poles with the research boat to Antarctica, the Wetland and Sea, 36 more questions, the Night Safari with the flashlight and eye shine, every animal on the lit map, Speed Match, and the site listing at the same address with a new card picture. 71/71 browser checks; 9.0/10. With its merge, **Animal Kingdom Match is COMPLETED ✅**: 5 of the 14 Science games.
- **2026-11-03:** The owner merged half 2 (PR #254). **Animal Kingdom Match is COMPLETED ✅: 5 of the 14 Science games.** The owner asked what Weather Wizard Battle is, asked for games that are "a little more action oriented, but still educational", suggested a side-scroller, and chose to plan Weather Wizard Battle. Its plan is written (the Weather Wizard Battle section above): the first side-scroller, following a water droplet round the water cycle through five Wild Lands regions, with the weather powers as the platforming tools, forecast stops, village requests and a Storm Front finale. Waiting for the owner's choices.
- **2026-11-04:** The owner chose "1a, 2a, 3a, 4 keep" (a platformer at your own pace with a river ride, the Storm Front finale, gentle falls with no lives, and the draft names). Step 1 built: the side-scroller physics in the kit, the art of the cast and the five regions, and a playable movement test at `/lookdev/#weather-play`. Waiting for the owner to try the jump and approve the look before half 1.
- **2026-11-04/05:** The owner tried the movement test ("The jump feels good, build half 1"). Half 1 built: the camp, six levels across Sunny Shore, Cloud Heights and Mountain Pass, the five powers, 54 questions, forecast stops, villager requests, the Weather Book, saving and the grown-ups page. 15 unit tests, 97 browser checks, provisional score 8.8. Waiting for the owner's look before half 2 (River Run and the Storm Front).
- **Half 1 merged (PR #257).** The build check failed twice on a Google Fonts download, so the site's five fonts now live in `app/fonts/` (`next/font/local`). The owner then asked about the learning goals and suggested a power-up shop: the weather powers stay story rewards with power cards, and a Weather Shop sells optional power-ups paid for with droplets and answer bonuses ("Given + shop", "Droplets + quiz bonus"). Built into half 1 before half 2.
- **Half 2 built.** The owner said "Build half 2": River Run (the raft ride with dry stretches and a waterfall; under the hills with a tree’s vapor, a cave and a refilled well) and the Storm Front (villagers indoors, counting from flash to thunder, the storm pushed out to sea past the lighthouse’s rod), 36 more questions, the finale, the site listing at the same address and the water-cycle-journey redirect. 28 unit tests, 157 browser checks, 9.1/10. **Weather Wizard Battle is COMPLETED ✅. 6 of 14 Science games done.**
- **2026-11-08:** The owner asked what Ecosystem Building Tycoon is, wanted a kid-friendly city builder instead of an action game, then a roguelike city builder; the plan is the S3 Ecosystem Building Tycoon section above, approved with "1a, 2a, 3a, 4 keep, but we should use 1a and 1b" (children pick a short or a long run). **Look preview built:** the art in `src/kit/worlds/wild-lands/eco-art.ts` (Warden Nia Achieng, Lupe Fonoti, Theo Park, Bramble the hedgehog, seven ground tiles with front edges, 26 pieces in seven role colors, the cards, the ranger boat, the open sea, fireflies and glowing mushrooms; kept out of the shared lists, so the finished games' build does not change) and the pages `/lookdev/#eco-cast`, `#eco-island` and `#eco-island-night` (add `-nia` for Warden Nia's talk box, `-long` for the long run's labels; on a phone the panel sits above the island and the cards below). The island page shows a run part way through: the hand of three cards, combo arrows and popups (a food chain, pollination, the circle of life, and an invasive vine taking points away), the health meter with its target line and the Field Notebook bonus. Waiting for the owner's look.
- **2026-11-08:** PR #260 (the plan and the look preview) merged under the standing approval; the owner said "You can proceed with building half 1". **Half 1 built** (code in `src/games/ecosystem-building-tycoon/`; not listed on the site until half 2):
  - **A run is one island** with its health targets (3 on a short run over 12 seasons, 5 on a long run over 20); the child picks short or long at the ranger station. The scoring is pure functions in `rules.ts`, one small rule each, checked against the science in 55 unit tests (`tests/ebt.test.ts`): plants score for sunlight (more next to water, on rich ground, when pollinated); an animal scores only next to food it really eats; plant, plant-eater and hunter in a row make a food chain; decomposers need something dead (a log, leaves, a big plant-eater's dung for the dung beetle) and then make rich soil for the plants next to them; a food chain plus that recycling is the circle of life; more plant-eaters than plants, or more hunters than plant-eaters, costs points (the energy pyramid); the invasive vine shades plants and creeps one square every other season until two native plants crowd it out.
  - **Targets were set by simulation**: a player who always takes Bramble's best move (and new tiles when nothing helps) restores at least 95% of 120 seeded islands of each kind and length; one who places at random restores at most 10%.
  - **The run screen** (`board.ts`): the island, the hand of three tiles (four with the Field team research), new tiles (2 or 3 a run), Bramble's sniff (the best square and why), the food web arrows (F), a preview of the points before placing, popups for every combo, and a thought bubble over animals with nothing to eat. Keys, mouse, and two taps on a phone (the first shows what would happen).
  - **Milestones**: each target reached brings one Field Notebook question; a clean answer earns a fourth research card. Seven research cards, each with its real science (seed bank, field team, bee hotels, compost, hawk eyes, reed beds, volunteer day).
  - **The end of a run**: restored islands turn to night with fireflies and a census bar chart (the energy pyramid); a missed target ends gently with Warden Nia naming what held the island back (hungry animals, no decomposers, too many plant-eaters or hunters, the vine, too few plants, no food chains). Every run, won or not, unlocks a tile (owl, deer, oak, dung beetle).
  - **Meadow Island** (Lupe: plants and the Sun) and **Pond Island** (Theo: food chains and webs; opens when the meadow is restored), 36 Field Notebook questions at three levels with misconception tags, a talk-it-through question for each, the ranger station, saving (a run can be left and picked up), music, the grown-ups page.
  - 47 browser checks in `scripts/e2e-ecosystem-building-tycoon.mjs`. Adding the game re-sorted the build's shared code files, so other games' file names changed; all 18 built games were opened and started with no errors.
  - **Provisional score 8.8/10**: gameplay 2.1/2.5 (a real planning loop with targets, research and rerolls; the finale comes in half 2), learning 1.85/2.0, look and sound 1.3/1.5 (the wide-screen board leaves empty sea below the island), usability 1.4/1.5, reliability 1.4/1.5, completeness 0.75/1.0 (the site listing comes with half 2).
- **2026-11-08/09:** Half 1 merged (PR #262) under the standing approval. The owner said "Build half 2". **Half 2 built, and Ecosystem Building Tycoon is COMPLETED ✅:**
  - **Woods Island** (Lupe and Bramble: decomposers and recycling): mostly rich soil, two oaks and dead wood to start. Every autumn each oak drops fallen leaves next to it, and leaves that no decomposer is breaking down pile up (the new "leaf pile" rule, -1 each).
  - **Wetland Island** (Warden Nia: balance and populations): a winding channel with wide muddy banks, starting with three snails and few water plants (a boom), and the invasive vine. New rule for every island: a hunter with prey next to it keeps one extra plant-eater in check (top-down control), so a crowded island can be fixed with plants and hunters.
  - **The Archipelago** (the finale, 16 by 10 squares): a meadow, a big west pond, a small east pond, a corner of woods and a wetland. A drought dries the east pond to mud for two seasons: lily pads, snails, fish and ducks there have to leave, while frogs, herons and cattails stay on the mud (3-LS4-4); Theo explains when it starts and when the rain comes back. Restoring it brings Open Day with Nia, Lupe, Theo and Bramble.
  - Islands open in order (meadow, pond, woods, wetland, then the Archipelago). The side panel shows a small census (plants, plant-eaters, meat-eaters) all the time.
  - **The research hut**: the **Field Guide** (a page for each of the 26 tiles found, with its role, what it eats and what eats it; tiles already on an island count as found) and the **food web board** (tap a food, then its eater; right arrows are drawn and saved, a backwards arrow gets "arrows point to the eater").
  - 36 new questions (72 in all): Woods (decomposers, fungi, the matter cycle, energy flows one way, compost) and Wetland (the energy pyramid, invasive species, reading a bar chart and a predator-prey graph, one tenth of the energy per step, droughts, draining wetlands, the wolves of Yellowstone), with new pictures (the decomposer cycle, census bars, a population graph). A talk-it-through question for each new island.
  - Targets for the new islands were set by simulation (careful play restores at least 95% of islands, careless play at most 10%, for every island and both run lengths; 74 unit tests in `tests/ebt.test.ts`).
  - Listed on the site again (the old entry had been hidden in PR #261), at `/games/play/ecosystem-building-tycoon/index.html`, with a new card picture; Bramble's sniff now always offers a "Place it here" button (it was phone-only).
  - 66 browser checks in `scripts/e2e-ecosystem-building-tycoon.mjs` (every island, the drought, Open Day, the Field Guide, the food web board, a phone).
  - **Score 9.0/10**: gameplay 2.3/2.5 (five islands, a finale with a drought and Open Day, research cards, unlocks, short and long runs; the board leaves empty sea on very wide screens), learning 1.9/2.0 (72 questions, the rules are the science, the food web board), look and sound 1.3/1.5 (seasons do not change the island's colors), usability 1.4/1.5, reliability 1.4/1.5, completeness 0.95/1.0.
- **2026-10-09:** Owner's first answers: Space Quest first, kept names, the deck and the planet, and **the main game becomes a space shooter** (with the station and planet around it). Game 1 of the M7 plan was rewritten as a shooter: flights through the Static cloud, answer rocks, rescued ships joining the fleet, a Bingo Boss finale and a landing on the alien planet. Waiting for approval of the revised plan.
- **2026-10-09:** Owner chose a vertical shooter and the friendly Static rocks, and **approved the revised plan**. Building Space Quest half 1.
- **2026-10-09:** Space Quest half 1 built: the station deck, the Formations and Engines flights, upgrades, the Star Map, saving and the grown-ups page. 10 unit tests, 41/41 browser checks, 44 fps. Provisional score 8.7. Waiting for the owner's look before half 2.
- **2026-10-10:** The owner played half 1 on the preview ("it plays well") and asked for half 2. Space Quest half 2 built: Cargo with Quartermaster Dot, Constellations with Navigator Sol, the Bingo Boss at the night shift (every call's answer on the card), the landing on the alien planet, and Meteor Run. The site now lists the new game, and Bingo Bonanza and Tables Adventure redirect to it. 9.1/10, 15 unit tests and 66/66 browser checks. Waiting for the owner's look; Equation Balance Scale comes next in its own PR.
- **2026-10-10:** Counting Carnival fix (found when re-running every game's browser test): tapping Munch from some angles left the player sliding round his personal space forever, so his talk never opened. Now the player arrives once close enough to talk (within 1.2 tiles). Its browser test is back to 28/28.
- **2026-10-10:** The owner asked for simpler question wording in Space Quest (the math stays the same). Every banner question was rewritten: short sentences with the facts first and one plain question; words that match the picture ("the blue line", "left part" and "right part" instead of "split the 6 by 7 formation after 5 columns"); no game jargon ("Charge the engine", "Fill the cargo log", "Shortcut for…"); and the same pattern for similar questions (for example "3 rows. 4 ships in each row. How many ships in all?"). The mistake sentences and hints lost "formation", "columns" and "on the banner" too. Math facts in the banner no longer break across two lines on a phone. 15 unit tests and 66/66 browser checks still pass.
- **2026-10-11:** The owner merged PR #224. **Multiplication Space Quest COMPLETED ✅: 10 of the 11 Math games are done.** Next: Equation Balance Scale on the alien planet (Game 2 above), in its own PR. Started by re-checking its open choices with the owner.
- **2026-10-11:** Owner chose the walking outpost as drafted, kept the names, letters only at the Dome's top level, and two halves. Building Balance Scale half 1 (the outpost, the Weigh Station and the Rover).
- **2026-10-11:** Balance Scale half 1 built: the outpost (the alien planet got walking pieces), the Weigh Station and the Rover, with a scale that tips and crystals that can be dragged into the gap. 9 unit tests, 41/41 browser checks. Provisional score 8.6. Waiting for the owner's look before half 2.
- **2026-10-11:** The owner merged half 1 (PR #225) and asked for half 2. Balance Scale half 2 built: Botanist Pax's Dome (two-step stories: pick the equation on empty pans, then solve it on the scale; the letter p and boxes at level 3), The Big Weigh-in at evening with Gloop on the scale and the beam to the station, and the site now plays the new game. 8.9/10, 11 unit tests and 62/62 browser checks. Waiting for the owner's look.
- **2026-10-11:** The owner merged PR #226. **Equation Balance Scale COMPLETED ✅ and M7 COMPLETED ✅. Phase 1 (Math) is COMPLETED ✅: all 11 Math games are rebuilt** (Number Line Ninja, Counting Carnival, Library Rush, Money Market Madness, Time Attack Clock, Math Race Rally, Math Adventure Island, Shape Town Builders, Forum Fraction Feast, Multiplication Space Quest and Equation Balance Scale). The team is doing QA on the finished games. Next: Phase 2 (Science), plan first, with the owner and team choosing which world each Science game goes in (game worlds W2), when the owner is ready.
- **2026-10-12:** The owner proposed the first Science game: a microscopic ship exploring inside the human body (organ missions, germs to clear, healthy habits like handwashing for the flu, growth like *Spore*). Reviewed against the rubric (about 7.95 as first described, about 9.2 with the suggested changes). The owner chose Star Station with a new inside-the-body setting, free exploring in all directions, and replacing Body System Heroes. The plan is in the S3 section above, with draft names; waiting for the owner's approval and name picks.
- **2026-10-12:** The owner approved the look ("the germs aren't scary, and the ship looks good") and asked for half 1. Body System Heroes half 1 built: the med bay, free flight, scanning, the skin, mouth and lungs missions (54 questions), the nest and the heal, three healthy-habit games (clean and cover, brushing, 20-second handwashing), three ship upgrades, the body map, germ files, saving and the grown-ups page. 7 unit tests, 52/52 browser checks, 34 fps (software). Provisional score 8.7. Waiting for the owner's look before half 2.
- **2026-10-13:** The owner merged PR #229. **Body System Heroes COMPLETED ✅** (both halves; self-score 9.2/10; 73/73 browser checks). It replaces the old game on the site at the same address. That is the first of the 14 Science games. Next: the owner picks the next Science game; plan first, with the owner and team choosing its world.
- **2026-10-13:** The owner picked the next Science game: **Solar System Explorer** (S1 Space, in Star Station; Planet Explorer Quest merges in), and decided that **Wild Lands**, the nature world, comes right after it. Both old games were studied and their facts checked against NASA: six facts are fixed (Mercury's speed, the Uranus wrong answer that is also true, the Great Red Spot's age, Olympus Mons's height, out-of-date moon counts, and day length meaning one spin). The plan is in the S1 section above (a walking observatory with four hands-on space models, hops to every planet and a Grand Tour finale; grades 2–5). Waiting for the owner's choices and approval.
- **2026-10-15:** The owner approved the Solar System Explorer plan with Claude's picks: the walking observatory, Navigator Sol, Lumi Reyes, Kofi Mensah, Tess Rocket, Vee, the same title, and two halves. The look preview is built (the cast, the observatory, Mars, Mercury and the Jupiter dive). Waiting for the owner's look before half 1.
- **2026-10-15:** The owner looked at the preview and said "Build half 1". Half 1 built: the walkable observatory with Vee, the Orrery and the Sunrise Lab (45 questions and two debriefs), the star map, all 8 planet stops (a rover on the rocky planets, a cloud dive on the giants, 24 stop questions, fact cards, postcards and the album), saving and the grown-ups page. 10 unit tests, 51/51 browser checks, provisional score 8.75. Waiting for the owner's look before half 2.
- **2026-10-16:** The owner played half 1 on the preview ("It works now and plays well") and said "Build half 2". Half 2 built: the Star Dome with Lumi's season dial and the Launch Bay with Tess's cannon (36 more questions, two debriefs, the Sun's and the Moon's bonus postcards), the Grand Tour (plot the route, photograph every planet, a question from each station, the Pale Blue Dot) and the star party (Pluto's bonus postcard; the game tells the site it is complete). The game now replaces the old one at `/games/solar-system-explorer`, `/games/planet-explorer-quest` redirects to it, and it has a new card picture. 18 unit tests, 77/77 browser checks, score 9.3. Waiting for the owner's look.
- **2026-10-17:** The owner merged PR #231. **Solar System Explorer COMPLETED ✅** (both halves; 9.3/10; 77/77 browser checks). It replaces the old game at `/games/solar-system-explorer`, and `/games/planet-explorer-quest` redirects to it. That is 2 of the 14 Science games. Next (the owner's choice): plan the **Wild Lands** nature world, where most of S2–S4 goes.
- **2026-10-17:** The Wild Lands plan was written (section 7c of `docs/GAME_WORLDS_PROPOSAL.md`) and the owner accepted all of Claude's picks: the name Wild Lands, a rainforest field camp and a coral reef as the proof settings, living light as the glow, Ranger Tala as the test guide, eight games and **Ocean Depth Diver** first. After a walkthrough of how it plays, the owner approved the game's plan (the S4 section above). The look preview is built (the cast, the field camp by day and at dusk, and the side-view dive). Waiting for the owner's look before half 1.
- **2026-10-20:** The owner merged the look preview (PR #235) and said "Keep the names, build half 1". Ocean Depth Diver half 1 built: the field camp, the sunlight and twilight dives (photos for the field guide, the headlamp and living light, the lanternfish night trip), the logbook (36 questions), the Creature Designer with four challenges, the field guide, saving and the grown-ups page. 12 unit tests, 56/56 browser checks, provisional score 8.8. Waiting for the owner's look before half 2.
- **2026-10-21:** The owner merged half 1 (PR #238) and said "Go for half 2". Half 2 built: the midnight zone (atolla jelly, anglerfish, gulper eel), the deep sea floor with its hot vents and the water sample, 36 more logbook questions, the Creature Designer's midnight zone and two more challenges, the Trench Dive (five radio questions on the way down to about 10,900 meters and the snailfish photo) and the Glow Show (the game tells the site it is complete). The game now replaces the old one at `/games/ocean-depth-diver`, with a new card picture. 16 unit tests, 92/92 browser checks, score 9.2. Waiting for the owner's look.
- **2026-10-21:** The owner merged half 2 (PR #240). **Ocean Depth Diver COMPLETED ✅** (both halves; 9.2/10; 92/92 browser checks). It replaces the old game on the site at the same address. That is 3 of the 14 Science games.
- **2026-10-26:** The owner asked for the next Wild Lands game and picked **Fossil Dig Adventure** (over Animal Kingdom Match, Pollution Solution Squad and Rock Cycle Racing). Its plan is written (the S2 section above): a walking dig site in the badlands with four stations (the Quarry, the Cliff Wall, the Prep Lab, the Trackway) and a Museum Night finale with an ultraviolet Glow Room. Waiting for the owner's choices and approval.
- **2026-11-09:** Ecosystem Building Tycoon merged (PR #263). The owner picked **Pollution Solution Squad** (with Ocean Conservation Heroes merged in) and asked for a new style; of three (a platformer adventure, a top-down sandbox, a side-view crafting adventure), the owner chose **the crafting adventure with hand-built stretches plus a free-building area**. Its plan is written (the S4 Pollution Solution Squad section above): follow the trash upstream from Turtle Beach through the Harbor and the Wetland to Farm and Town, craft and test fixes at the Workbench, The Big Rain finale, and the Nature Center to build in freely. Waiting for the owner's choices.
- **2026-11-15:** The owner approved the Pollution Solution Squad plan ("1a, 2a, 3a, 4a, 5 keep"). Step 1 is built: the look preview (cast, Ollie, trash, fixes, the four stretches before and after, the Nature Center) and a playable crafting test (`#coast-play`). Waiting for the owner's look.
- **2026-11-15/16:** The owner said "Build half 1" (PR #264 merged). Half 1 built: Beach Camp, Turtle Beach (The Tide Line, The Drain Pipe) and the Harbor and River Mouth (The Leaky Boat, The River Mouth), five blueprints, the sorting station, 36 questions, the Nature Center, saving and the grown-ups page. 24 unit tests, 117 browser checks, provisional score 8.7. Not listed on the site until half 2.
- **2026-11-24:** Half 1 merged (PR #265). The owner said "Build half 2": the Wetland (The Green Pond, The Filter) and Farm and Town (The Farm, Main Street), five more blueprints, 36 more questions, The Big Rain and Clean Coast Day, the site listing at the same address and the ocean-conservation-heroes redirect. 42 unit tests, the full browser test, 9.0/10. **Pollution Solution Squad is COMPLETED ✅ with its merge. 8 of 14 Science games done.**
- **2026-11-25:** The owner asked for a History city builder about African kingdoms and peoples (Age of Empires style, without conquest), in a more modern 3D look. Plan written and approved: low-poly 3D, chapters on an Africa map and timeline, eight chapters, replacing Ancient Egypt Explorer (`docs/AFRICAN_KINGDOMS_BUILDER_PLAN.md`). Next: the look preview (the Egypt map by day and in the flood season, villagers, Jeli Awa and Koko, the hub map).
- **2026-11-25:** The owner said "Start look preview". Built: the new low-poly renderer in the kit, the hub map of Africa with the eight chapter pins and the timeline, the cast and Egypt buildings, and the Egypt map in all three Nile seasons and at dusk (`/lookdev/kingdoms/`). 10 unit tests; 36/36 page checks at desktop and phone width. Waiting for the owner's look before part 1.
- **2026-11-27:** The owner picked **Rock Cycle Racing** next, as the second game in the low-poly 3D style, and approved its plan ("a" on all six, names kept; the S2 Earth section above). Step 1 is built: the race kit, the look preview (the cast, the canyon, the race map) and a playable test track (`/lookdev/rocks/#play`). Waiting for the owner's look.
- **2026-11-27:** The owner merged the look preview (PR #269) and said "Let's build part 1". Part 1 built: the title and the map of Africa with Jeli Awa's opening, and the Egypt, Kush and Aksum chapters (building, seasons, Egypt's flood, Kush's woods and iron, Aksum's reservoirs, terraces and coins, trade, 39 Story Questions with the hint ladder, story cards, the great works and the Golden Age), saving, sound, settings and the grown-ups page. 35 unit tests, 55 browser checks, provisional 8.6/10. Not listed on the site until part 3. Waiting for the owner's play-test.
- **2026-11-27:** The owner play-tested part 1 ("it feels appropriate for the age group") and asked for step-by-step onboarding and help for stuck kids. After weighing the cost and privacy of a live AI helper, the owner chose no live AI. Built: a gated tutorial in each chapter (one task at a time, Next only when it is done) and "Ask Jeli Awa", a Help panel of pre-set questions answered from the child's own town, offline. 47 unit tests, 76 browser checks.
- **2026-11-28:** The owner tried the test track on a private preview page and found the race hard to follow. Made it clearer (the "Clearer race" notes in the S2 Earth section): a four-step start card, a guide panel with a progress strip, fork signs from the gate on with LEFT and RIGHT arrows and the Order Card's way marked, arrows on the road, the gate moved earlier, and gentle steering help. Waiting for the owner's look again.
- **2026-11-28:** "This plays better", then "Yes": PR #270 (the look preview) merged and half 1 is built (the "Half 1 built" notes in the S2 Earth section): the pit, four tracks on two legs, 36 questions, the leg talks, the Volcano Lab, the Rock Collection, the Pit Garage, saving and the grown-ups page. On a draft PR for the owner to try.
- **2026-12-03:** "Build half 2": half 2 is built on the same draft PR (#271), so it is now the whole game (the "Half 2 built" notes in the S2 Earth section): Layer Bay and the Deep Squeeze (four more tracks), 36 more questions, two more leg talks, nine more rock cards, and the night Grand Prix with Chain Cards, the podium and the Deep Time Clock. It replaces the old game on the site, and Volcano Explorer Lab redirects to it. Waiting for the owner's look; nothing merges without their yes.
- **2026-12-05:** The owner asked for English games and described a word battler; the plan grew to collecting word creatures, with rarer creatures carrying harder words. Plan written and the owner's choices made (the E1 Word Battler section above).
- **2026-12-06:** The owner said "Yes" to the look preview and test battle. Built: the Storybook Realm art, the six creatures, 24 words, the battle rules and screen, and the look preview (`/lookdev/words/`). Burrowbun was renamed Nookbun (the name is taken). Waiting for the owner's look before half 1.
- **2026-12-06:** The owner said "Build half 1". **Word Battler half 1 is built** on draft PR #277 (the "Half 1 built" notes in the E1 section): Inkwell Camp, hatching Inkpip, the Meadow Margins and Whisper Woods with wild battles and four trainer battles, 10 creatures and 52 words, the Rare Glow, the Word Book with practice, two Story Book pages, saving with a save file, and the grown-ups page. Waiting for the owner to play it.
- **2026-12-06:** After playing half 1, the owner found children could reuse the word they knew; a used word now rests until the creature's other words have had a turn.
- **2026-12-10:** The owner asked for a better fix: more varied words and more ways to learn. After a brainstorm the owner picked a dealt hand of word cards with four moves (option 1) and growing words for rare creatures (option 4). Built on draft PR #277 ("Word cards and growing words" in the E1 section); 8 new words. Waiting for the owner to play it.

- **2026-12-24:** The owner asked to keep building Word Battler. **Half 2 is built** on draft PR #277 ("Half 2 built" in the E1 section): the far pages (Inkwell Lake, the Crystal Library, Lexicon Summit), Joaquín, Dr. Sela and two more Rook battles, the Word Festival and Thesaurex's five bond words, 5 new creatures (18 in all) and 33 new words (93 in all). The Word Tower waits for PR #276. Waiting for the owner to play it.
- **2026-12-26:** The owner asked for more engaging games inspired by popular games and chose all four ideas (Word Dash, Lost City Quest, Time Thief Mystery, Story Island). **Word Dash's plan is approved** with all of Claude's picks (the E2 section above), and **step 1 is built**: the runner physics in the kit, the Splash Start test course with three word gates and five computer racers, and the look preview at `/lookdev/dash/`. Waiting for the owner to play it.
- **2026-12-26:** The owner asked for more engaging games inspired by popular games and chose four ideas. **Lost City Quest** (H2) was planned (Kilwa Kisiwani, the Story Lens, Ibn Battuta as the finale) and the owner said "Build with your picks". The test area is built (the H2 section above): the Landing Beach and the Great Mosque, the walking kit, the tide, the dome puzzle and the Story Lens to 1331. Waiting for the owner's look.
- **2026-12-27:** The owner played the Lost City Quest test area ("plays well") and approved half 1. Half 1 is built on draft PR #297 (the H2 section above): the old town and market with the trade puzzle and trade map, Husuni Kubwa with the sea stair at low tide, the storerooms, the pool and the plan puzzle, a talk-it-through per place, stars and explorer looks, saving, the title card, the city map and the For grown-ups page. Listed behind the flag `game-lost-city-quest`. 772 game tests pass.
- **2026-12-29:** The owner gave the go-ahead to build with automated tests only and merge the full game behind its flag. Lost City Quest half 2 is built (the harbor and the wind calendar, the boat trip, Songo Mnara and its house plan, Ibn Battuta's visit, the museum display; 21 stars) and the game is COMPLETED ✅, merged behind the flag `game-lost-city-quest` for the team's QA. 780 game tests pass.
- **2026-12-29:** Word Dash half 2 is built (Punctuation Peak, Capital Castle, comma, apostrophe and capital gates, and the Big Show at night with the Grand Stage; 13 stars) and the game is COMPLETED ✅, merged behind the flag `game-word-dash` for the team's QA (the E2 section above).
