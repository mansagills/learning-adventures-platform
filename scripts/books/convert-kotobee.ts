/**
 * Convert an illustrated HTML book (the ebook editor's import files) into a
 * reader edition.
 *
 *   npx tsx scripts/books/convert-kotobee.ts the-plant-doctor <source-folder>
 *   npx tsx scripts/books/convert-kotobee.ts the-plant-doctor <source-folder> --full
 *
 * <source-folder> holds 00-cover.html, 01-page-01.html ... and images/. It
 * is the private book source and stays outside the repo.
 *
 * Without --full, only the pages on the title's sample allowlist are
 * written, into the site (they ship in the public build):
 *   - lib/books/editions/<slug>.sample.ts (text, alt text, activities)
 *   - public/books/<slug>/read/<id>.jpg   (the pictures, copied unchanged)
 *
 * With --full, the whole book (cover, every story page and "More to
 * explore") is written to private-books/<slug>/ (edition.json and the
 * pictures). That folder is in .gitignore and is read only by the local
 * full-book preview (lib/books/fullEdition.ts), never by the public build.
 *
 * The combined preview file and the editor's dashed boxes are skipped.
 */

import { execFileSync } from 'child_process';
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'fs';
import { join, resolve } from 'path';
import { jpegSize } from '../../lib/books/jpegSize';
import type { Edition, Picture, ReaderPage } from '../../lib/books/types';
import { plantDoctor, type TitleConfig } from './titles/the-plant-doctor';

const TITLES: Record<string, TitleConfig> = {
  [plantDoctor.slug]: plantDoctor,
};

const ROOT = resolve(__dirname, '../..');

