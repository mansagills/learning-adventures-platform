'use client';

import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { Activity } from '@/lib/books/types';
import UiIcon from '@/components/icons/UiIcon';
import type { ActivityState } from './types';

interface ActivityPanelProps {
  pageId: string;
  activity: Activity;
  state: ActivityState;
  /** Called with the option picked from the list */
  onPick?: (option: number) => void;
  interactive: boolean;
}

/** Who speaks a line, with the S.P.A.R.K. picture for S.P.A.R.K.'s lines. */
function Speaker({ name }: { name: string }) {
  if (name === 'S.P.A.R.K.') {
    return (
      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-pg-border bg-ocean-100">
        <Image
          src="/images/rift-crew/spark.webp"
          alt=""
          width={48}
          height={48}
          unoptimized
          className="h-full w-full object-cover"
        />
      </span>
    );
  }
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-pg-border bg-grass-100 font-display text-lg font-extrabold text-ink-900">
      {name.charAt(0)}
    </span>
  );
}

/**
 * The optional question on a page. Children can answer as often as they
 * like: there is no score, and the story never waits for an answer. The
 * feedback is shown in text and read out politely by screen readers.
 */
export default function ActivityPanel({
  pageId,
  activity,
  state,
  onPick,
  interactive,
}: ActivityPanelProps) {
  const speaker = activity.speaker ?? 'S.P.A.R.K.';
  const listLabel =
    activity.kind === 'find' ? 'Or pick it from this list:' : 'Choose one:';
  const promptId = `${pageId}-activity-prompt`;
  // A trailing no-break space makes screen readers read a repeated line again.
  const message =
    state.message && state.tries % 2 === 0
      ? `${state.message}\u00a0`
      : state.message;

  return (
    <section
      aria-labelledby={promptId}
      data-reader-no-swipe=""
      className="mt-6 rounded-3xl border-2 border-pg-border bg-white p-4 shadow-pop sm:p-5"
    >
      <div className="flex items-start gap-3">
        <Speaker name={speaker} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-ink-600">
            {speaker} asks
          </p>
          <p
            id={promptId}
            className="font-display text-xl font-bold leading-snug text-ink-900"
          >
            {activity.prompt}
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm font-semibold text-ink-700">{listLabel}</p>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {activity.options.map((option, index) => {
          const picked = state.picked === index;
          const right = picked && index === activity.correct;
          return (
            <li key={option}>
              <button
                type="button"
                disabled={!interactive}
                onClick={() => onPick?.(index)}
                aria-pressed={picked}
                className={cn(
                  'flex min-h-11 w-full touch-manipulation items-center justify-between gap-2 rounded-2xl border-2 border-pg-border px-4 py-2 text-left font-bold text-ink-900 transition focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40',
                  right
                    ? 'bg-pg-yellow'
                    : picked
                      ? 'bg-ink-100'
                      : 'bg-[#FFF8EA] hover:bg-sunshine-100'
                )}
              >
                <span>{option}</span>
                {right && <UiIcon name="check" size={18} />}
              </button>
            </li>
          );
        })}
      </ul>

      <p
        aria-live="polite"
        className={cn(
          'mt-4 min-h-[1.75rem] rounded-2xl px-1 text-lg font-bold',
          state.status === 'success' ? 'text-grass-700' : 'text-ink-800'
        )}
      >
        {message && (
          <>
            {state.status === 'success' && (
              <span className="sr-only">{speaker} says: </span>
            )}
            {message}
          </>
        )}
      </p>
    </section>
  );
}
