import { describe, expect, it } from 'vitest';
import { BANK, DEBRIEFS, MISCONCEPTION_LABEL, debrief, makeQuestion, type QChapter, type QDef, type Tier } from '../src/games/african-kingdoms-builder/questions';

const CHAPTERS: QChapter[] = ['egypt', 'kush', 'aksum', 'zimbabwe', 'mali', 'dogon', 'zulu', 'maasai'];
const TIERS: Tier[] = [1, 2, 3];
const all = (): QDef[] => [...CHAPTERS.flatMap((c) => TIERS.flatMap((t) => BANK[c][t])), ...Object.values(DEBRIEFS)];

describe('Kingdom Builders: Story Questions', () => {
  it('has at least four questions at every level of every chapter', () => {
    for (const c of CHAPTERS) for (const t of TIERS) expect(BANK[c][t].length, `${c} ${t}`).toBeGreaterThanOrEqual(4);
  });

  it('gives every question exactly one right answer and three different choices', () => {
    for (const q of all()) {
      expect(q.choices.length, q.id).toBe(3);
      expect(q.choices.filter((c) => c.correct).length, q.id).toBe(1);
      expect(new Set(q.choices.map((c) => c.label)).size, q.id).toBe(3);
    }
  });

  it('names the mistake behind every wrong answer, with a sentence that does not give the answer away', () => {
    for (const q of all()) {
      const right = q.choices.find((c) => c.correct)!.label.toLowerCase();
      for (const c of q.choices.filter((x) => !x.correct)) {
        expect(c.misconception && MISCONCEPTION_LABEL[c.misconception], `${q.id}: ${c.label}`).toBeTruthy();
        expect(c.why && c.why.length > 10, `${q.id}: ${c.label}`).toBe(true);
        expect(c.why!.toLowerCase().includes(right), `${q.id} gives it away`).toBe(false);
      }
    }
  });

  it('has a hint ladder on every question: a nudge, a picture and an explanation', () => {
    for (const q of all()) {
      expect(q.nudge.length, q.id).toBeGreaterThan(10);
      expect(q.model.length, q.id).toBeGreaterThan(10);
      expect(q.explain.length, q.id).toBeGreaterThan(20);
      expect(['river', 'fields', 'wonder', 'houses', 'woods', 'hills', 'town']).toContain(q.focus);
    }
  });

  it('uses unique ids and no emoji', () => {
    const ids = all().map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(/\p{Extended_Pictographic}/u.test(JSON.stringify(all()))).toBe(false);
  });

  it('corrects the big misconceptions from the plan somewhere in the game', () => {
    const used = new Set(all().flatMap((q) => q.choices.map((c) => c.misconception).filter(Boolean)));
    for (const m of ['egypt-not-africa', 'africa-one-land', 'no-writing', 'enslaved-builders', 'outsiders-built', 'kush-part-of-egypt', 'africa-cut-off', 'more-is-better', 'no-evidence', 'all-in-the-past'])
      expect(used.has(m as never), m).toBe(true);
  });

  it('picks fresh questions first and keeps the right answer when shuffling', () => {
    let seed = 1;
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const c of CHAPTERS)
      for (const t of TIERS) {
        const first = makeQuestion(c, t, r);
        const next = makeQuestion(c, t, r, [first.id]);
        expect(next.id).not.toBe(first.id);
        expect(next.choices.filter((x) => x.correct).length).toBe(1);
        expect(next.tier).toBe(t);
      }
    expect(debrief('kush', r).choices.filter((x) => x.correct).length).toBe(1);
  });
});
