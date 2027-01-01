# Big Idea Brawl (working title)

A 2D side-view card battler for grades 4 to 6: large, hand-drawn-looking
historical figures face off in friendly exhibition matches, and every card is
one of their real contributions turned into a power (Tesla's alternating
current, Einstein's time dilation, Katherine Johnson's trajectories). A
deck builder with runs, a roster of 12 Legends to start (half widely taught,
half often left out), all people who have died.

- **Full plan:** the owner's Claude Doc "Legends Clash: game plan" (core loop,
  deck building, roster with sources, learning goals, art, tech, phases).
- **Slug and flag (when it ships):** `big-idea-brawl`, Vercel Flag
  `game-big-idea-brawl`, subject Interdisciplinary.

## Phase 0: sprite test (built, draft PR)

A look preview page, not part of the site build:
`games-src/adventures/lookdev/brawl/` (open `/lookdev/brawl/` with
`npx vite` in `games-src/adventures`).

- `#sorc` (opens first): the test match with fighters made in Sorceress.
- `#play`: the same match with the code-drawn puppets (the first try; the
  owner wasn't keen on its animation, 2026-12-30).
- `#cast`: both fighters in all nine poses.
- `#cards`: Tesla's five cards and Einstein's four moves, with facts and sources.

Code in `games-src/adventures/src/games/big-idea-brawl/`:

| File | What it does |
| --- | --- |
| `rig.ts` | The puppet rig: parts hang from parents at pivots; a pose turns them |
| `body.ts` | The shared skeleton, the leg solver (feet stay on the floor) and `stance()` |
| `ink.ts` | Ink-and-flat-color drawing helpers (outline, one shadow tone, hatching) |
| `legends/*.ts` | Each Legend's drawings: Tesla, Einstein, shared hands and shoes |
| `poses.ts` | Nine poses and the moves built from them (strike, cast, guard, hit, tap out) |
| `cards.ts` | Tesla's cards and Einstein's moves, each with a year, a fact and a source |
| `duel.ts` | The match rules, no drawing: draw 5, 3 Spark, Shield, Charge, intents |
| `arena.ts`, `cardArt.ts` | The Hall of Big Ideas backdrop, card pictures, intent icons |
| `stage.ts`, `brawl.css` | The match screen: plays rule events back as animation |

Tests: `games-src/adventures/tests/bib.test.ts` (rig, leg solver, poses, card
facts, every rule, a 200-match balance check, and two full matches in jsdom).

## Sorceress art test (2026-12-30)

The owner asked to try the fighters in Sorceress (sorceress.games, the owner's
account, Auto-Sprite V3). What was made, 80 credits (950 down to 870):

- Stills, Nano Banana 3, 2:3, 4 credits each: Tesla facing right with a
  glowing bulb, Einstein facing left with a violet pocket watch, comic ink
  style on a flat green screen.
- Clips, Imagine 1.5, 2 seconds, 8 credits each: Tesla idle, electric attack
  and hit; Einstein idle and time-ripple attack. Press **Calibrate canvas**
  (16:9, center) first, or the clips crop the legs. Ask for "a plain flat
  bright green screen that stays solid green the whole time", or the model
  can swap in a gray studio.
- Downloads don't reach the cloud computer, so frames were taken from the
  source video viewer (one screenshot per frame, every 5 to 12 frames).

Pipeline (scripts kept outside the repo; easy to redo): key out the green
(alpha from how much greener than red and blue a pixel is, then unmix and cut
green spill), push see-through glow back to its own color (Einstein's violet
keys out teal otherwise), fade the clip's edges, line every clip up on the
feet, crop to 1088 by 604 and save as WebP. 34 frames, about 2 MB, in
`src/games/big-idea-brawl/sorc/` with their list in `sorc/frames.ts`.

`spriteFighter.ts` plays them: idle loops forward and back, moves play the
attack or hit clip with a cross-fade between frames, and code adds the shove,
shake and tap-out lean. Einstein has no hit clip yet, so he shakes on his idle
frame. `BrawlMatch` takes `{ art: 'puppet' | 'sorceress' }`; with Sorceress art
it skips the code-drawn bolts and rings, since the clips draw their own.

## Art decision (2026-12-30)

The owner chose **Sorceress art** for the fighters ("This looks so much better
than the code"). Code art stays as the repair tool: when regenerating a clip
in Sorceress doesn't fix a sprite or an animation, fix it in code (the shove,
shake and lean in `spriteFighter.ts`, frame order and timing in
`sorc/frames.ts`, or a hand-drawn overlay). The puppet rig stays in the repo
for that and for the `#play` comparison page.

Budget: about 30 credits per new Legend (one still, idle, attack and hit
clips), plus 8 for each extra clip.

## Phase 1: one real match (built on draft PR #305, not merged)

The owner said to go on with the next phase after picking the art. Built
2026-12-30:

- **The game page:** `games-src/adventures/big-idea-brawl/index.html` (entry
  `src/games/big-idea-brawl/main.ts`) opens on a title card ("Start the
  match"), then a whole Tesla vs Einstein match in Sorceress art, with the
  win and lose screens and the "What really happened" panel. It builds to
  `/games/play/big-idea-brawl/index.html`.
- **New clips** (24 credits, 870 to 846; total for the game so far 104):
  Einstein's hit, Tesla's victory (bulb raised in a burst of lightning) and
  Einstein's victory (tucks the watch away and smiles). Only the usable
  frames are kept: Tesla's victory starts with a lunge and one blurry frame,
  so it uses frames 30 to 60.
- **Clips per Legend:** idle, attack, hit and victory (44 frames, 2.5 MB).
  `spriteFighter.ts` falls back when a Legend lacks a clip (hit to the idle
  frame plus a shake, victory to the attack at full power), so a new Legend
  can start with three clips.
- **Listed behind the Vercel Flag `game-big-idea-brawl`** (subject
  Interdisciplinary, grades 4 to 6). The card picture is made from the
  game's own arena and fighter frames, since there is no browser here for
  `npm run thumbnails`.
- **Tests:** `tests/bib.test.ts` plays a whole Sorceress-art match in jsdom
  and checks the winner ends on a victory frame and the loser on a hit
  frame, plus the title card.
- **Frame pipeline:** `build_sprites.py` (green key, unmix, despill, glow
  tint, edge fade, line up on the feet, WebP) and `write_frames_ts.py`
  (writes `sorc/frames.ts`). They live outside the repo for now.
- **Known art fixes for code art:** Einstein's hit clip has Tesla's blue
  bolt, which the violet glow tint turns purple; Tesla's victory lightning
  is cut off at the top of the window.

## Phase 2: six Legends (built on draft PR #305, not merged)

The owner said "Start Phase 2" on 2026-12-31 (about 120 Sorceress credits
approved). Built the same day:

- **Four new Legends:** Granville T. Woods, Katherine Johnson, Marie Curie and
  Benjamin Banneker join Tesla and Einstein. Sorceress art, 112 credits (2,846
  down to 2,734): one still and idle, attack and hit clips each, 18 frames per
  Legend. No victory clips: a Legend without one holds the attack at full
  power. Woods's hit clip had a stray letter next to his telegraph key; the
  `ERASE` boxes in `build_sprites.py` wipe it (code-art repair).
- **Sprite tools are in the repo now:** `games-src/adventures/scripts/brawl-sprites/`
  (`key.py`, `build_sprites.py`, `write_frames_ts.py`, `grab.sh`, README).
  Each sheet in `sorc/frames.ts` has `faces` (which way the art looks);
  `spriteFighter.ts` mirrors a fighter standing the other way.
- **Cards:** 10 cards per Legend (60), each with a year, a one- or two-line
  fact and the page it was checked against. Every page is listed in
  `roster/sources.ts`, and the tests fail if a card names any other page.
  Decks are 12 cards: all ten, with the two basics twice.
- **New rules** (`duel.ts`, any Legend against any Legend): Glow (hurts at the
  start of a turn, around Shield, then fades by 1), dodge (the next hit
  misses), weaken, healing, card draw, extra Spark, hits that go around
  Shield, and Big Ideas that stay in play and act at the end of each turn. A
  played Big Idea leaves the deck, so it can't pile up. Each Legend has 4 or 5
  opponent moves.
- **Screens** (`menus.ts`): title card, choose your Legend, choose the
  opponent, the match, and the Legend's Notebook (life, the hard parts told
  plainly, all ten cards with sources, their moves, source links). The end
  screen offers Play again, Choose Legends and the Notebook.
- **Balance:** a test player plays 200 matches of each of the 30 matchups;
  every one is between 61% and 98% wins (average about 0.8). Health values
  are in `roster/index.ts` (`hp` when you play them, `foeHp` as opponent).
- **Tests:** `tests/bib-roster.test.ts` checks every card's numbers, every
  source, the Notebook, the select-to-match flow, a full match between two
  new Legends, and the balance table. 1,033 game tests pass.

| File | What it does |
| --- | --- |
| `roster/<legend>.ts` | One Legend's cards, deck and opponent moves |
| `roster/index.ts` | `LEGENDS`: names, colors, health, sprites, Notebook pages |
| `roster/sources.ts` | Every checked source page |
| `menus.ts` | Title, Legend pickers, Notebook, card figures |

### Power effects (2026-12-31)

The owner liked how it plays and asked for attacks that match each power.
`fx.ts` draws a code effect for every card over the Sorceress clip (no new
credits): an alternating-current wave, Morse code, a train, flying numbers,
a flight-data chart, glowing specks, a radium beam, an eclipse, a tide, a
star chart, bending starlight, a gravity well, lightning from the sky, and
more. Guards, tricks and Big Ideas get effects on the player (a shield of
light, a survey grid, a medal, sparkles, an X-ray sweep). Opponent moves use
the matching card's effect. The card under the mouse now lifts so its whole
text shows (a Codex review note).

Merged in PR #305 on 2026-12-31 (the owner: "merge PR 305 and then move to the next phase"), still hidden behind `game-big-idea-brawl`.

## Phase 3 (started 2026-12-31, paused for the story plan)

Started as runs: `run.ts` (halls, rooms, rewards, Workshop, Library questions, Rest stops, rivals, Mentor cards, Idea Points, unlocks, saving, and a test player `simulateRun`), `refine.ts` (refined "+" cards), `runUi.ts` (the run screens) and run options in `duel.ts` (`deck`, `hp`, `foeHp`, `foePower`; one reshuffle a turn so free draw cards cannot loop). Run tuning (`TUNING` in `run.ts`) gives the test player 47% to 77% run wins.

The same day the owner asked for a story mode instead of Legends fighting each other: an evil entity collected the Legends through time rifts, and the Legends fight villains that fit the Learning Adventures story. The proposal (the Collector, Myths made of wrong ideas, six chapters and a finale, credits for villain art) is in the "Story mode and villains" section of the owner's Claude Doc. The run code is kept and would become Rift Runs against Myths. Nothing more is built until the owner picks.

## Story mode (2026-12-31, Phase 3)

The owner chose the story: the Collector is rewriting history by trapping Legends in glass jars, and the Legends band together to stop him. His monsters are each made of a wrong idea that changed history and learning. The owner approved the villain concepts (sketched in code first) and said "Make all nine" in Sorceress: 252 credits (nine stills, then idle, attack and hit clips for each).

- **Villains** (`story/villains.ts`, art in `sorc/villainFrames.ts` and `sorc/<villain>-*.webp`): the Collector (rewriting history, final boss); minions Smudge (forgetting) and Page Moth (lost records); bosses the Eclipse Omen (fear of what we don't understand, Banneker), the Silent Rails (messages that never arrive, Woods), the Short Wire (ideas that stay small, Tesla), the Still Atom (thinking nothing ever changes, Curie), the Ether Ghost (believing what can't be tested, Einstein) and the Straight-Line Specter (guessing instead of checking, Johnson). Each move has a tooltip and a true line: either the Legend's own checked card fact (same year and source) or "The truth" answering the wrong idea. Villains face left; the sprite build bakes in their size next to the Legends (`SIZE`), floats the fliers (`LIFT`) and recolors greenish smoke and mist (`TINT`).
- **Words** (`story/cast.ts`): Professor Moon is the guide. Every scene (prologue, each chapter's intro, middle, boss intro and outro, the finale) lives in this one file, so the cast is easy to swap.
- **Chapters** (`story/chapters.ts`, rules in `story/story.ts`, screens in `story/storyUi.ts`): 1 Banneker, 2 Woods, 3 Tesla, 4 Curie, 5 Einstein, 6 Johnson, then the finale. A chapter is scenes, a minion fight as the freed Legend, two Library questions (a right answer adds a refined card to the boss deck), the boss's page, the boss fight, then the Legend joins the team. Each freed Legend lends one card (`TEAM_CARD`) to later boss fights. In the finale you pick the leader, the other five each lend a card, and you get 12 extra Resolve. Losing offers "Try again" right away. Progress saves in the browser (`big-idea-brawl-story-v1`).
- **Training Room**: Legend against Legend stays as practice from the title card.
- **Opponents in code**: `foes.ts` looks up a Legend or a villain; the duel, stage and effects take either (`FoeId`).
- **Villains play cards** (the owner, after playing the preview: "the enemies need to be a little more dynamic. They only attack once and don't seem to use any cards"): each villain has move cards and a plan of turns (`turns` in `villains.ts`), two cards on most turns and one big card now and then. The icon over its head shows the whole next turn, and each card it plays flashes up beside it as a card (Legends in the Training Room show their own cards the same way). Card text comes from the numbers (`moveText`), so the two never disagree.
- **Balance** (test player): minions 99 to 100%, bosses 74% to 82%, the Collector 60% to 93% depending on the leader.
- **Runs**: the run code from PR #306 is still here but not on the title card; it comes back later as Rift Runs.
- Tests: `tests/bib-story.test.ts`.
