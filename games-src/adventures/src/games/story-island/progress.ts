import { SaveStore } from '../../kit/systems/save';
import { CAST, DECOR, ISLAND_WORDS, PLAYER_NAMES, type CastId } from './content';
import { DAYS, REQUEST, REQUESTS, requestsOn, type RequestDef, type RequestId } from './requests';
import type { Rating, TaskKind } from './writing';

/**
 * Where the player is in the story, and the save (in the browser only, like
 * Word Battler, plus a save file). `cleanSave` turns untrusted data (an old
 * save, an edited file) into a valid save, so a bad value can never break
 * the game. All the story rules are plain functions here so they can be
 * tested without a screen.
 */

export type JobState = 'new' | 'asked' | 'written' | 'done';

export interface Look {
  skin: number;
  shirt: number;
  hair: 'short' | 'puffs' | 'bun' | 'cap';
}

export const SKINS = [0x5a3826, 0x7a4a2e, 0x9a6440, 0xb87a52, 0xd29a70, 0xeac0a0];
export const SHIRTS = [0xe2685a, 0x3f9fb3, 0xf2b93b, 0x6fb86a, 0x8a6cc9, 0xf08fb0];
export const HAIRS: Look['hair'][] = ['short', 'puffs', 'bun', 'cap'];

export interface Piece {
  /** The finished writing, one line per sentence or part. */
  lines: string[];
  rating: Rating;
}

export interface SiSave {
  version: 2;
  started: boolean;
  name: string;
  island: [string, string];
  level: 1 | 2 | 3;
  look: Look;
  day: number;
  jobs: Partial<Record<RequestId, JobState>>;
  pieces: Partial<Record<RequestId, Piece>>;
  glass: number;
  decor: string[];
  /** Kinds of writing Nana Ife has already shown a model for. */
  modelsSeen: TaskKind[];
  /** The day's morning mail has been read. */
  morningRead: boolean;
  /** The Story Festival is over: the island is free to explore. */
  finished: boolean;
  /** Tries per kind of writing, for the grown-ups page. */
  hints: Partial<Record<TaskKind, number>>;
}

export function freshSave(): SiSave {
  return {
    version: 2,
    started: false,
    name: PLAYER_NAMES[0],
    island: [ISLAND_WORDS[0][0], ISLAND_WORDS[1][0]],
    level: 2,
    look: { skin: SKINS[2], shirt: SHIRTS[1], hair: 'short' },
    day: 1,
    jobs: {},
    pieces: {},
    glass: 0,
    decor: [],
    modelsSeen: [],
    morningRead: false,
    finished: false,
    hints: {},
  };
}

const KINDS: TaskKind[] = ['sentence', 'steps', 'letter', 'join', 'paragraph', 'opinion', 'describe', 'story'];
const IDS = REQUESTS.map((r) => r.id);
const STATES: JobState[] = ['new', 'asked', 'written', 'done'];

function pick<T>(v: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(v as T) ? (v as T) : fallback;
}

/** The old test-area save's stages, turned into today's jobs. */
const V1: Record<string, Partial<Record<RequestId, JobState>>> = {
  meet: {},
  writeSign: { sign: 'asked' },
  deliverSign: { sign: 'written' },
  meetTomas: { sign: 'done' },
  writeRecipe: { sign: 'done', recipe: 'asked' },
  deliverRecipe: { sign: 'done', recipe: 'written' },
  writeNote: { sign: 'done', recipe: 'done', note: 'asked' },
  deliverNote: { sign: 'done', recipe: 'done', note: 'written' },
  circle: { sign: 'done', recipe: 'done', note: 'done' },
  done: { sign: 'done', recipe: 'done', note: 'done' },
};

