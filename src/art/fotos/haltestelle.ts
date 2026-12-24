/**
 * Kamera 9, the evening somebody got off the bus. Everybody who watched that recording saw one
 * stop sign too many, and nobody said a word.
 */

import { drawPlayer } from '../../film/cast';
import { bayer, fbm, hash2, layer, quantize, type Pix } from '../../film/raster';
import { C } from '../palette';
import { FH as H, FW as W, kopf, type G } from './hilfe';
import { text5 } from './schrift';

const Y0 = 100;

/** A bicycle in the rack. */
function rad(p: Pix, x: number, y: number, c: number): void {
  for (const cx of [x, x + 19]) for (let a = 0; a < 40; a++) p.set(cx + Math.cos((a / 20) * Math.PI) * 6, y - 6 + Math.sin((a / 20) * Math.PI) * 6, C.S8);
  p.line(x, y - 6, x + 6, y - 14, c).line(x + 6, y - 14, x + 15, y - 14, c).line(x + 6, y - 14, x + 10, y - 6, c).line(x + 10, y - 6, x + 15, y - 14, c).line(x + 15, y - 17, x + 19, y - 6, c).line(x, y - 6, x + 10, y - 6, c);
  p.rect(x + 4, y - 16, 5, 1, C.S2).rect(x + 13, y - 18, 4, 1, C.S9);
}

