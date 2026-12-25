import * as THREE from 'three';
import { LowpolyRenderer } from '../../kit/render/lowpolyRenderer';
import { audio } from '../../kit/systems/audio';
import { applySettingsToDocument } from '../../kit/systems/settings';
import { setReadAloudDefault, speak, stopSpeaking } from '../../kit/systems/speech';
import { choose, h } from '../../kit/ui/dom';
import { openGrownups } from '../../kit/ui/grownups';
import { openSettings } from '../../kit/ui/settingsPanel';
import { CAST, CHAPTERS, HUB_LINES, LINES, type Chapter } from './content';
import { GROWNUPS, progressView } from './guide';
import { buildHub } from './hubScene';
import { ICONS } from './icons';
import { jeliAwa } from './models';
import { AKSUM_SONG, DOGON_SONG, EGYPT_SONG, HUB_SONG, KUSH_SONG, MAASAI_SONG, MALI_SONG, ZIMBABWE_SONG, ZULU_SONG } from './music';
import { Play } from './play';
import { portrait } from './portrait';
import { bookCount, openBook } from './book';
import { allDone, ORDER, store, type AkbSave, type ChapterId } from './save';
import { nextRoute, routeMesh, ROUTES, TRADE_MAP, type Route } from './tradeMap';

/**
 * Kingdom Builders: Africa. The title, the map of Africa (the hub) and the
 * chapters: Egypt, Kush and Aksum (part 1), Great Zimbabwe, Mali and the
 * Dogon (part 2), and the Zulu Kingdom and the Maasai (part 3). The Griot's
 * Book (book.ts) keeps the story cards. When every chapter is finished, the
 * Trade Map (tradeMap.ts) opens on the hub, and each finished chapter offers
 * Free Build.
 */

/** Chapters that can be played now, in the order they open. */
const PLAYABLE_IDS = ORDER;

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

export class Game {
  private save: AkbSave;
  private lp: LowpolyRenderer | null = null;
  private play: Play | null = null;
  private screen: HTMLElement | null = null;
  private awaPic = '';

  constructor(private readonly host: HTMLElement) {
    this.save = store.load();
    applySettingsToDocument();
    setReadAloudDefault(false);
    document.body.classList.add('akb');
    audio.addSong('hub', HUB_SONG);
    audio.addSong('egypt', EGYPT_SONG);
    audio.addSong('kush', KUSH_SONG);
    audio.addSong('aksum', AKSUM_SONG);
    audio.addSong('zimbabwe', ZIMBABWE_SONG);
    audio.addSong('mali', MALI_SONG);
    audio.addSong('dogon', DOGON_SONG);
    audio.addSong('zulu', ZULU_SONG);
    audio.addSong('maasai', MAASAI_SONG);
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    (window as unknown as { __akb?: unknown }).__akb = this;
  }

  start(): void {
    this.awaPic = portrait(jeliAwa().group, { height: 1.12, distance: 2.1 });
    this.showTitle();
  }

  private clear(): void {
    stopSpeaking();
    this.play?.dispose();
    this.play = null;
    this.lp?.dispose();
    this.lp = null;
    this.screen?.remove();
    this.screen = null;
    this.host.querySelectorAll('.akb-stage, .akb-ui').forEach((e) => e.remove());
  }

  private mount(): { stage: HTMLElement; ui: HTMLElement } {
    const stage = h('div', { class: 'akb-stage' });
    const ui = h('div', { class: 'akb-ui' });
    this.host.append(stage, ui);
    this.screen = ui;
    return { stage, ui };
  }

  private hubRenderer(stage: HTMLElement): {
    lp: LowpolyRenderer;
    pins: ReturnType<typeof buildHub>['pins'];
  } {
    // Phones and upright tablets see the whole continent from higher up.
    const tall = window.innerWidth < 720 || window.innerHeight > window.innerWidth;
    const lp = new LowpolyRenderer(stage, {
      view: tall
        ? {
            target: new THREE.Vector3(-0.5, 0, 9),
            // Fit the continent's width: a phone needs to be further away than an upright tablet.
            distance: Math.max(110, Math.min(190, (84 * window.innerHeight) / window.innerWidth)),
            yaw: 0,
            pitch: 66,
          }
        : {
            target: new THREE.Vector3(9, 0, -1),
            distance: 122,
            yaw: 0,
            pitch: 62,
          },
      bounds: 38,
      minDistance: 30,
      maxDistance: 200,
      shadowSize: 60,
    });
    const { pins } = buildHub(lp);
    lp.scene.fog = null;
    this.lp = lp;
    return { lp, pins };
  }

