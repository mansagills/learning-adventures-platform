import { h, Modal } from '../ui/dom';
import './arcade.css';

/**
 * Arcade high scores: after a scored run, a child can put three letters on
 * the game's board, like an arcade cabinet, and see This week and All time.
 *
 * The site keeps the boards (app/api/arcade on the website). A game calls
 * `arcadeStart(board)` when a scored run begins (that asks the site for a
 * one-time run ticket) and puts `arcadePanel(run, score)` on its results card
 * when the run ends. The panel fills itself in:
 *
 *   - high scores switched off, or no website (the game's own dev server):
 *     the panel stays hidden and nothing else changes;
 *   - a score that makes a top 10: "New high score!" and three letter boxes;
 *   - otherwise: the boards, with the child's score under them.
 *
 * `?arcade=demo` in the game's address keeps a pretend board on this device
 * instead (for previews with no website behind them).
 *
 * Nothing about the child is sent: only the board, the score, the run ticket
 * and the three letters they choose to type.
 */

export type ArcadeKind = 'points' | 'time';

export interface ArcadeRun {
  board: string;
  ticket: Promise<string | null>;
}

interface Row {
  rank: number;
  initials: string;
  score: number;
}

interface BoardView {
  id: string;
  mode: string;
  kind: ArcadeKind;
  unit: string;
  decimals: number;
  week: Row[];
  all: Row[];
}

interface SaveResult {
  week: number | null;
  all: number | null;
  board: BoardView;
}

const SHOW = 10;
const API = '/api/arcade';
const LAST = 'la-arcade-initials';

/** Is the pretend, on-this-device board on? */
export function arcadeDemo(): boolean {
  try {
    return new URLSearchParams(location.search).get('arcade') === 'demo';
  } catch {
    return false;
  }
}

/** Start a scored run: asks the website for a one-time ticket (null when high scores are off). */
export function arcadeStart(board: string): ArcadeRun {
  const ticket = arcadeDemo()
    ? Promise.resolve(`demo-${Date.now()}`)
    : fetch(`${API}/ticket`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ board }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((j: { ticket?: string | null } | null) => j?.ticket ?? null)
        .catch(() => null);
  return { board, ticket };
}

// ----------------------------------------------------------------- formatting

/** A score the way the board shows it: 1,234 points, or 1:23.4 for a time. */
export function formatScore(score: number, kind: ArcadeKind, decimals = 0): string {
  if (kind === 'time') {
    const m = Math.floor(score / 60);
    const s = (score - m * 60).toFixed(Math.max(1, decimals));
    return m > 0 ? `${m}:${s.padStart(decimals ? 3 + decimals : 2, '0')}` : `${s} s`;
  }
  return score.toLocaleString('en-US');
}

const beats = (kind: ArcadeKind, a: number, b: number) => (kind === 'points' ? a > b : a < b);

/** Does `score` make this top 10? */
export function qualifies(rows: Row[], score: number, kind: ArcadeKind): boolean {
  if (!(score > 0)) return false;
  if (rows.length < SHOW) return true;
  return beats(kind, score, rows[SHOW - 1].score);
}

/** Exactly three letters A to Z (the website also turns away rude words). */
export function cleanInitials(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
}

// ----------------------------------------------------------------- the pretend board (?arcade=demo)

const DEMO_NAMES = ['ADA', 'MAX', 'ZOE', 'KOA', 'LIA', 'SAM', 'JAY', 'NIA'];

interface DemoEntry {
  i: string;
  s: number;
  t: number;
}

function demoKey(board: string) {
  return `la-arcade-demo:${board}`;
}

