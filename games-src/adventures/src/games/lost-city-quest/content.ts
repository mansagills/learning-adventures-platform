import type { Question } from '../../kit/ui/talk';

/**
 * Every word the Lost City Quest test area shows, in one place so it can be
 * read and checked on its own. Writing rule (the owner's, 2026-10-10):
 * short sentences, facts first, then one plain question, in words that
 * match the picture. No em dashes and no emoji.
 *
 * Facts and where they come from are in the plan ("Lost City Quest: game
 * plan", section Facts and sources): UNESCO World Heritage Centre, Archnet,
 * National Geographic, World History Encyclopedia, CyArk.
 */

export const TITLE = 'Lost City Quest';
export const PLACE = 'Kilwa Kisiwani';

export const CAST = {
  zawadi: { name: 'Dr. Zawadi Mbwana', role: 'Archaeologist', voice: 210 },
  kasa: { name: 'Kasa', role: 'Green sea turtle', voice: 330 },
  amani: { name: 'Amani', role: 'Apprentice coral cutter, 1331', voice: 280 },
  mason: { name: 'Fundi Bakari', role: 'Mason, 1331', voice: 170 },
} as const;
export type CastId = keyof typeof CAST;

export const LINES = {
  intro: [
    'Karibu! That means welcome. This is Kilwa Kisiwani, an island off the coast of Tanzania.',
    "I'm Dr. Zawadi. I'm an archaeologist, so I learn about the past from the things people left behind.",
    'About 700 years ago, this island was one of the busiest trading towns on the East African coast.',
    'A village still lives here today. The old stone town is in ruins, and every ruin holds clues.',
  ],
  kasaHello: 'Oh, and that is Kasa. She lives in the seagrass and follows visitors along the shore.',
  firstJob: 'Find three clues on the beach. Walk up to anything that sparkles and take a look.',
  kasaTip: 'Psst. Sparkles mean clues. I see one by the old wall!',
  beachDone: [
    'Three clues already. You think like an archaeologist!',
    'The builders got their coral from the reef out there. Right now the reef is under water.',
    'Check the tide chart on the post. It shows when the sea goes out.',
  ],
  tideIntro: 'On this coast the sea goes out and comes back in about twice a day. The reef only comes out at low tide.',
  tideAsk: 'Pick a time on the chart. When is the tide lowest?',
  tideOpen: 'Low tide! The flat rocks are out of the water. Follow them to the reef.',
  kasaReef: 'Watch your step. I will swim beside you.',
  reefDone: [
    "That's every clue on the beach. Now come up the hill to the Great Mosque.",
    'It is the oldest mosque still standing on the East African coast. People on the island still pray here, so we walk around it quietly and kindly.',
  ],
  mosqueHello: 'Come and see the room with the Great Dome. It is the square room at the far corner.',
  lensGive: [
    'You worked out how the dome was built. That means you are ready for this.',
    'This is a Story Lens. When you understand a place, it shows you how it looked long ago.',
    'Press the Lens button, or L, and look around.',
  ],
  needBeach: 'The Story Lens works once you understand the place. Find the clues on the beach first.',
  zawadiHint: {
    beach: 'Look for sparkles on the sand. Walk up to one and press the action button.',
    tide: 'The tide chart is on the wooden post near the water.',
    reef: 'Follow the flat rocks out to the reef while the tide is low.',
    mosque: 'Walk up the hill to the Great Mosque. The dome room is at the far corner.',
    lens: 'Use the Story Lens. Press L, or the Lens button.',
    done: 'Look around, then use the Lens again to come back to today.',
  },
  amani: [
    'Hello! You look lost. I am Amani. I help the masons cut coral from the reef.',
    'The year is 1331, of course. Did you see the new domes? The sultan wants the finest mosque on the coast.',
    'They say a famous traveler is sailing here on the next monsoon wind. I hope he likes our town!',
  ],
  mason: ['Mind the fresh plaster! Lime takes time to dry.', 'We mix lime with sand and water, then spread it thin and smooth. That is what makes the walls so white.'],
  backToToday: 'Back to today. The ruins are the same stones you just saw new. Every clue is a piece of that story.',
} as const;

export type ClueId = 'coral' | 'lime' | 'bowl' | 'reef' | 'dome';