  // ── Title ──

  showTitle(): void {
    this.clear();
    const { stage, ui } = this.mount();
    const { lp } = this.hubRenderer(stage);
    lp.goal.distance *= 0.8;
    lp.onFrame((dt) => {
      if (!document.querySelector('.modal-back')) lp.goal.yaw += dt * 2;
    });
    lp.start();
    const started = this.save.introSeen || Object.keys(this.save.towns).length > 0;
    const play = h(
      'button',
      {
        class: 'akb-go akb-big',
        type: 'button',
        'data-action': 'play',
        'data-autofocus': true,
      },
      started ? 'Continue' : 'Play',
    );
    play.addEventListener('click', () => {
      audio.unlock();
      audio.click();
      this.showHub();
    });
    const settingsBtn = h('button', { class: 'akb-small-btn', type: 'button' }, icon('gear'), 'Settings');
    settingsBtn.addEventListener('click', () => this.openSettings());
    const grown = h('button', { class: 'akb-small-btn', type: 'button' }, icon('info'), 'For grown-ups');
    grown.addEventListener('click', () => this.openGrownups());
    ui.append(
      h(
        'div',
        { class: 'akb-titlecard akb-panel' },
        h('img', { src: this.awaPic, alt: '' }),
        h('h1', {}, HUB_LINES.title),
        h('p', {}, 'Build towns in the great kingdoms of Africa. Farm, trade, and raise great works, with Jeli Awa the griot as your guide.'),
        play,
        h('div', { class: 'akb-row-btns' }, settingsBtn, grown),
        h('p', { class: 'akb-note' }, 'Eight chapters, from Ancient Egypt to the Maasai, and the Trade Map finale.'),
      ),
    );
    window.setTimeout(() => play.focus(), 50);
    audio.play('hub');
  }

  // ── The map of Africa ──

