// @vitest-environment jsdom
/**
 * Story Island's whole game screen in a pretend browser (no WebGL here, so the
 * 3D renderer is a stand-in and the desk returns the best answer). A bot walks
 * to whoever the goal line names, talks, writes, delivers and sits at the Story
 * Circle, through all six days and the Story Festival, the way a child would.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import type { RequestDef } from '../src/games/story-island/requests';

type Frame = (dt: number, t: number) => void;
const frames: Frame[] = [];

vi.mock('../src/kit/render/lowpolyRenderer', () => {
  class LowpolyRenderer {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera();
    renderer = { domElement: document.createElement('canvas') };
    constructor(host: HTMLElement) {
      host.append(this.renderer.domElement);
    }
    onFrame(fn: Frame) {
      frames.push(fn);
    }
    start() {}
    stop() {}
    setLighting() {}
    centerShadows() {}
    groundAt() {
      return null;
    }
    toScreen() {
      return { x: 10, y: 10, visible: true };
    }
  }
  return { LowpolyRenderer, LIGHTING: { day: {}, evening: {} } };
});
vi.mock('../src/kit/world/lowpoly/portrait', () => ({ portrait: () => 'data:image/png;base64,' }));
const desked: string[] = [];
vi.mock('../src/games/story-island/desk', async () => {
  const { solve } = await import('../src/games/story-island/solve');
  return {
    seededShuffle: <T,>(a: T[]) => a,
    openDesk: async (_host: HTMLElement, req: RequestDef, opts: { level: 1 | 2 | 3; name: string }) => {
      desked.push(req.id);
      const s = solve(req.task, opts.level, opts.name);
      return { lines: s.lines, rating: s.rating, misses: 1 };
    },
  };
});

const { startGame } = await import('../src/games/story-island/play');
const { PLACES } = await import('../src/games/story-island/island');
const { jobState, nextStep, store } = await import('../src/games/story-island/progress');
const { REQUESTS, DAYS } = await import('../src/games/story-island/requests');

HTMLCanvasElement.prototype.getContext = (() => null) as never;
const wait = (ms = 5) => new Promise((r) => setTimeout(r, ms));
const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T>(sel);
let clock = 0;
const frame = (n = 1) => {
  for (let i = 0; i < n; i++) {
    clock += 1 / 30;
    for (const f of frames) f(1 / 30, clock);
  }
};

/** Click through talk boxes and cards until nothing is open. */
async function clickThrough(max = 400): Promise<void> {
  let quiet = 0;
  for (let i = 0; i < max && quiet < 4; i++) {
    await wait();
    const box = $('.dialogue');
    if (box) {
      quiet = 0;
      const choices = [...box.querySelectorAll<HTMLButtonElement>('.choices button')];
      if (choices.length) choices[0].click();
      else (box.querySelector('.text') as HTMLElement).click();
      continue;
    }
    const card = $('.si-card-modal');
    if (card) {
      quiet = 0;
      const btn = card.querySelector<HTMLButtonElement>('.si-card-foot .btn.primary, .btn.primary');
      if (btn) btn.click();
      continue;
    }
    quiet++;
  }
}

describe('Story Island, played on screen', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = '<div id="app"></div>';
    frames.length = 0;
    desked.length = 0;
  });

  it('plays all six days and the Story Festival', async () => {
    const host = document.getElementById('app')!;
    const area = startGame(host, { quick: true, fresh: true });
    await clickThrough();
    const save = area.save;
    const act = $('.si-act') as HTMLButtonElement;
    const go = async (x: number, z: number) => {
      area.player.x = x;
      area.player.z = z;
      area.player.route = null;
      frame();
      act.click();
      await clickThrough();
    };
    const log: string[] = [];
    for (let guard = 0; guard < 300 && !save.finished; guard++) {
      const step = nextStep(save);
      log.push(`${save.day}: ${step.text}`);
      if (step.who === 'gully') await go(PLACES.gullyAsk.x, PLACES.gullyAsk.z);
      else if (step.who) {
        const at = step.who === 'kenji' && save.day === 3 && jobState(save, 'welcome') !== 'done' ? PLACES.kenjiDock : PLACES[step.who];
        await go(at.x, at.z);
      } else if (step.place === 'desk') await go(PLACES.desk.x, PLACES.desk.z);
      else await go(PLACES.circle.x, PLACES.circle.z);
      // The goal line on screen always matches the rules.
      expect($('.si-goal')?.textContent).toBe(nextStep(save).text);
    }
    expect(save.finished, log.slice(-6).join('\n')).toBe(true);
    expect(save.day).toBe(DAYS);
    expect(REQUESTS.every((r) => jobState(save, r.id) === 'done')).toBe(true);
    expect(desked).toHaveLength(REQUESTS.length);
    expect(save.glass).toBeGreaterThan(100);
    // The game saved as it went.
    expect(store.load().finished).toBe(true);
    expect(store.load().pieces.festival?.lines.length).toBeGreaterThan(3);
    expect($('.si-where')?.textContent).toContain('Story Festival');
  }, 60_000);

  it('buys a decoration in the shop and opens the journal', async () => {
    const host = document.getElementById('app')!;
    const area = startGame(host, { quick: true, jumpDay: 3 });
    await clickThrough();
    area.save.glass = 50;
    area.player.x = PLACES.shop.x;
    area.player.z = PLACES.shop.z;
    frame();
    ($('.si-act') as HTMLButtonElement).click();
    await wait(20);
    const buy = [...document.querySelectorAll<HTMLButtonElement>('.si-shop-row button')].find((b) => !b.disabled);
    expect(buy).toBeTruthy();
    buy!.click();
    await wait(10);
    expect(area.save.decor.length).toBe(1);
    expect(area.save.glass).toBeLessThan(50);
    document.querySelectorAll<HTMLButtonElement>('.si-card-modal .btn').forEach((b) => /close|done|thanks|leave/i.test(b.textContent ?? '') && b.click());
    await clickThrough();
    // (The button, not the J key: games from the earlier tests still listen for keys.)
    [...document.querySelectorAll<HTMLButtonElement>('.si-tools button')].find((b) => b.textContent === 'Journal')!.click();
    await wait(10);
    expect(document.body.textContent).toContain('A sign for the dock');
  });

  it('starts a new player with the move-in card', async () => {
    const host = document.getElementById('app')!;
    const area = startGame(host, { fresh: true });
    await wait(20);
    expect($('.si-card-modal')).toBeTruthy();
    await clickThrough();
    expect(area.save.started).toBe(true);
    expect(store.load().started).toBe(true);
  });
});
