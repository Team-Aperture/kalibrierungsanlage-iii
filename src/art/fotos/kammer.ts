/**
 * KA-I, Kammer 04. The front is the page as everybody knows it, with somebody sitting where the
 * logo belongs. The back is the oldest photo in the inspector's satchel, and nearly everything
 * in Kapitel 4 is about how it can exist.
 */

import { drawActor } from '../../film/cast';
import { bayer, fbm, hash2, layer, Pix, quantize } from '../../film/raster';
import { KAMMER } from '../rooms/k4/rasterbild';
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
/** Where the beam goes on the page: round four corners and into the receiver, right below the place where it started. */
export const WEG: readonly (readonly [number, number])[] = [[cx(0), cy(2)], [cx(1), cy(2)], [cx(1), cy(0)], [cx(4), cy(0)], [cx(4), cy(3)], [cx(0), cy(3)]];
/** The four little mirrors it bounces off; `up` leans to the right. */
export const SPIEGEL: readonly { x: number; y: number; up: boolean }[] = ([[1, 2, 1], [1, 0, 1], [4, 0, 0], [4, 3, 1]] as const).map(([i, j, up]) => ({ x: cx(i), y: cy(j), up: !!up }));
/** The hole in the wall, which on the page is only the starting field. */
export const LOCH = { x: cx(0), y: cy(2) };
/** Every dot of the beam; `f` says whether it runs across or down. */
export function strahl(weg: readonly (readonly [number, number])[], f: (x: number, y: number, quer: boolean) => void): void {
  weg.slice(1).forEach(([c, d], k) => {
    const [a, b] = weg[k];
    const m = Math.max(1, Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= m; i++) f(a + ((c - a) * i) / m, b + ((d - b) * i) / m, a !== c);
  });
}
/** White in the middle, red at its edges: the page let every cell on the way glow red. */
export function malStrahl(p: Pix, weg: readonly (readonly [number, number])[]): void {
  strahl(weg, (x, y, h) => {
    p.set(x, y, C.WHITE);
    for (const q of [-1, 1]) if (p.get(x + (h ? 0 : q), y + (h ? q : 0)) !== C.WHITE) p.set(x + (h ? 0 : q), y + (h ? q : 0), C.RED);
  });
}
export function spiegel(p: Pix, m: { x: number; y: number }, up: boolean): void {
  for (let k = -3; k <= 3; k++) {
    p.set(m.x + k, m.y + (up ? -k : k), C.WHITE);
    p.set(m.x + k + 1, m.y + (up ? -k : k), C.S7);
  }
}
/** Walls and the receiver, as the puzzle has them: (row, column). */
const WAENDE: ReadonlyArray<readonly [number, number]> = KAMMER.waende.map((z) => [z.r, z.c] as const);
const EMPF = KAMMER.kern!;
/**
 * The receiver at the end of the way, the cell the page called „Core“. `k`: 1 the beam has
 * arrived, 2 „der schwarze Kern reagiert“, which on the page was a sentence and here is a cell
 * that is bright for a moment.
 */
export function kern(p: Pix, k: 1 | 2): void {
  const x = GX + EMPF.c * PX;
  const y = GY + EMPF.r * PY;
  frameBox(p, x, y, CW, CH, k === 2 ? C.WHITE : C.SALMON, k === 2 ? C.RED : C.RED_D);
  p.rect(x + 5, y + 2, 5, 4, C.WHITE);
  if (k === 2) for (const [dx, dy] of [[-2, -2], [CW + 1, -2], [-2, CH + 1], [CW + 1, CH + 1]] as const) p.set(x + dx, y + dy, C.SALMON);
}

