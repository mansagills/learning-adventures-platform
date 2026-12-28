'use client';

import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { FindActivity, Picture } from '@/lib/books/types';
import {
  containRect,
  insideTarget,
  pointOnPicture,
} from '@/lib/books/navigation';
import UiIcon from '@/components/icons/UiIcon';
import type { ActivityState } from './types';

interface PagePictureProps {
  picture: Picture;
  /** Load first (the page on screen). */
  priority?: boolean;
  /** A find-it activity on this picture (taps are checked against it). */
  find?: FindActivity;
  findState?: ActivityState;
  onFindTap?: (hit: boolean) => void;
  /** False for the copies drawn during a page turn. */
  interactive: boolean;
}

/** How far a press may move and still count as a tap, in CSS pixels. */
const TAP_SLOP = 10;

/**
 * A page's illustration, shown whole (never cropped). If it fails to load,
 * its description is shown instead with a Try again button, so the story
 * can go on. For a find-it activity, taps are mapped onto the picture
 * itself (not the space around it) and checked against the target.
 */
export default function PagePicture({
  picture,
  priority = false,
  find,
  findState,
  onFindTap,
  interactive,
}: PagePictureProps) {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [miss, setMiss] = useState<{ x: number; y: number; n: number } | null>(
    null
  );
  const boxRef = useRef<HTMLDivElement>(null);
  const pressRef = useRef<{ x: number; y: number } | null>(null);

  const tappable = interactive && Boolean(find) && !failed;
  const found = findState?.status === 'success';

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pressRef.current = { x: event.clientX, y: event.clientY };
  };

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!find || !onFindTap) return;
    const press = pressRef.current;
    pressRef.current = null;
    if (
      press &&
      Math.hypot(event.clientX - press.x, event.clientY - press.y) > TAP_SLOP
    ) {
      return; // a drag, not a tap
    }
    const img = boxRef.current?.querySelector('img');
    if (!img) return;
    const rect = containRect(
      img.getBoundingClientRect(),
      img.naturalWidth || picture.width,
      img.naturalHeight || picture.height
    );
    const point = pointOnPicture(event.clientX, event.clientY, rect);
    if (!point) return; // in the margin around the picture
    const hit = insideTarget(point, find.target);
    if (!hit) {
      setMiss((prev) => ({
        x: point[0],
        y: point[1],
        n: (prev?.n ?? 0) + 1,
      }));
    }
    onFindTap(hit);
  };

  return (
    <div
      ref={boxRef}
      className={cn(
        'relative mx-auto w-full overflow-hidden rounded-2xl border-2 border-pg-border bg-[#EFE3CC]',
        tappable && !found && 'cursor-pointer'
      )}
      style={{ aspectRatio: `${picture.width} / ${picture.height}` }}
      {...(tappable
        ? {
            onPointerDown,
            onClick,
            'data-reader-no-swipe': '',
          }
        : {})}
    >
      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center">
          <p className="max-w-md text-sm font-semibold text-ink-700 sm:text-base">
            The picture didn&apos;t load. It shows: {picture.alt}
          </p>
          {interactive && (
            <button
              type="button"
              onClick={() => {
                setFailed(false);
                setAttempt((n) => n + 1);
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-pg-border bg-white px-4 font-bold text-ink-900 shadow-pop-active hover:bg-pg-yellow focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40"
            >
              Try again
            </button>
          )}
        </div>
      ) : (
        <Image
          key={attempt}
          src={attempt ? `${picture.src}?retry=${attempt}` : picture.src}
          alt={picture.alt}
          width={picture.width}
          height={picture.height}
          unoptimized
          priority={priority}
          draggable={false}
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full select-none object-contain"
        />
      )}

      {find && found && !failed && (
        <span
          aria-hidden="true"
          className="reader-found-ring pointer-events-none absolute rounded-[50%] border-4 border-pg-yellow"
          style={{
            left: `${find.target[0] * 100}%`,
            top: `${find.target[1] * 100}%`,
            width: `${find.target[2] * 100}%`,
            height: `${find.target[3] * 100}%`,
          }}
        >
          <span className="absolute -right-3 -top-3 flex h-8 w-8 items-center justify-center rounded-full border-2 border-pg-border bg-pg-yellow text-ink-900">
            <UiIcon name="check" size={18} />
          </span>
        </span>
      )}

      {miss && !found && interactive && (
        <span
          key={miss.n}
          aria-hidden="true"
          className="reader-miss pointer-events-none absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white/90"
          style={{ left: `${miss.x * 100}%`, top: `${miss.y * 100}%` }}
        />
      )}
    </div>
  );
}
