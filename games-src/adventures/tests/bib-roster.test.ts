import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CardDef, LegendId } from '../src/games/big-idea-brawl/cards';
import { endTurn, newDuel, playCard, winRate, type DuelState } from '../src/games/big-idea-brawl/duel';
import { foe } from '../src/games/big-idea-brawl/foes';
import { ALL_CARDS, LEGENDS, legend, SOURCES } from '../src/games/big-idea-brawl/roster';
import { spriteUrl } from '../src/games/big-idea-brawl/spriteFighter';
import { BrawlMatch, PLATE_BOTTOM_Y } from '../src/games/big-idea-brawl/stage';

const IDS = LEGENDS.map((l) => l.id);
const CHECKED = new Set<string>(Object.values(SOURCES).map((s) => s.url));
const YEAR = /^(1[789]\d\d|20\d\d)( to (1[789]\d\d|20\d\d))?$/;

function opponentOf(id: LegendId): LegendId {
  return id === 'tesla' ? 'einstein' : 'tesla';
}

describe('Big Idea Brawl roster', () => {
  it('has six Legends, each with 10 different cards, a 12-card deck of their own cards and their moves', () => {
    expect(IDS).toEqual(['tesla', 'einstein', 'woods', 'johnson', 'curie', 'banneker']);
    for (const l of LEGENDS) {
      const cards = Object.values(l.cards);
      expect(cards.length, l.id).toBeGreaterThanOrEqual(10);
      expect(cards.length, l.id).toBeLessThanOrEqual(14);
      expect(l.deck, l.id).toHaveLength(12);
      for (const id of l.deck) expect(l.cards[id], `${l.id} deck ${id}`).toBeDefined();
      // Every card is in the starting deck at least once.
      for (const c of cards) expect(l.deck, `${l.id} ${c.id}`).toContain(c.id);
      expect(l.intents.length).toBeGreaterThanOrEqual(4);
      for (const c of cards) expect(c.legend).toBe(l.id);
    }
    expect(Object.keys(ALL_CARDS)).toHaveLength(LEGENDS.reduce((n, l) => n + Object.keys(l.cards).length, 0));
  });

  it('ties every card and every move to a year, a fact and a checked source', () => {
    for (const c of Object.values(ALL_CARDS)) {
      expect(c.year, c.id).toMatch(YEAR);
      expect(c.fact.length, c.id).toBeGreaterThan(40);
      expect(c.text.length, c.id).toBeGreaterThan(8);
      expect(CHECKED.has(c.source), `${c.id} source ${c.source}`).toBe(true);
      expect(c.fact, c.id).not.toMatch(/\u2014/);
    }
    for (const l of LEGENDS) {
      for (const i of l.intents) {
        expect(i.year, `${l.id} ${i.id}`).toMatch(YEAR);
        expect(i.fact.length).toBeGreaterThan(40);
        expect(CHECKED.has(i.source), `${l.id} ${i.id}`).toBe(true);
      }
      for (const s of l.notebook.sources) expect(SOURCES[s], `${l.id} ${s}`).toBeDefined();
      // Every page a Legend's cards use is listed in their Notebook.
      const used = new Set([...Object.values(l.cards).map((c) => c.source), ...l.intents.map((i) => i.source)]);
      const listed = new Set<string>(l.notebook.sources.map((s) => SOURCES[s].url));
      for (const u of used) expect(listed.has(u), `${l.id} notebook lists ${u}`).toBe(true);
      expect(l.notebook.life.length).toBeGreaterThanOrEqual(3);
      expect(l.notebook.hard.length).toBeGreaterThan(60);
      for (const p of [...l.notebook.life, l.notebook.hard]) expect(p).not.toMatch(/\u2014/);
    }
  });

  it('every sprite sheet has idle, attack and hit frames that are all in the game folder', () => {
    for (const l of LEGENDS) {
      const sh = l.sprites;
      expect(sh.clips.idle.length).toBeGreaterThan(2);
      expect(sh.clips.attack.length).toBeGreaterThan(2);
      expect(sh.clips.hit?.length ?? 0).toBeGreaterThan(2);
      expect([1, -1]).toContain(sh.faces);
      for (const clip of Object.values(sh.clips)) for (const f of clip ?? []) expect(spriteUrl(f.file), f.file).not.toBe('');
    }
  });
});