/** The page as it looked in the browser. Without the beam and the sentence it is only waiting. */
export function seite(p: Pix, o: { strahl?: boolean; satz?: boolean } = { strahl: true, satz: true }): void {
  p.rect(0, 0, W, H, C.VOID);
  frameBox(p, 3, 1, 186, 126, C.S4, C.S1);
  p.rect(4, 2, 184, 30, C.S2).rect(4, 32, 184, 1, C.S4);
  text5(p, 'Die Kalibrierungsanlage', 40, 7, C.WHITE);
  text5(p, 'Testmünzen: 0 / 7', 40, 19, C.SALMON);
  text5(p, 'Kammer 04 // Strahlumleitung', 10, 36, C.MINT);
  button(p, 10, 47, 68, 'Strahl senden', C.RED, C.BR0, C.WHITE);
  button(p, 10, 63, 68, 'Zurücksetzen', C.S6, C.S3, C.S10);
  frameBox(p, 10, 79, 68, 17, C.G1, C.G0);
  // The receiver was in the last sector only, and the page kept count of the way there.
  text5(p, 'Route: ... → D', 14, 84, C.MINT);
  for (let j = 0; j < 5; j++)
    for (let i = 0; i < 6; i++) {
      const wand = WAENDE.some(([r, c]) => r === j && c === i);
      const empf = EMPF.r === j && EMPF.c === i;
      const start = KAMMER.start!.r === j && KAMMER.start!.c === i;
      frameBox(p, GX + i * PX, GY + j * PY, CW, CH, wand ? C.S6 : empf ? C.S9 : start ? C.S8 : i === 5 && j % 2 === 0 ? C.G2 : C.S4, wand ? C.VOID : empf ? C.S1 : start ? C.VOID : C.S2);
      // „Start“ stood in it. Here there is room for its first letter and a small arrow.
      if (start) p.rect(GX + 3, GY + j * PY + 2, 1, 5, C.S10).rect(GX + 4, GY + j * PY + 3, 1, 3, C.S10).rect(GX + 5, GY + j * PY + 4, 1, 1, C.S10);
      if (wand) p.rect(GX + i * PX + 5, GY + j * PY + 2, 5, 4, C.S4);
      if (empf) p.rect(GX + i * PX + 5, GY + j * PY + 2, 5, 4, C.S10);
    }
  // The arrows of the exits.
  for (const [i, j, r] of [[5, 0, ['..#..', '.###.', '..#..', '..#..']], [5, 2, ['..#..', '...#.', '#####', '...#.', '..#..']], [5, 4, ['..#..', '..#..', '.###.', '..#..']]] as const)
    r.forEach((q, y) => [...q].forEach((c, x) => c === '#' && p.set(cx(i) - 2 + x, cy(j) - 2 + y, C.G2)));
  if (o.strahl) {
    malStrahl(p, WEG);
    for (const m of SPIEGEL) spiegel(p, m, m.up);
  }
  frameBox(p, 10, 100, 172, 25, C.S5, C.VOID);
  if (o.satz) satz(p, 99);
}
const SATZ = [['Bitte sehen Sie nicht direkt in den', 103], ['Teststrahl. ', 113], ['Er sieht zurück.', 113]] as const;
export const SATZ_LANG = SATZ.reduce((n, [t]) => n + t.length, 0);
/** V-TGM's sentence, as far as `n` letters. */
export function satz(p: Pix, n: number): void {
  const a = SATZ.map(([t], i) => t.slice(0, Math.max(0, n - SATZ.slice(0, i).reduce((m, [q]) => m + q.length, 0))));
  text5(p, a[0], 15, SATZ[0][1], C.S9);
  text5(p, a[1], 15, SATZ[1][1], C.S9);
  text5(p, a[2], 15 + width5(SATZ[1][0]) + 1, SATZ[2][1], C.WHITE);
}
/** What the page says while nothing happens. */
export function bereit(p: Pix): void {
  text5(p, 'Strahlsystem bereit.', 15, 103, C.S9);
}
/**
 * The starting field. Behind the wall it is a hole, and somebody holds a torch to it; on the
 * page it was a field like the others, and glowed red like every field the beam ran through.
 */
export function loch(p: Pix, x: number, y: number, an: boolean): void {
  if (!an) return;
  frameBox(p, x - 7, y - 4, CW, CH, C.RED, C.RED_D);
  p.rect(x - 1, y - 1, 3, 3, C.WHITE);
}
export function kammerVorn(g: G): void {
  g.drawImage(layer(W, H, (p) => { seite(p); kern(p, 2); loch(p, LOCH.x, LOCH.y, true); }), 0, 0);
  kopf(g, 'LOGO', 21, 17, 13.4);
}

const DIM: Record<number, number> = { [C.WHITE]: C.S8, [C.S10]: C.S7, [C.S9]: C.S6, [C.S8]: C.S6, [C.S7]: C.S5, [C.S6]: C.S5, [C.S5]: C.S4, [C.S4]: C.S4, [C.S3]: C.S3, [C.MINT]: C.G2, [C.CYAN]: C.MINT, [C.G2]: C.G2, [C.G1]: C.G1, [C.G0]: C.G0, [C.RED]: C.RED_D, [C.SALMON]: C.RED_D, [C.BR0]: C.S3, [C.S2]: C.S3, [C.S1]: C.S2, [C.VOID]: C.S1, [C.PEACH]: C.BR3 };
/** The floor of the stage begins here. */
export const FLOOR = 110;
const HX = W - 1 - LOCH.x;
const HY = LOCH.y;
/** The hole as seen from behind. */
export const HINTEN_LOCH = { x: HX, y: HY };

