/**
 * The reader in a browser-like page (jsdom has no animations, so every turn
 * is instant here; the turn gate and curl have their own tests).
 */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import BookReader from '@/components/books/reader/BookReader';
import { getSampleEdition } from '@/lib/books/editions';

const edition = getSampleEdition('the-plant-doctor')!;
const KEY = 'la:reader:v1:the-plant-doctor:sample';

// jsdom has no PointerEvent; a MouseEvent with the pointer fields will do.
if (typeof window.PointerEvent === 'undefined') {
  class TestPointerEvent extends MouseEvent {
    pointerId: number;
    pointerType: string;
    isPrimary: boolean;
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 1;
      this.pointerType = init.pointerType ?? 'mouse';
      this.isPrimary = init.isPrimary ?? true;
    }
  }
  (window as unknown as { PointerEvent: unknown }).PointerEvent =
    TestPointerEvent;
}

let clock = 0;
beforeEach(() => {
  localStorage.clear();
  // Each step is "later" than the last, so the double-tap guard on instant
  // turns doesn't swallow test clicks.
  vi.spyOn(Date, 'now').mockImplementation(() => (clock += 1000));
});
afterEach(() => vi.restoreAllMocks());

function renderReader() {
  return render(
    <BookReader
      edition={edition}
      title="The Plant Doctor"
      exitHref="/books/the-plant-doctor"
      shelfHref="/books"
      storeHref={null}
    />
  );
}

const next = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Next page' }));
const counter = () =>
  screen.getByRole('button', { name: /choose a page/i }).textContent ?? '';

