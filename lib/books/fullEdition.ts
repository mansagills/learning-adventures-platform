/**
 * The whole book, for the local full-book preview only.
 *
 * The full text and pictures are private: they are not in the repo, not in
 * /public and never in the browser bundle. `npx tsx
 * scripts/books/convert-kotobee.ts <slug> <source> --full` writes them to
 * private-books/<slug>/ (ignored by git), and this file reads them on the
 * server when both of these are true:
 * - the site runs with `npm run dev` (never in a built site, so never on
 *   Vercel or the live site), and
 * - READER_FULL_BOOKS_DIR names the folder (`npm run dev:full-book` sets it
 *   to private-books).
 * Otherwise every function here acts as if no full book exists, and the
 * reader shows the free sample. Query strings, bookmarks and browser
 * settings can't change that.
 *
 * If a book is ever sold on the site, this is the place for the server-side
 * check of who may read it (for the text and the pictures).
 *
 * Server only.
 */

import 'server-only';
import { readFile } from 'fs/promises';
import { join, resolve } from 'path';
import type { Edition } from './types';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PICTURE = /^(cover|p\d{2})\.jpg$/;

/** Is the local full-book preview switched on for this server? */
export function fullBooksEnabled(): boolean {
  return (
    process.env.NODE_ENV === 'development' &&
    Boolean(process.env.READER_FULL_BOOKS_DIR)
  );
}

function bookFolder(slug: string): string {
  // The folder comes only from the setting, with no fixed path in the code,
  // so the build's file tracer can't follow it: otherwise it copies the
  // private books (and the rest of the repo) into the built site.
  return resolve(process.env.READER_FULL_BOOKS_DIR ?? '', slug);
}

/** The full edition of a book, or undefined when it isn't available here. */
export async function getFullEdition(
  slug: string
): Promise<Edition | undefined> {
  if (!fullBooksEnabled() || !SLUG.test(slug)) return undefined;
  try {
    const text = await readFile(join(bookFolder(slug), 'edition.json'), 'utf8');
    const edition = JSON.parse(text) as Edition;
    if (edition.slug !== slug || edition.mode !== 'full') return undefined;
    return edition;
  } catch {
    return undefined;
  }
}

/** One picture of the full book, or null when it isn't available here. */
export async function readFullPicture(
  slug: string,
  file: string
): Promise<Buffer | null> {
  if (!fullBooksEnabled() || !SLUG.test(slug) || !PICTURE.test(file)) {
    return null;
  }
  try {
    return await readFile(join(bookFolder(slug), file));
  } catch {
    return null;
  }
}
