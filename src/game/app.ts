/**
 * GameApp – owns state, settings, audio, input and UI, and drives the Phaser game.
 * Scenes and room scripts talk to the rest of the program only through this class
 * (and the ScriptCtx facade built on it).
 */

import Phaser from 'phaser';
import { AudioEngine, type Ambience, type Track } from '../audio/audio';
import { GameState } from '../state/gameState';
import { clearSave, defaultFile, defaultSave, loadSave, SAVE_KEY, writeSave } from '../state/save';
import { ECHTE, validateK0 } from '../state/k0';
import { validateK1 } from '../state/k1';
import { MAENGEL, validateK2 } from '../state/k2';
import { EIER, validateK3 } from '../state/k3';
import { RUECKSEITEN, validateK4 } from '../state/k4';
import { loadSettings, saveSettings } from '../state/settings';
import type { ChapterId, ItemId, RoomId, SaveFile, Settings } from '../state/types';
import { chapterDef, chapterUnlocked, CHAPTERS, nextChapter } from './chapters';
import { playFilm, type Shot } from '../film/film';
import { findShot, OPENINGS } from '../film/films';
import { endingPanel } from '../ui/ending';
import { inventoryPanel } from '../ui/inventory';
import type { BootScreen } from '../ui/boot';
import { setBrandMotion } from '../ui/brand';
import { goalFor } from './goal';
import { altesFoto, lageplan } from './k4/panels';
import { aboutPanel, chapterPanel, confirmPanel, mainMenu, pauseMenu, settingsPanel } from '../ui/menus';
import { reader } from '../ui/terminal';
import { UI } from '../ui/ui';
import type { DisplayLayout } from './display';
import { InputManager, type GameAction } from './input';
import { ROOMS } from './rooms';
import { bakeRoom, isBaked, prewarm } from './rooms/bakeQueue';
import type { ExitDef } from './rooms/types';
import { BootScene } from './scenes/BootScene';
import { WorldScene, type WorldSceneData } from './scenes/WorldScene';

type Mode = 'boot' | 'menu' | 'film' | 'play' | 'paused' | 'ending';

/** A save as text without what the clock alone changes: time played and the moment of saving. */
const standOhneUhr = (file: SaveFile): string => JSON.stringify(file, (k, v) => (k === 'playTime' || k === 'savedAt' ? undefined : v));

export class GameApp {
  readonly state = new GameState();
  readonly audio = new AudioEngine();
  readonly input = new InputManager();
  settings: Settings;
  readonly ui: UI;
  game!: Phaser.Game;
  scene: WorldScene | null = null;
  mode: Mode = 'boot';
  /**
   * Counts world starts (room change, main menu, continue). A script belongs to the world it
   * started in: closing its dialogue or panel from the menu must not let it run on.
   */
  worldEpoch = 0;
  private hasSave = false;
  /** Boot screen shown by main.ts while textures bake. */
  bootScreen: BootScreen | null = null;
  private saveNotice = '';
  /** The browser refused to store the save (blocked site data, no room left). Said once, and on the title screen. */
  private saveFailed = false;
  /** Another tab of this browser has saved since: this one must not write its older state over it. */
  private outdated = false;
  /** Counts visits to the title screen (see `film` and `beginChapter`). */
  private menuEpoch = 0;
  /** Said once on the title screen: why the game is suddenly there. */
  private menuNotice = '';
  private persistTimer = 0;
  /** What was written last, without the clock (see `persistIfChanged`). */
  private geschrieben = '';
  private pauseModal: HTMLElement | null = null;
  private lastTick = performance.now();
  private transitioning = false;
  private perf = { frames: 0, time: 0, done: false };

