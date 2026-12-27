/**
 * Story Island's writing rules: plain functions with no drawing, so every
 * rule has unit tests and the same piece always gets the same rating.
 *
 * Children never type. They build writing from pieces the game gives them
 * (word blocks, step strips, letter parts), and each piece carries tags the
 * child does not see. The checks below read those tags:
 *
 * - a problem means the piece is not finished yet (it can't be delivered),
 *   and comes with a nudge, a more exact hint, and on the third try a block
 *   to point at;
 * - otherwise the piece is rated 1 (Works), 2 (Better) or 3 (Best), with one
 *   idea for making it better.
 */

export type Rating = 0 | 1 | 2 | 3;
export const RATING_WORD: Record<Rating, string> = { 0: 'Not yet', 1: 'Works', 2: 'Better', 3: 'Best' };

export interface Problem {
  code: string;
  /** The first nudge (from Gully). */
  nudge: string;
  /** A more exact hint (from Nana Ife), for the second try and after. */
  hint: string;
  /** On the third try, the id of a piece to point at, if there is one. */
  show?: string;
}

export interface Result {
  rating: Rating;
  problem?: Problem;
  /** One idea for making it better (empty at Best). */
  idea: string;
}

/** The hint rung to show after `tries` checks with the same problem (1, 2 or 3). */
export function hintRung(tries: number): 1 | 2 | 3 {
  return tries <= 1 ? 1 : tries === 2 ? 2 : 3;
}

/** Sea glass paid for a delivered piece. */
export function glassFor(r: Rating): number {
  return r === 3 ? 8 : r === 2 ? 5 : r === 1 ? 3 : 0;
}

// ── Sentences (the Sign Shop) ─────────────────────────────────────────────

/**
 * What a word block does in a sentence:
 * who (the subject), does (the verb part), where, when, end (an end mark),
 * join (a joining word), and extra (a piece that starts an idea and doesn't
 * finish it, so it never belongs on its own).
 */
export type Job = 'who' | 'does' | 'where' | 'when' | 'end' | 'join' | 'extra';

export interface Block {
  id: string;
  text: string;
  job: Job;
  /** For who: one thing or more than one. For does: which kind of who it goes with. */
  count?: 'one' | 'many';
  /** The lowest level that shows this block in the tray. */
  level?: 1 | 2 | 3;
  /** Said when a child uses an extra or join block where it doesn't fit. */
  why?: string;
}

export interface SentenceTask {
  kind: 'sentence';
  blocks: Block[];
  /** Ideas for making it better, in the voice of the person asking. */
  ideas: { addDetail: string; addWhere: string; addWhen: string };
}

/** The sentence as a reader sees it: words with spaces, no space before an end mark. */
export function sentenceText(line: readonly Block[]): string {
  let out = '';
  for (const b of line) {
    if (b.job === 'end') out += b.text;
    else out += (out ? ' ' : '') + b.text;
  }
  return out;
}

