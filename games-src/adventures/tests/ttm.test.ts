import { describe, expect, it } from 'vitest';
import { allSetups, backers, canFix, check, factsSaid, glowing, huddle, level, linesOf, makeSetup, peopleAt, proofs, rankFor, saidBy, solvable, sourcesAt, starsFor, swappable } from '../src/games/time-thief-mystery/case';
import { HARLEM, JOBS } from '../src/games/time-thief-mystery/content';
import { cleanSave, freshSave, newPlay, openLevels } from '../src/games/time-thief-mystery/save';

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

  it('settles every fact with at least one source, except the gray-trap facts', () => {
    for (const f of C.facts) {
      const n = backers(C, f.id).length + proofs(C, f.id).length;
      if (f.noSource) expect(n).toBe(0);
      else expect(n).toBeGreaterThan(0);
    }
  });

  it('never lets a signed source prove a true fact wrong, and always proves a changed fact wrong', () => {
    for (const f of C.facts) {
      if (C.changes.includes(f.id)) {
        expect(proofs(C, f.id).length).toBeGreaterThan(0);
        expect(backers(C, f.id)).toEqual([]);
      } else expect(proofs(C, f.id)).toEqual([]);
    }
  });

  it('only lets visitors be Glint, and every setup at every level can be solved', () => {
    const setups = allSetups(C);
    expect(setups.length).toBe(2 + 5 + 5);
    for (const s of setups) {
      expect(C.people.find((p) => p.id === s.glint)!.visitor).toBe(true);
      expect(level(C, s.level).people).toContain(s.glint);
      expect(solvable(C, s)).toBe(true);
    }
    for (const n of [1, 2, 3]) for (let seed = 1; seed < 200; seed++) expect(solvable(C, makeSetup(C, seed, false, n))).toBe(true);
  });

  it('uses the shortest-month fact on a first play, and avoids repeating the last change', () => {
    const s = makeSetup(C, 12345, true);
    expect(s).toEqual({ change: 'feb-x', glint: 'pearl', level: 1 });
    for (let seed = 1; seed < 60; seed++) expect(makeSetup(C, seed, false, 2, 'feb-x').change).not.toBe('feb-x');
  });

  it('has Glint say the changed fact in place of the true one, and nobody else say it', () => {
    const s = makeSetup(C, 7, true);
    expect(factsSaid(C, s, 'pearl')).toEqual(['feb-x']);
    expect(saidBy(C, s, 'feb-x')).toBe('pearl');
    expect(saidBy(C, s, 'feb')).toBeUndefined();
  });

  it('keeps level 1 small: five people, three papers, only facts those papers talk about', () => {
    const s = makeSetup(C, 7, true);
    expect(peopleAt(C, 1).map((p) => p.id)).toEqual(['banks', 'whitfield', 'ruby', 'pearl', 'silas']);
    expect(sourcesAt(C, 1).map((x) => x.id)).toEqual(['letter', 'poster', 'calendar']);
    expect(factsSaid(C, s, 'silas')).toEqual(['douglass']);
    expect(factsSaid(C, s, 'ortiz')).toEqual([]);
    expect(factsSaid(C, s, 'tate')).toEqual([]);
    expect(level(C, 1).glow).toBe(true);
    expect(level(C, 1).swaps).toBe(false);
  });

  it('adds the gray trap at level 2: a true fact no paper talks about', () => {
    const s = { glint: 'silas', change: 'douglass-x', level: 2 };
    expect(factsSaid(C, s, 'pearl')).toEqual(['feb', 'schomburg']);
    expect(factsSaid(C, s, 'tate')).toEqual(['chicago', 'hughes']);
    for (const src of level(C, 2).sources) expect(check(C, 'schomburg', src, s)).toBe('silent');
    expect(huddle(C, s, { fact: 'schomburg', source: 'flyer', person: 'pearl' })).toMatchObject({ ok: false, why: 'fact-true', backer: undefined });
  });

  it('gives the three Truth Lens results', () => {
    expect(check(C, 'feb-x', 'letter')).toBe('mismatch');
    expect(check(C, 'lincoln', 'calendar')).toBe('match');
    expect(check(C, 'lincoln', 'book')).toBe('silent');
  });

  it('makes the rumor note agree with whatever fact Glint changed', () => {
    for (const s of allSetups(C).filter((x) => x.level === 3)) {
      const replaced = C.facts.find((f) => f.id === s.change)!.replaces!;
      expect(check(C, s.change, 'rumor', s)).toBe('match');
      expect(check(C, replaced, 'rumor', s)).toBe('mismatch');
      expect(check(C, 'lincoln', 'rumor', s)).toBe('silent');
      expect(huddle(C, s, { fact: s.change, source: 'rumor', person: s.glint })).toEqual({ ok: false, why: 'source-unsigned' });
      // The rumor note never counts as proof or backing.
      expect(proofs(C, replaced, 3)).not.toContain('rumor');
      expect(backers(C, s.change, 3)).not.toContain('rumor');
    }
    expect(check(C, 'feb-x', 'rumor')).toBe('silent');
  });

  it('judges the Town Huddle kindly and exactly', () => {
    const s = makeSetup(C, 1, true);
    expect(huddle(C, s, { fact: 'feb-x', source: 'letter', person: 'pearl' })).toEqual({ ok: true });
    expect(huddle(C, s, { fact: 'lincoln', source: 'calendar', person: 'whitfield' })).toMatchObject({ ok: false, why: 'fact-true' });
    expect(huddle(C, s, { fact: 'feb-x', source: 'calendar', person: 'pearl' })).toMatchObject({ ok: false, why: 'source-silent' });
    expect(huddle(C, s, { fact: 'feb-x', source: 'letter', person: 'silas' })).toMatchObject({ ok: false, why: 'wrong-person' });
    const d = { glint: 'silas', change: 'douglass-x', level: 1 };
    expect(huddle(C, d, { fact: 'douglass-x', source: 'poster', person: 'silas' })).toEqual({ ok: true });
    expect(huddle(C, d, { fact: 'douglass-x', source: 'calendar', person: 'silas' })).toEqual({ ok: true });
  });

  it('lets Glint swap only papers that cannot hide the proof, and fixes them with a fact they back', () => {
    for (const s of allSetups(C)) {
      const options = swappable(C, s);
      if (!level(C, s.level).swaps) {
        expect(options).toEqual([]);
        continue;
      }
      expect(options.length).toBeGreaterThan(0);
      for (const id of options) {
        expect(proofs(C, s.change, s.level)).not.toContain(id);
        expect(id).not.toBe('rumor');
        // Every swappable paper can be fixed with a fact someone in town says.
        const fixers = C.facts.filter((f) => canFix(C, f.id, id) && C.people.some((p) => factsSaid(C, s, p.id).includes(f.id)));
        expect(fixers.length).toBeGreaterThan(0);
      }
      expect(swappable(C, s, options)).toEqual([]);
    }
    const poster = C.sources.find((x) => x.id === 'poster')!;
    expect(linesOf(poster, true)[1]).toBe(poster.swap!.fake);
    expect(linesOf(poster, false)).toEqual(poster.lines);
    expect(canFix(C, 'week', 'poster')).toBe(true);
    expect(canFix(C, 'feb', 'poster')).toBe(false);
    const s = { glint: 'silas', change: 'douglass-x', level: 2 };
    expect(huddle(C, s, { fact: 'douglass-x', source: 'poster', person: 'silas' }, ['poster'])).toEqual({ ok: false, why: 'source-swapped' });
  });

  it('lights up papers where a saved fact can be checked', () => {
    const s = makeSetup(C, 1, true);
    expect(glowing(C, s, [], () => false)).toEqual([]);
    expect(glowing(C, s, ['lincoln'], () => false)).toEqual(['poster', 'calendar']);
    expect(glowing(C, s, ['lincoln'], (_f, src) => src === 'poster')).toEqual(['calendar']);
  });

  it('gives stars for solving, a first try and double-checking, and ranks from levels solved', () => {
    expect(starsFor({ huddleTries: 1, changedChecks: 2 })).toBe(3);
    expect(starsFor({ huddleTries: 2, changedChecks: 1 })).toBe(1);
    expect(starsFor({ huddleTries: 1, changedChecks: 0 })).toBe(2);
    expect(rankFor([])).toBe('Rift Rookie');
    expect(rankFor([1])).toBe('Fact Finder');
    expect(rankFor([1, 2, 3])).toBe('Time Detective');
  });

  it('keeps the 1926 dates right', () => {
    const poster = C.sources.find((s) => s.id === 'poster')!;
    expect(poster.lines.join(' ')).toContain('February 7 to 13, 1926');
    expect(poster.lines.join(' ')).toContain('February 12');
    expect(poster.lines.join(' ')).toContain('February 14');
    const book = C.sources.find((s) => s.id === 'book')!;
    expect(book.lines).toContain('by Langston Hughes');
    expect(book.lines).toContain('1926');
    const letter = C.sources.find((s) => s.id === 'letter')!;
    expect(letter.lines.join(' ')).toContain('Chicago in 1915');
  });

  it('only gives helper jobs that everyone in them can reach at a level', () => {
    for (const j of JOBS) {
      expect(C.people.some((p) => p.id === j.giver)).toBe(true);
      if (j.to) expect(C.people.some((p) => p.id === j.to)).toBe(true);
    }
    const l1 = JOBS.filter((j) => level(C, 1).people.includes(j.giver) && level(C, 1).people.includes(j.to ?? j.giver)).map((j) => j.id);
    expect(l1).toEqual(['papers', 'programs']);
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
    expect(cleanSave(null).version).toBe(2);
    const old = cleanSave({ version: 1, change: 'feb-x', glint: 'pearl', casesSolved: 1, bestStars: 2, solved: true });
    expect(old.level).toBe(1);
    expect(old.levelStars).toEqual({ '1': 2 });
    expect(openLevels(old)).toEqual([1, 2]);
    const bad = cleanSave({ level: 9, change: 'hughes-x', glint: 'tate', jobs: { books: 'given', nope: 'done', papers: 'maybe' }, picked: ['book-1', 'x'], swapsMade: ['poster'], swapped: ['poster', 'flyer'], levelStars: { '2': 7, '8': 1 }, nest: ['feb-x', 'zzz'] });
    expect(bad.level).toBe(1);
    expect(bad.change).toBe('');
    expect(bad.jobs).toEqual({ books: 'given' });
    expect(bad.picked).toEqual(['book-1']);
    expect(bad.swapped).toEqual(['poster']);
    expect(bad.levelStars).toEqual({ '2': 3 });
    expect(bad.nest).toEqual(['feb-x']);
  });

  it('keeps totals and clears clues on a new play', () => {
    const s = freshSave(1);
    s.saved = ['lincoln'];
    s.casesSolved = 2;
    s.bestStars = 3;
    s.openingSeen = true;
    s.levelStars = { '1': 3 };
    s.nest = ['feb-x'];
    s.jobs = { papers: 'done' };
    s.swapped = ['poster'];
    const n = newPlay(s, 9, 2);
    expect(n.level).toBe(2);
    expect(n.levelStars).toEqual({ '1': 3 });
    expect(n.nest).toEqual(['feb-x']);
    expect(n.jobs).toEqual({});
    expect(n.swapped).toEqual([]);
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
    const lines = [...CAST_LINES.campus, ...CAST_LINES.arrive, ...CAST_LINES.home, ...Object.values(CAST_LINES.levelIntro), CAST_LINES.welcomeBack, CAST_LINES.huddle.factTrue, CAST_LINES.huddle.tryAgain];
    for (const l of lines) {
      expect(roles.has(l.who)).toBe(true);
      expect(l.text.length).toBeGreaterThan(0);
    }
    for (const r of [CAST_LINES.hintGiver, CAST_LINES.huddle.sourceWho, CAST_LINES.solve.caseWho, CAST_LINES.solve.truthWho]) expect(roles.has(r)).toBe(true);
    for (const c of Object.values(CAST)) expect(c.name.length).toBeGreaterThan(0);
  });
});
