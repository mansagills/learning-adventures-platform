/**
 * Jeli Awa's Story Questions for every chapter, as data and pure
 * functions so every question can be unit tested. Questions come when the
 * town is ready for its next milestone, never while building.
 *
 * Each chapter has three levels:
 *   1. the land and daily life (where, what grows, homes, the seasons)
 *   2. surplus, jobs, tools, trade and writing (how the town works)
 *   3. "how do we know?": evidence, and ideas people often get wrong
 *
 * Every wrong answer names the mistake behind it and has one plain sentence
 * about it that does not give the right answer away. Wording: short
 * sentences, the fact first, then one plain question.
 */

export type QChapter = 'egypt' | 'kush' | 'aksum' | 'zimbabwe' | 'mali' | 'dogon' | 'zulu' | 'maasai';
export type Tier = 1 | 2 | 3;

export type Misconception =
  | 'egypt-not-africa' // thinks Egypt is not part of Africa
  | 'africa-one-land' // thinks Africa is all desert or all jungle, or one place
  | 'no-writing' // thinks there was no writing in Africa
  | 'outsiders-built' // thinks people from outside Africa built its great works
  | 'enslaved-builders' // thinks the pyramids were built by enslaved people
  | 'kush-part-of-egypt' // thinks Kush was just a part of Egypt
  | 'no-queens' // thinks only men ruled
  | 'africa-cut-off' // thinks African kingdoms did not trade with the world
  | 'no-evidence' // gave a "how do we know" answer that is not evidence
  | 'more-is-better' // thinks using more (cutting more trees) is always better
  | 'season-mixup' // mixed up what happens in a season
  | 'place-mixup' // put a place or people in the wrong part of the map
  | 'wrong-reason' // gave a reason that does not explain it
  | 'all-in-the-past'; // thinks the peoples in the game only lived long ago

export const MISCONCEPTION_LABEL: Record<Misconception, string> = {
  'egypt-not-africa': 'thinking Egypt is not in Africa',
  'africa-one-land': 'thinking all of Africa is one kind of land',
  'no-writing': 'thinking there was no writing in Africa',
  'outsiders-built': 'thinking outsiders built Africa’s great works',
  'enslaved-builders': 'thinking enslaved people built the pyramids',
  'kush-part-of-egypt': 'thinking Kush was just a part of Egypt',
  'no-queens': 'thinking only men ruled',
  'africa-cut-off': 'thinking African kingdoms did not trade with the world',
  'no-evidence': 'answering "how do we know" without evidence',
  'more-is-better': 'thinking using more is always better',
  'season-mixup': 'mixing up the seasons',
  'place-mixup': 'mixing up where places are',
  'wrong-reason': 'giving a reason that does not explain it',
  'all-in-the-past': 'thinking these peoples only lived long ago',
};

export interface Choice {
  label: string;
  correct: boolean;
  misconception?: Misconception;
  /** One sentence about this wrong answer (never gives the right one away). */
  why?: string;
}

/** What the camera shows for the picture hint. */
export type Focus = 'river' | 'fields' | 'wonder' | 'houses' | 'woods' | 'hills' | 'town';

export interface QDef {
  id: string;
  text: string;
  choices: Choice[];
  /** Hint 1: a nudge. */
  nudge: string;
  /** Hint 2: the camera flies here, with this line. */
  focus: Focus;
  model: string;
  /** Hint 3 and after a right answer: the explanation. */
  explain: string;
}

export interface Question extends QDef {
  chapter: QChapter;
  tier: Tier;
}

const ok = (label: string): Choice => ({ label, correct: true });
const no = (label: string, misconception: Misconception, why: string): Choice => ({ label, correct: false, misconception, why });

