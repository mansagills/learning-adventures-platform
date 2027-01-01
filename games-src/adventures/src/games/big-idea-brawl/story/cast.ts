import type { LegendId } from '../cards';

/**
 * Every word of story mode that is not about a villain: the guide, the
 * prologue, each chapter's scenes and the ending. Change the cast or the
 * wording here and nothing else needs to move.
 */

export const GUIDE = {
  name: 'Professor Moon',
  /** One line under her name on the story screens. */
  role: 'Keeper of the Hall of Big Ideas',
};

/** One screen of story: who is talking and what they say. */
export interface Scene {
  /** 'guide', a Legend, 'narrator' (no speaker) or a villain's name. */
  who: 'guide' | 'narrator' | LegendId;
  text: string;
}

export const PROLOGUE: Scene[] = [
  { who: 'narrator', text: 'The Hall of Big Ideas is dark. The lamps are out, the shelves are bare, and there are muddy footprints on the floor.' },
  { who: 'guide', text: 'Someone has been here. Look at this: a torn page, signed with a feather quill. The Collector.' },
  { who: 'guide', text: 'He slips through time rifts and takes the people whose ideas changed the world. He keeps them in glass jars. If he keeps them long enough, he can rewrite history, and nobody will remember what they did.' },
  { who: 'guide', text: 'He left six jars behind on his way out, each one guarded by a monster. Every monster is made of a wrong idea. Let’s get our Legends back, one jar at a time.' },
];

export interface ChapterWords {
  title: string;
  /** Where and when the rift opens. */
  place: string;
  /** Before the first fight. */
  intro: Scene[];
  /** After the minion, before the questions. */
  middle: Scene[];
  /** Before the boss fight. */
  bossIntro: Scene[];
  /** After the boss is beaten. */
  outro: Scene[];
}

