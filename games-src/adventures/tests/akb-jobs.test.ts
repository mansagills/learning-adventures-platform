import { describe, expect, it } from 'vitest';
import { EGYPT, PLAYABLE, ZIMBABWE } from '../src/games/african-kingdoms-builder/chapters';
import { helpQuestions } from '../src/games/african-kingdoms-builder/helper';
import { cleanState, def, freshState, setPriority, staffing } from '../src/games/african-kingdoms-builder/sim';
import type { SimState } from '../src/games/african-kingdoms-builder/types';

/** Egypt's start, plus a wheat field and a brick yard with workers. */
const town = (): SimState => {
  const s = freshState(EGYPT, 4);
  s.buildings.push({ id: 'field', cx: 10, cz: 10, built: 1 }, { id: 'brickyard', cx: 12, cz: 10, built: 1 });
  return s;
};

describe('Kingdom Builders: job choices on a building', () => {
  it('changes nothing until the player picks a choice', () => {
    const s = town();
    const before = staffing(s, EGYPT);
    s.buildings.forEach((_, i) => setPriority(s, i, 'normal'));
    expect(staffing(s, EGYPT)).toEqual(before);
  });

  it('gives a paused building no workers and frees them to build', () => {
    const s = town();
    const i = s.buildings.findIndex((b) => def(EGYPT, b.id).workers);
    const free = staffing(s, EGYPT).builders;
    setPriority(s, i, 'pause');
    const st = staffing(s, EGYPT);
    expect(st.staffed[i]).toBe(false);
    expect(st.builders).toBe(free + (def(EGYPT, s.buildings[i].id).workers ?? 0));
    expect(st.short).toBe(0);
  });

  it('staffs a building put first before farms and water', () => {
    const s = freshState(ZIMBABWE, 4);
    s.buildings.push({ id: 'quarry', cx: 2, cz: 2, built: 1 });
    const q = s.buildings.length - 1;
    // Only enough people for the farm, so the quarry waits...
    s.pop = def(ZIMBABWE, 'field').workers ?? 2;
    s.buildings = s.buildings.filter((b) => b.id === 'field' || b.id === 'quarry');
    const qi = s.buildings.findIndex((b) => b.id === 'quarry');
    expect(staffing(s, ZIMBABWE).staffed[qi]).toBe(false);
    // ...until the player puts the quarry first (it needs 3, so give 3 people).
    s.pop = 3;
    setPriority(s, qi, 'first');
    const st = staffing(s, ZIMBABWE);
    expect(st.staffed[qi]).toBe(true);
    expect(st.staffed[s.buildings.findIndex((b) => b.id === 'field')]).toBe(false);
    void q;
  });

  it('keeps the choices in the save and drops anything else', () => {
    const s = town();
    setPriority(s, 0, 'first');
    setPriority(s, 1, 'pause');
    const raw = JSON.parse(JSON.stringify(s));
    raw.buildings[2].prio = 'boss';
    const back = cleanState(raw, EGYPT)!;
    expect(back.buildings[0].prio).toBe('first');
    expect(back.buildings[1].prio).toBe('pause');
    expect(back.buildings[2].prio).toBeUndefined();
  });

  it('explains paused farms when food runs low', () => {
    const s = town();
    const f = s.buildings.findIndex((b) => b.id === 'field');
    setPriority(s, f, 'pause');
    const qs = helpQuestions({ s, ch: EGYPT });
    expect(qs.find((q) => q.id === 'food')!.answer.text).toContain('paused');
    const jobs = qs.find((q) => q.id === 'jobs')!;
    expect(jobs.now).toBe(true);
    expect(jobs.answer.text).toContain('Work here first');
  });
});

describe('Kingdom Builders: help on choosing jobs', () => {
  it('always has a question about the job buttons', () => {
    for (const ch of PLAYABLE) {
      const s = freshState(ch);
      const q = helpQuestions({ s, ch }).find((x) => x.id === 'assign');
      expect(q, ch.id).toBeTruthy();
      expect(q!.answer.text).toContain('Work here first');
      expect(q!.answer.text).toContain('Pause');
    }
  });
});
