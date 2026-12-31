import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { legIK, SK, stance } from '../src/games/big-idea-brawl/body';
import { EINSTEIN_INTENTS, TESLA_CARDS, TESLA_DECK } from '../src/games/big-idea-brawl/cards';
import { autoTurn, canPlay, endTurn, newDuel, playCard, type DuelState } from '../src/games/big-idea-brawl/duel';
import { einsteinRig } from '../src/games/big-idea-brawl/legends/einstein';
import { teslaRig } from '../src/games/big-idea-brawl/legends/tesla';
import { idlePose, MOVES, moveLength, poseInMove, POSES } from '../src/games/big-idea-brawl/poses';
import { apply, mul, renderPose, rotate, solve, translate } from '../src/games/big-idea-brawl/rig';
import { BrawlMatch } from '../src/games/big-idea-brawl/stage';

describe('Big Idea Brawl puppet rig', () => {
  it('turns a child part about its pivot', () => {
    const rig = { parts: [{ id: 'a', pivot: [0, 0] as [number, number], z: 0, svg: '' }, { id: 'b', parent: 'a', pivot: [0, 10] as [number, number], z: 1, svg: '' }] };
    const m = solve(rig, { parts: { a: { a: 90 } } });
    // A point 10 below the root swings to the left when the root turns 90 degrees clockwise.
    const [x, y] = apply(m.get('b')!, 0, 10);
    expect(x).toBeCloseTo(-10);
    expect(y).toBeCloseTo(0);
    expect(apply(mul(translate(5, 0), rotate(0)), 1, 1)).toEqual([6, 1]);
  });

  it('puts the ankle where the leg solver was asked to', () => {
    const hip: [number, number] = [SK.hipFront[0], SK.hipFront[1] + 20];
    const target: [number, number] = [90, -24];
    const { thigh, shin } = legIK(hip, target);
    const t = (thigh * Math.PI) / 180;
    const s = ((thigh + shin) * Math.PI) / 180;
    const ax = hip[0] - Math.sin(t) * SK.thigh - Math.sin(s) * SK.shin;
    const ay = hip[1] + Math.cos(t) * SK.thigh + Math.cos(s) * SK.shin;
    expect(ax).toBeCloseTo(target[0], 0);
    expect(ay).toBeCloseTo(target[1], 0);
    // The knee bends forward, toward the opponent.
    expect(hip[0] - Math.sin(t) * SK.thigh).toBeGreaterThan(Math.min(hip[0], target[0]));
  });

  it('keeps both feet on the ground in the standing poses', () => {
    for (const name of ['ready', 'readyIn', 'windup', 'strike', 'cast', 'guard', 'hit', 'victory'] as const) {
      const mats = solve(teslaRig, POSES[name]);
      for (const foot of ['footB', 'footF']) {
        const part = teslaRig.parts.find((p) => p.id === foot)!;
        const [, y] = apply(mats.get(foot)!, part.pivot[0], part.pivot[1]);
        expect(Math.abs(y - -24), `${name} ${foot}`).toBeLessThan(1.5);
      }
    }
  });

  it('draws every part of both Legends in every pose with real numbers', () => {
    for (const rig of [teslaRig, einsteinRig]) {
      expect(rig.parts).toHaveLength(15);
      for (const pose of Object.values(POSES)) {
        const svg = renderPose(rig, pose, translate(400, 800));
        expect(svg).not.toContain('NaN');
        expect((svg.match(/data-part=/g) ?? []).length).toBe(15);
      }
    }
  });

  it('blends moves smoothly and ends where the move ends', () => {
    const start = idlePose(0);
    for (const m of Object.values(MOVES)) {
      const end = poseInMove(start, m, moveLength(m) + 0.01);
      const last = POSES[m[m.length - 1][0]];
      expect(end.parts.armUF.a).toBeCloseTo(last.parts.armUF.a ?? 0);
    }
    expect(stance({}).parts.thighF.a).toBeTypeOf('number');
  });
});

