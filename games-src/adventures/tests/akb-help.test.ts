import { describe, expect, it } from 'vitest';
import { tryBuild } from '../src/games/african-kingdoms-builder/bot';
import { AKSUM, EGYPT, KUSH, PLAYABLE } from '../src/games/african-kingdoms-builder/chapters';
import { foodMade, helpQuestions } from '../src/games/african-kingdoms-builder/helper';
import { canPlace, count, freshState, step } from '../src/games/african-kingdoms-builder/sim';
import { MAPS } from '../src/games/african-kingdoms-builder/maps';
import { TUTORIALS } from '../src/games/african-kingdoms-builder/tutorial';
import type { ChapterDef, SimState } from '../src/games/african-kingdoms-builder/types';

const ask = (s: SimState, ch: ChapterDef, id: string, lastFail?: Parameters<typeof helpQuestions>[0]['lastFail']) => helpQuestions({ s, ch, lastFail }).find((q) => q.id === id)!;

describe('Kingdom Builders: Ask Jeli Awa', () => {
  it('has the basic questions in every chapter, with an answer to each', () => {
    for (const ch of PLAYABLE) {
      const qs = helpQuestions({ s: freshState(ch), ch });
      const ids = qs.map((q) => q.id);
      for (const id of ['next', 'food', 'water', 'people', 'workers', 'spot', 'season', 'wonder', 'trade', 'prosperity']) expect(ids, `${ch.id} ${id}`).toContain(id);
      for (const q of qs) expect(q.answer.text.length, `${ch.id} ${q.id}`).toBeGreaterThan(30);
    }
    expect(helpQuestions({ s: freshState(EGYPT), ch: EGYPT }).some((q) => q.id === 'flood')).toBe(true);
    expect(helpQuestions({ s: freshState(KUSH), ch: KUSH }).some((q) => q.id === 'woods' || q.id === 'iron')).toBe(true);
    expect(helpQuestions({ s: freshState(AKSUM), ch: AKSUM }).some((q) => q.id === 'coins')).toBe(true);
  });

  it('answers about food with this town’s own numbers', () => {
    const s = freshState(EGYPT);
    s.pop = 8;
    const a = ask(s, EGYPT, 'food');
    expect(a.now).toBe(true); // no fields yet
    expect(a.answer.text).toContain('8 people eat 8 food');
    expect(a.answer.card).toBe('field');
    // With enough fields, it says so.
    for (let i = 0; i < 3; i++) tryBuild(s, EGYPT, 'field');
    s.buildings.forEach((b) => (b.built = 1));
    s.pop = 7;
    expect(foodMade(s, EGYPT)).toBeGreaterThanOrEqual(7);
    expect(ask(s, EGYPT, 'food').answer.text).toContain('That is enough');
  });

  it('spots farms with no workers', () => {
    const s = freshState(EGYPT);
    for (let i = 0; i < 4; i++) tryBuild(s, EGYPT, 'field');
    s.buildings.forEach((b) => (b.built = 1));
    s.pop = 4; // only 2 of 4 fields can be worked
    const a = ask(s, EGYPT, 'food');
    expect(a.answer.text).toMatch(/2 farms have no workers/);
    expect(ask(s, EGYPT, 'workers').now).toBe(true);
  });

  it('tells a child why a spot didn’t work, and puts that question first', () => {
    const s = freshState(EGYPT);
    const qs = helpQuestions({ s, ch: EGYPT, lastFail: { id: 'field', why: 'land', cx: 25, cz: 10 } });
    const spot = qs.find((q) => q.id === 'spot')!;
    expect(spot.now).toBe(true);
    expect(spot.answer.text).toContain('black land');
    expect(qs.indexOf(spot)).toBeLessThan(qs.findIndex((q) => !q.now));
  });

  it('points at full houses when no one can move in', () => {
    const s = freshState(EGYPT);
    s.pop = 8; // two houses, both full
    const a = ask(s, EGYPT, 'people');
    expect(a.now).toBe(true);
    expect(a.answer.text).toContain('All your houses are full');
    expect(a.answer.card).toBe('house');
  });

  it('says what the next goal is and how to reach it', () => {
    const s = freshState(EGYPT);
    const a = ask(s, EGYPT, 'next').answer;
    expect(a.text).toContain('To become a Town');
    expect(a.text.toLowerCase()).toContain('granary');
  });

  it('explains the woods in Kush with the real numbers', () => {
    const s = freshState(KUSH);
    s.forest = 15;
    const a = ask(s, KUSH, 'woods');
    expect(a.now).toBe(true);
    expect(a.answer.text).toContain('25%');
  });

  it('never uses emoji or sends anything (answers are plain text built here)', () => {
    for (const ch of PLAYABLE) {
      const s = freshState(ch);
      for (let t = 0; t < 200; t += 1) step(s, ch, 1);
      expect(/\p{Extended_Pictographic}/u.test(JSON.stringify(helpQuestions({ s, ch })))).toBe(false);
    }
  });
});

describe('Kingdom Builders: tutorials', () => {
  it('starts with reading, has build steps and a play step, and ends with "build on your own"', () => {
    for (const ch of PLAYABLE) {
      const steps = TUTORIALS[ch.id];
      expect(steps[0].kind).toBe('read');
      expect(steps.filter((x) => x.kind === 'build').length).toBeGreaterThanOrEqual(3);
      expect(steps.some((x) => x.kind === 'play')).toBe(true);
      expect(steps[steps.length - 1].kind).toBe('read');
    }
  });

  it('can be finished from a fresh town: every build step has a spot and enough goods, in order', () => {
    for (const ch of PLAYABLE) {
      const s = freshState(ch);
      for (const st of TUTORIALS[ch.id]) {
        if (st.kind !== 'build') continue;
        const d = ch.buildings.find((b) => b.id === st.build)!;
        expect(d.unlock, `${ch.id} ${st.build} is open at the start`).toBe(0);
        const before = count(s, st.build, false);
        expect(tryBuild(s, ch, st.build), `${ch.id}: ${st.build} can be built`).toBe(true);
        expect(count(s, st.build, false)).toBe(before + 1);
      }
    }
  });

  it('shows the job buttons on a building before time starts', () => {
    for (const ch of PLAYABLE) {
      const steps = TUTORIALS[ch.id];
      const jobs = steps.findIndex((x) => x.kind === 'jobs');
      expect(jobs, `${ch.id} has a job-buttons step`).toBeGreaterThan(0);
      expect(steps.slice(0, jobs).some((x) => x.kind === 'build' && ch.buildings.find((b) => b.id === x.build)?.workers), `${ch.id}: a building with workers is built before it`).toBe(true);
      expect(jobs).toBeLessThan(steps.findIndex((x) => x.kind === 'play'));
      expect(steps[jobs].text).toContain('Work here first');
    }
  });

  it('names the building in each build step’s words', () => {
    for (const ch of PLAYABLE)
      for (const st of TUTORIALS[ch.id])
        if (st.kind === 'build') {
          const name = ch.buildings.find((b) => b.id === st.build)!.name;
          expect(st.text, `${ch.id} ${st.build}`).toContain(name);
        }
  });

  it('suggests the shaduf next to the river, where it can go', () => {
    const s = freshState(EGYPT);
    tryBuild(s, EGYPT, 'field');
    let ok = 0;
    for (let cx = 0; cx < 28; cx++) for (let cz = 0; cz < 28; cz++) if (canPlace(s, EGYPT, 'shaduf', cx, cz, MAPS.egypt.land).ok) ok++;
    expect(ok).toBeGreaterThan(10);
  });
});
