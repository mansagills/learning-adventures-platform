/**
 * Jeli Awa's Story Questions for the part-1 chapters, as data and pure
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

export type QChapter = 'egypt' | 'kush' | 'aksum';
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
  | 'wrong-reason'; // gave a reason that does not explain it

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
