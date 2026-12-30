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

- `#play`: a test match, Nikola Tesla (you) against Albert Einstein.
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

Next: the owner picks code art or Sorceress art, then Phase 1 (one real match)
only on the owner's word.