export const CHAPTER_WORDS: Record<LegendId, ChapterWords> = {
  banneker: {
    title: 'The Stolen Sun',
    place: 'Maryland, 1789',
    intro: [
      { who: 'guide', text: 'The first jar is humming. The label says Maryland, 1789. Stand back while I open it.' },
      { who: 'banneker', text: 'Where am I? One moment I was counting the stars from my porch, and the next I was inside a jar. I am Benjamin Banneker. I watch the sky and write down what I see.' },
      { who: 'guide', text: 'Mr. Banneker, the Collector’s monsters are coming for your notebooks. Here comes a Smudge. It eats words right off the page!' },
    ],
    middle: [
      { who: 'banneker', text: 'That little blob wanted my pages blank. Lucky for me, I wrote everything down twice.' },
      { who: 'guide', text: 'Before the big one arrives, let’s make sure we remember what you did. The Hall gives a sharper card for every right answer.' },
    ],
    bossIntro: [
      { who: 'narrator', text: 'The sky goes dark in the middle of the day. A serpent made of night slides out of the rift, its mouth open wide around the Sun.' },
      { who: 'guide', text: 'The Eclipse Omen! It feeds on fear of things people don’t understand.' },
      { who: 'banneker', text: 'An eclipse is only the Moon passing in front of the Sun. I worked out when this one would come. There is nothing to fear in it.' },
    ],
    outro: [
      { who: 'banneker', text: 'The Sun is back, right when my tables said it would be. Professor, I would like to help you find the others.' },
      { who: 'guide', text: 'Benjamin Banneker joins the team! You can read his whole story any time in the Legend’s Notebook.' },
    ],
  },
  woods: {
    title: 'The Line Goes Quiet',
    place: 'New York, 1887',
    intro: [
      { who: 'guide', text: 'The second jar smells like coal smoke and hot metal. New York, 1887.' },
      { who: 'woods', text: 'Granville T. Woods, at your service. I was fixing a telegraph when the world went quiet. Why can’t I hear the wires?' },
      { who: 'guide', text: 'The Collector’s Page Moths are chewing up the patent books! Watch out, one is flying at us!' },
    ],
    middle: [
      { who: 'woods', text: 'Those moths wanted my patents to vanish. But a patent is a public record, and there are copies.' },
      { who: 'guide', text: 'Something big is rumbling down the track. Quick, a couple of questions first.' },
    ],
    bossIntro: [
      { who: 'narrator', text: 'A rusty train-beast roars out of the rift. Its chimney is tied shut, and cut telegraph wires hang from its face like whiskers.' },
      { who: 'guide', text: 'The Silent Rails. It stands for messages that never arrive.' },
      { who: 'woods', text: 'A train that can’t hear the station is a danger to everyone. My telegraph lets moving trains talk. Let’s get the line talking again.' },
    ],
    outro: [
      { who: 'woods', text: 'Listen to that. Click, click, click. Every station on the line can hear again.' },
      { who: 'guide', text: 'Granville T. Woods joins the team! From now on, every Legend you free lends you one of their cards for the big fights.' },
    ],
  },
  tesla: {
    title: 'The Dim Bulb',
    place: 'New York, 1888',
    intro: [
      { who: 'guide', text: 'Jar number three is crackling with sparks. New York, 1888.' },
      { who: 'tesla', text: 'I am Nikola Tesla. I had a motor running on alternating current, and then everything went dark. Who turned out my lights?' },
      { who: 'guide', text: 'Another Smudge, and it’s heading for your drawings!' },
    ],
    middle: [
      { who: 'tesla', text: 'A blob of ink against a head full of ideas. I keep my drawings in my memory as well as on paper.' },
      { who: 'guide', text: 'Let’s sharpen your best cards before the next monster shows up.' },
    ],
    bossIntro: [
      { who: 'narrator', text: 'A goblin of tangled cords crawls out of the rift. Its head is a bulb that flickers and barely glows.' },
      { who: 'guide', text: 'The Short Wire. It wants every idea to stay small and never reach anyone.' },
      { who: 'tesla', text: 'Alternating current can travel a long way down a wire. A good idea should light a whole city, not one little room.' },
    ],
    outro: [
      { who: 'tesla', text: 'Much better. Now, where is the next jar? I have a few ideas about finding it.' },
      { who: 'guide', text: 'Nikola Tesla joins the team!' },
    ],
  },
  curie: {
    title: 'The Stone That Would Not Change',
    place: 'Paris, 1898',
    intro: [
      { who: 'guide', text: 'This jar is glowing a soft green. Paris, 1898.' },
      { who: 'curie', text: 'I am Marie Curie. My husband Pierre and I had just found a new element. We must get back to the lab before our notes are lost.' },
      { who: 'guide', text: 'Too late for one page. A Page Moth is nibbling your notebook!' },
    ],
    middle: [
      { who: 'curie', text: 'Bothersome insect. We write every measurement down so nobody has to take our word for it.' },
      { who: 'guide', text: 'The ground is shaking. Before the next monster gets here, show the Hall what you know.' },
    ],
    bossIntro: [
      { who: 'narrator', text: 'A round stone golem stomps out of the rift. Around its chest, a ring of electrons hangs frozen in place.' },
      { who: 'guide', text: 'The Still Atom. It stands for thinking nothing ever changes.' },
      { who: 'curie', text: 'Scientists used to think atoms could never change. Our measurements showed some atoms give off rays and change. Evidence wins.' },
    ],
    outro: [
      { who: 'curie', text: 'Its ring is spinning again. You see? Even stone can change, if you look closely enough.' },
      { who: 'guide', text: 'Marie Curie joins the team!' },
    ],
  },
  einstein: {
    title: 'The Watch That Ran Backward',
    place: 'Bern, 1905',
    intro: [
      { who: 'guide', text: 'The fifth jar ticks like a clock. Bern, Switzerland, 1905.' },
      { who: 'einstein', text: 'Albert Einstein. I was thinking about light and time, which is a lovely thing to think about, and then I was in a jar. Was that time or was that the jar?' },
      { who: 'guide', text: 'A Smudge is sliding toward your papers, and you sent off four of them this year!' },
    ],
    middle: [
      { who: 'einstein', text: 'Gone, little Smudge. My papers are printed in a journal now. Many people have copies.' },
      { who: 'guide', text: 'It’s getting foggy in here. Quick, two questions first.' },
    ],
    bossIntro: [
      { who: 'narrator', text: 'A cold fog pours out of the rift and takes the shape of a ghost. The pocket watch on its belly is running backward.' },
      { who: 'guide', text: 'The Ether Ghost. It stands for believing something that no test can ever check.' },
      { who: 'einstein', text: 'For years people believed light needed an invisible ether to travel through. The experiments never found it. My theory works without it.' },
    ],
    outro: [
      { who: 'einstein', text: 'The watch ticks forward again. Good! Time should only go one way, at least for watches.' },
      { who: 'guide', text: 'Albert Einstein joins the team!' },
    ],
  },
  johnson: {
    title: 'The Straight Line',
    place: 'Virginia, 1962',
    intro: [
      { who: 'guide', text: 'The last jar is covered in tiny numbers. Virginia, 1962.' },
      { who: 'johnson', text: 'I’m Katherine Johnson. I was checking the numbers for John Glenn’s orbit. If I don’t finish, he won’t be ready to go.' },
      { who: 'guide', text: 'A Page Moth is going after your worksheets!' },
    ],
    middle: [
      { who: 'johnson', text: 'I keep all my work on paper, step by step. That way anyone can check it, including me.' },
      { who: 'guide', text: 'Something is marching this way in a perfectly straight line. Let’s answer two questions first.' },
    ],
    bossIntro: [
      { who: 'narrator', text: 'A stiff knight made of rulers and graph paper marches out of the rift. It can only charge in a straight line.' },
      { who: 'guide', text: 'The Straight-Line Specter. It stands for guessing instead of checking.' },
      { who: 'johnson', text: 'A spacecraft’s path curves around Earth. You don’t guess at that. You work it out, and then you check it.' },
    ],
    outro: [
      { who: 'johnson', text: 'That’s all six of us. Now we can go get the one who started this.' },
      { who: 'guide', text: 'Katherine Johnson joins the team! The last jar is open. The Collector’s rift is right behind it.' },
    ],
  },
};

