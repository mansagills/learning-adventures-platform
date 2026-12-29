import type { GrownupsContent } from '../../kit/ui/grownups';

/** The "For grown-ups" page for Lost City Quest. */
export const GROWNUPS: GrownupsContent = {
  game: 'Lost City Quest',
  grades: '3 to 5 (with a stretch to 6)',
  summary:
    'Your child explores the real ruins of Kilwa Kisiwani, an island town off the coast of Tanzania that was one of the richest trading cities on the East African coast in the 1200s and 1300s. Like an archaeologist, they find clues, answer what each clue tells us, and solve puzzles built on real facts. A Story Lens shows each place as it looked long ago. They explore the Landing Beach, the Great Mosque, the old town and its market, Husuni Kubwa (the palace on the cliff) and the harbor, sail to the nearby town of Songo Mnara, and finish by showing the traveler Ibn Battuta around Kilwa in 1331. The big idea is how we know about the past: from the things people left behind, read carefully.',
  teaches: [
    { title: 'The Landing Beach', text: 'Builders cut coral from the reef at low tide, while it was still soft, and burned coral to make lime for mortar and plaster. A tide chart puzzle shows when the reef comes out of the water.' },
    { title: 'The Great Mosque', text: 'The oldest standing mosque on the East African coast, begun in the 1000s and enlarged in the early 1300s. Pieces of Chinese bowls in the plaster help date the building. A puzzle shows how a round dome sits on a square room. People on the island still pray there, so the game shows the building and its history and does not act out worship.' },
    { title: 'The old town and market', text: 'Kilwa made its own copper coins. Traders brought cloth and glass beads from India and bowls from China, and Kilwa traded gold from inland Africa and mangrove poles. In the market of 1331, your child trades step by step to get bowls for the mosque, then matches each good to the place it came from on a trade map.' },
    { title: 'Husuni Kubwa', text: 'A palace of about 100 rooms on a cliff, built in the early 1300s and left unfinished. It had an eight-sided pool, rows of storerooms archaeologists think held trade goods, and a stair from the sea. Your child reads the palace plan from its foundations, and practices saying what the evidence does and does not tell us.' },
    { title: 'The harbor', text: 'Boat builders on this coast still build wooden boats by hand. Sailing ships depended on the monsoon winds: from about December to March they blow from the northeast, toward Africa, and from about June to September from the southwest, toward India. Your child plans a captain’s trip with a wind calendar, including why ships stayed in port in the stormiest months.' },
    { title: 'Songo Mnara', text: 'A smaller stone town on a nearby island, built from Kilwa in the 1300s and lived in for about 150 years. Its houses had a stepped court by the door for greeting guests, often traveling traders, then long rooms that got more private further in, with niches carved from coral to show off fine bowls. Coins buried under floors help date the houses. Your child also weighs two sources: an old book, the Kilwa Chronicle, says the founders came from Persia, while the evidence shows the towns and the Swahili language are African in origin.' },
    { title: 'The traveler', text: 'Ibn Battuta, a traveler from Morocco, visited Kilwa in 1331 and wrote that it was a very fine town and that its sultan was known for his generosity. He also wrote that its buildings were of wood. Your child answers his questions, then works out how both can be true: most homes were wood and earth, which rot away, and the stone buildings are what survive. They finish by setting up a small museum display of their finds.' },
  ],
  standards: [
    { code: 'D2.His.10.3-5 (C3 Framework)', text: 'Compare information from different historical sources about the past (the ruins, the finds, and what is known today).' },
    { code: 'D2.His.12.3-5 (C3 Framework)', text: 'Ask questions about historical sources and what they show.' },
    { code: 'D2.Geo.7.3-5 (C3 Framework)', text: 'How the land, the sea and the monsoon winds shaped the movement of people and goods.' },
  ],
  talk: [
    'Ask: "What did you find, and how does it help us know what Kilwa was like?"',
    'Ask why a bowl from China at Kilwa shows trade, and not that people from China built the town.',
    'Look at something in your home that came from far away. How did it get to you?',
    'Ask why the palace was left unfinished. It is fine to say "we do not know for sure". That is how historians talk when evidence is missing.',
    'Ask how two sources can disagree, like the old Chronicle and the archaeology at Songo Mnara, and how we decide what to believe.',
    'Ruins do not mean the people vanished. A village still lives on Kilwa Kisiwani today, and Swahili is spoken across East Africa.',
  ],
  help: [
    'Nothing in the game needs fast fingers, and there is no way to lose. A wrong answer gets a kind explanation and the next hint.',
    'Every question can be read aloud. Hints go from a nudge, to an example, to the answer with the reason.',
    'The Map button shows where to go next, and the Field Journal lists every find with a line on how we know.',
    'If the tide is in the way, look for a tide chart on a post and pick a time of low tide.',
  ],
  simplifies: [
    'The island is a game version of the place, not a map. Distances are shorter and the buildings are simpler.',
    'Amani, Dr. Zawadi, Kasa, Nahodha Salim, Bi Mwana and the other people of the past are made up. Ibn Battuta was a real traveler, and what he says in the game is based on his own book, in simple words. The places, the buildings and the trade goods are real.',
    'The boat trip to Songo Mnara takes a few seconds, and Songo Mnara is shown with fewer buildings than it had. It had several mosques; the game shows three.',
    'The tide in the game follows a simple day, with low tide near 6 in the morning and 6 in the evening.',
    'Later history: Kilwa was attacked by the Portuguese in 1505, and later became a port in the slave trade. The game is set in 1331 and today. This can be a talking point with older children.',
  ],
  sources: [
    { name: 'UNESCO World Heritage Centre: Ruins of Kilwa Kisiwani and Ruins of Songo Mnara', url: 'https://whc.unesco.org/en/list/144' },
    { name: 'Archnet: Husuni Kubwa', url: 'https://archnet.org/sites/3780' },
    { name: 'Archnet: The Great Mosque of Kilwa', url: 'https://archnet.org/sites/3779' },
    { name: 'Archaeology magazine: The Sultan’s African Palace', url: 'https://archaeology.org/exclusives/articles/1568-husuni-kubwa-kilwa-kiswani-al-hasan-ibn-sulaiman' },
    { name: 'National Geographic: the gold trade of Kilwa', url: 'https://www.nationalgeographic.com/history/world-history-magazine/article/abandoned-east-african-city-kilwa-controlled-medieval-gold-trade' },
    { name: 'World History Encyclopedia: Kilwa', url: 'https://www.worldhistory.org/Kilwa/' },
    { name: 'Archaeology magazine: Stone Towns of the Swahili Coast (Songo Mnara)', url: 'https://archaeology.org/issues/january-february-2014/features/swahili-coast-towns/' },
    { name: 'Fordham University Medieval Sourcebook: Ibn Battuta, Travels in Asia and Africa', url: 'https://sourcebooks.web.fordham.edu/source/1354-ibnbattuta.asp' },
  ],
  credits: [
    'An original Learning Adventures game. All models, music and sound are made in code. Nothing is loaded from other websites.',
    'Facts were checked against the sources listed here. A history review of every line children see happens before the game is published.',
  ],
};
