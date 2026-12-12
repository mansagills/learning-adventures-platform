import { afterEach, describe, expect, it } from 'vitest';
import {
  isTesterCookie,
  isTesterKey,
  testerCookieValue,
  testerPassEnabled,
} from '@/lib/testerPass';
import { gameFilesPath, type PlayableGame } from '@/lib/content/games';

const original = process.env.GAME_TESTER_KEY;
afterEach(() => {
  if (original === undefined) delete process.env.GAME_TESTER_KEY;
  else process.env.GAME_TESTER_KEY = original;
});

describe('tester pass', () => {
  it('is off without GAME_TESTER_KEY, or with a key that is too short', async () => {
    delete process.env.GAME_TESTER_KEY;
    expect(testerPassEnabled()).toBe(false);
    expect(await testerCookieValue()).toBeUndefined();
    expect(await isTesterKey('anything at all')).toBe(false);
    expect(await isTesterCookie('anything')).toBe(false);

    process.env.GAME_TESTER_KEY = 'short';
    expect(testerPassEnabled()).toBe(false);
    expect(await isTesterKey('short')).toBe(false);
  });

  it('accepts only the right key, and a cookie made from it', async () => {
    process.env.GAME_TESTER_KEY = 'purple otter reads maps';
    expect(testerPassEnabled()).toBe(true);
    expect(await isTesterKey('purple otter reads maps')).toBe(true);
    expect(await isTesterKey(' purple otter reads maps ')).toBe(true);
    expect(await isTesterKey('purple otter reads map')).toBe(false);
    expect(await isTesterKey(null)).toBe(false);

    const cookie = await testerCookieValue();
    expect(cookie).toMatch(/^[0-9a-f]{64}$/);
    // The cookie never holds the key itself.
    expect(cookie).not.toContain('otter');
    expect(await isTesterCookie(cookie)).toBe(true);
    expect(await isTesterCookie(undefined)).toBe(false);
    expect(await isTesterCookie('0'.repeat(64))).toBe(false);
  });

  it('stops working when the key changes', async () => {
    process.env.GAME_TESTER_KEY = 'purple otter reads maps';
    const oldCookie = await testerCookieValue();
    process.env.GAME_TESTER_KEY = 'green heron counts stars';
    expect(await isTesterCookie(oldCookie)).toBe(false);
  });
});

describe('gameFilesPath', () => {
  const game = (htmlPath: string) => ({ htmlPath }) as PlayableGame;

  it('covers the whole folder of a rebuilt game', () => {
    expect(gameFilesPath(game('/games/play/word-battler/index.html'))).toBe(
      '/games/play/word-battler/'
    );
  });

  it('covers just the file of a one-file game', () => {
    expect(gameFilesPath(game('/games/spelling-bee.html'))).toBe(
      '/games/spelling-bee.html'
    );
  });
});
