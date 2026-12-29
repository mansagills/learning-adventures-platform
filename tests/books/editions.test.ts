/**
 * Every reader edition must pass the release checks, and the checks must
 * catch broken books (with the book slug and page id in the message).
 */
import { existsSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import { describe, expect, it } from 'vitest';
import { allSampleEditions, getSampleEdition } from '@/lib/books/editions';
import { validateEdition, type ValidationContext } from '@/lib/books/validate';
import { jpegSize } from '@/lib/books/jpegSize';
import type { Edition, StoryPage } from '@/lib/books/types';
import { allGames } from '@/lib/content/games';
import { getBook } from '@/lib/content/books';

const PUBLIC = resolve(__dirname, '../../public');

const ctx: ValidationContext = {
  gameExists: (slug) => allGames.some((game) => game.slug === slug),
  pictureSize: (src) => {
    const file = join(PUBLIC, src);
    return existsSync(file) ? jpegSize(readFileSync(file)) : null;
  },
};

function clone(edition: Edition): Edition {
  return JSON.parse(JSON.stringify(edition));
}

describe('reader editions', () => {
  it('every edition passes the release checks', () => {
    for (const edition of allSampleEditions()) {
      expect(validateEdition(edition, ctx)).toEqual([]);
    }
  });

  it('every edition belongs to a book in the catalog', () => {
    for (const edition of allSampleEditions()) {
      expect(getBook(edition.slug)?.slug).toBe(edition.slug);
    }
  });

  it('the Plant Doctor sample is the cover and pages 1 to 3, ending on the rift', () => {
    const edition = getSampleEdition('the-plant-doctor')!;
    expect(edition.mode).toBe('sample');
    expect(edition.pages.map((page) => page.id)).toEqual([
      'cover',
      'p01',
      'p02',
      'p03',
    ]);
    const p03 = edition.pages[3] as StoryPage;
    expect(p03.activity?.kind).toBe('find');
    expect(p03.paragraphs.join(' ')).toContain('thin gold line');
  });

  it('the public sample holds no page past the allowlist', () => {
    // A distinctive line from page 10 must never be in the sample data.
    const text = JSON.stringify(allSampleEditions());
    expect(text).not.toContain('pressed a finger into the soil');
  });
});

describe('validateEdition catches broken books', () => {
  const base = () => clone(getSampleEdition('the-plant-doctor')!);

  it('duplicate ids, numbering gaps and empty text', () => {
    const edition = base();
    edition.pages[2].id = 'p01';
    (edition.pages[3] as StoryPage).number = 5;
    (edition.pages[1] as StoryPage).paragraphs = ['  '];
    const errors = validateEdition(edition, ctx).join('\n');
    expect(errors).toContain(
      'the-plant-doctor/sample/p01: page id is used twice'
    );
    expect(errors).toContain('expected page number 3, found 5');
    expect(errors).toContain('story text must not be empty');
  });

  it('a missing cover or a cover that is not first', () => {
    const edition = base();
    edition.pages.push(edition.pages.shift()!);
    expect(validateEdition(edition, ctx).join('\n')).toContain(
      'exactly one cover'
    );
  });

  it('a missing picture, wrong size or weak alt text', () => {
    const edition = base();
    const p01 = edition.pages[1] as StoryPage;
    p01.picture.src = '/books/the-plant-doctor/read/missing.jpg';
    const p02 = edition.pages[2] as StoryPage;
    p02.picture.width = 1000;
    p02.picture.alt = 'Picture';
    const errors = validateEdition(edition, ctx).join('\n');
    expect(errors).toContain('p01: picture file is missing');
    expect(errors).toContain('p02: picture is 1344x756, edition says 1000x756');
    expect(errors).toContain('p02: alt text must describe the picture');
  });

  it('activity answers out of range and targets outside the picture', () => {
    const edition = base();
    const p03 = edition.pages[3] as StoryPage;
    if (p03.activity?.kind !== 'find') throw new Error('expected find');
    p03.activity.correct = 9;
    p03.activity.target = [0.9, 0.1, 0.2, 0.5];
    const errors = validateEdition(edition, ctx).join('\n');
    expect(errors).toContain('p03: correct answer is out of range');
    expect(errors).toContain(
      'p03: find target must sit wholly inside the picture'
    );
  });

  it('unknown games', () => {
    const edition = base();
    edition.pages.push({
      kind: 'explore',
      id: 'explore',
      gameSlug: 'no-such-game',
    });
    expect(validateEdition(edition, ctx).join('\n')).toContain(
      'explore: unknown game "no-such-game"'
    );
  });
});
