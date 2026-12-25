# Kingdom Builders: Africa (History, H1): game plan and learning design

**Status: PLAN APPROVED (2026-11-25). Look preview MERGED (PR #269). Part 1 BUILT (2026-11-27): Egypt, Kush and Aksum are playable at `/games/play/african-kingdoms-builder/index.html`, not listed on the site yet. The owner play-tested it (2026-11-27: “it feels appropriate for the age group”) and asked for a step-by-step tutorial and a help feature; both are built. Part 2 BUILT (2026-12-24, the owner: “Build Part 2 of Kingdom Builders”): Great Zimbabwe, the Mali Empire, the Dogon and the Griot’s Book (section 9), on PR #272, not merged. Part 3 BUILT (2026-12-24, the owner: “You can build part 3 and I will do a play test when the full game is built”): the Zulu Kingdom, the Maasai, the Trade Map finale and Free Build (section 10), on the same PR #272, merged 2026-12-25 (the owner: “Let merge the PR for the game so far”), still hidden behind its Vercel Flag. Job choices on a building (section 11) are on a separate draft PR, not merged.**

## Context

The owner wants a new History game: a kid-friendly, peaceful city builder ("Age of Empires without the conquering") set in African kingdoms and peoples: Egypt, Kush, Mali, the Dogon, the Zulu Kingdom, the Maasai and others. Children manage resources, grow a settlement, and learn how each people's land shaped their food, farming, homes, trade, knowledge and way of life. It should look **more modern (low-poly 3D / 2.5D)** than the pixel-art Adventure Kit games, still built with Three.js.

Today the History subject has one planned game (Phase 3 "Ancient Egypt Explorer" in `docs/GAMES_3D_UPGRADE_PLAN.md`, not started). This plan creates the first real History game and follows the same proven process as the Science games: **plan → look preview → built in parts**, owner check-in after each.

Repo facts this plan builds on:
- Rebuilt games live in `games-src/adventures/` (Vite + TS + `three@0.180`), one folder per game in `src/games/<slug>/`, entry `<slug>/index.html`, build output `public/games/play/<slug>/` (committed; Vercel serves it static).
- Shared **Adventure Kit** (`src/kit/`) gives us, ready-made: talk box (`ui/talk.ts`), hint ladder + learner model (`learning/mastery.ts`), saving (`systems/save.ts`), settings incl. reduced motion/text size/mute (`systems/settings.ts`, `ui/settingsPanel.ts`), sound made in code (`systems/audio.ts`), read-aloud (`systems/speech.ts`), grown-ups page (`ui/grownups.ts`), touch pad, toasts, title screen.
- Closest existing game: **Ecosystem Building Tycoon** (`src/games/ecosystem-building-tycoon/`: `board.ts`, `rules.ts`, `problems.ts`, `content.ts`, `save.ts`) — tile placing, pure-function rules with unit tests, milestones, research cards. Reuse its structure.
- Listing: `lib/content/games.ts` (`htmlPath: '/games/play/<slug>/index.html'`), card art via `npm run thumbnails -- --only <slug>`. Not `lib/catalogData.ts` (old platform).
- Quality bar: section 2 + rubric in `docs/GAMES_3D_UPGRADE_PLAN.md` (8.5/10 to pass, no network requests, no emoji, keyboard/mouse/touch, 390px phone, unit + browser tests, sourced facts, For grown-ups page).

**Owner's choices (2026-11-25):** low-poly 3D look; chapters on an Africa map + timeline; **eight chapters** (Egypt, Kush, Mali, Dogon, Zulu Kingdom, Maasai, Great Zimbabwe, Aksum); this game **replaces** the planned Ancient Egypt Explorer (`ancient-egypt-explorer`, currently `hidden: true` in `lib/content/games.ts` → `/lessons/ancient-egypt-explorer.html`), and `/games/ancient-egypt-explorer` redirects to the new game in `next.config.js` when it ships.

---

## 1. The game

**Working title:** *Kingdom Builders: Africa* (alternatives: *Griot's Kingdoms*, *Roots of the Kingdoms*). Grades **3–5** (stretches to 6). Slug `african-kingdoms-builder`.

**Host:** **Jeli Awa**, a young griot (jeli, the Mande storyteller-historians of West Africa) with a kora. Her songs carry you through time to each place — which also teaches that oral history is real history. **Sidekick:** **Koko**, a ground hornbill who flies ahead, spots problems ("The granary is almost empty!") and points at combos. Each chapter adds a local guide (a farmer, scribe, iron-smith, trader, herder) from that people.

**Structure: a campaign of chapters on a map of Africa.** These peoples lived thousands of years apart (Egypt ~3100 BCE; Mali 1235–1600 CE; the Zulu Kingdom 1800s; the Maasai today), so instead of one map, the **hub is a 3D map of Africa with a timeline ribbon**. Each chapter is its own build map in that people's real landscape. A placed pin on the map + the timeline teaches *where* and *when*.

**Core loop (one chapter, ~20–30 min, saved between visits):**
1. **Arrive** on a small map in the real biome (Nile floodplain, Sahel river bend, cliff escarpment, grassland hills, savanna).
2. **Villagers gather** the local resources (AoE-style little workers walking to fields, river, quarry): food, water, building material (mud brick, stone, grass/reed, timber) and one **signature resource** (Nile silt, iron, salt and gold, millet, cattle).
3. **Build** homes, fields, granaries, workshops, markets, schools, places to gather. Buildings are the real ones (mud-brick houses, shaduf, granary, iron furnace, beehive houses, enkang).
4. **Keep people well:** a **Prosperity** wheel with five needs — Food, Water, Shelter, Joy (music, festivals), Knowledge. Children see *why* a need drops.
5. **The land sets the rhythm:** seasons that matter to that people (Egypt's three Nile seasons Akhet/Peret/Shemu; the Sahel's rainy and dry season; Maasai long and short rains). Natural challenges replace enemies: a low flood, drought, locusts, overgrazing, cutting too many trees.
6. **Milestones** (like AoE age-ups, but peaceful): "Village → Town → City → Golden Age". Each needs a target + answering the chapter's **Story Questions** (Jeli Awa's questions, with the kit's hint ladder). Each milestone unlocks a building and a **story card** (fact + "How do we know?").
7. **Trade, not war:** caravans, river boats and dhows connect to neighbors; you trade surplus for what your land lacks (salt for gold). Diplomacy = gifts and festivals.
8. **Wonder + finale:** each chapter ends by completing that people's **great work** (a pyramid, Djenné's mosque, Dogon granaries and the togu na, a royal homestead) and a celebration scene; Jeli Awa sings the chapter's story, and a debrief "talk it through" question.

**Between chapters:** the **Griot's Book** (a collection of story cards, artifacts and the people's map pins), the timeline filling in, and a **Trade Map finale** linking every chapter's kingdom along real trade routes (Nile, trans-Saharan, Indian Ocean). After that: **Free Build** sandbox for replay.

