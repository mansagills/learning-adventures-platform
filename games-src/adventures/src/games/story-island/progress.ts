import { SaveStore } from '../../kit/systems/save';
import { ISLAND_WORDS, PLAYER_NAMES, type TaskId } from './content';
import type { Rating } from './writing';

/**
 * Where the player is in the test area, and the save (in the browser only,
 * like Word Battler). `clean` turns untrusted data (an old save, an edited
 * one) into a valid save, so a bad value can never break the game.
 */

export type Stage = 'meet' | 'writeSign' | 'deliverSign' | 'meetTomas' | 'writeRecipe' | 'deliverRecipe' | 'writeNote' | 'deliverNote' | 'circle' | 'done';
export const STAGES: Stage[] = ['meet', 'writeSign', 'deliverSign', 'meetTomas', 'writeRecipe', 'deliverRecipe', 'writeNote', 'deliverNote', 'circle', 'done'];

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
  version: 1;
  started: boolean;
  name: string;
  island: [string, string];
  level: 1 | 2 | 3;
  look: Look;
  stage: Stage;
  glass: number;
  pieces: Partial<Record<TaskId, Piece>>;
  /** Kinds of writing Nana Ife has already shown a model for. */
  modelsSeen: TaskId[];
}

export function freshSave(): SiSave {
  return {
    version: 1,
    started: false,
    name: PLAYER_NAMES[0],
    island: [ISLAND_WORDS[0][0], ISLAND_WORDS[1][0]],
    level: 2,
    look: { skin: SKINS[2], shirt: SHIRTS[1], hair: 'short' },
    stage: 'meet',
    glass: 0,
    pieces: {},
    modelsSeen: [],
  };
}

const TASK_IDS: TaskId[] = ['sign', 'recipe', 'note'];

function pick<T>(v: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.includes(v as T) ? (v as T) : fallback;
}

export function cleanSave(raw: unknown): SiSave {
  const d = freshSave();
  if (!raw || typeof raw !== 'object') return d;
  const r = raw as Record<string, unknown>;
  const look = (r.look && typeof r.look === 'object' ? r.look : {}) as Record<string, unknown>;
  const island = Array.isArray(r.island) ? r.island : [];
  const pieces: SiSave['pieces'] = {};
  if (r.pieces && typeof r.pieces === 'object')
    for (const id of TASK_IDS) {
      const p = (r.pieces as Record<string, unknown>)[id] as Record<string, unknown> | undefined;
      if (!p || !Array.isArray(p.lines)) continue;
      const lines = p.lines.filter((l): l is string => typeof l === 'string').map((l) => l.slice(0, 200)).slice(0, 8);
      pieces[id] = { lines, rating: pick(p.rating, [1, 2, 3] as const, 1) };
    }
  return {
    version: 1,
    started: r.started === true,
    name: pick(r.name, PLAYER_NAMES, d.name),
    island: [pick(island[0], ISLAND_WORDS[0], d.island[0]), pick(island[1], ISLAND_WORDS[1], d.island[1])],
    level: pick(r.level, [1, 2, 3] as const, d.level),
    look: { skin: pick(look.skin, SKINS, d.look.skin), shirt: pick(look.shirt, SHIRTS, d.look.shirt), hair: pick(look.hair, HAIRS, d.look.hair) },
    stage: pick(r.stage, STAGES, d.stage),
    glass: typeof r.glass === 'number' && Number.isFinite(r.glass) ? Math.max(0, Math.min(9999, Math.floor(r.glass))) : 0,
    pieces,
    modelsSeen: Array.isArray(r.modelsSeen) ? TASK_IDS.filter((t) => (r.modelsSeen as unknown[]).includes(t)) : [],
  };
}

export const store = new SaveStore<SiSave>('storyIsland.save', freshSave, cleanSave);

export function islandName(s: SiSave): string {
  return `${s.island[0]} ${s.island[1]}`;
}

/** Has the story got at least as far as `stage`? */
export function reached(s: SiSave, stage: Stage): boolean {
  return STAGES.indexOf(s.stage) >= STAGES.indexOf(stage);
}

/** Which task the Writing Desk opens right now, if any. */
export function deskTask(s: SiSave): TaskId | null {
  if (s.stage === 'writeSign') return 'sign';
  if (s.stage === 'writeRecipe') return 'recipe';
  if (s.stage === 'writeNote') return 'note';
  return null;
}

/** The stage after a piece is written (it then needs delivering). */
export function afterWriting(t: TaskId): Stage {
  return t === 'sign' ? 'deliverSign' : t === 'recipe' ? 'deliverRecipe' : 'deliverNote';
}

/** The stage after a piece is delivered. */
export function afterDelivery(t: TaskId): Stage {
  return t === 'sign' ? 'meetTomas' : t === 'recipe' ? 'writeNote' : 'circle';
}

/** Stars earned so far (one to three per piece). */
export function stars(s: SiSave): number {
  return TASK_IDS.reduce((n, t) => n + (s.pieces[t]?.rating ?? 0), 0);
}
