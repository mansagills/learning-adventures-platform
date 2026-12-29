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
  kind?: 'thanks' | 'detail' | 'offtopic' | 'question' | 'news' | 'example' | 'plain';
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
  /** The kind of sentence the message must have (a thank-you note needs its thank you). Default 'thanks'. */
  needs?: 'thanks' | 'news';
  /** What the message also needs for Best (default: a detail). */
  bestNeeds?: Array<'detail' | 'question'>;
  ideas: { commas: string; detail: string };
  /** Who signs it, when the player writes it for a neighbor (default: the player). */
  signer?: string;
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
  const needs = task.needs ?? 'thanks';
  if (!body.some((p) => p.kind === needs))
    return fail(
      needs === 'thanks'
        ? { code: 'noThanks', nudge: 'This is a thank-you note. Does it say thank you?', hint: 'Add the sentence that says thank you.', show: thanks }
        : { code: 'noNews', nudge: 'What is the big news in this letter?', hint: 'Add the sentence that tells the reader why you are writing.', show: task.body.find((p) => p.kind === 'news')?.id },
    );
  if (!c) return fail({ code: 'noClosing', nudge: 'How does the note end?', hint: 'Pick a closing, like "Your friend,", to go above your name.', show: task.closings.find((p) => p.fits && p.comma)?.id });
  if (!c.fits) return fail({ code: 'tone', nudge: `"${c.text}" doesn't sound like the end of a letter.`, hint: c.why ?? 'Pick a warmer closing.', show: task.closings.find((p) => p.fits && p.comma)?.id });
  const commas = !!g.comma && !!c.comma;
  const detail = (task.bestNeeds ?? ['detail']).every((k) => body.some((p) => p.kind === k));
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

// ── Joining sentences (Smooth It Out) ─────────────────────────────────────

export type JoinWord = 'and' | 'but' | 'so' | 'because';
export const JOIN_WORDS: JoinWord[] = ['and', 'but', 'so', 'because'];
export const JOIN_MEANING: Record<JoinWord, string> = {
  and: '"And" adds one more idea that goes the same way.',
  but: '"But" shows a surprise or a difference.',
  so: '"So" tells what happens next, as a result.',
  because: '"Because" tells why.',
};

export interface Clause {
  id: string;
  /** As it starts a sentence: "The rolls are warm". */
  text: string;
  /** As the second half: "the rolls are warm". */
  after?: string;
  level?: 1 | 2 | 3;
}

export interface JoinTask {
  kind: 'join';
  /** Two short sentences per idea, joined into one. */
  lefts: Clause[];
  rights: Clause[];
  /** Which joining words fit each pair, keyed `${left}|${right}`. Pairs not listed don't go together. */
  fits: Record<string, JoinWord[]>;
  /** How many joined sentences fit on the board. */
  lines: number;
  ideas: { more: string; mix: string };
}

export interface JoinLine {
  left: string | null;
  word: JoinWord | null;
  right: string | null;
}

/** "The rolls are warm, and they smell sweet." (no comma before "because"). */
export function joinText(task: JoinTask, line: JoinLine): string {
  const l = task.lefts.find((c) => c.id === line.left);
  const r = task.rights.find((c) => c.id === line.right);
  if (!l || !r || !line.word) return '';
  const second = r.after ?? r.text.charAt(0).toLowerCase() + r.text.slice(1);
  return `${l.text}${line.word === 'because' ? '' : ','} ${line.word} ${second}.`;
}

