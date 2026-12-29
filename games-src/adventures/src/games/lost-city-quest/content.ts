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
  mwana: { name: 'Bi Mwana', role: 'Head of a family, Songo Mnara', voice: 225 },
  battuta: { name: 'Ibn Battuta', role: 'Traveler from Morocco, 1331', voice: 150 },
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
    harbor: 'The harbor is at the west end of the beach. Look at the boat on the sand and the flag on the pier.',
    harborLens: 'Use the Story Lens here. Nahodha Salim should be by his dhow on the pier.',
    harborTalk: 'Use the Story Lens to come back to today, then come and talk to me.',
    sail: 'Walk to the end of the harbor pier. Kasa will show the way to Songo Mnara.',
    songo: 'Look around the family house: the court by the door, the niches in the main room, and dig in the back room.',
    house: 'Come and help me name the rooms of the house.',
    songoLens: 'Use the Story Lens here on Songo Mnara.',
    songoTalk: 'Use the Story Lens to come back to today, then come and talk to me.',
    sailHome: 'Walk to the end of the pier to sail back to Kilwa.',
    traveler: 'Go to the harbor and use the Story Lens. The traveler is just arriving.',
    finaleTalk: 'Use the Story Lens to come back to today, then come and talk to me.',
    museum: 'Come and find me by the museum cases on the beach.',
    done: 'Both islands are yours to explore. Use the Story Lens anywhere.',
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
    'Next, the harbor, at the west end of the beach. Kilwa grew rich from the sea, and the harbor is where it all came in.',
  ],

  // ── The harbor ──
  harborClues: 'You found both clues at the harbor. Now use the Story Lens here, and see the harbor in 1331.',
  salimHarbor: [
    'You again, my friend! The poles are loaded. My dhow is ready.',
    'But a captain cannot just sail away. The wind decides when we go. Help me plan my trip to India and back.',
  ],
  salimDone: 'A good plan! I will sail with the wind, and be back when it turns. Safe travels to you too.',
  boatGive: [
    'You planned a trip across the ocean! Now let us make a short one.',
    'Songo Mnara is a smaller town on an island close by. Kasa knows the way through the reefs. Walk to the end of the pier when you are ready.',
  ],
  sailing: 'Kasa swims ahead and shows the way.',
  // ── Songo Mnara ──
  songoArrive: [
    'This is Songo Mnara. People from Kilwa built this town in the 1300s.',
    'It was planned and built quickly, with stone houses, a palace and several mosques. Most of it is in ruins now.',
    'Let us look inside a family house, room by room.',
  ],
  songoClues: 'You found every clue in the house. Come and help me name its rooms.',
  songoPlanDone: 'Now use the Story Lens and see the town when it was busy, in the late 1300s.',
  mwana: [
    'Welcome to our home! Come up the steps into the court. This is where we greet guests.',
    'Traders from Kilwa and from far away sit here and talk business with my family.',
    'The bowls in the niches came from China. They show our guests that we do well.',
  ],
  songoBack: 'Use the Story Lens to come back to today, then come and talk to me.',
  sailBack: 'Walk to the end of the pier to sail back to Kilwa.',
  // ── The finale ──
  travelerNews: [
    'One more thing. In 1331, a famous traveler came to Kilwa. His name was Ibn Battuta, and he came from Morocco.',
    'He wrote a book about his travels, and his words about Kilwa still help historians today.',
    'Go to the harbor and use the Story Lens. You can be the one who shows him around.',
  ],
  battutaHello: [
    'Peace be with you! I am Ibn Battuta. I have traveled from Morocco across many lands, and now down this coast by ship.',
    'They tell me you know this town well. I write down everything I learn. Will you answer my questions?',
  ],
  battutaDone: [
    'Thank you! I will write that Kilwa is a very fine town, well built, and that your sultan is known for his gifts and his generosity.',
  ],
  battutaNote: 'What Ibn Battuta says here is based on his own book about his travels, put in simple words.',
  battutaAfter: 'Thank you again, my friend. I will remember Kilwa.',
  museumIntro: [
    'You showed Ibn Battuta around Kilwa! Now let us share what you found with everyone.',
    'Help me set up a small museum display. Put each find in the right case.',
  ],
  ending: [
    'Wonderful. Visitors will learn so much from your display.',
    'You found the clues, read them carefully, and checked them against each other. That is exactly what archaeologists and historians do.',
    'The whole island is yours to explore, today and long ago. Asante sana. That means thank you very much.',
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

export type ClueId = 'coral' | 'lime' | 'bowl' | 'reef' | 'dome' | 'coin' | 'bead' | 'poles' | 'stair' | 'pool' | 'unfinished' | 'store' | 'boat' | 'wind' | 'court' | 'niche' | 'cache';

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
  boat: {
    id: 'boat',
    title: 'A wooden boat on the beach',
    card: 'Boat builders are making this wooden boat by hand, plank by plank. People on this coast have built boats and sailed them for hundreds of years.',
    know: 'Sailing skills on this coast are very old, and people still use them today.',
    question: {
      text: 'People here still build and sail wooden boats, like long ago. What does that tell us?',
      options: [
        { text: 'Sailing skills were passed down through many generations', correct: true, feedback: 'Yes. Grandparents taught parents, and parents taught children, for hundreds of years.' },
        { text: 'Nobody here knows about modern boats', feedback: 'People here know modern boats too. Wooden boats are still useful and well made.', misconception: 'old-means-behind' },
        { text: 'The boat was left here in 1331', feedback: 'A wooden boat would rot away in 700 years. This one is new. The skill is what is old.', misconception: 'old-boat' },
      ],
      hints: ['Is the boat old, or is the skill old?', 'Think of something your family has done the same way for a long time.', 'The answer is: sailing skills were passed down through many generations.'],
    },
  },
  wind: {
    id: 'wind',
    title: 'The wind flag',
    card: 'This flag shows which way the wind blows. Here, the wind changes with the seasons. From about December to March it blows from the northeast. From about June to September it blows from the southwest.',
    know: 'Seasonal winds called monsoons carried ships between Africa, Arabia and India.',
    question: {
      text: 'From December to March, the wind blows from the northeast, from India toward Africa. Which trip is easy then?',
      options: [
        { text: 'Sailing from India to East Africa', correct: true, feedback: 'Right. The wind pushes ships from India toward Africa at that time of year.' },
        { text: 'Sailing from East Africa to India', feedback: 'That would mean sailing straight into the wind. Ships waited for the wind to turn.', misconception: 'against-wind' },
        { text: 'Any trip at all', feedback: 'Sailing ships need the wind behind them. The direction matters.', misconception: 'any-time' },
      ],
      hints: ['The wind blows from India toward Africa. Which way does a sail get pushed?', 'A sail is pushed the same way the wind is going.', 'The answer is: sailing from India to East Africa.'],
    },
  },
  court: {
    id: 'court',
    title: 'The stepped court',
    card: 'Just inside the door is a sunken court with steps. Families in Songo Mnara greeted their guests here, often traders who came to do business.',
    know: 'The front court of a stone house was a place to welcome visitors, especially traveling merchants.',
    question: {
      text: 'The first room inside the door is an open court with steps, near the street. Who was it most likely for?',
      options: [
        { text: 'Guests and visitors, like traders', correct: true, feedback: 'Yes. Guests were welcomed at the front, and the private rooms were further in.' },
        { text: 'Only the family, for sleeping', feedback: 'Sleeping rooms were deeper inside the house, away from the door.', misconception: 'sleeping' },
        { text: 'Animals', feedback: 'There is no sign of animals. This court has steps and fine plaster, made for people.', misconception: 'animals' },
      ],
      hints: ['Where would you meet someone who is not part of your family?', 'This room is right by the door, the easiest place for a visitor to reach.', 'The answer is: guests and visitors, like traders.'],
    },
  },
  niche: {
    id: 'niche',
    title: 'Carved wall niches',
    card: 'Little arched shelves are cut into the wall of the main room. Doorways and niches like these were carved from big blocks of coral.',
    know: 'Families showed fine things, like bowls from China, in carved niches on their walls.',
    question: {
      text: 'The main room has carved niches, and bowls from China were found nearby. Why put bowls in the niches?',
      options: [
        { text: 'To show them off, like a display shelf', correct: true, feedback: 'That is what archaeologists think. Fine bowls on show told guests the family did well.' },
        { text: 'To keep rain off the bowls', feedback: 'The niches are inside a room with a roof. They were for showing, not for shelter.', misconception: 'rain' },
        { text: 'To hide the bowls from the family', feedback: 'Niches are open shelves. Anything in them is easy to see.', misconception: 'hide' },
      ],
      hints: ['Are the niches open or closed?', 'Think of how people show special things at home today.', 'The answer is: to show them off, like a display shelf.'],
    },
  },
  cache: {
    id: 'cache',
    title: 'Coins under the floor',
    card: 'A small pot of coins, buried under the floor when the house was built. Some stone houses here had coins placed in their foundations.',
    know: 'Coins from Kilwa are found in Songo Mnara houses, in stone houses and in earth houses too.',
    question: {
      text: 'These coins carry the names of Kilwa\'s sultans. Coins were buried when the house was built. What can that help archaeologists find out?',
      options: [
        { text: 'About when the house was built', correct: true, feedback: 'Yes. If we know when a sultan ruled, his coins help date the building, just like the bowls in the dome.' },
        { text: 'The name of the family\'s pet', feedback: 'The coins carry sultans\' names, not pets\' names!', misconception: 'pet' },
        { text: 'Nothing, coins are just money', feedback: 'Money is a great clue. It carries names and dates we can check.', misconception: 'no-evidence' },
      ],
      hints: ['What is written on the coins?', 'Remember the bowls in the Great Dome. A thing with a known date helps date the building around it.', 'The answer is: about when the house was built.'],
    },
  },
};

