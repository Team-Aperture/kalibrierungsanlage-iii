/**
 * Close-up reader for terminals (green CRT) and paper documents (logbook).
 * Lines are typed out one by one; tapping or pressing a key shows everything. Space, Enter or E
 * then go on: further down as long as there is more, and out at the end.
 * Line prefixes: "!" warning (amber), "x" error (red), "~" dim, "+" written by the player (green),
 * "@" whoever wrote the lines above, " " normal.
 */

import { emblemMark } from './brand';
import { button, h, onGoKey, READ_MS } from './dom';
import type { Modal } from './ui';

const LOOK: Record<string, string> = { '!': 'warn', x: 'err', '~': 'dim', '+': 'own', '@': 'sign' };
/** Früh writes on yellow paper, Nacht on blue, and the late shift with the green pen. */
const HAND: Record<string, string> = { Früh: 'frueh', Nacht: 'nacht', Spät: 'spaet' };

export interface ReaderOpts {
  title: string;
  lines: string[];
  paper?: boolean;
  /** Characters per second while typing (0 = instant). */
  speed: number;
  onLine?: () => void;
  onClose: () => void;
}

export function reader(o: ReaderOpts): Modal & { done: Promise<void> } {
  // The text has the keyboard, not the close button: arrow keys scroll, and pressing on closes nothing unread.
  const screen = h('div', { class: 'screen', tabindex: '0', 'aria-live': 'polite', 'data-autofocus': '' });
  const close = button('Schließen', () => o.onClose(), { cls: 'ghost', key: 'Esc' });
  const view = h(
    'div',
    { class: `terminal-view ${o.paper ? 'paper' : ''}`, role: 'dialog', 'aria-label': o.title },
    h('div', { class: 'bar' }, o.paper ? null : emblemMark('badge', { scale: 2, boot: 0, crt: true, cls: 'term-badge' }), h('span', { class: 'bar-title', text: o.title }), close),
    screen,
  );
  const el = h('div', { class: 'overlay' }, view);
  // A long text on a small screen: an arrow says that it goes on below.
  view.append(h('div', { class: 'more', text: '▼', 'aria-hidden': 'true' }));
  const hint = (): void => void view.classList.toggle('below', screen.scrollHeight - screen.scrollTop - screen.clientHeight > 12);
  screen.addEventListener('scroll', hint);
  new ResizeObserver(hint).observe(screen);
  let skip = false;
  /** Since when everything has been there to read (0 = still typing). */
  let ready = 0;
  const reveal = () => (skip = true);
  view.addEventListener('pointerup', reveal);
  onGoKey(el, () => {
    if (!ready) reveal();
    else if (performance.now() - ready < READ_MS) return;
    else if (view.classList.contains('below')) screen.scrollTop += screen.clientHeight - 60;
    else o.onClose();
  });
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') view.classList.add('kbd');
    else if (!e.repeat && e.key !== 'Escape' && e.key !== 'Shift') reveal();
  });
  // Everything is there from the start, only not to be seen yet. So the window has its final size at
  // once: words never jump to the next line, and the close button stays under the finger.
  const rows = o.lines.map((line) => {
    const cls = LOOK[line[0]] ?? '';
    const words = (cls || line[0] === ' ' ? line.slice(1) : line) || ' ';
    const text = cls === 'sign' ? `– ${words}` : words;
    const shown = h('span');
    const rest = h('span', { class: 'rest', text, 'aria-hidden': 'true' });
    const el = h('div', { class: cls === 'sign' ? `sign ${HAND[words] ?? ''}`.trim() : cls }, shown, rest);
    screen.append(el);
    return { el, shown, rest, text, blank: line.length === 0 };
  });
  const cursor = h('span', { class: 'cursor rest', text: o.paper ? '' : '█' });
  screen.append(cursor);
  const done = (async () => {
    for (const r of rows) {
      if (!skip && o.speed > 0 && !r.blank) {
        // The line being typed stays in view. Whoever has seen enough reads on from here at their own pace.
        const end = r.el.offsetTop - screen.offsetTop + r.el.offsetHeight + 18;
        screen.scrollTop = Math.max(screen.scrollTop, end - screen.clientHeight);
        for (let i = 2; i < r.text.length + 2 && !skip; i += 2) {
          r.shown.textContent = r.text.slice(0, i);
          r.rest.textContent = r.text.slice(i);
          await new Promise((f) => setTimeout(f, 1000 / o.speed));
        }
        o.onLine?.();
      }
      r.el.textContent = r.text;
    }
    cursor.classList.remove('rest');
    view.classList.add('done');
    ready = performance.now();
    if (!skip && o.speed > 0) screen.scrollTop = screen.scrollHeight;
  })();
  return { el, closable: true, done };
}
