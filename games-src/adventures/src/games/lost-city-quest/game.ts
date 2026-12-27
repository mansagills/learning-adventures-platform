import { audio } from '../../kit/systems/audio';
import { applySettingsToDocument } from '../../kit/systems/settings';
import { choose } from '../../kit/ui/dom';
import { openGrownups } from '../../kit/ui/grownups';
import { openSettings } from '../../kit/ui/settingsPanel';
import { showTitle } from '../../kit/ui/title';
import { h } from '../../kit/ui/dom';
import { AREA_NAMES, UI } from './content';
import { GROWNUPS } from './grownups';
import { registerSongs } from './music';
import { AREAS, areaStars, totalStars } from './progress';
import { startGame, type GameHandle } from './play';
import { store, type LcqSave } from './save';

/**
 * The Lost City Quest game page: the title card, then the island. The menu
 * has settings, the explorer's look, For grown-ups and back to the title.
 */
export class Game {
  private game: GameHandle | null = null;
  private save: LcqSave = store.load();

  constructor(private readonly host: HTMLElement) {}

  start(): void {
    applySettingsToDocument();
    registerSongs();
    this.showTitle();
  }

  private showTitle(): void {
    const screen = showTitle(this.host, {
      title: UI.title,
      subtitle: UI.subtitle,
      intro: [...UI.intro],
      hasSave: store.exists(),
      continueGame: () => {
        audio.unlock();
        screen.remove();
        this.play(store.load());
      },
      newGame: () => {
        audio.unlock();
        void this.newGame(screen);
      },
      settings: () => openSettings(this.host, { grownups: () => this.grownups() }),
      grownups: () => this.grownups(),
    });
    screen.classList.add('lcq-title');
  }

  private async newGame(screen: HTMLElement): Promise<void> {
    if (store.exists()) {
      const ok = await choose(this.host, 'Start a new game?', 'This erases your finds, stars and explorer in this browser.', [
        { id: 'yes', label: 'Yes, start again', kind: 'danger' },
        { id: 'no', label: 'No, keep my game' },
      ]);
      if (ok !== 'yes') return;
      this.save = store.reset();
    }
    screen.remove();
    this.play(store.load());
  }

  private play(save: LcqSave): void {
    this.save = save;
    this.game = startGame(this.host, {
      save,
      low: save.lowDetail,
      onSave: (s) => {
        this.save = s;
        store.save(s);
      },
      onMenu: () => void this.menu(),
    });
  }

  private async menu(): Promise<void> {
    const pick = await choose(this.host, UI.menu, `${UI.stars}: ${totalStars(this.save.progress)} of ${AREAS.length * 3}.`, [
      { id: 'resume', label: 'Back to the island', kind: 'primary' },
      { id: 'look', label: 'Change your explorer' },
      { id: 'settings', label: 'Settings' },
      { id: 'grownups', label: 'For grown-ups' },
      { id: 'title', label: 'Back to the title screen' },
    ]);
    if (pick === 'look') this.game?.changeLook();
    else if (pick === 'settings')
      openSettings(this.host, {
        grownups: () => this.grownups(),
        resetSave: () => {
          store.reset();
          location.reload();
        },
      });
    else if (pick === 'grownups') this.grownups();
    else if (pick === 'title') {
      store.save(this.save);
      location.reload();
    }
  }

  private grownups(): void {
    openGrownups(this.host, GROWNUPS, () => this.progressPage());
  }

  private progressPage(): HTMLElement {
    const p = this.save.progress;
    return h(
      'div',
      {},
      h('p', { text: `Stars: ${totalStars(p)} of ${AREAS.length * 3}. Finds: ${p.clues.length}.` }),
      h(
        'ul',
        { class: 'gu-list' },
        ...AREAS.map((a) => {
          const s = areaStars(p, a);
          return h('li', {}, h('strong', { text: `${AREA_NAMES[a]}: ` }), [s.finds ? 'all clues found' : 'clues still to find', s.puzzle ? 'puzzle solved' : 'puzzle not yet', s.talk ? 'last question answered' : 'last question not yet'].join(', '));
        }),
      ),
    );
  }
}
