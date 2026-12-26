import { audio } from '../../kit/systems/audio';
import { speak } from '../../kit/systems/speech';
import { h, Modal } from '../../kit/ui/dom';
import { CLUES, DOME, DOME_STEPS, UI, type ClueId, type DomeStepId } from './content';
import { DEFAULT_LOOK, HATS, OUTFITS, PACKS, SKINS, type ExplorerLook } from './models';
import { domeSolved, newDomePuzzle, pickDomePart } from './progress';
import { clock, reefOpen, TIDE_TIMES, tideCurve, tideWord, type TideTime } from './tide';

/** The cards that open over the world: making your explorer, the tide chart, the dome puzzle, the journal and the end card. */

const hex = (c: number) => `#${c.toString(16).padStart(6, '0')}`;

function card(title: string, cls = ''): { root: HTMLElement; body: HTMLElement; id: string } {
  const id = `lcq-${Math.random().toString(36).slice(2)}`;
  const body = h('div', { class: 'content' });
  const root = h('div', { class: `panel modal lcq-card ${cls}`, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id }, h('header', {}, h('h2', { id, text: title })), body);
  return { root, body, id };
}

// ── Make your explorer ──

const LOOK_KEY = 'lcq-test-look';

export function loadLook(): ExplorerLook | null {
  try {
    const raw = localStorage.getItem(LOOK_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<ExplorerLook>;
    return {
      skin: SKINS.includes(v.skin as number) ? (v.skin as number) : DEFAULT_LOOK.skin,
      outfit: OUTFITS.includes(v.outfit as number) ? (v.outfit as number) : DEFAULT_LOOK.outfit,
      hat: (HATS as readonly string[]).includes(v.hat as string) ? (v.hat as ExplorerLook['hat']) : DEFAULT_LOOK.hat,
      pack: PACKS.includes(v.pack as number) ? (v.pack as number) : DEFAULT_LOOK.pack,
    };
  } catch {
    return null;
  }
}

export function saveLook(l: ExplorerLook): void {
  try {
    localStorage.setItem(LOOK_KEY, JSON.stringify(l));
  } catch {
    /* private browsing: the look just isn't kept */
  }
}

/** The make-your-explorer card. `preview` is called on every change so the 3D explorer updates behind the card. */
export function lookCard(host: HTMLElement, start: ExplorerLook, preview: (l: ExplorerLook) => void): Promise<ExplorerLook> {
  return new Promise((resolve) => {
    const look = { ...start };
    const { root, body } = card(UI.lookTitle, 'lcq-look');
    const row = <T,>(label: string, values: readonly T[], get: () => T, set: (v: T) => void, show: (v: T) => HTMLElement | string) => {
      const group = h('div', { class: 'lcq-swatches', role: 'group', 'aria-label': label });
      const render = () => group.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(values[i] === get())));
      values.forEach((v, i) => {
        const shown = show(v);
        const b = h(
          'button',
          {
            type: 'button',
            class: typeof shown === 'string' ? 'lcq-chip' : 'lcq-swatch',
            'aria-label': typeof shown === 'string' ? shown : `${label} ${i + 1}`,
            onclick: () => {
              set(v);
              audio.click();
              render();
              preview(look);
            },
          },
          shown,
        );
        group.append(b);
      });
      render();
      return h('div', { class: 'lcq-look-row' }, h('span', { class: 'lcq-look-label', text: label }), group);
    };
    const dot = (c: number) => h('span', { class: 'lcq-dot', style: `background:${hex(c)}` });
    body.append(
      row(UI.lookParts.skin, SKINS, () => look.skin, (v) => (look.skin = v), dot),
      row(UI.lookParts.outfit, OUTFITS, () => look.outfit, (v) => (look.outfit = v), dot),
      row(UI.lookParts.hat, HATS, () => look.hat, (v) => (look.hat = v), (v) => UI.hats[v]),
      row(UI.lookParts.pack, PACKS, () => look.pack, (v) => (look.pack = v), dot),
      h('button', { class: 'btn primary lcq-wide', 'data-autofocus': true, text: UI.lookGo, onclick: () => modal.close() }),
    );
    const modal = new Modal(host, root, () => {
      saveLook(look);
      resolve(look);
    }, { closeOnBackdrop: false, escapeCloses: true });
  });
}

