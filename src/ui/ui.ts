/**
 * HTML interface layer: HUD, action bar, dialogue, toasts, modal stack and the
 * responsive layout (landscape: overlays on a full-screen view; portrait: game view
 * on top, controls in a dock below).
 */

import { computeLayout, isPortraitViewport, type DisplayLayout } from '../game/display';
import { ITEMS } from '../content/items';
import { iconCanvas } from '../art/icons';
import type { ItemId, Settings } from '../state/types';
import { Dialogue } from './dialogue';
import { emblemMark } from './brand';
import { button, h, keyHome, setText, trapFocus } from './dom';
import { Joystick } from './joystick';

export interface FocusInfo {
  id: string;
  name: string;
  verbs: Array<{ id: string; label: string; primary: boolean }>;
}

export interface Modal {
  el: HTMLElement;
  /** Escape / back closes it when true (a function is asked each time). */
  closable: boolean | (() => boolean);
  onClose?: () => void;
}

export interface UIHandlers {
  verb: (verbId: string) => void;
  pause: () => void;
  inventory: () => void;
  markers: () => void;
  layout: (l: DisplayLayout) => void;
  cancelItem: () => void;
}

export class UI {
  readonly app: HTMLElement;
  readonly stage: HTMLElement;
  readonly gameWrap: HTMLElement;
  readonly dialogue: Dialogue;
  readonly joystick: Joystick;
  private hud: HTMLElement;
  private dock: HTMLElement;
  private actions: HTMLElement;
  private itemStrip: HTMLElement;
  /** Items currently carried (for the quick strip). */
  items: ItemId[] = [];
  onItemTap: ((item: ItemId) => void) | null = null;
  private statusEl: HTMLElement;
  private statusBadge: HTMLElement;
  private goalEl: HTMLElement;
  private goal: string | null = null;
  private invBtn: HTMLButtonElement;
  private menuBtn: HTMLButtonElement;
  private markerBtn: HTMLButtonElement;
  private toastEl: HTMLElement;
  private hoverEl: HTMLElement;
  private hintEl: HTMLElement;
  private bigEl: HTMLElement;
  private loadEl: HTMLElement;
  private modals: Array<Modal & { release: () => void }> = [];
  private focus: FocusInfo | null = null;
  /** Digit shown on a button of the action bar → the verb it runs. */
  private readonly verbKeys = new Map<string, string>();
  private toastTimer = 0;
  private hintTimer = 0;
  private movedOnce = false;
  private cinematic = false;
  private picture: (() => void) | null = null;
  pendingItem: ItemId | null = null;
  layout: DisplayLayout | null = null;
  inGame = false;
  readonly touch: boolean;

