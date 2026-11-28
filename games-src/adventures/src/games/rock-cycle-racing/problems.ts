type Rng = () => number;
import type { Answer, Question } from './content';
import type { Leg } from './tracks';

/**
 * The questions asked at the race gates, by leg and level (tier 1 to 3),
 * and the talk-it-through debrief after each leg. Every wrong answer names
 * the mistake behind it (a real misconception) and a kind fix.
 *
 * Wording rule (owner, 2026-10-10): short sentences, facts first, then one
 * plain question, in words that match the picture.
 *
 * Facts checked against the USGS (volcanoes and the rock cycle), the
 * Smithsonian Global Volcanism Program and the National Park Service.
 */

export type Tier = 1 | 2 | 3;

export interface GateQuestion extends Question {
  leg: Leg;
  tier: Tier;
}

const A = (text: string): Answer => ({ text, right: true });
const W = (text: string, mistake: string, fix: string): Answer => ({ text, right: false, mistake, fix });

/** The mistakes the questions teach, with a plain name for the grown-ups page. */
export const MISTAKES: Record<string, string> = {
  'magma-lava-same': 'Thinks magma and lava are different stuff (they are the same melted rock, in a different place)',
  'ash-is-lava': 'Mixes up ash and lava',
  'slow-small': 'Thinks slow cooling makes small crystals',
  'fast-big': 'Thinks fast cooling makes big crystals',
  'all-igneous-volcano': 'Thinks all igneous rock comes out of volcanoes',
  'floating-not-rock': 'Thinks a rock that floats can not be a real rock',
  'volcano-only-land': 'Thinks volcanoes only erupt on land',
  'magma-from-core': 'Thinks magma comes from the Earth\'s core',
  'big-goes-far': 'Thinks the biggest pieces travel the farthest',
  'weathering-is-erosion': 'Mixes up weathering (breaking) and erosion (carrying)',
  'rocks-never-change': 'Thinks rocks never change',
  'fixed-order': 'Thinks the rock cycle always goes in one fixed order',
  'only-water': 'Thinks only water wears rock down',
  'fast-time': 'Thinks rock changes happen quickly',
};