export function checkSentence(line: readonly Block[], task: SentenceTask): Result {
  const fail = (problem: Problem): Result => ({ rating: 0, problem, idea: '' });
  const find = (job: Job) => line.filter((b) => b.job === job);
  const rightDoes = (count?: 'one' | 'many') => task.blocks.find((b) => b.job === 'does' && b.count === count)?.id;
  if (!line.length)
    return fail({ code: 'empty', nudge: 'The sign is empty! Tap a block to start.', hint: 'Start with a who block: who or what is the sign about?' });
  const extra = find('extra')[0];
  if (extra)
    return fail({
      code: 'extra',
      nudge: `Hmm. "${extra.text}" starts an idea but doesn't finish it.`,
      hint: extra.why ?? `Take "${extra.text}" out. It needs more words to make sense.`,
      show: extra.id,
    });
  const join = find('join')[0];
  if (join)
    return fail({
      code: 'join',
      nudge: `"${join.text}" is a joining word. It joins two ideas.`,
      hint: join.why ?? `This sign has one idea, so take "${join.text}" out.`,
      show: join.id,
    });
  const whos = find('who');
  const firstWho = task.blocks.find((b) => b.job === 'who')?.id;
  if (!whos.length)
    return fail({ code: 'noWho', nudge: 'Who or what is this sign about?', hint: 'Every sentence needs a who block, like "The ferry". Put one at the start.', show: firstWho });
  if (whos.length > 1)
    return fail({ code: 'twoWho', nudge: 'This sign has two who blocks.', hint: `Pick just one: "${whos[0].text}" or "${whos[1].text}".`, show: whos[1].id });
  const who = whos[0];
  const does = find('does');
  if (!does.length)
    return fail({
      code: 'noDoes',
      nudge: `What does ${who.text.toLowerCase()} do? The sign doesn't say yet.`,
      hint: 'Add a does block. That is the part that tells what the who does.',
      show: rightDoes(who.count),
    });
  if (does.length > 1)
    return fail({ code: 'twoDoes', nudge: 'This sign has two does blocks.', hint: `Keep just one: "${does[0].text}" or "${does[1].text}".`, show: does[1].id });
  const verb = does[0];
  if (line.indexOf(who) > line.indexOf(verb))
    return fail({ code: 'order', nudge: 'The words are mixed up.', hint: 'Start with who, then what they do. Then add any details.', show: who.id });
  if (verb.count && who.count && verb.count !== who.count) {
    const many = who.count === 'many';
    const fix = rightDoes(who.count);
    const fixText = task.blocks.find((b) => b.id === fix)?.text;
    return fail({
      code: 'agree',
      nudge: `Read it out loud: "${who.text} ${verb.text}". Does it sound right?`,
      hint: many
        ? `"${who.text}" means more than one, so it goes with "${fixText ?? 'the word with no s'}".`
        : `"${who.text}" is just one, so it goes with "${fixText ?? 'the word with an s'}".`,
      show: fix,
    });
  }
  const ends = find('end');
  const lastIsEnd = line[line.length - 1].job === 'end';
  if (!ends.length || !lastIsEnd || ends.length > 1)
    return fail({
      code: 'noEnd',
      nudge: 'How does the reader know the sentence is over?',
      hint: ends.length > 1 ? 'Use just one end mark, at the very end.' : 'Put an end mark, like a period, at the very end.',
      show: task.blocks.find((b) => b.job === 'end')?.id,
    });
  for (const b of line)
    if ((b.job === 'where' || b.job === 'when') && line.indexOf(b) < line.indexOf(verb))
      return fail({ code: 'order', nudge: 'The words are mixed up.', hint: 'Start with who, then what they do. Then add where or when.', show: b.id });
  const wheres = find('where');
  const whens = find('when');
  if (wheres.length > 1) return fail({ code: 'twoWhere', nudge: 'There are two "where" blocks.', hint: 'Pick just one place.', show: wheres[1].id });
  if (whens.length > 1) return fail({ code: 'twoWhen', nudge: 'There are two "when" blocks.', hint: 'Pick just one time.', show: whens[1].id });
  if (wheres.length && whens.length) return { rating: 3, idea: '' };
  if (wheres.length) return { rating: 2, idea: task.ideas.addWhen };
  if (whens.length) return { rating: 2, idea: task.ideas.addWhere };
  return { rating: 1, idea: task.ideas.addDetail };
}

// ── Steps (the Recipe Cards) ──────────────────────────────────────────────

export interface Step {
  id: string;
  text: string;
  /** Steps (by id) that must come before this one, when they are on the card. */
  after: string[];
  /** Said when this step comes too early. */
  whyAfter: string;
  level?: 1 | 2 | 3;
}

export interface StepsTask {
  kind: 'steps';
  steps: Step[];
  ideas: { addWords: string; mixWords: string };
}

export const TIME_WORDS = { first: ['First'], middle: ['Next', 'Then', 'After that', 'Now'], last: ['Finally'] } as const;
export const ALL_TIME_WORDS: string[] = [...TIME_WORDS.first, ...TIME_WORDS.middle, ...TIME_WORDS.last];

/** The steps a level shows. */
export function stepsFor(task: StepsTask, level: 1 | 2 | 3): Step[] {
  return task.steps.filter((s) => (s.level ?? 1) <= level);
}

/** A step written with its time word: "First, wash your hands." */
export function stepText(step: Step, word: string | null): string {
  if (!word) return step.text;
  return `${word}, ${step.text.charAt(0).toLowerCase()}${step.text.slice(1)}`;
}

/**
 * `order` holds the step id in each slot (null for an empty slot); `words`
 * holds the time word chosen for each slot (null for none yet).
 */
