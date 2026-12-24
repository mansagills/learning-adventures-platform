import { DEFAULT_APPEARANCE, type Appearance } from '../../kit/art/characters';
import { HAIR_COLORS, HAIR_STYLES, OUTFIT_COLORS, SKIN_TONES } from '../../kit/art/palette';
import { SaveStore } from '../../kit/systems/save';
import { CREATURE } from './creatures';
import { INK_COLORS, NICKNAMES, PAGES, TEAM_MAX, TRAINERS, freshWords, type InkColor, type TrainerId, type WordProgress } from './progress';
import { newLearner, WAYS, type Learner, type Level, type Skill, type Way } from './rules';
import { WORD } from './words';

/** Everything Word Battler keeps in the browser (and in a save file). */
export interface WordSave {
  version: 1;
  appearance: Appearance;
  /** Keeper Amara's welcome and the egg have been seen. */
  hatched: boolean;
  ink: InkColor;
  nickname: string;
  /** Creatures on your team (befriended), in the order you got them. */
  owned: string[];
  /** Creatures you take into battle (up to three), the first one leads. */
  team: string[];
  /** Creatures you have met in battle. */
  met: string[];
  beaten: TrainerId[];
  /** Story Book pages found (1 to 4, one from each guide). */
  pages: number[];
  /** Clean answers toward the Rare Glow (it brings out shy creatures). */
  glow: number;
  /** Battles played (numbers each battle for word mastery). */
  battles: number;
  words: WordProgress;
  learner: Learner;
  /** Where you were standing (tiles). */
  at: { x: number; y: number };
  /** Lantern time (evening) is on. */
  evening: boolean;
  /** One-time lines that have been said (Quill's tips, Amara's notes). */
  said: string[];
  seed: number;
}

export const START = { x: 6.2, y: 11.3 };

export function freshSave(): WordSave {
  return {
    version: 1,
    appearance: { ...DEFAULT_APPEARANCE, outfit: 'teal', accessory: 'none' },
    hatched: false,
    ink: 'blue',
    nickname: 'Inkpip',
    owned: [],
    team: [],
    met: [],
    beaten: [],
    pages: [],
    glow: 0,
    battles: 0,
    words: freshWords(),
    learner: newLearner(),
    at: { ...START },
    evening: false,
    said: [],
    seed: Math.floor(Math.random() * 1e9),
  };
}

const SKILLS: Skill[] = ['meaning', 'relation', 'context'];
const isCreature = (v: unknown): v is string => typeof v === 'string' && v in CREATURE;
const isWord = (v: unknown): v is string => typeof v === 'string' && v in WORD;
const uniq = <T>(a: T[]) => [...new Set(a)];
const list = (v: unknown, ok: (x: unknown) => boolean, max = 200): string[] => (Array.isArray(v) ? uniq(v.filter(ok) as string[]).slice(0, max) : []);
const int = (v: unknown, max: number, dv: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : dv);
const num = (v: unknown, lo: number, hi: number, dv: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : dv);

function cleanLearner(v: unknown): Learner {
  const l = newLearner();
  if (typeof v !== 'object' || !v) return l;
  const r = v as Record<string, Record<string, unknown> | unknown>;
  for (const s of SKILLS) {
    l.level[s] = int((r.level as Record<string, unknown> | undefined)?.[s], 3, 1) as Level;
    if (l.level[s] < 1) l.level[s] = 1;
    l.run[s] = int((r.run as Record<string, unknown> | undefined)?.[s], 10, 0);
    l.miss[s] = int((r.miss as Record<string, unknown> | undefined)?.[s], 10, 0);
  }
  l.review = list(r.review, isWord, 60);
  return l;
}