export const BANK: Record<QChapter, Record<Tier, QDef[]>> = {
  egypt: {
    1: [
      {
        id: 'e1-nile',
        text: 'Almost all Ancient Egyptians lived close to the Nile. Why?',
        choices: [
          ok('The river gave water and rich mud for farming'),
          no('The desert was full of forests to live in', 'africa-one-land', 'Look past the fields: the land there is dry sand and rock.'),
          no('The kings did not let anyone live anywhere else', 'wrong-reason', 'That is not why. Think about what a farm needs.'),
        ],
        nudge: 'What does a farm need to grow food?',
        focus: 'river',
        model: 'Look at the map: green fields along the river, and dry desert everywhere else.',
        explain: 'The Nile gave water all year and new rich mud every flood. Farms could only grow near it, so people lived there.',
      },
      {
        id: 'e1-kemet',
        text: 'Egyptians called their land Kemet, "the black land". What was black?',
        choices: [
          ok('The rich mud the flood left on the fields'),
          no('The burned desert sand', 'wrong-reason', 'The desert is the other land: Deshret, "the red land".'),
          no('The river water', 'wrong-reason', 'The name is about the land, not the water.'),
        ],
        nudge: 'What does the flood leave behind when the water goes down?',
        focus: 'fields',
        model: 'Look at the dark ground by the river, next to the pale desert.',
        explain: 'Each flood left a layer of dark, rich mud. That black land was where crops grew, so Egyptians named their country after it.',
      },
      {
        id: 'e1-akhet',
        text: 'In Akhet, the flood season, the fields were under water. What did many farmers do then?',
        choices: [
          ok('Worked on big building projects, like a pyramid'),
          no('Planted wheat in the deep water', 'season-mixup', 'Wheat can’t grow under the flood. Planting came after the water went down.'),
          no('Left Egypt until the flood was over', 'wrong-reason', 'They stayed home, on the high ground above the water.'),
        ],
        nudge: 'With no farm work to do, where could people help?',
        focus: 'wonder',
        model: 'Look at the great work: in the flood season, more people work on it.',
        explain: 'With the fields under water, many farmers joined the teams building temples and pyramids, and were fed for their work.',
      },
      {
        id: 'e1-house',
        text: 'Where should a family build their mud-brick house?',
        choices: [
          ok('On high, dry ground, above the flood'),
          no('On the black land right next to the river', 'season-mixup', 'Remember Akhet: every summer the flood covers that land.'),
          no('In the middle of a wheat field', 'wrong-reason', 'That land floods too, and it is needed for growing food.'),
        ],
        nudge: 'What happens to the low land every summer?',
        focus: 'houses',
        model: 'Look at the villages: they sit on raised mounds and at the desert edge.',
        explain: 'Villages were built on high mounds and at the desert edge, so the flood never reached them, and the black land was kept for farming.',
      },
      {
        id: 'e1-africa',
        text: 'Ancient Egypt is famous all over the world. Which continent is Egypt in?',
        choices: [
          ok('Africa: Egypt is in the northeast corner of Africa'),
          no('Europe', 'egypt-not-africa', 'Look at the map of Africa: Egypt is on it, by the Mediterranean Sea.'),
          no('South America', 'place-mixup', 'Look at the map of Africa: Egypt is on it.'),
        ],
        nudge: 'Find the pin for Ancient Egypt on the map of Africa.',
        focus: 'river',
        model: 'The Nile flows north through Africa to the sea. Egypt is at its end.',
        explain: 'Egypt is an African country. Ancient Egypt was one of many great African civilizations, and it traded with its African neighbors, like Kush.',
      },
    ],
    2: [
      {
        id: 'e2-surplus',
        text: 'The harvest gave more grain than people could eat. What is this extra food called?',
        choices: [ok('A surplus'), no('A drought', 'wrong-reason', 'A drought is a time with too little rain.'), no('A flood', 'season-mixup', 'The flood is the river rising.')],
        nudge: 'It is the word for "more than you need".',
        focus: 'fields',
        model: 'Look at the granaries: they store the extra grain.',
        explain: 'Extra food is a surplus. Egyptians stored it in granaries for the flood season and for bad years.',
      },
      {
        id: 'e2-jobs',
        text: 'Why could some people become scribes and builders instead of farmers?',
        choices: [
          ok('Farmers grew extra food, enough to feed them too'),
          no('Scribes did not need to eat', 'wrong-reason', 'Everyone needs food. Someone had to grow it.'),
          no('Scribes grew their own food at school', 'wrong-reason', 'Scribes were busy writing. Think about where the extra grain came from.'),
        ],
        nudge: 'Who grew the food the scribes ate?',
        focus: 'fields',
        model: 'Count the fields and the people: one field feeds more people than work on it.',
        explain: 'Because farms made a surplus, some people could do other jobs: scribes, builders, bakers and craftworkers.',
      },
      {
        id: 'e2-papyrus',
        text: 'What did Egyptian scribes write on?',
        choices: [
          ok('Papyrus, made from reeds that grow by the Nile'),
          no('Paper made from trees', 'wrong-reason', 'Egypt had few trees. Look at what grows at the water’s edge.'),
          no('Nothing: Ancient Egyptians could not write', 'no-writing', 'Egyptians wrote a lot! Hieroglyphs cover their temples.'),
        ],
        nudge: 'What tall plant grows along the river?',
        focus: 'river',
        model: 'Look at the tall green reeds at the river’s edge: papyrus.',
        explain: 'Strips of papyrus reed were pressed together and dried into sheets. Our word "paper" comes from "papyrus".',
      },
      {
        id: 'e2-lowflood',
        text: 'One year, the Nile did not rise very high. What happened?',
        choices: [
          ok('Less land got new mud and water, so the harvest was smaller'),
          no('The harvest was bigger, because there was less water', 'wrong-reason', 'The flood was what watered the fields.'),
          no('Nothing changed', 'wrong-reason', 'The flood watered the fields and brought new mud.'),
        ],
        nudge: 'What did the flood bring to the fields?',
        focus: 'fields',
        model: 'Look at where the flood reaches: those are the fields that get water and mud.',
        explain: 'A low flood watered less land, so the harvest was small. That is why stored grain in granaries was so important.',
      },
      {
        id: 'e2-shaduf',
        text: 'How did a shaduf help?',
        choices: [
          ok('It lifted river water up to the fields and canals'),
          no('It cut the wheat at harvest time', 'wrong-reason', 'Look at the bucket on the end of the pole.'),
          no('It kept birds away from the fields', 'wrong-reason', 'Look at the bucket on the end of the pole.'),
        ],
        nudge: 'What is on the end of the long pole?',
        focus: 'river',
        model: 'Watch a shaduf: the bucket dips into the river and swings up.',
        explain: 'A shaduf is a long pole with a bucket on one end and a heavy weight on the other, so one person can lift water easily.',
      },
    ],
    3: [
      {
        id: 'e3-workers',
        text: 'How do we know who built the pyramids?',
        choices: [
          ok('Archaeologists found the workers’ town, with bakeries, and team names written on the stones'),
          no('A movie showed how it was done', 'no-evidence', 'A movie is made up. Think about what people dug up.'),
          no('Everyone has always just known', 'no-evidence', 'We know from evidence. What was found near the pyramids?'),
        ],
        nudge: 'What did people dig up next to the pyramids?',
        focus: 'wonder',
        model: 'Next to the Giza pyramids, archaeologists found homes, bakeries and graves of the workers.',
        explain: 'The workers’ town, their tools, their graves, and team names written on the stones all tell us about the people who built the pyramids.',
      },
      {
        id: 'e3-paid',
        text: 'Some people say enslaved people built the pyramids. What does the evidence show?',
        choices: [
          ok('Teams of workers and farmers built them, and were fed and looked after'),
          no('Enslaved people built them, just as people say', 'enslaved-builders', 'Look at the evidence from the workers’ town and graves.'),
          no('People from outside Africa built them', 'outsiders-built', 'There is no evidence of that. Egyptians wrote their own names on the stones.'),
        ],
        nudge: 'Think about the workers’ town: bakeries, care for the hurt, and graves of honor.',
        focus: 'wonder',
        model: 'The builders were buried in graves near the pyramids, an honor in Egypt.',
        explain: 'The evidence shows Egyptian work teams, including farmers in the flood season, who were fed, cared for when hurt, and buried with honor near the pyramids.',
      },
      {
        id: 'e3-rosetta',
        text: 'For over 1,000 years, nobody could read hieroglyphs. What helped people read them again?',
        choices: [
          ok('The Rosetta Stone, with the same words in hieroglyphs and in Greek'),
          no('A dictionary a pharaoh wrote for us', 'no-evidence', 'There was no such book. Something had the same words in two kinds of writing.'),
          no('People just guessed until it looked right', 'no-evidence', 'Guessing can’t prove anything. People needed something to compare.'),
        ],
        nudge: 'If you knew one language, how could it help you read another?',
        focus: 'town',
        model: 'Picture one stone with the same message written three ways.',
        explain: 'The Rosetta Stone has the same message in hieroglyphs and in Greek. Comparing them, Jean-François Champollion read hieroglyphs in 1822.',
      },
      {
        id: 'e3-cedar',
        text: 'Egypt traded grain for cedar wood from Byblos. Why trade for wood?',
        choices: [
          ok('Egypt had few big trees, and needed long beams for boats and roofs'),
          no('Egypt had too many trees already', 'africa-one-land', 'Look at Egypt’s land: river, fields and desert.'),
          no('Wood was used for money', 'wrong-reason', 'Wood was for building. Think about what grows in Egypt.'),
        ],
        nudge: 'How many big trees can you see on the map?',
        focus: 'river',
        model: 'Look at the map: palms by the river, and desert beyond. No tall forests.',
        explain: 'Egypt had plenty of grain but few big trees, so it traded with lands that had them. Trade gets a land what it lacks.',
      },
    ],
  },
  kush: {
    1: [
      {
        id: 'k1-where',
        text: 'Where was the kingdom of Kush?',
        choices: [
          ok('On the Nile, south of Egypt, in what is now Sudan'),
          no('Inside Egypt, as one part of it', 'kush-part-of-egypt', 'Kush was its own kingdom, with its own kings and queens.'),
          no('In Europe, across the sea', 'place-mixup', 'Look at the map of Africa: find the Kush pin.'),
        ],
        nudge: 'Find the Kush pin on the map of Africa, along the Nile.',
        focus: 'river',
        model: 'The Nile flows north from Kush to Egypt.',
        explain: 'Kush was a kingdom on the Nile, upriver (south) of Egypt, in today’s Sudan. It lasted over 2,000 years.',
      },
      {
        id: 'k1-cattle',
        text: 'Why could the people of Kush keep big herds of cattle?',
        choices: [
          ok('Summer rains made grass grow for the cattle to eat'),
          no('Cattle could live in the river', 'wrong-reason', 'Cattle live on land. What do they eat?'),
          no('Cattle never need food or water', 'wrong-reason', 'Every animal needs food and water.'),
        ],
        nudge: 'What do cattle eat, and what makes it grow?',
        focus: 'fields',
        model: 'Look at the grassland around the town.',
        explain: 'Unlike most of Egypt, Kush gets summer rain. Grass grows on the plains, so herds of cattle could graze away from the river.',
      },
      {
        id: 'k1-sorghum',
        text: 'Sorghum is a grain. Why was it a good crop for Kush?',
        choices: [
          ok('It grows well in hot, dry places'),
          no('It grows best in snow', 'africa-one-land', 'Kush is hot. Think about what grows in heat.'),
          no('It needs no water at all', 'wrong-reason', 'Every plant needs some water.'),
        ],
        nudge: 'Is Kush hot or cold? Wet or dry?',
        focus: 'fields',
        model: 'Look at the fields by the river, in the hot sun.',
        explain: 'Sorghum was first grown in Africa. It needs less water than many grains, so it suits hot, dry lands like Kush.',
      },
      {
        id: 'k1-kandake',
        text: 'Who sometimes ruled Kush?',
        choices: [
          ok('Powerful queens, called kandakes'),
          no('Only kings, never queens', 'no-queens', 'Carvings in Kush show queens ruling.'),
          no('Kings sent from Rome', 'wrong-reason', 'Kush had its own rulers.'),
        ],
        nudge: 'The word "kandake" is a title, like "queen".',
        focus: 'town',
        model: 'Carvings at Meroë show queens wearing crowns.',
        explain: 'Several kandakes ruled Kush. One, Amanirenas, is famous for standing up to Rome.',
      },
    ],
    2: [
      {
        id: 'k2-charcoal',
        text: 'Iron furnaces burned charcoal. Where does charcoal come from?',
        choices: [
          ok('Wood, burned slowly with little air'),
          no('Rocks from the river', 'wrong-reason', 'Charcoal is made, not dug up. Think about the woodcutters.'),
          no('Sand from the desert', 'wrong-reason', 'Sand doesn’t burn. Think about the woodcutters.'),
        ],
        nudge: 'What do the furnaces use up?',
        focus: 'woods',
        model: 'Look at the woods: the woodcutters bring wood to the furnaces.',
        explain: 'Charcoal is wood burned slowly with little air. It burns very hot, hot enough to get iron out of rock.',
      },
      {
        id: 'k2-tools',
        text: 'How did iron tools help farmers?',
        choices: [
          ok('Iron hoes and axes are strong, so farmers could dig and clear land faster'),
          no('Iron makes it rain', 'wrong-reason', 'Tools can’t change the weather.'),
          no('Iron is a food for plants', 'wrong-reason', 'The tools work the soil; they are not eaten.'),
        ],
        nudge: 'What is a hoe for?',
        focus: 'fields',
        model: 'Watch the fields grow more once you have iron.',
        explain: 'Strong iron hoes and axes helped farmers dig, weed and clear land, so farms could grow more food.',
      },
      {
        id: 'k2-woods',
        text: 'The furnaces burned lots of wood. What helps keep the woods?',
        choices: [
          ok('Plant new trees, and don’t cut more than grows back'),
          no('Cut all the trees quickly while there are some', 'more-is-better', 'Then the woods are gone, and so is the wood for next year.'),
          no('Nothing: trees grow back right away', 'wrong-reason', 'Trees take many years to grow.'),
        ],
        nudge: 'How long does a tree take to grow?',
        focus: 'woods',
        model: 'Look at the woods: when cutting is faster than growing, they shrink.',
        explain: 'Trees grow slowly. Planting trees and cutting no faster than they grow keeps the woods, and the wood, for the future.',
      },
      {
        id: 'k2-trade',
        text: 'Kush traded iron to Egypt for grain. Why is trading good for both?',
        choices: [
          ok('Each one gets something its land can’t easily make'),
          no('Only one side ever gains from trade', 'wrong-reason', 'In a fair trade, both sides get something they want.'),
          no('Trading makes both lands poorer', 'wrong-reason', 'Think about what each land has too much of.'),
        ],
        nudge: 'What does Kush have a lot of? What does Egypt have a lot of?',
        focus: 'town',
        model: 'Look at the market: goods go out, and different goods come in.',
        explain: 'Kush had iron and gold; Egypt had lots of grain. Trading let each get what it lacked.',
      },
    ],
    3: [
      {
        id: 'k3-ruled',
        text: 'Kush and Egypt were neighbors for a very long time. Which is true?',
        choices: [
          ok('For about 100 years, kings from Kush ruled Egypt too'),
          no('Kush was always just one part of Egypt', 'kush-part-of-egypt', 'Kush had its own kings, queens, language and writing.'),
          no('They never met each other', 'wrong-reason', 'They were next to each other on the same river.'),
        ],
        nudge: 'Egypt sometimes ruled parts of Kush. Could it happen the other way?',
        focus: 'river',
        model: 'The Nile joins them: Kush upriver, Egypt downriver.',
        explain: 'Around 2,700 years ago, Kushite kings like Piye and Taharqa ruled Egypt as its 25th Dynasty.',
      },
      {
        id: 'k3-meroitic',
        text: 'Kush had its own writing, called Meroitic. Which is true?',
        choices: [
          ok('We can read the sounds of its letters, but still don’t understand most of its words'),
          no('Kush had no writing at all', 'no-writing', 'There are many carvings in Meroitic writing.'),
          no('It is the same as English', 'wrong-reason', 'It is much older, and its own language.'),
        ],
        nudge: 'Can you read the letters of a language you don’t speak?',
        focus: 'town',
        model: 'Think of reading out words in a language you don’t know: you can say them, but not know what they mean.',
        explain: 'Scholars worked out the sounds of Meroitic letters about 100 years ago. The meaning of most words is still a puzzle being solved.',
      },
      {
        id: 'k3-slag',
        text: 'How do we know Meroë made lots of iron?',
        choices: [
          ok('Huge heaps of slag, the waste rock from making iron, are still there'),
          no('Every king had an iron statue', 'no-evidence', 'Think about what making iron leaves behind.'),
          no('Nobody can know, it was too long ago', 'no-evidence', 'Things left in the ground can tell us.'),
        ],
        nudge: 'What does a furnace leave behind?',
        focus: 'town',
        model: 'Each time iron is made, waste rock called slag is thrown out.',
        explain: 'Big mounds of slag and the remains of furnaces still lie around Meroë. Archaeologists study them to learn how iron was made.',
      },
      {
        id: 'k3-pyramids',
        text: 'Kush built pyramids too. Which is true?',
        choices: [
          ok('There are more pyramids in Sudan than in Egypt'),
          no('Only Egypt ever had pyramids', 'kush-part-of-egypt', 'Look at the great work in this chapter.'),
          no('Kush’s pyramids were built by people from far away', 'outsiders-built', 'The people of Kush built them for their kings and queens.'),
        ],
        nudge: 'Look at your great work. Count the pyramids near Meroë.',
        focus: 'wonder',
        model: 'Kush’s pyramids are small and steep, and there are many.',
        explain: 'Nearly 200 pyramids stand at Meroë, and more elsewhere in Sudan: more than in all of Egypt.',
      },
    ],
  },
  aksum: {
    1: [
      {
        id: 'a1-where',
        text: 'Where was the kingdom of Aksum?',
        choices: [
          ok('In the highlands of what are now Ethiopia and Eritrea, near the Red Sea'),
          no('In the middle of the Sahara Desert', 'africa-one-land', 'Look around: green hills and valleys, not sand.'),
          no('On an island far out at sea', 'place-mixup', 'Find the Aksum pin on the map of Africa.'),
        ],
        nudge: 'Find the Aksum pin. What is the land like there?',
        focus: 'hills',
        model: 'Look at the hills around the valley: highlands.',
        explain: 'Aksum grew up in the cool, green highlands of the Horn of Africa, close to the Red Sea.',
      },
      {
        id: 'a1-teff',
        text: 'Teff is a tiny grain. What is it used to make?',
        choices: [ok('Injera, a soft, flat bread'), no('Paper to write on', 'wrong-reason', 'Teff is food.'), no('Bricks for houses', 'wrong-reason', 'Teff is food.')],
        nudge: 'Teff is a grain. What do people make from grain?',
        focus: 'fields',
        model: 'Look at the teff fields in the valley.',
        explain: 'Teff flour makes injera, a soft, flat bread that is still eaten every day in Ethiopia and Eritrea.',
      },
      {
        id: 'a1-reservoir',
        text: 'In the highlands, most rain falls in one season, Kiremt. Why build reservoirs?',
        choices: [
          ok('To save rainwater for the dry months'),
          no('To stop the rain from falling', 'wrong-reason', 'Nobody can stop the rain.'),
          no('Because it rains every day of the year', 'season-mixup', 'Remember Bega, the long dry season.'),
        ],
        nudge: 'What happens after Kiremt ends?',
        focus: 'town',
        model: 'Watch the water: it fills in Kiremt and drops in Bega.',
        explain: 'Reservoirs catch the big rains and store the water for the months of Bega, when no rain falls.',
      },
      {
        id: 'a1-terrace',
        text: 'Why build terraces on the hillsides?',
        choices: [
          ok('Flat steps hold the soil and water, so rain doesn’t wash the soil away'),
          no('To make the hills taller', 'wrong-reason', 'Terraces make the ground flat, not taller.'),
          no('So people have somewhere to sit', 'wrong-reason', 'Terraces are for farming.'),
        ],
        nudge: 'What does heavy rain do to soil on a steep hill?',
        focus: 'hills',
        model: 'Look at the hillsides: steps of stone walls, each with a flat field.',
        explain: 'On a slope, rain washes soil downhill. Stone walls make flat steps that keep soil and water in place.',
      },
    ],
    2: [
      {
        id: 'a2-coins',
        text: 'Before coins, people swapped goods: grain for wood. What do coins make easier?',
        choices: [
          ok('Paying for things without carrying goods to swap'),
          no('Growing more teff', 'wrong-reason', 'Coins don’t help plants grow.'),
          no('Making it rain', 'wrong-reason', 'Coins can’t change the weather.'),
        ],
        nudge: 'Is it easier to carry a heavy sack of grain, or a few coins?',
        focus: 'town',
        model: 'At the market, pay with goods or with coins: coins cost you less.',
        explain: 'With coins you don’t need to find someone who wants exactly what you have. Trade becomes quicker and easier.',
      },
      {
        id: 'a2-adulis',
        text: 'Aksum’s port was Adulis, on the Red Sea. Who came to trade?',
        choices: [
          ok('Traders from Rome, Arabia, Persia and India'),
          no('No one: Aksum never traded', 'africa-cut-off', 'Aksum’s coins have been found far away. How did they get there?'),
          no('Only people from Aksum', 'africa-cut-off', 'Ships came from across the sea.'),
        ],
        nudge: 'Ships cross the Red Sea. Where could they come from?',
        focus: 'town',
        model: 'Look at the caravan market: the road leads down to the sea.',
        explain: 'Adulis was a busy port. Ships brought goods from Rome, Arabia, Persia and India, and took away ivory, gold and incense.',
      },
      {
        id: 'a2-geez',
        text: 'Aksum wrote in Geʿez. Is its writing still used?',
        choices: [
          ok('Yes: its letters are used in Ethiopia and Eritrea today'),
          no('No: Aksum never wrote anything down', 'no-writing', 'Aksum’s kings carved long messages in stone.'),
          no('No: nobody can read it now', 'wrong-reason', 'Millions of people use these letters every day.'),
        ],
        nudge: 'Amharic and Tigrinya are written with letters that grew from Geʿez.',
        focus: 'town',
        model: 'Look at the school: scribes learning Geʿez.',
        explain: 'Geʿez letters are used today to write Amharic, Tigrinya and other languages, and Geʿez is still read in churches.',
      },
      {
        id: 'a2-trees',
        text: 'What happens if people cut too many trees on the hills?',
        choices: [
          ok('Rain washes the soil down the hills, and there is less wood'),
          no('Nothing changes', 'wrong-reason', 'Tree roots hold the soil.'),
          no('More trees grow right away', 'more-is-better', 'Trees take many years to grow back.'),
        ],
        nudge: 'What holds the soil on a hillside?',
        focus: 'woods',
        model: 'Look at the woods on the hills.',
        explain: 'Tree roots hold soil in place. Without trees, rain washes soil away, and the land gets poorer.',
      },
    ],
    3: [
      {
        id: 'a3-stelae',
        text: 'What were Aksum’s stelae?',
        choices: [
          ok('Tall carved stone pillars, made to look like tall buildings'),
          no('Big wooden ships', 'wrong-reason', 'Look at your great work.'),
          no('Gold coins', 'wrong-reason', 'Look at your great work.'),
        ],
        nudge: 'Look at your great work.',
        focus: 'wonder',
        model: 'Each stele has carved windows and doors, like a stone tower.',
        explain: 'The stelae are single pieces of granite, carved to look like tall buildings. The tallest still standing is about 24 meters high.',
      },
      {
        id: 'a3-return',
        text: 'In 1937, one stele was taken from Aksum to Rome. In 2005, it was given back. Why does that matter?',
        choices: [
          ok('It belongs with the people whose history it tells'),
          no('Rome had run out of room for it', 'wrong-reason', 'Think about who the stele belongs to.'),
          no('It doesn’t matter where it is', 'wrong-reason', 'The stele is part of Aksum’s history.'),
        ],
        nudge: 'Who made the stele, and whose history is it?',
        focus: 'wonder',
        model: 'Look at the stelae standing together in Aksum.',
        explain: 'The stele was made by Aksum’s people and is part of their history. Returning it put it back where it belongs.',
      },
      {
        id: 'a3-powers',
        text: 'A writer long ago named four great kingdoms of the world: Rome, Persia, China and Aksum. What does this show?',
        choices: [
          ok('Aksum was one of the great powers of its time'),
          no('Aksum was a very small village', 'wrong-reason', 'It is on a list with Rome and China.'),
          no('Africa had no great kingdoms', 'africa-cut-off', 'Aksum is on the list.'),
        ],
        nudge: 'Who else is on the list?',
        focus: 'town',
        model: 'Rome, Persia, China and Aksum: four great powers.',
        explain: 'About 1,700 years ago, the Persian writer Mani named Aksum as one of the four great kingdoms of the world.',
      },
      {
        id: 'a3-coins-india',
        text: 'How do we know Aksum traded with faraway lands?',
        choices: [
          ok('Aksum’s coins have been found as far away as India'),
          no('Aksum had airplanes', 'no-evidence', 'That was over 1,500 years ago.'),
          no('Someone guessed it', 'no-evidence', 'We know from things that were found.'),
        ],
        nudge: 'What could travelers have carried and dropped far away?',
        focus: 'town',
        model: 'Look at the mint: coins with the kings’ names.',
        explain: 'Coins with Aksum’s kings’ names have been dug up in Arabia and India: evidence of trade far across the sea.',
      },
    ],
  },
  zimbabwe: {
    1: [
      {
        id: 'z1-where',
        text: 'Where was Great Zimbabwe?',
        choices: [
          ok('On a high, grassy plateau in southern Africa'),
          no('In the middle of the Sahara Desert', 'africa-one-land', 'Look around: green grass, woods and granite hills.'),
          no('Next to the Nile in Egypt', 'place-mixup', 'Find the Great Zimbabwe pin on the map of Africa.'),
        ],
        nudge: 'Find the Great Zimbabwe pin. Is it in the north or the south of Africa?',
        focus: 'hills',
        model: 'Look at the grassland and the granite hills around your town.',
        explain: 'Great Zimbabwe was built on the high plateau between two rivers, the Zambezi and the Limpopo, in what is now the country of Zimbabwe.',
      },
      {
        id: 'z1-name',
        text: 'The name Zimbabwe comes from Shona words. What does it mean?',
        choices: [
          ok('Houses of stone'),
          no('River of gold', 'wrong-reason', 'Think about what the city is famous for building.'),
          no('Land of rain', 'wrong-reason', 'Look at your great work.'),
        ],
        nudge: 'What are the city’s great walls made of?',
        focus: 'wonder',
        model: 'Look at the Great Enclosure: granite blocks.',
        explain: 'Zimbabwe comes from Shona words that mean “houses of stone”. Today a whole country is named after the city.',
      },
      {
        id: 'z1-cattle',
        text: 'On the plateau, what showed that a family was rich?',
        choices: [
          ok('A big herd of cattle'),
          no('A big pile of sand', 'wrong-reason', 'Sand is everywhere. What did people look after on the grassland?'),
          no('Lots of fish', 'place-mixup', 'There is no big river or sea here.'),
        ],
        nudge: 'What animals live in your kraals?',
        focus: 'town',
        model: 'Look at the cattle kraals on the grassland.',
        explain: 'Cattle gave milk and meat, and a big herd was wealth. Leaders with many cattle could feed many people.',
      },
      {
        id: 'z1-gold-season',
        text: 'Miners dug most of the gold in the dry season. Why then?',
        choices: [
          ok('The harvest was done, so farmers had time to dig'),
          no('Gold only appears in the dry season', 'wrong-reason', 'The gold is always in the rock.'),
          no('It rained gold in the dry season', 'season-mixup', 'No rain falls in the dry season.'),
        ],
        nudge: 'What are farmers busy with in the rainy season?',
        focus: 'hills',
        model: 'Watch the gold diggings: they work in the dry season.',
        explain: 'In the rains, everyone was needed in the fields. After the harvest, people had time for other work, like digging gold.',
      },
    ],
    2: [
      {
        id: 'z2-trade',
        text: 'Where did Great Zimbabwe’s gold go?',
        choices: [
          ok('To the coast of the Indian Ocean, where Swahili traders bought it'),
          no('Nowhere: nobody wanted gold', 'africa-cut-off', 'Traders came a long way for it.'),
          no('Only to the house next door', 'africa-cut-off', 'Think about the traders at your trading camp.'),
        ],
        nudge: 'Where did the traders at your trading camp come from?',
        focus: 'town',
        model: 'Look at the trading camp: traders from the coast.',
        explain: 'Gold went down to towns on the coast like Sofala and Kilwa. From there, ships carried it across the Indian Ocean.',
      },
      {
        id: 'z2-mortar',
        text: 'What holds the blocks of the Great Enclosure together?',
        choices: [
          ok('Nothing: the blocks are stacked so carefully that they stay up'),
          no('Glue made of gold', 'wrong-reason', 'Gold was for trade, not for walls.'),
          no('Steel bars inside', 'wrong-reason', 'There is no metal inside the walls.'),
        ],
        nudge: 'Look closely at the wall. Can you see anything between the blocks?',
        focus: 'wonder',
        model: 'Look at the courses of blocks in the Great Enclosure.',
        explain: 'It is a dry-stone wall: no mortar at all. The builders shaped and stacked the granite blocks so well that the wall still stands after 700 years.',
      },
      {
        id: 'z2-granite',
        text: 'How did builders get flat granite slabs?',
        choices: [
          ok('The granite hills split into flat slabs, and builders broke them into blocks'),
          no('They bought them from Egypt', 'place-mixup', 'Egypt is very far away, in the north.'),
          no('They made them from mud bricks', 'wrong-reason', 'These walls are stone, not mud.'),
        ],
        nudge: 'Look at the grey hills around the town.',
        focus: 'hills',
        model: 'Look at the granite hills: flat slabs peel off the rock.',
        explain: 'Hot days and cold nights make granite peel off in flat layers. Builders broke these slabs into neat blocks.',
      },
      {
        id: 'z2-woods',
        text: 'A big city needs a lot of wood for roofs and fires. What happens if people cut too much?',
        choices: [
          ok('The woodland gets smaller, and wood runs out'),
          no('More trees grow right away', 'more-is-better', 'Trees take many years to grow back.'),
          no('Nothing changes', 'wrong-reason', 'Watch the woods number at the top.'),
        ],
        nudge: 'Watch your woods number when the woodcutters work.',
        focus: 'woods',
        model: 'Look at the miombo woodland.',
        explain: 'Cutting faster than trees grow back shrinks the woodland. Some historians think the big city may have used up wood and grass nearby.',
      },
    ],
    3: [
      {
        id: 'z3-who',
        text: 'Who built Great Zimbabwe?',
        choices: [
          ok('The ancestors of the Shona people, who live in Zimbabwe today'),
          no('Visitors from another continent', 'outsiders-built', 'The evidence points to the people who lived right here.'),
          no('Nobody knows anything about it', 'no-evidence', 'Archaeologists have found a lot.'),
        ],
        nudge: 'Who lived in the houses next to the walls?',
        focus: 'houses',
        model: 'Look at your daga houses next to the stone walls.',
        explain: 'Archaeology, pottery and Shona history all show that Great Zimbabwe was built by the ancestors of the Shona. Long ago, some people wrongly said outsiders built it.',
      },
      {
        id: 'z3-china',
        text: 'How do we know Great Zimbabwe traded with faraway lands?',
        choices: [
          ok('Dishes from China and glass beads were dug up there'),
          no('Someone guessed it', 'no-evidence', 'We know from things that were found.'),
          no('The walls are made of Chinese stone', 'wrong-reason', 'The walls are local granite.'),
        ],
        nudge: 'What could traders have brought and left behind?',
        focus: 'town',
        model: 'Look at the trading camp.',
        explain: 'Archaeologists found Chinese dishes, Persian pottery, glass beads and a coin from Kilwa at Great Zimbabwe: things that came by sea.',
      },
      {
        id: 'z3-bird',
        text: 'Carved soapstone birds were found at Great Zimbabwe. Where can you see a bird like them today?',
        choices: [
          ok('On the flag of the country of Zimbabwe'),
          no('Nowhere: they were all lost', 'no-evidence', 'Several of them survive.'),
          no('On the pyramids of Egypt', 'place-mixup', 'Egypt is far to the north.'),
        ],
        nudge: 'The country is named after the city. What else might it take from it?',
        focus: 'wonder',
        model: 'The birds stood on pillars on the hill.',
        explain: 'Eight carved birds were found at Great Zimbabwe. A Zimbabwe Bird is on the country’s flag and coat of arms today.',
      },
      {
        id: 'z3-built',
        text: 'Some old books said Great Zimbabwe was too grand to be built by Africans. What does the evidence show?',
        choices: [
          ok('African builders made it, using local granite and their own skills'),
          no('The old books were right', 'outsiders-built', 'Archaeologists checked, and the evidence says otherwise.'),
          no('It built itself', 'wrong-reason', 'Walls need builders.'),
        ],
        nudge: 'Who did your Story Questions say lived here?',
        focus: 'wonder',
        model: 'Look at the Great Enclosure.',
        explain: 'Those old ideas were wrong and unfair. Digs and dating show the city was built over about 300 years by local people.',
      },
    ],
  },
  mali: {
    1: [
      {
        id: 'm1-where',
        text: 'Where was the Mali Empire?',
        choices: [
          ok('In West Africa, along the Niger River'),
          no('On the coast of the Red Sea', 'place-mixup', 'That is Aksum. Find the Mali pin on the map.'),
          no('In the far south of Africa', 'place-mixup', 'Find the Mali pin on the map of Africa.'),
        ],
        nudge: 'Find the Mali pin. Which big river is next to it?',
        focus: 'river',
        model: 'Look at the river by your town: the Niger.',
        explain: 'Mali grew up along the Niger River in West Africa, between the Sahara Desert to the north and green forests to the south.',
      },
      {
        id: 'm1-rice',
        text: 'In Egypt, nothing grew in the flood. What grows in Mali’s flood?',
        choices: [
          ok('Rice, in the flood water'),
          no('Nothing: it is the same as Egypt', 'season-mixup', 'Look at your fields in the flood season.'),
          no('Only cactus', 'africa-one-land', 'This is a green river plain, not a desert.'),
        ],
        nudge: 'Look at your fields when the water rises.',
        focus: 'fields',
        model: 'Look at the rice fields under the flood water.',
        explain: 'African rice was first grown here, about 3,000 years ago. It grows in the flood water and is harvested when the water goes down.',
      },
      {
        id: 'm1-mounds',
        text: 'Why are Mali’s towns and villages built on mounds?',
        choices: [
          ok('To stay dry above the flood'),
          no('To be closer to the sun', 'wrong-reason', 'Think about what covers the plain each year.'),
          no('Because there was no flat ground', 'wrong-reason', 'The plain is very flat.'),
        ],
        nudge: 'What happens to the plain in the flood season?',
        focus: 'houses',
        model: 'Look at the houses on the mounds when the water rises.',
        explain: 'Every year the Niger floods the plain. Towns like Djenné were built on raised mounds, so they stay dry.',
      },
      {
        id: 'm1-griots',
        text: 'Sundiata Keita started the Mali Empire about 800 years ago. How do we know his story?',
        choices: [
          ok('Griots have sung and told it for hundreds of years'),
          no('From a film made at the time', 'no-evidence', 'There were no films 800 years ago.'),
          no('Nobody knows anything about him', 'no-evidence', 'His story is still told today.'),
        ],
        nudge: 'Who is telling you these stories right now?',
        focus: 'town',
        model: 'Jeli Awa is a griot, like the ones who keep Sundiata’s story.',
        explain: 'Griots keep history in songs and stories and pass them on. The Epic of Sundiata is still told by griots today.',
      },
    ],
    2: [
      {
        id: 'm2-salt',
        text: 'Why did traders from the south give gold for salt?',
        choices: [
          ok('There was very little salt where they lived, and people need salt'),
          no('Salt was prettier than gold', 'wrong-reason', 'Think about what salt is for.'),
          no('They had no gold at all', 'wrong-reason', 'They are the ones bringing the gold.'),
        ],
        nudge: 'Where did the salt come from? Where did the gold come from?',
        focus: 'town',
        model: 'At the market: salt from the Sahara, gold from the south.',
        explain: 'Salt came from mines in the Sahara, and gold from the south. Each side had what the other lacked, so they traded.',
      },
      {
        id: 'm2-caravans',
        text: 'How did salt cross the Sahara Desert?',
        choices: [
          ok('On camels, in long caravans'),
          no('By train', 'wrong-reason', 'This was about 700 years ago.'),
          no('Down the Nile', 'place-mixup', 'The Nile is far to the east.'),
        ],
        nudge: 'Which animal can walk for days with little water?',
        focus: 'town',
        model: 'Look at the trade box: a salt caravan from Taghaza.',
        explain: 'Caravans of camels carried big slabs of salt for weeks across the desert. Salt caravans still come to Timbuktu today.',
      },
      {
        id: 'm2-fish',
        text: 'Your fishing camps use salt. What is it for?',
        choices: [
          ok('Salt helps keep the fish from going bad'),
          no('It makes the fish swim faster', 'wrong-reason', 'The fish has already been caught.'),
          no('It makes the river taste better', 'wrong-reason', 'The salt goes on the fish.'),
        ],
        nudge: 'How can food be kept for a long time without a fridge?',
        focus: 'river',
        model: 'Look at the fish drying on the racks.',
        explain: 'Drying and salting keeps fish good for a long time, so it can be stored and traded far away.',
      },
      {
        id: 'm2-mosque',
        text: 'The great mosque of Djenné is made of mud. Why is it replastered every year?',
        choices: [
          ok('The rains wash some mud away, so fresh mud keeps it strong'),
          no('To change its color', 'wrong-reason', 'Think about what rain does to mud.'),
          no('Because it is new every year', 'wrong-reason', 'The building stays; only its coat of mud is new.'),
        ],
        nudge: 'What does heavy rain do to mud?',
        focus: 'wonder',
        model: 'Look at the wooden poles on the towers: builders stand on them.',
        explain: 'Each year, before the rains, the whole town helps put fresh mud on the mosque in a big festival. The wooden poles help them climb.',
      },
    ],
    3: [
      {
        id: 'm3-timbuktu',
        text: 'What was Timbuktu famous for?',
        choices: [
          ok('Scholars, schools and books'),
          no('Nothing: there was no writing in West Africa', 'no-writing', 'Your copyists make books.'),
          no('Only for being a desert', 'africa-one-land', 'People came from far away to study there.'),
        ],
        nudge: 'What do your copyists make?',
        focus: 'town',
        model: 'Look at the copyists’ house and the scholars’ school.',
        explain: 'Timbuktu was a city of learning. Scholars wrote and copied books about science, law, history and stars.',
      },
      {
        id: 'm3-books',
        text: 'How do we know Timbuktu’s scholars wrote so much?',
        choices: [
          ok('Hundreds of thousands of their handwritten books still exist'),
          no('Somebody imagined it', 'no-evidence', 'You can see the books today.'),
          no('The books were all lost', 'no-evidence', 'Families kept them safe for hundreds of years.'),
        ],
        nudge: 'What did the scholars leave behind?',
        focus: 'town',
        model: 'Look at the books at the copyists’ house.',
        explain: 'Families in Timbuktu kept the old books safe for centuries. Today they are being studied and copied.',
      },
      {
        id: 'm3-musa',
        text: 'Mansa Musa, a king of Mali, was famous in Europe and Arabia. Why?',
        choices: [
          ok('He was very rich in gold, and people far away heard about it'),
          no('He invented the camel', 'wrong-reason', 'Camels were around long before him.'),
          no('He never left home', 'africa-cut-off', 'He made a long journey across the Sahara.'),
        ],
        nudge: 'What did traders from the south bring to Mali?',
        focus: 'town',
        model: 'Look at your gold from the trade.',
        explain: 'In 1324 Mansa Musa traveled to Mecca with so much gold that people talked about it for years. A map made in Spain in 1375 shows him holding gold.',
      },
      {
        id: 'm3-delta',
        text: 'Is Mali’s land all desert?',
        choices: [
          ok('No: the Niger floods a huge green plain, with rice, fish and cattle'),
          no('Yes: it is all sand', 'africa-one-land', 'Look at the river and your fields.'),
          no('Yes, and nobody could live there', 'africa-one-land', 'Your town lives there.'),
        ],
        nudge: 'Look around your town.',
        focus: 'river',
        model: 'Look at the river and the green plain.',
        explain: 'The Sahara is to the north, but the Niger’s inland delta is a huge wetland full of life. Africa has many kinds of land.',
      },
    ],
  },
  dogon: {
    1: [
      {
        id: 'd1-where',
        text: 'Where do the Dogon live?',
        choices: [
          ok('Along the Bandiagara cliff in Mali, in West Africa'),
          no('On an island in the sea', 'place-mixup', 'Find the Dogon pin on the map of Africa.'),
          no('In the rainforest by the Congo River', 'place-mixup', 'Look around: a cliff, rock and a sandy plain.'),
        ],
        nudge: 'Find the Dogon pin. Which chapter is close to it?',
        focus: 'hills',
        model: 'Look at the tall cliff behind the village.',
        explain: 'The Dogon live along the Bandiagara cliff in Mali, not far from the Niger River and the old towns of the Mali Empire.',
      },
      {
        id: 'd1-cliff',
        text: 'Why are Dogon villages on the rocky slope at the foot of the cliff?',
        choices: [
          ok('The slope is dry and safe, and the fields stay free on the plain'),
          no('Because it is the warmest place', 'wrong-reason', 'Think about what the plain is used for.'),
          no('Because the plain is under the sea', 'wrong-reason', 'The plain is dry land for fields.'),
        ],
        nudge: 'Where do your fields go, and where do your homes go?',
        focus: 'houses',
        model: 'Look at the houses on the slope and the fields below.',
        explain: 'Building on the rocky slope keeps homes safe and dry and leaves the good sandy soil of the plain for farming.',
      },
      {
        id: 'd1-millet',
        text: 'Rain falls for only about three months here. Which grain grows well?',
        choices: [
          ok('Millet, which needs little rain'),
          no('Rice, which grows in deep water', 'place-mixup', 'There is no big river here.'),
          no('Nothing can grow here', 'africa-one-land', 'Look at your fields.'),
        ],
        nudge: 'What grows in your fields?',
        focus: 'fields',
        model: 'Look at the millet on the plain.',
        explain: 'Millet grows quickly in the short rains and can stand the heat, so it is the main food of the Dogon.',
      },
      {
        id: 'd1-granary',
        text: 'Why do Dogon families keep millet in granaries?',
        choices: [
          ok('So there is food in the long months with no rain'),
          no('To keep the millet wet', 'wrong-reason', 'Granaries keep grain dry.'),
          no('Because millet grows inside them', 'wrong-reason', 'Millet grows in the fields.'),
        ],
        nudge: 'What happens in the hot season?',
        focus: 'houses',
        model: 'Look at the granaries with their straw hats.',
        explain: 'The harvest has to last until the next one. Granaries keep millet dry and safe from animals for a long time.',
      },
    ],
    2: [
      {
        id: 'd2-pools',
        text: 'There is no river here. Where does the water come from?',
        choices: [
          ok('Rain saved in rock pools, and deep wells'),
          no('From the sea next door', 'place-mixup', 'The sea is very far away.'),
          no('It rains every day', 'season-mixup', 'Remember the long hot season.'),
        ],
        nudge: 'What did you build on the plateau?',
        focus: 'hills',
        model: 'Look at the rock pools on the plateau.',
        explain: 'In the rains, water collects in hollows in the rock. Low stone walls make the pools hold more, and deep wells reach water underground.',
      },
      {
        id: 'd2-market',
        text: 'Dogon villages hold a market every five days. Who comes?',
        choices: [
          ok('People from many villages, the plain and the river, to trade'),
          no('Nobody: the Dogon never trade', 'africa-cut-off', 'Look at the traders at your market.'),
          no('Only people from far across the sea', 'wrong-reason', 'The traders come from nearby.'),
        ],
        nudge: 'Who came to your market?',
        focus: 'town',
        model: 'Look at the market.',
        explain: 'Markets bring together people from nearby villages, herders from the plain and traders from the river towns.',
      },
      {
        id: 'd2-stories',
        text: 'How do Dogon children learn their history?',
        choices: [
          ok('Elders tell the stories, and children learn them by heart'),
          no('There is no Dogon history', 'no-evidence', 'The elders know a lot of it.'),
          no('Only from video games', 'wrong-reason', 'Dogon history is much older than video games.'),
        ],
        nudge: 'What happens at the story circle?',
        focus: 'town',
        model: 'Look at the story circle.',
        explain: 'Much of Dogon history is kept by telling it: elders pass it on in stories, songs and masked dances.',
      },
      {
        id: 'd2-trees',
        text: 'What happens if people cut too many trees on the plain?',
        choices: [
          ok('The trees run out, and the land dries out more'),
          no('More trees grow right away', 'more-is-better', 'Trees take many years to grow back.'),
          no('It starts to rain more', 'wrong-reason', 'Cutting trees does not bring rain.'),
        ],
        nudge: 'Watch your woods number when the woodcutters work.',
        focus: 'woods',
        model: 'Look at the baobabs and the other trees on the plain.',
        explain: 'Trees give shade, wood, food and leaves. Cutting faster than they grow back leaves the land bare.',
      },
    ],
    3: [
      {
        id: 'd3-today',
        text: 'Do the Dogon still live by the cliff?',
        choices: [
          ok('Yes: they live there today, and still farm millet'),
          no('No: they all lived long ago', 'all-in-the-past', 'The Dogon live there right now.'),
          no('No: nobody ever lived there', 'no-evidence', 'The villages are still there.'),
        ],
        nudge: 'Look at the timeline on the map of Africa. Does the Dogon bar stop?',
        focus: 'houses',
        model: 'The Dogon bar on the timeline runs all the way to today.',
        explain: 'The Dogon live along the cliff today. Their villages, granaries and togu nas are a World Heritage Site.',
      },
      {
        id: 'd3-tellem',
        text: 'Who lived at the cliff before the Dogon?',
        choices: [
          ok('The Tellem, who built little houses high in the cliff'),
          no('Nobody ever lived there before', 'no-evidence', 'There are old buildings high in the cliff.'),
          no('People from Ancient Egypt', 'place-mixup', 'Egypt is very far away, and much older.'),
        ],
        nudge: 'Look high up on the cliff face.',
        focus: 'hills',
        model: 'Look at the cliff behind the village.',
        explain: 'The Tellem lived here before the Dogon came, about 600 years ago. Their buildings are still high up in the cliff.',
      },
      {
        id: 'd3-togu',
        text: 'Why is the roof of a togu na so low?',
        choices: [
          ok('So people stay sitting, and talk calmly'),
          no('Because the builders ran out of stone', 'wrong-reason', 'It is low on purpose.'),
          no('To keep out the sunshine forever', 'wrong-reason', 'Think about the people inside.'),
        ],
        nudge: 'Can you stand up in a togu na?',
        focus: 'wonder',
        model: 'Look at the togu na’s thick, low roof.',
        explain: 'Nobody can stand up under a togu na. People say it keeps everyone sitting, so arguments stay calm.',
      },
      {
        id: 'd3-know',
        text: 'How do we know about Tellem life long ago?',
        choices: [
          ok('Archaeologists found Tellem baskets, cloth and tools in the cliff'),
          no('Someone made it up', 'no-evidence', 'We know from things that were found.'),
          no('From photos taken by the Tellem', 'no-evidence', 'There were no cameras then.'),
        ],
        nudge: 'What could have been left in the dry caves of the cliff?',
        focus: 'hills',
        model: 'Look at the cliff face.',
        explain: 'The dry cliff kept things safe for hundreds of years. Archaeologists found baskets, cloth and tools left by the Tellem.',
      },
    ],
  },
  zulu: {
    1: [
      {
        id: 'zu1-where',
        text: 'Where is the Zulu Kingdom?',
        choices: [
          ok('In the green hills of South Africa, near the Indian Ocean'),
          no('In the Sahara Desert', 'africa-one-land', 'Look around: green hills, a river and woods.'),
          no('Next to Egypt, on the Nile', 'place-mixup', 'Find the Zulu pin on the map of Africa.'),
        ],
        nudge: 'Find the Zulu pin. Is it in the north or the south of Africa?',
        focus: 'river',
        model: 'Look at the green hills and the river valley.',
        explain: 'The Zulu Kingdom grew up in the hills of KwaZulu-Natal, in South Africa, between the mountains and the Indian Ocean.',
      },
      {
        id: 'zu1-ring',
        text: 'In a Zulu homestead, what is in the middle of the ring of houses?',
        choices: [
          ok('The cattle kraal'),
          no('A pyramid', 'place-mixup', 'Pyramids are in another chapter.'),
          no('A big market', 'wrong-reason', 'Look at the middle of your homestead.'),
        ],
        nudge: 'What did you build first, before the houses could go up?',
        focus: 'houses',
        model: 'Look at the houses standing around the kraal.',
        explain: 'Homes stand in a ring, and the cattle kraal is in the middle. Cattle were the heart of the homestead and of a family’s wealth.',
      },
      {
        id: 'zu1-house',
        text: 'What is a Zulu beehive house made of?',
        choices: [
          ok('Bent sticks, covered with thick grass'),
          no('Cut stone blocks', 'place-mixup', 'Stone walls are at Great Zimbabwe and Aksum.'),
          no('Ice', 'africa-one-land', 'It is warm here, with green hills.'),
        ],
        nudge: 'Look closely at the roof of a house.',
        focus: 'houses',
        model: 'The round roof goes all the way to the ground.',
        explain: 'A frame of bent sticks is tied together and thatched with thick grass, so the house looks like a beehive.',
      },
      {
        id: 'zu1-winter',
        text: 'Nothing grows in the fields in winter. What does a family eat?',
        choices: [
          ok('Grain saved in the pits, and milk from the cattle'),
          no('Fresh sorghum from the fields', 'season-mixup', 'Look at the fields in winter.'),
          no('Nothing until spring', 'wrong-reason', 'Think about what you stored, and what gives food all year.'),
        ],
        nudge: 'What did you build to keep grain? What gives food all year?',
        focus: 'fields',
        model: 'The grain pits, and the cows in the kraals.',
        explain: 'Families stored sorghum in pits under the kraal, and cows gave milk all year, often made into thick sour milk called amasi.',
      },
    ],
    2: [
      {
        id: 'zu2-pits',
        text: 'Why did families keep their grain in pits under the cattle kraal?',
        choices: [
          ok('The cattle stood on top, so the grain was safe from thieves'),
          no('Because grain grows better in the dark', 'wrong-reason', 'The grain was already harvested.'),
          no('Because cows eat the grain', 'wrong-reason', 'Then there would be none left for the family.'),
        ],
        nudge: 'Who would try to get past a whole herd of cattle?',
        focus: 'houses',
        model: 'Look at the grain pits by the kraal.',
        explain: 'A sealed pit under the kraal kept grain dry for a long time, and with the cattle standing on top nobody could take it.',
      },
      {
        id: 'zu2-beads',
        text: 'Glass beads came from traders at the ports. What did Zulu beadwork do?',
        choices: [
          ok('The colors and patterns could send a message'),
          no('It was only used to pay taxes', 'wrong-reason', 'Read the beadwork hut card again.'),
          no('Nothing: nobody made beadwork here', 'no-writing', 'Look at your beadwork hut.'),
        ],
        nudge: 'Read the card for the beadwork hut.',
        focus: 'town',
        model: 'Strings of bright beads by the beadwork hut.',
        explain: 'Each color can carry a meaning, so a beaded piece can say something, like a letter. Zulu beadwork is still made and worn today.',
      },
      {
        id: 'zu2-poets',
        text: 'How were the stories of the Zulu kings kept?',
        choices: [
          ok('Praise poets learned long poems by heart and recited them'),
          no('Nobody remembered them', 'no-evidence', 'Look at your praise poets’ circle.'),
          no('They were carved on pyramids', 'place-mixup', 'There are no pyramids here.'),
        ],
        nudge: 'What does a praise poet do?',
        focus: 'town',
        model: 'The circle where young people learn the poems.',
        explain: 'A praise poet, an imbongi, recites izibongo: long poems about a king’s deeds. They were learned by heart and passed down.',
      },
      {
        id: 'zu2-trade',
        text: 'Who did the Zulu Kingdom trade with?',
        choices: [
          ok('Neighbors, and traders at ports on the Indian Ocean coast'),
          no('Nobody: they never met anyone else', 'africa-cut-off', 'Think about where your beads came from.'),
          no('Only with the Romans', 'place-mixup', 'Look at who came to your trading place.'),
        ],
        nudge: 'Where did your glass beads come from?',
        focus: 'town',
        model: 'Traders from Port Natal and Delagoa Bay.',
        explain: 'Traders at Port Natal and Delagoa Bay brought glass beads, brass and cloth, and took cattle hides and ivory.',
      },
    ],
    3: [
      {
        id: 'zu3-today',
        text: 'Do Zulu people still live in South Africa today?',
        choices: [
          ok('Yes: millions of people speak isiZulu, and there is still a Zulu king'),
          no('No, the Zulu people lived only long ago', 'all-in-the-past', 'The Zulu pin on the map says “still lives on today”.'),
          no('No, they all moved to Europe', 'wrong-reason', 'Look at the timeline on the map.'),
        ],
        nudge: 'Look at the Zulu pin on the timeline.',
        focus: 'town',
        model: 'Homesteads like yours still stand in KwaZulu-Natal.',
        explain: 'isiZulu is the language spoken in the most homes in South Africa, and the Zulu Kingdom still has a king today.',
      },
      {
        id: 'zu3-pattern',
        text: 'How do archaeologists know that farmers here kept grain under the kraal long ago?',
        choices: [
          ok('They dug up old villages and found grain pits inside the kraals'),
          no('A movie showed it', 'no-evidence', 'A movie is not evidence. What would people find in the ground?'),
          no('Nobody can know', 'no-evidence', 'Think about what is left behind in the ground.'),
        ],
        nudge: 'What would be left in the ground after a thousand years?',
        focus: 'houses',
        model: 'Look at the grain pits by the kraal.',
        explain: 'Archaeologists dug up farming villages across southern Africa, some over a thousand years old, and found the kraal in the middle with grain pits inside.',
      },
      {
        id: 'zu3-capital',
        text: 'How do we know uMgungundlovu, King Dingane’s capital, had more than a thousand houses?',
        choices: [
          ok('Archaeologists found the floors of the houses, and visitors wrote about it'),
          no('Someone guessed', 'no-evidence', 'A guess is not evidence.'),
          no('The houses are all still standing from that time', 'wrong-reason', 'Grass houses don’t last 200 years.'),
        ],
        nudge: 'What is left of a grass house after it is gone?',
        focus: 'wonder',
        model: 'Look at the rings of houses in the royal homestead.',
        explain: 'The hard clay floors of the houses were found in the ground, and people who visited the king wrote down what they saw. Some houses have been built again there.',
      },
      {
        id: 'zu3-oral',
        text: 'Praise poems were spoken, not written. Can they still teach us about the past?',
        choices: [
          ok('Yes: they were passed down carefully, and historians study them'),
          no('No, only writing counts as history', 'no-writing', 'Think about the griots, like Jeli Awa.'),
          no('No, nobody remembers them now', 'all-in-the-past', 'Praise poets still perform today.'),
        ],
        nudge: 'Think about Jeli Awa. How does a griot keep history?',
        focus: 'town',
        model: 'The praise poets’ circle in your town.',
        explain: 'Spoken history like praise poems was learned word for word and passed down. Historians compare it with what archaeologists find.',
      },
    ],
  },
  maasai: {
    1: [
      {
        id: 'ma1-where',
        text: 'Where do the Maasai live?',
        choices: [
          ok('On the grasslands of Kenya and Tanzania, in East Africa'),
          no('In the cold mountains of the far north', 'place-mixup', 'Find the Maasai pin on the map of Africa.'),
          no('In a city by the Nile', 'place-mixup', 'Look around: open grassland and acacia trees.'),
        ],
        nudge: 'Find the Maasai pin. Is it in the east or the west of Africa?',
        focus: 'fields',
        model: 'Look at the open grassland and the flat-topped acacia trees.',
        explain: 'The Maasai live in East Africa, on the grasslands of southern Kenya and northern Tanzania.',
      },
      {
        id: 'ma1-food',
        text: 'What gives a Maasai family most of its food?',
        choices: [
          ok('Their cattle, with milk every day'),
          no('Big fields of rice', 'place-mixup', 'Rice grows in the Mali chapter.'),
          no('Fish from the sea', 'place-mixup', 'There is no sea here.'),
        ],
        nudge: 'What did you build to make food?',
        focus: 'fields',
        model: 'Look at the cows in the kraals.',
        explain: 'Cattle give milk every day, and sometimes meat. For the Maasai, cattle are food, wealth and a big part of life.',
      },
      {
        id: 'ma1-grass',
        text: 'What happens if there are too many cattle for the grass?',
        choices: [
          ok('The grass is eaten faster than it grows, and the cows give less milk'),
          no('More cattle always means more milk', 'more-is-better', 'Watch the grass meter when you add kraals.'),
          no('The grass grows faster', 'wrong-reason', 'Cows eat grass. Look at the grass meter.'),
        ],
        nudge: 'Look at the grass meter at the top. What made it go down?',
        focus: 'woods',
        model: 'Look at the grass around your kraals.',
        explain: 'Each herd eats grass. If there are too many cows, the grass runs out and the cows give no milk. Herders balance the herd with the grass.',
      },
      {
        id: 'ma1-dry',
        text: 'In the dry season the river stops flowing. Where do people find water?',
        choices: [
          ok('They dig water holes in the sandy riverbed'),
          no('There is no water anywhere', 'wrong-reason', 'Look at your water holes.'),
          no('It rains every day in the dry season', 'season-mixup', 'Think about the name of the season.'),
        ],
        nudge: 'What did you build by the riverbed?',
        focus: 'river',
        model: 'Look at the dry riverbed and the water holes.',
        explain: 'When the river runs dry, water is still under the sand. People dig water holes to reach it.',
      },
    ],
    2: [
      {
        id: 'ma2-camps',
        text: 'Why do young men take some of the cattle to dry-season camps far away?',
        choices: [
          ok('So the grass near home can rest and grow back'),
          no('Because cattle like long walks', 'wrong-reason', 'Think about the grass meter.'),
          no('To sell all the cattle', 'wrong-reason', 'The cattle come back.'),
        ],
        nudge: 'What happened to the grass meter after you built a camp?',
        focus: 'woods',
        model: 'Look at the camp out on the far grassland.',
        explain: 'Moving cattle to far grazing gives the grass near home time to grow back, so there is grass again when the herds return.',
      },
      {
        id: 'ma2-enkang',
        text: 'Why is an enkang surrounded by a fence of thorny branches?',
        choices: [
          ok('To keep the cattle safe from lions at night'),
          no('To keep the rain out', 'wrong-reason', 'Rain falls through a fence.'),
          no('Because there were no other plants', 'wrong-reason', 'Think about who would want to get to the cattle.'),
        ],
        nudge: 'Which wild animals live on the grassland?',
        focus: 'houses',
        model: 'Look at the thorn fence around the kraals.',
        explain: 'At night the cattle sleep inside the thorn fence, with the houses around them, safe from lions and hyenas.',
      },
      {
        id: 'ma2-trade',
        text: 'Maasai herders traded milk and leather with farmers. What did the farmers give?',
        choices: [
          ok('Grain that keeps for the dry months'),
          no('Nothing: the Maasai never traded', 'africa-cut-off', 'Look at who came to your market.'),
          no('Iron pyramids', 'wrong-reason', 'There is no such thing.'),
        ],
        nudge: 'Look at the trade offers at your market.',
        focus: 'town',
        model: 'Farmers from the hills, and traders from the coast.',
        explain: 'Herders and farmers swapped what each had: milk, leather and cattle for grain. Beads came from traders on the coast.',
      },
      {
        id: 'ma2-beads',
        text: 'What can the colors of Maasai beadwork mean?',
        choices: [
          ok('Each color has a meaning, like red for bravery'),
          no('Nothing: the colors are random', 'wrong-reason', 'Read the beadwork card again.'),
          no('They show how many fish someone caught', 'place-mixup', 'The Maasai keep cattle, not fishing boats.'),
        ],
        nudge: 'Read the card for the beadwork.',
        focus: 'town',
        model: 'The bright collars on the beadwork mat.',
        explain: 'In Maasai beadwork, colors have meanings: red can stand for bravery, blue for the sky and the rain. A collar can show something about the person who wears it.',
      },
    ],
    3: [
      {
        id: 'ma3-today',
        text: 'Do the Maasai still live on the grasslands today?',
        choices: [
          ok('Yes: many Maasai families still keep cattle there'),
          no('No, the Maasai lived only long ago', 'all-in-the-past', 'The Maasai pin on the map says “still lives on today”.'),
          no('No, the grasslands are all cities now', 'wrong-reason', 'Look at the timeline on the map.'),
        ],
        nudge: 'Look at the Maasai pin on the timeline.',
        focus: 'town',
        model: 'Enkangs like yours are still built today.',
        explain: 'Many Maasai families still herd cattle, often alongside school and other work, and many run conservancies for wildlife.',
      },
      {
        id: 'ma3-science',
        text: 'How do we know that moving herds can keep grass healthy?',
        choices: [
          ok('Scientists measured the grass where herds moved and where they stayed'),
          no('Cows told us', 'no-evidence', 'That is a joke, not evidence.'),
          no('Nobody can know', 'no-evidence', 'Think about how you could test it.'),
        ],
        nudge: 'How could you test which kind of grazing is better?',
        focus: 'woods',
        model: 'Compare the grass near home with the grass near a camp.',
        explain: 'Scientists compared grassland where herds moved on with grassland where they stayed, and measured how the grass grew back.',
      },
      {
        id: 'ma3-wildlife',
        text: 'Zebras and giraffes share the land with Maasai cattle. How do Maasai communities help wildlife today?',
        choices: [
          ok('They run conservancies, where cattle and wild animals share protected land'),
          no('They chased all the wild animals away long ago', 'wrong-reason', 'Wildlife is still there today.'),
          no('Only people from outside Africa protect the wildlife', 'outsiders-built', 'Read the Golden Age card again.'),
        ],
        nudge: 'Read the Golden Age card again.',
        focus: 'fields',
        model: 'Look at the grassland and the acacia trees.',
        explain: 'In conservancies around the Maasai Mara, Maasai landowners protect the land for wildlife, earn money from visitors and still graze cattle.',
      },
      {
        id: 'ma3-oral',
        text: 'The Maasai history was mostly spoken, not written. How do elders pass it on?',
        choices: [
          ok('By telling stories, songs and laws to the young people'),
          no('They don’t: the past is forgotten', 'no-writing', 'Look at your elders’ council.'),
          no('By carving it on stone pillars', 'place-mixup', 'Stone pillars are at Aksum.'),
        ],
        nudge: 'What happens at the elders’ council?',
        focus: 'town',
        model: 'The elders teaching young people.',
        explain: 'Elders teach young people the history, songs and laws by telling them, so knowledge is passed down without writing.',
      },
    ],
  },
};

