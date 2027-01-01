import type { FoeId, Intent, LegendId, VillainId } from './cards';
import { LEGENDS, legend } from './roster';
import type { SpriteSheet } from './sorc/frames';
import { villain, VILLAINS } from './story/villains';

/** What the match needs to know about whoever stands on the opponent's side. */
export interface FoeDef {
  id: FoeId;
  name: string;
  short: string;
  /** Under the name on the plate: a Legend's years, or what a villain stands for. */
  years: string;
  glow: string;
  pronoun: 'he' | 'she' | 'it';
  intents: Intent[];
  /** Moves played together each turn (by id). Without it, each move is a turn of its own. */
  turns?: string[][];
  foeHp: number;
  sprites: SpriteSheet;
}

const LEGEND_IDS = new Set<string>(LEGENDS.map((l) => l.id));

export function isLegend(id: FoeId): id is LegendId {
  return LEGEND_IDS.has(id);
}

export function isVillain(id: FoeId): id is VillainId {
  return VILLAINS.some((v) => v.id === id);
}

export function foe(id: FoeId): FoeDef {
  return isLegend(id) ? legend(id) : villain(id);
}

/** "his", "her" or "its". */
export function possessive(f: { pronoun: FoeDef['pronoun'] }): string {
  return f.pronoun === 'she' ? 'her' : f.pronoun === 'it' ? 'its' : 'his';
}
