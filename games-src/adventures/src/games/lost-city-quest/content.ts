import type { Question } from '../../kit/ui/talk';

/**
 * Every word Lost City Quest shows, in one place so it can be
 * read and checked on its own. Writing rule (the owner's, 2026-10-10):
 * short sentences, facts first, then one plain question, in words that
 * match the picture. No em dashes and no emoji.
 *
 * Facts and where they come from are in the plan ("Lost City Quest: game
 * plan", section Facts and sources): UNESCO World Heritage Centre, Archnet,
 * National Geographic, World History Encyclopedia, CyArk, Archaeology
 * magazine. Husuni Kubwa's storerooms, pool and stair: Archnet (sites/3780).
 */

export const TITLE = 'Lost City Quest';
export const PLACE = 'Kilwa Kisiwani';

export const CAST = {
  zawadi: { name: 'Dr. Zawadi Mbwana', role: 'Archaeologist', voice: 210 },
  kasa: { name: 'Kasa', role: 'Green sea turtle', voice: 330 },
  amani: { name: 'Amani', role: 'Apprentice coral cutter, 1331', voice: 280 },
  mason: { name: 'Fundi Bakari', role: 'Mason, 1331', voice: 170 },
  rehema: { name: 'Mama Rehema', role: 'Fish seller, 1331', voice: 240 },
  juma: { name: 'Juma', role: 'Mangrove pole cutter, 1331', voice: 190 },
  salim: { name: 'Nahodha Salim', role: 'Ship captain and trader, 1331', voice: 160 },
  halima: { name: 'Bi Halima', role: 'Keeper of the palace stores, 1331', voice: 230 },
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
    look: 'Look for sparkles on the sand. Walk up to one and press the action button.',
    beach: 'Look for sparkles on the sand. Walk up to one and press the action button.',
    tide: 'The tide chart is on the wooden post near the water.',
    reef: 'Follow the flat rocks out to the reef while the tide is low.',
    beachTalk: 'Come and talk to me about the beach.',
    mosque: 'Walk up the hill to the Great Mosque. The dome room is at the far corner.',
    dome: 'Look closely at the dome room, in the far corner of the mosque.',
    lens: 'Use the Story Lens. Press L, or the Lens button.',
    mosqueTalk: 'Use the Story Lens to come back to today, then come and talk to me.',
    town: 'The old town is west of the mosque. Dig at the little mounds, and look up at the walls.',
    market: 'Stand in the old market square, between the houses, and use the Story Lens.',
    trade: 'Amani needs bowls. Every trader in the market wants something different. Who has what?',
    tradeBack: 'Use the Story Lens to come back to today, then come and talk to me.',
    townTalk: 'Come and talk to me about the town.',
    palace: 'The palace is far to the east, on the cliff. Follow the road past the mosque.',
    palaceTide: 'There is a tide chart on a post on the beach, below the palace road. Find low tide.',
    stair: 'At low tide, walk east along the rocks under the cliff. The stair goes up from there.',
    palaceFinds: 'Look around the palace: the pool, the low walls in the east wing, and the dark storerooms.',
    plan: 'Come and help me read the palace plan.',
    palaceLens: 'Use the Story Lens here in the palace.',
    palaceTalk: 'Use the Story Lens to come back to today, then come and talk to me.',
    done: 'The whole island is yours to explore. Use the Story Lens anywhere.',
  },
  amani: [
    'Hello! You look lost. I am Amani. I help the masons cut coral from the reef.',
    'The year is 1331, of course. Did you see the new domes? The sultan wants the finest mosque on the coast.',
    'They say a famous traveler is sailing here on the next monsoon wind. I hope he likes our town!',
  ],
  mason: ['Mind the fresh plaster! Lime takes time to dry.', 'We mix lime with sand and water, then spread it thin and smooth. That is what makes the walls so white.'],
  backToToday: 'Back to today. The ruins are the same stones you just saw new. Every clue is a piece of that story.',

  // ── The old town and the market ──
  trowelGive: [
    'Next is the old stone town, just west of the mosque. People lived and traded there.',
    'Archaeologists dig slowly, one thin layer at a time, so nothing gets broken or lost.',
    'Here is a trowel and a brush. Look for the little mounds of sand.',
  ],
  townClues: 'You found every clue in the town. Now find the old market square, then use the Story Lens.',
  amaniMarket: [
    'You again! Welcome to the market.',
    'The masons need blue and white bowls to press into the new dome. Can you help me get some?',
    'Here are some copper coins of Kilwa, in a little pouch. Talk to the traders and find out who wants what.',
  ],
  amaniThanks: [
    'Bowls from China! The masons will be so happy. Thank you!',
    'That was a lot of trading for a few bowls. Every trader wanted something different.',
  ],
  amaniWaiting: 'The bowls are with Nahodha Salim, the captain by the big stall. Find out what each trader wants.',
  tradeBack: 'Go back to today and tell Dr. Zawadi what you saw. Use the Story Lens.',
  zawadiTrade: 'You traded in the market of 1331? Then let us put it on a map. Where did all those goods come from?',
  mapGive: 'Keep this trade map. You can open it any time with the Map button.',

  // ── The palace road ──
  palaceGo: [
    'Last for today: Husuni Kubwa, the great palace on the cliff to the east.',
    'A sultan of Kilwa had it built in the early 1300s. Follow the road east.',
  ],
  thicket: [
    'Oh dear. Thorny bushes have grown over the road. Nobody can get through here.',
    'Long ago, visitors came to the palace by boat and climbed a stair cut into the cliff, straight up from the sea.',
    'The foot of that stair is under water at high tide. There is a tide chart on the post down on the beach.',
  ],
  tide2Open: 'Low tide! The rocks at the foot of the cliff are out of the water. Follow them east to the stair.',
  kasaCliff: 'The cliff is very tall. Stay on the dry rocks and look for the steps.',
  palaceArrive: [
    'You came up the sea stair! That is how important visitors arrived 700 years ago.',
    'I came round by the road and cut a way through the bushes for us, so we can walk back.',
    'Some rooms here are very dark. Take this lantern.',
  ],
  palaceClues: 'You found every clue in the palace. Come and help me read its plan.',
  palacePlanDone: 'Now use the Story Lens here, and see the palace in 1331.',
  halima: [
    'Welcome to the palace of the sultan. Mind the workers in the east wing!',
    'The storerooms are full of cloth, beads and bowls from across the sea, and gold from the south.',
    'The sultan wants the biggest palace on the whole coast. Building it takes a very long time.',
  ],
  builder: 'More coral blocks! This wing still needs its walls built up, then the roof.',
  halfDone: [
    'You have seen the beach, the mosque, the town and the palace. You read every clue like a real archaeologist.',
    'Take your own tide chart, so you can check the tide anywhere.',
  ],
} as const;

