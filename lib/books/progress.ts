/**
 * Saving a child's place on this device, and their reading preferences.
 *
 * Bookmarks are kept per book and per edition (the free sample and the full
 * book never share one) under `la:reader:v1:<slug>:<mode>`, as
 * { pageId, revision, finished }. Pages are matched by their stable id, so a
 * bookmark still works after the book's text is updated; an id that no
 * longer exists (or a broken record) means "start at the cover".
 *
 * Preferences (larger text, less motion) are shared by every book.
 *
 * If the browser won't let us save (private mode, storage full, blocked),
 * everything keeps working in memory and the reader shows a short notice.
 */

import type { Edition } from './types';

export const PREFS_KEY = 'la:reader:v1:prefs';

export function bookmarkKey(slug: string, mode: Edition['mode']): string {
  return `la:reader:v1:${slug}:${mode}`;
}

export interface Bookmark {
  pageId: string;
  revision: string;
  finished: boolean;
}

export interface ReaderPrefs {
  largeText: boolean;
  reducedMotion: boolean;
}

export const DEFAULT_PREFS: ReaderPrefs = {
  largeText: false,
  reducedMotion: false,
};

/** The bits of Web Storage we use (so tests can pass a fake). */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** Read a bookmark. Anything malformed counts as no bookmark. */
export function parseBookmark(raw: string | null): Bookmark | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object') return null;
    const { pageId, revision, finished } = data as Record<string, unknown>;
    if (typeof pageId !== 'string' || pageId.length === 0) return null;
    return {
      pageId,
      revision: typeof revision === 'string' ? revision : '',
      finished: finished === true,
    };
  } catch {
    return null;
  }
}

/** Where a bookmark points in this edition: a page index, or 0 (the cover). */
export function resumeIndex(
  edition: Edition,
  bookmark: Bookmark | null
): number {
  if (!bookmark) return 0;
  const index = edition.pages.findIndex((page) => page.id === bookmark.pageId);
  return index < 0 ? 0 : index;
}

export function parsePrefs(raw: string | null): ReaderPrefs {
  if (!raw) return { ...DEFAULT_PREFS };
  try {
    const data = JSON.parse(raw) as Record<string, unknown> | null;
    return {
      largeText: data?.largeText === true,
      reducedMotion: data?.reducedMotion === true,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

/** The browser's localStorage, or null when it can't be reached at all. */
export function browserStorage(): StorageLike | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * A small wrapper that never throws. `ok` turns false after the first
 * failed save, so the reader can show its "can't save here" notice once.
 * Values are also kept in memory, so reading back works even then.
 */
export function createSafeStore(storage: StorageLike | null) {
  const memory = new Map<string, string>();
  let ok = storage !== null;
  return {
    get(key: string): string | null {
      if (memory.has(key)) return memory.get(key) ?? null;
      if (!storage) return null;
      try {
        return storage.getItem(key);
      } catch {
        ok = false;
        return null;
      }
    },
    set(key: string, value: string): boolean {
      memory.set(key, value);
      if (!storage) return false;
      try {
        storage.setItem(key, value);
        return true;
      } catch {
        ok = false;
        return false;
      }
    },
    get ok() {
      return ok;
    },
  };
}

export type SafeStore = ReturnType<typeof createSafeStore>;
