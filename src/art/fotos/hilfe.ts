/** What more than one of the photos needs: crates, a microphone, a sign, and the man who is in all of them. */

import { hash2, type Pix } from '../../film/raster';
import { FEET, nurKopf, still, type Pose } from '../actors/pruefer';
import { C, PALETTE_U32 } from '../palette';

/** Every photo has this many dots. */
export const FW = 192;
export const FH = 128;
export type G = CanvasRenderingContext2D;

export function cv(px: Uint8Array, w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!; const im = g.createImageData(w, h); const u = new Uint32Array(im.data.buffer);
  for (let k = 0; k < px.length; k++) u[k] = px[k] === 255 ? 0 : PALETTE_U32[px[k]];
  g.putImageData(im, 0, 0); return c;
}
/** The inspector with his feet on (x, y). */
export function pruefer(g: G, p: Partial<Pose>, x: number, y: number, word?: string, mirrored = false): void {
  const f = still(p, word, mirrored);
  g.drawImage(cv(f.p, f.w, f.h), Math.round(x) - FEET.x, Math.round(y) - FEET.y);
}
/** Only his head, pretending to be something else. */
export function kopf(g: G, word: string, x: number, y: number, r = 13.4, tilt = 0): void {
  g.drawImage(cv(nurKopf(word, r, tilt).p, 41, 41), Math.round(x) - 20, Math.round(y) - 20);
}
export function kiste(p: Pix, x: number, y: number, w: number, h: number, seed = 1, c: readonly number[] = [C.BR1, C.BR2, C.BR3, C.BR4]): void {
  p.block(x, y, w, h, c[2], c[3], c[0]);
  for (let j = 5; j < h - 2; j += 6) p.rect(x + 1, y + j, w - 2, 1, c[1]);
  p.rect(x + 2, y + 1, 2, h - 2, c[3]).rect(x + w - 4, y + 1, 2, h - 2, c[1]);
  for (let i = 0; i < w * 0.8; i++) p.set(x + 1 + hash2(i, seed, 7) * (w - 2), y + 1 + hash2(i, seed, 8) * (h - 2), c[1]);
  p.set(x + 2, y + 2, C.S9); p.set(x + w - 3, y + 2, C.S8); p.set(x + 2, y + h - 3, C.S9); p.set(x + w - 3, y + h - 3, C.S8);
  for (const [a, b, ww, hh] of [[x - 1, y, 1, h], [x + w, y, 1, h], [x, y - 1, w, 1]] as const) p.rect(a, b, ww, hh, C.VOID);
}
export function mikro(p: Pix, x: number, y: number, h: number): void {
  p.rect(x - 5, y - 2, 11, 4, C.VOID).rect(x - 4, y - 1, 9, 2, C.S5).rect(x - 4, y - 1, 9, 1, C.S8).rect(x - 1, y - h, 3, h - 1, C.VOID).rect(x, y - h, 1, h, C.S9);
  p.rect(x - 3, y - h - 8, 7, 9, C.VOID).rect(x - 2, y - h - 7, 5, 7, C.S7).rect(x - 2, y - h - 7, 2, 5, C.S10).set(x - 2, y - h - 7, C.VOID); p.set(x + 2, y - h - 7, C.VOID);
  for (let j = 0; j < 5; j += 2) p.set(x + 1, y - h - 6 + j, C.S9); p.rect(x - 2, y - h - 2, 5, 1, C.AMBER);
}
export function schildchen(p: Pix, s: string, x: number, y: number, bg: number, fg: number): void {
  const w = s.length * 4 + 5;
  p.rect(x - 1, y - 1, w + 2, 11, C.VOID).rect(x, y, w, 9, bg).text(s, x + 3, y + 2, fg);
}
