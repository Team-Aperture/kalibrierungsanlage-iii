/** Fundbüro, Kapitel 2. The clock on the wall has thirteen hours: he had miscounted, and by then it was too late to say so. */

import { drawActor } from '../../film/cast';
import { fbm, hash2, layer, quantize, type Pix } from '../../film/raster';
import { C } from '../palette';
import { FH as H, FW as W, kopf, type G } from './hilfe';
import { text5, width5 } from './schrift';

const WOOD = [C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE, C.AMBER];

function szene(p: Pix): void {
  p.each(0, 0, W, 100, (x, y) => (y > 70 ? quantize(0.34 + (x % 9 === 0 ? -0.2 : 0) + (fbm(x * 0.4, y * 0.05, 31, 2) - 0.5) * 0.2, WOOD, x, y) : quantize(0.5 - Math.hypot((x - 96) / 190, (y - 10) / 130) * 0.4 + (fbm(x * 0.05, y * 0.07, 32, 2) - 0.5) * 0.12, [C.S2, C.S3, C.S4, C.S5, C.S6], x, y)));
  p.rect(0, 69, W, 2, C.BR4).rect(0, 69, W, 1, C.OCHRE);
  // Checkered floor.
  p.each(0, 100, W, H - 100, (x, y) => { const v = (y - 100) / 28; const u = (x - 96) / (18 + v * 12) + 40; const w = Math.log(1 + v * 3) * 2.2; return (Math.floor(u) + Math.floor(w)) % 2 ? C.S3 : C.S5; });
  p.rect(0, 100, W, 1, C.VOID);
  // Drawers up to the ceiling, every one of them labelled.
  p.rect(4, 26, 58, 75, C.VOID).rect(5, 27, 56, 73, C.BR2);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) { const x = 6 + i * 14; const y = 28 + j * 12; p.block(x, y, 13, 11, C.BR4, C.OCHRE, C.BR2).rect(x + 3, y + 2, 7, 3, C.WHITE).rect(x + 5, y + 7, 3, 1, C.AMBER); }
  p.rect(12, 18, 16, 9, C.VOID).rect(13, 19, 14, 8, C.OCHRE).rect(13, 19, 14, 1, C.AMBER).rect(34, 21, 20, 6, C.VOID).rect(35, 22, 18, 5, C.BR4).rect(35, 22, 18, 1, C.OCHRE);
  // The sign.
  p.rect(66, 8, 62, 15, C.VOID).rect(67, 9, 60, 13, C.RED_D).rect(67, 9, 60, 1, C.SALMON).rect(68, 21, 58, 1, C.BR0);
  // Spelled as Z0TTL-77 painted it over the counter in Kapitel 2.
  text5(p, 'FUNDBÜOR', Math.round(97 - width5('FUNDBÜOR') / 2), 12, C.WHITE);
  // Lockers.
  p.rect(140, 22, 50, 79, C.VOID).rect(141, 23, 49, 77, C.G0);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { const x = 142 + i * 16; const y = 24 + j * 19; p.block(x, y, 15, 18, C.G2, C.MINT, C.G1).rect(x + 3, y + 3, 8, 6, C.WHITE).rect(x + 11, y + 11, 2, 3, C.AMBER); p.text(String(j * 3 + i + 1), x + (j * 3 + i + 1 > 9 ? 3 : 5), y + 3, C.G0); }
}
function tresen(p: Pix): void {
  p.rect(20, 86, 88, 30, C.VOID).each(21, 91, 86, 24, (x, y) => (x % 22 === 0 ? C.BR1 : quantize(0.56 + (fbm(x * 0.08, y * 0.5, 34, 2) - 0.5) * 0.3 - (y - 91) * 0.01, WOOD, x, y)));
  p.rect(18, 86, 92, 5, C.VOID).rect(19, 87, 90, 3, C.OCHRE).rect(19, 87, 90, 1, C.AMBER);
  p.rect(30, 84, 12, 3, C.WHITE).rect(31, 83, 12, 1, C.S9).rect(94, 82, 7, 4, C.VOID).rect(95, 82, 5, 3, C.AMBER).rect(97, 80, 1, 2, C.WHITE);
  for (let i = 0; i < 26; i++) p.set(22 + hash2(i, 3, 35) * 84, 92 + hash2(i, 4, 35) * 22, C.BR2);
}

export function fundbuero(g: G): void {
  g.drawImage(layer(W, H, szene), 0, 0);
  drawActor(g, 'zottl', 'idle_se', 0, 68, 91, 0, true);
  g.drawImage(layer(W, H, tresen), 0, 0);
  drawActor(g, 'h1', 'idle_sw', 0, 126, 112, 0, true);
  drawActor(g, 'hatzz', 'idle_sw', 0, 148, 118, 0, true);
  drawActor(g, 'vtgm', 'idle_se', 0, 12, 122, 0, true);
  kopf(g, 'UHR', 98, 43, 14.4);
  // Thirteen strokes, and two hands that point at nothing in particular.
  g.drawImage(layer(W, H, (p) => {
    for (let k = 0; k < 13; k++) { const a = (k / 13) * Math.PI * 2 - Math.PI / 2; p.line(98 + Math.cos(a) * 11, 43 + Math.sin(a) * 11, 98 + Math.cos(a) * 12.4, 43 + Math.sin(a) * 12.4, C.S3); }
  }), 0, 0);
}
