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
  /** Its move cards. */
  intents: Intent[];
  /** What it plays each turn, in order, then round again: two cards most turns, one big card now and then. */
  turns: string[][];
  foeHp: number;
  sprites: SpriteSheet;
}

const TRUTH = 'The truth';

const TIMES = ['', '', 'twice', 'three times', 'four times'];

/** What a move does, in the words its card shows ("Deal 5 damage twice."). */
export function moveText(i: Pick<Intent, 'kind' | 'amount' | 'times' | 'device'>): string {
  switch (i.kind) {
    case 'attack':
      return i.times && i.times > 1 ? `Deal ${i.amount} damage ${TIMES[i.times] ?? `${i.times} times`}.` : `Deal ${i.amount} damage.`;
    case 'pierce':
      return `Deal ${i.amount} damage that goes around Shield.`;
    case 'shield':
      return `Gain ${i.amount} Shield.`;
    case 'slow':
      return `Deal ${i.amount} damage. You get 1 less Spark next turn.`;
    case 'dodge':
      return `Gain ${i.amount} Shield and dodge your next hit.`;
    case 'emc2':
      return `Deal ${i.amount} damage plus all its Shield.`;
    case 'heal':
      return `Heal ${i.amount}.`;
    case 'device': {
      const d = i.device!;
      const what = d.damage ? `${d.damage} damage to you` : `${d.shield} Shield for it`;
      return `Put ${d.name} in play: ${what} at the end of each of its turns.`;
    }
    default:
      return `Deal ${i.amount} damage.`;
  }
}