export const BEACH_CLUES: ClueId[] = ['coral', 'lime', 'bowl'];
export const TOWN_CLUES: ClueId[] = ['coin', 'bead', 'poles'];
export const PALACE_CLUES: ClueId[] = ['stair', 'pool', 'unfinished', 'store'];
export const HARBOR_CLUES: ClueId[] = ['boat', 'wind'];
export const SONGO_CLUES: ClueId[] = ['court', 'niche', 'cache'];
/** Clues found by digging with the trowel and brush. */
export const DIG_CLUES: ClueId[] = ['coin', 'bead', 'cache'];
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
  boat: 'On the beach at the harbor.',
  wind: 'On the harbor pier.',
  court: 'Just inside a house on Songo Mnara.',
  niche: 'In the main room of a house on Songo Mnara.',
  cache: 'Dig in the back room of a house on Songo Mnara.',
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
export type AreaId = 'beach' | 'mosque' | 'town' | 'palace' | 'harbor' | 'songo' | 'finale';
export const AREA_NAMES: Record<AreaId, string> = {
  beach: 'The Landing Beach',
  mosque: 'The Great Mosque',
  town: 'The old town and market',
  palace: 'Husuni Kubwa',
  harbor: 'The harbor',
  songo: 'Songo Mnara',
  finale: 'The traveler',
};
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
  harbor: {
    lead: 'Think about what the winds meant for traders.',
    question: {
      text: 'Ships could only cross the ocean when the wind blew the right way. What did that mean for traders?',
      options: [
        { text: 'They planned ahead, and often stayed in Kilwa for months', correct: true, feedback: 'Yes. Traders waited for the wind to turn, so towns like Kilwa were full of visitors, news and business.' },
        { text: 'They could leave whenever they liked', feedback: 'Sailing ships depended on the wind. Leaving at the wrong time meant sailing into it.', misconception: 'any-time' },
        { text: 'Nobody ever crossed the ocean', feedback: 'Many ships crossed every year. They just chose the right season.', misconception: 'no-crossing' },
      ],
      hints: ['Could a ship leave on any day it wanted?', 'If you must wait months for the wind, where do you stay meanwhile?', 'The answer is: they planned ahead, and often stayed in Kilwa for months.'],
    },
  },
  songo: {
    lead: 'Here is a puzzle that historians really argue about.',
    question: {
      text: 'An old book, the Kilwa Chronicle, says Kilwa was started by people from Persia. Archaeologists found African homes here from long before, and Swahili is an African language. What is the best way to put this together?',
      options: [
        { text: 'African people built Kilwa. Some families may have had links across the sea', correct: true, feedback: 'That fits all the evidence. Stories of faraway founders can be a family\'s pride, while the town itself grew from African roots.' },
        { text: 'People from Persia built everything', feedback: 'The digs show African homes long before. One old book does not outweigh all that evidence.', misconception: 'outsiders-built' },
        { text: 'The book is useless, so throw it away', feedback: 'Old books still teach us things. We check them against other evidence instead of throwing them out.', misconception: 'throw-away' },
      ],
      hints: ['Do the book and the digs agree?', 'When two sources disagree, look for an answer that fits all the evidence.', 'The answer is: African people built Kilwa. Some families may have had links across the sea.'],
    },
  },
  finale: {
    lead: 'One last question, and it is a real puzzle for historians.',
    question: {
      text: 'Ibn Battuta wrote that the buildings of Kilwa were made of wood. But we found stone mosques, houses and a palace. What is the best explanation?',
      options: [
        { text: 'Both can be true. Many homes were wood and earth, which rot away, and the stone buildings lasted', correct: true, feedback: 'Yes. Most people lived in homes of wood and earth, which do not last. The stone ones are what we see today. Two kinds of evidence together tell the whole story.' },
        { text: 'Ibn Battuta was never in Kilwa', feedback: 'His description of the town and its sultan fits what we know, so most historians think he was there.', misconception: 'never-there' },
        { text: 'The stone buildings were built after 1331', feedback: 'The Great Mosque was begun long before 1331. Stone and wood were both there.', misconception: 'later' },
      ],
      hints: ['Which lasts longer, wood or stone?', 'What would be left of a wooden house after 700 years?', 'The answer is: both can be true. Many homes were wood and earth, which rot away, and the stone buildings lasted.'],
    },
  },
};

