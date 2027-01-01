import type { LegendId } from '../cards';
import { shuffle } from '../duel';
import { legend } from '../roster';
import { CHAPTERS, chapter, TEAM_CARD, type Chapter, type StoryQuestion } from './chapters';

/**
 * Story mode's rules, with no drawing in them: which chapters are open, who
 * is on the team, where you are inside a chapter, and the deck you take into
 * each fight. The screens are in `storyUi.ts`.
 */

/** The parts of a chapter, in order. */
export const STAGES = ['intro', 'minion', 'middle', 'q0', 'q1', 'bossIntro', 'boss', 'outro'] as const;
export type Stage = (typeof STAGES)[number];

export interface StoryStep {
  n: number;
  stage: Stage;
  /** Which of the two questions were answered right. */
  right: [boolean, boolean];
  /** Who leads in the finale. */
  leader?: LegendId;
}

export interface StorySave {
  v: 1;
  /** Chapters finished (7 is the finale). */
  done: number[];
  /** The chapter in progress, if any. */
  step: StoryStep | null;
  /** Whether the prologue has been shown. */
  prologue: boolean;
}

export const STORY_KEY = 'big-idea-brawl-story-v1';

export function newStory(): StorySave {
  return { v: 1, done: [], step: null, prologue: false };
}

export function loadStory(store: Pick<Storage, 'getItem'> | null = globalThis.localStorage ?? null): StorySave {
  try {
    const raw = store?.getItem(STORY_KEY);
    if (!raw) return newStory();
    const d = JSON.parse(raw) as StorySave;
    if (d?.v !== 1 || !Array.isArray(d.done)) return newStory();
    if (d.step && (!STAGES.includes(d.step.stage) || !CHAPTERS.some((c) => c.n === d.step!.n))) d.step = null;
    return { v: 1, done: d.done.filter((n) => CHAPTERS.some((c) => c.n === n)), step: d.step ?? null, prologue: !!d.prologue };
  } catch {
    return newStory();
  }
}

export function writeStory(s: StorySave, store: Pick<Storage, 'setItem'> | null = globalThis.localStorage ?? null): void {
  try {
    store?.setItem(STORY_KEY, JSON.stringify(s));
  } catch {
    // Private browsing can refuse storage; the story still plays.
  }
}

/** A chapter is open once the one before it is done; the finale opens when all six are. */
export function isOpen(s: StorySave, n: number): boolean {
  if (n === 1) return true;
  return s.done.includes(n - 1);
}

/** The Legends freed so far, in chapter order. */
export function team(s: StorySave): LegendId[] {
  return CHAPTERS.filter((c) => c.legend && s.done.includes(c.n)).map((c) => c.legend!);
}

export function finished(s: StorySave): boolean {
  return s.done.includes(CHAPTERS[CHAPTERS.length - 1].n);
}

/** Start (or restart) a chapter from its first scene. */
export function startChapter(s: StorySave, n: number, leader?: LegendId): StoryStep {
  if (!isOpen(s, n)) throw new Error(`Chapter ${n} is locked`);
  const c = chapter(n);
  if (!c.legend && !leader) throw new Error('The finale needs a leader');
  s.step = { n, stage: 'intro', right: [false, false], ...(c.legend ? {} : { leader }) };
  return s.step;
}

export function nextStage(step: StoryStep): Stage {
  const i = STAGES.indexOf(step.stage);
  step.stage = STAGES[Math.min(STAGES.length - 1, i + 1)];
  return step.stage;
}

/** Who you play as in this chapter. */
export function fighterOf(step: StoryStep): LegendId {
  return chapter(step.n).legend ?? step.leader!;
}

/** The Legends lending a card to this chapter's boss fight: everyone freed before it (the whole team in the finale). */
export function helpers(s: StorySave, step: StoryStep): LegendId[] {
  const me = fighterOf(step);
  const c = chapter(step.n);
  if (!c.legend) return (Object.keys(TEAM_CARD) as LegendId[]).filter((id) => id !== me);
  return team(s).filter((id) => id !== me && CHAPTERS.find((x) => x.legend === id)!.n < c.n);
}

/** The deck for a fight: the Legend's own deck, plus (for the boss) refined prizes for right answers and one card from each helper. */
export function deckFor(s: StorySave, step: StoryStep, fight: 'minion' | 'boss'): string[] {
  const me = fighterOf(step);
  const deck = legend(me).deck.slice();
  if (fight === 'minion') return deck;
  const c = chapter(step.n);
  c.prizes.forEach((p, i) => {
    if (step.right[i]) deck.push(`${p}+`);
  });
  for (const h of helpers(s, step)) deck.push(TEAM_CARD[h]);
  return deck;
}

/** Extra Resolve in the finale: the whole team has your back. */
export const FINALE_BONUS_HP = 12;

/** Your Resolve for a story fight: your Legend's own, plus the finale bonus. */
export function hpFor(step: StoryStep): number {
  return legend(fighterOf(step)).hp + (chapter(step.n).legend ? 0 : FINALE_BONUS_HP);
}

export function question(step: StoryStep): StoryQuestion {
  const i = step.stage === 'q1' ? 1 : 0;
  return chapter(step.n).questions[i];
}

/** The answers in a shuffled order that stays the same for a chapter, so a reload shows the same screen. */
export function options(step: StoryStep): string[] {
  const q = question(step);
  let seed = step.n * 7 + (step.stage === 'q1' ? 3 : 1);
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return shuffle([q.right, ...q.wrong], rand);
}

/** Answer the question on screen. Returns whether it was right. */
export function answer(step: StoryStep, pick: string): boolean {
  if (step.stage !== 'q0' && step.stage !== 'q1') throw new Error('No question waiting');
  const i = step.stage === 'q1' ? 1 : 0;
  const right = pick === question(step).right;
  step.right[i] = right;
  return right;
}

/** The boss is beaten: the chapter is done and its Legend joins the team. */
export function finishChapter(s: StorySave): Chapter {
  if (!s.step) throw new Error('No chapter in progress');
  const c = chapter(s.step.n);
  if (!s.done.includes(c.n)) s.done.push(c.n);
  s.done.sort((a, b) => a - b);
  s.step = null;
  return c;
}