export function checkJoin(lines: readonly JoinLine[], task: JoinTask): Result {
  const fail = (problem: Problem): Result => ({ rating: 0, problem, idea: '' });
  const full = lines.filter((l) => l.left && l.word && l.right);
  const half = lines.find((l) => (l.left || l.word || l.right) && !(l.left && l.word && l.right));
  if (half) {
    const missing = !half.left ? 'the first idea' : !half.word ? 'a joining word' : 'the second idea';
    return fail({ code: 'part', nudge: 'One sentence is not finished.', hint: `It still needs ${missing}.` });
  }
  if (!full.length) return fail({ code: 'empty', nudge: 'The board is empty. Pick a first idea to start.', hint: 'Pick a first idea, a joining word and a second idea.' });
  const seen = new Set<string>();
  for (const l of full) {
    const key = `${l.left}|${l.right}`;
    if (seen.has(key)) return fail({ code: 'repeat', nudge: 'Two sentences say the same thing.', hint: 'Make each sentence different.' });
    seen.add(key);
    const fits = task.fits[key];
    if (!fits) {
      const lt = task.lefts.find((c) => c.id === l.left)!.text;
      return fail({ code: 'noMatch', nudge: `Read it out loud. Do those two ideas go together?`, hint: `"${lt}" needs a second idea that is about the same thing.`, show: l.right ?? undefined });
    }
    if (!fits.includes(l.word as JoinWord)) {
      const best = fits[0];
      return fail({ code: 'word', nudge: `"${l.word}" doesn't fit these two ideas.`, hint: `${JOIN_MEANING[l.word as JoinWord]} Here, try "${best}". ${JOIN_MEANING[best]}`, show: best });
    }
  }
  if (full.length < task.lines) return { rating: 1, idea: task.ideas.more };
  const words = new Set(full.map((l) => l.word));
  if (words.size < full.length) return { rating: 2, idea: task.ideas.mix };
  return { rating: 3, idea: '' };
}

// ── Groups of choices (letters, paragraphs, opinions, describing, stories) ──

/** A draft for the desks built from groups: each group's picked part ids, in order. */
export type Picks = Record<string, string[]>;

export interface Group {
  key: string;
  label: string;
  parts: Part[];
  /** How many can be picked (1 means pick one). */
  max: number;
}

// ── Paragraphs (Paragraph Pier) ───────────────────────────────────────────

export interface ParagraphTask {
  kind: 'paragraph';
  /** Topic sentences: `fits` for one that says what the paragraph is about. */
  topics: Part[];
  /** Details: kind 'detail' fits the topic; 'offtopic' doesn't. */
  details: Part[];
  closings: Part[];
  ideas: { closing: string; more: string };
}

export function paragraphGroups(t: ParagraphTask, level: 1 | 2 | 3): Group[] {
  return [
    { key: 'topic', label: 'Topic sentence', parts: partsFor(t.topics, level), max: 1 },
    { key: 'details', label: 'Details', parts: partsFor(t.details, level), max: 3 },
    { key: 'closing', label: 'Closing sentence', parts: partsFor(t.closings, level), max: 1 },
  ];
}

export function checkParagraph(p: Picks, t: ParagraphTask): Result {
  const fail = (problem: Problem): Result => ({ rating: 0, problem, idea: '' });
  const topic = t.topics.find((x) => x.id === p.topic?.[0]);
  const details = (p.details ?? []).map((id) => t.details.find((x) => x.id === id)).filter((x): x is Part => !!x);
  const closing = t.closings.find((x) => x.id === p.closing?.[0]);
  const goodTopic = t.topics.find((x) => x.fits)?.id;
  if (!topic) return fail({ code: 'noTopic', nudge: 'What is this paragraph about?', hint: 'A paragraph starts with a topic sentence that tells the reader what it is about.', show: goodTopic });
  if (!topic.fits) return fail({ code: 'topic', nudge: `"${topic.text}" doesn't tell what the whole paragraph is about.`, hint: topic.why ?? 'Pick the sentence that sums up the whole idea.', show: goodTopic });
  const off = details.find((d) => d.kind === 'offtopic');
  if (off) return fail({ code: 'offTopic', nudge: `"${off.text}" is about something else.`, hint: off.why ?? 'Every detail has to be about the topic sentence.', show: off.id });
  if (details.length < 2) return fail({ code: 'fewDetails', nudge: 'The paragraph needs more details.', hint: 'Pick at least two details that tell more about the topic.' });
  if (closing && !closing.fits) return fail({ code: 'closing', nudge: `"${closing.text}" doesn't wrap up the paragraph.`, hint: closing.why ?? 'A closing sentence sums up the idea again in new words.', show: t.closings.find((x) => x.fits)?.id });
  if (!closing) return { rating: 1, idea: t.ideas.closing };
  if (details.length < 3) return { rating: 2, idea: t.ideas.more };
  return { rating: 3, idea: '' };
}

// ── Opinions (the Notice Board) ───────────────────────────────────────────

