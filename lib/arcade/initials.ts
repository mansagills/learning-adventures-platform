/**
 * Three-letter initials, like an arcade cabinet. Only A to Z, exactly three
 * letters, and never a rude or hurtful word. This is the only thing a child
 * types, so it is the only thing that can leak anything about them; three
 * letters can't hold a name, an age or an address.
 */

/**
 * Three-letter words and near-words that aren't OK on a kids' board. Checked
 * after upper-casing. It covers the usual swear words, body words and slurs
 * children try, plus look-alikes, but leaves out mild words (like MAD or DAM)
 * that are also someone's real initials.
 */
const BLOCKED = new Set([
  'ASS', 'AZZ', 'ARS', 'BCH', 'BJS', 'COC', 'COK', 'COX', 'CUM', 'CUK', 'CUN', 'CNT', 'DIC', 'DIK',
  'DIX', 'DCK', 'DMN', 'FAG', 'FAP', 'FCK', 'FKU', 'FUC', 'FUK', 'FUQ', 'FUX', 'FKN', 'FML', 'GAY',
  'GTF', 'GYP', 'HOE', 'HOR', 'JAP', 'JEW', 'JIZ', 'JZZ', 'KIL', 'KKK', 'KMS', 'KYS', 'LSD', 'MOF',
  'NAZ', 'NGA', 'NGR', 'NIG', 'PIS', 'PNS', 'PUS', 'RAP', 'RPE', 'SEX', 'SXY', 'SHT', 'SHI', 'SLT',
  'SOB', 'SPZ', 'STD', 'STF', 'SUC', 'SUK', 'TIT', 'TTS', 'TWT', 'VAG', 'WOP', 'WTF', 'XXX',
]);

export const INITIALS_RE = /^[A-Z]{3}$/;

/** Upper-cases and trims what was typed. */
export function normalizeInitials(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toUpperCase() : '';
}

/** True for exactly three letters A to Z that aren't on the blocked list. */
export function isAllowedInitials(raw: unknown): boolean {
  const s = normalizeInitials(raw);
  return INITIALS_RE.test(s) && !BLOCKED.has(s);
}
