import { audio } from '../../kit/systems/audio';
import { speak } from '../../kit/systems/speech';
import { h, Modal } from '../../kit/ui/dom';
import { AREA_NAMES, CLUES, DOME, DOME_STEPS, HOUSE, LOOK_UNLOCKS, MUSEUM, PLAN, SEASON, TRADE_MAP, UI, WHERE, type AreaId, type CaseId, type ClueId, type DomeStepId, type PlaceId, type PlanZone, type RoomId } from './content';
import { HARBOR, MAX_X, MAX_Z, MIN_X, MIN_Z, MOSQUE, PALACE, shoreZ, SONGO, TOWN, type Rect } from './island';
import { DEFAULT_LOOK, HATS, OUTFITS, PACKS, SKINS, type ExplorerLook } from './models';
import { AREAS, areaStars, domeSolved, lookOpen, matchSolved, newDomePuzzle, newMatch, pickDomePart, pickMatch, restored, seasonPick, totalStars, type Progress } from './progress';
import { clock, reefOpen, TIDE_TIMES, tideCurve, tideWord, type TideTime } from './tide';

/**
 * The cards that open over the world: making your explorer, the tide
 * chart, the dome puzzle, digging, the trade map, the palace plan, the city
 * map, the Field Journal and the end cards.
 */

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
export function lookCard(host: HTMLElement, start: ExplorerLook, preview: (l: ExplorerLook) => void, stars = 0): Promise<ExplorerLook> {
  return new Promise((resolve) => {
    const look = { ...start };
    const { root, body } = card(UI.lookTitle, 'lcq-look');
    const row = <T extends string | number>(label: string, values: readonly T[], get: () => T, set: (v: T) => void, show: (v: T) => HTMLElement | string, part?: 'hat' | 'outfit' | 'pack') => {
      const group = h('div', { class: 'lcq-swatches', role: 'group', 'aria-label': label });
      const render = () => group.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(values[i] === get())));
      values.forEach((v, i) => {
        const shown = show(v);
        const open = !part || lookOpen(stars, part, v);
        const need = LOOK_UNLOCKS.find((u) => u.part === part && u.value === v)?.stars ?? 0;
        const name = typeof shown === 'string' ? shown : `${label} ${i + 1}`;
        const b = h(
          'button',
          {
            type: 'button',
            class: `${typeof shown === 'string' ? 'lcq-chip' : 'lcq-swatch'}${open ? '' : ' locked'}`,
            'aria-label': open ? name : `${name}, opens at ${UI.locked(need)}`,
            title: open ? name : UI.locked(need),
            disabled: !open,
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
    const extra = (part: 'outfit' | 'pack') => LOOK_UNLOCKS.filter((u) => u.part === part).map((u) => u.value as number);
    body.append(
      row(UI.lookParts.skin, SKINS, () => look.skin, (v) => (look.skin = v), dot),
      row(UI.lookParts.outfit, [...OUTFITS, ...extra('outfit')], () => look.outfit, (v) => (look.outfit = v), dot, 'outfit'),
      row(UI.lookParts.hat, HATS, () => look.hat, (v) => (look.hat = v), (v) => UI.hats[v], 'hat'),
      row(UI.lookParts.pack, [...PACKS, ...extra('pack')], () => look.pack, (v) => (look.pack = v), dot, 'pack'),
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

/** Every find so far, with "how do we know" lines, and empty pages that say where to look. */
export function journalCard(host: HTMLElement, found: ClueId[], show: ClueId[] = Object.keys(CLUES) as ClueId[], p?: Progress): void {
  const { root, body } = card(UI.journal, 'lcq-journal');
  if (!found.length) body.append(h('p', { text: UI.journalEmpty }));
  if (p) body.append(h('p', { class: 'lcq-stars-line' }, h('b', { text: `${UI.stars}: ${totalStars(p)} of ${AREAS.length * 3}. ` }), UI.starsNote));
  const list = h('ul', { class: 'lcq-finds' });
  for (const id of show) {
    if (found.includes(id)) list.append(h('li', {}, h('b', { text: CLUES[id].title }), h('span', { text: CLUES[id].know })));
    else list.append(h('li', { class: 'missing' }, h('b', { text: '? Not found yet' }), h('span', { text: WHERE[id] })));
  }
  body.append(list, h('button', { class: 'btn lcq-wide', 'data-autofocus': true, text: 'Close', onclick: () => modal.close() }));
  const modal = new Modal(host, root);
}

// ── Digging ──

/** Brush away three layers of sand to show the find under them. */
export function digCard(host: HTMLElement, find: 'coin' | 'bead' | 'cache'): Promise<void> {
  return new Promise((resolve) => {
    const { root, body } = card(UI.dig.title, 'lcq-dig');
    const svgNs = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNs, 'svg');
    svg.setAttribute('viewBox', '0 0 200 120');
    svg.setAttribute('class', 'lcq-dig-pic');
    svg.setAttribute('aria-hidden', 'true');
    const add = (tag: string, attrs: Record<string, string>) => {
      const el = document.createElementNS(svgNs, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
      svg.append(el);
      return el;
    };
    add('rect', { x: '0', y: '0', width: '200', height: '120', fill: '#a8916a' });
    if (find === 'cache') {
      add('path', { d: 'M80 50 Q78 86 100 88 Q122 86 120 50 Z', fill: '#8a5a3a', stroke: '#5e3c24', 'stroke-width': '3' });
      for (const [x, y] of [
        [90, 48],
        [102, 45],
        [112, 50],
      ])
        add('circle', { cx: `${x}`, cy: `${y}`, r: '7', fill: '#5f8f74', stroke: '#3f6b55', 'stroke-width': '2' });
    } else if (find === 'coin') {
      add('circle', { cx: '100', cy: '62', r: '20', fill: '#5f8f74', stroke: '#3f6b55', 'stroke-width': '3' });
      add('text', { x: '100', y: '68', 'text-anchor': 'middle', 'font-size': '14', fill: '#2f4f3f', 'font-family': 'serif' }).textContent = '~ ~';
    } else {
      add('circle', { cx: '100', cy: '62', r: '9', fill: '#2c5aa6', stroke: '#173a75', 'stroke-width': '2' });
      add('circle', { cx: '100', cy: '62', r: '3', fill: '#a8916a' });
    }
    const layers = [0, 1, 2].map((i) => add('rect', { x: '0', y: '0', width: '200', height: '120', fill: ['#d8c49a', '#cbb488', '#bea677'][i], class: 'lcq-layer' }));
    let left = 3;
    const say = h('p', { class: 'lcq-dig-say', 'aria-live': 'polite', text: UI.dig.layers(left) });
    const done = h('button', { class: 'btn primary lcq-wide', text: 'Look at it', hidden: true, onclick: () => modal.close() });
    const brush = h('button', {
      class: 'btn primary lcq-wide',
      'data-autofocus': true,
      text: UI.dig.brush,
      onclick: () => {
        if (left <= 0) return;
        left--;
        layers[2 - left].setAttribute('opacity', '0');
        audio.click();
        if (left === 0) {
          brush.hidden = true;
          say.textContent = UI.dig.found;
          speak(UI.dig.found);
          audio.correct();
          done.hidden = false;
          done.focus();
        } else say.textContent = UI.dig.layers(left);
      },
    });
    body.append(h('p', { class: 'lcq-intro', text: UI.dig.intro }), h('div', { class: 'lcq-dig-wrap' }, svg), say, brush, done);
    const modal = new Modal(host, root, () => resolve(), { closeOnBackdrop: false, escapeCloses: false });
  });
}

// ── Matching cards: the trade map and the palace plan ──

interface MatchCardOpts<I extends string, A extends string> {
  title: string;
  intro: string;
  items: Array<{ id: I; label: string; hint: string; why?: string }>;
  answers: Record<I, A>;
  pick: string;
  wrong: string;
  done: string;
  /** Draws the picture; returns a button for each answer, already in the picture. */
  picture: (onPick: (a: A) => void) => { el: Element; mark: (a: A, label: string) => void; buttons: Map<A, Element> };
  /** Read-only: show the finished picture with no puzzle. */
  solved?: boolean;
}

function matchCard<I extends string, A extends string>(host: HTMLElement, o: MatchCardOpts<I, A>): Promise<number> {
  return new Promise((resolve) => {
    const puzzle = newMatch(o.answers);
    const { root, body } = card(o.title, 'lcq-match');
    let chosen: I | null = null;
    const say = h('p', { class: 'lcq-match-say', 'aria-live': 'polite', text: o.solved ? o.done : o.pick });
    const itemBtns = new Map<I, HTMLButtonElement>();
    const items = h('div', { class: 'lcq-match-items', role: 'group', 'aria-label': o.title });
    const pic = o.picture((a) => {
      if (o.solved || !chosen) {
        if (!o.solved) say.textContent = o.pick;
        return;
      }
      const item = o.items.find((x) => x.id === chosen)!;
      if (pickMatch(puzzle, chosen, a)) {
        audio.correct();
        pic.mark(a, item.label);
        const btn = itemBtns.get(chosen)!;
        btn.disabled = true;
        btn.classList.add('placed');
        btn.setAttribute('aria-pressed', 'false');
        const line = matchSolved(puzzle) ? `${item.why ?? ''} ${o.done}`.trim() : item.why ?? o.pick;
        say.textContent = line;
        speak(line);
        chosen = null;
        if (matchSolved(puzzle)) {
          done.hidden = false;
          done.focus();
        }
      } else {
        audio.retry();
        const line = `${o.wrong} ${item.hint}`;
        say.textContent = line;
        speak(line);
      }
    });
    for (const it of o.items) {
      const b = h('button', {
        type: 'button',
        class: 'lcq-chip lcq-match-item',
        text: it.label,
        'aria-pressed': 'false',
        onclick: () => {
          chosen = it.id;
          itemBtns.forEach((x, id) => x.setAttribute('aria-pressed', String(id === it.id)));
          audio.click();
          say.textContent = it.hint;
        },
      });
      if (o.solved) {
        b.disabled = true;
        b.classList.add('placed');
      }
      itemBtns.set(it.id, b);
      items.append(b);
    }
    if (o.solved) for (const it of o.items) pic.mark(o.answers[it.id], it.label);
    const done = h('button', { class: 'btn primary lcq-wide', text: o.solved ? 'Close' : 'Done', hidden: !o.solved, onclick: () => modal.close() });
    body.append(h('p', { class: 'lcq-intro', text: o.intro }), h('div', { class: 'lcq-match-pic' }, pic.el), items, say, done);
    const modal = new Modal(host, root, () => resolve(puzzle.misses), { closeOnBackdrop: !!o.solved, escapeCloses: !!o.solved });
  });
}

const svgEl = (tag: string, attrs: Record<string, string>, parent?: Element) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  parent?.append(el);
  return el;
};

/** A clickable target in a picture: a real button (keyboard and screen reader) laid over the SVG spot. */
function targetButtons<A extends string>(wrap: HTMLElement, spots: Array<{ id: A; x: number; y: number; label: string }>, w: number, hgt: number, onPick: (a: A) => void): Map<A, Element> {
  const m = new Map<A, Element>();
  for (const sp of spots) {
    const b = h('button', {
      type: 'button',
      class: 'lcq-target',
      'aria-label': sp.label,
      style: `left:${(sp.x / w) * 100}%;top:${(sp.y / hgt) * 100}%`,
      onclick: () => onPick(sp.id),
    });
    wrap.append(b);
    m.set(sp.id, b);
  }
  return m;
}

/** The trade map: Kilwa in the middle of the Indian Ocean world. */
export function tradeMapCard(host: HTMLElement, solved = false): Promise<number> {
  const W = 320;
  const H = 220;
  const places: Array<{ id: PlaceId; x: number; y: number; label: string }> = [
    { id: 'arabia', x: 130, y: 28, label: TRADE_MAP.places.arabia },
    { id: 'india', x: 215, y: 52, label: TRADE_MAP.places.india },
    { id: 'china', x: 300, y: 40, label: TRADE_MAP.places.china },
    { id: 'zimbabwe', x: 52, y: 178, label: TRADE_MAP.places.zimbabwe },
  ];
  return matchCard<string, PlaceId>(host, {
    title: TRADE_MAP.title,
    intro: TRADE_MAP.intro,
    items: TRADE_MAP.goods.map((g) => ({ id: g.id, label: g.label, hint: g.why.split('.')[0] + '.', why: g.why })),
    answers: Object.fromEntries(TRADE_MAP.goods.map((g) => [g.id, g.from])) as Record<string, PlaceId>,
    pick: TRADE_MAP.pick,
    wrong: TRADE_MAP.wrong,
    done: TRADE_MAP.done,
    solved,
    picture: (onPick) => {
      const wrap = h('div', { class: 'lcq-pic-wrap' });
      const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'lcq-map-svg', role: 'img', 'aria-label': 'A map of the Indian Ocean. Kilwa is on the coast of East Africa. Arabia is to the north, India to the north-east, China far to the east, and Great Zimbabwe inland to the south-west.' });
      svgEl('rect', { x: '0', y: '0', width: `${W}`, height: `${H}`, fill: '#bfe3ee' }, svg);
      // Africa, Arabia, India and the coast of Asia, drawn simply.
      svgEl('path', { d: 'M0 0 L110 0 L118 40 L96 70 L88 110 L70 150 L60 200 L40 220 L0 220 Z', fill: '#e6d5a8', stroke: '#b9a273' }, svg);
      svgEl('path', { d: 'M110 0 L175 0 L170 30 L150 48 L124 38 Z', fill: '#e6d5a8', stroke: '#b9a273' }, svg);
      svgEl('path', { d: 'M185 0 L250 0 L240 40 L222 82 L205 50 Z', fill: '#e6d5a8', stroke: '#b9a273' }, svg);
      svgEl('path', { d: 'M262 0 L320 0 L320 80 L290 70 L268 30 Z', fill: '#e6d5a8', stroke: '#b9a273' }, svg);
      const kilwa = { x: 92, y: 112 };
      for (const p of places) svgEl('line', { x1: `${kilwa.x}`, y1: `${kilwa.y}`, x2: `${p.x}`, y2: `${p.y}`, stroke: '#2c5aa6', 'stroke-dasharray': '4 4', 'stroke-width': '1.5' }, svg);
      svgEl('circle', { cx: `${kilwa.x}`, cy: `${kilwa.y}`, r: '6', fill: '#d24d38', stroke: '#fff', 'stroke-width': '2' }, svg);
      svgEl('text', { x: `${kilwa.x + 9}`, y: `${kilwa.y + 4}`, class: 'lcq-map-label' }, svg).textContent = 'Kilwa';
      const marks = new Map<PlaceId, Element>();
      for (const p of places) {
        svgEl('circle', { cx: `${p.x}`, cy: `${p.y}`, r: '9', fill: '#fff8e2', stroke: '#7a6a4c', 'stroke-width': '2' }, svg);
        const t = svgEl('text', { x: `${p.x}`, y: `${p.y + (p.y > 150 ? 22 : -13)}`, 'text-anchor': 'middle', class: 'lcq-map-label' }, svg);
        t.textContent = p.label.split(',')[0];
        marks.set(p.id, svgEl('text', { x: `${p.x}`, y: `${p.y + (p.y > 150 ? 36 : 22)}`, 'text-anchor': 'middle', class: 'lcq-map-good' }, svg));
      }
      wrap.append(svg);
      const buttons = targetButtons(wrap, places, W, H, onPick);
      return {
        el: wrap,
        buttons,
        mark: (a, label) => {
          const m = marks.get(a);
          if (m) m.textContent = label;
          buttons.get(a)?.classList.add('done');
        },
      };
    },
  });
}

/** The palace plan: the foundations from above, with four parts to label. */
export function planCard(host: HTMLElement): Promise<number> {
  const W = 300;
  const H = 230;
  const zones: Array<{ id: PlanZone; x: number; y: number; label: string }> = [
    { id: 'stores', x: 150, y: 38, label: 'Part A, along the top' },
    { id: 'pool', x: 82, y: 132, label: 'Part B, on the left' },
    { id: 'court', x: 168, y: 112, label: 'Part C, in the middle' },
    { id: 'stair', x: 250, y: 206, label: 'Part D, at the bottom right' },
  ];
  const ids = Object.keys(PLAN.zones) as PlanZone[];
  return matchCard<PlanZone, PlanZone>(host, {
    title: PLAN.title,
    intro: PLAN.intro,
    items: ids.map((id) => ({ id, label: PLAN.zones[id].label, hint: PLAN.zones[id].clue })),
    answers: Object.fromEntries(ids.map((id) => [id, id])) as Record<PlanZone, PlanZone>,
    pick: PLAN.pick,
    wrong: PLAN.wrong,
    done: PLAN.done,
    picture: (onPick) => {
      const wrap = h('div', { class: 'lcq-pic-wrap' });
      const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'lcq-plan-svg', role: 'img', 'aria-label': 'A plan of the palace from above: a row of narrow rooms along the top, an eight-sided shape on the left, a wide open space in the middle, and steps at the bottom right going over the cliff edge.' });
      svgEl('rect', { x: '0', y: '0', width: `${W}`, height: `${H}`, fill: '#e8dcc0' }, svg);
      svgEl('path', { d: `M0 ${H - 22} Q150 ${H - 30} ${W} ${H - 18} L${W} ${H} L0 ${H} Z`, fill: '#bfe3ee' }, svg);
      const line = { fill: 'none', stroke: '#6b5a3a', 'stroke-width': '4' };
      svgEl('rect', { x: '20', y: '14', width: '260', height: '176', ...line }, svg);
      svgEl('line', { x1: '20', y1: '62', x2: '280', y2: '62', ...line }, svg);
      for (const x of [72, 124, 176, 228]) svgEl('line', { x1: `${x}`, y1: '14', x2: `${x}`, y2: '62', ...line }, svg);
      svgEl('polygon', { points: '62,112 76,98 96,98 110,112 110,132 96,146 76,146 62,132', ...line, fill: '#cfe2e6' }, svg);
      svgEl('rect', { x: '196', y: '100', width: '84', height: '90', ...line, 'stroke-dasharray': '6 5' }, svg);
      for (let i = 0; i < 5; i++) svgEl('rect', { x: `${232 + i * 7}`, y: `${192 + i * 4}`, width: '22', height: '4', fill: '#6b5a3a' }, svg);
      const marks = new Map<PlanZone, Element>();
      for (const z of zones) {
        svgEl('circle', { cx: `${z.x}`, cy: `${z.y}`, r: '10', fill: '#fff8e2', stroke: '#7a6a4c', 'stroke-width': '2' }, svg);
        svgEl('text', { x: `${z.x}`, y: `${z.y + 4}`, 'text-anchor': 'middle', class: 'lcq-map-label' }, svg).textContent = 'ABCD'[zones.indexOf(z)];
        marks.set(z.id, svgEl('text', { x: `${z.x}`, y: `${z.y + 24}`, 'text-anchor': 'middle', class: 'lcq-map-good' }, svg));
      }
      wrap.append(svg);
      const buttons = targetButtons(wrap, zones, W, H, onPick);
      return {
        el: wrap,
        buttons,
        mark: (a, label) => {
          const m = marks.get(a);
          if (m) m.textContent = label;
          buttons.get(a)?.classList.add('done');
        },
      };
    },
  });
}

// ── The city map ──

/** The island from above: places gray until worked out, the explorer as a gold dot, and the trade map tab. */
export function cityMapCard(host: HTMLElement, p: Progress, me: { x: number; z: number }, goal: { x: number; z: number } | null): void {
  const { root, body } = card(UI.mapTitle, 'lcq-citymap');
  const W = 340;
  const sx = W / (MAX_X - MIN_X);
  const H = Math.round((MAX_Z - MIN_Z) * sx);
  const px = (x: number) => (x - MIN_X) * sx;
  const pz = (z: number) => (z - MIN_Z) * sx;
  const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'lcq-city-svg', role: 'img', 'aria-label': 'A map of the island. The Landing Beach is along the south, the Great Mosque on the hill above it, the old town to the west, Husuni Kubwa on the cliff to the east, and the harbor at the west end of the beach. Songo Mnara is a small island across the water to the south.' });
  svgEl('rect', { x: '0', y: '0', width: `${W}`, height: `${H}`, fill: '#9fd6dc' }, svg);
  let pts = '';
  for (let x = MIN_X; x <= MAX_X; x += 2) pts += `${px(x).toFixed(1)},${pz(shoreZ(x)).toFixed(1)} `;
  svgEl('polygon', { points: `0,0 ${pts} ${W},0`, fill: '#e9d9ad' }, svg);
  svgEl('ellipse', { cx: `${px(SONGO.c.x)}`, cy: `${pz(SONGO.c.z)}`, rx: `${SONGO.rx * sx}`, ry: `${SONGO.rz * sx}`, fill: '#e9d9ad' }, svg);
  for (const r of [HARBOR.pier, SONGO.pier]) svgEl('rect', { x: `${px(r.x0)}`, y: `${pz(r.z0)}`, width: `${(r.x1 - r.x0) * sx}`, height: `${(r.z1 - r.z0) * sx}`, fill: '#9a7a52' }, svg);
  const area = (r: Rect, a: AreaId) => {
    const on = restored(p, a);
    svgEl('rect', { x: `${px(r.x0)}`, y: `${pz(r.z0)}`, width: `${(r.x1 - r.x0) * sx}`, height: `${(r.z1 - r.z0) * sx}`, fill: on ? '#f5f0e3' : '#c7c2b6', stroke: on ? '#2a8f86' : '#8f8a7e', 'stroke-width': '2', rx: '3' }, svg);
    const t = svgEl('text', { x: `${px((r.x0 + r.x1) / 2)}`, y: `${pz(r.z1) + 12}`, 'text-anchor': 'middle', class: 'lcq-map-label' }, svg);
    t.textContent = AREA_NAMES[a].replace('The old town and market', 'Old town');
  };
  area({ x0: -24, x1: 24, z0: 1, z1: 6 }, 'beach');
  area(MOSQUE.platform, 'mosque');
  area(TOWN.area, 'town');
  area(PALACE.outer, 'palace');
  area({ x0: -31, x1: -17, z0: 3, z1: 8 }, 'harbor');
  area(SONGO.wall, 'songo');
  if (goal) svgEl('circle', { cx: `${px(goal.x)}`, cy: `${pz(goal.z)}`, r: '6', fill: 'none', stroke: '#d24d38', 'stroke-width': '2.5', 'stroke-dasharray': '3 2' }, svg);
  svgEl('circle', { cx: `${px(me.x)}`, cy: `${pz(me.z)}`, r: '5', fill: '#ffd36b', stroke: '#1b140f', 'stroke-width': '1.5' }, svg);
  const starRows = h(
    'ul',
    { class: 'lcq-star-rows' },
    ...AREAS.map((a) => {
      const st = areaStars(p, a);
      const n = Number(st.finds) + Number(st.puzzle) + Number(st.talk);
      return h('li', {}, h('span', { text: AREA_NAMES[a] }), h('b', { class: 'lcq-starcount', 'aria-label': `${n} of 3 stars`, text: '★'.repeat(n) + '☆'.repeat(3 - n) }));
    }),
  );
  const view = h('div', { class: 'lcq-map-view' }, svg);
  const stars = h('p', { class: 'lcq-intro', text: `${UI.stars} ${totalStars(p)} of ${AREAS.length * 3}` });
  const tabs = h('div', { class: 'lcq-map-tabs' });
  if (p.tools.includes('tradeMap'))
    tabs.append(
      h('button', {
        type: 'button',
        class: 'btn small',
        text: UI.tradeTab,
        onclick: () => {
          modal.close();
          void tradeMapCard(host, true);
        },
      }),
    );
  body.append(view, h('p', { class: 'lcq-intro', text: UI.mapNote }), stars, starRows, tabs, h('button', { class: 'btn lcq-wide', 'data-autofocus': true, text: 'Close', onclick: () => modal.close() }));
  const modal = new Modal(host, root);
}

