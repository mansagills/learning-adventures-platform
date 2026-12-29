import type { CaseDef } from './case';
import { CAST_LINES } from './cast';

/**
 * Case 1, Harlem: Lenox Avenue near 135th Street, Monday,
 * February 8, 1926, the second day of the first Negro History Week.
 *
 * The townspeople and visitors are made up for the game. Real people
 * (Carter G. Woodson, Langston Hughes) appear only through what they really
 * made: the week, the Association's materials, the book. The letter, poster,
 * calendar and flyer are remade for the game, based on what the sources
 * below say existed. Facts checked against:
 * - NMAAHC and ASALH: Woodson started the week in February 1926, timed for
 *   Lincoln's (Feb 12) and Douglass's (Feb 14) birthdays, which communities
 *   already celebrated; the Association sent schools pictures, lessons,
 *   plays and posters of important dates and people.
 * - Marshall University's Negro History Week timeline: February 7 to 13, 1926.
 * - History.com: Douglass did not know his exact birthday; people marked it
 *   on February 14. A full month since 1976.
 * - UChicago News: Woodson started the Association in Chicago in 1915.
 * - NYPL (Arturo A. Schomburg: His Life and Legacy): Schomburg was born in
 *   Puerto Rico in 1874; the library bought his collection in 1926.
 * - NYPL: the Division of Negro Literature, History and Prints at the 135th
 *   Street branch opened in 1925 (a May 7, 1925 flyer announced it).
 * - Poets.org and the Lehigh anthology: The Weary Blues, Hughes's first book
 *   of poems, Knopf, 1926; the first copies came in mid-January 1926.
 */
