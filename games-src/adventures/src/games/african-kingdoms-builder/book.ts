import { audio } from '../../kit/systems/audio';
import { speak, stopSpeaking } from '../../kit/systems/speech';
import { h, Modal } from '../../kit/ui/dom';
import { PLAYABLE } from './chapters';
import { TRADE_MAP } from './tradeMap';
import { CHAPTERS, type Chapter } from './content';
import { ICONS } from './icons';
import type { AkbSave, ChapterId } from './save';
import type { ChapterDef, Milestone } from './types';

/**
 * The Griot's Book: every story card the child has earned, chapter by
 * chapter, with its "How do we know?" evidence, and one treasure for each
 * chapter finished. Griots keep history by heart; this book is Jeli Awa's
 * way of keeping the child's journey.
 */

export interface Treasure {
  name: string;
  text: string;
  icon: string;
}

/** One treasure per chapter, earned at its Golden Age. Each is a real kind of object from that people. */
export const TREASURES: Record<ChapterDef['id'], Treasure> = {
  egypt: { name: 'A reed pen and papyrus', text: 'Scribes wrote with pens cut from reeds, dipped in ink made from soot.', icon: 'tr_pen' },
  kush: { name: 'An iron hoe', text: 'Iron tools from Meroë helped farmers dig and weed their fields.', icon: 'tr_hoe' },
  aksum: { name: 'A gold coin of Aksum', text: 'Aksum’s coins showed the king’s name and picture, in gold, silver or bronze.', icon: 'tr_coin' },
  zimbabwe: { name: 'A soapstone bird', text: 'Eight birds carved from soapstone stood on pillars at Great Zimbabwe. One is on the flag of Zimbabwe today.', icon: 'tr_bird' },
  mali: { name: 'A handwritten book', text: 'Families in Timbuktu kept old handwritten books safe for hundreds of years.', icon: 'tr_book' },
  dogon: { name: 'A carved granary door', text: 'Dogon granary doors are often carved with rows of figures of the ancestors.', icon: 'tr_door' },
  zulu: { name: 'A beaded message', text: 'Zulu beadwork can carry a message: each color and pattern means something.', icon: 'tr_beads' },
  maasai: { name: 'A beaded collar', text: 'Maasai women make wide, round beaded collars. The colors and patterns can say something about the person who wears it.', icon: 'tr_collar' },
};

export interface BookCard {
  milestone: string;
  card: Milestone['card'];
  earned: boolean;
}

export interface BookChapter {
  chapter: Chapter;
  def: ChapterDef | null;
  /** Can the child play it yet? */
  open: boolean;
  done: boolean;
  cards: BookCard[];
}

/** What the book shows, worked out from the save (pure, so it can be tested). */
export function bookPages(save: AkbSave): BookChapter[] {
  return CHAPTERS.map((chapter) => {
    const d = PLAYABLE.find((c) => c.id === chapter.id) ?? null;
    const id = chapter.id as ChapterId;
    const open = !!d && save.open.includes(id);
    const done = !!d && save.done.includes(id);
    const cards = d
      ? d.milestones.map((m, i) => ({
          milestone: m.name,
          card: m.card,
          // The village card comes with arriving; the others when a milestone is reached.
          earned: save.cards.includes(m.card.title) || (i === 0 && (open && (!!save.towns[id] || done))),
        }))
      : [];
    return { chapter, def: d, open, done, cards };
  });
}

export function bookCount(save: AkbSave): { earned: number; total: number } {
  const pages = bookPages(save);
  return {
    earned: pages.reduce((n, p) => n + p.cards.filter((c) => c.earned).length, 0),
    total: pages.reduce((n, p) => n + p.cards.length, 0),
  };
}

function icon(name: string): HTMLElement {
  const s = document.createElement('span');
  s.innerHTML = ICONS[name] ?? '';
  const el = s.firstElementChild as HTMLElement;
  el.setAttribute('aria-hidden', 'true');
  return el;
}

function years(c: Chapter): string {
  const y = (v: number) => (v < 0 ? `${-v} BCE` : `${v} CE`);
  return c.today ? `From about ${y(c.from)}; they live on today` : `About ${y(c.from)} to ${y(c.to)}`;
}

