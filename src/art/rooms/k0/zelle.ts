/**
 * The cell's share of Kapitel 0: shelf R-2 with its nine tins (in disorder, in both orders at
 * once, and without the fuse), the small rack next to it, the late shift's cup, and the notes
 * the other two shifts left on everything.
 */

import { WZ, type Box3 } from '../../../content/rooms/wartungszelle.layout';
import { SHELVES } from '../../../game/puzzles/k0/regal';
import { M } from '../../materials';
import { C } from '../../palette';
import { FACE, Surface, TAG, type Frag, type Shader } from '../../surface';
import { bevel, inRect, planksLike, seam, steel, stencil } from './shaderlib';
import { note } from './zettel';

const surfaceFor = (b: Box3, extra: Box3[] = []): Surface => Surface.forBoxes([b, ...extra], 2);

/** Paint of the tins: the same on the shelf and on the puzzle board. */
export const TIN_LOOK: Array<{ mat: number; alb: number; ramp: [number, number, number] }> = [
  { mat: M.WOOD, alb: 0.62, ramp: [C.BR2, C.BR3, C.BR4] },
  { mat: M.STEEL, alb: 0.6, ramp: [C.S6, C.S7, C.S8] },
  { mat: M.RED_PAINT, alb: 0.5, ramp: [C.RED_D, C.RED, C.SALMON] },
  { mat: M.HAZARD, alb: 0.86, ramp: [C.BR4, C.OCHRE, C.AMBER] },
  { mat: M.GREEN_PAINT, alb: 0.46, ramp: [C.G1, C.G2, C.MINT] },
  { mat: M.STEEL_DARK, alb: 0.6, ramp: [C.S4, C.S5, C.S6] },
  { mat: M.GREEN_PAINT, alb: 0.34, ramp: [C.G0, C.G1, C.G2] },
  { mat: M.RED_PAINT, alb: 0.34, ramp: [C.BR0, C.RED_D, C.RED] },
  { mat: M.COLD, alb: 0.72, ramp: [C.S7, C.S9, C.S10] },
];

/** One tin with its initial on the label. `open`: the lid is off and nothing is inside. */
function tin(s: Surface, x1: number, yMid: number, z: number, label: string, size: number, look: number, open = false, k = 1): void {
  const w = (6 + size * 0.5) * k;
  const h = (4.6 + size * 0.66) * k;
  const paint = TIN_LOOK[look];
  const x0 = x1 - w * 0.8;
  s.box(x0, yMid - w / 2, z, x1, yMid + w / 2, z + h, (f) => {
    f.mat = paint.mat;
    f.alb = paint.alb;
    if (f.tag === FACE.TOP) {
      f.alb = open ? 0.06 : paint.alb + 0.16;
      if (open && (f.u < 0.9 || f.v < 0.9 || f.u > f.w - 0.9 || f.v > f.h - 0.9)) f.alb = paint.alb + 0.2;
      return true;
    }
    if (f.v > h - 1.2 && !open) {
      f.alb = paint.alb + 0.24;
      return true;
    }
    if (f.tag === FACE.RIGHT) {
      const text = label.slice(0, label === 'F3' ? 2 : 1);
      const tw = text.length * 4 - 1;
      const u0 = (f.w - tw) / 2;
      if (f.u > u0 - 1 && f.u < u0 + tw + 1 && f.v > h / 2 - 3.6 && f.v < h / 2 + 3.2) {
        f.mat = M.PAPER;
        f.alb = 0.98;
        if (stencil(f, text, u0, h / 2 + 2.3)) f.emi = C.S1;
        return true;
      }
    }
    bevel(f, 0.14);
    return true;
  });
}

const post: Shader = (f) => {
  steel(f, 0.5, 61);
  if (seam(f.v, 4, 1)) f.alb -= 0.2;
  bevel(f, 0.2);
  return true;
};
const board = (seed: number): Shader => (f) => {
  planksLike(f, f.tag === FACE.TOP ? 0.52 : 0.72, seed);
  return true;
};

export const SHELF_LEVELS = [2, 14, 27, 40];
const SOLVED = [1, 2, 4, 5, 7, 8, 0, 3, 6];

/** `geuebt`: only the small parts on top are in order. `taken`: the fuse is out of its tin. */
export type ShelfState = 'start' | 'geuebt' | 'solved' | 'taken';
export const SHELF_BOX: Box3 = [WZ.shelf[0], WZ.shelf[1], 0, WZ.shelf[3], WZ.shelf[4], 60];

