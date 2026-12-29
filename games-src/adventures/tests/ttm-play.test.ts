// @vitest-environment jsdom
/**
 * Plays the whole Time Thief Mystery case in a fake browser (no WebGL; the
 * 3D renderer and the portraits are stubbed out): the title, the opening,
 * every person and paper at all three levels, the helper jobs, the Truth
 * Lens, Glint's swaps and the fix, the rumor note, wrong and right Town
 * Huddles, Glint's reveal, the trip home, the end card, the true-story
 * pages, saving and the grown-ups page.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { updateSettings } from '../src/kit/systems/settings';

vi.mock('../src/kit/render/lowpolyRenderer', () => {
  class LowpolyRenderer {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera();
    renderer = { domElement: document.createElement('canvas') };
    constructor(host: HTMLElement) {
      host.append(this.renderer.domElement);
    }
    onFrame() {}
    start() {}
    stop() {}
    dispose() {}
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

const fake = new Proxy({} as Record<string, unknown>, {
  get: (t, k) => (k in t ? t[k as string] : k === 'getImageData' || k === 'createImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : k === 'measureText' ? () => ({ width: 10 }) : () => undefined),
  set: (t, k, v) => ((t[k as string] = v), true),
});

const wait = (ms = 15) => new Promise((r) => setTimeout(r, ms));
const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T>(sel);
const button = (text: string, root: ParentNode = document) =>
  [...root.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim().startsWith(text) && !b.disabled);
const topModal = () => [...document.querySelectorAll<HTMLElement>('.modal')].pop() ?? null;

/** Everything said in the talk box, for checking lines. */
const heard: string[] = [];

/** Click through the talk box, picking a choice that contains one of `pick` (or the first) when asked. */
async function talkThrough(pick: string[] = ['Save this fact', 'I can help'], max = 120): Promise<void> {
  for (let i = 0; i < max; i++) {
    await wait(8);
    const box = $('.dialogue');
    if (!box) {
      // Glint's reveal waits a moment between lines, so give it time before deciding the talk is over.
      await wait(320);
      if (!$('.dialogue')) return;
      continue;
    }
    const text = (box.querySelector('.text') as HTMLElement).textContent ?? '';
    if (text && heard[heard.length - 1] !== text) heard.push(text);
    const choices = [...box.querySelectorAll<HTMLButtonElement>('.choices button')];
    if (choices.length) {
      const want = choices.find((b) => pick.some((p) => b.textContent?.includes(p))) ?? choices[0];
      want.click();
    } else (box.querySelector('.text') as HTMLElement).click();
  }
}

type Hook = NonNullable<Window['__ttmGame']>;
const game = () => window.__ttmGame as Hook;

async function visit(id: string, pick?: string[]): Promise<void> {
  game().visit(id);
  await talkThrough(pick);
}

/** Close the top window with its first button that closes. */
async function closeTop(): Promise<void> {
  const m = topModal();
  const b = m && [...m.querySelectorAll<HTMLButtonElement>('header button')][0];
  b?.click();
  await wait();
}

/** Read a paper and check one saved fact against it with the Truth Lens. */
async function lensAt(sourceId: string, factId: string): Promise<string> {
  const { fact } = await import('../src/games/time-thief-mystery/case');
  const { HARLEM } = await import('../src/games/time-thief-mystery/content');
  game().visit(sourceId);
  await wait();
  button('Check a fact with the Truth Lens')!.click();
  await wait();
  button(fact(HARLEM, factId).text)!.click();
  await wait();
  const title = topModal()!.querySelector('h2')!.textContent ?? '';
  await closeTop(); // the lens
  await closeTop(); // the paper
  await talkThrough();
  return title;
}

/** Call the Town Huddle and pick a fact, a paper and a person. */
async function callHuddle(factId: string, sourceId: string, personId: string): Promise<void> {
  const { fact, person, source } = await import('../src/games/time-thief-mystery/case');
  const { HARLEM } = await import('../src/games/time-thief-mystery/content');
  button('Town Huddle')!.click();
  await wait();
  button(`"${fact(HARLEM, factId).text}"`)!.click();
  await wait();
  button(source(HARLEM, sourceId).name)!.click();
  await wait();
  button(person(HARLEM, personId).name)!.click();
  await wait();
  await talkThrough();
}

/** Talk to everyone at the level and save every fact. */
async function talkToEveryone(): Promise<void> {
  for (const id of game().setup.level === 1 ? ['banks', 'whitfield', 'ruby', 'pearl', 'silas'] : ['banks', 'whitfield', 'ortiz', 'ruby', 'pearl', 'silas', 'tate']) await visit(id);
}

