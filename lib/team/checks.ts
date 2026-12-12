/**
 * Checks for a game uploaded through the team upload page. They warn rather
 * than block: the owner reads the warnings before pressing Publish.
 *
 * Pure functions (no file system, no network), so they run in the API route
 * and in unit tests alike.
 */

/**
 * Largest game file the upload page takes. Game and picture travel in one
 * request, and Vercel takes at most 4.5 MB per request.
 */
export const MAX_GAME_BYTES = 3 * 1024 * 1024;
/** Largest card picture the upload page takes. */
export const MAX_PICTURE_BYTES = 1024 * 1024;
/** Card picture types, by file extension. */
export const PICTURE_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

const TRACKERS = [
  'google-analytics',
  'googletagmanager',
  'gtag(',
  'doubleclick',
  'facebook.net',
  'fbq(',
  'hotjar',
  'mixpanel',
  'segment.com',
  'adsbygoogle',
  'clarity.ms',
];

/** Hosts of everything the page loads from other websites. */
function externalHosts(html: string): string[] {
  const hosts = new Set<string>();
  const loads =
    /<(?:script|link|img|iframe|audio|video|source|embed|object)\b[^>]*?\b(?:src|href|data)\s*=\s*["']?(?:https?:)?\/\/([^/"'\s>]+)/gi;
  for (const match of Array.from(html.matchAll(loads)))
    hosts.add(match[1].toLowerCase());
  const cssImports = /@import\s+(?:url\()?["']?(?:https?:)?\/\/([^/"'\s)]+)/gi;
  for (const match of Array.from(html.matchAll(cssImports)))
    hosts.add(match[1].toLowerCase());
  return Array.from(hosts).sort();
}

/**
 * Plain-language warnings about an uploaded game's HTML. An empty list means
 * nothing stood out.
 */
export function checkGameHtml(html: string): string[] {
  const warnings: string[] = [];
  const lower = html.toLowerCase();

  if (!/<html[\s>]/i.test(html) && !/<body[\s>]/i.test(html)) {
    warnings.push(
      "This doesn't look like a whole web page (no <html> or <body>)."
    );
  }

  const hosts = externalHosts(html);
  if (hosts.length > 0) {
    warnings.push(
      `It loads files from other websites: ${hosts.join(', ')}. The game may not work if those sites go down, and they can see who plays.`
    );
  }

  if (TRACKERS.some((tracker) => lower.includes(tracker))) {
    warnings.push(
      'It looks like it has trackers or ads. Those aren’t allowed on a kids’ site.'
    );
  }

  if (/\bfetch\s*\(|xmlhttprequest|new\s+websocket|sendbeacon/i.test(html)) {
    warnings.push('It sends or fetches data over the internet.');
  }

  if (/<form\b/i.test(html)) {
    warnings.push(
      'It has a form. Check it doesn’t ask children for names, emails or other details.'
    );
  }

  if (/<a\b[^>]*\bhref\s*=\s*["']?(?:https?:)?\/\//i.test(html)) {
    warnings.push('It has links that leave the game.');
  }

  if (
    /\b(?:localstorage|sessionstorage|indexeddb)\b|document\.cookie/i.test(html)
  ) {
    warnings.push(
      'It tries to save progress or scores in the browser. That doesn’t work in the locked frame uploaded games play in, so check the game still plays.'
    );
  }

  if (
    /<(?:script|iframe)\b[^>]*\bsrc\s*=\s*["']?data:/i.test(html) ||
    /\beval\s*\(/.test(html)
  ) {
    warnings.push(
      'It builds and runs code on the fly (eval or a data: script). Worth a closer look.'
    );
  }

  return warnings;
}

/** A URL-safe slug from a title: "Fraction Frenzy!" -> "fraction-frenzy". */
export function slugify(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

/** The first of slug, slug-2, slug-3… that isn't taken. */
export function uniqueSlug(
  base: string,
  taken: (slug: string) => boolean
): string {
  const start = base || 'uploaded-game';
  if (!taken(start)) return start;
  for (let n = 2; n < 1000; n += 1) {
    const candidate = `${start}-${n}`;
    if (!taken(candidate)) return candidate;
  }
  throw new Error('No free slug');
}

/** The extension of a file name, lower case, without the dot. */
export function extensionOf(name: string): string {
  const match = /\.([a-z0-9]+)$/i.exec(name);
  return match ? match[1].toLowerCase() : '';
}
