import type { Intent } from '../cards';
import { cardSet } from './build';
import { src } from './sources';

/**
 * Katherine Johnson (1918 to 2020): the NASA mathematician who worked out the
 * paths of the first American spaceflights. Plays with exact numbers: Charge
 * and hits that go around Shield.
 */

const BIO = src('johnsonBio');
const PEOPLE = src('johnsonPeople');

export const JOHNSON_CARDS = cardSet('johnson', [
  {
    id: 'kj-flight',
    name: 'Flight Test Data',
    cost: 1,
    type: 'strike',
    text: 'Deal 6 damage.',
    year: '1953',
    fact: 'Johnson started at the Langley lab in 1953 and spent her first four years studying the numbers from airplane test flights.',
    source: BIO,
    effects: [{ kind: 'damage', amount: 6 }],
    move: 'strike',
    icon: 'pencil',
  },
  {
    id: 'kj-computing',
    name: 'West Area Computing',
    cost: 1,
    type: 'guard',
    text: 'Gain 5 Shield and 1 Charge.',
    year: '1953',
    fact: 'Johnson was hired in 1953 into West Area Computing, an all-Black group of mathematicians who did the lab’s math.',
    source: BIO,
    effects: [
      { kind: 'shield', amount: 5 },
      { kind: 'charge', amount: 1 },
    ],
    move: 'guard',
    icon: 'pencil',
  },
  {
    id: 'kj-wvu',
    name: 'Graduate School',
    cost: 1,
    type: 'guard',
    text: 'Gain 4 Shield. Heal 4.',
    year: '1939',
    fact: 'In 1939 Johnson was one of the first Black students let into West Virginia University’s graduate schools.',
    source: BIO,
    effects: [
      { kind: 'shield', amount: 4 },
      { kind: 'heal', amount: 4 },
    ],
    move: 'guard',
    icon: 'book',
  },
  {
    id: 'kj-notes',
    name: 'Notes on Space Technology',
    cost: 0,
    type: 'trick',
    text: 'Gain 1 Charge. Draw 1 card.',
    year: '1958',
    fact: 'Johnson worked out math for “Notes on Space Technology,” a 1958 document about the new science of spaceflight.',
    source: BIO,
    effects: [
      { kind: 'charge', amount: 1 },
      { kind: 'draw', amount: 1 },
    ],
    move: 'cast',
    icon: 'book',
  },
  {
    id: 'kj-report',
    name: 'Her Name on the Report',
    cost: 1,
    type: 'trick',
    text: 'Draw 2 cards.',
    year: '1960',
    fact: 'In 1960 Johnson co-wrote a report on placing a satellite over a chosen spot on Earth. It was the first time a woman in her division was credited as an author.',
    source: BIO,
    effects: [{ kind: 'draw', amount: 2 }],
    move: 'cast',
    icon: 'scroll',
  },
  {
    id: 'kj-shepard',
    name: 'Shepard’s Flight Path',
    cost: 2,
    type: 'strike',
    text: 'Deal 9 damage that goes around Shield.',
    year: '1961',
    fact: 'Johnson worked out the flight path for Alan Shepard’s Freedom 7 in May 1961, the first American spaceflight.',
    source: BIO,
    effects: [{ kind: 'damage', amount: 9, pierce: true }],
    move: 'cast',
    icon: 'rocket',
  },
  {
    id: 'kj-ready',
    name: '“I’m Ready to Go”',
    cost: 1,
    type: 'trick',
    text: 'Your next attack this turn deals double damage.',
    year: '1962',
    fact: 'Before John Glenn orbited Earth in 1962, he asked for Johnson to check the computer’s numbers by hand. If she said they were good, he said, “then I’m ready to go.”',
    source: BIO,
    effects: [{ kind: 'double' }],
    move: 'cast',
    icon: 'rocket',
  },
  {
    id: 'kj-orbit',
    name: 'Orbit Equations',
    cost: 2,
    type: 'strike',
    text: 'Deal 5 damage, plus 3 for each Charge. Uses up your Charge.',
    year: '1962',
    fact: 'For Glenn’s 1962 flight, Johnson checked the orbit equations by hand, the same math the new electronic computer had done.',
    source: BIO,
    effects: [{ kind: 'damage', amount: 5, perCharge: 3, spendCharge: true }],
    move: 'cast',
    icon: 'orbit',
  },
  {
    id: 'kj-apollo',
    name: 'Apollo 11',
    cost: 2,
    type: 'idea',
    text: 'Big Idea: deal 3 damage and gain 3 Shield at the end of each of your turns.',
    year: '1969',
    fact: 'Johnson worked out the path for the 1969 Apollo 11 flight to the Moon, and helped the lunar lander meet back up with the spacecraft circling the Moon.',
    source: PEOPLE,
    effects: [{ kind: 'device', device: { id: 'apollo', name: 'Apollo 11', damage: 3, shield: 3 } }],
    move: 'cast',
    icon: 'planet',
  },
  {
    id: 'kj-medal',
    name: 'Medal of Freedom',
    cost: 2,
    type: 'guard',
    text: 'Gain 10 Shield.',
    year: '2015',
    fact: 'In 2015, at age 97, Johnson received the Presidential Medal of Freedom, America’s highest honor for someone outside the military.',
    source: BIO,
    effects: [{ kind: 'shield', amount: 10 }],
    move: 'guard',
    icon: 'medal',
  },
]);

export const JOHNSON_DECK: string[] = ['kj-flight', 'kj-flight', 'kj-computing', 'kj-computing', 'kj-wvu', 'kj-notes', 'kj-report', 'kj-shepard', 'kj-ready', 'kj-orbit', 'kj-apollo', 'kj-medal'];

export const JOHNSON_INTENTS: Intent[] = [
  { id: 'flight', name: 'Flight Test Data', kind: 'attack', amount: 7, text: 'Will deal 7 damage.', year: '1953', fact: JOHNSON_CARDS['kj-flight'].fact, source: BIO },
  { id: 'computing', name: 'West Area Computing', kind: 'shield', amount: 9, text: 'Will gain 9 Shield.', year: '1953', fact: JOHNSON_CARDS['kj-computing'].fact, source: BIO },
  { id: 'shepard', name: 'Shepard’s Flight Path', kind: 'pierce', amount: 9, text: 'Will deal 9 damage that goes around Shield.', year: '1961', fact: JOHNSON_CARDS['kj-shepard'].fact, source: BIO },
  {
    id: 'apollo',
    name: 'Apollo 11',
    kind: 'device',
    amount: 2,
    device: { id: 'apollo', name: 'Apollo 11', damage: 2, shield: 2 },
    text: 'Will start a mission that deals 2 damage and gives her 2 Shield after each of her turns.',
    year: '1969',
    fact: JOHNSON_CARDS['kj-apollo'].fact,
    source: PEOPLE,
  },
  { id: 'orbit', name: 'Orbit Equations', kind: 'attack', amount: 5, times: 2, text: 'Will deal 5 damage twice.', year: '1962', fact: JOHNSON_CARDS['kj-orbit'].fact, source: BIO },
];