export const HARLEM: CaseDef = {
  id: 'harlem-1926',
  people: [
    { id: 'banks', name: 'Mrs. Odessa Banks', role: 'Teacher', visitor: false, facts: ['woodson', 'week'], coatWord: 'plum' },
    { id: 'whitfield', name: 'Mr. Clarence Whitfield', role: 'Barber', visitor: false, facts: ['lincoln'], coatWord: 'white' },
    { id: 'ortiz', name: 'Mr. Felix Ortiz', role: 'Library helper', visitor: false, facts: ['place'], coatWord: 'brown' },
    { id: 'ruby', name: 'Ruby Holt', role: 'Sells newspapers', visitor: false, facts: ['papers'], coatWord: 'blue' },
    { id: 'pearl', name: 'Miss Pearl Avery', role: 'Visitor for the week', visitor: true, facts: ['feb', 'schomburg'], coatWord: 'green' },
    { id: 'silas', name: 'Mr. Silas Pell', role: 'Visitor for the week', visitor: true, facts: ['douglass', 'library'], coatWord: 'gray' },
    { id: 'tate', name: 'Mrs. June Tate', role: 'Visitor for the week', visitor: true, facts: ['chicago', 'hughes'], coatWord: 'red' },
  ],
  facts: [
    { id: 'woodson', text: 'Dr. Carter G. Woodson started Negro History Week.', checks: { letter: 'match' } },
    { id: 'week', text: 'This year Negro History Week runs from February 7 to 13.', checks: { poster: 'match', calendar: 'match' } },
    { id: 'lincoln', text: "Abraham Lincoln's birthday is February 12.", checks: { poster: 'match', calendar: 'match' } },
    { id: 'place', text: 'The Division of Negro Literature, History and Prints is right here, at the 135th Street library.', checks: { flyer: 'match' } },
    { id: 'feb', text: "Dr. Woodson picked February because Lincoln's and Douglass's birthdays are in it, and people already celebrate them.", checks: { letter: 'match' } },
    { id: 'hughes', text: 'Mr. Langston Hughes has a new book of poems out, The Weary Blues.', checks: { book: 'match' } },
    { id: 'douglass', text: 'Frederick Douglass never knew his exact birthday, so people mark it on February 14.', checks: { poster: 'match', calendar: 'match' } },
    { id: 'library', text: 'The library opened its Division of Negro Literature, History and Prints in 1925.', checks: { flyer: 'match' } },
    { id: 'papers', text: 'Negro History Week started yesterday, on Sunday, February 7.', checks: { poster: 'match', calendar: 'match' } },
    { id: 'chicago', text: 'Dr. Woodson started his Association in Chicago in 1915.', checks: { letter: 'match' } },
    { id: 'schomburg', text: 'Mr. Arturo Schomburg, the book collector, was born in Puerto Rico.', checks: {}, noSource: true },
    {
      id: 'feb-x',
      text: "Dr. Woodson picked February because it's the shortest month.",
      checks: { letter: 'mismatch' },
      replaces: 'feb',
      truth: 'Dr. Woodson picked February because it holds the birthdays of Abraham Lincoln and Frederick Douglass, which people already celebrated.',
      mistake: 'shortest-month',
    },
    {
      id: 'hughes-x',
      text: 'The new book of poems, The Weary Blues, is by Dr. Woodson.',
      checks: { book: 'mismatch' },
      replaces: 'hughes',
      truth: 'The Weary Blues is by Langston Hughes. It is his first book of poems, published in 1926.',
      mistake: 'wrong-author',
    },
    {
      id: 'douglass-x',
      text: "People mark Frederick Douglass's birthday on February 1.",
      checks: { poster: 'mismatch', calendar: 'mismatch' },
      replaces: 'douglass',
      truth: 'Frederick Douglass never knew his exact birthday. People marked it on February 14.',
      mistake: 'wrong-date',
    },
    {
      id: 'library-x',
      text: 'The library opened its Division of Negro Literature, History and Prints in 1915.',
      checks: { flyer: 'mismatch' },
      replaces: 'library',
      truth: 'The division opened in 1925. The year 1915 is when Dr. Woodson started his Association.',
      mistake: 'mixed-up-years',
    },
    {
      id: 'chicago-x',
      text: 'Dr. Woodson started his Association this year, just for this week.',
      checks: { letter: 'mismatch' },
      replaces: 'chicago',
      truth: 'Dr. Woodson started his Association in Chicago in 1915, eleven years before the first Negro History Week.',
      mistake: 'mixed-up-years',
    },
  ],
  sources: [
    {
      id: 'letter',
      name: 'Letter to teachers',
      place: 'School Hall notice board',
      madeBy: "Dr. Woodson's Association for the Study of Negro Life and History",
      when: 'Early 1926, before the week',
      how: 'The people who planned the week wrote it.',
      lines: [
        'To the teachers of our schools:',
        'Dr. Carter G. Woodson started our Association in Chicago in 1915.',
        'Now we have planned the first Negro History Week, for February 1926.',
        'We chose February because it holds the birthdays of Abraham Lincoln and Frederick Douglass, which our people already celebrate.',
        'We are sending pictures, lessons, plays and posters to help your class learn.',
      ],
    },
    {
      id: 'poster',
      name: 'Negro History Week poster',
      place: 'School Hall notice board',
      madeBy: 'The Association for the Study of Negro Life and History',
      when: 'February 1926',
      how: 'The planners printed the dates of the week and the important days in it.',
      lines: ['NEGRO HISTORY WEEK', 'February 7 to 13, 1926', 'Important days:', 'February 12: Abraham Lincoln was born, 1809.', 'February 14: the day people mark Frederick Douglass\'s birthday. He never knew the exact date.'],
      swap: { line: 1, fake: 'February 17 to 23, 1926' },
    },
    {
      id: 'calendar',
      name: 'Barbershop calendar',
      place: "Mr. Whitfield's barbershop window",
      madeBy: 'A printed calendar, with notes by Mr. Whitfield',
      when: '1926',
      how: 'The dates are printed. Mr. Whitfield wrote his notes after reading the poster at the School Hall.',
      lines: ['FEBRUARY 1926', 'Friday the 12th: Lincoln\'s Birthday (printed)', 'Sunday the 14th: Douglass Day (Mr. Whitfield\'s note)', 'Sunday the 7th to Saturday the 13th: History Week! (Mr. Whitfield\'s note)'],
      swap: { line: 1, fake: 'Friday the 12th: Glint\'s Birthday (printed?)' },
    },
    {
      id: 'flyer',
      name: 'Library flyer',
      place: '135th Street library window',
      madeBy: 'The New York Public Library, 135th Street Branch',
      when: 'May 1925',
      how: 'The library made it to announce the opening of its new division.',
      lines: ['The New York Public Library', '135th Street Branch', 'Grand opening:', 'The Division of Negro Literature, History and Prints', 'May 1925'],
      swap: { line: 3, fake: 'The Division of Shiny Things' },
    },
    {
      id: 'book',
      name: 'The Weary Blues',
      place: 'Bookshop window',
      madeBy: 'The publisher, Alfred A. Knopf',
      when: '1926',
      how: 'This is the title page of the book itself.',
      lines: ['THE WEARY BLUES', 'by Langston Hughes', 'New York', 'Alfred A. Knopf', '1926'],
      swap: { line: 1, fake: 'by a Very Clever Magpie' },
    },
    {
      id: 'rumor',
      name: 'Note on the barbershop wall',
      place: "Mr. Whitfield's barbershop wall",
      madeBy: 'Nobody knows. It is not signed.',
      when: 'Nobody knows. It has no date.',
      how: 'It does not say how the writer knew.',
      lines: [],
      rumor: true,
    },
  ],
  changes: ['feb-x', 'hughes-x', 'douglass-x', 'library-x', 'chicago-x'],
  levels: [
    {
      n: 1,
      name: 'Level 1: First clues',
      people: ['banks', 'whitfield', 'ruby', 'pearl', 'silas'],
      sources: ['letter', 'poster', 'calendar'],
      changes: ['feb-x', 'douglass-x'],
      glow: true,
      trap: false,
      swaps: false,
      repeaters: false,
    },
    {
      n: 2,
      name: 'Level 2: The whole street',
      people: ['banks', 'whitfield', 'ortiz', 'ruby', 'pearl', 'silas', 'tate'],
      sources: ['letter', 'poster', 'calendar', 'flyer', 'book'],
      changes: ['feb-x', 'hughes-x', 'douglass-x', 'library-x', 'chicago-x'],
      glow: false,
      trap: true,
      swaps: true,
      repeaters: false,
    },
    {
      n: 3,
      name: 'Level 3: The rumor',
      people: ['banks', 'whitfield', 'ortiz', 'ruby', 'pearl', 'silas', 'tate'],
      sources: ['letter', 'poster', 'calendar', 'flyer', 'book', 'rumor'],
      changes: ['feb-x', 'hughes-x', 'douglass-x', 'library-x', 'chicago-x'],
      glow: false,
      trap: true,
      swaps: true,
      repeaters: true,
    },
  ],
};

