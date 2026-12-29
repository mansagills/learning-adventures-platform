/**
 * Convert an illustrated HTML book (the ebook editor's import files) into a
 * reader edition.
 *
 *   npx tsx scripts/books/convert-kotobee.ts the-plant-doctor <source-folder>
 *
 * <source-folder> holds 00-cover.html, 01-page-01.html ... and images/. It
 * is the private book source and stays outside the repo. Only the pages on
 * the title's sample allowlist are written:
 *   - lib/books/editions/<slug>.sample.ts (text, alt text, activities)
 *   - public/books/<slug>/read/<id>.jpg   (the pictures, copied unchanged)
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

function main() {
  const [slug, sourceArg] = process.argv.slice(2);
  const title = TITLES[slug];
  if (!title || !sourceArg) {
    console.error(
      'Usage: npx tsx scripts/books/convert-kotobee.ts <slug> <source-folder>'
    );
    console.error(`Known titles: ${Object.keys(TITLES).join(', ')}`);
    process.exit(1);
  }
  const source = resolve(sourceArg);
  const files = readdirSync(source).filter((name) =>
    /^\d\d-.*\.html$/.test(name)
  );
  const allowed = new Set(title.samplePages);
  const outDir = join(ROOT, 'public/books', slug, 'read');
  mkdirSync(outDir, { recursive: true });

  const pages: ReaderPage[] = [];
  for (const id of title.samplePages) {
    const file =
      id === 'cover'
        ? files.find((name) => name.startsWith('00-cover'))
        : files.find((name) => name.endsWith(`page-${id.slice(1)}.html`));
    if (!file) throw new Error(`No source file for page ${id}`);
    const html = readFileSync(join(source, file), 'utf8');
    const figure = readFigure(html, file);
    const bytes = readFileSync(join(source, figure.image));
    const size = jpegSize(bytes);
    if (!size) throw new Error(`${file}: ${figure.image} is not a JPEG`);
    copyFileSync(join(source, figure.image), join(outDir, `${id}.jpg`));
    const picture: Picture = {
      src: `/books/${slug}/read/${id}.jpg`,
      alt: figure.alt,
      ...size,
    };

    if (id === 'cover') {
      const subtitle = html.match(/<p class="subtitle">([\s\S]*?)<\/p>/);
      pages.push({
        kind: 'cover',
        id,
        picture,
        subtitle: subtitle ? decode(subtitle[1]) : '',
      });
      continue;
    }
    const paragraphs = Array.from(
      html.matchAll(/<p class="page-text">([\s\S]*?)<\/p>/g),
      (m) => decode(m[1])
    );
    const activity = title.activities[id];
    pages.push({
      kind: 'story',
      id,
      number: Number(id.slice(1)),
      picture,
      paragraphs,
      ...(activity ? { activity } : {}),
    });
  }

  for (const id of Object.keys(title.activities)) {
    if (!allowed.has(id))
      console.warn(`Skipping activity for ${id}: not in the sample`);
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

main();
