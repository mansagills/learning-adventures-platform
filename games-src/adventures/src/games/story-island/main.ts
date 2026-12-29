import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '../../kit/ui/kit.css';
import './si.css';
import { audio } from '../../kit/systems/audio';
import { choose, h } from '../../kit/ui/dom';
import { openGrownups } from '../../kit/ui/grownups';
import { openSettings } from '../../kit/ui/settingsPanel';
import { showTitle } from '../../kit/ui/title';
import { CAST, STAGE_NAMES } from './content';
import { GROWNUPS } from './grownups';
import { startGame } from './play';
import { growth, islandName, readSaveFile, saveFileText, stars, store, type SiSave } from './progress';
import { REQUESTS, DAYS } from './requests';
import { RATING_WORD } from './writing';

/** Story Island's page: the title card, then the island. */

const host = document.getElementById('app')!;
let current: SiSave | null = null;

function progressReport(): HTMLElement {
  const s = current ?? store.load();
  const done = REQUESTS.filter((r) => s.jobs[r.id] === 'done');
  const st = stars(s);
  const tries = Object.entries(s.hints)
    .filter(([, n]) => (n ?? 0) > 0)
    .map(([k, n]) => `${k}: ${n}`)
    .join(', ');
  const download = h('button', {
    class: 'btn',
    type: 'button',
    text: 'Download a save file',
    onclick: () => {
      const blob = new Blob([saveFileText(s)], { type: 'application/json' });
      const a = h('a', { href: URL.createObjectURL(blob), download: 'story-island-save.json' }) as HTMLAnchorElement;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    },
  });
  const file = h('input', { type: 'file', accept: '.json,application/json', class: 'si-file', 'aria-label': 'Load a save file' }) as HTMLInputElement;
  const msg = h('p', { 'aria-live': 'polite' });
  file.addEventListener('change', async () => {
    const f = file.files?.[0];
    if (!f) return;
    const loaded = readSaveFile(await f.text());
    if (!loaded) {
      msg.textContent = 'That file is not a Story Island save.';
      return;
    }
    store.save(loaded);
    window.location.reload();
  });
  return h(
    'div',
    {},
    h(
      'p',
      {},
      s.started
        ? `${s.name} lives on ${islandName(s)} (level ${s.level}). ${s.finished ? 'The Story Festival is done.' : `Day ${s.day} of ${DAYS}: ${STAGE_NAMES[growth(s)]}.`} Writing jobs finished: ${done.length} of ${REQUESTS.length}. Best ratings: ${st.got} of ${st.of}.`
        : 'Not started yet.',
    ),
    done.length
      ? h('ul', { class: 'gu-list' }, ...done.map((r) => h('li', {}, h('strong', { text: `${r.title}: ` }), `${RATING_WORD[s.pieces[r.id]?.rating ?? 1]}, for ${CAST[r.deliverTo].name}.`)))
      : '',
    tries ? h('p', {}, `Checks that needed another try, by kind of writing: ${tries}.`) : '',
    h('p', {}, 'Your child’s writing is kept in this browser. To move it to another computer, download a save file and load it there.'),
    h('div', { class: 'si-file-row' }, download, file),
    msg,
  );
}

const grownups = () => openGrownups(host, GROWNUPS, progressReport);

function settingsPanel(): void {
  openSettings(host, {
    grownups,
    resetSave: async () => {
      const ok = await choose(host, 'Start over?', 'This erases your island and your writing in this browser. Settings are kept.', [
        { id: 'yes', label: 'Yes, erase my island', kind: 'danger' },
        { id: 'no', label: 'No, keep playing' },
      ]);
      if (ok === 'yes') {
        store.reset();
        window.location.reload();
      }
    },
  });
}

function play(): void {
  try {
    const game = startGame(host, { onMenu: settingsPanel, onGrownups: grownups });
    current = game.save;
  } catch (err) {
    console.error(err);
    host.replaceChildren(
      h(
        'div',
        { class: 'screen' },
        h('div', { class: 'panel title-card' }, h('h1', { class: 'logo', text: 'Story Island' }), h('p', { text: 'Sorry, this browser could not start the game. It needs WebGL, which current versions of Chrome, Edge, Safari and Firefox have. Please try one of those.' })),
      ),
    );
  }
}

function boot(): void {
  host.classList.add('si-host');
  const title = showTitle(host, {
    title: 'Story Island',
    subtitle: 'Write for your neighbors, and watch the island grow',
    intro: [
      'Move to a tiny island where the neighbors need things written: a sign, a recipe, letters, a lost-goat poster, a bedtime story. Write each one at the Writing Desk, deliver it, and watch the island change.',
      'Grades 2 to 5, with three levels. Six days, eighteen writing jobs, and a Story Festival at the end. No typing needed.',
    ],
    hasSave: store.exists() && store.load().started,
    continueGame: () => {
      audio.unlock();
      title.remove();
      play();
    },
    newGame: async () => {
      audio.unlock();
      if (store.exists() && store.load().started) {
        const ok = await choose(host, 'Start a new island?', 'This erases your island and your writing in this browser.', [
          { id: 'yes', label: 'Yes, start again', kind: 'danger' },
          { id: 'no', label: 'No, keep my island' },
        ]);
        if (ok !== 'yes') return;
      }
      store.reset();
      title.remove();
      play();
    },
    settings: () => openSettings(host, { grownups }),
    grownups,
  });
}

boot();