function szene(p: Pix): void {
  const DARK = [C.VOID, C.S1, C.S2, C.S3, C.S4, C.S5];
  // Night, a hill, a house with two lit windows.
  p.each(0, 0, W, 92, (x, y) => (y < 60 && hash2(x, y, 11) < 0.004 ? C.S8 : quantize(0.12 + (y / 92) ** 2 * 0.4 + Math.max(0, fbm(x * 0.02, y * 0.06, 12, 3) - 0.5) * 0.5, DARK, x, y)));
  for (let x = 0; x < W; x++) { const t = Math.round(78 - 26 * Math.exp(-(((x - 92) / 46) ** 2)) + (fbm(x * 0.06, 1, 13, 2) - 0.5) * 5); for (let y = t; y < 92; y++) p.set(x, y, y === t ? C.S4 : C.S1); }
  p.rect(74, 40, 36, 14, C.S1).rect(74, 40, 36, 1, C.S5).rect(98, 28, 6, 13, C.S1).rect(98, 28, 6, 1, C.S5).rect(80, 45, 3, 3, C.OCHRE).rect(104, 45, 3, 3, C.G2);
  // Road, kerb, slabs.
  p.each(0, 86, W, 10, (x, y) => (y === 91 && (x + 5) % 24 < 12 ? C.S6 : quantize(0.32 + (fbm(x * 0.04, y * 0.3, 14, 2) - 0.5) * 0.2, DARK, x, y)));
  p.rect(0, 96, W, 1, C.S8).rect(0, 97, W, 1, C.S4);
  p.each(0, 98, W, H - 98, (x, y) => {
    const v = (y - 98) / 30;
    const u = (x - 96) / (22 + v * 18) + 40;
    const warm = Math.max(0, 1 - Math.hypot((x - 42) / 52, (y - 102) / 22)) * 0.55;
    if (u % 1 < 0.05 || Math.abs(y - 109) < 0.6) return C.S3;
    return quantize(0.34 + warm + (hash2(Math.floor(u), y > 109 ? 2 : 1, 15) - 0.5) * 0.08, [C.S2, C.S3, C.S4, C.S5, C.S6, C.S7, C.S8, C.S9], x, y);
  });
  // The shelter, the only warm place far and wide.
  p.rect(8, Y0 - 62, 72, 5, C.VOID).rect(9, Y0 - 61, 70, 3, C.S7).rect(9, Y0 - 61, 70, 1, C.S10);
  p.each(13, Y0 - 57, 62, 46, (x, y) => quantize(0.92 - Math.hypot((x - 44) / 62, (y - Y0 + 57) / 60) * 0.5 + (bayer(x, y) - 0.5) * 0.06, [C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE, C.AMBER, C.PEACH], x, y));
  p.rect(11, Y0 - 57, 3, 57, C.S5).rect(11, Y0 - 57, 1, 57, C.S8).rect(74, Y0 - 57, 3, 57, C.S5).rect(74, Y0 - 57, 1, 57, C.S8).rect(43, Y0 - 57, 2, 46, C.BR3);
  p.rect(28, Y0 - 57, 32, 2, C.WHITE);
  p.rect(17, Y0 - 17, 54, 3, C.VOID).rect(17, Y0 - 16, 54, 2, C.BR4).rect(22, Y0 - 14, 2, 13, C.S3).rect(64, Y0 - 14, 2, 13, C.S3);
  // A timetable with one line in it.
  p.rect(50, Y0 - 48, 17, 22, C.VOID).rect(51, Y0 - 47, 15, 20, C.WHITE).rect(53, Y0 - 45, 11, 2, C.G2); for (let k = 0; k < 5; k++) p.rect(53, Y0 - 41 + k * 3, k === 3 ? 5 : 9, 1, C.S7);
  // The stop sign everybody knows.
  p.rect(92, Y0 - 58, 2, 60, C.S6).rect(92, Y0 - 58, 1, 60, C.S9).ellipse(93, Y0 - 66, 11, 11, C.VOID).ellipse(93, Y0 - 66, 10, 10, C.G2).ellipse(93, Y0 - 66, 8, 8, C.AMBER).text('H', 90, Y0 - 71, C.G2, 2);
  // And the pole that somebody has borrowed.
  p.rect(121, Y0 - 50, 2, 52, C.S6).rect(121, Y0 - 50, 1, 52, C.S9).rect(116, Y0 + 1, 12, 2, C.S3);
  // The bus, waiting a moment longer than the timetable allows.
  p.rect(146, 34, 46, 60, C.VOID).each(147, 35, 45, 58, (x, y) => quantize(0.8 - (y - 35) * 0.006, [C.BR0, C.RED_D, C.RED, C.RED], x, y));
  p.rect(147, 35, 45, 2, C.SALMON).rect(147, 70, 45, 2, C.WHITE);
  p.rect(151, 42, 18, 45, C.VOID).rect(152, 43, 16, 43, C.AMBER).rect(152, 43, 16, 3, C.PEACH).rect(153, 74, 14, 5, C.OCHRE).rect(153, 80, 14, 6, C.BR4).rect(159, 43, 1, 43, C.VOID);
  p.rect(173, 42, 19, 23, C.VOID).rect(174, 43, 18, 21, C.OCHRE).rect(174, 43, 18, 2, C.PEACH).rect(180, 50, 6, 6, C.BR2).rect(178, 56, 10, 8, C.S3).rect(180, 48, 6, 2, C.S2);
  p.ellipse(182, 92, 8, 8, C.VOID).ellipse(182, 92, 4, 4, C.S7);
  p.each(150, 94, 22, 14, (x, y) => (Math.abs(x - 160) < 11 - (y - 94) * 0.2 && bayer(x, y) < 0.75 - (y - 94) * 0.045 ? C.AMBER : undefined));
  // Two bicycles, and a third one that has not been seen before or since.
  rad(p, 14, 122, C.RED); rad(p, 44, 124, C.G2);
}

export function haltestelle(g: G): void {
  g.drawImage(layer(W, H, szene), 0, 0);
  kopf(g, 'HALT', 121, Y0 - 62, 13.4);
  drawPlayer(g, 106, 119, 'SE', 'idle', 0, 1.02);
  g.drawImage(layer(W, H, (p) => {
    p.rect(3, 3, 50, 11, C.VOID).rect(3, 3, 10, 1, C.S9).rect(3, 3, 1, 8, C.S9);
    text5(p, 'Kamera 9', 6, 5, C.S10);
    p.rect(47, 7, 3, 3, C.RED);
  }), 0, 0);
}