export function cleanSave(raw: unknown): SiSave {
  const d = freshSave();
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, unknown>;
  const look = (r.look && typeof r.look === 'object' ? r.look : {}) as Record<string, unknown>;
  const island = Array.isArray(r.island) ? r.island : [];
  const pieces: SiSave['pieces'] = {};
  if (r.pieces && typeof r.pieces === 'object')
    for (const id of IDS) {
      const p = (r.pieces as Record<string, unknown>)[id] as Record<string, unknown> | undefined;
      if (!p || !Array.isArray(p.lines)) continue;
      const lines = p.lines.filter((l): l is string => typeof l === 'string').map((l) => l.slice(0, 300)).slice(0, 10);
      pieces[id] = { lines, rating: pick(p.rating, [1, 2, 3] as const, 1) };
    }
  const jobs: SiSave['jobs'] = {};
  const rawJobs = r.jobs && typeof r.jobs === 'object' ? (r.jobs as Record<string, unknown>) : r.version === 1 ? (V1[String(r.stage)] ?? {}) : {};
  for (const id of IDS) {
    const s = pick(rawJobs[id], STATES, 'new');
    if (s === 'new') continue;
    // A piece that says it was written needs its words.
    if ((s === 'written' || s === 'done') && !pieces[id]) jobs[id] = 'asked';
    else jobs[id] = s;
  }
  const hints: SiSave['hints'] = {};
  if (r.hints && typeof r.hints === 'object')
    for (const k of KINDS) {
      const v = (r.hints as Record<string, unknown>)[k];
      if (typeof v === 'number' && Number.isFinite(v)) hints[k] = Math.max(0, Math.min(9999, Math.floor(v)));
    }
  const s: SiSave = {
    version: 2,
    started: r.started === true,
    name: pick(r.name, PLAYER_NAMES, d.name),
    island: [pick(island[0], ISLAND_WORDS[0], d.island[0]), pick(island[1], ISLAND_WORDS[1], d.island[1])],
    level: pick(r.level, [1, 2, 3] as const, d.level),
    look: { skin: pick(look.skin, SKINS, d.look.skin), shirt: pick(look.shirt, SHIRTS, d.look.shirt), hair: pick(look.hair, HAIRS, d.look.hair) },
    day: typeof r.day === 'number' && Number.isInteger(r.day) ? Math.max(1, Math.min(DAYS, r.day)) : 1,
    jobs,
    pieces,
    glass: typeof r.glass === 'number' && Number.isFinite(r.glass) ? Math.max(0, Math.min(9999, Math.floor(r.glass))) : 0,
    decor: Array.isArray(r.decor) ? DECOR.map((x) => x.id).filter((id) => (r.decor as unknown[]).includes(id)) : [],
    modelsSeen: Array.isArray(r.modelsSeen) ? KINDS.filter((k) => (r.modelsSeen as unknown[]).includes(k) || (k === 'sentence' && (r.modelsSeen as unknown[]).includes('sign')) || (k === 'steps' && (r.modelsSeen as unknown[]).includes('recipe')) || (k === 'letter' && (r.modelsSeen as unknown[]).includes('note'))) : [],
    morningRead: r.morningRead === true || r.version === 1,
    finished: r.finished === true,
    hints,
  };
  // A day can't start before every earlier day's jobs are done.
  while (s.day > 1 && !requestsOn(s.day - 1).every((q) => s.jobs[q.id] === 'done')) s.day--;
  if (s.finished && !(s.day === DAYS && dayDone(s))) s.finished = false;
  return s;
}

export const store = new SaveStore<SiSave>('storyIsland.save', freshSave, cleanSave);

/** The save as a file to download (the same JSON the browser keeps). */
export function saveFileText(s: SiSave): string {
  return JSON.stringify({ game: 'story-island', savedAt: new Date().toISOString(), ...s }, null, 1);
}

/** Read a save file: null if it is not a Story Island save. */
export function readSaveFile(text: string): SiSave | null {
  try {
    const raw = JSON.parse(text) as Record<string, unknown>;
    if (raw.game !== 'story-island') return null;
    return cleanSave(raw);
  } catch {
    return null;
  }
}

export function islandName(s: SiSave): string {
  return `${s.island[0]} ${s.island[1]}`;
}

export function jobState(s: SiSave, id: RequestId): JobState {
  return s.jobs[id] ?? 'new';
}

/** Today's jobs. */
export function today(s: SiSave): RequestDef[] {
  return requestsOn(s.day);
}

export function dayDone(s: SiSave): boolean {
  return today(s).every((r) => jobState(s, r.id) === 'done');
}

/** Is a job done (on any day)? */
export function done(s: SiSave, id: RequestId): boolean {
  return jobState(s, id) === 'done';
}

