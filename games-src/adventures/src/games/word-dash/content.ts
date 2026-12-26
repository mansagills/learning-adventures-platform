/**
 * The words of Word Dash: the cast, what they say, and the gate questions.
 *
 * Wording rule (the owner, 2026-10-10): short sentences, facts first, then
 * one plain question, in words that match what is on screen, with no game
 * jargon. Every gate has a "why" line for a wrong door: one or two short
 * sentences that teach the rule, not just the answer.
 *
 * All names are drafts (the owner kept them, 2026-12-26).
 */

export const CAST = {
  rosa: { name: 'Coach Rosa Ibarra', role: 'The host. She runs the Word Dash show at Bounce Bay.' },
  echo: { name: 'Echo', role: 'A parrot who reads every sign out loud.' },
  zip: { name: 'Zip', role: 'A fast runner who guesses at the gates.' },
} as const;

/** The gate types in the test course. More come with the full game. */
export type GateKind = 'spelling' | 'endmark' | 'fill';

/** 1 fits grade 2, 2 fits grade 3, 3 fits grades 4 and 5. */
export type Level = 1 | 2 | 3;

export interface GateItem {
  id: string;
  kind: GateKind;
  level: Level;
  /** What the sign shows. */
  sign: string;
  /** What Echo reads out loud (can say more than the sign). */
  say: string;
  /** The right answer first, then wrong answers, most tempting first. */
  options: [string, string, string, string];
  /** Said when a runner picks a wrong door. */
  why: string;
}

/** How many doors a gate has at each level. */
export const DOORS: Record<Level, number> = { 1: 2, 2: 3, 3: 4 };

export const GATE_TITLE: Record<GateKind, string> = {
  spelling: 'Spelling door',
  endmark: 'End mark door',
  fill: 'Fill the gap',
};

/** The small line above the sign, saying what to look for. */
export const GATE_ASK: Record<GateKind, string> = {
  spelling: 'Which spelling is right?',
  endmark: 'Which mark ends this sentence?',
  fill: 'Which word fits the gap?',
};

/** End marks show big on the door, with their name under them. */
export const MARK_NAMES: Record<string, string> = { '.': 'period', '?': 'question mark', '!': 'exclamation point', ',': 'comma' };

const sp = (word: string, level: Level, sentence: string, wrong: [string, string, string], why: string): GateItem => ({
  id: `sp-${word.toLowerCase()}`,
  kind: 'spelling',
  level,
  // The sign shows the sentence with the word left out, so a child who can't
  // hear Echo still knows which word it is.
  sign: sentence.replace(new RegExp(`\\b${word}\\b`, 'i'), '____'),
  say: `Spell the word ${word}. ${sentence}`,
  options: [word, ...wrong],
  why,
});

const em = (id: string, level: Level, sentence: string, right: '.' | '?' | '!', why: string): GateItem => {
  const others = (['.', '?', '!', ','] as const).filter((m) => m !== right);
  // A comma never ends a sentence, so it is the last (least tempting) wrong door.
  const wrong = [...others.filter((m) => m !== ','), ','] as [string, string, string];
  return { id: `em-${id}`, kind: 'endmark', level, sign: `${sentence} __`, say: `${sentence}. Which mark goes at the end?`, options: [right, ...wrong], why };
};

const fl = (id: string, level: Level, sentence: string, options: [string, string, string, string], why: string): GateItem => ({
  id: `fl-${id}`,
  kind: 'fill',
  level,
  sign: sentence,
  say: `${sentence.replace('___', 'blank')} Which word fits?`,
  options,
  why,
});