/** The monsoon puzzle: Nahodha Salim's trip to India and back. */
export const SEASON = {
  title: 'Plan a trip with the wind',
  intro: 'From about June to September the wind blows from the southwest, toward India. From about December to March it blows from the northeast, back toward Africa.',
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  /** 1 = southwest (toward India), -1 = northeast (toward Africa), 0 = changing. */
  wind: [-1, -1, -1, 0, 0, 1, 1, 1, 1, 0, 0, -1],
  legs: [
    { ask: 'When should Nahodha Salim set sail from Kilwa to India?', good: [3, 4, 7] },
    { ask: 'When should he sail home from India to Kilwa?', good: [11, 0, 1, 2] },
  ],
  storm: 'The wind blows the right way, but in June and July it is so strong and stormy that most ships stayed in port. Try a month just before or just after.',
  wrongWay: 'The wind blows the wrong way for this trip that month. Look at the arrows.',
  changing: 'The winds are changing that month and can blow either way. Pick a month with a steady wind.',
  goodOut: 'Good choice! Ships left for India in April and May, or in August, with the southwest wind.',
  goodHome: 'Good choice! The northeast wind blows ships home from December to March.',
  done: 'Your trip is planned: out on the southwest wind, home on the northeast wind.',
};

/** The house puzzle at Songo Mnara: name each room. */
export type RoomId = 'court' | 'front' | 'main' | 'inner';
export const HOUSE = {
  title: 'Name the rooms',
  intro: 'Swahili stone houses had long rooms, one behind the other. The further in you go, the more private it gets. Label each room.',
  rooms: {
    court: { label: 'The court for guests', clue: 'Right by the street door, with steps.' },
    front: { label: 'The front room', clue: 'The first long room, between the court and the main room.' },
    main: { label: 'The main room with niches', clue: 'The middle of the house, where fine bowls were shown.' },
    inner: { label: 'The inner room', clue: 'The furthest from the door, the most private.' },
  } as Record<RoomId, { label: string; clue: string }>,
  pick: 'Pick a label, then the room it goes with.',
  wrong: 'Not that room. Think about how far it is from the door.',
  done: 'That is the house: guests at the front, the family further in.',
};

