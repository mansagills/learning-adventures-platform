/**
 * Shared types for Kingdom Builders: Africa. The rules (`sim.ts`) and the
 * chapters (`chapters.ts`) are plain data and pure functions, so every rule
 * can be unit tested and every chapter can be checked to be winnable.
 */

export type ResId = 'food' | 'water' | 'wood' | 'brick' | 'stone' | 'papyrus' | 'iron' | 'coins' | 'gold' | 'salt' | 'books' | 'beads';
export type Res = Partial<Record<ResId, number>>;

/** Where a building may go. Each chapter's map decides what each rule means. */
export type PlaceRule =
  | 'fertile' // farmland (Egypt: Kemet, the black land; Kush: the river bank; Aksum: valley floor)
  | 'riverbank' // right by the water
  | 'dry' // above the flood, on solid ground
  | 'rock' // stone to quarry
  | 'slope' // hillsides (Aksum terraces)
  | 'forest-edge' // next to the woods
  | 'cliff' // the rocky slope at the foot of a cliff (the Dogon build their villages here)
  | 'homestead'; // open grassland in a ring around a cattle kraal (a Zulu homestead)

export type BuildingId =
  | 'house'
  | 'field'
  | 'shaduf'
  | 'granary'
  | 'brickyard'
  | 'quarry'
  | 'papyrus'
  | 'school'
  | 'square'
  | 'dock'
  | 'cattle'
  | 'woodcutter'
  | 'nursery'
  | 'furnace'
  | 'well'
  | 'terrace'
  | 'reservoir'
  | 'mint'
  | 'market'
  | 'goldmine'
  | 'fishers'
  | 'copyist'
  | 'beadwork';

export interface BuildingDef {
  id: BuildingId;
  name: string;
  /** One line on what it does and what it teaches. */
  about: string;
  cost: Res;
  place: PlaceRule;
  /** People needed to run it. */
  workers?: number;
  /** Made each season when staffed (before season and boost multipliers). */
  makes?: Res;
  /** Used up each season to run (it stops without them). */
  uses?: Res;
  /** Season id to production multiplier (missing = 1). */
  seasons?: Record<string, number>;
  /** Is this farmland (affected by bad years, tools and irrigation)? */
  farm?: boolean;
  housing?: number;
  foodStore?: number;
  waterStore?: number;
  /** People it gives music, dance and festivals to. */
  joy?: number;
  /** People it can teach. */
  knowledge?: number;
  /** Fields within this many units grow more (shaduf irrigation). */
  irrigates?: number;
  /** Change to the woods each season (negative cuts trees). */
  forest?: number;
  /** Stops when the woods are gone. */
  needsForest?: boolean;
  /** Lets trade offers come. */
  trade?: boolean;
  /** Unlocked at this milestone (0 = from the start). */
  unlock: number;
  /** Most that can be built (e.g. one school is plenty for a small town). */
  limit?: number;
  /** Footprint in grid cells (1 or 2 on a side). */
  size?: 1 | 2;
}

export interface SeasonDef {
  id: string;
  name: string;
  meaning: string;
  /** Jeli Awa's line when the season starts. */
  line: string;
  /** Multiplier for great-work builders this season (Egypt's flood season brings farmers to build). */
  builders?: number;
}

export interface Milestone {
  name: string;
  /** What must be true (checked by `milestoneProgress`). */
  pop?: number;
  prosperity?: number;
  buildings?: Partial<Record<BuildingId, number>>;
  trades?: number;
  wonder?: boolean;
  /** The woods (or the grass) must be at least this full (0..1). */
  forest?: number;
  /** Story card earned on reaching it. */
  card: { title: string; text: string; evidence: string };
}

export interface TradeOffer {
  from: string;
  text: string;
  give: Res;
  get: Res;
  /** A better deal when paying with coins instead (Aksum). */
  coins?: number;
}

export interface ChapterEvent {
  id: string;
  /** Season it happens at the start of. */
  season: string;
  /** Chance each year (0..1). */
  chance: number;
  /** Farms make this much for the rest of the year. */
  farmMult: number;
  text: string;
  /** Koko's tip on what helps. */
  tip: string;
}

export interface ChapterDef {
  id: 'egypt' | 'kush' | 'aksum' | 'zimbabwe' | 'mali' | 'dogon' | 'zulu' | 'maasai';
  name: string;
  resources: ResId[];
  seasons: SeasonDef[];
  /** Seconds of play per season at normal speed. */
  seasonLength: number;
  /** The season the chapter starts in (index into `seasons`). */
  startSeason: number;
  /** Koko's line when a building can't go on this ground, per rule. */
  landHints: Record<PlaceRule, string>;
  /** Koko's line when the season brings a challenge, or a reminder. */
  tips: {
    lowFood: string;
    lowWater: string;
    noHouses: string;
    forestLow?: string;
    idle: string;
  };
  start: {
    pop: number;
    res: Res;
    buildings: Array<{ id: BuildingId; cx: number; cz: number }>;
    forest?: number;
  };
  buildings: BuildingDef[];
  milestones: Milestone[];
  wonder: {
    name: string;
    levels: number;
    costPerLevel: Res;
    /** Builder-seconds per level. */ work: number;
    cx: number;
    cz: number;
    size: number;
  };
  trades: TradeOffer[];
  events: ChapterEvent[];
  /** Base water people fetch each season (a river, a spring). */
  baseWater: number;
  /** Most trees the woods can hold (0 = no woods). */
  forestMax?: number;
  /** Trees grow back by themselves each season. */
  forestRegrow?: number;
  /** Iron tools: farms make this much more while there is iron (Kush). */
  ironTools?: number;
  /** Season id to regrowth multiplier for the woods (missing = 1). */
  forestRegrowSeasons?: Record<string, number>;
  /** The woods number is really the grass the herds eat (the Maasai). */
  forestIsGrass?: boolean;
}

export interface Placed {
  id: BuildingId;
  cx: number;
  cz: number;
  /** 0..1 while being built; 1 when done. */
  built: number;
  /** The player's job choice: 'first' gets workers before other buildings, 'pause' sends its workers elsewhere. */
  prio?: 'first' | 'pause';
}

export interface SimState {
  chapter: ChapterDef['id'];
  /** Play time in seconds. */
  time: number;
  pop: number;
  res: Record<ResId, number>;
  buildings: Placed[];
  /** 0..levels; whole number = finished levels. */
  wonder: number;
  forest: number;
  milestone: number;
  trades: number;
  /** Season index the sim last saw (to fire season starts once). */
  seasonIndex: number;
  /** Farms this year are multiplied by this (a bad year). */
  farmMult: number;
  /** Trade offer index on the table, or -1. */
  offer: number;
  /** Seconds a need has been at zero (for gentle population loss). */
  hunger: number;
  /** Time until the next person may join. */
  growth: number;
  seed: number;
}

export interface Needs {
  food: number;
  water: number;
  shelter: number;
  joy: number;
  knowledge: number;
}