describe('Big Idea Brawl cards', () => {
  it('ties every card to a year, a fact and a source', () => {
    for (const c of Object.values(TESLA_CARDS)) {
      expect(c.year).toMatch(/^1[89]\d\d$/);
      expect(c.fact.length).toBeGreaterThan(40);
      expect(c.source).toMatch(/^https:\/\//);
    }
    for (const i of EINSTEIN_INTENTS) expect(i.fact.length).toBeGreaterThan(40);
    for (const id of TESLA_DECK) expect(TESLA_CARDS[id]).toBeDefined();
  });
});

function setHand(s: DuelState, ids: string[]): void {
  s.hand = ids.slice();
}

describe('Big Idea Brawl duel rules', () => {
  it('starts with 5 cards, 3 Spark and Einstein showing his first move', () => {
    const { state, events } = newDuel(3);
    expect(state.hand).toHaveLength(5);
    expect(state.spark).toBe(3);
    expect(events[0]).toMatchObject({ t: 'intent', intent: { id: 'packets' } });
  });

  it('plays Alternating Current as two hits and spends Spark', () => {
    const { state } = newDuel(1);
    setHand(state, ['ac']);
    const ev = playCard(state, 0);
    expect(ev.filter((e) => e.t === 'hit')).toHaveLength(2);
    expect(state.foe.hp).toBe(state.foe.maxHp - 6);
    expect(state.spark).toBe(2);
    expect(state.discard).toContain('ac');
  });

  it("won't play a card you can't afford", () => {
    const { state } = newDuel(1);
    setHand(state, ['coil']);
    state.spark = 1;
    expect(canPlay(state, 0)).toBe(false);
    expect(playCard(state, 0)).toEqual([]);
  });

  it('powers the Tesla Coil with Charge, then uses the Charge up', () => {
    const { state } = newDuel(1);
    setHand(state, ['motor', 'coil']);
    playCard(state, 0);
    expect(state.you.charge).toBe(1);
    expect(state.you.shield).toBe(5);
    playCard(state, 0);
    expect(state.foe.hp).toBe(state.foe.maxHp - 8);
    expect(state.you.charge).toBe(0);
  });

  it("doubles the next hit after World's Fair Lights", () => {
    const { state } = newDuel(1);
    setHand(state, ['lights', 'ac']);
    playCard(state, 0);
    playCard(state, 0);
    // Both halves of Alternating Current are one attack, doubled: 6 + 6.
    expect(state.foe.hp).toBe(state.foe.maxHp - 12);
    expect(state.you.double).toBe(false);
  });

  it('lets Shield soak up damage and fades at the start of your turn', () => {
    const { state } = newDuel(1);
    setHand(state, ['motor', 'motor']);
    playCard(state, 0);
    playCard(state, 0);
    endTurn(state); // Light Packets: 4 x 3 = 12 against 10 Shield
    expect(state.you.hp).toBe(state.you.maxHp - 2);
    expect(state.you.shield).toBe(0);
  });

  it('sends the radio boat in at the end of every turn', () => {
    const { state } = newDuel(1);
    setHand(state, ['boat']);
    playCard(state, 0);
    endTurn(state);
    expect(state.you.devices.map((d) => d.id)).toEqual(['boat']);
    expect(state.foe.hp).toBe(state.foe.maxHp - 3);
    state.hand = [];
    endTurn(state);
    expect(state.foe.hp).toBe(state.foe.maxHp - 6);
  });

  it('turns leftover Shield into damage with E = mc\u00b2 and slows with Time Dilation', () => {
    const { state } = newDuel(1);
    state.hand = [];
    endTurn(state); // packets
    state.hand = [];
    endTurn(state); // thought experiment: +10 Shield
    expect(state.foe.shield).toBe(10);
    const hpBefore = state.you.hp;
    state.hand = [];
    endTurn(state); // E = mc2: 8 + 10
    expect(state.you.hp).toBe(hpBefore - 18);
    state.hand = [];
    endTurn(state); // Time Dilation: 6 and 1 less Spark
    expect(state.spark).toBe(2);
  });

  it('shuffles the discard pile back in when the deck runs out', () => {
    const { state } = newDuel(5);
    let shuffled = false;
    for (let k = 0; k < 3 && !state.over; k++) shuffled = endTurn(state).some((e) => e.t === 'shuffle') || shuffled;
    expect(shuffled).toBe(true);
    expect(state.hand.length + state.deck.length + state.discard.length).toBe(TESLA_DECK.length);
  });

  it('is winnable but not a walkover for a simple player', () => {
    let wins = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const { state } = newDuel(seed);
      for (let g = 0; g < 60 && !state.over; g++) autoTurn(state);
      expect(state.over).not.toBeNull();
      if (state.over === 'you') wins++;
    }
    expect(wins / 200).toBeGreaterThan(0.6);
    expect(wins / 200).toBeLessThan(1);
  });
});

