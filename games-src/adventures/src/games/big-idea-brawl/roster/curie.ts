import type { Intent } from '../cards';
import { cardSet } from './build';
import { src } from './sources';

/**
 * Marie Curie (1867 to 1934): radioactivity, polonium and radium, two Nobel
 * Prizes. Plays with Glow: radioactive things give off energy all on their
 * own, so Glow keeps hurting at the start of each of the opponent's turns.
 */

const N = src('curieNobel');

export const CURIE_CARDS = cardSet('curie', [
  {
    id: 'curie-polonium',
    name: 'Polonium',
    cost: 1,
    type: 'strike',
    text: 'Deal 3 damage. Add 2 Glow.',
    year: '1898',
    fact: 'In 1898 Marie and Pierre Curie found a new element and named it polonium, after Marie’s birth country, Poland.',
    source: N,
    effects: [
      { kind: 'damage', amount: 3 },
      { kind: 'glow', amount: 2 },
    ],
    move: 'cast',
    icon: 'atom',
  },
  {
    id: 'curie-doctorate',
    name: 'Doctorate',
    cost: 1,
    type: 'guard',
    text: 'Gain 6 Shield.',
    year: '1903',
    fact: 'In June 1903 Curie defended her thesis at the Sorbonne in Paris, the first woman in France to earn a doctoral degree.',
    source: N,
    effects: [{ kind: 'shield', amount: 6 }],
    move: 'guard',
    icon: 'scroll',
  },
  {
    id: 'curie-radium',
    name: 'Pure Radium',
    cost: 2,
    type: 'strike',
    text: 'Deal 4 damage, plus 2 for each Glow on the opponent.',
    year: '1911',
    fact: 'Curie won the 1911 Nobel Prize in Chemistry for isolating radium: getting it pure, on its own.',
    source: N,
    effects: [{ kind: 'damage', amount: 4, perGlow: 2 }],
    move: 'cast',
    icon: 'flask',
  },
  {
    id: 'curie-physics',
    name: 'Nobel Prize in Physics',
    cost: 1,
    type: 'trick',
    text: 'Draw 2 cards.',
    year: '1903',
    fact: 'Curie shared the 1903 Nobel Prize in Physics, the first woman ever to win a Nobel Prize.',
    source: N,
    effects: [{ kind: 'draw', amount: 2 }],
    move: 'cast',
    icon: 'medal',
  },
  {
    id: 'curie-two',
    name: 'Two Nobel Prizes',
    cost: 1,
    type: 'trick',
    text: 'Your next attack this turn deals double damage. Add 1 Glow.',
    year: '1911',
    fact: 'With the 1911 chemistry prize, Curie became the only person to win Nobel Prizes in two different sciences.',
    source: N,
    effects: [{ kind: 'double' }, { kind: 'glow', amount: 1 }],
    move: 'cast',
    icon: 'medal',
  },
  {
    id: 'curie-notebook',
    name: 'Glowing Notebook',
    cost: 2,
    type: 'idea',
    text: 'Big Idea: add 1 Glow to the opponent at the end of each of your turns.',
    year: '1899',
    fact: 'Curie’s lab notebook from 1899 to 1902 is still radioactive today, and will be for about 1,500 years.',
    source: N,
    effects: [{ kind: 'device', device: { id: 'notebook', name: 'Notebook', glow: 1 } }],
    move: 'cast',
    icon: 'book',
  },
  {
    id: 'curie-petites',
    name: 'Little Curies',
    cost: 1,
    type: 'guard',
    text: 'Gain 5 Shield. Heal 3.',
    year: '1914 to 1918',
    fact: 'During World War I, Curie set up cars carrying X-ray machines, nicknamed “little Curies,” so doctors near the front could see broken bones and bullets.',
    source: N,
    effects: [
      { kind: 'shield', amount: 5 },
      { kind: 'heal', amount: 3 },
    ],
    move: 'guard',
    icon: 'car',
  },
  {
    id: 'curie-sorbonne',
    name: 'Off to Paris',
    cost: 0,
    type: 'trick',
    text: 'Gain 1 Spark.',
    year: '1891',
    fact: 'After years working as a governess and tutor, Curie went to study at the Sorbonne in Paris at age 24.',
    source: N,
    effects: [{ kind: 'spark', amount: 1 }],
    move: 'cast',
    icon: 'book',
  },
  {
    id: 'curie-lab',
    name: 'Lab Partners',
    cost: 1,
    type: 'guard',
    text: 'Gain 4 Shield. Add 2 Glow.',
    year: '1894',
    fact: 'Marie met Pierre Curie in 1894 while working in his lab. They married the next year and did their research together.',
    source: N,
    effects: [
      { kind: 'shield', amount: 4 },
      { kind: 'glow', amount: 2 },
    ],
    move: 'guard',
    icon: 'flask',
  },
  {
    id: 'curie-institute',
    name: 'Radium Institute',
    cost: 2,
    type: 'guard',
    text: 'Gain 9 Shield. Draw 1 card.',
    year: '1921',
    fact: 'By 1921 Curie was working at the new Radium Institute in Paris, alongside her daughter Irène.',
    source: N,
    effects: [
      { kind: 'shield', amount: 9 },
      { kind: 'draw', amount: 1 },
    ],
    move: 'guard',
    icon: 'flask',
  },
]);

export const CURIE_DECK: string[] = ['curie-polonium', 'curie-polonium', 'curie-doctorate', 'curie-doctorate', 'curie-radium', 'curie-physics', 'curie-two', 'curie-notebook', 'curie-petites', 'curie-sorbonne', 'curie-lab', 'curie-institute'];

export const CURIE_INTENTS: Intent[] = [
  { id: 'polonium', name: 'Polonium', kind: 'glow', amount: 4, glow: 2, text: 'Will deal 4 damage and add 2 Glow to you.', year: '1898', fact: CURIE_CARDS['curie-polonium'].fact, source: N },
  { id: 'doctorate', name: 'Doctorate', kind: 'shield', amount: 9, text: 'Will gain 9 Shield.', year: '1903', fact: CURIE_CARDS['curie-doctorate'].fact, source: N },
  { id: 'radium', name: 'Pure Radium', kind: 'attack', amount: 12, text: 'Will deal 12 damage.', year: '1911', fact: CURIE_CARDS['curie-radium'].fact, source: N },
  { id: 'petites', name: 'Little Curies', kind: 'heal', amount: 8, text: 'Will heal 8.', year: '1914 to 1918', fact: CURIE_CARDS['curie-petites'].fact, source: N },
  { id: 'notebook', name: 'Glowing Notebook', kind: 'glow', amount: 0, glow: 2, text: 'Will add 2 Glow to you.', year: '1899', fact: CURIE_CARDS['curie-notebook'].fact, source: N },
];
