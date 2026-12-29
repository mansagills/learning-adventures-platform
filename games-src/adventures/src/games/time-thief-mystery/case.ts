/**
 * The rules of a Time Thief Mystery case, kept free of drawing and screens so
 * they can be tested on their own.
 *
 * A case has people who say facts, and sources (a letter, a poster, a
 * calendar...) that kids read. One visitor is Glint the rift magpie in
 * disguise, and Glint says one changed fact in place of a true one. Kids
 * check facts against sources with the Truth Lens (matches, does not match,
 * or this source doesn't say) and solve the case at the Town Huddle by
 * naming the changed fact, the source that proves it, and who said it.
 */

export type Verdict = 'match' | 'mismatch' | 'silent';

export interface FactDef {
  id: string;
  /** What the person says, as the fact card shows it. */
  text: string;
  /** What each source says about this fact. A source that isn't listed doesn't say. */
  checks: Partial<Record<string, Exclude<Verdict, 'silent'>>>;
  /** For a changed fact: the true fact it replaces. */
  replaces?: string;
  /** For a changed fact: the true version, said plainly at the end. */
  truth?: string;
  /** The mistaken idea behind a changed fact (for the grown-ups page and the learner record). */
  mistake?: string;
  /** A true fact no source in town talks about (the gray "doesn't say" trap). */
  noSource?: boolean;
}

export interface SourceDef {
  id: string;
  name: string;
  /** Where in town it is. */
  place: string;
  /** Who made it, when, and how they knew. */
  madeBy: string;
  when: string;
  how: string;
  /** The words on it, line by line. */
  lines: string[];
  /** An unsigned note: nobody knows who made it. It agrees with whatever fact Glint changed. */
  rumor?: boolean;
  /** What Glint can do to this paper during a swap: change one line to a fake one. */
  swap?: { line: number; fake: string };
}

export interface PersonDef {
  id: string;
  name: string;
  role: string;
  /** Visitors can be Glint in disguise; townspeople can't. */
  visitor: boolean;
  /** The true facts this person shares, in order. */
  facts: string[];
  /** A coat color word, used by sightings ("someone in a gray coat"). */
  coatWord: string;
}

export interface CaseDef {
  id: string;
  people: PersonDef[];
  facts: FactDef[];
  sources: SourceDef[];
  /** The changed facts Glint can use. The first is the main one, used on a first play. */
  changes: string[];
  levels: LevelDef[];
}

/**
 * A level of a case. Level 1 is small and glows to help; level 2 has
 * everyone, every source, a fact no source talks about, and Glint's swaps;
 * level 3 adds an unsigned rumor note and visitors who repeat the rumor.
 */
export interface LevelDef {
  n: number;
  name: string;
  /** Who is on the street. */
  people: string[];
  /** The sources in town (the rumor note too, at level 3). */
  sources: string[];
  /** The changed facts Glint can use at this level. The first is used on a first play. */
  changes: string[];
  /** Sources glow when a saved fact can be checked there. */
  glow: boolean;
  /** Keep facts no source talks about (the gray trap). */
  trap: boolean;
  /** Glint swaps a line on a paper now and then. */
  swaps: boolean;
  /** The other visitors repeat Glint's changed fact as something they heard. */
  repeaters: boolean;
}

/** One play of a case: the level, who Glint is and which fact was changed. */
export interface Setup {
  glint: string;
  change: string;
  level: number;
}

/** A small seeded random number generator, so a setup can be repeated in tests. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const fact = (c: CaseDef, id: string): FactDef => {
  const f = c.facts.find((x) => x.id === id);
  if (!f) throw new Error(`No fact ${id}`);
  return f;
};
export const source = (c: CaseDef, id: string): SourceDef => {
  const s = c.sources.find((x) => x.id === id);
  if (!s) throw new Error(`No source ${id}`);
  return s;
};
export const person = (c: CaseDef, id: string): PersonDef => {
  const p = c.people.find((x) => x.id === id);
  if (!p) throw new Error(`No person ${id}`);
  return p;
};

export const level = (c: CaseDef, n: number): LevelDef => c.levels.find((l) => l.n === n) ?? c.levels[0];

/** The visitor who can say a changed fact: the one who says the true fact it replaces. */
export function speakerOf(c: CaseDef, factId: string): PersonDef | undefined {
  return c.people.find((p) => p.visitor && p.facts.includes(factId));
}

