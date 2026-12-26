import type { GrownupsContent } from '../../kit/ui/grownups';

/** The For grown-ups page: what the case teaches, the standards, talking points and sources. */
export const GROWNUPS: GrownupsContent = {
  game: 'Time Thief Mystery',
  grades: '3 to 5',
  summary:
    'A History detective game. Children walk a snowy Harlem street in February 1926, the month of the first Negro History Week, talk with the people there and check what they hear against written sources. One fact has been changed by Glint, a mischievous rift magpie. Children find it, prove it with a source, and say who told them. Nobody is ever called a liar: they challenge a fact, not a person. This is a test slice of the first case.',
  teaches: [
    { title: 'Back a claim with evidence', text: 'The Town Huddle asks for three things: the changed fact, the source that proves it, and who said it. A hunch is not enough.' },
    { title: 'Ask who made a source', text: 'Every source has a tag: who made it, when, and how they knew.' },
    { title: 'Know what a source cannot tell you', text: 'The Truth Lens has three results: matches, does not match, and "this source doesn\'t say". A calendar can prove a birthday but says nothing about who wrote a book.' },
    { title: 'Check more than one source', text: 'The third star goes to children who check the changed fact against two different sources.' },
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
  ],
  help: [
    'Read the sources aloud together and ask: who made this, and when?',
    'Before the Town Huddle, ask your child to point to the exact words that prove the fact was changed.',
    'Play again: each new play can change a different fact, so the detective work changes too.',
  ],
  simplifies: [
    'The townspeople and visitors are made up. Real people, like Carter G. Woodson and Langston Hughes, appear only through what they really made.',
    'The letter, poster, calendar and flyer are remade for the game, based on what the Association and the library really sent out and put up. Their exact wording is not a copy of a real document.',
    'Glint, the rift magpie, comes from the Learning Adventures Rift Crew stories. In real life, mistakes in history usually come from rumors and mix-ups, which is why checking sources matters.',
  ],
  sources: [
    { name: 'NMAAHC: Celebrating Black History Month', url: 'https://nmaahc.si.edu/blog-post/celebrating-black-history-month' },
    { name: 'ASALH: The Origins of Black History Month', url: 'https://asalh.org/about-us/origins-of-black-history-month/' },
    { name: 'Marshall University: Negro History Week timeline', url: 'https://www.marshall.edu/centennial/files/2024/04/Negro-History-Week-timeline-1a.pdf' },
    { name: 'History.com: The Man Behind Black History Month', url: 'https://www.history.com/articles/the-man-behind-black-history-month' },
    { name: 'UChicago News: A century of Black History Month', url: 'https://news.uchicago.edu/story/century-black-history-month' },
    { name: 'NYPL: The Schomburg Center celebrates 90 years', url: 'https://www.nypl.org/press/press-release/schomburg-center-research-black-culture-celebrates-90-years-preserving-african' },
    { name: 'Poets.org: Contemporary criticism of The Weary Blues', url: 'https://poets.org/text/contemporary-criticism-weary-blues' },
    { name: 'African American Poetry: A Digital Anthology, The Weary Blues (1926)', url: 'https://scalar.lehigh.edu/african-american-poetry-a-digital-anthology/the-weary-blues-by-langston-hughes-1926' },
  ],
  credits: ['Made for Learning Adventures. Characters, street, models and music made for the game, in code. Tobi, Imani, Kenji and S.P.A.R.K. are from the Rift Crew stories.'],
};