export interface Clue {
  id: ClueId;
  title: string;
  /** What the find is, shown on its card. */
  card: string;
  /** How we know, a short line for the Field Journal. */
  know: string;
  question: Question;
}

export const CLUES: Record<ClueId, Clue> = {
  coral: {
    id: 'coral',
    title: 'A cut coral block',
    card: 'This block was cut from coral, the stony stuff that grows in the sea. Builders on this coast made their walls from coral blocks.',
    know: 'The walls of the ruins are made of blocks just like this one.',
    question: {
      text: 'Fresh coral from the reef is soft. It gets hard as it dries. When was it easiest to cut?',
      options: [
        { text: 'Fresh from the reef, while it was still soft', correct: true, feedback: 'Right. Builders cut it fresh and soft, and it dried hard in the wall.' },
        { text: 'After it dried in the sun for a year', feedback: 'Dry coral is hard, so it would be much harder to cut.', misconception: 'harder-later' },
        { text: 'Only after it was burned in a fire', feedback: 'Burning coral turns it into white powder. You cannot cut blocks from powder.', misconception: 'burn-to-cut' },
      ],
      hints: ['Think about soft and hard. Which is easier to cut?', 'Clay is easy to shape before it dries, and hard after. Coral is like that.', 'The answer is: fresh from the reef, while it was still soft.'],
    },
  },
  lime: {
    id: 'lime',
    title: 'An old lime kiln',
    card: 'People burned coral in fires like this one. The fire turned the coral into white lime. They mixed the lime with sand and water.',
    know: 'Lime mortar holds the coral blocks of Kilwa together.',
    question: {
      text: 'What did builders use the lime mix for?',
      options: [
        { text: 'Sticking blocks together and coating walls', correct: true, feedback: 'Yes. Lime mortar glued the blocks, and lime plaster made the walls smooth and white.' },
        { text: 'Cooking food', feedback: 'Lime is not food. It was a building material.', misconception: 'lime-food' },
        { text: 'Painting the boats', feedback: 'Boats were made of wood and rope. Lime went into the walls.', misconception: 'lime-boats' },
      ],
      hints: ['Look at the walls of the ruins. What holds the blocks together?', 'Between each block there is a pale line. That line is the lime mix.', 'The answer is: sticking blocks together and coating walls.'],
    },
  },
  bowl: {
    id: 'bowl',
    title: 'A piece of a blue and white bowl',
    card: 'This broken piece came from a bowl made in China. Archaeologists find pieces like this all over Kilwa.',
    know: 'Traders brought bowls from China, beads from India and glass from Persia to this coast.',
    question: {
      text: 'What does a bowl from China, found at Kilwa, tell us?',
      options: [
        { text: 'Kilwa traded with faraway places', correct: true, feedback: 'Yes. Ships crossed the Indian Ocean, and bowls like this came with the trade.' },
        { text: 'People from China built Kilwa', feedback: 'One bowl does not show who built a town. The Swahili people who lived on this coast built Kilwa.', misconception: 'outsiders-built' },
        { text: 'The bowl floated here by itself', feedback: 'A bowl would sink! People carried it here on a ship.', misconception: 'floated' },
      ],
      hints: ['How could a bowl travel so far?', 'Picture a ship full of goods sailing from port to port.', 'The answer is: Kilwa traded with faraway places.'],
    },
  },
  reef: {
    id: 'reef',
    title: 'The reef at low tide',
    card: 'At low tide the reef comes out of the water. Builders came out here to collect coral, then carried the blocks back to shore.',
    know: 'Builders collected coral from the reefs at low tide.',
    question: {
      text: 'Why did builders come to the reef at low tide?',
      options: [
        { text: 'The water was out, so they could reach the coral', correct: true, feedback: 'Right. At high tide the coral is under the sea.' },
        { text: 'Coral only grows at night', feedback: 'Coral grows all the time. The tide is what matters here.', misconception: 'coral-night' },
        { text: 'The tide makes coral soft', feedback: 'Fresh coral is soft at any tide. Low tide just lets you reach it.', misconception: 'tide-soft' },
      ],
      hints: ['Where is the reef at high tide?', 'At high tide the reef is under the water. Now look around you.', 'The answer is: the water was out, so they could reach the coral.'],
    },
  },
  dome: {
    id: 'dome',
    title: 'Bowls in the dome',
    card: 'Bits of blue and white bowls are pressed into this old plaster. Experts know when bowls like these were made.',
    know: 'Bowls set into plaster help archaeologists date a building.',
    question: {
      text: 'Some bowls in a dome were made in the 1300s. What can we say about the dome?',
      options: [
        { text: 'It was built in the 1300s or later', correct: true, feedback: 'Right. The bowls had to exist before builders pressed them into the plaster.' },
        { text: 'It was built before 1300', feedback: 'Before 1300 those bowls were not made yet, so they could not be in the dome.', misconception: 'before-date' },
        { text: 'The bowls cannot tell us anything', feedback: 'They can! This is one way archaeologists find out when a building went up.', misconception: 'no-evidence' },
      ],
      hints: ['Which came first, the bowl or the dome it sits in?', 'You cannot press a bowl into wet plaster until the bowl exists.', 'The answer is: it was built in the 1300s or later.'],
    },
  },
};

