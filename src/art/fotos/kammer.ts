/**
 * KA-I, Kammer 04. The front is the page as everybody knows it, with somebody sitting where the
 * logo belongs. The back is the oldest photo in the inspector's satchel, and nearly everything
 * in Kapitel 4 is about how it can exist.
 */

import { drawActor } from '../../film/cast';
import { bayer, fbm, hash2, layer, Pix, quantize } from '../../film/raster';
import { C } from '../palette';
import { FH as H, FW as W, kiste, kopf, mikro, pruefer, schildchen, type G } from './hilfe';
import { text5, width5 } from './schrift';

const GX = 83, GY = 48, PX = 17, PY = 10, CW = 15, CH = 8;
const cx = (i: number) => GX + i * PX + 7;
const cy = (j: number) => GY + j * PY + 4;

function frameBox(p: Pix, x: number, y: number, w: number, h: number, line: number, fill: number): void {
  p.rect(x + 1, y, w - 2, h, line).rect(x, y + 1, w, h - 2, line).rect(x + 1, y + 1, w - 2, h - 2, fill);
}
function button(p: Pix, x: number, y: number, w: number, s: string, line: number, fill: number, ink: number): void {
  frameBox(p, x, y, w, 13, line, fill);
  text5(p, s, Math.round(x + (w - width5(s)) / 2), y + 3, ink);
}
/** The page as it looked in the browser. */
export function seite(p: Pix): void {
  p.rect(0, 0, W, H, C.VOID);
  frameBox(p, 3, 1, 186, 126, C.S4, C.S1);
  p.rect(4, 2, 184, 30, C.S2).rect(4, 32, 184, 1, C.S4);
  text5(p, 'Die Kalibrierungsanlage', 40, 7, C.WHITE);
  text5(p, 'Testmünzen: 0 / 7', 40, 19, C.SALMON);
  text5(p, 'Kammer 04 // Strahlumleitung', 10, 36, C.MINT);
  button(p, 10, 47, 68, 'Strahl senden', C.RED, C.BR0, C.WHITE);
  button(p, 10, 63, 68, 'Zurücksetzen', C.S6, C.S3, C.S10);
  frameBox(p, 10, 79, 68, 17, C.G1, C.G0);
  text5(p, 'Route: A', 16, 84, C.MINT);
  for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) frameBox(p, GX + i * PX, GY + j * PY, CW, CH, i === 5 && j % 2 === 0 ? C.G2 : C.S4, C.S2);
  // The arrows of the exits.
  for (const [i, j, r] of [[5, 0, ['..#..', '.###.', '..#..', '..#..']], [5, 2, ['..#..', '...#.', '#####', '...#.', '..#..']], [5, 4, ['..#..', '..#..', '.###.', '..#..']]] as const)
    r.forEach((q, y) => [...q].forEach((c, x) => c === '#' && p.set(cx(i) - 2 + x, cy(j) - 2 + y, C.G2)));
  // The beam, one wrong turn too many.
  const path: [number, number][] = [[cx(0), cy(2)], [cx(1), cy(2)], [cx(1), cy(0)], [cx(4), cy(0)], [cx(4), cy(3)], [cx(0) - 7, cy(3)]];
  for (let k = 0; k < path.length - 1; k++) {
    const [a, b] = path[k]; const [c, d] = path[k + 1]; const n = Math.max(Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) {
      const x = a + ((c - a) * i) / n; const y = b + ((d - b) * i) / n; const h = a !== c;
      p.set(x, y, C.WHITE);
      for (const q of [-1, 1]) if (p.get(x + (h ? 0 : q), y + (h ? q : 0)) !== C.WHITE) p.set(x + (h ? 0 : q), y + (h ? q : 0), C.MINT);
    }
  }
  for (const [i, j, up] of [[1, 0, 1], [4, 0, 0], [1, 2, 1], [4, 3, 1]] as const) for (let k = -3; k <= 3; k++) { p.set(cx(i) + k, cy(j) + (up ? -k : k), C.WHITE); p.set(cx(i) + k + 1, cy(j) + (up ? -k : k), C.S7); }
  frameBox(p, 10, 100, 172, 25, C.S5, C.VOID);
  text5(p, 'Bitte sehen Sie nicht direkt in den', 15, 103, C.S9);
  const x = text5(p, 'Teststrahl. ', 15, 113, C.S9);
  text5(p, 'Er sieht zurück.', x, 113, C.WHITE);
}
/** The starting field: a hole, and somebody looks out of it. */
function loch(p: Pix, x: number, y: number): void {
  p.ellipse(x + 0.5, y + 0.5, 9, 6, C.S5).ellipse(x + 0.5, y + 0.5, 8, 5, C.VOID).ellipse(x + 0.5, y + 0.5, 4.6, 4.4, C.G2).ellipse(x + 0.5, y + 0.5, 3.6, 3.4, C.MINT).ellipse(x + 0.5, y + 0.5, 1.6, 1.6, C.VOID);
  p.rect(x - 2, y - 2, 2, 2, C.WHITE);
}
export function kammerVorn(g: G): void {
  g.drawImage(layer(W, H, (p) => { seite(p); loch(p, cx(0), cy(2)); }), 0, 0);
  kopf(g, 'LOGO', 21, 17, 13.4);
}