/** The words on the rumor note: Glint's changed fact, written as if everyone knows it. */
export const rumorLines = (changedText: string): string[] => ['EVERYBODY KNOWS:', changedText, '(Pass it on!)'];

/** What each person says before and around their facts. */
export const LINES: Record<string, { hello: string[]; after?: string[]; again: string }> = {
  banks: {
    hello: ["Good morning! You look like new faces. I'm Mrs. Banks. My class is putting on a program for Negro History Week."],
    after: ["The Association sent a letter and a poster. They're pinned up on the School Hall board, if you'd like to read them."],
    again: 'Have you read the letter and the poster on the School Hall board?',
  },
  whitfield: {
    hello: ["Come in out of the snow! Clarence Whitfield, barber. Everybody on this block comes through my shop sooner or later."],
    after: ['My calendar is in the window. I wrote the History Week days on it myself.'],
    again: 'Check my calendar in the window any time.',
  },
  ortiz: {
    hello: ["Hello there. I'm Felix Ortiz. I help out at the library, the big building with the arched windows."],
    after: ["Our flyer from the opening is still up in the library window."],
    again: 'The library flyer is in the window, right by the door.',
  },
  pearl: {
    hello: ["Oh, hello! I'm Pearl Avery. I came up from Baltimore just for History Week."],
    after: ['Isn\'t it a wonderful week?'],
    again: 'I do love a week full of history.',
  },
  silas: {
    hello: ["Afternoon. Silas Pell. I'm visiting from Chicago for the week."],
    after: ['I mean to see the library before my train.'],
    again: 'Fine day for history, snow or no snow.',
  },
  ruby: {
    hello: ["Papers! Get your papers! Oh, hi. I'm Ruby Holt. I sell papers on this corner every day after school."],
    after: ['Everybody stops here to read the news. I hear everything.'],
    again: 'Papers! Oh, it\'s you again. Need anything?',
  },
  tate: {
    hello: ["Good afternoon, dears. I'm Mrs. June Tate, up from Philadelphia for History Week."],
    after: ['I came for the bookshop. They say it has the newest poems.'],
    again: 'Stay warm out there, detectives.',
  },
};