/** A match set up so a card's numbers can be checked: 3 Spark, a known hand, a full deck. */
function setup(c: CardDef): DuelState {
  const { state } = newDuel(11, { you: c.legend, foe: opponentOf(c.legend) });
  state.hand = [c.id];
  state.deck = Array(10).fill(legend(c.legend).deck[0]);
  state.discard = [];
  state.spark = 3;
  state.you.hp = state.you.maxHp - 10;
  state.you.charge = 2;
  state.you.shield = 4;
  state.you.devices = [{ id: 'test', name: 'Test' }];
  state.foe.glow = 3;
  state.foe.shield = 0;
  state.foe.dodge = 0;
  return state;
}

describe('Big Idea Brawl: every card does what it says', () => {
  for (const c of Object.values(ALL_CARDS)) {
    it(`${legend(c.legend).short}: ${c.name}`, () => {
      const s = setup(c);
      const before = structuredClone({ you: s.you, foe: s.foe, spark: s.spark, hand: s.hand.length });
      const ev = playCard(s, 0);
      expect(ev[0]).toMatchObject({ t: 'play', card: c.id });
      let damage = 0;
      let shield = 0;
      let charge = 0;
      let draw = 0;
      let heal = 0;
      let glow = 0;
      let weak = 0;
      let dodge = 0;
      let spark = 0;
      const devices: string[] = [];
      let spent = false;
      for (const e of c.effects) {
        switch (e.kind) {
          case 'damage': {
            let n = e.amount + (e.perCharge ?? 0) * before.you.charge + (e.perDevice ?? 0) * before.you.devices.length + (e.perGlow ?? 0) * before.foe.glow;
            if (e.plusShield) n += before.you.shield;
            damage += n * (e.times ?? 1);
            if (e.spendCharge) spent = true;
            break;
          }
          case 'shield':
            shield += e.amount;
            break;
          case 'charge':
            charge += e.amount;
            break;
          case 'draw':
            draw += e.amount;
            break;
          case 'heal':
            heal += e.amount;
            break;
          case 'glow':
            glow += e.amount;
            break;
          case 'weaken':
            weak += e.amount;
            break;
          case 'dodge':
            dodge += 1;
            break;
          case 'spark':
            spark += e.amount;
            break;
          case 'device':
            devices.push(e.device.id);
            break;
          case 'double':
            break;
        }
      }
      expect(c.text.length).toBeGreaterThan(5);
      expect(s.foe.hp, 'damage').toBe(before.foe.hp - damage);
      if (damage > 0) expect(ev.some((e) => e.t === 'hit')).toBe(true);
      expect(s.you.shield, 'shield').toBe(before.you.shield + shield);
      expect(s.you.charge, 'charge').toBe(spent ? charge : before.you.charge + charge);
      expect(s.hand.length, 'draw').toBe(before.hand - 1 + draw);
      expect(s.you.hp, 'heal').toBe(Math.min(before.you.maxHp, before.you.hp + heal));
      expect(s.foe.glow, 'glow').toBe(before.foe.glow + glow);
      expect(s.foe.weak, 'weaken').toBe(before.foe.weak + weak);
      expect(s.you.dodge, 'dodge').toBe(before.you.dodge + dodge);
      expect(s.spark, 'spark').toBe(before.spark - c.cost + spark);
      expect(s.you.devices.map((d) => d.id).slice(1), 'devices').toEqual(devices);
      expect(s.you.double, 'double').toBe(c.effects.some((e) => e.kind === 'double') && damage === 0);
      if (devices.length) expect(s.inPlay).toContain(c.id);
      else expect(s.discard).toContain(c.id);
      expect(ev[ev.length - 1].t).toBe('status');
    });
  }

  it('a double card doubles each hit of the next attack, then wears off', () => {
    const { state } = newDuel(2, { you: 'johnson', foe: 'curie' });
    state.hand = ['kj-ready', 'kj-flight', 'kj-flight'];
    state.spark = 3;
    const hp = state.foe.hp;
    playCard(state, 0);
    playCard(state, 0);
    expect(state.foe.hp).toBe(hp - 12);
    playCard(state, 0);
    expect(state.foe.hp).toBe(hp - 18);
  });
});

