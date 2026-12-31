/**
 * Dialogue / narration box. Lines type out (skippable); tap, click, Enter, Space or
 * E advances. Resolves once the last line is dismissed.
 *
 * Speech in English (V-TGM) always carries its German subtitle, shown in full the
 * moment the line starts, so the whole game reads in German with sound off.
 * Choices appear only after the prompt has finished typing, and a short guard keeps
 * the tap that finished the typing from answering the choice.
 */

import { NAME } from '../content/k4/name';
import { setText } from './dom';

export type Who = 'r3mi' | 'vtgm' | 'gun' | 'zottl' | 'brad' | 'h1' | 'hatzz' | 'h1hatzz' | 'crow' | 'pruefer' | 'player' | 'system' | 'anlage' | 'zettel';
export type Side = 'links' | 'rechts' | 'beide';

export interface Line {
  text: string;
  speaker?: string;
  style?: 'narration' | 'terminal' | 'system';
  /** German subtitle for a line spoken in English. */
  sub?: string;
  /** Who is talking (speaker colour, portrait, voice chirp). */
  who?: Who;
  /** Which head of GUN1-BANDE. */
  side?: Side;
  /** Portrait expression hint. */
  mood?: string;
}

export interface Choice {
  id: string;
  label: string;
}

/** Stable speaker labels; GUN1-BANDE's heads carry a physical detail so a turned sprite never swaps identities. */
export function speakerLabel(line: Line): string {
  if (line.speaker) return line.speaker;
  switch (line.who) {
    case 'r3mi':
      return 'R-3MI';
    case 'vtgm':
      return 'V-TGM';
    case 'zottl':
      return 'Z0TTL-77';
    case 'brad':
      return 'B-RADF1SH';
    case 'h1':
      return 'H1';
    case 'hatzz':
      return 'HATZZ';
    case 'h1hatzz':
      return 'H1-HATZZ · BEIDE';
    case 'crow':
      return 'N3-CR0W';
    case 'pruefer':
      return NAME;
    case 'player':
      return 'TESTPERSON';
    case 'anlage':
      return 'ANLAGE';
    case 'zettel':
      return 'ZETTEL';
    case 'gun':
      return line.side === 'links' ? 'GUN1-BANDE · LINKS (MESSINGRING)' : line.side === 'rechts' ? 'GUN1-BANDE · RECHTS (KERBE)' : 'GUN1-BANDE · BEIDE';
    default:
      return '';
  }
}

export class Dialogue {
  readonly el: HTMLDivElement;
  private speakerEl: HTMLDivElement;
  private portraitEl: HTMLDivElement;
  private textEl: HTMLDivElement;
  private subEl: HTMLDivElement;
  private moreEl: HTMLDivElement;
  /** Read out by a screen reader: every line once and whole, instead of letter by letter as it is typed. */
  private liveEl: HTMLDivElement;
  private choicesEl: HTMLDivElement;
  private queue: Line[] = [];
  private resolve: (() => void) | null = null;
  /** True while something above the dialogue (pause menu) owns the keyboard. */
  blocked: (() => boolean) | null = null;
  private choiceResolve: ((id: string) => void) | null = null;
  private pendingChoices: Choice[] | null = null;
  private choiceReadyAt = 0;
  private typing = false;
  private full = '';
  private shown = 0;
  private timer = 0;
  private lastAdvance = 0;
  private current: Line | null = null;
  onType: ((line: Line) => void) | null = null;
  onOpenChange: ((open: boolean) => void) | null = null;
  /** Called when a line starts (world acting, speaker chirps). */
  onLine: ((line: Line) => void) | null = null;
  /** Called when a line has fully typed out, or the box closes (null): stop talk acting. */
  onTyped: ((line: Line | null) => void) | null = null;
  /** Returns a small portrait canvas for a line, if the speaker has one. */
  portraitFor: ((line: Line) => HTMLCanvasElement | null) | null = null;
  /** Returns whatever sticks out of the frame above the portrait (very tall hats). */
  hatFor: ((line: Line) => HTMLCanvasElement | null) | null = null;
  private lastHat: Who | undefined;
  speed = () => 55;

