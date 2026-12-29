// @vitest-environment jsdom
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { GATE_ITEMS } from '../src/games/word-dash/content';
import { startDash, type DashResult } from '../src/games/word-dash/race';

/**
 * A smoke test of the Word Dash race screen in a fake browser (no WebGL
 * here, so the renderer is stubbed): the start card, the countdown, the gate
 * signs and their door buttons, a wrong door's why line, and the finish card.
 */

const frames: Array<(dt: number, t: number) => void> = [];

vi.mock('../src/kit/render/lowpolyRenderer', () => {
  class LowpolyRenderer {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera();
    sun = new THREE.DirectionalLight();
    hemi = new THREE.HemisphereLight();
    renderer = { domElement: document.createElement('canvas'), dispose() {}, forceContextLoss() {} };
    constructor(host: HTMLElement) {
      host.append(this.renderer.domElement);
    }
    onFrame(fn: (dt: number, t: number) => void) {
      frames.push(fn);
    }
    start() {}
    stop() {}
    dispose() {
      this.renderer.domElement.remove();
    }
    centerShadows() {}
    toScreen() {
      return { x: 10, y: 10, visible: true };
    }
  }
  return { LowpolyRenderer, LIGHTING: { day: {}, evening: {} } };
});
vi.mock('../src/kit/world/lowpoly/portrait', () => ({ portrait: () => 'data:image/png;base64,' }));

function tick(seconds: number, each?: () => void) {
  const dt = 1 / 30;
  for (let i = 0; i < seconds / dt; i++) {
    for (const f of frames) f(dt, i * dt);
    each?.();
  }
}

describe('the Word Dash race screen', () => {
  it('runs from the start card through every gate to the finish card', { timeout: 30000 }, async () => {
    const stage = document.createElement('div');
    const ui = document.createElement('div');
    document.body.append(stage, ui);
    const race = startDash(stage, ui, { level: 2, lighting: {} as never, seed: 3 });
    expect(ui.querySelector('.wd-intro')).not.toBeNull();
    race.start();
    expect(ui.querySelector('.wd-intro')).toBeNull();
    tick(3);
    expect(race.phase).toBe('race');
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    let signsSeen = 0;
    let wrongTried = false;
    let whySeen = false;
    let lastGate: number | null = null;
    tick(150, () => {
      if (race.finished) return;
      if (race.gate !== null && race.gate !== lastGate) {
        lastGate = race.gate;
        signsSeen++;
        const buttons = ui.querySelectorAll('.wd-sign-doors .wd-door');
        expect(buttons.length).toBe(3);
        expect(ui.querySelector('.wd-sign')!.classList.contains('hide')).toBe(false);
        // Try a wrong door at the first gate, the right one after.
        if (!wrongTried) {
          wrongTried = true;
          (buttons[(race.right! + 1) % 3] as HTMLButtonElement).click();
        } else (buttons[race.right!] as HTMLButtonElement).click();
      }
      if (ui.querySelector('.wd-toast.why')) whySeen = true;
      // After a wrong door, go for the right one.
      if (whySeen && race.gate === 0 && race.right !== null) race.pick(race.right);
    });
    expect(signsSeen).toBe(3);
    expect(whySeen).toBe(true);
    expect(race.finished).toBe(true);
    // The finish card comes up a moment after the line.
    await new Promise((r) => setTimeout(r, 1500));
    expect(ui.querySelector('.wd-finish h2')?.textContent).toMatch(/place/);
    expect(ui.querySelectorAll('.wd-review li')).toHaveLength(3);
    expect(ui.querySelectorAll('.wd-review li.clean')).toHaveLength(2);
    race.destroy();
    expect(ui.children).toHaveLength(0);
  });

  it('runs a practice lap with just one missed gate, and keeps every result from the moment the child finishes', { timeout: 30000 }, async () => {
    frames.length = 0;
    const stage = document.createElement('div');
    const ui = document.createElement('div');
    document.body.append(stage, ui);
    const item = GATE_ITEMS.find((g) => g.kind === 'meaning' && g.level === 1)!;
    let got: DashResult | null = null;
    const race = startDash(stage, ui, { level: 1, lighting: {} as never, seed: 5, items: [item], buttons: [{ id: 'hub', label: 'Back', main: true }], onDone: (r) => (got = r) });
    expect(race.sim.gates).toHaveLength(1);
    expect(race.sim.runners).toHaveLength(1);
    race.start();
    tick(3);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    tick(90, () => {
      if (!race.finished && race.gate !== null && race.right !== null) race.pick(race.right);
    });
    window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowUp' }));
    expect(race.finished).toBe(true);
    await new Promise((r) => setTimeout(r, 1500));
    expect(ui.querySelectorAll('.wd-review li')).toHaveLength(1);
    (ui.querySelector('.wd-finish [data-action="hub"]') as HTMLButtonElement).click();
    expect(got!.practice).toBe(true);
    expect(got!.passed.map((g) => g.id)).toEqual([item.id]);
    race.destroy();
  });

  it('gives the same show results however long the finish card stays open', { timeout: 30000 }, async () => {
    const run = async (wait: number) => {
      frames.length = 0;
      const stage = document.createElement('div');
      const ui = document.createElement('div');
      document.body.append(stage, ui);
      let got: DashResult | null = null;
      const race = startDash(stage, ui, { level: 1, lighting: {} as never, seed: 8, onDone: (r) => (got = r) });
      race.start();
      tick(3);
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
      let last: number | null = null;
      tick(120, () => {
        if (race.finished) return;
        if (race.gate !== null && race.gate !== last && race.right !== null) {
          last = race.gate;
          race.pick(race.right);
        }
      });
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowUp' }));
      await new Promise((r) => setTimeout(r, 1500));
      // The other runners keep running behind the finish card.
      tick(wait);
      (ui.querySelector('.wd-finish .wd-btn-main') as HTMLButtonElement).click();
      race.destroy();
      return got!.all;
    };
    const soon = await run(0);
    const late = await run(40);
    expect(late).toEqual(soon);
  });
});
