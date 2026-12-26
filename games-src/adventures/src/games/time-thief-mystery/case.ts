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
}

/** One play of a case: who Glint is and which fact was changed. */
export interface Setup {
  glint: string;
  change: string;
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

/** The visitor who can say a changed fact: the one who says the true fact it replaces. */
export function speakerOf(c: CaseDef, factId: string): PersonDef | undefined {
  return c.people.find((p) => p.facts.includes(factId));
}

/**
 * Pick who Glint is and which fact is changed. The first play of a case uses
 * the main changed fact; later plays pick any. Glint is always the visitor
 * whose true fact the change replaces.
 */
export function makeSetup(c: CaseDef, seed: number, firstPlay: boolean): Setup {
  const r = seeded(seed);
  const change = firstPlay ? c.changes[0] : c.changes[Math.floor(r() * c.changes.length) % c.changes.length];
  const replaced = fact(c, change).replaces!;
  const glint = speakerOf(c, replaced)!.id;
  return { glint, change };
}

/** The facts a person says in this setup: Glint says the changed fact in place of the true one. */
export function factsSaid(c: CaseDef, s: Setup, personId: string): string[] {
  const p = person(c, personId);
  if (p.id !== s.glint) return [...p.facts];
  const replaced = fact(c, s.change).replaces!;
  return p.facts.map((f) => (f === replaced ? s.change : f));
}

/** Who says a fact in this setup. */
export function saidBy(c: CaseDef, s: Setup, factId: string): string | undefined {
  return c.people.find((p) => factsSaid(c, s, p.id).includes(factId))?.id;
}

/** The Truth Lens: what a source says about a fact. */
export function check(c: CaseDef, factId: string, sourceId: string): Verdict {
  return fact(c, factId).checks[sourceId] ?? 'silent';
}

/** Sources that prove a fact wrong. */
export function proofs(c: CaseDef, factId: string): string[] {
  return c.sources.filter((s) => check(c, factId, s.id) === 'mismatch').map((s) => s.id);
}

/** Sources that back a fact up. */
export function backers(c: CaseDef, factId: string): string[] {
  return c.sources.filter((s) => check(c, factId, s.id) === 'match').map((s) => s.id);
}

export type HuddleResult =
  | { ok: true }
  /** The fact picked is true; `backer` is a source that shows it. */
  | { ok: false; why: 'fact-true'; backer?: string }
  /** The fact is the changed one, but the source picked doesn't prove it wrong. */
  | { ok: false; why: 'source-agrees' | 'source-silent' }
  /** The fact and proof are right, but someone else said it. */
  | { ok: false; why: 'wrong-person'; said: string };

/** The Town Huddle: is this the changed fact, does this source prove it, and did this person say it? */
export function huddle(c: CaseDef, s: Setup, pick: { fact: string; source: string; person: string }): HuddleResult {
  if (pick.fact !== s.change) return { ok: false, why: 'fact-true', backer: backers(c, pick.fact)[0] };
  const v = check(c, pick.fact, pick.source);
  if (v !== 'mismatch') return { ok: false, why: v === 'match' ? 'source-agrees' : 'source-silent' };
  if (pick.person !== s.glint) return { ok: false, why: 'wrong-person', said: s.glint };
  return { ok: true };
}

/** A setup can be solved: the changed fact is said by Glint and at least one source proves it wrong. */
export function solvable(c: CaseDef, s: Setup): boolean {
  return saidBy(c, s, s.change) === s.glint && proofs(c, s.change).length > 0;
}

/** Every setup a case can make (each changed fact, with its Glint). */
export function allSetups(c: CaseDef): Setup[] {
  return c.changes.map((change) => ({ change, glint: speakerOf(c, fact(c, change).replaces!)!.id }));
}

/** Stars for a solved case: one for solving, one for a first-try Huddle, one for checking the changed fact against two sources. */
export function starsFor(o: { huddleTries: number; changedChecks: number }): number {
  return 1 + (o.huddleTries <= 1 ? 1 : 0) + (o.changedChecks >= 2 ? 1 : 0);
}
