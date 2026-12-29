'use client';

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import {
  TURN_DURATION_MS,
  TURN_STRIPS,
  curlFrames,
  faceShade,
} from '@/lib/books/pageCurl';

// useLayoutEffect warns when rendered on the server; the turn only ever
// renders in the browser, but keep the warning away all the same.
const useBrowserLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface PageTurnProps {
  direction: 'next' | 'previous';
  /** The page that lies still underneath */
  under: ReactNode;
  /** The page that turns (drawn on every strip) */
  sheet: ReactNode;
  width: number;
  height: number;
  /** Called once when the animation has played (or can't play) */
  onDone: () => void;
}

/**
 * The page-turn animation. It only draws: the real page stays in place
 * (and in the accessibility tree) until the turn is committed, and this
 * layer is hidden from screen readers and can't be clicked.
 *
 * Going forward, the current page is the sheet: it lifts from its free
 * (right) edge, curls over the spine and lands, revealing the next page,
 * which never moves. Going back, the previous page swings back the same
 * way, in reverse. A shadow follows the moving edge across the page below.
 */
export default function PageTurn({
  direction,
  under,
  sheet,
  width,
  height,
  onDone,
}: PageTurnProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const frames = useMemo(() => curlFrames(), []);
  const stripWidth = width / TURN_STRIPS;

  useBrowserLayoutEffect(() => {
    const root = rootRef.current;
    // The copies can't take keyboard focus either.
    root?.setAttribute('inert', '');
    if (!root || typeof root.animate !== 'function') {
      doneRef.current();
      return;
    }
    const options: KeyframeAnimationOptions = {
      duration: TURN_DURATION_MS,
      easing: 'linear',
      fill: 'both',
      direction: direction === 'next' ? 'normal' : 'reverse',
    };
    const animations: Animation[] = [];
    const run = (el: Element, keyframes: Keyframe[]) => {
      animations.push(el.animate(keyframes, options));
    };

    root.querySelectorAll('[data-turn-strip]').forEach((el, i) =>
      run(
        el,
        frames.map((f) => ({
          offset: f.offset,
          transform: `rotateY(${f.relative[i]}deg)`,
        }))
      )
    );
    root.querySelectorAll('[data-turn-shade]').forEach((el) => {
      const i = Number((el as HTMLElement).dataset.turnShade);
      const back = (el as HTMLElement).dataset.side === 'back';
      run(
        el,
        frames.map((f) => ({
          offset: f.offset,
          opacity: faceShade(f.absolute[i], back),
        }))
      );
    });
    // Once the sheet has passed the spine, its back fades away as it lands,
    // so nothing pops off the screen when the turn is committed.
    const sheetLayer = root.querySelector('[data-turn-sheet]');
    if (sheetLayer) {
      run(sheetLayer, [
        { offset: 0, opacity: 1 },
        { offset: 0.6, opacity: 1 },
        { offset: 1, opacity: 0 },
      ]);
    }
    const shadow = root.querySelector('[data-turn-shadow]');
    if (shadow) {
      run(
        shadow,
        frames.map((f) => ({
          offset: f.offset,
          transform: `translateX(${Math.max(f.edge, 0) * width}px)`,
          opacity: 0.6 * Math.sin(Math.PI * f.offset),
        }))
      );
    }

    let live = true;
    Promise.all(animations.map((a) => a.finished)).then(
      () => live && doneRef.current(),
      () => {
        // Cancelled (the reader closed mid-turn): the turn gate handles it.
      }
    );
    return () => {
      live = false;
      animations.forEach((a) => a.cancel());
    };
  }, [direction, frames, width]);

  const face = (i: number, side: 'front' | 'back') => {
    const right = width - (i + 1) * stripWidth;
    const left = i * stripWidth;
    const first = i === 0;
    const last = i === TURN_STRIPS - 1;
    // Round only the page's real corners, not the joins between strips.
    const round = last
      ? ' round 0 18px 18px 0'
      : first
        ? ' round 6px 0 0 6px'
        : '';
    return (
      <div
        className="absolute top-0 overflow-hidden"
        style={{
          left: -left,
          width,
          height,
          clipPath: `inset(0 ${right}px 0 ${left}px${round})`,
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transform: side === 'back' ? 'rotateY(180deg)' : undefined,
          transformOrigin: `${left + stripWidth / 2}px 50%`,
          background: side === 'back' ? '#F3EAD7' : '#FBF6EC',
        }}
      >
        {/* Full height, so the copy keeps the page's layout (PageView
            centers short pages with min-h-full). */}
        <div className={side === 'back' ? 'h-full opacity-[0.09]' : 'h-full'}>
          {sheet}
        </div>
        {/* A soft roll of light across each strip, for the curve */}
        <div
          className="absolute inset-0"
          style={{
            background:
              side === 'back'
                ? 'linear-gradient(90deg, rgba(255,255,255,0.25), rgba(0,0,0,0.06))'
                : 'linear-gradient(90deg, rgba(0,0,0,0.02), rgba(0,0,0,0.07))',
          }}
        />
        <div
          data-turn-shade={i}
          data-side={side}
          className="absolute inset-0 bg-[#1E1408]"
          style={{ opacity: 0 }}
        />
      </div>
    );
  };

  const strip = (i: number): ReactNode => (
    <div
      data-turn-strip=""
      className="absolute top-0"
      style={{
        left: i === 0 ? 0 : stripWidth,
        width: stripWidth,
        height,
        transformOrigin: '0 50%',
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}
    >
      {face(i, 'front')}
      {face(i, 'back')}
      {i < TURN_STRIPS - 1 && strip(i + 1)}
    </div>
  );

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20"
    >
      <div className="absolute inset-0 overflow-hidden rounded-l-md rounded-r-[18px] bg-[#FBF6EC]">
        {under}
        <div
          data-turn-shadow=""
          className="absolute inset-y-0 left-0 w-[22%]"
          style={{
            opacity: 0,
            background:
              'linear-gradient(90deg, rgba(30,20,8,0.45), rgba(30,20,8,0.12) 35%, transparent)',
          }}
        />
      </div>
      {/* The fade sits on this flat layer; the 3D strips live inside it. */}
      <div
        data-turn-sheet=""
        className="absolute inset-0"
        style={{ perspective: `${Math.round(width * 2.4)}px` }}
      >
        <div
          className="absolute inset-0"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {strip(0)}
        </div>
      </div>
    </div>
  );
}