export const QUESTIONS: GateQuestion[] = [
  // ── Lava Run, level 1 ──
  {
    id: 'lava-magma-lava',
    leg: 'lava',
    tier: 1,
    text: 'Melted rock under the ground is called magma. When it comes out of a volcano, it gets a new name. What is it called?',
    answers: [
      A('Lava'),
      W('Ash', 'ash-is-lava', 'Ash is tiny bits of broken rock and glass that blow out of a volcano. Melted rock that flows out is lava.'),
      W('Magma, the same name', 'magma-lava-same', 'It is the same melted rock, but it gets a new name outside. Magma is under the ground. Lava is above it.'),
    ],
    hint: 'Think of the bright, runny rock you see pouring down a volcano.',
    pic: 'volcano',
  },
  {
    id: 'lava-igneous',
    leg: 'lava',
    tier: 1,
    text: 'Some rocks form when melted rock cools and hardens. They are called igneous rocks. Which rock is igneous?',
    answers: [
      A('Basalt'),
      W('Sandstone', 'rocks-never-change', 'Sandstone is sand glued together. That makes it a sedimentary rock.'),
      W('Mud', 'rocks-never-change', 'Mud is tiny bits of broken rock. It has not melted or cooled.'),
    ],
    hint: 'Igneous means "made by fire". Which rock comes from lava?',
    pic: 'cooling',
  },
  {
    id: 'lava-where-magma',
    leg: 'lava',
    tier: 1,
    text: 'Under the Earth\'s crust it is very hot. In some places rock melts into magma. Where does magma form?',
    answers: [
      A('Deep under the ground, below the crust'),
      W('In the Earth\'s core', 'magma-from-core', 'The core is far too deep. Magma forms much closer, in and just below the crust.'),
      W('In the clouds', 'rocks-never-change', 'Clouds are tiny water drops. Rock melts deep under the ground, where it is hot.'),
    ],
    hint: 'The race started in a magma chamber. Was it up high or down low?',
    pic: 'volcano',
  },
  {
    id: 'lava-cools-hard',
    leg: 'lava',
    tier: 1,
    text: 'Lava is melted rock, so it is runny. What happens to lava when it cools?',
    answers: [
      A('It hardens into solid rock'),
      W('It turns into water', 'rocks-never-change', 'Lava is melted rock, not water. When it cools, it turns back into solid rock.'),
      W('It stays runny forever', 'rocks-never-change', 'Lava only stays runny while it is very hot. As it cools, it hardens.'),
    ],
    hint: 'Think of melted candle wax. What happens when it cools?',
    pic: 'cooling',
  },
  {
    id: 'lava-sea-volcano',
    leg: 'lava',
    tier: 1,
    text: 'There are volcanoes on land. Many more are on the ocean floor, hidden under the water. Can lava erupt under the sea?',
    answers: [
      A('Yes, it erupts on the sea floor too'),
      W('No, water stops every eruption', 'volcano-only-land', 'Water can not stop magma pushing up. Lava erupts on the sea floor and cools into round pillow lava.'),
      W('No, volcanoes are only on mountains', 'volcano-only-land', 'Most volcanoes are under the ocean. Some grow tall enough to make islands, like Hawaii.'),
    ],
    hint: 'Hawaii is a chain of islands. How did they get there?',
    pic: 'volcano',
  },
  {
    id: 'lava-ash',
    leg: 'lava',
    tier: 1,
    text: 'Some eruptions blast out a gray cloud. It is made of tiny bits of broken rock and glass. What is it called?',
    answers: [
      A('Volcanic ash'),
      W('Lava', 'ash-is-lava', 'Lava is melted rock that flows. The gray cloud is ash: tiny bits of rock and glass.'),
      W('Steam only', 'ash-is-lava', 'Volcanoes do give off steam, but a gray cloud that falls like dust is ash.'),
    ],
    hint: 'It falls on the ground like gray snow.',
    pic: 'volcano',
  },
  // ── Lava Run, level 2 ──
  {
    id: 'lava-slow-crystals',
    leg: 'lava',
    tier: 2,
    text: 'Magma that stays deep underground cools very slowly. Its crystals have lots of time to grow. What size are its crystals?',
    answers: [
      A('Big, easy to see'),
      W('Too tiny to see', 'slow-small', 'Slow cooling gives crystals time to grow, so they get big. Tiny crystals come from fast cooling.'),
      W('There are no crystals', 'slow-small', 'Rock that cools slowly is full of crystals. Only lava that cools in an instant makes glass with none.'),
    ],
    hint: 'More time to grow means bigger or smaller?',
    pic: 'cooling',
  },
  {
    id: 'lava-fast-crystals',
    leg: 'lava',
    tier: 2,
    text: 'Lava in the open air cools fast, in days or weeks. Its crystals have very little time to grow. What size are its crystals?',
    answers: [
      A('Tiny, too small to see'),
      W('Big, easy to see', 'fast-big', 'Fast cooling gives crystals no time to grow, so they stay tiny. Big crystals need slow cooling.'),
      W('As big as your hand', 'fast-big', 'Crystals that big need thousands of years deep underground. Lava cools far too fast.'),
    ],
    hint: 'Less time to grow means bigger or smaller?',
    pic: 'cooling',
  },
  {
    id: 'lava-granite-where',
    leg: 'lava',
    tier: 2,
    text: 'Granite is an igneous rock with big crystals. Big crystals grow when magma cools slowly. Where did granite form?',
    answers: [
      A('Deep underground'),
      W('On top of a volcano', 'all-igneous-volcano', 'Not all igneous rock comes out of volcanoes. Granite formed deep underground, where magma cools slowly.'),
      W('At the bottom of a river', 'rocks-never-change', 'A river drops pieces of rock, but it does not melt them. Granite formed from magma, deep underground.'),
    ],
    hint: 'Where does magma cool the slowest?',
    pic: 'cooling',
  },
  {
    id: 'lava-pumice-float',
    leg: 'lava',
    tier: 2,
    text: 'Pumice is full of tiny holes. The holes are where gas bubbles were in the lava. Why can pumice float on water?',
    answers: [
      A('Its holes are full of air'),
      W('It is not a real rock', 'floating-not-rock', 'Pumice is a real igneous rock. It floats because its many holes hold air.'),
      W('It is still hot inside', 'floating-not-rock', 'Pumice floats even when it is cold. Its holes hold air, like a life jacket.'),
    ],
    hint: 'What fills a bubble?',
    pic: 'cooling',
  },
  {
    id: 'lava-pillow',
    leg: 'lava',
    tier: 2,
    text: 'Lava that oozes out on the sea floor is cooled fast by the cold water. It makes round lumps. What are they called?',
    answers: [
      A('Pillow lava'),
      W('Pumice', 'floating-not-rock', 'Pumice is gassy lava full of holes. Lava that cools in round lumps under the sea is pillow lava.'),
      W('Sand', 'rocks-never-change', 'Sand is rock broken into grains. Round lumps of cooled lava under the sea are pillow lava.'),
    ],
    hint: 'Their shape is soft and round, like something on your bed.',
    pic: 'volcano',
  },
  {
    id: 'lava-ocean-floor',
    leg: 'lava',
    tier: 2,
    text: 'Lava keeps erupting along long cracks on the ocean floor. It cools fast into a dark rock. Which rock makes most of the ocean floor?',
    answers: [
      A('Basalt'),
      W('Granite', 'slow-small', 'Granite cools slowly, deep underground. The ocean floor is lava that cooled fast: basalt.'),
      W('Pumice', 'floating-not-rock', 'Pumice floats, so it can not lie on the sea floor in a thick layer. The ocean floor is basalt.'),
    ],
    hint: 'It is the dark rock that lava makes when it cools fast.',
    pic: 'volcano',
  },
  // ── Lava Run, level 3 ──
  {
    id: 'lava-compare',
    leg: 'lava',
    tier: 3,
    text: 'Granite and basalt can come from the same kind of magma. Granite has big crystals. Basalt has tiny ones. What made them different?',
    answers: [
      A('How fast they cooled'),
      W('How old the magma was', 'fast-time', 'The age of the magma does not set the crystal size. The cooling speed does.'),
      W('Basalt was weathered into small pieces', 'weathering-is-erosion', 'Weathering breaks rock into pieces, but it does not shrink crystals. Basalt cooled fast.'),
    ],
    hint: 'One cooled deep underground. One cooled in the open air.',
    pic: 'cooling',
  },
  {
    id: 'lava-obsidian',
    leg: 'lava',
    tier: 3,
    text: 'Obsidian is shiny volcanic glass. It has no crystals at all. How did it cool?',
    answers: [
      A('In an instant, too fast for any crystals'),
      W('Very slowly, deep underground', 'slow-small', 'Slow cooling grows big crystals. Glass with none means it cooled almost at once.'),
      W('It never cooled', 'rocks-never-change', 'Obsidian is solid and cold. It cooled so fast that no crystals could form.'),
    ],
    hint: 'No crystals at all means even less time than basalt.',
    pic: 'cooling',
  },
  {
    id: 'lava-granite-surface',
    leg: 'lava',
    tier: 3,
    text: 'Granite forms deep underground. Yet you can see granite cliffs in the mountains. How did it get to the surface?',
    answers: [
      A('The rock above it wore away over a very long time'),
      W('It erupted out of a volcano', 'all-igneous-volcano', 'Granite never erupted. The land above it was weathered and carried away, slowly, until the granite showed.'),
      W('It floated up through the sea', 'floating-not-rock', 'Granite is far too heavy to float. Over millions of years, the rock above it wore away.'),
    ],
    hint: 'Think of what rain, ice and rivers do to rock over a long time.',
    pic: 'cycle',
  },
  {
    id: 'lava-time',
    leg: 'lava',
    tier: 3,
    text: 'The Deep Time Clock showed the deep way taking about a million years. Is that fast or slow for a change in rock?',
    answers: [
      A('That is normal: most rock changes take a very long time'),
      W('That is much too slow for rock', 'fast-time', 'Most rock changes are slow. Only an eruption is fast. Slow cooling underground really takes that long.'),
      W('Rock changes in a few days', 'fast-time', 'Lava can cool in days, but most rock changes take thousands or millions of years.'),
    ],
    hint: 'Look at how the clock ran on the deep way.',
    pic: 'cycle',
  },
  {
    id: 'lava-gas-explode',
    leg: 'lava',
    tier: 3,
    text: 'Magma can hold a lot of gas, like a shaken bottle of soda. When the gas rushes out, the eruption blasts. What rock can this make?',
    answers: [
      A('Pumice, full of gas holes'),
      W('Granite', 'all-igneous-volcano', 'Granite cools slowly underground, with no blast. A gassy blast makes pumice.'),
      W('Sandstone', 'rocks-never-change', 'Sandstone is sand glued together. A gassy blast of lava makes pumice.'),
    ],
    hint: 'The gas bubbles get stuck in the rock as it cools.',
    pic: 'volcano',
  },
  {
    id: 'lava-cycle-again',
    leg: 'lava',
    tier: 3,
    text: 'Basalt can be buried deep again, where it is hot. If it gets hot enough, what can it turn back into?',
    answers: [
      A('Magma'),
      W('Lava, while still underground', 'magma-lava-same', 'Melted rock under the ground is magma. It only gets the name lava outside.'),
      W('Nothing, rock stays the same forever', 'rocks-never-change', 'Rocks keep changing in the rock cycle. Hot enough, basalt melts back into magma.'),
    ],
    hint: 'The race started with melted rock under the ground. What was it called?',
    pic: 'cycle',
  },

  // ── River Run, level 1 ──
  {
    id: 'river-weathering',
    leg: 'river',
    tier: 1,
    text: 'Rain, ice and plant roots slowly crack rock into pieces. What is this breaking called?',
    answers: [
      A('Weathering'),
      W('Erosion', 'weathering-is-erosion', 'Erosion is the carrying away. The breaking into pieces is weathering.'),
      W('Erupting', 'ash-is-lava', 'Erupting is what a volcano does. Breaking rock into pieces is weathering.'),
    ],
    hint: 'It is named after something you check before going outside.',
    pic: 'river',
  },
  {
    id: 'river-erosion',
    leg: 'river',
    tier: 1,
    text: 'A river picks up pieces of rock and carries them away. What is this carrying called?',
    answers: [
      A('Erosion'),
      W('Weathering', 'weathering-is-erosion', 'Weathering is the breaking. Carrying the pieces away is erosion.'),
      W('Melting', 'rocks-never-change', 'The river does not melt rock. It carries the pieces away. That is erosion.'),
    ],
    hint: 'Breaking comes first. What is the next step called?',
    pic: 'river',
  },
  {
    id: 'river-round',
    leg: 'river',
    tier: 1,
    text: 'Rock pieces in a river knock into each other and the river bed. Their sharp corners chip off. What shape do they become?',
    answers: [
      A('Smooth and round'),
      W('Sharp and pointy', 'rocks-never-change', 'Knocking chips the corners off, so they get rounder, not sharper.'),
      W('Square', 'rocks-never-change', 'Tumbling wears the corners away. River pebbles end up smooth and round.'),
    ],
    hint: 'Think of pebbles you find in a stream.',
    pic: 'river',
  },
  {
    id: 'river-ice',
    leg: 'river',
    tier: 1,
    text: 'Water gets into a crack in a rock. At night it freezes into ice, and ice takes up more space than water. What does the ice do?',
    answers: [
      A('It pushes the crack wider'),
      W('It glues the crack shut', 'rocks-never-change', 'Ice takes more space, so it pushes. Each freeze makes the crack a little wider.'),
      W('Nothing, ice is too soft', 'only-water', 'Ice is strong enough to split rock. It wedges cracks wider, night after night.'),
    ],
    hint: 'A frozen water bottle can bulge or crack. Why?',
    pic: 'river',
  },
  {
    id: 'river-roots',
    leg: 'river',
    tier: 1,
    text: 'A tree grows on a rocky cliff. Its roots push into cracks and grow thicker. Can roots break rock?',
    answers: [
      A('Yes, roots can split rock slowly'),
      W('No, only water breaks rock', 'only-water', 'Water breaks a lot of rock, but roots do too. They push cracks apart as they grow.'),
      W('No, roots are too soft', 'only-water', 'Roots grow slowly but they push hard. Over years, they can split rock.'),
    ],
    hint: 'Have you seen a sidewalk lifted up by a tree?',
    pic: 'river',
  },
  {
    id: 'river-sand-is-rock',
    leg: 'river',
    tier: 1,
    text: 'Sand on a beach is made of tiny grains. Each grain was once part of a bigger rock. What is sand?',
    answers: [
      A('Tiny pieces of broken rock'),
      W('Tiny seeds', 'rocks-never-change', 'Sand is not alive. Each grain is a tiny piece of rock that was broken off and carried.'),
      W('Dried mud', 'big-goes-far', 'Mud is even finer than sand. Sand grains are small pieces of broken rock.'),
    ],
    hint: 'Look closely at a grain. It is hard, like a little stone.',
    pic: 'river',
  },
  // ── River Run, level 2 ──
  {
    id: 'river-drop-first',
    leg: 'river',
    tier: 2,
    text: 'When a river slows down, it can not carry as much. Heavy pieces sink first. Which pieces does it drop first?',
    answers: [
      A('The biggest pieces, like gravel'),
      W('The tiniest bits, like mud', 'big-goes-far', 'Tiny bits are light, so slow water still carries them. Big pieces are heavy and drop first.'),
      W('All pieces at the same time', 'big-goes-far', 'Pieces drop by size. The heaviest drop first, and the finest drop last.'),
    ],
    hint: 'Which is harder for water to hold up: a pebble or a grain of mud?',
    pic: 'river',
  },
  {
    id: 'river-farthest',
    leg: 'river',
    tier: 2,
    text: 'A river carries gravel, sand and mud down to the sea. Light pieces stay up in the water longest. Which travels the farthest?',
    answers: [
      A('Mud, the finest bits'),
      W('Gravel, the biggest pieces', 'big-goes-far', 'Big pieces are heavy, so they drop first. The finest bits, mud, travel the farthest.'),
      W('Sand, the middle size', 'big-goes-far', 'Sand travels far, but mud is finer and lighter, so it travels even farther.'),
    ],
    hint: 'Light things float along the longest.',
    pic: 'river',
  },
  {
    id: 'river-fast-carries',
    leg: 'river',
    tier: 2,
    text: 'A fast river after a storm is strong. A slow river in summer is gentle. Which can carry bigger rocks?',
    answers: [
      A('The fast river'),
      W('The slow river', 'big-goes-far', 'Slow water drops heavy rocks. Fast water has the power to roll big rocks along.'),
      W('They carry the same', 'big-goes-far', 'Faster water is stronger, so it can move bigger, heavier rocks.'),
    ],
    hint: 'Which one did you race faster in?',
    pic: 'river',
  },
  {
    id: 'river-canyon',
    leg: 'river',
    tier: 2,
    text: 'The Grand Canyon is about a mile deep. A river runs along the bottom. How did the canyon form?',
    answers: [
      A('The river carved it slowly, over millions of years'),
      W('An earthquake opened it in one day', 'fast-time', 'The canyon formed slowly. The Colorado River wore it down, a little at a time, for millions of years.'),
      W('It was always there', 'rocks-never-change', 'Rock changes, even if it is slow. The river carved the canyon over millions of years.'),
    ],
    hint: 'Think of the Deep Time Clock on the river.',
    pic: 'river',
  },
  {
    id: 'river-wind',
    leg: 'river',
    tier: 2,
    text: 'In the desert, strong winds blow sand against rock. Over time the rock wears down. What is doing the weathering here?',
    answers: [
      A('Wind and blowing sand'),
      W('Only rain', 'only-water', 'Deserts get little rain. There, wind and blowing sand do most of the wearing down.'),
      W('Nothing, desert rock never changes', 'rocks-never-change', 'Desert rock changes too. Blowing sand slowly sands it down, like sandpaper.'),
    ],
    hint: 'What did you ride on Desert Winds?',
    pic: 'wind',
  },
  {
    id: 'river-two-steps',
    leg: 'river',
    tier: 2,
    text: 'Weathering and erosion often happen together. One breaks the rock. One carries the pieces away. Which one breaks it?',
    answers: [
      A('Weathering'),
      W('Erosion', 'weathering-is-erosion', 'Erosion is the carrying. Weathering is the breaking.'),
      W('They are the same thing', 'weathering-is-erosion', 'They are two steps. Weathering breaks. Erosion carries.'),
    ],
    hint: 'The breaking comes first.',
    pic: 'river',
  },
  // ── River Run, level 3 ──
  {
    id: 'river-sandstone-weathers',
    leg: 'river',
    tier: 3,
    text: 'Sandstone is sand glued into rock. In the desert, wind wears it down into loose sand again. Does the rock cycle always go in one order?',
    answers: [
      A('No, a rock can take many different paths'),
      W('Yes, always magma, then igneous, then sediment', 'fixed-order', 'The rock cycle has no set order. Sandstone can turn back into sand without ever melting.'),
      W('Yes, every rock must melt first', 'fixed-order', 'A rock does not have to melt to change. Sandstone weathers straight back into sand.'),
    ],
    hint: 'Where did you start on Desert Winds, and what did you become?',
    pic: 'cycle',
  },
  {
    id: 'river-delta',
    leg: 'river',
    tier: 3,
    text: 'Where a river meets the sea, it slows down and spreads out. It drops its load of sand and mud there. What land can this build?',
    answers: [
      A('A delta, new land at the river mouth'),
      W('A volcano', 'ash-is-lava', 'Volcanoes are built by lava. A river that drops sand and mud builds a delta.'),
      W('Nothing, the sea washes it all away', 'big-goes-far', 'Some is washed away, but rivers can drop so much that they build new land, called a delta.'),
    ],
    hint: 'The river split in three at the fork. What was that place?',
    pic: 'river',
  },
  {
    id: 'river-layers',
    leg: 'river',
    tier: 3,
    text: 'Year after year, a river drops sand and mud in the calm sea. The pieces pile up in layers. What happens to the bottom layers?',
    answers: [
      A('They are pressed down by the layers on top'),
      W('They float back up', 'big-goes-far', 'Heavy layers press down on them. They stay at the bottom and get squeezed tight.'),
      W('They melt into lava', 'magma-lava-same', 'The sea floor is cool. The bottom layers are pressed and, much later, glued into new rock.'),
    ],
    hint: 'Think of a pile of books. Which book feels the most weight?',
    pic: 'cycle',
  },
  {
    id: 'river-clue',
    leg: 'river',
    tier: 3,
    text: 'A geologist finds round, smooth pebbles high on a dry hill. What clue does their shape give?',
    answers: [
      A('A river once tumbled them'),
      W('A volcano blew them there', 'ash-is-lava', 'Volcanic bits are sharp and rough. Smooth, round pebbles were tumbled by water.'),
      W('They grew round on the hill', 'rocks-never-change', 'Pebbles do not grow. Their round shape shows water rolled them for a long time.'),
    ],
    hint: 'What made the pieces round on the River Run?',
    pic: 'river',
  },
  {
    id: 'river-time',
    leg: 'river',
    tier: 3,
    text: 'The Deep Time Clock showed a boulder turning into sand over about 20,000 years. Why does it take so long?',
    answers: [
      A('Weathering breaks off only tiny bits at a time'),
      W('It does not, it takes a few minutes', 'fast-time', 'Weathering is very slow. Each storm or freeze breaks off only a tiny bit.'),
      W('Because the river stops all winter', 'fast-time', 'Rivers do slow in winter, but the real reason is that weathering breaks only tiny bits at a time.'),
    ],
    hint: 'How much does one rain storm break off a boulder?',
    pic: 'cycle',
  },
  {
    id: 'river-playa',
    leg: 'river',
    tier: 3,
    text: 'Desert wind blows sand and fine dust. Sand piles up in dunes nearby. The dust blows on, all the way to a dry lake. Why does dust go farther?',
    answers: [
      A('It is lighter, so the wind holds it up longer'),
      W('It is heavier, so it rolls farther', 'big-goes-far', 'Heavy things drop first. Light dust stays up in the wind the longest.'),
      W('The wind only blows dust, not sand', 'only-water', 'The wind moves both. Sand drops sooner, and light dust travels farther.'),
    ],
    hint: 'It works like the river: light things travel farthest.',
    pic: 'wind',
  },
];

