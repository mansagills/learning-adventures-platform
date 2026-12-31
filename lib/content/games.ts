/**
 * Every playable game and activity on the public site.
 *
 * This list only includes content that actually exists as an HTML file in
 * `public/`. (`lib/catalogData.ts` still holds the older catalog, including
 * placeholder ideas, for the account-based features.) The content test in
 * `tests/content/content.test.ts` fails if an `htmlPath` points at a missing
 * file.
 *
 * To add a game: drop the HTML file in `public/games/`, add an entry here, then
 * run `npm run thumbnails -- --only <slug>` to make its card picture.
 */

import { subjects, type Subject, type SubjectId } from './subjects';

export interface PlayableGame {
  /** URL slug: the game plays at /games/[slug] */
  slug: string;
  title: string;
  subject: SubjectId;
  /** 'game' = arcade-style play, 'activity' = guided interactive lesson */
  kind: 'game' | 'activity';
  /** Short grade range shown on cards, e.g. "2–5" (K = kindergarten) */
  grades: string;
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
  skills: string[];
  estimatedTime: string;
  /** Path to the self-contained HTML file in /public */
  htmlPath: string;
  /**
   * Card picture: a screenshot in /public/games/thumbnails, made with
   * `npm run thumbnails -- --only <slug>`
   */
  thumbnail: string;
  featured?: boolean;
  /**
   * Optional picture for the homepage's top picture when this game is first
   * in homeFeaturedSlugs. Without it the top picture uses `thumbnail`. The
   * "Featured games" card always shows `thumbnail`. 16:10, like the card
   * pictures.
   */
  spotlightImage?: {
    src: string;
    width: number;
    height: number;
    /** What the picture shows, for screen readers */
    alt: string;
  };
  /**
   * Not shown on the site yet (the game hasn't been updated). It stays in this
   * file; remove `hidden: true` to republish it.
   */
  hidden?: boolean;
  /**
   * Still in development: the key of the Vercel Flag that controls this game
   * (for example 'game-word-battler'). While the flag is off, the game is
   * hidden everywhere: the game list, subject pages, search, the sitemap, the
   * homepage, and its own page and game files (they show "not found").
   * Anyone with the tester pass can still see and play it.
   *
   * Switching the flag on in the Vercel dashboard (no new deploy needed)
   * puts the game on the game list, its subject page and its own page for
   * everyone. The homepage, menus, counts and sitemap pick it up once this
   * line is deleted, which publishes it for good. See docs/GAME_FLAGS.md.
   */
  flag?: string;
}

