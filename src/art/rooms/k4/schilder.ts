/**
 * Art for chapter 4, place 3 – SCHILDERLAGER. Z0TTL-77 has never thrown one away. The ones that
 * went wrong hang from the ceiling, so that at least they get to see something.
 */

import { SL, type Box3 } from '../../../content/rooms/k4.layout';
import { fbm, hash2 } from '../../../core/rng';
import { glyphBits } from '../../font';
import { buildShell, concrete, edgeGateBoxes, edgeGatePart, lamp, lighting, planks, spot, surfaceFor, table, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, steel } from '../../shaders';
import { FACE, TAG, type Shader, type Surface } from '../../surface';
import { eimer, haengeSchild, latte, leuchte, male, schildFlaeche, torBalken, type SchildLook } from './teile';

const { L, W, H } = SL;
const common = [
  spot(122, 96, 170, [0, -0.1, -1], 260, 2.6, 'neutral', 0.8, 0.4),
  lamp(100, 50, 84, 150, 1.5, 'neutral'),
  lamp(200, 50, 84, 140, 1.7, 'neutral'),
  lamp(60, 140, 90, 150, 1.4, 'neutral'),
  lamp(150, 150, 110, 240, 1.2, 'neutral', { wrap: 0.8 }),
];
export const SL_LIGHTING: Record<string, LightingState> = { an: lighting('an', 0.52, common) };

const ROT = { farbe: C.RED, tinte: C.WHITE, rand: C.WHITE };
const GELB = { farbe: C.AMBER, tinte: C.VOID, rand: C.BR1 };
const GRUEN = { farbe: C.G2, tinte: C.WHITE, rand: C.WHITE };
const WEISS = { farbe: C.WHITE, tinte: C.VOID, rand: C.RED };
const TUERKIS = { farbe: C.MINT, tinte: C.VOID, rand: C.G1 };

/** Every inch of the back wall. */
const TEXTE = ['ZIEHEN', 'DRÜCKEN', 'EINGANG', 'AUSGANG', 'NOTEINGANG', 'OBEN', 'UNTEN', 'HIER', 'DA', 'DORT', 'GANZ DORT', 'JA', 'NEIN', 'JEIN', 'WEITER', 'STOPP', 'GLEICH', 'SPÄTER', 'BALD', 'RUHE', 'LAUT', 'PAUSE', 'ACHTUNG', 'VORSICHT', 'NACHSICHT', 'BITTE', 'DANKE', 'GERNE', 'LINKS', 'RECHTS', 'GERADE', 'FAST', '1', '2', '2A', '3', '4', 'VORN', 'HINTEN', 'KEIN SCHILD'];
/** Where „KEIN SCHILD“ hangs on the back wall. */
export const KEIN_SCHILD = { x: 188, z: 97 };
interface Wandschild { x: number; z: number; w: number; h: number; l: SchildLook }
const WAND: Wandschild[] = (() => {
  const out: Wandschild[] = [];
  let k = 0;
  for (let r = 0; r < 6; r++) {
    let x = 8 + hash2(r, 1, 4310) * 6;
    const z = 40 + r * 14.5;
    while (x < L - 14) {
      const t = TEXTE[(k * 7 + r * 3) % TEXTE.length];
      const w = t.length * 4 + 7;
      if (x + w > L - 4) break;
      const h = 10 + Math.floor(hash2(k, 2, 4311) * 2);
      const stil = [ROT, GELB, GRUEN, WEISS, GELB, TUERKIS, ROT, WEISS][Math.floor(hash2(k, 3, 4312) * 8)];
      out.push({ x, z: z + (hash2(k, 4, 4313) - 0.5) * 3, w, h, l: { zeilen: [t], ...stil } });
      x += w + 2 + hash2(k, 5, 4314) * 5;
      k++;
    }
  }
  // One of them denies being here at all.
  const kein = out.find((t) => t.x > KEIN_SCHILD.x - 6 && Math.abs(t.z - KEIN_SCHILD.z) < 3)!;
  Object.assign(kein, { x: KEIN_SCHILD.x, w: 51, l: { zeilen: ['KEIN SCHILD'], ...WEISS } });
  return out;
})();