  showHub(): void {
    this.clear();
    const { stage, ui } = this.mount();
    const { lp, pins } = this.hubRenderer(stage);
    ui.append(h('div', { class: 'akb-title akb-panel' }, h('h1', {}, HUB_LINES.title), h('p', {}, HUB_LINES.hint)));
    const menu = h('div', { class: 'akb-menu akb-panel akb-hub-menu' });
    const mbtn = (label: string, ic: string, fn: () => void) => {
      const b = h(
        'button',
        {
          class: 'akb-icon-btn',
          type: 'button',
          'aria-label': label,
          title: label,
        },
        icon(ic),
      );
      b.addEventListener('click', () => {
        audio.click();
        fn();
      });
      menu.append(b);
    };
    mbtn('Settings', 'gear', () => this.openSettings());
    const count = bookCount(this.save);
    const bookBtn = h('button', { class: 'akb-book-btn akb-panel', type: 'button', 'data-action': 'book' }, icon('book'), h('span', {}, 'Griot’s Book'), h('small', {}, `${count.earned}/${count.total}`));
    bookBtn.addEventListener('click', () => {
      audio.click();
      openBook(this.host, this.save, this.awaPic);
    });
    ui.append(bookBtn);
    mbtn('For grown-ups', 'info', () => this.openGrownups());
    ui.append(menu);
    // Trade routes already drawn stay on the map.
    for (const r of ROUTES) if (this.save.routes.includes(r.id)) lp.scene.add(routeMesh(r));

    const card = h('div', {
      class: 'akb-chapter akb-panel',
      hidden: true,
      role: 'dialog',
      'aria-label': 'Chapter',
    });
    ui.append(card);
    const labels = pins.map((pin) => {
      const c = pin.chapter;
      const id = c.id as ChapterId;
      const playable = PLAYABLE_IDS.includes(id);
      const open = playable && this.save.open.includes(id);
      const done = this.save.done.includes(id);
      const el = h(
        'button',
        {
          class: `akb-pin${open ? '' : ' akb-pin-locked'}`,
          type: 'button',
          'data-chapter': c.id,
          'aria-label': `${c.name}${done ? ', finished' : open ? '' : playable ? ', locked' : ', coming later'}`,
        },
        h('i', {}),
        c.name,
      );
      (el.firstElementChild as HTMLElement).style.background = c.color;
      if (done) el.append(icon('check'));
      else if (!open) el.append(icon('lock'));
      el.addEventListener('click', () => {
        audio.click();
        ui.querySelector<HTMLElement>('.akb-side-pop')?.setAttribute('hidden', '');
        this.chapterCard(card, c);
      });
      ui.append(el);
      return { el, pin };
    });
    const placeLabels = () => {
      // Cards on top of the map: a label under one is hidden, not half-covered.
      const covers = [...ui.querySelectorAll<HTMLElement>('.akb-chapter, .akb-hub-talk, .akb-side-pop')].filter((c) => !c.hidden && c.offsetParent !== null).map((c) => c.getBoundingClientRect());
      const vw = window.innerWidth;
      const narrow = vw < 720;
      for (const { el, pin } of labels) {
        const p = lp.toScreen(pin.top);
        const half = el.offsetWidth / 2;
        // Keep every label fully on screen (pins near the coast sit close to the edge on a phone).
        const x = Math.min(vw - half - 6, Math.max(half + 6, p.x + (narrow ? (pin.chapter.labelDx ?? 0) * 0.6 : (pin.chapter.labelDx ?? 0))));
        el.style.left = `${x}px`;
        el.style.top = `${p.y + (pin.chapter.labelDy ?? 0)}px`;
        el.style.display = p.visible ? '' : 'none';
        const r = el.getBoundingClientRect();
        const under = covers.some((c) => r.right > c.left + 2 && r.left < c.right - 2 && r.bottom > c.top + 2 && r.top < c.bottom - 2);
        el.style.visibility = under ? 'hidden' : '';
      }
    };
    lp.onFrame(placeLabels);
    // Cards opening and closing move labels right away, not on the next drawn frame.
    new MutationObserver(placeLabels).observe(ui, { subtree: true, attributes: true, attributeFilter: ['hidden'], childList: true });
    // The timeline.
    const min = -3200;
    const span = 2025 - min;
    // On a wide screen the timeline stays open; otherwise it opens from a button, so it never covers the map.
    const roomy = window.innerWidth >= 1200 && window.innerHeight >= 700;
    const sideClose = h('button', { class: 'akb-icon-btn', type: 'button', 'aria-label': 'Close the timeline', title: 'Close' }, icon('close'));
    const side = h(
      'div',
      { class: `akb-side akb-panel${roomy ? '' : ' akb-side-pop'}`, hidden: !roomy, role: roomy ? undefined : 'dialog', 'aria-label': HUB_LINES.timeline },
      h('div', { class: 'akb-side-head' }, h('h3', {}, HUB_LINES.timeline), roomy ? null : sideClose),
    );
    for (const c of [...CHAPTERS].sort((a, b) => a.from - b.from)) {
      const bar = h('i', { class: c.today ? 'today' : '' });
      bar.style.left = `${((c.from - min) / span) * 100}%`;
      bar.style.width = `${((c.to - c.from) / span) * 100}%`;
      bar.style.background = c.color;
      bar.style.color = c.color;
      side.append(
        h(
          'div',
          { class: 'akb-row', title: years(c) },
          h('span', {}, c.name),
          h(
            'div',
            {
              class: 'akb-track',
              role: 'img',
              'aria-label': `${c.name}: ${years(c)}`,
            },
            bar,
          ),
        ),
      );
    }
    const scale = h('div', { class: 'akb-scale akb-scale-abs' });
    for (const [label, year, shift] of [
      ['3000 BCE', -3000, '-50%'],
      ['1 CE', 1, '-50%'],
      ['today', 2025, '-100%'],
    ] as const) {
      const s = h('span', {}, label);
      s.style.left = `${((year - min) / span) * 100}%`;
      s.style.transform = `translateX(${shift})`;
      scale.append(s);
    }
    side.append(scale, h('p', { class: 'akb-note' }, 'An arrow means the people still live on today.'));
    ui.append(side);
    if (!roomy) {
      const timeBtn = h('button', { class: 'akb-time-btn akb-panel', type: 'button', 'data-action': 'timeline', 'aria-expanded': 'false' }, icon('map'), HUB_LINES.timeline);
      const toggle = (open: boolean) => {
        side.hidden = !open;
        timeBtn.setAttribute('aria-expanded', String(open));
        if (open) card.hidden = true;
      };
      timeBtn.addEventListener('click', () => {
        audio.click();
        toggle(timeBtn.getAttribute('aria-expanded') !== 'true');
      });
      sideClose.addEventListener('click', () => {
        audio.click();
        toggle(false);
        timeBtn.focus();
      });
      ui.append(timeBtn);
    }
    if (allDone(this.save)) {
      const trade = h('button', { class: 'akb-trade-btn akb-panel', type: 'button', 'data-action': 'trade-map' }, icon('map'), h('span', {}, TRADE_MAP.title), h('small', {}, `${this.save.routes.length}/${ROUTES.length}`));
      trade.addEventListener('click', () => {
        audio.click();
        card.hidden = true;
        this.tradeMap(ui, lp, trade);
      });
      ui.append(trade);
    }
    lp.start();
    audio.play('hub');

    if (allDone(this.save) && !this.save.routes.length && !this.save.tradeMapDone) {
      this.hubTalk(ui, [LINES.tradeMapOpen, 'Press the Trade Map button to see how Africa’s kingdoms were joined together.']);
    } else if (!this.save.introSeen) {
      this.save.introSeen = true;
      store.save(this.save);
      this.hubTalk(ui, [
        `Hello! I am ${CAST.awa.name}, a griot. Griots keep the history of their people in songs and stories, and pass it on.`,
        'Africa is the second-biggest continent. Many peoples and kingdoms have lived here, in deserts, rainforests, grasslands and highlands, over thousands of years.',
        'You can start in one of two places: Ancient Egypt, on the river Nile in the north, or Great Zimbabwe, the city of stone in the south. Pick one on the map to begin! The other stays open for later.',
      ]);
    }
  }

