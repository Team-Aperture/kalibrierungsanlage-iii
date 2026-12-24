/** Flügel C, yesterday evening: everybody on the floor in front of the television, and a moon with a handle in the window. */

import { drawActor, drawPlayer } from '../../film/cast';
import { bayer, fbm, hash2, layer, quantize, type Pix } from '../../film/raster';
import { C } from '../palette';
import { FH as H, FW as W, kopf, type G } from './hilfe';

const WOOD = [C.VOID, C.BR0, C.BR1, C.BR2, C.BR3, C.BR4];
/** The television. */
const TX = 96;
const TY = 62;

function szene(p: Pix): void {
  const glow = (x: number, y: number) => Math.max(0, 1 - Math.hypot((x - TX) / 84, (y - TY) / 62));
  p.each(0, 0, W, 84, (x, y) => quantize(0.14 + glow(x, y) * 0.5 + (x % 14 === 0 ? -0.12 : 0) + (fbm(x * 0.3, y * 0.05, 41, 2) - 0.5) * 0.18, WOOD, x, y));
  p.each(0, 84, W, H - 84, (x, y) => { const v = (y - 84) / 44; const k = (x - 96) / (14 + v * 16) + 40; return k % 1 < 0.05 ? C.VOID : quantize(0.2 + glow(x, y) * 0.75 + (hash2(Math.floor(k), 3, 42) - 0.5) * 0.14 + (fbm(x * 0.2, y * 0.05, 43, 2) - 0.5) * 0.2, WOOD, x, y); });
  p.rect(0, 84, W, 1, C.VOID);
  // The window: night, a tower with a red light, and whatever else is out there.
  p.rect(126, 6, 62, 54, C.VOID).rect(127, 7, 60, 52, C.BR3).rect(127, 7, 60, 1, C.OCHRE);
  p.each(130, 10, 54, 46, (x, y) => (hash2(x, y, 44) < 0.012 && y < 40 ? C.S9 : quantize(0.18 + (y - 10) * 0.008, [C.VOID, C.S1, C.S2, C.S3, C.S4], x, y)));
  for (let x = 130; x < 184; x++) { const t = Math.round(47 - fbm(x * 0.07, 3, 45, 2) * 9); p.rect(x, t, 1, 56 - t, C.S1); }
  p.rect(136, 34, 5, 20, C.S1).rect(137, 33, 1, 1, C.RED);
  p.rect(156, 7, 2, 52, C.BR3).rect(124, 58, 66, 4, C.VOID).rect(125, 59, 64, 2, C.BR4);
  // Two cabinets that have been left on.
  p.rect(6, 30, 26, 56, C.VOID).block(7, 31, 24, 54, C.RED_D, C.RED, C.BR0).rect(9, 38, 20, 16, C.VOID).rect(10, 39, 18, 14, C.G1).rect(12, 43, 5, 5, C.MINT).rect(20, 41, 4, 8, C.MINT).rect(9, 58, 20, 4, C.S3).rect(12, 57, 2, 3, C.SALMON).rect(22, 59, 3, 1, C.AMBER);
  p.rect(36, 34, 24, 52, C.VOID).block(37, 35, 22, 50, C.S3, C.S6, C.S2).rect(39, 41, 18, 14, C.VOID).rect(40, 42, 16, 12, C.BR0).rect(43, 46, 10, 3, C.AMBER).rect(39, 59, 18, 3, C.S5);
  // The television on its sideboard.
  p.rect(66, 78, 60, 15, C.VOID).block(67, 79, 58, 13, C.BR3, C.OCHRE, C.BR1).rect(96, 80, 1, 11, C.BR1);
  p.rect(72, 42, 48, 37, C.VOID).block(73, 43, 46, 35, C.BR4, C.OCHRE, C.BR2).rect(76, 46, 32, 28, C.VOID);
  p.each(77, 47, 30, 26, (x, y) => (y % 2 && bayer(x, y) < 0.2 ? C.CYAN : C.WHITE));
  p.rect(82, 57, 20, 2, C.S6).rect(82, 61, 4, 2, C.S6).rect(88, 61, 4, 2, C.S6).rect(94, 61, 4, 2, C.S6);
  p.rect(111, 48, 5, 5, C.S7).rect(111, 56, 5, 5, C.S7).rect(111, 66, 5, 1, C.VOID).rect(111, 68, 5, 1, C.VOID).rect(111, 70, 5, 1, C.VOID);
  p.line(94, 42, 84, 28, C.S8).line(98, 42, 110, 27, C.S8).rect(83, 27, 2, 2, C.S10).rect(110, 26, 2, 2, C.S10);
}

export function halle(g: G): void {
  g.drawImage(layer(W, H, szene), 0, 0);
  // Behind the glass, and very calm.
  kopf(g, 'MOND', 170, 27, 13.4);
  g.drawImage(layer(W, H, (p) => {
    p.rect(170, 41, 1, 16, C.S6).rect(156, 7, 2, 52, C.BR3);
    // The armchair that is saved for somebody.
    p.rect(8, 92, 36, 34, C.VOID).block(9, 93, 34, 32, C.G2, C.MINT, C.G1).rect(14, 102, 24, 13, C.MINT).rect(14, 102, 24, 2, C.CYAN).rect(9, 108, 5, 17, C.G2).rect(38, 108, 5, 17, C.G2);
  }), 0, 0);
  drawActor(g, 'crow', 'idle_nw', 0, 136, 104, 0, true);
  drawActor(g, 'r3mi', 'idle_nw', 0, 114, 110, 0, true);
  drawActor(g, 'vtgm', 'idle_ne', 0, 92, 116, 0, true);
  drawActor(g, 'gun', 'idle_ne', 0, 70, 113, 0, true);
  drawActor(g, 'zottl', 'idle_nw', 0, 158, 114, 0, true);
  drawActor(g, 'h1', 'idle_nw', 0, 180, 106, 0, true);
  drawActor(g, 'hatzz', 'idle_ne', 0, 52, 106, 0, true);
  drawPlayer(g, 124, 124, 'NW', 'idle', 0, 0.86);
}
