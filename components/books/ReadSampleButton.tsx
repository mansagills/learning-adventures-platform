'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import {
  bookmarkKey,
  browserStorage,
  createSafeStore,
  parseBookmark,
} from '@/lib/books/progress';
import SiteIcon from '@/components/icons/SiteIcon';

interface ReadSampleButtonProps {
  slug: string;
  /** 'full' only in the local full-book preview */
  mode?: 'sample' | 'full';
  /** Page ids of the sample, to check that a saved place still exists */
  pageIds: string[];
  className?: string;
}

/**
 * "Read a free sample" on a book's page, or "Continue sample" when this
 * device has a saved place in it ("Read the book" and "Continue reading" in
 * the local full-book preview, which keeps its own saved place). The saved place is read after the page
 * loads, so the first paint always says "Read a free sample".
 */
export default function ReadSampleButton({
  slug,
  mode = 'sample',
  pageIds,
  className,
}: ReadSampleButtonProps) {
  const [resume, setResume] = useState(false);

  useEffect(() => {
    const store = createSafeStore(browserStorage());
    const bookmark = parseBookmark(store.get(bookmarkKey(slug, mode)));
    setResume(
      Boolean(
        bookmark &&
          bookmark.pageId !== pageIds[0] &&
          pageIds.includes(bookmark.pageId)
      )
    );
  }, [slug, mode, pageIds]);

  return (
    <Link
      href={`/books/${slug}/read`}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full border-2 border-pg-border bg-pg-yellow px-7 py-3.5 text-lg font-bold text-ink-900 shadow-pop transition-all duration-200 ease-bounce hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40',
        className
      )}
    >
      <SiteIcon name="open-book" size={30} />
      {mode === 'full'
        ? resume
          ? 'Continue reading'
          : 'Read the book'
        : resume
          ? 'Continue sample'
          : 'Read a free sample'}
    </Link>
  );
}