export function checkSteps(order: ReadonlyArray<string | null>, words: ReadonlyArray<string | null>, task: StepsTask, level: 1 | 2 | 3): Result {
  const fail = (problem: Problem): Result => ({ rating: 0, problem, idea: '' });
  const steps = stepsFor(task, level);
  if (order.some((s) => !s) || order.length !== steps.length)
    return fail({ code: 'empty', nudge: 'Some steps are missing from the card.', hint: 'Every step strip goes on the card. Tap the strips to add them.' });
  const pos = new Map(order.map((id, i) => [id as string, i]));
  for (const s of steps) {
    for (const a of s.after) {
      if (!pos.has(a)) continue;
      if ((pos.get(a) as number) > (pos.get(s.id) as number)) {
        const before = steps.find((x) => x.id === a)!;
        return fail({ code: 'order', nudge: s.whyAfter, hint: `"${before.text}" has to come before "${s.text}"`, show: before.id });
      }
    }
  }
  const n = order.length;
  for (let i = 0; i < n; i++) {
    const w = words[i];
    if (!w) continue;
    if (w === 'First' && i !== 0)
      return fail({ code: 'word', nudge: '"First" is in the wrong place.', hint: '"First" tells the reader it is the very first step. Use it at the top.' });
    if (w === 'Finally' && i !== n - 1)
      return fail({ code: 'word', nudge: '"Finally" is in the wrong place.', hint: '"Finally" tells the reader it is the last step. Use it at the bottom.' });
    if (i === 0 && w !== 'First') return fail({ code: 'word', nudge: `"${w}" sounds odd for the first step.`, hint: 'The first step starts with "First".' });
    if (i === n - 1 && w !== 'Finally') return fail({ code: 'word', nudge: `"${w}" sounds odd for the last step.`, hint: 'The last step starts with "Finally".' });
  }
  if (words.length < n || words.slice(0, n).some((w) => !w)) return { rating: 1, idea: task.ideas.addWords };
  const middle = words.slice(1, n - 1);
  if (new Set(middle).size < middle.length) return { rating: 2, idea: task.ideas.mixWords };
  return { rating: 3, idea: '' };
}

// ── Letters (thank-you notes) ─────────────────────────────────────────────

export interface Part {
  id: string;
  text: string;
  /** Fits the reader (a greeting or closing). */
  fits?: boolean;
  /** Ends with the comma a letter's greeting and closing need. */
  comma?: boolean;
  /** A body sentence: the thanks, a detail that shows you mean it, or off topic. */
  kind?: 'thanks' | 'detail' | 'offtopic';
  /** Said when a child picks this part and it doesn't fit. */
  why?: string;
  level?: 1 | 2 | 3;
}

export interface LetterTask {
  kind: 'letter';
  greetings: Part[];
  body: Part[];
  closings: Part[];
  /** How many body sentences fit on the note. */
  bodyMax: number;
  ideas: { commas: string; detail: string };
}

export interface LetterDraft {
  greeting: string | null;
  body: string[];
  closing: string | null;
}

export function checkLetter(d: LetterDraft, task: LetterTask): Result {
  const fail = (problem: Problem): Result => ({ rating: 0, problem, idea: '' });
  const g = task.greetings.find((p) => p.id === d.greeting);
  const c = task.closings.find((p) => p.id === d.closing);
  const body = d.body.map((id) => task.body.find((p) => p.id === id)).filter((p): p is Part => !!p);
  const goodGreeting = task.greetings.find((p) => p.fits && p.comma)?.id;
  const thanks = task.body.find((p) => p.kind === 'thanks')?.id;
  if (!g) return fail({ code: 'noGreeting', nudge: 'The note needs a greeting at the top.', hint: 'A greeting says hello to the reader, like "Dear Nana Ife,".', show: goodGreeting });
  if (!g.fits) return fail({ code: 'tone', nudge: `"${g.text}" may not sound right to Nana.`, hint: g.why ?? 'Pick a greeting that fits Nana.', show: goodGreeting });
  if (!body.length) return fail({ code: 'noBody', nudge: 'The note has no message yet.', hint: 'Pick sentences that say why you are writing.', show: thanks });
  const off = body.find((p) => p.kind === 'offtopic');
  if (off) return fail({ code: 'offTopic', nudge: `"${off.text}" is about something else.`, hint: off.why ?? 'Every sentence in a note is about why you are writing.', show: off.id });
  if (!body.some((p) => p.kind === 'thanks'))
    return fail({ code: 'noThanks', nudge: 'This is a thank-you note. Does it say thank you?', hint: 'Add the sentence that says thank you.', show: thanks });
  if (!c) return fail({ code: 'noClosing', nudge: 'How does the note end?', hint: 'Pick a closing, like "Your friend,", to go above your name.', show: task.closings.find((p) => p.fits && p.comma)?.id });
  if (!c.fits) return fail({ code: 'tone', nudge: `"${c.text}" doesn't sound like the end of a letter.`, hint: c.why ?? 'Pick a warmer closing.', show: task.closings.find((p) => p.fits && p.comma)?.id });
  const commas = !!g.comma && !!c.comma;
  const detail = body.some((p) => p.kind === 'detail');
  if (commas && detail) return { rating: 3, idea: '' };
  if (commas) return { rating: 2, idea: task.ideas.detail };
  if (detail) return { rating: 2, idea: task.ideas.commas };
  return { rating: 1, idea: task.ideas.commas };
}

/** The parts of a letter task a level shows. */
export function partsFor(parts: Part[], level: 1 | 2 | 3): Part[] {
  return parts.filter((p) => (p.level ?? 1) <= level);
}

/** Blocks for a level. */
export function blocksFor(task: SentenceTask, level: 1 | 2 | 3): Block[] {
  return task.blocks.filter((b) => (b.level ?? 1) <= level);
}
