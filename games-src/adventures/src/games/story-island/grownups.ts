import type { GrownupsContent } from '../../kit/ui/grownups';

/** The "For grown-ups" page for Story Island. */
export const GROWNUPS: GrownupsContent = {
  game: 'Story Island',
  grades: '2 to 5 (three levels)',
  summary:
    'Your child moves to a small island where the neighbors need things written: a sign for the dock, a recipe for the bakery, a thank-you note, a letter to a faraway brother, a lost-goat poster, a bedtime story and more. Your child writes each piece at the Writing Desk by choosing and ordering sentence parts (there is no typing), checks it, and gets a rating of Works, Better or Best with one idea to improve it. Each finished piece is delivered to a real reader on the island, and the island changes because of it: the bakery opens, a bridge is fixed, a playground gets built. After six days the island holds a Story Festival where the neighbors read their favorite pieces aloud.',
  teaches: [
    { title: 'Complete sentences', text: 'Every sentence needs a "who" and a "does", and a capital letter and an end mark. Level 3 adds where and when parts to make a sentence more exact.' },
    { title: 'Steps in order', text: 'Recipes and how-to steps put in the right order, with time words such as First, Next, Then and Finally.' },
    { title: 'Letters and notes', text: 'A greeting and a closing with commas, a message that fits the reader (a thank you, news), and a detail or a question that makes the letter better.' },
    { title: 'Joining ideas', text: 'Joining two short sentences with and, but, so or because, and choosing the joining word that fits the meaning.' },
    { title: 'Paragraphs and opinions', text: 'A topic sentence, details that stay on topic, and a closing sentence. Opinion pieces add reasons and an example.' },
    { title: 'Exact words and stories', text: 'Choosing strong, exact describing words for a poster or a shell. Building a story with a character, a setting, a problem, a beginning, a middle, dialogue and an ending that solves the problem.' },
  ],
  standards: [
    { code: 'W.2.1, W.3.1, W.4.1', text: 'Opinion pieces with reasons, linking words and a closing.' },
    { code: 'W.2.2, W.3.2, W.4.2', text: 'Informative writing: a topic, facts and details, and a closing.' },
    { code: 'W.2.3, W.3.3', text: 'Narratives with a sequence of events, dialogue, time words and a sense of closure.' },
    { code: 'W.2.5, W.3.5', text: 'Revising and strengthening writing with guidance.' },
    { code: 'L.2.1f, L.3.1i', text: 'Producing and expanding complete simple and compound sentences.' },
    { code: 'L.2.2b', text: 'Commas in the greetings and closings of letters.' },
    { code: 'L.3.3a, L.4.3a', text: 'Choosing words and phrases for effect and to say exactly what is meant.' },
  ],
  talk: [
    'Ask: "Who were you writing for today, and what did they need to know?"',
    'Open the Writing Journal together and read a piece aloud. Ask which part they are proudest of.',
    'When a piece got Better instead of Best, ask what the one idea was, and whether they agree.',
    'Write a real thank-you note or a grocery list together at home, using the same parts: a greeting, a message, a closing.',
    'After the bedtime story, ask what the problem was and how the ending solved it.',
  ],
  help: [
    'There is no way to fail. A piece can be delivered as soon as it Works, and your child can always revise it for Better or Best.',
    'Hints come one step at a time: a nudge from Gully, a clearer hint from Nana Ife, and then the right part glows.',
    'Every line can be read aloud: turn on Read aloud in Settings.',
    'The level is chosen when moving in. Level 1 has fewer parts to pick from, and level 3 adds harder choices and longer pieces.',
  ],
  simplifies: [
    'Children build writing from given parts instead of typing their own words. This keeps the focus on structure, order and word choice, and works for children who are still learning to spell.',
    'Each piece gets one rating and one idea, so feedback stays short. Real writing can be good in many different ways.',
  ],
  credits: [
    'An original game by Learning Adventures. Characters, places, art, music and sound are made in code for this game. No images, sounds or fonts are loaded from other websites.',
    'Saved only in this browser (or in a save file you download). No account, no tracking.',
  ],
};
