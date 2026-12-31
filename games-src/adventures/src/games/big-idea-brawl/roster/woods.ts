import type { Intent } from '../cards';
import { cardSet } from './build';
import { src } from './sources';

/**
 * Granville T. Woods (1856 to 1910): telegraphs for moving trains, power
 * lines for streetcars. Plays with Big Ideas that keep working.
 */

const APS = src('woodsAps');
const NIHF = src('woodsNihf');
const EIA = src('woodsEia');

export const WOODS_CARDS = cardSet('woods', [
  {
    id: 'woods-engineer',
    name: 'Railroad Engineer',
    cost: 1,
    type: 'strike',
    text: 'Deal 6 damage.',
    year: '1872',
    fact: 'Woods went to school only until he was 10, then learned on the job as an apprentice. By 1872 he was working on a railroad as an engineer.',
    source: EIA,
    effects: [{ kind: 'damage', amount: 6 }],
    move: 'strike',
    icon: 'train',
  },
  {
    id: 'woods-induction',
    name: 'Induction Telegraph',
    cost: 1,
    type: 'guard',
    text: 'Gain 5 Shield. Draw 1 card.',
    year: '1887',
    fact: 'Woods’s induction telegraph, patented in 1887, let moving trains send messages to stations and to each other, so trains could stay out of each other’s way.',
    source: NIHF,
    effects: [
      { kind: 'shield', amount: 5 },
      { kind: 'draw', amount: 1 },
    ],
    move: 'guard',
    icon: 'telegraph',
  },
  {
    id: 'woods-telegraphony',
    name: 'Telegraphony',
    cost: 1,
    type: 'trick',
    text: 'Draw 2 cards.',
    year: '1885',
    fact: 'In 1885 Woods built “telegraphony,” which could switch between Morse code and a speaking voice on one line. A telephone company bought it, so he could invent full time.',
    source: NIHF,
    effects: [{ kind: 'draw', amount: 2 }],
    move: 'cast',
    icon: 'telegraph',
  },
  {
    id: 'woods-multiplex',
    name: 'Multiplex Telegraph',
    cost: 1,
    type: 'strike',
    text: 'Deal 2 damage three times: many messages on one wire.',
    year: '1887',
    fact: 'Woods’s multiplex telegraph sent many messages down a single wire at once.',
    source: EIA,
    effects: [{ kind: 'damage', amount: 2, times: 3 }],
    move: 'cast',
    icon: 'wire',
  },
  {
    id: 'woods-overhead',
    name: 'Overhead Power Line',
    cost: 2,
    type: 'idea',
    text: 'Big Idea: deal 4 damage at the end of each of your turns.',
    year: '1888',
    fact: 'In 1888 Woods patented an overhead power system: the wires above the street that feed electric current to streetcars and trolleys.',
    source: EIA,
    effects: [{ kind: 'device', device: { id: 'overhead', name: 'Power Line', damage: 4 } }],
    move: 'cast',
    icon: 'wire',
  },
  {
    id: 'woods-furnace',
    name: 'Steam Boiler Furnace',
    cost: 2,
    type: 'idea',
    text: 'Big Idea: gain 3 Shield and 1 Charge at the end of each of your turns.',
    year: '1889',
    fact: 'Woods patented a better furnace for steam boilers in 1889. His very first patent was also a steam boiler furnace.',
    source: EIA,
    effects: [{ kind: 'device', device: { id: 'furnace', name: 'Furnace', shield: 3, charge: 1 } }],
    move: 'cast',
    icon: 'furnace',
  },
  {
    id: 'woods-coney',
    name: 'Coney Island Railway',
    cost: 2,
    type: 'strike',
    text: 'Deal 5 damage, plus 5 for each of your Big Ideas.',
    year: '1892',
    fact: 'In 1892 Woods ran an electric railway at Coney Island in New York.',
    source: EIA,
    effects: [{ kind: 'damage', amount: 5, perDevice: 5 }],
    move: 'strike',
    icon: 'train',
  },
  {
    id: 'woods-patent',
    name: 'Patent Fight',
    cost: 2,
    type: 'strike',
    text: 'Deal 5 damage, plus 3 for each Charge. Uses up your Charge.',
    year: '1885',
    fact: 'In 1885 Woods and another inventor, Lucius Phelps, both claimed the induction telegraph. Phelps could not prove he had it first, and the judge ruled for Woods.',
    source: APS,
    effects: [{ kind: 'damage', amount: 5, perCharge: 3, spendCharge: true }],
    move: 'strike',
    icon: 'scroll',
  },
  {
    id: 'woods-brothers',
    name: 'Woods Electric Company',
    cost: 0,
    type: 'trick',
    text: 'Gain 1 Charge. Draw 1 card.',
    year: '1890',
    fact: 'Woods started his own company, Woods Electric, and in 1890 moved it to New York City to work with his brother Lyates, also an inventor.',
    source: NIHF,
    effects: [
      { kind: 'charge', amount: 1 },
      { kind: 'draw', amount: 1 },
    ],
    move: 'cast',
    icon: 'gear',
  },
  {
    id: 'woods-hall',
    name: 'Hall of Fame',
    cost: 1,
    type: 'guard',
    text: 'Gain 5 Shield. Heal 3.',
    year: '2006',
    fact: 'In 2006 Woods was named to the National Inventors Hall of Fame, the second Black inventor to be honored there.',
    source: APS,
    effects: [
      { kind: 'shield', amount: 5 },
      { kind: 'heal', amount: 3 },
    ],
    move: 'guard',
    icon: 'medal',
  },
]);

export const WOODS_DECK: string[] = ['woods-engineer', 'woods-engineer', 'woods-induction', 'woods-induction', 'woods-telegraphony', 'woods-multiplex', 'woods-overhead', 'woods-furnace', 'woods-coney', 'woods-patent', 'woods-brothers', 'woods-hall'];

export const WOODS_INTENTS: Intent[] = [
  { id: 'multiplex', name: 'Multiplex Telegraph', kind: 'attack', amount: 3, times: 3, text: 'Will deal 3 damage three times.', year: '1887', fact: WOODS_CARDS['woods-multiplex'].fact, source: EIA },
  { id: 'induction', name: 'Induction Telegraph', kind: 'shield', amount: 9, text: 'Will gain 9 Shield.', year: '1887', fact: WOODS_CARDS['woods-induction'].fact, source: NIHF },
  {
    id: 'overhead',
    name: 'Overhead Power Line',
    kind: 'device',
    amount: 3,
    device: { id: 'overhead', name: 'Power Line', damage: 3 },
    text: 'Will put up a power line that deals 3 damage after each of his turns.',
    year: '1888',
    fact: WOODS_CARDS['woods-overhead'].fact,
    source: EIA,
  },
  { id: 'coney', name: 'Coney Island Railway', kind: 'attack', amount: 12, text: 'Will deal 12 damage.', year: '1892', fact: WOODS_CARDS['woods-coney'].fact, source: EIA },
  { id: 'patent', name: 'Patent Fight', kind: 'pierce', amount: 8, text: 'Will deal 8 damage that goes around Shield.', year: '1885', fact: WOODS_CARDS['woods-patent'].fact, source: APS },
];
