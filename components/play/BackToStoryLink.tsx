'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import UiIcon from '@/components/icons/UiIcon';

/** The query the reader adds when a page links to a game: ?from=<book slug> */
export const FROM_BOOK_PARAM = 'from';

/**
 * "Back to the story" on a game's page, shown only when the child came
 * from that book's reader (the reader's game links add ?from=<book slug>).
 * The address always comes from the catalog's book, never from the query,
 * and the reader reopens on the page the child left from (?resume=1).
 */
export default function BackToStoryLink({
  bookSlug,
  bookTitle,
}: {
  bookSlug: string;
  bookTitle: string;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const from = new URLSearchParams(window.location.search).get(
      FROM_BOOK_PARAM
    );
    setShow(from === bookSlug);
  }, [bookSlug]);

  if (!show) return null;
  return (
    <Link
      href={`/books/${bookSlug}/read?resume=1`}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-pg-border bg-pg-yellow px-5 py-2 font-bold text-ink-900 shadow-pop transition hover:-translate-y-0.5 hover:shadow-pop-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40"
    >
      <UiIcon name="arrow-left" size={18} />
      Back to {bookTitle}
    </Link>
  );
}
