/**
 * The reader with a whole book: the page 10 style question, a heading, the
 * game links at the end, and a saved place that never touches the sample's.
 * The book here is made up, so the tests never need the private text.
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import BookReader from '@/components/books/reader/BookReader';
import BackToStoryLink from '@/components/play/BackToStoryLink';
import { getSampleEdition } from '@/lib/books/editions';
import type { Edition, ReaderPage } from '@/lib/books/types';

const sample = getSampleEdition('the-plant-doctor')!;
const picture =
  sample.pages[1].kind === 'story' ? sample.pages[1].picture : null!;

const fullPages: ReaderPage[] = [
  ...sample.pages,
  {
    kind: 'story',
    id: 'p04',
    number: 4,
    picture,
    paragraphs: ['A made-up page with a question.'],
    activity: {
      kind: 'choice',
      prompt: 'Why is the grass green?',
      options: ['It is made of paint', 'It has chlorophyll'],
      correct: 1,
      speaker: 'George',
      success: 'That is it.',
      retry: 'Look again.',
    },
  },
  {
    kind: 'story',
    id: 'p05',
    number: 5,
    heading: 'The true story',
    picture,
    paragraphs: ['A made-up true story.'],
    gameSlug: 'seeds-of-genius',
  },
  { kind: 'explore', id: 'explore', gameSlug: 'seeds-of-genius' },
];
const full: Edition = {
  slug: 'the-plant-doctor',
  mode: 'full',
  revision: 'test',
  pages: fullPages,
};

const games = {
  'seeds-of-genius': {
    slug: 'seeds-of-genius',
    title: 'Seeds of Genius',
    href: '/games/seeds-of-genius?from=the-plant-doctor',
    thumbnail: '/games/thumbnails/seeds-of-genius.jpg',
  },
};

let clock = 0;
beforeEach(() => {
  localStorage.clear();
  vi.spyOn(Date, 'now').mockImplementation(() => (clock += 1000));
});
afterEach(() => vi.restoreAllMocks());

const next = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
const counter = () =>
  screen.getByRole('button', { name: /choose a page/i }).textContent ?? '';

function renderFull() {
  return render(
    <BookReader
      edition={full}
      title="The Plant Doctor"
      exitHref="/books/the-plant-doctor"
      shelfHref="/books"
      storeHref={null}
      games={games}
    />
  );
}

describe('BookReader with the whole book', () => {
  it('numbers pages without "Sample" and asks the choice question', () => {
    renderFull();
    fireEvent.click(screen.getByRole('button', { name: /begin/i }));
    expect(counter()).toContain('Page 1 of 5');
    for (let i = 0; i < 3; i += 1) next();
    expect(counter()).toContain('Page 4 of 5');
    expect(screen.getByText('George asks')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'It is made of paint' })
    );
    expect(screen.getByText('Look again.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'It has chlorophyll' }));
    expect(screen.getByText('That is it.')).toBeInTheDocument();
  });

  it('shows the heading and links to the game with a way back', () => {
    renderFull();
    fireEvent.click(screen.getByRole('button', { name: /begin/i }));
    for (let i = 0; i < 4; i += 1) next();
    expect(
      screen.getByRole('heading', { name: 'The true story' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /play seeds of genius/i })
    ).toHaveAttribute('href', '/games/seeds-of-genius?from=the-plant-doctor');

    next();
    expect(counter()).toContain('More to explore');
    expect(
      screen.getByRole('link', { name: /play seeds of genius/i })
    ).toBeInTheDocument();
  });

  it('saves its place apart from the free sample', () => {
    const sampleKey = 'la:reader:v1:the-plant-doctor:sample';
    const sampleMark = JSON.stringify({
      pageId: 'p02',
      revision: sample.revision,
      finished: false,
    });
    localStorage.setItem(sampleKey, sampleMark);

    renderFull();
    fireEvent.click(screen.getByRole('button', { name: /begin/i }));
    for (let i = 0; i < 4; i += 1) next();
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));

    expect(
      JSON.parse(localStorage.getItem('la:reader:v1:the-plant-doctor:full')!)
    ).toMatchObject({ pageId: 'explore', finished: true });
    expect(localStorage.getItem(sampleKey)).toBe(sampleMark);
  });
});

describe('coming back from the game', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('?resume=1 opens straight on the saved page, then drops the query', () => {
    localStorage.setItem(
      'la:reader:v1:the-plant-doctor:full',
      JSON.stringify({ pageId: 'p05', revision: 'test', finished: false })
    );
    window.history.replaceState(
      null,
      '',
      '/books/the-plant-doctor/read?resume=1'
    );
    renderFull();
    expect(counter()).toContain('Page 5 of 5');
    expect(window.location.search).toBe('');
  });

  it('?resume=1 with no saved place stays on the cover', () => {
    window.history.replaceState(
      null,
      '',
      '/books/the-plant-doctor/read?resume=1'
    );
    renderFull();
    expect(counter()).toContain('Cover');
  });
});

describe('BackToStoryLink', () => {
  afterEach(() => window.history.replaceState(null, '', '/'));

  it('shows only when the child came from that book', () => {
    window.history.replaceState(
      null,
      '',
      '/games/seeds-of-genius?from=the-plant-doctor'
    );
    const { unmount } = render(
      <BackToStoryLink
        bookSlug="the-plant-doctor"
        bookTitle="The Plant Doctor"
      />
    );
    expect(
      screen.getByRole('link', { name: 'Back to The Plant Doctor' })
    ).toHaveAttribute('href', '/books/the-plant-doctor/read?resume=1');
    unmount();

    window.history.replaceState(null, '', '/games/seeds-of-genius?from=evil');
    render(
      <BackToStoryLink
        bookSlug="the-plant-doctor"
        bookTitle="The Plant Doctor"
      />
    );
    expect(screen.queryByRole('link')).toBeNull();
  });
});