export const allGames: PlayableGame[] = [
  // ── Math ────────────────────────────────────────────────────────────────
  {
    slug: 'math-race-rally',
    title: 'Math Race Rally',
    subject: 'math',
    kind: 'game',
    grades: '1–5',
    difficulty: 'medium',
    description:
      'An arcade racer: steer through the gate with the right answer to boost past your rival, Dash. After every race, match facts at the pit stop to win bolts for new paint, styles and cars. Adding and subtracting from facts to 10 up to three-digit numbers.',
    skills: ['Addition', 'Subtraction', 'Mental Math Strategies', 'Regrouping'],
    estimatedTime: '10–20 min',
    // Rebuilt with the Adventure Kit as a behind-the-car racer; replaces Math Memory Match (merged in as the pit stop, UX-4 M4)
    htmlPath: '/games/play/math-race-rally/index.html',
    thumbnail: '/games/thumbnails/math-race-rally.jpg',
    featured: true,
  },
  {
    slug: 'pizza-fraction-frenzy',
    title: 'Forum Fraction Feast',
    subject: 'math',
    kind: 'game',
    grades: '2–4',
    difficulty: 'medium',
    description:
      'Help Baker Livia get a Roman forum ready for the festival. Cut fair shares, mark fractions on the milestone road, compare shares at the market and match equal fractions in the mosaic to light four bronze braziers, then race the clock in Frenzy mode.',
    skills: [
      'Fractions',
      'Fractions on a Number Line',
      'Comparing Fractions',
      'Equivalent Fractions',
    ],
    estimatedTime: '30–45 min',
    // Rebuilt with the Adventure Kit in the Ancient Kingdoms world (game worlds W2); Fraction Pizza Party is merged in (UX-4 M6)
    htmlPath: '/games/play/pizza-fraction-frenzy/index.html',
    thumbnail: '/games/thumbnails/pizza-fraction-frenzy.jpg',
    featured: true,
  },
  {
    slug: 'multiplication-space-quest',
    title: 'Multiplication Space Quest',
    subject: 'math',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'Fly a starfighter for the Star Station and blast answer rocks to clear the Static. Learn the times tables in four sectors (equal groups, the tricky facts, sharing cargo and fact families), win at Bingo against the Static, land the fleet on an alien planet, then race the clock in Meteor Run.',
    skills: ['Multiplication', 'Times Tables', 'Division', 'Fact Families'],
    estimatedTime: '30–45 min',
    // Rebuilt with the Adventure Kit in the Star Station world (game worlds W2); Bingo Bonanza and Tables Adventure are merged in (UX-4 M7)
    htmlPath: '/games/play/multiplication-space-quest/index.html',
    thumbnail: '/games/thumbnails/multiplication-space-quest.jpg',
    featured: true,
  },
  {
    slug: 'math-adventure-island',
    title: 'Math Adventure Island',
    subject: 'math',
    kind: 'game',
    grades: '2–5',
    difficulty: 'medium',
    description:
      'Explore an island and light its four torches by solving word problems. Find buried treasure with estimation clues from Pip the parrot, then beat Pip at the Island Quiz Show.',
    skills: [
      'Word Problems',
      'Mixed Operations',
      'Estimation',
      'Coordinate Grids',
    ],
    estimatedTime: '30–45 min',
    htmlPath: '/games/play/math-adventure-island/index.html',
    thumbnail: '/games/thumbnails/math-adventure-island.jpg',
  },
  {
    slug: 'math-dash',
    title: 'Math Dash: Library Rush',
    subject: 'math',
    kind: 'game',
    grades: '1–3',
    difficulty: 'medium',
    description:
      'A fast library action game: grab books and shelve each one by its number while you dodge chatty classmates. Pick library powers as you go. Tens, hundreds and comparing with < and >.',
    skills: ['Place Value', 'Comparing Numbers', 'Tens and Hundreds'],
    estimatedTime: '10–20 min',
    // Rebuilt with the Adventure Kit as a survivors-style action game (owner redesign, UX-4 M2)
    htmlPath: '/games/play/math-dash/index.html',
    thumbnail: '/games/thumbnails/math-dash.jpg',
  },
  {
    slug: 'money-market-madness',
    title: 'Money Market Madness',
    subject: 'math',
    kind: 'game',
    grades: '1–4',
    difficulty: 'medium',
    description:
      'Run a snack stand at the market with Chef Amara. Count the coins customers pay with, check if it is enough and make change. Spend what you earn on new food, drinks, toppings and a fancier stand.',
    skills: ['Counting Coins', 'Making Change', 'Adding Money'],
    estimatedTime: '15–30 min',
    // Rebuilt with the Adventure Kit; replaces Cafeteria Cashier (merged in, UX-4 M3)
    htmlPath: '/games/play/money-market-madness/index.html',
    thumbnail: '/games/thumbnails/money-market-madness.jpg',
  },
  {
    slug: 'time-attack-clock',
    title: 'Time Attack Clock',
    subject: 'math',
    kind: 'game',
    grades: '1–3',
    difficulty: 'easy',
    description:
      'The town clock tower has stopped! Read clocks for the school, drag the hands at the bus stop and work out baking times at the bakery to fix it. Then race Mr. Tock in a 60-second Time Attack.',
    skills: ['Telling Time', 'Setting a Clock', 'Elapsed Time'],
    estimatedTime: '15–30 min',
    // Rebuilt with the Adventure Kit (UX-4 M3)
    htmlPath: '/games/play/time-attack-clock/index.html',
    thumbnail: '/games/thumbnails/time-attack-clock.jpg',
  },
  {
    slug: 'counting-carnival',
    title: 'Counting Carnival',
    subject: 'math',
    kind: 'game',
    grades: 'K–2',
    difficulty: 'easy',
    description:
      'Walk around a carnival with Ringmaster Rosa and Munch the snack monster. Count ducks, toss rings onto ten-frames, pick the plate with more snacks and pay for prizes with tens and ones.',
    skills: ['Counting', 'Comparing Numbers', 'Making Ten', 'Tens and Ones'],
    estimatedTime: '15–30 min',
    // Rebuilt with the Adventure Kit; replaces Number Monster Feeding (merged in)
    htmlPath: '/games/play/counting-carnival/index.html',
    thumbnail: '/games/thumbnails/counting-carnival.jpg',
    featured: true,
  },
  {
    slug: 'number-line-ninja',
    title: 'Number Line Ninja',
    subject: 'math',
    kind: 'game',
    grades: '1–3',
    difficulty: 'medium',
    description:
      'Hop a ninja across a river of stepping stones to find numbers, add, subtract and take big hops of ten. Earn five belts with Sensei Rio.',
    skills: ['Number Line', 'Addition', 'Subtraction', 'Place Value'],
    estimatedTime: '15–30 min',
    // Rebuilt with the Adventure Kit (games-src/adventures); see docs/GAMES_3D_UPGRADE_PLAN.md
    htmlPath: '/games/play/number-line-ninja/index.html',
    thumbnail: '/games/thumbnails/number-line-ninja.jpg',
  },
  {
    slug: 'geometry-builder-challenge',
    title: 'Shape Town Builders',
    subject: 'math',
    kind: 'game',
    grades: 'K–4',
    difficulty: 'medium',
    description:
      "Help Shape Town build its clubhouse. Sort shapes at Kofi's arcade, pick solid blocks with Lupe, read blueprints with Mr. Haruto and measure gardens and fences with Priya, then open the clubhouse at sunset.",
    skills: ['2D and 3D Shapes', 'Composing Shapes', 'Area', 'Perimeter'],
    estimatedTime: '30–45 min',
    htmlPath: '/games/play/geometry-builder-challenge/index.html',
    thumbnail: '/games/thumbnails/geometry-builder-challenge.jpg',
  },
  {
    slug: 'equation-balance-scale',
    title: 'Equation Balance Scale',
    subject: 'math',
    kind: 'game',
    grades: '3–5',
    difficulty: 'hard',
    description:
      'Help the crew of an outpost on an alien planet weigh glowing crystals on big balance scales. Find out when both sides weigh the same, put the missing crystal in the gap, solve two-step stories (with a letter for the unknown), and balance three scales in The Big Weigh-in to light the beacon.',
    skills: ['Equations', 'Equal Sign', 'Missing Numbers', 'Two-Step Problems'],
    estimatedTime: '20–30 min',
    // Rebuilt with the Adventure Kit in the Star Station world, on the alien planet (game worlds W2, UX-4 M7)
    htmlPath: '/games/play/equation-balance-scale/index.html',
    thumbnail: '/games/thumbnails/equation-balance-scale.jpg',
  },
  {
    slug: 'decimal-warp-mission',
    title: 'Decimal Warp Mission',
    subject: 'math',
    kind: 'activity',
    grades: '4–6',
    difficulty: 'medium',
    description:
      'Fly a starship through hyperspace sectors to master decimals. Read place values, line up decimal points to add and subtract, then finish with a practice mission.',
    skills: ['Decimal Place Value', 'Adding Decimals', 'Subtracting Decimals'],
    estimatedTime: '15–20 min',
    // A partner game (React + Tailwind) hosted as built. Source: games-src/decimal-warp-mission/ (npm run game:decimal:build)
    htmlPath: '/games/decimal-warp-mission/index.html',
    thumbnail: '/games/thumbnails/decimal-warp-mission.jpg',
  },

  // ── Science ─────────────────────────────────────────────────────────────
  {
    slug: 'solar-system-explorer',
    title: 'Solar System Explorer',
    subject: 'science',
    kind: 'game',
    grades: '2–5',
    difficulty: 'medium',
    description:
      'Explore an observatory on the Star Station with Navigator Sol and Vee the probe. Put the planets in order, spin a globe to make day and night, find out why the Sun looks bigger than other stars, fire a cannon into orbit, visit all eight planets, then fly the Grand Tour to the edge of the solar system.',
    skills: ['Planets', 'Day and Night', 'Stars', 'Gravity and Orbits'],
    estimatedTime: '30–45 min',
    // Rebuilt with the Adventure Kit in the Star Station world (UX-4 Phase 2, Science); Planet Explorer Quest is merged in
    htmlPath: '/games/play/solar-system-explorer/index.html',
    thumbnail: '/games/thumbnails/solar-system-explorer.jpg',
    featured: true,
  },
  {
    slug: 'animal-kingdom-match',
    title: 'Animal Kingdom Match',
    subject: 'science',
    kind: 'game',
    grades: '1–4',
    difficulty: 'easy',
    description:
      'Be a Junior Ranger: spot animals with binoculars in the rainforest, the desert, the Poles and the wetland, help lost animals get home, and find night animals by their shining eyes.',
    skills: ['Habitats', 'Animal needs', 'Adaptations', 'Life cycles'],
    estimatedTime: '30–60 min',
    htmlPath: '/games/play/animal-kingdom-match/index.html',
    thumbnail: '/games/thumbnails/animal-kingdom-match.jpg',
    featured: true,
  },
  {
    slug: 'crystal-cave-chemistry',
    title: 'Crystal Cave Chemistry',
    subject: 'science',
    kind: 'game',
    grades: '4–5',
    difficulty: 'hard',
    description:
      'Mix virtual chemicals to grow crystals and learn about reactions.',
    skills: ['Chemistry', 'Crystals', 'Experiments'],
    estimatedTime: '15–25 min',
    htmlPath: '/games/crystal-cave-chemistry.html',
    hidden: true,
    thumbnail: '/games/thumbnails/crystal-cave-chemistry.jpg',
    featured: true,
  },
  {
    slug: 'weather-wizard-battle',
    title: 'Weather Wizard Battle',
    subject: 'science',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'Run, jump and use real weather powers to follow Drip the water droplet all the way round the water cycle: warm the sea, make clouds, rain on the mountains, ride a raft down the river, and steer a thunderstorm out to sea. Professor Nimbus and Dr. Iris Okoro teach the science on the way.',
    skills: ['Water Cycle', 'Weather', 'Clouds', 'Storm Safety'],
    estimatedTime: '45–60 min',
    // Rebuilt with the Adventure Kit in the Wild Lands world (UX-4 Phase 2, Science); The Water Cycle Journey is merged in
    htmlPath: '/games/play/weather-wizard-battle/index.html',
    thumbnail: '/games/thumbnails/weather-wizard-battle.jpg',
  },
  {
    slug: 'body-system-heroes',
    title: 'Body System Heroes',
    subject: 'science',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'Shrink down in the Micro-Scout and fly inside Commander Ayo’s body. Learn how the skin, teeth, lungs, gut, heart and brain work, find out which germ is making each one sick, clear it out with the body’s own defenses, and practice the healthy habits that keep germs away.',
    skills: ['Human Body', 'Body Systems', 'Germs', 'Healthy Habits'],
    estimatedTime: '30–45 min',
    // Rebuilt with the Adventure Kit in the Star Station world, inside the body (UX-4 Phase 2, Science)
    htmlPath: '/games/play/body-system-heroes/index.html',
    thumbnail: '/games/thumbnails/body-system-heroes.jpg',
  },
  {
    slug: 'ecosystem-building-tycoon',
    title: 'Ecosystem Building Tycoon',
    subject: 'science',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'Bring bare islands back to life, one season at a time. Place plants, animals and decomposers where they can really live: food chains, pollination and rich soil make combos, and the island grows healthier. Restore a meadow, a pond, the woods and a wetland, then the whole Archipelago.',
    skills: [
      'Ecosystems',
      'Food Chains',
      'Food Webs',
      'Decomposers',
      'Energy Pyramid',
    ],
    estimatedTime: '10–30 min a run',
    // Rebuilt with the Adventure Kit in the Wild Lands world (UX-4 Phase 2, Science), as a roguelike island builder
    htmlPath: '/games/play/ecosystem-building-tycoon/index.html',
    thumbnail: '/games/thumbnails/ecosystem-building-tycoon.jpg',
  },
  {
    slug: 'states-of-matter-mixer',
    title: 'States of Matter Mixer',
    subject: 'science',
    kind: 'game',
    grades: '2–4',
    difficulty: 'medium',
    description:
      'Melt, freeze and boil your way through kitchen-themed challenges.',
    skills: ['States of Matter', 'Chemistry'],
    estimatedTime: '10–20 min',
    htmlPath: '/games/states-of-matter-mixer.html',
    hidden: true,
    thumbnail: '/games/thumbnails/states-of-matter-mixer.jpg',
  },
  {
    slug: 'fossil-dig-adventure',
    title: 'Fossil Dig Adventure',
    subject: 'science',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'Join Dr. Mateo Ruiz and Pebble the sniffer dog at a fossil dig in the badlands. Dig with the right tools, read the rock layers of a tall cliff, clean your finds in the Prep Lab, measure real dinosaur footprints, then put a Triceratops back together for Museum Night.',
    skills: ['Fossils', 'Rock Layers', 'Paleontology', 'Footprints'],
    estimatedTime: '30–45 min',
    // Rebuilt with the Adventure Kit in the Wild Lands world (UX-4 Phase 2, Science)
    htmlPath: '/games/play/fossil-dig-adventure/index.html',
    thumbnail: '/games/thumbnails/fossil-dig-adventure.jpg',
  },
  {
    slug: 'magnet-power-puzzle',
    title: 'Magnet Power Puzzle',
    subject: 'science',
    kind: 'game',
    grades: '3–5',
    difficulty: 'hard',
    description: 'Use magnetic forces to solve trickier and trickier puzzles.',
    skills: ['Magnetism', 'Forces'],
    estimatedTime: '15–20 min',
    htmlPath: '/games/magnet-power-puzzle.html',
    hidden: true,
    thumbnail: '/games/thumbnails/magnet-power-puzzle.jpg',
  },
  {
    slug: 'light-laboratory-escape',
    title: 'Light Laboratory Escape',
    subject: 'science',
    kind: 'game',
    grades: '4–5',
    difficulty: 'hard',
    description: 'Bend light with mirrors and prisms to escape the lab.',
    skills: ['Light', 'Optics', 'Logic'],
    estimatedTime: '20–25 min',
    htmlPath: '/games/light-laboratory-escape.html',
    hidden: true,
    thumbnail: '/games/thumbnails/light-laboratory-escape.jpg',
  },
  {
    slug: 'plant-growing-championship',
    title: 'Plant Growing Championship',
    subject: 'science',
    kind: 'game',
    grades: '2–4',
    difficulty: 'medium',
    description: 'Grow the healthiest plants to win the championship.',
    skills: ['Plants', 'Life Cycles'],
    estimatedTime: '15–20 min',
    htmlPath: '/games/plant-growing-championship.html',
    hidden: true,
    thumbnail: '/games/thumbnails/plant-growing-championship.jpg',
  },
  {
    slug: 'rock-cycle-racing',
    title: 'Rock Cycle Racing',
    subject: 'science',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'Race as a rock in 3D! Roll out of a volcano, down a river, onto the sea floor and deep under the mountains. Every fork is a real change in the rock cycle, so the way you pick decides the rock you become. Then try the Volcano Lab and the night Grand Prix all the way round the cycle.',
    skills: [
      'Rock Cycle',
      'Volcanoes',
      'Weathering and Erosion',
      'Rock Layers',
    ],
    estimatedTime: '45–75 min',
    // Rebuilt with the Adventure Kit in low-poly 3D in the Wild Lands world (UX-4 Phase 2, Science); Volcano Explorer Lab is merged in
    htmlPath: '/games/play/rock-cycle-racing/index.html',
    thumbnail: '/games/thumbnails/rock-cycle-racing.jpg',
  },
  {
    slug: 'sound-wave-surfer',
    title: 'Sound Wave Surfer',
    subject: 'science',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'Surf sound waves and make music as you learn how sound travels.',
    skills: ['Sound', 'Waves'],
    estimatedTime: '10–20 min',
    htmlPath: '/games/sound-wave-surfer.html',
    hidden: true,
    thumbnail: '/games/thumbnails/sound-wave-surfer.jpg',
  },
  {
    slug: 'ocean-depth-diver',
    title: 'Ocean Depth Diver',
    subject: 'science',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'Join Dr. Lani Kahale and Finn the robot camera at a field camp by the sea. Steer the Little Nautilus down through the ocean’s layers, photograph the animals that live in each one, design your own sea creatures, take a sample at the hot vents, then dive all the way to the bottom of a trench.',
    skills: ['Ocean Zones', 'Marine Life', 'Food Chains', 'Adaptations'],
    estimatedTime: '30–45 min',
    // Rebuilt with the Adventure Kit in the Wild Lands world (UX-4 Phase 2, Science)
    htmlPath: '/games/play/ocean-depth-diver/index.html',
    thumbnail: '/games/thumbnails/ocean-depth-diver.jpg',
  },
  {
    slug: 'simple-machines-construction',
    title: 'Simple Machines Construction',
    subject: 'science',
    kind: 'game',
    grades: '3–5',
    difficulty: 'hard',
    description: 'Build contraptions with levers, pulleys and ramps.',
    skills: ['Simple Machines', 'Engineering'],
    estimatedTime: '20–25 min',
    htmlPath: '/games/simple-machines-construction.html',
    hidden: true,
    thumbnail: '/games/thumbnails/simple-machines-construction.jpg',
  },
  {
    slug: 'pollution-solution-squad',
    title: 'Pollution Solution Squad',
    subject: 'science',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'Trash keeps washing up on Turtle Beach. Follow it upstream with the Pollution Solution Squad and Ollie the otter: pick up trash, craft and test fixes at the Workbench, clean up an oil spill and a green wetland, stop the pollution at its source on the farms and in town, then build your own Nature Center.',
    skills: ['Pollution', 'Water Quality', 'Engineering Design', 'Recycling'],
    estimatedTime: '60–90 min',
    // Rebuilt with the Adventure Kit in the Wild Lands world (UX-4 Phase 2, Science); Ocean Conservation Heroes is merged in
    htmlPath: '/games/play/pollution-solution-squad/index.html',
    thumbnail: '/games/thumbnails/pollution-solution-squad.jpg',
  },
  {
    slug: 'simple-machines-lab',
    title: 'Simple Machines Lab',
    subject: 'science',
    kind: 'activity',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'Discover the six simple machines and how they make work easier.',
    skills: ['Simple Machines', 'Forces'],
    estimatedTime: '25–30 min',
    htmlPath: '/lessons/simple-machines-lab.html',
    hidden: true,
    thumbnail: '/games/thumbnails/simple-machines-lab.jpg',
  },

  // ── English ─────────────────────────────────────────────────────────────
  {
    slug: 'word-battler',
    title: 'Word Battler',
    subject: 'english',
    kind: 'game',
    grades: '2–5',
    difficulty: 'medium',
    description:
      'A turn-based word battle in the Storybook Realm: play word cards to define, fill the blank, use a word or find its opposite, and befriend word creatures to collect. Rarer creatures carry harder words.',
    skills: ['Vocabulary', 'Word Meaning', 'Context Clues', 'Antonyms'],
    estimatedTime: '15–30 min',
    htmlPath: '/games/play/word-battler/index.html',
    // A placeholder card picture until the game is screenshotted with
    // `npm run thumbnails -- --only word-battler`.
    thumbnail: '/games/thumbnails/word-battler.jpg',
    // In development (half 2 still to come): hidden until this Vercel Flag is
    // on. Delete this line to publish. See docs/GAME_FLAGS.md.
    flag: 'game-word-battler',
  },
  {
    slug: 'word-dash',
    title: 'Word Dash',
    subject: 'english',
    kind: 'game',
    grades: '2–5',
    difficulty: 'medium',
    description:
      'A reading race at Bounce Bay: run five bouncy foam obstacle courses, and at every gate run through the door with the right spelling, word, comma, apostrophe or capital letter. Nobody is knocked out, careful readers win the show, and the Big Show waits at night.',
    skills: ['Spelling', 'Homophones', 'Word Meaning', 'Parts of Speech', 'Punctuation', 'Capitalization'],
    estimatedTime: '10–30 min',
    htmlPath: '/games/play/word-dash/index.html',
    // A placeholder card picture until the game is screenshotted with
    // `npm run thumbnails -- --only word-dash`.
    thumbnail: '/games/thumbnails/word-dash.jpg',
    // The whole game, waiting for the team's QA (and the name may change
    // before launch): hidden until this Vercel Flag is on. Delete this line
    // to publish. See docs/GAME_FLAGS.md.
    flag: 'game-word-dash',
  },
  {
    slug: 'story-island',
    title: 'Story Island',
    subject: 'english',
    kind: 'game',
    grades: '2–5',
    difficulty: 'medium',
    description:
      'Move to a tiny island and write for your neighbors: a dock sign, a recipe, letters, a lost-goat poster, a bedtime story. Build each piece at the Writing Desk, deliver it, and watch the island grow, all the way to the Story Festival.',
    skills: ['Writing', 'Sentences', 'Letters', 'Paragraphs', 'Opinion Writing', 'Storytelling'],
    estimatedTime: '20–40 min',
    htmlPath: '/games/play/story-island/index.html',
    // A placeholder card picture until the game is screenshotted with
    // `npm run thumbnails -- --only story-island`.
    thumbnail: '/games/thumbnails/story-island.jpg',
    // In development: hidden until this Vercel Flag is on. Delete this line to
    // publish. See docs/GAME_FLAGS.md.
    flag: 'game-story-island',
  },
  {
    slug: 'spelling-bee-challenge',
    title: 'Spelling Bee Challenge',
    subject: 'english',
    kind: 'activity',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'Listen to each word, then spell your way to the top of the hive.',
    skills: ['Spelling', 'Vocabulary', 'Listening'],
    estimatedTime: '15–20 min',
    htmlPath: '/lessons/spelling-bee-challenge.html',
    hidden: true,
    thumbnail: '/games/thumbnails/spelling-bee-challenge.jpg',
    featured: true,
  },

  // ── History ─────────────────────────────────────────────────────────────
  {
    slug: 'african-kingdoms-builder',
    title: 'Kingdom Builders: Africa',
    subject: 'history',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'A peaceful 3D city builder with Jeli Awa the griot: grow eight African kingdoms and peoples, from Ancient Egypt to the Maasai, from a village to a Golden Age, then draw the trade routes that joined them.',
    skills: [
      'African History',
      'Geography',
      'Resource Management',
      'How We Know the Past',
    ],
    estimatedTime: '20–30 min a chapter',
    htmlPath: '/games/play/african-kingdoms-builder/index.html',
    // A placeholder card picture until the game is screenshotted with
    // `npm run thumbnails -- --only african-kingdoms-builder`.
    thumbnail: '/games/thumbnails/african-kingdoms-builder.jpg',
    // In development (all three parts built, waiting for the owner's play
    // test): hidden until this Vercel Flag is on. Delete this line to
    // publish. See docs/GAME_FLAGS.md. It replaces Ancient Egypt Explorer,
    // whose old address redirects here (next.config.js).
    flag: 'game-african-kingdoms-builder',
  },
  {
    slug: 'lost-city-quest',
    title: 'Lost City Quest',
    subject: 'history',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'A 3D exploring adventure on Kilwa Kisiwani, the coral stone city off the coast of Tanzania: find clues like an archaeologist, solve puzzles, sail to Songo Mnara, and use the Story Lens to meet the traveler Ibn Battuta in 1331.',
    skills: [
      'African History',
      'How We Know the Past',
      'Using Evidence',
      'Trade and Geography',
      'Comparing Sources',
    ],
    estimatedTime: '20–30 min a place',
    htmlPath: '/games/play/lost-city-quest/index.html',
    // A placeholder card picture until the game is screenshotted with
    // `npm run thumbnails -- --only lost-city-quest`.
    thumbnail: '/games/thumbnails/lost-city-quest.jpg',
    // The full game is built (both halves), waiting for the team's QA: hidden
    // until this Vercel Flag is on. Delete this line to publish. See
    // docs/GAME_FLAGS.md.
    flag: 'game-lost-city-quest',
  },
  {
    slug: 'time-thief-mystery',
    title: 'Time Thief Mystery',
    subject: 'history',
    kind: 'game',
    grades: '3–5',
    difficulty: 'medium',
    description:
      'A 3D history detective game: walk a snowy Harlem street in February 1926, the month of the first Negro History Week, question the people there and check what they say against real sources to find the one fact that was changed.',
    skills: ['Black History', 'Using Sources', 'Evidence', 'How We Know the Past'],
    estimatedTime: '20–30 min',
    htmlPath: '/games/play/time-thief-mystery/index.html',
    // A placeholder card picture until the game is screenshotted with
    // `npm run thumbnails -- --only time-thief-mystery`.
    thumbnail: '/games/thumbnails/time-thief-mystery.jpg',
    // Built, waiting for the team's QA: hidden until this Vercel Flag is on.
    // Delete this line to publish. See docs/GAME_FLAGS.md.
    flag: 'game-time-thief-mystery',
  },
  {
    slug: 'big-idea-brawl',
    title: 'Big Idea Brawl',
    subject: 'interdisciplinary',
    kind: 'game',
    grades: '4–6',
    difficulty: 'medium',
    description:
      'A comic-book card battle between big thinkers: pick one of six Legends, from Nikola Tesla to Katherine Johnson and Benjamin Banneker, play their real discoveries as cards, and read what each one really did in the Legend’s Notebook.',
    skills: ['Inventors and Scientists', 'History of Science', 'Strategy', 'Reading Closely'],
    estimatedTime: '10–15 min',
    htmlPath: '/games/play/big-idea-brawl/index.html',
    // Made from the game's own arena and fighter art (no browser to take a
    // screenshot yet); replace with `npm run thumbnails -- --only big-idea-brawl`.
    thumbnail: '/games/thumbnails/big-idea-brawl.jpg',
    // Phase 2 (six Legends, the Notebook) on a draft PR: hidden until this
    // Vercel Flag is on. Delete this line to publish. See docs/GAME_FLAGS.md.
    flag: 'game-big-idea-brawl',
  },
  {
    slug: 'seeds-of-genius',
    title: 'Seeds of Genius: George Washington Carver',
    subject: 'history',
    kind: 'game',
    grades: '3–7',
    difficulty: 'medium',
    description:
      'Explore a cozy town with George Washington Carver: observe, test soil, invent, help farmers and plan your own project.',
    skills: [
      'Black History',
      'Scientific Method',
      'Agriculture',
      'Problem Solving',
    ],
    estimatedTime: '45–60 min',
    htmlPath: '/games/seeds-of-genius/index.html',
    thumbnail: '/games/thumbnails/seeds-of-genius.jpg',
    // The homepage's top picture shows the Rift Crew at the Rift Gate
    // (owner's pick, 2026-12-10). The Featured games card and the game's own
    // card keep the screenshot above.
    spotlightImage: {
      src: '/images/home/rift-crew-at-the-gate.jpg',
      width: 963,
      height: 602,
      alt: 'Professor Moon and the six Rift Crew kids waving beside the Rift Gate, which opens onto a farm field',
    },
    featured: true,
  },
];