/** Open the book over the map. */
export function openBook(host: HTMLElement, save: AkbSave, awaPic: string): void {
  audio.open();
  const pages = bookPages(save);
  const count = bookCount(save);
  const start = Math.max(
    0,
    pages.findIndex((p) => p.open && !p.done),
  );
  let current = start;
  const close = h('button', { class: 'akb-icon-btn', type: 'button', 'aria-label': 'Close the book', title: 'Close', 'data-action': 'book-close' });
  close.append(icon('close'));
  const tabs = h('div', { class: 'akb-book-tabs', role: 'tablist', 'aria-label': 'Chapters' });
  const page = h('div', { class: 'akb-book-page', role: 'tabpanel' });
  const root = h(
    'div',
    { class: 'akb-card-modal akb-book akb-panel', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'akb-book-h' },
    h(
      'div',
      { class: 'akb-book-head' },
      h('img', { src: awaPic, alt: '' }),
      h('div', {}, h('h2', { id: 'akb-book-h' }, icon('book'), 'The Griot’s Book'), h('p', {}, 'Griots keep history by heart and pass it on. I keep every story you earn here.')),
      close,
    ),
    h('p', { class: 'akb-book-count', 'data-count': count.earned }, `${count.earned} of ${count.total} story cards`),
    save.tradeMapDone
      ? h('div', { class: 'akb-treasure' }, icon('map'), h('div', {}, h('b', {}, `${TRADE_MAP.title}: ${TRADE_MAP.card.title}`), h('p', {}, TRADE_MAP.card.text)))
      : h('span', { hidden: true }),
    tabs,
    page,
  );

  const render = () => {
    tabs.replaceChildren(
      ...pages.map((p, i) => {
        const n = p.cards.filter((c) => c.earned).length;
        const t = h(
          'button',
          {
            class: `akb-book-tab${i === current ? ' on' : ''}${p.open ? '' : ' locked'}`,
            type: 'button',
            role: 'tab',
            'aria-selected': String(i === current),
            'data-chapter': p.chapter.id,
          },
          h('i', { style: `background:${p.chapter.color}` }),
          p.chapter.name,
          p.done ? icon('check') : p.def && p.open ? h('small', {}, `${n}/${p.cards.length}`) : icon('lock'),
        );
        t.addEventListener('click', () => {
          audio.click();
          stopSpeaking();
          current = i;
          render();
        });
        return t;
      }),
    );
    const p = pages[current];
    const body: Array<HTMLElement> = [h('div', { class: 'akb-book-title' }, h('h3', {}, p.chapter.name), h('p', { class: 'akb-when' }, years(p.chapter)))];
    if (!p.def) body.push(h('p', { class: 'akb-note' }, 'This chapter is coming in a later update. Its stories will be kept here.'));
    else if (!p.open) body.push(h('p', { class: 'akb-note' }, icon('lock'), 'Finish the chapter before it on the map to open this one.'));
    else {
      const grid = h('div', { class: 'akb-book-cards' });
      for (const c of p.cards) {
        if (!c.earned) {
          grid.append(h('div', { class: 'akb-book-card empty' }, h('b', {}, '?'), h('span', {}, `Reach ${c.milestone} to earn this story.`)));
          continue;
        }
        const read = h('button', { class: 'akb-icon-btn akb-read', type: 'button', 'aria-label': `Read “${c.card.title}” aloud` });
        read.append(icon('speaker'));
        read.addEventListener('click', () => speak(`${c.card.title}. ${c.card.text} How do we know? ${c.card.evidence}`, { force: true }));
        grid.append(
          h(
            'div',
            { class: 'akb-book-card' },
            h('p', { class: 'akb-kicker' }, c.milestone),
            h('h4', {}, icon('star'), c.card.title),
            h('p', {}, c.card.text),
            h('div', { class: 'akb-evidence' }, h('b', {}, 'How do we know? '), c.card.evidence),
            read,
          ),
        );
      }
      body.push(grid);
      const tr = TREASURES[p.def.id];
      body.push(
        p.done
          ? h('div', { class: 'akb-treasure' }, icon(tr.icon), h('div', {}, h('b', {}, `Treasure: ${tr.name}`), h('p', {}, tr.text)))
          : h('div', { class: 'akb-treasure empty' }, icon('lock'), h('div', {}, h('b', {}, 'A treasure'), h('p', {}, 'Reach the Golden Age here to earn this chapter’s treasure.'))),
      );
    }
    page.replaceChildren(...body);
  };
  render();
  const modal = new Modal(host, root, () => stopSpeaking());
  close.addEventListener('click', () => modal.close());
  window.setTimeout(() => (tabs.querySelector('.on') as HTMLElement | null)?.focus(), 30);
}
