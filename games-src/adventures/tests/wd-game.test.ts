// @vitest-environment jsdom
import * as THREE from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { COURSE_IDS, GATE_ITEMS, GATE_KINDS, PLACE_POINTS } from '../src/games/word-dash/content';
import { levelFor, practiceItems, setGrade, skillId } from '../src/games/word-dash/game';
import { signNodes, type DashResult } from '../src/games/word-dash/race';
import { cleanSave, courseOpen, freshSave, showOpen, totalStars } from '../src/games/word-dash/save';
import { addToShow, newShow, racePoints, recordRace, showTable } from '../src/games/word-dash/show';
import { cleanOutfit, DEFAULT_OUTFIT, isOpen, lookOf, newlyOpen, PIECES, SLOTS } from '../src/games/word-dash/wardrobe';

/**
 * Word Dash half 1: the save, show points, the wardrobe, practice laps and
 * the learner levels (pure), then the whole game in a fake browser (the 3D
 * is stubbed): the title, Bounce Bay, the course menu, a race to the finish
 * and back, and the next course opening.
 */

const frames: Array<(dt: number, t: number) => void> = [];

vi.mock('../src/kit/render/lowpolyRenderer', () => {
  class LowpolyRenderer {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera();
    sun = new THREE.DirectionalLight();
    hemi = new THREE.HemisphereLight();
    renderer = { domElement: document.createElement('canvas'), dispose() {}, forceContextLoss() {} };
    running = true;
    constructor(host: HTMLElement) {
      host.append(this.renderer.domElement);
    }
    onFrame(fn: (dt: number, t: number) => void) {
      frames.push((dt, t) => this.running && fn(dt, t));
    }
    start() {
      this.running = true;
    }
    stop() {
      this.running = false;
    }
    dispose() {
      this.running = false;
      this.renderer.domElement.remove();
    }
    centerShadows() {}
  }
  return { LowpolyRenderer, LIGHTING: { day: {}, evening: {} } };
});
vi.mock('../src/kit/world/lowpoly/portrait', () => ({ portrait: () => 'data:image/png;base64,' }));

const result = (over: Partial<DashResult> = {}): DashResult => ({
  course: 'splash-start',
  place: 2,
  time: 50,
  firstTry: 3,
  gates: 3,
  stars: { top: true, gates: true },
  missed: [],
  passed: [],
  all: [],
  practice: false,
  action: 'hub',
  ...over,
});

describe('the save', () => {
  it('turns anything into a valid save', () => {
    for (const raw of [null, 7, 'x', [], { coursesDone: 'all', points: -5, grade: 9, outfit: { suit: 'suit-gold' }, missed: ['nope', 'sp-friend'] }]) {
      const s = cleanSave(raw);
      expect(s.version).toBe(1);
      expect(s.points).toBeGreaterThanOrEqual(0);
      expect([0, 1, 2, 3]).toContain(s.grade);
      expect(s.outfit).toEqual(DEFAULT_OUTFIT);
    }
    expect(cleanSave({ missed: ['nope', 'sp-friend'] }).missed).toEqual(['sp-friend']);
    const s = freshSave();
    s.coursesDone = ['splash-start'];
    s.stars['splash-start'] = { top: true, gates: false };
    s.points = 130;
    s.outfit.suit = 'suit-red';
    const back = cleanSave(JSON.parse(JSON.stringify(s)));
    expect(back.coursesDone).toEqual(['splash-start']);
    expect(back.outfit.suit).toBe('suit-red');
    expect(totalStars(back)).toBe(1);
  });

  it('opens courses in order, and the show once all three are open', () => {
    const s = freshSave();
    expect(courseOpen(s, 'splash-start')).toBe(true);
    expect(courseOpen(s, 'page-turner')).toBe(false);
    expect(showOpen(s)).toBe(false);
    s.coursesDone = ['splash-start'];
    expect(courseOpen(s, 'page-turner')).toBe(true);
    expect(courseOpen(s, 'homophone-hills')).toBe(false);
    s.coursesDone.push('page-turner');
    expect(showOpen(s)).toBe(true);
  });
});

