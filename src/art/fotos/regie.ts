/** Regie, Kapitel 1: six places, one test, and a signal disc that is not on any plan. */

import { drawActor } from '../../film/cast';
import { fbm, hash2, layer, quantize, type Pix } from '../../film/raster';
import { C } from '../palette';
import { FH as H, FW as W, kopf, type G } from './hilfe';

const LIGHT = [C.S5, C.S6, C.S7, C.S8, C.S9, C.S10];

/** One of the six little penguins on the sill. */
function pinguin(p: Pix, x: number, y: number, band: number): void {
  p.rect(x - 4, y - 11, 9, 12, C.VOID).rect(x - 3, y - 12, 7, 1, C.VOID).rect(x - 2, y - 7, 5, 7, C.WHITE).rect(x - 3, y - 11, 7, 4, C.S2).rect(x - 2, y - 10, 2, 2, C.WHITE).rect(x + 1, y - 10, 2, 2, C.WHITE).rect(x - 1, y - 9, 1, 1, C.VOID).rect(x + 1, y - 9, 1, 1, C.VOID).rect(x, y - 8, 1, 1, C.AMBER).rect(x - 3, y - 6, 7, 1, band);
}

function szene(p: Pix): void {
  // Pale panels, a dado, and a long window onto the dark hall.
  p.each(0, 0, W, 96, (x, y) => {
    if (x % 32 === 0 || y === 62) return C.S6;
    return quantize(0.82 - Math.hypot((x - 80) / 190, (y - 10) / 120) * 0.42 + (fbm(x * 0.06, y * 0.08, 21, 2) - 0.5) * 0.12 - (y > 62 ? 0.12 : 0), LIGHT, x, y);
  });
  p.rect(20, 7, 104, 26, C.VOID).rect(21, 8, 102, 24, C.S1);
  for (let i = 0; i < 4; i++) { p.rect(22 + i * 26, 9, 23, 22, C.S2); for (let k = 0; k < 9; k++) p.rect(26 + i * 26 + k, 27 - k * 2, 2, 1, C.S5); }
  p.rect(60, 24, 9, 4, C.RED).rect(60, 24, 9, 1, C.SALMON).rect(34, 26, 12, 1, C.G2);
  p.rect(0, 2, W, 2, C.WHITE);
  // Notice board.
  p.rect(6, 40, 44, 27, C.VOID).rect(7, 41, 42, 25, C.BR3).rect(8, 42, 40, 23, C.BR4);
  p.rect(12, 45, 11, 15, C.WHITE).rect(14, 47, 7, 1, C.S7).rect(14, 50, 7, 1, C.S7).rect(14, 53, 5, 1, C.S7).rect(17, 45, 1, 1, C.RED);
  // The sill with its six places.
  p.rect(0, 96, W, 1, C.VOID).each(0, 97, W, H - 97, (x, y) => quantize(0.6 - (y - 97) * 0.008 + (fbm(x * 0.05, y * 0.1, 22, 2) - 0.5) * 0.1, LIGHT, x, y));
  p.rect(12, 92, 132, 5, C.S10).rect(12, 92, 132, 1, C.WHITE).rect(12, 97, 132, 1, C.S5);
  for (let i = 0; i < 6; i++) { p.rect(24 + i * 20, 102, 11, 12, C.VOID).rect(25 + i * 20, 103, 9, 10, C.WHITE).text(String(i + 1), 28 + i * 20, 106, C.S2); }
  // The mast of the signal, with its two lamps switched off.
  p.rect(166, 44, 4, 84, C.VOID).rect(167, 44, 2, 84, C.S5).rect(167, 44, 1, 84, C.S8).rect(160, 72, 16, 9, C.VOID).rect(161, 73, 14, 7, C.S3).rect(163, 75, 3, 3, C.RED_D).rect(170, 75, 3, 3, C.G1);
  p.rect(156, 120, 24, 8, C.VOID).rect(157, 121, 22, 7, C.S4).rect(157, 121, 22, 1, C.S7);
  for (let i = 0; i < 60; i++) p.set(hash2(i, 1, 23) * W, 98 + hash2(i, 2, 23) * 28, C.S5);
}

export function regie(g: G): void {
  g.drawImage(layer(W, H, szene), 0, 0);
  // Everybody behind the sill, so only their upper halves are official.
  g.save();
  g.beginPath(); g.rect(0, 0, W, 92); g.clip();
  drawActor(g, 'r3mi', 'talk_se', 0.2, 59, 99, 0, true);
  drawActor(g, 'vtgm', 'idle_se', 0, 80, 94, 0, true);
  drawActor(g, 'gun', 'idle_sw', 0, 99, 97, 0, true);
  drawActor(g, 'zottl', 'idle_sw', 0, 119, 95, 0, true);
  g.restore();
  g.drawImage(layer(W, H, (p) => [C.RED, C.MINT, C.AMBER, C.RED, C.CYAN, C.MINT].forEach((c, i) => pinguin(p, 29 + i * 20, 91, c))), 0, 0);
  kopf(g, 'SIGNAL', 168, 40, 14.4);
}
