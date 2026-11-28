import type { Rock } from './cycle';

/**
 * The Rock Collection: a card for every rock the racer has become. Each card
 * says how the rock forms, what to look for, a safe test a child can do at
 * home or school, and a real place to see it.
 */

export interface RockCard {
  rock: Rock;
  /** How it forms, in one or two short sentences. */
  forms: string;
  look: string;
  /** A safe test (no hammers, no acid). */
  test: string;
  where: string;
  /** How the card is won. */
  how: string;
}

export const ROCK_CARDS: RockCard[] = [
  {
    rock: 'granite',
    forms: 'Magma cools slowly, deep underground, over a very long time.',
    look: 'Big crystals you can see: pink or white, gray or clear, and black specks.',
    test: 'Use a magnifying glass. Count how many colors of crystal you can find.',
    where: 'Half Dome in Yosemite, California, and many kitchen counters.',
    how: 'Finish a Lava Run race the slow, deep way.',
  },
  {
    rock: 'basalt',
    forms: 'Lava cools fast, out in the open air or in the sea.',
    look: 'Dark gray or black, with crystals too tiny to see.',
    test: 'Look at a dark rock with a magnifying glass. If you still cannot see crystals, it may be basalt.',
    where: 'Hawaii, and the Giant’s Causeway in Northern Ireland.',
    how: 'Finish a Lava Run race as a lava flow, or in the sea.',
  },
  {
    rock: 'pumice',
    forms: 'Gassy lava cools so fast that its bubbles are trapped inside.',
    look: 'Light gray, rough, full of tiny holes.',
    test: 'Put a piece of pumice in a bowl of water. It floats!',
    where: 'Near many volcanoes, and in shops, where it is sold to smooth rough skin.',
    how: 'Finish Island Volcano by blasting out of the crater.',
  },
  {
    rock: 'obsidian',
    forms: 'Thick lava cools so fast that no crystals can grow. It turns to glass.',
    look: 'Shiny and black, smooth like glass, with curved edges where it breaks.',
    test: 'Only look, never touch broken edges: obsidian can be sharper than a knife.',
    where: 'Obsidian Cliff in Yellowstone, Wyoming.',
    how: 'Build all three volcanoes in the lava mixer at the Volcano Lab.',
  },
  {
    rock: 'gravel',
    forms: 'Weathering breaks rock apart. A river rolls the pieces until they are round, then drops them where it slows down.',
    look: 'Rounded pebbles of many colors, smooth from rolling.',
    test: 'Shake a few small stones in a jar of water for a long time. Their sharp corners start to wear off.',
    where: 'The gravel bars on the bends of almost any river.',
    how: 'Finish Down the Canyon at the gravel bar.',
  },
  {
    rock: 'sand',
    forms: 'Rock breaks into tiny grains. Water or wind carries them far before they settle.',
    look: 'Tiny grains you can feel. Many are clear or white quartz.',
    test: 'Rub sand between your fingers. Then look at a few grains with a magnifying glass.',
    where: 'Beaches, and the dunes of Great Sand Dunes National Park in Colorado.',
    how: 'Finish a River Run race at the beach or in the dunes.',
  },
  {
    rock: 'mud',
    forms: 'The tiniest bits of rock are carried the farthest. They settle only in calm water.',
    look: 'Soft and smooth, too fine to see the grains.',
    test: 'Stir some soil into a jar of water and wait. Sand sinks first. Mud settles last, on top.',
    where: 'Calm bays, lakes and the dry lake beds in deserts.',
    how: 'Finish a River Run race in the calm bay or on the dry lake.',
  },
  {
    rock: 'sandstone',
    forms: 'Layers of sand are pressed down and glued together by minerals.',
    look: 'Gritty to touch, often tan, red or yellow, sometimes in stripes.',
    test: 'Rub it gently on paper. A few sand grains may come off.',
    where: 'The red cliffs and arches of the deserts in Utah and Arizona.',
    how: 'Race Desert Winds: you start as a chunk of sandstone.',
  },
];

export const card = (rock: Rock): RockCard | undefined => ROCK_CARDS.find((c) => c.rock === rock);
