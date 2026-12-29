# Time Thief Mystery (History): plan and test slice

**Status: COMPLETED ✅ behind its flag (2026-12-29).** The plan was approved on 2026-12-26 (the owner: "Build the Harlem slice", with Claude's picks on all eight choices). On 2026-12-29 the owner said to build the full game with automated tests only (no manual play-testing), and to merge it behind the Vercel Flag `game-time-thief-mystery` when done, for the owner's team to QA. Case 1 (both halves) is built and merged in PR #298, still hidden until the flag is on.

The full plan, with its sources, is the Claude Doc "Time Thief Mystery: game plan" (https://claude.ai/artifact/AYKJGNbd3c8z9svXCaYXQG). This file keeps the parts the code depends on.

## The game

A 3D History detective game for grades 3 to 5, in the low-poly Three.js style of Kingdom Builders: Africa and Rock Cycle Racing. It borrows the feel of hidden-impostor games, but is single player and gentle. Kids walk a real town from the past, talk with the people there, save the facts they hear, and check them against written sources with the Truth Lens (matches, does not match, or "this source doesn't say"). One visitor is **Glint**, a rift magpie who swaps one true fact for a shiny fake one. Kids solve the case at the **Town Huddle** by naming the changed fact, the source that proves it, and who said it. Nobody is called a liar; they challenge a fact. There is no game over.

The detectives are three of the Maplewood kids: Zay (the one you walk as, "Don't guess. Read the clues."), Luna (the Truth Lens) and Ayaan (the Case Book), with Professor Moon giving hints and explanations through the Rift Suit badges. Glint the magpie stays. The cast is still being settled, so every name, look and line of the detectives and their guide lives in one file, `src/games/time-thief-mystery/cast.ts`; to swap a character, change their entry there.

**Cast change (2026-12-27):** after playing the Harlem slice, the owner kept the gameplay and asked to take out the Rift Crew kids and S.P.A.R.K., since the series cast is changing. Claude's pick, three Maplewood kids and Professor Moon, is in the slice now.

**Owner's choices (2026-12-26, all option a):** Harlem in February 1926 for case 1; grades 3 to 5; Glint the magpie as the thief (the Rift Crew canon has no villains); the series kids as the detectives (the Rift Crew at first, the Maplewood kids since 2026-12-27); real people only through what they really made (books, posters, letters), never as speaking characters; the 1926 name "Negro History Week" on posters and in 1926 talk, with a line about today's name; no time pressure at level 1 and gentle poster swaps from level 2; the title Time Thief Mystery.

## Case 1: Harlem, February 1926

Lenox Avenue near 135th Street, Monday, February 8, 1926, the second day of the first Negro History Week (February 7 to 13, 1926). The main changed fact is "Dr. Woodson picked February because it's the shortest month." The truth: he picked it because it holds Lincoln's (February 12) and Douglass's (February 14) birthdays, which communities already celebrated. Replays pick one of three other changed facts (Douglass's day, the author of *The Weary Blues*, the year the library's division opened), each with Glint as a different visitor.

Facts checked against: NMAAHC, ASALH ("The Origins of Black History Month"), Marshall University's Negro History Week timeline (the dates), History.com (Douglass's birthday, the 1976 change), UChicago News (the Association, Chicago, 1915), NYPL (the 135th Street branch's Division of Negro Literature, History and Prints, 1925; the May 7, 1925 flyer), Poets.org and the Lehigh anthology (*The Weary Blues*, Knopf, 1926; first copies in mid-January 1926). The letter, poster, calendar and flyer are remade for the game and labeled that way on the grown-ups page.

## The test slice (built 2026-12-26)

One block of the street in the snow: the School Hall, Whitfield's barbershop, the bookshop, the 135th Street library and a newsstand. Five people (Mrs. Banks, Mr. Whitfield, Mr. Ortiz, and two visitors, Miss Pearl Avery and Mr. Silas Pell; the plan said four, a second visitor makes "who is Glint" a real question), eight true facts and four changed ones, five sources (the Association's letter and poster on the School Hall board, the barbershop calendar, the library flyer, *The Weary Blues* title page). The campus opening, the Case Book (facts with their lens results, sources, people), the Truth Lens with all three results, hints from Professor Moon, Mr. Whitfield's sighting (a clue, never proof), the Town Huddle with kind wrong paths, Glint's reveal, three stars (solved, first try, double-checked), the true-story page, replays with a new changed fact, saving and the grown-ups page.

**Code:** `games-src/adventures/src/games/time-thief-mystery/` (`case.ts` the rules, pure functions; `content.ts` the case; `models.ts` the low-poly models; `scene.ts` the street, walking and the follow camera; `game.ts` the screens; `save.ts`; `guide.ts` the grown-ups page; `music.ts`; `ttm.css`). Entry `games-src/adventures/time-thief-mystery/index.html`, built to `public/games/play/time-thief-mystery/`. Unit tests in `games-src/adventures/tests/ttm.test.ts`. Listed in `lib/content/games.ts` behind `flag: 'game-time-thief-mystery'` with a placeholder card picture.

**Controls:** WASD or arrows walk (relative to the camera), Q and E or a drag turn the camera, a tap or click walks there, a tap on a person, paper or job item walks there and talks, reads or picks it up, Space does the same for what is in reach, B the Case Book, K the people page (listen back), M the map, H the Town Huddle, ? a hint, O settings.

## The full case (built 2026-12-29)

**Half 1:** the whole street with all seven people: Ruby Holt (12, sells papers at the newsstand) and a third visitor, Mrs. June Tate (red coat, by the new bakery), join the five from the slice. Helper jobs: Mr. Ortiz's three library books in the snow, Ruby's newspaper for Mr. Whitfield, Mrs. Banks's class programs at the newsstand; each earns a tip that points to a good source. The Case Book gets a Map tab (everyone met, every paper read, where you are) and Glint's nest (every true fact won back). Detective ranks (Rift Rookie, Fact Finder, Source Sleuth, Time Detective), the trip back to campus after the reveal, a level picker, and saving format 2 (older saves are upgraded).

**Half 2:** levels 2 and 3, Glint's swaps, the rumor note, the true-story pages in full, and the grown-ups page.

| Level | People | Papers | What's new |
| --- | --- | --- | --- |
| 1: First clues | Banks, Whitfield, Ruby, Pearl, Silas | letter, poster, calendar | Papers glow when a saved fact can be checked there. Changed facts: the shortest month (first play), Douglass's day. |
| 2: The whole street (late afternoon) | all seven | all five | A true fact no paper talks about (Schomburg was born in Puerto Rico), so gray is not proof. Glint swaps a line on a paper (first after 75 seconds of play, then every 120, at most 2); kids fix it with a saved fact the paper should agree with. Swaps never touch the paper that proves the changed fact. All five changed facts (the new one: when the Association started). |
| 3: The rumor (evening) | all seven | all five plus an unsigned note on the barbershop wall | The note repeats Glint's changed fact; its tag says nobody knows who wrote it, and the Huddle refuses it as proof. The other two visitors repeat the rumor and say who told them. |

Each level opens after the one before is solved, and can be replayed with a new changed fact. After the reveal comes the trip home, the end card (stars, rank, the true fact, questions) and six true-story pages (Woodson; the first week; why February; Harlem in 1926 with the library, Schomburg and *The Weary Blues*; from a week to a month in 1976; how a history detective works).

**Code:** levels, the rumor note and swaps are rules in `case.ts` (`LevelDef`, `check` with the setup for the rumor note, `swappable`, `canFix`, `linesOf`, `glowing`, `rankFor`); the case, jobs and true-story pages in `content.ts`; the street's per-level people, papers, lighting, glow and shimmer in `scene.ts` (`setLevel`, `setGlow`, `setShimmer`, `setItems`). **Tests:** `tests/ttm.test.ts` (rules: every setup at every level solvable, the rumor note, swaps, saves) and `tests/ttm-play.test.ts`, which plays all three levels start to finish in jsdom with the 3D renderer stubbed out. `scripts/e2e-time-thief-mystery.mjs` plays level 1 in a real browser where one is available; it has not been run yet (no browser in Claude's workspace). The card picture is still a placeholder (`npm run thumbnails -- --only time-thief-mystery`).

**Next:** the owner's team QA, then the owner turns the flag on. Cases 2 and 3 (Philadelphia 1876, Baghdad around 830) are ideas only and need their own plan and OK.
