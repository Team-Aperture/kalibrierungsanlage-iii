/**
 * Kapitel 4: the photos in the inspector's satchel. In every one of them hangs a tiny print of
 * the one before (9 × 6 dots, worked out from the real picture), and the oldest one shows
 * yesterday evening. So each picture is painted first and then gets its little neighbour.
 */

import { DAVOR, type Bild } from '../../game/puzzles/k4/leine';
import { hash2, layer, type Pix } from '../../film/raster';
import { C, PALETTE_RGB, PALETTE_U32 } from '../palette';
import { fundbuero } from './fundbuero';
import { gruppe } from './gruppe';
import { halle } from './halle';
import { haltestelle } from './haltestelle';
import { FH, FW, type G } from './hilfe';
import { kammer, kammerVorn } from './kammer';
import { regie } from './regie';
import { sektor, sektorHinten } from './sektor';

export { FH, FW } from './hilfe';

/** The size of a tiny print in dots; the same proportions as a large one. */
export const MW = 9;
export const MH = 6;

const MALT: Record<Bild, (g: G) => void> = { kammer, sektor, haltestelle, regie, fundbuero, halle };
/** Where the tiny print hangs in each picture (its upper left dot, without the white border). */
export const HAENGT: Record<Bild, { x: number; y: number }> = {
  kammer: { x: 100, y: 93 },
  sektor: { x: 130, y: 62 },
  haltestelle: { x: 30, y: 60 },
  regie: { x: 34, y: 48 },
  fundbuero: { x: 145, y: 66 },
  halle: { x: 40, y: 13 },
};

const canvas = (): [HTMLCanvasElement, G] => {
  const c = document.createElement('canvas');
  c.width = FW;
  c.height = FH;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
};
const once = <K, V>(make: (k: K) => V): ((k: K) => V) => {
  const m = new Map<K, V>();
  return (k) => {
    if (!m.has(k)) m.set(k, make(k));
    return m.get(k)!;
  };
};

/** The picture without its tiny neighbour. */
const roh = once((b: Bild): HTMLCanvasElement => {
  const [c, g] = canvas();
  MALT[b](g);
  return c;
});

/** A picture shrunk to w × h dots: every dot is the average of what lies under it, in our colours. */
function klein(c: HTMLCanvasElement, w: number, h: number): Uint8Array {
  const d = c.getContext('2d')!.getImageData(0, 0, FW, FH).data;
  const out = new Uint8Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const s = [0, 0, 0];
      let n = 0;
      for (let y = Math.round((j * FH) / h); y < Math.round(((j + 1) * FH) / h); y++)
        for (let x = Math.round((i * FW) / w); x < Math.round(((i + 1) * FW) / w); x++) {
          const k = (y * FW + x) * 4;
          for (let q = 0; q < 3; q++) s[q] += d[k + q];
          n++;
        }
      // A little brighter and stronger than the plain average, or everything small looks like mud.
      const m = s.map((v) => v / n);
      const grey = (m[0] + m[1] + m[2]) / 3;
      const t = m.map((v) => Math.min(255, (grey + (v - grey) * 1.55) * 1.3 + 4));
      let best = 0;
      let bd = Infinity;
      PALETTE_RGB.forEach((q, k) => {
        const e = (q[0] - t[0]) ** 2 * 0.9 + (q[1] - t[1]) ** 2 * 1.2 + (q[2] - t[2]) ** 2 * 0.8;
        if (e < bd) {
          bd = e;
          best = k;
        }
      });
      out[j * w + i] = best;
    }
  return out;
}

/** The nine by six dots of a tiny print. */
export const mini = once((b: Bild): Uint8Array => klein(roh(b), MW, MH));

