// @vitest-environment jsdom
/**
 * A smoke test of the whole Rock Cycle Racing game screens in a fake browser:
 * the title, the pit, every menu, a race (with the 3D race itself stubbed out,
 * since there is no WebGL here), the talk-it-through and saving.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import type { RaceOptions, RaceResult } from '../src/games/rock-cycle-racing/race';

const races: RaceOptions[] = [];

vi.mock('../src/kit/render/lowpolyRenderer', () => {
  class LowpolyRenderer {
    scene = new THREE.Scene();
    private frames: (() => void)[] = [];
    constructor(host: HTMLElement) {
      host.append(document.createElement('canvas'));
    }
    onFrame(fn: () => void) {
      this.frames.push(fn);
    }
    start() {
      for (const f of this.frames) f();
    }
    stop() {}
    toScreen() {
      return { x: 10, y: 10, visible: true };
    }
  }
  return { LowpolyRenderer, LIGHTING: { day: {}, evening: {} } };
});
vi.mock('../src/games/rock-cycle-racing/map', () => ({
  buildMap: () => ({ pins: [{ id: 'lava', label: 'Lava Run', color: '#f00', pos: new THREE.Vector3() }], labels: [] }),
}));
vi.mock('../src/kit/world/lowpoly/portrait', () => ({ portrait: () => 'data:image/png;base64,' }));
vi.mock('../src/games/rock-cycle-racing/race', () => ({
  startRace: (_stage: HTMLElement, ui: HTMLElement, opts: RaceOptions) => {
    races.push(opts);
    ui.append(Object.assign(document.createElement('div'), { className: 'rcr-top-right' }));
    return { destroy: () => ui.replaceChildren() };
  },
}));

const flush = async (n = 6) => {
  for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0));
};
const byText = (text: string, root: ParentNode = document) =>
  [...root.querySelectorAll('button')].find((b) => b.textContent?.includes(text)) as HTMLButtonElement | undefined;

/** Click through any talk lines, answering a question with its right answer. */
async function clearTalk(rightText?: string) {
  for (let i = 0; i < 80; i++) {
    await flush(2);
    const box = document.querySelector('.dialogue') as HTMLElement | null;
    if (!box) break;
    const answer = rightText ? byText(rightText, box) : undefined;
    if (answer && !answer.disabled) answer.click();
    else box.click();
  }
}

