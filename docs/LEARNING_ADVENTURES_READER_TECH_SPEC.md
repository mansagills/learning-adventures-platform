# Learning Adventures Reader — technical specification

Proposed pilot • 27 December 2026 • Next.js public site • Ages 5–8

## Start here in Claude Code

> Implement milestone 1 of this spec in learning-adventures-platform. Read CLAUDE.md, AGENTS.md and docs/V1_WEBSITE_REBUILD_PLAN.md first. Follow the repo’s feature branch workflow and record this as a Books UX change. Check the working tree and preserve local book materials. Use the illustrated HTML edition. Show the actual cover and first three pages on phone and desktop, report test results and identify anything still blocking the complete local edition. Keep the full manuscript private.

The pilot answers one question. Can a child open *The Plant Doctor*, follow the story at their own pace, find a clue in the picture, leave and resume, then play *Seeds of Genius*?

Build the reader inside the existing site. A direct reading URL and a focused layout give it its own identity while the bookshelf, game catalog, design system and deployment stay shared. Keep Kotobee available for existing sales and distribution. The pilot requires no new account, backend, checkout or hosting project. A public full edition is a separate publishing decision.

## What to carry over from Read Aetherversity

The reference checkout is in the sibling Divine Masquerade workspace under `apps/divine-masquerade-reader/src/`. These are design references. The Learning Adventures build must run independently.

| Reference | Learning Adventures behavior |
| --- | --- |
| `components/Reader.tsx` and `JumpTo.tsx` | Begin, Continue, Previous, page picker, Next, exit and an explicit finish action. Display the whole illustrated page with live story text. |
| `components/PanelStage.tsx` | One deliberate gesture advances one page. A paper edge rolls over the stationary next page. Keep illustrations still so children can study clues. |
| `lib/progress.ts` and `preferences.ts` | Save a stable page ID on this device. Restore larger text and reduced motion across books. |
| `lib/manifestChecks.ts` and `loadEpisode.ts` | Validate a book before release. Keep title-specific content outside the reader components. |

Use Learning Adventures’ bolt, SiteIcon, display type, ink text, warm paper and existing coral and yellow accents. Let the illustration occupy the largest area. Use S.P.A.R.K. for authored feedback. Keep future narration optional. Add sound controls only when matching recordings exist.

## Entry points and publication

- Keep `app/books/page.tsx` as the shelf. Add *The Plant Doctor* to `lib/content/books.ts` with slug `the-plant-doctor`, science, ages 5–8, Rift Crew, companionGameSlugs including `seeds-of-genius`. Derive the synopsis from the illustrated edition. Update shelf copy that currently describes every book as a Jaylen story.
- In `app/books/[slug]/page.tsx`, show **Read a free sample** or **Continue sample** for a registered reader edition. Keep SamplePageViewer for legacy books and GetEbookButton governed by existing availability and store settings. Keep the public term “interactive ebook” and vendor names out of customer copy. Sale status and readable pages are independent.
- Add `app/books/[slug]/read/page.tsx` as a server page. Resolve the catalog slug and allowed edition, then pass serializable content to a client BookReader. Return 404 for unknown or unsupported slugs. Use one URL per book. Page turns update state without filling browser history. Exit returns to the book detail page. Keep the existing site header out of the reading area and avoid nested main landmarks.
- **Proposed public sample** is cover plus story pages 1–3, ending on the gold rift. Label the counter “Sample · 3 of 3”. Finish sample opens a panel with Read again, Back to books and the existing store action when available. Keep the pilot local until the sample is cleared for publication.
- **Full local preview** includes cover, pages 1–16 and More to explore. Use a development-only server loader with an explicit local opt-in and a separate private asset path. Keep the full source outside public and the client import graph. In production, generate only the approved sample data and images from an explicit allowlist. Query strings, bookmarks and browser settings cannot unlock more pages. Check the built site, static assets and route responses. If the title later becomes paid on-site, require server-side access checks for both content and media.

## Content source and contract

The complete source observed locally is `storybook-output/plant-doctor-kotobee/`. It was untracked at handoff. Use this checkout for conversion. A fresh clone may lack it. Keep originals intact and commit only release-approved outputs. The older `plant-doctor-manuscript.md` has 14 pages and a different opening. The illustrated HTML has 16. Use its text, order, punctuation, image files and alt descriptions together.

Read `00-cover.html`, numbered story files `01-page-01.html` through `16-page-16.html`, then `17-back-matter.html`. Skip the combined preview. Extract .page-text as decoded text and figure images with alt text. Preserve the subtitle “A Rift Crew Adventure”. Treat .kotobee-app-slot as editorial directions and map reviewed activities explicitly. Never render source HTML or instructions to children. The referenced kotobee-plan.md was absent. The slots contain the two pilot prompts.

Suggested modules under `lib/books/` are types, edition registry, validation and progress. Put BookReader, PageTurn, PagePicker and activity components in `components/books/reader/`. Use the existing Book record for title, age, subject and game metadata. Keep the following contract independent of presentation.

