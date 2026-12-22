/** Small raster helpers shared by the generated actors of Kapitel 2. */

export const T = 255;

export interface Img {
  w: number;
  h: number;
  p: Uint8Array;
}

export const img = (w: number, h: number): Img => ({ w, h, p: new Uint8Array(w * h).fill(T) });

export function put(a: Img, x: number, y: number, c: number): void {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= a.w || y >= a.h) return;
  a.p[y * a.w + x] = c;
}

export const get = (a: Img, x: number, y: number): number => (x < 0 || y < 0 || x >= a.w || y >= a.h ? T : a.p[y * a.w + x]);

/** Adds a 4-neighbour outline around everything drawn so far. */
export function outline(a: Img, col = 1): Img {
  const o = new Uint8Array(a.p);
  for (let y = 0; y < a.h; y++)
    for (let x = 0; x < a.w; x++) {
      if (a.p[y * a.w + x] !== T) continue;
      if (get(a, x - 1, y) !== T || get(a, x + 1, y) !== T || get(a, x, y - 1) !== T || get(a, x, y + 1) !== T) o[y * a.w + x] = col;
    }
  a.p = o;
  return a;
}

export function over(dst: Img, src: Img, dx = 0, dy = 0): void {
  for (let y = 0; y < src.h; y++)
    for (let x = 0; x < src.w; x++) {
      const c = src.p[y * src.w + x];
      if (c !== T) put(dst, x + dx, y + dy, c);
    }
}

/** Stamps an ASCII picture; `map` turns characters into palette indices (missing = skip). */
export function stamp(a: Img, rows: string[], x0: number, y0: number, map: Record<string, number>, mirror = false): void {
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      const c = map[mirror ? r[r.length - 1 - x] : r[x]];
      if (c !== undefined) put(a, x0 + x, y0 + y, c);
    }
  });
}

export function mirrorX(a: Img): Img {
  const o = img(a.w, a.h);
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) o.p[y * a.w + a.w - 1 - x] = a.p[y * a.w + x];
  return o;
}

/** Fills every pixel for which `f` returns a colour (T = leave alone). */
export function each(a: Img, f: (x: number, y: number) => number): void {
  for (let y = 0; y < a.h; y++)
    for (let x = 0; x < a.w; x++) {
      const c = f(x + 0.5, y + 0.5);
      if (c !== T) a.p[y * a.w + x] = c;
    }
}

export function hash(x: number, y: number, s = 0): number {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
