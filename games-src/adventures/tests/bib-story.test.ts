import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LegendId } from '../src/games/big-idea-brawl/cards';
import { card, endTurn, newDuel, winRate } from '../src/games/big-idea-brawl/duel';
import { foe, isLegend, isVillain } from '../src/games/big-idea-brawl/foes';
import { CARD_FX, fxForIntent, isTravel } from '../src/games/big-idea-brawl/fx';
import { ALL_CARDS, LEGENDS, legend } from '../src/games/big-idea-brawl/roster';
import { spriteUrl } from '../src/games/big-idea-brawl/spriteFighter';
import { BrawlMatch } from '../src/games/big-idea-brawl/stage';
import { CHAPTER_WORDS, FINALE_WORDS, GUIDE, PROLOGUE } from '../src/games/big-idea-brawl/story/cast';
import { CHAPTERS, FINALE, TEAM_CARD } from '../src/games/big-idea-brawl/story/chapters';
import {
  answer,
  deckFor,
  FINALE_BONUS_HP,
  finishChapter,
  helpers,
  hpFor,
  isOpen,
  loadStory,
  newStory,
  nextStage,
  options,
  question,
  startChapter,
  STORY_KEY,
  team,
  writeStory,
} from '../src/games/big-idea-brawl/story/story';
import { StoryScreens, type StoryFight } from '../src/games/big-idea-brawl/story/storyUi';
import { moveText, villain, VILLAINS } from '../src/games/big-idea-brawl/story/villains';

const FX_KINDS = new Set([...Object.values(CARD_FX), 'clockHit', 'bolt', 'dome', 'flash', 'glow', 'heal', 'eclipse', 'sparkle']);

function allText(): string[] {
  const out: string[] = [GUIDE.name, GUIDE.role, ...PROLOGUE.map((s) => s.text)];
  for (const w of [...Object.values(CHAPTER_WORDS), FINALE_WORDS]) {
    out.push(w.title, w.place, ...[...w.intro, ...w.middle, ...w.bossIntro, ...w.outro].map((s) => s.text));
  }
  for (const v of VILLAINS) out.push(v.name, v.look, v.defeat, v.truth, v.standsFor, v.years, ...v.intents.flatMap((i) => [i.name, i.text, i.fact]));
  for (const c of CHAPTERS) for (const q of c.questions) out.push(q.prompt, q.right, ...q.wrong);
  return out;
}

function memoryStore(): Storage {
  const m = new Map<string, string>();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
    key: () => null,
    get length() {
      return m.size;
    },
  };
}

