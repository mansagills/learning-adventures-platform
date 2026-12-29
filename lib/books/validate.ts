/**
 * Checks that a book edition is safe to release. Run by the tests
 * (tests/books/editions.test.ts), so a broken book fails `npm test` with the
 * book slug and page id in the message instead of breaking for a child.
 */

import type { Activity, Edition, Picture } from './types';

export interface ValidationContext {
  /** Does this game exist in lib/content/games.ts (hidden games count)? */
  gameExists: (slug: string) => boolean;
  /**
   * The real size of a picture file, or null when it is missing. Leave out
   * to skip file checks (for example in the browser).
   */
  pictureSize?: (src: string) => { width: number; height: number } | null;
}

const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;

function checkPicture(
  picture: Picture,
  where: string,
  ctx: ValidationContext,
  errors: string[]
) {
  if (!picture.src.startsWith('/') || picture.src.includes('..')) {
    errors.push(`${where}: picture path must start with / and stay in public`);
  }
  if (!Number.isInteger(picture.width) || picture.width <= 0) {
    errors.push(`${where}: picture width must be a positive whole number`);
  }
  if (!Number.isInteger(picture.height) || picture.height <= 0) {
    errors.push(`${where}: picture height must be a positive whole number`);
  }
  const alt = picture.alt.trim();
  if (
    alt.length < 15 ||
    /^(image|picture|illustration|page \d+)\.?$/i.test(alt)
  ) {
    errors.push(`${where}: alt text must describe the picture`);
  }
  if (ctx.pictureSize) {
    const size = ctx.pictureSize(picture.src);
    if (!size) {
      errors.push(`${where}: picture file is missing (${picture.src})`);
    } else if (size.width !== picture.width || size.height !== picture.height) {
      errors.push(
        `${where}: picture is ${size.width}x${size.height}, edition says ${picture.width}x${picture.height}`
      );
    }
  }
}

function checkActivity(activity: Activity, where: string, errors: string[]) {
  if (!activity.prompt.trim()) errors.push(`${where}: activity needs a prompt`);
  if (!activity.success.trim() || !activity.retry.trim()) {
    errors.push(`${where}: activity needs success and retry lines`);
  }
  if (activity.options.length < 2) {
    errors.push(`${where}: activity needs at least two options`);
  }
  if (activity.options.some((option) => !option.trim())) {
    errors.push(`${where}: activity has an empty option`);
  }
  if (
    !Number.isInteger(activity.correct) ||
    activity.correct < 0 ||
    activity.correct >= activity.options.length
  ) {
    errors.push(`${where}: correct answer is out of range`);
  }
  if (activity.kind === 'find') {
    const [left, top, width, height] = activity.target;
    const valid =
      activity.target.length === 4 &&
      activity.target.every((n) => Number.isFinite(n)) &&
      left >= 0 &&
      top >= 0 &&
      width > 0 &&
      height > 0 &&
      left + width <= 1 &&
      top + height <= 1;
    if (!valid) {
      errors.push(`${where}: find target must sit wholly inside the picture`);
    }
  }
}

/** Every problem with an edition, as readable messages. Empty means ok. */
export function validateEdition(
  edition: Edition,
  ctx: ValidationContext
): string[] {
  const errors: string[] = [];
  const at = (id: string) => `${edition.slug}/${edition.mode}/${id}`;

  if (!edition.revision.trim())
    errors.push(`${edition.slug}: needs a revision`);
  if (edition.pages.length === 0) {
    errors.push(`${edition.slug}: has no pages`);
    return errors;
  }

  const seen = new Set<string>();
  for (const page of edition.pages) {
    if (!ID_PATTERN.test(page.id)) {
      errors.push(
        `${at(page.id)}: page id must be lowercase letters, digits and dashes`
      );
    }
    if (seen.has(page.id)) errors.push(`${at(page.id)}: page id is used twice`);
    seen.add(page.id);
  }

  const covers = edition.pages.filter((page) => page.kind === 'cover');
  if (covers.length !== 1 || edition.pages[0].kind !== 'cover') {
    errors.push(
      `${edition.slug}: must have exactly one cover, as the first page`
    );
  }

  let expectedNumber = 1;
  for (const page of edition.pages) {
    const where = at(page.id);
    if (page.kind === 'cover') {
      checkPicture(page.picture, where, ctx, errors);
      if (!page.subtitle.trim())
        errors.push(`${where}: cover needs a subtitle`);
    } else if (page.kind === 'story') {
      if (page.number !== expectedNumber) {
        errors.push(
          `${where}: expected page number ${expectedNumber}, found ${page.number}`
        );
      }
      expectedNumber = page.number + 1;
      checkPicture(page.picture, where, ctx, errors);
      if (
        page.paragraphs.length === 0 ||
        page.paragraphs.some((paragraph) => !paragraph.trim())
      ) {
        errors.push(`${where}: story text must not be empty`);
      }
      if (page.activity) checkActivity(page.activity, where, errors);
      if (page.gameSlug && !ctx.gameExists(page.gameSlug)) {
        errors.push(`${where}: unknown game "${page.gameSlug}"`);
      }
    } else if (!ctx.gameExists(page.gameSlug)) {
      errors.push(`${where}: unknown game "${page.gameSlug}"`);
    }
  }

  return errors;
}
