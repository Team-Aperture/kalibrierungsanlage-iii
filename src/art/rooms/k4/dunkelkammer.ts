/**
 * Art for chapter 4, place 7 – DUNKELKAMMER. One red lamp, so there is only red: from almost
 * black to almost white. Whoever opens the door at the wrong moment sees the room as a negative.
 */

import { DU, type Box3 } from '../../../content/rooms/k4.layout';
import { fbm, hash2 } from '../../../core/rng';
import type { Bild } from '../../../game/puzzles/k4/leine';
import { actorFrames, type ActorKind } from '../../actors';
import { foto, punkte } from '../../fotos';
import { buildShell, lamp, lighting, planks, sign, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, steel } from '../../shaders';
import { FACE, TAG, type Shader, type Surface } from '../../surface';
import { latte, leuchte } from './teile';

const { L, W, H } = DU;
/** Everything in here is one of these. */
export const NUR_ROT: readonly number[] = [C.VOID, C.BR0, C.RED_D, C.RED, C.SALMON, C.PEACH];
export const NEGATIV: readonly number[] = [C.PEACH, C.SALMON, C.RED, C.RED_D, C.BR0, C.VOID];
const base = [
  lamp(100, 34, 78, 150, 2.3, 'red'),
  lamp(100, 120, 96, 170, 1.0, 'red', { wrap: 0.8 }),
  lamp(174, 26, 40, 60, 0.8, 'red'),
];
export const DU_LIGHTING: Record<string, LightingState> = {
  rot: { ...lighting('rot', 0.34, base), mono: [...NUR_ROT] },
  negativ: { ...lighting('negativ', 0.34, base), mono: [...NEGATIV] },
};

const floorShader: Shader = (f) => {
  const q = 16;
  darkPaint(f, 0.5, 4701);
  f.alb = 0.42 + ((Math.floor(f.x / q) + Math.floor(f.y / q)) % 2 ? 0.1 : -0.06) + (fbm(f.x * 0.06, f.y * 0.06, 4702, 2) - 0.5) * 0.14;
  if (f.x % q < 0.8 || f.y % q < 0.8) f.alb = 0.14;
  // A wet patch in front of the trays, and the footprints that lead away from it.
  if (Math.hypot((f.x - 98) / 30, (f.y - 40) / 9) < 0.9 + Math.sin(f.x * 0.4) * 0.08) f.alb += 0.26;
  for (let k = 0; k < 5; k++) if (Math.hypot((f.x - 112 - k * 11) / 2.4, (f.y - 60 - k * 13 - (k % 2) * 5) / 3.4) < 1) f.alb += 0.2;
  return true;
};
const kacheln = (f: Parameters<Shader>[0], a: number): void => {
  steel(f, 0.6, 4703);
  if (f.z < 52) {
    f.alb = 0.52 + (hash2(Math.floor(a / 9), Math.floor(f.z / 9), 4704) - 0.5) * 0.12;
    if (a % 9 < 0.8 || f.z % 9 < 0.8) f.alb = 0.2;
    if (f.z > 50) f.alb = 0.75;
  } else f.alb = 0.4 + (fbm(a * 0.07, f.z * 0.07, 4705, 3) - 0.5) * 0.24;
};
const backShader: Shader = (f) => {
  kacheln(f, f.x);
  if (sign(f, 'LICHT AUS!', 10, 90, 1.6) || sign(f, 'NICHT DAS ROTE', 10, 82, 1.6)) return true;
  return true;
};
const leftShader: Shader = (f) => {
  kacheln(f, f.y);
  const d = DU.door;
  if (f.y > d.y0 - 3 && f.y < d.y1 + 3 && f.z < d.h + 3) f.alb = 0.16;
  // The clock: it only has a second hand, because nobody in here has ever needed another one.
  const r = Math.hypot(f.y - DU.uhr.y, f.z - DU.uhr.z);
  if (r < DU.uhr.r) {
    leuchte(f, r > DU.uhr.r - 1.4 ? C.BR0 : C.PEACH);
    const a = Math.atan2(f.z - DU.uhr.z, f.y - DU.uhr.y);
    if (r > 5.6 && r < 7.4 && Math.abs(((a / Math.PI) * 6 + 24.5) % 1 - 0.5) < 0.16) f.emi = C.BR0;
    if (r < 6.4 && Math.abs(a - 0.9) < 0.9 / Math.max(1, r)) f.emi = C.RED_D;
  }
  return true;
};
const vorhang: Shader = (f) => leuchte(f, Math.sin(f.u * 0.9) > 0.55 ? C.RED_D : f.v < 2 ? C.PEACH : C.BR0);

