/**
 * Shared shell for the chapter-1 close-ups. A small pixel canvas (integer scaled,
 * crisp) is drawn by the puzzle; real <button> elements sit over every interactive
 * spot so each panel works with mouse, touch (≥ 44 CSS px targets), keyboard (arrow
 * keys move between spots, Enter / Space press) and screen readers. Every panel reads
 * in the same order: the goal in one sentence, what is going on right now (readout),
 * how it works in numbered steps, a pictured legend, then the actions and the
 * three-stage contextual help ("Hilfe holen" – never confused with the hint the
 * player sends in the story).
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

// ---------------------------------------------------------------- shared small icons

const CHECK = ['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....'];
const CROSS = ['##...##', '.##.##.', '..###..', '..###..', '.##.##.', '##...##'];
const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];

export function glyph(b: Buf, rows: string[], x: number, y: number, c: number): void {
  rows.forEach((row, j) => [...row].forEach((ch, i) => ch === '#' && px(b, x + i, y + j, c)));
}

/** 7 × 6 tick and cross: results are always told by shape as well as colour. */
export const check = (b: Buf, x: number, y: number, c: number = C.MINT): void => glyph(b, CHECK, x, y, c);
export const cross = (b: Buf, x: number, y: number, c: number = C.RED): void => glyph(b, CROSS, x, y, c);

/** 7 × 6 heart, filled or as an outline (Z0TTL-77's two ends of the desk). */
export function heart(b: Buf, x: number, y: number, c: number, filled: boolean): void {
  HEART.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch !== '#') return;
      const edge = j === 0 || i === 0 || i === 6 || HEART[j - 1]?.[i] !== '#' || row[i - 1] !== '#' || row[i + 1] !== '#' || HEART[j + 1]?.[i] !== '#';
      if (filled || edge) px(b, x + i, y + j, c);
    }),
  );
}

/** Small solid arrow head pointing up / down / left / right, tip at (x, y). */
export function arrowHead(b: Buf, x: number, y: number, dx: number, dy: number, c: number, size = 3): void {
  for (let k = 0; k < size; k++) for (let w = -k; w <= k; w++) px(b, x - dx * k + (dx ? 0 : w), y - dy * k + (dy ? 0 : w), c);
}

export interface Legend {
  /** Drawn into a small transparent canvas of `w` × `h` pixels (default 16 × 12). */
  icon: (b: Buf) => void;
  w?: number;
  h?: number;
  text: string;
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
  /** `at` is where on the board the finger or the mouse was; undefined when a key pressed it. */
  onClick: (at?: { x: number; y: number }) => void;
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
  /** A function when the title follows the round. */
  title: string | (() => string);
  aria: string;
  w: number;
  h: number;
  /** A second arrangement, low and wide, for a phone held sideways. `an` tells the board which of the two it draws from now on. */
  quer?: { w: number; h: number; an: (quer: boolean) => void };
  /** The aim in one sentence. */
  goal: () => string;
  /** How it works: at most a handful of short sentences, shown as numbered steps. */
  steps: () => string[];
  legend?: () => Legend[];
  draw: (b: Buf, t: number, focus: string | null) => void;
  hits: () => Hit[];
  readout: () => Array<string | [string, 'ok' | 'err']>;
  /** What has been said or found out, always in view right under the board. */
  notes?: () => Array<string | [string, 'ok' | 'err']>;
  /** A list to tick off, kept right under the readout: what has to be done, and what is done already. */
  book?: () => { title: string; lines: Array<{ text: string; done?: boolean }> };
  actions: () => Action[];
  help?: HelpSpec;
  onClose: () => void;
  reducedMotion: boolean;
  /** Redraw every frame (animations); otherwise only on changes and focus. */
  animated?: () => boolean;
  dock?: boolean;
  /** True during the short beat after the solving move: closing then would skip the scene. */
  finishing?: () => boolean;
  /** How the buttons under the board are laid out when there are many: 3 × n words, a row of letters or 2 × n sentences. */
  keys?: 'words' | 'letters' | 'saetze';
  /** Called when focus moves to a hit (previews). */
  onFocus?: (id: string | null) => void;
  /** Arrow keys steer something on the board instead of moving between spots. */
  onArrow?: (dir: 'up' | 'down' | 'left' | 'right') => void;
  /**
   * Letters or floor tiles side by side: no cursor pad on a phone, a wrong tap costs nothing there. The spots grow only
   * into free space, and on a phone held upright the board gets the whole width of the screen.
   */
  exact?: boolean;
  /** Something can be pulled over the board; `start` says whether there is anything at that point. */
  drag?: { start: (x: number, y: number) => boolean; move: (x: number, y: number) => void; end?: () => void };
}

