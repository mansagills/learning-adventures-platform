// @vitest-environment jsdom
/**
 * A smoke test of the whole Lost City Quest test area in a fake browser,
 * with the 3D drawing stubbed out (there is no WebGL here): make your
 * explorer, the three beach clues, the tide chart, the reef, the dome clue
 * and puzzle, the Story Lens to 1331, Amani and the end card.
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

import { startTestArea } from '../src/games/lost-city-quest/play';
import { CLUES, UI } from '../src/games/lost-city-quest/content';
import { PLACES, REEF, spotsFor } from '../src/games/lost-city-quest/island';
import type { ClueId } from '../src/games/lost-city-quest/content';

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

/** Click through talk lines, answering a question with `right` when it shows. */
async function clearTalk(right?: string) {
  for (let i = 0; i < 80; i++) {
    await flush(2);
    const box = document.querySelector('.dialogue') as HTMLElement | null;
    if (!box) break;
    const answer = right ? byText(right, box) : undefined;
    if (answer && !answer.disabled) answer.click();
    else box.click();
  }
  await flush(4);
}

const rightAnswer = (id: ClueId) => CLUES[id].question.options.find((o) => o.correct)!.text;

describe('Lost City Quest test area (smoke test)', () => {
  it('plays from the beach to Kilwa in 1331', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const area = startTestArea(host);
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
    // The three beach clues.
    for (const id of ['coral', 'lime', 'bowl'] as ClueId[]) {
      goTo(spot(id).x, spot(id).z + 0.8);
      expect(act.textContent).toBe(UI.action[id]);
      act.click();
      await clearTalk(rightAnswer(id));
      expect(area.progress.clues).toContain(id);
    }
    // The tide chart: a high tide first, then 6 AM.
    goTo(PLACES.tideBoard.x, PLACES.tideBoard.z + 1.1);
    expect(act.textContent).toBe(UI.action.tide);
    act.click();
    await clearTalk();
    expect(document.querySelector('.lcq-tide')).toBeTruthy();
    byText('12 PM')!.click();
    expect(area.progress.tideLow).toBe(false);
    byText('6 AM')!.click();
    expect(area.progress.tideLow).toBe(true);
    byText(UI.tideClose)!.click();
    await clearTalk();
    tick(30);
    // The reef.
    goTo(REEF.x - 0.5, REEF.z);
    expect(act.textContent).toBe(UI.action.reef);
    act.click();
    await clearTalk(rightAnswer('reef'));
    expect(area.progress.clues).toContain('reef');
    // The dome clue and puzzle.
    goTo(PLACES.domeRoom.x, PLACES.domeRoom.z + 0.6);
    expect(act.textContent).toBe(UI.action.dome);
    act.click();
    await clearTalk(rightAnswer('dome'));
    expect(document.querySelector('.lcq-dome')).toBeTruthy();
    const part = (id: string) => document.querySelector(`[data-part="${id}"]`) as HTMLButtonElement;
    part('dome').click();
    part('room').click();
    part('arches').click();
    part('dome').click();
    byText('Done')!.click();
    await clearTalk();
    expect(area.progress.domeSolved).toBe(true);
    expect(area.progress.hasLens).toBe(true);
    // The Story Lens to 1331.
    tick(2);
    const lens = document.querySelector('.lcq-lens-btn') as HTMLButtonElement;
    expect(lens.hidden).toBe(false);
    lens.click();
    tick(40, 0.1);
    await clearTalk();
    expect(area.progress.sawPast).toBe(true);
    expect(document.querySelector('.lcq-year')!.textContent).toBe(UI.year.past);
    expect(document.querySelector('.lcq-done')).toBeTruthy();
    byText(UI.keepExploring)!.click();
    await flush();
    // Amani is there to talk to in 1331.
    goTo(PLACES.amani.x, PLACES.amani.z + 1);
    expect(act.textContent).toBe(UI.action.amani);
    // And the lens goes back to today.
    lens.click();
    tick(40, 0.1);
    await clearTalk();
    expect(document.querySelector('.lcq-year')!.textContent).toBe(UI.year.today);
  });
});
