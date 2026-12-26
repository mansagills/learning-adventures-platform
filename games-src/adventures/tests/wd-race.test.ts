// @vitest-environment jsdom
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { startDash } from '../src/games/word-dash/race';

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
});