// ── The end cards ──

// ── Half 2: the wind calendar, the house plan, the museum and the end ──

/** An arrow for a month's wind: up-right toward India, down-left toward Africa, a wiggle when it changes. */
function windArrow(w: number): SVGSVGElement {
  const svg = svgEl('svg', { viewBox: '0 0 24 24', class: 'lcq-wind', 'aria-hidden': 'true' }) as SVGSVGElement;
  if (w === 0) svgEl('path', { d: 'M3 12 Q7 6 12 12 T21 12', fill: 'none', stroke: '#7a6a4c', 'stroke-width': '2.5' }, svg);
  else {
    const g = svgEl('g', { transform: `rotate(${w > 0 ? -45 : 135} 12 12)` }, svg);
    svgEl('path', { d: 'M3 12 H18 M13 6 L19 12 L13 18', fill: 'none', stroke: w > 0 ? '#2c5aa6' : '#2a8f86', 'stroke-width': '2.8', 'stroke-linecap': 'round' }, g);
  }
  return svg;
}

/** Nahodha Salim's trip: pick a month to sail out to India, then a month to sail home. Returns the number of wrong picks. */
export function seasonCard(host: HTMLElement): Promise<number> {
  return new Promise((resolve) => {
    const { root, body } = card(SEASON.title, 'lcq-season');
    let leg: 0 | 1 = 0;
    let misses = 0;
    const ask = h('p', { class: 'lcq-season-ask', text: SEASON.legs[0].ask });
    const say = h('p', { class: 'lcq-match-say', 'aria-live': 'polite', text: '' });
    const done = h('button', { class: 'btn primary lcq-wide', text: 'Done', hidden: true, onclick: () => modal.close() });
    const grid = h('div', { class: 'lcq-months', role: 'group', 'aria-label': 'Months of the year' });
    const windName = (w: number) => (w > 0 ? 'wind toward India' : w < 0 ? 'wind toward Africa' : 'winds changing');
    SEASON.months.forEach((m, i) => {
      const w = SEASON.wind[i];
      const b = h(
        'button',
        {
          type: 'button',
          class: 'lcq-month',
          'aria-label': `${SEASON.monthNames[i]}, ${windName(w)}`,
          onclick: () => {
            if (!done.hidden) return;
            const r = seasonPick(leg, i, SEASON.wind, SEASON.legs[leg].good);
            if (r === 'good') {
              audio.correct();
              b.classList.add(leg === 0 ? 'out' : 'home');
              const line = leg === 0 ? SEASON.goodOut : `${SEASON.goodHome} ${SEASON.done}`;
              say.textContent = line;
              speak(line);
              if (leg === 0) {
                leg = 1;
                ask.textContent = SEASON.legs[1].ask;
              } else {
                done.hidden = false;
                done.focus();
              }
            } else {
              misses++;
              audio.retry();
              const line = SEASON[r];
              say.textContent = line;
              speak(line);
            }
          },
        },
        h('b', { text: m }),
        windArrow(w),
      );
      grid.append(b);
    });
    const key = h(
      'p',
      { class: 'lcq-season-key' },
      windArrow(1),
      h('span', { text: ' toward India   ' }),
      windArrow(-1),
      h('span', { text: ' toward Africa   ' }),
      windArrow(0),
      h('span', { text: ' changing' }),
    );
    body.append(h('p', { class: 'lcq-intro', text: SEASON.intro }), key, grid, ask, say, done);
    const modal = new Modal(host, root, () => resolve(misses), { closeOnBackdrop: false, escapeCloses: false });
  });
}