const TOPF = [C.RED, C.AMBER, C.MINT, C.WHITE, C.G2, C.SALMON, C.CYAN];
const floorShader: Shader = (f) => {
  concrete(f, 4320, 30);
  f.alb = 0.4 + (fbm(f.x * 0.05, f.y * 0.05, 4321, 3) - 0.5) * 0.2;
  if (f.x % 40 < 0.8 || f.y % 40 < 0.8) f.alb -= 0.12;
  // What has dripped over the years: mostly round, and mostly in front of the bench.
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = Math.floor(f.x / 17) + i;
    const cy = Math.floor(f.y / 17) + j;
    const nah = Math.max(0, 1 - Math.hypot((cx * 17 - 120) / 150, (cy * 17 - 44) / 90));
    if (hash2(cx, cy, 4322) > 0.3 + nah * 0.6) continue;
    const px = (cx + hash2(cx, cy, 4323)) * 17;
    const py = (cy + hash2(cx, cy, 4324)) * 17;
    const r = 1 + hash2(cx, cy, 4325) * 4.6;
    const d = Math.hypot(f.x - px, f.y - py) - Math.sin(Math.atan2(f.y - py, f.x - px) * 5 + cx) * r * 0.16;
    if (d < r || Math.hypot(f.x - px - r * 1.7, f.y - py + r * 0.8) < r * 0.28) male(f, TOPF[Math.floor(hash2(cx, cy, 4326) * TOPF.length)], 1.7);
  }
  return true;
};
const backShader: Shader = (f) => {
  if (f.z < 30) {
    concrete(f, 4327, 26);
    if (f.z > 28) f.alb = 0.2;
    return true;
  }
  // Pegboard, as far as one can still see it.
  planks(f, 4328, 60, 0.42);
  if (Math.hypot((f.x % 6) - 3, (f.z % 6) - 3) < 0.8) f.alb = 0.14;
  for (const t of WAND) {
    const u = f.x - t.x;
    const v = f.z - t.z;
    if (u > 1 && u < t.w + 1.4 && v > -1.4 && v < t.h - 1 && !(u >= 0 && u <= t.w && v >= 0 && v <= t.h)) f.alb = 0.1;
    // White writing needs a board that stays dark under the lamps: in the bright middle of the wall red
    // and green would otherwise turn salmon and mint, and the word on them would be gone.
    if (schildFlaeche(f, u, v, t.w, t.h, t.l, t.l.tinte === C.WHITE ? 3 : 1.75)) return true;
  }
  return true;
};
/** The one sheet in here that everybody ought to read. */
const REGELN: Array<[number, string]> = [[C.RED, 'SCHIEF'], [C.AMBER, 'SPÄTER'], [C.G2, 'HÄNGT']];
const leftShader: Shader = (f) => {
  concrete(f, 4329, 30);
  const u = f.u - 6;
  const v = f.z - 26;
  if (u > 0 && u < 46 && v > 0 && v < 46) {
    male(f, u < 1 || v < 1 || u > 45 || v > 45 ? C.S6 : C.WHITE);
    f.emi = u < 1 || v < 1 || u > 45 || v > 45 ? C.S6 : C.S10;
    REGELN.forEach(([c, t], i) => {
      // Left wall: u runs up the slope.
      const zz = 36 - i * 13;
      if (Math.hypot(u - 7, v - zz) < 4) f.emi = c;
      if (leftText(t, u - 14, v - zz)) f.emi = C.VOID;
    });
  }
  return true;
};
/** Letters on the left wall climb with it. */
function leftText(t: string, du: number, v: number): boolean {
  if (du < 0) return false;
  const gi = Math.floor(du / 4);
  if (gi >= t.length) return false;
  const gx = Math.floor(du - gi * 4);
  if (gx > 2) return false;
  const ly = Math.floor(2.5 - v - 0.5 * (du - gi * 4) + 0.5);
  return ly >= 0 && ly < 5 && glyphBits(t[gi])[ly * 3 + gx] === 1;
}