describe('Big Idea Brawl villains', () => {
  it('has the Collector and eight monsters, each with Sorceress frames', () => {
    expect(VILLAINS.map((v) => v.id).sort()).toEqual(['atom', 'collector', 'eclipse', 'ether', 'pagemoth', 'rails', 'shortwire', 'smudge', 'specter']);
    for (const v of VILLAINS) {
      const sh = v.sprites;
      expect(sh.faces, v.id).toBe(-1);
      expect(sh.clips.idle.length, v.id).toBeGreaterThanOrEqual(6);
      expect(sh.clips.attack.length, v.id).toBeGreaterThanOrEqual(6);
      expect(sh.clips.hit?.length, v.id).toBeGreaterThanOrEqual(3);
      for (const f of [...sh.clips.idle, ...sh.clips.attack, ...(sh.clips.hit ?? [])]) {
        expect(f.file.startsWith(`${v.id}-`), f.file).toBe(true);
        expect(spriteUrl(f.file), f.file).not.toBe('');
      }
      // Frames are in time order, so the cross-fade never runs backward.
      for (const clip of Object.values(sh.clips)) for (let i = 1; i < clip!.length; i++) expect(clip![i].t).toBeGreaterThan(clip![i - 1].t);
      // The attack starts in front of them (to the left, toward the Legend).
      expect(sh.hand[0], v.id).toBeLessThan(0);
    }
  });

  it('sizes minions smaller than the Collector, and bosses near a Legend', () => {
    const tesla = legend('tesla').sprites.height;
    expect(villain('smudge').sprites.height).toBeLessThan(tesla * 0.8);
    expect(villain('pagemoth').sprites.height).toBeLessThan(tesla * 0.85);
    expect(villain('collector').sprites.height).toBeGreaterThan(tesla);
    for (const v of VILLAINS.filter((x) => x.rank === 'boss')) expect(v.sprites.height / tesla, v.id).toBeGreaterThan(0.85);
  });

  it('gives every move a name, a tooltip, a true line and an effect', () => {
    const ids = new Set<string>();
    for (const v of VILLAINS) {
      expect(v.intents.length, v.id).toBeGreaterThanOrEqual(4);
      for (const i of v.intents) {
        expect(ids.has(i.id), i.id).toBe(false);
        ids.add(i.id);
        expect(i.text.length).toBeGreaterThan(5);
        expect(i.fact.length).toBeGreaterThan(20);
        expect(FX_KINDS.has(fxForIntent(v.id, i)), i.id).toBe(true);
        if (i.kind === 'device') expect(i.device, i.id).toBeDefined();
        // A dated line is a Legend's checked card fact, with its page.
        if (i.year !== 'The truth') {
          const from = Object.values(ALL_CARDS).find((c) => c.fact === i.fact);
          expect(from, i.id).toBeDefined();
          expect(i.source).toBe(from!.source);
          expect(i.year).toBe(from!.year);
        } else expect(i.source).toBe('');
      }
      // Every villain teaches at least one general truth.
      expect(v.intents.some((i) => i.year === 'The truth'), v.id).toBe(true);
    }
  });

  it('can stand on the opponent side of a duel', () => {
    for (const v of VILLAINS) {
      const { state } = newDuel(3, { you: 'banneker', foe: v.id });
      expect(state.foe.hp).toBe(v.foeHp);
      expect(isVillain(v.id)).toBe(true);
      expect(isLegend(v.id)).toBe(false);
      expect(foe(v.id).name).toBe(v.name);
      for (let t = 0; t < v.intents.length + 1 && !state.over; t++) endTurn(state);
      expect(state.you.hp).toBeLessThan(legend('banneker').hp);
    }
  });

  it('plays two cards on most turns, using every one of its move cards', () => {
    for (const v of VILLAINS) {
      const ids = new Set(v.intents.map((i) => i.id));
      const used = new Set(v.turns.flat());
      expect([...ids].every((id) => used.has(id)), v.id).toBe(true);
      expect([...used].every((id) => ids.has(id)), v.id).toBe(true);
      expect(v.turns.filter((t) => t.length >= 2).length, v.id).toBeGreaterThan(v.turns.length / 2);
      for (const i of v.intents) expect(i.text, i.id).toBe(`Will ${moveText(i)[0].toLowerCase()}${moveText(i).slice(1)}`);
    }
  });

  it('acts out every card of a villain turn, in order, then shows the next turn', () => {
    const { state, events } = newDuel(5, { you: 'curie', foe: 'atom' });
    const first = events.find((e) => e.t === 'intent')!;
    expect(first.t === 'intent' && first.turn.map((i) => i.id)).toEqual(['atm-still', 'atm-slam']);
    state.hand = [];
    const ev = endTurn(state);
    const plays = ev.filter((e) => e.t === 'foeTurn');
    expect(plays.map((e) => e.t === 'foeTurn' && [e.intent.id, e.step, e.of])).toEqual([
      ['atm-still', 0, 2],
      ['atm-slam', 1, 2],
    ]);
    // Shield Slam hits for its damage plus the Shield it just raised.
    const slam = ev.find((e) => e.t === 'hit' && e.source === 'atm-slam');
    expect(slam && slam.t === 'hit' && slam.amount).toBe(3 + 9);
    const next = ev.filter((e) => e.t === 'intent').pop()!;
    expect(next.t === 'intent' && next.turn.map((i) => i.id)).toEqual(['atm-rocks', 'atm-still']);
  });

  it('plays a travel effect for every attack', () => {
    for (const v of VILLAINS) for (const i of v.intents) if (i.kind === 'attack' || i.kind === 'pierce') expect(isTravel(fxForIntent(v.id, i)), i.id).toBe(true);
  });
});