export const GATE_ITEMS: GateItem[] = [
  // ── Spelling, level 1 ──
  sp('because', 1, 'I smiled because I won.', ['becuase', 'becaus', 'beacuse'], 'Because ends with the word cause. Be, cause.'),
  sp('friend', 1, 'My friend lives next door.', ['freind', 'frend', 'frien'], 'Friend has an i before the e. Fri, end. A friend is there to the end.'),
  sp('said', 1, 'Mom said yes.', ['sed', 'siad', 'sayd'], 'Said sounds like sed, but it is spelled s, a, i, d.'),
  sp('they', 1, 'They are on my team.', ['thay', 'thei', 'tey'], 'They ends with e, y, like hey.'),
  sp('school', 1, 'We walk to school.', ['skool', 'scool', 'shool'], 'School starts with s, c, h. The h is quiet.'),
  sp('were', 1, 'We were late.', ['wer', 'whir', 'wure'], 'Were has an e at the end. W, e, r, e.'),
  sp('again', 1, 'Can we play again?', ['agen', 'agian', 'agin'], 'Again ends with the word gain. A, gain.'),
  sp('there', 1, 'Put it over there.', ['thare', 'ther', 'thear'], 'There has the word here inside it. T, here. Both tell a place.'),
  // ── Spelling, level 2 ──
  sp('different', 2, 'My bike is a different color.', ['diffrent', 'diferent', 'differant'], 'Different has three parts: dif, fer, ent. Say each part to hear the middle e.'),
  sp('believe', 2, 'I believe you.', ['beleive', 'belive', 'beleave'], 'Believe has a lie in it. Be, lie, ve.'),
  sp('favorite', 2, 'Blue is my favorite color.', ['favorit', 'faverite', 'favrite'], 'Favorite starts with favor. Favor, ite.'),
  sp('beautiful', 2, 'What a beautiful day.', ['beutiful', 'beautifull', 'butiful'], 'Beautiful starts with beau. The ending ful has one l.'),
  sp('probably', 2, 'It will probably rain.', ['probly', 'probibly', 'probablly'], 'Probably comes from probable. Probab, ly.'),
  sp('surprise', 2, 'The party was a surprise.', ['suprise', 'surprize', 'serprise'], 'Surprise has an r in the first part. Sur, prise.'),
  // ── Spelling, level 3 ──
  sp('separate', 3, 'Keep the colors separate.', ['seperate', 'separete', 'saperate'], 'There is a rat in separate. Sep, a, rate.'),
  sp('necessary', 3, 'Is a coat necessary today?', ['neccessary', 'necesary', 'nesessary'], 'Necessary has one c and two s. One collar, two sleeves.'),
  sp('definitely', 3, 'I will definitely come.', ['definately', 'definitly', 'defenitely'], 'Definitely has finite inside it. De, finite, ly.'),
  sp('rhythm', 3, 'Clap to the rhythm.', ['rythm', 'rhythem', 'rhthym'], 'Rhythm has two h letters: r, h, y, t, h, m.'),
  sp('environment', 3, 'We take care of our environment.', ['enviroment', 'envirnment', 'environmint'], 'Environment has iron inside it. Env, iron, ment.'),
  sp('February', 3, 'My birthday is in February.', ['Febuary', 'Februrary', 'Feburary'], 'February has an r after the b. Feb, ru, ary.'),

  // ── End marks, level 1 ──
  em('hat', 1, 'Where is my hat', '?', 'It asks something, so it ends with a question mark.'),
  em('lunch', 1, 'We ate lunch at noon', '.', 'It tells something, so it ends with a period.'),
  em('watch', 1, 'Watch out', '!', 'It shows strong feeling. Strong feeling ends with an exclamation point.'),
  em('help', 1, 'Can you help me', '?', 'It asks for help, so it ends with a question mark.'),
  em('cat', 1, 'The cat is asleep', '.', 'It tells something, so it ends with a period.'),
  em('wow', 1, 'Wow, that is huge', '!', 'Wow shows big surprise. Big feelings end with an exclamation point.'),
  em('pizza', 1, 'Do you like pizza', '?', 'It asks something, so it ends with a question mark.'),
  em('brothers', 1, 'I have two brothers', '.', 'It tells something, so it ends with a period.'),
  // ── End marks, level 2 ──
  em('wonder', 2, 'I wonder where my hat is', '.', 'It tells what you wonder. It does not ask, so it ends with a period.'),
  em('ask', 2, 'Ask Maya if she can come', '.', 'It tells someone what to do. A calm command ends with a period.'),
  em('great', 2, 'What a great day', '!', 'It shows strong feeling, so it ends with an exclamation point.'),
  em('time', 2, 'What time does the show start', '?', 'It asks something, so it ends with a question mark.'),
  em('fire', 2, 'Help, the pan is on fire', '!', 'It is a shout for help. Strong feeling ends with an exclamation point.'),
  em('knows', 2, 'Nobody knows who won yet', '.', 'It tells something, so it ends with a period.'),
  // ── End marks, level 3 ──
  em('please', 3, 'Please close the door', '.', 'It is a polite command. A calm command ends with a period.'),
  em('if', 3, 'She asked me if I was ready', '.', 'It tells what she asked. It is not the question itself, so it ends with a period.'),
  em('would', 3, 'Would you pass the salt', '?', 'It asks someone to do something. It is still a question, so it ends with a question mark.'),
  em('never', 3, 'I have never been so happy', '!', 'It shows very strong feeling, so it ends with an exclamation point.'),
  em('how', 3, 'Tell me how the bridge stays up', '.', 'It starts with tell me, so it tells someone what to do. It ends with a period.'),
  em('dare', 3, 'Do not touch that wire', '!', 'It is a strong warning. A strong warning ends with an exclamation point.'),

  // ── Fill the gap, level 1 ──
  fl('their', 1, '___ dog is barking.', ['Their', 'There', "They're", 'Thier'], 'Their means it belongs to them. The dog belongs to them.'),
  fl('two', 1, 'I have ___ apples.', ['two', 'too', 'to', 'tow'], 'Two is the number 2.'),
  fl('there', 1, 'Put the book over ___.', ['there', 'their', "they're", 'thier'], 'There tells a place. Over there.'),
  fl('theyre', 1, "___ going to the park.", ["They're", 'There', 'Their', 'Thier'], "They're is short for they are. They are going to the park."),
  fl('hear', 1, 'I can ___ the bell.', ['hear', 'here', 'heer', 'hair'], 'Hear has an ear in it. You hear with your ear.'),
  fl('blew', 1, 'The wind ___ hard.', ['blew', 'blue', 'blow', 'bleu'], 'Blew is what the wind did. Blue is a color.'),
  fl('to', 1, 'I want ___ come too.', ['to', 'too', 'two', 'tu'], 'To goes before a doing word: to come, to run.'),
  fl('too', 1, 'Can I come ___?', ['too', 'to', 'two', 'tu'], 'Too means also. It has an extra o.'),
  // ── Fill the gap, level 2 ──
  fl('its', 2, 'The dog wagged ___ tail.', ['its', "it's", "its'", 'it'], "Its means belongs to it. It's means it is. The tail belongs to the dog."),
  fl('itsis', 2, "___ a sunny day.", ["It's", 'Its', "Its'", 'It'], "It's is short for it is. It is a sunny day."),
  fl('whose', 2, '___ book is this?', ['Whose', "Who's", 'Whos', 'Who'], "Whose asks who it belongs to. Who's means who is."),
  fl('whos', 2, "___ coming to lunch?", ["Who's", 'Whose', 'Whos', 'Who'], "Who's is short for who is. Who is coming to lunch?"),
  fl('youre', 2, "___ my best friend.", ["You're", 'Your', 'Youre', 'Yore'], "You're is short for you are. You are my best friend."),
  fl('your', 2, 'Is this ___ coat?', ['your', "you're", 'youre', 'yore'], 'Your means it belongs to you. Your coat.'),
  // ── Fill the gap, level 3 ──
  fl('affect', 3, 'The rain will ___ the game.', ['affect', 'effect', 'afect', 'efect'], 'Affect is the doing word: to change something. Effect is the thing that happens.'),
  fl('effect', 3, 'The rain had a big ___ on the game.', ['effect', 'affect', 'efect', 'afect'], 'Effect is a thing: the result. A big effect.'),
  fl('passed', 3, 'I ___ the test!', ['passed', 'past', 'pased', 'passt'], 'Passed is what you did. Past is a time or a place, like past the store.'),
  fl('past', 3, 'We walked ___ the store.', ['past', 'passed', 'passt', 'pased'], 'Past tells where: beyond the store. Passed is a doing word.'),
  fl('than', 3, 'A whale is bigger ___ a shark.', ['than', 'then', 'thun', 'thane'], 'Than compares two things. Then tells when.'),
  fl('then', 3, 'We ate, and ___ we played.', ['then', 'than', 'thun', 'thane'], 'Then tells when something happens next. Than compares.'),
];