/** What each trader in the market has, and what they want for it. */
export type Good = 'coins' | 'fish' | 'poles' | 'bowls';
export const GOODS: Record<Good, string> = {
  coins: 'copper coins',
  fish: 'fresh fish',
  poles: 'mangrove poles',
  bowls: 'blue and white bowls',
};
export type TraderId = 'rehema' | 'juma' | 'salim';
export const TRADERS: Record<TraderId, { has: Good; wants: Good; ask: string; deal: string; done: string }> = {
  rehema: {
    has: 'fish',
    wants: 'coins',
    ask: 'Fresh fish, caught this morning! I sell it for copper coins, like everyone in town.',
    deal: 'Two copper coins? Here is your fish. Mind, it is slippery!',
    done: 'Enjoy the fish! The boats will bring more tomorrow.',
  },
  juma: {
    has: 'poles',
    wants: 'fish',
    ask: 'I cut mangrove poles in the creeks on the mainland. They are long and straight. I will swap some for a fresh fish for my family.',
    deal: 'A fish! My family will eat well tonight. Take these poles.',
    done: 'Those poles will hold up a strong roof one day.',
  },
  salim: {
    has: 'bowls',
    wants: 'poles',
    ask: 'I sail my dhow here on the monsoon wind. I have blue and white bowls from China. Where I come from, long straight wood is hard to find. I want mangrove poles for roofs back home.',
    deal: 'Fine poles! A fair trade. Here are the bowls. Carry them carefully.',
    done: 'When the wind turns, I will sail home with the poles.',
  },
};

