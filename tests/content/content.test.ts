import { existsSync, readFileSync, readdirSync, statSync } from 'fs';
import { basename, join, resolve } from 'path';
import { describe, expect, it } from 'vitest';
import {
  allGames,
  flaggedGames,
  gameFilesPath,
  games,
  homeFeaturedSlugs,
  liveSubjects,
} from '@/lib/content/games';
import { books } from '@/lib/content/books';
import { posts } from '@/lib/content/blog';
import { subjects } from '@/lib/content/subjects';
import { iconNames } from '@/components/icons/art';

const publicDir = resolve(__dirname, '../../public');
const subjectIds = new Set(subjects.map((subject) => subject.id));

function duplicates(values: string[]): string[] {
  return values.filter((value, index) => values.indexOf(value) !== index);
}

describe('public content data', () => {
  it('menus list exactly the subjects that have games', () => {
    const withGames = subjects.filter((subject) =>
      games.some((game) => game.subject === subject.id)
    );
    expect(liveSubjects.map((s) => s.id)).toEqual(withGames.map((s) => s.id));
    expect(liveSubjects.length).toBeGreaterThan(0);
  });

  it('every game points at an HTML file that exists in public/', () => {
    const missing = games
      .filter((game) => !existsSync(resolve(publicDir, `.${game.htmlPath}`)))
      .map((game) => `${game.slug} -> ${game.htmlPath}`);
    expect(missing).toEqual([]);
  });

  it('every game has a card picture that exists in public/', () => {
    const missing = games
      .filter((game) => !existsSync(resolve(publicDir, `.${game.thumbnail}`)))
      .map(
        (game) =>
          `${game.slug} -> ${game.thumbnail} (run: npm run thumbnails -- --only ${game.slug})`
      );
    expect(missing).toEqual([]);
  });

  it('every homepage spotlight picture exists in public/', () => {
    const missing = games
      .filter(
        (game) =>
          game.spotlightImage &&
          !existsSync(resolve(publicDir, `.${game.spotlightImage.src}`))
      )
      .map((game) => `${game.slug} -> ${game.spotlightImage?.src}`);
    expect(missing).toEqual([]);
  });

  it('game and book slugs are unique across the site', () => {
    expect(duplicates(games.map((game) => game.slug))).toEqual([]);
    expect(duplicates(books.map((book) => book.slug))).toEqual([]);
  });

  it('game slugs are URL-safe', () => {
    for (const game of games) {
      expect(game.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('every game and book uses a known subject', () => {
    for (const item of [...games, ...books]) {
      expect(subjectIds.has(item.subject)).toBe(true);
    }
  });

  it('every homepage featured game exists', () => {
    const slugs = new Set(games.map((game) => game.slug));
    for (const slug of homeFeaturedSlugs) {
      expect(slugs.has(slug), `featured game "${slug}"`).toBe(true);
    }
    expect(new Set(homeFeaturedSlugs).size).toBe(homeFeaturedSlugs.length);
  });

  it('every book companion game exists (hidden games count)', () => {
    const allSlugs = new Set(allGames.map((game) => game.slug));
    const broken = books.flatMap((book) =>
      book.companionGameSlugs
        .filter((slug) => !allSlugs.has(slug))
        .map((slug) => `${book.slug} -> ${slug}`)
    );
    expect(broken).toEqual([]);
  });

  it('every book image that is set exists in public/', () => {
    const images = books.flatMap((book) => [
      ...(book.coverImage ? [book.coverImage] : []),
      ...book.samplePages,
    ]);
    const missing = images.filter(
      (path) => !existsSync(resolve(publicDir, `.${path}`))
    );
    expect(missing).toEqual([]);
  });
});

describe('games in development (behind a Vercel Flag)', () => {
  it('point at an HTML file and a card picture that exist in public/', () => {
    const missing = flaggedGames.flatMap((game) =>
      [game.htmlPath, game.thumbnail]
        .filter((path) => !existsSync(resolve(publicDir, `.${path}`)))
        .map((path) => `${game.slug} -> ${path}`)
    );
    expect(missing).toEqual([]);
  });

  it('use flag keys Vercel accepts, each for one game', () => {
    const keys = flaggedGames.map((game) => game.flag!);
    for (const key of keys) expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(duplicates(keys)).toEqual([]);
  });

  it('have slugs no other game uses, and use known subjects', () => {
    expect(duplicates(allGames.map((game) => game.slug))).toEqual([]);
    for (const game of flaggedGames) {
      expect(game.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(subjectIds.has(game.subject)).toBe(true);
    }
  });

  it('stay out of the published list, the homepage and the menus', () => {
    const published = new Set(games.map((game) => game.slug));
    for (const game of flaggedGames) {
      expect(published.has(game.slug), game.slug).toBe(false);
      expect(homeFeaturedSlugs.includes(game.slug), game.slug).toBe(false);
    }
  });

  it("don't share their files with a published game", () => {
    // The middleware answers "not found" for a flagged game's files while
    // its flag is off, so a published game must never live there too.
    const clashes = flaggedGames.flatMap((flagged) => {
      const path = gameFilesPath(flagged);
      return games
        .filter((game) =>
          path.endsWith('/')
            ? game.htmlPath.startsWith(path)
            : game.htmlPath === path
        )
        .map((game) => `${flagged.slug} and ${game.slug}`);
    });
    expect(clashes).toEqual([]);
  });
});

describe('rebuilt games (Adventure Kit)', () => {
  const rebuilt = [...games, ...flaggedGames].filter((game) =>
    game.htmlPath.startsWith('/games/play/')
  );
  const emoji = /(?![©®])\p{Extended_Pictographic}/u;

  function filesOf(htmlPath: string): string[] {
    const html = resolve(publicDir, `.${htmlPath}`);
    const text = readFileSync(html, 'utf8');
    const refs = [
      ...text.matchAll(/(?:src|href)="(\.\.\/assets\/[^"]+)"/g),
    ].map((m) => resolve(html, '..', m[1]));
    return [html, ...refs];
  }

  it('there is at least one rebuilt game', () => {
    expect(rebuilt.length).toBeGreaterThan(0);
  });

  it('use original art, not emoji', () => {
    const found = rebuilt.flatMap((game) =>
      filesOf(game.htmlPath)
        .filter((file) => emoji.test(readFileSync(file, 'utf8')))
        .map((file) => `${game.slug}: ${basename(file)}`)
    );
    expect(found).toEqual([]);
  });

  it('load nothing from other websites (no fonts, trackers or CDNs)', () => {
    const found = rebuilt.flatMap((game) =>
      filesOf(game.htmlPath).flatMap((file) =>
        [...readFileSync(file, 'utf8').matchAll(/https?:\/\/[^\s"'`)]+/g)]
          .map((m) => m[0])
          .filter((url) => !url.startsWith('http://www.w3.org/'))
          .map((url) => `${game.slug}: ${basename(file)} -> ${url}`)
      )
    );
    expect(found).toEqual([]);
  });
});

describe('blog posts', () => {
  const blogDir = resolve(__dirname, '../../content/blog');

  it('post slugs are unique and URL-safe', () => {
    expect(duplicates(posts.map((post) => post.slug))).toEqual([]);
    for (const post of posts) {
      expect(post.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('every post has its Markdown file in content/blog/', () => {
    const missing = posts
      .filter((post) => !existsSync(join(blogDir, `${post.slug}.md`)))
      .map((post) => `${post.slug} -> content/blog/${post.slug}.md`);
    expect(missing).toEqual([]);
  });

  it('every post has a real publish date (YYYY-MM-DD)', () => {
    for (const post of posts) {
      expect(post.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(
        new Date(`${post.publishedAt}T00:00:00Z`).toISOString().slice(0, 10)
      ).toBe(post.publishedAt);
    }
  });

  it('every post uses an icon from the Learning Adventures set', () => {
    for (const post of posts) {
      expect(iconNames).toContain(post.icon);
    }
  });

  it('post text has no emojis or text arrows', () => {
    const emoji = /(?![©®])\p{Extended_Pictographic}|[←→✓✔]/u;
    const found = readdirSync(blogDir)
      .filter((name) => name.endsWith('.md'))
      .flatMap((name) =>
        readFileSync(join(blogDir, name), 'utf8')
          .split('\n')
          .flatMap((line, index) =>
            emoji.test(line) ? [`${name}:${index + 1}`] : []
          )
      );
    expect(found).toEqual([]);
  });
});

describe('site icons', () => {
  it('every subject uses an icon from the Learning Adventures set', () => {
    for (const subject of subjects) {
      expect(iconNames).toContain(subject.icon);
    }
  });

  it('public pages use SiteIcon/UiIcon instead of emojis and text arrows', () => {
    // Public-site source files. SocialProof.tsx is left out because it is not
    // rendered (see components/demo/DemoLanding.tsx). © and ® are allowed.
    const roots = [
      'components/home',
      'components/play',
      'components/books',
      'components/demo',
      'components/blog',
      'components/newsletter',
      'components/rift-crew',
      'components/Header.tsx',
      'components/Footer.tsx',
      'components/ContentPage.tsx',
      'app/page.tsx',
      'app/games',
      'app/subjects',
      'app/books',
      'app/demo',
      'app/blog',
      'app/newsletter',
      'app/about',
      'app/rift-crew',
      'app/privacy',
      'app/terms',
      'app/not-found.tsx',
      'lib/content',
    ].map((path) => resolve(__dirname, '../..', path));
    const skip = new Set(['SocialProof.tsx']);
    // Arrows and ticks are drawn with UiIcon too, so they count as well.
    const emoji = /(?![©®])\p{Extended_Pictographic}|[←→✓✔]/u;

    const files = roots.flatMap(function walk(path: string): string[] {
      if (statSync(path).isDirectory()) {
        return readdirSync(path).flatMap((name) => walk(join(path, name)));
      }
      return /\.tsx?$/.test(path) && !skip.has(basename(path)) ? [path] : [];
    });
    const found = files.flatMap((file) =>
      readFileSync(file, 'utf8')
        .split('\n')
        .flatMap((line, index) =>
          emoji.test(line)
            ? [`${file.split('/').slice(-2).join('/')}:${index + 1}`]
            : []
        )
    );
    expect(found).toEqual([]);
  });
});