/** What Coach Rosa and Echo say during a race. */
export const LINES = {
  intro: 'Welcome to Word Dash at Bounce Bay! Run the course and read every gate.',
  introTwo: 'Only the right door opens. Read first, then run through it.',
  steps: [
    { title: 'Run', text: 'Bounce, jump and dodge your way down the course.' },
    { title: 'Read the sign', text: 'Echo reads each sign out loud before a gate.' },
    { title: 'Pick a door', text: 'Run through the door with the right answer.' },
    { title: 'Finish', text: 'Cross the finish line. Right doors give a speed boost.' },
  ],
  countdown: ['3', '2', '1', 'Go!'],
  right: ['Great read!', 'Right door!', 'Nice one!', 'You got it!', 'Zoom!'],
  wrong: 'Bounce! That door stays shut.',
  fell: 'Splash! Back on the dock.',
  bumped: 'Bonk!',
  zipWrong: 'Zip guessed and bounced off a door.',
  finishTop: 'What a run! You made the podium.',
  finishGood: 'Nice race! Every gate makes you faster next time.',
  allRight: 'Every door right the first time. That is real reading!',
  controlsKeys: 'Run: arrow keys or W A S D. Jump: Space. Dive: Shift. Pick a door: 1 to 4. Hear the sign: R. Pause: Escape.',
  controlsTouch: 'Run with the stick. Jump and Dive with the buttons. Tap a door on the sign to run to it.',
};

