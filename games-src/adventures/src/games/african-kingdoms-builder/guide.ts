import { topMisconception, type LearnerState } from '../../kit/learning/mastery';
import type { GrownupsContent } from '../../kit/ui/grownups';
import { h } from '../../kit/ui/dom';
import { PLAYABLE } from './chapters';
import { MISCONCEPTION_LABEL, type Misconception } from './questions';
import type { AkbSave } from './save';

/** The "For grown-ups" page: what the game teaches, standards, sources and how to help. */
export const GROWNUPS: GrownupsContent = {
  game: 'Kingdom Builders: Africa',
  grades: '3–5',
  summary:
    'A peaceful city builder set in African kingdoms. Children farm, build, trade and finish each people’s great work, and learn how the land shaped food, homes, trade and knowledge. There are no armies and no battles. There are eight chapters: Ancient Egypt, Kush, Aksum, Great Zimbabwe, the Mali Empire, the Dogon, the Zulu Kingdom and the Maasai. When all eight are finished, the Trade Map finale draws the trade routes that joined them, and each finished chapter offers Free Build, a sandbox with every building open and no goals.',
  teaches: [
    {
      title: 'The land shapes how people live',
      text: 'Fields only grow on the right ground (the Nile’s black land, a river bank, a valley, terraces, the Niger’s flood plain or the plain below the Dogon cliff), homes go on dry ground (a Zulu homestead is a ring of houses around the cattle kraal), and each season changes what can be done. In Egypt nothing grows in the flood; in Mali, rice grows in it.',
    },
    {
      title: 'Surplus and specialization',
      text: 'Extra food, stored in granaries, lets some people become scribes, builders and craftworkers.',
    },
    {
      title: 'Trade',
      text: 'Each kingdom trades what it has plenty of for what its land lacks. In Aksum, coins make trading easier than swapping goods. Great Zimbabwe trades gold with the Swahili coast, Mali sits between salt from the Sahara and gold from the south, and Zulu and Maasai beadwork uses glass beads from traders on the coast. The Trade Map finale ties all the routes together.',
    },
    {
      title: 'Living with the environment',
      text: 'Kush’s iron furnaces burn wood, so the woods shrink unless trees are planted. Aksum stores rain in reservoirs for the dry season and builds terraces to keep soil on the hills. The Dogon store millet in granaries and save rain in rock pools to get through months with no rain. Maasai herders balance the herd with the grass: too many cattle eat the grass faster than it grows, and dry-season camps let it rest.',
    },
    {
      title: 'How do we know?',
      text: 'Every story card names its evidence: the pyramid workers’ town, papyrus, the Rosetta Stone, slag heaps at Meroë, coins found in India, the stelae, Chinese dishes found at Great Zimbabwe, Timbuktu’s handwritten books, the griots’ Epic of Sundiata, Tellem objects found in the Bandiagara cliff, grain pits found inside old cattle kraals, the house floors of uMgungundlovu, and studies of grazing on the East African grasslands. The Griot’s Book on the map keeps every card the child has earned, and a treasure for each chapter finished.',
    },
    {
      title: 'Help when stuck',
      text: 'The first time a child plays a chapter, a step-by-step tutorial walks them through the first buildings: time waits, only the next building can be picked, a gold ring shows a good spot, and the next step opens only when the task is done. After that, the Help button ("Ask Jeli Awa") offers questions like "Why is my food going down?" and answers with the numbers from the child’s own town. The answers are worked out in the game itself: there is no chatbot, no typing, and nothing is sent online.',
    },
    {
      title: 'Ideas people often get wrong',
      text: 'The questions gently correct common mistakes: that Egypt is not in Africa, that Africa had no writing, that outsiders or enslaved people built the great works (including the old, wrong claim that Africans could not have built Great Zimbabwe), that Kush was just part of Egypt, that African kingdoms did not trade with the world, and that the peoples in the game only lived long ago (the Dogon, Zulu and Maasai peoples live on today).',
    },
  ],
  standards: [
    {
      code: 'C3 D2.Geo.4.3-5',
      text: 'Explain how culture influences the way people modify and adapt to their environments.',
    },
    {
      code: 'C3 D2.Geo.6.3-5',
      text: 'Describe how environmental and cultural characteristics influence population distribution in specific places or regions.',
    },
    {
      code: 'C3 D2.Geo.7.3-5',
      text: 'Explain how cultural and environmental characteristics affect the distribution and movement of people, goods and ideas.',
    },
    {
      code: 'C3 D2.Eco.1.3-5',
      text: 'Compare the benefits and costs of individual choices.',
    },
    {
      code: 'C3 D2.His.2.3-5',
      text: 'Compare life in specific historical time periods to life today.',
    },
    {
      code: 'C3 D2.His.10.3-5',
      text: 'Compare information provided by different historical sources about the past.',
    },
  ],
  talk: [
    'Why did almost everyone in Ancient Egypt live next to the Nile?',
    'What did your town do with extra food? Why did that matter in the flood season?',
    'Your Kush furnaces needed wood. How did you keep the woods from running out? What things do we use today that run out if we use too much?',
    'Aksum got rain for only part of the year. How did people plan for the dry season? How does your family plan ahead?',
    'In Mali, why would people trade gold for salt? What makes something valuable?',
    'The Dogon still live by their cliff today. What do you think has changed for them, and what has stayed the same?',
    'In the Maasai chapter, what happened when there were too many cattle for the grass? Where else do people need to share something that can run out?',
    'Look at the Trade Map. What did each kingdom have plenty of, and what did it need?',
    'Griots like Jeli Awa keep history in songs and stories. What stories does your family tell about the past?',
    'Open the Griot’s Book and pick a story card. How do historians know that fact?',
  ],
  help: [
    'A new player can start with Ancient Egypt or Great Zimbabwe. Each finished chapter opens the next one, so the two paths meet.',
    'Play together for the first few seasons and read Jeli Awa’s lines aloud (or turn on Read aloud in Settings).',
    'If your child is stuck, point them to the Help button. The "Helpful now" questions are the ones that matter most right now.',
    'When a question comes, ask your child to explain their choice before they answer. Hints never cost progress.',
    'Find each kingdom on a real map or globe, and look at photos of the pyramids of Giza and Meroë, the stelae of Aksum, the Great Enclosure, the mosque of Djenné and the Dogon villages.',
    'The game leaves out war and slavery on purpose. Older children may ask: Kush and Rome fought, Egypt and Kush fought each other at times, and the Mali Empire grew through wars led by Sundiata. This is a good moment to talk about how history includes both building and conflict.',
    'The Zulu chapter is set in the early 1800s, when the Zulu Kingdom grew quickly under King Shaka, partly through wars with its neighbors. The game shows homesteads, farming, cattle, beadwork and praise poetry, and leaves the wars and the later war with Britain (1879) for you to talk about if your child asks.',
    'The Zulu and Maasai chapters are about living peoples, like the Dogon. They show daily life and leave out religious ceremonies.',
    'The Dogon chapter is about living people. It shows daily life (farming, granaries, markets, the togu na) and leaves out religious ceremonies. If your child is curious, look for books and films made with Dogon people.',
  ],
  simplifies: [
    'Each chapter is a small town over a few years, not a whole kingdom over centuries.',
    'Seasons are shortened to under a minute, and numbers (food per field, people per house) are made simple.',
    'The chapters lived far apart in time: Egypt from about 3100 BCE, Kush from about 2500 BCE to 350 CE, Aksum from about 100 to 940 CE, Great Zimbabwe from about 1100 to 1450, the Mali Empire from about 1235 to 1600, the Dogon from about 1400 to today, the Maasai on the grasslands from at least the 1600s to today, and the Zulu Kingdom from about 1816 to today. The map’s timeline shows this.',
    'The mosque of Djenné standing today was rebuilt in 1907, on the site of a much older one. The game shows the kind of mud mosque that Mali’s towns built.',
    'The Maasai chapter shows the grass the herds eat as a meter that goes down and grows back, a simple picture of a real balance that herders and scientists study.',
    'Clothes, houses and buildings are simplified pictures based on archaeology and art, not exact copies.',
  ],
  sources: [
    {
      name: 'Smithsonian National Museum of African Art',
      url: 'https://africa.si.edu/',
    },
    { name: 'The British Museum', url: 'https://www.britishmuseum.org/' },
    {
      name: 'The Metropolitan Museum: Heilbrunn Timeline of Art History',
      url: 'https://www.metmuseum.org/toah/',
    },
    {
      name: 'UNESCO World Heritage: Archaeological Sites of the Island of Meroë',
      url: 'https://whc.unesco.org/en/list/1336/',
    },
    {
      name: 'UNESCO World Heritage: Aksum',
      url: 'https://whc.unesco.org/en/list/15/',
    },
    {
      name: 'UNESCO World Heritage: Memphis and its Necropolis (the pyramid fields)',
      url: 'https://whc.unesco.org/en/list/86/',
    },
    {
      name: 'Ancient Egypt Research Associates: the Lost City of the Pyramid Builders',
      url: 'https://www.aeraweb.org/',
    },
    {
      name: 'UNESCO World Heritage: Great Zimbabwe National Monument',
      url: 'https://whc.unesco.org/en/list/364/',
    },
    {
      name: 'UNESCO World Heritage: Old Towns of Djenné',
      url: 'https://whc.unesco.org/en/list/116/',
    },
    {
      name: 'UNESCO World Heritage: Timbuktu',
      url: 'https://whc.unesco.org/en/list/119/',
    },
    {
      name: 'UNESCO World Heritage: Cliff of Bandiagara (Land of the Dogons)',
      url: 'https://whc.unesco.org/en/list/516/',
    },
    {
      name: 'South African History Online (the Zulu Kingdom)',
      url: 'https://www.sahistory.org.za/',
    },
    {
      name: 'Maasai Mara Wildlife Conservancies Association',
      url: 'https://maraconservancies.org/',
    },
  ],
  credits: [
    'Made by Learning Adventures. All art, music and sound are made in code for this game.',
    'Jeli Awa is a griot (jeli), after the storyteller-historians of West Africa. Koko is a southern ground hornbill.',
    'All the tunes are new ones made for the game, in the spirit of the kora, the mbira and the balafon. None copies a traditional song.',
    'Names are draft names. A review by historians of African history is planned before release.',
  ],
};

/** The "How it is going" tab: chapters finished and the ideas that come up most. */
export function progressView(save: AkbSave, learner: LearnerState): HTMLElement {
  const rows = PLAYABLE.map((ch) => {
    const rec = learner[ch.id];
    const status = save.done.includes(ch.id) ? 'Finished' : save.towns[ch.id] ? 'In progress' : save.open.includes(ch.id) ? 'Not started' : 'Locked';
    const mis = topMisconception(rec);
    return h(
      'li',
      {},
      h('strong', { text: `${ch.name}: ` }),
      `${status}. `,
      rec ? `${rec.correct} of ${rec.attempts} answers right, level ${rec.tier} of 3. ` : 'No questions yet. ',
      mis ? `Came up most: ${MISCONCEPTION_LABEL[mis as Misconception] ?? mis}.` : '',
    );
  });
  return h('div', {}, h('h3', { text: 'Chapters' }), h('ul', { class: 'gu-list' }, ...rows), h('p', { text: `Story cards earned: ${save.cards.length}.` }));
}