  constructor(parent: HTMLElement) {
    this.el = document.createElement('div');
    this.el.className = 'dialogue';
    this.el.setAttribute('role', 'dialog');
    this.el.tabIndex = -1;
    this.portraitEl = document.createElement('div');
    this.portraitEl.className = 'portrait';
    this.portraitEl.setAttribute('aria-hidden', 'true');
    // A portrait is 32 art pixels. Each of them covers a whole number of device pixels, as in the game's own
    // picture: 44 CSS pixels on a phone with 2.6 device pixels each made stripes of three and four.
    const fitPortrait = (): void => {
      const dpr = window.devicePixelRatio || 1;
      const want = window.innerWidth <= 520 ? 44 : 64;
      this.el.style.setProperty('--portrait', `${(Math.max(1, Math.round((want * dpr) / 32)) * 32) / dpr}px`);
    };
    fitPortrait();
    window.addEventListener('resize', fitPortrait);
    const body = document.createElement('div');
    body.className = 'body';
    this.speakerEl = document.createElement('div');
    this.speakerEl.className = 'speaker';
    this.textEl = document.createElement('div');
    this.textEl.className = 'text';
    this.subEl = document.createElement('div');
    this.subEl.className = 'sub';
    this.subEl.lang = 'de';
    this.choicesEl = document.createElement('div');
    this.choicesEl.className = 'choices';
    this.choicesEl.setAttribute('role', 'group');
    this.moreEl = document.createElement('div');
    this.moreEl.className = 'more';
    this.moreEl.textContent = '▼ WEITER';
    this.liveEl = document.createElement('div');
    this.liveEl.className = 'sr-only';
    this.liveEl.setAttribute('aria-live', 'polite');
    body.append(this.speakerEl, this.textEl, this.subEl, this.choicesEl, this.moreEl, this.liveEl);
    this.el.append(this.portraitEl, body);
    parent.append(this.el);
    this.el.addEventListener('click', (e) => {
      e.stopPropagation();
      if ((e.target as HTMLElement).closest('.choices')) return;
      this.advance();
    });
    window.addEventListener('keydown', (e) => {
      if (!this.open || this.blocked?.()) return;
      // Tab would walk the focus onto the top bar, and the next Space would open the pause menu. During a line there
      // is nothing to walk to; between answers the arrow keys and Tab both work.
      if (e.key === 'Tab' && !this.choicesEl.querySelector('button')) {
        e.preventDefault();
        return;
      }
      if (this.pendingChoices) {
        // A key still held from the line before answers nothing: auto-repeat outlasts any waiting time.
        if (e.repeat) {
          e.preventDefault();
          return;
        }
        // While the question is being typed the keys finish it, as a tap does. No answer is on the screen yet,
        // so a digit does not choose one.
        if (this.typing) {
          e.preventDefault();
          if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE' || e.code === 'NumpadEnter') this.complete();
          return;
        }
        const n = Number.parseInt(e.key, 10);
        if (Number.isInteger(n) && n >= 1 && n <= this.pendingChoices.length && performance.now() >= this.choiceReadyAt) {
          e.preventDefault();
          this.pick(this.pendingChoices[n - 1].id);
          return;
        }
        if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
          e.preventDefault();
          const btns = [...this.choicesEl.querySelectorAll('button')];
          const i = btns.indexOf(document.activeElement as HTMLButtonElement);
          const j = (i + (e.code === 'ArrowDown' ? 1 : btns.length - 1)) % btns.length;
          btns[Math.max(0, j)]?.focus();
          return;
        }
        // Enter / Space act on the focused choice button natively; never "advance" here.
        if ((e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter') && !(document.activeElement as HTMLElement)?.closest?.('.choices')) e.preventDefault();
        return;
      }
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'KeyE' || e.code === 'NumpadEnter') {
        e.preventDefault();
        if (!e.repeat) this.advance();
      }
    });
  }

  get open(): boolean {
    return this.resolve !== null;
  }

  /** A choice is waiting for an answer. */
  get choosing(): boolean {
    return this.pendingChoices !== null;
  }

  /** Full text of the current line (also while it is still typing). */
  get text(): string {
    return this.open ? this.full : '';
  }

  /** Subtitle of the current line. */
  get subtitle(): string {
    return this.open ? (this.current?.sub ?? '') : '';
  }

  get currentLine(): Line | null {
    return this.open ? this.current : null;
  }

  say(lines: Line[]): Promise<void> {
    // A new conversation replaces a pending one (never stack two).
    if (this.resolve) this.finish();
    this.queue = lines.slice();
    // The key that started this conversation (E, Enter, Space) reaches the box as well: it must not skip the first line.
    this.lastAdvance = performance.now();
    return new Promise((resolve) => {
      this.resolve = resolve;
      this.el.classList.add('show');
      this.onOpenChange?.(true);
      this.next();
    });
  }

  /**
   * Shows a prompt line (or none) and waits for one of the choices. The choice
   * buttons only appear once the prompt has finished typing.
   */
  choose(choices: Choice[], prompt?: Line): Promise<string> {
    return new Promise((resolveChoice) => {
      const ask: Line = prompt ?? { text: '', style: 'system' };
      void this.say([ask]);
      this.pendingChoices = choices;
      this.choiceResolve = resolveChoice;
      if (!this.typing) this.showChoices();
    });
  }