/** Ibn Battuta's questions in the finale, one about each place you know. */
export const BATTUTA_QUESTIONS: Question[] = [
  {
    text: 'I have seen many towns. What are the fine white walls of Kilwa made of?',
    options: [
      { text: 'Coral blocks, held together and coated with lime', correct: true, feedback: 'Coral from the sea! How clever. I have not seen that in Morocco.' },
      { text: 'Bricks of gold', feedback: 'Gold is for trade, my friend, not for walls!', misconception: 'gold-walls' },
      { text: 'Ice from the mountains', feedback: 'Ice would melt in this warm sun!', misconception: 'ice' },
    ],
    hints: ['Remember the beach and the reef.', 'Builders cut blocks from the reef and burned coral to make lime.', 'The answer is: coral blocks, held together and coated with lime.'],
  },
  {
    text: 'Your market is full of gold. Where does it come from?',
    options: [
      { text: 'From inland Africa, through the port of Sofala', correct: true, feedback: 'From the great lands to the south! So that is why Kilwa is so rich.' },
      { text: 'From China', feedback: 'China sends bowls. The gold comes from Africa.', misconception: 'gold-china' },
      { text: 'It is dug up in the market square', feedback: 'You dig up coins there, perhaps, but the gold comes from far away.', misconception: 'gold-local' },
    ],
    hints: ['Remember the trade map.', 'The gold comes from the south, from the lands of Great Zimbabwe.', 'The answer is: from inland Africa, through the port of Sofala.'],
  },
  {
    text: 'My ship will need a wind to carry me on toward India and Arabia. When does it come?',
    options: [
      { text: 'The southwest wind, from around April', correct: true, feedback: 'Then I shall plan my trip by the wind, like every good captain.' },
      { text: 'Any day I like', feedback: 'If only! Sailing ships must wait for the right wind.', misconception: 'any-time' },
      { text: 'The northeast wind, in January', feedback: 'That wind blows the other way, toward Africa.', misconception: 'against-wind' },
    ],
    hints: ['Remember Nahodha Salim and the wind calendar.', 'To go toward India, the wind must come from the southwest.', 'The answer is: the southwest wind, from around April.'],
  },
  {
    text: 'The new dome on your mosque has blue and white bowls in it. What are they?',
    options: [
      { text: 'Bowls from China, pressed into the plaster', correct: true, feedback: 'From China, all the way across the ocean! Kilwa is connected to the whole world.' },
      { text: 'Pieces of the sky that fell down', feedback: 'They are blue, but they are bowls! Traders brought them.', misconception: 'sky' },
      { text: 'Stones from the reef', feedback: 'They are made by potters, far away in China.', misconception: 'stones' },
    ],
    hints: ['Remember the room of the Great Dome, and Amani\'s trade.', 'Nahodha Salim traded them for mangrove poles.', 'The answer is: bowls from China, pressed into the plaster.'],
  },
];

