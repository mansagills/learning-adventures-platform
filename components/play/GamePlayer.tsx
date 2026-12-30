'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { PlayableGame } from '@/lib/content/games';
import type { Book } from '@/lib/content/books';
import UiIcon from '@/components/icons/UiIcon';
import SiteIcon from '@/components/icons/SiteIcon';
import { trackEvent } from '@/lib/siteAnalytics';

interface GamePlayerProps {
  game: PlayableGame;
  /** A companion ebook to suggest when the game is finished */
  book?: Book;
}

/**
 * Plays a self-contained HTML game in a same-origin iframe (a locked one for
 * games uploaded by the team).
 *
 * Some games announce when they're finished with
 * `window.parent.postMessage({ type: 'game-complete', score })`; when that
 * happens we show a small celebration banner with next steps.
 */
export default function GamePlayer({ game, book }: GamePlayerProps) {
  const frameWrapRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [finished, setFinished] = useState<{ score?: number } | null>(null);
  // Count each game at most once per visit to its page, even if the frame
  // reloads or the game reports finishing twice.
  const countedOpen = useRef(false);
  const countedFinish = useRef(false);

  // Track fullscreen changes (including the user pressing Escape)
  useEffect(() => {
    const onChange = () =>
      setIsFullscreen(document.fullscreenElement === frameWrapRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  // Listen for the game's completion message
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      // A game uploaded by the team plays in a locked frame, which posts from
      // the origin "null", so for those check that the message comes from
      // this frame instead.
      const fromThisGame = game.sandboxed
        ? event.source === frameRef.current?.contentWindow
        : event.origin === window.location.origin;
      if (!fromThisGame) return;
      const data = event.data as { type?: string; score?: unknown } | null;
      if (data?.type !== 'game-complete') return;
      if (!countedFinish.current) {
        countedFinish.current = true;
        trackEvent({
          name: 'Game Finished',
          data: { game: game.slug, subject: game.subject },
        });
      }
      setFinished({
        score: typeof data.score === 'number' ? data.score : undefined,
      });
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [game.slug, game.subject, game.sandboxed]);

  const toggleFullscreen = async () => {
    const el = frameWrapRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await el.requestFullscreen();
    } catch {
      // Fullscreen can be blocked (e.g. iOS Safari); the game still plays inline.
    }
  };

  return (
    <div>
      <div
        ref={frameWrapRef}
        className="relative overflow-hidden rounded-2xl border-2 border-pg-border bg-ink-900 shadow-pop"
      >
        <div
          className={
            isFullscreen
              ? 'relative h-screen w-full'
              : 'relative h-[75vh] min-h-[480px] w-full md:h-auto md:min-h-0 md:aspect-[16/10]'
          }
        >
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink-900">
              <Image
                src={game.thumbnail}
                alt=""
                fill
                sizes="(min-width: 1024px) 66vw, 100vw"
                className="object-cover object-top opacity-40 blur-sm"
              />
              <p className="relative animate-pulse rounded-full border-2 border-pg-border bg-white px-4 py-2 font-bold text-ink-800 shadow-pop-active">
                Loading {game.title}…
              </p>
            </div>
          )}
          <iframe
            ref={frameRef}
            src={game.htmlPath}
            // Games uploaded by the team run locked: they can run their code
            // but can't see the site's pages, sign-in or cookies.
            sandbox={
              game.sandboxed
                ? 'allow-scripts allow-pointer-lock allow-modals'
                : undefined
            }
            title={`${game.title} game`}
            className="absolute inset-0 h-full w-full border-0 bg-white"
            onLoad={() => {
              setLoaded(true);
              if (!countedOpen.current) {
                countedOpen.current = true;
                trackEvent({
                  name: 'Game Opened',
                  data: { game: game.slug, subject: game.subject },
                });
              }
            }}
            allow="autoplay; fullscreen"
          />
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border-2 border-pg-border bg-white/95 px-3 py-1.5 text-sm font-bold text-ink-800 shadow-pop-active hover:bg-pg-yellow"
          aria-label={isFullscreen ? 'Exit full screen' : 'Play full screen'}
        >
          {isFullscreen ? (
            <UiIcon name="shrink" size={16} />
          ) : (
            <UiIcon name="expand" size={16} />
          )}
          <span className="hidden sm:inline">
            {isFullscreen ? 'Exit full screen' : 'Full screen'}
          </span>
        </button>
      </div>

      {finished && (
        <div
          className="mt-4 flex flex-col gap-3 rounded-2xl border-2 border-pg-border bg-pg-mint/20 p-4 sm:flex-row sm:items-center"
          role="status"
        >
          <SiteIcon name="sparkle" size={44} />
          <div className="flex-1">
            <p className="font-display text-lg font-bold text-ink-900">
              Nice work!
              {finished.score !== undefined && ` You scored ${finished.score}.`}
            </p>
            <p className="text-sm text-ink-600">
              {book
                ? `Want to find out what happens next? Read "${book.title}".`
                : 'Ready for another challenge?'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {book && (
              <Link
                href={`/books/${book.slug}`}
                className="rounded-full border-2 border-pg-border bg-pg-violet px-4 py-1.5 text-sm font-bold text-white"
              >
                Read the story
              </Link>
            )}
            <Link
              href={`/subjects/${game.subject}`}
              className="rounded-full border-2 border-pg-border bg-white px-4 py-1.5 text-sm font-bold text-ink-800"
            >
              More games
            </Link>
            <button
              type="button"
              onClick={() => setFinished(null)}
              className="rounded-full p-1.5 text-ink-500 hover:bg-white"
              aria-label="Dismiss"
            >
              <UiIcon name="close" size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