  private hubTalk(ui: HTMLElement, lines: string[]): void {
    let i = 0;
    const box = h('div', {
      class: 'akb-talk akb-panel akb-hub-talk',
      role: 'status',
      'aria-live': 'polite',
    });
    const render = () => {
      const next = h('button', { class: 'akb-talk-next', type: 'button', 'data-action': 'talk-next' }, i < lines.length - 1 ? 'Next' : 'OK');
      next.addEventListener('click', () => {
        audio.click();
        i++;
        stopSpeaking();
        if (i >= lines.length) box.remove();
        else render();
      });
      const read = h(
        'button',
        {
          class: 'akb-icon-btn akb-read',
          type: 'button',
          'aria-label': 'Read aloud',
        },
        icon('speaker'),
      );
      read.addEventListener('click', () => speak(lines[i], { force: true }));
      box.replaceChildren(h('img', { src: this.awaPic, alt: '' }), h('div', {}, h('b', {}, CAST.awa.name), h('p', {}, lines[i]), h('div', { class: 'akb-talk-row' }, read, next)));
      speak(lines[i]);
    };
    render();
    ui.append(box);
  }

  private chapterCard(card: HTMLElement, c: Chapter): void {
    const id = c.id as ChapterId;
    const playable = PLAYABLE_IDS.includes(id);
    const open = playable && this.save.open.includes(id);
    const town = this.save.towns[id];
    const done = this.save.done.includes(id);
    const close = h('button', { class: 'akb-icon-btn', type: 'button', 'aria-label': 'Close' }, icon('close'));
    close.addEventListener('click', () => (card.hidden = true));
    const body: Array<HTMLElement | string> = [
      h('div', { class: 'akb-sel-head' }, h('i', { class: 'akb-swatch', style: `background:${c.color}` }), h('h2', {}, c.name), close),
      h('p', { class: 'akb-when' }, years(c)),
      h('p', {}, h('b', {}, 'The land: '), c.land),
      h('p', {}, h('b', {}, 'Great work: '), c.greatWork),
    ];
    if (open) {
      const go = h(
        'button',
        {
          class: 'akb-go',
          type: 'button',
          'data-action': 'start-chapter',
          'data-autofocus': true,
        },
        town ? (done ? 'Visit your city' : 'Continue') : 'Start',
      );
      go.addEventListener('click', () => {
        audio.click();
        this.openChapter(id);
      });
      const row = h('div', { class: 'akb-row-btns' }, go);
      if (town) {
        const again = h(
          'button',
          {
            class: 'akb-small-btn',
            type: 'button',
            'data-action': 'restart-chapter',
          },
          'Start this chapter again',
        );
        again.addEventListener('click', async () => {
          const pick = await choose(this.host, 'Start again?', `Your town in ${c.name} will be cleared and you will start from a small village. Story cards you earned stay in your book.`, [
            { id: 'yes', label: 'Yes, start again', kind: 'danger' },
            { id: 'no', label: 'No, keep my town', kind: 'primary' },
          ]);
          if (pick === 'yes') {
            delete this.save.towns[id];
            store.save(this.save);
            this.openChapter(id);
          }
        });
        row.append(again);
      }
      if (done) {
        const free = h('button', { class: 'akb-small-btn', type: 'button', 'data-action': 'free-build' }, this.save.free[id] ? 'Free Build (continue)' : 'Free Build');
        free.addEventListener('click', () => {
          audio.click();
          this.openChapter(id, true);
        });
        row.append(free);
      }
      body.push(row);
      if (done) body.push(h('p', { class: 'akb-note' }, 'You reached the Golden Age here. In Free Build, every building is open and there are no goals: build the town you imagine.'));
    } else if (playable) {
      const before = PLAYABLE_IDS[PLAYABLE_IDS.indexOf(id) - 1];
      body.push(h('p', { class: 'akb-note' }, icon('lock'), `Finish ${CHAPTERS.find((x) => x.id === before)!.name} first to open this chapter.`));
      if (!this.save.done.length) body.push(h('p', { class: 'akb-note' }, 'You can start with Ancient Egypt or Great Zimbabwe.'));
    } else body.push(h('p', { class: 'akb-note' }, 'This chapter is coming in a later update.'));
    card.replaceChildren(...body);
    card.hidden = false;
    (card.querySelector('[data-autofocus]') as HTMLElement | null)?.focus();
  }