describe('Time Thief Mystery: playing the whole case (no WebGL)', { timeout: 60000 }, () => {
  beforeAll(async () => {
    HTMLCanvasElement.prototype.getContext = (() => fake) as never;
    HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,';
    window.matchMedia = ((q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} })) as never;
    window.requestAnimationFrame = ((cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 16)) as never;
    (globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = class {
      observe() {}
      disconnect() {}
    };
    updateSettings({ textSpeed: 'instant', reducedMotion: true, muted: true, readAloud: 'off' });
    localStorage.clear();
    const host = document.createElement('div');
    document.body.append(host);
    const { Game } = await import('../src/games/time-thief-mystery/game');
    new Game(host).start();
  });

  it('starts on the title screen and goes straight into level 1 the first time', async () => {
    expect($('.title-card h1')?.textContent).toBe('Time Thief Mystery');
    button('Start a new game')!.click();
    await talkThrough();
    expect(heard.some((t) => t.includes('Rift Gate reads: Harlem'))).toBe(true);
    expect(game().mode).toBe('play');
    expect(game().setup).toEqual({ change: 'feb-x', glint: 'pearl', level: 1 });
    expect($('.ttm-date')?.textContent).toContain('Level 1');
  });

  it('plays level 1: people, helper jobs and the Truth Lens', async () => {
    await talkToEveryone();
    const s = game().save;
    expect(s.saved).toEqual(expect.arrayContaining(['woodson', 'week', 'lincoln', 'papers', 'feb-x', 'douglass']));
    expect(s.saved).not.toContain('schomburg');
    expect(s.saved).not.toContain('library');
    // Mrs. Banks and Ruby gave jobs. Ruby hands over the newspaper, so it goes straight to Mr. Whitfield.
    expect(s.jobs).toEqual({ programs: 'given', papers: 'given' });
    expect($('.ttm-jobs')?.textContent).toContain('Bring the newspaper to Mr. Clarence Whitfield');
    await visit('whitfield');
    expect(game().save.jobs.papers).toBe('done');
    expect(heard.some((t) => t.includes('A barber tip'))).toBe(true);
    expect(heard.some((t) => t.includes('a visitor in a green coat'))).toBe(true);
    expect($('.ttm-jobs')?.textContent).toContain('Find the 0 of 1 class programs');
    await visit('programs');
    expect(game().save.picked).toEqual(['programs']);
    await visit('banks');
    expect(game().save.jobs.programs).toBe('done');
    expect(game().save.jobsDone).toBe(2);
    expect($('.ttm-jobs')?.textContent).toBe('');
    expect(await lensAt('letter', 'feb-x')).toBe('Truth Lens: Does not match');
    expect(await lensAt('poster', 'feb-x')).toBe("Truth Lens: This source doesn't say");
    expect(await lensAt('calendar', 'lincoln')).toBe('Truth Lens: Matches');
    expect(game().save.read).toEqual(['letter', 'poster', 'calendar']);
  });

  it('opens the Case Book with its map and nest', async () => {
    button('Case Book')!.click();
    await wait();
    expect(topModal()!.textContent).toContain("Ayaan's Case Book");
    button('Map', topModal()!)!.click();
    await wait();
    expect(topModal()!.querySelectorAll('.ttm-pin').length).toBe(5 + 3 + 1);
    expect(topModal()!.textContent).toContain('People not met yet: 0');
    button('Nest', topModal()!)!.click();
    await wait();
    expect(topModal()!.textContent).toContain('Nothing yet');
    await closeTop();
    expect(game().mode).toBe('play');
  });

  it('judges a wrong Huddle kindly, then solves level 1', async () => {
    await callHuddle('lincoln', 'calendar', 'whitfield');
    expect(heard.some((t) => t.includes('That one is true'))).toBe(true);
    expect(game().save.solved).toBe(false);
    await callHuddle('feb-x', 'letter', 'pearl');
    expect(heard.some((t) => t.includes('Squawk! You found me!'))).toBe(true);
    expect(heard.some((t) => t.includes('The board in the hall stopped changing'))).toBe(true);
    const end = topModal()!;
    expect(end.textContent).toContain('Case closed!');
    expect(end.textContent).toContain('2 of 3 stars');
    expect(end.textContent).toContain('New detective rank: Fact Finder!');
    expect(game().save.levelStars).toEqual({ '1': 2 });
    expect(game().save.nest).toEqual(['feb-x']);
  });

  it('reads the true-story pages', async () => {
    button('Read the true story')!.click();
    await wait();
    const pages: string[] = [];
    for (let i = 0; i < 10 && topModal()?.classList.contains('ttm-story-modal'); i++) {
      pages.push(topModal()!.querySelector('.ttm-story h3')!.textContent!);
      (button('Next') ?? button('Done'))!.click();
      await wait();
    }
    expect(pages).toEqual(['Dr. Carter G. Woodson', 'The first Negro History Week', 'Why February?', 'Harlem in 1926', 'From a week to a month', 'How a history detective works']);
  });

  it('plays level 2: the whole street, the gray trap and a swap to fix', async () => {
    button('Play level 2')!.click();
    await talkThrough();
    expect(heard.some((t) => t.includes('Listen for a chime'))).toBe(true);
    const { canFix, fact, proofs } = await import('../src/games/time-thief-mystery/case');
    const { HARLEM } = await import('../src/games/time-thief-mystery/content');
    const setup = game().setup;
    expect(setup.level).toBe(2);
    expect(setup.change).not.toBe('feb-x');
    await talkToEveryone();
    expect(game().save.saved).toContain('schomburg');
    // The gray trap: a true fact no paper talks about cannot win the Huddle.
    await lensAt('flyer', 'schomburg');
    await callHuddle('schomburg', 'flyer', 'pearl');
    expect(heard.some((t) => t.includes('No paper in town talks about that fact'))).toBe(true);
    // Glint swaps a paper.
    const swapped = game().swapNow()!;
    expect(swapped).toBeTruthy();
    expect(proofs(HARLEM, setup.change, 2)).not.toContain(swapped);
    expect(game().save.swapped).toEqual([swapped]);
    game().visit(swapped);
    await wait();
    expect(topModal()!.querySelector('.ttm-fake')).toBeTruthy();
    button('Fix it with a saved fact')!.click();
    await wait();
    const saved = game().save.saved;
    const wrong = saved.find((f) => !canFix(HARLEM, f, swapped))!;
    const right = saved.find((f) => canFix(HARLEM, f, swapped))!;
    button(fact(HARLEM, wrong).text)!.click();
    await wait();
    expect(game().save.swapped).toEqual([swapped]);
    button(fact(HARLEM, right).text)!.click();
    await wait();
    await talkThrough();
    expect(game().save.swapped).toEqual([]);
    expect(game().save.papersFixed).toBe(1);
    // Solve it.
    const proof = proofs(HARLEM, setup.change, 2)[0];
    await lensAt(proof, setup.change);
    await callHuddle(setup.change, proof, setup.glint);
    expect(topModal()!.textContent).toContain('Case closed!');
    expect(game().save.levelStars['2']).toBeGreaterThan(0);
  });

  it('plays level 3: the rumor note is not proof', async () => {
    button('Play level 3')!.click();
    await talkThrough();
    const { proofs } = await import('../src/games/time-thief-mystery/case');
    const { HARLEM } = await import('../src/games/time-thief-mystery/content');
    const setup = game().setup;
    expect(setup.level).toBe(3);
    await talkToEveryone();
    expect(heard.some((t) => t.startsWith('Have you heard?'))).toBe(true);
    game().visit('rumor');
    await wait();
    expect(topModal()!.textContent).toContain('Nobody knows. It is not signed.');
    await closeTop();
    expect(await lensAt('rumor', setup.change)).toBe('Truth Lens: Matches');
    await callHuddle(setup.change, 'rumor', setup.glint);
    expect(heard.some((t) => t.includes('A rumor is not proof'))).toBe(true);
    const proof = proofs(HARLEM, setup.change, 3)[0];
    expect(await lensAt(proof, setup.change)).toBe('Truth Lens: Does not match');
    await callHuddle(setup.change, proof, setup.glint);
    const end = topModal()!;
    expect(end.textContent).toContain('Case closed!');
    expect(end.textContent).toContain('New detective rank: Time Detective!');
    expect(button('Play level', end)).toBeUndefined();
    expect(game().save.nest.length).toBeGreaterThanOrEqual(2);
  });

  it('goes back to the title, shows the rank and offers every level', async () => {
    button('Back to the title')!.click();
    await wait();
    expect($('.ttm-rank')?.textContent).toBe('Detective rank: Time Detective');
    button('Start a new game')!.click();
    await wait();
    const levels = [...document.querySelectorAll<HTMLButtonElement>('.ttm-levels button')];
    expect(levels.map((b) => b.disabled)).toEqual([false, false, false]);
    expect(levels[0].textContent).toContain('Solved with 2 of 3 stars');
    await closeTop();
    button('For grown-ups')!.click();
    await wait();
    button('How it is going', topModal()!)!.click();
    await wait();
    expect(topModal()!.textContent).toContain('Detective rank: Time Detective');
    expect(topModal()!.textContent).toContain('Helper jobs done:');
    await closeTop();
  });
});
