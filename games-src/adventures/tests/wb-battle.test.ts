// @vitest-environment jsdom
import { beforeAll, describe, expect, it } from 'vitest';

/**
 * Plays the test battle on the real battle screen in a pretend browser: the
 * canvas is a stand-in (jsdom has no drawing), and the timers run as fast as
 * they can. Each test clicks through a whole battle.
 */

beforeAll(() => {
  const ctx = new Proxy(
    {},
    {
      get: (_t, k) => (k === 'createImageData' ? (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => {}),
      set: () => true,
    },
  );
  HTMLCanvasElement.prototype.getContext = (() => ctx) as never;
  HTMLCanvasElement.prototype.toDataURL = () => 'data:,';
  window.matchMedia = (() => ({ matches: true })) as never; // reduced motion: short waits
  window.requestAnimationFrame = ((cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 16)) as never;
  window.cancelAnimationFrame = ((id: number) => clearTimeout(id)) as never;
});

const tick = () => new Promise((r) => setTimeout(r, 0));

/** Wait until a button matching the test shows (and is enabled), then click it. */
async function press(root: HTMLElement, test: (b: HTMLButtonElement) => boolean, what: string): Promise<HTMLButtonElement> {
  for (let i = 0; i < 400; i++) {
    const b = [...root.querySelectorAll<HTMLButtonElement>('.wb-area button.wb-btn')].find((x) => !x.disabled && test(x));
    if (b) {
      b.click();
      await tick();
      return b;
    }
    await new Promise((r) => setTimeout(r, 5));
  }
  throw new Error(`no button: ${what}. Message: ${root.querySelector('.wb-msg')?.textContent}`);
}

/** Click a matching enabled button if one shows now; false if none. */
async function tryPress(root: HTMLElement, test: (b: HTMLButtonElement) => boolean): Promise<boolean> {
  const b = [...root.querySelectorAll<HTMLButtonElement>('.wb-area button.wb-btn')].find((x) => !x.disabled && test(x));
  if (!b) {
    await new Promise((r) => setTimeout(r, 5));
    return false;
  }
  b.click();
  await tick();
  return true;
}

const text = (root: HTMLElement) => root.querySelector('.wb-msg')?.textContent ?? '';

async function setup() {
  const { BattleScreen } = await import('../src/games/word-battler/battle');
  const { WORD } = await import('../src/games/word-battler/words');
  const host = document.createElement('div');
  document.body.append(host);
  const s = new BattleScreen(host, { team: ['inkpip', 'nookbun'], foe: 'mossnib', seed: 3 });
  return { s, host, WORD };
}

/** The right choice button in a question: its text is the word's meaning, synonym, antonym or example. */
function rightChoice(root: HTMLElement, WORD: Record<string, import('../src/games/word-battler/words').Word>): (b: HTMLButtonElement) => boolean {
  const word = root.querySelector('.wb-area .wb-word .w')?.textContent ?? '';
  const w = Object.values(WORD).find((x) => x.word === word)!;
  const msg = text(root);
  return (b) => {
    const t = b.textContent ?? '';
    if (/opposite/.test(msg)) return t.endsWith(w.antonyms[0]);
    if (/almost the same/.test(msg)) return t.endsWith(w.synonyms[0]);
    if (/sentence/.test(msg)) return t.endsWith(w.example);
    return t.endsWith(w.meaning);
  };
}

describe('Word Battler: the battle screen', () => {
  it('a child who answers well wins, then befriends Mossnib with its three bond words', async () => {
    const { s, host, WORD } = await setup();
    const done = s.run();
    await press(host, (b) => /Battle!/.test(b.textContent!), 'Battle!');
    let guard = 0;
    let result: string | null = null;
    void done.then((r) => (result = r));
    while (!result && guard++ < 80000) {
      const msg = text(host);
      if (await tryPress(host, (b) => b.classList.contains('next'))) continue;
      if (/What will/.test(msg)) await tryPress(host, (b) => /Attack/.test(b.textContent!));
      else if (/Which word/.test(msg)) await tryPress(host, (b) => b.classList.contains('wb-card'));
      else if (/mean\?|Block it|Counter it|Rest:/.test(msg)) await tryPress(host, rightChoice(host, WORD));
    }
    expect(await done).toBe('befriended');
    expect(text(host)).toMatch(/Mossnib.*joined your team/);
    expect(s.learner.review).toEqual([]);
    s.destroy();
  }, 20000);

  it('wrong answers fizzle and go in the review list; a team that keeps missing naps and loses gently', async () => {
    const { s, host, WORD } = await setup();
    const done = s.run();
    await press(host, (b) => /Battle!/.test(b.textContent!), 'Battle!');
    let result: string | null = null;
    void done.then((r) => (result = r));
    let guard = 0;
    let fizzled = false;
    while (!result && guard++ < 8000) {
      const msg = text(host);
      if (/fizzled/.test(msg)) fizzled = true;
      if (await tryPress(host, (b) => b.classList.contains('next'))) continue;
      if (/What will/.test(msg)) await tryPress(host, (b) => /Attack/.test(b.textContent!));
      else if (/Which word/.test(msg)) await tryPress(host, (b) => b.classList.contains('wb-card'));
      else if (/mean\?|Block it|Counter it/.test(msg)) {
        const right = rightChoice(host, WORD);
        await tryPress(host, (b) => !right(b) && !b.classList.contains('quill'));
      }
    }
    expect(await done).toBe('lost');
    expect(fizzled).toBe(true);
    expect(s.learner.review.length).toBeGreaterThan(0);
    expect(text(host)).toMatch(/needs a nap/);
    expect(host.querySelectorAll('.wb-area .wb-card').length).toBeGreaterThan(0);
    s.destroy();
  }, 30000);

  it('Ask Quill shows the example, then crosses out a wrong answer, then outlines the right one', async () => {
    const { s, host } = await setup();
    void s.run();
    await press(host, (b) => /Battle!/.test(b.textContent!), 'Battle!');
    await press(host, (b) => /Attack/.test(b.textContent!), 'Attack');
    await press(host, (b) => b.classList.contains('wb-card'), 'a word card');
    // The default level is 1, so the example sentence is already showing.
    expect(host.querySelector('.wb-sentence')).not.toBeNull();
    const quill = [...host.querySelectorAll<HTMLButtonElement>('.wb-btn.quill')][0];
    quill.click();
    expect(host.querySelectorAll('.wb-btn.crossed')).toHaveLength(1);
    quill.click();
    expect(host.querySelectorAll('.wb-btn.outlined')).toHaveLength(1);
    expect(quill.disabled).toBe(true);
    s.destroy();
  });

  it('a word that was just used rests: its card cannot be picked again until the others have had a turn', async () => {
    const { s, host, WORD } = await setup();
    void s.run();
    await press(host, (b) => /Battle!/.test(b.textContent!), 'Battle!');
    const usedOrder: string[] = [];
    for (let turn = 0; turn < 5; turn++) {
      await press(host, (b) => /Attack/.test(b.textContent!), 'Attack');
      for (let i = 0; i < 400 && !host.querySelector('.wb-area .wb-card'); i++) await new Promise((r) => setTimeout(r, 5));
      const cards = [...host.querySelectorAll<HTMLButtonElement>('.wb-area button.wb-card')];
      const resting = cards.filter((c) => c.disabled).map((c) => c.querySelector('.w')!.textContent!);
      // every word used since the last full round is resting, and nothing else
      const sinceRound = turn < 4 ? usedOrder : usedOrder.slice(-1);
      expect(resting.sort()).toEqual([...sinceRound].sort());
      if (turn > 0) expect(text(host)).toMatch(/rest until the other words/);
      const pick = cards.find((c) => !c.disabled)!;
      usedOrder.push(pick.querySelector('.w')!.textContent!);
      pick.click();
      await tick();
      await press(host, rightChoice(host, WORD), 'the right meaning');
      // through the hit and the foe's turn, back to the move menu
      for (let i = 0; i < 800 && !/What will/.test(text(host)); i++) {
        if (/Block it|Counter it/.test(text(host))) await tryPress(host, rightChoice(host, WORD));
        else await tryPress(host, (b) => b.classList.contains('next'));
      }
    }
    expect(new Set(usedOrder.slice(0, 4)).size).toBe(4);
    expect(usedOrder[4]).not.toBe(usedOrder[3]);
    s.destroy();
  }, 30000);
});
