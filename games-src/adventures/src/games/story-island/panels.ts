import { audio } from '../../kit/systems/audio';
import { h, Modal } from '../../kit/ui/dom';
import { ISLAND_WORDS, LEVELS, PLAYER_NAMES, REQUESTS, type TaskId } from './content';
import { HAIRS, SHIRTS, SKINS, stars, type Look, type SiSave } from './progress';
import { RATING_WORD } from './writing';

/**
 * The cards around the game: moving in (pick a name, a look, the island's
 * name and how much challenge), the Writing Journal, and the end of the
 * test area. Every choice is a button or a list, never a text box.
 */

const hex = (n: number) => `#${n.toString(16).padStart(6, '0')}`;

function choiceRow<T>(label: string, items: readonly T[], current: T, show: (v: T) => { text?: string; color?: number; aria: string }, onPick: (v: T) => void): HTMLElement {
  const row = h('div', { class: 'si-choices', role: 'radiogroup', 'aria-label': label });
  const btns = items.map((v) => {
    const s = show(v);
    const b = h('button', {
      class: `si-choice${s.color !== undefined ? ' swatch' : ''}`,
      type: 'button',
      role: 'radio',
      'aria-checked': String(v === current),
      'aria-label': s.aria,
      text: s.text ?? '',
      style: s.color !== undefined ? `--sw:${hex(s.color)}` : undefined,
      onclick: () => {
        btns.forEach((x) => x.setAttribute('aria-checked', 'false'));
        b.setAttribute('aria-checked', 'true');
        audio.click();
        onPick(v);
      },
    });
    return b;
  });
  row.append(...btns);
  return h('div', { class: 'si-field' }, h('p', { class: 'si-label', text: label }), row);
}

/** Moving to the island: returns the player's picks. `preview` lets the 3D player change as they pick. */
export function moveInCard(host: HTMLElement, save: SiSave, preview: (look: Look) => void): Promise<void> {
  return new Promise((resolve) => {
    const look = { ...save.look };
    const islandEl = h('p', { class: 'si-island-name', 'aria-live': 'polite', text: `${save.island[0]} ${save.island[1]}` });
    const refreshIsland = () => (islandEl.textContent = `${save.island[0]} ${save.island[1]}`);
    const body = h(
      'div',
      { class: 'panel modal si-card-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'si-move-title' },
      h('header', {}, h('h2', { id: 'si-move-title', text: 'Welcome to your new island!' })),
      h(
        'div',
        { class: 'content' },
        h('p', { text: 'You just moved here. Pick your name and look, and give the island a name.' }),
        choiceRow('Your name', PLAYER_NAMES, save.name, (n) => ({ text: n, aria: n }), (n) => (save.name = n)),
        choiceRow('Skin', SKINS, look.skin, (c) => ({ color: c, aria: `Skin tone ${SKINS.indexOf(c) + 1}` }), (c) => {
          look.skin = c;
          preview(look);
        }),
        choiceRow('Shirt', SHIRTS, look.shirt, (c) => ({ color: c, aria: `Shirt color ${SHIRTS.indexOf(c) + 1}` }), (c) => {
          look.shirt = c;
          preview(look);
        }),
        choiceRow('Hair', HAIRS, look.hair, (v) => ({ text: v === 'cap' ? 'Cap' : v === 'puffs' ? 'Puffs' : v === 'bun' ? 'Bun' : 'Short', aria: v }), (v) => {
          look.hair = v;
          preview(look);
        }),
        h('p', { class: 'si-label', text: 'Island name (pick two word tiles)' }),
        islandEl,
        choiceRow('First word', ISLAND_WORDS[0], save.island[0], (w) => ({ text: w, aria: w }), (w) => {
          save.island[0] = w;
          refreshIsland();
        }),
        choiceRow('Second word', ISLAND_WORDS[1], save.island[1], (w) => ({ text: w, aria: w }), (w) => {
          save.island[1] = w;
          refreshIsland();
        }),
        choiceRow('How much challenge?', LEVELS.map((l) => l.id), save.level, (id) => ({ text: LEVELS.find((l) => l.id === id)!.label, aria: `${LEVELS.find((l) => l.id === id)!.label}: ${LEVELS.find((l) => l.id === id)!.note}` }), (id) => (save.level = id)),
      ),
    );
    const go = h('button', {
      class: 'btn primary si-wide',
      type: 'button',
      text: 'Move in',
      onclick: () => {
        save.look = look;
        modal.close();
      },
    });
    body.append(h('div', { class: 'si-card-foot' }, go));
    const modal = new Modal(host, body, () => resolve(), { closeOnBackdrop: false, escapeCloses: false });
  });
}

/** The Writing Journal: every finished piece, with its stars. */
export function journalCard(host: HTMLElement, save: SiSave): void {
  const order: TaskId[] = ['sign', 'recipe', 'note'];
  const done = order.filter((t) => save.pieces[t]);
  const body = h(
    'div',
    { class: 'panel modal si-card-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'si-journal-title' },
    h('header', {}, h('h2', { id: 'si-journal-title', text: 'Writing Journal' })),
    h(
      'div',
      { class: 'content' },
      h('p', { text: `${save.name}, ${save.glass} sea glass, ${stars(save)} stars` }),
      ...(done.length
        ? done.map((t) => {
            const p = save.pieces[t]!;
            return h(
              'article',
              { class: 'si-entry' },
              h('h3', { text: `${REQUESTS[t].title} (${RATING_WORD[p.rating]})` }),
              h('div', { class: 'si-stars', 'aria-label': `${p.rating} of 3 stars` }, ...[1, 2, 3].map((n) => h('span', { class: n <= p.rating ? 'on' : '', 'aria-hidden': 'true', text: '\u2605' }))),
              ...p.lines.map((l) => h('p', { class: 'si-entry-line', text: l })),
            );
          })
        : [h('p', { class: 'si-empty', text: 'Nothing here yet. Your finished writing will be kept here.' })]),
    ),
  );
  const close = h('button', { class: 'btn si-wide', type: 'button', text: 'Close', onclick: () => modal.close() });
  body.append(h('div', { class: 'si-card-foot' }, close));
  const modal = new Modal(host, body);
}

/** The end of the test area. */
export function doneCard(host: HTMLElement, save: SiSave): Promise<void> {
  return new Promise((resolve) => {
    const body = h(
      'div',
      { class: 'panel modal si-card-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'si-done-title' },
      h('header', {}, h('h2', { id: 'si-done-title', text: 'The first day is done!' })),
      h(
        'div',
        { class: 'content' },
        h('p', { text: `You earned ${stars(save)} of 9 stars and ${save.glass} sea glass.` }),
        h('p', { text: 'Your sign is on the dock, Tomas\u2019s card is on his wall, and your note is by Nana\u2019s window.' }),
        h('p', { class: 'si-tip', text: 'This is the end of the test area. In the full game, Bakery Lane and the Tide Pools open next, with letters, menus and a shop for decorating.' }),
      ),
    );
    const ok = h('button', { class: 'btn primary si-wide', type: 'button', text: 'Keep exploring', onclick: () => modal.close() });
    body.append(h('div', { class: 'si-card-foot' }, ok));
    const modal = new Modal(host, body, () => resolve());
  });
}
