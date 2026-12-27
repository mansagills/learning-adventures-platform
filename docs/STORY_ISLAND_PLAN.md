# Story Island (English, writing): plan and status

**Status: PLAN APPROVED (2026-12-27, the owner chose option a on all eight choices). Welcome Dock test area BUILT (2026-12-27) on a draft PR, waiting for the owner to play it. Not listed on the site yet.**

The full plan, with the owner's choices, is the Claude Doc "Story Island game plan" (shared with the owner). This file keeps the parts the code depends on.

## The game

A cozy, original 3D life game in the low-poly style of Kingdom Builders: Africa. Children move to a small island, take writing jobs from their neighbors (signs, recipe cards, letters, notices, stories), and every finished piece visibly changes the island. Grades 2 to 5, three levels. Slug `story-island`, Vercel Flag `game-story-island` when it is listed.

- **No typing anywhere.** Writing is built from word blocks, step strips, letter parts and story cards. The player's name and the island's name are picked from lists. So nothing needs moderating and nothing a child writes leaves the device.
- **Checking:** each piece carries hidden tags (who, does, where, when, end mark, joining word, step order, letter part, fits the reader). Plain rules in `writing.ts` check them (with unit tests), accept every right answer, and rate a piece Works, Better or Best with one idea to improve it. A piece that isn't finished gets a hint ladder: a nudge from Gully, an exact hint from Nana Ife, then the piece to fix glows.
- **Owner's choices (2026-12-27):** grades 2 to 5 with three levels; people plus Gully the pelican; a day ends when its requests are done (no clock); no typing; Works, Better, Best with revising; a small decorating shop; draft names kept (Nana Ife Adeyemi, Zuri, Gully, Tomas Reyes, Mele Tupou, Jo Okonkwo, Kenji Mori; check the title against other apps before launch); a test area first, then two halves.

## The Welcome Dock test area (built)

Day 1 on the island: move in (name, look, island name, challenge level), then three requests:

1. **Dock sign** for Gully (Sign Shop): one sentence from word blocks. Rules: a who and a does that agree, an end mark at the end, details after the verb; Better with where or when, Best with both.
2. **Recipe card** for Tomas (Recipe Cards): steps in order (each step lists the steps that must come before it), then time words; Better with time words in the right places, Best with no middle word repeated.
3. **Thank-you note** to Nana Ife (Letters): greeting, up to two message sentences, closing, the player's name. Problems for a greeting or closing that doesn't fit Nana, an off-topic sentence, or no thank you. Better with the letter commas, Best with a detail too.

Delivering changes the island: the sign shows the child's own sentence, the bakery's shutter opens with smoke from the chimney and the card on the wall, the note is pinned by Nana's door. Then the evening Story Circle at the campfire (evening light, the lighthouse lamp turns), where Nana retells the day.

Code: `games-src/adventures/src/games/story-island/` (`writing.ts` rules, `content.ts` all words, `desk.ts` the Writing Desk, `island.ts` ground, `models.ts`, `scene.ts`, `play.ts`, `panels.ts`, `progress.ts` save `storyIsland.save`, `music.ts`, `si.css`). Walking uses `src/kit/explore/` (follow camera, thumb stick, walker), copied byte for byte from the Lost City Quest draft PR so the two merge cleanly. Tests: `tests/si.test.ts` (rules, island routes, save) and `tests/si-desk.test.ts` (the desk played with clicks).

Open it: `cd games-src/adventures && npx vite`, then `/lookdev/island/` (`#play`, `#play-new`, `#play-recipe`, `#play-note`, `#play-circle`, `#desk-sign`, `#desk-recipe`, `#desk-note`, `#cast`; add `-l1` or `-l3` on the desk pages for the other levels). The lookdev pages are dev only and are not built into the site.

## Next

Half 1 (on the owner's word): Welcome Dock, Bakery Lane and the Tide Pools; Sign Shop, Smooth It Out (joining sentences), Recipe Cards and Letters; Little Dock to Seaside Village; the journal, the sea glass shop and decorating; then the game page and the site listing behind its flag. Half 2: Orchard Hill, Workshop Cove and Lighthouse Point; Paragraph Pier, Notice Board, Describe It and Story Circle; Harbor Town and the Story Festival finale; the For grown-ups page.