  private next(): void {
    const line = this.queue.shift();
    if (!line) {
      this.finish();
      return;
    }
    this.current = line;
    const who = line.who ? ` who-${line.who}` : '';
    this.el.className = `dialogue show ${line.style ?? 'narration'}${who}${line.side ? ` side-${line.side}` : ''}`;
    const label = speakerLabel(line);
    this.speakerEl.textContent = label;
    this.speakerEl.style.display = label ? '' : 'none';
    setText(this.subEl, line.sub ?? '');
    this.subEl.style.display = line.sub ? '' : 'none';
    this.choicesEl.replaceChildren();
    this.choicesEl.style.display = 'none';
    const pc = this.portraitFor?.(line) ?? null;
    const hat = pc ? (this.hatFor?.(line) ?? null) : null;
    if (hat) hat.className = this.lastHat === line.who ? 'hut' : 'hut pop';
    this.lastHat = hat ? line.who : undefined;
    this.portraitEl.replaceChildren(...(pc ? [pc] : []), ...(hat ? [hat] : []));
    this.el.classList.toggle('has-portrait', !!pc);
    this.el.parentElement?.classList.toggle('poke', !!hat);
    this.full = line.text;
    this.shown = 0;
    this.typing = true;
    this.liveEl.textContent = `${label ? `${label}: ` : ''}${line.text}${line.sub ? ` – ${line.sub}` : ''}`;
    this.textEl.setAttribute('aria-hidden', 'true');
    this.moreEl.classList.add('hidden');
    this.onLine?.(line);
    const cps = this.speed();
    if (cps <= 0 || !line.text) {
      this.complete();
      return;
    }
    const step = () => {
      if (!this.typing) return;
      this.shown = Math.min(this.full.length, this.shown + 1);
      setText(this.textEl, this.full.slice(0, this.shown));
      if (this.shown % 3 === 0) this.onType?.(line);
      if (this.shown >= this.full.length) this.complete();
      else this.timer = window.setTimeout(step, 1000 / cps);
    };
    this.textEl.textContent = '';
    step();
  }

  private complete(): void {
    this.typing = false;
    window.clearTimeout(this.timer);
    if (this.current) this.onTyped?.(this.current);
    setText(this.textEl, this.full);
    this.textEl.removeAttribute('aria-hidden');
    this.textEl.style.display = this.full ? '' : 'none';
    if (this.pendingChoices && this.queue.length === 0) {
      this.showChoices();
      return;
    }
    this.moreEl.classList.remove('hidden');
    this.moreEl.textContent = this.queue.length ? '▼ WEITER' : '■ OK';
    // A hat may stick out of the dock, but not at the price of a line nobody can scroll to.
    const dock = this.el.parentElement;
    if (dock?.classList.contains('poke') && this.el.offsetTop + this.el.offsetHeight > dock.clientHeight + 1) dock.classList.remove('poke');
  }

  private showChoices(): void {
    const choices = this.pendingChoices;
    if (!choices) return;
    this.moreEl.classList.add('hidden');
    this.choicesEl.replaceChildren();
    this.choiceReadyAt = performance.now() + 260;
    choices.forEach((c, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn choice';
      b.dataset.choice = c.id;
      const num = document.createElement('span');
      num.className = 'key';
      num.textContent = String(i + 1);
      num.setAttribute('aria-hidden', 'true');
      const t = document.createElement('span');
      t.textContent = c.label;
      b.append(num, t);
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        if (performance.now() < this.choiceReadyAt) return;
        this.pick(c.id);
      });
      this.choicesEl.append(b);
    });
    this.choicesEl.style.display = '';
    this.el.classList.add('choosing');
    window.setTimeout(() => {
      (this.choicesEl.querySelector('button') as HTMLButtonElement | null)?.focus({ preventScroll: true });
      // On an upright phone the dock scrolls: the last answer comes into sight, the question stays above it.
      this.choicesEl.lastElementChild?.scrollIntoView({ block: 'nearest' });
    }, 0);
  }

  private pick(id: string): void {
    const r = this.choiceResolve;
    this.pendingChoices = null;
    this.choiceResolve = null;
    this.el.classList.remove('choosing');
    this.choicesEl.replaceChildren();
    this.finish();
    r?.(id);
  }

  advance(): void {
    const now = performance.now();
    if (now - this.lastAdvance < 120) return;
    this.lastAdvance = now;
    if (!this.open) return;
    if (this.typing) {
      this.complete();
      return;
    }
    // A waiting choice is only ever answered by a choice button or its number key.
    if (this.pendingChoices) return;
    this.next();
  }

  private finish(): void {
    window.clearTimeout(this.timer);
    this.typing = false;
    this.el.classList.remove('show', 'choosing');
    const r = this.resolve;
    this.resolve = null;
    this.queue = [];
    this.current = null;
    this.lastHat = undefined;
    this.el.parentElement?.classList.remove('poke');
    this.onTyped?.(null);
    this.onOpenChange?.(false);
    r?.();
  }

  /** Force-close (scene change, menu). A pending choice resolves to its first option. */
  close(): void {
    if (this.pendingChoices) {
      const first = this.pendingChoices[0]?.id ?? '';
      const r = this.choiceResolve;
      this.pendingChoices = null;
      this.choiceResolve = null;
      if (this.open) this.finish();
      r?.(first);
      return;
    }
    if (this.open) this.finish();
  }
}
