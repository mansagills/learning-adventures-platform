'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import type { Edition, ReaderPage, StoryPage } from '@/lib/books/types';
import { clampIndex, classifySwipe, keyToTurn } from '@/lib/books/navigation';
import { createTurnGate } from '@/lib/books/turnGate';
import { TURN_DURATION_MS } from '@/lib/books/pageCurl';
import {
  DEFAULT_PREFS,
  PREFS_KEY,
  bookmarkKey,
  browserStorage,
  createSafeStore,
  parseBookmark,
  parsePrefs,
  resumeIndex,
  type Bookmark,
  type ReaderPrefs,
  type SafeStore,
} from '@/lib/books/progress';
import SiteIcon from '@/components/icons/SiteIcon';
import UiIcon from '@/components/icons/UiIcon';
import PageView from './PageView';
import PageTurn from './PageTurn';
import PagePicker from './PagePicker';
import ReaderDialog from './ReaderDialog';
import {
  IDLE_ACTIVITY,
  type ActivityState,
  type ReaderGameLink,
} from './types';

export interface BookReaderProps {
  edition: Edition;
  title: string;
  /** Where Exit (and Escape) go: the book's page */
  exitHref: string;
  /** "Back to books" at the end of the sample */
  shelfHref: string;
  /** The store link, only when the book is on sale */
  storeHref?: string | null;
  /** Games the pages link to, by slug */
  games?: Record<string, ReaderGameLink>;
}

type Overlay = 'picker' | 'settings' | 'finish';

interface Turn {
  from: number;
  to: number;
  direction: 'next' | 'previous';
  width: number;
  height: number;
  /** How far the current page was scrolled when the turn began */
  scroll: number;
}

/** "Back to the story" on a game's page adds this to reopen the saved page. */
export const RESUME_PARAM = 'resume';

/** After an instant turn, ignore another for this long (a double tap). */
const INSTANT_TURN_COOLDOWN_MS = 300;

const NO_SWIPE =
  '[data-reader-no-swipe], button, a, input, select, textarea, [role="dialog"]';

function pageName(page: ReaderPage): string {
  if (page.kind === 'cover') return 'Cover';
  if (page.kind === 'story') return `Page ${page.number}`;
  return 'More to explore';
}

/**
 * The Learning Adventures Reader: one book, one page at a time.
 *
 * Children turn pages with the arrows, the arrow keys or a sideways swipe;
 * each turn is one deliberate gesture and plays a paper page turn (or none,
 * with reduced motion). Their place is saved on this device after every
 * turn, and their text size and motion choices are remembered for every
 * book. Everything the book says comes from `edition`; nothing here is
 * specific to one title.
 */