/** Paints a tiny print with its white border; (x, y) is its first dot. */
export function haengeMini(p: Pix, b: Bild, x: number, y: number): void {
  p.rect(x - 2, y - 2, MW + 4, MH + 4, C.VOID).rect(x - 1, y - 1, MW + 2, MH + 2, C.WHITE);
  mini(b).forEach((c, k) => p.set(x + (k % MW), y + Math.floor(k / MW), c));
  p.rect(x + 4, y - 3, 1, 2, C.RED);
}

/** The finished photo, with the one before it hanging somewhere in it. */
export const foto = once((b: Bild): HTMLCanvasElement => {
  const [c, g] = canvas();
  g.drawImage(roh(b), 0, 0);
  g.drawImage(layer(FW, FH, (p) => haengeMini(p, DAVOR[b], HAENGT[b].x, HAENGT[b].y)), 0, 0);
  return c;
});

/** What the player saw back then, from the front (KA-I), who was behind it (KA-II), and the last one of the evening. */
export const andere = once((w: 'kammerVorn' | 'sektorHinten' | 'gruppe'): HTMLCanvasElement => {
  const [c, g] = canvas();
  ({ kammerVorn, sektorHinten, gruppe })[w](g);
  return c;
});

/** The years a print has spent in a satchel: two folds, soft corners, a few scratches. */
export const altesPapier = once((_: 0): HTMLCanvasElement =>
  layer(FW, FH, (p) => {
    for (let y = 0; y < FH; y++) if (hash2(1, y, 91) < 0.62) p.set(64 + (hash2(2, Math.floor(y / 9), 91) < 0.4 ? 1 : 0), y, hash2(3, y, 91) < 0.5 ? C.S9 : C.S7);
    for (let x = 0; x < FW; x++) if (hash2(x, 1, 92) < 0.6) p.set(x, 71 + (hash2(Math.floor(x / 11), 2, 92) < 0.4 ? 1 : 0), hash2(x, 3, 92) < 0.5 ? C.S9 : C.S7);
    for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [FW - 1, 0, -1, 1], [0, FH - 1, 1, -1], [FW - 1, FH - 1, -1, -1]] as const)
      for (let j = 0; j < 9; j++) for (let i = 0; i < 9 - j; i++) if (hash2(i + cx, j + cy, 93) < 0.72) p.set(cx + i * sx, cy + j * sy, i + j < 5 ? C.S10 : C.S8);
    for (let k = 0; k < 7; k++) { const x = hash2(k, 5, 94) * FW; const y = hash2(k, 6, 94) * FH; p.line(x, y, x + 5 + hash2(k, 7, 94) * 9, y + 2, C.S8); }
  }));

/** The dots of a print as palette indices, `n` dots wide (`FW` = the whole picture). */
export const punkte = (b: Bild, n: number): Uint8Array => klein(foto(b), n, Math.round((n * FH) / FW));
export const alsBild = (px: Uint8Array, w: number): HTMLCanvasElement => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = px.length / w;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  const im = g.createImageData(c.width, c.height);
  const u = new Uint32Array(im.data.buffer);
  px.forEach((v, k) => (u[k] = PALETTE_U32[v]));
  g.putImageData(im, 0, 0);
  return c;
};
/** The whole picture, dot by dot, as palette indices. */
export const ganz = once((b: Bild): Uint8Array => {
  const nr = new Map(Array.from(PALETTE_U32, (v, i) => [v, i] as const));
  return Uint8Array.from(new Uint32Array(foto(b).getContext('2d')!.getImageData(0, 0, FW, FH).data.buffer), (v) => nr.get(v) ?? 0);
});
/** Folds and scratches of the old print; -1 where there are none. */
export const alt = once((_: void): Int8Array => {
  const nr = new Map(Array.from(PALETTE_U32, (v, i) => [v, i] as const));
  return Int8Array.from(new Uint32Array(altesPapier(0).getContext('2d')!.getImageData(0, 0, FW, FH).data.buffer), (v) => (v >>> 24 ? (nr.get(v) ?? -1) : -1));
});