describe('Big Idea Brawl: statuses and Big Ideas', () => {
  it('Glow hurts at the start of the opponent’s turn, goes around Shield, then fades by 1', () => {
    const { state } = newDuel(3, { you: 'curie', foe: 'banneker' });
    state.hand = [];
    state.foe.glow = 4;
    state.foe.shield = 20;
    const hp = state.foe.hp;
    const ev = endTurn(state);
    expect(ev.some((e) => e.t === 'hit' && e.source === 'glow' && e.target === 'foe' && e.blocked === 0)).toBe(true);
    expect(state.foe.hp).toBe(hp - 4);
    expect(state.foe.glow).toBe(3);
  });

  it('Big Ideas act at the end of their owner’s turn: damage, Shield, Charge and Glow', () => {
    const { state } = newDuel(3, { you: 'woods', foe: 'banneker' });
    state.hand = [];
    state.you.devices = [
      { id: 'overhead', name: 'Power Line', damage: 3 },
      { id: 'furnace', name: 'Furnace', shield: 3, charge: 1 },
      { id: 'notebook', name: 'Notebook', glow: 1 },
    ];
    const hp = state.foe.hp;
    const ev = endTurn(state);
    expect(ev.filter((e) => e.t === 'deviceAct')).toHaveLength(3);
    expect(ev.some((e) => e.t === 'hit' && e.source === 'overhead')).toBe(true);
    // Banneker's first move hits the furnace's Shield.
    expect(ev.some((e) => e.t === 'shield' && e.who === 'you' && e.source === 'furnace')).toBe(true);
    expect(state.you.charge).toBe(1);
    expect(state.foe.hp).toBeLessThanOrEqual(hp - 3);
  });

  it('a dodge makes the next hit miss, and the opponent’s dodge move works the same way', () => {
    const { state } = newDuel(4, { you: 'banneker', foe: 'tesla' });
    state.hand = ['bann-eclipse'];
    state.spark = 3;
    playCard(state, 0);
    const hp = state.you.hp;
    const ev = endTurn(state); // Tesla: Alternating Current, 4 twice
    expect(ev.filter((e) => e.t === 'miss' && e.target === 'you')).toHaveLength(1);
    expect(state.you.hp).toBe(hp - Math.max(0, 4 - 3));

    const b = newDuel(4, { you: 'tesla', foe: 'banneker' }).state;
    b.hand = [];
    endTurn(b); // Tide Tables
    b.hand = ['ac'];
    b.spark = 3;
    expect(currentId(b)).toBe('eclipse');
    endTurn(b); // Eclipse Forecast: Shield and a dodge
    expect(b.foe.dodge).toBe(1);
    b.hand = ['ac'];
    b.spark = 3;
    const ev2 = playCard(b, 0);
    expect(ev2.filter((e) => e.t === 'miss')).toHaveLength(1);
    expect(b.foe.dodge).toBe(0);
  });

  it('Time Dilation weakens each hit of the opponent’s next move', () => {
    const { state } = newDuel(5, { you: 'einstein', foe: 'tesla' });
    state.hand = ['ein-dilation'];
    state.spark = 3;
    playCard(state, 0);
    state.hand = [];
    const hp = state.you.hp;
    endTurn(state); // Alternating Current: 4 twice, now 1 twice
    expect(state.you.hp).toBe(hp - 2);
    expect(state.foe.weak).toBe(0);
  });

  it('opponent moves: going around Shield, Glow, healing and Big Ideas', () => {
    // Woods's Patent Fight goes around Shield.
    const w = newDuel(6, { you: 'curie', foe: 'woods' }).state;
    w.foe.intentIndex = 4;
    w.hand = [];
    w.you.shield = 30;
    let hp = w.you.hp;
    endTurn(w);
    expect(w.you.hp).toBe(hp - 8);

    // Curie's Polonium hurts and adds Glow, which then ticks at the start of your turn.
    const c = newDuel(6, { you: 'woods', foe: 'curie' }).state;
    c.hand = [];
    hp = c.you.hp;
    endTurn(c);
    expect(c.you.hp).toBe(hp - 4 - 2);
    expect(c.you.glow).toBe(1);

    // Curie's Little Curies heals her.
    c.foe.intentIndex = 3;
    c.foe.hp = 30;
    c.hand = [];
    endTurn(c);
    expect(c.foe.hp).toBe(38);

    // Johnson's Apollo 11 stays in play and acts after each of her turns.
    const j = newDuel(6, { you: 'tesla', foe: 'johnson' }).state;
    j.foe.intentIndex = 3;
    j.hand = [];
    hp = j.you.hp;
    endTurn(j);
    expect(j.foe.devices.map((d) => d.id)).toEqual(['apollo']);
    expect(j.you.hp).toBe(hp - 2);
    expect(j.foe.shield).toBe(2);
  });
});

