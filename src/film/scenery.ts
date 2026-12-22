/** Shared scenery for the film shots: night sky, hills, trees, rain, lamps, concrete. */

import { RAMP, C } from '../art/palette';
import { bayer, fbm, hash2, hex, layer, Pix, quantize, ridge, type Ramp } from './raster';

export type G = CanvasRenderingContext2D;

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

export function sky(p: Pix, hz: number, seed: number, o: { stars?: number; cloud?: number; low?: number; high?: number } = {}): void {
  const { stars = 0.0035, cloud = 0.5, low = 0.44, high = 0.1 } = o;
  p.each(0, 0, p.w, hz, (x, y) => {
    const v = y / hz;
    const c = Math.max(0, fbm(x * 0.013 + seed, y * 0.042, seed, 4) - 0.47) * cloud;
    const l = high + v * v * (low - high) + c;
    if (c < 0.02 && v < 0.75 && hash2(x, y, seed) < stars) return hash2(y, x, seed) < 0.25 ? C.S10 : hash2(y, x, seed) < 0.6 ? C.S8 : C.S6;
    return quantize(l, RAMP.steelDark, x, y);
  });
}

/** Moon with a soft dithered halo. */
export function moon(p: Pix, x: number, y: number, r: number): void {
  p.glow(x, y, r * 6, r * 6, RAMP.steelDark, 0.85);
  p.ellipse(x, y, r, r, C.S10);
  p.ellipse(x - 1, y - 1, r - 1, r - 1, C.WHITE);
  p.each(x - r, y - r, r * 2, r * 2, (px, py) => {
    const d = Math.hypot(px + 0.5 - x, py + 0.5 - y);
    if (d > r - 0.5) return undefined;
    return fbm(px * 0.35, py * 0.35, 9, 2) > 0.56 ? C.S10 : undefined;
  });
}

/** Rolling hills: fills from the ridge down to the bottom of the layer. */
export function hills(p: Pix, base: number, amp: number, scale: number, seed: number, v: number, o: { rim?: number; ramp?: Ramp; dx?: number } = {}): (x: number) => number {
  const { rim = 0, ramp = RAMP.steelDark, dx = 0 } = o;
  const top = (x: number) => Math.round(base - ridge(x + dx, scale, seed) * amp);
  for (let x = 0; x < p.w; x++) {
    const t = top(x);
    for (let y = Math.max(0, t); y < p.h; y++) p.set(x, y, quantize(v + (y === t ? rim : 0) - Math.min(0.12, (y - t) * 0.0022), ramp, x + dx, y));
  }
  return top;
}

/** A dark conifer standing on (x, y). */
export function fir(p: Pix, x: number, y: number, h: number, c: number, seed: number): void {
  const w = h * 0.42;
  for (let j = 0; j < h; j++) {
    const k = j / h;
    const tier = 0.72 + 0.28 * ((k * 5) % 1);
    const hw = Math.max(0.5, w * 0.5 * k * tier) + (hash2(j, seed, 3) - 0.5);
    p.rect(x - hw, y - h + j, hw * 2, 1, c);
  }
  p.rect(x, y - 1, 1, 2, c);
}

/** A leafless round tree. */
export function tree(p: Pix, x: number, y: number, h: number, c: number, seed: number): void {
  const branch = (bx: number, by: number, a: number, l: number, d: number): void => {
    const ex = bx + Math.cos(a) * l;
    const ey = by - Math.sin(a) * l;
    p.line(bx, by, ex, ey, c);
    if (d > 2) p.line(bx + 1, by, ex + 1, ey, c);
    if (d <= 0) return;
    const n = d > 2 ? 3 : 2;
    for (let i = 0; i < n; i++) branch(ex, ey, a + (i - (n - 1) / 2) * 0.62 + (hash2(d * 7 + i, seed, 5) - 0.5) * 0.5, l * (0.62 + hash2(i, seed + d, 8) * 0.16), d - 1);
  };
  branch(x, y, Math.PI / 2, h * 0.34, 4);
}

/** Falling rain, drawn live. `slant` in pixels per pixel of fall. */
export function rain(g: G, W: number, y0: number, y1: number, t: number, n: number, o: { slant?: number; c?: number; speed?: number; len?: number } = {}): void {
  const { slant = -0.22, c = C.S6, speed = 190, len = 4 } = o;
  const H = y1 - y0;
  g.fillStyle = hex(c);
  for (let i = 0; i < n; i++) {
    const v = speed * (0.75 + hash2(i, 2, 77) * 0.5);
    const y = (hash2(i, 1, 77) * H + t * v) % H;
    const x = (((hash2(i, 0, 77) * W + y * slant + i * 13.7) % W) + W) % W;
    g.fillRect(Math.round(x), Math.round(y0 + y), 1, Math.min(len - 1, y1 - y0 - y));
    g.fillRect(Math.round(x - slant * len), Math.round(y0 + y - len + 1), 1, len - 1);
  }
}

/** Little splashes where rain meets a line or a floor. */
export function splashes(g: G, x0: number, x1: number, y0: number, y1: number, t: number, n: number, c = C.S7): void {
  g.fillStyle = hex(c);
  for (let i = 0; i < n; i++) {
    const k = t * 3 + hash2(i, 5, 12) * 10;
    const f = k % 1;
    const j = Math.floor(k);
    const x = Math.round(lerp(x0, x1, hash2(i, j, 13)));
    const y = Math.round(lerp(y0, y1, hash2(j, i, 14)));
    if (f < 0.25) g.fillRect(x, y, 1, 1);
    else if (f < 0.55) {
      g.fillRect(x - 1, y - 1, 1, 1);
      g.fillRect(x + 1, y - 1, 1, 1);
    }
  }
}