function demoLoad(board: string, kind: ArcadeKind, sample: number): DemoEntry[] {
  try {
    const raw = localStorage.getItem(demoKey(board));
    if (raw) return JSON.parse(raw) as DemoEntry[];
  } catch {
    /* private window: start fresh */
  }
  // A few made-up scores around the child's own, so the board looks alive.
  const base = Math.max(kind === 'time' ? 60 : 8, sample);
  return DEMO_NAMES.slice(0, 6).map((i, n) => ({
    i,
    s: kind === 'time' ? Math.round(base * (1.04 + n * 0.09) * 10) / 10 : Math.max(1, Math.round(base * (1.2 - n * 0.17))),
    t: n,
  }));
}

function demoView(board: string, kind: ArcadeKind, unit: string, decimals: number, list: DemoEntry[]): BoardView {
  const sorted = [...list].sort((a, b) => (kind === 'points' ? b.s - a.s : a.s - b.s) || a.t - b.t);
  const rows = sorted.slice(0, SHOW).map((e, n) => ({ rank: n + 1, initials: e.i, score: e.s }));
  return { id: board, mode: '', kind, unit, decimals, week: rows, all: rows };
}

// ----------------------------------------------------------------- the panel

export interface PanelOptions {
  /** Points (higher is better) or a time in seconds (lower is better). Default points. */
  kind?: ArcadeKind;
  /** What the score counts, like "clocks". */
  unit?: string;
  /** Decimal places shown (time boards: 1). */
  decimals?: number;
}

/**
 * The high-score box for a results card. Returns at once; the box stays
 * hidden until it knows the boards are on.
 */
export function arcadePanel(run: ArcadeRun | null, score: number, opts: PanelOptions = {}): HTMLElement {
  const kind = opts.kind ?? 'points';
  const decimals = opts.decimals ?? (kind === 'time' ? 1 : 0);
  const unit = opts.unit ?? (kind === 'time' ? 'seconds' : 'points');
  const box = h('section', { class: 'arc', hidden: true, 'aria-label': 'High scores' });
  ready.set(box, run ? fill(box, run, score, { kind, decimals, unit }) : Promise.resolve(false));
  return box;
}

const ready = new WeakMap<HTMLElement, Promise<boolean>>();

/** Resolves true once the panel shows, false when high scores are off. */
export function arcadeReady(box: HTMLElement): Promise<boolean> {
  return ready.get(box) ?? Promise.resolve(false);
}

/**
 * For a game with no results card of its own: opens the high-score box in
 * its own window, with a Done button, and resolves when it is closed. When
 * high scores are off it resolves at once and shows nothing.
 */
export async function arcadeShow(host: HTMLElement, run: ArcadeRun | null, score: number, opts: PanelOptions = {}): Promise<void> {
  const box = arcadePanel(run, score, opts);
  if (!(await arcadeReady(box))) return;
  await new Promise<void>((done) => {
    const close = h('button', { class: 'arc-btn arc-save', type: 'button', text: 'Done' });
    const root = h('div', { class: 'arc-window', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'High scores' }, box, h('div', { class: 'arc-row' }, close));
    const modal = new Modal(host, root, () => done(), { closeOnBackdrop: false });
    close.addEventListener('click', () => modal.close());
    if (!box.querySelector('.arc-input')) requestAnimationFrame(() => close.focus());
  });
}

async function fill(box: HTMLElement, run: ArcadeRun, score: number, o: { kind: ArcadeKind; decimals: number; unit: string }): Promise<boolean> {
  const demo = arcadeDemo();
  let view: BoardView | null = null;
  if (demo) {
    view = demoView(run.board, o.kind, o.unit, o.decimals, demoLoad(run.board, o.kind, score));
  } else {
    try {
      const r = await fetch(`${API}/scores?board=${encodeURIComponent(run.board)}`, { cache: 'no-store' });
      const j = r.ok ? ((await r.json()) as { enabled?: boolean; board?: BoardView }) : null;
      if (j?.enabled && j.board) view = j.board;
    } catch {
      view = null;
    }
  }
  if (!view) return false; // high scores are off: stay hidden
  const kind = view.kind;
  const ticket = await run.ticket;
  box.hidden = false;
  const yours = h('p', { class: 'arc-yours' }, 'Your score: ', h('strong', { text: `${formatScore(score, kind, view.decimals)} ${view.unit}` }));
  const canEnter = !!ticket && (qualifies(view.week, score, kind) || qualifies(view.all, score, kind));
  if (!canEnter) {
    box.replaceChildren(boardView(view), yours);
    return true;
  }
  entry(box, run, ticket!, score, view, demo, yours);
  return true;
}