  constructor(
    private handlers: UIHandlers,
    private settings: () => Settings,
  ) {
    this.app = document.getElementById('app')!;
    this.stage = document.getElementById('stage')!;
    this.gameWrap = document.getElementById('game-wrap')!;
    this.touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    document.body.classList.toggle('touch', this.touch);

    window.addEventListener('keydown', (e) => this.bringKeysBack(e), true);
    // A key that is held down presses nothing new: the button that has just appeared under it (a preselected
    // „Fortsetzen“, the first answer) was not meant by it.
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.repeat && (e.key === 'Enter' || e.key === ' ') && (e.target as HTMLElement | null)?.closest?.('button')) e.preventDefault();
      },
      true,
    );

    // HUD (top bar).
    this.menuBtn = button('Menü', () => this.handlers.pause(), { key: 'Esc', aria: 'Pausenmenü öffnen' });
    this.menuBtn.classList.add('menu-btn');
    this.statusEl = h('div', { class: 'status', role: 'status' });
    this.statusBadge = emblemMark('badge', { cls: 'hud-badge', label: '' });
    this.statusBadge.setAttribute('aria-hidden', 'true');
    // Attached from the start, so its animation is never given up as "never shown".
    this.statusEl.append(this.statusBadge);
    this.markerBtn = button('◇', () => this.handlers.markers(), { key: 'Tab', aria: 'Interaktive Objekte hervorheben' });
    this.invBtn = button('Inventar', () => this.handlers.inventory(), { key: 'I', aria: 'Inventar öffnen' });
    // A click must not leave the focus on these: Space and Enter belong to the thing the player stands at.
    for (const b of [this.menuBtn, this.markerBtn, this.invBtn]) b.addEventListener('click', () => b.blur());
    this.hud = h('div', { id: 'hud' }, h('div', { class: 'hud-top' }, this.menuBtn, this.statusEl, this.markerBtn, this.invBtn));
    this.goalEl = h('div', { class: 'hud-goal', role: 'status', 'aria-live': 'polite' });
    this.hud.append(this.goalEl);
    this.toastEl = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });
    this.hoverEl = h('div', { class: 'hover-label', 'aria-hidden': 'true' });
    this.hintEl = h('div', { class: 'hint-line' });
    this.bigEl = h('div', { class: 'big-message', 'aria-live': 'assertive' });
    this.loadEl = h('div', { class: 'room-loading', role: 'status', 'aria-live': 'polite' });
    this.hud.append(this.toastEl, this.hoverEl, this.hintEl, this.bigEl);
    this.stage.append(this.loadEl);
    this.stage.append(this.hud);

    // Dock (dialogue + context actions).
    this.dock = h('div', { id: 'dock' });
    this.dialogue = new Dialogue(this.dock);
    this.dialogue.blocked = () => this.hasModal;
    this.actions = h('div', { class: 'actions', 'aria-label': 'Aktionen' });
    this.itemStrip = h('div', { class: 'item-strip', 'aria-label': 'Gegenstände' });
    this.dock.append(this.actions, this.itemStrip);
    this.app.append(this.dock);
    this.dialogue.speed = () => this.settings().textSpeed;
    // Tapping empty space in the dock (portrait) also advances dialogue.
    this.dock.addEventListener('click', (e) => {
      if (this.dialogue.open && !this.hasModal && !(e.target as HTMLElement).closest('button')) this.dialogue.advance();
    });
    this.dialogue.onOpenChange = () => {
      this.renderActions();
      this.syncDock();
    };

    this.joystick = new Joystick(this.stage);

    this.setInGame(false);
    window.addEventListener('resize', () => this.scheduleLayout());
    window.addEventListener('orientationchange', () => this.scheduleLayout(250));
    window.visualViewport?.addEventListener('resize', () => this.scheduleLayout());
    this.applyLayout();
  }

  // ------------------------------------------------------------------ layout

  private layoutTimer = 0;

  scheduleLayout(delay = 60): void {
    window.clearTimeout(this.layoutTimer);
    this.layoutTimer = window.setTimeout(() => this.applyLayout(), delay);
  }

  private safeInsets(): { top: number; right: number; bottom: number; left: number } {
    const probe = h('div', { style: 'position:fixed;inset:0;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);visibility:hidden;pointer-events:none' });
    document.body.append(probe);
    const cs = getComputedStyle(probe);
    const r = { top: parseFloat(cs.paddingTop) || 0, right: parseFloat(cs.paddingRight) || 0, bottom: parseFloat(cs.paddingBottom) || 0, left: parseFloat(cs.paddingLeft) || 0 };
    probe.remove();
    return r;
  }

  applyLayout(): void {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const portrait = isPortraitViewport(vw, vh);
    const safe = this.safeInsets();
    this.app.classList.toggle('portrait', portrait);
    this.app.classList.toggle('landscape', !portrait);
    const dpr = window.devicePixelRatio || 1;
    let layout: DisplayLayout;
    if (portrait) {
      const topBar = 46;
      const availW = vw - safe.left - safe.right;
      const maxH = Math.min(vh * 0.62 - topBar, availW * 1.35);
      layout = computeLayout({ width: availW, height: maxH }, dpr, true);
      this.stage.style.height = `${Math.ceil(layout.cssH + safe.top + topBar + 4)}px`;
      document.documentElement.style.setProperty('--dock-h', '0px');
    } else {
      this.stage.style.height = '';
      layout = computeLayout({ width: vw - safe.left - safe.right, height: vh - safe.top - safe.bottom }, dpr, false);
      this.syncDock();
    }
    this.layout = layout;
    this.gameWrap.style.width = `${layout.cssW}px`;
    this.gameWrap.style.height = `${layout.cssH}px`;
    document.documentElement.style.setProperty('--px', `${layout.cssPx}px`);
    this.handlers.layout(layout);
    this.placeGoal();
  }

  // ------------------------------------------------------------------ state

  get blocking(): boolean {
    return this.dialogue.open || this.modals.length > 0;
  }

  get hasModal(): boolean {
    return this.modals.length > 0;
  }

  setInGame(on: boolean): void {
    this.inGame = on;
    this.hud.style.display = on ? '' : 'none';
    this.dock.style.display = on ? '' : 'none';
    this.joystick.setEnabled(on && this.settings().joystick);
    if (!on) this.setFocus(null);
  }

  applySettings(s: Settings): void {
    document.documentElement.style.setProperty('--crt', String(s.crt));
    document.body.classList.toggle('no-flicker', !s.flicker);
    document.body.classList.toggle('reduced-motion', s.reducedMotion);
    document.body.classList.toggle('reduce-motion', s.reducedMotion);
    // No overlay at all when it would be invisible or in performance mode (saves compositing).
    document.body.classList.toggle('crt-off', s.lite || s.crt <= 0.001);
    this.joystick.setEnabled(this.inGame && s.joystick);
  }

  setCinematic(on: boolean): void {
    this.cinematic = on;
    document.body.classList.toggle('cinematic', on);
    this.renderActions();
  }

  setStatus(text: string): void {
    const plate = h('span', { class: 'plate' }, this.statusBadge);
    const parts = text.split('·').map((s) => s.trim());
    parts.forEach((p, i) => {
      if (i > 0) plate.append(' · ');
      const span = h('span', { text: p });
      if (/UNBEKANNT|UNTERBROCHEN|KURZSCHLUSS|\?/.test(p)) span.className = 'accent';
      plate.append(span);
    });
    this.statusEl.replaceChildren(plate);
  }

  /** The line under the status bar: what to do next (null hides it). */
  setGoal(text: string | null): void {
    const goal = this.settings().goals ? text : null;
    if (goal === this.goal) return;
    this.goal = goal;
    this.goalEl.replaceChildren(...(goal ? [h('b', { text: 'ALS NÄCHSTES' }), h('span', { text: goal })] : []));
    this.goalEl.classList.remove('fresh');
    void this.goalEl.offsetWidth;
    if (goal) this.goalEl.classList.add('fresh');
    this.placeGoal();
  }

  /** Messages below the goal line move down by its height. */
  private placeGoal(): void {
    const hh = this.goalEl.offsetHeight;
    this.hud.style.setProperty('--goal-h', hh ? `${hh + 6}px` : '0px');
  }

  setItems(items: ItemId[]): void {
    this.items = items.slice();
    this.renderItemStrip();
  }

  private renderItemStrip(): void {
    const el = this.itemStrip;
    el.innerHTML = '';
    for (const id of this.items) {
      const b = h('button', { class: `btn item-quick ${this.pendingItem === id ? 'mint' : ''}`, type: 'button', 'aria-label': `${ITEMS[id].name} benutzen` });
      const icon = iconCanvas(id);
      b.append(icon, h('span', { text: ITEMS[id].name }));
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        this.onItemTap?.(id);
      });
      el.append(b);
    }
  }

  setInventoryCount(n: number, highlight = false): void {
    const label = this.invBtn.querySelector('span')!;
    label.innerHTML = '';
    label.append('Inventar', n ? h('span', { class: 'count', text: ` ${n}` }) : '');
    if (highlight) {
      this.invBtn.classList.remove('attention');
      void this.invBtn.offsetWidth;
      this.invBtn.classList.add('attention');
    }
  }

  setFocus(f: FocusInfo | null): void {
    this.focus = f;
    this.renderActions();
  }

  setPendingItem(item: ItemId | null): void {
    this.pendingItem = item;
    this.renderActions();
    this.renderItemStrip();
  }

  private renderActions(): void {
    const a = this.actions;
    a.innerHTML = '';
    this.verbKeys.clear();
    if (!this.inGame || this.cinematic || this.dialogue.open) {
      if (this.app.classList.contains('portrait') && this.inGame && !this.dialogue.open) a.append(h('div', { class: 'idle-help', text: ' ' }));
      return;
    }
    if (this.pendingItem) {
      a.append(h('div', { class: 'name' }, h('span', { text: `${ITEMS[this.pendingItem].name} → Ziel antippen` })));
      a.append(button('Abbrechen', () => this.handlers.cancelItem(), { key: 'Esc' }));
      return;
    }
    const f = this.focus;
    if (!f) {
      if (this.app.classList.contains('portrait')) {
        a.append(
          h('div', {
            class: 'idle-help',
            text: this.touch ? 'Tippen: gehen & benutzen · Lange drücken: untersuchen' : 'Klicken: gehen & benutzen · Rechtsklick: untersuchen',
          }),
        );
      }
      return;
    }
    a.append(h('div', { class: 'name' }, h('span', { text: f.name })));
    const sorted = [...f.verbs].sort((x, y) => Number(y.primary) - Number(x.primary));
    // E runs the first main verb (or simply the first), Q looks. Everything else gets a digit, so that the
    // keyboard reaches every verb, and no two buttons claim the same key.
    const e = sorted.find((v) => v.primary) ?? sorted[0];
    let digit = 1;
    for (const v of sorted) {
      const key = v === e ? 'E' : v.id === 'look' ? 'Q' : digit <= 9 ? String(digit++) : undefined;
      if (key && key !== 'E' && key !== 'Q') this.verbKeys.set(key, v.id);
      a.append(button(v.label, () => this.handlers.verb(v.id), { cls: v.primary ? 'mint' : '', key }));
    }
  }

  /**
   * Sideways the stick stands above the dock. Measured without an open conversation: a phone turned in the
   * middle of one must not leave the stick lifted by the height of that line of text.
   */
  private syncDock(): void {
    if (this.app.classList.contains('portrait') || this.dialogue.open) return;
    document.documentElement.style.setProperty('--dock-h', `${Math.max(0, this.dock.offsetHeight - 8)}px`);
  }

  /** The verb behind a digit key of the action bar, if there is one right now. */
  verbForKey(digit: string): string | null {
    return this.focus ? (this.verbKeys.get(digit) ?? null) : null;
  }

  // ------------------------------------------------------------------ feedback

  /** Small indicator while a room bakes for the first time (behind the fade). */
  loading(on: boolean, progress?: number): void {
    this.loadEl.classList.toggle('show', on);
    this.loadEl.textContent = on ? `BAUE RAUM${progress !== undefined ? ` · ${Math.round(progress * 100)} %` : ' …'}` : '';
  }

  toast(text: string, ms = 2600): void {
    setText(this.toastEl, text);
    this.toastEl.classList.add('show');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('show'), ms);
  }

  /** Chapter title painted into the light: fades in, holds, fades out (still with reduced motion). */
  chapterTitle(label: string, name: string, ms = 4200): void {
    const el = document.createElement('div');
    el.className = 'chapter-title';
    el.setAttribute('role', 'status');
    el.innerHTML = '';
    const a = document.createElement('div');
    a.className = 'ct-label';
    a.textContent = label;
    const b = document.createElement('div');
    b.className = 'ct-name';
    b.textContent = name;
    // One line on every screen: long names get smaller letters instead of a line break.
    el.style.setProperty('--ct-chars', String(Math.max(8, name.length)));
    el.append(a, b);
    document.getElementById('ui-root')?.append(el) ?? document.body.append(el);
    requestAnimationFrame(() => el.classList.add('show'));
    window.setTimeout(() => el.classList.remove('show'), ms);
    window.setTimeout(() => el.remove(), ms + 1200);
  }

  itemReceived(item: ItemId): void {
    this.toast(`Erhalten: ${ITEMS[item].name}`);
  }

  hover(name: string | null): void {
    this.hoverEl.textContent = name ?? '';
    this.hoverEl.classList.toggle('show', !!name);
    document.getElementById('game')!.style.cursor = name ? 'pointer' : '';
  }

  showIntroHint(): void {
    this.hintEl.textContent = this.touch
      ? 'Tippen zum Gehen · Objekte antippen · Lange drücken: untersuchen'
      : 'WASD / Pfeiltasten oder Klicken zum Gehen · Objekte anklicken · E benutzen · Q untersuchen';
    this.hintEl.classList.add('show');
    window.clearTimeout(this.hintTimer);
    this.hintTimer = window.setTimeout(() => this.hintEl.classList.remove('show'), 14000);
  }

  firstMove(): void {
    if (this.movedOnce) return;
    this.movedOnce = true;
    window.clearTimeout(this.hintTimer);
    this.hintTimer = window.setTimeout(() => this.hintEl.classList.remove('show'), 5000);
  }

  async bigMessage(text: string, ms: number): Promise<void> {
    this.bigEl.textContent = text;
    this.bigEl.classList.add('show');
    await new Promise((r) => setTimeout(r, ms));
    this.bigEl.classList.remove('show');
    await new Promise((r) => setTimeout(r, 600));
  }

  // ------------------------------------------------------------------ modals

  openModal(m: Modal): void {
    const root = document.getElementById('ui-root')!;
    root.append(m.el);
    const release = trapFocus(m.el);
    this.modals.push({ ...m, release });
    this.hover(null);
    // The keyboard belongs to the new window at once: on a slow machine the next frame can be far away.
    const home = keyHome(m.el);
    home.focus({ preventScroll: true });
    if (home.matches('[data-autofocus]')) return;
    requestAnimationFrame(() => {
      const at = document.activeElement;
      // Something newer is on top, or the player has already moved on.
      if (this.modals[this.modals.length - 1]?.el !== m.el || (at !== home && m.el.contains(at))) return;
      // What the window marks, not simply its first button: a question must never preselect "yes".
      // A hidden button is passed over, because it cannot take the focus.
      const find = (sel: string) => m.el.querySelector<HTMLElement>(sel);
      (find('[data-autofocus]:not(:disabled)') ?? find('button:not(:disabled):not([hidden]), [tabindex="0"]'))?.focus({ preventScroll: true });
    });
  }

  /**
   * A click beside the window, or a button that is gone, leaves the keyboard nowhere.
   * The next key finds its way back to the top window, and it still counts.
   */
  private bringKeysBack(e: KeyboardEvent): void {
    const top = this.modals[this.modals.length - 1];
    const at = document.activeElement;
    if (!top || !e.isTrusted || (at && at !== document.body && !at.matches(':disabled'))) return;
    const home = keyHome(top.el);
    home.focus({ preventScroll: true });
    // Tab and the shortcuts of the browser only need the right place to start from.
    if (e.key === 'Tab' || e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopImmediatePropagation();
    if (!home.dispatchEvent(new KeyboardEvent('keydown', e))) e.preventDefault();
  }

  closeModal(el: HTMLElement): void {
    const i = this.modals.findIndex((m) => m.el === el);
    if (i < 0) return;
    const [m] = this.modals.splice(i, 1);
    m.el.remove();
    m.release();
    m.onClose?.();
  }

  /** Escape handling: close the top modal if allowed. Returns true if something closed. */
  closeTop(): boolean {
    const top = this.modals[this.modals.length - 1];
    if (!top) return false;
    if (typeof top.closable === 'function' ? top.closable() : top.closable) this.closeModal(top.el);
    return true;
  }

  /** A picture above the conversation. It cannot be clicked, and it never outlives its scene. */
  showPicture(el: HTMLElement, stop: () => void): void {
    this.dropPicture();
    this.picture = stop;
    this.stage.append(el);
  }

  dropPicture(): void {
    this.picture?.();
    this.picture = null;
  }

  closeAll(): void {
    this.dropPicture();
    while (this.modals.length) this.closeModal(this.modals[this.modals.length - 1].el);
    this.dialogue.close();
  }

  isOpen(el: HTMLElement): boolean {
    return this.modals.some((m) => m.el === el);
  }
}