const DIM: Record<number, number> = { [C.WHITE]: C.S8, [C.S10]: C.S7, [C.S9]: C.S6, [C.S8]: C.S6, [C.S7]: C.S5, [C.S6]: C.S5, [C.S5]: C.S4, [C.S4]: C.S4, [C.S3]: C.S3, [C.MINT]: C.G2, [C.CYAN]: C.MINT, [C.G2]: C.G2, [C.G1]: C.G1, [C.G0]: C.G0, [C.RED]: C.RED_D, [C.SALMON]: C.RED_D, [C.BR0]: C.S3, [C.S2]: C.S3, [C.S1]: C.S2, [C.VOID]: C.S1 };
const FLOOR = 110;
export function kammer(g: G): void {
  const front = new Pix(W, H); seite(front);
  const hx = W - 1 - cx(0); const hy = cy(2);
  g.drawImage(layer(W, H, (p) => {
    p.rect(0, 0, W, H, C.S1);
    // The page from behind: everything the wrong way round, and the light only shines through.
    p.each(3, 1, 186, FLOOR - 1, (x, y) => { const c = front.get(W - 1 - x, y); return DIM[c] ?? c; });
    p.each(3, 1, 186, FLOOR - 1, (x, y) => (fbm(x * 0.4, y * 0.5, 72, 2) > 0.66 && bayer(x, y) < 0.4 ? C.S3 : undefined));
    // The headline hangs on boards. From behind they say something else, in small black and red letters.
    p.each(60, 28, 86, 19, (x, y) => ((x + y) % 7 === 0 ? C.S3 : C.S2));
    for (const [t, x0, y0, ink] of [['NOCH EINE', 83, 29, C.VOID], ['RUNDE MIT DIR ?', 68, 38, C.RED_D]] as const) {
      p.rect(x0 - 1, y0 - 1, t.length * 5 + 2, 9, C.VOID);
      [...t].forEach((c, i) => { p.rect(x0 + i * 5, y0, 5, 7, i % 2 ? C.PEACH : C.WHITE).rect(x0 + i * 5, y0 + 6, 5, 1, C.S9); if (c !== ' ') p.text(c, x0 + i * 5 + 1, y0 + 1, ink); });
    }
    // The light that does not go through the hole.
    p.each(hx - 26, hy - 22, 52, 44, (x, y) => { const d = Math.hypot((x - hx) / 26, (y - hy) / 21); return d < 1 && (1 - d) * (1 - d) > bayer(x, y) * 0.8 ? (d < 0.3 ? C.CYAN : d < 0.55 ? C.MINT : d < 0.78 ? C.G2 : C.G1) : undefined; });
    p.ellipse(hx + 0.5, hy + 0.5, 7, 6, C.WHITE).ellipse(hx - 0.5, hy + 0.5, 6, 5, C.VOID);
    // Battens and nails: the whole page is a piece of scenery.
    const latte = (x: number, y: number, w: number, h: number) => { p.each(x, y, w, h, (px, py) => quantize(0.56 + (fbm(px * (w > h ? 0.09 : 0.6), py * (w > h ? 0.6 : 0.09), 73, 2) - 0.5) * 0.4 - (w > h ? (py - y) / h : (px - x) / w) * 0.2, [C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE], px, py)); p.rect(x - 1, y - 1, w + 2, 1, C.VOID).rect(x - 1, y + h, w + 2, 1, C.VOID).rect(x - 1, y, 1, h, C.VOID).rect(x + w, y, 1, h, C.VOID); };
    latte(148, 0, 5, FLOOR); latte(0, 0, 5, FLOOR); latte(187, 0, 5, FLOOR); latte(0, 99, W, 5); latte(0, 0, W, 4);
    for (const [x, y] of [[2, 1], [2, 101], [150, 1], [150, 101], [189, 1], [189, 101]] as const) { p.set(x, y, C.S10); p.set(x + 1, y + 1, C.S4); }
    // Little cranks on the four mirrors.
    for (const [i, j] of [[1, 0], [4, 0], [1, 2], [4, 3]] as const) { const x = W - 1 - cx(i); const y = cy(j); p.ellipse(x + 0.5, y + 0.5, 3, 3, C.VOID).ellipse(x + 0.5, y + 0.5, 2.2, 2.2, C.S9); p.line(x, y, x + 5, y + 2, C.S10).rect(x + 5, y + 1, 2, 5, C.VOID).rect(x + 5, y + 2, 2, 3, C.AMBER); }
    // Stage floor.
    p.each(0, FLOOR, W, H - FLOOR, (x, y) => { const v = (y - FLOOR) / (H - FLOOR); const k = (x - 96) / (16 + v * 10) + 40; return k % 1 < 0.06 ? C.BR0 : quantize(0.62 - v * 0.14 + (hash2(Math.floor(k), 3, 5) - 0.5) * 0.24 + (fbm(x * 0.3, y * 0.05, 74, 2) - 0.5) * 0.2, [C.BR0, C.BR1, C.BR2, C.BR3], x, y); });
    p.rect(0, FLOOR, W, 1, C.VOID);
    // His tower: a crate, an old monitor, a filing box.
    kiste(p, 156, 50, 28, 15, 3);
    p.rect(158, 65, 25, 20, C.VOID).block(159, 66, 23, 18, C.S6, C.S8, C.S4).rect(162, 68, 14, 12, C.S1).rect(163, 69, 12, 10, C.S2).rect(163, 69, 5, 1, C.S7).rect(179, 70, 1, 1, C.RED).rect(178, 74, 2, 4, C.S4);
    kiste(p, 154, 86, 31, 27, 9, [C.S3, C.S5, C.S6, C.S8]);
    p.rect(162, 93, 15, 8, C.VOID).rect(163, 94, 13, 6, C.S10).rect(164, 96, 9, 1, C.S6);
    // The stepladder.
    p.line(123, 115, 126, 93, C.VOID).line(124, 115, 127, 93, C.S10).line(125, 115, 128, 93, C.S7).line(144, 115, 141, 93, C.VOID).line(143, 115, 140, 93, C.S8).line(142, 115, 139, 93, C.S6);
    p.rect(125, 100, 18, 2, C.S9).rect(125, 102, 18, 1, C.VOID).rect(124, 107, 20, 2, C.S9).rect(124, 109, 20, 1, C.VOID);
    p.rect(124, 91, 19, 1, C.VOID).rect(124, 92, 19, 3, C.S10).rect(124, 94, 19, 1, C.S6).rect(124, 95, 19, 1, C.VOID);
    schildchen(p, 'BITTE LEISE', 10, 9, C.OCHRE, C.VOID);
    // The paint has run a little, under three of the letters.
    p.rect(18, 16, 1, 1, C.VOID).rect(38, 16, 1, 2, C.VOID).rect(54, 16, 1, 4, C.VOID).rect(54, 21, 1, 1, C.OCHRE);
    // A mirror against the wall, and in it a coat stand that is not in the picture itself.
    p.rect(48, 55, 32, 45, C.VOID).block(49, 56, 30, 43, C.S7, C.S10, C.S5).each(52, 59, 24, 37, (x, y) => ((x + y) % 23 < 3 ? C.S6 : quantize(0.5 - (y - 59) * 0.008, [C.S2, C.S3, C.S4, C.S5], x, y)));
    p.rect(63, 63, 2, 33, C.BR4).rect(63, 63, 1, 33, C.OCHRE).rect(57, 67, 14, 1, C.BR4).rect(57, 65, 1, 2, C.BR4).rect(70, 65, 1, 2, C.BR4);
    p.rect(58, 60, 12, 2, C.S1).rect(61, 57 + 2, 6, 2, C.S1).rect(61, 61, 6, 1, C.RED_D);
    p.rect(66, 69, 7, 17, C.G1).rect(66, 69, 2, 17, C.G2).rect(71, 72, 2, 11, C.G0);
    // A bucket in front of the tower.
    p.each(161, 113, 17, 12, (x, y) => { const half = 7.6 - (y - 113) * 0.2; const u = (x - 169) / half; return Math.abs(u) > 1 ? undefined : Math.abs(u) > 0.86 || y === 124 || y === 113 ? C.VOID : y === 114 ? C.S10 : u < -0.4 ? C.S9 : u < 0.2 ? C.S7 : C.S5; });
    p.line(162, 113, 166, 108, C.S8).line(166, 108, 172, 108, C.S8).line(172, 108, 176, 113, C.S6);
    // The cable of the microphone, straight into the page.
    for (let x = 12; x < 48; x++) p.set(x, 122 + Math.sin(x * 0.24) * 2.2, C.S6);
    p.line(12, 122, 9, 104, C.S6);
  }), 0, 0);
  pruefer(g, { back: true, mirror: true, rod: 5, rodA: 1.0, far: 1.3, near: 0.3 }, 171, 49);
  // R-3MI on the ladder: he is the test beam.
  drawActor(g, 'r3mi', 'lampe_sw', 0.6, 134, 93);
  g.drawImage(layer(W, H, (p) => {
    // The light from the torch to the hole.
    const lx = hx + 13; const ly = hy + 1;
    p.each(hx, hy - 6, 14, 14, (x, y) => { const v = (lx - x) / 13; const w = 2.4 + v * 3.4; const d = Math.abs(y + 0.5 - ly - 0.5) / w; return d < 1 && 1.15 - d * 0.9 > bayer(x, y) ? (d < 0.45 ? C.WHITE : d < 0.8 ? C.CYAN : C.MINT) : undefined; });
    // The torch, from the side: lens, head, handle.
    p.rect(lx, ly - 4, 5, 9, C.VOID).rect(lx + 5, ly - 3, 10, 7, C.VOID);
    p.rect(lx, ly - 3, 1, 7, C.WHITE).rect(lx + 1, ly - 3, 3, 7, C.S8).rect(lx + 1, ly - 3, 3, 2, C.S10).rect(lx + 1, ly + 2, 3, 2, C.S6);
    p.rect(lx + 4, ly - 2, 10, 5, C.RED).rect(lx + 4, ly - 2, 10, 1, C.SALMON).rect(lx + 4, ly + 2, 10, 1, C.RED_D).rect(lx + 7, ly - 2, 2, 1, C.WHITE);
    // His hand around it.
    p.rect(lx + 9, ly - 3, 4, 7, C.VOID).rect(lx + 10, ly - 2, 2, 5, C.S7).rect(lx + 10, ly - 2, 1, 5, C.S9);
    // V-TGM's text on a music stand.
    p.line(63, 122, 63, 106, C.S7).line(64, 122, 64, 106, C.S4).line(63, 119, 58, 124, C.S7).line(64, 119, 69, 124, C.S5);
    p.rect(55, 93, 18, 15, C.VOID).rect(56, 94, 16, 13, C.WHITE).rect(56, 106, 16, 1, C.S8);
    for (let k = 0; k < 4; k++) p.rect(58, 96 + k * 3, k === 3 ? 6 : 12, 1, k === 3 ? C.RED : C.S7);
    mikro(p, 48, 125, 12);
  }), 0, 0);
  drawActor(g, 'vtgm', 'idle_se', 0, 29, 124);
}