export type ClueId = 'coral' | 'lime' | 'bowl' | 'reef' | 'dome' | 'coin' | 'bead' | 'poles' | 'stair' | 'pool' | 'unfinished' | 'store';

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
  coin: {
    id: 'coin',
    title: 'A copper coin of Kilwa',
    card: 'A small copper coin, green with age. It was made for Kilwa, with a sultan\'s name on it. Kilwa made its own coins for hundreds of years.',
    know: 'Kilwa coins have been found up and down the coast, and even at Great Zimbabwe, far inland.',
    question: {
      text: 'This coin was made for Kilwa, with its ruler\'s name on it. What does that tell us?',
      options: [
        { text: 'Kilwa had its own rulers and its own money', correct: true, feedback: 'Yes. Making coins takes a strong, rich town with leaders, and Kilwa was one.' },
        { text: 'Kilwa had no money at all', feedback: 'This coin is money! People in Kilwa used coins to buy and sell.', misconception: 'no-money' },
        { text: 'People from far away ruled Kilwa', feedback: 'The name on the coin is Kilwa\'s own sultan. Kilwa ruled itself.', misconception: 'outsiders-built' },
      ],
      hints: ['Who makes money for a town?', 'Today, a country puts its own name and leaders on its coins.', 'The answer is: Kilwa had its own rulers and its own money.'],
    },
  },
  bead: {
    id: 'bead',
    title: 'A glass bead from India',
    card: 'A tiny glass bead. Beads like this were made in India. Traders brought fine cloth and glass beads across the ocean to Kilwa.',
    know: 'Kilwa traded gold from inland Africa for cloth and beads from India.',
    question: {
      text: 'Traders brought beads and cloth to Kilwa. What did they want back?',
      options: [
        { text: 'Gold that came to Kilwa from inland Africa', correct: true, feedback: 'Yes. Gold from the south made Kilwa the richest town on the coast.' },
        { text: 'Nothing. The beads were free gifts', feedback: 'Traders sailed for months. They came to trade, not to give things away.', misconception: 'gifts' },
        { text: 'Snow from the mountains', feedback: 'Snow would melt long before a ship got anywhere! Think of something that keeps.', misconception: 'snow' },
      ],
      hints: ['A trade is a swap. Both sides get something.', 'What did Kilwa have that faraway traders wanted? Think of something shiny that came from the south.', 'The answer is: gold that came to Kilwa from inland Africa.'],
    },
  },
  poles: {
    id: 'poles',
    title: 'Holes for mangrove poles',
    card: 'A row of square holes, high up in this wall. Each hole held the end of a mangrove pole. The poles held up a flat roof of coral and lime.',
    know: 'Builders used mangrove poles for roofs, and Kilwa also sold poles to traders.',
    question: {
      text: 'The holes are in one straight row, high up the wall. What were the poles for?',
      options: [
        { text: 'Holding up a roof or an upper floor', correct: true, feedback: 'Right. Poles laid side by side across the room held up a flat roof.' },
        { text: 'Hanging up fishing nets to dry', feedback: 'Nets dried outside, by the sea. These holes are inside a room, in a row near the top.', misconception: 'nets' },
        { text: 'Climbing up the wall like a ladder', feedback: 'A ladder would go up and down. These holes go across, all at one height.', misconception: 'ladder' },
      ],
      hints: ['Look up. What is missing from this room?', 'The room has no roof now. Long ago, something rested on top of these walls.', 'The answer is: holding up a roof or an upper floor.'],
    },
  },
  stair: {
    id: 'stair',
    title: 'The stair from the sea',
    card: 'These steps are carved out of the cliff. They wind up from the beach to the palace gate.',
    know: 'Today, the stair from the water is still one way to reach Husuni Kubwa.',
    question: {
      text: 'Why did the palace have a grand stair straight up from the sea?',
      options: [
        { text: 'Visitors and goods arrived by boat', correct: true, feedback: 'Yes. Kilwa was a town of the sea. Guests and trade goods came in on boats.' },
        { text: 'So people could go swimming every morning', feedback: 'Maybe some did! But a grand stair at a palace gate is for arriving.', misconception: 'swimming' },
        { text: 'There was no other way onto the cliff', feedback: 'There was a road from town too. We came round it today. The sea stair was the grand way in.', misconception: 'only-way' },
      ],
      hints: ['How did people travel up and down this coast?', 'Think of the dhows in the bay, with their big sails.', 'The answer is: visitors and goods arrived by boat.'],
    },
  },
  pool: {
    id: 'pool',
    title: 'The eight-sided pool',
    card: 'A pool with eight sides, about 8 meters across, cut into its own court. It had steps and seats, and a drain that let the water out over the cliff.',
    know: 'Hardly any building on this coast had a pool like it.',
    question: {
      text: 'A pool this big took a lot of work and a lot of water. What does it tell us about the person who built it?',
      options: [
        { text: 'They were very rich and powerful', correct: true, feedback: 'Yes. Only someone with great wealth and many workers could build this.' },
        { text: 'They were poor and had no water', feedback: 'Filling a big pool with water was a sign of having plenty, not little.', misconception: 'poor' },
        { text: 'It tells us nothing', feedback: 'Every part of a building is a clue. A huge pool says something about its owner.', misconception: 'no-evidence' },
      ],
      hints: ['Who could afford something this big?', 'Think of the work: cutting stone, plastering, carrying water to a cliff top.', 'The answer is: they were very rich and powerful.'],
    },
  },
  unfinished: {
    id: 'unfinished',
    title: 'Walls that stop short',
    card: 'The walls of this wing stop low. There is no plaster, no floor and no sign of a roof. The rest of the palace has all three.',
    know: 'Husuni Kubwa was lived in for only a short time, and parts of it were never finished.',
    question: {
      text: 'These walls never got plaster, a floor or a roof. What does that tell us?',
      options: [
        { text: 'Building stopped before this part was finished', correct: true, feedback: 'Right. The builders never got this far. The palace was left unfinished.' },
        { text: 'A storm knocked the walls down last year', feedback: 'Fallen walls leave piles of blocks and plaster. These walls were simply never built up.', misconception: 'storm' },
        { text: 'People liked short walls with no roof', feedback: 'The rest of the palace has tall walls and roofs. This part was not done.', misconception: 'liked-short' },
      ],
      hints: ['Compare this wing with the rooms around the court.', 'The other rooms have plaster and tall walls. These are bare and low.', 'The answer is: building stopped before this part was finished.'],
    },
  },
  store: {
    id: 'store',
    title: 'A dark storeroom',
    card: 'A long, narrow room, lit only by small square holes in the walls. Rows of rooms like this stand around one of the palace courts.',
    know: 'Archaeologists think rooms like these stored trade goods, so that court was a center of trade.',
    question: {
      text: 'There are many small, dark rooms, each with one door, around one court. What were they most likely for?',
      options: [
        { text: 'Storing goods for trade', correct: true, feedback: 'That is what archaeologists think. Cloth, beads and bowls could be kept safe and dry here.' },
        { text: 'Bedrooms for the sultan\'s guests', feedback: 'Guest rooms would have more light and nicer plaster. These rooms are plain and dark.', misconception: 'bedrooms' },
        { text: 'Keeping animals', feedback: 'There is no sign of animals here, and the doors open onto a fine court.', misconception: 'animals' },
      ],
      hints: ['What does a busy trading town need lots of?', 'Goods arrive by ship and wait to be sold. Where do you keep them?', 'The answer is: storing goods for trade.'],
    },
  },
};

