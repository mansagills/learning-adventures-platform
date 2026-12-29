/**
 * Who may open the reader while it is a preview.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/gameFlags', () => ({
  hasTesterPass: vi.fn(async () => false),
  isFlagOn: vi.fn(async () => false),
}));

import { hasTesterPass, isFlagOn } from '@/lib/gameFlags';
import { mayPreviewBooks, readerIsOpen } from '@/lib/books/access';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.mocked(hasTesterPass).mockResolvedValue(false);
  vi.mocked(isFlagOn).mockResolvedValue(false);
});

describe('reader preview access', () => {
  it('opens on Vercel preview deployments with no key', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(await mayPreviewBooks()).toBe(true);
    expect(await readerIsOpen()).toBe(true);
  });

  it('stays hidden on the live site without the tester pass or flag', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL_ENV', 'production');
    expect(await readerIsOpen()).toBe(false);
  });

  it('opens on the live site with the tester pass or the flag', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.mocked(hasTesterPass).mockResolvedValue(true);
    expect(await readerIsOpen()).toBe(true);
    vi.mocked(hasTesterPass).mockResolvedValue(false);
    vi.mocked(isFlagOn).mockResolvedValue(true);
    expect(await readerIsOpen()).toBe(true);
  });
});
