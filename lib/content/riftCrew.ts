/**
 * The Rift Crew, as shown on the /rift-crew page ("Meet the Crew").
 *
 * Facts come from the lore in docs/lore/ (characters/, factions/the-rift-crew.md
 * and artifacts/the-rift-gate.md). Keep the two in step: if a character changes
 * in the lore, change their card here too.
 *
 * Pictures are the book versions in their Rift Suits (Tobi in his everyday
 * clothes, the one picture that shows his twists), cut out from
 * docs/lore/characters/reference/ and saved in public/images/rift-crew/.
 */

export type CrewGroup = 'student' | 'mentor';

export interface CrewMember {
  slug: string;
  name: string;
  /** Short role shown on the front of the card */
  role: string;
  group: CrewGroup;
  /** Rift Suit (or screen) color, used for the card's stripe and backdrop */
  color: string;
  image: string;
  /** Describes the picture for screen readers */
  alt: string;
  /** 2 to 3 sentences shown when the card is opened */
  description: string;
  /** Their signature line, when they have one */
  line?: string;
  /** For the bots that don't talk */
  speaks?: string;
}

export const riftCrew: CrewMember[] = [
  {
    slug: 'imani-hart',
    name: 'Imani Hart',
    role: 'The Looker',
    group: 'student',
    color: '#F0714F',
    image: '/images/rift-crew/imani-hart.webp',
    alt: 'Imani in her coral-orange Rift Suit, with a magnifying glass on a green cord',
    description:
      'Imani notices the tiny things everyone else walks past, and her brass magnifying glass goes everywhere with her. On her first trip through a rift, young George Washington Carver taught her the rule she lives by now.',
    line: 'Wait. Look first.',
  },
  {
    slug: 'leo-navarro',
    name: 'Leo Navarro',
    role: 'The Drawer',
    group: 'student',
    color: '#2F5DC8',
    image: '/images/rift-crew/leo-navarro.webp',
    alt: 'Leo in his cobalt-blue Rift Suit, holding his sketchbook, with a pencil behind his ear',
    description:
      'Leo draws everything, so the crew never forgets what they saw. His battered sketchbook is the record of every trip, and there is always a yellow pencil tucked behind his ear.',
    line: 'Hold still, I’m drawing it.',
  },
  {
    slug: 'priya-mehta',
    name: 'Priya Mehta',
    role: 'The Tester',
    group: 'student',
    color: '#E0A526',
    image: '/images/rift-crew/priya-mehta.webp',
    alt: 'Priya in her mustard-yellow Rift Suit, with round glasses and a tool belt',
    description:
      'Priya is planning a gadget before anyone finishes asking the question. Her tool belt holds a tiny screwdriver, string, a tape measure and a magnet, and she is learning that measuring first makes every test better.',
    line: 'Let’s test it!',
  },
  {
    slug: 'ayasha-begay',
    name: 'Ayasha Begay',
    role: 'The Mapper',
    group: 'student',
    color: '#1E9E95',
    image: '/images/rift-crew/ayasha-begay.webp',
    alt: 'Ayasha in her teal Rift Suit, with a brass compass on a cord',
    description:
      'Ayasha always knows where she is and how to get back. She carries a brass compass and a map she drew by hand, and when things get tense, her calm keeps the crew together.',
    line: 'This way. I mapped it.',
  },
  {
    slug: 'kenji-watanabe',
    name: 'Kenji Watanabe',
    role: 'The Listener',
    group: 'student',
    color: '#4C9A3F',
    image: '/images/rift-crew/kenji-watanabe.webp',
    alt: 'Kenji in his leaf-green Rift Suit, with big orange headphones around his neck',
    description:
      'Kenji hears what everyone else misses: a hum, a drip, a far-off bird. He keeps big orange headphones around his neck, ready to listen close, and he once heard a T. rex coming before anyone saw it.',
    line: 'Shh. Do you hear that?',
  },
  {
    slug: 'tobi-adeyemi',
    name: 'Tobi Adeyemi',
    role: 'The Asker',
    group: 'student',
    color: '#7B4BB7',
    image: '/images/rift-crew/tobi-adeyemi.webp',
    alt: 'Tobi in his purple jacket and yellow T-shirt, with short twists, holding a notebook with a question mark on it',
    description:
      'Tobi never stops asking questions, so the crew never stops learning. He is the tallest of the six, loves to guess out loud (even when he is wrong), and writes every question in a notebook with a big question mark on the cover.',
    line: 'But why?',
  },
  {
    slug: 'professor-grace-moon',
    name: 'Professor Grace Moon',
    role: 'Inventor of the Rift Gate',
    group: 'mentor',
    color: '#B5482B',
    image: '/images/rift-crew/professor-grace-moon.webp',
    alt: 'Professor Moon in a long rust-red lab coat and a mustard scarf, waving',
    description:
      'Professor Moon is one of the teachers who started the Academy, and she built the Rift Gate in her cluttered workshop at the top of the clock tower. She picks the three students each rift needs and sends every team off the same way: bring the answer home, and the rift will close.',
    line: 'A rift is a question. Go and find the answer.',
  },
  {
    slug: 'spark',
    name: 'S.P.A.R.K.',
    role: 'The first Spark Bot',
    group: 'mentor',
    color: '#22C7DD',
    image: '/images/rift-crew/spark.webp',
    alt: 'S.P.A.R.K., a small navy-blue robot on two wheels with a glowing cyan screen face and star eyes',
    description:
      'S.P.A.R.K. is Professor Moon’s oldest robot, and it can sense a rift before anyone else. It reads the Rift Gate’s dials, tells the crew when and where each rift leads, and counts down the seconds when it is time to come home.',
    line: 'Logged. Probably nothing… Definitely something.',
  },
  {
    slug: 'volt',
    name: 'Volt',
    role: 'Spark Bot, Gate keeper',
    group: 'mentor',
    color: '#F28C28',
    image: '/images/rift-crew/volt.webp',
    alt: 'Volt, a slim navy-blue robot with an orange screen face, lightning-bolt eyes and a propeller on top',
    description:
      'Volt is a fast, excitable robot with lightning-bolt eyes and a little propeller on top. It hovers by the Rift Gate and minds the dials while a team is away, and it is still waiting for its very first trip through a rift.',
    speaks: 'Beeps and whirs',
  },
  {
    slug: 'dot',
    name: 'Dot',
    role: 'Spark Bot, rift finder',
    group: 'mentor',
    color: '#3FBF8F',
    image: '/images/rift-crew/dot.webp',
    alt: 'Dot, a round navy-blue robot the size of a melon with a mint-green screen face',
    description:
      'Dot is the smallest Spark Bot, a shy, round robot that rolls around campus listening for new rifts. On one trip it rolled right into the dinosaur mud and left a line of little round dents that nobody can explain.',
    speaks: 'Beeps',
  },
];

export const crewStudents = riftCrew.filter((m) => m.group === 'student');
export const crewMentors = riftCrew.filter((m) => m.group === 'mentor');
