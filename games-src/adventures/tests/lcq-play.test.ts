// @vitest-environment jsdom
/**
 * A smoke test of all of Lost City Quest in a fake browser, with the 3D
 * drawing stubbed out (there is no WebGL here): make your explorer, the
 * beach clues, the tide chart, the reef, the dome, the Story Lens, the old
 * town's digs, the market trade, the trade map, the thicket, the sea stair
 * at low tide, the palace clues and plan, the harbor and the wind
 * calendar, the boat trip, Songo Mnara and its house plan, Ibn Battuta's
 * questions, and the museum display, with the game saved along the way.
 */
import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';

const frames: Array<(dt: number, t: number) => void> = [];

vi.mock('../src/kit/render/lowpolyRenderer', () => {
  class LowpolyRenderer {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera();
    renderer = { domElement: document.createElement('canvas') };
    constructor(host: HTMLElement) {
      host.append(this.renderer.domElement);
    }
    onFrame(fn: (dt: number, t: number) => void) {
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

import { startGame } from '../src/games/lost-city-quest/play';
import { BATTUTA_QUESTIONS, CLUES, HOUSE, MUSEUM, PLAN, TALKS, TRADE_MAP, UI, type AreaId } from '../src/games/lost-city-quest/content';
import { onSongo, PLACES, REEF, SONGO, spotsFor, TOWN } from '../src/games/lost-city-quest/island';
import type { ClueId } from '../src/games/lost-city-quest/content';
import type { LcqSave } from '../src/games/lost-city-quest/save';

let time = 0;
const tick = (n = 1, dt = 1 / 30) => {
  for (let i = 0; i < n; i++) {
    time += dt;
    for (const f of frames) f(dt, time);
  }
};
const flush = async (n = 6) => {
  for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0));
};
const byText = (text: string, root: ParentNode = document) =>
  [...root.querySelectorAll('button')].find((b) => b.textContent?.includes(text)) as HTMLButtonElement | undefined;

const ALL_RIGHT = [...Object.values(CLUES).map((c) => c.question), ...Object.values(TALKS).map((t) => t.question), ...BATTUTA_QUESTIONS].map((q) => q.options.find((o) => o.correct)!.text);

/** Click through talk lines, answering any question right when it shows. */
async function clearTalk() {
  for (let i = 0; i < 120; i++) {
    await flush(2);
    const box = document.querySelector('.dialogue') as HTMLElement | null;
    if (!box) break;
    const answer = [...box.querySelectorAll('button')].find((b) => ALL_RIGHT.includes(b.textContent?.replace(/^\d+\s*/, '').trim() ?? '') || ALL_RIGHT.some((t) => b.textContent?.includes(t))) as HTMLButtonElement | undefined;
    if (answer && !answer.disabled) answer.click();
    else box.click();
  }
  await flush(4);
}

describe('Lost City Quest (smoke test)', () => {
  it('plays from the beach to the museum at the end', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    let saved: LcqSave | null = null;
    const finished: unknown[] = [];
    window.addEventListener('message', (e) => {
      if ((e.data as { type?: string })?.type === 'game-complete') finished.push(e.data);
    });
    const area = startGame(host, { onSave: (sv) => (saved = JSON.parse(JSON.stringify(sv))) });
    await flush();
    tick(2);
    // Make your explorer.
    expect(document.querySelector('.lcq-look')).toBeTruthy();
    byText(UI.hats.cap)!.click();
    byText(UI.lookGo)!.click();
    await clearTalk();
    expect(area.progress.looked).toBe(true);
    const act = document.querySelector('.lcq-act') as HTMLButtonElement;
    const goTo = (x: number, z: number) => {
      area.player.x = x;
      area.player.z = z;
      area.player.route = null;
      tick(3);
    };
    const spot = (id: string) => spotsFor().find((s) => s.id === id)!;
    const look = async (id: ClueId, dz = 0.8) => {
      goTo(spot(id).x, spot(id).z + dz);
      expect(act.textContent).toBe(UI.action[id]);
      act.click();
      await flush();
      // Digging: brush the layers away first.
      for (let i = 0; i < 3 && document.querySelector('.lcq-dig'); i++) byText(UI.dig.brush)?.click();
      byText('Look at it')?.click();
      await clearTalk();
      expect(area.progress.clues).toContain(id);
    };
    const lens = document.querySelector('.lcq-lens-btn') as HTMLButtonElement;
    const useLens = async () => {
      lens.click();
      tick(40, 0.1);
      await clearTalk();
    };
    const setTide = async (id: 'tide' | 'tide2') => {
      goTo(spot(id).x, spot(id).z + 0.5);
      expect(act.textContent).toBe(UI.action[id]);
      act.click();
      await clearTalk();
      byText('12 PM')!.click();
      byText('6 AM')!.click();
      byText(UI.tideClose)!.click();
      await clearTalk();
      tick(30);
    };
    const talkTo = async (id: string, at: { x: number; z: number }) => {
      goTo(at.x, at.z + 1);
      expect(act.textContent).toBe(UI.action[id]);
      act.click();
      await clearTalk();
    };
    const star = (a: AreaId) => area.progress.talks.includes(a);

    // The beach.
    for (const id of ['coral', 'lime', 'bowl'] as ClueId[]) await look(id);
    await setTide('tide');
    expect(area.progress.tideLow).toBe(true);
    goTo(REEF.x - 0.5, REEF.z);
    act.click();
    await clearTalk();
    expect(area.progress.clues).toContain('reef');
    expect(star('beach')).toBe(true);

    // The mosque, the dome and the Story Lens.
    await look('dome', 0.6);
    const part = (id: string) => document.querySelector(`[data-part="${id}"]`) as HTMLButtonElement;
    part('room').click();
    part('arches').click();
    part('dome').click();
    byText('Done')!.click();
    await clearTalk();
    expect(area.progress.hasLens).toBe(true);
    tick(2);
    await useLens();
    expect(area.progress.sawPast).toBe(true);
    expect(document.querySelector('.lcq-year')!.textContent).toBe(UI.year.past);
    await useLens();
    expect(star('mosque')).toBe(true);
    expect(area.progress.tools).toContain('trowel');

    // The old town: two digs and the pole holes.
    await look('coin');
    await look('bead');
    await look('poles', -0.8);
    expect(document.querySelector('.lcq-year')!.textContent).toBe(UI.year.today);

    // The market in 1331: trade coins for fish, fish for poles, poles for bowls.
    goTo((TOWN.market.x0 + TOWN.market.x1) / 2, (TOWN.market.z0 + TOWN.market.z1) / 2);
    await useLens();
    await talkTo('amani', PLACES.amaniMarket);
    expect(area.progress.bag).toBe('coins');
    await talkTo('salim', PLACES.salim);
    expect(area.progress.bag).toBe('coins');
    await talkTo('rehema', PLACES.rehema);
    await talkTo('juma', PLACES.juma);
    await talkTo('salim', PLACES.salim);
    expect(area.progress.bag).toBe('bowls');
    await talkTo('amani', PLACES.amaniMarket);
    expect(area.progress.tradeDone).toBe(true);

    // Back to today: the trade map, then Dr. Zawadi's question.
    lens.click();
    tick(40, 0.1);
    await clearTalk();
    expect(document.querySelector('.lcq-match')).toBeTruthy();
    for (const g of TRADE_MAP.goods) {
      byText(g.label)!.click();
      (document.querySelector(`.lcq-target[aria-label="${TRADE_MAP.places[g.from]}"]`) as HTMLButtonElement).click();
    }
    byText('Done')!.click();
    await clearTalk();
    expect(area.progress.tradeMapDone).toBe(true);
    expect(star('town')).toBe(true);

    // The palace road: the thicket, the tide by the cliff, the sea stair.
    goTo(PLACES.zawadiThicket.x - 1, PLACES.zawadiThicket.z);
    await clearTalk();
    expect(area.progress.thicketSeen).toBe(true);
    await setTide('tide2');
    expect(area.progress.cliffLow).toBe(true);
    goTo(PLACES.stairTop.x, PLACES.stairTop.z);
    await clearTalk();
    expect(area.progress.palaceIn).toBe(true);
    expect(area.progress.tools).toContain('lantern');
    expect(area.progress.clues).toContain('stair');

    // The palace clues and the plan.
    await look('pool');
    await look('unfinished');
    await look('store', 0.3);
    await talkTo('zawadi', PLACES.zawadiPalace);
    expect(document.querySelector('.lcq-match')).toBeTruthy();
    const zones = ['stores', 'pool', 'court', 'stair'] as const;
    zones.forEach((z, i) => {
      byText(PLAN.zones[z].label)!.click();
      (document.querySelectorAll('.lcq-target')[i] as HTMLButtonElement).click();
    });
    byText('Done')!.click();
    await clearTalk();
    expect(area.progress.planDone).toBe(true);

    // The palace in 1331, then back to today for the last question.
    goTo(51.5, -6);
    await useLens();
    expect(area.progress.palacePast).toBe(true);
    await useLens();
    expect(star('palace')).toBe(true);
    expect(area.progress.tools).toContain('tideChart');
    expect(saved).not.toBeNull();
    expect(saved!.progress.halfDoneSeen).toBe(true);
    expect(saved!.progress.clues.length).toBe(12);

    // The harbor: the boat on the beach and the wind flag on the pier.
    await look('boat');
    await look('wind');
    // Nahodha Salim in 1331, and his trip planned with the monsoon winds.
    goTo(PLACES.salimHarbor.x, PLACES.salimHarbor.z + 1);
    await useLens();
    await talkTo('salim', PLACES.salimHarbor);
    expect(document.querySelector('.lcq-season')).toBeTruthy();
    byText('Jun')!.click();
    expect(area.progress.seasonDone).toBe(false);
    byText('Apr')!.click();
    byText('Jan')!.click();
    byText('Done')!.click();
    await clearTalk();
    expect(area.progress.seasonDone).toBe(true);
    await useLens();
    expect(star('harbor')).toBe(true);
    expect(area.progress.tools).toContain('boat');

    // The boat trip to Songo Mnara.
    const sail = async (label: string, at: { x: number; z: number }) => {
      goTo(at.x, at.z + 0.3);
      expect(act.textContent).toBe(label);
      act.click();
      await flush();
      tick(80, 0.1);
      await clearTalk();
    };
    await sail(UI.action.sail, PLACES.harborPier);
    expect(area.progress.sailed).toBe(true);
    expect(onSongo(area.player.x, area.player.z)).toBe(true);
    await look('court');
    await look('niche', 0.4);
    await look('cache', -0.4);
    await talkTo('zawadi', PLACES.zawadiSongo);
    expect(document.querySelector('.lcq-match')).toBeTruthy();
    (['court', 'front', 'main', 'inner'] as const).forEach((r, i) => {
      byText(HOUSE.rooms[r].label)!.click();
      (document.querySelectorAll('.lcq-target')[i] as HTMLButtonElement).click();
    });
    byText('Done')!.click();
    await clearTalk();
    expect(area.progress.houseDone).toBe(true);
    goTo((SONGO.house.x0 + SONGO.house.x1) / 2, 53);
    await useLens();
    expect(area.progress.songoPast).toBe(true);
    expect(document.querySelector('.lcq-year')!.textContent).toBe(UI.year.songo);
    await useLens();
    expect(star('songo')).toBe(true);

    // Home again, and Ibn Battuta at the harbor in 1331.
    await sail(UI.action.sailBack, PLACES.songoPier);
    expect(area.progress.homeAgain).toBe(true);
    expect(onSongo(area.player.x, area.player.z)).toBe(false);
    goTo(PLACES.battuta.x, PLACES.battuta.z + 1.5);
    await useLens();
    await talkTo('battuta', PLACES.battuta);
    expect(area.progress.battutaDone).toBe(true);
    await useLens();
    await clearTalk();
    expect(star('finale')).toBe(true);
    // Dr. Zawadi walks along the beach to the museum cases.
    goTo(PLACES.museum.x, PLACES.museum.z + 1.5);
    tick(30 * 25);

    // The museum display, and the end.
    await talkTo('zawadi', PLACES.museum);
    expect(document.querySelector('.lcq-match')).toBeTruthy();
    for (const f of MUSEUM.finds) {
      byText(CLUES[f.id].title)!.click();
      (document.querySelector(`.lcq-target[aria-label="${MUSEUM.cases[f.case]}"]`) as HTMLButtonElement).click();
    }
    byText('Done')!.click();
    await clearTalk();
    expect(area.progress.museumDone).toBe(true);
    expect(document.querySelector('.lcq-done')).toBeTruthy();
    byText(UI.keepExploring)!.click();
    await flush();
    expect(saved!.progress.endSeen).toBe(true);
    // The site's player hears that the game is finished, with the stars as the score.
    await flush();
    expect(finished).toEqual([{ type: 'game-complete', score: 21 }]);
    expect(saved!.progress.clues.length).toBe(17);
    expect(area.progress.talks.length).toBe(7);
  });
});
