import { describe, expect, it } from 'vitest';
import {
  bookmarkKey,
  createSafeStore,
  parseBookmark,
  parsePrefs,
  resumeIndex,
  type StorageLike,
} from '@/lib/books/progress';
import { getSampleEdition } from '@/lib/books/editions';

const edition = getSampleEdition('the-plant-doctor')!;

describe('bookmarks', () => {
  it('uses one key per book and edition', () => {
    expect(bookmarkKey('the-plant-doctor', 'sample')).toBe(
      'la:reader:v1:the-plant-doctor:sample'
    );
    expect(bookmarkKey('the-plant-doctor', 'full')).not.toBe(
      bookmarkKey('the-plant-doctor', 'sample')
    );
  });

  it('treats malformed records as no bookmark', () => {
    for (const raw of [
      null,
      '',
      'not json',
      '42',
      'null',
      '[]',
      '{"pageId":3}',
      '{"pageId":""}',
    ]) {
      expect(parseBookmark(raw)).toBeNull();
    }
  });

  it('reads a good record', () => {
    expect(
      parseBookmark('{"pageId":"p02","revision":"r1","finished":true}')
    ).toEqual({ pageId: 'p02', revision: 'r1', finished: true });
  });

  it('matches pages by id, even after the book changes revision', () => {
    const bookmark = {
      pageId: 'p02',
      revision: 'an-older-one',
      finished: false,
    };
    expect(resumeIndex(edition, bookmark)).toBe(2);
  });

  it('starts at the cover for an id that no longer exists', () => {
    expect(
      resumeIndex(edition, { pageId: 'p14', revision: '', finished: false })
    ).toBe(0);
    expect(resumeIndex(edition, null)).toBe(0);
  });
});

describe('preferences', () => {
  it('defaults safely', () => {
    expect(parsePrefs(null)).toEqual({
      largeText: false,
      reducedMotion: false,
    });
    expect(parsePrefs('{oops')).toEqual({
      largeText: false,
      reducedMotion: false,
    });
    expect(parsePrefs('{"largeText":true,"reducedMotion":"yes"}')).toEqual({
      largeText: true,
      reducedMotion: false,
    });
  });
});

describe('blocked storage', () => {
  it('keeps working in memory and reports the failure', () => {
    const blocked: StorageLike = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    const store = createSafeStore(blocked);
    expect(store.get('a')).toBeNull();
    expect(store.set('a', '1')).toBe(false);
    expect(store.ok).toBe(false);
    expect(store.get('a')).toBe('1');
  });

  it('works with no storage at all', () => {
    const store = createSafeStore(null);
    expect(store.set('a', '1')).toBe(false);
    expect(store.get('a')).toBe('1');
  });
});
