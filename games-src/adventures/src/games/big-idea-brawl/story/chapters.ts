import type { LegendId, VillainId } from '../cards';

/**
 * Story mode's chapters: which Legend is freed, which monsters guard the jar,
 * the two Library questions, and the cards that come with right answers and
 * with each Legend who joins the team. The words on screen are in `cast.ts`
 * and `villains.ts`.
 */

export interface StoryQuestion {
  prompt: string;
  right: string;
  wrong: [string, string];
  /** The card whose checked fact explains the answer. */
  card: string;
}

export interface Chapter {
  /** 1 to 6, then 7 for the finale. */
  n: number;
  /** The Legend in the jar (null for the finale, where you pick). */
  legend: LegendId | null;
  minion: VillainId;
  boss: VillainId;
  questions: [StoryQuestion, StoryQuestion];
  /** One card per question: a right answer adds it, refined, to your deck for the boss fight. */
  prizes: [string, string];
}

/** The card each freed Legend lends to the team for later chapters' boss fights and the finale. */
export const TEAM_CARD: Record<LegendId, string> = {
  banneker: 'bann-eclipse',
  woods: 'woods-multiplex',
  tesla: 'ac',
  curie: 'curie-polonium',
  einstein: 'ein-bend',
  johnson: 'kj-shepard',
};

export const CHAPTERS: Chapter[] = [
  {
    n: 1,
    legend: 'banneker',
    minion: 'smudge',
    boss: 'eclipse',
    prizes: ['bann-letter', 'bann-ephemeris'],
    questions: [
      { prompt: 'In 1789 Banneker worked out something about the sky before it happened. What was it?', right: 'When a solar eclipse would come', wrong: ['Where a comet would land', 'How far away the Moon is'], card: 'bann-eclipse' },
      { prompt: 'What did Banneker build in 1752, made entirely of wood?', right: 'A clock', wrong: ['A telescope', 'A printing press'], card: 'bann-clock' },
    ],
  },
  {
    n: 2,
    legend: 'woods',
    minion: 'pagemoth',
    boss: 'rails',
    prizes: ['woods-engineer', 'woods-coney'],
    questions: [
      { prompt: 'What did Woods’s induction telegraph let moving trains do?', right: 'Send messages to stations and to each other', wrong: ['Go twice as fast', 'Run without coal'], card: 'woods-induction' },
      { prompt: 'Woods’s multiplex telegraph could send many messages down one wire. How?', right: 'All at once', wrong: ['Only at night', 'One per day'], card: 'woods-multiplex' },
    ],
  },
  {
    n: 3,
    legend: 'tesla',
    minion: 'smudge',
    boss: 'shortwire',
    prizes: ['coil', 'colorado'],
    questions: [
      { prompt: 'What makes alternating current so useful?', right: 'It can be sent a long way down a wire', wrong: ['It doesn’t need a wire at all', 'It only flows in daylight'], card: 'ac' },
      { prompt: 'In 1898, at Madison Square Garden, Tesla steered a model boat. What did he steer it with?', right: 'Radio', wrong: ['A long rope', 'Magnets under the water'], card: 'boat' },
    ],
  },
  {
    n: 4,
    legend: 'curie',
    minion: 'pagemoth',
    boss: 'atom',
    prizes: ['curie-radium', 'curie-lab'],
    questions: [
      { prompt: 'Marie and Pierre Curie named a new element polonium in 1898. What was it named after?', right: 'Marie’s birth country, Poland', wrong: ['Their daughter', 'A star'], card: 'curie-polonium' },
      { prompt: 'Curie is the only person to win Nobel Prizes in what?', right: 'Two different sciences', wrong: ['Music and art', 'Five years in a row'], card: 'curie-two' },
    ],
  },
  {
    n: 5,
    legend: 'einstein',
    minion: 'smudge',
    boss: 'ether',
    prizes: ['ein-emc2', 'ein-gravity'],
    questions: [
      { prompt: 'During a solar eclipse in 1919, astronomers measured starlight doing what, as Einstein’s theory said it would?', right: 'Bending around the Sun', wrong: ['Turning green', 'Stopping for a moment'], card: 'ein-bend' },
      { prompt: 'Einstein’s E = mc² says mass and energy are what?', right: 'Two forms of the same thing', wrong: ['Always equal to zero', 'Only found inside stars'], card: 'ein-emc2' },
    ],
  },
  {
    n: 6,
    legend: 'johnson',
    minion: 'pagemoth',
    boss: 'specter',
    prizes: ['kj-shepard', 'kj-orbit'],
    questions: [
      { prompt: 'Before John Glenn orbited Earth in 1962, what did he ask Katherine Johnson to do?', right: 'Check the computer’s numbers by hand', wrong: ['Fly the spacecraft with him', 'Paint the rocket'], card: 'kj-ready' },
      { prompt: 'Johnson worked out the path for which 1969 flight?', right: 'Apollo 11, to the Moon', wrong: ['The first airplane flight', 'A trip to Mars'], card: 'kj-apollo' },
    ],
  },
  {
    n: 7,
    legend: null,
    minion: 'pagemoth',
    boss: 'collector',
    prizes: ['bann-letter', 'kj-shepard'],
    questions: [
      { prompt: 'Which came first: Banneker’s wooden clock or Curie’s discovery of polonium?', right: 'Banneker’s wooden clock', wrong: ['Curie’s polonium', 'They happened the same year'], card: 'bann-clock' },
      { prompt: 'Whose telegraph let moving trains send messages to stations?', right: 'Granville T. Woods', wrong: ['Nikola Tesla', 'Albert Einstein'], card: 'woods-induction' },
    ],
  },
];

export const FINALE = CHAPTERS[CHAPTERS.length - 1];

export function chapter(n: number): Chapter {
  const c = CHAPTERS.find((x) => x.n === n);
  if (!c) throw new Error(`No chapter ${n}`);
  return c;
}