/** The museum display at the end: put each find in the right case. */
export type CaseId = 'build' | 'trade' | 'sea';
export const MUSEUM = {
  title: 'Set up the museum display',
  intro: 'Three glass cases, three stories. Put each find in the case that tells its story best.',
  cases: { build: 'How they built', trade: 'Trade across the ocean', sea: 'Life by the sea' } as Record<CaseId, string>,
  finds: [
    { id: 'coral', case: 'build' as CaseId },
    { id: 'lime', case: 'build' as CaseId },
    { id: 'poles', case: 'build' as CaseId },
    { id: 'bowl', case: 'trade' as CaseId },
    { id: 'bead', case: 'trade' as CaseId },
    { id: 'coin', case: 'trade' as CaseId },
    { id: 'boat', case: 'sea' as CaseId },
    { id: 'wind', case: 'sea' as CaseId },
  ] as Array<{ id: ClueId; case: CaseId }>,
  pick: 'Pick a find, then the case it goes in.',
  wrong: 'That find tells a different story. Read its note again.',
  done: 'Your display is ready for visitors!',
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
  harbor: (n: number) => `Find the clues at the harbor, at the west end of the beach (${n} of 2)`,
  harborLens: 'Use the Story Lens at the harbor and find Nahodha Salim',
  harborTalk: 'Come back to today and talk to Dr. Zawadi',
  sail: 'Walk to the end of the harbor pier and sail to Songo Mnara',
  songo: (n: number) => `Find the clues in the family house on Songo Mnara (${n} of 3)`,
  house: 'Talk to Dr. Zawadi by the house',
  songoLens: 'Use the Story Lens on Songo Mnara',
  songoTalk: 'Come back to today and talk to Dr. Zawadi',
  sailHome: 'Sail back to Kilwa from the Songo Mnara pier',
  traveler: 'Use the Story Lens at the harbor and meet the traveler',
  finaleTalk: 'Come back to today and talk to Dr. Zawadi',
  museum: 'Set up the museum display with Dr. Zawadi on the beach',
  done: 'Explore Kilwa, today and long ago',
} as const;

