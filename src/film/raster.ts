/**
 * Pixel canvas for the films: palette indices only, gradients by Bayer dithering – the
 * same rules as the baked rooms, but drawn flat from the side (panoramas, cross-sections).
 * Layers are painted once into canvases; the shots only move and combine them.
 */

import { fbm, hash2 } from '../core/rng';
import { bayer, quantize } from '../art/dither';
import { GLYPH_H, GLYPH_W, ADVANCE, glyphBits } from '../art/font';
import { PALETTE_HEX, PALETTE_U32 } from '../art/palette';

export const CLEAR = 255;

export type Ramp = ReadonlyArray<number>;

export class Pix {
  readonly d: Uint8Array;

  constructor(
    readonly w: number,
    readonly h: number,
    fill: number = CLEAR,
  ) {
    this.d = new Uint8Array(w * h).fill(fill);
  }

  set(x: number, y: number, c: number): void {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.d[y * this.w + x] = c;
  }

  get(x: number, y: number): number {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return CLEAR;
    return this.d[y * this.w + x];
  }

  rect(x: number, y: number, w: number, h: number, c: number): this {
    const x0 = Math.max(0, Math.round(x));
    const y0 = Math.max(0, Math.round(y));
    const x1 = Math.min(this.w, Math.round(x + w));
    const y1 = Math.min(this.h, Math.round(y + h));
    for (let j = y0; j < y1; j++) this.d.fill(c, j * this.w + x0, Math.max(j * this.w + x0, j * this.w + x1));
    return this;
  }

  /** A box with a light top/left edge and a dark bottom/right edge. */
  block(x: number, y: number, w: number, h: number, c: number, hi: number, lo: number): this {
    this.rect(x, y, w, h, c);
    this.rect(x, y, w, 1, hi).rect(x, y, 1, h, hi);
    return this.rect(x, y + h - 1, w, 1, lo).rect(x + w - 1, y, 1, h, lo);
  }

  line(x0: number, y0: number, x1: number, y1: number, c: number): this {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) this.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
    return this;
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, c: number): this {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.set(x, y, c);
      }
    return this;
  }

  /** Paints every pixel for which `f` returns a palette index (CLEAR / undefined: untouched). */
  each(x0: number, y0: number, w: number, h: number, f: (x: number, y: number) => number | undefined): this {
    const ax = Math.max(0, Math.round(x0));
    const ay = Math.max(0, Math.round(y0));
    const bx = Math.min(this.w, Math.round(x0 + w));
    const by = Math.min(this.h, Math.round(y0 + h));
    for (let y = ay; y < by; y++)
      for (let x = ax; x < bx; x++) {
        const c = f(x, y);
        if (c !== undefined && c !== CLEAR) this.d[y * this.w + x] = c;
      }
    return this;
  }

  /** Vertical dithered gradient: value from v0 (top) to v1 (bottom) on a ramp. */
  grad(x: number, y: number, w: number, h: number, ramp: Ramp, v0: number, v1: number, curve = 1): this {
    return this.each(x, y, w, h, (px, py) => quantize(v0 + (v1 - v0) * Math.pow((py - y) / Math.max(1, h - 1), curve), ramp, px, py));
  }

  /**
   * Dithered light: pixels within reach are replaced by the ramp colour with a density that
   * falls off to the edge. `core` is the value at the centre, `min` what counts as lit.
   */
  glow(cx: number, cy: number, rx: number, ry: number, ramp: Ramp, core = 0.7, only?: (c: number) => boolean): this {
    return this.each(cx - rx, cy - ry, rx * 2, ry * 2, (x, y) => {
      const d = Math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry);
      if (d >= 1) return undefined;
      const a = (1 - d) * (1 - d);
      if (a * 1.5 < bayer(x, y)) return undefined;
      if (only && !only(this.get(x, y))) return undefined;
      return quantize(core * a, ramp, x + 3, y + 5);
    });
  }

  /** Text in the 3×5 sign font; `s` scales it to blocks. */
  text(str: string, x: number, y: number, c: number, s = 1): this {
    for (let i = 0; i < str.length; i++) {
      const g = glyphBits(str[i]);
      for (let gy = 0; gy < GLYPH_H; gy++)
        for (let gx = 0; gx < GLYPH_W; gx++) if (g[gy * GLYPH_W + gx]) this.rect(x + (i * ADVANCE + gx) * s, y + gy * s, s, s, c);
    }
    return this;
  }

  canvas(): HTMLCanvasElement {
    const cv = document.createElement('canvas');
    cv.width = this.w;
    cv.height = this.h;
    const ctx = cv.getContext('2d')!;
    const img = ctx.createImageData(this.w, this.h);
    const u = new Uint32Array(img.data.buffer);
    for (let i = 0; i < this.d.length; i++) u[i] = this.d[i] === CLEAR ? 0 : PALETTE_U32[this.d[i]];
    ctx.putImageData(img, 0, 0);
    return cv;
  }
}

export const hex = (c: number): string => PALETTE_HEX[c];

/** Paints a layer once and returns its canvas. */
export function layer(w: number, h: number, paint: (p: Pix) => void, fill: number = CLEAR): HTMLCanvasElement {
  const p = new Pix(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), fill);
  paint(p);
  return p.canvas();
}

/** Rolling height profile (hills, tree lines): 0…1, smooth and repeatable. */
export function ridge(x: number, scale: number, seed: number, oct = 3): number {
  return fbm(x * scale, seed * 7.31, seed, oct);
}

export { fbm, hash2, bayer, quantize };

// ---------------------------------------------------------------------------
// Dissolves
// ---------------------------------------------------------------------------

const masks = new Map<string, CanvasPattern>();

/** Covers a rect with a palette colour at a dithered density (0…1). */
export function veilRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: number, amount: number): void {
  const lv = Math.max(0, Math.min(64, Math.round(amount * 64)));
  if (lv === 0) return;
  if (lv === 64) {
    ctx.fillStyle = hex(c);
    ctx.fillRect(x, y, w, h);
    return;
  }
  const key = `${c}:${lv}`;
  let p = masks.get(key);
  if (!p) {
    const t = new Pix(8, 8);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if (bayer(i, j) < lv / 64) t.set(i, j, c);
    p = ctx.createPattern(t.canvas(), 'repeat')!;
    masks.set(key, p);
  }
  ctx.fillStyle = p;
  ctx.fillRect(x, y, w, h);
}
