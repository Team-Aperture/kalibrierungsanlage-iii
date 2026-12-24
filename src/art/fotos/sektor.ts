/**
 * KA-II, Wartungssektor: the noise from the next room. The front shows what the player saw that
 * evening, the back shows who made the noise and tried very hard not to make another one.
 */

import { drawActor } from '../../film/cast';
import { bayer, fbm, hash2, layer, quantize, type Pix } from '../../film/raster';
import { C } from '../palette';
import { FH as H, FW as W, kiste, kopf, pruefer, schildchen, type G } from './hilfe';
import { text5 } from './schrift';

const X0 = 48, X1 = 144, Y0 = 18, Y1 = 78, VX = 96, VY = 46;
const DARK = [C.VOID, C.S1, C.S2, C.S3, C.S4, C.S5];

function gang(p: Pix): void {
  p.each(0, 0, W, H, (x, y) => {
    if (x >= X0 && x < X1 && y >= Y0 && y < Y1) {
      const u = x - X0; const v = y - Y0;
      const l = 0.66 - Math.hypot((x - VX) / 70, (y - Y0 - 12) / 62) * 0.5;
      if (u % 12 === 0 || v % 12 === 0) return quantize(l + 0.2, DARK, x, y);
      if (u % 12 === 6 && v % 12 === 6) return C.S5;
      return quantize(l, DARK, x, y);
    }
    // Which side of the room is this pixel on? Compare slopes from the vanishing point.
    const dx = x - VX; const dy = y - VY;
    const tx = dx < 0 ? (X0 - VX) / (dx || -1) : (X1 - 1 - VX) / (dx || 1);
    const ty = dy < 0 ? (Y0 - VY) / (dy || -1) : (Y1 - 1 - VY) / (dy || 1);
    const t = Math.min(Math.abs(tx), Math.abs(ty)); // 1 at the back wall, smaller towards the viewer
    if (Math.abs(ty) < Math.abs(tx)) {
      if (dy < 0) return quantize(0.1 * t, DARK, x, y);
      // Floor: lines that run away from us, rungs that get closer.
      const w = (dx * t) / 7; const z = 1 / t;
      const line = Math.abs(w - Math.round(w)) < 0.06 / t * 0.9 || Math.abs((z * 5) % 1) < 0.1;
      return quantize((line ? 0.62 : 0.3) * (0.35 + t * 0.65), DARK, x, y);
    }
    const z = 1 / t;
    const joint = Math.abs((z * 3.2) % 1) < 0.07;
    return quantize((joint ? 0.5 : 0.24) * (0.3 + t * 0.7), DARK, x, y);
  });
  // Light strip, hazard edge, the two slanted struts.
  p.rect(X0 + 10, Y0, X1 - X0 - 20, 1, C.S9).rect(X0 + 2, Y0, 8, 1, C.S6).rect(X1 - 10, Y0, 8, 1, C.S6);
  p.each(X0, Y1 - 3, X1 - X0, 3, (x, y) => ((x + y) % 10 < 5 ? C.BR3 : C.S1));
  p.line(33, 13, 16, 92, C.S5).line(34, 13, 17, 92, C.S3).line(158, 13, 175, 92, C.S5).line(157, 13, 174, 92, C.S3);
  // Two lamps with their cold light.
  for (const lx of [66, 126]) {
    p.each(lx - 9, 14, 19, 9, (x, y) => (Math.abs(x - lx) < 2 + (y - 14) * 0.85 ? (bayer(x, y) < 0.75 - (y - 14) * 0.05 ? C.S7 : C.S5) : undefined));
    p.rect(lx - 4, 11, 9, 2, C.S5).rect(lx - 3, 13, 7, 1, C.S10).rect(lx + 2, 11, 2, 2, C.AMBER);
  }
  // Plants that came in on their own.
  for (const [x0, n, s] of [[28, 26, 1], [36, 18, 2], [44, 24, 3], [160, 22, 4], [168, 30, 5], [178, 24, 6]] as const)
    for (let j = 0; j < n; j++) {
      const x = x0 + Math.round(Math.sin(j * 0.35 + s) * 1.4);
      p.set(x, 11 + j, C.G1);
      if (j % 5 === 3) { const d = (j + s) % 2 ? 1 : -1; p.rect(d > 0 ? x + 1 : x - 3, 11 + j, 3, 2, C.G1).set(x + d * 2, 11 + j, C.G2); }
    }
  // The console, awake.
  p.rect(60, 70, 22, 4, C.VOID).rect(61, 71, 20, 2, C.S5).rect(68, 62, 6, 9, C.VOID).rect(69, 62, 4, 9, C.S4);
  p.rect(57, 43, 28, 20, C.VOID).block(58, 44, 26, 18, C.S4, C.S7, C.S3).rect(60, 46, 22, 10, C.S9).rect(61, 47, 20, 8, C.S1).rect(63, 49, 14, 1, C.S8).rect(63, 51, 11, 2, C.S10).rect(75, 51, 2, 2, C.CYAN).rect(61, 58, 6, 2, C.S6).rect(69, 58, 3, 2, C.S6).rect(79, 58, 2, 2, C.G2);
  // The barrel on the right, a pipe with a wheel on the left.
  p.rect(166, 62, 17, 25, C.VOID).rect(167, 63, 15, 23, C.S3).rect(168, 63, 3, 23, C.S6).rect(167, 62, 15, 2, C.S7).rect(166, 69, 17, 1, C.S6).rect(166, 79, 17, 1, C.S6);
  for (let j = 0; j < 4; j++) p.rect(172 + j, 72 + j, 7 - j * 2, 1, C.AMBER);
  p.rect(6, 32, 8, 46, C.VOID).rect(7, 33, 6, 44, C.S3).rect(8, 33, 2, 44, C.S5).rect(5, 38, 10, 2, C.S6).rect(5, 70, 10, 2, C.S6).ellipse(10, 54, 5.4, 5.4, C.VOID).ellipse(10, 54, 4.6, 4.6, C.S7).ellipse(10, 54, 2.8, 2.8, C.S2).rect(6, 53, 9, 1, C.S7).rect(9, 50, 1, 9, C.S7);
}
export function sektor(g: G): void {
  g.drawImage(layer(W, H, (p) => {
    gang(p);
    // His shadow on the wall.
    p.each(100, 26, 34, 34, (x, y) => (Math.hypot(x - 118.5, y - 43) < 14.4 && bayer(x, y) < 0.7 ? C.VOID : undefined));
  }), 0, 0);
  kopf(g, 'SCHILD', 117, 41, 13.4);
  g.drawImage(layer(W, H, (p) => {
    p.rect(0, 0, W, 10, C.VOID).rect(0, 10, W, 1, C.S4);
    p.text('KAPITEL 01 //', 4, 3, C.S8).text('WARTUNGSSEKTOR', 58, 3, C.S10).text('[ MENÜ ]', 158, 3, C.S8);
    // The box, exactly where it always was.
    p.rect(7, 87, 178, 40, C.S5).rect(8, 88, 176, 38, C.S1).rect(8, 88, 28, 38, C.S2).rect(36, 87, 149, 1, C.S10);
    p.rect(14, 98, 16, 16, C.S6).rect(13, 99, 18, 14, C.S6).rect(14, 99, 16, 14, C.S10).rect(15, 100, 14, 12, C.S3).rect(17, 102, 10, 2, C.S8).rect(17, 105, 10, 2, C.S8).rect(17, 108, 10, 2, C.S8);
    text5(p, '*KLONK*', 42, 92, C.WHITE);
    text5(p, 'Es klang, als hätte etwas', 42, 104, C.S10);
    text5(p, 'aufgehört, sich zu bewegen.', 42, 114, C.S10);
  }), 0, 0);
}

