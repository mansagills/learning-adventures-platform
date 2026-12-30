import { SaveStore } from '../../kit/systems/save';
import { AREA_NAMES, CLUES, TRADERS, type AreaId, type ClueId, type Good, type TraderId } from './content';
import { DEFAULT_LOOK, HATS, OUTFITS, PACKS, SKINS, type ExplorerLook } from './models';
import { newProgress, type Progress, type ToolId } from './progress';
import { TIDE_TIMES, type TideTime } from './tide';
import { LOOK_UNLOCKS } from './content';

/**
 * What Lost City Quest keeps in this browser: the player's progress, their
 * explorer's look, the tide, and where they stood. Everything is checked on
 * the way in, so an old or broken save can never break the game.
 */
export interface LcqSave {
  version: 1;
  progress: Progress;
  look: ExplorerLook;
  hour: TideTime;
  pos: { x: number; z: number } | null;
  lowDetail: boolean;
}

export function freshSave(): LcqSave {
  return { version: 1, progress: newProgress(), look: { ...DEFAULT_LOOK }, hour: 12, pos: null, lowDetail: false };
}

const TOOLS: ToolId[] = ['trowel', 'lens', 'pouch', 'tradeMap', 'lantern', 'tideChart', 'boat'];
const GOODS: Good[] = ['coins', 'fish', 'poles', 'bowls'];
const AREAS = Object.keys(AREA_NAMES) as AreaId[];
const unlockValues = (part: 'hat' | 'outfit' | 'pack') => LOOK_UNLOCKS.filter((u) => u.part === part).map((u) => u.value);

const bool = (v: unknown) => v === true;
const list = <T,>(v: unknown, ok: readonly T[]): T[] => (Array.isArray(v) ? [...new Set(v.filter((x) => ok.includes(x as T)) as T[])] : []);

export function cleanLook(raw: unknown): ExplorerLook {
  const v = (raw && typeof raw === 'object' ? raw : {}) as Partial<ExplorerLook>;
  const outfits = [...OUTFITS, ...(unlockValues('outfit') as number[])];
  const packs = [...PACKS, ...(unlockValues('pack') as number[])];
  return {
    skin: SKINS.includes(v.skin as number) ? (v.skin as number) : DEFAULT_LOOK.skin,
    outfit: outfits.includes(v.outfit as number) ? (v.outfit as number) : DEFAULT_LOOK.outfit,
    hat: (HATS as readonly string[]).includes(v.hat as string) ? (v.hat as ExplorerLook['hat']) : DEFAULT_LOOK.hat,
    pack: packs.includes(v.pack as number) ? (v.pack as number) : DEFAULT_LOOK.pack,
  };
}

export function cleanProgress(raw: unknown): Progress {
  const v = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const p = newProgress();
  for (const k of ['looked', 'tideLow', 'domeSolved', 'hasLens', 'sawPast', 'tradeAsked', 'tradeDone', 'tradeMapDone', 'thicketSeen', 'cliffLow', 'palaceIn', 'planDone', 'palacePast', 'halfDoneSeen', 'seasonDone', 'sailed', 'houseDone', 'songoPast', 'homeAgain', 'battutaDone', 'museumDone', 'endSeen'] as const) p[k] = bool(v[k]);
  p.clues = list(v.clues, Object.keys(CLUES) as ClueId[]);
  p.talks = list(v.talks, AREAS);
  p.tools = list(v.tools, TOOLS);
  p.traded = list(v.traded, Object.keys(TRADERS) as TraderId[]);
  p.bag = GOODS.includes(v.bag as Good) ? (v.bag as Good) : null;
  p.unlocksSeen = list(v.unlocksSeen, LOOK_UNLOCKS.map((u) => u.stars));
  if (p.hasLens && !p.tools.includes('lens')) p.tools.push('lens');
  // Tools that come with a milestone. A save made in the middle of the talk that gives
  // one could hold the milestone without the tool, which would block the next step.
  const owed: Array<[boolean, ToolId]> = [
    [p.talks.includes('mosque'), 'trowel'],
    [p.tradeAsked, 'pouch'],
    [p.tradeMapDone, 'tradeMap'],
    [p.palaceIn, 'lantern'],
    [p.talks.includes('palace'), 'tideChart'],
    [p.talks.includes('harbor'), 'boat'],
  ];
  for (const [due, tool] of owed) if (due && !p.tools.includes(tool)) p.tools.push(tool);
  return p;
}

export function cleanSave(raw: unknown): LcqSave {
  const v = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const s = freshSave();
  s.progress = cleanProgress(v.progress);
  s.look = cleanLook(v.look);
  s.hour = TIDE_TIMES.includes(v.hour as TideTime) ? (v.hour as TideTime) : 12;
  const pos = v.pos as { x?: unknown; z?: unknown } | null;
  s.pos = pos && typeof pos.x === 'number' && typeof pos.z === 'number' && Number.isFinite(pos.x) && Number.isFinite(pos.z) ? { x: pos.x, z: pos.z } : null;
  s.lowDetail = bool(v.lowDetail);
  return s;
}

export const store = new SaveStore<LcqSave>('lcq-save', freshSave, cleanSave);
