/**
 * The whole book opens only in the local full-book preview
 * (`npm run dev:full-book`), never in a built site, and the private files
 * can't be reached by any other path.
 */
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import { join, resolve } from 'path';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  fullBooksEnabled,
  getFullEdition,
  readFullPicture,
} from '@/lib/books/fullEdition';
import { GET } from '@/app/books/[slug]/read/full/[file]/route';
import { getSampleEdition } from '@/lib/books/editions';
import { validateEdition } from '@/lib/books/validate';
import { jpegSize } from '@/lib/books/jpegSize';
import { allGames } from '@/lib/content/games';
import type { Edition, StoryPage } from '@/lib/books/types';

// A made-up book in a temporary folder, so the tests never need the real
// (private) text.
let dir = '';
const fakeEdition: Edition = {
  slug: 'the-plant-doctor',
  mode: 'full',
  revision: 'test',
  pages: getSampleEdition('the-plant-doctor')!.pages,
};

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), 'full-books-'));
  mkdirSync(join(dir, 'the-plant-doctor'));
  writeFileSync(
    join(dir, 'the-plant-doctor', 'edition.json'),
    JSON.stringify(fakeEdition)
  );
  writeFileSync(join(dir, 'the-plant-doctor', 'p04.jpg'), 'fake picture');
  writeFileSync(join(dir, 'the-plant-doctor', 'notes.txt'), 'private notes');
});

afterEach(() => vi.unstubAllEnvs());

function openPreview() {
  vi.stubEnv('NODE_ENV', 'development');
  vi.stubEnv('READER_FULL_BOOKS', '1');
  vi.stubEnv('READER_FULL_BOOKS_DIR', dir);
}

const request = (file: string, slug = 'the-plant-doctor') =>
  GET(new Request(`http://x/books/${slug}/read/full/${file}`), {
    params: { slug, file },
  });

describe('local full-book preview', () => {
  it('is off unless both npm run dev and READER_FULL_BOOKS=1', () => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('READER_FULL_BOOKS', '');
    expect(fullBooksEnabled()).toBe(false);
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('READER_FULL_BOOKS', '1');
    expect(fullBooksEnabled()).toBe(false);
    openPreview();
    expect(fullBooksEnabled()).toBe(true);
  });

  it('reads the full edition and its pictures when on', async () => {
    openPreview();
    expect((await getFullEdition('the-plant-doctor'))?.mode).toBe('full');
    const response = await request('p04.jpg');
    expect(response.status).toBe(200);
    expect(response.headers.get('Content-Type')).toBe('image/jpeg');
    expect(response.headers.get('Cache-Control')).toContain('no-store');
  });

  it('gives nothing on a built site, even with the files and the setting', async () => {
    openPreview();
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(await getFullEdition('the-plant-doctor')).toBeUndefined();
    expect(await readFullPicture('the-plant-doctor', 'p04.jpg')).toBeNull();
    expect((await request('p04.jpg')).status).toBe(404);
  });

  it('serves only page pictures, never other files or other folders', async () => {
    openPreview();
    for (const file of [
      'edition.json',
      'notes.txt',
      '..%2Fedition.json',
      '../p04.jpg',
      'p4.jpg',
      'p99.jpg',
    ]) {
      expect((await request(file)).status).toBe(404);
    }
    expect((await request('p04.jpg', '../the-plant-doctor')).status).toBe(404);
    expect(await getFullEdition('..')).toBeUndefined();
  });

  it('ignores a file that is not a full edition of that book', async () => {
    openPreview();
    writeFileSync(
      join(dir, 'the-plant-doctor', 'edition.json'),
      JSON.stringify({ ...fakeEdition, mode: 'sample' })
    );
    expect(await getFullEdition('the-plant-doctor')).toBeUndefined();
    writeFileSync(
      join(dir, 'the-plant-doctor', 'edition.json'),
      JSON.stringify(fakeEdition)
    );
  });
});

// When the private book is on this machine (after the --full conversion),
// check it like any edition. On Vercel and in CI it is absent and skipped.
const PRIVATE = resolve(__dirname, '../../private-books/the-plant-doctor');
describe.skipIf(!existsSync(join(PRIVATE, 'edition.json')))(
  'the private Plant Doctor full edition',
  () => {
    const edition: Edition = existsSync(join(PRIVATE, 'edition.json'))
      ? JSON.parse(readFileSync(join(PRIVATE, 'edition.json'), 'utf8'))
      : fakeEdition;

    it('passes the release checks with its real pictures', () => {
      const errors = validateEdition(edition, {
        gameExists: (slug) => allGames.some((game) => game.slug === slug),
        pictureSize: (src) => {
          const file = join(PRIVATE, src.split('/').pop()!);
          return existsSync(file) ? jpegSize(readFileSync(file)) : null;
        },
      });
      expect(errors).toEqual([]);
    });

    it('has the cover, 16 story pages and More to explore', () => {
      expect(edition.pages.map((page) => page.id)).toEqual([
        'cover',
        ...Array.from(
          { length: 16 },
          (_, i) => `p${String(i + 1).padStart(2, '0')}`
        ),
        'explore',
      ]);
      const p10 = edition.pages[10] as StoryPage;
      expect(p10.activity).toMatchObject({ kind: 'choice', correct: 0 });
      const p16 = edition.pages[16] as StoryPage;
      expect(p16.heading).toBe('The true story');
      expect(p16.gameSlug).toBe('seeds-of-genius');
      expect(p16.paragraphs.join(' ')).not.toMatch(/Play Seeds of Genius/);
    });

    it('keeps the first three pages the same as the public sample', () => {
      const sample = getSampleEdition('the-plant-doctor')!;
      for (const page of sample.pages) {
        const full = edition.pages.find((other) => other.id === page.id)!;
        expect({ ...full, picture: undefined }).toEqual({
          ...page,
          picture: undefined,
        });
      }
    });
  }
);