export default function BookReader({
  edition,
  title,
  exitHref,
  shelfHref,
  storeHref,
  games,
}: BookReaderProps) {
  const router = useRouter();
  const pages = edition.pages;
  const lastIndex = pages.length - 1;
  const storyCount = pages.filter((page) => page.kind === 'story').length;
  const firstStoryIndex = Math.max(
    pages.findIndex((page) => page.kind === 'story'),
    0
  );
  const isSample = edition.mode === 'sample';
  const storageKey = bookmarkKey(edition.slug, edition.mode);

  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const [prefs, setPrefs] = useState<ReaderPrefs>(DEFAULT_PREFS);
  const [systemReducedMotion, setSystemReducedMotion] = useState(false);
  const [saved, setSaved] = useState<Bookmark | null>(null);
  const [finished, setFinished] = useState(false);
  const [activities, setActivities] = useState<Record<string, ActivityState>>(
    {}
  );
  const [announcement, setAnnouncement] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [moreBelow, setMoreBelow] = useState(false);

  const storeRef = useRef<SafeStore | null>(null);
  const noticeShownRef = useRef(false);
  const hydratedRef = useRef(false);
  const [gate] = useState(createTurnGate);
  const lastInstantRef = useRef(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const swipeRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const pointersRef = useRef(new Set<number>());

  const reducedMotion = prefs.reducedMotion || systemReducedMotion;
  const page = pages[index];

  // Keep the latest values for the window key handler.
  const live = useRef({ index, overlay, reducedMotion, finished });
  live.current = { index, overlay, reducedMotion, finished };

  // ── Saved place and preferences (read after hydration, before any save) ──
  useEffect(() => {
    const store = createSafeStore(browserStorage());
    storeRef.current = store;
    const bookmark = parseBookmark(store.get(storageKey));
    const resumeAt = bookmark ? resumeIndex(edition, bookmark) : 0;
    // Coming back from a companion game ("Back to the story" adds
    // ?resume=1): open straight on the saved page instead of the cover. It
    // can only move to a page this edition already has.
    const params = new URLSearchParams(window.location.search);
    const resuming = params.has(RESUME_PARAM) && resumeAt > 0;
    if (params.has(RESUME_PARAM)) {
      params.delete(RESUME_PARAM);
      const rest = params.toString();
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}${rest ? `?${rest}` : ''}`
      );
    }
    if (resuming) {
      setIndex(resumeAt);
      live.current.index = resumeAt;
      setSaved(null);
    } else {
      setSaved(bookmark && resumeAt > 0 ? bookmark : null);
    }
    setFinished(bookmark?.finished ?? false);
    setPrefs(parsePrefs(store.get(PREFS_KEY)));
    hydratedRef.current = true;

    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return;
    setSystemReducedMotion(query.matches);
    const onChange = (event: MediaQueryListEvent) =>
      setSystemReducedMotion(event.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, [edition, storageKey]);

  const warnIfNotSaved = useCallback((ok: boolean) => {
    if (ok || noticeShownRef.current) return;
    noticeShownRef.current = true;
    setNotice(
      "This device won't save your place right now, but you can keep reading."
    );
  }, []);

  const saveBookmark = useCallback(
    (pageIndex: number, isFinished: boolean) => {
      const store = storeRef.current;
      if (!store || !hydratedRef.current) return;
      const record: Bookmark = {
        pageId: pages[pageIndex].id,
        revision: edition.revision,
        finished: isFinished,
      };
      warnIfNotSaved(store.set(storageKey, JSON.stringify(record)));
    },
    [edition.revision, pages, storageKey, warnIfNotSaved]
  );

  const updatePrefs = (next: ReaderPrefs) => {
    setPrefs(next);
    const store = storeRef.current;
    if (store) warnIfNotSaved(store.set(PREFS_KEY, JSON.stringify(next)));
  };

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);

  // ── Announcing the page ───────────────────────────────────────────────────
  const announce = useCallback(
    (pageIndex: number) => {
      const target = pages[pageIndex];
      const text =
        target.kind === 'story'
          ? `${isSample ? 'Sample page' : 'Page'} ${target.number} of ${storyCount}`
          : pageName(target);
      // Clear first so the same words are read again if they repeat.
      setAnnouncement('');
      requestAnimationFrame(() => setAnnouncement(text));
    },
    [isSample, pages, storyCount]
  );

  // ── Turning pages ─────────────────────────────────────────────────────────
  const commit = useCallback(
    (to: number) => {
      setTurn(null);
      setIndex(to);
      announce(to);
      saveBookmark(to, live.current.finished);
    },
    [announce, saveBookmark]
  );

  /** The one way to change page. `jump` skips the animation. */
  const goTo = useCallback(
    (target: number, options: { jump?: boolean } = {}) => {
      const from = live.current.index;
      const to = clampIndex(target, pages.length);
      if (to === from || gate.busy) return;

      const card = cardRef.current;
      const animate =
        !options.jump &&
        !live.current.reducedMotion &&
        card !== null &&
        typeof card.animate === 'function';

      if (!animate) {
        const now = Date.now();
        if (
          !options.jump &&
          now - lastInstantRef.current < INSTANT_TURN_COOLDOWN_MS
        ) {
          return;
        }
        lastInstantRef.current = now;
        commit(to);
        return;
      }

      const started = gate.begin((how) => {
        if (how === 'cancelled') setTurn(null);
        else commit(to);
      }, TURN_DURATION_MS + 600);
      if (!started) return;
      const rect = card.getBoundingClientRect();
      setTurn({
        from,
        to,
        direction: to > from ? 'next' : 'previous',
        width: rect.width,
        height: rect.height,
        scroll: scrollRef.current?.scrollTop ?? 0,
      });
    },
    [commit, gate, pages.length]
  );

  // A turn left playing when the reader closes ends without committing.
  useEffect(() => () => gate.cancel(), [gate]);

  const finish = useCallback(() => {
    setFinished(true);
    live.current.finished = true;
    saveBookmark(live.current.index, true);
    setOverlay('finish');
  }, [saveBookmark]);

  const step = useCallback(
    (direction: 'next' | 'previous') => {
      const current = live.current.index;
      if (direction === 'previous') {
        goTo(current - 1);
      } else if (current >= lastIndex) {
        if (!gate.busy) finish();
      } else {
        goTo(current + 1);
      }
    },
    [finish, gate, goTo, lastIndex]
  );

  const exit = useCallback(() => router.push(exitHref), [exitHref, router]);

  // Keys: arrows turn pages; Escape closes the top dialog, then leaves.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (live.current.overlay) setOverlay(null);
        else exit();
        return;
      }
      if (live.current.overlay) return;
      const target = event.target as HTMLElement | null;
      if (
        target?.closest?.('input, textarea, select, [contenteditable="true"]')
      ) {
        return;
      }
      const direction = keyToTurn(event);
      if (!direction) return;
      event.preventDefault();
      step(direction);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exit, step]);

  // Swipes: one finger, sideways, not starting on a control or activity.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pointersRef.current.add(event.pointerId);
    if (pointersRef.current.size > 1) {
      swipeRef.current = null; // pinch or two fingers: not a swipe
      return;
    }
    if (event.pointerType === 'mouse' || overlay) return;
    if ((event.target as Element).closest(NO_SWIPE)) return;
    swipeRef.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start || start.id !== event.pointerId) return;
    const direction = classifySwipe(
      event.clientX - start.x,
      event.clientY - start.y
    );
    if (direction) step(direction);
  };
  const onPointerCancel = (event: PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    swipeRef.current = null;
  };

  // Load the next picture early so the turn reveals a finished page.
  useEffect(() => {
    const next = pages[index + 1];
    if (next && next.kind !== 'explore') {
      const img = new window.Image();
      img.src = next.picture.src;
    }
  }, [index, pages]);

  // "More below": tell children when the page goes on past the bottom (the
  // activity often sits under the story on short screens).
  const checkMoreBelow = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setMoreBelow(el.scrollHeight - el.scrollTop - el.clientHeight > 24);
  }, []);
  useEffect(() => {
    checkMoreBelow();
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(checkMoreBelow);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [checkMoreBelow, index, prefs.largeText]);

  // ── Activities (kept in memory for this visit only) ──────────────────────
  const answer = (target: StoryPage, correct: boolean, picked?: number) => {
    const activity = target.activity;
    if (!activity) return;
    setActivities((prev) => {
      const current = prev[target.id] ?? IDLE_ACTIVITY;
      if (current.status === 'success') return prev;
      return {
        ...prev,
        [target.id]: {
          status: correct ? 'success' : 'retry',
          message: correct ? activity.success : activity.retry,
          tries: current.tries + 1,
          picked,
        },
      };
    });
  };

  // ── Labels ────────────────────────────────────────────────────────────────
  const counterLabel = (target: ReaderPage) => {
    if (target.kind === 'story') {
      return isSample
        ? `Sample · ${target.number} of ${storyCount}`
        : `Page ${target.number} of ${storyCount}`;
    }
    return pageName(target);
  };
  const atEnd = index >= lastIndex;
  const finishLabel = isSample ? 'Finish sample' : 'Finish';

  const savedIndex = saved ? resumeIndex(edition, saved) : 0;
  const coverActions = (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {saved ? (
        <>
          <button
            type="button"
            onClick={() => {
              setSaved(null);
              goTo(savedIndex, { jump: true });
            }}
            className={primaryButton}
          >
            Continue
            <UiIcon name="arrow-right" size={20} />
          </button>
          <button
            type="button"
            onClick={() => {
              setSaved(null);
              setFinished(false);
              live.current.finished = false;
              saveBookmark(0, false);
              goTo(firstStoryIndex);
            }}
            className={secondaryButton}
          >
            Start over
          </button>
          <p className="w-full text-sm font-semibold text-ink-600">
            You stopped on {pageName(pages[savedIndex]).toLowerCase()}.
          </p>
        </>
      ) : (
        <button
          type="button"
          onClick={() => goTo(firstStoryIndex)}
          className={primaryButton}
        >
          {finished ? 'Read again' : 'Begin'}
          <UiIcon name="arrow-right" size={20} />
        </button>
      )}
    </div>
  );

  const renderPage = (
    target: ReaderPage,
    interactive: boolean,
    scrollOffset = 0
  ) => (
    <PageView
      page={target}
      title={title}
      largeText={prefs.largeText}
      interactive={interactive}
      activityState={activities[target.id]}
      onFindTap={
        interactive && target.kind === 'story'
          ? (hit) => answer(target, hit)
          : undefined
      }
      onPick={
        interactive && target.kind === 'story' && target.activity
          ? (option) =>
              answer(target, option === target.activity!.correct, option)
          : undefined
      }
      coverActions={target.kind === 'cover' ? coverActions : undefined}
      games={games}
      scrollOffset={scrollOffset}
    />
  );

  const cardStyle = useMemo<CSSProperties>(
    () => ({
      // As wide as the stage allows, but small enough that the picture and a
      // few lines of story fit without scrolling on most screens.
      width:
        'min(100cqw, max(21rem, calc((100cqh - 13rem) * 16 / 9 + 3.5rem)), 76rem)',
    }),
    []
  );

  return (
    <section
      aria-label={`${title}, interactive ebook`}
      className={cn(
        'fixed inset-0 z-40 flex flex-col overflow-hidden text-ink-900',
        reducedMotion && 'reader-reduced'
      )}
      style={{
        background:
          'radial-gradient(1200px 700px at 50% -10%, #FFF6E2 0%, #F6E7C8 55%, #EBD6AE 100%)',
      }}
    >
      <h1 className="sr-only">{title}</h1>

      {/* Top bar: leave, the title, settings */}
      <div className="flex h-14 shrink-0 items-center justify-between gap-2 px-2 pt-[env(safe-area-inset-top)] sm:h-16 sm:px-5">
        <Link
          href={exitHref}
          className={cn(roundButton, 'w-auto gap-1 px-3 sm:px-4')}
        >
          <UiIcon name="arrow-left" size={20} />
          <span className="text-sm font-bold">
            Exit<span className="sr-only"> the book</span>
          </span>
        </Link>
        <p className="flex min-w-0 items-center gap-2 font-display text-base font-bold text-ink-800 sm:text-lg">
          <SiteIcon name="bolt" size={26} className="shrink-0" />
          <span className="truncate">{title}</span>
        </p>
        <button
          type="button"
          onClick={() => setOverlay('settings')}
          className={cn(
            roundButton,
            'w-auto px-3 font-display text-lg font-extrabold'
          )}
          aria-label="Reading settings"
          aria-haspopup="dialog"
        >
          <span aria-hidden="true">Aa</span>
        </button>
      </div>

      {/* The page */}
      <div
        className="relative min-h-0 flex-1 px-3 pb-2 pt-1 sm:px-6 sm:pb-3"
        style={{ containerType: 'size', touchAction: 'pan-y pinch-zoom' }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
      >
        <div
          ref={cardRef}
          className="reader-page-card relative mx-auto h-full rounded-l-md rounded-r-[18px]"
          style={cardStyle}
        >
          <div
            ref={scrollRef}
            key={page.id}
            onScroll={checkMoreBelow}
            className={cn(
              'h-full overflow-y-auto overscroll-contain rounded-l-md rounded-r-[18px] pb-[env(safe-area-inset-bottom)]',
              turn && 'pointer-events-none opacity-0'
            )}
          >
            {renderPage(page, !turn)}
          </div>
          {moreBelow && !turn && (
            <>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 rounded-b-[18px] bg-gradient-to-t from-[#FBF6EC] to-transparent"
              />
              <button
                type="button"
                onClick={() => {
                  const el = scrollRef.current;
                  el?.scrollBy({
                    top: el.clientHeight * 0.75,
                    behavior: reducedMotion ? 'auto' : 'smooth',
                  });
                }}
                className="absolute bottom-3 left-1/2 z-10 inline-flex min-h-11 -translate-x-1/2 touch-manipulation items-center gap-1 rounded-full border-2 border-pg-border bg-white px-4 text-sm font-bold text-ink-900 shadow-pop-active hover:bg-sunshine-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40"
              >
                More below
                <UiIcon name="chevron-down" size={16} />
              </button>
            </>
          )}
          {turn && (
            <PageTurn
              direction={turn.direction}
              width={turn.width}
              height={turn.height}
              under={renderPage(
                pages[turn.direction === 'next' ? turn.to : turn.from],
                false,
                turn.direction === 'next' ? 0 : turn.scroll
              )}
              sheet={renderPage(
                pages[turn.direction === 'next' ? turn.from : turn.to],
                false,
                turn.direction === 'next' ? turn.scroll : 0
              )}
              onDone={() => gate.finish()}
            />
          )}
        </div>
      </div>

      {/* Page controls */}
      <nav
        aria-label="Page controls"
        className="flex shrink-0 items-center justify-center gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-1 sm:gap-6"
      >
        <button
          type="button"
          onClick={() => step('previous')}
          aria-disabled={index === 0}
          aria-label="Previous page"
          className={cn(
            roundButton,
            'h-12 w-12 sm:h-14 sm:w-14',
            index === 0 && 'cursor-not-allowed opacity-40 hover:bg-white'
          )}
        >
          <UiIcon name="chevron-left" size={26} />
        </button>

        <button
          type="button"
          onClick={() => setOverlay('picker')}
          aria-haspopup="dialog"
          className="inline-flex min-h-11 touch-manipulation items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-2 border-pg-border bg-white px-3 py-2 text-sm font-bold text-ink-900 sm:min-w-[9.5rem] sm:gap-2 sm:px-4 sm:text-base shadow-pop-active transition hover:bg-sunshine-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40"
        >
          <span>{counterLabel(page)}</span>
          <UiIcon
            name="chevron-down"
            size={16}
            className="max-[359px]:hidden"
          />
          <span className="sr-only">. Choose a page</span>
        </button>

        <button
          type="button"
          onClick={() => step('next')}
          aria-label={atEnd ? finishLabel : 'Next page'}
          className={cn(
            roundButton,
            'h-12 bg-pg-yellow hover:bg-sunshine-300 sm:h-14',
            atEnd
              ? 'w-auto gap-2 whitespace-nowrap px-4 font-bold sm:px-5'
              : 'w-12 sm:w-14'
          )}
        >
          {atEnd ? (
            <>
              <span className="sm:hidden">Finish</span>
              <span className="hidden sm:inline">{finishLabel}</span>
              <UiIcon name="check" size={20} className="hidden sm:block" />
            </>
          ) : (
            <UiIcon name="chevron-right" size={26} />
          )}
        </button>
      </nav>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {notice && (
        <div
          role="status"
          className="absolute left-1/2 top-16 z-30 w-[min(92vw,30rem)] -translate-x-1/2 rounded-2xl border-2 border-pg-border bg-white px-4 py-3 text-center text-sm font-semibold text-ink-800 shadow-pop"
        >
          {notice}
        </div>
      )}

      {overlay === 'picker' && (
        <PagePicker
          pages={pages}
          current={index}
          labelFor={pageName}
          onClose={() => setOverlay(null)}
          onPick={(target) => {
            setOverlay(null);
            if (index === 0) setSaved(null);
            goTo(target, { jump: true });
          }}
        />
      )}

      {overlay === 'settings' && (
        <ReaderDialog title="Reading settings" onClose={() => setOverlay(null)}>
          <div className="space-y-3">
            <Toggle
              label="Bigger story text"
              checked={prefs.largeText}
              onChange={(largeText) => updatePrefs({ ...prefs, largeText })}
            />
            <Toggle
              label="Turn pages without moving"
              checked={reducedMotion}
              disabled={systemReducedMotion}
              onChange={(value) =>
                updatePrefs({ ...prefs, reducedMotion: value })
              }
            />
            {systemReducedMotion && (
              <p className="text-sm text-ink-600">
                This device asks for less motion, so pages always turn without
                moving.
              </p>
            )}
            <p className="text-sm text-ink-600">
              These settings are kept on this device for every book.
            </p>
          </div>
        </ReaderDialog>
      )}

      {overlay === 'finish' && (
        <ReaderDialog
          title={isSample ? 'You finished the sample!' : 'The end!'}
          onClose={() => setOverlay(null)}
        >
          <div className="flex items-start gap-3">
            <SiteIcon name="spark-bot" size={56} className="shrink-0" />
            <p className="text-lg text-ink-700">
              {isSample
                ? `That's the end of the free sample of ${title}.`
                : `You read all of ${title}.`}{' '}
              {isSample &&
                !storeHref &&
                'The whole interactive ebook is coming soon.'}
            </p>
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              data-autofocus=""
              onClick={() => {
                setOverlay(null);
                goTo(firstStoryIndex, { jump: true });
              }}
              className={primaryButton}
            >
              Read again
            </button>
            <Link href={shelfHref} className={secondaryButton}>
              Back to books
            </Link>
            {storeHref && (
              <a
                href={storeHref}
                target="_blank"
                rel="noopener noreferrer"
                className={secondaryButton}
              >
                Get the interactive ebook
                <UiIcon name="external" size={16} />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
        </ReaderDialog>
      )}
    </section>
  );
}

function Toggle({
  label,
  checked,
  disabled = false,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex min-h-12 w-full items-center justify-between gap-4 rounded-2xl border-2 border-pg-border bg-white px-4 py-2 text-left font-bold text-ink-900 focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40 disabled:opacity-60"
    >
      <span>{label}</span>
      <span
        aria-hidden="true"
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full border-2 border-pg-border transition-colors',
          checked ? 'bg-grass-500' : 'bg-ink-200'
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full border-2 border-pg-border bg-white transition-transform',
            checked ? 'translate-x-5' : 'translate-x-0.5'
          )}
        />
      </span>
    </button>
  );
}

const roundButton =
  'inline-flex h-11 w-11 shrink-0 touch-manipulation items-center justify-center rounded-full border-2 border-pg-border bg-white text-ink-900 shadow-pop-active transition hover:bg-sunshine-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40';

const primaryButton =
  'inline-flex min-h-12 touch-manipulation items-center justify-center gap-2 rounded-full border-2 border-pg-border bg-pg-yellow px-7 py-3 font-display text-lg font-extrabold text-ink-900 shadow-pop transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop-hover focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40';

const secondaryButton =
  'inline-flex min-h-12 touch-manipulation items-center justify-center gap-2 rounded-full border-2 border-pg-border bg-white px-6 py-3 font-display text-lg font-bold text-ink-900 shadow-pop-active transition hover:bg-sunshine-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-pg-violet/40';
