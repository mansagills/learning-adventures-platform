// @vitest-environment jsdom
import { beforeAll, describe, expect, it } from 'vitest';
import { FILLS } from '../src/games/word-battler/fills';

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

/** The right choice button in a question: the word's meaning, synonym, antonym, example, or the word that fills the blank. */
function rightChoice(root: HTMLElement, WORD: Record<string, import('../src/games/word-battler/words').Word>): (b: HTMLButtonElement) => boolean {
  const w = WORD[(root.querySelector('.wb-area') as HTMLElement).dataset.word ?? ''];
  const msg = text(root);
  return (b) => {
    if (!w) return false;
    const t = b.textContent ?? '';
    if (/Fill the blank/.test(msg)) return t.endsWith(FILLS[w.id].answer);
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
      else if (/Pick a card/.test(msg)) await tryPress(host, (b) => b.classList.contains('wb-card'));
      else if (/mean\?|Block it|Counter it|Rest:|Fill the blank|Use it|Opposite:/.test(msg)) await tryPress(host, rightChoice(host, WORD));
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
      else if (/Pick a card/.test(msg)) await tryPress(host, (b) => b.classList.contains('wb-card'));
      else if (/mean\?|Block it|Counter it|Fill the blank|Use it|Opposite:/.test(msg)) {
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
    const { BattleScreen } = await import('../src/games/word-battler/battle');
    const { freshWords } = await import('../src/games/word-battler/progress');
    const host = document.createElement('div');
    document.body.append(host);
    // A child who has met no words yet: every card is Define (meanings come first).
    const s = new BattleScreen(host, { team: ['inkpip'], foe: 'mossnib', seed: 3, words: freshWords() });
    void s.run();
    await press(host, (b) => /Battle!/.test(b.textContent!), 'Battle!');
    await press(host, (b) => /Attack/.test(b.textContent!), 'Attack');
    await press(host, (b) => b.classList.contains('wb-card') && b.dataset.move === 'define', 'a Define card');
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

  it('each attack deals three cards (a word and a move each); the word just played never comes straight back, and many words come up', async () => {
    const { s, host, WORD } = await setup();
    void s.run();
    await press(host, (b) => /Battle!/.test(b.textContent!), 'Battle!');
    const played: string[] = [];
    const dealt = new Set<string>();
    let moves = 0;
    for (let turn = 0; turn < 6; turn++) {
      await press(host, (b) => /Attack/.test(b.textContent!), 'Attack');
      for (let i = 0; i < 400 && !host.querySelector('.wb-area .wb-hand'); i++) await new Promise((r) => setTimeout(r, 5));
      expect(text(host)).toMatch(/Pick a card/);
      const cards = [...host.querySelectorAll<HTMLButtonElement>('.wb-area .wb-hand button.wb-card')];
      expect(cards).toHaveLength(3);
      const names = cards.map((c) => c.getAttribute('aria-label')!);
      for (const n of names) dealt.add(n.replace(/^[^:]+: /, ''));
      moves = Math.max(moves, new Set(cards.map((c) => c.dataset.move)).size);
      if (played.length) for (const c of cards) if (c.dataset.move !== 'blank') expect(c.querySelector('.w')!.textContent).not.toBe(played[played.length - 1]);
      // play a card that shows its word (a Fill the blank card hides it)
      const pick = cards.find((c) => c.dataset.move !== 'blank') ?? cards[0];
      pick.click();
      await tick();
      for (let i = 0; i < 400 && !(host.querySelector('.wb-area') as HTMLElement).dataset.word; i++) await new Promise((r) => setTimeout(r, 5));
      played.push(WORD[(host.querySelector('.wb-area') as HTMLElement).dataset.word!].word);
      await press(host, rightChoice(host, WORD), 'the right answer');
      // through the hit and the foe's turn, back to the move menu
      for (let i = 0; i < 800 && !/What will/.test(text(host)); i++) {
        if (/needs a nap|wants to be friends|Bond word/.test(text(host))) break;
        if (/Block it|Counter it/.test(text(host))) await tryPress(host, rightChoice(host, WORD));
        else await tryPress(host, (b) => b.classList.contains('next'));
      }
      if (!/What will/.test(text(host))) break;
    }
    for (let i = 1; i < played.length; i++) expect(played[i]).not.toBe(played[i - 1]);
    // the look preview (no record of words met) shows different moves in one hand
    expect(moves).toBeGreaterThan(1);
    expect(dealt.size).toBeGreaterThanOrEqual(8);
    s.destroy();
  }, 30000);

  it('a Fill the blank card hides its word and asks for the word that fits the sentence', async () => {
    const { BattleScreen } = await import('../src/games/word-battler/battle');
    const { WORD } = await import('../src/games/word-battler/words');
    const host = document.createElement('div');
    document.body.append(host);
    let found = false;
    for (let seed = 1; seed < 40 && !found; seed++) {
      const s = new BattleScreen(host, { team: ['inkpip'], foe: 'mossnib', seed });
      void s.run();
      await press(host, (b) => /Battle!/.test(b.textContent!), 'Battle!');
      await press(host, (b) => /Attack/.test(b.textContent!), 'Attack');
      for (let i = 0; i < 400 && !host.querySelector('.wb-area .wb-hand'); i++) await new Promise((r) => setTimeout(r, 5));
      const blank = host.querySelector<HTMLButtonElement>('.wb-hand button[data-move="blank"]');
      if (blank) {
        found = true;
        expect(blank.querySelector('.w')!.textContent).toBe('? ? ?');
        blank.click();
        await tick();
        for (let i = 0; i < 400 && !host.querySelector('.wb-sentence'); i++) await new Promise((r) => setTimeout(r, 5));
        const id = (host.querySelector('.wb-area') as HTMLElement).dataset.word!;
        expect(host.querySelector('.wb-sentence')!.textContent).toBe(FILLS[id].sentence);
        expect(host.querySelector('.wb-area .wb-word')).toBeNull();
        expect(text(host)).toMatch(/Fill the blank/);
        await press(host, rightChoice(host, WORD), 'the word that fits');
        expect(host.querySelector('.wb-note.good')!.textContent).toContain(WORD[id].meaning);
      }
      s.destroy();
    }
    expect(found).toBe(true);
  }, 30000);
});
