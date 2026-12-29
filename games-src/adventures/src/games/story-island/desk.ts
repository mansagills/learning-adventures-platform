import { audio } from '../../kit/systems/audio';
import { speak } from '../../kit/systems/speech';
import { h, Modal } from '../../kit/ui/dom';
import { MODELS } from './content';
import type { RequestDef } from './requests';
import {
  ALL_TIME_WORDS,
  blocksFor,
  checkJoin,
  checkPicks,
  checkSentence,
  checkSteps,
  groupsFor,
  hintRung,
  JOIN_WORDS,
  joinText,
  picksText,
  RATING_WORD,
  sentenceText,
  stepsFor,
  stepText,
  storyFill,
  type Block,
  type JoinLine,
  type Picks,
  type Rating,
  type Result,
} from './writing';

/**
 * The Writing Desk: a cork board with index cards, where children build a
 * piece from word blocks, step strips or letter parts. Nothing is typed.
 * "Check" rates the piece Works, Better or Best (or gives a hint), and a
 * checked piece can be delivered or made better first.
 */

export interface DeskOptions {
  level: 1 | 2 | 3;
  name: string;
  island: string;
  /** Show Nana Ife's model first (the first time this kind of writing comes up). */
  showModel: boolean;
  /** The day, for the date on a letter. */
  day?: number;
}

export interface DeskResult {
  lines: string[];
  rating: Rating;
  /** How many checks found a problem before it was delivered. */
  misses: number;
}

/** A shuffle that is the same every time for the same seed, so trays don't jump around. */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const out = [...items];
  let s = seed >>> 0 || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const JOB_LABEL: Record<string, string> = { who: 'who', does: 'does', where: 'where', when: 'when', end: 'end', join: 'join', extra: 'piece', time: 'time word', step: 'step', greeting: 'greeting', message: 'message', closing: 'closing', name: 'name' };

/** Turn a list of lines into one string to read aloud. */
function readable(lines: string[]): string {
  return lines.filter(Boolean).join(' ');
}