/** What the other visitors say at level 3: they repeat the rumor, and say where they heard it. */
export const repeat = (changedText: string, coat: string) =>
  `Have you heard? Everybody is saying this: "${changedText}" A visitor in a ${coat} coat told me. And there is a note about it on the barbershop wall.`;

/**
 * Helper jobs: small favors for the people in town. Each one earns a tip
 * that points to a useful source. A job is: talk to the giver, pick up the
 * items, bring them to whoever gets them.
 */
export interface JobDef {
  id: string;
  giver: string;
  /** Who you bring the items to (the giver, if empty). */
  to?: string;
  /** Where the items lie on the street (ids of item spots). Empty: the giver hands it over. */
  items: string[];
  /** The item's name, for the HUD ("1 of 3 books"). */
  thing: string;
  ask: string;
  thanks: string;
  /** A tip that points to a useful source. */
  tip: string;
}

export const JOBS: JobDef[] = [
  {
    id: 'books',
    giver: 'ortiz',
    items: ['book-1', 'book-2', 'book-3'],
    thing: 'library books',
    ask: 'Oh dear. Three library books fell off my cart in the snow. Could you find them and bring them back to me?',
    thanks: 'All three! Thank you. Books are like sources: they need looking after.',
    tip: 'Here is a librarian tip: when you hear a year, check it against something printed at the time, like our flyer.',
  },
  {
    id: 'papers',
    giver: 'ruby',
    to: 'whitfield',
    items: [],
    thing: 'newspaper',
    ask: 'Mr. Whitfield forgot his newspaper again. Could you take it to the barbershop for me?',
    thanks: "My paper! Thank you, and thank Ruby. A barber can't go without the news.",
    tip: 'A barber tip, free of charge: I copied the History Week dates onto my calendar from the poster at the School Hall. When two papers agree, you can feel sure.',
  },
  {
    id: 'programs',
    giver: 'banks',
    to: 'banks',
    items: ['programs'],
    thing: 'class programs',
    ask: 'My class programs are at the newsstand, and I promised to stay by the School Hall. Could you bring them to me?',
    thanks: 'The programs! Now my class is ready. Thank you.',
    tip: "A teacher tip: when you read a paper, look at its tag. Ask who made it, and how they knew. A letter from the people who planned the week is a strong source.",
  },
];

/** Mr. Whitfield's sighting: who he saw near the School Hall board. A clue, never proof. */
export const sighting = (coat: string) => `This morning I saw a visitor in a ${coat} coat looking very hard at the papers on the School Hall board. Funny thing, a magpie flew off right after.`;

