import type { GrownupsContent } from '../../kit/ui/grownups';

/** The "For grown-ups" page for Word Dash. */
export const GROWNUPS: GrownupsContent = {
  game: 'Word Dash (working title)',
  grades: '2 to 5, at three reading levels',
  summary:
    'Your child races eight computer runners across foam obstacle courses at Bounce Bay. At each gate, a sign shows a question and Echo the parrot reads it out loud; only the door with the right answer opens. A right door gives a speed boost. A wrong door is a soft foam wall: the runner bounces back about a second and a half, the right door lights up, and Echo says one short line on why. Nobody is ever knocked out. A show is three races in a row, with points for each place and a bonus for every gate right the first time, so a careful reader can win without being the fastest runner. There are five courses: Splash Start (spelling and end marks), Page Turner (word meaning and word types), Homophone Hills (words that sound the same), Punctuation Peak (end marks, commas and apostrophes) and Capital Castle (capital letters). Once all five are finished, the Big Show opens: three races at night with every kind of gate mixed in, and three more stars to win (13 in all).',
  teaches: [
    { title: 'Level 1 (about grade 2)', text: 'Common sight words like because, said and friend; periods, question marks and exclamation points; simple homophones like there, their, to, too and two; nouns and verbs; simple word meanings; commas in lists, dates and letters; short forms like don’t and I’m; capitals for names, days, months, I and the first word. Gates have two doors.' },
    { title: 'Level 2 (about grade 3)', text: 'Harder spellings like different, believe and library; its and it’s, whose and who’s, your and you’re; adjectives; word meanings like exhausted and cautious; commas after yes, no and a person’s name, and between a city and its state; an apostrophe for one owner (the dog’s bone); capitals for places, holidays, languages and titles like Dr. Gates have three doors.' },
    { title: 'Level 3 (grades 4 and 5)', text: 'Tricky spellings like separate, necessary and embarrass; affect and effect, than and then, accept and except; adverbs and nouns for ideas and feelings; word meanings like reluctant and transparent; commas that join two sentences or come after an opening part; apostrophes for more than one owner (the dogs’ bones, the children’s books) and its or it’s; capitals in book titles and speech, and words that stay small, like seasons and directions. Gates have four doors.' },
    { title: 'How the level is chosen', text: 'Your child picks a grade on the first visit. After that, each kind of gate moves on its own: two clean answers in a row move it up a level, and two misses move it down.' },
    { title: 'Practice laps', text: 'Gates your child got wrong are saved. A practice lap, with no racers, brings them back until each one is right.' },
  ],
  standards: [
    { code: 'L.2.2, L.3.2, L.4.2', text: 'Spelling, capitals, commas, apostrophes and end punctuation in grade-level writing.' },
    { code: 'L.2.1, L.3.1', text: 'Nouns, verbs, adjectives and adverbs, and how they work in a sentence.' },
    { code: 'L.2.4, L.3.4, L.4.4', text: 'Working out what words mean.' },
    { code: 'L.4.1g', text: 'Words that are often confused, such as to, too and two, and there and their.' },
  ],
  talk: [
    'After a race, open the gate review together and ask: "Which door was tricky? Why is the right one right?"',
    'Play "door or wall" at home: say a sentence with a gap, like "___ going to the park," and ask which word fits: their, there or they’re.',
    'Ask your child to find a noun, a verb and an adjective in a sign or a cereal box.',
    'Pick a word from the meaning doors, like enormous or cautious, and use it at dinner.',
    'Write a short shopping list as one sentence, and ask where the commas go.',
    'Find a name, a day and a month on a calendar or a poster, and point out their capital letters.',
  ],
  help: [
    'Every sign is read aloud by Echo, and the Hear it button (or the R key) reads it again.',
    'Easy mode makes the runner slower near every gate and runs forward by itself, so your child can focus on reading and steering to a door.',
    'Your child can tap a door on the sign, and the runner steers itself to it. This helps small hands.',
    'Simpler graphics and a steadier camera are in the race settings on the Bounce Bay screen.',
  ],
  simplifies: [
    'Each gate tests one idea at a time. Real writing mixes them all.',
    'Comma doors use the serial comma (red, blue, and green), the style most schools teach. Some books leave out the last comma.',
    'Word types are shown as four simple kinds (noun, verb, adjective, adverb). The same word can be a different type in another sentence.',
    'The computer racers stand in for other children. There is no online play and no chat.',
  ],
  credits: [
    'An original game by Learning Adventures. Coach Rosa Ibarra, Echo, Zip and the other runners are original characters.',
    'Art, music and sound by Learning Adventures, made in code. No images, sounds or fonts are loaded from other websites.',
    'Progress is kept only in this browser. Nothing is sent anywhere.',
  ],
};
