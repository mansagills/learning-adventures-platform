import type { Rock } from './cycle';
import type { Leg, TrackId } from './tracks';

/**
 * Words for Rock Cycle Racing: the cast, the rock forms the racer can take,
 * the test track's Order Cards, fork signs and question, and the host's
 * lines. Kept apart from the code so the wording is easy to check.
 *
 * Question wording rule (owner, 2026-10-10): short sentences, facts first,
 * then one plain question, in words that match the picture.
 */

export interface CastMember {
  id: string;
  name: string;
  role: string;
}

export const CAST: Record<string, CastMember> = {
  ana: { id: 'ana', name: 'Dr. Ana Quispe', role: 'Volcano scientist and race host' },
  noor: { id: 'noor', name: 'Noor Rahman', role: 'River geologist and host of the River Run' },
  bea: { id: 'bea', name: 'Captain Bea Lindqvist', role: 'Sea floor geologist and boat captain at Layer Bay' },
  sione: { id: 'sione', name: 'Dr. Sione Taufa', role: 'Geophysicist on the Deep Squeeze' },
  tala: { id: 'tala', name: 'Ranger Tala', role: 'Wild Lands ranger and track marshal' },
  scree: { id: 'scree', name: 'Scree', role: 'A pika who keeps the race map' },
  blaze: { id: 'blaze', name: 'Blaze', role: 'A rival rock who always picks the hottest way' },
};

export interface RockForm {
  rock: Rock;
  name: string;
  family: string;
  /** One short fact, in words a third grader can read. */
  fact: string;
  /** How it formed, for the finish card. */
  how: string;
}

export const ROCK_FORMS: Partial<Record<Rock, RockForm>> = {
  magma: { rock: 'magma', name: 'Magma', family: 'Melted rock', fact: 'Magma is melted rock under the ground.', how: 'Rock deep underground got hot enough to melt.' },
  granite: {
    rock: 'granite',
    name: 'Granite',
    family: 'Igneous rock',
    fact: 'Granite has big crystals you can see.',
    how: 'Magma cooled slowly, deep underground. Slow cooling gives crystals time to grow big.',
  },
  basalt: {
    rock: 'basalt',
    name: 'Basalt',
    family: 'Igneous rock',
    fact: 'Basalt is dark, with crystals too tiny to see.',
    how: 'Lava cooled fast in the open air. Fast cooling makes tiny crystals.',
  },
  obsidian: { rock: 'obsidian', name: 'Obsidian', family: 'Igneous rock', fact: 'Obsidian is shiny volcanic glass.', how: 'Lava cooled so fast that no crystals could grow.' },
  pumice: { rock: 'pumice', name: 'Pumice', family: 'Igneous rock', fact: 'Pumice is so full of bubbles that it can float.', how: 'Gassy lava cooled with the bubbles still in it.' },
  sandstone: { rock: 'sandstone', name: 'Sandstone', family: 'Sedimentary rock', fact: 'Sandstone is sand glued together.', how: 'Layers of sand were pressed down and glued by minerals.' },
  gravel: { rock: 'gravel', name: 'Gravel', family: 'Sediment', fact: 'A river rolls pebbles until they are round.', how: 'Weathering broke rock, and the river carried the pieces.' },
  sand: { rock: 'sand', name: 'Sand', family: 'Sediment', fact: 'Sand is rock broken into tiny grains.', how: 'Weathering broke rock into grains, and erosion carried them far.' },
  mud: { rock: 'mud', name: 'Mud', family: 'Sediment', fact: 'Mud is the finest bits of rock of all.', how: 'The tiniest bits of rock were carried the farthest, to calm water.' },
  gneiss: { rock: 'gneiss', name: 'Banded gneiss', family: 'Metamorphic rock', fact: 'Gneiss has stripes from being squeezed.', how: 'Heat and pressure changed solid rock without melting it.' },
  shells: { rock: 'shells', name: 'Shells', family: 'Sediment', fact: 'Shells pile up on the floor of a warm sea.', how: 'Sea animals made shells, and the shells piled up on the sea floor.' },
  conglomerate: {
    rock: 'conglomerate',
    name: 'Conglomerate',
    family: 'Sedimentary rock',
    fact: 'Conglomerate is round pebbles glued together.',
    how: 'Pebbles settled near the shore. Layers pressed them down, and minerals glued them.',
  },
  shale: { rock: 'shale', name: 'Shale', family: 'Sedimentary rock', fact: 'Shale is mud pressed into thin, flat layers.', how: 'Mud settled in calm, deep water. Layers pressed it down into rock.' },
  limestone: { rock: 'limestone', name: 'Limestone', family: 'Sedimentary rock', fact: 'Limestone is made from old shells.', how: 'Shells piled up in a warm sea. Layers pressed them down, and minerals glued them.' },
  slate: { rock: 'slate', name: 'Slate', family: 'Metamorphic rock', fact: 'Slate splits into flat sheets.', how: 'Shale was heated and squeezed deep underground. It changed without melting.' },
  schist: { rock: 'schist', name: 'Schist', family: 'Metamorphic rock', fact: 'Schist sparkles with flat, shiny minerals.', how: 'More heat and squeezing grew shiny, flat minerals. The rock never melted.' },
  marble: { rock: 'marble', name: 'Marble', family: 'Metamorphic rock', fact: 'Marble is limestone that was changed by heat.', how: 'Limestone was heated and squeezed deep underground. It changed without melting.' },
  quartzite: {
    rock: 'quartzite',
    name: 'Quartzite',
    family: 'Metamorphic rock',
    fact: 'Quartzite is changed sandstone, and very hard.',
    how: 'Sandstone was heated and squeezed until its grains grew together. It never melted.',
  },
};