/** How far the island has grown: 0 Little Dock, 1 Seaside Village, 2 Harbor Town, 3 Story Festival. */
export function growth(s: SiSave): number {
  if (s.finished || (s.day === 6 && dayDone(s))) return 3;
  if (s.day >= 5) return 2;
  if (s.day >= 3) return 1;
  return 0;
}

/** Is the bridge to Orchard Hill fixed? (Kenji fixes it on the night of day 3.) */
export function bridgeFixed(s: SiSave): boolean {
  return s.day >= 4;
}

/** Is a neighbor on the island today? Kenji arrives on day 3, Zuri visits from day 3, Jo is across the creek. */
export function present(s: SiSave, who: CastId): boolean {
  if (who === 'kenji' || who === 'zuri') return s.day >= 3;
  return true;
}

/** The jobs the Writing Desk can open right now. */
export function deskJobs(s: SiSave): RequestDef[] {
  return today(s).filter((r) => jobState(s, r.id) === 'asked');
}

/** What talking to a neighbor does right now: deliver a finished piece, take a new job, or a reminder. */
export function talkAction(s: SiSave, who: CastId): { kind: 'deliver' | 'ask' | 'remind'; job: RequestDef } | null {
  const jobs = today(s);
  const deliver = jobs.find((r) => r.deliverTo === who && jobState(s, r.id) === 'written');
  if (deliver) return { kind: 'deliver', job: deliver };
  const ask = jobs.find((r) => r.from === who && jobState(s, r.id) === 'new');
  if (ask) return { kind: 'ask', job: ask };
  const remind = jobs.find((r) => (r.from === who && jobState(s, r.id) === 'asked') || (r.deliverTo === who && jobState(s, r.id) === 'asked'));
  if (remind) return { kind: 'remind', job: remind };
  return null;
}

/** The next thing to do, for the goal line and the marker. */
export function nextStep(s: SiSave): { text: string; who?: CastId; place?: 'desk' | 'circle' } {
  if (s.finished) return { text: 'The Story Festival is over. Explore, decorate and reread your journal!' };
  const jobs = today(s);
  const written = jobs.find((r) => jobState(s, r.id) === 'written');
  if (written) return { text: `Bring "${written.title}" to ${CAST[written.deliverTo].name} ${CAST[written.deliverTo].where}.`, who: written.deliverTo };
  const asked = jobs.find((r) => jobState(s, r.id) === 'asked');
  if (asked) return { text: `Write "${asked.title}" at the Writing Desk under the big tree.`, place: 'desk' };
  const fresh = jobs.find((r) => jobState(s, r.id) === 'new');
  if (fresh) return { text: `Talk to ${CAST[fresh.from].name} ${CAST[fresh.from].where}.`, who: fresh.from };
  return { text: s.day === DAYS ? 'Go to the lighthouse for the Story Festival!' : 'Go to the campfire for the Story Circle.', place: 'circle' };
}

/** Finish the day at the Story Circle and start the next morning. Returns true if the festival ended the game. */
export function endDay(s: SiSave): boolean {
  if (!dayDone(s)) return false;
  if (s.day >= DAYS) {
    s.finished = true;
    return true;
  }
  s.day += 1;
  s.morningRead = false;
  return false;
}

/** Stars earned so far (one to three per piece), and the most there could be. */
export function stars(s: SiSave): { got: number; of: number } {
  const got = IDS.reduce((n, id) => n + (s.pieces[id]?.rating ?? 0), 0);
  return { got, of: IDS.length * 3 };
}

/** Skip ahead to a day, with every earlier job done (for the test pages). */
export function jumpTo(s: SiSave, day: number, sample: (id: RequestId) => Piece): void {
  s.started = true;
  s.day = Math.max(1, Math.min(DAYS, day));
  for (const r of REQUESTS)
    if (r.day < s.day) {
      s.jobs[r.id] = 'done';
      s.pieces[r.id] = sample(r.id);
    }
  s.morningRead = false;
  s.modelsSeen = [...new Set(REQUESTS.filter((r) => r.day < s.day).map((r) => r.task.kind))];
}

export { REQUEST };
