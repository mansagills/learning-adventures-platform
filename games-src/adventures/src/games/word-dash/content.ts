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

/** The gate types. Punctuation Peak and Capital Castle (half 2) add more. */
export type GateKind = 'spelling' | 'endmark' | 'fill' | 'meaning' | 'wordtype';

export const GATE_KINDS: GateKind[] = ['spelling', 'endmark', 'fill', 'meaning', 'wordtype'];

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
  meaning: 'Meaning door',
  wordtype: 'Word type door',
};

/** The small line above the sign, saying what to look for. */
export const GATE_ASK: Record<GateKind, string> = {
  spelling: 'Which spelling is right?',
  endmark: 'Which mark ends this sentence?',
  fill: 'Which word fits the gap?',
  meaning: 'Which word means this?',
  wordtype: 'What kind of word is the lit-up word?',
};

/** The name of each gate type's skill, for the grown-ups page. */
export const SKILL_NAMES: Record<GateKind, string> = {
  spelling: 'Spelling',
  endmark: 'End marks',
  fill: 'Homophones and word forms',
  meaning: 'Word meaning',
  wordtype: 'Word types (noun, verb, adjective, adverb)',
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

const mn = (word: string, level: Level, meaning: string, wrong: [string, string, string], why: string): GateItem => ({
  id: `mn-${word}`,
  kind: 'meaning',
  level,
  sign: `Means: ${meaning}`,
  say: `Which word means ${meaning}?`,
  options: [word, ...wrong],
  why,
});

type WordType = 'noun' | 'verb' | 'adjective' | 'adverb';
/** The wrong doors for each right answer, most tempting first. */
const TYPE_ORDER: Record<WordType, [WordType, WordType, WordType]> = {
  noun: ['verb', 'adjective', 'adverb'],
  verb: ['noun', 'adjective', 'adverb'],
  adjective: ['noun', 'verb', 'adverb'],
  adverb: ['adjective', 'verb', 'noun'],
};

/** A word type door: the sign shows the sentence with the word in *stars*, drawn lit up. */
const wt = (id: string, level: Level, sentence: string, right: WordType, why: string): GateItem => {
  const word = /\*(.+?)\*/.exec(sentence)?.[1] ?? '';
  return {
    id: `wt-${id}`,
    kind: 'wordtype',
    level,
    sign: sentence,
    say: `${sentence.replace(/\*/g, '')} What kind of word is ${word}?`,
    options: [right, ...TYPE_ORDER[right]],
    why,
  };
};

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
  sp('people', 1, 'Many people came to the show.', ['peple', 'poeple', 'peeple'], 'People has a quiet o after the e. Pe, o, ple.'),
  sp('could', 1, 'I could see the boat.', ['cood', 'culd', 'coud'], 'Could has a quiet l, like would and should.'),
  sp('where', 1, 'Where is the park?', ['were', 'wear', 'whare'], 'Where asks about a place. It has here inside it, like there.'),
  // ── Spelling, level 2 ──
  sp('different', 2, 'My bike is a different color.', ['diffrent', 'diferent', 'differant'], 'Different has three parts: dif, fer, ent. Say each part to hear the middle e.'),
  sp('believe', 2, 'I believe you.', ['beleive', 'belive', 'beleave'], 'Believe has a lie in it. Be, lie, ve.'),
  sp('favorite', 2, 'Blue is my favorite color.', ['favorit', 'faverite', 'favrite'], 'Favorite starts with favor. Favor, ite.'),
  sp('beautiful', 2, 'What a beautiful day.', ['beutiful', 'beautifull', 'butiful'], 'Beautiful starts with beau. The ending ful has one l.'),
  sp('probably', 2, 'It will probably rain.', ['probly', 'probibly', 'probablly'], 'Probably comes from probable. Probab, ly.'),
  sp('library', 2, 'We got books at the library.', ['libary', 'liberry', 'librery'], 'Library has two r letters. Li, brar, y.'),
  sp('tomorrow', 2, 'See you tomorrow.', ['tommorow', 'tomorow', 'tommorrow'], 'Tomorrow has one m and two r letters. To, mor, row.'),
  sp('calendar', 2, 'Mark the day on the calendar.', ['calender', 'calandar', 'calindar'], 'Calendar ends with dar. Cal, en, dar.'),
  sp('surprise', 2, 'The party was a surprise.', ['suprise', 'surprize', 'serprise'], 'Surprise has an r in the first part. Sur, prise.'),
  // ── Spelling, level 3 ──
  sp('separate', 3, 'Keep the colors separate.', ['seperate', 'separete', 'saperate'], 'There is a rat in separate. Sep, a, rate.'),
  sp('necessary', 3, 'Is a coat necessary today?', ['neccessary', 'necesary', 'nesessary'], 'Necessary has one c and two s. One collar, two sleeves.'),
  sp('definitely', 3, 'I will definitely come.', ['definately', 'definitly', 'defenitely'], 'Definitely has finite inside it. De, finite, ly.'),
  sp('rhythm', 3, 'Clap to the rhythm.', ['rythm', 'rhythem', 'rhthym'], 'Rhythm has two h letters: r, h, y, t, h, m.'),
  sp('environment', 3, 'We take care of our environment.', ['enviroment', 'envirnment', 'environmint'], 'Environment has iron inside it. Env, iron, ment.'),
  sp('embarrass', 3, 'Please do not embarrass me.', ['embarass', 'embarras', 'imbarrass'], 'Embarrass has two r letters and two s letters.'),
  sp('mischievous', 3, 'The puppy was mischievous.', ['mischievious', 'mischevous', 'mischivous'], 'Mischievous has three parts: mis, chie, vous. There is no i before ous.'),
  sp('vacuum', 3, 'Please vacuum the rug.', ['vaccum', 'vacume', 'vacum'], 'Vacuum has one c and two u letters.'),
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
  fl('eight', 1, 'The spider has ___ legs.', ['eight', 'ate', 'eit', 'ait'], 'Eight is the number 8. Ate means had food.'),
  fl('see', 1, 'I can ___ the boat.', ['see', 'sea', 'si', 'cee'], 'See is what your eyes do. The sea is the ocean.'),
  fl('sun', 1, 'The ___ is hot today.', ['sun', 'son', 'sunn', 'sone'], 'The sun is the star in the sky. A son is a boy in a family.'),
  // ── Fill the gap, level 2 ──
  fl('its', 2, 'The dog wagged ___ tail.', ['its', "it's", "its'", 'it'], "Its means belongs to it. It's means it is. The tail belongs to the dog."),
  fl('itsis', 2, "___ a sunny day.", ["It's", 'Its', "Its'", 'It'], "It's is short for it is. It is a sunny day."),
  fl('whose', 2, '___ book is this?', ['Whose', "Who's", 'Whos', 'Who'], "Whose asks who it belongs to. Who's means who is."),
  fl('whos', 2, "___ coming to lunch?", ["Who's", 'Whose', 'Whos', 'Who'], "Who's is short for who is. Who is coming to lunch?"),
  fl('youre', 2, "___ my best friend.", ["You're", 'Your', 'Youre', 'Yore'], "You're is short for you are. You are my best friend."),
  fl('wear', 2, 'I will ___ my red coat.', ['wear', 'where', 'were', 'ware'], 'Wear is what you do with clothes. Where asks about a place.'),
  fl('knew', 2, 'I ___ the answer!', ['knew', 'new', 'gnew', 'noo'], 'Knew means you knew it already. It has a quiet k. New means just made.'),
  fl('your', 2, 'Is this ___ coat?', ['your', "you're", 'youre', 'yore'], 'Your means it belongs to you. Your coat.'),
  // ── Fill the gap, level 3 ──
  fl('affect', 3, 'The rain will ___ the game.', ['affect', 'effect', 'afect', 'efect'], 'Affect is the doing word: to change something. Effect is the thing that happens.'),
  fl('effect', 3, 'The rain had a big ___ on the game.', ['effect', 'affect', 'efect', 'afect'], 'Effect is a thing: the result. A big effect.'),
  fl('passed', 3, 'I ___ the test!', ['passed', 'past', 'pased', 'passt'], 'Passed is what you did. Past is a time or a place, like past the store.'),
  fl('past', 3, 'We walked ___ the store.', ['past', 'passed', 'passt', 'pased'], 'Past tells where: beyond the store. Passed is a doing word.'),
  fl('than', 3, 'A whale is bigger ___ a shark.', ['than', 'then', 'thun', 'thane'], 'Than compares two things. Then tells when.'),
  fl('then', 3, 'We ate, and ___ we played.', ['then', 'than', 'thun', 'thane'], 'Then tells when something happens next. Than compares.'),
  fl('weather', 3, 'The ___ is cold and windy.', ['weather', 'whether', 'wether', 'wheather'], 'Weather is rain, sun and wind. Whether means if.'),
  fl('whether', 3, 'I am not sure ___ to stay.', ['whether', 'weather', 'wether', 'wheather'], 'Whether means if. Weather is rain, sun and wind.'),
  fl('accept', 3, 'Please ___ this gift.', ['accept', 'except', 'acept', 'exept'], 'Accept means take or say yes to. Except means leaving out.'),

  // ── Meaning doors, level 1 ──
  mn('tiny', 1, 'very small', ['huge', 'loud', 'fast'], 'Tiny means very small. Huge is the opposite.'),
  mn('shout', 1, 'say something very loudly', ['whisper', 'sleep', 'smile'], 'To shout is to say something very loudly. To whisper is to say it very softly.'),
  mn('giggle', 1, 'a small, happy laugh', ['cry', 'yawn', 'sneeze'], 'A giggle is a small, happy laugh.'),
  mn('damp', 1, 'a little wet', ['dry', 'hot', 'dusty'], 'Damp means a little wet, like a towel after a bath.'),
  mn('begin', 1, 'to start', ['finish', 'stop', 'forget'], 'Begin means start. Finish is the opposite.'),
  mn('quiet', 1, 'making little or no sound', ['noisy', 'bright', 'heavy'], 'Quiet means making little or no sound. Noisy is the opposite.'),
  mn('chilly', 1, 'a little cold', ['warm', 'sunny', 'sticky'], 'Chilly means a little cold. You might want a jacket.'),
  mn('grin', 1, 'a big smile', ['frown', 'nod', 'wink'], 'A grin is a big smile. A frown is a sad face.'),
  // ── Meaning doors, level 2 ──
  mn('exhausted', 2, 'very tired', ['eager', 'gentle', 'curious'], 'Exhausted means very tired. Eager means you really want to do something.'),
  mn('enormous', 2, 'very, very big', ['narrow', 'ancient', 'fragile'], 'Enormous means very, very big, like a whale.'),
  mn('cautious', 2, 'careful to stay safe', ['careless', 'cheerful', 'clumsy'], 'Cautious means careful to stay safe. Careless is the opposite.'),
  mn('brave', 2, 'not afraid to do something hard', ['timid', 'lazy', 'rude'], 'Brave means you do something hard even when it is scary. Timid means shy and easily scared.'),
  mn('gather', 2, 'bring things together', ['scatter', 'repair', 'borrow'], 'Gather means bring things together. Scatter means spread them out.'),
  mn('swift', 2, 'very fast', ['sluggish', 'silent', 'steep'], 'Swift means very fast. Sluggish means very slow.'),
  mn('glance', 2, 'a quick look', ['stare', 'shout', 'sigh'], 'A glance is a quick look. A stare is a long look.'),
  mn('delicious', 2, 'tastes very good', ['disgusting', 'dangerous', 'distant'], 'Delicious means it tastes very good.'),
  // ── Meaning doors, level 3 ──
  mn('reluctant', 3, 'not wanting to do something', ['eager', 'generous', 'fortunate'], 'Reluctant means you do not want to do it. Eager is the opposite.'),
  mn('transparent', 3, 'clear enough to see through', ['opaque', 'fragile', 'flexible'], 'Transparent means you can see through it, like glass. Opaque means you cannot.'),
  mn('abundant', 3, 'more than enough', ['scarce', 'ancient', 'rapid'], 'Abundant means more than enough. Scarce means not enough.'),
  mn('persuade', 3, 'get someone to agree by giving reasons', ['prevent', 'predict', 'protect'], 'To persuade is to give good reasons until someone agrees.'),
  mn('fragile', 3, 'easy to break', ['sturdy', 'fierce', 'hollow'], 'Fragile means easy to break, like an egg. Sturdy means strong.'),
  mn('vanish', 3, 'disappear all of a sudden', ['appear', 'wander', 'gather'], 'Vanish means disappear all of a sudden. Appear is the opposite.'),
  mn('timid', 3, 'shy and easily scared', ['bold', 'curious', 'stubborn'], 'Timid means shy and easily scared. Bold is the opposite.'),
  mn('predict', 3, 'say what will happen before it happens', ['recall', 'describe', 'compare'], 'Predict means say what will happen next. Pre means before.'),

  // ── Word type doors, level 1 (noun or verb) ──
  wt('dog', 1, 'The *dog* ran home.', 'noun', 'Dog names an animal. A word that names a person, place, animal or thing is a noun.'),
  wt('fly', 1, 'Birds *fly* south.', 'verb', 'Fly is something birds do. A doing word is a verb.'),
  wt('jump', 1, 'We *jump* in puddles.', 'verb', 'Jump is something we do. A doing word is a verb.'),
  wt('hat', 1, 'My *hat* is red.', 'noun', 'Hat names a thing. A word that names a thing is a noun.'),
  wt('sings', 1, 'She *sings* every day.', 'verb', 'Sings is something she does. A doing word is a verb.'),
  wt('park', 1, 'The *park* is big.', 'noun', 'Park names a place. A word that names a place is a noun.'),
  wt('read', 1, 'I *read* a book.', 'verb', 'Read is something I do. A doing word is a verb.'),
  wt('ball', 1, 'The *ball* rolled away.', 'noun', 'Ball names a thing. A word that names a thing is a noun.'),
  // ── Word type doors, level 2 (noun, verb or adjective) ──
  wt('quick', 2, 'The *quick* fox ran.', 'adjective', 'Quick tells what the fox is like. A word that describes a noun is an adjective.'),
  wt('green', 2, 'A *green* frog hopped.', 'adjective', 'Green describes the frog. A describing word is an adjective.'),
  wt('laughed', 2, 'The children *laughed*.', 'verb', 'Laughed is something the children did. A doing word is a verb.'),
  wt('pizza', 2, 'We ate *pizza*.', 'noun', 'Pizza names a thing. A word that names a thing is a noun.'),
  wt('tall', 2, 'The *tall* tree swayed.', 'adjective', 'Tall describes the tree. A describing word is an adjective.'),
  wt('threw', 2, 'Rosa *threw* the ball.', 'verb', 'Threw is something Rosa did. A doing word is a verb.'),
  wt('library', 2, 'The *library* opens at nine.', 'noun', 'Library names a place. A word that names a place is a noun.'),
  wt('sunny', 2, 'It was a *sunny* day.', 'adjective', 'Sunny describes the day. A describing word is an adjective.'),
  // ── Word type doors, level 3 (adds adverb) ──
  wt('slowly', 3, 'The turtle moved *slowly*.', 'adverb', 'Slowly tells how the turtle moved. A word that tells how, when or where is an adverb. Many end in ly.'),
  wt('carefully', 3, 'She *carefully* lifted the box.', 'adverb', 'Carefully tells how she lifted it. A word that tells how is an adverb.'),
  wt('soon', 3, 'We will leave *soon*.', 'adverb', 'Soon tells when we will leave. A word that tells when is an adverb.'),
  wt('happiness', 3, 'The *happiness* in the room grew.', 'noun', 'Happiness names a feeling. Words for feelings and ideas are nouns too.'),
  wt('brave', 3, 'The *brave* firefighter helped.', 'adjective', 'Brave describes the firefighter. A describing word is an adjective.'),
  wt('cheered', 3, 'The crowd *cheered* loudly.', 'verb', 'Cheered is what the crowd did. A doing word is a verb.'),
  wt('quietly', 3, 'He spoke *quietly*.', 'adverb', 'Quietly tells how he spoke. A word that tells how is an adverb.'),
  wt('idea', 3, 'Her *idea* was clever.', 'noun', 'Idea names a thought. Words for thoughts and ideas are nouns.'),
  wt('noisy', 3, 'The *noisy* parrot squawked.', 'adjective', 'Noisy describes the parrot. A describing word is an adjective.'),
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
  practice: 'A practice lap! No racers, just the gates you missed. Take your time and read each one.',
  practiceDone: 'Practice done! Those words will feel easier next time.',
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
  practiceTitle: 'Practice lap',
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
  { id: 'june', name: 'June', suit: 0x22b8a8, trim: 0xff5fa2, crest: 't', skin: 0xf0c9a8, pace: 0.87, aim: 0.65 },
  { id: 'omar', name: 'Omar', suit: 0xe8453c, trim: 0xfff1a8, crest: 'o', skin: 0x8a5a3a, pace: 0.85, aim: 0.8 },
  { id: 'lin', name: 'Lin', suit: 0x223a70, trim: 0x9bd36a, crest: 'a', skin: 0xd9a47a, pace: 0.84, aim: 0.75 },
];