function cleanWords(v: unknown): WordProgress {
  const w = freshWords();
  if (typeof v !== 'object' || !v) return w;
  const r = v as Record<string, unknown>;
  if (typeof r.ways === 'object' && r.ways)
    for (const [id, ways] of Object.entries(r.ways as Record<string, unknown>))
      if (isWord(id) && Array.isArray(ways)) {
        const ok = uniq(ways.filter((x) => (WAYS as readonly unknown[]).includes(x)) as Way[]);
        if (ok.length) w.ways[id] = ok;
      }
  // Saves from before moves counted clean answers per battle: those were all Define answers.
  if (typeof r.clean === 'object' && r.clean)
    for (const [id, nums] of Object.entries(r.clean as Record<string, unknown>))
      if (isWord(id) && Array.isArray(nums) && nums.length && !w.ways[id]) w.ways[id] = ['define'];
  w.seen = list(r.seen, isWord, 400);
  w.review = list(r.review, isWord, 60);
  return w;
}

/** Turn untrusted data (an old save, a save file someone edited) into a valid save. */
export function cleanSave(raw: unknown): WordSave {
  const d = freshSave();
  if (typeof raw !== 'object' || raw === null) return d;
  const r = raw as Record<string, unknown>;
  const a = (typeof r.appearance === 'object' && r.appearance ? r.appearance : {}) as Record<string, unknown>;
  const pick = <T extends { id: string }>(v: unknown, l: readonly T[], dv: string) => (l.some((x) => x.id === v) ? (v as string) : dv);
  const owned = list(r.owned, isCreature, 100);
  const hatched = r.hatched === true;
  if (hatched && !owned.includes('inkpip')) owned.unshift('inkpip');
  let team = list(r.team, (x) => isCreature(x) && owned.includes(x as string), TEAM_MAX);
  if (!team.length && owned.length) team = owned.slice(0, TEAM_MAX);
  const battles = int(r.battles, 100000, 0);
  const at = (typeof r.at === 'object' && r.at ? r.at : {}) as Record<string, unknown>;
  const nickname = typeof r.nickname === 'string' && (NICKNAMES as readonly string[]).includes(r.nickname) ? r.nickname : d.nickname;
  return {
    version: 1,
    appearance: {
      body: a.body === 'boy' || a.body === 'girl' ? a.body : d.appearance.body,
      skin: pick(a.skin, SKIN_TONES, d.appearance.skin),
      hairStyle: pick(a.hairStyle, HAIR_STYLES, d.appearance.hairStyle) as Appearance['hairStyle'],
      hairColor: pick(a.hairColor, HAIR_COLORS, d.appearance.hairColor),
      outfit: pick(a.outfit, OUTFIT_COLORS, d.appearance.outfit),
      accessory: 'none',
    },
    hatched,
    ink: INK_COLORS.some((c) => c.id === r.ink) ? (r.ink as InkColor) : d.ink,
    nickname,
    owned,
    team,
    met: uniq([...list(r.met, isCreature, 100), ...owned]),
    beaten: list(r.beaten, (x) => typeof x === 'string' && x in TRAINERS, 20) as TrainerId[],
    pages: Array.isArray(r.pages) ? uniq(r.pages.filter((n) => Number.isInteger(n) && n >= 1 && n <= PAGES) as number[]).sort() : [],
    glow: int(r.glow, 99, 0),
    battles,
    words: cleanWords(r.words),
    learner: cleanLearner(r.learner),
    at: { x: num(at.x, 0.8, 77.4, d.at.x), y: num(at.y, 4.4, 18.4, d.at.y) },
    evening: r.evening === true,
    said: list(r.said, (x) => typeof x === 'string' && x.length < 40, 100),
    seed: typeof r.seed === 'number' && Number.isFinite(r.seed) ? Math.floor(Math.abs(r.seed)) % 2 ** 31 : d.seed,
  };
}

export const store = new SaveStore<WordSave>('wordBattler.save', freshSave, cleanSave);

/** The save as a file to download (the same JSON the browser keeps). */
export function saveFileText(s: WordSave): string {
  return JSON.stringify({ game: 'word-battler', savedAt: new Date().toISOString(), ...s }, null, 1);
}

/** Read a save file: null if it is not a Word Battler save. */
export function readSaveFile(text: string): WordSave | null {
  try {
    const raw = JSON.parse(text) as Record<string, unknown>;
    if (typeof raw !== 'object' || !raw || raw.game !== 'word-battler') return null;
    return cleanSave(raw);
  } catch {
    return null;
  }
}
