import type { Intent, VillainId } from '../cards';
import { BANNEKER_CARDS } from '../roster/banneker';
import { CURIE_CARDS } from '../roster/curie';
import { EINSTEIN_CARDS } from '../roster/einstein';
import { JOHNSON_CARDS } from '../roster/johnson';
import { TESLA_CARDS } from '../roster/tesla';
import { WOODS_CARDS } from '../roster/woods';
import type { SpriteSheet } from '../sorc/frames';
import { VILLAIN_SPRITES } from '../sorc/villainFrames';

/**
 * The Collector and his monsters. Each monster is made of a wrong idea, the
 * thing it ruins in history and learning. Their moves carry a true line:
 * either a fact from the Legend who beats them (the same checked fact as that
 * Legend's card) or the plain truth that answers the wrong idea.
 *
 * Every word a player reads about the villains is in this file and
 * `cast.ts`, so the cast is easy to change.
 */

export interface VillainDef {
  id: VillainId;
  name: string;
  short: string;
  /** The wrong idea it stands for, as a short phrase ("forgetting"). */
  standsFor: string;
  /** Shown under the name on its plate, where a Legend shows their years. */
  years: string;
  /** What it looks like, one sentence. */
  look: string;
  /** What happens when it is beaten. */
  defeat: string;
  /** The truth that beats the wrong idea, one or two sentences. */
  truth: string;
  glow: string;
  pronoun: 'it' | 'he';
  /** The Collector himself, or a chapter's boss, or a minion. */
  rank: 'final' | 'boss' | 'minion';
  intents: Intent[];
  foeHp: number;
  sprites: SpriteSheet;
}

const TRUTH = 'The truth';

/** A move whose true line is a Legend's checked card fact. */
function fromCard(c: { fact: string; year: string; source: string }): Pick<Intent, 'fact' | 'year' | 'source'> {
  return { fact: c.fact, year: c.year, source: c.source };
}

/** A move whose true line is the plain answer to the wrong idea. */
function plain(fact: string): Pick<Intent, 'fact' | 'year' | 'source'> {
  return { fact, year: TRUTH, source: '' };
}