function decode(text: string): string {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function readFigure(
  html: string,
  file: string
): { image: string; alt: string } {
  const match = html.match(/<img\s+src="([^"]+)"\s+alt="([^"]*)"/);
  if (!match) throw new Error(`${file}: no figure image`);
  return { image: match[1], alt: decode(match[2]) };
}

interface SourceFiles {
  dir: string;
  files: string[];
}

function sourceFile(source: SourceFiles, id: string): string {
  const file =
    id === 'cover'
      ? source.files.find((name) => name.startsWith('00-cover'))
      : source.files.find((name) => name.endsWith(`page-${id.slice(1)}.html`));
  if (!file) throw new Error(`No source file for page ${id}`);
  return file;
}

/** Story page ids in the source, in order: p01, p02 ... */
function storyIds(source: SourceFiles): string[] {
  return source.files
    .map((name) => name.match(/^\d\d-page-(\d\d)\.html$/)?.[1])
    .filter((n): n is string => Boolean(n))
    .sort()
    .map((n) => `p${n}`);
}

/**
 * Read one page of the source. `copyPicture` saves the page's picture and
 * returns the address the reader will load it from.
 */
function readPage(
  source: SourceFiles,
  id: string,
  title: TitleConfig,
  copyPicture: (from: string, id: string) => string
): ReaderPage {
  const file = sourceFile(source, id);
  const html = readFileSync(join(source.dir, file), 'utf8');
  const figure = readFigure(html, file);
  const bytes = readFileSync(join(source.dir, figure.image));
  const size = jpegSize(bytes);
  if (!size) throw new Error(`${file}: ${figure.image} is not a JPEG`);
  const picture: Picture = {
    src: copyPicture(join(source.dir, figure.image), id),
    alt: figure.alt,
    ...size,
  };

  if (id === 'cover') {
    const subtitle = html.match(/<p class="subtitle">([\s\S]*?)<\/p>/);
    return {
      kind: 'cover',
      id,
      picture,
      subtitle: subtitle ? decode(subtitle[1]) : '',
    };
  }
  // A paragraph holding a link (page 16's "Play Seeds of Genius") becomes a
  // game button, set in the title's gameLinks.
  const paragraphs = Array.from(
    html.matchAll(/<p class="page-text">([\s\S]*?)<\/p>/g),
    (m) => m[1]
  )
    .filter((inner) => !/<a\s/i.test(inner))
    .map(decode);
  const heading = html.match(/<h2>([\s\S]*?)<\/h2>/);
  const activity = title.activities[id];
  const gameSlug = title.gameLinks[id];
  return {
    kind: 'story',
    id,
    number: Number(id.slice(1)),
    ...(heading ? { heading: decode(heading[1]) } : {}),
    picture,
    paragraphs,
    ...(activity ? { activity } : {}),
    ...(gameSlug ? { gameSlug } : {}),
  };
}

function writeSample(source: SourceFiles, title: TitleConfig) {
  const { slug } = title;
  const outDir = join(ROOT, 'public/books', slug, 'read');
  mkdirSync(outDir, { recursive: true });
  const pages = title.samplePages.map((id) =>
    readPage(source, id, title, (from, pageId) => {
      copyFileSync(from, join(outDir, `${pageId}.jpg`));
      return `/books/${slug}/read/${pageId}.jpg`;
    })
  );
  const allowed = new Set(title.samplePages);
  for (const id of [
    ...Object.keys(title.activities),
    ...Object.keys(title.gameLinks),
  ]) {
    if (!allowed.has(id)) console.log(`${id} is not in the sample: skipped`);
  }

  const edition: Edition = {
    slug,
    mode: 'sample',
    revision: title.revision,
    pages,
  };
  const name = slug.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
  const out = `/**
 * ${slug}: the free sample edition for the reader.
 * Made by scripts/books/convert-kotobee.ts from the illustrated HTML edition;
 * run it again rather than editing by hand.
 */

import type { Edition } from '../types';

export const ${name}Sample: Edition = ${JSON.stringify(edition, null, 2)};
`;
  const outFile = join(ROOT, 'lib/books/editions', `${slug}.sample.ts`);
  writeFileSync(outFile, out);
  execFileSync('npx', ['prettier', '--write', outFile], { stdio: 'ignore' });
  console.log(
    `Wrote ${outFile} (${pages.length} pages) and ${pages.length} pictures`
  );
}

function writeFull(source: SourceFiles, title: TitleConfig) {
  const { slug } = title;
  const outDir = join(ROOT, 'private-books', slug);
  mkdirSync(outDir, { recursive: true });
  const ids = ['cover', ...storyIds(source)];
  const pages: ReaderPage[] = ids.map((id) =>
    readPage(source, id, title, (from, pageId) => {
      copyFileSync(from, join(outDir, `${pageId}.jpg`));
      return `/books/${slug}/read/full/${pageId}.jpg`;
    })
  );
  pages.push({ kind: 'explore', id: 'explore', gameSlug: title.exploreGame });
  const edition: Edition = {
    slug,
    mode: 'full',
    revision: title.revision,
    pages,
  };
  writeFileSync(
    join(outDir, 'edition.json'),
    `${JSON.stringify(edition, null, 2)}\n`
  );
  console.log(
    `Wrote private-books/${slug}/edition.json (${pages.length} pages) and ${ids.length} pictures`
  );
}

function main() {
  const args = process.argv.slice(2);
  const full = args.includes('--full');
  const [slug, sourceArg] = args.filter((arg) => !arg.startsWith('--'));
  const title = TITLES[slug];
  if (!title || !sourceArg) {
    console.error(
      'Usage: npx tsx scripts/books/convert-kotobee.ts <slug> <source-folder> [--full]'
    );
    console.error(`Known titles: ${Object.keys(TITLES).join(', ')}`);
    process.exit(1);
  }
  const dir = resolve(sourceArg);
  const source: SourceFiles = {
    dir,
    files: readdirSync(dir).filter((name) => /^\d\d-.*\.html$/.test(name)),
  };
  if (full) writeFull(source, title);
  else writeSample(source, title);
}

main();