describe('Big Idea Brawl story data', () => {
  it('frees each Legend once, starting with Banneker, then ends on the Collector', () => {
    expect(CHAPTERS.map((c) => c.legend)).toEqual(['banneker', 'woods', 'tesla', 'curie', 'einstein', 'johnson', null]);
    expect(FINALE.boss).toBe('collector');
    for (const c of CHAPTERS) {
      expect(villain(c.minion).rank).toBe('minion');
      expect(villain(c.boss).rank).toBe(c.legend ? 'boss' : 'final');
    }
    expect(new Set(CHAPTERS.filter((c) => c.legend).map((c) => c.boss)).size).toBe(6);
  });

  it('asks questions whose answers come from the Legend’s own checked cards', () => {
    for (const c of CHAPTERS) {
      for (const q of c.questions) {
        expect(q.wrong, q.prompt).not.toContain(q.right);
        expect(new Set([q.right, ...q.wrong]).size).toBe(3);
        const from = card(q.card);
        if (c.legend) expect(from.legend, q.prompt).toBe(c.legend);
      }
      for (const p of c.prizes) {
        expect(card(p).legend).toBeDefined();
        expect(card(`${p}+`).name).toContain('+');
        if (c.legend) expect(card(p).legend).toBe(c.legend);
      }
    }
    for (const [id, cid] of Object.entries(TEAM_CARD)) expect(card(cid).legend).toBe(id);
  });

  it('has a scene for every step, spoken by someone real, with no long dashes', () => {
    for (const l of LEGENDS) {
      const w = CHAPTER_WORDS[l.id];
      for (const part of [w.intro, w.middle, w.bossIntro, w.outro]) expect(part.length).toBeGreaterThan(0);
      for (const s of [...w.intro, ...w.middle, ...w.bossIntro, ...w.outro]) expect(s.who === 'guide' || s.who === 'narrator' || s.who === l.id, s.text).toBe(true);
    }
    for (const t of allText()) {
      expect(t, t).not.toMatch(/[\u2014\u2013]/);
      expect(t.trim().length).toBeGreaterThan(0);
    }
  });
});

describe('Big Idea Brawl story rules', () => {
  it('opens chapters in order and walks through every stage', () => {
    const s = newStory();
    expect(isOpen(s, 1)).toBe(true);
    expect(isOpen(s, 2)).toBe(false);
    expect(() => startChapter(s, 2)).toThrow();
    const step = startChapter(s, 1);
    const seen = [step.stage];
    while (step.stage !== 'outro') seen.push(nextStage(step));
    expect(seen).toEqual(['intro', 'minion', 'middle', 'q0', 'q1', 'bossIntro', 'boss', 'outro']);
    finishChapter(s);
    expect(s.done).toEqual([1]);
    expect(team(s)).toEqual(['banneker']);
    expect(isOpen(s, 2)).toBe(true);
  });

  it('adds a refined card for each right answer, and the team’s cards, to the boss deck only', () => {
    const s = newStory();
    s.done = [1, 2];
    const step = startChapter(s, 3);
    step.stage = 'q0';
    const q = question(step);
    expect(options(step).sort()).toEqual([q.right, ...q.wrong].sort());
    expect(answer(step, q.right)).toBe(true);
    step.stage = 'q1';
    expect(answer(step, question(step).wrong[0])).toBe(false);
    const base = legend('tesla').deck;
    expect(deckFor(s, step, 'minion')).toEqual(base);
    const boss = deckFor(s, step, 'boss');
    expect(boss.length).toBe(base.length + 1 + 2);
    expect(boss).toContain('coil+');
    expect(boss).not.toContain('colorado+');
    expect(boss).toContain(TEAM_CARD.banneker);
    expect(boss).toContain(TEAM_CARD.woods);
    expect(helpers(s, step)).toEqual(['banneker', 'woods']);
  });

  it('lets you pick the finale’s leader, with a card from each of the other five and extra Resolve', () => {
    const s = newStory();
    s.done = [1, 2, 3, 4, 5, 6];
    expect(isOpen(s, 7)).toBe(true);
    expect(() => startChapter(s, 7)).toThrow();
    const step = startChapter(s, 7, 'curie');
    expect(helpers(s, step)).toHaveLength(5);
    expect(helpers(s, step)).not.toContain('curie');
    expect(hpFor(step)).toBe(legend('curie').hp + FINALE_BONUS_HP);
  });

  it('saves and loads, and shrugs off a broken save', () => {
    const store = memoryStore();
    const s = newStory();
    s.prologue = true;
    startChapter(s, 1);
    writeStory(s, store);
    expect(loadStory(store)).toEqual(s);
    store.setItem(STORY_KEY, '{not json');
    expect(loadStory(store)).toEqual(newStory());
    store.setItem(STORY_KEY, JSON.stringify({ v: 1, done: [1, 99], step: { n: 42, stage: 'boss' } }));
    expect(loadStory(store)).toEqual({ v: 1, done: [1], step: null, prologue: false });
  });

  it('keeps every fight winnable, and no boss a walkover, for a simple test player', () => {
    const freed: LegendId[] = [];
    const lines: string[] = [];
    for (const c of CHAPTERS) {
      const leaders = c.legend ? [c.legend] : LEGENDS.map((l) => l.id);
      for (const me of leaders) {
        const base = legend(me).deck;
        const help = c.legend ? freed.map((f) => TEAM_CARD[f]) : LEGENDS.filter((l) => l.id !== me).map((l) => TEAM_CARD[l.id]);
        const hp = legend(me).hp + (c.legend ? 0 : FINALE_BONUS_HP);
        const minion = winRate(me, c.minion, 100, 60, { deck: base });
        const boss = winRate(me, c.boss, 150, 60, { deck: [...base, ...help], hp });
        lines.push(`${c.n} ${me}: ${minion} ${boss}`);
        expect(minion, `${me} vs ${c.minion}`).toBeGreaterThanOrEqual(0.85);
        expect(boss, `${me} vs ${c.boss}`).toBeGreaterThanOrEqual(0.5);
        expect(boss, `${me} vs ${c.boss}`).toBeLessThanOrEqual(0.97);
      }
      if (c.legend) freed.push(c.legend);
    }
    expect(lines).toHaveLength(12);
  }, 60000);
});

