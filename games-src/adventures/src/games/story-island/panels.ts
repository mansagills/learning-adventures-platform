import { audio } from '../../kit/systems/audio';
import { h, Modal } from '../../kit/ui/dom';
import { DECOR, ISLAND_WORDS, LEVELS, PLAYER_NAMES, STAGE_NAMES } from './content';
import { growth, HAIRS, SHIRTS, SKINS, stars, type Look, type SiSave } from './progress';
import { REQUESTS, type RequestDef } from './requests';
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
  const done = REQUESTS.filter((r) => save.pieces[r.id] && save.jobs[r.id] === 'done');
  const st = stars(save);
  const body = h(
    'div',
    { class: 'panel modal si-card-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'si-journal-title' },
    h('header', {}, h('h2', { id: 'si-journal-title', text: 'Writing Journal' })),
    h(
      'div',
      { class: 'content' },
      h('p', { text: `${save.name}: ${done.length} pieces, ${st.got} stars, ${save.glass} sea glass. The island is a ${STAGE_NAMES[growth(save)]}.` }),
      ...(done.length
        ? [...done].reverse().map((r) => {
            const p = save.pieces[r.id]!;
            return h(
              'article',
              { class: 'si-entry' },
              h('h3', { text: `Day ${r.day}: ${r.title} (${RATING_WORD[p.rating]})` }),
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

/** Pick which job to write when more than one is waiting. */
export function pickJobCard(host: HTMLElement, jobs: RequestDef[]): Promise<RequestDef | null> {
  return new Promise((resolve) => {
    let picked: RequestDef | null = null;
    const body = h(
      'div',
      { class: 'panel modal si-card-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'si-pick-title' },
      h('header', {}, h('h2', { id: 'si-pick-title', text: 'Which piece do you want to write?' })),
      h(
        'div',
        { class: 'content si-pick' },
        ...jobs.map((j, i) =>
          h(
            'button',
            {
              class: 'btn si-pick-btn',
              type: 'button',
              'data-autofocus': i === 0 ? true : undefined,
              onclick: () => {
                picked = j;
                modal.close();
              },
            },
            h('strong', { text: j.title }),
            h('span', { text: `For: ${j.reader}` }),
          ),
        ),
      ),
    );
    body.append(h('div', { class: 'si-card-foot' }, h('button', { class: 'btn', type: 'button', text: 'Not now', onclick: () => modal.close() })));
    const modal = new Modal(host, body, () => resolve(picked));
  });
}

/** Gully's shop: buy decorations with sea glass. Each goes to its own spot by your house. */
export function shopCard(host: HTMLElement, save: SiSave, buy: (id: string) => void): Promise<void> {
  return new Promise((resolve) => {
    const list = h('div', { class: 'si-shop' });
    const glassEl = h('p', { class: 'si-island-name' });
    const draw = () => {
      glassEl.textContent = `You have ${save.glass} sea glass`;
      list.replaceChildren(
        ...DECOR.map((d) => {
          const owned = save.decor.includes(d.id);
          return h(
            'div',
            { class: 'si-shop-row' },
            h('span', { text: d.name }),
            h('span', { class: 'si-cost', text: owned ? 'At your house' : `${d.cost} sea glass` }),
            owned
              ? ''
              : h('button', {
                  class: 'btn small primary',
                  type: 'button',
                  text: 'Trade',
                  disabled: save.glass < d.cost,
                  'aria-label': `Trade ${d.cost} sea glass for ${d.name}`,
                  onclick: () => {
                    buy(d.id);
                    draw();
                  },
                }),
          );
        }),
      );
    };
    const body = h(
      'div',
      { class: 'panel modal si-card-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'si-shop-title' },
      h('header', {}, h('h2', { id: 'si-shop-title', text: 'Gully\u2019s shop' })),
      h('div', { class: 'content' }, h('p', { text: 'Trade sea glass for things to make your house cozy. They appear around your house right away. Better writing earns more sea glass.' }), glassEl, list),
    );
    draw();
    body.append(h('div', { class: 'si-card-foot' }, h('button', { class: 'btn si-wide', type: 'button', text: 'Done', onclick: () => modal.close() })));
    const modal = new Modal(host, body, () => resolve());
  });
}

/** The start of a new day. */
export function dayCard(host: HTMLElement, day: number, stage: string): Promise<void> {
  return new Promise((resolve) => {
    const body = h(
      'div',
      { class: 'panel modal si-card-modal si-day', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'si-day-title' },
      h('header', {}, h('h2', { id: 'si-day-title', text: `Day ${day}` })),
      h('div', { class: 'content' }, h('p', { class: 'si-island-name', text: stage }), h('p', { text: 'A new morning on the island. Gully has the mail!' })),
    );
    body.append(h('div', { class: 'si-card-foot' }, h('button', { class: 'btn primary si-wide', type: 'button', text: 'Good morning!', 'data-autofocus': true, onclick: () => modal.close() })));
    const modal = new Modal(host, body, () => resolve());
  });
}

/** The end of the Story Festival. */
export function doneCard(host: HTMLElement, save: SiSave): Promise<void> {
  return new Promise((resolve) => {
    const st = stars(save);
    const body = h(
      'div',
      { class: 'panel modal si-card-modal', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'si-done-title' },
      h('header', {}, h('h2', { id: 'si-done-title', text: 'Happy Story Festival!' })),
      h(
        'div',
        { class: 'content' },
        h('p', { text: `You wrote ${REQUESTS.length} pieces for your neighbors and earned ${st.got} of ${st.of} stars.` }),
        h('p', { text: 'Your words are all over the island: on the dock, at the tide pools, on Orchard Hill and at the lighthouse.' }),
        h('p', { class: 'si-tip', text: 'You can keep exploring, decorate your house, and reread everything in your Writing Journal. To play again from day 1, use New game on the title screen.' }),
      ),
    );
    const ok = h('button', { class: 'btn primary si-wide', type: 'button', text: 'Keep exploring', onclick: () => modal.close() });
    body.append(h('div', { class: 'si-card-foot' }, ok));
    const modal = new Modal(host, body, () => resolve());
  });
}