/** A villain's move card: the tooltip says what it will do, in the words of its card. */
function mv(id: string, name: string, kind: Intent['kind'], amount: number, o: Pick<Intent, 'times' | 'device' | 'fx'>, truth: Pick<Intent, 'fact' | 'year' | 'source'>): Intent {
  const base = { id, name, kind, amount, ...o };
  const said = moveText(base);
  return { ...base, text: `Will ${said[0].toLowerCase()}${said.slice(1)}`, ...truth };
}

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
    turns: [['smu-blot', 'smu-puddle'], ['smu-smear', 'smu-drips'], ['smu-drips', 'smu-blot']],
    intents: [
      mv('smu-blot', 'Blot', 'attack', 5, { fx: 'orbs' }, plain('Forgetting happens to everyone. That is why scientists keep notebooks and write down every test, even the ones that fail.')),
      mv('smu-smear', 'Blank Smear', 'slow', 3, { fx: 'clockHit' }, plain('A smeared page can’t be read. Printing many copies of a book keeps one lost page from erasing an idea.')),
      mv('smu-puddle', 'Puddle Up', 'shield', 4, { fx: 'dome' }, plain('Memories fade, but a written record stays the same for hundreds of years.')),
      mv('smu-drips', 'Drip Drip', 'attack', 2, { times: 2, fx: 'orbs' }, plain('Teachers, libraries and museums help a whole town remember, not just one person.')),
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
    turns: [['mot-flutter', 'mot-nibble'], ['mot-index'], ['mot-dust', 'mot-nibble']],
    intents: [
      mv('mot-nibble', 'Nibble', 'attack', 2, { times: 3, fx: 'scroll' }, plain('Real bookworms and moths chew old paper. Archives keep records in cool, dry rooms to protect them.')),
      mv('mot-flutter', 'Flutter', 'dodge', 3, { fx: 'eclipse' }, plain('When one copy of a record is lost, another copy in another library can still tell the story.')),
      mv('mot-index', 'Chew the Index', 'attack', 6, { fx: 'scroll' }, fromCard(BANNEKER_CARDS['bann-journal'])),
      mv('mot-dust', 'Dust Cloud', 'slow', 3, { fx: 'clockHit' }, plain('Historians compare many sources, like letters, newspapers and patents, to find out what really happened.')),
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
    foeHp: 54,
    sprites: VILLAIN_SPRITES.eclipse,
    turns: [['ecl-swallow', 'ecl-breath'], ['ecl-coil', 'ecl-howl'], ['ecl-bite'], ['ecl-breath', 'ecl-howl']],
    intents: [
      mv('ecl-swallow', 'Swallow the Sun', 'device', 0, { device: { id: 'darkness', name: 'Darkness', damage: 2 }, fx: 'eclipse' }, plain('Long ago, many people feared an eclipse meant something terrible. It is only the Moon’s shadow passing over Earth.')),
      mv('ecl-breath', 'Star Breath', 'attack', 3, { times: 2, fx: 'stars' }, fromCard(BANNEKER_CARDS['bann-ephemeris'])),
      mv('ecl-coil', 'Night Coil', 'shield', 7, { fx: 'dome' }, plain('Astronomers write down where the Sun, Moon and planets are, night after night. The patterns let them see eclipses coming.')),
      mv('ecl-bite', 'Dread Bite', 'attack', 8, { fx: 'stars' }, fromCard(BANNEKER_CARDS['bann-eclipse'])),
      mv('ecl-howl', 'Omen Howl', 'slow', 3, { fx: 'clockHit' }, plain('Fear slows people down. Understanding how something works is what makes it less scary.')),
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
    turns: [['rai-rust', 'rai-cut'], ['rai-whistle', 'rai-rust'], ['rai-runaway'], ['rai-cut', 'rai-whistle']],
    intents: [
      mv('rai-cut', 'Cut the Wires', 'slow', 4, { fx: 'morse' }, fromCard(WOODS_CARDS['woods-induction'])),
      mv('rai-whistle', 'Steam Whistle', 'attack', 3, { times: 3, fx: 'train' }, fromCard(WOODS_CARDS['woods-multiplex'])),
      mv('rai-rust', 'Rust Armor', 'shield', 9, { fx: 'dome' }, plain('A message that never arrives can be as bad as no message at all. Good inventors make sure the news gets through.')),
      mv('rai-runaway', 'Runaway Engine', 'attack', 12, { fx: 'train' }, plain('Before trains could send messages while moving, a train could not warn the one ahead that it was coming.')),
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
    foeHp: 60,
    sprites: VILLAIN_SPRITES.shortwire,
    turns: [['wir-tangle', 'wir-flicker'], ['wir-fizzle', 'wir-short'], ['wir-whip'], ['wir-flicker', 'wir-fizzle']],
    intents: [
      mv('wir-flicker', 'Flicker', 'attack', 2, { times: 3, fx: 'bolt' }, plain('A short circuit lets electricity take a shortcut, so it never reaches the lamp it was meant for.')),
      mv('wir-tangle', 'Tangle', 'shield', 7, { fx: 'dome' }, fromCard(TESLA_CARDS.ac)),
      mv('wir-short', 'Short Circuit', 'pierce', 6, { fx: 'bolt' }, plain('“That will never work” has stopped many ideas. Tesla kept testing his until they did.')),
      mv('wir-fizzle', 'Fizzle', 'slow', 3, { fx: 'clockHit' }, fromCard(TESLA_CARDS.niagara)),
      mv('wir-whip', 'Frayed Whip', 'attack', 8, { fx: 'wave' }, plain('Small ideas grow when people share them, test them and build on them.')),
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
    turns: [['atm-still', 'atm-slam'], ['atm-rocks', 'atm-still'], ['atm-fist']],
    intents: [
      mv('atm-still', 'Stand Still', 'shield', 9, { fx: 'dome' }, plain('For a long time, people thought the smallest bits of matter were solid and never changed.')),
      mv('atm-slam', 'Shield Slam', 'emc2', 3, { fx: 'flash' }, fromCard(CURIE_CARDS['curie-polonium'])),
      mv('atm-rocks', 'Rockslide', 'attack', 2, { times: 3, fx: 'jiggle' }, fromCard(CURIE_CARDS['curie-radium'])),
      mv('atm-fist', 'Stone Fist', 'attack', 10, { fx: 'flash' }, plain('Good scientists change their minds when the evidence says they should.')),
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
    foeHp: 88,
    sprites: VILLAIN_SPRITES.ether,
    turns: [['eth-fog', 'eth-wail'], ['eth-tick', 'eth-touch'], ['eth-burst'], ['eth-wail', 'eth-tick']],
    intents: [
      mv('eth-tick', 'Backward Tick', 'slow', 4, { fx: 'clockHit' }, fromCard(EINSTEIN_CARDS['ein-relativity'])),
      mv('eth-fog', 'Fog Drift', 'dodge', 4, { fx: 'eclipse' }, plain('An idea that no test could ever check is not science yet. Scientists look for ways to test what they believe.')),
      mv('eth-wail', 'Wail', 'attack', 3, { times: 2, fx: 'wave' }, plain('For years, scientists looked for the ether with careful experiments. They never found it.')),
      mv('eth-touch', 'Cold Touch', 'pierce', 7, { fx: 'bend' }, fromCard(EINSTEIN_CARDS['ein-bend'])),
      mv('eth-burst', 'Mist Burst', 'attack', 10, { fx: 'orbs' }, plain('When a test shows an idea is wrong, that is not a failure. It is how science moves forward.')),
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
    turns: [['spc-wall', 'spc-slash'], ['spc-guess', 'spc-slash'], ['spc-charge']],
    intents: [
      mv('spc-wall', 'Ruler Wall', 'shield', 9, { fx: 'grid' }, plain('A good guess is a fine place to start. Checking it is what makes it safe to use.')),
      mv('spc-slash', 'Graph-Paper Slash', 'attack', 3, { times: 2, fx: 'graph' }, fromCard(JOHNSON_CARDS['kj-orbit'])),
      mv('spc-guess', 'Sure Guess', 'pierce', 7, { fx: 'beam' }, fromCard(JOHNSON_CARDS['kj-ready'])),
      mv('spc-charge', 'Straight Charge', 'attack', 10, { fx: 'beam' }, plain('Nothing in space moves in a straight line for long: gravity bends every path into a curve.')),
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
    foeHp: 70,
    sprites: VILLAIN_SPRITES.collector,
    turns: [['col-jar', 'col-sweep'], ['col-coat', 'col-rewrite'], ['col-quill', 'col-sweep'], ['col-erase'], ['col-rewrite', 'col-quill']],
    intents: [
      mv('col-sweep', 'Eraser Sweep', 'attack', 3, { times: 2, fx: 'scroll' }, plain('Erasing a name from a book does not erase what the person did, as long as someone else kept a record.')),
      mv('col-jar', 'Jar of Ideas', 'device', 0, { device: { id: 'jar', name: 'Jar of Ideas', shield: 2 }, fx: 'sparkle' }, plain('Ideas are meant to be shared. Locked in a jar, they help nobody.')),
      mv('col-rewrite', 'Rewrite', 'slow', 4, { fx: 'scroll' }, fromCard(WOODS_CARDS['woods-patent'])),
      mv('col-quill', 'Quill Stab', 'pierce', 6, { fx: 'beam' }, fromCard(BANNEKER_CARDS['bann-letter'])),
      mv('col-coat', 'Patchwork Coat', 'dodge', 5, { fx: 'eclipse' }, plain('Historians check one source against another. A story that only one person tells needs checking.')),
      mv('col-erase', 'The Big Erase', 'attack', 10, { fx: 'flash' }, fromCard(JOHNSON_CARDS['kj-report'])),
    ],
  },
];

const BY_ID = new Map(VILLAINS.map((v) => [v.id, v]));
export function villain(id: VillainId): VillainDef {
  const v = BY_ID.get(id);
  if (!v) throw new Error(`No villain ${id}`);
  return v;
}