describe('Big Idea Brawl match screen', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 16) as unknown as number);
    vi.stubGlobal('cancelAnimationFrame', (id: number) => clearTimeout(id));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });

  it('builds the stage, deals a hand, plays a card and ends a turn', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 2 });
    await vi.advanceTimersByTimeAsync(1500);
    expect(host.querySelectorAll('[data-part]').length).toBe(30);
    const cards = host.querySelectorAll<HTMLButtonElement>('.bib-card');
    expect(cards).toHaveLength(5);
    expect(host.querySelector('.bib-intent')!.textContent).toContain('Light Packets');
    cards[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await vi.advanceTimersByTimeAsync(3000);
    expect(host.querySelector('.bib-spark b')!.textContent).not.toBe('3/3');
    (host.querySelector('.bib-end') as HTMLButtonElement).click();
    await vi.advanceTimersByTimeAsync(8000);
    expect(host.querySelector('.bib-intent')!.textContent).toContain('Thought Experiment');
    expect(host.querySelectorAll('.bib-card')).toHaveLength(5);
    expect(host.innerHTML).not.toContain('NaN');
    match.dispose();
  });

  it('plays a whole match to the end and offers a rematch', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 4 });
    await vi.advanceTimersByTimeAsync(1500);
    for (let turn = 0; turn < 40 && host.querySelector('.bib-over')!.hasAttribute('hidden'); turn++) {
      for (let k = 0; k < 5; k++) {
        const playable = [...host.querySelectorAll<HTMLButtonElement>('.bib-card:not(.cant)')];
        if (!playable.length) break;
        playable[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await vi.advanceTimersByTimeAsync(2500);
      }
      (host.querySelector('.bib-end') as HTMLButtonElement).click();
      await vi.advanceTimersByTimeAsync(9000);
    }
    const over = host.querySelector('.bib-over')!;
    expect(over.hasAttribute('hidden')).toBe(false);
    expect(over.textContent).toContain('What really happened');
    (over.querySelector('button') as HTMLButtonElement).click();
    await vi.advanceTimersByTimeAsync(1500);
    expect(over.hasAttribute('hidden')).toBe(true);
    expect(host.querySelectorAll('.bib-card')).toHaveLength(5);
    match.dispose();
  });

  it('opens with a title card; the quick match starts Tesla against Einstein', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 3, art: 'sorceress' });
    match.showIntro();
    const over = host.querySelector('.bib-over')!;
    expect(over.hasAttribute('hidden')).toBe(false);
    expect(over.textContent).toContain('Big Idea Brawl');
    const start = [...over.querySelectorAll('button')].find((b) => b.textContent!.includes('Quick match'))!;
    start.click();
    expect(over.hasAttribute('hidden')).toBe(true);
    await vi.advanceTimersByTimeAsync(1500);
    expect(host.querySelectorAll('.bib-card')).toHaveLength(5);
    expect(match.legends).toEqual({ you: 'tesla', foe: 'einstein' });
    match.dispose();
  });

  it('plays a whole Sorceress-art match: the winner ends on a victory frame', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 4, art: 'sorceress' });
    await vi.advanceTimersByTimeAsync(1500);
    for (let turn = 0; turn < 40 && host.querySelector('.bib-over')!.hasAttribute('hidden'); turn++) {
      for (let k = 0; k < 5; k++) {
        const playable = [...host.querySelectorAll<HTMLButtonElement>('.bib-card:not(.cant)')];
        if (!playable.length) break;
        playable[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await vi.advanceTimersByTimeAsync(2500);
      }
      (host.querySelector('.bib-end') as HTMLButtonElement).click();
      await vi.advanceTimersByTimeAsync(9000);
    }
    expect(host.querySelector('.bib-over')!.hasAttribute('hidden')).toBe(false);
    await vi.advanceTimersByTimeAsync(2000);
    const visible = [...host.querySelectorAll('image[data-frame]')]
      .filter((img) => Number(img.getAttribute('opacity')) > 0.5)
      .map((img) => img.getAttribute('data-frame')!);
    expect(visible.some((f) => f.includes('-victory-'))).toBe(true);
    expect(visible.some((f) => f.includes('-hit-'))).toBe(true);
    expect(host.innerHTML).not.toContain('NaN');
    match.dispose();
  });
});

describe('Sorceress sprite frames', () => {
  it('picks the two frames around a time and how far to fade', async () => {
    const { frameAt, idleTime } = await import('../src/games/big-idea-brawl/spriteFighter');
    const f = [{ file: 'a', t: 0 }, { file: 'b', t: 0.5 }, { file: 'c', t: 1 }];
    expect(frameAt(f, -1)).toEqual([0, 0, 0]);
    expect(frameAt(f, 0.25)).toEqual([0, 1, 0.5]);
    expect(frameAt(f, 0.75)).toEqual([1, 2, 0.5]);
    expect(frameAt(f, 2)).toEqual([2, 2, 0]);
    // idle runs forward, then back, then forward again
    expect(idleTime(f, 0.5)).toBeCloseTo(0.5);
    expect(idleTime(f, 1.5)).toBeCloseTo(0.5);
    expect(idleTime(f, 2.25)).toBeCloseTo(0.25);
  });

  it('every listed sprite file is in the game folder, and both sheets have idle, attack, hit and victory', async () => {
    const { EINSTEIN_SPRITES, TESLA_SPRITES } = await import('../src/games/big-idea-brawl/sorc/frames');
    const { spriteUrl } = await import('../src/games/big-idea-brawl/spriteFighter');
    for (const sheet of [TESLA_SPRITES, EINSTEIN_SPRITES]) {
      expect(sheet.clips.idle.length).toBeGreaterThan(2);
      expect(sheet.clips.attack.length).toBeGreaterThan(2);
      expect(sheet.clips.hit?.length).toBeGreaterThan(2);
      expect(sheet.clips.victory?.length).toBeGreaterThan(1);
      for (const clip of Object.values(sheet.clips)) {
        for (const fr of clip ?? []) expect(spriteUrl(fr.file), fr.file).not.toBe('');
      }
    }
  });

  it('a match with Sorceress art loads every frame', async () => {
    const { BrawlMatch } = await import('../src/games/big-idea-brawl/stage');
    const host = document.createElement('div');
    document.body.append(host);
    const m = new BrawlMatch(host, { seed: 7, art: 'sorceress' });
    expect(host.querySelectorAll('image[data-frame]').length).toBe(44);
    m.dispose();
  });
});