/** The racer's look for each form it can take (colors for the 3D model). */
export const FORM_LOOK: Partial<Record<Rock, { base: number; speck: number; glow?: number; shine?: number }>> = {
  magma: { base: 0xff6a1f, speck: 0xffd34a, glow: 0xff5a10 },
  granite: { base: 0xd9c9bd, speck: 0x2b2624 },
  basalt: { base: 0x3a3a40, speck: 0x5a5a62 },
  obsidian: { base: 0x141018, speck: 0x5a4a7a, shine: 0.25 },
  pumice: { base: 0xd8d2c2, speck: 0xa59c88 },
  sandstone: { base: 0xd7914f, speck: 0xf0c48a },
  gravel: { base: 0x8a8f86, speck: 0xb9bdb2 },
  sand: { base: 0xe8c98a, speck: 0xc79a5a },
  mud: { base: 0x7a5c44, speck: 0x5a4231 },
  gneiss: { base: 0x8c8c8c, speck: 0x2e2e33 },
  shells: { base: 0xf1e6d0, speck: 0xd9a88a },
  conglomerate: { base: 0xa8907a, speck: 0x5e5e5e },
  shale: { base: 0x5d6168, speck: 0x7f848a },
  limestone: { base: 0xe8e1cf, speck: 0xbfb59b },
  slate: { base: 0x48535f, speck: 0x6b7887, shine: 0.1 },
  schist: { base: 0x8f96a3, speck: 0xe0e6ef, shine: 0.35 },
  marble: { base: 0xf3f0ec, speck: 0xb8b4c4, shine: 0.2 },
  quartzite: { base: 0xe6c7c0, speck: 0xf8ece6, shine: 0.15 },
};

export interface Answer {
  text: string;
  right: boolean;
  /** For a wrong answer: the mistake it shows, and a kind fix. */
  mistake?: string;
  fix?: string;
}

export interface Question {
  id: string;
  /** Facts first, then one plain question. */
  text: string;
  answers: Answer[];
  /** First a nudge, then the answer is outlined. */
  hint: string;
  /** A small picture shown on the second wrong try. */
  pic?: 'cooling' | 'volcano' | 'river' | 'cycle' | 'wind' | 'layers' | 'squeeze';
}

// ── The legs and their tracks ──────────────────────────────────────────────

export interface LegWords {
  id: Leg;
  name: string;
  host: string;
  blurb: string;
}