export const BEACH_CLUES: ClueId[] = ['coral', 'lime', 'bowl'];
export const TOWN_CLUES: ClueId[] = ['coin', 'bead', 'poles'];
export const PALACE_CLUES: ClueId[] = ['stair', 'pool', 'unfinished', 'store'];
/** Clues found by digging with the trowel and brush. */
export const DIG_CLUES: ClueId[] = ['coin', 'bead'];
/** Where to look for each clue, for the Field Journal's empty pages. */
export const WHERE: Record<ClueId, string> = {
  coral: 'On the beach, by the old house.',
  lime: 'On the beach, west of the old house.',
  bowl: 'On the beach, near the water.',
  reef: 'Out on the reef, at low tide.',
  dome: 'In the room of the Great Dome.',
  coin: 'Dig in the old market square.',
  bead: 'Dig inside a house in the old town.',
  poles: 'High on a wall in the old town.',
  stair: 'At the top of the stair from the sea.',
  pool: 'In the palace, by the pool.',
  unfinished: 'In the east wing of the palace.',
  store: 'In a dark room of the palace.',
};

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

/** The talk-it-through question at the end of each area: Dr. Zawadi asks for a reason, not just an answer. */
export type AreaId = 'beach' | 'mosque' | 'town' | 'palace';
export const AREA_NAMES: Record<AreaId, string> = { beach: 'The Landing Beach', mosque: 'The Great Mosque', town: 'The old town and market', palace: 'Husuni Kubwa' };
export const TALKS: Record<AreaId, { lead: string; question: Question }> = {
  beach: {
    lead: 'Before we go up the hill, a question to think about.',
    question: {
      text: 'The walls of Kilwa are made of coral and lime. What is the best reason the builders chose them?',
      options: [
        { text: 'Coral and lime were close by, on the reef and the shore', correct: true, feedback: 'Yes. Builders used what the sea gave them, right next to the town.' },
        { text: 'Stone had to come from far away, so coral was a gift', feedback: 'The coral came from the reef right here. Nobody had to bring it from far away.', misconception: 'far-stone' },
        { text: 'Coral is the only thing anyone can build with', feedback: 'People build with wood, mud, stone and more. Here, coral was the handy choice.', misconception: 'only-coral' },
      ],
      hints: ['Where did the coral and the lime come from?', 'Think of the reef and the kiln you just saw on the beach.', 'The answer is: coral and lime were close by, on the reef and the shore.'],
    },
  },
  mosque: {
    lead: 'One more thing to think about.',
    question: {
      text: 'The mosque is a ruin, but people on the island still pray here today. What does that tell us?',
      options: [
        { text: 'The people of Kilwa never vanished. Their town lives on', correct: true, feedback: 'Right. A ruin does not mean the people are gone. A village still lives on this island.' },
        { text: 'Everyone left long ago and nobody lives here', feedback: 'People still live here and still use the mosque. Ruins can be part of living places.', misconception: 'vanished' },
        { text: 'The mosque was built last year', feedback: 'It was begun about a thousand years ago. Old buildings can still be used today.', misconception: 'new-building' },
      ],
      hints: ['Who uses this mosque today?', 'Dr. Zawadi said people on the island still pray here.', 'The answer is: the people of Kilwa never vanished. Their town lives on.'],
    },
  },
  town: {
    lead: 'Now, think like an archaeologist.',
    question: {
      text: 'Many Kilwa coins have been dug up at Great Zimbabwe, far inland. What is the best explanation?',
      options: [
        { text: 'People traded between the coast and inland Africa', correct: true, feedback: 'Yes. Gold came down to the coast, and coins and goods went back up. Many coins point to steady trade.' },
        { text: 'One traveler dropped them by accident', feedback: 'One person might drop one coin. Many coins found in a place point to lots of trade.', misconception: 'one-traveler' },
        { text: 'Great Zimbabwe made Kilwa\'s coins', feedback: 'The coins carry the names of Kilwa\'s own sultans. Kilwa made them.', misconception: 'wrong-maker' },
      ],
      hints: ['Is it one coin or many?', 'Remember the gold that came to Kilwa from the south. What might have gone back?', 'The answer is: people traded between the coast and inland Africa.'],
    },
  },
  palace: {
    lead: 'A last question about the palace.',
    question: {
      text: 'We know building stopped before the palace was finished. Do we know why?',
      options: [
        { text: 'Not for sure. We say what the clues show and keep asking', correct: true, feedback: 'That is how archaeologists work. One idea is that the sultan tried to build too much, but nobody knows for certain.' },
        { text: 'Yes. A dragon scared the builders away', feedback: 'There were no dragons! We only say what the evidence can show.', misconception: 'made-up' },
        { text: 'Yes. The builders forgot about it', feedback: 'Nothing we found tells us that. When clues are missing, it is fine to say we are not sure.', misconception: 'guess-as-fact' },
      ],
      hints: ['Did we find a clue that tells us why work stopped?', 'Sometimes the honest answer is that we do not know yet.', 'The answer is: not for sure. We say what the clues show and keep asking.'],
    },
  },
};