/** Words for the rest of the game. */
export const WORDS = {
  title: 'Time Thief Mystery',
  subtitle: 'Case 1: Harlem, February 1926',
  intro: [
    CAST_LINES.intro,
    'Talk to people, save the facts they tell you, and check them against what is written down. One fact has been changed. Can you find it, and prove it?',
  ],
  date: 'Harlem, New York · Monday, February 8, 1926',
  hint: {
    talk: 'Talk to the people on the street. Tap Save when someone tells you a fact.',
    read: 'Look for things that are written down: a letter, a poster, a calendar, a flyer, a book. Walk up to one and read it.',
    check: 'Open the Case Book and check a fact with the Truth Lens. Green means a source backs it up. Gray means the source does not say.',
    more: 'Keep checking. Try each fact against the sources that talk about the same thing, like dates or a book.',
    red: 'A red result means a fact does not match a written source. Ring the bell to call the Town Huddle.',
    people: (name: string) => `You have not talked to ${name} yet.`,
    glow: 'See a paper glowing? One of your saved facts can be checked there.',
    gray: 'Some facts have no source in town at all. A gray result only means a paper does not say. It does not mean the fact was changed.',
    rumor: 'Before you trust a paper, read its tag. Ask who made it and how they knew. A note nobody signed is not proof.',
    swap: 'A paper is shimmering. Glint changed one line on it. Read it and fix it with a saved fact that the paper should agree with.',
    job: (who: string) => `${who} could use a hand. Helping people in town can earn you a tip.`,
  },
  swap: {
    toast: 'A chime! Glint changed a paper somewhere on the street. Look for the shimmer.',
    lensBlocked: 'This paper is shimmering, so the Truth Lens cannot read it yet. Fix it first.',
    fixButton: 'Fix it with a saved fact',
    fixTitle: 'Which saved fact should this paper agree with?',
    fixed: 'Fixed! The paper is right again.',
    notFixed: 'That fact does not help fix this paper. Pick a fact this paper should agree with.',
    none: 'None of your saved facts matches this paper yet. Save more facts, then come back.',
    marker: 'This line shimmers. Glint changed it.',
  },
  jobs: {
    take: 'I can help',
    later: 'Maybe later',
    got: (thing: string) => `You picked up the ${thing}.`,
    progress: (n: number, of: number, thing: string) => `${n} of ${of} ${thing}`,
    carry: (thing: string, who: string) => `Bring the ${thing} to ${who}`,
    done: 'Job done!',
  },
  levels: {
    title: 'Pick a level',
    locked: 'Solve the level before to open this one.',
    blurbs: [
      'Five people and three papers. Papers glow when you can check a fact there.',
      'All seven people and five papers. Some facts have no paper at all, and Glint swaps lines on papers.',
      'Everything in level 2, plus a rumor: a note nobody signed, and visitors who repeat what they heard.',
    ],
    solvedWith: (stars: number) => `Solved with ${stars} of 3 stars`,
  },
  nest: {
    title: "Glint's nest",
    intro: 'Every true fact you win back from Glint goes here.',
    empty: 'Nothing yet. Solve a case to win back a true fact.',
  },
  lens: {
    match: 'Matches',
    mismatch: 'Does not match',
    silent: "This source doesn't say",
    matchText: 'The source says the same thing. This fact is backed up.',
    mismatchText: 'The source says something different. Someone changed this fact!',
    silentText: 'This source does not talk about this fact. Try another source.',
  },
  huddle: {
    open: 'Everyone gathers at the School Hall. Make your case.',
    stepFact: 'Which fact was changed?',
    stepSource: 'Which source proves it?',
    stepPerson: 'Who said it?',
    factTrue: (name: string, src?: string) => (src ? `${name} says kindly: "That one is true. It matches the ${src}."` : `${name} says kindly: "That one is true, I promise."`),
    sourceAgrees: 'That source backs the fact up, so it cannot prove it was changed.',
    sourceSilent: "That source doesn't say anything about this fact. Pick a source that says something different.",
    sourceUnsigned: 'That note is not signed, and nobody knows how the writer knew. A rumor is not proof. Pick a paper made by someone who knew.',
    sourceSwapped: 'Glint changed a line on that paper, so it cannot prove anything right now. Fix it first, or pick another paper.',
    noSource: 'No paper in town talks about that fact, so nothing proves it was changed. A gray result is not a red one.',
    wrongPerson: (name: string) => `${name} looks surprised. "I never said that!" Check the fact card: it says who told you.`,
  },
  glint: [
    'Squawk! You found me!',
    'That fact was so shiny... I liked it better. But it was not true, was it?',
    'Here. I will trade you. You give me a gold star, and I give back the true fact.',
  ],
  end: {
    title: 'Case closed!',
    trueStory: [
      'Carter G. Woodson was a historian. In 1915 he started the Association for the Study of Negro Life and History in Chicago.',
      'In February 1926 the Association held the first Negro History Week, from February 7 to 13. It sent schools pictures, lessons, plays and posters.',
      "Dr. Woodson picked February because people already celebrated Abraham Lincoln's birthday (February 12) and Frederick Douglass's (February 14) that month.",
      'In 1976 the week grew into Black History Month.',
    ],
    questions: [
      'Why is it smart to check a fact against something written down?',
      'Who made the letter on the School Hall board, and how did they know what it said?',
      'If lots of people say something, does that make it true? How could you find out?',
    ],
  },
};