/** Stars open new looks for your explorer. */
export const LOOK_UNLOCKS: Array<{ stars: number; part: 'hat' | 'outfit' | 'pack'; value: string | number; label: string }> = [
  { stars: 3, part: 'hat', value: 'kofia', label: 'a kofia cap' },
  { stars: 6, part: 'outfit', value: 0xe07b2c, label: 'a sunset orange outfit' },
  { stars: 9, part: 'pack', value: 0x6d3f9e, label: 'a purple backpack' },
  { stars: 12, part: 'outfit', value: 0xc9a227, label: 'a gold outfit' },
  { stars: 15, part: 'pack', value: 0xd24d38, label: 'a red backpack' },
  { stars: 18, part: 'outfit', value: 0x2c5aa6, label: 'an ocean blue outfit' },
  { stars: 21, part: 'pack', value: 0xc9a227, label: 'a gold backpack' },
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
    boat: 'Look at the boat',
    wind: 'Look at the wind flag',
    court: 'Look at the court',
    niche: 'Look at the niches',
    cache: 'Dig here',
    sail: 'Sail to Songo Mnara',
    sailBack: 'Sail back to Kilwa',
    mwana: 'Talk to Bi Mwana',
    battuta: 'Talk to Ibn Battuta',
    museum: 'Set up the museum display',
  } as Record<string, string>,
  journal: 'Field Journal',
  journalEmpty: 'Your finds go here. Look for sparkles!',
  lens: 'Story Lens',
  lensToPast: 'See 1331',
  lensToToday: 'Back to today',
  tideTitle: 'Tide chart',
  tideClose: 'Close',
  endTitle: 'You finished Lost City Quest!',
  endText: (stars: number) => `You explored Kilwa Kisiwani and Songo Mnara, today and long ago, and showed Ibn Battuta around. Stars: ${stars} of 21. Your game is saved, and both islands stay open to explore. Any clues you missed are listed in the Field Journal.`,
  year: { today: 'Today', past: 'The year 1331', songo: 'Songo Mnara, late 1300s' },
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
    'Grades 3 to 5. Explore the beach, the Great Mosque, the old town and market, the palace on the cliff and the harbor, sail to Songo Mnara, and show a famous traveler around in 1331.',
  ],
  lookTitle: 'Make your explorer',
  lookGo: 'Start exploring',
  lookParts: { skin: 'Skin', outfit: 'Outfit color', hat: 'Hat', pack: 'Backpack' },
  hats: { sunhat: 'Sun hat', cap: 'Cap', wrap: 'Head wrap', kofia: 'Kofia cap', none: 'No hat' } as Record<string, string>,
  keys: 'Walk: WASD or arrows, or click the ground. Turn the view: drag, or Q and R. Look or talk: E or Space. Story Lens: L. Journal: J. Map: Tab. Sound: M.',
};
