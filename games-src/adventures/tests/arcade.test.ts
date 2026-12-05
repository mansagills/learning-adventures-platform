import { afterEach, describe, expect, it, vi } from 'vitest';
import { arcadePanel, arcadeReady, arcadeStart, cleanInitials, formatScore, qualifies } from '../src/kit/arcade/arcade';

const rows = (scores: number[]) => scores.map((score, i) => ({ rank: i + 1, initials: 'ABC', score }));

describe('arcade high scores (kit)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    history.replaceState(null, '', '/');
    localStorage.clear();
  });

  it('formats points and times', () => {
    expect(formatScore(1234, 'points')).toBe('1,234');
    expect(formatScore(83.4, 'time', 1)).toBe('1:23.4');
    expect(formatScore(65.04, 'time', 1)).toBe('1:05.0');
    expect(formatScore(42.5, 'time', 1)).toBe('42.5 s');
  });

  it('knows when a score makes the top 10', () => {
    expect(qualifies([], 1, 'points')).toBe(true);
    expect(qualifies([], 0, 'points')).toBe(false);
    const ten = rows([20, 19, 18, 17, 16, 15, 14, 13, 12, 11]);
    expect(qualifies(ten, 11, 'points')).toBe(false);
    expect(qualifies(ten, 12, 'points')).toBe(true);
    const times = rows([60, 61, 62, 63, 64, 65, 66, 67, 68, 69]);
    expect(qualifies(times, 69, 'time')).toBe(false);
    expect(qualifies(times, 68.9, 'time')).toBe(true);
  });

  it('keeps initials to three letters A to Z', () => {
    expect(cleanInitials('ab1c!d')).toBe('ABC');
    expect(cleanInitials('é z')).toBe('Z');
  });

  it('stays hidden when the website has no high scores', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ enabled: false, board: {} }), { status: 200 })));
    const box = arcadePanel(arcadeStart('time-attack-clock'), 12, { unit: 'clocks' });
    expect(await arcadeReady(box)).toBe(false);
    expect(box.hidden).toBe(true);
  });

  it('stays hidden with no website at all', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new Error('offline');
    }));
    const box = arcadePanel(arcadeStart('math-dash'), 500);
    expect(await arcadeReady(box)).toBe(false);
  });

  it('asks for initials on the pretend board and saves on this device', async () => {
    history.replaceState(null, '', '/?arcade=demo');
    const box = arcadePanel(arcadeStart('time-attack-clock'), 99, { unit: 'clocks' });
    document.body.append(box);
    expect(await arcadeReady(box)).toBe(true);
    const input = box.querySelector<HTMLInputElement>('.arc-input')!;
    expect(input).toBeTruthy();
    input.value = 'zo3e';
    input.dispatchEvent(new Event('input'));
    expect(input.value).toBe('ZOE');
    box.querySelector<HTMLButtonElement>('.arc-save')!.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(box.querySelector('.arc-li.me')?.textContent).toContain('ZOE');
    expect(box.textContent).toMatch(/number \d+ this week/);
    box.remove();
  });
});