function currentId(s: DuelState): string {
  const list = foe(s.foeLegend).intents;
  return list[s.foe.intentIndex % list.length].id;
}

describe('Big Idea Brawl balance', () => {
  it('every one of the 30 matchups is winnable but not a walkover for a simple player', () => {
    const results: string[] = [];
    let total = 0;
    for (const you of IDS) {
      for (const foe of IDS) {
        if (you === foe) continue;
        const r = winRate(you, foe, 200);
        total += r;
        results.push(`${you} vs ${foe}: ${r.toFixed(2)}`);
        expect(r, `${you} vs ${foe}`).toBeGreaterThan(0.55);
        expect(r, `${you} vs ${foe}`).toBeLessThan(0.995);
      }
    }
    const avg = total / 30;
    expect(avg).toBeGreaterThan(0.7);
    expect(avg).toBeLessThan(0.9);
  });

  it('every match ends within 30 turns', () => {
    for (const you of IDS) {
      for (const foe of IDS) {
        if (you === foe) continue;
        for (let seed = 1; seed <= 20; seed++) {
          const { state } = newDuel(seed, { you, foe });
          let turns = 0;
          while (!state.over && turns < 30) {
            endTurnAuto(state);
            turns++;
          }
          expect(state.over, `${you} vs ${foe} seed ${seed}`).not.toBeNull();
        }
      }
    }
  });
});

function endTurnAuto(s: DuelState): void {
  for (let k = 0; k < 10; k++) {
    const i = s.hand.findIndex((id) => ALL_CARDS[id].cost <= s.spark);
    if (i < 0) break;
    playCard(s, i);
  }
  endTurn(s);
}

