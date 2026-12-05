import type { Gear } from './race';

/**
 * The Pit Garage: gear for the racer, each one a real property of a real
 * rock. Gear opens with stars (won by answering right the first time), and
 * each piece has a science card and an on/off switch, so a player can race
 * with or without it.
 */

export type GearId = 'float' | 'heatShield' | 'bumpers';
export const GEAR_IDS: GearId[] = ['float', 'heatShield', 'bumpers'];

export interface GearCard {
  id: GearId;
  name: string;
  /** Stars needed to open it. */
  stars: number;
  /** What it does in the race. */
  race: string;
  /** The real science behind it. */
  science: string;
  /** Where its idea comes from. */
  rock: string;
}

export const GEAR: GearCard[] = [
  {
    id: 'float',
    name: 'Pumice tires',
    stars: 2,
    race: 'A little faster on water.',
    science: 'Pumice is full of gas bubbles, so it is light enough to float. Rafts of pumice from undersea volcanoes have drifted thousands of kilometers across the ocean.',
    rock: 'Pumice',
  },
  {
    id: 'heatShield',
    name: 'Basalt heat shield',
    stars: 4,
    race: 'A little faster on lava.',
    science: 'Basalt is made from cooled lava, and it takes a lot of heat to melt it again. People spin basalt into fibers for fireproof cloth.',
    rock: 'Basalt',
  },
  {
    id: 'bumpers',
    name: 'Quartz bumpers',
    stars: 7,
    race: 'Lose much less speed when you bump a wall.',
    science: 'Quartz is one of the hardest common minerals. It scratches glass, and it lasts while softer minerals wear away. That is why so much sand is quartz.',
    rock: 'Granite (quartz crystals)',
  },
];

/** The gear that is open with this many stars. */
export function gearOpen(stars: number): GearId[] {
  return GEAR.filter((g) => stars >= g.stars).map((g) => g.id);
}

/** The gear to race with: open, and not switched off. */
export function gearFor(stars: number, off: readonly GearId[]): Gear {
  const open = gearOpen(stars).filter((id) => !off.includes(id));
  return { float: open.includes('float'), heatShield: open.includes('heatShield'), bumpers: open.includes('bumpers') };
}

/** The next piece of gear to open, if any. */
export function nextGear(stars: number): GearCard | null {
  return GEAR.find((g) => stars < g.stars) ?? null;
}