**Peaceful by design:** no armies, no battles, no conquest. Where history included conflict (Shaka's Zulu, Kush and Rome), the game doesn't hide it but leaves it to the For grown-ups page with a talking point; the game focuses on daily life, farming, building, trade, knowledge and art.

---

## 2. What children learn (learning design)

### 2.1 Big ideas across the whole game (C3 framework, grades 3–5)
| Big idea | How the game teaches it | Standards |
|---|---|---|
| **The land shapes how people live** (geography → food, homes, materials) | Each map's biome decides what you can farm and build with; wrong-biome choices simply don't work and Koko says why | D2.Geo.4.3-5, D2.Geo.6.3-5 |
| **Surplus and specialization** (extra food frees people to be scribes, smiths, builders) | Jobs unlock only when the granary has surplus | D2.Eco.1.3-5, D2.His.2.3-5 |
| **Trade connects people** (goods *and* ideas move) | Caravans carry salt/gold and also bring books, scholars, new crops | D2.Geo.7.3-5 (standard codes double-checked against the C3 framework when the plan PR is written) |
| **Living with the environment** (sustainability) | Overgrazing, deforestation (Meroë's iron furnaces), water storage | D2.Geo.5.3-5 |
| **How do we know?** (evidence: artifacts, buildings, writing, oral history) | Every story card names its evidence: hieroglyphs, Meroitic script, Timbuktu manuscripts, griot songs, archaeology | D2.His.10.3-5, D2.His.12.3-5 |
| **Time and place** (Africa is a continent of many peoples across thousands of years) | Map pins + timeline ribbon | D2.His.1.3-5, D2.Geo.2.3-5 |

### 2.2 Chapter by chapter
| Chapter (guide) | Land & signature resource | Food & farming | Way of life & homes | Knowledge & achievements | Great work |
|---|---|---|---|---|---|
| **Ancient Egypt** (~3100–30 BCE) | Nile valley in desert; **flood silt** | Nile flood calendar, basin irrigation, shaduf; wheat, barley, flax, papyrus | Mud-brick houses, farming families, scribes | Hieroglyphs, papyrus, 365-day calendar, paid pyramid workers (Giza workers' village) | A pyramid (and the workers' town) |
| **Kush / Meroë** (~2500 BCE–350 CE) | Nile south of Egypt; **iron** | Sorghum, cattle, river farming | Kandakes (ruling queens), towns along the river | Iron smelting, Meroitic script, Kush ruled Egypt (25th Dynasty), more pyramids than Egypt | Meroë's steep pyramids + iron works |
| **Mali Empire** (1235–1600 CE) | Niger River bend, Sahel; **salt ↔ gold** trade | Rice, millet, sorghum, fishing | Market towns, griots, Sundiata's story | Timbuktu scholars & manuscripts, Mansa Musa (1324), trans-Saharan camel caravans | Djenné's mud mosque + the yearly community replastering festival |
| **Dogon** (cliff villages since ~1400s, living people today) | Bandiagara Escarpment; **millet** + scarce water | Millet terraces, small dams, onion fields | Cliff villages, granaries with straw roofs, the **togu na** (low-roofed meeting place where you sit to talk calmly) | Farming dry land, masks and dance traditions (shown respectfully) | The village with granaries and togu na |
| **Zulu Kingdom** (1800s, people today) | Green rolling hills of KwaZulu-Natal; **cattle** | Sorghum, maize, pumpkins, amasi (sour milk) | The circular homestead (umuzi) with the cattle enclosure (isibaya) in the center, grass beehive houses | Beadwork colors carrying messages, cattle as wealth | A royal homestead |
| **Maasai** (living people of Kenya and Tanzania) | Great Rift Valley savanna; **cattle** + grass | Herding, milk; moving herds with the rains | Semi-nomadic; enkang homes built by women from branches, mud and dung; age sets | Rotating grazing (sustainability), living alongside wildlife | A thriving enkang and healthy grasslands (no building wonder — the lesson is balance) |
| **Aksum** (~100–940 CE; Ethiopia/Eritrea) | Highlands near the Red Sea; **trade goods + coins** | Teff (injera), wheat, terraced highland farming | Stone towns, Red Sea port of Adulis, traders from Rome, Arabia, India | Its own coins, Ge'ez script (still used today), one of the great powers of its time | The tall carved stelae |
| **Great Zimbabwe** (~1100–1450 CE) | Southern plateau grasslands; **gold + cattle** | Sorghum, millet, cattle herding | Hilltop and valley enclosures, family homesteads | Dry-stone walls built with no mortar; gold traded to the Swahili coast (Chinese pottery and Persian beads found there = evidence) | The Great Enclosure |

*Later expansions (not in this release):* Kingdom of Benin (bronze-casting guilds, city walls), Swahili Coast (monsoon dhow trade, coral-stone towns).

The eight chapters unlock in time order on the timeline (Egypt → Kush → Aksum → Great Zimbabwe → Mali → Dogon → Zulu → Maasai), but a child can replay any open chapter.

Note for accuracy: the Dogon and Maasai are **peoples**, not empires, and are living cultures — the game speaks about them in the present tense and calls the series "kingdoms and peoples".

### 2.3 Mistakes the wrong answers come from (misconceptions to correct)
- Africa is one country / everyone in Africa lived the same way
- Africa is all jungle or all desert
- Egypt isn't really part of Africa
- Kush was just a part of Egypt (Kush also ruled Egypt)
- African history began when Europeans arrived
- There was no writing in Africa (hieroglyphs, Meroitic, Ge'ez, Arabic manuscripts in Timbuktu)
- Mud buildings are "primitive" (Djenné is the largest mud-brick building in the world and is maintained by engineering + community)
- The pyramids were built by enslaved people (evidence points to paid, fed workers)
- Oral history isn't real history (griots kept history for centuries)
- The Maasai and Dogon only existed in the past
- More cattle/more trees cut is always better (overgrazing, deforestation)

### 2.4 Learning loop details (kit standard)
- **Story Questions** at milestones and in the Griot's Book, 3 levels per chapter, mastery model adapts (`kit/learning/mastery.ts`).
- **Hint ladder:** nudge ("What does the river bring each year?") → picture (the flood animation on the map) → answer + explanation.
- **Debrief** at each chapter's end: "Why did Mali's traders want salt so much?"
- **For grown-ups page:** what each chapter teaches, standards, sources, a talking point, and the sensitive topics left out (conflict, the slave trades, colonialism) with guidance.
- **Sources** listed in-game (Smithsonian NMAfA, British Museum, UNESCO World Heritage, Metropolitan Museum, Oriental Institute, academic Africanist sources). A cultural/history review before shipping.

---

## 3. Look and tech: a modern low-poly 3D look

- **Style:** stylized **low-poly 3D with soft lighting** (flat-shaded, warm earth palette per biome, gentle shadows, tilt-shift depth of field, day/night and season tints). A tilted, rotatable city-builder camera (perspective, zoom, 90° rotate, pan; one-finger pan/pinch on touch).
- **Models built in code** (procedural Three.js geometry: mud-brick houses, beehive huts, granaries, palms, cattle, villagers), consistent with the repo rule "art made for the game, nothing from other websites". Larger wonders can optionally be modeled in Blender and bundled as local `.glb` (still no network requests).
- **Performance:** `InstancedMesh` for villagers, crops, trees and herds; merged static geometry; a low-detail mode (no shadows/DOF) in settings; 60 fps target, 30 fps floor.
- **New piece of kit:** `src/kit/render/lowpolyRenderer.ts` (scene, lights, camera rig, picking, grid) + `src/kit/world/lowpoly/` (procedural model helpers). The pixel renderer stays untouched. UI keeps the kit's systems but gets a cleaner modern skin (rounded panels, Atkinson Hyperlegible, a display font bundled locally).
- **Game files** (`src/games/african-kingdoms-builder/`), mirroring Ecosystem Building Tycoon: `main.ts`, `game.ts` (state, loop), `map.ts` (grid, terrain), `sim.ts` (gathering, needs, seasons — pure functions), `buildings.ts`, `chapters/<people>.ts` (data per chapter), `problems.ts` (questions), `content.ts` (all words, reviewable on their own), `models.ts`, `save.ts`, `guide.ts` (grown-ups).

---

## 4. How it gets built (each step ends with an owner look)

0. **Branch:** worktree off `origin/main` outside OneDrive (e.g. `C:/tmp/la-african-kingdoms`), branch `claude/african-kingdoms-builder`; `npm ci`, `npx prisma generate`, `npm --prefix games-src/adventures install`.
1. **Plan PR:** add this design as a History section in `docs/GAMES_3D_UPGRADE_PLAN.md` (Phase 3) with the owner's choices recorded.
2. **Look preview:** the low-poly renderer + the Egypt map by day and in the flood season, villagers walking, a few buildings, Jeli Awa and Koko, the Africa hub map. Screenshots desktop + phone.
3. **Part 1:** the core sim (gathering, needs, seasons, building, milestones, trade), the hub map and timeline, **Egypt, Kush and Aksum**, Story Questions, saving, grown-ups page.
4. **Part 2:** **Great Zimbabwe, Mali and the Dogon**, the Griot's Book.
5. **Part 3:** **Zulu Kingdom and Maasai**, the Trade Map finale, Free Build, site listing in `lib/content/games.ts` (replacing the `ancient-egypt-explorer` entry) + redirect + thumbnail, deleting `/lessons/ancient-egypt-explorer.html`.

## 5. Verification
- `npm --prefix games-src/adventures test`: unit tests for every sim rule (gathering rates, needs, Nile flood season, overgrazing), milestone math, that each chapter is winnable from a seeded start, and every question at every level (correct answer present, distractors from the misconception list).
- Browser test `scripts/e2e-african-kingdoms-builder.mjs` (Playwright, like the other e2e scripts): title → hub → a full Egypt chapter → a trade → a milestone with a miss + hints → save/reload → phone width.
- `npm --prefix games-src/adventures run build`, check no network requests and no emoji (site content test `tests/content/`), FPS check, screenshots, rubric score ≥ 8.5, then owner check-in.

## 6. Look preview (built 2026-11-25)

Open with `npx vite --port 5179` in `games-src/adventures`, at `/lookdev/kingdoms/` (not part of the site build):

| Page | What it shows |
|---|---|
| `#hub` | Africa as a board of hexagon tiles colored by land (desert, Sahel, savanna, rainforest, highlands, Kalahari), the Nile, Niger, Congo, Zambezi and Orange rivers and the big lakes, the green Nile strip through the desert, snowy Kilimanjaro, the Giza pyramids, a pin for each of the eight chapters, and the "When they lived" timeline on one scale (an arrow for peoples who live on today) |
| `#cast` | Jeli Awa with her kora, Koko the ground hornbill, Nebet, villagers, and the Egypt pieces: mud-brick house, granary, wheat field, date palm, papyrus, shaduf, reed boat, a pyramid going up |
| `#egypt` | Peret, the growing season: the Nile, Kemet (the black land) and Deshret (the red land), green fields with canals, two villages on mounds, shadufs lifting water, boats, a pyramid with its ramp, the builders’ town and bakery, villagers carrying water and working, the resource bar, the season wheel, Prosperity, the build bar and Jeli Awa’s talk card |
| `#egypt-flood` | Akhet: the flood covers the fields but not the villages on their mounds; more people at the pyramid |
| `#egypt-harvest` | Shemu: gold wheat, the river at its lowest |
| `#egypt-evening` | Dusk light with lamps in the villages |

Built: `src/kit/render/lowpolyRenderer.ts` (new kit renderer; the pixel renderer is not changed), `src/kit/world/lowpoly/shapes.ts`, and in `src/games/african-kingdoms-builder/`: `africa.ts` (the picture geography), `egyptMap.ts` (the Nile, zones and the flood as pure functions), `models.ts`, `egyptScene.ts`, `hubScene.ts`, `content.ts`, `icons.ts`, `portrait.ts`, `akb.css`. The display font Fredoka is bundled from `@fontsource/fredoka` (no requests to other websites).

Checks: 10 unit tests in `tests/akb.test.ts` (chapters on land and the river kingdoms on their rivers, the biomes, the Nile strip, the dates, the flood never reaching the mounds, desert or plateau, no emoji); `scripts/akb-lookdev-shots.mjs` loads all six pages at 1280×800 and 390×844 with no errors, no requests to other websites and no sideways scrolling (36/36).

Not in the preview yet (part 1): placing buildings, gathering and the needs actually changing, Story Questions, saving, sound and the For grown-ups page. The numbers in the top bar are for show.

## 7. Part 1 (built 2026-11-27)

Playable at `/games/play/african-kingdoms-builder/index.html` (and `npx vite --port 5179` at `/african-kingdoms-builder/`). Not listed in `lib/content/games.ts` until part 3, like the other games' first halves.

**What a child does:** the title, then the map of Africa, where Jeli Awa introduces herself and the continent. Egypt is open; Kush opens after Egypt's Golden Age, and Aksum after Kush's; the other five pins say they are coming. In a chapter, the child picks buildings from the bottom bar and taps the map to build (a green or red preview, and Koko says why a spot is wrong). People join when there are homes, food and water; buildings need workers; idle people build the great work. Seasons turn on a wheel, and the land changes with them (Egypt's flood covers the fields and doubles the pyramid builders). Milestones (Village, Town, City, Golden Age) each need goals and two Story Questions; the Golden Age adds the talk-it-through question. Each milestone gives a story card with its evidence. Traders come once there is a harbor or market.

**The three chapters:**

| | Egypt | Kush | Aksum |
|---|---|---|---|
| Land | Kemet (the black land) and Deshret (the red land), the west-bank plateau | The river bank, savanna, acacia woods, rocky hills | A valley, hillsides, juniper woods, granite hilltops |
| Seasons | Peret, Shemu, Akhet (the flood) | Rainy, dry | Kiremt (big rains), Bega (dry) |
| Special rule | Fields only on the black land, homes only on dry ground; the flood stops farms and brick-making and doubles builders; a low flood cuts the harvest | Iron furnaces burn wood; woodcutters shrink the woods and nurseries grow them back; iron tools make farms grow half as much again | Terraces only on hillsides; reservoirs fill in Kiremt and carry water through Bega; the mint makes coins, and paying with coins is cheaper than swapping goods |
| Great work | The pyramid (6 levels, golden capstone) | Three steep pyramids of Meroë with chapels | Three carved stelae, carved lying down, then raised |
| Trade | Byblos (cedar), Aswan (granite), Nubia (ebony) | Egypt (grain), the Red Sea (stone), the south (ebony) | Adulis, the lowlands, India (goods or coins) |

**Built:** `sim.ts` (the rules, pure functions), `chapters.ts` (the three chapters as data), `maps.ts` (Kush and Aksum ground; Egypt in `egyptMap.ts`), `questions.ts` (39 questions, 13 per chapter over three levels, and 3 talk-it-through questions; every wrong answer names its misconception), `buildings.ts` (every building and great work as low-poly models), `scene.ts` (the 3D chapter map: land, seasonal water, woods that shrink, buildings that rise as they are built, villagers, the placement preview), `play.ts` (the chapter screen), `game.ts` (title and map), `save.ts`, `guide.ts` (For grown-ups, with C3 standards and sources), `music.ts` (four tunes made in code), `bot.ts` (a simple test player). The kit renderer gained `dispose()` and a switch so arrow keys can move the building cursor.

**Checks:** 35 unit tests (`tests/akb*.test.ts`: every rule, each chapter winnable by the test player on three seeds in 8 to 25 minutes, every question, a damaged save); the browser test `scripts/e2e-african-kingdoms-builder.mjs` plays all three chapters to their Golden Ages, plus a phone (55 checks); the site content test passes; every built game still loads with no errors (the new game changes how the shared code is split into files, so all game pages point at new file names).

**Self-score (provisional, 8.6/10):** gameplay and feel 2.1/2.5 (three different chapters, the flood and the woods change how you play; villagers only wander); learning 1.8/2.0 (the rules are the lessons, misconception-based answers, evidence on every card; needs the planned history review); visual and audio 1.3/1.5 (original low-poly models and code-made music; no particle effects yet); usability 1.25/1.5 (mouse, touch, keyboard placement, read-aloud, larger text, reduced motion, phone layout; the build bar scrolls sideways on a phone); technical 1.3/1.5 (no errors, no network requests, saves safely; frame rate not yet measured on a real device); completeness 0.85/1.0 (the Griot's Book is part 2, as planned).

**For the owner to try:** Is the pace right (about 10 to 20 minutes a chapter at normal speed; fast-forward goes to 3x)? Are the questions the right level? Anything to change in how the people, buildings or great works look?

## 8. Tutorial and "Ask Jeli Awa" (built 2026-11-27, after the owner's play-test)

**The owner's request:** better onboarding ("build a wheat field, then a mud hut... kids can't continue to the next step until they complete the task") and help when kids get stuck. The owner first suggested an AI chatbot with pre-selected questions; after weighing cost (an estimated $26 a month per 100,000 answers on Claude Haiku 5.5, plus the risk of a public route being abused) and privacy (the games would make network requests for the first time), the owner chose **no live AI**, with answers that use the child's own town.

**Tutorial** (`tutorial.ts`): the first time a child plays each chapter. Time waits, only the building for the current step can be picked (the others are dimmed and say "Not yet!"), its card glows, a pulsing gold ring on the map shows a good spot, and **Next only appears when the task is done**. A wrong spot shows Koko's reason in the tutorial panel. The play step lights up the speed buttons and ends when a new season begins. A child who has finished a chapter once can skip its tutorial; progress through the tutorial is saved.

| Chapter | Steps |
|---|---|
| Egypt (9) | Jeli Awa and Nebet's welcome, a wheat field on the black land, a shaduf by the river, a mud-brick house on dry ground, a brick yard, a granary, let a season pass, "build on your own" |
| Kush (8) | the welcome, a sorghum field on the bank, a woodcutter by the woods, a round house, a season, a note on the woods and tree nurseries, "build on your own" |
| Aksum (7) | the welcome, a terrace on a hillside, a reservoir in the valley, a stone house, a season, "build on your own" |

**Ask Jeli Awa** (`helper.ts`): a Help button (and the H key) opens a list of questions; no typing. Each answer is worked out from the town: for example, "Your 12 people eat 12 food a season, but your 1 field grows about 7. Build 1 more wheat field on the dark black land by the river." Questions: what to do next (the first unmet goal and how to meet it), food, water, why people won't move in, the orange "needs workers" sign, why a spot didn't work (the child's last failed spot), what the season means, how to build the great work, how to trade, how to raise Prosperity, and each chapter's own rule (Egypt's flood, Kush's woods and iron, Aksum's coins). Questions that matter right now go first, marked "Helpful now". "Show me" lights up the building card and rings a good spot, or flies the camera to the great work, the river or the woods. Everything is computed in the game: it works offline and sends nothing.

**Checks:** 12 more unit tests (`tests/akb-help.test.ts`: every chapter has the basic questions, answers use the town's numbers, farms without workers, the failed spot comes first, full houses, the next goal, the woods; each tutorial can be finished from a fresh town in order, with enough goods). The browser test now plays all three tutorials as a child would (the dimmed cards, "Not yet", a wrong spot, the mouse, the keyboard, the play step) and opens the Help panel: 76 checks, all passing.

**Layout fixes after the owner's second play-test (2026-11-27):** the owner saw map labels on top of the chapter card. A check of every screen (title, map, chapter card, timeline, tutorial, play, a selected building, traders, the great work, Help, a question with hints) at seven sizes (1920x1080, 1440x900, 1280x800, 1024x768, an upright 768x1024 tablet, 390x844 and 360x740 phones) found 59 overlaps; all are fixed. Labels now sit beneath every panel and hide when a card covers them, and stay fully on screen. On screens narrower than 1200 pixels, the timeline opens from a "When they lived" button (phones had no timeline before), and upright tablets get a map that fills the screen. Panels above the build bar follow its real height, and the goals panel shrinks to stay clear of Jeli Awa's card. On narrow screens only one bottom panel shows at a time, and the selected-building and trade panels stay clear of the camera buttons, which sit in a row on phones. Toasts appear between the goals and the camera buttons. While Jeli Awa is talking on a narrow screen, the building hover text waits.


## 9. Part 2 (built 2026-12-24)

The owner asked to pick the game back up and build part 2 (2026-12-24). Chapters now open in this order: Egypt, Kush, Aksum, **Great Zimbabwe**, **Mali**, **the Dogon** (time order). The Zulu Kingdom and the Maasai say they are coming (part 3). A save that had already finished Aksum opens Great Zimbabwe when it loads.

| | Great Zimbabwe | Mali Empire | The Dogon |
|---|---|---|---|
| Guide (draft name) | Tendai, a stonemason | Mariam, a rice farmer | Ogobara, a millet farmer |
| Land | Grassland on the plateau, a valley by a stream, three granite hills (kopjes), miombo woodland | The Niger’s flood plain, two mounds above the flood (like Djenné’s), sandy ground with acacias | The rocky plateau, the cliff face (with little Tellem buildings), the slope at its foot, the sandy plain with baobabs |
| Seasons | Rainy, dry | Flood, harvest, hot (builders x2: the town replasters the mosque) | Rainy, cool (harvest), hot |
| Special rules | Gold diggings (on the hills) dig only in the dry season, after the harvest; the Great Enclosure is stone only (no mortar); cattle kraals are wealth (Town needs 2) | Rice grows **in** the flood (the opposite of Egypt) and nothing in the hot season; fishing camps use salt; salt only comes by trade (salt caravans want grain, gold traders want salt, North African merchants sell books for gold); the scholars’ school uses books from the copyists | Homes and granaries only on the slope at the foot of the cliff (a new place rule, `cliff`), fields and wells on the plain; rock pools on the plateau fill in the rains and stop in the hot season; Town needs 2 granaries |
| Great work | The Great Enclosure: a curved dry-stone wall that rises, the chevron band, the conical tower | The great mud mosque: platform, walls with pillars, three towers with wooden poles and egg-shaped tops | Four granaries, then the togu na: stone pillars and a thick, low roof of millet stalks in layers |
| Story cards | Houses of stone; Cattle are wealth; Gold for the coast (Chinese dishes, beads and a Kilwa coin found there); Walls without mortar | Sundiata and the griots; Rice in the flood (Jenne-jeno); Salt for gold (Ibn Battuta, 1352); Mansa Musa and the scholars (Timbuktu’s books, the 1375 map) | Villages by the cliff; Granaries with hats; The people before (the Tellem); The togu na |

**The Griot’s Book** (`book.ts`, a button on the map): every story card earned, chapter by chapter, with its evidence and a read-aloud button; empty cards say which milestone earns them; one treasure per finished chapter (a reed pen, an iron hoe, an Aksum coin, a soapstone bird, a handwritten book, a carved granary door). Chapters still to come have their own page.

**Built:** `chapters.ts` (the three chapters as data), `maps.ts` (their maps), `buildings2.ts` (their models: daga house, granary on stone legs, gold diggings, elders’ court, the Great Enclosure, miombo trees, Sahel house, rice field, fishing camp, copyists’ house, the mosque, Dogon house and granary, millet field, rock pool, the togu na, baobabs), new goods (gold, salt, books) and icons, `scene.ts` (ground colors, granite boulders, canoes on the Niger, Tellem buildings), 39 new questions plus three talk-it-through questions (a new mistake: thinking these peoples only lived long ago), tutorials, help answers (gold, salt, books, the cliff), three tunes, the grown-ups page (new sources, talking points and notes). The test player wins every chapter on three seeds in 8 to 17 minutes.

**Checks:** `tsc` passes; 634 unit tests pass across all games (new: `tests/akb-part2.test.ts` and `tests/akb-models.test.ts`: every part-2 rule, the book, the save update, every model in every season with no broken numbers). The browser test was updated for the new chapter order, but **no browser was available here**, so it was not run, and the part-2 chapters have no browser test yet. Not checked: how they look and feel, the frame rate on a phone, and the layout of the Griot’s Book on a phone.

**History notes for the planned review:** the mosque standing in Djenné today was rebuilt in 1907 (the grown-ups page says so); the Dogon chapter shows daily life and leaves out religious ceremonies; Great Zimbabwe’s questions correct the old, wrong claim that outsiders built it.

## 10. Part 3 (built 2026-12-24)

The owner said to build part 3 and play-test the full game once it is built (2026-12-24). Chapters now open in this order: Egypt, Kush, Aksum, Great Zimbabwe, Mali, the Dogon, **the Zulu Kingdom**, **the Maasai**. A save that had already finished the Dogon opens the Zulu Kingdom when it loads.

| | The Zulu Kingdom | The Maasai |
|---|---|---|
| Guide (draft name) | Nomvula, a farmer and beadworker | Lemayian, a young herder |
| Land | Green rolling hills, a river with a fertile valley, patches of woods | Open grassland with flat-topped acacias, a sandy riverbed that runs dry, a low hill to the south-west |
| Seasons | Spring (first rains), summer (rains and the harvest), winter (cool and dry) | Long rains, dry season, short rains |
| Special rules | A new place rule, `homestead`: beehive houses and grain pits only go on the grass within 7 units of a cattle kraal, so a homestead is a ring around its kraal (a new kraal starts a new ring); grain pits sit in the kraal floor; glass beads only come by trade, and the beadwork hut gives joy only while there are beads | The chapter's "woods" is the grass the herds eat (`forestIsGrass`): every cattle kraal eats grass, grass grows fast in the long rains, a little in the short rains and not at all in the dry season; with no grass the cows give no milk; dry-season camps let the grass rest; water holes in the riverbed work all year; the Golden Age needs healthy grass (at least half) as well as the great work |
| Great work | The royal homestead: the outer fence, the great kraal with its cattle, then two rings of beehive houses and the king's house (after uMgungundlovu) | The great enkang: a ring of thorn branches, then a ring of enkaji houses, then the cattle in the middle |
| Story cards | The homestead (umuzi); Grain under the cattle (grain pits inside kraals, found at villages over a thousand years old); Praise poets (izibongo; an imbongi at Nelson Mandela's inauguration); The king's great homestead (uMgungundlovu, over a thousand houses) | People of cattle; The enkang; Moving with the rains (grazing studies); Sharing the land with wildlife (the Maasai Mara conservancies) |
| Treasure | A beaded message | A beaded collar |

**The Trade Map finale** (`tradeMap.ts`): once all eight chapters are finished, a Trade Map button appears on the map of Africa. Jeli Awa asks one question for each of seven routes (along the Nile; across the Red Sea from Adulis; across the Sahara with the salt caravans; across the Indian Ocean from Great Zimbabwe through Sofala and Kilwa; from the Dogon to the Niger towns; from the Zulu Kingdom to Port Natal and Delagoa Bay; from the Maasai grasslands to the Swahili coast). Each right answer draws the route on the 3D map, and the routes stay there. The finale ends with the story card “A connected continent”, which shows at the top of the Griot's Book.

**Free Build:** every finished chapter's card on the map has a Free Build button. It opens a sandbox town kept apart from the story town: every building is open, the great work can start, there are 400 of each building good, and there are no goals, questions or tutorial.

**On the site:** the hidden Ancient Egypt Explorer entry is gone from `lib/content/games.ts` and the old catalog, `/lessons/ancient-egypt-explorer.html` and its card picture are deleted, and `/games/ancient-egypt-explorer` redirects to `/games/african-kingdoms-builder` (`next.config.js`). The game stays behind the Vercel Flag `game-african-kingdoms-builder` until the owner publishes it. Its card picture is still a placeholder (no browser here to take a screenshot).

**Built:** `chapters.ts` (the two chapters), `maps.ts` (their maps), `buildings3.ts` (beehive house, Zulu kraal, grain pit, beadwork hut, praise poets' circle, water point, the royal homestead, Zulu trees; enkaji house, thorn kraal, dry-season camp, water hole, branch pile, Maasai beadwork, the great enkang, acacias, grass tufts), a new good (glass beads) with icons, `scene.ts` (ground colors, acacias, villagers), `sim.ts` (the homestead rule, seasonal regrowth, the grass goal, joy that needs goods), 24 new questions plus two talk-it-through questions, tutorials, help answers (the homestead, the grass, glass beads), two tunes, `save.ts` (routes, the finale and Free Build towns), and the grown-ups page (new sources, talking points, the Zulu wars left to grown-ups). The test player wins the Zulu Kingdom in about 14 to 15 minutes and the Maasai in about 9.5.

**Building by the river (the owner's play test on an Android phone, 2026-12-24: “I keep having trouble building things that need to be against the river”):** the strip along each river was very narrow, because every corner of a spot had to be on the bank, so there were only 10 to 16 good spots in Egypt, Mali and the Zulu Kingdom. Now a shaduf, dock, papyrus bed, fishing camp, water point or water hole only needs its middle on the bank (its edge may reach the water), which gives 50 to 65 spots in each chapter. Also, for every building: when one is picked, light green squares show every spot where it fits (phones have no mouse to hover with); a tap that just misses a good spot builds on the nearest good spot within 2 squares; and a refused tap says why, points to the green squares and moves the camera to the nearest good spot.

**Two places to start (the owner, 2026-12-24: “players should have the option to start with Egypt and another kingdom instead of just Egypt”):** a new player can start with Ancient Egypt or Great Zimbabwe. Great Zimbabwe is the second starter because its tutorial uses only simple ideas (fields, cattle, a quarry, houses), it is far from Egypt (the south, not the north, so the first choice already shows how big and varied Africa is), and its story corrects the old claim that outsiders built it. Finishing a chapter opens the next one in time order that is not open yet, so the Egypt path (Kush, Aksum) and the Zimbabwe path (Mali, the Dogon) meet, and every finished chapter opens one new one. Saves keep what they had opened.

**Checks:** `tsc` passes; 659 unit tests pass across all games (new: `tests/akb-part3.test.ts`: the homestead ring, beadwork and beads, the riverbed, the grass running out, the Golden Age grass goal, the Trade Map routes and questions, the save, Free Build). The root content tests and lint pass. **No browser was available here**, so the browser test was not run (it was updated for the new chapter order), and the look and feel of the two new chapters, the Trade Map and Free Build are not checked yet, nor the phone layout.

## 11. Job choices on a building (draft, 2026-12-25)

The owner asked whether children could tap citizens and give them jobs. Claude suggested choices on a building instead of moving single citizens, which would be fiddly for grades 3 to 5 on a phone. The owner first said “Not yet”, then asked for it on a separate draft PR (“keep the building buttons in a draft PR”).

- **What it does:** tapping a building that has workers shows three buttons. **Work here first** gives it workers before every other building; **Normal** is the game as before (food and water first, then goods, then the rest); **Pause** gives it nobody, so its workers help elsewhere or build the great work. A paused building shows a pause sign on the map.
- **Help:** a new answer, “Why isn’t my building working?”, explains the line of buildings and the choices; the food answer names paused farms first. Koko gives one tip about the buttons when the town becomes a Town. The tutorial keeps the buttons hidden until its job-buttons step.
- **Getting out of build mode (Mansa's play test, 2026-12-25):** while a building was chosen, every tap built it, even a tap on a building in the town (the snap moved it next door), so there was no way to open a building's card. Now a **Done building** button leads the build bar while a building is chosen (it stays in view when the bar scrolls), and tapping a building in the town stops building and opens that building's card. Build mode still stays on after a placement, so a child can put down several fields in a row.
- **Teaching it (Mansa, 2026-12-25):** every chapter's tutorial now has a job-buttons step just before time starts: a gold ring shows a building with workers, the child taps it and presses a job button (the step text suggests Work here first), and the job buttons show only for that step while the tutorial runs. Help has a new question, “How do I choose where people work?”, that explains the three buttons and points at a building with workers.
- **Code:** `Placed.prio` (`types.ts`), `staffing` and `setPriority` (`sim.ts`, saved and cleaned in `cleanState`), the buttons in `play.ts`, `tests/akb-jobs.test.ts`. With nobody changing anything, staffing is exactly as before, so every chapter's test player still wins.