describe('Big Idea Brawl screens', () => {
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

  const click = (root: Element, text: string) => {
    const b = [...root.querySelectorAll('button')].find((x) => x.textContent!.includes(text));
    if (!b) throw new Error(`No button "${text}"`);
    b.click();
  };

  it('title, pick your Legend, pick the opponent, then the match starts with them', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 8, art: 'sorceress' });
    match.showIntro();
    const over = host.querySelector('.bib-over')!;
    click(over, 'Choose your Legends');
    let tiles = over.querySelectorAll<HTMLButtonElement>('.bib-tile-pick');
    expect(tiles).toHaveLength(6);
    expect(over.querySelectorAll('.bib-portrait image')).toHaveLength(6);
    [...tiles].find((t) => t.dataset.legend === 'curie')!.click();
    tiles = over.querySelectorAll<HTMLButtonElement>('.bib-tile-pick');
    expect(tiles).toHaveLength(5);
    expect([...tiles].some((t) => t.dataset.legend === 'curie')).toBe(false);
    expect(over.textContent).toContain('Curie will face');
    [...tiles].find((t) => t.dataset.legend === 'woods')!.click();
    expect(over.hasAttribute('hidden')).toBe(true);
    await vi.advanceTimersByTimeAsync(1500);
    expect(match.legends).toEqual({ you: 'curie', foe: 'woods' });
    expect(host.querySelector('.bib-plate .bib-pname')!.textContent).toBe('Marie Curie');
    expect(host.querySelectorAll('.bib-plate .bib-pname')[1].textContent).toBe('Granville T. Woods');
    const frames = host.querySelectorAll('image[data-frame]');
    const want = [legend('curie'), legend('woods')].reduce((n, l) => n + Object.values(l.sprites.clips).reduce((m, c) => m + (c?.length ?? 0), 0), 0);
    expect(frames).toHaveLength(want);
    // Woods's art faces right, so on the right of the stage he is mirrored.
    const groups = host.querySelectorAll('svg.bib-stage > g');
    const transforms = [...groups].map((g) => g.firstElementChild?.getAttribute('transform') ?? '').filter((t) => t.includes('scale('));
    expect(transforms.some((t) => /scale\(-/.test(t))).toBe(true);
    const cards = host.querySelectorAll('.bib-card');
    expect(cards).toHaveLength(5);
    for (const c of cards) expect(c.querySelector('.bib-art svg')).not.toBeNull();
    expect(host.querySelector('.bib-intent')!.textContent).toContain('Multiplex Telegraph');
    expect(host.querySelector('.bib-help')!.textContent).toContain('Woods');
    match.dispose();
  });

  it('the Legend’s Notebook shows a life, the hard parts, every card with its source, and switches Legends', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 8, art: 'sorceress' });
    match.showIntro();
    const over = host.querySelector('.bib-over')!;
    click(over, 'Legend’s Notebook');
    expect(over.querySelector('.bib-notebook h2')!.textContent).toBe('Nikola Tesla');
    expect(over.textContent).toContain('The hard parts');
    expect(over.querySelectorAll('.bib-cardfig')).toHaveLength(10);
    expect(over.querySelectorAll('.bib-cardfig a')).toHaveLength(10);
    expect(over.querySelectorAll('.bib-tabs button')).toHaveLength(6);
    expect(over.querySelectorAll('.bib-nb-moves li')).toHaveLength(legend('tesla').intents.length);
    (over.querySelector('.bib-tabs button[data-legend="banneker"]') as HTMLButtonElement).click();
    expect(over.querySelector('.bib-notebook h2')!.textContent).toBe('Benjamin Banneker');
    expect(over.textContent).toContain('Wooden Clock');
    const links = [...over.querySelectorAll<HTMLAnchorElement>('.bib-nb-sources a')].map((a) => a.href);
    expect(links).toContain(SOURCES.bannekerLoc.url);
    click(over, 'Back');
    expect(over.textContent).toContain('Big Idea Brawl');
    match.dispose();
  });

  it('plays a whole match between two new Legends, then offers to choose again', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 12, art: 'sorceress', you: 'johnson', foe: 'curie' });
    await vi.advanceTimersByTimeAsync(1500);
    const over = host.querySelector('.bib-over')!;
    for (let turn = 0; turn < 40 && over.hasAttribute('hidden'); turn++) {
      for (let k = 0; k < 6; k++) {
        const playable = [...host.querySelectorAll<HTMLButtonElement>('.bib-card:not(.cant)')];
        if (!playable.length) break;
        playable[0].dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await vi.advanceTimersByTimeAsync(2500);
      }
      (host.querySelector('.bib-end') as HTMLButtonElement).click();
      await vi.advanceTimersByTimeAsync(9000);
    }
    expect(over.hasAttribute('hidden')).toBe(false);
    expect(over.textContent).toContain('taps out');
    expect(over.textContent).toContain('What really happened');
    expect(host.innerHTML).not.toContain('NaN');
    expect(host.innerHTML).not.toContain('undefined');
    click(over, 'Choose Legends');
    expect(over.querySelectorAll('.bib-tile-pick')).toHaveLength(6);
    match.dispose();
  });
});