/** The trade map: where each good in the market came from, or went to. */
export type PlaceId = 'zimbabwe' | 'india' | 'china' | 'arabia';
export const TRADE_MAP = {
  title: 'Trade map',
  intro: 'Kilwa sat in the middle of a huge trading world. Match each good to the place it came from or went to.',
  places: {
    zimbabwe: 'Great Zimbabwe, inland, through the port of Sofala',
    india: 'India, across the ocean',
    china: 'China, far to the east',
    arabia: 'Arabia, to the north',
  } as Record<PlaceId, string>,
  goods: [
    { id: 'gold', label: 'Gold', from: 'zimbabwe' as PlaceId, why: 'Gold came from the lands of Great Zimbabwe, down to the port of Sofala, then up the coast to Kilwa.' },
    { id: 'cloth', label: 'Cloth and glass beads', from: 'india' as PlaceId, why: 'Fine cloth and glass beads came across the ocean from India.' },
    { id: 'bowls', label: 'Blue and white bowls', from: 'china' as PlaceId, why: 'Bowls came from China, passing from ship to ship and port to port.' },
    { id: 'poles', label: 'Mangrove poles (going out)', from: 'arabia' as PlaceId, why: 'Kilwa sold mangrove poles. Traders like Nahodha Salim took them north for building.' },
  ],
  pick: 'Pick a good, then the place it goes with.',
  wrong: 'Not that one. Look at the hint for that good and try another place.',
  done: 'You matched them all. Kilwa connected Africa with lands all around the ocean.',
};