export function openDesk(host: HTMLElement, req: RequestDef, opts: DeskOptions): Promise<DeskResult | null> {
  return new Promise((resolve) => {
    const id = req.id;
    const kind = req.task.kind;
    let misses = 0;
    let result: DeskResult | null = null;
    let checked: Result | null = null;
    const tries = new Map<string, number>();
    const titleId = `desk-${id}`;

    const panel = h('div', { class: 'panel modal si-desk', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId });
    const readBtn = h('button', { class: 'btn small', type: 'button', text: 'Read aloud', onclick: () => speak(readable(current()) || `${req.title}. ${req.job}`, { force: true }) });
    const closeBtn = h('button', { class: 'btn small', type: 'button', text: 'Close', onclick: () => modal.close() });
    const header = h(
      'header',
      { class: 'si-desk-head' },
      h('div', {}, h('p', { class: 'si-kicker', text: 'Writing Desk' }), h('h2', { id: titleId, text: req.title }), h('p', { class: 'si-reader' }, h('strong', { text: 'Reader: ' }), req.reader), h('p', { class: 'si-job', text: req.job })),
      h('div', { class: 'si-desk-tools' }, readBtn, closeBtn),
    );
    const work = h('div', { class: 'si-work' });
    const feedback = h('div', { class: 'si-feedback', 'aria-live': 'polite' });
    const checkBtn = h('button', { class: 'btn primary', type: 'button', text: 'Check my writing', onclick: () => check() });
    const deliverBtn = h('button', { class: 'btn si-deliver', type: 'button', text: 'Done', hidden: true, onclick: () => deliver() });
    const clearBtn = h('button', { class: 'btn small', type: 'button', text: 'Start over', onclick: () => clear() });
    const footer = h('div', { class: 'si-desk-foot' }, clearBtn, h('div', { class: 'si-grow' }), deliverBtn, checkBtn);
    panel.append(header);

    // Nana Ife's model, the first time.
    if (opts.showModel) {
      const m = MODELS[kind];
      const model = h(
        'section',
        { class: 'si-model', 'aria-label': `Nana Ife shows how: ${m.title}` },
        h('p', { class: 'si-kicker', text: `Nana Ife shows how: ${m.title}` }),
        ...m.lines.map((l) => h('p', { text: l })),
        h('div', { class: 'si-model-row' }, ...m.example.map((e) => h('span', { class: `si-chip job-${e.tag}`, 'data-job': JOB_LABEL[e.tag] ?? e.tag, text: e.text }))),
        h('button', {
          class: 'btn small',
          type: 'button',
          text: 'Got it',
          onclick: () => {
            model.remove();
            (work.querySelector('button') as HTMLButtonElement | null)?.focus();
          },
        }),
      );
      panel.append(model);
    }
    panel.append(work, feedback, footer);

    // ── The three kinds of writing ──
    let current: () => string[] = () => [];
    let runCheck: () => Result = () => ({ rating: 0, idea: '' });
    let resetWork: () => void = () => {};
    let highlight: (pieceId: string | undefined) => void = () => {};

    const changed = () => {
      checked = null;
      deliverBtn.hidden = true;
      feedback.replaceChildren();
      panel.querySelectorAll('.si-show').forEach((el) => el.classList.remove('si-show'));
    };

    const task0 = req.task;
    if (task0.kind === 'sentence') {
      const task = task0;
      const tray = seededShuffle(blocksFor(task, opts.level), 7);
      const levelTask = { ...task, blocks: blocksFor(task, opts.level) };
      const line: Block[] = [];
      const board = h('div', { class: 'si-board', role: 'list', 'aria-label': 'Your sign' });
      const sign = h('div', { class: 'si-signboard' }, h('p', { class: 'si-label', text: 'Your sign (tap a block on it to take it off)' }), board);
      const trayEl = h('div', { class: 'si-tray', role: 'list', 'aria-label': 'Word blocks' });
      const trayBtns = new Map<string, HTMLButtonElement>();
      const draw = () => {
        board.replaceChildren(
          ...(line.length
            ? line.map((b, i) =>
                h('button', {
                  class: `si-chip job-${b.job}`,
                  type: 'button',
                  role: 'listitem',
                  'data-id': b.id,
                  'data-job': JOB_LABEL[b.job],
                  'aria-label': `${b.text}, ${JOB_LABEL[b.job]}. Tap to take it off.`,
                  text: b.text,
                  onclick: () => {
                    line.splice(i, 1);
                    audio.click();
                    changed();
                    draw();
                  },
                }),
              )
            : [h('p', { class: 'si-empty', text: 'Tap word blocks below to build the sign.' })]),
        );
        for (const [bid, btn] of trayBtns) btn.disabled = line.some((b) => b.id === bid);
      };
      for (const b of tray) {
        const btn = h('button', {
          class: `si-chip job-${b.job}`,
          type: 'button',
          role: 'listitem',
          'data-id': b.id,
          'data-job': JOB_LABEL[b.job],
          'aria-label': `${b.text}, ${JOB_LABEL[b.job]}`,
          text: b.text,
          onclick: () => {
            if (line.includes(b)) return;
            line.push(b);
            audio.click();
            speak(b.text);
            changed();
            draw();
          },
        });
        trayBtns.set(b.id, btn);
        trayEl.append(btn);
      }
      work.append(sign, h('p', { class: 'si-label', text: 'Word blocks' }), trayEl);
      draw();
      current = () => (line.length ? [sentenceText(line)] : []);
      runCheck = () => checkSentence(line, levelTask);
      resetWork = () => {
        line.length = 0;
        draw();
      };
      highlight = (pid) => {
        if (!pid) return;
        work.querySelectorAll(`[data-id="${pid}"]`).forEach((el) => el.classList.add('si-show'));
      };
    } else if (task0.kind === 'steps') {
      const task = task0;
      const steps = stepsFor(task, opts.level);
      const tray = seededShuffle(steps, 11);
      const order: Array<string | null> = steps.map(() => null);
      const words: Array<string | null> = steps.map(() => null);
      const card = h('ol', { class: 'si-card', 'aria-label': req.title });
      const trayEl = h('div', { class: 'si-tray si-strips', role: 'list', 'aria-label': 'Step strips' });
      const trayBtns = new Map<string, HTMLButtonElement>();
      const draw = () => {
        card.replaceChildren(
          ...order.map((sid, i) => {
            const step = steps.find((s) => s.id === sid);
            const select = h('select', { class: 'si-word', 'aria-label': `Time word for step ${i + 1}` }, h('option', { value: '', text: 'Time word' }), ...ALL_TIME_WORDS.map((w) => h('option', { value: w, text: w })));
            select.value = words[i] ?? '';
            select.addEventListener('change', () => {
              words[i] = select.value || null;
              audio.click();
              changed();
              draw();
            });
            const body = step
              ? h('button', {
                  class: 'si-strip placed',
                  type: 'button',
                  'data-id': step.id,
                  'aria-label': `Step ${i + 1}: ${step.text} Tap to take it off.`,
                  text: step.text,
                  onclick: () => {
                    order[i] = null;
                    audio.click();
                    changed();
                    draw();
                  },
                })
              : h('span', { class: 'si-empty', text: 'Empty: tap a strip below' });
            const up =
              step && i > 0
                ? h('button', {
                    class: 'btn small si-up',
                    type: 'button',
                    text: 'Up',
                    'aria-label': `Move step ${i + 1} up`,
                    onclick: () => {
                      [order[i - 1], order[i]] = [order[i], order[i - 1]];
                      audio.click();
                      changed();
                      draw();
                    },
                  })
                : h('span', { class: 'si-up-gap' });
            return h('li', { class: 'si-slot' }, select, body, up);
          }),
        );
        for (const [sid, btn] of trayBtns) btn.disabled = order.includes(sid);
      };
      for (const s of tray) {
        const btn = h('button', {
          class: 'si-strip',
          type: 'button',
          role: 'listitem',
          'data-id': s.id,
          text: s.text,
          onclick: () => {
            const free = order.indexOf(null);
            if (free < 0 || order.includes(s.id)) return;
            order[free] = s.id;
            audio.click();
            speak(s.text);
            changed();
            draw();
          },
        });
        trayBtns.set(s.id, btn);
        trayEl.append(btn);
      }
      work.append(h('p', { class: 'si-label', text: req.title }), card, h('p', { class: 'si-label', text: 'Step strips (tap one to put it in the next empty spot)' }), trayEl);
      draw();
      current = () =>
        order.map((sid, i) => {
          const step = steps.find((s) => s.id === sid);
          return step ? stepText(step, words[i]) : '';
        });
      runCheck = () => checkSteps(order, words, task, opts.level);
      resetWork = () => {
        order.fill(null);
        words.fill(null);
        draw();
      };
      highlight = (pid) => {
        if (!pid) return;
        work.querySelectorAll(`[data-id="${pid}"]`).forEach((el) => el.classList.add('si-show'));
      };
    } else if (task0.kind === 'join') {
      const task = task0;
      const lefts = task.lefts.filter((c) => (c.level ?? 1) <= opts.level);
      const rights = seededShuffle(task.rights.filter((c) => (c.level ?? 1) <= opts.level), 13);
      const lines: JoinLine[] = Array.from({ length: task.lines }, () => ({ left: null, word: null, right: null }));
      const board = h('ol', { class: 'si-card si-join', 'aria-label': req.title });
      const sel = (label: string, opts2: Array<{ id: string; text: string }>, value: string | null, set: (v: string | null) => void) => {
        const el = h('select', { class: 'si-word', 'aria-label': label }, h('option', { value: '', text: label }), ...opts2.map((o) => h('option', { value: o.id, text: o.text })));
        el.value = value ?? '';
        el.addEventListener('change', () => {
          set(el.value || null);
          audio.click();
          if (el.value) speak(el.options[el.selectedIndex].text);
          changed();
          draw();
        });
        return el;
      };
      const draw = () => {
        board.replaceChildren(
          ...lines.map((ln, i) =>
            h(
              'li',
              { class: 'si-join-row' },
              sel(`First idea, sentence ${i + 1}`, lefts, ln.left, (v) => (ln.left = v)),
              sel(`Joining word, sentence ${i + 1}`, JOIN_WORDS.map((w) => ({ id: w, text: w })), ln.word, (v) => (ln.word = v as JoinLine['word'])),
              sel(`Second idea, sentence ${i + 1}`, rights.map((r) => ({ id: r.id, text: r.text })), ln.right, (v) => (ln.right = v)),
              h('p', { class: 'si-join-out', 'data-id': `line${i}`, text: joinText(task, ln) || 'Pick a first idea, a joining word and a second idea.' }),
            ),
          ),
        );
      };
      work.append(h('p', { class: 'si-label', text: 'Join two short ideas into one smooth sentence' }), board, h('p', { class: 'si-tip', text: 'and adds an idea. but shows a difference. so tells what happens next. because tells why.' }));
      draw();
      current = () => lines.map((ln) => joinText(task, ln)).filter(Boolean);
      runCheck = () => checkJoin(lines, task);
      resetWork = () => {
        for (const ln of lines) ln.left = ln.word = ln.right = null;
        draw();
      };
      highlight = (pid) => {
        if (!pid) return;
        work.querySelectorAll('select').forEach((s) => {
          if ([...(s as HTMLSelectElement).options].some((o) => o.value === pid && o.value)) s.classList.add('si-show');
        });
      };
    } else {
      const task = task0;
      const groups = (groupsFor(task, opts.level) ?? []).map((g, gi) => ({ ...g, parts: g.key === 'character' || g.key === 'setting' || g.key === 'problem' || g.key === 'greeting' || g.key === 'closing' || g.key === 'topic' || g.key === 'opinion' ? seededShuffle(g.parts, 3 + gi) : seededShuffle(g.parts, 5 + gi * 2) }));
      const picks: Picks = {};
      const paper = h('div', { class: 'si-paper', 'aria-label': 'Your writing', 'aria-live': 'polite' });
      const choices = h('div', { class: 'si-letter-choices' });
      const syncers: Array<() => void> = [];
      const label = (text: string) => (task.kind === 'story' ? storyFill(task, picks, text) : text);
      const chipBtns: Array<{ btn: HTMLButtonElement; text: string }> = [];
      for (const g of groups) {
        const row = h('div', { class: 'si-tray', role: 'group', 'aria-label': g.label });
        const btns = g.parts.map((p) => {
          const b = h('button', {
            class: 'si-chip si-part',
            type: 'button',
            'data-id': p.id,
            'aria-pressed': 'false',
            text: p.text,
            onclick: () => {
              const cur = picks[g.key] ?? [];
              const i = cur.indexOf(p.id);
              if (i >= 0) cur.splice(i, 1);
              else if (g.max === 1) cur.splice(0, cur.length, p.id);
              else if (cur.length < g.max) cur.push(p.id);
              picks[g.key] = cur;
              audio.click();
              speak(label(p.text));
              changed();
              drawPaper();
              syncers.forEach((f) => f());
            },
          });
          chipBtns.push({ btn: b, text: p.text });
          return b;
        });
        syncers.push(() => {
          for (const b of btns) b.setAttribute('aria-pressed', String((picks[g.key] ?? []).includes(b.dataset.id ?? '')));
        });
        row.append(...btns);
        choices.append(h('p', { class: 'si-label', text: g.max > 1 ? `${g.label} (pick up to ${g.max}, in order)` : g.label }), row);
      }
      // Story strips name the picked character, setting and problem.
      if (task.kind === 'story') syncers.push(() => chipBtns.forEach(({ btn, text }) => (btn.textContent = label(text))));
      const drawPaper = () => {
        const lines = picksText(task, picks, opts.name);
        paper.replaceChildren(
          task.kind === 'letter' ? h('p', { class: 'si-date', text: `Day ${opts.day ?? 1} on ${opts.island}` }) : '',
          ...(lines.length ? lines.map((l) => h('p', { text: l })) : [h('p', { class: 'si-empty', text: 'Tap the choices below to build your writing.' })]),
        );
      };
      work.append(paper, choices);
      drawPaper();
      current = () => picksText(task, picks, opts.name);
      runCheck = () => checkPicks(task, picks);
      resetWork = () => {
        for (const k of Object.keys(picks)) delete picks[k];
        drawPaper();
        syncers.forEach((f) => f());
      };
      highlight = (pid) => {
        if (!pid) return;
        work.querySelectorAll(`[data-id="${pid}"]`).forEach((el) => el.classList.add('si-show'));
      };
    }

    // ── Checking and delivering ──
    function check(): void {
      audio.unlock();
      const r = runCheck();
      panel.querySelectorAll('.si-show').forEach((el) => el.classList.remove('si-show'));
      if (r.problem) {
        const n = (tries.get(r.problem.code) ?? 0) + 1;
        tries.set(r.problem.code, n);
        const rung = hintRung(n);
        checked = null;
        misses++;
        deliverBtn.hidden = true;
        audio.retry();
        feedback.replaceChildren(
          h('p', { class: 'si-who', text: rung === 1 ? 'Gully says:' : 'Nana Ife says:' }),
          h('p', { class: 'si-nudge', text: rung === 1 ? r.problem.nudge : `${r.problem.nudge} ${r.problem.hint}` }),
          rung === 3 && r.problem.show ? h('p', { class: 'si-tip', text: 'Look for the glowing piece.' }) : '',
        );
        if (rung === 3) highlight(r.problem.show);
        return;
      }
      checked = r;
      r.rating === 3 ? audio.levelUp() : audio.correct();
      const starsRow = h('div', { class: 'si-stars', 'aria-label': `${r.rating} of 3 stars` }, ...[1, 2, 3].map((n) => h('span', { class: n <= r.rating ? 'on' : '', 'aria-hidden': 'true', text: '\u2605' })));
      feedback.replaceChildren(
        h('div', { class: 'si-rating' }, starsRow, h('strong', { text: RATING_WORD[r.rating] })),
        h('p', { class: 'si-nudge', text: r.rating === 3 ? 'That is your best writing. The reader will love it!' : `It works! ${r.idea}` }),
        r.rating < 3 ? h('p', { class: 'si-tip', text: 'You can make it better now, or deliver it as it is.' }) : '',
      );
      deliverBtn.hidden = false;
      deliverBtn.textContent = r.rating === 3 ? 'Deliver it' : `Deliver as ${RATING_WORD[r.rating]}`;
      deliverBtn.classList.toggle('primary', r.rating === 3);
      deliverBtn.focus();
    }

    function deliver(): void {
      if (!checked || checked.rating === 0) return;
      result = { lines: current().filter(Boolean), rating: checked.rating, misses };
      modal.close();
    }

    function clear(): void {
      resetWork();
      changed();
      audio.click();
    }

    const modal = new Modal(host, panel, () => resolve(result), { closeOnBackdrop: false });
    audio.open();
  });
}