export const FINALE_WORDS = {
  title: 'The Collector',
  place: 'The Collector’s workshop, outside time',
  intro: [
    { who: 'narrator', text: 'Behind the last jar is a door that should not be there. On the other side is a workshop full of shelves, and on every shelf is a jar with a glowing idea inside.' },
    { who: 'guide', text: 'This is where he keeps everything he has stolen. Pick one Legend to lead. The other five will each lend you a card. This time you fight together.' },
  ],
  middle: [
    { who: 'guide', text: 'His moths are gone. Listen, I can hear him coming. Two last questions before the big fight.' },
  ],
  bossIntro: [
    { who: 'narrator', text: 'A tall figure in a patchwork coat steps out from behind the shelves. Jars clink inside his coat, and he holds a giant quill with an eraser on the end.' },
    { who: 'guide', text: 'The Collector. He wants to rub out their names and write his own story over theirs.' },
    { who: 'narrator', text: 'Six Legends stand together. Each one remembers what they really did, and now you do too.' },
  ],
  outro: [
    { who: 'narrator', text: 'The Collector’s jars crack open one by one. Every stolen idea flies home to its own time, and the lamps in the Hall of Big Ideas light up again.' },
    { who: 'guide', text: 'History is safe because people wrote it down, kept it and shared it. And now you know these six stories too. That’s how they stay safe.' },
    { who: 'guide', text: 'The Legends will wait for you in the Training Room whenever you want a friendly match. Thank you for helping.' },
  ],
} satisfies Omit<ChapterWords, 'title' | 'place'> & { title: string; place: string };