/** The palace plan puzzle: label each part of the foundations, seen from above. */
export type PlanZone = 'stores' | 'pool' | 'court' | 'stair';
export const PLAN = {
  title: 'Read the palace plan',
  intro: 'Archaeologists draw a plan of a ruin from above. Here is Husuni Kubwa. Label each part with what you found there.',
  zones: {
    stores: { label: 'Storerooms', clue: 'A row of narrow rooms, each with one door.' },
    pool: { label: 'The eight-sided pool', clue: 'Look for the shape with eight sides.' },
    court: { label: 'The big courtyard', clue: 'The wide open space in the middle.' },
    stair: { label: 'The stair from the sea', clue: 'It leads down over the cliff edge, to the water.' },
  } as Record<PlanZone, { label: string; clue: string }>,
  pick: 'Pick a label, then the part of the plan it goes with.',
  wrong: 'Not there. Read the clue on the label again.',
  done: 'Your plan is complete. You read a ruin from its foundations!',
};

export const OBJECTIVES = {
  look: 'Make your explorer',
  beach: (n: number) => `Find the clues on the beach (${n} of 3)`,
  tide: 'Check the tide chart on the post',
  reef: 'Walk out to the reef at low tide',
  beachTalk: 'Talk to Dr. Zawadi',
  mosque: 'Go up the hill to the Great Mosque',
  dome: 'Look closely in the dome room',
  lens: 'Use the Story Lens',
  mosqueTalk: 'Come back to today and talk to Dr. Zawadi',
  town: (n: number) => `Find the clues in the old town, west of the mosque (${n} of 3)`,
  market: 'Use the Story Lens in the old market square',
  trade: 'Help Amani trade for bowls in the market',
  tradeBack: 'Come back to today and talk to Dr. Zawadi',
  townTalk: 'Talk to Dr. Zawadi',
  palace: 'Follow the road east to the palace',
  palaceTide: 'Set the tide chart on the post by the cliff',
  stair: 'Follow the rocks under the cliff to the sea stair',
  palaceFinds: (n: number) => `Find the clues in the palace (${n} of 4)`,
  plan: 'Talk to Dr. Zawadi in the palace courtyard',
  palaceLens: 'Use the Story Lens in the palace',
  palaceTalk: 'Come back to today and talk to Dr. Zawadi',
  done: 'Explore Kilwa, today and in 1331',
} as const;