export const LEG_WORDS: LegWords[] = [
  { id: 'lava', name: 'Lava Run', host: 'ana', blurb: 'Race as melted rock up through a volcano. How it cools decides the rock you become.' },
  { id: 'river', name: 'River Run', host: 'noor', blurb: 'Race as a piece of rock carried by water and wind. How far it goes decides its size.' },
  { id: 'bay', name: 'Layer Bay', host: 'bea', blurb: 'Race as pieces settling in the sea. Where they settle decides the rock they are pressed into.' },
  { id: 'deep', name: 'Deep Squeeze', host: 'sione', blurb: 'Race deep under the mountains. How much heat and squeezing decides how the rock changes.' },
];

export interface WayWords {
  /** The sign over this way at the fork. */
  sign: string;
  /** How long it takes in nature, for the sign. */
  time: string;
  /** Said when the racer takes this way. */
  enter: string;
  /** The finish card: how the rock formed here. */
  how: string;
  /** The Deep Time Clock along this way (sped up for the race). */
  clock: string[];
  /** The colors of this way's lane arrows and sign. */
  color: number;
  glow: number;
}

export interface TrackWords {
  id: TrackId;
  title: string;
  /** Who hosts this track and asks its questions. */
  host: string;
  /** Said on the start card. */
  intro: string;
  /** Step 1 on the start card, and the guide line before the first gate. */
  go: { title: string; text: string };
  climb: string;
  /** The Deep Time Clock on the main road. */
  clock: string[];
  ways: Record<string, WayWords>;
  /** The Order Cards this track deals, in turn. */
  orders: Rock[];
  /** The rival's pick at the fork, his idea, and the host's kind fix. */
  rival: { path: string; idea: string; fix: string };
}

const VIOLET = { color: 0x9b7bff, glow: 0x6a48ff };
const ORANGE = { color: 0xef7d22, glow: 0xff6a10 };
const SEA = { color: 0x3bb0d8, glow: 0x1a7fb8 };
const PALE = { color: 0xf2e6c8, glow: 0xd8c080 };
const PEBBLE = { color: 0x9aa39a, glow: 0x6d786d };
const GOLD = { color: 0xf2c232, glow: 0xd09a10 };
const BROWN = { color: 0xb07a52, glow: 0x7a4a2a };
const REEF = { color: 0x5fd0b8, glow: 0x24a088 };
const SLATE = { color: 0x7d8ea8, glow: 0x4d6080 };
const SHINY = { color: 0xc8d4e2, glow: 0x8aa0bc };
const HOT = { color: 0xff5a3c, glow: 0xd8240f };

