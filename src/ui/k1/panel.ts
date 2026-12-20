/**
 * Shared shell for the chapter-1 close-ups. A small pixel canvas (integer scaled,
 * crisp) is drawn by the puzzle; real <button> elements sit over every interactive
 * spot so each panel works with mouse, touch (≥ 44 CSS px targets), keyboard (arrow
 * keys move between spots, Enter / Space press) and screen readers. The side column
 * holds the goal, a live readout, the actions and the three-stage contextual help
 * ("Hilfe holen" – never confused with the hint the player sends in the story).
 *
 * `dock: true` turns the panel into a strip along the bottom edge with the world
 * still visible above it (Sperrgut's handling mode).
 */

import { bayer } from '../../art/dither';
import { drawText, textWidth } from '../../art/font';
import { C, PALETTE_U32 } from '../../art/palette';
import { button, h } from '../dom';
import type { Modal } from '../ui';

export interface Buf {
  w: number;
  h: number;
  d: Uint8Array;
}

export function px(b: Buf, x: number, y: number, c: number): void {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= b.w || y >= b.h || c === 255) return;
  b.d[y * b.w + x] = c;
}

export function rect(b: Buf, x: number, y: number, w: number, hh: number, c: number): void {
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) px(b, x + i, y + j, c);
}

export function frame(b: Buf, x: number, y: number, w: number, hh: number, c: number): void {
  rect(b, x, y, w, 1, c);
  rect(b, x, y + hh - 1, w, 1, c);
  rect(b, x, y, 1, hh, c);
  rect(b, x + w - 1, y, 1, hh, c);
}

export function dither(b: Buf, x: number, y: number, w: number, hh: number, c1: number, c2: number, amount: number): void {
  for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) px(b, x + i, y + j, bayer(x + i, y + j) < amount ? c2 : c1);
}

export function bevel(b: Buf, x: number, y: number, w: number, hh: number, fill: number, hi: number, lo: number, edge: number): void {
  rect(b, x, y, w, hh, edge);
  rect(b, x + 1, y + 1, w - 2, hh - 2, fill);
  rect(b, x + 1, y + 1, w - 2, 1, hi);
  rect(b, x + 1, y + 1, 1, hh - 2, hi);
  rect(b, x + 1, y + hh - 2, w - 2, 1, lo);
  rect(b, x + w - 2, y + 1, 1, hh - 2, lo);
}

export function line(b: Buf, x0: number, y0: number, x1: number, y1: number, c: number, dash = 0): void {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) {
    if (dash && Math.floor(i / dash) % 2 === 1) continue;
    px(b, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
  }
}

export function text(b: Buf, s: string, x: number, y: number, c: number): void {
  drawText(b.d, b.w, b.h, s, Math.round(x), Math.round(y), c);
}

export function textC(b: Buf, s: string, cx: number, y: number, c: number): void {
  text(b, s, cx - Math.floor(textWidth(s) / 2), y, c);
}

/** Stamps a palette-indexed sprite (255 = transparent). */
export function stamp(b: Buf, pix: { w: number; h: number; d: Uint8Array } | Uint8Array, x: number, y: number, w?: number, hh?: number): void {
  const data = pix instanceof Uint8Array ? pix : pix.d;
  const sw = pix instanceof Uint8Array ? w! : pix.w;
  const sh = pix instanceof Uint8Array ? hh! : pix.h;
  for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) px(b, x + i, y + j, data[j * sw + i]);
}

export interface Hit {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  disabled?: boolean;
  pressed?: boolean;
  onClick: () => void;
}

export interface Action {
  id: string;
  label: string;
  key?: string;
  disabled?: boolean;
  primary?: boolean;
  /** Screen-reader label when the visible label is short. */
  aria?: string;
  /** 'board' puts the button in a grid under the board instead of the side column. */
  group?: 'board';
  onClick: () => void;
}

export interface HelpSpec {
  stage: () => number;
  text: (stage: number) => string;
  reveal: () => void;
}