/** Stars open new looks for your explorer. */
export const LOOK_UNLOCKS: Array<{ stars: number; part: 'hat' | 'outfit' | 'pack'; value: string | number; label: string }> = [
  { stars: 3, part: 'hat', value: 'kofia', label: 'a kofia cap' },
  { stars: 6, part: 'outfit', value: 0xe07b2c, label: 'a sunset orange outfit' },
  { stars: 9, part: 'pack', value: 0x6d3f9e, label: 'a purple backpack' },
  { stars: 12, part: 'outfit', value: 0xc9a227, label: 'a gold outfit' },
];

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
    coin: 'Dig here',
    bead: 'Dig here',
    poles: 'Look at the holes in the wall',
    tide2: 'Read the tide chart',
    thicket: 'Look at the bushes',
    stair: 'Look at the stair',
    pool: 'Look at the pool',
    unfinished: 'Look at the low walls',
    store: 'Look in the dark room',
    rehema: 'Talk to Mama Rehema',
    juma: 'Talk to Juma',
    salim: 'Talk to Nahodha Salim',
    halima: 'Talk to Bi Halima',
    builder: 'Talk to the builder',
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
  halfTitle: 'Half 1 finished',
  halfText: 'You explored the Landing Beach, the Great Mosque, the old town and market, and Husuni Kubwa. The rest of the game adds the harbor, a second island town, and a famous traveler who visited Kilwa in 1331. Your game is saved, and the whole island stays open to explore.',
  keepExploring: 'Keep exploring',
  map: 'Map',
  mapTitle: 'Kilwa Kisiwani',
  mapNote: 'Places turn from gray to color when you have worked them out. The gold dot is you.',
  tradeTab: 'Trade map',
  islandTab: 'Island',
  stars: 'Stars',
  starsNote: 'Each place has three stars: find all its clues, solve its puzzle, and answer Dr. Zawadi\'s last question.',
  locked: (n: number) => `${n} stars`,
  unlocked: (label: string) => `New look unlocked: ${label}!`,
  menu: 'Menu',
  tideTool: 'Tide',
  carry: (g: string) => `You carry: ${g}`,
  dig: { title: 'Dig carefully', intro: 'Brush away one thin layer at a time.', brush: 'Brush', found: 'You found something!', layers: (n: number) => `Layers left: ${n}` },
  tooDark: 'It is too dark in there to see anything.',
  thicketDone: 'The way through the bushes is clear now.',
  title: 'Lost City Quest',
  subtitle: 'Kilwa Kisiwani, today and in 1331',
  intro: [
    'Explore the real ruins of Kilwa Kisiwani, an island town off the coast of Tanzania. Find clues like an archaeologist, solve puzzles, and use the Story Lens to see the town as it was in 1331.',
    'Grades 3 to 5. Half 1: the Landing Beach, the Great Mosque, the old town and market, and Husuni Kubwa, the palace on the cliff.',
  ],
  lookTitle: 'Make your explorer',
  lookGo: 'Start exploring',
  lookParts: { skin: 'Skin', outfit: 'Outfit color', hat: 'Hat', pack: 'Backpack' },
  hats: { sunhat: 'Sun hat', cap: 'Cap', wrap: 'Head wrap', kofia: 'Kofia cap', none: 'No hat' } as Record<string, string>,
  keys: 'Walk: WASD or arrows, or click the ground. Turn the view: drag, or Q and R. Look or talk: E or Space. Story Lens: L. Journal: J. Map: Tab. Sound: M.',
};