export const TRACK_WORDS: Record<TrackId, TrackWords> = {
  'lava-1': {
    id: 'lava-1',
    title: 'Inside the Volcano',
    host: 'ana',
    intro: 'Welcome to the magma chamber! You are melted rock, racing up a volcano. Your Order Card says which rock to become at the finish.',
    go: { title: 'Roll up the vent', text: 'You roll forward by yourself. Hold Up (or Push) to go faster, and steer to keep off the walls.' },
    climb: 'Roll up the vent to the glowing gate.',
    clock: ['Right now', 'a few years'],
    ways: {
      deep: {
        sign: 'Stay deep and cool slowly',
        time: 'about a million years',
        enter: 'You stayed deep. Down here the rock cools very, very slowly.',
        how: 'Magma cooled slowly, deep underground. Slow cooling gives crystals time to grow big.',
        clock: ['100 years', '10,000 years', 'about a million years'],
        ...VIOLET,
      },
      erupt: {
        sign: 'Erupt and flow out',
        time: 'a few days',
        enter: 'Eruption! Out you go into the air, where lava cools fast.',
        how: 'Lava cooled fast in the open air. Fast cooling makes tiny crystals.',
        clock: ['a few minutes', 'a few hours', 'a few days'],
        ...ORANGE,
      },
    },
    orders: ['basalt', 'granite'],
    rival: {
      path: 'erupt',
      idea: 'All igneous rock comes out of volcanoes!',
      fix: 'Not all of it. Granite is igneous too, and it formed deep underground, where magma cools slowly.',
    },
  },
  'lava-2': {
    id: 'lava-2',
    title: 'Island Volcano',
    host: 'ana',
    intro: 'This volcano is an island in the sea. You start as magma far under the sea floor. Three ways wait at the fork!',
    go: { title: 'Roll up the vent', text: 'You roll forward by yourself. Hold Up (or Push) to go faster, and steer to keep off the walls.' },
    climb: 'Roll up the vent to the glowing gate.',
    clock: ['Right now', 'a few years'],
    ways: {
      sea: {
        sign: 'Ooze out on the sea floor',
        time: 'a few hours',
        enter: 'Out onto the sea floor! Cold sea water cools lava fast, into round lumps called pillow lava.',
        how: 'Lava oozed out under the sea, and the cold water cooled it fast into pillow shapes. It is basalt, the rock under most of the ocean floor.',
        clock: ['a few seconds', 'a few minutes', 'a few hours'],
        ...SEA,
      },
      gas: {
        sign: 'Blast out full of gas',
        time: 'a few minutes',
        enter: 'Boom! You blasted out full of gas bubbles. The bubbles stay inside as the lava cools.',
        how: 'Gassy lava blasted out and cooled with the bubbles still in it. All that air makes pumice light enough to float.',
        clock: ['a few seconds', 'a minute', 'a few minutes'],
        ...PALE,
      },
      buried: {
        sign: 'Stay buried deep',
        time: 'about a million years',
        enter: 'You stayed buried, deep under the island. Here the rock cools very, very slowly.',
        how: 'Magma cooled slowly, deep under the island. Slow cooling gives crystals time to grow big.',
        clock: ['100 years', '10,000 years', 'about a million years'],
        ...VIOLET,
      },
    },
    orders: ['pumice', 'basalt', 'granite'],
    rival: {
      path: 'gas',
      idea: 'A rock that floats? That can not be a real rock!',
      fix: 'It is a real rock. Pumice floats because it is full of tiny holes, where gas bubbles were. The holes hold air.',
    },
  },
  'river-1': {
    id: 'river-1',
    title: 'Down the Canyon',
    host: 'noor',
    intro: 'Rain, ice and plant roots broke you off a granite cliff. Now you are a boulder, and the river is carrying you to the sea!',
    go: { title: 'Roll down to the river', text: 'You roll forward by yourself. Hold Up (or Push) to go faster, and steer to keep off the canyon walls.' },
    climb: 'Roll down the river to the glowing gate.',
    clock: ['100 years', '1,000 years', '10,000 years'],
    ways: {
      bar: {
        sign: 'Drop out where the river slows',
        time: '10,000 years',
        enter: 'The river slows down here. Slow water drops the biggest pieces first.',
        how: 'The river broke you smaller and rounder, then dropped you where it slowed down. Big pieces drop first.',
        clock: ['10,000 years'],
        ...PEBBLE,
      },
      beach: {
        sign: 'Ride on to the beach',
        time: '20,000 years',
        enter: 'On you ride! The water keeps tumbling you into tiny grains.',
        how: 'The river carried you a long way and broke you into tiny grains. Waves left you on the beach.',
        clock: ['20,000 years'],
        ...GOLD,
      },
      bay: {
        sign: 'Float out into the calm bay',
        time: '50,000 years',
        enter: 'Out to the calm bay! Only the tiniest bits can travel this far.',
        how: 'You were broken into the finest bits of all. They float the farthest and settle in calm water as mud.',
        clock: ['50,000 years'],
        ...BROWN,
      },
    },
    orders: ['sand', 'gravel', 'mud'],
    rival: {
      path: 'bay',
      idea: 'The biggest rocks travel the farthest!',
      fix: 'It is the other way round. Big pieces are heavy, so they drop first. The tiniest bits travel the farthest.',
    },
  },
  'river-2': {
    id: 'river-2',
    title: 'Desert Winds',
    host: 'noor',
    intro: 'You are a chunk of sandstone in the desert. Wind and sand will wear you down. The rock cycle has no set order!',
    go: { title: 'Ride the wind', text: 'You roll forward by yourself. Hold Up (or Push) to go faster, and steer around the dunes.' },
    climb: 'Ride the wind to the glowing gate.',
    clock: ['10 years', '100 years', '1,000 years'],
    ways: {
      dunes: {
        sign: 'Settle in the dunes',
        time: '5,000 years',
        enter: 'The wind drops you into the dunes. Sand piles up here in big waves.',
        how: 'Wind blasted sand at you and wore you down into grains. Weathering broke you, and erosion by the wind carried you here.',
        clock: ['5,000 years'],
        ...GOLD,
      },
      playa: {
        sign: 'Blow on to the dry lake',
        time: '10,000 years',
        enter: 'Only the finest dust blows this far, all the way to the dry lake.',
        how: 'The wind wore you down into fine dust and carried it the farthest. When rain fills the lake, the dust settles as mud.',
        clock: ['10,000 years'],
        ...BROWN,
      },
    },
    orders: ['sand', 'mud'],
    rival: {
      path: 'playa',
      idea: 'The wind breaks the rock and carries it, so it is all one thing!',
      fix: 'They are two steps. Weathering breaks the rock into pieces. Erosion carries the pieces away.',
    },
  },
  'bay-1': {
    id: 'bay-1',
    title: 'Into the Bay',
    host: 'bea',
    intro: 'The river is carrying you out to sea as gravel. Where you settle decides what kind of layer you join, and what rock you become!',
    go: { title: 'Float out of the river mouth', text: 'You float forward by yourself. Hold Up (or Push) to go faster, and steer to stay on the current.' },
    climb: 'Float out into the bay to the glowing gate.',
    clock: ['10 years', '100 years', '1,000 years'],
    ways: {
      shore: {
        sign: 'Settle near the shore',
        time: 'about a million years',
        enter: 'You sink near the shore, where the water first slows. Pebbles settle here, and new layers pile on top.',
        how: 'You settled as pebbles near the shore. Layer after layer pressed down on you, and minerals glued the pebbles together.',
        clock: ['1,000 years', '100,000 years', 'about a million years'],
        ...PEBBLE,
      },
      shallows: {
        sign: 'Ride on to the shallows',
        time: 'about a million years',
        enter: 'On to the sandy shallows! The waves rub you into sand grains as you settle.',
        how: 'You settled as sand in the shallow sea. Layers pressed the grains, and minerals glued them into sandstone.',
        clock: ['1,000 years', '100,000 years', 'about a million years'],
        ...GOLD,
      },
      deep: {
        sign: 'Float out to deep, calm water',
        time: 'a few million years',
        enter: 'Out to the deep, calm water! Only the tiniest bits float this far, and they settle very slowly.',
        how: 'The finest bits settled as mud in deep, calm water. The layers pressed the mud flat, into shale.',
        clock: ['10,000 years', 'a million years', 'a few million years'],
        ...BROWN,
      },
    },
    orders: ['sandstone', 'conglomerate', 'shale'],
    rival: {
      path: 'shallows',
      idea: 'Sand turns into sandstone as soon as it lands!',
      fix: 'It takes a very long time. Thousands to millions of years of layers press the sand down, and minerals slowly glue it.',
    },
  },
  'bay-2': {
    id: 'bay-2',
    title: 'Layer Cake Cliffs',
    host: 'bea',
    intro: 'You are a pile of shells on the floor of a warm sea. Look up at the cliff: every stripe is an old layer of sea floor!',
    go: { title: 'Roll along the cliff', text: 'You roll forward by yourself. Hold Up (or Push) to go faster, and steer to stay off the cliff.' },
    climb: 'Roll along the layered cliff to the glowing gate.',
    clock: ['100 years', '1,000 years', '10,000 years'],
    ways: {
      reef: {
        sign: 'Stay in the warm sea',
        time: 'about a million years',
        enter: 'You stay in the warm sea by the reef. More shells pile on top of you, layer after layer.',
        how: 'Shells piled up in a warm sea. Layers pressed them down, and minerals glued them into limestone.',
        clock: ['10,000 years', '100,000 years', 'about a million years'],
        ...REEF,
      },
      buried: {
        sign: 'Get buried and squeezed',
        time: 'many millions of years',
        enter: 'You get buried deeper and deeper, then pushed down under the mountains. It gets hot down here!',
        how: 'The shells became limestone first. Then heat and squeezing deep underground changed it into marble, without melting it.',
        clock: ['a million years', '10 million years', 'many millions of years'],
        ...SHINY,
      },
    },
    orders: ['limestone', 'marble'],
    rival: {
      path: 'reef',
      idea: 'The top layer of the cliff is the oldest!',
      fix: 'It is the other way round. New layers settle on top of old ones, so the bottom layer is the oldest.',
    },
  },
  'deep-1': {
    id: 'deep-1',
    title: 'The Squeeze Tunnel',
    host: 'sione',
    intro: 'You are shale, deep under the mountains. The deeper you go, the hotter it gets and the harder the rock above squeezes you. You will change, but you will not melt!',
    go: { title: 'Roll down into the mountain', text: 'You roll forward by yourself. Hold Up (or Push) to go faster, and steer to keep off the walls.' },
    climb: 'Roll down the tunnel to the glowing gate.',
    clock: ['1,000 years', '100,000 years', 'a million years'],
    ways: {
      warm: {
        sign: 'A little heat and squeezing',
        time: 'a few million years',
        enter: 'A little heat and a lot of squeezing. Your tiny minerals line up flat, so you will split into sheets.',
        how: 'Shale was heated and squeezed a little. Its minerals lined up flat and it changed into slate, without melting.',
        clock: ['a million years', 'a few million years'],
        ...SLATE,
      },
      hotter: {
        sign: 'More heat and squeezing',
        time: 'about 10 million years',
        enter: 'Hotter and deeper! Shiny, flat minerals grow inside you. You will sparkle.',
        how: 'More heat and squeezing grew shiny, flat minerals. Shale became slate, then schist, and it never melted.',
        clock: ['a million years', '5 million years', 'about 10 million years'],
        ...SHINY,
      },
      hottest: {
        sign: 'The most heat and squeezing',
        time: 'about 20 million years',
        enter: 'As hot and deep as you can go without melting! Your minerals sort into stripes.',
        how: 'The most heat and squeezing sorted the minerals into stripes. Shale became slate, schist, then gneiss, and it stayed solid the whole time.',
        clock: ['a million years', '10 million years', 'about 20 million years'],
        ...HOT,
      },
    },
    orders: ['slate', 'gneiss', 'schist'],
    rival: {
      path: 'hottest',
      idea: 'Hotter and hotter means I will melt!',
      fix: 'Not here. Metamorphic rock changes in heat and pressure without melting. It stays solid the whole time.',
    },
  },
  'deep-2': {
    id: 'deep-2',
    title: 'Mountain Rise',
    host: 'sione',
    intro: 'You are sandstone, buried deep while new mountains grow. The cycle has no set order: you could rise up, change, or melt!',
    go: { title: 'Roll through the roots of the mountain', text: 'You roll forward by yourself. Hold Up (or Push) to go faster, and steer to keep off the walls.' },
    climb: 'Roll through the mountain to the glowing gate.',
    clock: ['10,000 years', '1 million years', '5 million years'],
    ways: {
      lift: {
        sign: 'Get lifted up and worn away',
        time: 'about 10 million years',
        enter: 'The mountains push you up! The rock above you wears away, and you come out in the open air.',
        how: 'The growing mountains lifted you up. The rock above wore away, then weathering broke you into sand.',
        clock: ['a million years', '5 million years', 'about 10 million years'],
        ...GOLD,
      },
      band: {
        sign: 'Stay hot, but not too hot',
        time: 'about 10 million years',
        enter: 'Hot and squeezed, but not hot enough to melt. Your sand grains grow tight together.',
        how: 'Sandstone was heated and squeezed until its grains grew together into quartzite. It never melted.',
        clock: ['a million years', '5 million years', 'about 10 million years'],
        ...SHINY,
      },
      melt: {
        sign: 'Sink deep enough to melt',
        time: 'about 20 million years',
        enter: 'Down, down, down, until it is hot enough to melt. You are magma again!',
        how: 'You sank so deep that the rock melted into magma. Now the cycle can start again in a volcano.',
        clock: ['a million years', '10 million years', 'about 20 million years'],
        ...ORANGE,
      },
    },
    orders: ['quartzite', 'sand', 'magma'],
    rival: {
      path: 'melt',
      idea: 'Squeezed rock and melted rock are the same thing!',
      fix: 'They are different. Squeezed rock stays solid and changes. Melted rock turns into magma and starts the cycle again.',
    },
  },
};