/** The three courses of half 1, in the order they open. Half 2 adds Punctuation Peak, Capital Castle and the Big Show. */
export type CourseId = 'splash-start' | 'page-turner' | 'homophone-hills';
export const COURSE_IDS: CourseId[] = ['splash-start', 'page-turner', 'homophone-hills'];

export const COURSE_WORDS: Record<CourseId, { title: string; focus: string; blurb: string; intro: string; zipLine: string }> = {
  'splash-start': {
    title: 'Splash Start',
    focus: 'Spelling and end marks',
    blurb: 'Sunny docks over the bay, a bounce pad over the water, a wobble bridge and rolling letter blocks.',
    intro: 'Splash Start is all about spelling. Look at every letter before you run through a door.',
    zipLine: 'I am fast. Who needs to read the signs?',
  },
  'page-turner': {
    title: 'Page Turner',
    focus: 'Word meaning and word types',
    blurb: 'A giant open book. Pages flip over in turn, and ink puddles slow you down.',
    intro: 'Page Turner is a giant book! The gates ask what words mean, and what kind of word each one is.',
    zipLine: 'Okay, okay. Maybe I will read the sign. Sometimes.',
  },
  'homophone-hills': {
    title: 'Homophone Hills',
    focus: 'Words that sound the same',
    blurb: 'Rolling green slopes, letter blocks tumbling down the hills, and two foam sweepers.',
    intro: 'Homophone Hills! Some words sound the same but mean different things, like there and their. Read the whole sentence first.',
    zipLine: 'I read every sign now. It really is faster!',
  },
};

