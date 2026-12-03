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
    rock: 'magma',
    forms: 'Rock deep under a mountain range gets so hot that it melts. Then the cycle can start all over again.',
    look: 'You cannot see magma underground. When it comes out of a volcano, we call it lava: glowing orange and red.',
    test: 'Melt a square of chocolate in a warm hand, then let it cool in the fridge. It goes from solid to liquid and back, like rock (but rock needs far more heat).',
    where: 'Under Yellowstone in Wyoming there is a huge chamber of hot, partly melted rock.',
    how: 'Finish a Deep Squeeze race the hottest, deepest way.',
  },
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
    how: 'Race Desert Winds, or finish Into the Bay in the sandy shallows.',
  },
  {
    rock: 'conglomerate',
    forms: 'Round pebbles settle near a shore or in a river. Layers press them, and minerals glue them together.',
    look: 'Round pebbles of many colors, stuck in a finer, sandy cement.',
    test: 'Count the pebbles in one piece. Are they round or sharp? Round ones were rolled by water.',
    where: 'Many river canyons, and the Maroon Bells mountains in Colorado.',
    how: 'Finish Into the Bay near the shore.',
  },
  {
    rock: 'shale',
    forms: 'Fine mud settles in deep, calm water. The layers above press it into rock.',
    look: 'Gray or black, smooth, in thin layers that break off flat.',
    test: 'Look at the edge of a piece. Can you see thin layers, like pages in a book?',
    where: 'The Burgess Shale in Canada, full of very old fossils.',
    how: 'Finish Into the Bay in the deep, calm water.',
  },
  {
    rock: 'limestone',
    forms: 'Shells pile up on the floor of a warm, shallow sea. Layers press them, and minerals glue them.',
    look: 'White, gray or cream, often with bits of shell or coral you can see.',
    test: 'Look for tiny shells with a magnifying glass. Many limestones are full of them.',
    where: 'The White Cliffs of Dover in England, and the Great Pyramid of Giza, built of limestone blocks.',
    how: 'Finish Layer Cake Cliffs in the warm sea.',
  },
  {
    rock: 'marble',
    forms: 'Limestone is heated and squeezed deep underground. Its crystals grow together without melting.',
    look: 'White or swirled with color, with crystals that sparkle a little.',
    test: 'Find marble in a building or a statue. Look closely for the tiny crystals.',
    where: 'The Lincoln Memorial in Washington, D.C., and the quarries of Carrara in Italy.',
    how: 'Finish Layer Cake Cliffs the buried, squeezed way.',
  },
  {
    rock: 'slate',
    forms: 'Shale is heated a little and squeezed hard. Its tiny minerals line up flat.',
    look: 'Dark gray, smooth and flat. It splits into thin sheets.',
    test: 'Look at an old roof tile or chalkboard. Many are made of slate.',
    where: 'The slate mountains of Wales, and roofs in many old towns.',
    how: 'Finish the Squeeze Tunnel the warm way.',
  },
  {
    rock: 'schist',
    forms: 'More heat and squeezing grow shiny, flat minerals called mica.',
    look: 'Sparkly and silvery in the light, with wavy layers.',
    test: 'Tilt a piece in the sun. The flat mica flakes flash like glitter.',
    where: 'The rock under much of New York City, called Manhattan schist.',
    how: 'Finish the Squeeze Tunnel the hotter way.',
  },
  {
    rock: 'gneiss',
    forms: 'Rock is heated and squeezed so hard that its minerals sort into light and dark bands. It never melts.',
    look: 'Light and dark stripes, often wavy.',
    test: 'Trace the stripes with your finger. Are they straight or bent?',
    where: 'The Acasta Gneiss in Canada, one of the oldest rocks on Earth.',
    how: 'Finish the Squeeze Tunnel the hottest way.',
  },
  {
    rock: 'quartzite',
    forms: 'Sandstone is heated and squeezed until its sand grains grow tightly together.',
    look: 'Hard and glassy, often white, pink or tan.',
    test: 'Compare it with sandstone. Rub both on paper: sandstone loses grains, quartzite does not.',
    where: 'The Baraboo Hills in Wisconsin.',
    how: 'Finish Mountain Rise in the change band.',
  },
];

export const card = (rock: Rock): RockCard | undefined => ROCK_CARDS.find((c) => c.rock === rock);
