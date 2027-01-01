/**
 * Card and move types. Every card is one real contribution, with a year, a
 * one-line fact and the page the fact was checked against. Each Legend's
 * cards and moves live in `roster/<legend>.ts`.
 */

import type { FxKind } from './fx';

export type CardType = 'strike' | 'guard' | 'trick' | 'idea';

/** A Big Idea: stays in play and does something at the end of each of its owner's turns. */
export interface DeviceDef {
  id: string;
  name: string;
  /** Damage to the other fighter. */
  damage?: number;
  /** Shield for its owner. */
  shield?: number;
  /** Charge for its owner (player only). */
  charge?: number;
  /** Glow put on the other fighter. */
  glow?: number;
}

export type Effect =
  | {
      kind: 'damage';
      amount: number;
      times?: number;
      /** Extra damage for each Charge you have. */
      perCharge?: number;
      spendCharge?: boolean;
      /** Extra damage for each Big Idea you have in play. */
      perDevice?: number;
      /** Extra damage for each Glow on the opponent. */
      perGlow?: number;
      /** Add your Shield to the damage (your Shield stays). */
      plusShield?: boolean;
      /** Goes around Shield. */
      pierce?: boolean;
    }
  | { kind: 'shield'; amount: number }
  | { kind: 'charge'; amount: number }
  | { kind: 'double' }
  | { kind: 'draw'; amount: number }
  | { kind: 'heal'; amount: number }
  /** Glow: hurts at the start of the opponent's turn (around Shield), then fades by 1. */
  | { kind: 'glow'; amount: number }
  /** The opponent's next move deals this much less with each hit. */
  | { kind: 'weaken'; amount: number }
  /** The next hit against you misses. */
  | { kind: 'dodge' }
  | { kind: 'spark'; amount: number }
  | { kind: 'device'; device: DeviceDef };

/** Which Legend a card or move belongs to. */
export type LegendId = 'tesla' | 'einstein' | 'woods' | 'johnson' | 'curie' | 'banneker';

/** The Collector and his monsters (story mode). */
export type VillainId = 'collector' | 'smudge' | 'pagemoth' | 'eclipse' | 'rails' | 'shortwire' | 'atom' | 'ether' | 'specter';

/** Anyone who can stand on the opponent's side: a Legend (in the Training Room) or a villain. */
export type FoeId = LegendId | VillainId;

/** A small picture for the card window, drawn in `cardArt.ts`. */
export type CardIcon =
  | 'bolt'
  | 'gear'
  | 'tower'
  | 'book'
  | 'medal'
  | 'atom'
  | 'clock'
  | 'star'
  | 'planet'
  | 'train'
  | 'telegraph'
  | 'wire'
  | 'furnace'
  | 'rocket'
  | 'orbit'
  | 'pencil'
  | 'flask'
  | 'scroll'
  | 'compass'
  | 'wave'
  | 'shieldIcon'
  | 'car';

export interface CardDef {
  id: string;
  legend: LegendId;
  name: string;
  cost: number;
  type: CardType;
  /** What the card does, in plain words. */
  text: string;
  year: string;
  /** The true thing behind the card, one or two sentences. */
  fact: string;
  source: string;
  effects: Effect[];
  /** Which way the Legend acts it out. */
  move: 'strike' | 'cast' | 'guard';
  icon?: CardIcon;
  /** For a refined card (id ending in "+"), the card it was refined from. */
  base?: string;
}

export type IntentKind = 'attack' | 'shield' | 'emc2' | 'slow' | 'device' | 'pierce' | 'glow' | 'heal' | 'dodge';

export interface Intent {
  id: string;
  name: string;
  kind: IntentKind;
  amount: number;
  times?: number;
  /** Glow put on you (glow moves). */
  glow?: number;
  /** The Big Idea a device move puts in play. */
  device?: DeviceDef;
  /** What the icon's tooltip says the move will do. */
  text: string;
  fact: string;
  /** The year of the fact, or a label such as "The truth" for a villain's move. */
  year: string;
  /** The page the fact was checked against (empty for a villain's general lesson). */
  source: string;
  /** The effect to play, when it should not be guessed from the move (villains). */
  fx?: FxKind;
}

export { EINSTEIN_INTENTS, EINSTEIN_SOURCES } from './roster/einstein';
export { TESLA_CARDS, TESLA_DECK } from './roster/tesla';
