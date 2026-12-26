import type { CaseDef } from './case';

/**
 * Case 1, the Harlem test slice: Lenox Avenue near 135th Street, Monday,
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
    { id: 'pearl', name: 'Miss Pearl Avery', role: 'Visitor for the week', visitor: true, facts: ['feb', 'hughes'], coatWord: 'green' },
    { id: 'silas', name: 'Mr. Silas Pell', role: 'Visitor for the week', visitor: true, facts: ['douglass', 'library'], coatWord: 'gray' },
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
        'Dr. Carter G. Woodson and our Association have planned the first Negro History Week, for February 1926.',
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
    },
    {
      id: 'calendar',
      name: 'Barbershop calendar',
      place: "Mr. Whitfield's barbershop window",
      madeBy: 'A printed calendar, with notes by Mr. Whitfield',
      when: '1926',
      how: 'The dates are printed. Mr. Whitfield wrote his notes after reading the poster at the School Hall.',
      lines: ['FEBRUARY 1926', 'Friday the 12th: Lincoln\'s Birthday (printed)', 'Sunday the 14th: Douglass Day (Mr. Whitfield\'s note)', 'Sunday the 7th to Saturday the 13th: History Week! (Mr. Whitfield\'s note)'],
    },
    {
      id: 'flyer',
      name: 'Library flyer',
      place: '135th Street library window',
      madeBy: 'The New York Public Library, 135th Street Branch',
      when: 'May 1925',
      how: 'The library made it to announce the opening of its new division.',
      lines: ['The New York Public Library', '135th Street Branch', 'Grand opening:', 'The Division of Negro Literature, History and Prints', 'May 1925'],
    },
    {
      id: 'book',
      name: 'The Weary Blues',
      place: 'Bookshop window',
      madeBy: 'The publisher, Alfred A. Knopf',
      when: '1926',
      how: 'This is the title page of the book itself.',
      lines: ['THE WEARY BLUES', 'by Langston Hughes', 'New York', 'Alfred A. Knopf', '1926'],
    },
  ],
  changes: ['feb-x', 'hughes-x', 'douglass-x', 'library-x'],
};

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
};

/** Mr. Whitfield's sighting: who he saw near the School Hall board. A clue, never proof. */
export const sighting = (coat: string) => `This morning I saw a visitor in a ${coat} coat looking very hard at the papers on the School Hall board. Funny thing, a magpie flew off right after.`;

/** Words for the rest of the game. */
export const WORDS = {
  title: 'Time Thief Mystery',
  subtitle: 'Case 1: Harlem, February 1926',
  intro: [
    'Someone is changing history! Step through a rift with Tobi, Imani and Kenji to a snowy street in Harlem in 1926.',
    'Talk to people, save the facts they tell you, and check them against what is written down. One fact has been changed. Can you find it, and prove it?',
    'This is a test slice: one block of the street and one case.',
  ],
  date: 'Harlem, New York · Monday, February 8, 1926',
  campus: [
    { who: 'spark', text: "Logged. The Black History Month board in the hall changed again. Probably nothing." },
    { who: 'imani', text: 'Wait. Look first. There is a black and white feather under the board.' },
    { who: 'kenji', text: 'Shh. Do you hear that? It sounds like a bird... and a clock.' },
    { who: 'spark', text: 'Definitely something. The Rift Gate reads: Harlem, New York. Monday, February 8, 1926.' },
    { who: 'tobi', text: 'Coats on over the Rift Suits, everybody. It is February. It will be snowing.' },
  ],
  arrive: [
    { who: 'spark', text: 'We made it. This week is the very first Negro History Week. In 1926 it was called that. Today we call it Black History Month, and it lasts the whole month.' },
    { who: 'spark', text: 'Someone here is not who they seem. I think a rift magpie came through and changed a fact.' },
    { who: 'tobi', text: "Don't guess. Read the clues. Let's talk to people and save what they tell us." },
    { who: 'imani', text: 'And we check every fact against something written down. My lens can tell us if they match.' },
  ],
  hint: {
    talk: 'Talk to the people on the street. Tap Save when someone tells you a fact.',
    read: 'Look for things that are written down: a letter, a poster, a calendar, a flyer, a book. Walk up to one and read it.',
    check: 'Open the Case Book and check a fact with the Truth Lens. Green means a source backs it up. Gray means the source does not say.',
    more: 'Keep checking. Try each fact against the sources that talk about the same thing, like dates or a book.',
    red: 'A red result means a fact does not match a written source. Ring the bell to call the Town Huddle.',
    people: (name: string) => `You have not talked to ${name} yet.`,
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
    questions: ['Why is it smart to check a fact against something written down?', 'Who made the letter on the School Hall board, and how did they know what it said?'],
  },
};