/** The talk-it-through question at the end of each chapter (pick the best reason). */
export const DEBRIEFS: Record<QChapter, QDef> = {
  egypt: {
    id: 'e-debrief',
    text: 'Talk it through: why did Ancient Egypt grow up along the Nile, and not out in the desert?',
    choices: [
      ok('The yearly flood gave water and rich mud, so farms grew extra food and the town could grow'),
      no('The kings liked the view of the river', 'wrong-reason', 'That doesn’t explain how a whole country could live there.'),
      no('The desert was too cold', 'wrong-reason', 'The desert is hot. Think about what the river gave.'),
    ],
    nudge: 'Think back: what did your fields need, and where could they go?',
    focus: 'river',
    model: 'Fields only fit on the black land by the river.',
    explain: 'The Nile’s flood watered the land and left new mud. Farms made a surplus, which fed scribes, builders and a great civilization.',
  },
  kush: {
    id: 'k-debrief',
    text: 'Talk it through: your furnaces made iron, but the woods got smaller. What is the best plan?',
    choices: [
      ok('Keep making iron, but plant trees and cut no more than grows back'),
      no('Stop making iron forever', 'wrong-reason', 'Iron tools help farms. Is there a way to keep both?'),
      no('Cut every tree now, while there are some left', 'more-is-better', 'Then there is no wood next year.'),
    ],
    nudge: 'Can you keep the iron and the woods?',
    focus: 'woods',
    model: 'Look at the woods and the nurseries.',
    explain: 'Using a resource no faster than it grows back is called using it sustainably. It keeps a town going for many years.',
  },
  aksum: {
    id: 'a-debrief',
    text: 'Talk it through: rain came to Aksum for only part of the year. How did its people live well all year?',
    choices: [
      ok('They stored rain in reservoirs, built terraces, and traded for what they lacked'),
      no('It rained every day, so they didn’t need to plan', 'season-mixup', 'Remember Bega, the long dry season.'),
      no('They moved away every dry season', 'wrong-reason', 'Aksum was a city with stone buildings that people stayed in.'),
    ],
    nudge: 'Think back: what did you build for the dry season?',
    focus: 'town',
    model: 'Reservoirs, terraces and the market.',
    explain: 'Aksum planned for the dry season: reservoirs for water, terraces to farm the hills, granaries for food, and trade for what the land lacked.',
  },
  zimbabwe: {
    id: 'z-debrief',
    text: 'Talk it through: how did Great Zimbabwe become rich enough to build its great walls?',
    choices: [
      ok('Its cattle fed people, and its gold was traded with the coast'),
      no('Gold fell from the sky', 'wrong-reason', 'Think about where your gold came from.'),
      no('People from far away built it for them', 'outsiders-built', 'Think about who did the building in your town.'),
    ],
    nudge: 'Think back: what did your town have plenty of?',
    focus: 'town',
    model: 'Cattle kraals, gold diggings and the trading camp.',
    explain: 'Cattle made the plateau rich, and gold traded with the Swahili coast linked it to the Indian Ocean world. That wealth fed the skilled builders.',
  },
  mali: {
    id: 'm-debrief',
    text: 'Talk it through: why did Mali’s towns grow rich and full of scholars?',
    choices: [
      ok('They sat between salt in the north and gold in the south, and traded both'),
      no('They had no neighbors to trade with', 'africa-cut-off', 'Remember the traders at your market.'),
      no('The desert gave them everything they needed', 'africa-one-land', 'What did the river give?'),
    ],
    nudge: 'Think back: who came to your market, and what did they bring?',
    focus: 'town',
    model: 'Look at the market: salt and gold.',
    explain: 'Rice and fish from the river fed the towns, and the salt-for-gold trade made them rich. That wealth paid for mosques, schools and books.',
  },
  dogon: {
    id: 'd-debrief',
    text: 'Talk it through: the rains last only about three months. How did your village have enough all year?',
    choices: [
      ok('We grew millet in the rains, stored it in granaries, and saved water in rock pools'),
      no('It rained all year', 'season-mixup', 'Remember the long hot season.'),
      no('We ate everything at the harvest', 'more-is-better', 'Then there is nothing left for the hot season.'),
    ],
    nudge: 'Think back: what did you build for the dry months?',
    focus: 'houses',
    model: 'Granaries by the cliff, and rock pools on the plateau.',
    explain: 'The Dogon plan ahead: millet that needs little rain, granaries that keep it for a long time, and water saved for the dry months.',
  },
  zulu: {
    id: 'zu-debrief',
    text: 'Talk it through: what made a Zulu homestead strong?',
    choices: [
      ok('Cattle and sorghum fed the family, and grain in the pits lasted through winter'),
      no('It never needed food in winter', 'season-mixup', 'Remember the winter, when nothing grows.'),
      no('People from far away fed them', 'outsiders-built', 'Think about who grew the food in your town.'),
    ],
    nudge: 'Think back: what fed your homestead all year?',
    focus: 'houses',
    model: 'The kraals, the fields and the grain pits.',
    explain: 'Cattle gave milk all year, sorghum grew in the summer rains, and grain pits under the kraal kept food for the winter. The kraal was the heart of it all.',
  },
  maasai: {
    id: 'ma-debrief',
    text: 'Talk it through: how did your herders keep the cattle fed all year?',
    choices: [
      ok('They kept the herd the right size and moved cattle so the grass could grow back'),
      no('They added more and more cattle', 'more-is-better', 'Remember what happened to the grass.'),
      no('The grass grew the same in every season', 'season-mixup', 'Remember the dry season.'),
    ],
    nudge: 'Think back: what happened to the grass meter, and what helped?',
    focus: 'woods',
    model: 'The kraals, the camps and the grass meter.',
    explain: 'Herders balance the herd with the grass, and move cattle to far camps in the dry season, so the grass near home can grow back.',
  },
};

export type Rand = () => number;

export function shuffle<T>(r: Rand, list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Pick a question at a tier, avoiding recent ones, with the choices shuffled. */
export function makeQuestion(chapter: QChapter, tier: Tier, r: Rand, recent: readonly string[] = []): Question {
  const pool = BANK[chapter][tier];
  const fresh = pool.filter((q) => !recent.includes(q.id));
  const pick = (fresh.length ? fresh : pool)[Math.floor(r() * (fresh.length ? fresh.length : pool.length))];
  return { ...pick, choices: shuffle(r, pick.choices), chapter, tier };
}

export function debrief(chapter: QChapter, r: Rand): Question {
  const d = DEBRIEFS[chapter];
  return { ...d, choices: shuffle(r, d.choices), chapter, tier: 3 };
}

/** How many Story Questions each milestone asks (Town, City, Golden Age). */
export const QUESTIONS_PER_MILESTONE = 2;