export function buildDunkelBg(): Surface {
  const d = DU.door;
  const s = buildShell({ L, W, H, floor: floorShader, back: backShader, left: leftShader, openings: [{ wall: 'left', a0: d.y0, a1: d.y1, z0: 0, z1: d.h, inner: vorhang, depth: 5 }] });
  // The one lamp, in its cage.
  s.box(92, 0, 74, 108, 6, 82, (f) => leuchte(f, f.tag === FACE.TOP ? C.SALMON : f.u % 4 < 0.8 && f.tag === FACE.LEFT ? C.RED_D : C.PEACH));
  return s;
}

export const DTISCH_BOX: Box3 = [DU.tisch[0], DU.tisch[1], 0, DU.tisch[3], DU.tisch[4], 30];
/** Three trays: bring it out, stop it, make it stay. */
export function buildDtisch(): Surface {
  const [x0, y0, , x1, y1, z] = DU.tisch;
  const s = surfaceFor([DTISCH_BOX]);
  s.box(x0, y0, 0, x1, y1, z, (f) => {
    planks(f, 4710, 20, 0.44);
    if (f.tag === FACE.LEFT) {
      if (f.v < 3 || f.u % 32 < 1.4) f.alb = 0.14;
      else if (f.v < 14 && f.v > 5 && f.u % 32 > 4 && f.u % 32 < 29) {
        // Jugs under the table.
        const k = (f.u % 32) - 4;
        if (k % 8 < 6) f.alb = 0.7 - Math.abs((k % 8) - 3) * 0.12;
      }
    }
    if (f.tag === FACE.TOP) f.alb = 0.62;
    bevel(f, 0.2);
    return true;
  });
  DU.schalen.forEach(([a0, b0, c0, a1, b1, c1], i) => {
    s.box(a0, b0, c0, a1, b1, c1, (f) => {
      const r = f.tag === FACE.TOP && (f.u < 1.6 || f.v < 1.6 || f.u > f.w - 1.6 || f.v > f.h - 1.6);
      if (f.tag !== FACE.TOP || r) return leuchte(f, r ? C.PEACH : f.v > 3 ? C.SALMON : C.RED);
      // Liquid, and in the first tray something that is just beginning to be a picture.
      const w = Math.sin(f.u * 0.8 + f.v * 0.5 + i) + Math.sin(f.v * 1.1 - i * 2);
      leuchte(f, w > 1.3 ? C.PEACH : w > 0.4 ? C.RED : C.RED_D);
      if (i === 0 && f.u > 6 && f.u < 18 && f.v > 3 && f.v < 11) f.emi = hash2(Math.floor(f.u), Math.floor(f.v), 4711) > 0.55 ? C.SALMON : C.PEACH;
      return true;
    });
  });
  return s;
}
export const VERGR_BOX: Box3 = [DU.vergroesserer[0], DU.vergroesserer[1], 0, DU.vergroesserer[3], DU.vergroesserer[4], DU.vergroesserer[5]];
export function buildVergr(): Surface {
  const [x0, y0, , x1, y1] = DU.vergroesserer;
  const s = surfaceFor([VERGR_BOX]);
  const m = (x0 + x1) / 2;
  s.box(x0, y0, 0, x1, y1, 18, (f) => (planks(f, 4720, 20, 0.46), bevel(f, 0.2), true));
  s.box(x0 + 5, y0 + 8, 18, x1 - 5, y1 - 2, 19, (f) => leuchte(f, C.PEACH));
  s.box(m - 1.4, y0 + 2, 18, m + 1.4, y0 + 5, 60, (f) => (steel(f, 0.8, 4721), true));
  s.box(m - 6, y0 + 3, 44, m + 6, y0 + 15, 56, (f) => (steel(f, 0.56, 4722), bevel(f, 0.24), f.tag === FACE.LEFT && f.v > 3 && f.v < 9 && Math.floor(f.v) % 2 ? (f.alb = 0.14) : 0, true));
  s.cylV(m, y0 + 10, 4, 38, 44, (f) => (steel(f, 0.7, 4723), true));
  s.cylV(m, y0 + 10, 2.6, 34, 38, (f) => (steel(f, 0.4, 4724), true));
  return s;
}
export const DREGAL_BOX: Box3 = [DU.regal[0], DU.regal[1], 0, DU.regal[3], DU.regal[4], DU.regal[5] + 4];
export function buildDregal(): Surface {
  const [x0, y0, , x1, y1, z1] = DU.regal;
  const s = surfaceFor([DREGAL_BOX]);
  for (const y of [y0, y1 - 2]) s.box(x0, y, 0, x1, y + 2, z1, latte);
  for (const z of [4, 24, 44, z1 - 2]) s.box(x0, y0, z, x1, y1, z + 2, latte);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) {
    if (hash2(r, k, 4730) < 0.16) continue;
    const cy = y0 + 7 + k * 8;
    const h = 8 + Math.floor(hash2(r, k, 4731) * 5);
    s.cylV(x0 + 7, cy, 3, 6 + r * 20, 6 + r * 20 + h, (f) => {
      steel(f, 0.4 + hash2(r, k, 4732) * 0.4, 4733);
      if (f.tag === TAG.CYL_SIDE && f.v > 2 && f.v < h - 3) leuchte(f, Math.floor(f.v) % 3 === 1 ? C.RED_D : C.PEACH);
      return true;
    });
    s.cylV(x0 + 7, cy, 1.4, 6 + r * 20 + h, 8 + r * 20 + h, (f) => (steel(f, 0.7, 4734), true));
  }
  return s;
}
/** Seven pegs in a row; what hangs on them depends on how far one has got. */
export const HAENGER: readonly Bild[] = ['kammer', 'sektor', 'haltestelle', 'regie', 'fundbuero', 'halle', 'kammer'];
export const LEINE_BOX: Box3 = [0, DU.leine.y - 1, DU.leine.z - 28, L, DU.leine.y + 1, DU.leine.z + 3];
export function buildLeine(voll: boolean): Surface {
  const { y, z, x0, step } = DU.leine;
  const s = surfaceFor([LEINE_BOX]);
  const zz = (x: number): number => z - Math.sin((x / L) * Math.PI) * 5;
  for (let x = 0; x < L; x += 0.7) s.point(x, y, zz(x), M.PAPER, 0.9, C.SALMON);
  HAENGER.forEach((bild, k) => {
    const x = x0 + k * step;
    const t = zz(x + 12);
    for (const dx of [3, 20]) s.box(x + dx, y - 0.6, t - 3, x + dx + 1.6, y + 0.6, t + 2, (f) => leuchte(f, C.PEACH));
    if (!voll) return;
    const px = punkte(bild, 24);
    s.box(x - 1, y - 0.4, t - 20, x + 25, y + 0.4, t - 2, (f) => {
      if (f.tag !== FACE.LEFT) return leuchte(f, C.SALMON);
      const u = Math.floor(f.u) - 1;
      const v = Math.floor(f.h - f.v) - 1;
      return leuchte(f, u < 0 || v < 0 || u > 23 || v > 15 ? C.WHITE : px[v * 24 + u]);
    });
  });
  return s;
}
export const HOCKER_BOX: Box3 = [DU.hocker.x - 7, DU.hocker.y - 7, 0, DU.hocker.x + 7, DU.hocker.y + 7, 20];
export function buildHocker(): Surface {
  const s = surfaceFor([HOCKER_BOX]);
  const { x, y } = DU.hocker;
  for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) s.box(x + dx - 0.8, y + dy - 0.8, 0, x + dx + 0.8, y + dy + 0.8, 15, latte);
  s.cylV(x, y, 6.4, 15, 17.4, (f) => (planks(f, 4740, 20, 0.7), true));
  return s;
}
export const DUK = { bg: 'du.bg', tisch: 'du.tisch', vergr: 'du.vergr', regal: 'du.regal', hocker: 'du.hocker', leine: (v: boolean) => `du.leine${v ? 1 : 0}` } as const;
const parts: [string, () => Surface, Box3][] = [
  [DUK.tisch, buildDtisch, DTISCH_BOX],
  [DUK.vergr, buildVergr, VERGR_BOX],
  [DUK.regal, buildDregal, DREGAL_BOX],
  [DUK.hocker, buildHocker, HOCKER_BOX],
  [DUK.leine(true), () => buildLeine(true), LEINE_BOX],
];
/** Everybody who stands on one of the photos (the inspector is painted there by other means). */
const AUF_DEN_FOTOS: readonly ActorKind[] = ['r3mi', 'vtgm', 'gun', 'zottl', 'h1', 'hatzz', 'crow'];
/**
 * What the line needs before it is built, each piece by itself: first whoever is on the photos and has not been
 * drawn yet, then the six photos. Painted inside the one job of the line, all of that was the longest piece of
 * work of the whole chapter.
 */
const entwickeln = [...AUF_DEN_FOTOS.map((wer) => (): void => void actorFrames(wer)), ...[...new Set(HAENGER)].map((bild) => (): void => void foto(bild))];
export const dunkelJobs = (): BakeJob[] => [
  { key: DUK.bg, build: buildDunkelBg },
  ...parts.map(([key, build]) => (key === DUK.leine(true) ? { key, build, prepare: entwickeln } : { key, build })),
  { key: DUK.leine(false), build: () => buildLeine(false) },
];
export const PREVIEW = {
  lighting: DU_LIGHTING,
  items: () => [{ key: DUK.bg, build: buildDunkelBg, bg: true }, ...parts.map(([key, build, box]) => ({ key, build, box: box as number[] }))],
};