/**
 * Every published game on the site. Hidden games and games still behind a
 * Vercel Flag (`flag`) are left out, so everything built from this list (the
 * homepage, menus, sitemap, counts) stays the same whatever the flags say.
 */
export const games: PlayableGame[] = allGames.filter(
  (game) => !game.hidden && !game.flag
);

/**
 * Games in development, each behind its own Vercel Flag. They only show up
 * where the site checks the flags at request time: the game list
 * (/games), subject pages and the game's own page. See lib/gameFlags.ts.
 */
export const flaggedGames: PlayableGame[] = allGames.filter(
  (game) => !game.hidden && Boolean(game.flag)
);

/** Is `slug` a game in development (whatever its flag says)? */
export function isFlaggedSlug(slug: string): boolean {
  return flaggedGames.some((game) => game.slug === slug);
}

/** Subjects with at least one game in development. */
export const flaggedSubjectIds: ReadonlySet<string> = new Set(
  flaggedGames.map((game) => game.subject)
);

/**
 * The address a flagged game's files are served from: its whole folder for
 * a rebuilt game (/games/play/word-battler/, which holds its index.html), or
 * the single file for an older one-file game. While the game's flag is off,
 * the middleware answers "not found" for anything under this address.
 */
export function gameFilesPath(game: PlayableGame): string {
  const match = game.htmlPath.match(/^\/games\/play\/[^/]+\//);
  return match ? match[0] : game.htmlPath;
}

/**
 * Subjects that have at least one listed game, in the usual subject order.
 * The menus, footer, homepage, game filters, sitemap and subject pages use
 * this list, so a subject with no games yet (English, Mixed Skills) stays
 * hidden and shows up by itself once its first game is added.
 */
export const liveSubjects: Subject[] = subjects.filter((subject) =>
  games.some((game) => game.subject === subject.id)
);

/**
 * The homepage "Featured games" section, in order. The first game gets the
 * big spotlight card; the rest show as regular cards under it. To feature a
 * game, add its slug here (the content test checks that it exists).
 */
export const homeFeaturedSlugs: string[] = ['seeds-of-genius'];

export function getHomeFeaturedGames(): PlayableGame[] {
  return homeFeaturedSlugs
    .map((slug) => getGame(slug))
    .filter((game): game is PlayableGame => Boolean(game));
}

export function getGame(slug: string): PlayableGame | undefined {
  return games.find((game) => game.slug === slug);
}

export function getGamesBySubject(subject: SubjectId): PlayableGame[] {
  return games.filter((game) => game.subject === subject);
}

/** Featured items first, then the rest, capped at `limit`. */
export function getFeaturedGames(
  subject?: SubjectId,
  limit = 8
): PlayableGame[] {
  const pool = subject ? getGamesBySubject(subject) : games;
  return [
    ...pool.filter((game) => game.featured),
    ...pool.filter((game) => !game.featured),
  ].slice(0, limit);
}
