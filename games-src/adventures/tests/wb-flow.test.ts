import { beforeAll, describe, expect, it, vi } from 'vitest';
import { updateSettings } from '../src/kit/systems/settings';

/**
 * Word Battler's game screen without WebGL: the walking world is swapped for a
 * stand-in, so the story, the egg, the Word Book, saving and the grown-ups page
 * can be played through in jsdom.
 */
vi.mock('../src/games/word-battler/world', () => {
  class FakeWorld {
    stage = { canvas: document.createElement('canvas') };
    targets: Array<{ id: string; x: number; y: number; label: string }> = [];
    people = new Map();
    player = { x: 6, y: 11, setLook: () => undefined };
    onArrive: unknown = null;
    establishing = false;
    reducedMotion = false;
    grassSteps = 0;
    buddy: unknown = null;
    rook: 'gate' | 'end' | 'lake' | 'summit' = 'gate';
    gates = { page: false, arch: false };
    thesaurex: unknown = null;
    constructor() {
      (globalThis as unknown as { __fakeWorld: unknown }).__fakeWorld = this;
    }
    get region() {
      return 'camp';
    }
    get inGrass() {
      return null;
    }
    get rookSpot() {
      return this.rook;
    }
    build() {
      for (const id of ['amara', 'ravi', 'mei', 'joaquin', 'sela', 'rook', 'book', 'thesaurex']) this.targets.push({ id, x: 5, y: 10, label: `Talk to ${id}` });
    }
    setRook(at: 'gate' | 'end' | 'lake' | 'summit') {
      this.rook = at;
    }
    setGates(open: { page: boolean; arch: boolean }) {
      this.gates = { ...open };
    }
    setThesaurex(plan: unknown) {
      this.thesaurex = plan;
    }
    setBuddy(b: unknown) {
      this.buddy = b;
    }
    place(x: number, y: number) {
      this.player.x = x;
      this.player.y = y;
    }
    setNight() {}
    setMarkers() {}
    walkTo() {}
    stopWalking() {}
    nearest() {
      return null;
    }
    update() {}
    follow() {}
    tileAt() {
      return null;
    }
    screenOf() {
      return { x: 0, y: 0, visible: true };
    }
    resize() {}
    render() {}
  }
  return { InkWorld: FakeWorld, inkGrid: () => null };
});

