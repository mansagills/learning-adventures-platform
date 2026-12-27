import { describe, expect, it } from 'vitest';
import { allSetups, backers, check, factsSaid, huddle, makeSetup, proofs, saidBy, solvable, starsFor } from '../src/games/time-thief-mystery/case';
import { HARLEM } from '../src/games/time-thief-mystery/content';
import { cleanSave, freshSave, newPlay } from '../src/games/time-thief-mystery/save';

const C = HARLEM;

describe('Time Thief Mystery: the Harlem case', () => {
  it('has unique ids and every reference points at something real', () => {
    const ids = [...C.people.map((p) => p.id), ...C.facts.map((f) => f.id), ...C.sources.map((s) => s.id)];
    expect(new Set(ids).size).toBe(ids.length);
    const facts = new Set(C.facts.map((f) => f.id));
    const sources = new Set(C.sources.map((s) => s.id));
    for (const p of C.people) for (const f of p.facts) expect(facts.has(f)).toBe(true);
    for (const f of C.facts) for (const s of Object.keys(f.checks)) expect(sources.has(s)).toBe(true);
    for (const ch of C.changes) {
      const f = C.facts.find((x) => x.id === ch)!;
      expect(f.replaces && facts.has(f.replaces)).toBe(true);
      expect(f.truth).toBeTruthy();
    }
  });

  it('settles every fact with at least one source', () => {
    for (const f of C.facts) expect(backers(C, f.id).length + proofs(C, f.id).length).toBeGreaterThan(0);
  });

  it('never lets a source prove a true fact wrong, and always proves a changed fact wrong', () => {
    for (const f of C.facts) {
      if (C.changes.includes(f.id)) {
        expect(proofs(C, f.id).length).toBeGreaterThan(0);
        expect(backers(C, f.id)).toEqual([]);
      } else expect(proofs(C, f.id)).toEqual([]);
    }
  });

  it('only lets visitors be Glint, and every setup can be solved', () => {
    for (const s of allSetups(C)) {
      expect(C.people.find((p) => p.id === s.glint)!.visitor).toBe(true);
      expect(solvable(C, s)).toBe(true);
    }
    for (let seed = 1; seed < 200; seed++) expect(solvable(C, makeSetup(C, seed, false))).toBe(true);
  });

  it('uses the shortest-month fact on a first play', () => {
    const s = makeSetup(C, 12345, true);
    expect(s.change).toBe('feb-x');
    expect(s.glint).toBe('pearl');
  });

  it('has Glint say the changed fact in place of the true one, and nobody else say it', () => {
    const s = makeSetup(C, 7, true);
    expect(factsSaid(C, s, 'pearl')).toEqual(['feb-x', 'hughes']);
    expect(factsSaid(C, s, 'silas')).toEqual(['douglass', 'library']);
    expect(saidBy(C, s, 'feb-x')).toBe('pearl');
    expect(saidBy(C, s, 'feb')).toBeUndefined();
  });

  it('gives the three Truth Lens results', () => {
    expect(check(C, 'feb-x', 'letter')).toBe('mismatch');
    expect(check(C, 'lincoln', 'calendar')).toBe('match');
    expect(check(C, 'lincoln', 'book')).toBe('silent');
  });

  it('judges the Town Huddle kindly and exactly', () => {
    const s = makeSetup(C, 1, true);
    expect(huddle(C, s, { fact: 'feb-x', source: 'letter', person: 'pearl' })).toEqual({ ok: true });
    expect(huddle(C, s, { fact: 'lincoln', source: 'calendar', person: 'whitfield' })).toMatchObject({ ok: false, why: 'fact-true' });
    expect(huddle(C, s, { fact: 'feb-x', source: 'calendar', person: 'pearl' })).toMatchObject({ ok: false, why: 'source-silent' });
    expect(huddle(C, s, { fact: 'feb-x', source: 'letter', person: 'silas' })).toMatchObject({ ok: false, why: 'wrong-person' });
    const d = { glint: 'silas', change: 'douglass-x' };
    expect(huddle(C, d, { fact: 'douglass-x', source: 'poster', person: 'silas' })).toEqual({ ok: true });
    expect(huddle(C, d, { fact: 'douglass-x', source: 'calendar', person: 'silas' })).toEqual({ ok: true });
  });

  it('gives stars for solving, a first try and double-checking', () => {
    expect(starsFor({ huddleTries: 1, changedChecks: 2 })).toBe(3);
    expect(starsFor({ huddleTries: 2, changedChecks: 1 })).toBe(1);
    expect(starsFor({ huddleTries: 1, changedChecks: 0 })).toBe(2);
  });

  it('keeps the 1926 dates right', () => {
    const poster = C.sources.find((s) => s.id === 'poster')!;
    expect(poster.lines.join(' ')).toContain('February 7 to 13, 1926');
    expect(poster.lines.join(' ')).toContain('February 12');
    expect(poster.lines.join(' ')).toContain('February 14');
    const book = C.sources.find((s) => s.id === 'book')!;
    expect(book.lines).toContain('by Langston Hughes');
    expect(book.lines).toContain('1926');
  });
});

describe('Time Thief Mystery: saving', () => {
  it('cleans a damaged or hand-edited save', () => {
    const s = cleanSave({ seed: 'x', glint: 'nobody', change: 'feb-x', saved: ['feb-x', 'nope', 'feb-x'], read: ['letter', 7], checks: { 'feb-x|letter': 'mismatch', 'bad|letter': 'match', 'lincoln|calendar': 'maybe' }, stars: 99 });
    expect(s.glint).toBe('');
    expect(s.change).toBe('');
    expect(s.saved).toEqual(['feb-x']);
    expect(s.read).toEqual(['letter']);
    expect(s.checks).toEqual({ 'feb-x|letter': 'mismatch' });
    expect(s.stars).toBe(3);
    expect(cleanSave(null).version).toBe(1);
  });

  it('keeps totals and clears clues on a new play', () => {
    const s = freshSave(1);
    s.saved = ['lincoln'];
    s.casesSolved = 2;
    s.bestStars = 3;
    s.openingSeen = true;
    const n = newPlay(s, 9);
    expect(n.saved).toEqual([]);
    expect(n.casesSolved).toBe(2);
    expect(n.bestStars).toBe(3);
    expect(n.openingSeen).toBe(true);
    expect(n.seed).toBe(9);
  });
});

describe('Time Thief Mystery: the cast', () => {
  it('keeps every detective and guide line pointing at a cast member', async () => {
    const { CAST, CAST_LINES } = await import('../src/games/time-thief-mystery/cast');
    const roles = new Set(Object.keys(CAST));
    expect([...roles].sort()).toEqual(['guide', 'keeper', 'lead', 'looker']);
    const lines = [...CAST_LINES.campus, ...CAST_LINES.arrive, CAST_LINES.welcomeBack, CAST_LINES.huddle.factTrue, CAST_LINES.huddle.tryAgain];
    for (const l of lines) {
      expect(roles.has(l.who)).toBe(true);
      expect(l.text.length).toBeGreaterThan(0);
    }
    for (const r of [CAST_LINES.hintGiver, CAST_LINES.huddle.sourceWho, CAST_LINES.solve.caseWho, CAST_LINES.solve.truthWho]) expect(roles.has(r)).toBe(true);
    for (const c of Object.values(CAST)) expect(c.name.length).toBeGreaterThan(0);
  });
});