/** The Songo Mnara house from above: the court by the door, then three long rooms. */
export function houseCard(host: HTMLElement, solved = false): Promise<number> {
  const W = 300;
  const H = 240;
  const ids: RoomId[] = ['court', 'front', 'main', 'inner'];
  // Drawn with the street door at the top, like walking in.
  const rows: Record<RoomId, [number, number]> = { court: [30, 78], front: [78, 126], main: [126, 174], inner: [174, 222] };
  const zones = ids.map((id, i) => ({ id, x: 150, y: (rows[id][0] + rows[id][1]) / 2, label: `Room ${'ABCD'[i]}, ${['nearest the door', 'second from the door', 'third from the door', 'furthest from the door'][i]}` }));
  return matchCard<RoomId, RoomId>(host, {
    title: HOUSE.title,
    intro: HOUSE.intro,
    items: ids.map((id) => ({ id, label: HOUSE.rooms[id].label, hint: HOUSE.rooms[id].clue })),
    answers: Object.fromEntries(ids.map((id) => [id, id])) as Record<RoomId, RoomId>,
    pick: HOUSE.pick,
    wrong: HOUSE.wrong,
    done: HOUSE.done,
    solved,
    picture: (onPick) => {
      const wrap = h('div', { class: 'lcq-pic-wrap' });
      const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'lcq-plan-svg', role: 'img', 'aria-label': 'A plan of a stone house from above. The street door is at the top. Room A, with steps, is just inside the door. Rooms B, C and D are long rooms, one behind the other, going further from the door.' });
      svgEl('rect', { x: '0', y: '0', width: `${W}`, height: `${H}`, fill: '#dcd2b4' }, svg);
      const line = { fill: 'none', stroke: '#6b5a3a', 'stroke-width': '4' };
      svgEl('rect', { x: '40', y: '30', width: '220', height: '192', ...line }, svg);
      for (const y of [78, 126, 174]) svgEl('line', { x1: '40', y1: `${y}`, x2: '260', y2: `${y}`, ...line }, svg);
      // Doorways: the street door, then one in each inner wall, never in a straight line.
      svgEl('rect', { x: '62', y: '24', width: '36', height: '12', fill: '#dcd2b4' }, svg);
      svgEl('text', { x: '80', y: '18', 'text-anchor': 'middle', class: 'lcq-map-label' }, svg).textContent = 'Street door';
      for (const [x, y] of [
        [150, 78],
        [82, 126],
        [216, 174],
      ])
        svgEl('rect', { x: `${x - 16}`, y: `${y - 6}`, width: '32', height: '12', fill: '#dcd2b4' }, svg);
      // The steps in the court and the niches in the main room.
      for (let i = 0; i < 3; i++) svgEl('rect', { x: '196', y: `${40 + i * 10}`, width: '52', height: '6', fill: '#9c8a6a' }, svg);
      for (let i = 0; i < 3; i++) svgEl('path', { d: `M${200 + i * 18} 170 v-12 a6 6 0 0 1 12 0 v12 z`, fill: '#9c8a6a' }, svg);
      const marks = new Map<RoomId, Element>();
      for (const z of zones) {
        svgEl('circle', { cx: `${z.x}`, cy: `${z.y - 6}`, r: '10', fill: '#fff8e2', stroke: '#7a6a4c', 'stroke-width': '2' }, svg);
        svgEl('text', { x: `${z.x}`, y: `${z.y - 2}`, 'text-anchor': 'middle', class: 'lcq-map-label' }, svg).textContent = 'ABCD'[zones.indexOf(z)];
        marks.set(z.id, svgEl('text', { x: `${z.x}`, y: `${z.y + 16}`, 'text-anchor': 'middle', class: 'lcq-map-good' }, svg));
      }
      wrap.append(svg);
      const buttons = targetButtons(wrap, zones, W, H, onPick);
      return {
        el: wrap,
        buttons,
        mark: (a, label) => {
          const m = marks.get(a);
          if (m) m.textContent = label;
          buttons.get(a)?.classList.add('done');
        },
      };
    },
  });
}