describe('BookReader', () => {
  it('opens on the cover with Begin, then reads through the sample', () => {
    renderReader();
    expect(
      screen.getByRole('heading', { name: 'The Plant Doctor', level: 2 })
    ).toBeInTheDocument();
    expect(screen.getByText('A Rift Crew Adventure')).toBeInTheDocument();
    expect(counter()).toContain('Cover');

    fireEvent.click(screen.getByRole('button', { name: /begin/i }));
    expect(counter()).toContain('Sample · 1 of 3');
    expect(screen.getByText(/every question counts/)).toBeInTheDocument();

    next();
    next();
    expect(counter()).toContain('Sample · 3 of 3');
    expect(JSON.parse(localStorage.getItem(KEY)!)).toMatchObject({
      pageId: 'p03',
      revision: edition.revision,
      finished: false,
    });

    // The last Next finishes the sample.
    fireEvent.click(screen.getByRole('button', { name: 'Finish sample' }));
    expect(
      screen.getByRole('dialog', { name: 'You finished the sample!' })
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to books' })).toHaveAttribute(
      'href',
      '/books'
    );
    expect(JSON.parse(localStorage.getItem(KEY)!).finished).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Read again' }));
    expect(counter()).toContain('Sample · 1 of 3');
  });

  it('never turns past either end', () => {
    renderReader();
    fireEvent.click(screen.getByRole('button', { name: 'Previous page' }));
    expect(counter()).toContain('Cover');
  });

  it('offers Continue and Start over for a saved place', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ pageId: 'p02', revision: 'old', finished: false })
    );
    renderReader();
    expect(screen.getByText(/you stopped on page 2/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
    expect(counter()).toContain('Sample · 2 of 3');
  });

  it('Start over resets only this edition', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ pageId: 'p03', revision: 'x', finished: true })
    );
    localStorage.setItem(
      'la:reader:v1:the-plant-doctor:full',
      '{"pageId":"p12"}'
    );
    renderReader();
    fireEvent.click(screen.getByRole('button', { name: 'Start over' }));
    expect(counter()).toContain('Sample · 1 of 3');
    expect(JSON.parse(localStorage.getItem(KEY)!)).toMatchObject({
      pageId: 'p01',
      finished: false,
    });
    expect(localStorage.getItem('la:reader:v1:the-plant-doctor:full')).toBe(
      '{"pageId":"p12"}'
    );
  });

  it('ignores a broken bookmark', () => {
    localStorage.setItem(KEY, '{broken');
    renderReader();
    expect(screen.getByRole('button', { name: /begin/i })).toBeInTheDocument();
  });

  it('turns with the arrow keys, but not on key repeat or with modifiers', () => {
    renderReader();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(counter()).toContain('Sample · 1 of 3');
    fireEvent.keyDown(window, { key: 'ArrowRight', repeat: true });
    fireEvent.keyDown(window, { key: 'ArrowRight', metaKey: true });
    expect(counter()).toContain('Sample · 1 of 3');
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(counter()).toContain('Cover');
  });

  it('jumps from the page picker and Escape closes it first', () => {
    renderReader();
    const counterButton = screen.getByRole('button', {
      name: /choose a page/i,
    });
    counterButton.focus();
    fireEvent.click(counterButton);
    expect(
      screen.getByRole('dialog', { name: 'Go to a page' })
    ).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(counterButton).toHaveFocus();

    fireEvent.click(counterButton);
    fireEvent.click(screen.getByRole('button', { name: /^page 3/i }));
    expect(counter()).toContain('Sample · 3 of 3');
  });

  it('a double tap on an instant turn moves one page', () => {
    vi.spyOn(Date, 'now').mockReturnValue(5_000_000);
    renderReader();
    fireEvent.click(screen.getByRole('button', { name: /begin/i }));
    next();
    next();
    expect(counter()).toContain('Sample · 1 of 3');
  });

  it('swipes turn pages; short, vertical or two-finger drags do not', () => {
    renderReader();
    const stage =
      screen.getByRole('article').parentElement!.parentElement!.parentElement!;
    const drag = (dx: number, dy: number) => {
      fireEvent.pointerDown(stage, {
        pointerId: 1,
        pointerType: 'touch',
        clientX: 200,
        clientY: 300,
      });
      fireEvent.pointerUp(stage, {
        pointerId: 1,
        pointerType: 'touch',
        clientX: 200 + dx,
        clientY: 300 + dy,
      });
    };
    drag(-30, 0);
    expect(counter()).toContain('Cover');
    drag(-60, 80);
    expect(counter()).toContain('Cover');
    drag(-80, 10);
    expect(counter()).toContain('Sample · 1 of 3');
    drag(80, 0);
    expect(counter()).toContain('Cover');

    fireEvent.pointerDown(stage, {
      pointerId: 1,
      pointerType: 'touch',
      clientX: 200,
      clientY: 300,
    });
    fireEvent.pointerDown(stage, {
      pointerId: 2,
      pointerType: 'touch',
      clientX: 260,
      clientY: 300,
    });
    fireEvent.pointerUp(stage, {
      pointerId: 1,
      pointerType: 'touch',
      clientX: 100,
      clientY: 300,
    });
    fireEvent.pointerUp(stage, {
      pointerId: 2,
      pointerType: 'touch',
      clientX: 160,
      clientY: 300,
    });
    expect(counter()).toContain('Cover');
  });

  it('page 3: the find-it activity answers from the list, with no score', () => {
    renderReader();
    fireEvent.click(screen.getByRole('button', { name: /choose a page/i }));
    fireEvent.click(screen.getByRole('button', { name: /^page 3/i }));
    expect(
      screen.getByText('Something strange is in the greenhouse. Tap it!')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'The watering cans' }));
    expect(screen.getByText(/Not that\. Keep looking\./)).toBeInTheDocument();
    // Navigation stays available while answering.
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();

    fireEvent.click(
      screen.getByRole('button', { name: 'The gold line by the potting bench' })
    );
    expect(
      screen.getByText(/Rift found\. Logged\. Definitely something\./)
    ).toBeInTheDocument();
  });

  it('keeps reading in memory when the device blocks saving', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    renderReader();
    fireEvent.click(screen.getByRole('button', { name: /begin/i }));
    expect(counter()).toContain('Sample · 1 of 3');
    expect(screen.getByRole('status')).toHaveTextContent(
      /won't save your place/
    );
  });

  it('shows the description and Try again when a picture fails', async () => {
    renderReader();
    const img = screen.getByAltText(/kneel with young George/);
    await act(async () => {
      fireEvent.error(img);
    });
    expect(screen.getByText(/the picture didn't load/i)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Try again' })
    ).toBeInTheDocument();
  });
});
