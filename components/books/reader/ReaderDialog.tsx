'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import UiIcon from '@/components/icons/UiIcon';

interface ReaderDialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** 'sheet' slides up from the bottom on phones; 'panel' is centered */
  variant?: 'sheet' | 'panel';
  /** Hide the close button (for panels whose buttons all close it) */
  hideClose?: boolean;
  className?: string;
}

/**
 * A small dialog over the reader (the page picker, settings, the end of
 * the sample). Focus moves into it, Tab stays inside it, and closing it
 * returns focus to where it was. The reader closes the topmost dialog on
 * Escape, before Escape can leave the book.
 */
export default function ReaderDialog({
  title,
  onClose,
  children,
  variant = 'panel',
  hideClose = false,
  className,
}: ReaderDialogProps) {
  const titleId = useId();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const returnTo = document.activeElement as HTMLElement | null;
    const box = boxRef.current;
    const first =
      box?.querySelector<HTMLElement>('[data-autofocus]') ??
      box?.querySelector<HTMLElement>('button, a[href], [tabindex="0"]');
    first?.focus();
    return () => {
      if (returnTo && document.contains(returnTo)) returnTo.focus();
    };
  }, []);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'Tab') return;
    const box = boxRef.current;
    if (!box) return;
    const items = Array.from(
      box.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex="0"]'
      )
    );
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex justify-center bg-ink-900/45 p-3 backdrop-blur-[2px]',
        variant === 'sheet' ? 'items-end sm:items-center' : 'items-center'
      )}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        className={cn(
          'reader-dialog relative max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-3xl border-2 border-pg-border bg-[#FFFCF5] p-5 shadow-pop sm:p-6',
          className
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id={titleId}
            className="font-display text-2xl font-extrabold text-ink-900"
          >
            {title}
          </h2>
          {!hideClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-pg-border bg-white hover:bg-pg-yellow focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40"
            >
              <UiIcon name="close" size={20} />
            </button>
          )}
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}
