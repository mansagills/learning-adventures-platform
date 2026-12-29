/**
 * Who may open the reader and the hidden Books pages while they are still
 * a preview.
 *
 * The Books section is off on the live site (BOOKS_LIVE in
 * lib/content/books.ts) and the reader's free sample is not cleared for
 * publication yet (READER_SAMPLE_PUBLIC below). Until then they open only:
 * - in local development (`npm run dev`);
 * - on Vercel preview deployments (every pull request gets one), which sit
 *   behind the Vercel sign-in, so only the team can open them;
 * - for a browser with the tester pass (/tester-pass?key=<GAME_TESTER_KEY>);
 * - when the Vercel Flag `book-reader` is on for that environment.
 * Anything that goes wrong counts as "no".
 *
 * Server only.
 */

import { hasTesterPass, isFlagOn } from '@/lib/gameFlags';
import { BOOKS_LIVE } from '@/lib/content/books';

export const BOOK_READER_FLAG = 'book-reader';

/**
 * Set to true once the free sample (the cover and pages 1 to 3) is cleared
 * for the live site. Together with BOOKS_LIVE it opens the reader to
 * everyone.
 */
export const READER_SAMPLE_PUBLIC = false;

export async function mayPreviewBooks(): Promise<boolean> {
  if (process.env.NODE_ENV === 'development') return true;
  if (process.env.VERCEL_ENV === 'preview') return true;
  // Reading the cookie makes the page render per request, which is what
  // lets a tester see it. Don't catch errors here: Next.js uses one to
  // switch a page from pre-built to per-request.
  if (await hasTesterPass()) return true;
  return isFlagOn(BOOK_READER_FLAG);
}

/** May this request see the Books pages (the shelf and book pages)? */
export async function booksAreOpen(): Promise<boolean> {
  return BOOKS_LIVE || mayPreviewBooks();
}

/** May this request open the reader? */
export async function readerIsOpen(): Promise<boolean> {
  if (BOOKS_LIVE && READER_SAMPLE_PUBLIC) return true;
  return mayPreviewBooks();
}