describe('show points and recording a race', () => {
  it('gives points by place plus a bonus for each gate right the first time', () => {
    expect(racePoints(1, 0)).toBe(PLACE_POINTS[0]);
    expect(racePoints(1, 3)).toBe(PLACE_POINTS[0] + 6);
    expect(racePoints(9, 0)).toBe(1);
    // A careful reader in 4th can beat a guesser in 2nd.
    expect(racePoints(4, 4)).toBeGreaterThan(racePoints(2, 0));
  });

  it('records a race: the course, stars, best place, points and the gates to practice', () => {
    const s = freshSave();
    const miss = GATE_ITEMS[0];
    const g = recordRace(s, result({ place: 3, firstTry: 2, stars: { top: true, gates: false }, missed: [miss] }));
    expect(g.newCourse).toBe(true);
    expect(g.newStars).toBe(1);
    expect(s.points).toBe(racePoints(3, 2));
    expect(s.best['splash-start'].place).toBe(3);
    expect(s.missed).toEqual([miss.id]);
    recordRace(s, result({ place: 5, stars: { top: false, gates: true } }));
    expect(s.best['splash-start'].place).toBe(3);
    expect(totalStars(s)).toBe(2);
    // A practice lap clears the gates it passed, and gives no points.
    const before = s.points;
    recordRace(s, result({ practice: true, passed: [miss] }));
    expect(s.missed).toEqual([]);
    expect(s.points).toBe(before);
  });

  it('adds up a show and sorts the table', () => {
    const sh = newShow([...COURSE_IDS]);
    addToShow(sh, 'splash-start', [
      { id: 'you', name: 'You', player: true, place: 2, firstTry: 3, finished: true },
      { id: 'zip', name: 'Zip', player: false, place: 1, firstTry: 0, finished: true },
    ]);
    addToShow(sh, 'page-turner', [
      { id: 'zip', name: 'Zip', player: false, place: 1, firstTry: 1, finished: true },
      { id: 'you', name: 'You', player: true, place: 2, firstTry: 4, finished: true },
    ]);
    const t = showTable(sh);
    expect(sh.n).toBe(2);
    expect(t[0].id).toBe('you');
    expect(t[0].points).toBe(racePoints(2, 3) + racePoints(2, 4));
    expect(t[1].place).toBe(2);
  });
});

describe('the wardrobe', () => {
  it('has a default for every slot, open from the start, and unique ids', () => {
    expect(new Set(PIECES.map((p) => p.id)).size).toBe(PIECES.length);
    for (const { slot } of SLOTS) {
      const p = PIECES.find((x) => x.id === DEFAULT_OUTFIT[slot])!;
      expect(p.slot).toBe(slot);
      expect(isOpen(p, 0, 0)).toBe(true);
    }
    // Every piece can be opened with all 13 stars and enough races.
    for (const p of PIECES) expect(isOpen(p, 13, 100000)).toBe(true);
  });

  it('opens pieces with stars and points, and never lets a locked piece be worn', () => {
    const gold = PIECES.find((p) => p.id === 'suit-gold')!;
    expect(isOpen(gold, 5, 999)).toBe(false);
    expect(isOpen(gold, 6, 0)).toBe(true);
    expect(newlyOpen(0, 0, 0, 30).map((p) => p.id)).toContain('suit-purple');
    expect(cleanOutfit({ suit: 'suit-gold', hat: 'hat-cap' }, 0, 25)).toEqual({ ...DEFAULT_OUTFIT, hat: 'hat-cap' });
    const look = lookOf({ ...DEFAULT_OUTFIT, crest: 'crest-z', trail: 'trail-stars' });
    expect(look.crest).toBe('z');
    expect(look.trail).toBe('stars');
  });
});

describe('levels and practice', () => {
  it('starts every gate type at the picked grade, then follows the learner model', () => {
    const s = freshSave();
    setGrade(s, 2);
    for (const k of GATE_KINDS) expect(levelFor(s, k)).toBe(2);
    s.learner[skillId('spelling')].tier = 3;
    expect(levelFor(s, 'spelling')).toBe(3);
    expect(levelFor(s, 'fill')).toBe(2);
  });

  it('brings back at most four missed gates, oldest first', () => {
    const s = freshSave();
    s.missed = GATE_ITEMS.slice(0, 6).map((g) => g.id);
    expect(practiceItems(s).map((g) => g.id)).toEqual(s.missed.slice(0, 4));
  });

  it('draws a starred word lit up on a sign', () => {
    const parts = signNodes('The *quick* fox ran.');
    expect(parts).toHaveLength(3);
    expect((parts[1] as HTMLElement).tagName).toBe('MARK');
    expect((parts[1] as HTMLElement).textContent).toBe('quick');
  });
});