export function buildSchilderBg(): Surface {
  const s = buildShell({ L, W, H, floor: floorShader, back: backShader, left: leftShader });
  // A rail under the ceiling: everything that hangs here hangs on it.
  s.box(37, 0, H - 2, 39, W, H, (f) => (steel(f, 0.6, 4330), true));
  return s;
}

export const REGAL_BOX: Box3 = [SL.regal[0], SL.regal[1], 0, SL.regal[3], SL.regal[4], SL.regal[5]];
/** Sorted by colour, then by grief. */
export function buildRegal(): Surface {
  const [x0, y0, , x1, y1, z1] = SL.regal;
  const s = surfaceFor([REGAL_BOX]);
  for (const y of [y0, y0 + 40, y1 - 2]) s.box(x0, y, 0, x1, y + 2, z1, latte);
  for (const z of [2, 22, 42, z1 - 2]) s.box(x0, y0, z, x1, y1, z + 2, latte);
  for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) {
    let y = y0 + 4 + q * 40;
    let k = 0;
    while (y < y0 + 34 + q * 40) {
      const d = 1.4 + hash2(r * 7 + q, k, 4331) * 1.6;
      const h = 11 + hash2(r * 7 + q, k, 4332) * 6;
      const c = [C.RED, C.RED, C.AMBER, C.G2, C.WHITE, C.RED_D][Math.floor(hash2(r * 7 + q, k, 4333) * 6)];
      if (hash2(r * 7 + q, k, 4334) > 0.12) s.box(x0 + 2, y, 4 + r * 20, x1 - 1 - hash2(k, r, 4335) * 3, y + d, 4 + r * 20 + h, (f) => (male(f, c, 1.6), f.tag !== FACE.RIGHT && bevel(f, 0.2), true));
      y += d + 0.5;
      k++;
    }
  }
  return s;
}
export const BANK_BOX: Box3 = [SL.bank[0], SL.bank[1], 0, SL.bank[3], SL.bank[4], 40];
export function buildBank(): Surface {
  const [x0, y0, z0, x1, y1, z] = SL.bank;
  const s = surfaceFor([BANK_BOX]);
  table(s, [x0, y0, z0, x1, y1, z], (f) => {
    planks(f, 4340, 10, 0.5);
    if (hash2(Math.floor(f.x / 2), Math.floor(f.y / 2), 4341) > 0.9) male(f, TOPF[Math.floor(hash2(Math.floor(f.x / 2), Math.floor(f.y / 2), 4342) * TOPF.length)]);
    return true;
  });
  // Pots, brushes, a stencil of the letter E (there was a time when it was always missing).
  [[8, 8, C.RED], [17, 6, C.AMBER], [25, 9, C.G2]].forEach(([dx, dy, c]) => {
    s.cylV(x0 + dx, y0 + dy, 3.4, z, z + 6, (f) => (f.tag === TAG.CYL_TOP ? male(f, c) : f.v > 4.4 && hash2(Math.floor(f.u), 3, c) > 0.4 ? male(f, c) : (steel(f, 0.8, 4343), true)));
  });
  s.cylV(x0 + 36, y0 + 7, 2.8, z, z + 7, (f) => male(f, f.tag === TAG.CYL_TOP ? C.S3 : C.S9));
  for (const [dx, dy, c] of [[-1.4, 0, C.RED], [0.4, 0.8, C.WHITE], [1.6, -0.6, C.MINT]] as const) for (let k = 0; k < 9; k++) s.point(x0 + 36 + dx * (0.6 + k * 0.12), y0 + 7 + dy, z + 6 + k, k > 6 ? M.RED_PAINT : M.WOOD, k > 6 ? 0.8 : 0.7, k > 6 ? c : undefined);
  s.box(x0 + 42, y0 + 4, z, x0 + 58, y0 + 17, z + 1, (f) => (f.tag === FACE.TOP && f.u > 4 && f.u < 12 && f.v > 2 && f.v < 11 && (f.u < 6 || f.v < 4 || f.v > 9 || Math.abs(f.v - 6.5) < 1) ? male(f, C.S1) : male(f, C.OCHRE)));
  return s;
}
export const EIMER_BOX: Box3 = [SL.eimer[0], SL.eimer[1], 0, SL.eimer[3], SL.eimer[4], SL.eimer[5]];
export function buildEimer(): Surface {
  const s = surfaceFor([EIMER_BOX]);
  const [x0, y0] = SL.eimer;
  eimer(s, x0 + 5, y0 + 5, 4.6, 9, C.RED);
  eimer(s, x0 + 13, y0 + 7, 4.2, 8, C.MINT);
  eimer(s, x0 + 8, y0 + 14, 4.4, 8, C.AMBER);
  return s;
}
export type Stand = 'leer' | 'nass' | 'weg';
export const STAFF_BOX: Box3 = [SL.staffelei[0], SL.staffelei[1], 0, SL.staffelei[3], SL.staffelei[4], 60];
/** The easel: primed in the morning, wet at noon, empty in the afternoon. */
export function buildStaffelei(st: Stand): Surface {
  const [x0, y0, , x1, y1] = SL.staffelei;
  const s = surfaceFor([STAFF_BOX]);
  const m = (x0 + x1) / 2;
  for (let k = 0; k < 56; k++) for (const d of [-1, 1]) s.box(m + d * (13 - k * 0.2) - 1, y1 - 4 - k * 0.12, k, m + d * (13 - k * 0.2) + 1, y1 - 2.4 - k * 0.12, k + 1.1, (f) => (planks(f, 4350, 30, 0.6), true));
  for (let k = 0; k < 52; k++) s.box(m - 1, y0 + k * 0.18, k, m + 1, y0 + 1.6 + k * 0.18, k + 1.1, (f) => (planks(f, 4351, 30, 0.44), true));
  s.box(x0 + 1, y1 - 6, 20, x1 - 1, y1 - 1, 22, (f) => (planks(f, 4352, 30, 0.7), true));
  if (st === 'weg') return s;
  s.box(x0, y1 - 5, 22, x1, y1 - 3, 46, (f) => {
    if (f.tag !== FACE.LEFT) return male(f, st === 'leer' ? C.S9 : C.OCHRE);
    if (st === 'leer') return male(f, f.u < 1 || f.v < 1 || f.u > f.w - 1 || f.v > f.h - 1 ? C.S8 : C.WHITE);
    schildFlaeche(f, f.u, f.v, f.w, f.h, { zeilen: ['BITTE', 'LEISE'], farbe: C.OCHRE, tinte: C.VOID, rand: C.VOID });
    // Still wet: it runs a little.
    for (const [u, n] of [[8, 5], [15, 8], [21, 4]] as const) if (Math.abs(f.u - u) < 0.6 && f.v < 7 && f.v > 7 - n) f.emi = C.VOID;
    return true;
  });
  if (st === 'nass') for (const [dx, r] of [[-6, 2], [3, 3], [8, 1.6]] as const) s.disc(m + dx, y1 + 1, 0.3, r, (f) => male(f, C.OCHRE), TAG.CYL_TOP);
  return s;
}
export const HAUFEN_BOX: Box3 = [SL.haufen[0], SL.haufen[1], 0, SL.haufen[3], SL.haufen[4], SL.haufen[5]];
export function buildSchildhaufen(): Surface {
  const [x0, y0, , x1, y1] = SL.haufen;
  const s = surfaceFor([[x0 - 6, y0 - 6, 0, x1 + 6, y1 + 6, 26]]);
  const lagen: Array<[number, number, number, number, string, SchildLook]> = [
    [0, 4, 36, 20, 'HM', { zeilen: [], ...GELB }], [14, 0, 32, 18, 'NIE', { zeilen: [], ...ROT }], [2, 11, 36, 18, 'EY', { zeilen: [], ...WEISS }], [8, 6, 34, 17, 'OHA', { zeilen: [], ...ROT }],
  ];
  lagen.forEach(([dx, dy, w, h, t, l], i) => s.box(x0 + dx, y0 + dy, i * 2.4, x0 + dx + w, y0 + dy + h, i * 2.4 + 1.6, (f) => {
    if (f.tag !== FACE.TOP) return male(f, l.rand, 1.6);
    schildFlaeche(f, f.u, f.v, w, h, l, 1.7);
    // Lying flat, the letters lie flat as well; twice as large, so that one can still read them.
    const gu = Math.floor((f.u - (w - t.length * 8 + 2) / 2) / 2);
    const gv = Math.floor((f.v - h / 2 + 5) / 2);
    if (gu >= 0 && gu < t.length * 4 && gu % 4 < 3 && gv >= 0 && gv < 5 && glyphBits(t[Math.floor(gu / 4)])[gv * 3 + (gu % 4)]) leuchte(f, l.tinte);
    return true;
  }));
  return s;
}

