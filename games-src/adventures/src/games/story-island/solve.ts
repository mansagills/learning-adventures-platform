import {
  ALL_TIME_WORDS,
  blocksFor,
  checkJoin,
  checkPicks,
  checkSentence,
  checkSteps,
  groupsFor,
  JOIN_WORDS,
  joinText,
  picksText,
  sentenceText,
  stepsFor,
  stepText,
  TIME_WORDS,
  type AnyTask,
  type Block,
  type JoinLine,
  type Picks,
  type Rating,
} from './writing';

/**
 * Finds the best answer the game's own rules accept for any task at any
 * level, by trying the choices. The tests use it to prove that every job can
 * reach Best at every level, and the test pages use it to fill in earlier
 * days when jumping ahead. Players never see it.
 */

export interface Solved {
  lines: string[];
  rating: Rating;
}

function sentence(task: Extract<AnyTask, { kind: 'sentence' }>, level: 1 | 2 | 3): Solved {
  const blocks = blocksFor(task, level);
  const t = { ...task, blocks };
  let best: Solved = { lines: [], rating: 0 };
  for (const who of blocks.filter((b) => b.job === 'who'))
    for (const does of blocks.filter((b) => b.job === 'does' && b.count === who.count)) {
      const where = blocks.find((b) => b.job === 'where');
      const when = blocks.find((b) => b.job === 'when');
      const end = blocks.find((b) => b.job === 'end')!;
      const line = [who, does, where, when, end].filter((b): b is Block => !!b);
      const r = checkSentence(line, t);
      if (r.rating > best.rating) best = { lines: [sentenceText(line)], rating: r.rating };
    }
  return best;
}

function steps(task: Extract<AnyTask, { kind: 'steps' }>, level: 1 | 2 | 3): Solved {
  const list = stepsFor(task, level);
  const order: string[] = [];
  const left = [...list];
  while (left.length) {
    const i = left.findIndex((s) => s.after.every((a) => order.includes(a) || !list.some((x) => x.id === a)));
    if (i < 0) return { lines: [], rating: 0 };
    order.push(left[i].id);
    left.splice(i, 1);
  }
  const words = order.map((_, i) => (i === 0 ? TIME_WORDS.first[0] : i === order.length - 1 ? TIME_WORDS.last[0] : TIME_WORDS.middle[(i - 1) % TIME_WORDS.middle.length]));
  const r = checkSteps(order, words, task, level);
  return { lines: order.map((id, i) => stepText(list.find((s) => s.id === id)!, words[i])), rating: r.rating };
}

function join(task: Extract<AnyTask, { kind: 'join' }>, level: 1 | 2 | 3): Solved {
  const lefts = task.lefts.filter((c) => (c.level ?? 1) <= level);
  const rights = task.rights.filter((c) => (c.level ?? 1) <= level);
  const options: JoinLine[] = [];
  for (const l of lefts) for (const r of rights) for (const w of JOIN_WORDS) options.push({ left: l.id, word: w, right: r.id });
  let best: Solved = { lines: [], rating: 0 };
  const tryLines = (lines: JoinLine[]) => {
    const r = checkJoin(lines, task);
    if (r.rating > best.rating) best = { lines: lines.map((ln) => joinText(task, ln)), rating: r.rating };
  };
  for (const a of options) {
    tryLines([a]);
    if (task.lines >= 2) for (const b of options) if (b !== a) tryLines([a, b]);
    if (best.rating === 3) break;
  }
  return best;
}

function groups(task: AnyTask, level: 1 | 2 | 3, name: string): Solved {
  const gs = groupsFor(task, level) ?? [];
  let best: Solved = { lines: [], rating: 0 };
  const choices = (parts: string[], max: number): string[][] => {
    const out: string[][] = [[]];
    const build = (cur: string[]) => {
      if (cur.length >= max) return;
      for (const p of parts)
        if (!cur.includes(p)) {
          const next = [...cur, p];
          out.push(next);
          build(next);
        }
    };
    build([]);
    return out;
  };
  const picks: Picks = {};
  const walk = (i: number) => {
    if (best.rating === 3) return;
    if (i === gs.length) {
      const r = checkPicks(task, picks);
      if (r.rating > best.rating) best = { lines: picksText(task, picks, name), rating: r.rating };
      return;
    }
    const g = gs[i];
    for (const c of choices(
      g.parts.map((p) => p.id),
      g.max,
    )) {
      picks[g.key] = c;
      walk(i + 1);
    }
    delete picks[g.key];
  };
  walk(0);
  return best;
}

export function solve(task: AnyTask, level: 1 | 2 | 3, name = 'Ari'): Solved {
  switch (task.kind) {
    case 'sentence':
      return sentence(task, level);
    case 'steps':
      return steps(task, level);
    case 'join':
      return join(task, level);
    default:
      return groups(task, level, name);
  }
}

export { ALL_TIME_WORDS };
