import { describe, expect, it } from 'vitest';
import { ROCK_CARDS, card } from '../src/games/rock-cycle-racing/collection';
import { TRACK_WORDS } from '../src/games/rock-cycle-racing/content';
import { GEAR, gearFor, gearOpen, nextGear } from '../src/games/rock-cycle-racing/garage';
import { GROWNUPS } from '../src/games/rock-cycle-racing/grownups';
import { LAB_IDS, MIX_WORDS, STATIONS, mixResult } from '../src/games/rock-cycle-racing/lab';
import { cleanSave, freshSave, totalStars } from '../src/games/rock-cycle-racing/save';
import { TRACK_IDS, buildTrack } from '../src/games/rock-cycle-racing/tracks';
import { legRaced, nextOrder, recordRace, trackOpen } from '../src/games/rock-cycle-racing/game';

const noDashOrEmoji = (text: string) => {
  expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
  expect(text).not.toMatch(/[–—]/);
};

describe('Rock Cycle Racing save', () => {
  it('starts empty and cleans broken saves', () => {
    const f = freshSave();
    expect(totalStars(f)).toBe(0);
    expect(cleanSave(null).tracksDone).toEqual([]);
    expect(cleanSave('nonsense').rocks).toEqual([]);
    const c = cleanSave({
      tracksDone: ['lava-1', 'moon-9', 7],
      rocks: ['granite', 'cheese'],
      stars: { 'lava-1': 9, 'lava-2': -3, 'river-1': 'x' },
      raceCount: { 'lava-1': 2.7 },
      ordersMet: { 'lava-1': ['basalt', 'gold'] },
      lab: ['mixer', 'oven'],
      gearOff: ['bumpers', 'wings'],
      recent: { lava: ['a', 3, 'b'], river: 'no' },
      easy: 'yes',
      lowDetail: true,
      seed: -12.5,
    });
    expect(c.tracksDone).toEqual(['lava-1']);
    expect(c.rocks).toEqual(['granite']);
    expect(c.stars['lava-1']).toBe(2);
    expect(c.stars['lava-2']).toBe(0);
    expect(c.stars['river-1']).toBe(0);
    expect(c.raceCount['lava-1']).toBe(2);
    expect(c.ordersMet['lava-1']).toEqual(['basalt']);
    expect(c.lab).toEqual(['mixer']);
    expect(c.gearOff).toEqual(['bumpers']);
    expect(c.recent.lava).toEqual(['a', 'b']);
    expect(c.recent.river).toEqual([]);
    expect(c.easy).toBe(false);
    expect(c.lowDetail).toBe(true);
    expect(c.seed).toBe(12);
  });

  it('counts two stars a track, one per leg talk and up to two in the Grand Prix (22 in all)', () => {
    const s = freshSave();
    for (const id of TRACK_IDS) s.stars[id] = 2;
    s.debriefDone = ['lava', 'river', 'bay', 'deep'];
    s.gp.best = 2;
    expect(totalStars(s)).toBe(22);
  });

  it('cleans the Grand Prix part of an old or broken save', () => {
    expect(cleanSave({}).gp).toEqual({ runs: 0, best: 0, chains: [] });
    expect(cleanSave({ gp: { runs: 3, best: 9, chains: [1, 7, 'x'] }, gpSeen: true })).toMatchObject({ gp: { runs: 3, best: 2, chains: [1] }, gpSeen: true });
  });
});

