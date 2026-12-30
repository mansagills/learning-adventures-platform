import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import BookReader from '@/components/books/reader/BookReader';
import type { ReaderGameLink } from '@/components/books/reader/types';
import { getBook } from '@/lib/content/books';
import { getGame } from '@/lib/content/games';
import { siteConfig } from '@/lib/siteConfig';
import { getSampleEdition } from '@/lib/books/editions';
import { getFullEdition } from '@/lib/books/fullEdition';
import { readerIsOpen } from '@/lib/books/access';

/**
 * /books/<slug>/read: the Learning Adventures Reader, full screen (the site
 * header and footer are hidden here, see HeaderFooterWrapper).
 *
 * It looks up the book and its allowed edition on the server and hands the
 * reader plain data: the free sample, or the whole book in the local
 * full-book preview (`npm run dev:full-book`, see lib/books/fullEdition.ts). Unknown books, books without a reader edition, and
 * (while the reader is a preview) visitors without preview access get a
 * 404. One address per book: turning pages doesn't add browser history.
 */
export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: '#F6E7C8',
};

interface ReadPageProps {
  params: { slug: string };
}

export function generateMetadata({ params }: ReadPageProps): Metadata {
  const book = getBook(params.slug);
  return {
    title: book ? `Read ${book.title} | Learning Adventures` : 'Not found',
    // A preview: keep it out of search results.
    robots: { index: false, follow: false },
  };
}

export default async function ReadPage({ params }: ReadPageProps) {
  const book = getBook(params.slug);
  if (!book) notFound();
  if (!(await readerIsOpen())) notFound();
  const edition =
    (await getFullEdition(params.slug)) ?? getSampleEdition(params.slug);
  if (!edition) notFound();

  const games: Record<string, ReaderGameLink> = {};
  for (const slug of book.companionGameSlugs) {
    const game = getGame(slug);
    if (game) {
      games[slug] = {
        slug,
        title: game.title,
        // ?from= lets the game's page offer "Back to the story".
        href: `/games/${slug}?from=${book.slug}`,
        thumbnail: game.thumbnail,
      };
    }
  }
  const storeHref =
    book.status === 'available'
      ? book.ebookUrl || siteConfig.links.ebookStore || null
      : null;

  return (
    <BookReader
      edition={edition}
      title={book.title}
      exitHref={`/books/${book.slug}`}
      shelfHref="/books"
      storeHref={storeHref}
      games={games}
    />
  );
}
