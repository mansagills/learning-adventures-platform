import type { Intent } from '../cards';
import { cardSet } from './build';
import { src } from './sources';

/** Albert Einstein (1879 to 1955): light packets, relativity, E = mc². Plays with Shield and time. */

const IAS = src('einsteinIas');
const ESA = src('einsteinEsa');
const NOBEL = src('einsteinNobel');

const TIME_FACT = 'Special relativity (1905) changed how we think about time: a clock that is moving ticks slower than one that is standing still.';
const THOUGHT_FACT = 'Einstein said his 1905 theory of motion needed only “a more careful consideration of the concept of time.” He worked it out by thinking, with no lab at all.';

export const EINSTEIN_CARDS = cardSet('einstein', [
  {
    id: 'ein-packets',
    name: 'Light Packets',
    cost: 1,
    type: 'strike',
    text: 'Deal 2 damage three times.',
    year: '1905',
    fact: 'In March 1905 Einstein proposed that light comes in tiny packets of energy, and showed how light knocks electrons out of metal.',
    source: IAS,
    effects: [{ kind: 'damage', amount: 2, times: 3 }],
    move: 'cast',
    icon: 'star',
  },
  {
    id: 'ein-thought',
    name: 'Thought Experiment',
    cost: 1,
    type: 'guard',
    text: 'Gain 5 Shield. Draw 1 card.',
    year: '1905',
    fact: THOUGHT_FACT,
    source: IAS,
    effects: [
      { kind: 'shield', amount: 5 },
      { kind: 'draw', amount: 1 },
    ],
    move: 'guard',
    icon: 'pencil',
  },
  {
    id: 'ein-brownian',
    name: 'Brownian Motion',
    cost: 2,
    type: 'strike',
    text: 'Deal 2 damage five times.',
    year: '1905',
    fact: 'In May 1905 Einstein explained why tiny specks in water jiggle: invisible atoms of the water keep bumping into them.',
    source: IAS,
    effects: [{ kind: 'damage', amount: 2, times: 5 }],
    move: 'cast',
    icon: 'atom',
  },
  {
    id: 'ein-relativity',
    name: 'Special Relativity',
    cost: 2,
    type: 'idea',
    text: 'Big Idea: gain 4 Shield at the end of each of your turns.',
    year: '1905',
    fact: 'In June 1905 Einstein published special relativity, which showed that the laws of light and motion work the same for everyone moving at a steady speed.',
    source: IAS,
    effects: [{ kind: 'device', device: { id: 'relativity', name: 'Relativity', shield: 4 } }],
    move: 'cast',
    icon: 'clock',
  },
  {
    id: 'ein-dilation',
    name: 'Time Dilation',
    cost: 1,
    type: 'trick',
    text: 'The opponent’s next move deals 3 less with each hit. Draw 1 card.',
    year: '1905',
    fact: TIME_FACT,
    source: IAS,
    effects: [
      { kind: 'weaken', amount: 3 },
      { kind: 'draw', amount: 1 },
    ],
    move: 'cast',
    icon: 'clock',
  },
  {
    id: 'ein-emc2',
    name: 'E = mc\u00b2',
    cost: 2,
    type: 'strike',
    text: 'Deal 6 damage plus your Shield.',
    year: '1905',
    fact: 'In September 1905 Einstein showed that mass and energy are two forms of the same thing: E = mc\u00b2.',
    source: IAS,
    effects: [{ kind: 'damage', amount: 6, plusShield: true }],
    move: 'cast',
    icon: 'bolt',
  },
  {
    id: 'ein-gravity',
    name: 'General Relativity',
    cost: 3,
    type: 'strike',
    text: 'Deal 13 damage.',
    year: '1915',
    fact: 'In 1915 Einstein’s general relativity said gravity bends light, space and time itself.',
    source: ESA,
    effects: [{ kind: 'damage', amount: 13 }],
    move: 'cast',
    icon: 'planet',
  },
  {
    id: 'ein-bend',
    name: 'Starlight Bends',
    cost: 1,
    type: 'strike',
    text: 'Deal 5 damage that goes around Shield.',
    year: '1919',
    fact: 'During a solar eclipse in 1919, astronomers led by Arthur Eddington measured starlight bending around the Sun, as Einstein’s theory said it would.',
    source: ESA,
    effects: [{ kind: 'damage', amount: 5, pierce: true }],
    move: 'cast',
    icon: 'star',
  },
  {
    id: 'ein-nobel',
    name: 'Nobel Prize',
    cost: 1,
    type: 'trick',
    text: 'Draw 2 cards.',
    year: '1921',
    fact: 'Einstein won the 1921 Nobel Prize in Physics, above all for discovering the law of how light knocks electrons out of metal.',
    source: NOBEL,
    effects: [{ kind: 'draw', amount: 2 }],
    move: 'cast',
    icon: 'medal',
  },
  {
    id: 'ein-miracle',
    name: 'Miracle Year',
    cost: 0,
    type: 'trick',
    text: 'Gain 1 Spark.',
    year: '1905',
    fact: 'In 1905 Einstein sent off four papers that changed physics: light packets, Brownian motion, special relativity and E = mc\u00b2.',
    source: IAS,
    effects: [{ kind: 'spark', amount: 1 }],
    move: 'cast',
    icon: 'scroll',
  },
]);

export const EINSTEIN_DECK: string[] = ['ein-packets', 'ein-packets', 'ein-thought', 'ein-thought', 'ein-brownian', 'ein-relativity', 'ein-dilation', 'ein-emc2', 'ein-gravity', 'ein-bend', 'ein-nobel', 'ein-miracle'];

/** Einstein's moves when he is the opponent, in the order he uses them. */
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
    source: NOBEL,
  },
  { id: 'thought', name: 'Thought Experiment', kind: 'shield', amount: 10, text: 'Will gain 10 Shield.', year: '1905', fact: THOUGHT_FACT, source: IAS },
  {
    id: 'emc2',
    name: 'E = mc\u00b2',
    kind: 'emc2',
    amount: 8,
    text: 'Will deal 8 damage plus any Shield he still has: stored energy let loose.',
    year: '1905',
    fact: 'In 1905 Einstein showed that mass and energy are two forms of the same thing: E = mc\u00b2.',
    source: IAS,
  },
  { id: 'dilation', name: 'Time Dilation', kind: 'slow', amount: 6, text: 'Will deal 6 damage and slow you: 1 less Spark next turn.', year: '1905', fact: TIME_FACT, source: IAS },
];

/** Kept for the look-preview page. */
export const EINSTEIN_SOURCES = [NOBEL, ESA, IAS];
