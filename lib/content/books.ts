/**
 * Master switch for the Books section. While false there are no books to
 * show yet, so /books returns a 404 and every link, sitemap entry and homepage
 * block for books is hidden. Set to true once real books are ready.
 */
export const BOOKS_LIVE = false;

/**
 * Interactive ebooks: children's books that go with the games.
 *
 * On the site these are always called "interactive ebooks". The ebook
 * platform itself is never named to visitors; we only link to it via
 * `ebookUrl`. Buying and reading happen there, behind its own sign-in.
 *
 * These are the first two Rift Crew books (cast and story rules in
 * docs/lore/). They stay 'coming-soon' until each one is published: then set
 * `status: 'available'`, `ebookUrl` and a portrait `coverImage` (the cover is
 * shown at 3:4, so the wide book art would be cropped).
 *
 * A book can also open in the Learning Adventures Reader (/books/<slug>/read)
 * when it has an edition in lib/books/editions/. The Plant Doctor does: its
 * synopsis, subject and ages follow the illustrated 16-page edition.
 */

import type { SubjectId } from './subjects';

export interface Book {
  slug: string;
  title: string;
  series: string;
  subject: SubjectId;
  /** e.g. "Ages 5–8" */
  ageRange: string;
  /** One-line hook for cards */
  hook: string;
  synopsis: string;
  /** Cover image in /public. Placeholder art is shown when missing. */
  coverImage?: string;
  /** Free preview pages (images in /public), in reading order */
  samplePages: string[];
  /** Where parents buy/read the interactive ebook. Falls back to the store link. */
  ebookUrl?: string;
  status: 'coming-soon' | 'available';
  /** Games that continue the story; slugs from lib/content/games.ts */
  companionGameSlugs: string[];
  characters: string[];
}

export const books: Book[] = [
  {
    slug: 'the-plant-doctor',
    title: 'The Plant Doctor',
    series: 'The Rift Crew',
    subject: 'science',
    ageRange: 'Ages 5–8',
    hook: 'The greenhouse beans are drooping, and a rift opens to 1870s Missouri.',
    synopsis:
      "Every bean plant in the Academy greenhouse is drooping, and a thin gold rift has opened by the potting bench. Professor Moon sends Imani, Leo and Priya through the Rift Gate with S.P.A.R.K. to Missouri around 1872, where they meet a quiet boy named George Washington Carver. He teaches them the one rule that saves the beans back home: wait, look first.",
    samplePages: [
      '/books/the-plant-doctor/sample-1.jpg',
      '/books/the-plant-doctor/sample-2.jpg',
      '/books/the-plant-doctor/sample-3.jpg',
    ],
    status: 'coming-soon',
    companionGameSlugs: ['seeds-of-genius'],
    characters: [
      'Imani Hart',
      'Leo Navarro',
      'Priya Mehta',
      'S.P.A.R.K.',
      'Professor Grace Moon',
      'George Washington Carver',
    ],
  },
  {
    slug: 'tracks-in-time',
    title: 'Tracks in Time',
    series: 'The Rift Crew',
    subject: 'science',
    ageRange: 'Ages 7–10',
    hook: 'Strange footprints cross the nature trail. The rift behind them leads 70 million years back.',
    synopsis:
      "After a rainy Sunday, a line of strange prints crosses the Academy's nature trail, and everyone has a wild guess. Ayasha, Kenji and Tobi follow a two-ended rift with Dot: first to a river valley 70 million years ago, where they watch dinosaurs make the tracks, then to the same valley today, where Dr. Mateo Ruiz shows them the prints turned to stone. Don't guess. Read the clues.",
    samplePages: [
      '/books/tracks-in-time/sample-1.jpg',
      '/books/tracks-in-time/sample-2.jpg',
      '/books/tracks-in-time/sample-3.jpg',
    ],
    status: 'coming-soon',
    companionGameSlugs: ['fossil-dig-adventure'],
    characters: [
      'Ayasha Begay',
      'Kenji Watanabe',
      'Tobi Adeyemi',
      'Dot',
      'Professor Grace Moon',
      'Dr. Mateo Ruiz',
    ],
  },
];

export function getBook(slug: string): Book | undefined {
  return books.find((book) => book.slug === slug);
}

export function getBooksBySubject(subject: SubjectId): Book[] {
  if (!BOOKS_LIVE) return [];
  return books.filter((book) => book.subject === subject);
}

/** Books whose story connects to the given game. */
export function getBooksForGame(gameSlug: string): Book[] {
  if (!BOOKS_LIVE) return [];
  return books.filter((book) => book.companionGameSlugs.includes(gameSlug));
}