/** The questions for a leg at a level. */
export function bank(leg: Leg, tier: Tier): GateQuestion[] {
  return QUESTIONS.filter((q) => q.leg === leg && q.tier === tier);
}

/** A question for a gate, avoiding the ones asked most recently. */
export function pickQuestion(leg: Leg, tier: Tier, r: Rng, recent: readonly string[] = []): GateQuestion {
  const pool = bank(leg, tier);
  if (!pool.length) throw new Error(`No ${leg} questions at level ${tier}`);
  const fresh = pool.filter((q) => !recent.includes(q.id));
  const from = fresh.length ? fresh : pool;
  return from[Math.floor(r() * from.length) % from.length];
}

// ── The talk-it-through debrief after each leg ─────────────────────────────

export interface Debrief {
  leg: Leg;
  host: string;
  /** What the host says first, to start the talk. */
  intro: string;
  question: Question;
  /** Said after the right answer: the big idea of the leg. */
  bigIdea: string;
}

export const DEBRIEFS: Record<Leg, Debrief> = {
  lava: {
    leg: 'lava',
    host: 'ana',
    intro: 'Let\'s talk it through. You raced through two volcanoes, and you could finish as granite, basalt or pumice.',
    question: {
      id: 'lava-talk',
      text: 'Granite, basalt and pumice all came from magma. What decided which rock you became?',
      answers: [
        A('Where the magma cooled, and how fast'),
        W('Which volcano it was in', 'all-igneous-volcano', 'You made granite and basalt in both volcanoes. What mattered was where you cooled, and how fast.'),
        W('How long you raced', 'fast-time', 'The race time did not matter. Slow cooling underground made granite. Fast cooling outside made basalt.'),
      ],
      hint: 'Think about the deep ways and the ways out into the air.',
      pic: 'cooling',
    },
    bigIdea: 'Igneous rocks form when melted rock cools. Slow cooling deep down makes big crystals. Fast cooling outside makes tiny ones, and gas makes holes.',
  },
  river: {
    leg: 'river',
    host: 'noor',
    intro: 'Let\'s talk it through. You started as solid rock and ended up as gravel, sand or mud.',
    question: {
      id: 'river-talk',
      text: 'On both tracks the way you took decided your size. What decided how small you got?',
      answers: [
        A('How far the water or wind carried me'),
        W('How big I was at the start', 'big-goes-far', 'You started big each time. The farther you were carried, the more you were broken and the smaller you got.'),
        W('How hot it was', 'only-water', 'Heat did not break you here. Water and wind did, a bit more the farther they carried you.'),
      ],
      hint: 'Gravel dropped near. Mud went farthest.',
      pic: 'river',
    },
    bigIdea: 'Weathering breaks rock into pieces, and erosion carries them. Big pieces drop first. The farther they go, the smaller and rounder they get.',
  },
};