// ── The tide chart ──

/**
 * The tide chart on the post: a curve over one day and six times to pick.
 * `onPick` moves the sea; the card stays open so kids can try several times.
 */
export function tideCard(host: HTMLElement, current: TideTime, onPick: (t: TideTime) => string): Promise<void> {
  return new Promise((resolve) => {
    const { root, body } = card(UI.tideTitle, 'lcq-tide');
    const W = 320;
    const H = 120;
    const pts = tideCurve(48)
      .map((p) => `${(p.x * W).toFixed(1)},${(10 + (1 - p.y) * (H - 20)).toFixed(1)}`)
      .join(' ');
    const svgNs = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNs, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H + 18}`);
    svg.setAttribute('class', 'lcq-tide-chart');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Tide chart: the sea is high at 12 noon and about 12 midnight, and low at about 6 in the morning and 6 in the evening.');
    const add = (tag: string, attrs: Record<string, string>) => {
      const el = document.createElementNS(svgNs, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      svg.append(el);
      return el;
    };
    add('polygon', { points: `0,${H} ${pts} ${W},${H}`, fill: '#bfe8ea' });
    add('polyline', { points: pts, fill: 'none', stroke: '#2c5aa6', 'stroke-width': '3' });
    add('text', { x: '4', y: '14', class: 'lcq-tide-axis' }).textContent = 'High';
    add('text', { x: '4', y: `${H - 4}`, class: 'lcq-tide-axis' }).textContent = 'Low';
    const marker = add('line', { x1: '0', x2: '0', y1: '0', y2: `${H}`, stroke: '#d24d38', 'stroke-width': '2.5' });
    for (const t of TIDE_TIMES) add('text', { x: `${(t / 24) * W}`, y: `${H + 14}`, 'text-anchor': 'middle', class: 'lcq-tide-axis' }).textContent = clock(t);
    const say = h('p', { class: 'lcq-tide-say', 'aria-live': 'polite' });
    const buttons = h('div', { class: 'lcq-tide-times', role: 'group', 'aria-label': 'Pick a time' });
    const mark = (t: TideTime) => {
      marker.setAttribute('x1', `${(t / 24) * W}`);
      marker.setAttribute('x2', `${(t / 24) * W}`);
      buttons.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.t) === t)));
    };
    for (const t of TIDE_TIMES)
      buttons.append(
        h('button', {
          type: 'button',
          class: 'lcq-chip',
          'data-t': String(t),
          text: clock(t),
          onclick: () => {
            mark(t);
            const line = onPick(t);
            say.textContent = line;
            speak(line);
            if (reefOpen(t)) audio.correct();
            else audio.click();
          },
        }),
      );
    mark(current);
    say.textContent = `Now: ${clock(current)}. The tide is ${tideWord(current)}.`;
    body.append(svg, buttons, say, h('button', { class: 'btn lcq-wide', text: UI.tideClose, onclick: () => modal.close() }));
    const modal = new Modal(host, root, () => resolve());
  });
}

// ── The dome puzzle ──

function domePicture(placed: number): SVGSVGElement {
  const svgNs = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNs, 'svg');
  svg.setAttribute('viewBox', '0 0 200 150');
  svg.setAttribute('class', 'lcq-dome-pic');
  svg.setAttribute('aria-hidden', 'true');
  const add = (tag: string, attrs: Record<string, string>) => {
    const el = document.createElementNS(svgNs, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    svg.append(el);
  };
  add('rect', { x: '0', y: '140', width: '200', height: '10', fill: '#d9cdb0' });
  const ghost = { fill: 'none', stroke: '#b9ab8f', 'stroke-dasharray': '5 4', 'stroke-width': '2' };
  const solid = (fill: string) => ({ fill, stroke: '#7a6a4c', 'stroke-width': '2' });
  // The square room (seen from the side).
  add('rect', { x: '45', y: '80', width: '110', height: '60', ...(placed >= 1 ? solid('#f5f0e3') : ghost) });
  // The corner arches make the square top round.
  add('path', { d: 'M45 80 Q60 66 75 62 L125 62 Q140 66 155 80 Z', ...(placed >= 2 ? solid('#e2d9c6') : ghost) });
  // The dome.
  add('path', { d: 'M62 62 A38 38 0 0 1 138 62 Z', ...(placed >= 3 ? solid('#f5f0e3') : ghost) });
  if (placed >= 3) for (const x of [82, 100, 118]) add('circle', { cx: String(x), cy: x === 100 ? '38' : '46', r: '4', fill: '#2c5aa6', stroke: '#f3f5fa', 'stroke-width': '2' });
  return svg;
}

export function domeCard(host: HTMLElement): Promise<number> {
  return new Promise((resolve) => {
    const puzzle = newDomePuzzle();
    const { root, body } = card(DOME.title, 'lcq-dome');
    const pic = h('div', { class: 'lcq-dome-wrap' }, domePicture(0));
    const say = h('p', { class: 'lcq-dome-say', 'aria-live': 'polite', text: DOME.ask });
    // Shown in a mixed-up order, so the order on screen is not the answer.
    const order: DomeStepId[] = ['dome', 'room', 'arches'];
    const buttons = h('div', { class: 'lcq-dome-parts' });
    const done = h('button', { class: 'btn primary lcq-wide', text: 'Done', hidden: true, onclick: () => modal.close() });
    for (const id of order) {
      const step = DOME_STEPS.find((s) => s.id === id)!;
      buttons.append(
        h('button', {
          type: 'button',
          class: 'btn lcq-part',
          text: step.label,
          'data-part': id,
          onclick: (e: Event) => {
            const btn = e.currentTarget as HTMLButtonElement;
            if (pickDomePart(puzzle, id)) {
              audio.correct();
              btn.disabled = true;
              btn.classList.add('placed');
              pic.replaceChildren(domePicture(puzzle.placed.length));
              const line = domeSolved(puzzle) ? `${step.why} ${DOME.done}` : `${step.why} ${DOME.ask}`;
              say.textContent = line;
              speak(line);
              if (domeSolved(puzzle)) {
                done.hidden = false;
                done.focus();
              }
            } else {
              audio.retry();
              say.textContent = DOME.wrong[id];
              speak(DOME.wrong[id]);
            }
          },
        }),
      );
    }
    body.append(h('p', { class: 'lcq-intro', text: DOME.intro }), pic, say, buttons, done);
    const modal = new Modal(host, root, () => resolve(puzzle.misses), { closeOnBackdrop: false, escapeCloses: false });
  });
}

// ── The Field Journal ──

export function journalCard(host: HTMLElement, found: ClueId[]): void {
  const { root, body } = card(UI.journal, 'lcq-journal');
  if (!found.length) body.append(h('p', { text: UI.journalEmpty }));
  const list = h('ul', { class: 'lcq-finds' });
  for (const id of found) list.append(h('li', {}, h('b', { text: CLUES[id].title }), h('span', { text: CLUES[id].know })));
  body.append(list, h('button', { class: 'btn lcq-wide', 'data-autofocus': true, text: 'Close', onclick: () => modal.close() }));
  const modal = new Modal(host, root);
}

// ── The end of the test area ──

export function doneCard(host: HTMLElement): Promise<void> {
  return new Promise((resolve) => {
    const { root, body } = card(UI.doneTitle, 'lcq-done');
    body.append(h('p', { text: UI.doneText }), h('button', { class: 'btn primary lcq-wide', 'data-autofocus': true, text: UI.keepExploring, onclick: () => modal.close() }));
    const modal = new Modal(host, root, () => resolve());
  });
}