const FLOOR = 100;
/** Four strokes and one across: somebody counted days here. */
function striche(p: Pix, x: number, y: number, groups: number, last: number, c: number): void {
  for (let k = 0; k < groups; k++) {
    const n = k === groups - 1 ? last : 5;
    for (let i = 0; i < Math.min(4, n); i++) p.rect(x + k * 12 + i * 2, y + (hash2(k, i, 5) < 0.4 ? 1 : 0), 1, 6, c);
    if (n === 5) p.line(x + k * 12 - 1, y + 5, x + k * 12 + 8, y + 1, c);
  }
}
export function sektorHinten(g: G): void {
  g.drawImage(layer(W, H, (p) => {
    // The other side of the wall.
    p.each(0, 0, W, FLOOR, (x, y) => {
      const l = 0.5 - Math.hypot((x - 128) / 150, (y - 30) / 110) * 0.42 + (fbm(x * 0.08, y * 0.09, 81, 3) - 0.5) * 0.22;
      const u = (x + 5) % 24; const v = (y + 9) % 24;
      return quantize(u === 0 || v === 0 ? l - 0.2 : l, [C.S1, C.S2, C.S3, C.S4, C.S5, C.S6, C.S7], x, y);
    });
    // Battens, screws.
    const latte = (x: number, y: number, w: number, h: number) => { p.each(x, y, w, h, (px, py) => quantize(0.5 + (fbm(px * (w > h ? 0.09 : 0.6), py * (w > h ? 0.6 : 0.09), 83, 2) - 0.5) * 0.4 - (w > h ? (py - y) / h : (px - x) / w) * 0.2, [C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE], px, py)); p.rect(x - 1, y - 1, w + 2, 1, C.VOID).rect(x - 1, y + h, w + 2, 1, C.VOID).rect(x - 1, y, 1, h, C.VOID).rect(x + w, y, 1, h, C.VOID); };
    latte(95, 0, 5, FLOOR); latte(0, 0, 5, FLOOR); latte(187, 0, 5, FLOOR); latte(0, 82, W, 5); latte(0, 0, W, 4);
    for (const [x, y] of [[2, 1], [2, 84], [97, 1], [97, 84], [189, 1], [189, 84]] as const) { p.set(x, y, C.S10); p.set(x + 1, y + 1, C.S4); }
    // 2.847 days, as far as there was room.
    for (let r = 0; r < 3; r++) striche(p, 10, 14 + r * 11, 3, 5, C.S9);
    striche(p, 10, 47, 3, 3, C.S9);
    // The repaired line 03-B: two ends, tape in the middle.
    for (let x = 100; x < 187; x++) { const y = 62 + Math.sin((x - 100) * 0.07) * 5; p.rect(x, y - 1, 1, 4, C.VOID); }
    for (let x = 100; x < 187; x++) { const y = 62 + Math.sin((x - 100) * 0.07) * 5; p.set(x, y, x < 146 ? C.RED : C.G2); p.set(x, y + 1, x < 146 ? C.RED_D : C.G1); }
    const ty = 62 + Math.sin(46 * 0.07) * 5; p.rect(141, ty - 2, 11, 6, C.VOID).rect(142, ty - 1, 9, 4, C.S10).rect(145, ty - 1, 1, 4, C.S8).rect(148, ty - 1, 1, 4, C.S8);
    // Floor.
    p.each(0, FLOOR, W, H - FLOOR, (x, y) => { const v = (y - FLOOR) / (H - FLOOR); const k = (x - 96) / (16 + v * 14) + 40; return k % 1 < 0.05 ? C.S1 : quantize(0.56 - v * 0.14 + (hash2(Math.floor(k), 3, 5) - 0.5) * 0.18 + (fbm(x * 0.3, y * 0.06, 84, 2) - 0.5) * 0.2, [C.S1, C.S2, C.S3, C.S4, C.S5, C.S6], x, y); });
    p.rect(0, FLOOR, W, 1, C.VOID);
    // His tower: a barrel and a crate.
    p.rect(61, 85, 27, 27, C.VOID).each(62, 86, 25, 25, (x, y) => { const e = [0, 1, 2][Math.min(2, Math.abs(y - 98.5) > 11 ? 1 : 0)]; return x < 62 + e || x >= 87 - e ? C.VOID : quantize(0.66 - Math.abs((x - 70) / 18) * 0.5, [C.S2, C.S3, C.S4, C.S5, C.S6, C.S7, C.S8], x, y); });
    p.rect(62, 92, 25, 1, C.S8).rect(62, 93, 25, 1, C.VOID).rect(62, 103, 25, 1, C.S8).rect(62, 104, 25, 1, C.VOID); for (let j = 0; j < 4; j++) p.rect(71 + j, 96 + j, 7 - j * 2, 1, C.AMBER);
    kiste(p, 59, 71, 31, 14, 5);
    // The sign that nobody sticks to.
    p.line(148, 9, 137, 16, C.S7).line(148, 9, 160, 14, C.S7).rect(147, 8, 2, 2, C.S10);
    schildchen(p, 'NICHT LACHEN', 123, 16, C.OCHRE, C.VOID);
    // Toolbox.
    p.rect(169, 110, 19, 11, C.VOID).block(170, 111, 17, 9, C.RED_D, C.RED, C.BR0).rect(175, 107, 7, 1, C.S8).rect(175, 108, 1, 3, C.S8).rect(181, 108, 1, 3, C.S8).rect(177, 113, 3, 2, C.S9);
  }), 0, 0);
  pruefer(g, { back: true, mirror: true, rod: 9, rodA: 0.7, far: 1.5, near: 0.3 }, 74, 70, undefined, true);
  drawActor(g, 'r3mi', 'starr_se', 0, 122, 119);
  g.drawImage(layer(W, H, (p) => {
    // The bucket.
    const bx = 121; const by = 122;
    p.each(bx - 8, by - 9, 17, 11, (x, y) => { const v = (y - by + 9) / 10; const half = 7 - v * 1.8; const u = (x - bx) / half; if (Math.abs(u) > 1 || y > by) return undefined; return Math.abs(u) > 0.86 || y === by ? C.VOID : y === by - 9 ? C.S10 : y === by - 8 ? (Math.abs(x - bx) < 3 ? undefined : C.S4) : quantize(0.72 - u * 0.4, [C.S5, C.S6, C.S7, C.S8, C.S9, C.S10], x, y); });
    p.line(bx - 7, by - 9, bx - 10, by - 3, C.S9);
    // KLONK.
    for (const [a, b, c, d] of [[-12, -11, -17, -16], [-14, -5, -21, -6], [-13, 1, -18, 4], [13, -10, 17, -13], [14, -4, 20, -5], [13, 1, 18, 4]] as const) p.line(bx + a, by + b, bx + c, by + d, C.AMBER);
  }), 0, 0);
  drawActor(g, 'vtgm', 'idle_sw', 0, 156, 122);
}