/**
 * Roughly how many years each way takes in nature, to add up on the Grand
 * Prix's Deep Time Clock. Rounded, for a sense of scale.
 */
export const WAY_YEARS: Record<TrackId, Record<string, number>> = {
  'lava-1': { deep: 1_000_000, erupt: 0.01 },
  'lava-2': { sea: 0.001, gas: 0.0001, buried: 1_000_000 },
  'river-1': { bar: 10_000, beach: 20_000, bay: 50_000 },
  'river-2': { dunes: 5_000, playa: 10_000 },
  'bay-1': { shore: 1_000_000, shallows: 1_000_000, deep: 3_000_000 },
  'bay-2': { reef: 1_000_000, buried: 30_000_000 },
  'deep-1': { warm: 3_000_000, hotter: 10_000_000, hottest: 20_000_000 },
  'deep-2': { lift: 10_000_000, band: 10_000_000, melt: 20_000_000 },
};

/** Lines every host says, with `{rock}` and `{side}` filled in. */
export const HOST_LINES = {
  order: 'Today the order is {rock}. Go {side} at the fork!',
  question: 'Quick question!',
  right: 'Yes! Have a boost!',
  rightLater: 'That is it. On you go!',
  /** Said as the first question closes: which way to go at the fork. */
  afterQuestion: 'The fork is just ahead. Go {side} to make {rock}.',
  finishMet: 'You did it! You finished as the rock on your order.',
  finishMissed: 'You finished as a different rock. That is fine: every rock is part of the cycle. Try another way next time!',
  /** A Grand Prix stage that starts as the rock you already are. */
  stageStart: 'Welcome to {track}! You roll in as {start}, the rock you finished as. Every rock can keep changing.',
};

