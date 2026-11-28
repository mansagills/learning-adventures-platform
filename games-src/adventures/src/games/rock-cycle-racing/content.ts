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
  pic?: 'cooling' | 'volcano' | 'river' | 'cycle' | 'wind';
}

// ── The legs and their tracks ──────────────────────────────────────────────

export interface LegWords {
  id: Leg | 'bay' | 'deep';
  name: string;
  host: string;
  blurb: string;
  /** Legs that come in a later update. */
  soon?: boolean;
}

export const LEG_WORDS: LegWords[] = [
  { id: 'lava', name: 'Lava Run', host: 'ana', blurb: 'Race as melted rock up through a volcano. How it cools decides the rock you become.' },
  { id: 'river', name: 'River Run', host: 'noor', blurb: 'Race as a piece of rock carried by water and wind. How far it goes decides its size.' },
  { id: 'bay', name: 'Layer Bay', host: 'bea', blurb: 'Pieces settle in layers and get glued into new rock.', soon: true },
  { id: 'deep', name: 'Deep Squeeze', host: 'sione', blurb: 'Heat and pressure change rock deep inside a mountain.', soon: true },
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
};
