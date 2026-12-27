import { describe, expect, it } from 'vitest';
import { openDesk } from '../src/games/story-island/desk';

/** The Writing Desk, played with clicks in a pretend browser page. */

const tick = () => new Promise((r) => setTimeout(r, 0));
const host = () => {
  document.body.innerHTML = '';
  const el = document.createElement('div');
  document.body.append(el);
  return el;
};
const click = (root: ParentNode, sel: string) => {
  const el = root.querySelector(sel) as HTMLElement | null;
  if (!el) throw new Error(`missing ${sel}`);
  el.click();
};
const button = (root: ParentNode, text: string) => {
  const b = [...root.querySelectorAll('button')].find((x) => x.textContent?.startsWith(text));
  if (!b) throw new Error(`no button ${text}`);
  return b as HTMLButtonElement;
};

describe('the Writing Desk', () => {
  it('builds the dock sign from blocks, hints, then delivers at Best', async () => {
    const el = host();
    const done = openDesk(el, 'sign', { level: 2, name: 'Ari', island: 'Maple Cove', showModel: true });
    await tick();
    expect(el.querySelector('.si-model')).toBeTruthy();
    button(el, 'Got it').click();
    const tray = el.querySelector('.si-tray') as HTMLElement;
    // A sentence with the wrong does block gets a nudge, then a hint, then a glowing block.
    click(tray, '[data-id="ferry"]');
    click(tray, '[data-id="stop"]');
    click(tray, '[data-id="period"]');
    for (let i = 0; i < 3; i++) button(el, 'Check my writing').click();
    expect(el.querySelector('.si-feedback')?.textContent).toContain('Nana Ife says');
    expect(el.querySelector('.si-tray .si-show')?.getAttribute('data-id')).toBe('stops');
    button(el, 'Start over').click();
    for (const id of ['ferry', 'stops', 'here', 'morning', 'period']) click(tray, `[data-id="${id}"]`);
    expect(el.querySelector('.si-board')?.textContent).toContain('The ferry');
    button(el, 'Check my writing').click();
    expect(el.querySelector('.si-rating')?.textContent).toContain('Best');
    button(el, 'Deliver').click();
    const res = await done;
    expect(res).toEqual({ lines: ['The ferry stops here every morning.'], rating: 3 });
  });

  it('puts recipe steps in order with time words', async () => {
    const el = host();
    const done = openDesk(el, 'recipe', { level: 1, name: 'Ari', island: 'Maple Cove', showModel: false });
    await tick();
    for (const id of ['mix', 'knead', 'rise', 'bake']) click(el, `.si-strips [data-id="${id}"]`);
    button(el, 'Check my writing').click();
    expect(el.querySelector('.si-rating')?.textContent).toContain('Works');
    const words = ['First', 'Next', 'Then', 'Finally'];
    el.querySelectorAll('select').forEach((s, i) => {
      (s as HTMLSelectElement).value = words[i];
      s.dispatchEvent(new Event('change'));
    });
    button(el, 'Check my writing').click();
    expect(el.querySelector('.si-rating')?.textContent).toContain('Best');
    button(el, 'Deliver').click();
    const res = await done;
    expect(res?.lines[0]).toBe('First, mix flour, water, salt and yeast in a bowl.');
    expect(res?.lines).toHaveLength(4);
  });

  it('builds a thank-you note and signs it with the player name', async () => {
    const el = host();
    const done = openDesk(el, 'note', { level: 2, name: 'Kai', island: 'Coral Bay', showModel: false });
    await tick();
    for (const id of ['dear', 'thanks', 'bike', 'neighbor']) click(el, `.si-letter-choices [data-id="${id}"]`);
    button(el, 'Check my writing').click();
    expect(el.querySelector('.si-feedback')?.textContent).toContain('My cousin has a red bike.');
    click(el, '.si-letter-choices [data-id="bike"]');
    click(el, '.si-letter-choices [data-id="bread"]');
    expect(el.querySelector('.si-paper')?.textContent).toContain('Day 1 on Coral Bay');
    button(el, 'Check my writing').click();
    expect(el.querySelector('.si-rating')?.textContent).toContain('Best');
    button(el, 'Deliver').click();
    const res = await done;
    expect(res?.lines).toEqual(['Dear Nana Ife,', 'Thank you for the welcome basket.', 'The mango bread was still warm, and it was delicious.', 'Your new neighbor,', 'Kai']);
  });

  it('gives nothing back when closed', async () => {
    const el = host();
    const done = openDesk(el, 'sign', { level: 1, name: 'Ari', island: 'Maple Cove', showModel: false });
    await tick();
    button(el, 'Close').click();
    expect(await done).toBe(null);
  });
});
