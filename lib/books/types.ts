/**
 * The Learning Adventures Reader: the shape of a readable book edition.
 *
 * An edition is plain data (text, picture paths, activities). The reader
 * components never hold title-specific content, so a second book needs only
 * a catalog entry in lib/content/books.ts, an edition file in
 * lib/books/editions/ and its pictures. Recasting a book later means
 * swapping this data, not changing the reader.
 *
 * Spec: docs/LEARNING_ADVENTURES_READER_TECH_SPEC.md ("Content source and
 * contract").
 */

export interface Picture {
  /** Path in /public, e.g. /books/the-plant-doctor/read/p03.jpg */
  src: string;
  /** What the picture shows, for screen readers and when it fails to load */
  alt: string;
  /** The image file's real size in pixels (used for layout and hotspots) */
  width: number;
  height: number;
}

/** Feedback lines shared by every activity. */
interface ActivityFeedback {
  /** Shown and announced after a right answer */
  success: string;
  /** Shown and announced after a miss. Always kind, never a score. */
  retry: string;
  /** Who says the feedback, e.g. "S.P.A.R.K." or "George". */
  speaker?: string;
}

/**
 * Find something in the picture. `target` is [left, top, width, height] as
 * fractions (0 to 1) of the picture itself, so it stays right at any size.
 * `options` is the same question as a list of named choices, for children
 * who use a keyboard or a screen reader, or when the picture fails to load.
 */
export interface FindActivity extends ActivityFeedback {
  kind: 'find';
  prompt: string;
  target: [number, number, number, number];
  options: string[];
  /** Zero-based index of the right option */
  correct: number;
}

/** A question with a few answer buttons. */
export interface ChoiceActivity extends ActivityFeedback {
  kind: 'choice';
  prompt: string;
  options: string[];
  /** Zero-based index of the right option */
  correct: number;
}

export type Activity = FindActivity | ChoiceActivity;

export interface CoverPage {
  kind: 'cover';
  id: string;
  picture: Picture;
  subtitle: string;
}

export interface StoryPage {
  kind: 'story';
  id: string;
  /** Printed page number, 1 to n with no gaps */
  number: number;
  /** A heading above the text, e.g. "The true story" (most pages have none) */
  heading?: string;
  picture: Picture;
  paragraphs: string[];
  activity?: Activity;
  /** A game from lib/content/games.ts that this page links to */
  gameSlug?: string;
}

export interface ExplorePage {
  kind: 'explore';
  id: string;
  gameSlug: string;
}

export type ReaderPage = CoverPage | StoryPage | ExplorePage;

export interface Edition {
  /** The book's slug in lib/content/books.ts */
  slug: string;
  /** 'sample' is the free first pages; 'full' is the whole book */
  mode: 'sample' | 'full';
  /** Changes whenever the content changes. Bookmarks match by page id. */
  revision: string;
  pages: ReaderPage[];
}
