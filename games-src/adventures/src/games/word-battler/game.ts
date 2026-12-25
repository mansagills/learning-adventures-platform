import type { Expression } from '../../kit/art/portraits';
import { bus } from '../../kit/core/events';
import { audio } from '../../kit/systems/audio';
import { Input } from '../../kit/systems/input';
import { applySettingsToDocument, isTouchDevice, settings, touchControlsVisible, updateSettings } from '../../kit/systems/settings';
import { setReadAloudDefault, speak, stopSpeaking } from '../../kit/systems/speech';
import { openCustomize } from '../../kit/ui/customize';
import { choose, h, Modal } from '../../kit/ui/dom';
import { openGrownups } from '../../kit/ui/grownups';
import { mountToasts, toast, Toolbar } from '../../kit/ui/hud';
import { openSettings } from '../../kit/ui/settingsPanel';
import { Talk, type Speaker } from '../../kit/ui/talk';
import { TouchControls } from '../../kit/ui/touch';
import { showTitle } from '../../kit/ui/title';
import { HAIR16, look16FromAppearance, paintHero, paintPortrait16, type Look16, type Mood } from '../../kit/worlds';
import '../../kit/worlds/worlds.css';
import { AMARA_NWOSU, JOAQUIN_HERRERA, MEI_ZHOU, paintInkEgg, quillPortrait, RAVI_KAPOOR, ROOK, SELA_MATAELE } from '../../kit/worlds/storybook/art';
import { ARCH, type BattlePlace } from '../../kit/worlds/storybook/farpages';
import { paintCreature, type BodyPlan } from '../../kit/worlds/storybook/creatures';
import { BattleScreen, wordCard, type BattleEnd } from './battle';
import { AFTER_HATCH, amaraHint, CONTROLS_TIP_KEYS, CONTROLS_TIP_TOUCH, ENDING, FESTIVAL, GROWNUPS, HATCH_INK, HATCH_NAME, OPENING, PAGE_TURNS, PEOPLE, QUILL_HELLO, QUILL_LINES, QUILL_TIPS, STORY_PAGES, THESAUREX, TRAINER_LINES } from './content';
import { CREATURE, CREATURES, HOME_NAME, RARITY } from './creatures';
import { BATTLE_SONG, INKWOOD_SONG, TRAINER_SONG } from './music';
import { pix } from './pix';
import { canBattle, gatesOpen, GLOW_FULL, GLOW_PRACTICE, grewInto, growers, INK_COLORS, mastered, MASTER_WAYS, NICKNAMES, noteAnswer, PAGES, pickEncounter, practiced, ROOK_TRAINER, rookSpot, SKILL_NAME, stepsToNext, TEAM_MAX, TRAINERS, type Region, type TrainerId } from './progress';
import { cap, meaningChoices, seeded, WAY_NAME, type Skill } from './rules';
import { freshSave, readSaveFile, saveFileText, START, store, type WordSave } from './save';
import { InkWorld, type PersonId, type Target } from './world';
import { WORD } from './words';

const LOOKS: Record<PersonId, Look16> = { amara: AMARA_NWOSU, ravi: RAVI_KAPOOR, mei: MEI_ZHOU, joaquin: JOAQUIN_HERRERA, sela: SELA_MATAELE, rook: ROOK };
const MOOD: Record<Expression, Mood> = { neutral: 'neutral', smile: 'smile', curious: 'curious', proud: 'smile', thinking: 'thinking' };

type Mode = 'title' | 'world' | 'busy' | 'battle';
type Who = PersonId | 'quill';
type BookTab = 'team' | 'words' | 'practice' | 'story';

export class Game {
  private readonly world: InkWorld;
  private readonly input = new Input();
  private readonly talk: Talk;
  private touch: TouchControls | null = null;
  private save: WordSave;
  private mode: Mode = 'title';
  private last = performance.now();
  private hud!: HTMLElement;
  private glowEl!: HTMLElement;
  private teamEl!: HTMLElement;
  private promptEl!: HTMLButtonElement;
  private target: Target | null = null;
  private toolbar!: Toolbar;
  private titleEl: HTMLElement | null = null;
  private readonly speakers: Record<Who, Speaker>;
  private rnd: () => number;
  private nextGrass: number;
  private quillCount = 0;
  private book: Modal | null = null;
  /** The battle on screen (for the test hook). */
  private battleScreen: BattleScreen | null = null;

  constructor(private readonly host: HTMLElement) {
    applySettingsToDocument();
    setReadAloudDefault(true);
    document.body.classList.add('world-storybook');
    this.save = store.exists() ? store.load() : freshSave();
    this.rnd = seeded(this.save.seed + 7);
    this.nextGrass = stepsToNext(this.rnd());
    this.world = new InkWorld(host);
    this.talk = new Talk(host);
    const cache = new Map<string, string>();
    const person = (id: PersonId): Speaker => ({
      ...PEOPLE[id],
      portrait: (e: Expression) => {
        const key = `${id}-${e}`;
        let u = cache.get(key);
        if (!u) cache.set(key, (u = paintPortrait16(LOOKS[id], MOOD[e]).toDataURL(2)));
        return u;
      },
    });
    this.speakers = {
      amara: person('amara'),
      ravi: person('ravi'),
      mei: person('mei'),
      joaquin: person('joaquin'),
      sela: person('sela'),
      rook: person('rook'),
      quill: {
        ...PEOPLE.quill,
        portrait: (e: Expression) => {
          const happy = e === 'smile' || e === 'proud';
          const key = `quill-${happy}`;
          let u = cache.get(key);
          if (!u) cache.set(key, (u = quillPortrait(happy).toDataURL(1)));
          return u;
        },
      },
    };
    audio.addSong('inkwood', INKWOOD_SONG);
    audio.addSong('battle', BATTLE_SONG);
    audio.addSong('trainer', TRAINER_SONG);
    this.world.onArrive = (t) => this.use(t);
    window.addEventListener('resize', () => this.world.resize());
    this.world.stage.canvas.addEventListener('pointerdown', (e) => this.onPointer(e));
    this.input.onAction((a) => this.onAction(a));
    bus.on('settings:changed', () => {
      this.world.reducedMotion = settings.reducedMotion;
      this.toolbar?.setIcon('sound', settings.muted ? 'soundOff' : 'soundOn', settings.muted ? 'Sound off' : 'Sound');
      this.touch?.setVisible(this.mode === 'world' && touchControlsVisible());
    });
    this.world.reducedMotion = settings.reducedMotion;
    this.buildHud();
    mountToasts(host);
    window.addEventListener('pagehide', () => this.persist());
    (window as unknown as { __wb: unknown }).__wb = {
      state: () => this.debugState(),
      screenOf: (id: string) => {
        const t = this.world.targets.find((x) => x.id === id);
        return t ? this.world.screenOf(t, 0) : null;
      },
      teleport: (x: number, y: number) => this.world.place(x, y),
      /** Meet a wild creature now (as if the grass rustled). */
      encounter: (region: Region = 'meadow') => this.mode === 'world' && void this.wildBattle(region),
      setGlow: (n: number) => {
        this.save.glow = n;
        this.renderHud();
      },
      /** Mark trainers beaten (for testing the later parts). */
      beat: (...ids: TrainerId[]) => {
        for (const id of ids) {
          if (!this.save.beaten.includes(id)) this.save.beaten.push(id);
          const page = TRAINERS[id].page;
          if (page && !this.save.pages.includes(page)) this.save.pages.push(page);
        }
        this.save.pages.sort();
        this.placeProgress();
        this.persist();
      },
      befriend: (...ids: string[]) => {
        for (const id of ids) if (CREATURE[id]) this.befriend(id);
        this.placeProgress();
        this.renderHud();
        this.persist();
      },
      book: (tab: BookTab = 'team') => this.openBook(tab),
      battling: () => !!this.battleScreen,
    };
  }