describe('Big Idea Brawl story screens', () => {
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

  function setup(win: (f: StoryFight) => boolean = () => true) {
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 5, art: 'sorceress' });
    const fights: StoryFight[] = [];
    const store = memoryStore();
    const story = new StoryScreens(match, {
      store,
      runner: (f, done) => {
        fights.push(f);
        done(win(f));
      },
    });
    const over = host.querySelector('.bib-over')!;
    const click = (label: string | RegExp) => {
      const b = [...over.querySelectorAll('button')].find((x) => (typeof label === 'string' ? x.textContent === label : label.test(x.textContent ?? '')));
      if (!b) throw new Error(`No button ${label} in: ${over.textContent}`);
      (b as HTMLButtonElement).click();
    };
    /** Press Next / Go on until a button matching `until` shows up. */
    const through = (until: RegExp) => {
      for (let k = 0; k < 20; k++) {
        if ([...over.querySelectorAll('button')].some((b) => until.test(b.textContent ?? ''))) return;
        click(/^(Next|Go on)$/);
      }
      throw new Error(`Never reached ${until}`);
    };
    const answerRight = () => {
      const step = story.data.step!;
      click(question(step).right);
    };
    return { host, match, story, over, click, through, fights, store, answerRight };
  }

  it('puts the story on the title card and keeps Legend vs Legend as the Training Room', () => {
    const { match, over, click } = setup();
    match.showIntro();
    expect(over.textContent).toContain('Story: the Collector');
    click('Training Room');
    expect(over.textContent).toContain('Training Room: choose your Legend');
    match.dispose();
  });

  it('plays the prologue and all of Chapter 1: Banneker joins the team', () => {
    const { match, story, over, click, through, fights, answerRight } = setup();
    match.showIntro();
    click('Story: the Collector');
    expect(over.textContent).toContain('The Hall of Big Ideas is dark');
    through(/^Play$|Chapter 1/);
    expect(over.textContent).toContain('The Collector’s jars');
    const ch1 = over.querySelector<HTMLButtonElement>('[data-chapter="1"]')!;
    expect(ch1.disabled).toBe(false);
    expect(over.querySelector<HTMLButtonElement>('[data-chapter="2"]')!.disabled).toBe(true);
    ch1.click();
    expect(over.textContent).toContain('Maryland, 1789');
    through(/When a solar eclipse would come/);
    expect(fights[0]).toMatchObject({ you: 'banneker', foe: 'smudge' });
    answerRight();
    expect(over.textContent).toContain('Right!');
    expect(over.querySelector('.bib-prize')).not.toBeNull();
    click('Go on');
    click(question(story.data.step!).wrong[1]);
    expect(over.textContent).toContain('Not quite');
    click('Go on');
    expect(over.textContent).toContain('The Eclipse Omen');
    expect(over.textContent).toContain('fear of what we don’t understand');
    through(/^Fight Eclipse Omen$/);
    click('Fight Eclipse Omen');
    expect(fights[1].foe).toBe('eclipse');
    expect(fights[1].deck).toContain('bann-letter+');
    through(/^On to Chapter 2$/);
    expect(over.textContent).toContain('Benjamin Banneker joins the team!');
    expect(story.data.done).toEqual([1]);
    click('On to Chapter 2');
    expect(over.textContent).toContain('New York, 1887');
    match.dispose();
  });

  it('offers a retry after a loss, and the chapter picks up where it stopped after a reload', () => {
    let wins = 0;
    const { match, story, over, click, through, fights, store } = setup(() => wins++ > 0);
    story.data.prologue = true;
    story.play(1);
    through(/^Try again$/);
    expect(over.textContent).toContain('Try again?');
    click('Try again');
    expect(fights).toHaveLength(2);
    expect(story.data.step!.stage).toBe('middle');
    match.dispose();
    const host2 = document.createElement('div');
    document.body.append(host2);
    const match2 = new BrawlMatch(host2, { seed: 6, art: 'sorceress' });
    const again = new StoryScreens(match2, { store, runner: (_f, done) => done(true) });
    expect(again.data.step!.stage).toBe('middle');
    match2.showIntro();
    const over2 = host2.querySelector('.bib-over')!;
    expect(over2.textContent).toContain('Continue the story');
    [...over2.querySelectorAll('button')].find((b) => b.textContent === 'Continue the story')!.click();
    expect(over2.textContent).toContain('That little blob');
    match2.dispose();
  });

  it('runs the finale with a chosen leader and ends the story', () => {
    const { match, story, over, click, through, fights } = setup();
    story.data.prologue = true;
    story.data.done = [1, 2, 3, 4, 5, 6];
    story.showMap();
    over.querySelector<HTMLButtonElement>('[data-chapter="7"]')!.click();
    expect(over.textContent).toContain('Who leads the team?');
    over.querySelector<HTMLButtonElement>('[data-legend="johnson"]')!.click();
    through(/Banneker’s wooden clock/);
    click('Banneker’s wooden clock');
    click('Go on');
    click('Granville T. Woods');
    click('Go on');
    through(/^Fight Collector$/);
    expect(over.textContent).toContain('each lend you a card');
    click('Fight Collector');
    const last = fights[fights.length - 1];
    expect(last).toMatchObject({ you: 'johnson', foe: 'collector', hp: legend('johnson').hp + FINALE_BONUS_HP });
    through(/Back to the title/);
    expect(over.textContent).toContain('History is safe');
    expect(story.data.done).toContain(7);
    match.dispose();
  });

  it('plays a real fight against a villain on the match screen', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const match = new BrawlMatch(host, { seed: 4, art: 'sorceress' });
    let result: boolean | null = null;
    match.startRunMatch('banneker', 'smudge', { deck: legend('banneker').deck, hp: 33, maxHp: 33, foeHp: 38, foePower: 0, rival: false, story: { won: 'Warmed up.', lost: 'Try again.' }, done: (w) => (result = w) });
    await vi.advanceTimersByTimeAsync(1500);
    expect(host.querySelector('.bib-plate:nth-of-type(2) .bib-pname, .bib-pname')).not.toBeNull();
    expect(host.textContent).toContain('Smudge');
    expect(host.textContent).toContain('Stands for forgetting');
    expect([...host.querySelectorAll('image[data-frame]')].some((i) => i.getAttribute('data-frame')!.startsWith('smudge-'))).toBe(true);
    // Its whole next turn shows over its head: two cards.
    expect(host.querySelector('.bib-intent')!.classList.contains('combo')).toBe(true);
    expect(host.querySelectorAll('.bib-intent .bib-ichip')).toHaveLength(2);
    expect(host.querySelector('.bib-intent')!.textContent).toContain('Blot + Puddle Up');
    (host.querySelector('.bib-end') as HTMLButtonElement).click();
    await vi.advanceTimersByTimeAsync(700);
    const shown = host.querySelector('.bib-foecard .bib-card.foe');
    expect(shown?.textContent).toContain('Blot');
    expect(shown?.textContent).toContain('Deal 5 damage.');
    expect(host.querySelector('.bib-foecard-count')?.textContent).toBe('1 of 2');
    await vi.advanceTimersByTimeAsync(9000);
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
    expect(over.textContent).toContain('The truth about forgetting');
    (over.querySelector('button') as HTMLButtonElement).click();
    expect(result).not.toBeNull();
    expect(host.innerHTML).not.toContain('NaN');
    match.dispose();
  });
});