function entry(box: HTMLElement, run: ArcadeRun, ticket: string, score: number, view: BoardView, demo: boolean, yours: HTMLElement): void {
  let last = '';
  try {
    last = cleanInitials(localStorage.getItem(LAST) ?? '');
  } catch {
    /* no storage */
  }
  const input = h('input', {
    class: 'arc-input',
    type: 'text',
    inputmode: 'text',
    autocomplete: 'off',
    autocapitalize: 'characters',
    spellcheck: 'false',
    maxlength: 3,
    'aria-label': 'Your three initials',
    'aria-describedby': 'arc-help',
    value: last,
  });
  const slots = h('div', { class: 'arc-slots', 'aria-hidden': 'true' }, ...[0, 1, 2].map(() => h('span', { class: 'arc-slot' })));
  const showSlots = () => {
    const v = input.value;
    slots.querySelectorAll('.arc-slot').forEach((s, n) => {
      s.textContent = v[n] ?? '';
      s.classList.toggle('now', n === Math.min(2, v.length) && document.activeElement === input);
    });
    save.disabled = v.length !== 3;
  };
  const msg = h('p', { class: 'arc-msg', role: 'status', 'aria-live': 'polite' });
  const save = h('button', { class: 'arc-btn arc-save', type: 'button', text: 'Save' });
  const skip = h('button', { class: 'arc-btn arc-skip', type: 'button', text: 'Skip' });
  const label = h('label', { class: 'arc-field' }, slots, input);
  box.replaceChildren(
    h('h3', { class: 'arc-title', text: 'New high score!' }),
    yours,
    h('p', { id: 'arc-help', class: 'arc-help', text: 'Type your three initials (letters only) to put your score on the board.' }),
    label,
    h('div', { class: 'arc-row' }, save, skip),
    msg,
  );
  input.addEventListener('input', () => {
    input.value = cleanInitials(input.value);
    msg.textContent = '';
    showSlots();
  });
  input.addEventListener('focus', showSlots);
  input.addEventListener('blur', showSlots);
  // Letters typed here are for the board, not for the game's own keys.
  input.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.key === 'Enter' && input.value.length === 3) {
      e.preventDefault();
      void doSave();
    }
  });
  input.addEventListener('keyup', (e) => e.stopPropagation());
  skip.addEventListener('click', () => box.replaceChildren(boardView(view), yours));
  save.addEventListener('click', () => void doSave());
  let busy = false;
  const doSave = async () => {
    const initials = input.value;
    if (busy || initials.length !== 3) return;
    busy = true;
    save.disabled = true;
    msg.textContent = 'Saving...';
    try {
      const out = demo ? demoSave(run.board, view, initials, score) : await apiSave(run.board, ticket, initials, score);
      try {
        localStorage.setItem(LAST, initials);
      } catch {
        /* no storage */
      }
      const place = out.week ?? out.all;
      const line = out.week ? `You are number ${out.week} this week!` : out.all ? `You are number ${out.all} of all time!` : 'Saved!';
      box.replaceChildren(boardView(out.board, initials, place ? (out.week ? 'week' : 'all') : null, score), h('p', { class: 'arc-yours arc-win', text: line }));
      box.querySelector<HTMLElement>('.arc-tab[aria-selected="true"]')?.focus();
    } catch (err) {
      msg.textContent = err instanceof Error ? err.message : 'Could not save. Try again.';
      busy = false;
      save.disabled = false;
      input.focus();
    }
  };
  showSlots();
  requestAnimationFrame(() => input.focus());
}