/** Shelf R-2: three rows of three tins, and a rack with four small ones on top. */
export function buildShelf(state: ShelfState): Surface {
  const [x0, y0, , x1, y1, z1] = WZ.shelf;
  const s = surfaceFor(SHELF_BOX);
  for (const px of [x0, x1 - 1.5]) for (const py of [y0, y1 - 1.5]) s.box(px, py, 0, px + 1.5, py + 1.5, z1, post);
  for (const z of SHELF_LEVELS) s.box(x0, y0, z, x1, y1, z + 1.5, board(62));
  const shelf = SHELVES[1];
  const order = state === 'start' || state === 'geuebt' ? shelf.start : SOLVED;
  order.forEach((t, place) => {
    const row = Math.floor(place / 3);
    const yMid = y1 - 7 - (place % 3) * 13;
    const z = SHELF_LEVELS[2 - row] + 1.5;
    tin(s, x1 - 2, yMid, z, shelf.tins[t].label, shelf.tins[t].size, t, state === 'taken' && t === 2);
  });
  // The lid of F3 leans next to it once the fuse is out.
  if (state === 'taken')
    s.quad({ x: x1 - 1.4, y: y1 - 14, z: SHELF_LEVELS[2] + 1.5 }, { x: 0, y: -5, z: 0 }, { x: -1, y: 0, z: 5 }, (f) => ((f.mat = M.RED_PAINT), (f.alb = 0.7), true), FACE.RIGHT);
  // Small parts.
  const [rx0, ry0, rx1, ry1] = [3, y0 + 2, 12, y0 + 19];
  const top = z1 - 0.5;
  s.box(rx0, ry0, top, rx0 + 1, ry1, top + 18, (f) => (planksLike(f, 0.3, 71), true));
  for (const z of [top, top + 8.8]) s.box(rx0, ry0, z, rx1, ry1, z + 1, board(72));
  for (const y of [ry0, ry1 - 1]) s.box(rx0, y, top, rx1 - 1, y + 1, top + 17, board(73));
  const small = SHELVES[0];
  (state === 'start' ? small.start : [1, 3, 0, 2]).forEach((t, place) => {
    const z = top + (place < 2 ? 9.8 : 1);
    tin(s, rx1 - 0.6, ry1 - 4.6 - (place % 2) * 7.8, z, small.tins[t].label, small.tins[t].size, [4, 2, 1, 3][t], false, 0.86);
  });
  return s;
}

/** The cup nobody ever drank from. It holds pencils. */
export const CUP_BOX: Box3 = WZ.cup;
export function buildCup(): Surface {
  const [x0, y0, z0] = CUP_BOX;
  const s = surfaceFor(CUP_BOX);
  const cx = x0 + 3;
  const cy = y0 + 3;
  for (const [dx, dy, h, c] of [[-0.8, 0, 9, C.AMBER], [0.7, 0.4, 8, C.RED_D], [0, -0.9, 9.6, C.S9]] as const) s.box(cx + dx - 0.5, cy + dy - 0.5, z0 + 3, cx + dx + 0.5, cy + dy + 0.5, z0 + h, (f) => ((f.mat = M.WOOD), (f.alb = 0.6), (f.emi = c), true));
  s.cylV(cx, cy, 2.4, z0, z0 + 5.4, (f) => {
    f.mat = M.PAPER;
    f.alb = 0.98;
    if (f.tag === TAG.CYL_SIDE && f.v > 1.5 && f.v < 3.6) {
      f.mat = M.GREEN_PAINT;
      f.alb = 0.75;
    }
    return true;
  }, false);
  return s;
}

/** Notes on the left wall (u runs from the front to the corner). */
export function leftNotes(f: Frag): boolean {
  // Above shelf R-2: two orders, both approved. Next to the fan: it has no motor.
  return note(f, 99, 43, 'F', 6, 6.5) || note(f, 107, 43, 'N', 6, 6.5) || note(f, 36, 36, 'F', 5, 5) || note(f, 36, 30, 'N', 5, 5);
}

/** Notes on things: u and v are face coordinates of the thing itself. */
export const PANEL_NOTES = (f: Frag): boolean => note(f, 18, 5, 'N', 5, 6) || note(f, 24, 7, 'F', 5, 6);
export const CRATE_NOTE = (f: Frag, who: 'F' | 'N'): boolean => f.tag === FACE.LEFT && note(f, f.w - 8, 2.6, who, 5, 5);
export const MACHINE_NOTES = (f: Frag): boolean => note(f, 1.4, 13, 'F', 5.2, 5.4) || note(f, 1.4, 6.6, 'N', 5.2, 5.4);

/** Number display on M-3. */
export const M3_CELL_BOX: Box3 = [86, 96, 9, 108, 101, 29];
export const M3_CELL_FACE = { O: { x: 89, y: 101.02, z: 11 }, U: { x: 16, y: 0, z: 0 }, V: { x: 0, y: 0, z: 11 }, w: 16, h: 11 };
export const m3Display: Shader = (f) => {
  f.mat = M.STEEL_DARK;
  f.alb = 0.5;
  if (f.tag === FACE.LEFT) {
    if (inRect(f, 3, 2, 16, 11)) {
      f.mat = M.GLASS;
      f.alb = 0.18;
      return true;
    }
    if (inRect(f, 2, 1, 18, 13)) {
      f.alb = 0.12;
      return true;
    }
    if (stencil(f, 'M-3', 5.6, 19.2)) {
      f.mat = M.PAPER;
      f.alb = 1;
      return true;
    }
  }
  bevel(f, 0.24);
  return true;
};