/** The people on the street at a level. */
export const peopleAt = (c: CaseDef, n: number): PersonDef[] => level(c, n).people.map((id) => person(c, id));
/** The sources in town at a level. */
export const sourcesAt = (c: CaseDef, n: number): SourceDef[] => level(c, n).sources.map((id) => source(c, id));

/**
 * Pick who Glint is and which fact is changed. The first play of a case uses
 * the main changed fact; later plays pick any. Glint is always the visitor
 * whose true fact the change replaces.
 */
export function makeSetup(c: CaseDef, seed: number, firstPlay: boolean, n = 1, avoid?: string): Setup {
  const r = seeded(seed);
  const lv = level(c, n);
  let pool = lv.changes;
  if (avoid && pool.length > 1) pool = pool.filter((x) => x !== avoid);
  const change = firstPlay ? lv.changes[0] : pool[Math.floor(r() * pool.length) % pool.length];
  const replaced = fact(c, change).replaces!;
  const glint = speakerOf(c, replaced)!.id;
  return { glint, change, level: lv.n };
}

/** A source says something about a fact (not counting the rumor note, which changes with the setup). */
const talksAbout = (f: FactDef, sources: string[]) => sources.some((s) => f.checks[s] !== undefined);

/**
 * The facts a person says in this setup: Glint says the changed fact in
 * place of the true one. At each level a person only says facts that a
 * source in town talks about, except the gray-trap facts from level 2.
 */
export function factsSaid(c: CaseDef, s: Setup, personId: string): string[] {
  const p = person(c, personId);
  const lv = level(c, s.level);
  if (!lv.people.includes(personId)) return [];
  const replaced = s.change ? fact(c, s.change).replaces : undefined;
  return p.facts
    .map((f) => (p.id === s.glint && f === replaced ? s.change : f))
    .filter((f) => {
      const d = fact(c, f);
      if (d.noSource) return lv.trap;
      return talksAbout(d, lv.sources) || (d.replaces ? talksAbout(fact(c, d.replaces), lv.sources) : false);
    });
}

/** Who says a fact in this setup. */
export function saidBy(c: CaseDef, s: Setup, factId: string): string | undefined {
  return level(c, s.level)
    .people.map((id) => person(c, id))
    .find((p) => factsSaid(c, s, p.id).includes(factId))?.id;
}

/**
 * The Truth Lens: what a source says about a fact. The rumor note agrees
 * with whatever fact Glint changed (and so disagrees with the true one), so
 * it needs the setup.
 */
export function check(c: CaseDef, factId: string, sourceId: string, s?: Setup): Verdict {
  const src = c.sources.find((x) => x.id === sourceId);
  if (src?.rumor) {
    if (!s?.change) return 'silent';
    if (factId === s.change) return 'match';
    if (factId === fact(c, s.change).replaces) return 'mismatch';
    return 'silent';
  }
  return fact(c, factId).checks[sourceId] ?? 'silent';
}

/** Signed sources at a level (every source when no level is given) that prove a fact wrong. */
export function proofs(c: CaseDef, factId: string, n?: number): string[] {
  const list = n === undefined ? c.sources : sourcesAt(c, n);
  return list.filter((s) => !s.rumor && check(c, factId, s.id) === 'mismatch').map((s) => s.id);
}

/** Signed sources at a level (every source when no level is given) that back a fact up. */
export function backers(c: CaseDef, factId: string, n?: number): string[] {
  const list = n === undefined ? c.sources : sourcesAt(c, n);
  return list.filter((s) => !s.rumor && check(c, factId, s.id) === 'match').map((s) => s.id);
}

