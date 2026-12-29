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

/** The gate types. Punctuation Peak and Capital Castle (half 2) add commas, apostrophes and capitals. */
export type GateKind = 'spelling' | 'endmark' | 'fill' | 'meaning' | 'wordtype' | 'comma' | 'apostrophe' | 'capital';

export const GATE_KINDS: GateKind[] = ['spelling', 'endmark', 'fill', 'meaning', 'wordtype', 'comma', 'apostrophe', 'capital'];

/** Gate types whose doors show a phrase or a whole sentence (drawn smaller, on more lines). */
export const LONG_KINDS: GateKind[] = ['comma', 'apostrophe', 'capital'];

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
  comma: 'Comma door',
  apostrophe: 'Apostrophe door',
  capital: 'Capital door',
};

/** The small line above the sign, saying what to look for. */
export const GATE_ASK: Record<GateKind, string> = {
  spelling: 'Which spelling is right?',
  endmark: 'Which mark ends this sentence?',
  fill: 'Which word fits the gap?',
  meaning: 'Which word means this?',
  wordtype: 'What kind of word is the lit-up word?',
  comma: 'Which one has the commas in the right places?',
  apostrophe: 'Which one is written right?',
  capital: 'Which one has the right capital letters?',
};

/** The name of each gate type's skill, for the grown-ups page. */
export const SKILL_NAMES: Record<GateKind, string> = {
  spelling: 'Spelling',
  endmark: 'End marks',
  fill: 'Homophones and word forms',
  meaning: 'Word meaning',
  wordtype: 'Word types (noun, verb, adjective, adverb)',
  comma: 'Commas',
  apostrophe: 'Apostrophes',
  capital: 'Capital letters',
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

/** A comma door: the sign shows the sentence with no commas, and each door puts them somewhere. */
const cm = (id: string, level: Level, right: string, wrong: [string, string, string], why: string): GateItem => ({
  id: `cm-${id}`,
  kind: 'comma',
  level,
  sign: right.replace(/,/g, ''),
  say: `${right.replace(/,/g, '')} Which one has the commas in the right places?`,
  options: [right, ...wrong],
  why,
});

/** An apostrophe door: the sign says what it means, the doors show ways to write it. */
const ap = (id: string, level: Level, meaning: string, right: string, wrong: [string, string, string], why: string): GateItem => ({
  id: `ap-${id}`,
  kind: 'apostrophe',
  level,
  sign: meaning,
  say: `${meaning.replace('Short for:', 'A short way to write').replace('Means: ', '')}. Which one is written right?`,
  options: [right, ...wrong],
  why,
});

/** A capital door: the sign shows the sentence in small letters, the doors show it with capitals in different places. */
const cp = (id: string, level: Level, right: string, wrong: [string, string, string], why: string): GateItem => ({
  id: `cp-${id}`,
  kind: 'capital',
  level,
  sign: right.toLowerCase(),
  say: `${right} Which one has the right capital letters?`,
  options: [right, ...wrong],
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
  // ── End marks, more of each level (Punctuation Peak and the Big Show) ──
  em('ball', 1, 'Where did the ball go', '?', 'It asks something, so it ends with a question mark.'),
  em('sun', 1, 'The sun is hot today', '.', 'It tells something, so it ends with a period.'),
  em('goal', 2, 'What a goal that was', '!', 'It shows strong feeling, so it ends with an exclamation point.'),
  em('bus', 2, 'When does the bus come', '?', 'It asks something, so it ends with a question mark.'),
  em('wondered', 3, 'Dad wondered why the lights were off', '.', 'It tells what Dad wondered. It does not ask, so it ends with a period.'),
  em('hold', 3, 'Could you please hold this', '?', 'It asks someone to do something. It is still a question, so it ends with a question mark.'),

  // ── Commas, level 1: lists, dates and letters ──
  cm('fruit', 1, 'We ate apples, pears, and plums.', ['We ate apples pears, and plums.', 'We ate, apples pears and plums.', 'We ate apples, pears and, plums.'], 'Commas go between the things in a list: apples, pears, and plums.'),
  cm('colors', 1, 'I like red, blue, and green.', ['I like red blue, and green.', 'I like, red blue and green.', 'I, like red blue and green.'], 'Commas go between the things in a list: red, blue, and green.'),
  cm('pets', 1, 'We have a cat, a dog, and a fish.', ['We have a cat a dog, and a fish.', 'We have, a cat a dog and a fish.', 'We, have a cat a dog and a fish.'], 'Commas go between the things in a list: a cat, a dog, and a fish.'),
  cm('date', 1, 'The show is on May 4, 2027.', ['The show is on May, 4 2027.', 'The show, is on May 4 2027.', 'The show is on, May 4 2027.'], 'In a date, a comma goes between the day and the year: May 4, 2027.'),
  cm('july', 1, 'We moved on July 9, 2026.', ['We moved on July, 9 2026.', 'We moved, on July 9 2026.', 'We, moved on July 9 2026.'], 'In a date, a comma goes between the day and the year: July 9, 2026.'),
  cm('dear', 1, 'Dear Grandma,', ['Dear, Grandma', ',Dear Grandma', 'Dear Grand,ma'], 'A letter starts with a greeting. A comma goes after the name: Dear Grandma,'),
  cm('love', 1, 'Love, Sam', ['Love Sam,', ',Love Sam', 'Lo,ve Sam'], 'A letter ends with a closing. A comma goes after the closing word: Love, Sam'),
  // ── Commas, level 2: places, yes and no, names, first words ──
  cm('city', 2, 'We live in Dallas, Texas.', ['We live in, Dallas Texas.', 'We live, in Dallas Texas.', 'We, live in Dallas Texas.'], 'A comma goes between a city and its state: Dallas, Texas.'),
  cm('paris', 2, 'She flew to Paris, France.', ['She flew to, Paris France.', 'She flew, to Paris France.', 'She, flew to Paris France.'], 'A comma goes between a city and its country: Paris, France.'),
  cm('yes', 2, 'Yes, I can come.', ['Yes I, can come.', 'Yes I can, come.', 'Yes I can come.'], 'Yes at the start of a sentence gets a comma after it: Yes, I can come.'),
  cm('no', 2, 'No, thank you.', ['No thank, you.', 'No thank you.', ',No thank you.'], 'No at the start of a sentence gets a comma after it: No, thank you.'),
  cm('maya', 2, 'Maya, come see this.', ['Maya come, see this.', 'Maya come see, this.', 'Maya come see this.'], 'When you talk to someone by name, a comma comes after the name: Maya, come see this.'),
  cm('first', 2, 'First, mix the paint.', ['First mix, the paint.', 'First mix the, paint.', 'First mix the paint.'], 'Words like first and then at the start of a sentence get a comma after them.'),
  cm('well', 2, 'Well, that was fun.', ['Well that, was fun.', 'Well that was, fun.', 'Well that was fun.'], 'Well at the start of a sentence gets a comma after it: Well, that was fun.'),
  // ── Commas, level 3: joined sentences, opening parts, someone speaking ──
  cm('but', 3, 'I was tired, but I kept running.', ['I was, tired but I kept running.', 'I was tired but, I kept running.', 'I was tired but I, kept running.'], 'Two whole sentences joined by but get a comma before but.'),
  cm('so', 3, 'It was late, so we went home.', ['It was, late so we went home.', 'It was late so, we went home.', 'It was late so we, went home.'], 'Two whole sentences joined by so get a comma before so.'),
  cm('or', 3, 'You can walk, or you can ride.', ['You can, walk or you can ride.', 'You can walk or, you can ride.', 'You can walk or you, can ride.'], 'Two whole sentences joined by or get a comma before or.'),
  cm('rain', 3, 'When it rains, we stay inside.', ['When, it rains we stay inside.', 'When it rains we, stay inside.', 'When it, rains we stay inside.'], 'When a sentence starts with a when part, a comma comes after that part.'),
  cm('after', 3, 'After the race, we ate lunch.', ['After, the race we ate lunch.', 'After the race we, ate lunch.', 'After the, race we ate lunch.'], 'When a sentence starts with an after part, a comma comes after that part.'),
  cm('echo', 3, 'Echo, our parrot, reads the signs.', ['Echo our parrot, reads the signs.', 'Echo, our parrot reads the signs.', 'Echo our, parrot reads the signs.'], 'Our parrot tells more about Echo. Extra words like that get a comma on both sides.'),
  cm('said', 3, 'Rosa said, "Go now!"', ['Rosa, said "Go now!"', 'Rosa said "Go, now!"', 'Rosa said "Go now!",'], 'A comma comes after said, just before the words someone says.'),

  // ── Apostrophes, level 1: short forms ──
  ap('dont', 1, 'Short for: do not', "don't", ['dont', "do'nt", 'don,t'], "Don't is short for do not. The apostrophe takes the place of the missing o."),
  ap('cant', 1, 'Short for: can not', "can't", ['cant', "ca'nt", 'can,t'], "Can't is short for can not. The apostrophe takes the place of the missing letters."),
  ap('its', 1, 'Short for: it is', "it's", ['its', "i'ts", 'it,s'], "It's is short for it is. The apostrophe takes the place of the missing i."),
  ap('im', 1, 'Short for: I am', "I'm", ['Im', "Im'", 'I,m'], "I'm is short for I am. The apostrophe takes the place of the missing a."),
  ap('isnt', 1, 'Short for: is not', "isn't", ['isnt', "is'nt", 'isn,t'], "Isn't is short for is not. The apostrophe goes where the o was."),
  ap('were', 1, 'Short for: we are', "we're", ['were', "w'ere", 'we,re'], "We're is short for we are. Were with no apostrophe is a different word."),
  ap('youll', 1, 'Short for: you will', "you'll", ['youll', "you'l", "yo'ull"], "You'll is short for you will. The apostrophe takes the place of the missing w and i."),
  // ── Apostrophes, level 2: belongs to one ──
  ap('dog', 2, 'Means: the bone that belongs to the dog', "the dog's bone", ['the dogs bone', "the dogs' bone", "the do'gs bone"], "One dog owns the bone, so you add an apostrophe and s: the dog's bone."),
  ap('rosa', 2, 'Means: the whistle that belongs to Rosa', "Rosa's whistle", ['Rosas whistle', "Rosas' whistle", "Rosa's whistle's"], "Rosa owns the whistle, so you add an apostrophe and s: Rosa's whistle."),
  ap('cat', 2, 'Means: the bed that belongs to the cat', "the cat's bed", ['the cats bed', "the cats' bed", "the ca'ts bed"], "One cat owns the bed, so you add an apostrophe and s: the cat's bed."),
  ap('mom', 2, 'Means: the car that belongs to my mom', "my mom's car", ['my moms car', "my moms' car", "my mom's car's"], "Mom owns the car, so you add an apostrophe and s: my mom's car."),
  ap('echo', 2, 'Means: the feathers that belong to Echo', "Echo's feathers", ['Echos feathers', "Echos' feathers", "Echo's feather's"], "Echo owns the feathers, so Echo gets an apostrophe and s. Feathers just means more than one, so it needs no apostrophe."),
  ap('boy', 2, 'Means: the kite that belongs to the boy', "the boy's kite", ['the boys kite', "the boys' kite", "the bo'ys kite"], "One boy owns the kite, so you add an apostrophe and s: the boy's kite."),
  ap('zip', 2, 'Means: the shoes that belong to Zip', "Zip's shoes", ['Zips shoes', "Zips' shoes", "Zip's shoe's"], "Zip owns the shoes, so Zip gets an apostrophe and s. Shoes just means more than one."),
  // ── Apostrophes, level 3: belongs to more than one, and its or it's ──
  ap('dogs', 3, 'Means: the bones that belong to the dogs (more than one dog)', "the dogs' bones", ["the dog's bones", 'the dogs bones', "the dogs's bones"], "Dogs already ends in s, so the apostrophe goes after the s: the dogs' bones."),
  ap('girls', 3, 'Means: the team that belongs to the girls (many girls)', "the girls' team", ["the girl's team", 'the girls team', "the girls's team"], "Girls already ends in s, so the apostrophe goes after the s: the girls' team."),
  ap('children', 3, 'Means: the books that belong to the children', "the children's books", ["the childrens' books", 'the childrens books', "the child's books"], "Children already means more than one, with no s. So you add an apostrophe and s: the children's books."),
  ap('birds', 3, 'Means: the nests that belong to the birds (many birds)', "the birds' nests", ["the bird's nests", 'the birds nests', "the birds's nests"], "Birds already ends in s, so the apostrophe goes after the s: the birds' nests."),
  ap('men', 3, 'Means: the coats that belong to the men', "the men's coats", ["the mens' coats", 'the mens coats', "the man's coats"], "Men already means more than one, with no s. So you add an apostrophe and s: the men's coats."),
  ap('runners', 3, 'Means: the shoes that belong to the runners (many runners)', "the runners' shoes", ["the runner's shoes", 'the runners shoes', "the runners's shoes"], "Runners already ends in s, so the apostrophe goes after the s: the runners' shoes."),
  ap('tree', 3, 'Means: the leaves that belong to it (the tree)', 'its leaves', ["it's leaves", "its' leaves", 'it is leaves'], "Its with no apostrophe means belongs to it. It's with an apostrophe means it is."),

  // ── Capitals, level 1: starts of sentences, I, names, days and months ──
  cp('rosa', 1, 'We met Rosa in May.', ['We met rosa in May.', 'we met Rosa in May.', 'We met Rosa in may.'], 'Names of people and months start with a capital letter: Rosa, May.'),
  cp('i', 1, 'Kai and I ran fast.', ['Kai and i ran fast.', 'kai and I ran fast.', 'Kai And I ran fast.'], 'The word I is always a capital letter. Names like Kai are too.'),
  cp('monday', 1, 'The race is on Monday.', ['The race is on monday.', 'the race is on Monday.', 'The Race is on Monday.'], 'Days of the week start with a capital letter: Monday.'),
  cp('sam', 1, 'My dog is named Sam.', ['My dog is named sam.', 'my dog is named Sam.', 'My Dog is named Sam.'], 'A name starts with a capital letter, even a pet name: Sam.'),
  cp('today', 1, 'Today we run.', ['today we run.', 'Today We run.', 'today We Run.'], 'A sentence always starts with a capital letter.'),
  cp('june', 1, 'My birthday is in June.', ['My birthday is in june.', 'my birthday is in June.', 'My Birthday is in June.'], 'Months start with a capital letter: June.'),
  cp('mila', 1, 'Mila swims on Friday.', ['mila swims on Friday.', 'Mila swims on friday.', 'Mila Swims on Friday.'], 'Names and days of the week start with a capital letter: Mila, Friday.'),
  // ── Capitals, level 2: places, holidays, titles, languages ──
  cp('texas', 2, 'We drove to Texas.', ['We drove to texas.', 'We Drove to Texas.', 'we drove to texas.'], 'Names of places, like states, start with a capital letter: Texas.'),
  cp('thanksgiving', 2, 'We eat turkey on Thanksgiving.', ['We eat turkey on thanksgiving.', 'We eat Turkey on Thanksgiving.', 'we eat turkey on Thanksgiving.'], 'Holidays start with a capital letter: Thanksgiving. Foods like turkey do not.'),
  cp('dr', 2, 'Dr. Lee checked my ears.', ['dr. Lee checked my ears.', 'Dr. lee checked my ears.', 'Dr. Lee checked my Ears.'], 'A title like Dr. and the name after it both start with capitals.'),
  cp('street', 2, 'I live on Oak Street.', ['I live on oak street.', 'I live on Oak street.', 'I Live on Oak Street.'], 'The whole name of a street starts with capitals: Oak Street.'),
  cp('spanish', 2, 'Ana speaks Spanish.', ['Ana speaks spanish.', 'ana speaks Spanish.', 'Ana Speaks Spanish.'], 'Names of languages start with a capital letter: Spanish.'),
  cp('river', 2, 'We swam in the Red River.', ['We swam in the red river.', 'We swam in the Red river.', 'We Swam in the Red River.'], 'The whole name of a river starts with capitals: Red River.'),
  cp('aunt', 2, 'Aunt Mae baked a pie.', ['aunt Mae baked a pie.', 'Aunt mae baked a pie.', 'Aunt Mae Baked a pie.'], 'Aunt is part of her name here, so it starts with a capital: Aunt Mae.'),
  // ── Capitals, level 3: titles, speech, and words that stay small ──
  cp('book', 3, 'The book is called The Big Race.', ['The book is called the big race.', 'The book is called The big race.', 'The Book Is Called The Big Race.'], 'A book title starts with a capital, and so do its main words: The Big Race.'),
  cp('said', 3, 'Rosa said, "Read the sign."', ['Rosa said, "read the sign."', 'rosa said, "Read the sign."', 'Rosa Said, "Read the sign."'], 'The first word someone says starts with a capital letter, even in the middle of a sentence.'),
  cp('mom', 3, 'I asked Mom for help.', ['I asked mom for help.', 'i asked Mom for help.', 'I Asked Mom for help.'], 'Mom is used as her name here, so it gets a capital. My mom would not.'),
  cp('mymom', 3, 'My mom drives a van.', ['My Mom drives a van.', 'my mom drives a van.', 'My mom Drives a Van.'], 'After my, mom is not used as a name, so it has no capital.'),
  cp('museum', 3, 'We went to the Space Museum.', ['We went to the space museum.', 'We went to the Space museum.', 'We Went to the Space Museum.'], 'The full name of a place, like a museum, starts with capitals: Space Museum.'),
  cp('summer', 3, 'We swim every summer.', ['We swim every Summer.', 'we swim every summer.', 'We Swim every summer.'], 'Seasons like summer do not get a capital letter.'),
  cp('south', 3, 'Birds fly south for the winter.', ['Birds fly South for the Winter.', 'Birds fly South for the winter.', 'birds fly south for the winter.'], 'Directions like south and seasons like winter have no capital in a sentence like this.'),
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

export type Crest = 'question' | 'exclaim' | 'a' | 'o' | 'comma' | 'z' | 't' | 'apostrophe' | 'c';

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

/** The five courses, in the order they open, and the Grand Stage (the last race of the Big Show). */
export type CourseId = 'splash-start' | 'page-turner' | 'homophone-hills' | 'punctuation-peak' | 'capital-castle' | 'grand-stage';
export const COURSE_IDS: CourseId[] = ['splash-start', 'page-turner', 'homophone-hills', 'punctuation-peak', 'capital-castle'];
/** The Big Show, the finale: three night races in a row, every gate type mixed. */
export const BIG_SHOW: CourseId[] = ['capital-castle', 'punctuation-peak', 'grand-stage'];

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
  'punctuation-peak': {
    title: 'Punctuation Peak',
    focus: 'End marks, commas and apostrophes',
    blurb: 'A tall foam mountain. Climb past rolling foam dots, cross two wobble bridges and fight a belt that pushes you back.',
    intro: 'Punctuation Peak! The gates ask about end marks, commas and apostrophes. Small marks, big changes. Look closely before you run.',
    zipLine: 'Commas are tiny. I almost missed one! Now I look twice.',
  },
  'capital-castle': {
    title: 'Capital Castle',
    focus: 'Capital letters',
    blurb: 'A giant bouncy castle. Bounce across the soft floor, dodge the foam rams that pop out of the walls, and cross the drawbridge.',
    intro: 'Capital Castle! Every door shows the same sentence. Only one has the capital letters in the right places. Check names, days and the first word.',
    zipLine: 'Capital letters are like little flags. I look for them now.',
  },
  'grand-stage': {
    title: 'The Grand Stage',
    focus: 'Every kind of gate',
    blurb: 'The last race of the Big Show, under the lights at night. Every obstacle in Bounce Bay, and every kind of gate.',
    intro: 'The Grand Stage! The last race of the Big Show. Every obstacle, every kind of gate. Read every sign, and you can win this!',
    zipLine: 'I read every single sign now. Let us race for real!',
  },
};

/** How sure Zip is at the gates on each course: Zip learns to read as the courses go on. */
export const ZIP_AIM: Record<CourseId, number> = {
  'splash-start': 0.4,
  'page-turner': 0.55,
  'homophone-hills': 0.72,
  'punctuation-peak': 0.8,
  'capital-castle': 0.85,
  'grand-stage': 0.9,
};

/** Points by place in a show (nine runners), plus a bonus for every gate right the first time. */
export const PLACE_POINTS = [10, 8, 6, 5, 4, 3, 2, 1, 1];
export const GATE_BONUS = 2;

/** What Coach Rosa says around a show and on the hub. */
export const SHOW_LINES = {
  start: 'Welcome to the Word Dash show! Three races in a row on three of your courses. Points for every place, and 2 more for every gate you get right the first time.',
  bigOpen: 'You have finished every course! Tonight is the Big Show: three races under the lights, with every kind of gate mixed in.',
  bigStart: [
    'Welcome to the Big Show! Three races at night: Capital Castle, Punctuation Peak, and the Grand Stage.',
    'Every kind of gate can come up. Spelling, meanings, word types, homophones, end marks, commas, apostrophes and capitals.',
    'Points for every place, and 2 more for every gate right the first time. Read every sign. Ready?',
  ],
  bigWin: 'You won the Big Show! You read every kind of gate under the lights. You are the Word Dash champion!',
  bigPodium: (place: number) => `You came ${ordinal(place)} in the Big Show. A podium finish under the lights!`,
  bigFinish: (place: number) => `You came ${ordinal(place)} in the Big Show. Race it again any night. The gates you missed are waiting in a practice lap.`,
  bigZip: 'That was the best race of my life. And I read every sign!',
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
  allOpen: 'Three courses are open! Try a whole show: three races in a row for show points.',
  bigLocked: 'Finish all five courses to open the Big Show.',
};

export const GRADE_CHOICES = ['Grade 2', 'Grade 3', 'Grade 4 or 5'];