// ---------------------------------------------------------------- the pieces of the stage

/** The page `front` from behind: everything the wrong way round, and the light only shines through. */
export function rueckseite(p: Pix, front: Pix): void {
  p.each(3, 1, 186, FLOOR - 1, (x, y) => {
    const c = front.get(W - 1 - x, y);
    return DIM[c] ?? c;
  });
  p.each(3, 1, 186, FLOOR - 1, (x, y) => (fbm(x * 0.4, y * 0.5, 72, 2) > 0.66 && bayer(x, y) < 0.4 ? C.S3 : undefined));
}
/** The headline hangs on boards. From behind they say something else, in small black and red letters. */
export function bretter(p: Pix): void {
  p.each(60, 28, 86, 19, (x, y) => ((x + y) % 7 === 0 ? C.S3 : C.S2));
  for (const [t, x0, y0, ink] of [['NOCH EINE', 83, 29, C.VOID], ['RUNDE MIT DIR ?', 68, 38, C.RED_D]] as const) {
    p.rect(x0 - 1, y0 - 1, t.length * 5 + 2, 9, C.VOID);
    [...t].forEach((c, i) => {
      p.rect(x0 + i * 5, y0, 5, 7, i % 2 ? C.PEACH : C.WHITE).rect(x0 + i * 5, y0 + 6, 5, 1, C.S9);
      if (c !== ' ') p.text(c, x0 + i * 5 + 1, y0 + 1, ink);
    });
  }
}
/** The hole, and the light that does not go through it. */
export function lochHinten(p: Pix, an: boolean): void {
  if (an)
    p.each(HX - 26, HY - 22, 52, 44, (x, y) => {
      const d = Math.hypot((x - HX) / 26, (y - HY) / 21);
      return d < 1 && (1 - d) * (1 - d) > bayer(x, y) * 0.8 ? (d < 0.3 ? C.CYAN : d < 0.55 ? C.MINT : d < 0.78 ? C.G2 : C.G1) : undefined;
    });
  p.ellipse(HX + 0.5, HY + 0.5, 7, 6, an ? C.WHITE : C.S6).ellipse(HX - 0.5, HY + 0.5, 6, 5, C.VOID);
}
function latte(p: Pix, x: number, y: number, w: number, h: number): void {
  p.each(x, y, w, h, (px, py) => quantize(0.56 + (fbm(px * (w > h ? 0.09 : 0.6), py * (w > h ? 0.6 : 0.09), 73, 2) - 0.5) * 0.4 - (w > h ? (py - y) / h : (px - x) / w) * 0.2, [C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE], px, py));
  p.rect(x - 1, y - 1, w + 2, 1, C.VOID).rect(x - 1, y + h, w + 2, 1, C.VOID).rect(x - 1, y, 1, h, C.VOID).rect(x + w, y, 1, h, C.VOID);
}
/** Battens and nails: the whole page is a piece of scenery. */
export function latten(p: Pix): void {
  latte(p, 148, 0, 5, FLOOR);
  latte(p, 0, 0, 5, FLOOR);
  latte(p, 187, 0, 5, FLOOR);
  latte(p, 0, 99, W, 5);
  latte(p, 0, 0, W, 4);
  for (const [x, y] of [[2, 1], [2, 101], [150, 1], [150, 101], [189, 1], [189, 101]] as const) {
    p.set(x, y, C.S10);
    p.set(x + 1, y + 1, C.S4);
  }
}
/** The little crank behind a mirror, with its yellow handle; `a` is how far it has been turned. */
export function kurbel(p: Pix, m: { x: number; y: number }, a = 0.38): void {
  const x = W - 1 - m.x;
  const hx = Math.round(x + Math.cos(a) * 5.4);
  const hy = Math.round(m.y + Math.sin(a) * 5.4);
  p.ellipse(x + 0.5, m.y + 0.5, 3, 3, C.VOID).ellipse(x + 0.5, m.y + 0.5, 2.2, 2.2, C.S9);
  p.line(x, m.y, hx, hy, C.S10).rect(hx, hy - 1, 2, 5, C.VOID).rect(hx, hy, 2, 3, C.AMBER);
}
export function dielen(p: Pix): void {
  p.each(0, FLOOR, W, H - FLOOR, (x, y) => {
    const v = (y - FLOOR) / (H - FLOOR);
    const k = (x - 96) / (16 + v * 10) + 40;
    return k % 1 < 0.06 ? C.BR0 : quantize(0.62 - v * 0.14 + (hash2(Math.floor(k), 3, 5) - 0.5) * 0.24 + (fbm(x * 0.3, y * 0.05, 74, 2) - 0.5) * 0.2, [C.BR0, C.BR1, C.BR2, C.BR3], x, y);
  });
  p.rect(0, FLOOR, W, 1, C.VOID);
}
/** His tower: a crate, an old monitor, a filing box. */
export function turm(p: Pix): void {
  kiste(p, 156, 50, 28, 15, 3);
  p.rect(158, 65, 25, 20, C.VOID).block(159, 66, 23, 18, C.S6, C.S8, C.S4).rect(162, 68, 14, 12, C.S1).rect(163, 69, 12, 10, C.S2).rect(163, 69, 5, 1, C.S7).rect(179, 70, 1, 1, C.RED).rect(178, 74, 2, 4, C.S4);
  kiste(p, 154, 86, 31, 27, 9, [C.S3, C.S5, C.S6, C.S8]);
  p.rect(162, 93, 15, 8, C.VOID).rect(163, 94, 13, 6, C.S10).rect(164, 96, 9, 1, C.S6);
}
export function leiter(p: Pix): void {
  p.line(123, 115, 126, 93, C.VOID).line(124, 115, 127, 93, C.S10).line(125, 115, 128, 93, C.S7).line(144, 115, 141, 93, C.VOID).line(143, 115, 140, 93, C.S8).line(142, 115, 139, 93, C.S6);
  p.rect(125, 100, 18, 2, C.S9).rect(125, 102, 18, 1, C.VOID).rect(124, 107, 20, 2, C.S9).rect(124, 109, 20, 1, C.VOID);
  p.rect(124, 91, 19, 1, C.VOID).rect(124, 92, 19, 3, C.S10).rect(124, 94, 19, 1, C.S6).rect(124, 95, 19, 1, C.VOID);
}
/** The sign on two nails. The paint has run a little, under three of the letters. */
export function leise(p: Pix): void {
  schildchen(p, 'BITTE LEISE', 10, 9, C.OCHRE, C.VOID);
  p.rect(18, 16, 1, 1, C.VOID).rect(38, 16, 1, 2, C.VOID).rect(54, 16, 1, 4, C.VOID).rect(54, 21, 1, 1, C.OCHRE);
}
/** A mirror against the wall, and in it a coat stand that is not in the picture itself. */
export function wandspiegel(p: Pix): void {
  p.rect(48, 55, 32, 45, C.VOID).block(49, 56, 30, 43, C.S7, C.S10, C.S5).each(52, 59, 24, 37, (x, y) => ((x + y) % 23 < 3 ? C.S6 : quantize(0.5 - (y - 59) * 0.008, [C.S2, C.S3, C.S4, C.S5], x, y)));
  p.rect(63, 63, 2, 33, C.BR4).rect(63, 63, 1, 33, C.OCHRE).rect(57, 67, 14, 1, C.BR4).rect(57, 65, 1, 2, C.BR4).rect(70, 65, 1, 2, C.BR4);
  p.rect(58, 60, 12, 2, C.S1).rect(61, 59, 6, 2, C.S1).rect(61, 61, 6, 1, C.RED_D);
  p.rect(66, 69, 7, 17, C.G1).rect(66, 69, 2, 17, C.G2).rect(71, 72, 2, 11, C.G0);
}
export function eimer(p: Pix): void {
  p.each(161, 113, 17, 12, (x, y) => {
    const u = (x - 169) / (7.6 - (y - 113) * 0.2);
    return Math.abs(u) > 1 ? undefined : Math.abs(u) > 0.86 || y === 124 || y === 113 ? C.VOID : y === 114 ? C.S10 : u < -0.4 ? C.S9 : u < 0.2 ? C.S7 : C.S5;
  });
  p.line(162, 113, 166, 108, C.S8).line(166, 108, 172, 108, C.S8).line(172, 108, 176, 113, C.S6);
}
/** The torch from the side, with the ribbon of a present, and R-3MI's hand around it. */
export function taschenlampe(p: Pix, an: boolean): void {
  const lx = HX + 13;
  const ly = HY + 1;
  if (an)
    p.each(HX, HY - 6, 14, 14, (x, y) => {
      const w = 2.4 + ((lx - x) / 13) * 3.4;
      const d = Math.abs(y - ly) / w;
      return d < 1 && 1.15 - d * 0.9 > bayer(x, y) ? (d < 0.45 ? C.WHITE : d < 0.8 ? C.CYAN : C.MINT) : undefined;
    });
  p.rect(lx, ly - 4, 5, 9, C.VOID).rect(lx + 5, ly - 3, 10, 7, C.VOID);
  p.rect(lx, ly - 3, 1, 7, an ? C.WHITE : C.S9).rect(lx + 1, ly - 3, 3, 7, C.S8).rect(lx + 1, ly - 3, 3, 2, C.S10).rect(lx + 1, ly + 2, 3, 2, C.S6);
  p.rect(lx + 4, ly - 2, 10, 5, C.RED).rect(lx + 4, ly - 2, 10, 1, C.SALMON).rect(lx + 4, ly + 2, 10, 1, C.RED_D).rect(lx + 7, ly - 2, 2, 1, C.WHITE);
  ['##...##', '#.###.#', '.#.#.#.', '#.....#'].forEach((z, j) => [...z].forEach((q, i) => q === '#' && p.set(lx + 3 + i, ly + 3 + j, j === 1 && i === 3 ? C.AMBER : j === 3 ? C.S9 : C.WHITE)));
  p.set(lx + 6, ly + 5, C.AMBER);
  p.rect(lx + 9, ly - 3, 4, 7, C.VOID).rect(lx + 10, ly - 2, 2, 5, C.S7).rect(lx + 10, ly - 2, 1, 5, C.S9);
}
/** V-TGM's text on a music stand. */
export function notenstaender(p: Pix, dx = 0): void {
  p.line(63 + dx, 122, 63 + dx, 106, C.S7).line(64 + dx, 122, 64 + dx, 106, C.S4).line(63 + dx, 119, 58 + dx, 124, C.S7).line(64 + dx, 119, 69 + dx, 124, C.S5);
  p.rect(55 + dx, 93, 18, 15, C.VOID).rect(56 + dx, 94, 16, 13, C.WHITE).rect(56 + dx, 106, 16, 1, C.S8);
  for (let k = 0; k < 4; k++) p.rect(58 + dx, 96 + k * 3, k === 3 ? 6 : 12, 1, k === 3 ? C.RED : C.S7);
}