/**
 * The race guide: what to do right now, in plain words. The race has four
 * steps, shown on the start card and then one at a time at the top of the
 * screen. `{side}` is LEFT, STRAIGHT or RIGHT and `{rock}` the rock on the
 * Order Card.
 */
export const GUIDE = {
  steps: [
    { title: 'Answer at the gates', text: '{host} asks a question at each glowing gate. A right first answer gives you a boost and a Cycle Star.' },
    { title: 'Pick your way at the fork', text: 'The road splits. Go {side} to make {rock}, the rock on your Order Card.' },
    { title: 'Roll to the finish', text: 'Follow the road to the finish line and see which rock you became.' },
  ],
  startTitle: 'How the race works',
  now: (n: number) => `Step ${n} of 4`,
  forkAhead: 'Fork ahead! Go {side} to make {rock}.',
  forkSoon: 'Go {side} now!',
  onWay: 'Good choice! This way makes {rock}. Roll to the finish.',
  offWay: 'This way makes {other}, not {rock}. Finish the race, then try another way.',
  heading: 'You are heading here',
  yourOrder: 'Your order',
  left: 'LEFT',
  middle: 'STRAIGHT',
  right: 'RIGHT',
  progress: { start: 'Start', gate: 'Gate', fork: 'Fork', finish: 'Finish' },
  you: 'You',
  rival: 'Blaze',
};

/** Shared words on the screen. */
export const UI = {
  title: 'Rock Cycle Racing',
  subtitle: 'Race as a rock through the rock cycle!',
  controlsKeys: 'Up or W to push, Down or S to brake, Left and Right to steer, Space to jump.',
  controlsTouch: 'Hold the arrows to steer. Tap Push for speed and Jump to hop.',
  clock: 'Deep Time Clock',
  clockNote: 'Sped up for the race',
  order: 'Order Card',
  again: 'Race again',
  pit: 'Back to the pit',
  place: (n: number) => (n === 1 ? '1st place' : '2nd place'),
  stars: 'Cycle Stars',
  size: 'Size',
  meter: { size: 'Size', pressed: 'Pressed and glued', heat: 'Heat' },
  changeBand: 'Change band: changes, no melting',
  chain: 'Chain Card',
  stage: (n: number, of: number) => `Stage ${n + 1} of ${of}`,
  nextStage: 'Next stage',
  podium: 'See the podium',
};