/** How sure Zip is at the gates on each course: Zip learns to read as the courses go on. */
export const ZIP_AIM: Record<CourseId, number> = { 'splash-start': 0.4, 'page-turner': 0.55, 'homophone-hills': 0.72 };

/** Points by place in a show (nine runners), plus a bonus for every gate right the first time. */
export const PLACE_POINTS = [10, 8, 6, 5, 4, 3, 2, 1, 1];
export const GATE_BONUS = 2;

/** What Coach Rosa says around a show and on the hub. */
export const SHOW_LINES = {
  start: 'Welcome to the Word Dash show! Three races in a row: Splash Start, Page Turner and Homophone Hills. Points for every place, and 2 more for every gate you get right the first time.',
  between: (n: number) => `Race ${n} is done. Here are the points so far.`,
  winYou: 'You won the show! Careful reading wins races.',
  podiumYou: (place: number) => `You came ${ordinal(place)} in the show. What a run!`,
  finishYou: (place: number) => `You came ${ordinal(place)} in the show. Every gate you read makes you faster next time.`,
};

export const HUB_LINES = {
  opening: [
    'Hello, and welcome to Bounce Bay! I am Coach Rosa Ibarra, and this is the Word Dash show.',
    'You race across floating foam courses. At every gate, only the door with the right answer opens.',
    'Read the sign, then run through the right door. A right door gives you a speed boost!',
  ],
  gradeAsk: 'First, which grade are you in? It helps me pick the right words. The game will keep adjusting as you play.',
  echoHello: 'Squawk! I am Echo. I read every sign out loud. Press Hear it, or R, to hear one again.',
  zipHello: 'Hi! I am Zip, the fastest runner in the bay. Reading is slow. Running is fast!',
  firstRace: 'Start with Splash Start. When you finish it, the next course opens.',
  allOpen: 'Every course is open! Try a whole show: three races in a row for show points.',
  half: 'Punctuation Peak, Capital Castle and the Big Show are still being built. Come back soon!',
};

export const GRADE_CHOICES = ['Grade 2', 'Grade 3', 'Grade 4 or 5'];