export const BEACH_CLUES: ClueId[] = ['coral', 'lime', 'bowl'];

/** The dome puzzle: the three parts of the Great Dome, in building order. */
export const DOME_STEPS = [
  { id: 'room', label: 'A square room', why: 'Everything sits on the walls of the room, so they go up first.' },
  { id: 'arches', label: 'Small arches across the corners', why: 'A round dome cannot sit on a square room by itself. Arches across the corners make a round base.' },
  { id: 'dome', label: 'The round dome', why: 'Last comes the dome, made of coral and lime, about as thick as a big book is tall.' },
] as const;
export type DomeStepId = (typeof DOME_STEPS)[number]['id'];

export const DOME = {
  title: 'How was the Great Dome built?',
  intro: 'The Great Dome sits on a square room about 4 meters across. It may be the first real dome on the East African coast. Put its parts in the order the builders made them.',
  ask: 'What did the builders make next?',
  wrong: {
    room: 'The walls have to come first. There is nothing for anything else to rest on yet.',
    arches: 'The corner arches need walls under them first.',
    dome: 'A round dome on a square room would have nothing to hold its edges at the corners. What goes across the corners?',
  } as Record<DomeStepId, string>,
  done: 'That is how they did it: walls, corner arches, then the dome.',
};

export const OBJECTIVES = {
  look: 'Make your explorer',
  beach: (n: number) => `Find the clues on the beach (${n} of 3)`,
  tide: 'Check the tide chart on the post',
  reef: 'Walk out to the reef at low tide',
  mosque: 'Go up the hill to the Great Mosque',
  dome: 'Look closely in the dome room',
  lens: 'Use the Story Lens',
  done: 'Explore Kilwa in 1331',
} as const;

export const UI = {
  action: {
    coral: 'Look at the coral block',
    lime: 'Look at the old kiln',
    bowl: 'Pick up the bowl piece',
    tide: 'Read the tide chart',
    reef: 'Look at the reef',
    dome: 'Look at the dome',
    domePuzzle: 'Work out the dome',
    zawadi: 'Talk to Dr. Zawadi',
    amani: 'Talk to Amani',
    mason: 'Talk to Fundi Bakari',
  } as Record<string, string>,
  journal: 'Field Journal',
  journalEmpty: 'Your finds go here. Look for sparkles!',
  lens: 'Story Lens',
  lensToPast: 'See 1331',
  lensToToday: 'Back to today',
  year: { today: 'Today', past: 'The year 1331' },
  tideTitle: 'Tide chart',
  tideClose: 'Close',
  doneTitle: 'Test area finished',
  doneText: 'This is the end of the test area: the Landing Beach and the Great Mosque. The full game adds the town and market, the cliff-top palace, the harbor, a second island and a famous visitor.',
  keepExploring: 'Keep exploring',
  lookTitle: 'Make your explorer',
  lookGo: 'Start exploring',
  lookParts: { skin: 'Skin', outfit: 'Outfit color', hat: 'Hat', pack: 'Backpack' },
  hats: { sunhat: 'Sun hat', cap: 'Cap', wrap: 'Head wrap', none: 'No hat' } as Record<string, string>,
  keys: 'Walk: WASD or arrows, or click the ground. Turn the view: drag, or Q and R. Look or talk: E or Space. Story Lens: L. Journal: J.',
};