describe('Rock Cycle Racing progress', () => {
  it('opens the tracks in order', () => {
    const s = freshSave();
    expect(TRACK_IDS.filter((id) => trackOpen(s, id))).toEqual(['lava-1']);
    s.tracksDone.push('lava-1');
    expect(trackOpen(s, 'lava-2')).toBe(true);
    expect(trackOpen(s, 'river-1')).toBe(false);
  });

  it('deals each Order Card before repeating', () => {
    const s = freshSave();
    const orders = TRACK_WORDS['lava-1'].orders;
    expect(nextOrder(s, 'lava-1')).toBe(orders[0]);
    s.ordersMet['lava-1'].push(orders[0]);
    expect(nextOrder(s, 'lava-1')).toBe(orders[1]);
    s.ordersMet['lava-1'] = [...orders];
    s.raceCount['lava-1'] = 1;
    expect(orders).toContain(nextOrder(s, 'lava-1'));
  });

  it('records a race: track, rock, stars and order', () => {
    const s = freshSave();
    const out = recordRace(s, { track: 'lava-1', rock: 'granite', orderMet: true, place: 1, stars: 3, action: 'pit' });
    expect(out).toEqual({ newRock: true, newTrack: true, moreStars: 2 });
    expect(s.tracksDone).toEqual(['lava-1']);
    expect(s.stars['lava-1']).toBe(2);
    expect(s.ordersMet['lava-1']).toEqual(['granite']);
    expect(s.raceCount['lava-1']).toBe(1);
    const again = recordRace(s, { track: 'lava-1', rock: 'granite', orderMet: false, place: 2, stars: 0, action: 'again' });
    expect(again).toEqual({ newRock: false, newTrack: false, moreStars: 0 });
    expect(s.stars['lava-1']).toBe(2);
  });

  it('gives the sandstone card for racing Desert Winds, which starts as sandstone', () => {
    const s = freshSave();
    expect(buildTrack('river-2').start).toBe('sandstone');
    recordRace(s, { track: 'river-2', rock: 'sand', orderMet: true, place: 1, stars: 1, action: 'pit' });
    expect(s.rocks).toContain('sandstone');
    expect(s.rocks).toContain('sand');
  });

  it('says a leg is raced once both its tracks are done', () => {
    const s = freshSave();
    s.tracksDone = ['lava-1'];
    expect(legRaced(s, 'lava')).toBe(false);
    s.tracksDone.push('lava-2');
    expect(legRaced(s, 'lava')).toBe(true);
    expect(legRaced(s, 'river')).toBe(false);
  });
});

describe('Pit Garage', () => {
  it('opens gear with stars, in order, and lets a player switch it off', () => {
    expect(gearOpen(0)).toEqual([]);
    expect(gearOpen(2)).toEqual(['float']);
    expect(gearOpen(10)).toEqual(['float', 'heatShield', 'bumpers']);
    expect(gearFor(4, [])).toEqual({ float: true, heatShield: true, bumpers: false });
    expect(gearFor(10, ['float'])).toEqual({ float: false, heatShield: true, bumpers: true });
    expect(nextGear(0)?.id).toBe('float');
    expect(nextGear(10)).toBeNull();
  });

  it('can open every piece of gear within half 1 (10 stars)', () => {
    for (const g of GEAR) expect(g.stars).toBeLessThanOrEqual(10);
    noDashOrEmoji(JSON.stringify(GEAR));
  });
});

describe('Volcano Lab', () => {
  it('builds the three volcano shapes from lava and eruption type', () => {
    expect(mixResult('runny', 'flows')).toBe('shield');
    expect(mixResult('sticky', 'ash')).toBe('composite');
    expect(mixResult('runny', 'cinders')).toBe('cinder');
  });

  it('has four stations, each with steps, a postcard, and one right answer per question', () => {
    expect(Object.keys(STATIONS).sort()).toEqual([...LAB_IDS].sort());
    for (const id of LAB_IDS) {
      const st = STATIONS[id];
      expect(st.id).toBe(id);
      expect(st.steps.length).toBeGreaterThan(1);
      expect(st.postcard.place && st.postcard.text).toBeTruthy();
      for (const step of st.steps) {
        if (step.kind !== 'ask') continue;
        expect(step.answers.filter((a) => a.right), step.text).toHaveLength(1);
        expect(step.text.trim().endsWith('?'), step.text).toBe(true);
        expect(step.hint).toBeTruthy();
        for (const a of step.answers.filter((x) => !x.right)) expect(a.fix, a.text).toBeTruthy();
      }
    }
    expect(STATIONS.mixer.steps.some((s) => s.kind === 'mix')).toBe(true);
  });

  it('has no emoji and no long dashes in its words', () => {
    noDashOrEmoji(JSON.stringify(STATIONS));
    noDashOrEmoji(JSON.stringify(MIX_WORDS));
  });
});

describe('Rock Collection and the grown-ups page', () => {
  it('has a card for every rock a race can finish as, and for obsidian from the lab', () => {
    const finishes = new Set<string>();
    for (const id of TRACK_IDS) for (const b of buildTrack(id).branches) finishes.add(b.rock);
    for (const r of finishes) expect(card(r as never), r).toBeTruthy();
    expect(card('obsidian')).toBeTruthy();
    expect(new Set(ROCK_CARDS.map((c) => c.rock)).size).toBe(ROCK_CARDS.length);
  });

  it('has no emoji and no long dashes', () => {
    noDashOrEmoji(JSON.stringify(ROCK_CARDS));
    noDashOrEmoji(JSON.stringify(GROWNUPS));
  });
});