/** The cable of the microphone, straight into the page. */
export function kabel(p: Pix): void {
  for (let x = 12; x < 48; x++) p.set(x, 122 + Math.sin(x * 0.24) * 2.2, C.S6);
  p.line(12, 122, 9, 104, C.S6);
}
/** Whoever presses the shutter has a sleeve in front of the lens: out of focus, and yellow. */
export function aermel(p: Pix, dx = 0, dy = 0): void {
  p.each(170, 100, 22, 28, (x, y) => {
    const d = (x - dx - 175) * 0.84 + (y - dy - 127) * 0.54;
    if (d < 0) return undefined;
    if (d < 3.4 && d / 3.4 < bayer(x, y)) return undefined;
    const saum = d > 4.4 && d < 6;
    return saum ? C.BR3 : quantize(0.5 + (fbm((x - dx) * 0.22, (y - dy) * 0.22, 91, 2) - 0.5) * 0.5 + (d > 6 ? 0.1 : -0.06), [C.BR3, C.BR4, C.OCHRE, C.OCHRE, C.AMBER], x, y);
  });
}
/** Where he sits, and how he holds the mirror when it counts. */
export const OBEN = { x: 171, y: 49, pose: { back: true, mirror: true, rod: 5, rodA: 1.0, far: 1.3, near: 0.3 } } as const;

export const mikrofon = (p: Pix): void => mikro(p, 48, 125, 12);

/** The oldest photo in the satchel. */
export function kammer(g: G): void {
  const front = new Pix(W, H);
  seite(front);
  kern(front, 2);
  g.drawImage(
    layer(W, H, (p) => {
      p.rect(0, 0, W, H, C.S1);
      rueckseite(p, front);
      bretter(p);
      lochHinten(p, true);
      latten(p);
      for (const m of SPIEGEL) kurbel(p, m);
      dielen(p);
      turm(p);
      leiter(p);
      leise(p);
      wandspiegel(p);
      eimer(p);
      kabel(p);
    }),
    0,
    0,
  );
  pruefer(g, OBEN.pose, OBEN.x, OBEN.y);
  // R-3MI on the ladder: he is the test beam.
  drawActor(g, 'r3mi', 'lampe_sw', 0.6, 134, 93);
  g.drawImage(
    layer(W, H, (p) => {
      taschenlampe(p, true);
      notenstaender(p);
      mikrofon(p);
    }),
    0,
    0,
  );
  drawActor(g, 'vtgm', 'idle_se', 0, 29, 124);
  g.drawImage(layer(W, H, (p) => aermel(p)), 0, 0);
}