export interface OpinionTask {
  kind: 'opinion';
  /** Opinion sentences: `fits` for a clear opinion; others are a fact or a question. */
  opinions: Part[];
  /** kind 'detail' is a reason; 'example' is a reason with an example; 'offtopic' is not a reason. */
  reasons: Part[];
  closings: Part[];
  ideas: { closing: string; example: string };
}

export function opinionGroups(t: OpinionTask, level: 1 | 2 | 3): Group[] {
  return [
    { key: 'opinion', label: 'Your opinion', parts: partsFor(t.opinions, level), max: 1 },
    { key: 'reasons', label: 'Reasons', parts: partsFor(t.reasons, level), max: 3 },
    { key: 'closing', label: 'Closing', parts: partsFor(t.closings, level), max: 1 },
  ];
}

export function checkOpinion(p: Picks, t: OpinionTask): Result {
  const fail = (problem: Problem): Result => ({ rating: 0, problem, idea: '' });
  const op = t.opinions.find((x) => x.id === p.opinion?.[0]);
  const reasons = (p.reasons ?? []).map((id) => t.reasons.find((x) => x.id === id)).filter((x): x is Part => !!x);
  const closing = t.closings.find((x) => x.id === p.closing?.[0]);
  const good = t.opinions.find((x) => x.fits)?.id;
  if (!op) return fail({ code: 'noOpinion', nudge: 'What do you think? The notice needs your opinion.', hint: 'Start with a sentence that says what you think, like "We should...".', show: good });
  if (!op.fits) return fail({ code: 'notOpinion', nudge: `"${op.text}" doesn't say what you think.`, hint: op.why ?? 'Pick the sentence that gives an opinion.', show: good });
  const bad = reasons.find((r) => r.kind === 'offtopic');
  if (bad) return fail({ code: 'notReason', nudge: `Does "${bad.text}" help people agree with you?`, hint: bad.why ?? 'A reason tells why your opinion is a good one.', show: bad.id });
  if (reasons.length < 2) return fail({ code: 'fewReasons', nudge: 'One reason is a start. Can you give another?', hint: 'Strong opinions have at least two reasons.' });
  if (closing && !closing.fits) return fail({ code: 'closing', nudge: `"${closing.text}" doesn't end the notice well.`, hint: closing.why ?? 'End by saying your opinion again in new words.', show: t.closings.find((x) => x.fits)?.id });
  if (!closing) return { rating: 1, idea: t.ideas.closing };
  if (!reasons.some((r) => r.kind === 'example')) return { rating: 2, idea: t.ideas.example };
  return { rating: 3, idea: '' };
}

// ── Describing (Describe It) ──────────────────────────────────────────────

export interface DescribeSlot {
  key: string;
  label: string;
  /** kind 'detail' is a strong, exact word; 'plain' is an everyday word; 'offtopic' doesn't fit. */
  options: Part[];
}

export interface DescribeTask {
  kind: 'describe';
  /** The sentences, with {key} where a slot goes. */
  template: string[];
  slots: DescribeSlot[];
  ideas: { some: string; all: string };
}

export function describeGroups(t: DescribeTask, level: 1 | 2 | 3): Group[] {
  return t.slots.map((s) => ({ key: s.key, label: s.label, parts: partsFor(s.options, level), max: 1 }));
}

export function describeText(t: DescribeTask, p: Picks): string[] {
  return t.template.map((line) =>
    line.replace(/\{(\w+)\}/g, (_m, key: string) => {
      const slot = t.slots.find((s) => s.key === key);
      return slot?.options.find((o) => o.id === p[key]?.[0])?.text ?? '___';
    }),
  );
}

export function checkDescribe(p: Picks, t: DescribeTask): Result {
  const fail = (problem: Problem): Result => ({ rating: 0, problem, idea: '' });
  let strong = 0;
  for (const s of t.slots) {
    const o = s.options.find((x) => x.id === p[s.key]?.[0]);
    if (!o) return fail({ code: 'empty', nudge: 'There is still a blank.', hint: `Pick a word for "${s.label}".`, show: s.options.find((x) => x.kind === 'detail')?.id });
    if (o.kind === 'offtopic') return fail({ code: 'wrong', nudge: `"${o.text}" doesn't fit there.`, hint: o.why ?? 'Read the sentence again. Pick a word that makes sense.', show: s.options.find((x) => x.kind === 'detail')?.id });
    if (o.kind === 'detail') strong++;
  }
  if (strong === t.slots.length) return { rating: 3, idea: '' };
  if (strong > 0) return { rating: 2, idea: t.ideas.all };
  return { rating: 1, idea: t.ideas.some };
}

