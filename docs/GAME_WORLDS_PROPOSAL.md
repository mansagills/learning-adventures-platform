# Game Worlds: proposal and handoff

> Status: **APPROVED IN PRINCIPLE (2026-10-06)**. **Update (2026-10-17):** the plan for the third world, **Wild Lands**, is approved (section 7c), and its look (a rainforest field camp and a side-view coral reef) was approved on 2026-10-20. Ocean Depth Diver is COMPLETED ✅ (PRs #238 and #240), and the second Wild Lands game, Fossil Dig Adventure, is COMPLETED ✅ (both halves, 2026-10-29); the third, Animal Kingdom Match, is COMPLETED ✅ (both halves, 2026-11-03; it adds the `rainforest`, `desert`, `polar` and `wetland` settings, in `src/kit/worlds/wild-lands/habitats.ts`) (the S2 section of `docs/GAMES_3D_UPGRADE_PLAN.md`; it adds the `dig-site` setting, in `src/kit/worlds/wild-lands/dig.ts`). The direction, the order of work and the section 6 questions are decided (sections 2a and 6). **W0 (look development) is COMPLETED ✅** (PR #217): the owner picked character level (b) and approved both worlds (section 7a). **W1 (theme layer) is COMPLETED ✅** (PR #220): the owner approved the Roman forum and the alien planet (section 7b). **W2 (games in their worlds) is in progress:** M6, Forum Fraction Feast, is COMPLETED ✅ (PR #220). **M7 in Star Station is in progress:** the plan is approved (the owner made Multiplication Space Quest a vertical space shooter, with the station deck as home base), and Space Quest half 1 is built (PR #224; the M7 section of `docs/GAMES_3D_UPGRADE_PLAN.md`).
> Work continues on the branch `claude/elegant-clarke-hlzflj`.

## 1. The idea (the owner's words, summarized)

Today every remastered game lives in the same kind of place: a sunny, cozy, Earth-like setting drawn in the Seeds of Genius pixel style (a carnival, a market stall, a clock tower, a building yard, an island). The owner wants **different worlds** with their own look, for example a **sci-fi world** and an **ancient world**, so games feel more varied and **children get to choose the environment** they want to play in. Open question from the owner: should worlds follow the **subject** (all history games in the ancient world), or should **any game live in any world** that suits it?

## 2. Recommendation in one paragraph

Group games into a small number of **themed worlds chosen by story fit, not by subject**. Each world holds games from several subjects, and children **pick a world first** (on the site and on a world map), then a game inside it. Every world keeps the house rules that make the games feel like one family: the same pixel art scale and camera, the same fonts, panels, controls, hint ladder, grown-ups page and accessibility. **The pixel style is the constant, and the setting is what changes.** Re-skinning one game into every world is not recommended as the main plan (it multiplies the art work and breaks each game's story), but a few arcade-style modes can offer optional **skins** later.

## 2a. Owner decisions (2026-10-06)

1. **Worlds, with games placed by the owner and the team.** Games are grouped into themed worlds (option B below). **The owner and the team decide which game goes in which world.** Claude may suggest a world when planning a game, but the owner's choice is final. The table in section 4 is only a starting suggestion.
2. **Not every game in every world.** Re-skinning each game for each world (option C) is not feasible and is not the plan. Each game lives in one world.
3. **Order of work:**
   1. **Design the new worlds first:** their look, palette, props and music, plus a world theme layer in the Adventure Kit. The owner approves each world's look from screenshots.
   2. **Build the remaining games inside their worlds**, so each world has at least a few games:
      - Math: M6 Fractions (Pizza Fraction Frenzy, with Fraction Pizza Party merged in). M7 Multiplication and equations (Multiplication Space Quest, with Multiplication Bingo Bonanza and Multiplication Tables Adventure merged in; and Equation Balance Scale).
      - Then Science (14 games), English (Spelling Bee Challenge) and History (Ancient Egypt Explorer).
   3. **Then the site:** bring the Season 1 "Echo" narrative onto the site and redesign it so that **choosing a world feels interactive** (a world map with doors, the Rift Crew and S.P.A.R.K. as guides).
4. **A richer 16-bit look for the new worlds** (added 2026-10-06). The new worlds keep pixel art, but **characters (and their worlds) are more refined and colorful, in a 16-bit console style**. **Sunny Town and the games already in it stay exactly as they are.** See section 4a.
6. **One style per world, many settings** (added 2026-10-06). Each world has one fixed *style*, but each game can have its own *setting* inside that world. For example, an Ancient Kingdoms game could be set in ancient Rome, Egypt or a Malian river market; a Star Station game could be on the station or outdoors on an alien planet. The style stays the same across every setting in a world: the 24-pixel tile, the character standard, the 5-shade hue-shifted coloring and colored outlines, the light and glow treatment, the panel accent and the music style. The setting (buildings, ground, sky, props, palette accents) changes to suit the game. See 4b.
7. **Character standard: level (b), 24 x 36** (decided 2026-10-06), at 24 pixels per tile in every new world. The owner preferred the look of (c) but chose (b) after weighing how much of the world shows on screen; switching later would mean re-checking each game's layout.
5. **Same branch, new session.** The next session continues on `claude/elegant-clarke-hlzflj`, with a fresh draft PR to `main` for each piece of work.

## 3. Options compared

| Option | What it means | Good | Not so good |
|---|---|---|---|
| **A. Worlds by subject** | Math = town, Science = sci-fi, History = ancient, … | Simple to explain; the site already sorts by subject | Children can't choose a world without also choosing a subject. Some games fit badly (a space game is science, but a math racer would also suit a space track). Five worlds would sit unevenly (Math has 11 games, English and History have 1 each). |
| **B. Worlds by story fit (chosen; the owner and team place the games)** | Each game is placed in the world that suits its story; a world mixes subjects | Children can choose by mood ("I want space!"); every world gets a healthy mix; designers pick the best setting per game | Needs a `world` field on each game and a world-picking screen; the subject filter stays for parents and teachers |
| **C. Choose the world for any game (skins): not the plan** | The same game can be played in any world the child picks | Maximum choice | Every game needs art for every world (4 worlds × 27 games = 108 sets of art), and each game's characters and story only make sense in one place. Best kept for small arcade modes (see section 5, "Later"). |

## 4. Proposed worlds (names are drafts; the owner and team choose the worlds and place the games)

The Season 1 lore already has a hook for this: children enter **"Echo" pocket worlds** from the Academy campus (`docs/lore/archive/world-game/QUEST_DEV_BRIEF.md`, `docs/lore/archive/world-game/SEASON_1_ARC.md`; paused 2026-12-11). Each world could be an Echo, with **the Rift Crew and S.P.A.R.K.** as the guides who open the doors (Jaylen until December 2026). Every game keeps its own host character, as decided on 2026-10-01.

| World | Look and feel | Fits games about | Games that could go there (suggestions only) |
|---|---|---|---|
| **Sunny Town** (today's look) | Cozy streets, markets, parks, daytime | Everyday maths, money, time, building | Counting Carnival, Money Market Madness, Time Attack Clock, Shape Town Builders, Library Rush |
| **Star Station** (sci-fi) | Space station, neon panels, robots, planets out the window | Space, forces and energy, light and sound, fast arcade maths | Solar System Explorer, Magnet Power Puzzle, Light Laboratory Escape, Sound Wave Surfer; Math Race Rally could move here as a space track |
| **Ancient Kingdoms** | Sandstone, river villages, markets of Mali, Egypt and Kush, torches at dusk | History, early number systems, trade | Ancient Egypt Explorer; future history games; a natural home for Seeds-of-Genius-style stories |
| **Wild Lands** (nature) | Jungles, reefs, volcanoes, caves, weather | Life science, Earth science, oceans, ecology | Ocean Depth Diver, Fossil Dig Adventure, Ecosystem Building Tycoon, Volcano Explorer Lab, Math Adventure Island |
| *(optional)* **Storybook Realm** | Paper-cut fairy-tale forest, ink and letters | English and reading | Spelling Bee Challenge, future reading games |

Number Line Ninja (a dojo) could join Ancient Kingdoms or stay in Sunny Town; that's an owner call.

## 4a. Art direction for the new worlds (owner, 2026-10-06)

**The goal:** still pixel art, but a step up from today's look, closer to 16-bit console games. That means more refined, more colorful characters and richer scenes. Sunny Town is not changed.

**Where we start from:** today's Adventure Kit characters are small and simple. Children are 16×24 pixels and adults 16×28, with three walk frames. Dialogue portraits are 48×48. The world uses 16 pixels per tile (`PX = 16` in `src/kit/render/pixelRenderer.ts`). Each color has about 2 or 3 shades, with a dark outline.

**What "more refined and 16-bit" should mean** (to try out in W0, then pick with the owner):
- **More detail per character:** larger sprites (for example about 24×36 to 32×48), with clear faces, hands, clothing folds, hair shapes and accessories, plus a few more walk and idle frames (blinking, breathing).
- **Richer color:** 4–5 shades per material, warm highlights, cool shadows, and colored outlines (a darker shade of each part) instead of one flat dark outline. Bolder, more saturated palettes for each world. Careful dithering on large surfaces.
- **Richer scenes to match:** more detailed tiles and props, backgrounds with several layers (parallax), glow and light effects (neon in Star Station, torchlight in Ancient Kingdoms), and small ambient animations (steam, sparks, banners, water).
- **Bigger portraits:** for example 64×64 or 72×72, with more expressions.
- **Keep it consistent within a world:** a world must not mix pixel sizes. If characters get more detail, the tiles and props of that world are drawn at the same finer pixel scale, for example 24 or 32 pixels per tile in that world's theme. The kit then needs a per-world pixel scale; Sunny Town keeps 16.

**How to decide:** in W0, paint the same character (for example a host or the player) in three versions and show them side by side with today's Sunny Town character: (a) today's size with richer color and shading only, (b) about 24×36, (c) about 32×48. Show each standing in a slice of the new world, day and evening, at desktop and phone size. The owner picks one, and that becomes the standard for every new world.

**What stays the same:** pixel art painted in code (no photos or AI images in the games), the house fonts and panels, the camera feel, readable text, and the learning design. Characters stay friendly and kid-appropriate, with diverse skin tones and hair, as in today's games.

## 4b. Style and setting (owner, 2026-10-06)

A **world** is a style. A **setting** is a place inside it. A game picks one world and one setting.

| | Star Station | Ancient Kingdoms |
|---|---|---|
| **Style (fixed for the whole world)** | 24 px tiles; 16-bit characters at level (b); cool hue-shifted shadows; neon glows (cyan, magenta, amber); night-shift lighting; panel accent cyan | 24 px tiles; 16-bit characters at level (b); warm sunlit palette; torchlight and dusk skies; panel accent indigo |
| **Settings (examples, chosen per game)** | the station deck (the W0 test scene), a cargo bay, an outdoor alien planet, a moon base | a Malian river market (the W0 test scene), a Nile-side village in Egypt, Kushite Meroë, a Roman forum, a Greek agora |

In the kit (W1), each world provides its style rules and shared pieces (shading, characters, lighting, glow, UI accent, music), and a library of **setting packs** (ground, backdrop and props). New settings are added as games need them, always painted with the world's style. Historical settings are checked against reliable sources, as the learning standard requires.

## 5. How it would work

**For children (the site)**
- A new **world map** (a page like `/worlds`, also reachable from the homepage): a pixel-art map with one door per world. Picking a world shows its games, whatever the subject.
- The current pages stay: `/games` and `/subjects/[subject]` still filter by subject for parents and teachers. A game's card and page show a small world badge.
- The site can remember "my favorite world" in the browser only (`localStorage`). No accounts, no backend, which matches the v1 rules.

**For the games (the code)**
- Add a **world theme layer** to the Adventure Kit (`games-src/adventures/src/kit/worlds/`). Each world provides:
  - its color palette and evening lighting
  - ground and path tiles, and a skyline or backdrop painter
  - a prop set (sci-fi: consoles, pipes, holo-signs, plants in domes; ancient: palms, obelisks, clay pots, market awnings)
  - music in a matching style
  - an accent color for panels
- Games call the theme instead of hard-coding their own trees and skylines. Today each game copies its painters (for example, Shape Town Builders has local copies of the skyline and tree painters), so this also cleans up repetition.
- Add a `world` field to each entry in `lib/content/games.ts`, plus a new `lib/content/worlds.ts` (name, description, colors, door art). The content test checks every game names a real world.
- Update the `remaster-game` skill: "the Carver pixel style, always" stays, plus a new step, "pick the world (or ask the owner) and use its theme".

**Later (optional):** skins for arcade modes that don't depend on a story, such as the Rush modes or Math Race Rally tracks. A child could race on a town road, a space track or a desert road. This is the small, affordable part of option C.

## 6. Questions for the owner: answered 2026-10-06

1. **Which new worlds first, and their names?** **Star Station** (sci-fi) and **Ancient Kingdoms**, with these names. Wild Lands (nature) comes later, when the life and Earth science games are close. Storybook Realm stays optional.
2. **Where do the remaining Math games go?** **M6 Fractions (Pizza Fraction Frenzy) goes to Ancient Kingdoms** (for example a market bakery). **M7 (Multiplication Space Quest and Equation Balance Scale) goes to Star Station.**
3. **Do any finished games move to a new world?** **No.** The eight finished Math games stay in Sunny Town exactly as they are.
4. **Skins for arcade modes?** **Never.** Skins are dropped from the plan (section 5, "Later", no longer applies).
5. **The team's QA feedback?** The owner runs QA as a **separate process**. For now games are published first and the team QAs them in batches; from now on the process will put **QA before publishing**. QA fixes are not part of the world work.

## 7. Phases (in the owner's order)

| Phase | What | Done when |
|---|---|---|
| **W0 Look development: COMPLETED ✅** (see 7a) | First the 16-bit character test from section 4a: the same character at three detail levels next to today's Sunny Town character, so the owner picks the standard. Then, for each new world, paint a test scene in the kit at that standard (ground, props, skyline, characters standing in it, a panel open), day and evening, desktop and phone. Send screenshots to the owner. | The owner picks the character standard and approves the look of each world |
| **W1 Theme layer in the kit: COMPLETED ✅** (PR #220, see 7b) | `src/kit/worlds/`: the Sunny Town theme pulled out of the existing games, plus the approved new themes, each as a world style with setting packs (4b). That includes a per-world pixel scale and the refined 16-bit characters and portraits for the new worlds. Existing games keep looking exactly the same (check with their e2e scripts and screenshots). | All existing e2e scripts still pass; no visual change to shipped games |
| **W2 Games in their worlds** | Build the remaining games with the `remaster-game` skill (updated with a "World" step), each in the world the owner and team chose: Math M6 and M7 first, then Science, English and History. Aim for at least a few games per world. | Each game scores 8.5+ on the rubric and is owner-approved, one PR per batch as before |
| **W3 The site: Echoes and the world map** | `lib/content/worlds.ts` and a `world` field on games. An interactive world map where children pick a world (doors that open, the Rift Crew and S.P.A.R.K. as guides, the Echo story from `docs/lore/`). `/worlds/[world]` pages, world badges on cards and a homepage entrance. The subject pages stay. | `npm test`, lint, build with no env vars; phone layout and keyboard checked; owner-approved |

Each phase is one or more PRs to `main`, approved by the owner, like the UX-4 batches.

### 7a. W0 progress (2026-10-06)

Built on `claude/elegant-clarke-hlzflj` (draft PR to `main`). Nothing players see changes: the test pages live in `games-src/adventures/lookdev/` and `src/lookdev/`, which the site build leaves out.

**How to look at it:** `cd games-src/adventures && npm run dev`, then open `/lookdev/` (the character test) or `/lookdev/?view=scene&world=star|ancient&level=a|b|c&time=day|evening` (add `&talk=1` for an open talk box). `node scripts/lookdev-shots.mjs` saves every screenshot to `test-output/lookdev/`.

**What was built:**
- **A 16-bit shading painter** (`src/lookdev/shade.ts`): every color becomes 5 shades (cool shadows, warm highlights), shapes are shaded from a light in the top left, parts get soft seams where they overlap, and outlines take a dark shade of the color they wrap. Designs are written once and painted at 16, 24 or 32 pixels per tile.
- **The character test** (`src/lookdev/hero.ts`, `characters.ts`, `sheet.ts`): the default player (the same child as Sunny Town's default) at today's look and three levels: (a) 16 x 24 with richer color, (b) 24 x 36, (c) 32 x 48. Front, side and back; a 4-frame walk and a blink for (b) and (c); new 72 x 72 portraits with four moods; and each version standing in a slice of each new world, day and evening, at in-game size.
- **A camera with a per-world pixel size** (`src/lookdev/stage.ts`): the kit's 45-degree camera with pixels per tile as a setting. With 24 pixels per tile a laptop shows the same number of tiles as Sunny Town does today, so the characters are the same height on screen but have more detail. With 32, characters come out larger and fewer tiles fit.
- **Star Station test scene** (`worlds/star.ts`, `starScene.ts`): an observation deck. Steel-lavender deck plates with colored light tiles, two teal walkways with light strips, a docking ring, a giant window onto a wispy nebula, a ringed planet and a moon (it drifts slower than the deck: parallax), consoles with blinking buttons, a hologram table, a telescope, an info kiosk, growing domes, crates, benches and a hovering helper drone. Day shift, and a night shift with neon glows.
- **Ancient Kingdoms test scene** (`worlds/ancient.ts`, `ancientScene.ts`): a river market. Mud-brick houses in the Djenne style (rounded pillars, toron beams), the Great Mosque of Djenne and steep Kushite pyramids on the horizon, a sandstone plaza with a sun mosaic, a striped market stall with mud-cloth, baskets and pots, an obelisk with pattern bands (not writing), a well, palms, a cat, torches, and a river with lotus flowers, papyrus and a reed boat. Day, and dusk with torchlight.
- Two **test hosts** with names that are placeholders only: Engineer Kemi (Star Station) and Storyteller Awa (Ancient Kingdoms). Each game will still have its own host.
- The **talk box** keeps the house parchment panel. Each world only changes the portrait backdrop and a colored stripe.

**Owner decision (2026-10-06): COMPLETED ✅.** Character level **(b)** is the standard for the new worlds, and the Star Station and Ancient Kingdoms looks are approved. The owner added the "one style per world, many settings" rule (2a point 6 and 4b). W1 builds the theme layer in the kit on that basis.


### 7b. W1 progress (2026-10-08)

Built on `claude/elegant-clarke-hlzflj` (draft PR to `main`). The test settings for "one style per world, many settings" were the owner's choice: a **Roman forum** for Ancient Kingdoms and an **outdoor alien planet** for Star Station.

**What was built** (in `games-src/adventures/src/kit/worlds/`, see its README):
- **World styles** (`styles.ts`): Sunny Town (16 px, classic characters), Star Station and Ancient Kingdoms (24 px, 16-bit characters). Each style sets the day and evening light, the glow colors, the talk-box accent and a short theme song.
- **Settings**, each a reusable place painted in its world's style:
  - Star Station: `station-deck` (the W0 observation deck) and **`alien-planet`** (new). The planet has purple dust and teal moss, glowing crystals, mushroom trees, banded rock spires, a landing pad, a habitat dome, a rover, a beacon, a steam vent and a friendly critter. The sky shows two moons and the ringed planet by day, and stars and an aurora at night.
  - Ancient Kingdoms: `river-market` (the W0 Mali river market) and **`roman-forum`** (new). The forum has travertine paving, a black-and-white mosaic, a basalt road like the Via Sacra, a temple with six columns, a basilica arcade, a triumphal arch, a fountain, a statue (not of any real person), bronze braziers, a bread-and-olive stall and amphorae. The hills of Rome, an aqueduct and the Colosseum are on the horizon. Its details were checked against the sources listed in the setting.
- **The 16-bit painter, characters and portraits** moved from the W0 test code into the kit (`shade.ts`, `hero16.ts`), plus the per-world pixel size camera (`stage.ts`).
- **The look development pages** now show what the kit builds: a "Show" menu for every setting by day and evening, and a button to hear each world's music.
- **Tests:** 10 new unit tests (`tests/worlds.test.ts`): the approved standard (24 px, 16-bit), settings and sources, the painter's shades, characters in every direction, and every new prop. They found and fixed one flaw: near-white colors lost a highlight shade.

**Sunny Town:** the plan said to pull Sunny Town's art out of the existing games. That was not done, because the owner decided the eight finished games stay exactly as they are; moving their code would risk changing them for no visible gain. Sunny Town is recorded as a style (16 px, classic characters) so the site can name it, and its games keep their own scene code. The game build is byte-for-byte unchanged, so no shipped game changed.

**Owner decision (2026-10-08): COMPLETED ✅.** The owner approved the Roman forum and the alien planet and said to go ahead with the proposed games in those worlds. W2 builds Math M6 (Fractions) in Ancient Kingdoms and M7 (Multiplication Space Quest, Equation Balance Scale) in Star Station, each with the `remaster-game` skill; each game's design plan goes to the owner before it is built.

### 7c. Wild Lands, the third world: PLAN APPROVED (2026-10-17); look APPROVED (2026-10-20)

The owner chose to build **Wild Lands**, the nature world, next (2026-10-13, confirmed 2026-10-17), because most of the Science games still to build are about living things, the Earth and the ocean. The owner accepted all of Claude's picks on 2026-10-17 (see "Owner answers" below), and the look preview is built (see "Look preview" at the end of this section).

**What the world is.** Wild Lands is the outdoors without a town: rainforest, reef, volcano, dig site, mountain weather and wild meadows. It is a different place from Sunny Town, which is also green and sunny, in three ways:
- It uses the richer 16-bit look (24 pixels per tile, level (b) characters), like Star Station and Ancient Kingdoms. Sunny Town keeps its 16-pixel look.
- It is wild, not built up: no streets or shops. People there are scientists and rangers working in the field: tents, rope bridges, boardwalks, a jeep, a weather mast, collecting jars and field notebooks.
- It has animals everywhere, drawn in the same 16-bit style as the people.

**The style (fixed for every Wild Lands setting), following the "one style per world, many settings" rule:**

| | Wild Lands |
|---|---|
| Tiles and characters | 24 pixels per tile; 16-bit characters at level (b), as in the other new worlds |
| Colors | Lush leaf greens, warm earth browns and sea blues, with bright accents from flowers, birds and coral. Shadows lean cool (blue-green); sunlit edges lean warm (yellow). |
| Light | Day: sunlight dappled through leaves (soft light spots that drift). Evening: golden hour, then dusk. |
| Glow signature (each world has one) | Living light: fireflies, glowing mushrooms, bioluminescent plankton and, where it fits, lava. Star Station glows with neon and Ancient Kingdoms with torchlight. |
| Small moving touches | Swaying grass and leaves, ripples, drifting pollen, birds and butterflies crossing, fish turning |
| Talk-box accent | Leaf green (the parchment panel stays the same, as in every world) |
| Music | Marimba, kalimba and soft woodwinds, with light hand drums |

**Settings (places inside the world).** Each game picks one or more. New settings are added only when a game needs them:

| Setting | What it looks like | Could suit |
|---|---|---|
| `field-camp` | A research camp at the edge of the rainforest, by a river: tents, a boardwalk, a specimen table, a weather mast and a jeep | A shared home base for several games |
| `rainforest` | The forest floor, understory and canopy, with rope bridges between the trees | Animal Kingdom Match, Ecosystem Building Tycoon |
| `coral-reef` | Underwater: a sunlit reef that fades into deep blue water with glowing plankton | Ocean Depth Diver |
| `coastline` | A beach, a river mouth and a wetland | Pollution Solution Squad |
| `volcano-canyon` | Striped rock cliffs, a smoking volcano, cooled lava, hot springs | Rock Cycle Racing |
| `dig-site` | Dry badlands with a fossil quarry, grid strings and brushes | Fossil Dig Adventure |
| `mountain-valley` | A valley where the whole water cycle shows at once: sea, clouds, rain on the peaks, a river back down | Weather Wizard Battle |
| `wild-meadow` | Wildflowers, a pond and a greenhouse at the meadow's edge | Plant Growing Championship |
| `desert` | Rippled sand, red rock, saguaros and a water hole (added 2026-10-29) | Animal Kingdom Match |
| `polar` | The Arctic and Antarctica side by side, with the sea between (added 2026-10-29) | Animal Kingdom Match |
| `wetland` | A pond with lily pads and a beaver lodge, a river, the beach and the sea (added 2026-10-29) | Animal Kingdom Match |

**Animals.** Animals are the biggest new piece of art. The world would get a shared set of friendly 16-bit animals, each with a few frames (idle, move, blink), that any Wild Lands game can use:
- rainforest: a frog, a toucan, a monkey, a sloth, a jaguar (calm, never scary), a butterfly
- reef: a sea turtle, a clownfish, a ray, an octopus
- other places: a heron, a bee

Animals follow the lore's rule: the world is friendly. Animals are never shown hurt; a problem (for example litter on a beach) is shown by the place looking dull and gray until it is fixed.

**Which games could go here (suggestions only; the owner and the team decide):**

| Game (merges from the merge map) | Grades | Suggested setting | Main standards |
|---|---|---|---|
| Ocean Depth Diver | 3–5 | `coral-reef` and the deep | 3-LS4-3, 4-LS1-1 (adaptations, the ocean zones) |
| Animal Kingdom Match | 1–4 | `rainforest`, plus other habitats | 2-LS4-1, 3-LS4-3 (habitats and diversity) |
| Ecosystem Building Tycoon | 4–5 | `rainforest` or a pond | 5-LS2-1 (food webs, matter moving through an ecosystem) |
| Plant Growing Championship | 2–4 | `wild-meadow` | 2-LS2-1, 3-LS1-1 (what plants need, life cycles) |
| Rock Cycle Racing (with Volcano Explorer Lab) | 3–5 | `volcano-canyon` | 4-ESS2-1, 2-ESS1-1, with an MS-ESS2-1 preview (the rock cycle) |
| Fossil Dig Adventure | 3–5 | `dig-site` | 3-LS4-1, 4-ESS1-1 (fossils and rock layers as evidence) |
| Weather Wizard Battle (with Water Cycle Journey) | 2–5 | `mountain-valley` | 3-ESS2-1, 3-ESS2-2, 5-ESS2-1 (weather, climate, the water cycle) |
| Pollution Solution Squad (with Ocean Conservation Heroes) | 3–5 | `coastline` | 5-ESS3-1, 3-LS4-4 (protecting the environment) |

That is 8 of the 12 Science games still to build. The other four (States of Matter Mixer, Magnet Power Puzzle, Simple Machines Construction and Light Laboratory Escape) are lab and invention games. They might suit Star Station better; that is an owner call for later.

**How it would be built (each step ends with the owner's look):**
1. **Look preview.** Two proof settings (the owner picks; see choices), each painted by day and in the evening, at desktop and phone size. Also a cast sheet with a test guide (a placeholder name; every game still gets its own host), the player, the animals, the plants and the props, and a short piece of Wild Lands music to hear. This works like the Solar System Explorer preview: the code goes into the kit (`src/kit/worlds/wild-lands/`) but stays out of the shared settings list, so the finished games stay byte-for-byte the same. The pages are on the dev server only, at `/lookdev/#wild-*`.
2. **Into the kit.** Once the look is approved, the Wild Lands style and the approved settings join the shared list, with unit tests (as in W1). Every finished game is checked to be unchanged.
3. **The first game in Wild Lands.** A design plan for the owner first, then two halves, as for the last games.

**Choices for the owner (answered 2026-10-17: "Let's go with your picks"):**
1. **The name:** keep **Wild Lands** (recommended: it was already in the plan, and it is short and clear), or pick another.
2. **The two proof settings:**
   - **(a) `field-camp` in the rainforest, and `coral-reef` underwater** (recommended). One is on land and one underwater, so together they show the whole range of the world. The camp can also be the shared home base.
   - (b) `field-camp` and `volcano-canyon`: both on land, with the Earth science look.
   - (c) another pair from the settings table.
3. **The glow signature:** **living light** (fireflies, glowing mushrooms, bioluminescent plankton; recommended), or sunbeams and rainbows only, with no night glow.
4. **The placeholder test guide's name:** **Ranger Tala** (recommended) or Dr. Moss. Each game still gets its own host.
5. **Which games go here:** confirm the eight in the table, or move some.
6. **The first game after the look**, with the owner and the team choosing:
   - **Ocean Depth Diver** (recommended): it uses the reef setting, it plays differently from the walking hubs (you swim down through the sunlit, twilight and midnight zones and meet the animals that live in each), and it has a strong standards fit.
   - Animal Kingdom Match, rebuilt as a ranger trip through habitats (it reaches the youngest players, grades 1–4).
   - Rock Cycle Racing or Fossil Dig Adventure, for Earth science first.

**Owner answers (2026-10-17):** the name **Wild Lands**; the proof settings **(a) `field-camp` and `coral-reef`**; the glow signature **living light**; the test guide **Ranger Tala**; the **eight games** in the table; and the first game **Ocean Depth Diver**. The owner then asked for a walkthrough of how Ocean Depth Diver plays, liked all of it ("especially the creature design") and said "Let's start building". The game's plan is in the S4 section of `docs/GAMES_3D_UPGRADE_PLAN.md`.

**Look preview: APPROVED (2026-10-20: the owner merged PR #235 and said "Keep the names, build half 1").** Ocean Depth Diver is built on it (COMPLETED ✅, PRs #238 and #240; the S4 section of `docs/GAMES_3D_UPGRADE_PLAN.md`). The game imports the world's files directly, so the world can stay out of the shared lists for now; it joins them when a second Wild Lands game needs them. Code in `games-src/adventures/src/kit/worlds/wild-lands/`, kept out of the shared lists (`WORLD_STYLES`, `SETTINGS`, `worlds.css`), so the finished games build byte-for-byte the same (checked):
- `style.ts`: the world style (24 px, 16-bit characters, a cool blue dusk tint, the leaf-green talk-box accent in `wild.css`, the living-light glow colors, and a bouncy marimba-like tune).
- `art.ts`: the palette, Ranger Tala and Dr. Lani Kahale (Ocean Depth Diver's host, a draft name), Finn the robot camera, the little submarine (a draft name: the Little Nautilus), seven rainforest and river animals, seven sea animals and the camp's props.
- `camp.ts`: the `field-camp` setting. A sunny clearing with tents, the lab tent, the touch tank, the ocean-zone chart, a weather mast, the jeep and a campfire; a boardwalk over the sand to the dock where the submarine bobs; the river along the bottom with a heron in the shallows and a jaguar resting on the far bank; rain trees, palms and ferns; a rainforest and sea backdrop. Day: dappled sunlight. Dusk: lanterns and the campfire glow, fireflies drift, mushrooms glow, and the sea sparkles blue with plankton.
- `ocean.ts`: the side-view sea (the `coral-reef` setting is drawn this way, because the game's dives are side view). A reef on a sunny shelf (corals, a sea fan, an anemone with clownfish, an octopus, seagrass), a rock wall dropping into the deep, water fading from turquoise to black, animals in their real zones, marine snow, and the submarine's headlamp in the dark.
- Pages (dev server only): `/lookdev/#wild-cast`, `#wild-camp`, `#wild-camp-evening`, `#wild-reef` (a slow dive down and back up) and `#wild-reef-sunlight`, `-twilight`, `-midnight`. Screenshots: `node scripts/wild-lookdev-shots.mjs`. Unit tests: `tests/wild-lands.test.ts`.

## 8. Things that must not change

- **One family look:** pixel art painted in code (no emoji), the camera feel, Pixelify Sans and Atkinson Hyperlegible fonts and `kit.css` panels. The new worlds use the richer 16-bit character and scene style from section 4a; Sunny Town and its games keep today's look unchanged.
- **Learning design:** the standard stays the same in every world: levels, misconception-based wrong answers, the three-step hint ladder, debriefs and the grown-ups page.
- **Accessibility:** read-aloud, keyboard and touch, reduced motion, and text contrast (WCAG AA) in every palette. Dark sci-fi and evening scenes need extra contrast checks.
- **Content and characters:** worlds are friendly and never scary (the lore's rule: the "threat" is boredom and grayness, not danger). Each game keeps its own host character.
- **The site:** no backend, no accounts, `npm` only. Old links keep working.

## 9. Handoff for the next session

**Update (2026-10-11, later):** Equation Balance Scale is COMPLETED ✅ on the alien planet (owner merged PRs #225 and #226): the outpost, the Weigh Station, the Rover, Botanist Pax's Dome and The Big Weigh-in. **M7 is COMPLETED ✅, so both Star Station games are done and every Math game is remastered.** Next in W2: the other subjects in their worlds (Science first), with the owner and team choosing each game's world.

**Update (2026-10-11):** Multiplication Space Quest is COMPLETED ✅ (owner merged PR #224); Equation Balance Scale on the alien planet is next.

**Update (2026-10-10):** M7's first game, Multiplication Space Quest, is built in the Star Station world (draft PR #224): a vertical space shooter with the station deck as home base and a landing at the outpost on the alien planet for the finale. Half 1 is owner-approved; half 2 waits for the owner's look. Equation Balance Scale (on the alien planet) follows in its own PR.

**Update (2026-10-09, later):** M6 is COMPLETED ✅: the owner approved Forum Fraction Feast and merged PR #220. Next: M7 in Star Station, plan first. **Start with `docs/M7_STAR_STATION_HANDOFF.md`**; it has the steps, the open questions for the owner and the prompt for the next session.

**Update (2026-10-09):** W2 started. M6 is Forum Fraction Feast in the Roman forum (plan approved); its first half is built and waits for the owner (see the M6 section of `docs/GAMES_3D_UPGRADE_PLAN.md`). The kit gained what a walking 16-bit game needs (`Walker16`, solid footprints in settings, tap-to-walk on the world camera).

**Update (2026-10-08):** W1 is COMPLETED ✅ (PR #220; owner approved both proof settings). Next: W2, starting with M6 Fractions in Ancient Kingdoms (design plan first, for owner approval).

**Update (2026-10-06, later):** the section 6 questions are answered and W0 is COMPLETED ✅ (level (b), both worlds approved, "one style per world, many settings"; sections 2a, 4b and 7a). Next: W1.

**Where things stood at the start of W0 (2026-10-06):**
- **8 of the 11 Math games are rebuilt and live:** Number Line Ninja, Counting Carnival, Library Rush, Money Market Madness, Time Attack Clock, Math Race Rally, Math Adventure Island and Shape Town Builders. All are in today's "Sunny Town" look. Their status and scores are in `docs/GAMES_3D_UPGRADE_PLAN.md`.
- **Still to build:** Math M6 Fractions and M7 Multiplication and equations, then Science (14), English (1) and History (1). The learning specs for each batch are in the same plan.
- The owner's team is doing QA on the finished games. Feedback may arrive at any time; handle it as normal fixes.

**Prompt to start the next session:**

> We're continuing on the branch `claude/elegant-clarke-hlzflj`. Read `docs/GAME_WORLDS_PROPOSAL.md` (especially sections 2a, 6 and 7), `docs/GAMES_3D_UPGRADE_PLAN.md` (rubric, merge map and status) and `games-src/adventures/README.md`. Ask me the open questions in section 6 of the proposal. Then start phase W0: first the 16-bit character test from section 4a (the new worlds get more refined, colorful 16-bit-style characters and scenes; Sunny Town stays as it is), then design the new worlds as test scenes in the Adventure Kit, send screenshots, and wait for my approval before W1. My team and I decide which games go in which world. Work on the branch with a draft PR to `main`, and explain things in plain language (I'm new to coding).
