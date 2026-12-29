# Story Island (English, writing): plan and status

**Status: COMPLETED ✅ (2026-12-29), behind the Vercel Flag `game-story-island`, waiting for the owner's team QA.** Plan approved 2026-12-27 (option a on all eight choices). The Welcome Dock test area was built first (PR #299); on 2026-12-29 the owner said to keep building with automated tests only and merge the full game behind its flag. Halves 1 and 2 were built together on the same PR.

The full plan, with the owner's choices, is the Claude Doc "Story Island game plan" (shared with the owner). This file keeps the parts the code depends on.

## The game

A cozy, original 3D life game in the low-poly style of Kingdom Builders: Africa. Children move to a small island, take writing jobs from their neighbors (signs, recipe cards, letters, notices, stories), and every finished piece visibly changes the island. Grades 2 to 5, three levels. Slug `story-island`, Vercel Flag `game-story-island` when it is listed.

- **No typing anywhere.** Writing is built from word blocks, step strips, letter parts and story cards. The player's name and the island's name are picked from lists. So nothing needs moderating and nothing a child writes leaves the device.
- **Checking:** each piece carries hidden tags (who, does, where, when, end mark, joining word, step order, letter part, fits the reader). Plain rules in `writing.ts` check them (with unit tests), accept every right answer, and rate a piece Works, Better or Best with one idea to improve it. A piece that isn't finished gets a hint ladder: a nudge from Gully, an exact hint from Nana Ife, then the piece to fix glows.
- **Owner's choices (2026-12-27):** grades 2 to 5 with three levels; people plus Gully the pelican; a day ends when its requests are done (no clock); no typing; Works, Better, Best with revising; a small decorating shop; draft names kept (Nana Ife Adeyemi, Zuri, Gully, Tomas Reyes, Mele Tupou, Jo Okonkwo, Kenji Mori; check the title against other apps before launch); a test area first, then two halves.

## The full game (built)

Six days, three writing jobs a day (18 in all, `requests.ts`), and the Story Festival on the night of day 6. A day ends at the evening Story Circle once its three jobs are done; there is no clock.