/** The museum display: eight finds, three glass cases. */
export function museumCard(host: HTMLElement, solved = false): Promise<number> {
  const W = 320;
  const H = 170;
  const caseIds = Object.keys(MUSEUM.cases) as CaseId[];
  const spots = caseIds.map((id, i) => ({ id, x: 56 + i * 104, y: 92, label: MUSEUM.cases[id] }));
  return matchCard<ClueId, CaseId>(host, {
    title: MUSEUM.title,
    intro: MUSEUM.intro,
    items: MUSEUM.finds.map((f) => ({ id: f.id, label: CLUES[f.id].title, hint: CLUES[f.id].know })),
    answers: Object.fromEntries(MUSEUM.finds.map((f) => [f.id, f.case])) as Record<ClueId, CaseId>,
    pick: MUSEUM.pick,
    wrong: MUSEUM.wrong,
    done: MUSEUM.done,
    solved,
    picture: (onPick) => {
      const wrap = h('div', { class: 'lcq-pic-wrap' });
      const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'lcq-plan-svg', role: 'img', 'aria-label': `Three glass museum cases in a row: ${caseIds.map((c) => MUSEUM.cases[c]).join(', ')}.` });
      svgEl('rect', { x: '0', y: '0', width: `${W}`, height: `${H}`, fill: '#efe6cf' }, svg);
      const lists = new Map<CaseId, string[]>();
      const marks = new Map<CaseId, Element>();
      for (const sp of spots) {
        svgEl('rect', { x: `${sp.x - 46}`, y: '30', width: '92', height: '100', fill: '#d6eef2', stroke: '#6b5a3a', 'stroke-width': '3', rx: '4' }, svg);
        svgEl('rect', { x: `${sp.x - 48}`, y: '128', width: '96', height: '26', fill: '#7a5a3a' }, svg);
        const t = svgEl('text', { x: `${sp.x}`, y: '20', 'text-anchor': 'middle', class: 'lcq-map-label' }, svg);
        t.textContent = MUSEUM.cases[sp.id];
        marks.set(sp.id, svgEl('text', { x: `${sp.x}`, y: '146', 'text-anchor': 'middle', class: 'lcq-map-good' }, svg));
        lists.set(sp.id, []);
      }
      wrap.append(svg);
      const buttons = targetButtons(wrap, spots, W, H, onPick);
      return {
        el: wrap,
        buttons,
        mark: (a, label) => {
          const l = lists.get(a)!;
          l.push(label);
          marks.get(a)!.textContent = `${l.length} ${l.length === 1 ? 'find' : 'finds'}`;
          const y = 44 + (l.length - 1) * 26;
          const tx = svgEl('text', { x: `${spots.find((s) => s.id === a)!.x}`, y: `${y}`, 'text-anchor': 'middle', class: 'lcq-case-find' }, svg);
          tx.textContent = label.replace(/^(A|An|The) /, '').slice(0, 16);
          if (l.length === MUSEUM.finds.filter((f) => f.case === a).length) buttons.get(a)?.classList.add('done');
        },
      };
    },
  });
}

export function endCard(host: HTMLElement, stars: number): Promise<void> {
  return new Promise((resolve) => {
    const { root, body } = card(UI.endTitle, 'lcq-done');
    body.append(h('p', { text: UI.endText(stars) }), h('button', { class: 'btn primary lcq-wide', 'data-autofocus': true, text: UI.keepExploring, onclick: () => modal.close() }));
    const modal = new Modal(host, root, () => resolve());
  });
}
