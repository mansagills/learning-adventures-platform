'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { ReaderPage } from '@/lib/books/types';
import SiteIcon from '@/components/icons/SiteIcon';
import ReaderDialog from './ReaderDialog';

interface PagePickerProps {
  pages: ReaderPage[];
  current: number;
  /** The name of each page, e.g. "Cover" or "Page 2" */
  labelFor: (page: ReaderPage) => string;
  onPick: (index: number) => void;
  onClose: () => void;
}

/** Jump to any page of this edition (only the pages it has). */
export default function PagePicker({
  pages,
  current,
  labelFor,
  onPick,
  onClose,
}: PagePickerProps) {
  return (
    <ReaderDialog title="Go to a page" onClose={onClose} variant="sheet">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {pages.map((page, index) => {
          const isCurrent = index === current;
          const picture = page.kind === 'explore' ? null : page.picture;
          return (
            <li key={page.id}>
              <button
                type="button"
                onClick={() => onPick(index)}
                aria-current={isCurrent ? 'page' : undefined}
                {...(isCurrent ? { 'data-autofocus': '' } : {})}
                className={cn(
                  'block w-full overflow-hidden rounded-2xl border-2 border-pg-border bg-white text-left transition focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40',
                  isCurrent
                    ? 'shadow-pop-yellow ring-2 ring-pg-yellow'
                    : 'hover:-translate-y-0.5 hover:shadow-pop'
                )}
              >
                {picture ? (
                  <Image
                    src={picture.src}
                    alt=""
                    width={picture.width}
                    height={picture.height}
                    unoptimized
                    loading="lazy"
                    className="aspect-video w-full bg-[#EFE3CC] object-cover"
                  />
                ) : (
                  <span className="flex aspect-video w-full items-center justify-center bg-sunshine-50">
                    <SiteIcon name="controller" size={40} />
                  </span>
                )}
                <span className="flex min-h-11 items-center px-3 py-2 font-bold text-ink-900">
                  {labelFor(page)}
                  {isCurrent && (
                    <span className="sr-only"> (you are here)</span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </ReaderDialog>
  );
}
