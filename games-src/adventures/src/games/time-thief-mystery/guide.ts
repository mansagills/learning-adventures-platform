import type { GrownupsContent } from '../../kit/ui/grownups';
import { CAST_LINES } from './cast';

/** The For grown-ups page: what the case teaches, the standards, talking points and sources. */
export const GROWNUPS: GrownupsContent = {
  game: 'Time Thief Mystery',
  grades: '3 to 5',
  summary:
    'A History detective game. Children walk a snowy Harlem street in February 1926, the month of the first Negro History Week, talk with the people there and check what they hear against written sources. One fact has been changed by Glint, a mischievous rift magpie. Children find it, prove it with a source, and say who told them. Nobody is ever called a liar: they challenge a fact, not a person. The case has three levels, and each new play can change a different fact.',
  teaches: [
    { title: 'Back a claim with evidence', text: 'The Town Huddle asks for three things: the changed fact, the source that proves it, and who said it. A hunch is not enough.' },
    { title: 'Ask who made a source', text: 'Every source has a tag: who made it, when, and how they knew.' },
    { title: 'Know what a source cannot tell you', text: 'The Truth Lens has three results: matches, does not match, and "this source doesn\'t say". A calendar can prove a birthday but says nothing about who wrote a book.' },
    { title: 'Check more than one source', text: 'The third star goes to children who check the changed fact against two different sources.' },
    { title: 'Level 1: First clues', text: 'Five people and three papers. A paper glows when a saved fact can be checked there, so children learn to match a fact with the right kind of source.' },
    { title: 'Level 2: The whole street', text: 'Seven people and five papers. One true fact has no paper in town at all, so a gray "doesn\'t say" result is not proof. Glint also changes a line on a paper now and then; children fix it with a saved fact that the paper should agree with.' },
    { title: 'Level 3: The rumor', text: 'An unsigned note agrees with the changed fact, and two visitors repeat it as something they heard. Children learn that many voices are not proof, and trust the paper made by people who knew.' },
    { title: 'The history', text: 'Carter G. Woodson and the first Negro History Week (February 7 to 13, 1926), why February was chosen, Harlem in the 1920s, the 135th Street library, and Langston Hughes\'s first book of poems.' },
  ],
  standards: [
    { code: 'C3 D4.1.3-5', text: 'Construct arguments using claims and evidence from multiple sources.' },
    { code: 'Grades 3 to 5 history', text: 'Compare information provided by different primary and secondary historical sources about the past.' },
  ],
  talk: [
    'Many people think Black History Month is in February because it is the shortest month. Why did Carter G. Woodson really pick February?',
    'In 1926 it was called Negro History Week. It became Black History Month in 1976. Why do you think names change over time?',
    'If two people tell you different things, how could you find out which one is right?',
    'Who made the letter on the School Hall board? How did they know what to write?',
    'At level 3, lots of people repeat the same thing. Does that make it true? What would you check?',
  ],
  help: [
    'Read the sources aloud together and ask: who made this, and when?',
    'Before the Town Huddle, ask your child to point to the exact words that prove the fact was changed.',
    'Play again: each new play can change a different fact, so the detective work changes too.',
    'Ask your child to show you the Map and Glint\'s nest in the Case Book, and to tell you one true fact they won back.',
  ],
  simplifies: [
    'The townspeople and visitors are made up. Real people, like Carter G. Woodson and Langston Hughes, appear only through what they really made.',
    'The letter, poster, calendar and flyer are remade for the game, based on what the Association and the library really sent out and put up. Their exact wording is not a copy of a real document.',
    'Glint, the rift magpie, is made up for the game. In real life, mistakes in history usually come from rumors and mix-ups, which is why checking sources matters.',
    'The rumor note and the swapped lines are made up to practice checking sources. Nothing in them is a real 1926 rumor.',
  ],
  sources: [
    { name: 'NMAAHC: Celebrating Black History Month', url: 'https://nmaahc.si.edu/blog-post/celebrating-black-history-month' },
    { name: 'ASALH: The Origins of Black History Month', url: 'https://asalh.org/about-us/origins-of-black-history-month/' },
    { name: 'Marshall University: Negro History Week timeline', url: 'https://www.marshall.edu/centennial/files/2024/04/Negro-History-Week-timeline-1a.pdf' },
    { name: 'History.com: The Man Behind Black History Month', url: 'https://www.history.com/articles/the-man-behind-black-history-month' },
    { name: 'UChicago News: A century of Black History Month', url: 'https://news.uchicago.edu/story/century-black-history-month' },
    { name: 'NYPL: The Schomburg Center celebrates 90 years', url: 'https://www.nypl.org/press/press-release/schomburg-center-research-black-culture-celebrates-90-years-preserving-african' },
    { name: 'NYPL: Arturo A. Schomburg, his life and legacy', url: 'https://www.nypl.org/blog/2020/10/05/arturo-schomburg-his-life-and-legacy' },
    { name: 'Poets.org: Contemporary criticism of The Weary Blues', url: 'https://poets.org/text/contemporary-criticism-weary-blues' },
    { name: 'African American Poetry: A Digital Anthology, The Weary Blues (1926)', url: 'https://scalar.lehigh.edu/african-american-poetry-a-digital-anthology/the-weary-blues-by-langston-hughes-1926' },
  ],
  credits: ['Made for Learning Adventures. Characters, street, models and music made for the game, in code.', CAST_LINES.credits],
};
