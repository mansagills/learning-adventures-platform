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
  'top-oldest': 'Thinks the top layer of rock is the oldest',
  'sandstone-fast': 'Thinks sand turns into sandstone quickly',
  'fossils-any-rock': 'Thinks fossils are found in every kind of rock',
  'metamorphic-melts': 'Thinks rock melts to become metamorphic rock',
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
  // ── Layer Bay, level 1 ──
  {
    id: 'bay-settle',
    leg: 'bay',
    tier: 1,
    text: 'A river carries sand and mud out to the sea. In the calm water, the pieces sink to the bottom. What is it called when pieces sink and pile up?',
    answers: [
      A('Settling, or deposition'),
      W('Melting', 'metamorphic-melts', 'Nothing melts here. The pieces just sink to the bottom and pile up. That is called deposition.'),
      W('Erupting', 'ash-is-lava', 'Eruptions come from volcanoes. Pieces that sink and pile up in water are settling.'),
    ],
    hint: 'Think of sand sinking to the bottom of a glass of water.',
    pic: 'layers',
  },
  {
    id: 'bay-layers-pile',
    leg: 'bay',
    tier: 1,
    text: 'Year after year, new mud and sand settle on the sea floor. They pile up in flat sheets. What are the flat sheets called?',
    answers: [
      A('Layers'),
      W('Crystals', 'slow-small', 'Crystals grow in cooling magma. Flat sheets of mud and sand piled up are layers.'),
      W('Lava flows', 'ash-is-lava', 'Lava flows come from volcanoes. Mud and sand that pile up in water make layers.'),
    ],
    hint: 'Like the layers of a cake.',
    pic: 'layers',
  },
  {
    id: 'bay-sedimentary',
    leg: 'bay',
    tier: 1,
    text: 'Sand, mud and pebbles can be pressed and glued into new rock. These rocks are called sedimentary rocks. Which rock is sedimentary?',
    answers: [
      A('Sandstone'),
      W('Basalt', 'all-igneous-volcano', 'Basalt is cooled lava, so it is igneous. Sandstone is sand glued together.'),
      W('Marble', 'metamorphic-melts', 'Marble was changed by heat and squeezing, so it is metamorphic. Sandstone is sand glued together.'),
    ],
    hint: 'Its name tells you what it is made of.',
    pic: 'layers',
  },
  {
    id: 'bay-shells',
    leg: 'bay',
    tier: 1,
    text: 'In warm, shallow seas, sea animals make shells. When they die, the shells pile up on the sea floor. Which rock can old shells become?',
    answers: [
      A('Limestone'),
      W('Granite', 'all-igneous-volcano', 'Granite is cooled magma. Shells pressed and glued together make limestone.'),
      W('Obsidian', 'all-igneous-volcano', 'Obsidian is volcanic glass. Shells pressed and glued together make limestone.'),
    ],
    hint: 'This rock is often full of tiny bits of shell.',
    pic: 'layers',
  },
  {
    id: 'bay-pebbles',
    leg: 'bay',
    tier: 1,
    text: 'Near the shore, round pebbles settle in a heap. Over time, the pebbles get glued together. What do glued pebbles become?',
    answers: [
      A('Conglomerate'),
      W('Shale', 'big-goes-far', 'Shale is made from mud, the finest bits. Glued pebbles make conglomerate.'),
      W('Magma', 'metamorphic-melts', 'Gluing does not melt rock. Glued pebbles make a sedimentary rock called conglomerate.'),
    ],
    hint: 'It looks like pebbles stuck in cement.',
    pic: 'layers',
  },
  {
    id: 'bay-fossil-where',
    leg: 'bay',
    tier: 1,
    text: 'A fossil is a shell, bone or print kept in rock. Fossils form when a living thing is buried in mud or sand. Which kind of rock holds most fossils?',
    answers: [
      A('Sedimentary rock'),
      W('Igneous rock', 'fossils-any-rock', 'Igneous rock was melted, and melting would destroy a fossil. Fossils are found in layers of sedimentary rock.'),
      W('Every kind the same', 'fossils-any-rock', 'Fossils need gentle burying in mud or sand. That happens in sedimentary rock, so most fossils are there.'),
    ],
    hint: 'Where do animals get buried gently: in mud, or in lava?',
    pic: 'layers',
  },
  // ── Layer Bay, level 2 ──
  {
    id: 'bay-oldest',
    leg: 'bay',
    tier: 2,
    text: 'A cliff has many layers of rock, one on top of another. New layers always settle on top of old ones. Which layer is the oldest?',
    answers: [
      A('The bottom layer'),
      W('The top layer', 'top-oldest', 'New layers settle on top, so the top is the youngest. The bottom layer settled first.'),
      W('The thickest layer', 'top-oldest', 'Thickness does not tell the age. The layer at the bottom settled first, so it is the oldest.'),
    ],
    hint: 'Think of a pile of mail. Which letter came first?',
    pic: 'layers',
  },
  {
    id: 'bay-compaction',
    leg: 'bay',
    tier: 2,
    text: 'More and more layers pile on top of buried sand. All that weight pushes down. What does the weight do to the sand?',
    answers: [
      A('It presses the grains tight together'),
      W('It melts the sand', 'metamorphic-melts', 'Weight alone does not melt sand. It squeezes the grains close together and pushes the water out.'),
      W('It turns the sand to water', 'rocks-never-change', 'Sand can not turn into water. The weight presses the grains tight together.'),
    ],
    hint: 'Think of stepping on a sandcastle.',
    pic: 'layers',
  },
  {
    id: 'bay-cement',
    leg: 'bay',
    tier: 2,
    text: 'Water seeps between buried grains of sand. It leaves behind minerals that dry hard, like glue. What do the minerals do?',
    answers: [
      A('They glue the grains into rock'),
      W('They melt the grains', 'metamorphic-melts', 'Nothing melts. The minerals stick the grains together, like glue.'),
      W('They wash the grains away', 'weathering-is-erosion', 'Washing away is erosion. Here the minerals stay and glue the grains together into rock.'),
    ],
    hint: 'Think of glue that sets hard.',
    pic: 'layers',
  },
  {
    id: 'bay-mud-calm',
    leg: 'bay',
    tier: 2,
    text: 'Fine mud only settles where the water is very calm. Shale is made from that mud. Where does shale form?',
    answers: [
      A('In deep, calm water'),
      W('In a fast, rushing river', 'big-goes-far', 'Fast water keeps mud floating. Mud only settles where the water is calm, often deep and far from shore.'),
      W('Inside a volcano', 'all-igneous-volcano', 'Volcanoes make igneous rock. Shale is pressed mud from calm water.'),
    ],
    hint: 'Mud stays floating while the water moves.',
    pic: 'layers',
  },
  {
    id: 'bay-slow-time',
    leg: 'bay',
    tier: 2,
    text: 'Sand on a beach is loose. Sandstone is hard rock. How long does it take sand to become sandstone?',
    answers: [
      A('Thousands to millions of years'),
      W('A few days', 'sandstone-fast', 'Layers take a very long time to pile up and harden. It takes thousands to millions of years.'),
      W('As soon as the sand lands', 'sandstone-fast', 'Sand that just landed is still loose. It must be buried, pressed and glued, which takes a very long time.'),
    ],
    hint: 'Is a beach turning into rock while you watch?',
    pic: 'layers',
  },
  {
    id: 'bay-grain-size',
    leg: 'bay',
    tier: 2,
    text: 'Conglomerate has pebbles. Sandstone has sand. Shale has mud. What is different about these three rocks?',
    answers: [
      A('The size of the pieces they are made of'),
      W('How hot they got', 'metamorphic-melts', 'None of them were heated much. They differ in piece size: pebbles, sand or mud.'),
      W('Which volcano they came from', 'all-igneous-volcano', 'These rocks did not come from volcanoes. They are made of pieces, and the pieces are different sizes.'),
    ],
    hint: 'Pebble, sand grain, bit of mud.',
    pic: 'river',
  },
  // ── Layer Bay, level 3 ──
  {
    id: 'bay-fossil-age',
    leg: 'bay',
    tier: 3,
    text: 'A fossil shell is in a low layer of a cliff. A fossil fish is in a higher layer. Which animal lived first?',
    answers: [
      A('The shell animal in the lower layer'),
      W('The fish in the higher layer', 'top-oldest', 'Higher layers settled later. So the fish lived after the shell animal.'),
      W('They lived at the same time', 'top-oldest', 'They are in different layers, so they were buried at different times. The lower layer is older.'),
    ],
    hint: 'Lower layers settled first.',
    pic: 'layers',
  },
  {
    id: 'bay-sea-on-mountain',
    leg: 'bay',
    tier: 3,
    text: 'Scientists find sea shell fossils at the top of a tall mountain. Shells form in the sea. What does this tell us?',
    answers: [
      A('The rock formed under the sea, then was pushed up'),
      W('Sea animals used to climb mountains', 'rocks-never-change', 'Sea animals lived in the sea. The rock with their shells was pushed up much later as the mountain grew.'),
      W('The fossils are fake', 'fossils-any-rock', 'They are real. Rock that formed on the sea floor can be lifted up very slowly into mountains.'),
    ],
    hint: 'Rocks can move up, very slowly, over millions of years.',
    pic: 'layers',
  },
  {
    id: 'bay-limestone-reef',
    leg: 'bay',
    tier: 3,
    text: 'A layer of limestone is full of tiny shells and coral bits. Coral lives in warm, shallow seas. What was this place like when the limestone formed?',
    answers: [
      A('A warm, shallow sea'),
      W('A cold desert', 'rocks-never-change', 'Coral can not live in a desert. Limestone with coral tells us there was a warm, shallow sea here.'),
      W('Inside a volcano', 'all-igneous-volcano', 'Volcanoes make igneous rock. Limestone with coral formed in a warm, shallow sea.'),
    ],
    hint: 'Where does coral live today?',
    pic: 'layers',
  },
  {
    id: 'bay-tilted',
    leg: 'bay',
    tier: 3,
    text: 'Layers settle flat on the sea floor. In a cliff, some layers now stand tilted and bent. What happened to them?',
    answers: [
      A('They were pushed and bent after they formed'),
      W('They settled tilted', 'top-oldest', 'Mud and sand settle flat. If layers are tilted now, the Earth pushed and bent them later.'),
      W('Nothing, rocks never move', 'rocks-never-change', 'Rocks do move, very slowly. Pushing in the Earth can tilt and bend layers.'),
    ],
    hint: 'How does sand land when it sinks in water: flat or tipped up?',
    pic: 'layers',
  },
  {
    id: 'bay-dinosaur',
    leg: 'bay',
    tier: 3,
    text: 'A dinosaur bone is found in a layer of sandstone. Below it is a layer with no dinosaurs, only old shells. Which layer is older?',
    answers: [
      A('The layer with only shells, below'),
      W('The sandstone with the dinosaur', 'top-oldest', 'The sandstone is on top, so it settled later. The shell layer below is older.'),
      W('You can not tell', 'top-oldest', 'You can tell: the layer below settled first, so it is older.'),
    ],
    hint: 'Read the layers from the bottom up.',
    pic: 'layers',
  },
  {
    id: 'bay-order-not-fixed',
    leg: 'bay',
    tier: 3,
    text: 'The sand in sandstone came from older rock that broke down. That older rock could have been granite, gneiss or older sandstone. Does sediment always come from one kind of rock?',
    answers: [
      A('No, any kind of rock can break into sediment'),
      W('Yes, only from igneous rock', 'fixed-order', 'The rock cycle has no fixed order. Igneous, sedimentary and metamorphic rock can all break down into sediment.'),
      W('Yes, only from sandstone', 'fixed-order', 'Any rock at the surface can be weathered into pieces, not just sandstone.'),
    ],
    hint: 'Rain and wind wear down every kind of rock.',
    pic: 'cycle',
  },
  // ── Deep Squeeze, level 1 ──
  {
    id: 'deep-metamorphic',
    leg: 'deep',
    tier: 1,
    text: 'Some rocks are changed by heat and squeezing, deep underground. They are called metamorphic rocks. Which rock is metamorphic?',
    answers: [
      A('Marble'),
      W('Sandstone', 'sandstone-fast', 'Sandstone is sand glued together, so it is sedimentary. Marble is limestone changed by heat.'),
      W('Basalt', 'all-igneous-volcano', 'Basalt is cooled lava, so it is igneous. Marble was changed by heat and squeezing.'),
    ],
    hint: 'Metamorphic means "changed shape".',
    pic: 'squeeze',
  },
  {
    id: 'deep-hotter-down',
    leg: 'deep',
    tier: 1,
    text: 'Miners who dig deep into the ground find it gets warmer and warmer. What happens to the heat as you go deeper into the Earth?',
    answers: [
      A('It gets hotter'),
      W('It gets colder', 'magma-from-core', 'Deep down is hot, not cold. The deeper you go, the hotter the rock.'),
      W('It stays the same', 'magma-from-core', 'It does not stay the same. The Earth gets hotter the deeper you go.'),
    ],
    hint: 'Where does magma come from: up high or deep down?',
    pic: 'squeeze',
  },
  {
    id: 'deep-pressure',
    leg: 'deep',
    tier: 1,
    text: 'Deep underground, the rock above presses down very hard. This pushing is called pressure. Where is the pressure greatest?',
    answers: [
      A('Deep down, under lots of rock'),
      W('At the top of a mountain', 'rocks-never-change', 'On a mountaintop there is little rock above you. Pressure is greatest deep down, under lots of rock.'),
      W('In the air', 'rocks-never-change', 'Air presses only a little. Deep underground, the rock above presses very hard.'),
    ],
    hint: 'Think of being at the bottom of a pile of books.',
    pic: 'squeeze',
  },
  {
    id: 'deep-marble-from',
    leg: 'deep',
    tier: 1,
    text: 'Marble is used for statues. It started as another rock, made from shells. Which rock did marble start as?',
    answers: [
      A('Limestone'),
      W('Granite', 'all-igneous-volcano', 'Heat and squeezing change granite into gneiss. Marble starts as limestone.'),
      W('Mud', 'big-goes-far', 'Mud becomes shale, and squeezed shale becomes slate. Marble starts as limestone.'),
    ],
    hint: 'Which rock is made from shells?',
    pic: 'squeeze',
  },
  {
    id: 'deep-slate-from',
    leg: 'deep',
    tier: 1,
    text: 'Slate splits into flat sheets and is used for roofs. It forms when shale is heated and squeezed. What does slate start as?',
    answers: [
      A('Shale'),
      W('Lava', 'metamorphic-melts', 'Slate does not start as melted rock. It starts as shale, a rock made of pressed mud.'),
      W('Sand', 'big-goes-far', 'Squeezed sandstone makes quartzite. Slate starts as shale.'),
    ],
    hint: 'The question tells you the answer.',
    pic: 'squeeze',
  },
  {
    id: 'deep-solid',
    leg: 'deep',
    tier: 1,
    text: 'Deep underground, rock gets hot and squeezed. It changes, but it does not melt. Is metamorphic rock solid while it changes?',
    answers: [
      A('Yes, it stays solid'),
      W('No, it melts first', 'metamorphic-melts', 'If it melted, it would become magma. Metamorphic rock changes while it stays solid.'),
      W('No, it turns to sand', 'weathering-is-erosion', 'Turning to sand is weathering, at the surface. Deep down the rock stays solid and changes.'),
    ],
    hint: 'Change, but no melting.',
    pic: 'squeeze',
  },
  // ── Deep Squeeze, level 2 ──
  {
    id: 'deep-not-melt',
    leg: 'deep',
    tier: 2,
    text: 'Limestone gets hot and squeezed deep under a mountain. It becomes marble. Why did it not become magma?',
    answers: [
      A('It got hot, but not hot enough to melt'),
      W('Marble is a kind of magma', 'metamorphic-melts', 'Marble is solid rock. It changed in heat and squeezing without melting.'),
      W('Limestone can never melt', 'metamorphic-melts', 'Any rock can melt if it gets hot enough. This one got hot, but not hot enough.'),
    ],
    hint: 'Think of the change band in the race.',
    pic: 'squeeze',
  },
  {
    id: 'deep-flat-minerals',
    leg: 'deep',
    tier: 2,
    text: 'When rock is squeezed hard from the sides, its flat minerals turn to lie the same way. Which rock splits into thin sheets because of this?',
    answers: [
      A('Slate'),
      W('Granite', 'slow-small', 'Granite has big crystals pointing every which way. Slate splits into sheets because its minerals lie flat.'),
      W('Pumice', 'floating-not-rock', 'Pumice is full of bubbles, not flat minerals. Slate is the rock that splits into sheets.'),
    ],
    hint: 'Old school chalkboards and roof tiles were made of it.',
    pic: 'squeeze',
  },
  {
    id: 'deep-gneiss-bands',
    leg: 'deep',
    tier: 2,
    text: 'Gneiss has light and dark stripes. Strong heat and squeezing sorted its minerals into bands. Did gneiss melt to get its stripes?',
    answers: [
      A('No, it stayed solid'),
      W('Yes, it melted and cooled', 'metamorphic-melts', 'Melted and cooled rock is igneous. Gneiss is metamorphic: its minerals sorted while it stayed solid.'),
      W('Yes, the stripes are lava', 'ash-is-lava', 'The stripes are minerals, not lava. Gneiss got them from heat and squeezing, without melting.'),
    ],
    hint: 'Metamorphic means changed, not melted.',
    pic: 'squeeze',
  },
  {
    id: 'deep-quartzite',
    leg: 'deep',
    tier: 2,
    text: 'Sandstone is heated and squeezed. Its sand grains grow together into a very hard rock. What is it called?',
    answers: [
      A('Quartzite'),
      W('Limestone', 'fixed-order', 'Limestone is made from shells and is sedimentary. Squeezed sandstone becomes quartzite.'),
      W('Obsidian', 'all-igneous-volcano', 'Obsidian is volcanic glass from lava. Squeezed sandstone becomes quartzite.'),
    ],
    hint: 'Sandstone is mostly the mineral quartz.',
    pic: 'squeeze',
  },
  {
    id: 'deep-mountains',
    leg: 'deep',
    tier: 2,
    text: 'When two pieces of the Earth push together, mountains rise. Rock deep under the mountains is heated and squeezed. Which kind of rock forms there?',
    answers: [
      A('Metamorphic rock'),
      W('Sedimentary rock', 'top-oldest', 'Sedimentary rock forms from layers in water. Deep under mountains, heat and squeezing make metamorphic rock.'),
      W('No rock at all', 'rocks-never-change', 'Rock is always changing down there. Heat and squeezing turn it into metamorphic rock.'),
    ],
    hint: 'Heat plus squeezing makes which family?',
    pic: 'squeeze',
  },
  {
    id: 'deep-slow-change',
    leg: 'deep',
    tier: 2,
    text: 'Shale changes into slate deep under a mountain. How long does that change take?',
    answers: [
      A('Millions of years'),
      W('A few minutes', 'fast-time', 'Rock changes deep underground are very slow. They take millions of years.'),
      W('One summer', 'fast-time', 'Much longer. Heat and squeezing change rock over millions of years.'),
    ],
    hint: 'Mountains grow very, very slowly.',
    pic: 'squeeze',
  },
  // ── Deep Squeeze, level 3 ──
  {
    id: 'deep-shale-path',
    leg: 'deep',
    tier: 3,
    text: 'Shale gets a little heat and becomes slate. More heat makes schist. Even more makes gneiss. Which of these rocks got the most heat and squeezing?',
    answers: [
      A('Gneiss'),
      W('Slate', 'fixed-order', 'Slate got the least. Each step needs more heat: slate, then schist, then gneiss.'),
      W('Shale', 'metamorphic-melts', 'Shale is where it started, before any heating. Gneiss got the most.'),
    ],
    hint: 'Which one was the last step in the Squeeze Tunnel?',
    pic: 'squeeze',
  },
  {
    id: 'deep-too-hot',
    leg: 'deep',
    tier: 3,
    text: 'Gneiss sinks even deeper, where it is hotter still. It gets so hot that it melts. What does it become?',
    answers: [
      A('Magma'),
      W('A harder gneiss', 'metamorphic-melts', 'Once rock melts, it is no longer metamorphic. It becomes magma.'),
      W('Sand', 'weathering-is-erosion', 'Sand comes from rock breaking at the surface. Rock that melts deep down becomes magma.'),
    ],
    hint: 'Melted rock under the ground has a name.',
    pic: 'cycle',
  },
  {
    id: 'deep-any-path',
    leg: 'deep',
    tier: 3,
    text: 'Sandstone is buried deep. It could be lifted up and worn away, or squeezed into quartzite, or melted into magma. Does the rock cycle have one set order?',
    answers: [
      A('No, rock can change in many ways'),
      W('Yes, it always goes igneous, sedimentary, metamorphic', 'fixed-order', 'There is no set order. Any rock can melt, be squeezed, or be worn down, depending on what happens to it.'),
      W('Yes, sandstone can only become sand', 'fixed-order', 'Sandstone has many paths. It can become sand, quartzite or magma.'),
    ],
    hint: 'In Mountain Rise, how many ways were there?',
    pic: 'cycle',
  },
  {
    id: 'deep-uplift',
    leg: 'deep',
    tier: 3,
    text: 'Metamorphic rock forms deep underground. Yet we can walk on gneiss and marble at the surface. How did they get there?',
    answers: [
      A('Mountains pushed up, and the rock above wore away'),
      W('They formed at the surface', 'metamorphic-melts', 'They need deep heat and squeezing to form. Later the land rose and the rock on top wore away.'),
      W('A volcano threw them out', 'all-igneous-volcano', 'Volcanoes throw out lava and ash. Metamorphic rock reaches the surface when land rises and the top wears away.'),
    ],
    hint: 'Think of the lift way in Mountain Rise.',
    pic: 'squeeze',
  },
  {
    id: 'deep-fossils-gone',
    leg: 'deep',
    tier: 3,
    text: 'Limestone often has fossil shells. When limestone is changed into marble, the fossils are usually gone. Why?',
    answers: [
      A('Heat and squeezing changed the minerals and wiped them out'),
      W('The marble melted them', 'metamorphic-melts', 'Marble does not melt. Heat and squeezing regrow the minerals, and that wipes out the fossils.'),
      W('Marble never had any shells in it', 'fossils-any-rock', 'Marble started as limestone, which often has shells. The change wiped the fossils out.'),
    ],
    hint: 'The minerals grow into new crystals.',
    pic: 'squeeze',
  },
  {
    id: 'deep-cycle-loop',
    leg: 'deep',
    tier: 3,
    text: 'Magma cools into granite. Granite wears down into sand. Sand becomes sandstone. Sandstone melts into magma. What does this show?',
    answers: [
      A('Rock keeps changing in a cycle'),
      W('Rocks never change', 'rocks-never-change', 'Each step changed the rock. It went all the way round and back to magma.'),
      W('Every rock ends as sandstone', 'fixed-order', 'Sandstone was only one stop. The rock kept going, back to magma.'),
    ],
    hint: 'Where did the rock end up?',
    pic: 'cycle',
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
  bay: {
    leg: 'bay',
    host: 'bea',
    intro: 'Let\'s talk it through. You settled as pebbles, sand, mud and shells, and became layers of new rock.',
    question: {
      id: 'bay-talk',
      text: 'A canyon wall is made of many layers of rock. Why is the bottom layer the oldest?',
      answers: [
        A('It settled first, and newer layers piled on top'),
        W('It is the hardest layer', 'top-oldest', 'Hardness does not tell age. The bottom layer is oldest because it settled first.'),
        W('The top layer settled first', 'top-oldest', 'New layers always settle on top of older ones. So the top is the youngest.'),
      ],
      hint: 'Think of how a pile grows.',
      pic: 'layers',
    },
    bigIdea: 'Sedimentary rock forms in layers. Pieces settle, layers press them down, and minerals glue them. The bottom layers are the oldest, and they can hold fossils.',
  },
  deep: {
    leg: 'deep',
    host: 'sione',
    intro: 'Let\'s talk it through. Deep under the mountains you became slate, schist, gneiss, marble and quartzite.',
    question: {
      id: 'deep-talk',
      text: 'Marble used to be limestone. It got hot and squeezed deep underground. Why didn\'t it turn into magma?',
      answers: [
        A('It changed while it stayed solid, without getting hot enough to melt'),
        W('Marble is a kind of magma', 'metamorphic-melts', 'Marble is solid rock. It changed in heat and squeezing, but it never melted.'),
        W('It was not heated at all', 'metamorphic-melts', 'It was heated a lot. Just not enough to melt, so it changed and stayed solid.'),
      ],
      hint: 'Remember the change band in the race.',
      pic: 'squeeze',
    },
    bigIdea: 'Metamorphic rock forms when heat and pressure change solid rock without melting it. More heat makes bigger changes. Too much heat melts rock into magma.',
  },
};
