import type { CardDef, Intent, LegendId } from '../cards';
import { BANNEKER_SPRITES, CURIE_SPRITES, EINSTEIN_SPRITES, JOHNSON_SPRITES, TESLA_SPRITES, WOODS_SPRITES, type SpriteSheet } from '../sorc/frames';
import { BANNEKER_CARDS, BANNEKER_DECK, BANNEKER_INTENTS } from './banneker';
import { CURIE_CARDS, CURIE_DECK, CURIE_INTENTS } from './curie';
import { EINSTEIN_CARDS, EINSTEIN_DECK, EINSTEIN_INTENTS } from './einstein';
import { JOHNSON_CARDS, JOHNSON_DECK, JOHNSON_INTENTS } from './johnson';
import { SOURCES, type SourceId } from './sources';
import { TESLA_CARDS, TESLA_DECK, TESLA_INTENTS } from './tesla';
import { WOODS_CARDS, WOODS_DECK, WOODS_INTENTS } from './woods';

/** Everything the game knows about one Legend: cards, moves, numbers, art and the Notebook page. */
export interface LegendDef {
  id: LegendId;
  name: string;
  /** Short name for buttons and toasts. */
  short: string;
  years: string;
  /** What they were, in a few words. */
  role: string;
  /** How their deck plays, one line for the select screen. */
  style: string;
  /** Their color for glows, plates and card windows. */
  glow: string;
  cardBg: string;
  /** "he", "she": used in move tooltips. */
  pronoun: 'he' | 'she';
  cards: Record<string, CardDef>;
  /** The starting deck (card ids, repeats allowed). */
  deck: string[];
  /** Moves when they are the opponent, used in order, then round again. */
  intents: Intent[];
  /** Health when you play them. */
  hp: number;
  /** Health when they are the opponent. */
  foeHp: number;
  sprites: SpriteSheet;
  notebook: {
    /** Their life, a few short paragraphs. */
    life: string[];
    /** The hard parts, told plainly. */
    hard: string;
    sources: SourceId[];
  };
}