/** The hanging ones. Each of them is wrong in its own way. */
export const HAENGT: SchildLook[] = [
  { zeilen: ['VORSICH', 'T'], ...ROT },
  { zeilen: ['LINGS'], ...ROT },
  { zeilen: ['BITTE', 'WEDEN'], ...ROT },
  { zeilen: ['NICHT', 'LESEN'], ...ROT },
  { zeilen: ['OBNE'], ...ROT },
];
export const haengtBox = (i: number): Box3 => {
  const b = SL.haengt[i];
  return [b.x - 1, b.y - b.w / 2 - 3, b.z, b.x + 1, b.y + b.w / 2 + 3, H];
};
export function buildHaengt(i: number, neig: number): Surface {
  const s = surfaceFor([haengtBox(i)]);
  haengeSchild(s, SL.haengt[i], H - 1, HAENGT[i], neig);
  return s;
}
const GATE = edgeGateBoxes(L, SL.gate);
export const SLK_POSTA: Box3 = GATE.postA;
export const SLK_POSTB: Box3 = GATE.postB;
export const SLK_LINTEL: Box3 = GATE.lintel;

export const SLK = { bg: 'sl4.bg', regal: 'sl4.regal', bank: 'sl4.bank', eimer: 'sl4.eimer', staffelei: (s: Stand) => `sl4.staff.${s}`, haufen: 'sl4.haufen', haengt: (i: number, k: number) => `sl4.h${i}.${k}`, postA: 'sl4.postA', postB: 'sl4.postB', lintel: 'sl4.lintel' } as const;
const parts: [string, () => Surface, Box3][] = [
  [SLK.regal, buildRegal, REGAL_BOX],
  [SLK.bank, buildBank, BANK_BOX],
  [SLK.eimer, buildEimer, EIMER_BOX],
  [SLK.staffelei('nass'), () => buildStaffelei('nass'), STAFF_BOX],
  [SLK.haufen, buildSchildhaufen, HAUFEN_BOX],
  ...HAENGT.map((_, i): [string, () => Surface, Box3] => [SLK.haengt(i, 1), () => buildHaengt(i, 0), haengtBox(i)]),
  [SLK.postA, () => edgeGatePart(SLK_POSTA, undefined, 4360), SLK_POSTA],
  [SLK.postB, () => edgeGatePart(SLK_POSTB, undefined, 4361), SLK_POSTB],
  [SLK.lintel, () => torBalken(SLK_LINTEL, 'ZURÜCK', 4362), SLK_LINTEL],
];
export const schilderJobs = (): BakeJob[] => [
  { key: SLK.bg, build: buildSchilderBg },
  ...parts.map(([key, build]) => ({ key, build })),
  ...HAENGT.flatMap((_, i) => [0, 2].map((k) => ({ key: SLK.haengt(i, k), build: () => buildHaengt(i, (k - 1) * 1.6) }))),
  { key: SLK.staffelei('leer'), build: () => buildStaffelei('leer') },
  { key: SLK.staffelei('weg'), build: () => buildStaffelei('weg') },
];
export const PREVIEW = {
  lighting: SL_LIGHTING,
  items: () => [{ key: SLK.bg, build: buildSchilderBg, bg: true }, ...parts.map(([key, build, box]) => ({ key, build, box: box as number[] }))],
};