  constructor() {
    this.settings = loadSettings();
    this.ui = new UI(
      {
        verb: (id) => this.scene?.focusAction(id),
        pause: () => this.togglePause(),
        inventory: () => this.openInventory(),
        markers: () => this.scene?.toggleMarkers(),
        layout: (l) => this.onLayout(l),
        cancelItem: () => this.ui.setPendingItem(null),
      },
      () => this.settings,
    );
    this.input.joy = this.ui.joystick.value;
    this.input.blocked = () => this.mode !== 'play' || this.ui.blocking || !!this.scene?.inputLocked || this.transitioning;
    this.input.on('action', (a) => this.onAction(a));
    this.input.on('verb', (digit) => {
      const id = this.mode === 'play' ? this.ui.verbForKey(digit) : null;
      if (id) this.scene?.focusAction(id);
    });
    this.applySettings(this.settings, false);
    this.state.on('change', ({ kind }) => {
      if (kind === 'item' || kind === 'room') {
        this.ui.setInventoryCount(this.state.data.inventory.length, kind === 'item');
        this.ui.setItems(this.state.data.inventory);
      }
    });
    this.ui.onItemTap = (item) => {
      if (this.mode !== 'play' || this.ui.blocking) return;
      if (this.ui.pendingItem === item) this.ui.setPendingItem(null);
      else this.beginItemUse(item);
    };
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.persistNow();
        if (this.mode === 'play' && !this.ui.hasModal) this.pause();
        this.audio.suspend();
      } else if (this.mode !== 'boot') {
        this.audio.resume();
        if (this.outdated) this.takeNewerSave();
      }
    });
    // Fires only in the other tabs of this browser: somebody has played on over there.
    window.addEventListener('storage', (e) => {
      if (e.key !== SAVE_KEY || !e.newValue || this.mode === 'boot') return;
      this.outdated = true;
      if (!document.hidden) this.takeNewerSave();
    });
    window.addEventListener('pagehide', () => this.persistNow());
    // First gesture anywhere unlocks audio (autoplay policy).
    const unlock = () => this.audio.unlock();
    for (const ev of ['pointerdown', 'touchend', 'click', 'keydown']) window.addEventListener(ev, unlock, { capture: true });
  }

  // ------------------------------------------------------------------ boot

  start(): void {
    const l = this.ui.layout!;
    const forceCanvas = new URLSearchParams(location.search).get('renderer') === 'canvas';
    this.game = new Phaser.Game({
      type: forceCanvas ? Phaser.CANVAS : Phaser.AUTO,
      parent: 'game',
      width: l.gameW,
      height: l.gameH,
      pixelArt: true,
      roundPixels: true,
      backgroundColor: '#07080d',
      banner: false,
      disableContextMenu: true,
      audio: { noAudio: true },
      scale: { mode: Phaser.Scale.NONE, zoom: l.cssPx },
      input: { activePointers: 2, keyboard: false },
      render: { antialias: false, pixelArt: true, powerPreference: 'high-performance', clearBeforeRender: true },
      scene: [BootScene, WorldScene],
      callbacks: { preBoot: (game) => game.registry.set('app', this) },
    });
  }

  private onLayout(l: DisplayLayout): void {
    if (!this.game) return;
    this.game.scale.resize(l.gameW, l.gameH);
    this.game.scale.setZoom(l.cssPx);
  }

  /** Called by BootScene before baking: loads the save and names the room to bake first. */
  prepareBoot(): RoomId {
    const res = loadSave();
    if (res.ok) {
      this.state.load(res.file);
      this.hasSave = true;
    } else {
      this.state.load(defaultFile());
      this.hasSave = false;
      if (res.reason === 'corrupt') this.saveNotice = 'Der gespeicherte Spielstand war beschädigt und wurde ignoriert.';
      if (res.reason === 'incompatible') this.saveNotice = 'Der gespeicherte Spielstand stammt aus einer inkompatiblen Version.';
    }
    return this.state.room;
  }

  /** Called by BootScene once the first room is baked. */
  booted(): void {
    const boot = this.bootScreen;
    this.bootScreen = null;
    if (boot) {
      // The menu (and its focus) appears only once the boot overlay starts to fade.
      void boot.finish(() => this.showMainMenu());
    } else {
      document.getElementById('loader')?.remove();
      this.showMainMenu();
    }
  }

  sceneReady(scene: WorldScene): void {
    this.scene = scene;
    if (this.cardTurn) void this.turnPicture(false).then(() => (this.cardTurn = null));
    // Whatever was in reach in the last room is not in reach here.
    this.ui.setFocus(null);
    // Pre-warm the rooms next door while this one is being played: those one can walk into as things are, and only
    // while nothing moves (baking holds the picture for a moment now and then, see bakeQueue).
    if (!scene.attract) {
      const open = (e: ExitDef): boolean => !e.active || e.active(this.state);
      const quiet = (): boolean => this.mode === 'play' && this.scene === scene && !this.transitioning && !document.hidden && scene.calm;
      scene.time.delayedCall(1500, () => prewarm(scene, scene.room.id, open, quiet));
    }
    this.ui.setStatus(scene.room.status(this.state));
    this.ui.setGoal(scene.attract ? null : goalFor(this.state));
    this.ui.setInventoryCount(this.state.data.inventory.length);
    this.ui.setItems(this.state.data.inventory);
  }

  sceneGone(scene: WorldScene): void {
    if (this.scene === scene) this.scene = null;
  }

  private startWorld(data: WorldSceneData): void {
    this.worldEpoch++;
    // A cutscene or a room change cut short by the menu never reaches its own cleanup.
    this.ui.setCinematic(false);
    this.transitioning = false;
    if (isBaked(data.roomId)) {
      this.game.scene.start('world', data);
      return;
    }
    // Not baked yet (chapter select, new chapter): bake behind the loading veil first.
    const host = this.scene ?? (this.game.scene.getScene('boot') as Phaser.Scene);
    this.ui.loading(true);
    void bakeRoom(host, data.roomId, (p) => this.ui.loading(true, p)).then(() => {
      this.ui.loading(false);
      this.game.scene.start('world', data);
    });
  }

  // ------------------------------------------------------------------ menus

  showMainMenu(): void {
    // Whatever was waiting for a film or a window that this closes must not go on as if nothing had happened.
    this.menuEpoch++;
    this.mode = 'menu';
    this.ui.closeAll();
    this.ui.setInGame(false);
    this.audio.duck(true);
    // A room's music belongs to that room. The title screen has none, and from here one can walk into any chapter:
    // the rooms that have a piece start it again on entry, the others stay quiet (it used to follow the player).
    this.audio.music('none');
    // Whoever comes here in the middle of a scene finds the game as a reload would leave it: nothing half done.
    this.state.repair();
    this.startWorld({ roomId: this.state.room, arrival: 'saved', attract: true });
    const ch = chapterDef(this.state.chapter);
    const info = this.hasSave
      ? `SPIELSTAND: ${ch.label} · ${ROOMS[this.state.room].title.toUpperCase()}${this.state.data.chapterComplete ? ' · ABGESCHLOSSEN' : ''}${this.saveFailed ? ' · WIRD NICHT GESPEICHERT' : ''}`
      : this.saveNotice || undefined;
    const ch0done = !!this.state.slot(0)?.chapterComplete;
    // Nobody comes back for a chapter that is finished: the first button leads on to the next one that is not.
    const weiter = this.hasSave && this.state.data.chapterComplete ? CHAPTERS.find((c) => c.id > ch.id && chapterUnlocked(this.state.file, c.id) && !this.state.slot(c.id)?.chapterComplete) : undefined;
    const ziel = weiter ?? ch;
    const menu = mainMenu({
      hasSave: this.hasSave,
      notice: this.menuNotice || undefined,
      unsaved: this.saveFailed,
      saveInfo: info,
      chapterLine: `${ziel.label} — ${ziel.name}`,
      continueLabel: weiter ? `Weiter: Kapitel ${weiter.id}` : undefined,
      signal: this.hasSave && ch0done,
      chapters: this.hasSave && CHAPTERS.length > 1 && chapterUnlocked(this.state.file, 1),
      onContinue: () => {
        this.menuNotice = '';
        this.ui.closeModal(menu.el);
        // Through the same door as the chapter list: a chapter that was left during its opening film starts with it again.
        this.resumeChapter(ziel.id);
      },
      onNew: () => {
        if (!this.hasSave) {
          this.ui.closeModal(menu.el);
          this.newGame();
          return;
        }
        const c = confirmPanel(
          'NEUES SPIEL',
          'Der vorhandene Spielstand wird überschrieben – alle Kapitel. Um nur ein Kapitel neu zu spielen, nimm „Kapitel“.',
          'Neu beginnen',
          () => {
            this.ui.closeModal(c.el);
            this.ui.closeModal(menu.el);
            this.newGame();
          },
          () => this.ui.closeModal(c.el),
        );
        this.ui.openModal(c);
      },
      onChapters: () => this.openChapters(menu.el),
      onSettings: () => this.openSettings(),
      onAbout: () => {
        const a = aboutPanel(() => this.ui.closeModal(a.el));
        this.ui.openModal(a);
      },
    });
    this.ui.openModal(menu);
  }

  /** Chapter select: continue or replay one chapter without touching the others. */
  private openChapters(menuEl: HTMLElement): void {
    const file = this.state.file;
    const panel = chapterPanel({
      chapters: CHAPTERS.map((c) => {
        const slot = file.slots[c.id];
        return {
          id: c.id,
          label: c.label,
          name: c.name,
          film: !!OPENINGS[c.id],
          unlocked: chapterUnlocked(file, c.id),
          started: !!slot && (slot.playTime > 0 || slot.chapterComplete),
          complete: !!slot?.chapterComplete,
          playTime: slot?.playTime ?? 0,
        };
      }),
      onPlay: (id) => {
        this.ui.closeModal(panel.el);
        this.ui.closeModal(menuEl);
        this.resumeChapter(id);
      },
      onReplay: (id) => {
        const later = CHAPTERS.some((c) => c.id > id && file.slots[c.id]);
        const c = confirmPanel(
          `${chapterDef(id).label} NEU SPIELEN`,
          later
            ? 'Dieses Kapitel beginnt von vorn. Dein Fortschritt in späteren Kapiteln bleibt erhalten.'
            : 'Dieses Kapitel beginnt von vorn.',
          'Von vorn',
          () => {
            this.ui.closeModal(c.el);
            this.ui.closeModal(panel.el);
            this.ui.closeModal(menuEl);
            void this.beginChapter(id);
          },
          () => this.ui.closeModal(c.el),
        );
        this.ui.openModal(c);
      },
      onFilm: (id) => {
        this.ui.closeModal(panel.el);
        const menus = this.menuEpoch;
        void this.film('Vorspann', OPENINGS[id]!).then(() => {
          if (this.menuEpoch === menus) this.openChapters(menuEl);
        });
      },
      onClose: () => this.ui.closeModal(panel.el),
    });
    this.ui.openModal(panel);
  }

  newGame(): void {
    this.audio.unlock();
    // A fresh v2 save; an old v1 save (if any) stays untouched as a backup.
    this.state.load(defaultFile());
    this.hasSave = true;
    void this.beginChapter(0);
  }

  /** Starts a chapter from the top, with its opening film if it has one. */
  async beginChapter(id: ChapterId): Promise<void> {
    const opening = OPENINGS[id];
    if (opening) {
      const room = chapterDef(id).start.room;
      // The first room is baked while the film runs, so nothing has to load afterwards. Whoever walks in with its
      // first scene is drawn now as well: the film covers for that, too (in the room it would stop the scene).
      const host = this.scene ?? (this.game.scene.getScene('boot') as Phaser.Scene);
      void bakeRoom(host, room, undefined, true);
      // An opening brings its own sound and leaves silence: the room that follows sets what it needs. (Coming from
      // the card of the chapter before, that chapter's last piece used to play on under the film.)
      this.audio.music('none');
      const menus = this.menuEpoch;
      await this.film('Vorspann', opening, undefined, { music: 'none', ambience: 'none' });
      // The film was taken away by the title screen: the chapter does not begin, and above all nothing of the
      // newer save is reset (starting it here used to wipe the chapter the other window had just played).
      if (this.menuEpoch !== menus) return;
    }
    this.startChapter(id, true);
  }

  /** Plays a film in front of everything. Resolves false when it was skipped. */
  async film(title: string, shots: Shot[], at?: { shot: number; beat: number; hold?: boolean }, after?: { music?: Track; ambience?: Ambience }): Promise<boolean> {
    const before = this.mode;
    const menus = this.menuEpoch;
    this.mode = 'film';
    this.audio.duck(false);
    const world = this.game.scene.isActive('world');
    if (world) this.game.scene.pause('world');
    const watched = await playFilm({
      title,
      shots,
      audio: this.audio,
      reducedMotion: this.settings.reducedMotion,
      flicker: this.settings.flicker,
      textSpeed: this.settings.textSpeed,
      open: (m) => this.ui.openModal(m),
      close: (el) => this.ui.closeModal(el),
      at,
      after,
    });
    // Closed from outside, because the game went back to the title screen (another window has saved): the title
    // screen has set everything already, and nobody goes on from here as if the film had been watched.
    if (this.menuEpoch !== menus) return false;
    if (world) this.game.scene.resume('world');
    this.mode = before;
    // Back at the title screen its room is in the background again, as quiet as before.
    if (before === 'menu') this.audio.duck(true);
    return watched;
  }

  /** Starts a chapter (fresh = reset only that chapter's slot). */
  startChapter(id: ChapterId, fresh: boolean): void {
    this.audio.unlock();
    this.state.useChapter(id, fresh);
    this.hasSave = true;
    const start = chapterDef(id).start;
    const a = ROOMS[start.room].arrivals[start.arrival] ?? ROOMS[start.room].arrivals.start;
    this.state.setRoom(start.room, a.x, a.y, a.facing);
    this.mode = 'play';
    this.persistNow();
    this.enterPlay({ roomId: start.room, arrival: start.arrival });
  }

  /** Continues a chapter where it was left (or starts it if it never was). */
  resumeChapter(id: ChapterId): void {
    const slot = this.state.slot(id);
    if (!slot || (slot.playTime === 0 && !slot.chapterComplete)) {
      void this.beginChapter(id);
      return;
    }
    this.state.useChapter(id);
    this.continueGame();
  }

  continueGame(): void {
    this.audio.unlock();
    this.enterPlay({ roomId: this.state.room, arrival: 'saved' });
  }

  private enterPlay(data: WorldSceneData): void {
    this.state.endPreviews();
    this.mode = 'play';
    this.ui.setInGame(true);
    this.ui.setPendingItem(null);
    this.audio.duck(false);
    this.lastTick = performance.now();
    this.startWorld(data);
  }

  togglePause(): void {
    if (this.mode === 'paused') this.resume();
    else if (this.mode === 'play') this.pause();
  }

  pause(): void {
    if (this.mode !== 'play') return;
    this.mode = 'paused';
    this.persistNow();
    this.game.scene.pause('world');
    this.audio.duck(true);
    const m = pauseMenu({
      room: ROOMS[this.state.room].title.toUpperCase(),
      goal: goalFor(this.state),
      onResume: () => this.resume(),
      onInventory: () => this.openInventory(),
      onSettings: () => this.openSettings(),
      onMenu: () => {
        this.persistNow();
        this.ui.closeAll();
        this.pauseModal = null;
        this.game.scene.resume('world');
        this.showMainMenu();
      },
    });
    m.onClose = () => {
      if (this.pauseModal === m.el) {
        this.pauseModal = null;
        this.resume();
      }
    };
    this.pauseModal = m.el;
    this.ui.openModal(m);
  }

  resume(): void {
    if (this.mode !== 'paused') return;
    if (this.pauseModal) {
      const el = this.pauseModal;
      this.pauseModal = null;
      this.ui.closeModal(el);
    }
    this.mode = 'play';
    this.lastTick = performance.now();
    this.game.scene.resume('world');
    this.audio.duck(false);
  }

  private onAction(a: GameAction): void {
    if (a === 'pause') {
      // The window in front first: Esc is printed on its button. The item that waits behind it comes after.
      if (this.ui.hasModal) {
        this.ui.closeTop();
        return;
      }
      if (this.ui.pendingItem) {
        this.ui.setPendingItem(null);
        return;
      }
      // Pausing works mid-conversation too; the line waits behind the pause menu.
      if (this.mode === 'play' || this.mode === 'paused') this.togglePause();
      return;
    }
    if (this.mode !== 'play') return;
    if (a === 'primary') this.scene?.focusAction();
    else if (a === 'look') this.scene?.focusAction('look');
    else if (a === 'inventory') this.openInventory();
    else if (a === 'markers') this.scene?.toggleMarkers();
  }

  openSettings(): void {
    const fsSupported = !!document.documentElement.requestFullscreen && document.fullscreenEnabled !== false;
    const panel = settingsPanel({
      settings: this.settings,
      onChange: (s) => this.applySettings(s, true),
      onClose: () => this.ui.closeModal(panel.el),
      onDeleteSave:
        this.mode === 'menu' && this.hasSave
          ? () => {
              const c = confirmPanel(
                'SPIELSTAND LÖSCHEN',
                'Der lokale Spielstand wird endgültig entfernt. Einstellungen bleiben erhalten.',
                'Löschen',
                () => {
                  clearSave();
                  this.hasSave = false;
                  this.state.load(defaultFile());
                  this.ui.closeAll();
                  this.showMainMenu();
                },
                () => this.ui.closeModal(c.el),
              );
              this.ui.openModal(c);
            }
          : undefined,
      fullscreen: {
        supported: fsSupported,
        active: () => !!document.fullscreenElement,
        toggle: () => {
          if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
          else void document.documentElement.requestFullscreen().catch(() => undefined);
        },
      },
    });
    this.ui.openModal(panel);
  }

  applySettings(s: Settings, save: boolean): void {
    this.settings = s;
    this.ui.applySettings(s);
    if (this.scene && !this.scene.attract) this.ui.setGoal(goalFor(this.state));
    setBrandMotion(s.reducedMotion);
    this.audio.setVolume(s.volume, s.muted);
    if (save) saveSettings(s);
  }

  openInventory(): void {
    if (this.mode !== 'play' && this.mode !== 'paused') return;
    if (this.ui.blocking && this.mode === 'play') return;
    const p = inventoryPanel({
      items: this.state.data.inventory.slice(),
      ansehen: { foto: () => altesFoto(this), plan: () => lageplan(this) },
      onUse: (item) => {
        this.ui.closeModal(p.el);
        if (this.mode === 'paused') this.resume();
        this.beginItemUse(item);
      },
      onClose: () => this.ui.closeModal(p.el),
    });
    this.ui.openModal(p);
  }

  private beginItemUse(item: ItemId): void {
    // If the object in reach takes this item, use it right away; otherwise pick a target.
    const focus = this.scene?.focusedProp;
    if (focus && this.scene?.focusAccepts(item)) {
      void this.scene.useItemOn(focus, item);
      return;
    }
    this.ui.setPendingItem(item);
  }

  // ------------------------------------------------------------------ content helpers

  openReader(title: string, lines: string[], paper = false): Promise<void> {
    return new Promise((resolve) => {
      const r = reader({
        title,
        lines,
        paper,
        speed: this.settings.textSpeed === 0 ? 0 : 140,
        onLine: () => this.audio.sfx('type', { volume: 0.6 }),
        onClose: () => this.ui.closeModal(r.el),
      });
      const epoch = this.worldEpoch;
      r.onClose = () => {
        if (epoch === this.worldEpoch) resolve();
      };
      this.ui.openModal(r);
    });
  }

  /** The letter from the back of the page (src/ui/brief.ts), one sheet after the other. */
  async openLetter(boegen: Array<[titel: string, zeilen: string[]]>): Promise<void> {
    for (const [titel, zeilen] of boegen) await this.openReader(titel, zeilen, true);
  }

  // ------------------------------------------------------------------ world flow

  async changeRoom(room: RoomId, arrival: string): Promise<void> {
    if (this.transitioning || !this.scene) return;
    this.transitioning = true;
    const scene = this.scene;
    // The main menu can be reached in the middle of all this (Esc, the menu button, a hidden tab). Then this room change is over.
    const epoch = this.worldEpoch;
    const abgebrochen = (): boolean => epoch !== this.worldEpoch;
    scene.lockInput(true);
    const a = ROOMS[room].arrivals[arrival] ?? ROOMS[room].arrivals.start;
    // Two rooms that are the two sides of one wall: the whole picture turns over like a card.
    const wenden = scene.room.wenden === room && !this.settings.reducedMotion;
    if (wenden) {
      this.audio.sfx('wenden', { volume: 0.6 });
      await this.turnPicture(true);
    } else {
      const ms = this.settings.reducedMotion ? 150 : 500;
      await new Promise<void>((resolve) => {
        scene.cameras.main.fadeOut(ms, 7, 8, 13);
        scene.cameras.main.once('camerafadeoutcomplete', () => resolve());
        // A scene that is shut down in the meantime never finishes its fade.
        scene.events.once('shutdown', () => resolve());
        window.setTimeout(resolve, ms + 1500);
      });
    }
    if (abgebrochen()) return;
    if (!isBaked(room)) {
      this.ui.loading(true);
      await bakeRoom(scene, room, (p) => this.ui.loading(true, p));
      this.ui.loading(false);
      if (abgebrochen()) return;
    }
    this.state.setRoom(room, a.x, a.y, a.facing);
    this.persistNow();
    this.transitioning = false;
    this.startWorld({ roomId: room, arrival, wenden });
  }

  private cardTurn: Animation | null = null;

  /** Half a turn of the picture about its upright axis: out of sight, or back into it. */
  private async turnPicture(out: boolean): Promise<void> {
    const ms = 280;
    const side = (deg: number): Keyframe => ({ transform: `perspective(1200px) rotateY(${deg}deg)` });
    const before = this.cardTurn;
    this.cardTurn = this.game.canvas.animate?.(out ? [side(0), side(90)] : [side(-90), side(0)], { duration: ms, easing: out ? 'ease-in' : 'ease-out', fill: out ? 'forwards' : 'none' }) ?? null;
    before?.cancel();
    // A clock instead of the animation's own promise: that one stands still in a hidden tab.
    await new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  ambience(name: Ambience): void {
    this.audio.ambience(name);
  }

  tick(): void {
    const now = performance.now();
    const dt = Math.min(1, (now - this.lastTick) / 1000);
    this.lastTick = now;
    if (this.mode !== 'play') return;
    this.state.data.playTime += dt;
    this.checkPerformance(dt);
  }

  /**
   * Graceful fallback: if the first seconds of play run below 40 fps, switch to the
   * performance mode once (no CRT overlay, fewer particles). Players can undo it.
   */
  private checkPerformance(dt: number): void {
    const p = this.perf;
    if (p.done || this.settings.perfChecked || this.settings.lite || document.hidden) return;
    if (dt > 0.25) return; // ignore hitches (tab switches, loading)
    p.frames++;
    p.time += dt;
    if (p.time < 4) return;
    p.done = true;
    const fps = p.frames / p.time;
    const next = { ...this.settings, perfChecked: true };
    if (fps < 40) {
      next.lite = true;
      this.ui.toast('Leistungsmodus aktiviert – änderbar in den Einstellungen', 4200);
    }
    this.applySettings(next, true);
  }

  /**
   * Ends the current chapter. `extra` lets a chapter add its own keepsake and an
   * option to keep exploring afterwards.
   */
  async chapterComplete(extra: { record?: HTMLElement; stay?: boolean } = {}): Promise<void> {
    const id = this.state.chapter;
    const def = chapterDef(id);
    const slot = this.state.data;
    slot.chapterComplete = true;
    this.persistNow();
    this.mode = 'ending';
    this.ui.setInGame(false);
    this.audio.ambience('none');
    const next = nextChapter(id);
    const stats = {
      0: () => [`HILFE GEHOLT ${slot.hintsUsed}`, `BESCHWERDEN ERLEDIGT ${slot.k0.erledigt.length}/${ECHTE.length}`],
      1: () => [`HILFE GEHOLT ${slot.hintsUsed}`, 'HINWEIS GEGEBEN 1'],
      2: () => [`HILFE GEHOLT ${slot.hintsUsed}`, `MÄNGEL GEFUNDEN ${slot.k2.maengel.length}/${MAENGEL.length}`],
      3: () => [`HILFE GEHOLT ${slot.hintsUsed}`, `OSTEREIER GEFUNDEN ${slot.k3.eier.length}/${EIER.length}`],
      4: () => [`HILFE GEHOLT ${slot.hintsUsed}`, `RÜCKSEITEN GEPRÜFT ${slot.k4.rueckseiten.length}/${RUECKSEITEN.length}`],
    }[id]();
    const p = endingPanel({
      label: def.label,
      name: def.name,
      playTime: slot.playTime,
      stats,
      record: extra.record,
      reducedMotion: this.settings.reducedMotion,
      next: next ? { label: `Weiter zu ${next.label.charAt(0)}${next.label.slice(1).toLowerCase()}`, onNext: () => (this.ui.closeAll(), this.resumeChapter(next.id)) } : undefined,
      stay: extra.stay
        ? {
            label: 'Weiter umsehen',
            onStay: () => {
              this.ui.closeAll();
              this.enterPlay({ roomId: this.state.room, arrival: 'saved' });
            },
          }
        : undefined,
      onReplay: () => {
        this.ui.closeAll();
        void this.beginChapter(id);
      },
      onMenu: () => {
        this.ui.closeAll();
        this.showMainMenu();
      },
    });
    this.ui.openModal(p);
  }

  // ------------------------------------------------------------------ persistence

  /** Debounced save of the current world state (positions are captured first). */
  persist(quiet = false): void {
    if (this.mode === 'menu' || this.mode === 'boot') return;
    this.ui.setGoal(goalFor(this.state));
    window.clearTimeout(this.persistTimer);
    this.persistTimer = window.setTimeout(() => this.persistNow(), quiet ? 50 : 250);
  }

  /**
   * The regular save of a room (every four seconds): only if something other than the clock has changed since the
   * last write. A window that just stands open used to write every time, and every write sends a second window, in
   * which the game is really being played, back to the title screen („In einem anderen Fenster wurde
   * weitergespielt“).
   */
  persistIfChanged(): void {
    if (this.mode === 'menu' || this.mode === 'boot' || this.outdated) return;
    if (standOhneUhr(this.state.file) !== this.geschrieben) this.persist(true);
  }

  persistNow(): void {
    window.clearTimeout(this.persistTimer);
    if (this.mode === 'menu' || this.mode === 'boot') return;
    if (this.outdated) return;
    if (this.scene && !this.scene.attract && !this.transitioning) this.scene.savePlayer();
    const ok = writeSave(this.state.file);
    if (ok) this.geschrieben = standOhneUhr(this.state.file);
    this.hasSave = true;
    if (!ok && !this.saveFailed) {
      // Playing on works, from memory. But nobody should find out about it only after closing the page.
      this.saveFailed = true;
      this.ui.toast('Dieser Browser speichert nichts. Der Spielstand geht verloren, wenn du die Seite schließt.', 9000);
    }
    if (ok) this.saveFailed = false;
  }

  /** Another tab has played on: its save is the newer one, and this tab starts again from it. */
  private takeNewerSave(): void {
    this.outdated = false;
    const res = loadSave();
    if (!res.ok) return;
    window.clearTimeout(this.persistTimer);
    const imMenue = this.mode === 'menu';
    this.state.load(res.file);
    this.hasSave = true;
    // The title screen is up and has said so already: „Fortsetzen“ leads into the newer state, and the menu is not
    // built again every few seconds while the other window goes on saving.
    if (imMenue && this.menuNotice) return;
    this.pauseModal = null;
    if (this.game.scene.isPaused('world')) this.game.scene.resume('world');
    // Said on the title screen itself (a notice of the game's own would be hidden there with the rest of its bar).
    this.menuNotice = 'In einem anderen Fenster wurde weitergespielt. Hier geht es mit dem neueren Stand weiter.';
    this.showMainMenu();
  }

  /** Test hook: jump to a room of Kapitel 0 with the prerequisites for being there. */
  debugWarp(room: RoomId): void {
    this.debugK0(room, room === 'wartungszelle' ? { flags: { 'intro.done': true } } : { flags: { 'intro.done': true, 'k0.laufzettel': true, 'fuse.inserted': true }, k0: { kaffee: { solved: true } }, arrival: 'start' });
  }

  /** Test hook: start Kapitel 0 in a room with a given story state. */
  debugK0(room: RoomId, patch: { flags?: Record<string, boolean>; k0?: Record<string, unknown>; arrival?: string; complete?: boolean } = {}): void {
    this.debugChapter(0, room, patch.flags, patch.k0, patch.arrival, [], patch.complete);
  }

  /**
   * Test hook: start chapter 1 in a room with a given story state. `k1` is merged one
   * level deep into the chapter data (e.g. `{ sperr: { docked: true } }`).
   */
  debugK1(room: RoomId, patch: { flags?: Record<string, boolean>; k1?: Record<string, unknown>; arrival?: string; complete?: boolean } = {}): void {
    this.debugChapter(1, room, patch.flags, patch.k1, patch.arrival, [], patch.complete);
  }

  /** The same for chapter 2. */
  debugK2(room: RoomId, patch: { flags?: Record<string, boolean>; k2?: Record<string, unknown>; arrival?: string; complete?: boolean } = {}): void {
    this.debugChapter(2, room, patch.flags, patch.k2, patch.arrival, [], patch.complete);
  }

  /** And for chapter 3. */
  debugK3(room: RoomId, patch: { flags?: Record<string, boolean>; k3?: Record<string, unknown>; arrival?: string; complete?: boolean } = {}): void {
    this.debugChapter(3, room, patch.flags, patch.k3, patch.arrival, [], patch.complete);
  }

  /** And for chapter 4. */
  debugK4(room: RoomId, patch: { flags?: Record<string, boolean>; k4?: Record<string, unknown>; arrival?: string; inventory?: ItemId[]; complete?: boolean } = {}): void {
    this.debugChapter(4, room, patch.flags, patch.k4, patch.arrival, patch.inventory, patch.complete);
  }

  private debugChapter(id: ChapterId, room: RoomId, flags: Record<string, boolean> = {}, data: Record<string, unknown> = {}, arrival?: string, inventory: ItemId[] = [], complete = false): void {
    const d = defaultSave(id);
    // A chapter that has been played to its end and is only being looked at again.
    d.chapterComplete = complete;
    d.inventory.push(...inventory);
    Object.assign(d.flags, flags);
    const k = [d.k0, d.k1, d.k2, d.k3, d.k4][id] as unknown as Record<string, unknown>;
    for (const [key, v] of Object.entries(data)) {
      const cur = k[key];
      k[key] = v && typeof v === 'object' && !Array.isArray(v) && cur && typeof cur === 'object' ? { ...(cur as object), ...(v as object) } : v;
    }
    // The same check a real save goes through, so no board is shown in a state it cannot have.
    if (id === 0) d.k0 = validateK0(d.k0);
    else if (id === 1) d.k1 = validateK1(d.k1);
    else if (id === 2) d.k2 = validateK2(d.k2);
    else if (id === 3) d.k3 = validateK3(d.k3);
    else d.k4 = validateK4(d.k4);
    d.room = room;
    this.ui.closeAll();
    this.state.load(defaultFile());
    this.state.reset(d);
    this.hasSave = true;
    const arrivals = ROOMS[room].arrivals;
    const a = arrivals[arrival ?? 'start'] ?? Object.values(arrivals)[0];
    this.state.setRoom(room, a.x, a.y, a.facing);
    this.enterPlay({ roomId: room, arrival: arrival ?? 'saved' });
  }

  /** Test hook: show one beat of a film and hold it. */
  debugFilm(shot: string, beat: number, hold = true): void {
    this.ui.closeAll();
    const f = findShot(shot);
    void this.film('Vorspann', f.film, { shot: f.index, beat, hold }).then(() => {
      if (!this.ui.hasModal) this.showMainMenu();
    });
  }

  /** Page (CSS pixel) coordinates of a world point – used by automated tests. */
  debugScreenPoint(x: number, y: number, z = 0): { x: number; y: number } | null {
    const s = this.scene;
    const l = this.ui.layout;
    if (!s || !l) return null;
    const p = s.worldToCanvas({ x, y, z });
    const r = this.game.canvas.getBoundingClientRect();
    return { x: r.left + p.x * (r.width / s.scale.width), y: r.top + p.y * (r.height / s.scale.height) };
  }

  /** Page coordinates of an interactive object's hotspot. */
  debugHotspot(id: string): { x: number; y: number } | null {
    const prop = this.scene?.room.props.find((p) => p.id === id);
    const h = prop?.interact?.hotspot;
    if (!h) return null;
    // Aim slightly below the marker so the click lands on the object itself.
    return this.debugScreenPoint(h.x, h.y, Math.max(0, h.z - 6));
  }

  /**
   * Test hook: a page point where a click really lands on this object (the topmost
   * interactive thing under it), searched around its hotspot; null if none is visible.
   */
  debugClickPoint(id: string): { x: number; y: number } | null {
    const s = this.scene;
    const prop = s?.room.props.find((p) => p.id === id);
    const h = prop?.interact?.hotspot;
    if (!s || !h) return null;
    const cam = s.cameras.main;
    const view = cam.worldView;
    const r = this.game.canvas.getBoundingClientRect();
    const kx = r.width / s.scale.width;
    const ky = r.height / s.scale.height;
    const sx0 = h.x - h.y;
    const sy0 = (h.x + h.y) / 2 - Math.max(0, h.z - 6);
    for (let rad = 0; rad <= 30; rad += 3) {
      for (let a = 0; a < (rad ? 12 : 1); a++) {
        const wx = sx0 + Math.cos((a / 12) * Math.PI * 2) * rad;
        const wy = sy0 + Math.sin((a / 12) * Math.PI * 2) * rad;
        if (wx < view.x + 8 || wx > view.right - 8 || wy < view.y + 30 || wy > view.bottom - 40) continue;
        if (s.pickAt(wx, wy, false)?.id !== id) continue;
        return { x: r.left + (wx - view.x) * kx, y: r.top + (wy - view.y) * ky };
      }
    }
    return null;
  }

  /** Debug / test hook. */
  debugInfo() {
    const s = this.scene;
    return {
      mode: this.mode,
      room: this.state.room,
      player: s ? { x: s.player.x, y: s.player.y, facing: s.player.facing } : null,
      inventory: this.state.data.inventory.slice(),
      flags: { ...this.state.data.flags },
      doors: { ...this.state.data.doors },
      k0: structuredClone(this.state.k0),
      blocking: this.ui.blocking,
      focus: s?.focusedProp ?? null,
      light: s?.lightId ?? null,
      layout: this.ui.layout,
      renderer: this.game?.renderer?.type === Phaser.WEBGL ? 'webgl' : 'canvas',
      playTime: this.state.data.playTime,
    };
  }
}