export interface PixelPanel extends Modal {
  destroy: () => void;
  /** Re-reads hits, readout, actions and help after a state change. */
  update: () => void;
  focusHit: (id: string) => void;
  /** Repaints the board only (hover previews, animation steps). */
  redraw: () => void;
}

export function pixelPanel(spec: PanelSpec): PixelPanel {
  const canvas = h('canvas', { width: spec.w, height: spec.h, 'aria-hidden': 'true' }) as HTMLCanvasElement;
  const g = canvas.getContext('2d')!;
  let img = g.createImageData(spec.w, spec.h);
  let u32 = new Uint32Array(img.data.buffer);
  let buf: Buf = { w: spec.w, h: spec.h, d: new Uint8Array(spec.w * spec.h) };
  let quer = false;
  const boardWrap = h('div', { class: 'board-wrap' }, canvas);
  const readout = h('div', { class: 'readout', role: 'status', 'aria-live': 'polite' });
  const goalEl = h('div', { class: 'goal' });
  const stepsEl = h('ol', { class: 'steps' });
  const legendEl = h('div', { class: 'legend' });
  const helpBox = h('div', { class: 'hint-box', 'aria-live': 'polite' });
  const actionRow = h('div', { class: 'button-row' });
  const boardActions = h('div', { class: 'board-actions' });
  const notesEl = spec.notes ? h('div', { class: 'notes' }) : null;
  const bookEl = spec.book ? h('div', { class: 'book' }) : null;
  const helpBtn = spec.help ? button('', () => revealHelp(), spec.keys === 'letters' ? {} : { key: 'H' }) : null;
  const closeBtn = button('Schließen', () => !spec.finishing?.() && spec.onClose(), { key: 'Esc' });
  const hitEls = new Map<string, HTMLButtonElement>();
  let hits: Hit[] = [];
  let focus: string | null = null;
  let hover: string | null = null;
  /** True once keys (or the cursor pad) move the selection: only then is a cursor drawn. */
  let kbd = false;
  /** The spot the player points at: under the mouse or the finger, or selected with the keys. */
  const pointed = () => hover ?? (kbd ? focus : null);
  let told: string | null = null;
  function tell(): void {
    const p = pointed();
    if (p !== told) {
      told = p;
      spec.onFocus?.(p);
    }
    draw();
  }
  function setKbd(on: boolean): void {
    if (kbd === on) return;
    kbd = on;
    root.classList.toggle('kbd', on);
    if (on) hover = null;
    tell();
  }
  let css = 1;

  // Focus-and-confirm pad: shown when the board is too small for 44 px touch targets
  // (they would overlap). Arrows move the highlighted spot, „Wählen“ presses it.
  const pad = h('div', { class: 'cursor-pad', role: 'group', 'aria-label': 'Auswahl auf dem Brett bewegen' });
  const padMove = (key: string) => {
    // A board that steers with the arrow keys itself (a disc is turned, a fold is moved): the pad is those keys.
    if (spec.onArrow) return spec.onArrow(key.slice(5).toLowerCase() as 'up' | 'down' | 'left' | 'right');
    setKbd(true);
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
    const b = h('button', { class: 'btn pad-btn', type: 'button', 'aria-label': spec.onArrow ? aria.replace('Auswahl', 'Pfeiltaste') : aria, text: label }) as HTMLButtonElement;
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
  // Where the arrows act by themselves there is nothing left to confirm.
  if (!spec.onArrow) pad.append(pick);
  else pad.setAttribute('aria-label', 'Pfeiltasten für das Brett');
  pad.style.display = 'none';

  const titleOf = () => (typeof spec.title === 'function' ? spec.title() : spec.title);
  const titleEl = h('span', { text: titleOf() });
  const head = h('div', { class: 'head' }, h('div', { class: 'label-row' }, h('span', { class: 'accent', text: spec.tag }), titleEl), goalEl);
  const side = h('div', { class: 'side' }, pad, readout, bookEl, h('div', { class: 'rules' }, h('b', { text: 'SO GEHT’S' }), stepsEl, legendEl), helpBox, actionRow);
  const root = h('div', { class: `puzzle k1${spec.dock ? ' dock' : ''}${spec.exact ? ' dicht' : ''}${spec.keys ? ` has-${spec.keys}` : ''}`, role: 'dialog', 'aria-label': spec.aria }, head, h('div', { class: 'board-col' }, boardWrap, boardActions, notesEl), side);
  const overlay = h('div', { class: `overlay${spec.dock ? ' dock' : ''}`, id: `k1-${spec.id}` }, root);

  /** Turns the board into its other arrangement. The spots keep their names, only their places change. */
  function drehe(jetzt: boolean): void {
    quer = jetzt;
    spec.quer!.an(quer);
    const { w, h: hh } = quer ? spec.quer! : spec;
    canvas.width = w;
    canvas.height = hh;
    img = g.createImageData(w, hh);
    u32 = new Uint32Array(img.data.buffer);
    buf = { w, h: hh, d: new Uint8Array(w * hh) };
    hits = spec.hits();
    renderSide();
    draw();
  }

  function layout(): void {
    const dpr = window.devicePixelRatio || 1;
    const portrait = window.innerHeight > window.innerWidth;
    const low = !portrait && window.innerHeight <= 500;
    // Boards full of small spots on a phone held sideways: the text stays beside them for as long as there is any room for it.
    // A phone held sideways is low, not narrow: there the board stands beside its text at full size (stacked it was
    // drawn at half size). Only boards full of small spots still stack on the very small ones.
    const narrow = portrait || (low ? spec.exact === true && window.innerWidth < 700 : window.innerWidth < 760);
    if (spec.quer && low !== quer) drehe(low);
    root.classList.toggle('stack', narrow && !spec.dock);
    let maxW: number;
    let maxH: number;
    if (spec.dock) {
      maxW = narrow ? window.innerWidth - 48 : Math.min(window.innerWidth * 0.5, 620);
      maxH = window.innerHeight * (narrow ? 0.34 : window.innerHeight < 520 ? 0.66 : 0.46);
    } else {
      // Beside the board the side column keeps room for its text (the panel is at most 1040 px).
      maxW = narrow ? Math.min(window.innerWidth - (spec.exact ? 16 : 32), 640) : Math.min(window.innerWidth * (spec.exact && low ? 0.58 : 0.56), 620);
      if (spec.exact && low) maxH = window.innerHeight - (narrow ? 24 : 44);
      else maxH = narrow ? window.innerHeight * 0.58 : window.innerHeight - 60;
      // Low screens: sentences (and the verbs of the adventure) sit in a bar at the bottom edge, and the board fits above it.
      if (!narrow && (spec.keys === 'saetze' || spec.keys === 'words') && window.innerHeight <= 500) maxH -= spec.keys === 'words' ? 66 : spec.exact ? 54 : 58;
      // Low screens, buttons under the board („Kurbeln“, the arrows): the board leaves them their rows, so that the
      // last one is not cut off by the lower edge of the window.
      const unten = boardActions.childElementCount;
      if (!narrow && !spec.keys && low && unten) maxH = Math.min(maxH, window.innerHeight - 39 - (unten > 3 ? 62 : Math.ceil(unten / 2) * 52 + 2));
    }
    const k = Math.max(1, Math.floor(Math.min((maxW * dpr) / buf.w, (maxH * dpr) / buf.h)));
    css = k / dpr;
    canvas.style.width = `${buf.w * css}px`;
    canvas.style.height = `${buf.h * css}px`;
    placeHits();
  }

  /** Target rectangles in CSS px: tiny ones grow to 44 px around their centre. */
  function grown(hit: Hit): { x: number; y: number; w: number; h: number } {
    if (hit.w * css >= 44 && hit.h * css >= 44) return { x: hit.x * css, y: hit.y * css, w: hit.w * css, h: hit.h * css };
    const w = Math.max(hit.w * css, 44);
    const hh = Math.max(hit.h * css, 44);
    return { x: (hit.x + hit.w / 2) * css - w / 2, y: (hit.y + hit.h / 2) * css - hh / 2, w, h: hh };
  }

  /** The same for boards full of small spots: they grow as well, but only halfway into the gap to the next one. */
  function eingepasst(): Array<{ x: number; y: number; w: number; h: number }> {
    const kern = hits.map((q) => ({ x0: q.x * css, y0: q.y * css, x1: (q.x + q.w) * css, y1: (q.y + q.h) * css }));
    const out = hits.map(grown).map((q) => ({ x0: q.x, y0: q.y, x1: q.x + q.w, y1: q.y + q.h }));
    for (let i = 0; i < kern.length; i++)
      for (let j = i + 1; j < kern.length; j++) {
        const a = kern[i];
        const b = kern[j];
        const dx = Math.max(b.x0 - a.x1, a.x0 - b.x1);
        const dy = Math.max(b.y0 - a.y1, a.y0 - b.y1);
        if (Math.max(dx, dy) < 0) {
          // Two that lie on top of each other stay as they are drawn.
          out[i] = { ...a };
          out[j] = { ...b };
        } else if (dx >= dy) {
          const [l, r] = a.x0 < b.x0 ? [i, j] : [j, i];
          const mitte = (kern[l].x1 + kern[r].x0) / 2;
          out[l].x1 = Math.min(out[l].x1, mitte);
          out[r].x0 = Math.max(out[r].x0, mitte);
        } else {
          const [o, u] = a.y0 < b.y0 ? [i, j] : [j, i];
          const mitte = (kern[o].y1 + kern[u].y0) / 2;
          out[o].y1 = Math.min(out[o].y1, mitte);
          out[u].y0 = Math.max(out[u].y0, mitte);
        }
      }
    return out.map((q) => ({ x: q.x0, y: q.y0, w: q.x1 - q.x0, h: q.y1 - q.y0 }));
  }

  /** Where on the board (in its own dots) something was pointed at. */
  function spot(e: MouseEvent): { x: number; y: number } {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / css, y: (e.clientY - r.top) / css };
  }
  if (spec.drag) {
    const { start, move, end } = spec.drag;
    let on = false;
    boardWrap.addEventListener('pointerdown', (e) => {
      if (e.button || spec.finishing?.()) return;
      const p = spot(e);
      on = start(p.x, p.y);
      if (on) boardWrap.setPointerCapture(e.pointerId);
    });
    boardWrap.addEventListener('pointermove', (e) => {
      if (!on) return;
      const p = spot(e);
      move(p.x, p.y);
    });
    for (const n of ['pointerup', 'pointercancel'] as const)
      boardWrap.addEventListener(n, () => {
        if (on) end?.();
        on = false;
      });
    // Pulling something must not scroll the page; everywhere else a finger still may.
    boardWrap.addEventListener('touchmove', (e) => on && e.preventDefault(), { passive: false });
  }

  function placeHits(): void {
    const rects = spec.exact ? eingepasst() : hits.map(grown);
    // If grown targets would cover each other, keep the exact areas and offer the pad.
    let overlap = false;
    for (let i = 0; i < rects.length && !overlap && !spec.exact; i++)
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
        if (document.activeElement === el) {
          focus = null;
          // The spot is gone (next stage): keep the keyboard inside the panel.
          root.focus({ preventScroll: true });
        }
        if (hover === id) hover = null;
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
          if (cur && !cur.disabled) cur.onClick(e.detail ? spot(e) : undefined);
        });
        el.addEventListener('focus', () => {
          focus = id;
          tell();
        });
        // Pointer events, not mouse events: after a tap, phones pretend that the mouse is still on
        // the spot, and it would stay lit. This way it is lit for as long as the finger is down.
        el.addEventListener('pointerenter', () => {
          hover = id;
          tell();
        });
        el.addEventListener('pointerleave', () => {
          if (hover === id) hover = null;
          tell();
        });
        el.addEventListener('blur', () => {
          if (focus === id) focus = null;
          tell();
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
    if (spec.onArrow) return;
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

  /** Goal, steps and legend; rebuilt only when their text changes (they follow the puzzle's stage). */
  let guide = '';
  function renderGuide(): void {
    const goal = spec.goal();
    const steps = spec.steps();
    const legend = spec.legend?.() ?? [];
    const title = titleOf();
    // The little pictures of the legend are drawn first: they belong to the round as much as the words do
    // (the header and the pictures used to stay on the round before when only they changed).
    const bilder = legend.map((l) => {
      const lb: Buf = { w: l.w ?? 16, h: l.h ?? 12, d: new Uint8Array((l.w ?? 16) * (l.h ?? 12)).fill(255) };
      l.icon(lb);
      return lb;
    });
    const key = [title, goal, ...steps, ...legend.map((l, i) => `${l.text}#${bilder[i].d.join('')}`)].join('|');
    if (key === guide) return;
    guide = key;
    titleEl.textContent = title;
    goalEl.replaceChildren(h('b', { text: 'ZIEL' }), h('span', { text: goal }));
    stepsEl.replaceChildren(...steps.map((t) => h('li', { text: t })));
    legendEl.replaceChildren(
      ...legend.map((l, i) => {
        const lb = bilder[i];
        const cv = h('canvas', { width: lb.w, height: lb.h, 'aria-hidden': 'true' }) as HTMLCanvasElement;
        cv.style.width = `${lb.w * 2}px`;
        cv.style.height = `${lb.h * 2}px`;
        const lg = cv.getContext('2d')!;
        const li = lg.createImageData(lb.w, lb.h);
        const l32 = new Uint32Array(li.data.buffer);
        for (let i = 0; i < lb.d.length; i++) l32[i] = lb.d[i] === 255 ? 0 : PALETTE_U32[lb.d[i]];
        lg.putImageData(li, 0, 0);
        return h('div', { class: 'legend-item' }, cv, h('span', { text: l.text }));
      }),
    );
    legendEl.style.display = legend.length ? '' : 'none';
  }

  function renderSide(): void {
    renderGuide();
    const line = (r: string | [string, 'ok' | 'err']) => (typeof r === 'string' ? h('div', { text: r }) : h('div', { class: r[1], text: r[0] }));
    readout.replaceChildren(...spec.readout().map(line));
    notesEl?.replaceChildren(...spec.notes!().map(line));
    if (bookEl) {
      const book = spec.book!();
      bookEl.replaceChildren(h('b', { text: book.title }), h('ol', {}, ...book.lines.map((l) => h('li', { class: l.done ? 'done' : undefined, text: l.text }))));
    }
    // Buttons are rebuilt on every change: keep keyboard focus on the same one.
    const active = document.activeElement as HTMLElement | null;
    const keep = active && (actionRow.contains(active) || boardActions.contains(active)) ? active : null;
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
    boardActions.classList.toggle('many', !spec.keys && boardActions.children.length > 3);
    if (spec.keys) boardActions.classList.add(spec.keys);
    closeBtn.disabled = !!spec.finishing?.();
    if (helpBtn) actionRow.append(helpBtn);
    actionRow.append(closeBtn);
    if (keep) {
      const i = built.findIndex((b) => b.id === keep.id);
      const target = i < 0 ? keep : (built.slice(i).find((b) => !b.disabled) ?? built.slice(0, i).reverse().find((b) => !b.disabled));
      (target?.isConnected ? target : closeBtn).focus({ preventScroll: true });
      if (!root.contains(document.activeElement)) root.focus({ preventScroll: true });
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
    for (let k = 1; k <= n; k++) helpBox.append(h('div', {}, h('span', { class: 'stage', text: `HILFE ${k}` }), h('span', { class: 'rat', text: spec.help.text(k) })));
    helpBtn.querySelector('span')!.textContent = n >= 3 ? 'Hilfe 3/3' : `Hilfe holen ${n + 1}/3`;
    const had = document.activeElement === helpBtn;
    helpBtn.disabled = n >= 3;
    if (had && helpBtn.disabled) root.focus({ preventScroll: true });
  }

  function revealHelp(): void {
    if (!spec.help || spec.help.stage() >= 3 || spec.finishing?.()) return;
    spec.help.reveal();
    renderHelp();
    // On small screens the help box can sit below the fold.
    helpBox.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }

  let t = 0;
  function draw(): void {
    buf.d.fill(C.VOID);
    spec.draw(buf, t, pointed());
    for (let i = 0; i < buf.d.length; i++) u32[i] = PALETTE_U32[buf.d[i]];
    g.putImageData(img, 0, 0);
  }

  overlay.addEventListener('pointerdown', (e) => {
    if (!(e.target as HTMLElement).closest('.cursor-pad')) setKbd(false);
  });
  overlay.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (spec.onArrow && e.key.startsWith('Arrow')) {
      e.preventDefault();
      spec.onArrow(e.key.slice(5).toLowerCase() as 'up' | 'down' | 'left' | 'right');
      return;
    }
    if (e.key === 'Tab' || e.key.startsWith('Arrow')) {
      const was = document.activeElement;
      setKbd(true);
      // Arrow keys work right away, without tabbing to the board first.
      if (e.key !== 'Tab' && (was === root || was === document.body) && hits[0]) {
        e.preventDefault();
        hitEls.get(hits[0].id)?.focus({ preventScroll: true });
      }
    }
    // One stage for one press (a held key used to fetch all three), and not where letters are typed: there H
    // lies between two of them, and the button on the screen is safer.
    if (e.code === 'KeyH' && !e.repeat && spec.keys !== 'letters') revealHelp();
    // A board that takes letters keeps all of them: P must not pause it in the middle of a word.
    if (spec.keys === 'letters' && /^Key[A-Z]$/.test(e.code) && !e.ctrlKey && !e.metaKey && !e.altKey) e.preventDefault();
    // Letter keys printed on the actions (Enter and Space belong to the focused button).
    const a = spec.actions().find((x) => x.key?.length === 1 && (/\d/.test(x.key) ? e.key === x.key : e.code === `Key${x.key}`));
    if (a && !a.disabled && !e.repeat) a.onClick();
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
  // The panel itself takes the focus: Enter must not press a spot nobody has chosen yet.
  root.tabIndex = -1;
  root.dataset.autofocus = '';

  return {
    el: overlay,
    // Esc goes the same way as the button with „Esc“ printed on it: through the board's own closing
    // (which saves what is on it, stops its timers and then takes the window away itself).
    closable: () => {
      if (!spec.finishing?.()) spec.onClose();
      return false;
    },
    destroy: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', layout);
    },
    update: () => {
      syncHits();
      renderSide();
      draw();
    },
    focusHit: (id: string) => {
      setKbd(true);
      hitEls.get(id)?.focus({ preventScroll: true });
    },
    redraw: () => draw(),
  };
}