/** Concrete wall in the facility's look: shuttering joints, stains, streaks. */
export function wall(p: Pix, x: number, y: number, w: number, h: number, base: number, seed: number, o: { pw?: number; ph?: number; ramp?: Ramp; light?: (x: number, y: number) => number } = {}): void {
  const { pw = 40, ph = 28, ramp = RAMP.steel, light } = o;
  p.each(x, y, w, h, (px, py) => {
    const u = px - x;
    const v = py - y;
    let l = base + (fbm(px * 0.05, py * 0.06, seed, 3) - 0.5) * 0.2 + (hash2(px, py, seed) - 0.5) * 0.03;
    const streak = fbm(px * 0.22, py * 0.012, seed + 4, 2);
    if (streak > 0.62) l -= (streak - 0.62) * 0.5;
    const ju = ((u % pw) + pw) % pw;
    const jv = ((v % ph) + ph) % ph;
    if (ju < 1 || jv < 1) l -= 0.1;
    else if (ju < 2 || jv < 2) l += 0.035;
    if ((ju === 5 || ju === pw - 5) && (jv === 6 || jv === ph - 6)) l -= 0.12;
    if (light) l *= light(px, py);
    return quantize(l, ramp, px, py);
  });
}

/** Caged wall lamp: body, bulb. Returns the bulb's centre. */
export function wallLamp(p: Pix, x: number, y: number, on: boolean): { x: number; y: number } {
  p.rect(x - 3, y - 5, 7, 3, C.S5).rect(x - 3, y - 5, 7, 1, C.S7);
  p.rect(x - 2, y - 2, 5, 5, on ? C.AMBER : C.S3);
  if (on) p.rect(x - 1, y - 1, 3, 3, C.PEACH);
  p.rect(x - 2, y + 3, 1, 1, C.S5).rect(x + 2, y + 3, 1, 1, C.S5);
  p.rect(x - 1, y + 3, 3, 1, C.S6);
  return { x, y };
}

export function hazard(p: Pix, x: number, y: number, w: number, h: number, light = 1): void {
  p.each(x, y, w, h, (px, py) => {
    const on = (((px + py) % 10) + 10) % 10 < 5;
    return on ? (light > 0.8 ? C.AMBER : light > 0.45 ? C.OCHRE : C.BR3) : light > 0.45 ? C.S2 : C.S1;
  });
}

/** Ragged grass tufts along a line. */
export function grass(p: Pix, x0: number, x1: number, y: (x: number) => number, c: number, seed: number, h = 4, density = 0.5): void {
  for (let x = Math.floor(x0); x < x1; x++) {
    if (hash2(x, 3, seed) > density) continue;
    const n = 1 + Math.floor(hash2(x, 4, seed) * h);
    const lean = hash2(x, 5, seed) < 0.5 ? -1 : 1;
    for (let j = 0; j < n; j++) p.set(x + (j > n * 0.6 ? lean : 0), y(x) - j, c);
  }
}

/** Light cone below a lamp (dithered); only touches pixels already painted. */
export function cone(p: Pix, x: number, y: number, h: number, spread: number, ramp: Ramp, core: number): void {
  p.each(x - spread, y, spread * 2, h, (px, py) => {
    const v = (py - y) / h;
    const hw = 2 + spread * v;
    const d = Math.abs(px + 0.5 - x) / hw;
    if (d >= 1) return undefined;
    const a = (1 - d * d) * (1 - v) * core;
    return a > bayer(px, py) ? quantize(a * 0.75, ramp, px + 3, py + 5) : undefined;
  });
}

const beams = new Map<string, HTMLCanvasElement>();

/** Horizontal light beam as a sprite (headlights, torches), pointing right. */
export function beam(len: number, spread: number, ramp: Ramp, core: number): HTMLCanvasElement {
  const key = `${len}:${spread}:${core}:${ramp[ramp.length - 1]}`;
  let c = beams.get(key);
  if (!c) {
    c = layer(len, spread * 2, (p) =>
      p.each(0, 0, len, spread * 2, (x, y) => {
        const v = x / len;
        const hw = 3 + (spread - 3) * v;
        const d = Math.abs(y + 0.5 - spread) / hw;
        if (d >= 1) return undefined;
        const a = (1 - d) * (1 - v) * core;
        return a > bayer(x, y) ? quantize(0.25 + a * 0.6, ramp, x + 3, y + 5) : undefined;
      }),
    );
    beams.set(key, c);
  }
  return c;
}

/** Fills with a palette colour. */
export function fill(g: G, c: number, x: number, y: number, w: number, h: number): void {
  g.fillStyle = hex(c);
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/** Lettering drawn the wrong way round (seen from behind, or for mirrored layers). */
export function mirrored(p: Pix, text: string, x: number, y: number, c: number, s = 1): void {
  const w = text.length * 4 * s;
  const q = new Pix(w, 6 * s);
  q.text(text, 0, 0, c, s);
  for (let j = 0; j < q.h; j++) for (let i = 0; i < w; i++) if (q.get(i, j) !== 255) p.set(x + w - 1 - i, y + j, q.get(i, j));
}