/**
 * The true-story pages at the end of a case, like the last pages of the
 * books. Short sentences, facts first. Sources: UChicago News and ASALH
 * (the Association, Chicago, 1915; the materials sent to schools), Marshall
 * University (the dates of the first week), ASALH and History.com (why
 * February; Douglass's birthday; the 1976 change), NMAAHC, NYPL (the
 * division, 1925; Schomburg, born in Puerto Rico in 1874, whose collection
 * the library added in 1926), Poets.org (The Weary Blues, 1926).
 */
export const TRUE_STORY: Array<{ title: string; lines: string[] }> = [
  {
    title: 'Dr. Carter G. Woodson',
    lines: [
      'Carter G. Woodson was a historian. He wanted every child to learn the history of Black Americans.',
      'In 1915, in Chicago, he started the Association for the Study of Negro Life and History.',
    ],
  },
  {
    title: 'The first Negro History Week',
    lines: [
      'The Association held the first Negro History Week in February 1926, from February 7 to 13.',
      'It sent schools pictures, lessons, plays and posters, so teachers like Mrs. Banks could teach the week.',
    ],
  },
  {
    title: 'Why February?',
    lines: [
      "Dr. Woodson picked February because two birthdays were already celebrated in it: Abraham Lincoln's on February 12 and Frederick Douglass's on February 14.",
      'Douglass was born enslaved and never knew his exact birthday. He celebrated it on February 14.',
      'It was not picked because February is the shortest month. That is a mix-up many people still make.',
    ],
  },
  {
    title: 'Harlem in 1926',
    lines: [
      'In 1925 the 135th Street library in Harlem opened its Division of Negro Literature, History and Prints.',
      'In 1926 the library added the great book collection of Arturo Schomburg, who was born in Puerto Rico in 1874.',
      "That same year Langston Hughes's first book of poems, The Weary Blues, came out.",
    ],
  },
  {
    title: 'From a week to a month',
    lines: [
      'People kept the week going every February. In 1976 it grew into Black History Month.',
      'In 1926 people called it Negro History Week. Today we say Black History Month.',
    ],
  },
  {
    title: 'How a history detective works',
    lines: [
      'Ask who made a source, when, and how they knew.',
      'Check a fact against more than one source.',
      'If lots of people say something, check it anyway. A rumor is not proof.',
    ],
  },
];