export const LEGENDS: LegendDef[] = [
  {
    id: 'tesla',
    name: 'Nikola Tesla',
    short: 'Tesla',
    years: '1856 to 1943',
    role: 'Inventor and electrical engineer',
    style: 'Builds up Charge, then lets it loose with the Tesla Coil.',
    glow: '#7fd8ff',
    cardBg: '#22344c',
    pronoun: 'he',
    cards: TESLA_CARDS,
    deck: TESLA_DECK,
    intents: TESLA_INTENTS,
    hp: 48,
    foeHp: 75,
    sprites: TESLA_SPRITES,
    notebook: {
      life: [
        'Tesla came to New York in 1884 and worked for Thomas Edison’s company for about six months, then left to start his own.',
        'George Westinghouse bought his alternating current patents in 1888. Tesla’s system powered the 1893 World’s Fair, and in 1896 generators built on his design began making power at Niagara Falls.',
        'He kept chasing bigger ideas: lightning made by people in Colorado Springs, a boat steered by radio, and a tower to send messages without wires.',
      ],
      hard: 'Not every idea worked out. Tesla left Edison over a fight about money, and his Wardenclyffe tower was never finished because the money ran out.',
      sources: ['teslaRebus', 'teslaPbsBoat'],
    },
  },
  {
    id: 'einstein',
    name: 'Albert Einstein',
    short: 'Einstein',
    years: '1879 to 1955',
    role: 'Physicist',
    style: 'Stacks Shield, then turns it into damage with E = mc\u00b2.',
    glow: '#b48cff',
    cardBg: '#2a2240',
    pronoun: 'he',
    cards: EINSTEIN_CARDS,
    deck: EINSTEIN_DECK,
    intents: EINSTEIN_INTENTS,
    hp: 63,
    foeHp: 76,
    sprites: EINSTEIN_SPRITES,
    notebook: {
      life: [
        'In 1905 Einstein wrote four papers in one year: light comes in packets, atoms bump tiny specks around, time depends on how you move, and mass is a kind of energy.',
        'In 1915 his general relativity said gravity bends space, time and light. A 1919 eclipse showed starlight bending around the Sun, just as he said.',
        'He won the 1921 Nobel Prize in Physics.',
      ],
      hard: 'Big ideas come with doubts. When he worked out E = mc\u00b2, Einstein wrote to a friend that he couldn’t tell whether “the good Lord” was laughing at him.',
      sources: ['einsteinIas', 'einsteinEsa', 'einsteinNobel'],
    },
  },
  {
    id: 'woods',
    name: 'Granville T. Woods',
    short: 'Woods',
    years: '1856 to 1910',
    role: 'Inventor and electrical engineer',
    style: 'Puts up Big Ideas that keep working, then cashes them in at Coney Island.',
    glow: '#ffb048',
    cardBg: '#3a2a1c',
    pronoun: 'he',
    cards: WOODS_CARDS,
    deck: WOODS_DECK,
    intents: WOODS_INTENTS,
    hp: 63,
    foeHp: 67,
    sprites: WOODS_SPRITES,
    notebook: {
      life: [
        'Woods left school at 10 and learned by doing: shop work, then railroads, then two years of engineering classes in New York.',
        'His induction telegraph (1887) let moving trains talk to stations and to each other. He also worked on power lines above the street for trolleys, a third rail to power trains from below, and an air brake.',
        'Thomas Edison went to court saying he had invented the multiplex telegraph first. Woods won, then turned down Edison’s offer to go into business together.',
      ],
      hard: 'Woods fought for his patents his whole life: at least 17 of his patents ended up in court. Smallpox hurt his health in 1881, and when he died in 1910 he was buried in a grave with no name on it. It got a headstone in 1975.',
      sources: ['woodsAps', 'woodsNihf', 'woodsEia'],
    },
  },
  {
    id: 'johnson',
    name: 'Katherine Johnson',
    short: 'Johnson',
    years: '1918 to 2020',
    role: 'Mathematician at NASA',
    style: 'Exact numbers: hits that go around Shield and Charge for big equations.',
    glow: '#ffc460',
    cardBg: '#1f3046',
    pronoun: 'she',
    cards: JOHNSON_CARDS,
    deck: JOHNSON_DECK,
    intents: JOHNSON_INTENTS,
    hp: 44,
    foeHp: 62,
    sprites: JOHNSON_SPRITES,
    notebook: {
      life: [
        'Johnson finished college in 1937 with highest honors in math and French, and in 1939 was one of the first Black students at West Virginia University’s graduate schools.',
        'In 1953 she joined the lab that became part of NASA. She worked out the path for the first American in space in 1961, checked the computer’s math for John Glenn in 1962, and worked on Apollo 11 in 1969.',
        'She wrote or helped write 26 research reports, and got the Presidential Medal of Freedom at 97.',
      ],
      hard: 'Johnson started in West Area Computing, an all-Black group, in years when Black and white workers were kept apart. Her 1960 report was the first time a woman in her division got credit as an author.',
      sources: ['johnsonBio', 'johnsonPeople'],
    },
  },
  {
    id: 'curie',
    name: 'Marie Curie',
    short: 'Curie',
    years: '1867 to 1934',
    role: 'Physicist and chemist',
    style: 'Adds Glow that hurts every turn, then cashes it in with Pure Radium.',
    glow: '#a0dcff',
    cardBg: '#1c3038',
    pronoun: 'she',
    cards: CURIE_CARDS,
    deck: CURIE_DECK,
    intents: CURIE_INTENTS,
    hp: 33,
    foeHp: 94,
    sprites: CURIE_SPRITES,
    notebook: {
      life: [
        'Marya Skłodowska was born in Warsaw, Poland, in 1867. She worked as a governess and tutor for years, then went to study in Paris at 24.',
        'With Pierre Curie she found two new elements, polonium (named after Poland) and radium, and studied radioactivity: how some things give off energy all on their own.',
        'She was the first woman to win a Nobel Prize (1903), and the only person to win in two different sciences (1911). In World War I she put X-ray machines in cars for doctors near the front.',
      ],
      hard: 'Years of work with radioactive things harmed her health. Curie died in 1934 of an illness likely caused by radiation, and her notebooks are still radioactive today. Pierre was killed in a street accident in 1906.',
      sources: ['curieNobel'],
    },
  },
  {
    id: 'banneker',
    name: 'Benjamin Banneker',
    short: 'Banneker',
    years: '1731 to 1806',
    role: 'Astronomer, surveyor and almanac maker',
    style: 'Patient: Shield, a clock that keeps ticking, and seeing hits coming.',
    glow: '#ffd678',
    cardBg: '#33291c',
    pronoun: 'he',
    cards: BANNEKER_CARDS,
    deck: BANNEKER_DECK,
    intents: BANNEKER_INTENTS,
    hp: 33,
    foeHp: 69,
    sprites: BANNEKER_SPRITES,
    notebook: {
      life: [
        'Banneker was born free in Maryland in 1731 and taught himself math and astronomy from borrowed books and the night sky.',
        'In 1752 he built a clock entirely out of wood. In 1789 he forecast a solar eclipse, and in 1791 he helped survey the land for Washington, D.C.',
        'His almanacs, full of tides, eclipses and star tables, came out every year for years.',
      ],
      hard: 'In 1791 Banneker wrote to Thomas Jefferson, who wrote “all men are created equal” but kept people enslaved, and asked him to fight slavery. Jefferson praised him in one letter, then years later wrote doubts about Banneker’s mind. On the day of Banneker’s funeral, a fire destroyed most of his writings.',
      sources: ['bannekerLoc', 'bannekerMonticello'],
    },
  },
];

const BY_ID = new Map(LEGENDS.map((l) => [l.id, l]));
export function legend(id: LegendId): LegendDef {
  const l = BY_ID.get(id);
  if (!l) throw new Error(`No Legend ${id}`);
  return l;
}

/** Every card in the game, by id. */
export const ALL_CARDS: Record<string, CardDef> = Object.assign({}, ...LEGENDS.map((l) => l.cards));

export { SOURCES };