  openChapter(id: ChapterId, free = false): void {
    this.clear();
    this.play = new Play(this.host, this.save, id, {
      leave: () => this.showHub(),
      settings: () => this.openSettings(),
      grownups: () => this.openGrownups(),
      free,
    });
  }

  // ── The Trade Map finale ──

  private tradeMap(ui: HTMLElement, lp: LowpolyRenderer, btn: HTMLElement): void {
    ui.querySelector('.akb-trade')?.remove();
    const panel = h('div', { class: 'akb-chapter akb-trade akb-panel', role: 'dialog', 'aria-label': TRADE_MAP.title });
    ui.append(panel);
    const close = () => {
      stopSpeaking();
      panel.remove();
      btn.focus();
    };
    const head = () => {
      const x = h('button', { class: 'akb-icon-btn', type: 'button', 'aria-label': 'Close', 'data-action': 'trade-close' }, icon('close'));
      x.addEventListener('click', () => {
        audio.click();
        close();
      });
      return h('div', { class: 'akb-sel-head' }, h('img', { class: 'akb-trade-awa', src: this.awaPic, alt: '' }), h('h2', {}, TRADE_MAP.title), x);
    };
    const count = () => (btn.querySelector('small')!.textContent = `${this.save.routes.length}/${ROUTES.length}`);
    const lines = (list: string[], then: () => void) => {
      let i = 0;
      const show = () => {
        const next = h('button', { class: 'akb-go', type: 'button', 'data-action': 'trade-next', 'data-autofocus': true }, i < list.length - 1 ? 'Next' : 'OK');
        next.addEventListener('click', () => {
          audio.click();
          stopSpeaking();
          i++;
          if (i >= list.length) then();
          else show();
        });
        panel.replaceChildren(head(), h('p', {}, list[i]), h('div', { class: 'akb-row-btns' }, next));
        speak(list[i]);
        next.focus();
      };
      show();
    };
    const ask = (r: Route) => {
      const n = ROUTES.indexOf(r) + 1;
      const feedback = h('p', { class: 'akb-note', role: 'status', 'aria-live': 'polite' });
      const choices = h('div', { class: 'akb-choices' });
      for (const c of [...r.choices].sort((a, b) => (a.label < b.label ? -1 : 1))) {
        const b = h('button', { class: 'akb-choice', type: 'button', 'data-correct': String(c.correct) }, c.label);
        b.addEventListener('click', () => {
          if (c.correct) {
            audio.correct();
            this.save.routes.push(r.id);
            store.save(this.save);
            lp.scene.add(routeMesh(r));
            count();
            const from = CHAPTERS.find((x) => x.id === r.chapter)!;
            lp.goal.target.set(from.lon - 17, 0, -(from.lat - 1));
            const go = h('button', { class: 'akb-go', type: 'button', 'data-action': 'trade-next', 'data-autofocus': true }, nextRoute(this.save.routes) ? 'Next route' : 'Finish');
            go.addEventListener('click', () => {
              audio.click();
              stopSpeaking();
              step();
            });
            panel.replaceChildren(head(), h('p', { class: 'akb-kicker' }, `Route ${n} of ${ROUTES.length}: ${r.name}`), h('p', {}, icon('star'), r.explain), h('div', { class: 'akb-row-btns' }, go));
            speak(r.explain);
            go.focus();
          } else {
            audio.retry();
            b.setAttribute('disabled', '');
            feedback.textContent = c.why ?? 'Not quite. Try again.';
          }
        });
        choices.append(b);
      }
      panel.replaceChildren(head(), h('p', { class: 'akb-kicker' }, `Route ${n} of ${ROUTES.length}: ${r.name}`), h('p', {}, r.question), choices, feedback);
      speak(r.question);
      (choices.firstElementChild as HTMLElement | null)?.focus();
    };
    const step = () => {
      const r = nextRoute(this.save.routes);
      if (r) return ask(r);
      lines(TRADE_MAP.finale, () => {
        if (!this.save.tradeMapDone) {
          this.save.tradeMapDone = true;
          if (!this.save.cards.includes(TRADE_MAP.card.title)) this.save.cards.push(TRADE_MAP.card.title);
          store.save(this.save);
        }
        const done = h('button', { class: 'akb-go', type: 'button', 'data-action': 'trade-close', 'data-autofocus': true }, 'Back to the map');
        done.addEventListener('click', () => {
          audio.click();
          close();
        });
        panel.replaceChildren(
          head(),
          h('p', { class: 'akb-kicker' }, 'Story card'),
          h('h3', {}, icon('star'), TRADE_MAP.card.title),
          h('p', {}, TRADE_MAP.card.text),
          h('div', { class: 'akb-evidence' }, h('b', {}, 'How do we know? '), TRADE_MAP.card.evidence),
          h('p', { class: 'akb-note' }, 'This card is in the Griot’s Book now.'),
          h('div', { class: 'akb-row-btns' }, done),
        );
        audio.levelUp();
        done.focus();
      });
    };
    if (!this.save.routes.length && !this.save.tradeMapDone) lines(TRADE_MAP.intro, step);
    else step();
  }

  // ── Settings and grown-ups ──

  private openSettings(): void {
    audio.open();
    openSettings(this.host, {
      grownups: () => this.openGrownups(),
      resetSave: async () => {
        const pick = await choose(this.host, 'Start over?', 'This erases every town, story card and answer saved in this browser for Kingdom Builders: Africa. It cannot be undone.', [
          { id: 'no', label: 'No, keep everything', kind: 'primary' },
          { id: 'yes', label: 'Yes, erase it', kind: 'danger' },
        ]);
        if (pick === 'yes') {
          this.save = store.reset();
          this.showTitle();
        }
      },
    });
  }

  private openGrownups(): void {
    audio.open();
    openGrownups(this.host, GROWNUPS, () => progressView(this.save, this.save.learner));
  }
}
