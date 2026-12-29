'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { ReaderPage } from '@/lib/books/types';
import SiteIcon from '@/components/icons/SiteIcon';
import PagePicture from './PagePicture';
import ActivityPanel from './ActivityPanel';
import {
  IDLE_ACTIVITY,
  type ActivityState,
  type ReaderGameLink,
} from './types';

export interface PageViewProps {
  page: ReaderPage;
  title: string;
  largeText: boolean;
  /** False for the still copies drawn during a page turn */
  interactive: boolean;
  activityState?: ActivityState;
  onFindTap?: (hit: boolean) => void;
  onPick?: (option: number) => void;
  /** Begin / Continue buttons shown on the cover */
  coverActions?: ReactNode;
  games?: Record<string, ReaderGameLink>;
  /** Move the content up by this many pixels (to match a scrolled page) */
  scrollOffset?: number;
}

/**
 * One page of a book: the whole picture, then the story text and any
 * activity. Used for the page on screen and, without its controls, for the
 * moving copies in a page turn.
 */
export default function PageView({
  page,
  title,
  largeText,
  interactive,
  activityState = IDLE_ACTIVITY,
  onFindTap,
  onPick,
  coverActions,
  games,
  scrollOffset = 0,
}: PageViewProps) {
  const textSize = largeText
    ? 'text-[1.625rem] sm:text-[1.75rem]'
    : 'text-[1.25rem] sm:text-[1.375rem]';

  let body: ReactNode;
  if (page.kind === 'cover') {
    body = (
      <>
        <PagePicture
          picture={page.picture}
          priority={interactive}
          interactive={interactive}
        />
        <div className="mt-6 text-center">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-coral-700">
            <SiteIcon name="bolt" size={22} />
            Learning Adventures
          </p>
          <h2 className="mt-2 font-display text-4xl font-extrabold leading-tight text-ink-900 sm:text-5xl">
            {title}
          </h2>
          <p className="mt-1 font-display text-xl font-semibold text-ink-700">
            {page.subtitle}
          </p>
          {coverActions && <div className="mt-6">{coverActions}</div>}
        </div>
      </>
    );
  } else if (page.kind === 'story') {
    const find = page.activity?.kind === 'find' ? page.activity : undefined;
    body = (
      <>
        <PagePicture
          picture={page.picture}
          priority={interactive}
          interactive={interactive}
          find={find}
          findState={activityState}
          onFindTap={onFindTap}
        />
        <div className="mx-auto mt-6 max-w-[40rem]">
          {page.heading && (
            <h2 className="mb-3 font-display text-3xl font-extrabold text-ink-900">
              {page.heading}
            </h2>
          )}
          {page.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className={cn(
                'mt-3 font-display font-medium leading-[1.55] text-ink-900 first:mt-0',
                textSize
              )}
            >
              {paragraph}
            </p>
          ))}
          {page.activity && (
            <ActivityPanel
              pageId={page.id}
              activity={page.activity}
              state={activityState}
              onPick={onPick}
              interactive={interactive}
            />
          )}
          {page.gameSlug && (
            <GameCard
              game={games?.[page.gameSlug]}
              interactive={interactive}
              className="mt-6"
            />
          )}
        </div>
      </>
    );
  } else {
    body = (
      <div className="mx-auto max-w-[40rem] py-6 text-center">
        <SiteIcon name="controller" size={64} className="mx-auto" />
        <h2 className="mt-3 font-display text-3xl font-extrabold text-ink-900">
          More to explore
        </h2>
        <GameCard
          game={games?.[page.gameSlug]}
          interactive={interactive}
          className="mt-6"
        />
      </div>
    );
  }

  return (
    <article
      aria-label={
        page.kind === 'cover'
          ? `${title}: cover`
          : page.kind === 'story'
            ? `Page ${page.number}`
            : 'More to explore'
      }
      className="flex min-h-full flex-col justify-center px-4 py-5 sm:px-7 sm:py-7"
      style={
        scrollOffset
          ? { transform: `translateY(${-scrollOffset}px)` }
          : undefined
      }
    >
      {body}
    </article>
  );
}

/**
 * A big button to a book's companion game. The reader has already saved the
 * child's place, and the game's page offers a way back to the story.
 */
function GameCard({
  game,
  interactive,
  className,
}: {
  game?: ReaderGameLink;
  interactive: boolean;
  className?: string;
}) {
  if (!game) {
    return (
      <p className={cn('text-center text-lg text-ink-700', className)}>
        The game for this book isn&apos;t ready yet.
      </p>
    );
  }
  return (
    <Link
      href={game.href}
      tabIndex={interactive ? undefined : -1}
      data-reader-no-swipe=""
      className={cn(
        'mx-auto block max-w-sm overflow-hidden rounded-3xl border-2 border-pg-border bg-white text-left shadow-pop transition hover:-translate-y-0.5 hover:shadow-pop-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40',
        className
      )}
    >
      <Image
        src={game.thumbnail}
        alt=""
        width={640}
        height={400}
        unoptimized
        className="aspect-[16/10] w-full object-cover"
      />
      <span className="flex items-center justify-between gap-2 p-4 font-display text-xl font-bold text-ink-900">
        Play {game.title}
        <SiteIcon name="controller" size={32} />
      </span>
    </Link>
  );
}
