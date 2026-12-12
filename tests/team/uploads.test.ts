import { describe, expect, it } from 'vitest';
import {
  checkGameHtml,
  extensionOf,
  slugify,
  uniqueSlug,
} from '@/lib/team/checks';
import { buildGameEntry } from '@/lib/team/entry';
import { allGames } from '@/lib/content/games';
import uploaded from '@/lib/content/uploaded-games.json';

const page = (body: string) =>
  `<!DOCTYPE html><html><body>${body}</body></html>`;

describe('upload checks', () => {
  it('finds nothing in a plain self-contained game', () => {
    expect(
      checkGameHtml(
        page('<button id="go">Go</button><script>let score = 0;</script>')
      )
    ).toEqual([]);
  });

  it('names the other websites a game loads files from', () => {
    const warnings = checkGameHtml(
      page(
        '<script src="https://cdn.example.com/lib.js"></script><link rel="stylesheet" href="//fonts.example.org/a.css">'
      )
    );
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('cdn.example.com');
    expect(warnings[0]).toContain('fonts.example.org');
  });

  it('flags trackers, network calls, forms, outside links and browser saving', () => {
    const warnings = checkGameHtml(
      page(
        `<script>gtag('config'); fetch('/x'); localStorage.setItem('hi', 1);</script>
         <form><input name="email"></form><a href="https://example.com">More</a>`
      )
    );
    expect(warnings.join(' ')).toMatch(/trackers/);
    expect(warnings.join(' ')).toMatch(/fetches data/);
    expect(warnings.join(' ')).toMatch(/has a form/);
    expect(warnings.join(' ')).toMatch(/links that leave/);
    expect(warnings.join(' ')).toMatch(/save progress/);
  });

  it('notices a file that is not a whole page', () => {
    expect(checkGameHtml('<div>hi</div>')[0]).toMatch(/whole web page/);
  });
});

describe('slugs', () => {
  it('makes URL-safe slugs', () => {
    expect(slugify('Fraction Frenzy!')).toBe('fraction-frenzy');
    expect(slugify('  Café & Cards  ')).toBe('cafe-and-cards');
    expect(slugify('***')).toBe('');
  });

  it('adds a number when a slug is taken', () => {
    const taken = new Set(['math-dash', 'math-dash-2']);
    expect(uniqueSlug('math-dash', (slug) => taken.has(slug))).toBe(
      'math-dash-3'
    );
    expect(uniqueSlug('', () => false)).toBe('uploaded-game');
  });

  it('reads file extensions', () => {
    expect(extensionOf('Game.HTML')).toBe('html');
    expect(extensionOf('card.jpeg')).toBe('jpeg');
    expect(extensionOf('noext')).toBe('');
  });
});

describe('published uploads', () => {
  it('build an entry with files under /games/uploads and /games/thumbnails', () => {
    const entry = buildGameEntry(
      'fraction-frenzy',
      {
        title: 'Fraction Frenzy',
        subject: 'math',
        kind: 'game',
        grades: '3–4',
        difficulty: 'medium',
        description: 'Match fractions.',
        skills: ['Fractions'],
        estimatedTime: '10 mins',
      },
      'png'
    );
    expect(entry.htmlPath).toBe('/games/uploads/fraction-frenzy.html');
    expect(entry.thumbnail).toBe('/games/thumbnails/fraction-frenzy.png');
    expect(entry).not.toHaveProperty('sandboxed');
  });

  it('always play locked, from /games/uploads/', () => {
    const slugs = new Set(
      (uploaded as { slug: string }[]).map((game) => game.slug)
    );
    const games = allGames.filter((game) => slugs.has(game.slug));
    expect(games).toHaveLength(slugs.size);
    for (const game of games) {
      expect(game.sandboxed).toBe(true);
      expect(game.htmlPath.startsWith('/games/uploads/')).toBe(true);
    }
  });

  it('are the only games that play locked', () => {
    const slugs = new Set(
      (uploaded as { slug: string }[]).map((game) => game.slug)
    );
    expect(
      allGames.filter((game) => game.sandboxed && !slugs.has(game.slug))
    ).toEqual([]);
  });
});
