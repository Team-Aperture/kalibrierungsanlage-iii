/**
 * What the facility has written on every room of Kapitel 0: regulations on yellow and on pale
 * blue sheets, white name plates, and the figures on M-3.
 */

import { bayer } from '../../dither';
import { M } from '../../materials';
import { C } from '../../palette';
import type { Frag } from '../../surface';

export type Blatt = 'gelb' | 'blau' | 'weiss';

/** A sheet with a few lines of writing. (u0, v0) is its lower left corner. */
export function note(f: Frag, u0: number, v0: number, farbe: Blatt, w = 6, h = 6): boolean {
  const u = f.u - u0;
  const v = f.v - v0;
  if (u < 0 || v < 0 || u >= w || v >= h) return false;
  const line = v < h - 1.2 && Math.floor(h - 1 - v) % 2 === 1 && u > 0.8 && u < w - 0.8 - (Math.floor(v) % 3);
  if (farbe === 'gelb') {
    f.mat = M.AMBER_FLAT;
    f.alb = 0.66;
    f.emi = line ? C.BR3 : C.AMBER;
  } else {
    f.mat = M.STEEL_FLAT;
    f.alb = 1;
    f.emi = line ? C.S7 : farbe === 'blau' ? C.S10 : C.WHITE;
  }
  return true;
}

const BIG: Record<string, string[]> = {
  '0': ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '#.#..', '..#..', '..#..', '..#..', '#####'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['.###.', '#...#', '....#', '..##.', '....#', '#...#', '.###.'],
  // One half, one third of the width for each part.
  h: ['#...#..', '#..#...', '#..#...', '#.#.##.', '..#...#', '.#...#.', '.#..###'],
};

export type Messwert = 0 | 1 | 2 | 2.5;

/** Writes the figure on M-3 into a face raster (255 = off). */
export function drawMesswert(buf: Uint8Array, bw: number, bh: number, wert: Messwert, color: number): void {
  const parts = wert === 2.5 ? ['2', 'h'] : [String(wert)];
  const width = parts.reduce((n, p) => n + BIG[p][0].length + 1, -1);
  let x = Math.round((bw - width) / 2);
  const y = Math.round((bh - 7) / 2);
  for (const p of parts) {
    BIG[p].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === '#' && y + j >= 0 && y + j < bh && x + i >= 0 && x + i < bw) buf[(y + j) * bw + x + i] = color;
    });
    x += BIG[p][0].length + 1;
  }
}

/** Warm light behind an open door, brightest low in the middle (dithered, never blended). */
export function warmLight(f: Frag, u: number, v: number, w: number, h: number): void {
  const t = 1 - Math.min(1, Math.hypot((u - w / 2) / (w * 0.72), (v - h * 0.32) / (h * 0.86)));
  const ramp = [C.BR0, C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE, C.AMBER];
  const x = t * (ramp.length - 1) * 1.05;
  const i = Math.min(ramp.length - 1, Math.floor(x + bayer(f.px, f.py)));
  f.mat = M.AMBER_FLAT;
  f.alb = 0.5;
  f.emi = ramp[Math.max(0, i)];
}