// ── Stories (Story Circle) ────────────────────────────────────────────────

export interface StoryCard {
  id: string;
  /** How the card reads on its button. */
  text: string;
  /** How it reads inside the story ("a shy crab named Pip"). */
  phrase: string;
  /** For characters: how the story names them later ("Pip"). */
  name?: string;
  level?: 1 | 2 | 3;
}

export interface StoryStrip extends Part {
  /** A strip about one problem only fits a story with that problem. */
  problem?: string;
  /** An ending that solves its problem. */
  solves?: boolean;
  /** A beginning that names the time or the place, so the reader can picture it. */
  strong?: boolean;
}

export interface StoryTask {
  kind: 'story';
  characters: StoryCard[];
  settings: StoryCard[];
  problems: StoryCard[];
  beginnings: StoryStrip[];
  middles: StoryStrip[];
  endings: StoryStrip[];
  /** Lines of dialogue (what a character says). */
  dialogue: StoryStrip[];
  ideas: { dialogue: string; beginning: string };
}

export function storyGroups(t: StoryTask, level: 1 | 2 | 3): Group[] {
  const card = (c: StoryCard): Part => ({ id: c.id, text: c.text, level: c.level });
  return [
    { key: 'character', label: 'Character card', parts: t.characters.filter((c) => (c.level ?? 1) <= level).map(card), max: 1 },
    { key: 'setting', label: 'Setting card', parts: t.settings.filter((c) => (c.level ?? 1) <= level).map(card), max: 1 },
    { key: 'problem', label: 'Problem card', parts: t.problems.filter((c) => (c.level ?? 1) <= level).map(card), max: 1 },
    { key: 'beginning', label: 'Beginning', parts: partsFor(t.beginnings, level), max: 1 },
    { key: 'middle', label: 'Middle', parts: partsFor(t.middles, level), max: 1 },
    { key: 'dialogue', label: 'Something a character says (you can skip this)', parts: partsFor(t.dialogue, level), max: 1 },
    { key: 'ending', label: 'Ending', parts: partsFor(t.endings, level), max: 1 },
  ];
}

/** Fill a strip's {C} (character), {N} (the character's short name), {S} (setting) and {P} (problem) with the picked cards. */
export function storyFill(t: StoryTask, p: Picks, text: string): string {
  const c = t.characters.find((x) => x.id === p.character?.[0]);
  const s = t.settings.find((x) => x.id === p.setting?.[0]);
  const pr = t.problems.find((x) => x.id === p.problem?.[0]);
  const out = text
    .replace(/\{C\}/g, c?.phrase ?? 'someone')
    .replace(/\{N\}/g, c?.name ?? c?.phrase ?? 'our friend')
    .replace(/\{S\}/g, s?.phrase ?? 'somewhere')
    .replace(/\{P\}/g, pr?.phrase ?? 'something went wrong');
  return out.charAt(0).toUpperCase() + out.slice(1);
}

export function storyText(t: StoryTask, p: Picks): string[] {
  const out: string[] = [];
  for (const [key, list] of [
    ['beginning', t.beginnings],
    ['middle', t.middles],
    ['dialogue', t.dialogue],
    ['ending', t.endings],
  ] as const) {
    const strip = list.find((x) => x.id === p[key]?.[0]);
    if (strip) out.push(storyFill(t, p, strip.text));
  }
  return out;
}