describe('Big Idea Brawl power effects', () => {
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

  it('every card has its own effect listed, and attacks from the same Legend do not all look alike', async () => {
    const { CARD_FX, fxForCard, fxForIntent, isTravel } = await import('../src/games/big-idea-brawl/fx');
    for (const c of Object.values(ALL_CARDS)) expect(CARD_FX[c.id], c.id).toBeDefined();
    expect(Object.keys(CARD_FX).sort()).toEqual(Object.keys(ALL_CARDS).sort());
    for (const l of LEGENDS) {
      const attacks = Object.values(l.cards).filter((c) => c.effects.some((e) => e.kind === 'damage'));
      const kinds = new Set(attacks.map(fxForCard));
      expect(kinds.size, `${l.id} attack effects`).toBeGreaterThanOrEqual(Math.min(3, attacks.length));
      // Every card that hurts the opponent sends something across to them.
      for (const c of attacks) expect(isTravel(fxForCard(c)), c.id).toBe(true);
      for (const i of l.intents) expect(fxForIntent(l.id, i)).toBeTruthy();
    }
    // A few that must match their idea.
    expect(CARD_FX.ac).toBe('wave');
    expect(CARD_FX['woods-multiplex']).toBe('morse');
    expect(CARD_FX['kj-orbit']).toBe('numbers');
    expect(CARD_FX['curie-radium']).toBe('beam');
    expect(CARD_FX['curie-polonium']).toBe('glow');
    expect(CARD_FX['bann-eclipse']).toBe('eclipse');
  });

  it('draws every effect kind without errors or broken numbers', async () => {
    const fx = await import('../src/games/big-idea-brawl/fx');
    const layer = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const ticks: Array<(age: number, el: SVGElement) => void> = [];
    const els: SVGElement[] = [];
    const host = {
      add: (el: SVGElement, _life: number, tick: (age: number, el: SVGElement) => void) => {
        layer.append(el);
        els.push(el);
        ticks.push(tick);
      },
    };
    const kinds = new Set(Object.values(fx.CARD_FX));
    kinds.add('clockHit');
    for (const k of kinds) {
      if (fx.isTravel(k)) expect(fx.playTravel(host, k, [500, 400], [1100, 450], '#7fd8ff')).toBeGreaterThan(0);
      else fx.playSelf(host, k, [470, 450], [560, 400], '#7fd8ff', 1);
    }
    for (const age of [0, 0.25, 0.5, 0.75, 0.99]) ticks.forEach((t, i) => t(age, els[i]));
    expect(layer.innerHTML).not.toContain('NaN');
    expect(layer.innerHTML).not.toContain('undefined');
    expect(els.length).toBeGreaterThan(kinds.size);
  });

  it('a played card shows its own effect, and the opponent’s move shows its own', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 3, art: 'sorceress', you: 'woods', foe: 'curie' });
    await vi.advanceTimersByTimeAsync(1500);
    const s = (match as unknown as { state: DuelState }).state;
    s.hand = ['woods-multiplex'];
    s.spark = 3;
    (match as unknown as { renderHand(h: string[]): void }).renderHand(s.hand);
    host.querySelector<HTMLButtonElement>('.bib-card')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await vi.advanceTimersByTimeAsync(400);
    expect(match.lastFx).toBe('morse');
    await vi.advanceTimersByTimeAsync(3000);
    (host.querySelector('.bib-end') as HTMLButtonElement).click();
    await vi.advanceTimersByTimeAsync(1500);
    expect(match.lastFx).toBe('glow'); // Curie opens with Polonium
    match.dispose();
  });

  it('a card under the mouse is lifted so its whole text shows', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 3, art: 'sorceress' });
    await vi.advanceTimersByTimeAsync(1500);
    const cards = host.querySelectorAll<HTMLButtonElement>('.bib-card');
    const before = cards[1].style.transform;
    const enter = new Event('pointerenter') as Event & { pointerType: string };
    Object.defineProperty(enter, 'pointerType', { value: 'mouse' });
    cards[1].dispatchEvent(enter);
    expect(cards[1].classList.contains('lifted')).toBe(true);
    expect(cards[1].style.transform).not.toBe(before);
    expect(cards[1].style.transform).toContain('scale(1.12)');
    const leave = new Event('pointerleave') as Event & { pointerType: string };
    Object.defineProperty(leave, 'pointerType', { value: 'mouse' });
    cards[1].dispatchEvent(leave);
    expect(cards[1].classList.contains('lifted')).toBe(false);
    match.dispose();
  });
});

describe('status plates', () => {
  it('sit above the fighters, clear of the card hand', () => {
    // Cards stand 248 px tall with 64 px below the 900 px stage, so the highest card top is y 716.
    expect(PLATE_BOTTOM_Y).toBeLessThan(900 + 64 - 248);
    // The tallest Legend's head is about y 260 (529 sprite px at scale 1.02 above the floor at y 800).
    expect(PLATE_BOTTOM_Y).toBeLessThanOrEqual(262);
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 8, art: 'sorceress' });
    for (const p of host.querySelectorAll<HTMLElement>('.bib-plate')) expect(p.style.bottom).toBe(`${900 - PLATE_BOTTOM_Y}px`);
    match.dispose();
    host.remove();
  });
});