  start(): void {
    const names = { amara: PEOPLE.amara.name, ravi: PEOPLE.ravi.name, mei: PEOPLE.mei.name, joaquin: PEOPLE.joaquin.name, sela: PEOPLE.sela.name, rook: PEOPLE.rook.name };
    this.world.build(this.playerLook(), LOOKS, names, this.save.at);
    this.placeProgress();
    this.world.setBuddy(this.save.hatched ? this.bodyOf(this.save.team[0] ?? 'inkpip') : null);
    this.world.setNight(this.save.evening ? 1 : 0);
    this.world.establishing = true;
    this.world.follow();
    this.showTitleScreen();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.input.worldActive = this.mode === 'world' && !document.querySelector('.modal-back') && !this.talk.isOpen;
      this.world.establishing = this.mode === 'title';
      if (this.mode !== 'battle') {
        this.world.update(dt, this.mode === 'world' ? this.input : null);
        this.updatePrompt();
        this.checkGrass();
        this.world.render();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  private playerLook(): Look16 {
    return look16FromAppearance(this.save.appearance);
  }

  /** A creature's colors (Inkpip takes the ink color picked when it hatched). */
  private bodyOf(id: string): BodyPlan {
    const c = CREATURE[id];
    if (id !== 'inkpip') return c.body;
    const ink = INK_COLORS.find((x) => x.id === this.save.ink) ?? INK_COLORS[0];
    return { ...c.body, colors: [ink.main, ink.belly] };
  }

  private nameOf(id: string): string {
    return id === 'inkpip' ? this.save.nickname : CREATURE[id].name;
  }

  // ------------------------------------------------------------ title and start

  private showTitleScreen(): void {
    this.mode = 'title';
    this.hud.hidden = true;
    audio.play('title');
    this.titleEl = showTitle(this.host, {
      title: 'Word Battler',
      subtitle: 'Collect word creatures in the Inkwood',
      intro: ['The Inkwood is a land drawn inside a giant storybook. Collect friendly word creatures, battle with words and fill your Word Book.', 'Every move in a battle is a word question. For grades 2 to 5. Every line can be read aloud.'],
      hasSave: store.exists(),
      continueGame: () => {
        audio.unlock();
        this.enterWorld();
      },
      newGame: () => {
        audio.unlock();
        void this.newGame();
      },
      settings: () => openSettings(this.host, { grownups: () => this.openGrownups() }),
      grownups: () => this.openGrownups(),
    });
  }

  private customize(firstTime: boolean, done: () => void): void {
    openCustomize(
      this.host,
      this.save.appearance,
      {
        firstTime,
        noun: 'collector',
        hide: ['accessory'],
        only: { hairStyle: HAIR16 },
        paint: (a, dir, frame) => paintHero(look16FromAppearance(a), 1.5, dir, { walk: frame === 0 ? 1 : frame === 1 ? 0 : 2 }),
      },
      (a) => {
        this.save.appearance = a;
        this.persist();
        this.world.player.setLook(this.playerLook());
        done();
      },
    );
  }

  private async newGame(): Promise<void> {
    if (store.exists()) {
      const ok = await choose(this.host, 'Start a new game?', 'This replaces your creatures and Word Book in this browser. (A save file you downloaded is not changed.)', [
        { id: 'yes', label: 'Yes, start over', kind: 'danger' },
        { id: 'no', label: 'No, go back' },
      ]);
      if (ok !== 'yes') return;
      this.save = store.reset();
      this.world.place(START.x, START.y);
      this.placeProgress();
      this.world.setBuddy(null);
      this.world.setNight(0);
    }
    this.titleEl?.remove();
    this.titleEl = null;
    this.customize(true, () => this.enterWorld());
  }

  private enterWorld(): void {
    this.titleEl?.remove();
    this.titleEl = null;
    this.hud.hidden = false;
    this.mode = 'world';
    this.touch?.setVisible(touchControlsVisible());
    audio.play('inkwood');
    this.renderHud();
    if (!this.save.hatched) void this.opening();
  }

  /** Keeper Amara's welcome, Quill, and the ink egg hatching. */
  private async opening(): Promise<void> {
    this.mode = 'busy';
    this.world.stopWalking();
    await this.talk.say(this.speakers.amara, OPENING);
    await this.talk.say(this.speakers.quill, QUILL_HELLO, 'smile');
    this.talk.end();
    await this.hatch();
    this.mode = 'world';
  }

  private async hatch(): Promise<void> {
    const pick = await this.talk.offer(
      this.speakers.amara,
      HATCH_INK,
      INK_COLORS.map((c) => c.name),
      'curious',
    );
    this.save.ink = INK_COLORS[pick].id;
    this.talk.end();
    await this.eggScene();
    const n = await this.talk.offer(this.speakers.amara, HATCH_NAME, [...NICKNAMES], 'smile');
    this.save.nickname = NICKNAMES[n];
    this.save.hatched = true;
    this.befriend('inkpip');
    this.world.setBuddy(this.bodyOf('inkpip'));
    this.persist();
    this.renderHud();
    this.updateMarkers();
    await this.talk.say(this.speakers.amara, AFTER_HATCH(this.save.nickname));
    await this.talk.say(this.speakers.amara, isTouchDevice() ? CONTROLS_TIP_TOUCH : CONTROLS_TIP_KEYS, 'smile');
    this.talk.end();
  }

  /** The egg wobbles, cracks and hatches (a short picture, skippable). */
  private eggScene(): Promise<void> {
    return new Promise((resolve) => {
      const pic = h('img', { class: 'wbg-egg', alt: 'The ink egg', width: 192, height: 192 });
      const caption = h('p', { class: 'wbg-egg-cap', 'aria-live': 'polite', text: 'The egg is wobbling…' });
      const btn = h('button', { class: 'btn primary', type: 'button', text: 'Continue', hidden: true });
      const root = h('div', { class: 'panel modal wbg-hatch', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'The ink egg hatches' }, pic, caption, btn);
      const modal = new Modal(this.host, root, () => resolve(), { closeOnBackdrop: false, escapeCloses: false });
      const show = (src: string, text: string, alt: string) => {
        pic.src = src;
        pic.alt = alt;
        caption.textContent = text;
      };
      const egg = (f: number) => paintInkEgg(64, f).toDataURL(3);
      const steps: Array<[number, () => void]> = settings.reducedMotion
        ? [[0, () => show(egg(2), 'Crack!', 'The ink egg, cracked')]]
        : [
            [0, () => show(egg(0), 'The egg is wobbling…', 'The ink egg')],
            [500, () => show(egg(1), 'The egg is wobbling…', 'The ink egg, wobbling')],
            [900, () => show(egg(0), 'The egg is wobbling…', 'The ink egg')],
            [1300, () => show(egg(1), 'The egg is wobbling…', 'The ink egg, wobbling')],
            [1800, () => show(egg(2), 'Crack!', 'The ink egg, cracked')],
          ];
      const hatchAt = settings.reducedMotion ? 600 : 2600;
      for (const [t, f] of steps) setTimeout(f, t);
      audio.fx(
        [
          [72, 1.8, 0.1],
          [76, 2.6, 0.12],
          [79, 2.75, 0.12],
          [84, 2.9, 0.25],
        ],
        'triangle',
        0.08,
      );
      setTimeout(() => {
        show(paintCreature(this.bodyOf('inkpip'), 64, 3, 'right').toDataURL(3), 'An Inkpip hatched!', 'A happy Inkpip, a little drop of ink');
        speak('An Inkpip hatched!');
        btn.hidden = false;
        btn.focus();
      }, hatchAt);
      btn.addEventListener('click', () => modal.close());
    });
  }

  // ------------------------------------------------------------ the world

  /** Put Rook, the two gates and Thesaurex where the save says, and refresh the markers. */
  private placeProgress(): void {
    const s = this.save;
    this.world.setRook(rookSpot(s.beaten));
    this.world.setGates(gatesOpen(s.beaten, s.pages));
    this.world.setThesaurex(s.owned.includes('thesaurex') ? null : CREATURE.thesaurex.body);
    this.updateMarkers();
  }

  private updateMarkers(): void {
    const s = this.save;
    const open = (t: TrainerId) => s.hatched && !s.beaten.includes(t) && canBattle(t, s.beaten);
    this.world.setMarkers({
      amara: s.hatched ? null : 'new',
      ravi: open('ravi') ? 'new' : null,
      mei: open('mei') ? 'new' : null,
      joaquin: open('joaquin') ? 'new' : null,
      sela: open('sela') ? 'new' : null,
      rook: open(ROOK_TRAINER[this.world.rookSpot]) ? 'new' : null,
    });
  }

  private updatePrompt(): void {
    const t = this.mode === 'world' ? this.world.nearest() : null;
    this.target = t;
    if (!t) {
      this.promptEl.hidden = true;
      this.touch?.setActLabel(null);
      return;
    }
    if (this.promptEl.dataset.label !== t.label) {
      this.promptEl.dataset.label = t.label;
      this.promptEl.replaceChildren(h('span', { text: t.label }), ...(isTouchDevice() ? [] : [h('span', { class: 'kbd', text: 'Space' })]));
    }
    const s = this.world.screenOf(t, t.id === 'book' ? 2 : 2.9);
    this.promptEl.style.left = `${s.x}px`;
    this.promptEl.style.top = `${s.y}px`;
    this.promptEl.hidden = !s.visible;
    this.touch?.setActLabel(t.id === 'book' ? 'Open' : 'Talk');
  }

  /** Walking in tall grass: after a few steps a wild creature pops out. */
  private checkGrass(): void {
    if (this.mode !== 'world' || !this.save.hatched || document.querySelector('.modal-back') || this.talk.isOpen) {
      this.world.grassSteps = 0;
      return;
    }
    this.checkPlaces();
    const region = this.world.inGrass;
    if (!region) return;
    if (!this.save.said.includes('firstGrass')) {
      this.save.said.push('firstGrass');
      void this.quillSays(QUILL_TIPS.firstGrass);
      return;
    }
    if (this.world.grassSteps >= this.nextGrass) void this.wildBattle(region);
  }

  /** Quill's one-time words when you first walk into the lake, the library, or up to the closed arch. */
  private checkPlaces(): void {
    const s = this.save;
    const once = (key: 'lake' | 'library' | 'archClosed') => {
      if (s.said.includes(key)) return false;
      s.said.push(key);
      void this.quillSays(QUILL_TIPS[key]);
      return true;
    };
    const r = this.world.region;
    if (r === 'lake') once('lake');
    else if (r === 'library' && !once('library') && s.pages.length < PAGES && this.world.player.x > ARCH.x - 1.8) once('archClosed');
  }

  private async quillSays(text: string): Promise<void> {
    const was = this.mode;
    this.mode = 'busy';
    this.world.stopWalking();
    await this.talk.say(this.speakers.quill, text, 'smile');
    this.talk.end();
    if (this.mode === 'busy') this.mode = was === 'battle' ? 'world' : was;
  }

  private onAction(a: string): void {
    if (this.mode === 'battle') {
      if (a === 'mute') this.toggleMute();
      return;
    }
    if (a === 'interact' && this.mode === 'world' && this.target) this.use(this.target);
    else if (a === 'journal' && this.mode === 'world' && !document.querySelector('.modal-back')) this.openBook();
    else if (a === 'mute') this.toggleMute();
    else if (a === 'menu' && this.mode === 'world') this.openSettingsPanel();
    else if (a === 'grownups' && this.mode !== 'title') this.openGrownups();
  }

  private onPointer(e: PointerEvent): void {
    if (this.mode !== 'world' || this.talk.isOpen) return;
    audio.unlock();
    const rect = this.host.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    let best: Target | null = null;
    let bd = 64;
    for (const t of this.world.targets) {
      const s = this.world.screenOf(t, 1.0);
      const d = Math.hypot(s.x - cx, s.y - cy);
      if (d < bd) {
        bd = d;
        best = t;
      }
    }
    if (best) return this.world.walkTo(best);
    const tile = this.world.tileAt(cx, cy);
    if (tile) this.world.walkTo(null, tile);
  }

  private use(t: Target): void {
    if (this.mode !== 'world') return;
    this.world.stopWalking();
    if (t.id === 'book') this.openBook();
    else if (t.id === 'amara') void this.talkAmara();
    else if (t.id === 'thesaurex') void this.talkThesaurex();
    else void this.talkTrainer(t.id);
  }

  private async talkAmara(): Promise<void> {
    this.mode = 'busy';
    if (!this.save.hatched) {
      await this.talk.say(this.speakers.amara, OPENING[3], 'curious');
      this.talk.end();
      await this.hatch();
      this.mode = 'world';
      return;
    }
    const s = this.save;
    if (s.owned.includes('thesaurex') && !s.said.includes('endingAmara')) {
      s.said.push('endingAmara');
      this.persist();
      await this.talk.say(this.speakers.amara, ['You befriended Thesaurex and wrote the last page of the Inkwood. The Word Book is so proud of you!', ENDING[2]], 'proud');
    }
    const options = ['Choose my team', 'Where should I go?', s.evening ? 'Make it daytime' : 'Light the lanterns', 'Change how I look', 'Bye for now'];
    const pick = options[await this.talk.offer(this.speakers.amara, 'Your team is rested and ready. How can I help?', options)];
    if (pick === 'Where should I go?') await this.talk.say(this.speakers.amara, amaraHint(s.beaten, s.owned, CREATURES.length), 'smile');
    this.talk.end();
    this.mode = 'world';
    if (pick === 'Choose my team') this.openBook('team');
    else if (pick === 'Change how I look') this.customize(false, () => undefined);
    else if (pick === 'Make it daytime' || pick === 'Light the lanterns') {
      s.evening = !s.evening;
      this.world.setNight(s.evening ? 1 : 0);
      this.persist();
      toast(s.evening ? 'Lantern time in the Inkwood' : 'Daytime in the Inkwood');
    }
  }

  private async talkTrainer(person: Exclude<PersonId, 'amara'>): Promise<void> {
    this.mode = 'busy';
    const who = this.speakers[person];
    const s = this.save;
    if (!s.hatched) {
      await this.talk.say(who, 'You need a creature first! Keeper Amara at camp has something for you.', 'curious');
      this.talk.end();
      this.mode = 'world';
      return;
    }
    const id: TrainerId = person === 'rook' ? ROOK_TRAINER[this.world.rookSpot] : person;
    const L = TRAINER_LINES[id];
    const done = s.beaten.includes(id);
    if (!done && !canBattle(id, s.beaten)) {
      await this.talk.say(who, L.notYet ?? L.before[0], 'curious');
      this.talk.end();
      this.mode = 'world';
      return;
    }
    if (done) {
      const o = ['Battle again', 'Not now'];
      const pick = await this.talk.offer(who, L.again, o);
      this.talk.end();
      if (pick !== 0) {
        this.mode = 'world';
        return;
      }
    } else {
      await this.talk.say(who, L.before.slice(0, -1));
      const pick = await this.talk.offer(who, L.before[L.before.length - 1], ['Battle!', 'Not yet']);
      this.talk.end();
      if (pick !== 0) {
        this.mode = 'world';
        return;
      }
    }
    const t = TRAINERS[id];
    const end = await this.battle({ foe: t.team, trainer: t.name, region: t.region });
    if (end === 'lost') {
      await this.talk.say(who, L.lost, 'smile');
      this.talk.end();
      this.backToCamp();
      return;
    }
    // The win and its Story Book page are saved together, so closing the game
    // mid-talk can't lose the page. A repeat win hands back a page that is missing.
    const newPage = !!t.page && !s.pages.includes(t.page);
    if (newPage) {
      s.pages.push(t.page!);
      s.pages.sort();
    }
    if (done) {
      if (newPage) {
        this.persist();
        toast(`Story Book page ${t.page} found! Read it in the Word Book.`, 'reward');
        audio.levelUp();
        this.placeProgress();
      }
      this.mode = 'world';
      return;
    }
    s.beaten.push(id);
    this.persist();
    await this.talk.say(who, L.after, 'proud');
    this.talk.end();
    if (newPage) {
      toast(`Story Book page ${t.page} found! Read it in the Word Book.`, 'reward');
      audio.levelUp();
    }
    this.placeProgress();
    if (id === 'rook-end') {
      await this.talk.say(this.speakers.quill, PAGE_TURNS, 'smile');
      this.talk.end();
    }
    if (t.page && s.pages.length >= PAGES && !s.said.includes('festival')) {
      // the fourth page opens the arch, and the Word Festival begins at lantern time
      s.said.push('festival');
      s.evening = true;
      this.world.setNight(1);
      await this.talk.say(this.speakers.quill, FESTIVAL, 'smile');
      this.talk.end();
    }
    this.persist();
    this.mode = 'world';
  }

  /** Thesaurex at the top of Lexicon Summit: the last battle, then its five bond words. */
  private async talkThesaurex(): Promise<void> {
    const s = this.save;
    if (s.owned.includes('thesaurex')) return;
    this.mode = 'busy';
    this.world.stopWalking();
    if (!s.beaten.includes('rook-summit')) {
      await this.talk.say(this.speakers.quill, THESAUREX.asleep, 'curious');
      this.talk.end();
      this.mode = 'world';
      return;
    }
    await this.talk.say(this.speakers.quill, THESAUREX.before, 'curious');
    const pick = await this.talk.offer(this.speakers.quill, THESAUREX.ask, ['Battle!', 'Not yet']);
    this.talk.end();
    if (pick !== 0) {
      this.mode = 'world';
      return;
    }
    const end = await this.battle({ foe: 'thesaurex', owned: false, region: 'summit' });
    if (end === 'befriended') {
      this.befriend('thesaurex');
      this.world.setThesaurex(null);
      toast('Thesaurex joined your team!', 'reward');
      this.persist();
      this.renderHud();
      await this.talk.say(this.speakers.quill, ENDING, 'proud');
      this.talk.end();
      this.updateMarkers();
      this.mode = 'world';
    } else if (end === 'lost') {
      await this.talk.say(this.speakers.quill, THESAUREX.lost, 'smile');
      this.talk.end();
      this.backToCamp();
    } else this.mode = 'world';
  }

  private backToCamp(): void {
    this.world.place(START.x, START.y);
    this.save.at = { ...START };
    this.persist();
    this.mode = 'world';
    toast('Your team is resting at camp. Nothing was lost.');
    if (!this.save.said.includes('firstLoss')) {
      this.save.said.push('firstLoss');
      void this.quillSays(QUILL_TIPS.firstLoss);
    }
  }

  // ------------------------------------------------------------ battles

  private befriend(id: string): void {
    const s = this.save;
    if (!s.owned.includes(id)) s.owned.push(id);
    if (!s.met.includes(id)) s.met.push(id);
    if (!s.team.includes(id) && s.team.length < TEAM_MAX) s.team.push(id);
  }

  private async wildBattle(region: Region): Promise<void> {
    this.mode = 'busy';
    this.world.stopWalking();
    this.world.grassSteps = 0;
    this.nextGrass = stepsToNext(this.rnd());
    const s = this.save;
    const enc = pickEncounter(region, s.glow, s.owned, this.rnd());
    if (enc.shy) s.glow = 0;
    const owned = s.owned.includes(enc.id);
    const end = await this.battle({ foe: enc.id, owned, region });
    if (end === 'befriended') {
      this.befriend(enc.id);
      toast(`${CREATURE[enc.id].name} joined your team!`, 'reward');
      this.persist();
      this.renderHud();
      this.mode = 'world';
      if (!s.said.includes('firstWin')) {
        s.said.push('firstWin');
        await this.quillSays(QUILL_TIPS.firstWin);
      }
    } else if (end === 'won') {
      s.glow = Math.min(GLOW_FULL, s.glow + GLOW_PRACTICE);
      this.persist();
      this.renderHud();
      this.mode = 'world';
    } else this.backToCamp();
  }

  /** Run one battle on a full-screen layer over the world. */
  private async battle(o: { foe: string | string[]; trainer?: string; owned?: boolean; region: BattlePlace }): Promise<BattleEnd> {
    const s = this.save;
    this.mode = 'battle';
    this.world.stopWalking();
    this.input.clear();
    s.at = { x: this.world.player.x, y: this.world.player.y };
    this.hud.hidden = true;
    this.touch?.setVisible(false);
    audio.play(o.trainer ? 'trainer' : 'battle');
    s.battles++;
    for (const f of Array.isArray(o.foe) ? o.foe : [o.foe]) if (!s.met.includes(f)) s.met.push(f);
    const glowWas = s.glow;
    let grew = false;
    const layer = h('div', { class: 'wbg-layer', role: 'dialog', 'aria-modal': 'true', 'aria-label': o.trainer ? `Word battle with ${o.trainer}` : 'Word battle' });
    this.host.append(layer);
    const screen = new BattleScreen(layer, {
      team: s.team.length ? s.team : ['inkpip'],
      foe: o.foe,
      trainer: o.trainer,
      owned: o.owned,
      region: o.region,
      names: { inkpip: s.nickname },
      bodies: { inkpip: this.bodyOf('inkpip') },
      learner: s.learner,
      words: s.words,
      seed: s.seed++,
      time: s.evening ? 'evening' : 'day',
      onAnswer: (wordId, _skill, right, clean, way) => {
        const before = mastered(s.words, wordId);
        noteAnswer(s.words, wordId, right, clean, way);
        if (clean) practiced(s.words, wordId, true);
        if (clean && s.glow < GLOW_FULL) s.glow++;
        if (!before && mastered(s.words, wordId)) {
          toast(`Mastered: ${WORD[wordId]?.word ?? wordId}!`, 'reward');
          if (!s.said.includes('mastered')) s.said.push('mastered');
          for (const g of grewInto(s.owned, wordId)) {
            const name = g.creature === 'inkpip' ? s.nickname : CREATURE[g.creature].name;
            toast(`${name} learned a new word: ${WORD[g.word].word}!`, 'reward');
            grew = true;
          }
        }
      },
    });
    this.battleScreen = screen;
    const end = await screen.run();
    s.learner = screen.learner;
    this.persist();
    const glowFilled = glowWas < GLOW_FULL && s.glow >= GLOW_FULL;
    await new Promise<void>((resolve) => {
      const btn = h('button', { class: 'wb-btn next wide', type: 'button', text: 'Continue', 'data-continue': 'true' });
      btn.addEventListener('click', () => resolve());
      screen.panel.append(btn);
      requestAnimationFrame(() => btn.focus());
    });
    screen.destroy();
    layer.remove();
    this.battleScreen = null;
    this.hud.hidden = false;
    this.touch?.setVisible(touchControlsVisible());
    audio.play('inkwood');
    this.mode = 'busy';
    this.renderHud();
    if (glowFilled) {
      if (!s.said.includes('glowFull')) {
        s.said.push('glowFull');
        await this.talk.say(this.speakers.quill, QUILL_TIPS.glowFull, 'smile');
        this.talk.end();
      } else toast('Your Rare Glow is full! Something shy is in the grass.', 'reward');
    }
    if (grew && !s.said.includes('grew')) {
      s.said.push('grew');
      await this.talk.say(this.speakers.quill, QUILL_TIPS.grew, 'smile');
      this.talk.end();
    }
    return end;
  }

  // ------------------------------------------------------------ the Word Book

  private openBook(tab: BookTab = 'team'): void {
    if (this.book && !this.book.closed) return;
    if (this.mode === 'world') this.world.stopWalking();
    const tabs: Array<{ id: BookTab; label: string }> = [
      { id: 'team', label: 'Creatures' },
      { id: 'words', label: 'Words' },
      { id: 'practice', label: `Practice (${this.save.words.review.length})` },
      { id: 'story', label: 'Story' },
    ];
    const body = h('div', { class: 'content wbg-book-body' });
    const tabRow = h('div', { class: 'wbg-tabs', role: 'tablist', 'aria-label': 'Word Book pages' });
    const buttons = new Map<BookTab, HTMLButtonElement>();
    const show = (id: BookTab) => {
      for (const [k, b] of buttons) {
        b.setAttribute('aria-selected', String(k === id));
        b.tabIndex = k === id ? 0 : -1;
      }
      body.replaceChildren(id === 'team' ? this.bookTeam(() => show('team')) : id === 'words' ? this.bookWords() : id === 'practice' ? this.bookPractice(() => show('practice')) : this.bookStory());
      const pb = buttons.get('practice');
      if (pb) pb.textContent = `Practice (${this.save.words.review.length})`;
    };
    for (const t of tabs) {
      const b = h('button', { class: 'btn small wbg-tab', type: 'button', role: 'tab', 'data-tab': t.id, text: t.label, onclick: () => show(t.id) });
      buttons.set(t.id, b);
      tabRow.append(b);
    }
    const root = h(
      'div',
      { class: 'panel modal wbg-book', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'wbg-book-title' },
      h('header', {}, h('h2', { id: 'wbg-book-title', text: 'Word Book' }), h('button', { class: 'btn small', type: 'button', text: isTouchDevice() ? 'Close' : 'Close (Esc)', onclick: () => this.book?.close() })),
      tabRow,
      body,
    );
    this.book = new Modal(this.host, root, () => {
      this.book = null;
      this.world.setBuddy(this.save.hatched ? this.bodyOf(this.save.team[0] ?? 'inkpip') : null);
      this.renderHud();
    });
    show(tab);
  }

  private creaturePic(id: string, frame: 0 | 3 = 0, size = 48, scale = 2): HTMLImageElement {
    const c = CREATURE[id];
    const body = this.bodyOf(id);
    return pix(`cr-${id}-${body.colors.join('')}-${frame}-${size}`, () => paintCreature(body, size, frame, 'right'), scale, `${this.nameOf(id)}, ${RARITY[c.rarity].name}`);
  }

  private bookTeam(redraw: () => void): HTMLElement {
    const s = this.save;
    const wrap = h('div', {});
    wrap.append(
      h('p', { class: 'wbg-lead', text: s.hatched ? `Your team (up to ${TEAM_MAX}) goes into every battle. The first one leads and follows you about.` : 'Your first creature is waiting in an ink egg. Talk to Keeper Amara at camp.' }),
    );
    if (s.team.length) {
      const team = h('ol', { class: 'wbg-team' });
      s.team.forEach((id, i) => {
        const up = h('button', { class: 'btn small', type: 'button', text: 'Lead', disabled: i === 0, 'aria-label': `Make ${this.nameOf(id)} the leader` });
        up.addEventListener('click', () => {
          s.team.splice(i, 1);
          s.team.unshift(id);
          this.persist();
          redraw();
        });
        const out = h('button', { class: 'btn small', type: 'button', text: 'Rest', disabled: s.team.length <= 1, 'aria-label': `Take ${this.nameOf(id)} off the team` });
        out.addEventListener('click', () => {
          s.team.splice(i, 1);
          this.persist();
          redraw();
        });
        team.append(h('li', { class: 'wbg-team-slot' }, this.creaturePic(id), h('span', { class: 'nm', text: i === 0 ? `${this.nameOf(id)} (leader)` : this.nameOf(id) }), h('span', { class: 'btns' }, up, out)));
      });
      wrap.append(team);
    }
    const list = CREATURES;
    const grid = h('div', { class: 'wbg-dex' });
    for (const c of list) {
      const owned = s.owned.includes(c.id);
      const met = s.met.includes(c.id);
      const card = h('div', { class: `wbg-dex-card${owned ? ' owned' : met ? ' met' : ' unknown'}`, 'data-creature': c.id });
      if (owned) {
        const add = h('button', { class: 'btn small', type: 'button', text: s.team.includes(c.id) ? 'On team' : 'Add to team', disabled: s.team.includes(c.id) || s.team.length >= TEAM_MAX });
        add.addEventListener('click', () => {
          if (s.team.length < TEAM_MAX && !s.team.includes(c.id)) s.team.push(c.id);
          this.persist();
          redraw();
        });
        card.append(this.creaturePic(c.id), h('strong', { text: this.nameOf(c.id) }), this.rarityTag(c.rarity), h('span', { class: 'home', text: HOME_NAME[c.home] }), add);
      } else if (met) {
        card.append(this.creaturePic(c.id), h('strong', { text: c.name }), h('span', { class: 'home', text: `Met in ${HOME_NAME[c.home]}. Win a battle to befriend it.` }));
      } else card.append(h('span', { class: 'q', 'aria-hidden': 'true', text: '?' }), h('strong', { text: 'Not met yet' }), h('span', { class: 'home', text: HOME_NAME[c.home] }));
      grid.append(card);
    }
    const ownedN = list.filter((c) => s.owned.includes(c.id)).length;
    wrap.append(h('h3', { text: `Creatures: ${ownedN} of ${list.length} befriended` }), grid);
    return wrap;
  }

  private rarityTag(r: keyof typeof RARITY): HTMLElement {
    const el = h('span', { class: 'wb-rarity', text: RARITY[r].name });
    el.style.background = RARITY[r].color;
    el.style.color = RARITY[r].text;
    return el;
  }

  private bookWords(): HTMLElement {
    const s = this.save;
    const wrap = h('div', {});
    const row = (id: string, locked = '') => {
      const w = WORD[id];
      const ways = s.words.ways[id] ?? [];
      const m = mastered(s.words, id);
      const status = locked || (m ? '★ Mastered' : `${Math.min(ways.length, MASTER_WAYS)} of ${MASTER_WAYS} ways${ways.length ? `: ${ways.map((x) => WAY_NAME[x]).join(', ')}` : ''}`);
      return h('div', { class: `wbg-wordrow${m ? ' mastered' : ''}${locked ? ' locked' : ''}`, 'data-word': id }, locked ? wordCard(w, { hear: false }) : wordCard(w, { meaning: true, example: true }), h('span', { class: 'wbg-mastery', text: status }));
    };
    const seen = s.words.seen.filter((id) => WORD[id]);
    if (!seen.length && !growers(s.owned).length) {
      wrap.append(h('p', { text: 'Words you meet in battles will be written here.' }));
      return wrap;
    }
    const n = seen.filter((id) => mastered(s.words, id)).length;
    wrap.append(
      h('p', {
        class: 'wbg-lead',
        text: `Words mastered: ${n} of ${seen.length} met. A word is mastered when you get it right the first time, with no hint, in ${MASTER_WAYS} different ways: Define it, Fill the blank, Use it in a sentence, name its Opposite, or Block with a word that means the same.`,
      }),
    );
    for (const owner of growers(s.owned)) {
      const c = CREATURE[owner];
      const list = h('div', { class: 'wbg-words' });
      c.words.forEach((base, i) => {
        const next = c.grows![i];
        list.append(row(base));
        list.append(mastered(s.words, base) ? row(next) : row(next, `Grows when you master ${WORD[base].word}`));
      });
      wrap.append(
        h('h3', { class: 'wbg-owner' }, this.creaturePic(owner, 0, 48, 1), h('span', { text: `${this.nameOf(owner)} grows` })),
        h('p', { class: 'wbg-note', text: `Rare creatures learn harder words. When you master one of ${c.name}’s words, it learns the word under it, and that word comes up in its hand.` }),
        list,
      );
    }
    const grades = [...new Set(seen.map((id) => WORD[id].grade))].sort((a, b) => a - b);
    for (const g of grades) {
      const list = h('div', { class: 'wbg-words' });
      for (const id of seen.filter((x) => WORD[x].grade === g)) list.append(row(id));
      wrap.append(h('h3', { text: `${['', '', 'Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Legendary'][g] ?? 'More'} words (grade ${g})` }), list);
    }
    return wrap;
  }

  private bookPractice(redraw: () => void): HTMLElement {
    const s = this.save;
    const wrap = h('div', {});
    const list = s.words.review.filter((id) => WORD[id]);
    if (!list.length) {
      wrap.append(h('p', { class: 'wbg-lead', text: 'Nothing to practice right now. When you miss a word in a battle, it comes here so you can practice it.' }));
      return wrap;
    }
    wrap.append(h('p', { class: 'wbg-lead', text: `${list.length} word${list.length === 1 ? '' : 's'} to practice. Pick the right meaning to take a word off the list.` }));
    const area = h('div', { class: 'wbg-practice' });
    const queue = list.slice(0, 6);
    const ask = (i: number) => {
      if (i >= queue.length) {
        area.replaceChildren(h('p', { class: 'wb-note good', text: s.words.review.length ? 'Practice round done! Words you missed stay on the list for next time.' : 'Practice list cleared. Great work!' }), h('button', { class: 'btn primary', type: 'button', text: 'Done', onclick: () => redraw() }));
        this.persist();
        return;
      }
      const w = WORD[queue[i]];
      const level = s.learner.level.meaning;
      const choices = meaningChoices(w, level, seeded(s.seed++));
      const feedback = h('p', { class: 'wb-note', role: 'status', hidden: true });
      const next = h('button', { class: 'btn primary', type: 'button', text: i + 1 < queue.length ? 'Next word' : 'Finish', hidden: true, onclick: () => ask(i + 1) });
      const opts = h('div', { class: 'wbg-choices' });
      let tries = 0;
      choices.forEach((c, k) => {
        const b = h('button', { class: 'wb-btn wide', type: 'button', 'data-right': String(c.right) }, h('span', { class: 'k', text: String(k + 1) }), h('span', { text: cap(c.text) }));
        b.addEventListener('click', () => {
          tries++;
          if (c.right) {
            b.classList.add('right');
            if (tries === 1) practiced(s.words, w.id, true);
            feedback.className = 'wb-note good';
            feedback.textContent = tries === 1 ? `Yes! ${cap(w.word)} means ${w.meaning}.` : `That's it: ${w.word} means ${w.meaning}. Try it again next time to take it off the list.`;
            for (const x of opts.querySelectorAll('button')) (x as HTMLButtonElement).disabled = true;
            next.hidden = false;
            next.focus();
          } else {
            b.classList.add('wrong');
            b.disabled = true;
            feedback.className = 'wb-note try';
            feedback.textContent = c.note ?? 'Not quite. Try another.';
          }
          feedback.hidden = false;
          speak(feedback.textContent ?? '');
        });
        opts.append(b);
      });
      area.replaceChildren(h('p', { class: 'wbg-count', text: `Word ${i + 1} of ${queue.length}` }), wordCard(w, { example: level === 1 }), h('p', { class: 'wbg-q', text: `What does "${w.word}" mean?` }), opts, feedback, next);
      requestAnimationFrame(() => (opts.querySelector('button') as HTMLButtonElement | null)?.focus());
    };
    const start = h('button', { class: 'btn primary', type: 'button', text: 'Start practicing', onclick: () => ask(0) });
    area.append(h('div', { class: 'wbg-words' }, ...list.map((id) => wordCard(WORD[id], { meaning: false }))), start);
    wrap.append(area);
    return wrap;
  }

  private bookStory(): HTMLElement {
    const s = this.save;
    const wrap = h('div', {});
    wrap.append(h('p', { class: 'wbg-lead', text: `Story Book pages found: ${s.pages.length} of ${PAGES}. The four guides each have one, and all four open the arch to Lexicon Summit.` }));
    const keeper: Record<number, string> = { 1: 'Ravi, the meadow guide', 2: 'Mei, the woods guide', 3: 'Joaquín, the lake guide', 4: 'Dr. Sela, the library keeper' };
    for (let n = 1; n <= PAGES; n++) {
      const p = STORY_PAGES[n];
      const hear = h('button', { class: 'btn small', type: 'button', text: 'Read it aloud' });
      hear.addEventListener('click', () => speak(p.text.join(' '), { force: true }));
      wrap.append(
        s.pages.includes(n)
          ? h('section', { class: 'wbg-page', 'data-page': String(n) }, h('h3', { text: p.title }), ...p.text.map((t) => h('p', { text: t })), hear)
          : h('section', { class: 'wbg-page missing' }, h('h3', { text: `Page ${n}: not found yet` }), h('p', { text: `${keeper[n]} has this page.` })),
      );
    }
    return wrap;
  }

  // ------------------------------------------------------------ save file

  private openSaveFile(): void {
    if (this.mode !== 'world' || document.querySelector('.modal-back')) return;
    const fileIn = h('input', { type: 'file', accept: '.json,application/json', class: 'wbg-file' });
    fileIn.addEventListener('change', () => {
      const f = fileIn.files?.[0];
      if (!f) return;
      void f.text().then(async (text) => {
        const loaded = readSaveFile(text);
        if (!loaded) {
          toast('That file is not a Word Battler save.', 'hint');
          return;
        }
        modal.close();
        const ok = await choose(this.host, 'Load this save file?', `It has ${loaded.owned.length} creature${loaded.owned.length === 1 ? '' : 's'}. It replaces the game saved in this browser.`, [
          { id: 'yes', label: 'Yes, load it', kind: 'primary' },
          { id: 'no', label: 'No, keep my game' },
        ]);
        if (ok === 'yes') {
          this.saving = false;
          store.save(loaded);
          window.location.reload();
        }
      });
    });
    const download = h('button', {
      class: 'btn primary',
      type: 'button',
      text: 'Download my save file',
      onclick: () => {
        this.save.at = { x: this.world.player.x, y: this.world.player.y };
        this.persist();
        const blob = new Blob([saveFileText(this.save)], { type: 'application/json' });
        const a = h('a', { href: URL.createObjectURL(blob), download: 'word-battler-save.json' });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        toast('Save file downloaded');
      },
    });
    const load = h('button', { class: 'btn', type: 'button', text: 'Load a save file', onclick: () => fileIn.click() });
    const root = h(
      'div',
      { class: 'panel modal wbg-savefile', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'wbg-save-title' },
      h('header', {}, h('h2', { id: 'wbg-save-title', text: 'Save file' }), h('button', { class: 'btn small', type: 'button', text: 'Close', onclick: () => modal.close() })),
      h('div', { class: 'content' }, h('p', { text: 'Your game saves in this browser by itself. A save file is a copy you can keep, or load on another computer.' }), h('div', { class: 'wbg-row' }, download, load, fileIn)),
    );
    const modal = new Modal(this.host, root);
  }

  // ------------------------------------------------------------ HUD, settings, grown-ups

  private buildHud(): void {
    this.glowEl = h('span', { class: 'wbg-glow', role: 'img' });
    this.teamEl = h('span', { class: 'wbg-hud-team' });
    const bar = h('div', { class: 'panel wbg-hudbar' }, this.teamEl, this.glowEl);
    this.promptEl = h('button', { class: 'panel prompt', type: 'button', hidden: true, onclick: () => this.target && this.use(this.target) });
    this.hud = h('div', { class: 'hud', hidden: true }, bar, this.promptEl);
    this.host.append(this.hud);
    this.toolbar = new Toolbar(this.hud, [
      { id: 'book', label: 'Book', icon: 'scroll', key: 'B', onClick: () => this.mode === 'world' && this.openBook() },
      { id: 'savefile', label: 'Save', icon: 'check', onClick: () => this.openSaveFile() },
      { id: 'sound', label: settings.muted ? 'Sound off' : 'Sound', icon: settings.muted ? 'soundOff' : 'soundOn', key: 'M', onClick: () => this.toggleMute() },
      { id: 'settings', label: 'Settings', icon: 'gear', key: 'Esc', onClick: () => this.openSettingsPanel() },
    ]);
    window.addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() === 'b' && this.mode === 'world' && !document.querySelector('.modal-back') && !this.talk.isOpen) this.openBook();
    });
    this.touch = new TouchControls(this.hud, this.input, () => this.target && this.use(this.target));
    this.touch.setVisible(false);
  }

  private renderHud(): void {
    const s = this.save;
    const full = s.glow >= GLOW_FULL;
    this.glowEl.setAttribute('aria-label', full ? 'Rare Glow full: a shy creature is in the grass' : `Rare Glow ${s.glow} of ${GLOW_FULL}`);
    this.glowEl.classList.toggle('full', full);
    const pips = h('span', { class: 'pips', 'aria-hidden': 'true' });
    for (let i = 0; i < GLOW_FULL; i++) pips.append(h('i', { class: i < s.glow ? 'on' : '' }));
    this.glowEl.replaceChildren(h('span', { class: 'lbl', 'aria-hidden': 'true', text: 'Rare Glow' }), pips);
    this.teamEl.replaceChildren(...s.team.map((id) => this.creaturePic(id, 0, 48, 1)));
    this.teamEl.setAttribute('aria-label', s.team.length ? `Team: ${s.team.map((id) => this.nameOf(id)).join(', ')}` : 'No team yet');
  }

  private toggleMute(): void {
    updateSettings({ muted: !settings.muted });
    if (settings.muted) stopSpeaking();
    toast(settings.muted ? 'Sound off (M to turn it back on)' : 'Sound on');
  }

  private openSettingsPanel(): void {
    if (this.mode === 'title') return;
    openSettings(this.host, {
      changeLook: () => this.customize(false, () => undefined),
      grownups: () => this.openGrownups(),
      resetSave: async () => {
        const ok = await choose(this.host, 'Start over?', 'This erases your creatures and Word Book in this browser. Settings are kept.', [
          { id: 'yes', label: 'Yes, erase my progress', kind: 'danger' },
          { id: 'no', label: 'No, keep playing' },
        ]);
        if (ok === 'yes') {
          this.saving = false;
          store.reset();
          window.location.reload();
        }
      },
    });
  }

  private openGrownups(): void {
    openGrownups(this.host, GROWNUPS, () => this.progressReport());
  }

  private progressReport(): HTMLElement {
    const s = this.save;
    const seen = s.words.seen.filter((id) => WORD[id]);
    const skills: Skill[] = ['meaning', 'relation', 'context'];
    const rows = skills.map((k) => h('tr', {}, h('th', { scope: 'row', text: SKILL_NAME[k] }), h('td', { text: `Level ${s.learner.level[k]} of 3` })));
    const review = s.words.review.map((id) => WORD[id]?.word).filter(Boolean);
    return h(
      'div',
      {},
      h('p', {
        text: `This summary is kept only in this browser. Creatures befriended: ${s.owned.length}. Battles played: ${s.battles}. Words seen: ${s.words.seen.length}. Words mastered (right first time in three different ways): ${seen.filter((id) => mastered(s.words, id)).length} of ${seen.length}. Battles with guides and Rook won: ${s.beaten.length} of ${Object.keys(TRAINERS).length}. Story pages found: ${s.pages.length} of ${PAGES}. Thesaurex befriended: ${s.owned.includes('thesaurex') ? 'yes' : 'not yet'}.`,
      }),
      h('div', { class: 'table-wrap' }, h('table', { class: 'progress-table' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Skill' }), h('th', { scope: 'col', text: 'Level now' }))), h('tbody', {}, ...rows))),
      h('p', { text: review.length ? `Words on the practice list: ${review.join(', ')}.` : 'No words on the practice list right now.' }),
    );
  }

  /** Quill's idle chatter (from the test hook or later features). */
  quillTip(): string {
    return QUILL_LINES[this.quillCount++ % QUILL_LINES.length];
  }

  /** Off while a loaded save file or a reset takes over, so the leaving autosave can't undo it. */
  private saving = true;

  private persist(): void {
    if (!this.saving) return;
    if (this.mode !== 'battle' && this.world.player) this.save.at = { x: this.world.player.x, y: this.world.player.y };
    store.save(this.save);
  }

  private debugState() {
    const s = this.save;
    return {
      mode: this.mode,
      hatched: s.hatched,
      nickname: s.nickname,
      ink: s.ink,
      owned: [...s.owned],
      team: [...s.team],
      met: [...s.met],
      beaten: [...s.beaten],
      pages: [...s.pages],
      glow: s.glow,
      battles: s.battles,
      review: [...s.words.review],
      seen: [...s.words.seen],
      region: this.world.region,
      inGrass: this.world.inGrass,
      rook: this.world.rookSpot,
      player: { x: this.world.player.x, y: this.world.player.y },
      talk: this.talk.isOpen,
      book: !!this.book,
      battle: !!this.battleScreen,
    };
  }
}