export const UI = {
  place: (n: number, of: number) => `${ordinal(n)} of ${of}`,
  gates: (right: number, of: number) => `${right} of ${of} gates`,
  hear: 'Hear it',
  pause: 'Paused',
  resume: 'Keep running',
  again: 'Race again',
  start: 'Start the race',
  review: 'The gates',
  firstTry: 'Right the first time',
  youPicked: 'You tried',
  stars: 'Stars',
  starTop: 'Finish in the top three',
  starGates: 'Every gate right the first time',
};

export function ordinal(n: number): string {
  const s = ['th', 'st', 'nd', 'rd'];
  const v = n % 100;
  return `${n}${s[(v - 20) % 10] ?? s[v] ?? s[0]}`;
}

/** The computer racers. `aim` is how often they read a gate right. */
export interface RacerSpec {
  id: string;
  name: string;
  suit: number;
  trim: number;
  crest: Crest;
  skin: number;
  /** Share of the top speed they run at. */
  pace: number;
  /** Chance of picking the right door first. */
  aim: number;
}

export type Crest = 'question' | 'exclaim' | 'a' | 'o' | 'comma' | 'z' | 't';

export const PLAYER_LOOK = { name: 'You', suit: 0x3f8cff, trim: 0xffd23f, crest: 'question' as Crest, skin: 0xa06b45 };

export const RACERS: RacerSpec[] = [
  { id: 'zip', name: 'Zip', suit: 0xff7a1a, trim: 0x1d2b53, crest: 'z', skin: 0xf0c9a8, pace: 1.0, aim: 0.4 },
  { id: 'mila', name: 'Mila', suit: 0xff5fa2, trim: 0xffffff, crest: 'exclaim', skin: 0x8a5a3a, pace: 0.93, aim: 0.8 },
  { id: 'theo', name: 'Theo', suit: 0x31c48d, trim: 0xfff1a8, crest: 'a', skin: 0xd9a47a, pace: 0.9, aim: 0.75 },
  { id: 'ana', name: 'Ana', suit: 0x9b6bff, trim: 0xffd23f, crest: 'o', skin: 0x6b4430, pace: 0.88, aim: 0.85 },
  { id: 'kai', name: 'Kai', suit: 0xffc21a, trim: 0x2f6fd6, crest: 'comma', skin: 0xc58c62, pace: 0.86, aim: 0.7 },
];