export type HuddleResult =
  | { ok: true }
  /** The fact picked is true; `backer` is a source that shows it. */
  | { ok: false; why: 'fact-true'; backer?: string }
  /** The fact is the changed one, but the source picked doesn't prove it wrong. */
  | { ok: false; why: 'source-agrees' | 'source-silent' }
  /** The fact is the changed one, and the source picked is the unsigned rumor note. */
  | { ok: false; why: 'source-unsigned' }
  /** The fact is the changed one, and the source picked was swapped by Glint and not fixed yet. */
  | { ok: false; why: 'source-swapped' }
  /** The fact and proof are right, but someone else said it. */
  | { ok: false; why: 'wrong-person'; said: string };

/** The Town Huddle: is this the changed fact, does this source prove it, and did this person say it? */
export function huddle(c: CaseDef, s: Setup, pick: { fact: string; source: string; person: string }, swapped: string[] = []): HuddleResult {
  if (pick.fact !== s.change) return { ok: false, why: 'fact-true', backer: backers(c, pick.fact, s.level)[0] };
  if (source(c, pick.source).rumor) return { ok: false, why: 'source-unsigned' };
  if (swapped.includes(pick.source)) return { ok: false, why: 'source-swapped' };
  const v = check(c, pick.fact, pick.source, s);
  if (v !== 'mismatch') return { ok: false, why: v === 'match' ? 'source-agrees' : 'source-silent' };
  if (pick.person !== s.glint) return { ok: false, why: 'wrong-person', said: s.glint };
  return { ok: true };
}

/** A setup can be solved: the changed fact is said by Glint and at least one source proves it wrong. */
export function solvable(c: CaseDef, s: Setup): boolean {
  return saidBy(c, s, s.change) === s.glint && proofs(c, s.change, s.level).length > 0;
}

/** Every setup a case can make (each level, each of its changed facts, with its Glint). */
export function allSetups(c: CaseDef): Setup[] {
  return c.levels.flatMap((lv) => lv.changes.map((change) => ({ change, glint: speakerOf(c, fact(c, change).replaces!)!.id, level: lv.n })));
}

/**
 * The papers Glint may swap in this setup: papers in town with a swap,
 * except the rumor note and any paper that proves the changed fact wrong
 * (so a swap can never hide the proof).
 */
export function swappable(c: CaseDef, s: Setup, already: string[] = []): string[] {
  const lv = level(c, s.level);
  if (!lv.swaps) return [];
  const proof = new Set(proofs(c, s.change, s.level));
  return lv.sources.filter((id) => {
    const src = source(c, id);
    return !!src.swap && !src.rumor && !proof.has(id) && !already.includes(id);
  });
}

/** A swapped paper is fixed with a saved fact the paper backs up. */
export function canFix(c: CaseDef, factId: string, sourceId: string): boolean {
  const src = source(c, sourceId);
  return !src.rumor && fact(c, factId).checks[sourceId] === 'match';
}

/** The words on a paper right now: one line is fake while Glint's swap stands. */
export function linesOf(src: SourceDef, swapped: boolean): string[] {
  if (!swapped || !src.swap) return src.lines;
  return src.lines.map((l, i) => (i === src.swap!.line ? src.swap!.fake : l));
}

/** The papers a saved fact could be checked against now (sources that talk about it and aren't checked yet). */
export function glowing(c: CaseDef, s: Setup, saved: string[], checked: (f: string, src: string) => boolean): string[] {
  return level(c, s.level).sources.filter((src) => saved.some((f) => !checked(f, src) && check(c, f, src, s) !== 'silent'));
}

/** Detective ranks, from the highest level solved. */
export const RANKS = ['Rift Rookie', 'Fact Finder', 'Source Sleuth', 'Time Detective'];
export const rankFor = (levelsSolved: number[]): string => RANKS[Math.min(RANKS.length - 1, levelsSolved.length ? Math.max(...levelsSolved) : 0)];

/** Stars for a solved case: one for solving, one for a first-try Huddle, one for checking the changed fact against two sources. */
export function starsFor(o: { huddleTries: number; changedChecks: number }): number {
  return 1 + (o.huddleTries <= 1 ? 1 : 0) + (o.changedChecks >= 2 ? 1 : 0);
}