export interface PanelSpec {
  id: string;
  tag: string;
  title: string;
  aria: string;
  w: number;
  h: number;
  rules: string[];
  draw: (b: Buf, t: number, focus: string | null) => void;
  hits: () => Hit[];
  readout: () => Array<string | [string, 'ok' | 'err']>;
  actions: () => Action[];
  help?: HelpSpec;
  onClose: () => void;
  reducedMotion: boolean;
  /** Redraw every frame (animations); otherwise only on changes and focus. */
  animated?: () => boolean;
  dock?: boolean;
  /** Called when focus moves to a hit (previews). */
  onFocus?: (id: string | null) => void;
}

export interface PixelPanel extends Modal {
  destroy: () => void;
  /** Re-reads hits, readout, actions and help after a state change. */
  update: () => void;
  focusHit: (id: string) => void;
}

export function pixelPanel(spec: PanelSpec): PixelPanel {
  const canvas = h('canvas', { width: spec.w, height: spec.h, 'aria-hidden': 'true' }) as HTMLCanvasElement;
  const g = canvas.getContext('2d')!;
  const img = g.createImageData(spec.w, spec.h);
  const u32 = new Uint32Array(img.data.buffer);
  const buf: Buf = { w: spec.w, h: spec.h, d: new Uint8Array(spec.w * spec.h) };
  const boardWrap = h('div', { class: 'board-wrap' }, canvas);
  const readout = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
  const helpBox = h('div', { class: 'hint-box', 'aria-live': 'polite' });
  const actionRow = h('div', { class: 'button-row' });
  const boardActions = h('div', { class: 'board-actions' });
  const helpBtn = spec.help ? button('', () => revealHelp(), { key: 'H' }) : null;
  const closeBtn = button('Schließen', () => spec.onClose(), { key: 'Esc' });
  const hitEls = new Map<string, HTMLButtonElement>();
  let hits: Hit[] = [];
  let focus: string | null = null;
  let css = 1;

  // Focus-and-confirm pad: shown when the board is too small for 44 px touch targets
  // (they would overlap). Arrows move the highlighted spot, „Wählen“ presses it.
  const pad = h('div', { class: 'cursor-pad', role: 'group', 'aria-label': 'Auswahl auf dem Brett bewegen' });
  const padMove = (key: string) => {
    const cur = focus && hits.find((x) => x.id === focus) ? focus : hits[0]?.id;
    if (!cur) return;
    if (!focus) {
      hitEls.get(cur)?.focus({ preventScroll: true });
      return;
    }
    moveFocus(new KeyboardEvent('keydown', { key }), cur);
  };
  for (const [label, key, aria] of [
    ['◀', 'ArrowLeft', 'Auswahl nach links'],
    ['▲', 'ArrowUp', 'Auswahl nach oben'],
    ['▼', 'ArrowDown', 'Auswahl nach unten'],
    ['▶', 'ArrowRight', 'Auswahl nach rechts'],
  ] as const) {
    const b = h('button', { class: 'btn pad-btn', type: 'button', 'aria-label': aria, text: label }) as HTMLButtonElement;
    // Keep the board button focused while the pad is used.
    b.addEventListener('pointerdown', (e) => e.preventDefault());
    b.addEventListener('click', () => padMove(key));
    pad.append(b);
  }
  const pick = h('button', { class: 'btn pad-btn pick', type: 'button', text: 'Wählen' }) as HTMLButtonElement;
  pick.addEventListener('pointerdown', (e) => e.preventDefault());
  pick.addEventListener('click', () => {
    const cur = hits.find((x) => x.id === focus);
    if (cur && !cur.disabled) cur.onClick();
    else if (!focus && hits[0]) hitEls.get(hits[0].id)?.focus({ preventScroll: true });
  });
  pad.append(pick);
  pad.style.display = 'none';

  const side = h(
    'div',
    { class: 'side' },
    h('div', { class: 'label-row' }, h('span', { class: 'accent', text: spec.tag }), h('span', { text: spec.title })),
    pad,
    readout,
    h('div', { class: 'rules' }, h('b', { text: 'ZIEL' }), ...spec.rules.map((r) => h('div', { text: r }))),
    helpBox,
    actionRow,
  );
  const root = h('div', { class: `puzzle k1${spec.dock ? ' dock' : ''}`, role: 'dialog', 'aria-label': spec.aria }, h('div', { class: 'board-col' }, boardWrap, boardActions), side);
  const overlay = h('div', { class: `overlay${spec.dock ? ' dock' : ''}`, id: `k1-${spec.id}` }, root);

  function layout(): void {
    const dpr = window.devicePixelRatio || 1;
    const narrow = window.innerWidth < 760 || window.innerHeight > window.innerWidth;
    root.classList.toggle('stack', narrow && !spec.dock);
    let maxW: number;
    let maxH: number;
    if (spec.dock) {
      maxW = narrow ? window.innerWidth - 24 : Math.min(window.innerWidth * 0.5, 520);
      maxH = window.innerHeight * (narrow ? 0.3 : 0.42);
    } else {
      // Beside the board the side column keeps room for its text (the panel is at most 900 px).
      maxW = narrow ? Math.min(window.innerWidth - 32, 640) : Math.min(window.innerWidth * 0.6, 560);
      maxH = narrow ? window.innerHeight * 0.5 : window.innerHeight - 60;
    }
    const k = Math.max(1, Math.floor(Math.min((maxW * dpr) / spec.w, (maxH * dpr) / spec.h)));
    css = k / dpr;
    canvas.style.width = `${spec.w * css}px`;
    canvas.style.height = `${spec.h * css}px`;
    placeHits();
  }

  /** Target rectangles in CSS px: tiny ones grow to 44 px around their centre. */
  function grown(hit: Hit): { x: number; y: number; w: number; h: number } {
    if (hit.w * css >= 44 && hit.h * css >= 44) return { x: hit.x * css, y: hit.y * css, w: hit.w * css, h: hit.h * css };
    const w = Math.max(hit.w * css, 44);
    const hh = Math.max(hit.h * css, 44);
    return { x: (hit.x + hit.w / 2) * css - w / 2, y: (hit.y + hit.h / 2) * css - hh / 2, w, h: hh };
  }

  function placeHits(): void {
    const rects = hits.map(grown);
    // If grown targets would cover each other, keep the exact areas and offer the pad.
    let overlap = false;
    for (let i = 0; i < rects.length && !overlap; i++)
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i];
        const b = rects[j];
        if (a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5) {
          overlap = true;
          break;
        }
      }
    const touch = window.matchMedia?.('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
    pad.style.display = overlap && touch ? '' : 'none';
    root.classList.toggle('has-pad', overlap);
    hits.forEach((hit, i) => {
      const el = hitEls.get(hit.id);
      if (!el) return;
      const r = overlap ? { x: hit.x * css, y: hit.y * css, w: hit.w * css, h: hit.h * css } : rects[i];
      el.style.left = `${r.x}px`;
      el.style.top = `${r.y}px`;
      el.style.width = `${r.w}px`;
      el.style.height = `${r.h}px`;
    });
  }

  function syncHits(): void {
    hits = spec.hits();
    const ids = new Set(hits.map((x) => x.id));
    for (const [id, el] of hitEls) {
      if (!ids.has(id)) {
        if (document.activeElement === el) focus = null;
        el.remove();
        hitEls.delete(id);
      }
    }
    for (const hit of hits) {
      let el = hitEls.get(hit.id);
      if (!el) {
        el = h('button', { class: 'tile-btn', type: 'button', 'data-hit': hit.id }) as HTMLButtonElement;
        const id = hit.id;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          const cur = hits.find((x) => x.id === id);
          if (cur && !cur.disabled) cur.onClick();
        });
        el.addEventListener('focus', () => {
          focus = id;
          spec.onFocus?.(id);
          draw();
        });
        el.addEventListener('mouseenter', () => spec.onFocus?.(id));
        el.addEventListener('mouseleave', () => {
          if (focus !== id) spec.onFocus?.(focus);
        });
        el.addEventListener('blur', () => {
          if (focus === id) {
            focus = null;
            spec.onFocus?.(null);
          }
          draw();
        });
        el.addEventListener('keydown', (e) => moveFocus(e, id));
        hitEls.set(hit.id, el);
        boardWrap.append(el);
      }
      el.setAttribute('aria-label', hit.label);
      el.setAttribute('aria-disabled', String(!!hit.disabled));
      if (hit.pressed !== undefined) el.setAttribute('aria-pressed', String(hit.pressed));
      else el.removeAttribute('aria-pressed');
    }
    placeHits();
  }

  function moveFocus(e: KeyboardEvent, id: string): void {
    const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!dir) return;
    e.preventDefault();
    const cur = hits.find((x) => x.id === id);
    if (!cur) return;
    const cx = cur.x + cur.w / 2;
    const cy = cur.y + cur.h / 2;
    let best: Hit | null = null;
    let bestScore = Infinity;
    for (const o of hits) {
      if (o.id === id) continue;
      const dx = o.x + o.w / 2 - cx;
      const dy = o.y + o.h / 2 - cy;
      const along = dx * dir[0] + dy * dir[1];
      if (along <= 0.5) continue;
      const across = Math.abs(dx * dir[1] - dy * dir[0]);
      const score = along + across * 2.2;
      if (score < bestScore) {
        bestScore = score;
        best = o;
      }
    }
    if (best) hitEls.get(best.id)?.focus();
  }

  function renderSide(): void {
    readout.innerHTML = '';
    for (const r of spec.readout()) {
      if (typeof r === 'string') readout.append(h('div', { text: r }));
      else readout.append(h('div', { class: r[1], text: r[0] }));
    }
    // Buttons are rebuilt on every change: keep keyboard focus on the same action.
    const active = document.activeElement as HTMLElement | null;
    const keep = active && root.contains(active) && active.id.startsWith('k1-act-') ? active.id : null;
    actionRow.innerHTML = '';
    boardActions.innerHTML = '';
    const built: HTMLButtonElement[] = [];
    for (const a of spec.actions()) {
      const b = button(a.label, () => {
        if (!a.disabled) a.onClick();
      }, { key: a.key, cls: a.primary ? 'primary' : undefined, id: `k1-act-${a.id}`, aria: a.aria });
      b.disabled = !!a.disabled;
      (a.group === 'board' ? boardActions : actionRow).append(b);
      built.push(b);
    }
    if (helpBtn) actionRow.append(helpBtn);
    actionRow.append(closeBtn);
    if (keep) {
      const i = built.findIndex((b) => b.id === keep);
      const target = i < 0 ? null : (built.slice(i).find((b) => !b.disabled) ?? built.slice(0, i).reverse().find((b) => !b.disabled) ?? null);
      (target ?? closeBtn).focus({ preventScroll: true });
    }
    renderHelp();
  }

  function renderHelp(): void {
    if (!spec.help || !helpBtn) {
      helpBox.style.display = 'none';
      return;
    }
    const n = spec.help.stage();
    helpBox.innerHTML = '';
    helpBox.style.display = n === 0 ? 'none' : '';
    for (let k = 1; k <= n; k++) helpBox.append(h('div', {}, h('span', { class: 'stage', text: `HILFE ${k}` }), spec.help.text(k)));
    helpBtn.querySelector('span')!.textContent = n >= 3 ? 'Hilfe 3/3' : `Hilfe holen ${n + 1}/3`;
    helpBtn.disabled = n >= 3;
  }

  function revealHelp(): void {
    if (!spec.help || spec.help.stage() >= 3) return;
    spec.help.reveal();
    renderHelp();
  }

  let t = 0;
  function draw(): void {
    buf.d.fill(C.VOID);
    spec.draw(buf, t, focus);
    for (let i = 0; i < buf.d.length; i++) u32[i] = PALETTE_U32[buf.d[i]];
    g.putImageData(img, 0, 0);
  }

  overlay.addEventListener('keydown', (e) => {
    if (e.code === 'KeyH' && !(e.target instanceof HTMLInputElement)) revealHelp();
  });

  let raf = 0;
  let last = performance.now();
  const loop = (now: number) => {
    const dt = now - last;
    last = now;
    t += dt;
    if (spec.animated?.()) draw();
    raf = requestAnimationFrame(loop);
  };

  syncHits();
  renderSide();
  layout();
  draw();
  raf = requestAnimationFrame(loop);
  window.addEventListener('resize', layout);
  const firstHit = hitEls.values().next().value as HTMLButtonElement | undefined;
  if (firstHit) firstHit.dataset.autofocus = '';

  return {
    el: overlay,
    closable: true,
    destroy: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', layout);
    },
    update: () => {
      syncHits();
      renderSide();
      draw();
    },
    focusHit: (id: string) => hitEls.get(id)?.focus(),
  };
}