export function checkStory(p: Picks, t: StoryTask): Result {
  const fail = (problem: Problem): Result => ({ rating: 0, problem, idea: '' });
  for (const [key, name] of [
    ['character', 'a character card'],
    ['setting', 'a setting card'],
    ['problem', 'a problem card'],
  ] as const)
    if (!p[key]?.length) return fail({ code: 'noCard', nudge: `The story needs ${name}.`, hint: 'Pick a character, a setting and a problem first. They are the parts every story needs.' });
  const problem = p.problem![0];
  const find = (list: StoryStrip[], key: string) => list.find((x) => x.id === p[key]?.[0]);
  const begin = find(t.beginnings, 'beginning');
  const middle = find(t.middles, 'middle');
  const end = find(t.endings, 'ending');
  const say = find(t.dialogue, 'dialogue');
  if (!begin) return fail({ code: 'noBeginning', nudge: 'How does the story start?', hint: 'Pick a beginning that tells who the story is about and where.' });
  if (!middle) return fail({ code: 'noMiddle', nudge: 'What happens in the middle?', hint: 'The middle is where the problem happens.' });
  if (!end) return fail({ code: 'noEnding', nudge: 'How does the story end?', hint: 'Pick an ending that fixes the problem.' });
  for (const s of [begin, middle, end, say]) {
    if (s?.problem && s.problem !== problem) {
      const pc = t.problems.find((x) => x.id === problem)!;
      return fail({ code: 'mismatch', nudge: `"${storyFill(t, p, s.text)}" is about a different problem.`, hint: `Your problem card is "${pc.text}". Pick parts that go with it.`, show: s.id });
    }
  }
  if (!end.solves) {
    const fix = t.endings.find((x) => x.problem === problem && x.solves)?.id;
    return fail({ code: 'noSolve', nudge: 'Does the ending fix the problem?', hint: 'In a good story, the problem gets solved at the end. Pick an ending that solves it.', show: fix });
  }
  if (!say) return { rating: 1, idea: t.ideas.dialogue };
  if (!begin.strong) return { rating: 2, idea: t.ideas.beginning };
  return { rating: 3, idea: '' };
}

// ── Every kind of task ─────────────────────────────────────────────────────

export type AnyTask = SentenceTask | StepsTask | LetterTask | JoinTask | ParagraphTask | OpinionTask | DescribeTask | StoryTask;
export type TaskKind = AnyTask['kind'];

/** The groups a groups-based task shows (letters, paragraphs, opinions, describing, stories). */
export function groupsFor(t: AnyTask, level: 1 | 2 | 3): Group[] | null {
  switch (t.kind) {
    case 'letter':
      return [
        { key: 'greeting', label: 'Greeting', parts: partsFor(t.greetings, level), max: 1 },
        { key: 'body', label: 'Message', parts: partsFor(t.body, level), max: t.bodyMax },
        { key: 'closing', label: 'Closing', parts: partsFor(t.closings, level), max: 1 },
      ];
    case 'paragraph':
      return paragraphGroups(t, level);
    case 'opinion':
      return opinionGroups(t, level);
    case 'describe':
      return describeGroups(t, level);
    case 'story':
      return storyGroups(t, level);
    default:
      return null;
  }
}

/** Check a groups-based task. */
export function checkPicks(t: AnyTask, p: Picks): Result {
  switch (t.kind) {
    case 'letter':
      return checkLetter({ greeting: p.greeting?.[0] ?? null, body: p.body ?? [], closing: p.closing?.[0] ?? null }, t);
    case 'paragraph':
      return checkParagraph(p, t);
    case 'opinion':
      return checkOpinion(p, t);
    case 'describe':
      return checkDescribe(p, t);
    case 'story':
      return checkStory(p, t);
    default:
      return { rating: 0, idea: '' };
  }
}

/** The finished lines of a groups-based task, as the reader sees them. */
export function picksText(t: AnyTask, p: Picks, name: string): string[] {
  const text = (list: Part[], id?: string) => list.find((x) => x.id === id)?.text ?? '';
  switch (t.kind) {
    case 'letter':
      return [text(t.greetings, p.greeting?.[0]), ...(p.body ?? []).map((id) => text(t.body, id)), text(t.closings, p.closing?.[0]), t.signer ?? name].filter(Boolean);
    case 'paragraph':
      return [[text(t.topics, p.topic?.[0]), ...(p.details ?? []).map((id) => text(t.details, id)), text(t.closings, p.closing?.[0])].filter(Boolean).join(' ')].filter(Boolean);
    case 'opinion':
      return [text(t.opinions, p.opinion?.[0]), ...(p.reasons ?? []).map((id) => text(t.reasons, id)), text(t.closings, p.closing?.[0])].filter(Boolean);
    case 'describe':
      return describeText(t, p);
    case 'story':
      return storyText(t, p);
    default:
      return [];
  }
}
