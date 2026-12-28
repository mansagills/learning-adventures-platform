/**
 * The page-turn gate. While a turn is playing, more presses, keys and
 * swipes are ignored, so a double tap turns one page. Every turn ends
 * exactly once: when its animation finishes, when it is cancelled, or (if
 * the animation never reports back) after a safety timeout.
 */

export type TurnEnd = 'finished' | 'cancelled' | 'timeout';

export interface TurnGate {
  /**
   * Start a turn. Returns false (and does nothing) while another turn is
   * still playing. `onEnd` runs exactly once when the turn ends.
   */
  begin(onEnd: (how: TurnEnd) => void, timeoutMs: number): boolean;
  /** The animation finished: commit the turn. */
  finish(): void;
  /** Stop the turn without committing it (for example on unmount). */
  cancel(): void;
  readonly busy: boolean;
}

export function createTurnGate(): TurnGate {
  let current: {
    onEnd: (how: TurnEnd) => void;
    timer: ReturnType<typeof setTimeout>;
  } | null = null;

  const end = (how: TurnEnd) => {
    if (!current) return;
    const { onEnd, timer } = current;
    current = null;
    clearTimeout(timer);
    onEnd(how);
  };

  return {
    begin(onEnd, timeoutMs) {
      if (current) return false;
      const timer = setTimeout(() => end('timeout'), timeoutMs);
      current = { onEnd, timer };
      return true;
    },
    finish() {
      end('finished');
    },
    cancel() {
      end('cancelled');
    },
    get busy() {
      return current !== null;
    },
  };
}
