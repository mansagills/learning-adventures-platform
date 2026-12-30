/**
 * The cards in the sprite test: Tesla's starting deck and Einstein's moves.
 * Every card is one real contribution, with a year, a one-line fact and the
 * page the fact was checked against.
 */

export type CardType = 'strike' | 'guard' | 'trick' | 'idea';

export type Effect =
  | { kind: 'damage'; amount: number; times?: number; perCharge?: number; spendCharge?: boolean }
  | { kind: 'shield'; amount: number }
  | { kind: 'charge'; amount: number }
  | { kind: 'boat'; amount: number }
  | { kind: 'double' };

export interface CardDef {
  id: string;
  name: string;
  cost: number;
  type: CardType;
  /** What the card does, in plain words. */
  text: string;
  year: string;
  /** The true thing behind the card, one sentence. */
  fact: string;
  source: string;
  effects: Effect[];
  /** Which way the Legend acts it out. */
  move: 'strike' | 'cast' | 'guard';
}

export const TESLA_CARDS: Record<string, CardDef> = {
  ac: {
    id: 'ac',
    name: 'Alternating Current',
    cost: 1,
    type: 'strike',
    text: 'Deal 3 damage twice: back and forth.',
    year: '1888',
    fact: 'Tesla patented his AC induction motor in 1888. Alternating current flows back and forth, and it can be sent a long way down a wire.',
    source: 'https://press.rebus.community/historyoftech/chapter/nikola-tesla/',
    effects: [{ kind: 'damage', amount: 3, times: 2 }],
    move: 'strike',
  },
  motor: {
    id: 'motor',
    name: 'Induction Motor',
    cost: 1,
    type: 'guard',
    text: 'Gain 5 Shield and 1 Charge.',
    year: '1888',
    fact: 'His induction motor ran on alternating current, with a turning magnetic field and no sparking brushes.',
    source: 'https://press.rebus.community/historyoftech/chapter/nikola-tesla/',
    effects: [
      { kind: 'shield', amount: 5 },
      { kind: 'charge', amount: 1 },
    ],
    move: 'guard',
  },
  coil: {
    id: 'coil',
    name: 'Tesla Coil',
    cost: 2,
    type: 'strike',
    text: 'Deal 5 damage, plus 3 for each Charge. Uses up your Charge.',
    year: '1891',
    fact: 'In 1891 Tesla patented the Tesla coil, a transformer that makes very high voltages and long, crackling sparks.',
    source: 'https://press.rebus.community/historyoftech/chapter/nikola-tesla/',
    effects: [{ kind: 'damage', amount: 5, perCharge: 3, spendCharge: true }],
    move: 'cast',
  },
  boat: {
    id: 'boat',
    name: 'Radio Boat',
    cost: 2,
    type: 'idea',
    text: 'Big Idea: a little radio boat deals 3 damage at the end of each of your turns.',
    year: '1898',
    fact: 'In 1898 Tesla steered a model boat by radio in front of a crowd at Madison Square Garden in New York.',
    source: 'https://www.pbs.org/tesla/ins/lab_remotec.html',
    effects: [{ kind: 'boat', amount: 3 }],
    move: 'cast',
  },
  lights: {
    id: 'lights',
    name: "World's Fair Lights",
    cost: 1,
    type: 'trick',
    text: 'Your next attack this turn deals double damage. Gain 1 Charge.',
    year: '1893',
    fact: "Tesla's alternating current system lit the 1893 World's Fair in Chicago, the first world's fair lit by electricity.",
    source: 'https://press.rebus.community/historyoftech/chapter/nikola-tesla/',
    effects: [{ kind: 'double' }, { kind: 'charge', amount: 1 }],
    move: 'cast',
  },
};

/** Tesla's starting deck for the test match: 10 cards. */
export const TESLA_DECK: string[] = ['ac', 'ac', 'ac', 'motor', 'motor', 'motor', 'coil', 'coil', 'boat', 'lights'];

export type IntentKind = 'attack' | 'shield' | 'emc2' | 'slow';

export interface Intent {
  id: string;
  name: string;
  kind: IntentKind;
  amount: number;
  times?: number;
  /** What the icon's tooltip says the move will do. */
  text: string;
  fact: string;
  year: string;
}

/** Einstein's moves, in the order he uses them. */
export const EINSTEIN_INTENTS: Intent[] = [
  {
    id: 'packets',
    name: 'Light Packets',
    kind: 'attack',
    amount: 4,
    times: 3,
    text: 'Will deal 4 damage three times.',
    year: '1905',
    fact: 'Einstein explained that light comes in tiny packets of energy. The 1921 Nobel Prize in Physics was for this work.',
  },
  {
    id: 'thought',
    name: 'Thought Experiment',
    kind: 'shield',
    amount: 10,
    text: 'Will gain 10 Shield.',
    year: '1905',
    fact: 'Einstein worked out many of his ideas as thought experiments, imagining things like riding alongside a beam of light.',
  },
  {
    id: 'emc2',
    name: 'E = mc\u00b2',
    kind: 'emc2',
    amount: 8,
    text: 'Will deal 8 damage plus any Shield he still has: stored energy let loose.',
    year: '1905',
    fact: 'In 1905 Einstein showed that mass and energy are two forms of the same thing: E = mc\u00b2.',
  },
  {
    id: 'dilation',
    name: 'Time Dilation',
    kind: 'slow',
    amount: 6,
    text: 'Will deal 6 damage and slow you: 1 less Spark next turn.',
    year: '1905',
    fact: 'Special relativity (1905) says a clock that is moving ticks slower than one that is standing still.',
  },
];

export const EINSTEIN_SOURCES = [
  'https://www.nobelprize.org/prizes/physics/1921/einstein/facts',
  'https://www.esa.int/Science_Exploration/Space_Science/Relativity_and_the_1919_eclipse',
];