async function apiSave(board: string, ticket: string, initials: string, score: number): Promise<SaveResult> {
  let r: Response;
  try {
    r = await fetch(`${API}/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ board, ticket, initials, score }),
    });
  } catch {
    throw new Error('Could not reach the high scores. Try again.');
  }
  const j = (await r.json().catch(() => ({}))) as Partial<SaveResult> & { error?: string };
  if (!r.ok || !j.board) throw new Error(j.error ?? 'Could not save. Try again.');
  return j as SaveResult;
}

function demoSave(board: string, view: BoardView, initials: string, score: number): SaveResult {
  if (/^(ASS|FUK|FCK|SEX|WTF|KKK|TIT|CUM|DIK|NIG|FAG)$/.test(initials)) throw new Error('Pick three other letters');
  const list = demoLoad(board, view.kind, score);
  list.push({ i: initials, s: score, t: Date.now() });
  try {
    localStorage.setItem(demoKey(board), JSON.stringify(list));
  } catch {
    /* private window */
  }
  const next = demoView(board, view.kind, view.unit, view.decimals, list);
  const at = next.week.findIndex((r) => r.initials === initials && r.score === score);
  return { week: at < 0 ? null : at + 1, all: at < 0 ? null : at + 1, board: next };
}

/** The two tabs and the list. `mine` marks the child's own new row. */
function boardView(view: BoardView, mine?: string, minePeriod?: 'week' | 'all' | null, mineScore?: number): HTMLElement {
  let period: 'week' | 'all' = minePeriod ?? 'week';
  const list = h('ol', { class: 'arc-list', id: `arc-list-${view.id}`, role: 'tabpanel' });
  const tabs = (['week', 'all'] as const).map((p) =>
    h('button', {
      class: 'arc-tab',
      type: 'button',
      role: 'tab',
      'aria-controls': `arc-list-${view.id}`,
      text: p === 'week' ? 'This week' : 'All time',
    }),
  );
  const draw = () => {
    tabs.forEach((t, n) => {
      const on = (n === 0 ? 'week' : 'all') === period;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    const rows = view[period];
    let marked = false;
    list.replaceChildren(
      ...(rows.length
        ? rows.map((r) => {
            const me = !marked && mine !== undefined && r.initials === mine && r.score === mineScore;
            if (me) marked = true;
            return h(
              'li',
              { class: `arc-li${me ? ' me' : ''}${r.rank <= 3 ? ` top${r.rank}` : ''}` },
              h('span', { class: 'arc-rank', text: String(r.rank) }),
              h('span', { class: 'arc-ini', text: r.initials }),
              h('span', { class: 'arc-score', text: formatScore(r.score, view.kind, view.decimals) }),
            );
          })
        : [h('li', { class: 'arc-empty', text: period === 'week' ? 'No scores yet this week. Be the first!' : 'No scores yet. Be the first!' })]),
    );
  };
  tabs.forEach((t, n) => {
    t.addEventListener('click', () => {
      period = n === 0 ? 'week' : 'all';
      draw();
    });
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        period = period === 'week' ? 'all' : 'week';
        draw();
        tabs[period === 'week' ? 0 : 1].focus();
      }
    });
  });
  draw();
  const unit = view.kind === 'time' ? 'fastest times' : view.unit;
  return h(
    'div',
    { class: 'arc-board' },
    h('div', { class: 'arc-head' }, h('h3', { class: 'arc-title', text: 'High scores' }), h('span', { class: 'arc-unit', text: unit })),
    h('div', { class: 'arc-tabs', role: 'tablist', 'aria-label': 'Which scores' }, ...tabs),
    list,
    arcadeDemo() ? h('p', { class: 'arc-note', text: 'Preview: these scores stay on this device.' }) : '',
  );
}