```ts
type Picture = { src: string; alt: string; width: number; height: number }
type Activity =
  | { kind: 'find'; prompt: string; target: [number, number, number, number]
      options: string[]; correct: number; success: string; retry: string }
  | { kind: 'choice'; prompt: string; options: string[]; correct: number
      success: string; retry: string }

type ReaderPage =
  | { kind: 'cover'; id: string; picture: Picture; subtitle: string }
  | { kind: 'story'; id: string; number: number; picture: Picture
      paragraphs: string[]; activity?: Activity; gameSlug?: string }
  | { kind: 'explore'; id: string; gameSlug: string }

type Edition = {
  slug: string
  mode: 'sample' | 'full'
  revision: string
  pages: ReaderPage[]
}
```

Use stable IDs like cover, p03 and explore. Validate unique IDs, one initial cover, contiguous story numbering, nonempty paragraphs, valid image paths and dimensions, meaningful alt text, valid game lookups and in-range zero-based answers. For find activities, target is [left, top, width, height] in fractions of the displayed image, wholly inside its bounds. Reject invalid content at build or test time with slug and page ID. A second title should require only a catalog entry, edition and assets.

## Reading behavior

1. Open on the cover with Begin. A valid saved position offers Continue and Start over. Start over resets only this edition. Cover and back matter have names and sit outside story numbering.
2. Portrait phones show the full 16:9 picture above text. Wide screens may place picture left and text right as one logical page. Preserve the image aspect ratio and allow vertical scrolling, especially with enlarged text. Use at least 20px story type, 1.5 line spacing and 44px controls. Keep the last line reachable above navigation and device safe areas.
3. Previous, Next, Left/Right keys and horizontal swipes use one bounded navigation function. Require a horizontal gesture of at least 48 CSS pixels and 1.5 times the vertical distance. Ignore gestures starting on activities or controls, multitouch, key repeats and modified keys. Preserve scrolling and browser zoom. A canceled gesture leaves the page in place.
4. Animate the outgoing sheet around its binding for about 300 ms with a moving edge shadow. Reverse for Previous. Disable duplicate input during a turn, clean up on cancellation and provide a timeout fallback. Commit exactly once. Skip animation for jumps and when system or user reduced motion is on. Keep one accessible page throughout.
5. The page counter opens a labeled picker with only available pages. Restore focus on dismissal. Escape closes the topmost overlay before exiting the reader. On turn, reset page scroll and announce the page once. Keep focus predictable for repeated keyboard navigation. Show text if art fails, with Retry and an accessible alternative for image activities. Load current art first and preload just the next picture.
6. Store {pageId, revision, finished} under `la:reader:v1:<slug>:<mode>` after a committed turn. Read after hydration before any initial write. Match stable IDs across revisions and default to cover for missing IDs or malformed records. Persist preferences separately. If storage fails, continue in memory with a brief save notice. Keep responses in session memory only. Finish sets finished and offers Read again. Exiting early keeps the last page.

## Pilot learning moments

| Place | Child experience | Implementation |
| --- | --- | --- |
| Page 3 | “Something strange is in the greenhouse. Tap it!” | Measure the gold rift on the actual JPEG. Map taps relative to the rendered picture, excluding margins. Provide an equivalent named choice list usable by touch, keyboard and screen reader. Use the source success line. Use neutral retry copy when a tap misses the plant and rift. |
| Page 10 | “Why didn’t the plant need more water?” | Render the three source choices as buttons. The wet soil is correct. Use George’s success and retry lines from the HTML. |
| Page 16 and More to explore | Play Seeds of Genius, finish or read again | Resolve getGame('seeds-of-genius') from lib/content/games.ts. Link to /games/seeds-of-genius through the platform player. Save position before leaving. Allow return to the story. |

Activities are optional. Feedback is spoken through a polite live region and visible in text. Allow retries with no score or penalty. Keep navigation available. Defer page 2 matching, page 11 multiple clues, page 12 dragging, page 15 shade hotspot, ordering, glossary and author Q&A. Back matter can show the companion game until those materials are ready.

## Delivery and verification

1. **Playable sample.** Catalog integration, detail action, cover, three real pages, page turns, picker, progress, preferences, page 3 activity and sample ending. Verify a legacy book still opens its existing preview. Capture phone and desktop screenshots of page 3 and a short recording of a turn.
2. **Complete local book.** Load all 16 illustrated pages, page 10 activity, game handoff and back matter. Compare every page against the numbered HTML. Check return from the game and ensure full progress never changes the sample bookmark.
3. **Publication check.** Confirm the approved public page range and store destination. Test a clean production build with private files absent. Check direct requests for page 4 and page 16 assets fail, and search shipped HTML, JS and route data for a distinctive sentence from page 10. Keep full text and artwork out of the public build.

For each implementation milestone run `npx tsc --noEmit`, `npm run lint`, `npm test -- --run` and `npm run build`. Use Vitest for edition validation, navigation boundaries, interrupted turns, malformed bookmarks, blocked storage, gesture arbitration and hotspot coordinates after resizing. Report unrelated baseline failures separately.

Manually walk through 320px and 390px phones, landscape tablet and desktop with keyboard, touch, reduced motion, 200% zoom and a screen reader. Verify the rift remains tappable after rotation, vertical scrolling never turns a page, a double tap advances once, and the longest paragraph stays readable. Reopen after a refresh. Test a missing image and a missing game. The child must still be able to finish and return to the bookshelf.
