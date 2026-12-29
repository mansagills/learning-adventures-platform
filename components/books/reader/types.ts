/** A child's answer state for one page's activity (kept in memory only). */
export interface ActivityState {
  status: 'idle' | 'success' | 'retry';
  /** The feedback line shown and announced */
  message: string;
  /** Counts answers, so the same line is announced again on a new try */
  tries: number;
  /** The option picked from the list, if any */
  picked?: number;
}

export const IDLE_ACTIVITY: ActivityState = {
  status: 'idle',
  message: '',
  tries: 0,
};

/** Serializable details about a game a page can link to. */
export interface ReaderGameLink {
  slug: string;
  title: string;
  href: string;
  thumbnail: string;
}