const fake = new Proxy({} as Record<string, unknown>, {
  get: (t, k) => (k in t ? t[k as string] : k === 'getImageData' || k === 'createImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : k === 'measureText' ? () => ({ width: 10 }) : () => undefined),
  set: (t, k, v) => ((t[k as string] = v), true),
});

const wait = (ms = 20) => new Promise((r) => setTimeout(r, ms));
const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T>(sel);
const button = (text: string) => [...document.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent?.trim() === text && !b.disabled);

/** Click through the talk box, picking `pick` (or the first choice) when asked. */
async function talkThrough(pick: string[] = [], max = 80): Promise<void> {
  for (let i = 0; i < max; i++) {
    await wait(10);
    const box = $('.dialogue');
    if (!box) {
      await wait(30);
      if (!$('.dialogue')) return;
      continue;
    }
    const choices = [...box.querySelectorAll<HTMLButtonElement>('.choices button')];
    if (choices.length) {
      const want = choices.find((b) => pick.some((p) => b.textContent?.includes(p))) ?? choices[0];
      want.click();
    } else (box.querySelector('.text') as HTMLElement).click();
  }
}

type Hook = {
  state: () => Record<string, unknown> & { owned: string[]; team: string[]; hatched: boolean; nickname: string; ink: string; beaten: string[] };
  book: (tab: string) => void;
  befriend: (...ids: string[]) => void;
  beat: (...ids: string[]) => void;
};
const hook = () => (window as unknown as { __wb: Hook }).__wb;


/** Answer every battle question right until the Continue button shows. */
async function winBattle(): Promise<HTMLElement> {
  const { WORD } = await import('../src/games/word-battler/words');
  const layer = $('.wbg-layer') as HTMLElement;
  const msg = () => layer.querySelector('.wb-msg')?.textContent ?? '';
  const tryPress = async (test: (b: HTMLButtonElement) => boolean) => {
    const b = [...layer.querySelectorAll<HTMLButtonElement>('.wb-area button.wb-btn')].find((x) => !x.disabled && test(x));
    if (b) b.click();
    await new Promise((r) => setTimeout(r, b ? 0 : 5));
    return !!b;
  };
  const { FILLS } = await import('../src/games/word-battler/fills');
  const right = (b: HTMLButtonElement) => {
    const w = WORD[(layer.querySelector('.wb-area') as HTMLElement | null)?.dataset.word ?? ''];
    if (!w) return false;
    const t = b.textContent ?? '';
    const m = msg();
    if (/Fill the blank/.test(m)) return t.endsWith(FILLS[w.id].answer);
    if (/opposite/.test(m)) return t.endsWith(w.antonyms[0]);
    if (/almost the same/.test(m)) return t.endsWith(w.synonyms[0]);
    if (/sentence/.test(m)) return t.endsWith(w.example);
    return t.endsWith(w.meaning);
  };
  for (let guard = 0; guard < 80000 && !layer.querySelector('[data-continue]'); guard++) {
    if (await tryPress((b) => b.classList.contains('next') && !b.dataset.continue)) continue;
    const m = msg();
    if (/Battle!/.test(layer.textContent ?? '') && (await tryPress((b) => /Battle!/.test(b.textContent!)))) continue;
    if (/What will/.test(m)) await tryPress((b) => /Attack/.test(b.textContent!));
    else if (/Pick a card/.test(m)) await tryPress((b) => b.classList.contains('wb-card'));
    else if (/mean\?|Block it|Counter it|Rest:|Fill the blank|Use it|Opposite:/.test(m)) await tryPress(right);
  }
  expect(layer.querySelector('[data-continue]')).toBeTruthy();
  return layer;
}

describe('Word Battler: playing the game (no WebGL)', () => {
  beforeAll(async () => {
    HTMLCanvasElement.prototype.getContext = (() => fake) as never;
    window.matchMedia = ((q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} })) as never;
    HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,';
    window.requestAnimationFrame = ((cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 16)) as never;
    updateSettings({ textSpeed: 'instant', reducedMotion: true, muted: true, readAloud: 'off' });
    localStorage.clear();
    const host = document.createElement('div');
    document.body.append(host);
    const { Game } = await import('../src/games/word-battler/game');
    new Game(host).start();
  });

  it('starts on the title screen', () => {
    expect(button('Start a new game')).toBeTruthy();
  });

  it('a new game hatches Inkpip with the ink and name you pick', async () => {
    button('Start a new game')!.click();
    await wait();
    button("I'm ready!")!.click();
    await talkThrough(['Berry']);
    // the egg
    for (let i = 0; i < 100 && !button('Continue'); i++) await wait(20);
    expect($('.wbg-hatch')).toBeTruthy();
    button('Continue')!.click();
    await talkThrough(['Splotch']);
    const s = hook().state();
    expect(s.hatched).toBe(true);
    expect(s.owned).toEqual(['inkpip']);
    expect(s.team).toEqual(['inkpip']);
    expect(s.nickname).toBe('Splotch');
    expect(s.ink).toBe('berry');
    expect(s.mode).toBe('world');
    expect(localStorage.getItem('wordBattler.save')).toContain('Splotch');
  });

  it('the Word Book shows creatures, words, practice and story pages', async () => {
    hook().befriend('mossnib', 'puddlehop', 'commawren');
    hook().book('team');
    await wait();
    expect($('.wbg-book')).toBeTruthy();
    expect(document.querySelectorAll('.wbg-team-slot')).toHaveLength(3);
    expect($('[data-creature="mossnib"].owned')).toBeTruthy();
    expect($('[data-creature="hushfox"].unknown')).toBeTruthy();
    // make Mossnib the leader
    const lead = [...document.querySelectorAll<HTMLButtonElement>('.wbg-team-slot button')].find((b) => b.getAttribute('aria-label') === 'Make Mossnib the leader')!;
    lead.click();
    await wait();
    expect(hook().state().team[0]).toBe('mossnib');
    ($('[data-tab="words"]') as HTMLButtonElement).click();
    // the words met so far, then Commawren's eight: its four words and the four it grows into
    const met = (hook().state() as unknown as { seen: string[] }).seen.length;
    expect(document.querySelectorAll('.wbg-wordrow')).toHaveLength(met + 8);
    expect($('.wbg-wordrow.locked[data-word="hesitate"]')).toBeTruthy();
    expect($('.wbg-book-body')!.textContent).toContain('Commawren grows');
    ($('[data-tab="story"]') as HTMLButtonElement).click();
    expect(document.querySelectorAll('.wbg-page.missing')).toHaveLength(4);
    ($('[data-tab="practice"]') as HTMLButtonElement).click();
    expect($('.wbg-book-body')!.textContent).toContain('Nothing to practice');
    ($('.wbg-book header button') as HTMLButtonElement).click();
    await wait();
    expect($('.wbg-book')).toBeNull();
  });

  it('the save file and grown-ups page open', async () => {
    ([...document.querySelectorAll<HTMLButtonElement>('.hud button')].find((b) => b.textContent?.includes('Save')) as HTMLButtonElement).click();
    await wait();
    expect($('.wbg-savefile')).toBeTruthy();
    button('Close')!.click();
    await wait();
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'g', bubbles: true }));
    await wait();
    button('How it is going')!.click();
    await wait();
    const page = document.body.textContent ?? '';
    expect(page).toContain('Creatures befriended: 4');
  });
  it('talking to Ravi starts a trainer battle over the world', async () => {
    const w = (globalThis as unknown as { __fakeWorld: { targets: Array<{ id: string }>; onArrive: (t: unknown) => void } }).__fakeWorld;
    w.onArrive(w.targets.find((t) => t.id === 'ravi'));
    await talkThrough(['Battle!'], 20);
    for (let i = 0; i < 50 && !$('.wbg-layer .wb'); i++) await wait(20);
    expect($('.wbg-layer .wb')).toBeTruthy();
    expect(hook().state().battle).toBe(true);
    expect(($('.hud') as HTMLElement).hidden).toBe(true);
    expect(document.body.textContent).toContain('Ravi');

    const layer = await winBattle();
    (layer.querySelector('[data-continue]') as HTMLButtonElement).click();
    // The win and Ravi's Story Book page are saved together, before Ravi talks,
    // so closing the game mid-talk can't lose the page.
    // Read the browser save the moment the win is recorded (Ravi's thank-you is on screen).
    const read = () => JSON.parse(localStorage.getItem('wordBattler.save') ?? '{}') as { beaten?: string[]; pages?: number[] };
    for (let i = 0; i < 300 && !hook().state().beaten.includes('ravi'); i++) {
      await wait(10);
      const text = $('.dialogue .text') as HTMLElement | null;
      if (text && !hook().state().beaten.includes('ravi')) text.click();
    }
    const stored = read();
    expect(stored.beaten).toEqual(['ravi']);
    expect(stored.pages).toEqual([1]);
    await talkThrough([], 40);
    const s = hook().state();
    expect(s.battle).toBe(false);
    expect(s.beaten).toEqual(['ravi']);
    expect(s.pages).toEqual([1]);
    expect(s.battles).toBe(1);
    expect(s.mode).toBe('world');
    expect(($('.hud') as HTMLElement).hidden).toBe(false);
    expect($('.wbg-layer')).toBeNull();
  }, 30000);

  it('a wild creature in the grass can be won and befriended', async () => {
    const before = hook().state().owned.length;
    (window as unknown as { __wb: { encounter: (r: string) => void } }).__wb.encounter('woods');
    for (let i = 0; i < 50 && !$('.wbg-layer .wb'); i++) await wait(20);
    const layer = await winBattle();
    expect(layer.textContent).toMatch(/joined your team/);
    (layer.querySelector('[data-continue]') as HTMLButtonElement).click();
    await talkThrough([], 20);
    const s = hook().state();
    expect(s.owned.length).toBe(before + 1);
    expect(s.met).toContain(s.owned[s.owned.length - 1]);
    expect(s.mode).toBe('world');
  }, 30000);

  it('half 2: Rook moves on, the blank page folds away, and four pages open the arch for the festival', async () => {
    const w = (globalThis as unknown as { __fakeWorld: { rook: string; gates: { page: boolean; arch: boolean }; thesaurex: unknown } }).__fakeWorld;
    expect(w.gates).toEqual({ page: false, arch: false });
    expect(w.thesaurex).toBeTruthy();
    hook().beat('rook-gate', 'mei');
    expect(w.rook).toBe('end');
    hook().beat('rook-end');
    expect(w.rook).toBe('lake');
    expect(w.gates.page).toBe(true);
    hook().beat('joaquin', 'rook-lake');
    expect(w.rook).toBe('summit');
    expect(w.gates.arch).toBe(false);
    hook().beat('sela');
    expect(hook().state().pages).toEqual([1, 2, 3, 4]);
    expect(w.gates.arch).toBe(true);
  });

  it('a wild creature at the lake can be met', async () => {
    (window as unknown as { __wb: { encounter: (r: string) => void } }).__wb.encounter('lake');
    for (let i = 0; i < 50 && !$('.wbg-layer .wb'); i++) await wait(20);
    expect($('.wbg-layer canvas')?.getAttribute('aria-label')).toContain('Inkwell Lake');
    const layer = await winBattle();
    (layer.querySelector('[data-continue]') as HTMLButtonElement).click();
    await talkThrough([], 20);
    expect(hook().state().mode).toBe('world');
  }, 30000);

  it('the finale: Thesaurex sleeps until Rook is beaten on the summit, then teaches five bond words and joins', async () => {
    const w = (globalThis as unknown as { __fakeWorld: { targets: Array<{ id: string }>; onArrive: (t: unknown) => void; thesaurex: unknown } }).__fakeWorld;
    w.onArrive(w.targets.find((t) => t.id === 'thesaurex'));
    await talkThrough([], 20);
    expect($('.wbg-layer')).toBeNull();
    expect(hook().state().owned).not.toContain('thesaurex');
    hook().beat('rook-summit');
    w.onArrive(w.targets.find((t) => t.id === 'thesaurex'));
    await talkThrough(['Battle!'], 30);
    for (let i = 0; i < 50 && !$('.wbg-layer .wb'); i++) await wait(20);
    expect($('.wbg-layer canvas')?.getAttribute('aria-label')).toContain('Lexicon Summit');
    let sawFive = false;
    const watch = new MutationObserver(() => {
      if (/five bond words/.test($('.wbg-layer')?.textContent ?? '')) sawFive = true;
    });
    watch.observe(document.body, { subtree: true, childList: true, characterData: true });
    const layer = await winBattle();
    watch.disconnect();
    expect(sawFive).toBe(true);
    expect(layer.textContent).toMatch(/Thesaurex.*joined your team/);
    (layer.querySelector('[data-continue]') as HTMLButtonElement).click();
    await talkThrough([], 40);
    const s = hook().state();
    expect(s.owned).toContain('thesaurex');
    expect(w.thesaurex).toBeNull();
    expect(s.mode).toBe('world');
  }, 60000);
});
