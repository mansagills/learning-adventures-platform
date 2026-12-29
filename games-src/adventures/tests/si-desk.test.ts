import { describe, expect, it } from 'vitest';
import { openDesk } from '../src/games/story-island/desk';
import { REQUEST } from '../src/games/story-island/requests';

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
    const done = openDesk(el, REQUEST.sign, { level: 2, name: 'Ari', island: 'Maple Cove', showModel: true });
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
    expect(res).toMatchObject({ lines: ['The ferry stops here every morning.'], rating: 3 });
    expect(res?.misses).toBeGreaterThan(0);
  });

  it('puts recipe steps in order with time words', async () => {
    const el = host();
    const done = openDesk(el, REQUEST.recipe, { level: 1, name: 'Ari', island: 'Maple Cove', showModel: false });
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
    const done = openDesk(el, REQUEST.note, { level: 2, name: 'Kai', island: 'Coral Bay', showModel: false });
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
    const done = openDesk(el, REQUEST.sign, { level: 1, name: 'Ari', island: 'Maple Cove', showModel: false });
    await tick();
    button(el, 'Close').click();
    expect(await done).toBe(null);
  });

  it('joins two short ideas with a joining word', async () => {
    const el = host();
    const task = REQUEST.menu.task;
    if (task.kind !== 'join') throw new Error('menu is a join task');
    const done = openDesk(el, REQUEST.menu, { level: 2, name: 'Ari', island: 'Maple Cove', showModel: false });
    await tick();
    const rows = [...el.querySelectorAll('.si-join-row')];
    expect(rows).toHaveLength(task.lines);
    const set = (s: Element, v: string) => {
      (s as HTMLSelectElement).value = v;
      s.dispatchEvent(new Event('change'));
    };
    // A wrong joining word gets feedback.
    const [l0, w0, r0] = rows[0].querySelectorAll('select');
    set(l0, 'warm');
    set(w0, 'because');
    set(r0, 'soft');
    expect(el.querySelector('.si-join-out')?.textContent).toContain('because');
    button(el, 'Check my writing').click();
    expect(el.querySelector('.si-rating')).toBeFalsy();
    set(el.querySelectorAll('.si-join-row')[0].querySelectorAll('select')[1], 'and');
    const [l1, w1, r1] = el.querySelectorAll('.si-join-row')[1].querySelectorAll('select');
    set(l1, 'warm');
    set(w1, 'but');
    set(r1, 'closed');
    button(el, 'Check my writing').click();
    expect(el.querySelector('.si-rating')?.textContent).toContain('Best');
    button(el, 'Deliver').click();
    const res = await done;
    expect(res?.lines).toEqual(['Our rolls are warm, and they are soft inside.', 'Our rolls are warm, but we close on rainy days.']);
  });

  it('builds a bedtime story whose strips name the picked character', async () => {
    const el = host();
    const done = openDesk(el, REQUEST.bedtime, { level: 2, name: 'Ari', island: 'Maple Cove', showModel: false });
    await tick();
    const pick = (id: string) => click(el, `.si-letter-choices [data-id="${id}"]`);
    const ids = [...el.querySelectorAll('.si-letter-choices [data-id]')].map((b) => b.getAttribute('data-id'));
    expect(ids.length).toBeGreaterThan(8);
    const task = REQUEST.bedtime.task;
    if (task.kind !== 'story') throw new Error('bedtime is a story');
    const crab = task.characters.find((c) => c.name === 'Pip')!;
    pick(crab.id);
    expect(el.querySelector('.si-letter-choices')?.textContent).toContain('Pip');
    button(el, 'Close').click();
    expect(await done).toBe(null);
  });
});