export const VILLAINS: VillainDef[] = [
  {
    id: 'smudge',
    name: 'Smudge',
    short: 'Smudge',
    standsFor: 'forgetting',
    years: 'Stands for forgetting',
    look: 'A blob of spilled ink with googly eyes that leaves blank smears where words used to be.',
    defeat: 'The Smudge dries up into a harmless little ink spot.',
    truth: 'People beat forgetting by writing things down. Notebooks, letters and almanacs keep ideas alive long after the people who had them.',
    glow: '#8f8fb8',
    pronoun: 'it',
    rank: 'minion',
    foeHp: 38,
    sprites: VILLAIN_SPRITES.smudge,
    intents: [
      { id: 'smu-blot', name: 'Blot', kind: 'attack', amount: 6, text: 'Will deal 6 damage.', fx: 'orbs', ...plain('Forgetting happens to everyone. That is why scientists keep notebooks and write down every test, even the ones that fail.') },
      { id: 'smu-smear', name: 'Blank Smear', kind: 'slow', amount: 3, text: 'Will deal 3 damage, and you get 1 less Spark next turn.', fx: 'clockHit', ...plain('A smeared page can’t be read. Printing many copies of a book keeps one lost page from erasing an idea.') },
      { id: 'smu-puddle', name: 'Puddle Up', kind: 'shield', amount: 5, text: 'Will gain 5 Shield.', fx: 'dome', ...plain('Memories fade, but a written record stays the same for hundreds of years.') },
      { id: 'smu-drips', name: 'Drip Drip', kind: 'attack', amount: 3, times: 2, text: 'Will deal 3 damage twice.', fx: 'orbs', ...plain('Teachers, libraries and museums help a whole town remember, not just one person.') },
    ],
  },
  {
    id: 'pagemoth',
    name: 'Page Moth',
    short: 'Page Moth',
    standsFor: 'lost books and records',
    years: 'Stands for lost records',
    look: 'A moth with wings cut from old book pages that nibbles holes in history.',
    defeat: 'The Page Moth flutters off, and its paper wings turn back into pages you can read.',
    truth: 'Records get lost to fires, floods and bugs. Libraries and archives keep copies, so history can be checked.',
    glow: '#e8d6a8',
    pronoun: 'it',
    rank: 'minion',
    foeHp: 36,
    sprites: VILLAIN_SPRITES.pagemoth,
    intents: [
      { id: 'mot-nibble', name: 'Nibble', kind: 'attack', amount: 2, times: 3, text: 'Will deal 2 damage three times.', fx: 'scroll', ...plain('Real bookworms and moths chew old paper. Archives keep records in cool, dry rooms to protect them.') },
      { id: 'mot-flutter', name: 'Flutter', kind: 'dodge', amount: 3, text: 'Will gain 3 Shield and see your next hit coming: it will miss.', fx: 'eclipse', ...plain('When one copy of a record is lost, another copy in another library can still tell the story.') },
      { id: 'mot-index', name: 'Chew the Index', kind: 'attack', amount: 7, text: 'Will deal 7 damage.', fx: 'scroll', ...fromCard(BANNEKER_CARDS['bann-journal']) },
      { id: 'mot-dust', name: 'Dust Cloud', kind: 'slow', amount: 3, text: 'Will deal 3 damage, and you get 1 less Spark next turn.', fx: 'clockHit', ...plain('Historians compare many sources, like letters, newspapers and patents, to find out what really happened.') },
    ],
  },
  {
    id: 'eclipse',
    name: 'The Eclipse Omen',
    short: 'Eclipse Omen',
    standsFor: 'fear of what we don’t understand',
    years: 'Stands for fear of the unknown',
    look: 'A shadow serpent full of night sky, with crescent-moon horns, trying to swallow the Sun.',
    defeat: 'The Eclipse Omen slides back into the sky, and the Sun comes out right on time.',
    truth: 'An eclipse happens when the Moon passes between the Sun and Earth. It follows a schedule, so people like Banneker could work out when the next one would come.',
    glow: '#9a7cff',
    pronoun: 'it',
    rank: 'boss',
    foeHp: 64,
    sprites: VILLAIN_SPRITES.eclipse,
    intents: [
      { id: 'ecl-swallow', name: 'Swallow the Sun', kind: 'device', amount: 0, text: 'Will put Darkness in play: 3 damage to you at the end of each of its turns.', device: { id: 'darkness', name: 'Darkness', damage: 3 }, fx: 'eclipse', ...plain('Long ago, many people feared an eclipse meant something terrible. It is only the Moon’s shadow passing over Earth.') },
      { id: 'ecl-breath', name: 'Star Breath', kind: 'attack', amount: 5, times: 2, text: 'Will deal 5 damage twice.', fx: 'stars', ...fromCard(BANNEKER_CARDS['bann-ephemeris']) },
      { id: 'ecl-coil', name: 'Night Coil', kind: 'shield', amount: 9, text: 'Will gain 9 Shield.', fx: 'dome', ...plain('Astronomers write down where the Sun, Moon and planets are, night after night. The patterns let them see eclipses coming.') },
      { id: 'ecl-bite', name: 'Dread Bite', kind: 'attack', amount: 12, text: 'Will deal 12 damage.', fx: 'stars', ...fromCard(BANNEKER_CARDS['bann-eclipse']) },
      { id: 'ecl-howl', name: 'Omen Howl', kind: 'slow', amount: 5, text: 'Will deal 5 damage, and you get 1 less Spark next turn.', fx: 'clockHit', ...plain('Fear slows people down. Understanding how something works is what makes it less scary.') },
    ],
  },
  {
    id: 'rails',
    name: 'The Silent Rails',
    short: 'Silent Rails',
    standsFor: 'messages that never arrive',
    years: 'Stands for lost messages',
    look: 'A rusty train-beast with its chimney tied shut and cut telegraph wires for whiskers.',
    defeat: 'The Silent Rails rattles to a stop. Somewhere down the line, a telegraph starts clicking again.',
    truth: 'Trains once ran blind between stations. Woods’s telegraph let a moving train talk to stations and other trains, so they could stay out of each other’s way.',
    glow: '#ff9a52',
    pronoun: 'it',
    rank: 'boss',
    foeHp: 92,
    sprites: VILLAIN_SPRITES.rails,
    intents: [
      { id: 'rai-cut', name: 'Cut the Wires', kind: 'slow', amount: 6, text: 'Will deal 6 damage, and you get 1 less Spark next turn.', fx: 'morse', ...fromCard(WOODS_CARDS['woods-induction']) },
      { id: 'rai-whistle', name: 'Steam Whistle', kind: 'attack', amount: 4, times: 3, text: 'Will deal 4 damage three times.', fx: 'train', ...fromCard(WOODS_CARDS['woods-multiplex']) },
      { id: 'rai-rust', name: 'Rust Armor', kind: 'shield', amount: 10, text: 'Will gain 10 Shield.', fx: 'dome', ...plain('A message that never arrives can be as bad as no message at all. Good inventors make sure the news gets through.') },
      { id: 'rai-runaway', name: 'Runaway Engine', kind: 'attack', amount: 14, text: 'Will deal 14 damage.', fx: 'train', ...plain('Before trains could send messages while moving, a train could not warn the one ahead that it was coming.') },
    ],
  },
  {
    id: 'shortwire',
    name: 'The Short Wire',
    short: 'Short Wire',
    standsFor: 'ideas that stay small',
    years: 'Stands for ideas that stay small',
    look: 'A goblin of tangled, frayed cords with a dim, flickering bulb for a head.',
    defeat: 'The Short Wire’s bulb pops, and the tangle of cords goes slack.',
    truth: 'Tesla’s alternating current could be sent a long way down a wire. A big idea can light up a whole city, not just one room.',
    glow: '#ffd24a',
    pronoun: 'it',
    rank: 'boss',
    foeHp: 70,
    sprites: VILLAIN_SPRITES.shortwire,
    intents: [
      { id: 'wir-flicker', name: 'Flicker', kind: 'attack', amount: 3, times: 4, text: 'Will deal 3 damage four times.', fx: 'bolt', ...plain('A short circuit lets electricity take a shortcut, so it never reaches the lamp it was meant for.') },
      { id: 'wir-tangle', name: 'Tangle', kind: 'shield', amount: 9, text: 'Will gain 9 Shield.', fx: 'dome', ...fromCard(TESLA_CARDS.ac) },
      { id: 'wir-short', name: 'Short Circuit', kind: 'pierce', amount: 10, text: 'Will deal 10 damage that goes around Shield.', fx: 'bolt', ...plain('“That will never work” has stopped many ideas. Tesla kept testing his until they did.') },
      { id: 'wir-fizzle', name: 'Fizzle', kind: 'slow', amount: 5, text: 'Will deal 5 damage, and you get 1 less Spark next turn.', fx: 'clockHit', ...fromCard(TESLA_CARDS.niagara) },
      { id: 'wir-whip', name: 'Frayed Whip', kind: 'attack', amount: 13, text: 'Will deal 13 damage.', fx: 'wave', ...plain('Small ideas grow when people share them, test them and build on them.') },
    ],
  },
  {
    id: 'atom',
    name: 'The Still Atom',
    short: 'Still Atom',
    standsFor: 'thinking nothing ever changes',
    years: 'Stands for thinking nothing changes',
    look: 'A round stone golem whose cracks glow when it is hit. Its electron ring has stopped still.',
    defeat: 'The Still Atom’s ring starts spinning again, and the stone golem crumbles into glowing pebbles.',
    truth: 'Scientists once thought atoms could never change. Curie’s work on radioactivity showed that some atoms break apart and give off energy.',
    glow: '#7fe0b0',
    pronoun: 'it',
    rank: 'boss',
    foeHp: 74,
    sprites: VILLAIN_SPRITES.atom,
    intents: [
      { id: 'atm-still', name: 'Stand Still', kind: 'shield', amount: 12, text: 'Will gain 12 Shield.', fx: 'dome', ...plain('For a long time, people thought the smallest bits of matter were solid and never changed.') },
      { id: 'atm-slam', name: 'Shield Slam', kind: 'emc2', amount: 5, text: 'Will deal 5 damage plus all the Shield it had.', fx: 'flash', ...fromCard(CURIE_CARDS['curie-polonium']) },
      { id: 'atm-rocks', name: 'Rockslide', kind: 'attack', amount: 4, times: 3, text: 'Will deal 4 damage three times.', fx: 'jiggle', ...fromCard(CURIE_CARDS['curie-radium']) },
      { id: 'atm-fist', name: 'Stone Fist', kind: 'attack', amount: 13, text: 'Will deal 13 damage.', fx: 'flash', ...plain('Good scientists change their minds when the evidence says they should.') },
    ],
  },
  {
    id: 'ether',
    name: 'The Ether Ghost',
    short: 'Ether Ghost',
    standsFor: 'believing what can’t be tested',
    years: 'Stands for untested beliefs',
    look: 'A see-through ghost of wavy fog with a pocket watch on its belly that runs backward.',
    defeat: 'The Ether Ghost thins out like morning fog, and its watch starts ticking forward again.',
    truth: 'Scientists once believed light needed an invisible “ether” to travel through. Experiments could not find it, and Einstein’s relativity did not need it.',
    glow: '#c9b8ff',
    pronoun: 'it',
    rank: 'boss',
    foeHp: 100,
    sprites: VILLAIN_SPRITES.ether,
    intents: [
      { id: 'eth-tick', name: 'Backward Tick', kind: 'slow', amount: 6, text: 'Will deal 6 damage, and you get 1 less Spark next turn.', fx: 'clockHit', ...fromCard(EINSTEIN_CARDS['ein-relativity']) },
      { id: 'eth-fog', name: 'Fog Drift', kind: 'dodge', amount: 5, text: 'Will gain 5 Shield and see your next hit coming: it will miss.', fx: 'eclipse', ...plain('An idea that no test could ever check is not science yet. Scientists look for ways to test what they believe.') },
      { id: 'eth-wail', name: 'Wail', kind: 'attack', amount: 5, times: 2, text: 'Will deal 5 damage twice.', fx: 'wave', ...plain('For years, scientists looked for the ether with careful experiments. They never found it.') },
      { id: 'eth-touch', name: 'Cold Touch', kind: 'pierce', amount: 10, text: 'Will deal 10 damage that goes around Shield.', fx: 'bend', ...fromCard(EINSTEIN_CARDS['ein-bend']) },
      { id: 'eth-burst', name: 'Mist Burst', kind: 'attack', amount: 14, text: 'Will deal 14 damage.', fx: 'orbs', ...plain('When a test shows an idea is wrong, that is not a failure. It is how science moves forward.') },
    ],
  },
  {
    id: 'specter',
    name: 'The Straight-Line Specter',
    short: 'Specter',
    standsFor: 'guessing instead of checking',
    years: 'Stands for guessing, not checking',
    look: 'A stiff knight built from rulers and graph paper. It can only charge in straight lines.',
    defeat: 'The Specter’s rulers clatter to the floor in a neat, measured pile.',
    truth: 'A spacecraft’s path curves around Earth, and small mistakes grow. Johnson checked the math by hand so astronauts could trust it.',
    glow: '#ffc96b',
    pronoun: 'it',
    rank: 'boss',
    foeHp: 64,
    sprites: VILLAIN_SPRITES.specter,
    intents: [
      { id: 'spc-wall', name: 'Ruler Wall', kind: 'shield', amount: 11, text: 'Will gain 11 Shield.', fx: 'grid', ...plain('A good guess is a fine place to start. Checking it is what makes it safe to use.') },
      { id: 'spc-slash', name: 'Graph-Paper Slash', kind: 'attack', amount: 6, times: 2, text: 'Will deal 6 damage twice.', fx: 'graph', ...fromCard(JOHNSON_CARDS['kj-orbit']) },
      { id: 'spc-guess', name: 'Sure Guess', kind: 'pierce', amount: 10, text: 'Will deal 10 damage that goes around Shield.', fx: 'beam', ...fromCard(JOHNSON_CARDS['kj-ready']) },
      { id: 'spc-charge', name: 'Straight Charge', kind: 'attack', amount: 14, text: 'Will deal 14 damage in a straight line.', fx: 'beam', ...plain('Nothing in space moves in a straight line for long: gravity bends every path into a curve.') },
    ],
  },
  {
    id: 'collector',
    name: 'The Collector',
    short: 'Collector',
    standsFor: 'rewriting history',
    years: 'Stands for rewriting history',
    look: 'A tall tinkerer in a patchwork coat lined with glass jars, each holding a glowing idea. His giant quill has an eraser on the end.',
    defeat: 'The Collector’s jars crack open one by one, and every stolen idea flies home to its own time.',
    truth: 'History is written from letters, notebooks, patents and newspapers. When those are kept and shared, nobody can quietly rewrite what happened.',
    glow: '#c06bff',
    pronoun: 'he',
    rank: 'final',
    foeHp: 90,
    sprites: VILLAIN_SPRITES.collector,
    intents: [
      { id: 'col-sweep', name: 'Eraser Sweep', kind: 'attack', amount: 5, times: 2, text: 'Will deal 5 damage twice.', fx: 'scroll', ...plain('Erasing a name from a book does not erase what the person did, as long as someone else kept a record.') },
      { id: 'col-jar', name: 'Jar of Ideas', kind: 'device', amount: 0, text: 'Will put a Jar of Ideas in play: 3 Shield for him at the end of each of his turns.', device: { id: 'jar', name: 'Jar of Ideas', shield: 3 }, fx: 'sparkle', ...plain('Ideas are meant to be shared. Locked in a jar, they help nobody.') },
      { id: 'col-rewrite', name: 'Rewrite', kind: 'slow', amount: 6, text: 'Will deal 6 damage, and you get 1 less Spark next turn.', fx: 'scroll', ...fromCard(WOODS_CARDS['woods-patent']) },
      { id: 'col-quill', name: 'Quill Stab', kind: 'pierce', amount: 10, text: 'Will deal 10 damage that goes around Shield.', fx: 'beam', ...fromCard(BANNEKER_CARDS['bann-letter']) },
      { id: 'col-coat', name: 'Patchwork Coat', kind: 'dodge', amount: 8, text: 'Will gain 8 Shield and see your next hit coming: it will miss.', fx: 'eclipse', ...plain('Historians check one source against another. A story that only one person tells needs checking.') },
      { id: 'col-erase', name: 'The Big Erase', kind: 'attack', amount: 16, text: 'Will deal 16 damage. Guard first!', fx: 'flash', ...fromCard(JOHNSON_CARDS['kj-report']) },
    ],
  },
];

const BY_ID = new Map(VILLAINS.map((v) => [v.id, v]));
export function villain(id: VillainId): VillainDef {
  const v = BY_ID.get(id);
  if (!v) throw new Error(`No villain ${id}`);
  return v;
}