/** Like a child at the keyboard: steer back to the middle of a wobble bridge (it tips you toward the edge). */
let steering: string | null = null;
function steerOnBridges(): void {
  const race = window.__wd;
  if (!race || race.finished) return;
  const c = race.sim.course;
  const onBridge = c.stretches.some((st) => st.kind === 'bridge' && race.s > st.from - 1 && race.s < st.to + 1);
  const want = onBridge ? (race.x > 0.5 ? 'ArrowLeft' : race.x < -0.5 ? 'ArrowRight' : null) : null;
  if (want === steering) return;
  if (steering) window.dispatchEvent(new KeyboardEvent('keyup', { key: steering }));
  if (want) window.dispatchEvent(new KeyboardEvent('keydown', { key: want }));
  steering = want;
}

function tick(seconds: number, each?: () => void) {
  const dt = 1 / 30;
  for (let i = 0; i < seconds / dt; i++) {
    for (const f of [...frames]) f(dt, i * dt);
    each?.();
  }
}

describe('the whole game', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.replaceChildren();
    frames.length = 0;
  });

  it('goes from the title to Bounce Bay, races Splash Start and opens Page Turner', { timeout: 30000 }, async () => {
    // A child who has met Coach Rosa already (the opening talk is skipped).
    const s = freshSave();
    s.openingSeen = true;
    setGrade(s, 1);
    localStorage.setItem('wordDash.save', JSON.stringify(s));
    const { Game } = await import('../src/games/word-dash/game');
    const host = document.createElement('div');
    document.body.append(host);
    new Game(host).start();
    const cont = [...host.querySelectorAll('button')].find((b) => /continue/i.test(b.textContent ?? ''));
    expect(cont).toBeTruthy();
    cont!.click();
    expect(window.__wdGame!.mode).toBe('hub');
    expect(host.querySelector('.wd-hub')).not.toBeNull();
    expect((host.querySelector('[data-id="show"]') as HTMLButtonElement).disabled).toBe(true);
    (host.querySelector('[data-id="race"]') as HTMLButtonElement).click();
    const go = host.querySelector('[data-course="splash-start"]') as HTMLButtonElement;
    expect((host.querySelector('[data-course="page-turner"]') as HTMLButtonElement).disabled).toBe(true);
    go.click();
    expect(window.__wdGame!.mode).toBe('race');
    const race = window.__wd!;
    race.start();
    tick(3);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    let last: number | null = null;
    tick(150, () => {
      if (race.finished) return;
      if (race.gate !== null && race.gate !== last && race.right !== null) {
        last = race.gate;
        race.pick(race.right);
      }
    });
    expect(race.finished).toBe(true);
    await new Promise((r) => setTimeout(r, 1500));
    const back = host.querySelector('.wd-finish [data-action="next"]') as HTMLButtonElement;
    expect(back).not.toBeNull();
    back.click();
    const save = window.__wdGame!.save;
    expect(save.coursesDone).toContain('splash-start');
    expect(save.points).toBeGreaterThan(0);
    expect(save.learner[skillId('spelling')].attempts).toBeGreaterThan(0);
    // "Next" went straight on to Page Turner.
    expect(window.__wdGame!.mode).toBe('race');
    expect(host.querySelector('.wd-intro h2')?.textContent).toContain('Page Turner');
  });

  it('plays a whole show: three races, the points table between them, and the result', { timeout: 60000 }, async () => {
    const s = freshSave();
    s.openingSeen = true;
    s.showSeen = true;
    setGrade(s, 2);
    s.coursesDone = ['splash-start', 'page-turner'];
    localStorage.setItem('wordDash.save', JSON.stringify(s));
    const { Game } = await import('../src/games/word-dash/game');
    const host = document.createElement('div');
    document.body.append(host);
    new Game(host).start();
    [...host.querySelectorAll('button')].find((b) => /continue/i.test(b.textContent ?? ''))!.click();
    (host.querySelector('[data-id="show"]') as HTMLButtonElement).click();
    await new Promise((r) => setTimeout(r, 10));
    for (let n = 1; n <= 3; n++) {
      expect(window.__wdGame!.mode).toBe('race');
      expect(host.querySelector('.wd-intro h2')?.textContent).toContain(`race ${n} of 3`);
      const race = window.__wd!;
      race.start();
      tick(3);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
      let last: number | null = null;
      tick(160, () => {
        if (race.finished) return;
        if (race.gate !== null && race.gate !== last && race.right !== null) {
          last = race.gate;
          race.pick(race.right);
        }
      });
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowUp' }));
      expect(race.finished, `race ${n} at s=${race.s.toFixed(1)} x=${race.x.toFixed(1)} t=${race.t.toFixed(1)} phase=${race.phase}`).toBe(true);
      await new Promise((r) => setTimeout(r, 1500));
      (host.querySelector('.wd-finish .wd-btn-main') as HTMLButtonElement).click();
      const table = host.querySelector('.wd-show-table');
      expect(table).not.toBeNull();
      expect(table!.querySelectorAll('tbody tr').length).toBe(9);
      (table!.querySelector('.wd-btn-main') as HTMLButtonElement).click();
      await new Promise((r) => setTimeout(r, 10));
    }
    const save = window.__wdGame!.save;
    expect(window.__wdGame!.mode).toBe('hub');
    expect(save.shows.runs).toBe(1);
    expect(save.coursesDone).toContain('homophone-hills');
    expect(save.shows.bestPlace).toBeGreaterThan(0);
  });

  it('plays the Big Show: three night races with every kind of gate, and its stars', { timeout: 90000 }, async () => {
    const s = freshSave();
    s.openingSeen = true;
    s.showSeen = true;
    s.bigSeen = true;
    s.bigOpenSeen = true;
    setGrade(s, 3);
    s.coursesDone = [...COURSE_IDS];
    localStorage.setItem('wordDash.save', JSON.stringify(s));
    const { Game } = await import('../src/games/word-dash/game');
    const host = document.createElement('div');
    document.body.append(host);
    new Game(host).start();
    [...host.querySelectorAll('button')].find((b) => /continue/i.test(b.textContent ?? ''))!.click();
    const big = host.querySelector('[data-id="big"]') as HTMLButtonElement;
    expect(big.disabled).toBe(false);
    big.click();
    await new Promise((r) => setTimeout(r, 10));
    const kinds = new Set<string>();
    const titles = ['Capital Castle', 'Punctuation Peak', 'The Grand Stage'];
    for (let n = 1; n <= 3; n++) {
      expect(window.__wdGame!.mode).toBe('race');
      const heading = host.querySelector('.wd-intro h2')?.textContent ?? '';
      expect(heading).toContain('The Big Show');
      expect(heading).toContain(titles[n - 1]);
      const race = window.__wd!;
      for (const g of race.sim.gates) kinds.add(g.item.kind);
      race.start();
      tick(3);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
      let last: number | null = null;
      tick(170, () => {
        steerOnBridges();
        // Steering on a bridge lets go of a picked door, so pick it again once off the bridge.
        if (steering) {
          last = null;
          return;
        }
        if (race.finished) return;
        if (race.gate !== null && race.gate !== last && race.right !== null) {
          last = race.gate;
          race.pick(race.right);
        }
      });
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowUp' }));
      expect(race.finished, `race ${n} at s=${race.s.toFixed(1)} x=${race.x.toFixed(1)} t=${race.t.toFixed(1)} phase=${race.phase}`).toBe(true);
      await new Promise((r) => setTimeout(r, 1500));
      (host.querySelector('.wd-finish .wd-btn-main') as HTMLButtonElement).click();
      const table = host.querySelector('.wd-show-table');
      expect(table!.querySelector('h2')?.textContent).toContain('The Big Show');
      (table!.querySelector('.wd-btn-main') as HTMLButtonElement).click();
      await new Promise((r) => setTimeout(r, 10));
    }
    // Every kind of gate came up in the three races.
    expect(kinds.size).toBe(GATE_KINDS.length);
    const save = window.__wdGame!.save;
    expect(window.__wdGame!.mode === 'hub' || window.__wdGame!.mode === 'busy').toBe(true);
    expect(save.big.runs).toBe(1);
    expect(save.big.bestPlace).toBeGreaterThan(0);
    // Every gate right the first time on the Grand Stage gives its star.
    expect(save.big.gates).toBe(true);
    // Big Show races give no course stars.
    expect(save.stars['capital-castle']).toEqual({ top: false, gates: false });
  });
});