| Day | Jobs (kind of writing, from → reader) | What changes on the island |
| --- | --- | --- |
| 1 Welcome Dock | dock sign (sentence, Gully), recipe card (steps, Tomas), thank-you note (letter, to Nana Ife) | the sign shows the child's sentence; the bakery opens; the note is pinned at the lighthouse |
| 2 Bakery Lane and the Tide Pools | tide pool sign (sentence, Mele), bakery menu (joining ideas, Tomas), letter to Mele's brother Tevita (letter, signed by Mele, mailed by Gully) | the menu board and the café tables; the tide pool sign |
| 3 A new neighbor | welcome letter (Kenji, who waits at the dock with his boxes), mail-boat notice (joining ideas, Gully), sandcastle steps (steps, for Zuri) | Kenji's workshop goes up; the castle; the mail notice; Kenji fixes the bridge that night |
| 4 Orchard Hill (over the creek) | playground notice (opinion, Jo), windmill paragraph (paragraph, Kenji), lost-goat poster (describing words, Jo's goat Pepper) | the playground, the windmill pumps, Pepper comes home |
| 5 Harbor Town | bedtime story (story, Zuri), shell label (describing words, Mele), lighthouse history (paragraph, Nana Ife) | the shell shelf, the lighthouse plaque |
| 6 The Story Festival | festival program (steps, Gully), festival notice (opinion, Jo), the festival story (story, Nana Ife) | lanterns, bunting and fireworks; each neighbor reads their favorite piece aloud, then the child's festival story |

The island grows in four stages (Little Dock, Seaside Village from day 3, Harbor Town from day 5, Story Festival). Sea glass (3, 5 or 8 for Works, Better, Best) buys decorations at Gully's shop. The Writing Journal keeps every delivered piece. After the festival the island stays open to explore and decorate.

Writing kinds and their checks (`writing.ts`): sentences (who, does, agreement, end mark, where and when), steps (order, time words), letters (greeting, message that fits the reader, closing, commas, a detail or question for Best; `signer` for a letter written for a neighbor), joining ideas (and, but, so, because that fit the meaning; a comma before and, but, so), paragraphs (topic, details on topic, closing), opinions (an opinion, reasons, an example, a closing), describing words (exact, strong words in a template), stories (character, setting, problem, beginning, middle, dialogue, an ending that solves the problem; strips name the picked character). `solve.ts` finds the best answer by trying the choices; the tests use it to prove every job reaches Best at every level.

Code: `games-src/adventures/src/games/story-island/` (`requests.ts` the 18 jobs, `writing.ts` rules, `content.ts` cast and words, `desk.ts` the Writing Desk, `island.ts` ground, `models.ts`, `scene.ts`, `play.ts` the game, `panels.ts` cards, `progress.ts` save `storyIsland.save` v2 (a v1 test-area save is carried forward), `solve.ts`, `grownups.ts`, `main.ts`, `music.ts`, `si.css`). Game page `games-src/adventures/story-island/index.html`, built to `public/games/play/story-island/`. Listed in `lib/content/games.ts` with a drawn placeholder card picture (no browser here to screenshot it; run `npm run thumbnails -- --only story-island` later).

Tests: `tests/si.test.ts` (every rule, every job at every level, the island's routes with and without the bridge, a six-day playthrough by the rules at all three levels, saves and save files), `tests/si-desk.test.ts` (the desk played with clicks: blocks, steps, letters, joining, story cards) and `tests/si-play.test.ts` (the real game screen in a pretend browser with the 3D renderer stubbed out: a bot plays all six days and the festival from the goal line, the shop, the journal and the move-in card). Not yet tested in a real browser: the look, touch controls and speed on phones. That is the team QA.

Test pages: `cd games-src/adventures && npx vite`, then `/lookdev/island/` (`#play`, `#play-new`, `#day-2` to `#day-6` to jump ahead, `#desk-<job id>` for any job's desk, `#cast`; `-l1`/`-l3` for levels, `-low` for low detail), or the real game at `/story-island/`.

## The Welcome Dock test area (built first, now day 1)

Day 1 on the island: move in (name, look, island name, challenge level), then three requests:

1. **Dock sign** for Gully (Sign Shop): one sentence from word blocks. Rules: a who and a does that agree, an end mark at the end, details after the verb; Better with where or when, Best with both.
2. **Recipe card** for Tomas (Recipe Cards): steps in order (each step lists the steps that must come before it), then time words; Better with time words in the right places, Best with no middle word repeated.
3. **Thank-you note** to Nana Ife (Letters): greeting, up to two message sentences, closing, the player's name. Problems for a greeting or closing that doesn't fit Nana, an off-topic sentence, or no thank you. Better with the letter commas, Best with a detail too.

Delivering changes the island: the sign shows the child's own sentence, the bakery's shutter opens with smoke from the chimney and the card on the wall, the note is pinned by Nana's door. Then the evening Story Circle at the campfire (evening light, the lighthouse lamp turns), where Nana retells the day.

Code: `games-src/adventures/src/games/story-island/` (`writing.ts` rules, `content.ts` all words, `desk.ts` the Writing Desk, `island.ts` ground, `models.ts`, `scene.ts`, `play.ts`, `panels.ts`, `progress.ts` save `storyIsland.save`, `music.ts`, `si.css`). Walking uses `src/kit/explore/` (follow camera, thumb stick, walker), copied byte for byte from the Lost City Quest draft PR so the two merge cleanly. Tests: `tests/si.test.ts` (rules, island routes, save) and `tests/si-desk.test.ts` (the desk played with clicks).

Open it: `cd games-src/adventures && npx vite`, then `/lookdev/island/` (`#play`, `#play-new`, `#play-recipe`, `#play-note`, `#play-circle`, `#desk-sign`, `#desk-recipe`, `#desk-note`, `#cast`; add `-l1` or `-l3` on the desk pages for the other levels). The lookdev pages are dev only and are not built into the site.

## Next

Team QA in a real browser (the owner turns on the flag or uses the tester pass). Then a real card picture, a title check against other apps (draft names), and deleting the `flag` line to publish.