describe('Rock Cycle Racing game screens', () => {
  beforeEach(() => {
    races.length = 0;
    localStorage.clear();
    document.body.innerHTML = '<div id="app"></div>';
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => setTimeout(() => f(0), 0));
  });
  afterEach(() => vi.unstubAllGlobals());

  it('goes from the title to the pit, opens every menu, races and saves', async () => {
    const { Game } = await import('../src/games/rock-cycle-racing/game');
    const { store } = await import('../src/games/rock-cycle-racing/save');
    const host = document.getElementById('app')!;
    new Game(host).start();
    const newGame = byText('New game') ?? byText('Start');
    expect(newGame, document.body.innerHTML.slice(0, 400)).toBeTruthy();
    newGame!.click();
    await clearTalk();
    expect(document.querySelector('.rcr-pit')).toBeTruthy();
    expect(store.load().openingSeen).toBe(true);

    // Every pit menu opens and closes.
    for (const label of ['Rock Collection', 'Pit Garage', 'Race']) {
      byText(label, document.querySelector('.rcr-pit')!)!.click();
      await flush();
      expect(document.querySelector('.modal-back'), label).toBeTruthy();
      if (label !== 'Race') {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        await flush();
      }
    }
    // The Volcano Lab is locked until the first race.
    // (The race menu is open now: start the first track. The other seven
    // tracks and the Grand Prix are locked.)
    expect(document.querySelectorAll('.rcr-track:disabled').length).toBe(8);
    (document.querySelector('.rcr-track:not(:disabled)') as HTMLButtonElement).click();
    await flush();
    expect(races).toHaveLength(1);
    expect(races[0].track).toBe('lava-1');
    expect(document.querySelector('.rcr-quit')).toBeTruthy();

    // Questions come from the leg's bank, and answers are recorded.
    const q = races[0].ask(0);
    expect(q.answers.length).toBe(3);
    races[0].onAnswer?.(q, { correct: true, firstTry: true, hintRung: 0, mistake: null });
    expect(store.load().learner['rcr-lava']?.attempts).toBe(1);

    // Finish the race and go back to the pit.
    const result: RaceResult = { track: 'lava-1', rock: 'granite', orderMet: true, place: 1, stars: 2, action: 'pit' };
    races[0].onDone?.(result);
    await flush();
    const s = store.load();
    expect(s.tracksDone).toEqual(['lava-1']);
    expect(s.rocks).toContain('granite');
    expect(s.stars['lava-1']).toBe(2);
    expect(document.querySelector('.rcr-pit')).toBeTruthy();

    // Two stars open the first gear, and the lab is open now.
    expect(byText('Volcano Lab', document.querySelector('.rcr-pit')!)!.disabled).toBe(false);
    byText('Volcano Lab', document.querySelector('.rcr-pit')!)!.click();
    await flush();
    expect(document.querySelectorAll('.rcr-lab-list .rcr-track').length).toBe(4);
    (document.querySelector('.rcr-lab-list .rcr-track') as HTMLButtonElement).click();
    await flush();
    expect(document.querySelector('.rcr-lab')).toBeTruthy();
  });

  it('runs the talk-it-through once both Lava Run tracks are raced', async () => {
    const { store, freshSave } = await import('../src/games/rock-cycle-racing/save');
    const save = freshSave();
    save.openingSeen = true;
    save.tracksDone = ['lava-1', 'lava-2'];
    store.save(save);
    const { Game } = await import('../src/games/rock-cycle-racing/game');
    const { DEBRIEFS } = await import('../src/games/rock-cycle-racing/problems');
    new Game(document.getElementById('app')!).start();
    byText('Continue')!.click();
    const right = DEBRIEFS.lava.question.answers.find((a) => a.right)!.text;
    await clearTalk(right);
    await flush();
    expect(store.load().debriefDone).toContain('lava');
  });

  it('runs the Grand Prix: four night stages, each starting as the last rock, then the podium', async () => {
    const { store, freshSave } = await import('../src/games/rock-cycle-racing/save');
    const { TRACK_IDS, LEGS } = await import('../src/games/rock-cycle-racing/tracks');
    const { GP_TRACKS } = await import('../src/games/rock-cycle-racing/gp');
    const save = freshSave();
    save.openingSeen = true;
    save.tracksDone = [...TRACK_IDS];
    save.debriefDone = [...LEGS];
    store.save(save);
    const { Game } = await import('../src/games/rock-cycle-racing/game');
    new Game(document.getElementById('app')!).start();
    byText('Continue')!.click();
    await clearTalk();
    expect(store.load().gpSeen).toBe(true);
    byText('Grand Prix', document.querySelector('.rcr-pit')!)!.click();
    await flush();
    const rocks = ['granite', 'sand', 'sandstone', 'quartzite'] as const;
    for (let n = 0; n < 4; n++) {
      expect(races).toHaveLength(n + 1);
      const r = races[n];
      expect(r.track).toBe(GP_TRACKS[n]);
      expect(r.stage?.n).toBe(n);
      expect(r.order).toBe(rocks[n]);
      expect(r.start).toBe(n === 0 ? undefined : rocks[n - 1]);
      r.onDone?.({ track: r.track, rock: rocks[n], orderMet: true, place: 1, stars: 2, path: 'x', action: 'next' });
      await flush();
    }
    expect(document.querySelector('.rcr-podium')?.textContent).toContain('you came first');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await clearTalk();
    const after = store.load();
    expect(after.gp).toEqual({ runs: 1, best: 2, chains: [0] });
    expect(after.rocks).toContain('quartzite');
    // A Grand Prix race does not change a track's own stars or race count.
    expect(after.raceCount['lava-1']).toBe(0);
  });
});
