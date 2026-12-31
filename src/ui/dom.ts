/** Tiny DOM helpers for building the interface without a framework. */

/**
 * Names such as R-3MI, GUN1-BANDE or Z0TTL-77. A browser takes their hyphen for a place to break the line, like in a
 * hyphenated word, and then „R-“ ends one line and „3MI“ starts the next.
 */
const NAME = /[A-ZÄÖÜØ0-9]+(?:-[A-ZÄÖÜØ0-9]+)+/g;

/**
 * Writes text into an element and keeps every name in one piece. What the element says (`textContent`) is exactly the
 * text; only the names sit in a span of their own that never wraps.
 */
export function setText(el: Element, text: string): void {
  if (!text.includes('-') || el.classList.contains('nb')) {
    el.textContent = text;
    return;
  }
  const parts: Array<string | Node> = [];
  let at = 0;
  for (const m of text.matchAll(NAME)) {
    // A whole shouted compound is no name; only short ones are kept together, so nothing can stick out of a narrow box.
    if (m[0].length > 14) continue;
    if (m.index > at) parts.push(text.slice(at, m.index));
    const name = document.createElement('span');
    name.className = 'nb';
    name.textContent = m[0];
    parts.push(name);
    at = m.index + m[0].length;
  }
  if (!parts.length) {
    el.textContent = text;
    return;
  }
  if (at < text.length) parts.push(text.slice(at));
  el.replaceChildren(...parts);
}

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number | boolean | undefined> = {},
  ...children: Array<Node | string | null | undefined | false>
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    if (k === 'class') el.className = String(v);
    else if (k === 'text') setText(el, String(v));
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children) {
    if (c === null || c === undefined || c === false) continue;
    el.append(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return el;
}

export function button(label: string, onClick: () => void, opts: { cls?: string; key?: string; aria?: string; id?: string } = {}): HTMLButtonElement {
  const b = h('button', { class: `btn ${opts.cls ?? ''}`.trim(), type: 'button', 'aria-label': opts.aria, id: opts.id });
  b.append(h('span', { text: label }));
  if (opts.key) b.append(h('span', { class: 'key', text: opts.key, 'aria-hidden': 'true' }));
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    onClick();
  });
  return b;
}

/**
 * Where a window takes the keyboard itself: its marked element or the window as a whole, but never
 * one of its buttons, so that a key meant for something else cannot press one.
 */
export function keyHome(el: HTMLElement): HTMLElement {
  const own = el.matches('[data-autofocus]') ? el : el.querySelector<HTMLElement>('[data-autofocus]');
  if (own && !own.matches('button, input, select, a')) return own;
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
  return el;
}

/** So long after a page is there, nobody closes it by pressing on (ms). */
export const READ_MS = 600;

/**
 * Space, Enter and E carry a conversation on, and a window that opens in the middle of one goes on with
 * the same keys. A key still held down from the line before does not count, and neither the
 * conversation nor the room behind the window hears it as well.
 */
export function onGoKey(el: HTMLElement, go: () => void): void {
  el.addEventListener('keydown', (e) => {
    // A button that was picked with Tab is pressed as usual.
    if (!['Space', 'Enter', 'NumpadEnter', 'KeyE'].includes(e.code) || (e.target as HTMLElement).closest('button')) return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) go();
  });
}

/** Keeps keyboard focus inside a modal while it is open. */
export function trapFocus(root: HTMLElement): () => void {
  const prev = document.activeElement as HTMLElement | null;
  const handler = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const items = [...root.querySelectorAll<HTMLElement>('button, [href], input, select, [tabindex]:not([tabindex="-1"])')].filter(
      (el) => !el.hasAttribute('disabled') && el.offsetParent !== null,
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !items.includes(document.activeElement as HTMLElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };
  root.addEventListener('keydown', handler);
  return () => {
    root.removeEventListener('keydown', handler);
    // Not back onto a button of the top bar: Space and Enter would press it again instead of using what is in reach.
    if (prev && document.contains(prev) && !prev.closest('#hud')) prev.focus({ preventScroll: true });
  };
}
