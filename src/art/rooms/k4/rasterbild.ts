/**
 * The field of Kammer 04 as the old page showed it: six by five cells, the start on the left,
 * three exits on the right, walls, the black receiver. Nothing else was ever on it. The room in
 * front, the sheet behind and the board of the puzzle all draw the same grid from here.
 */

import { Pix } from '../../../film/raster';
import { C } from '../../palette';

/** A cell of the field: row and column, counted from the top left. */
export interface Zelle { r: number; c: number }

/** The field as this game sets it up: six by five, as on the old page. Walls and receiver are placed for this game. */
export const KAMMER: { w: number; h: number; waende: Zelle[]; kern: Zelle; start: Zelle; ausgaenge: Zelle[] } = {
  w: 6,
  h: 5,
  waende: [{ r: 1, c: 2 }, { r: 4, c: 3 }],
  kern: { r: 3, c: 0 },
  start: { r: 2, c: 0 },
  ausgaenge: [{ r: 0, c: 5 }, { r: 2, c: 5 }, { r: 4, c: 5 }],
};
/** The four mirrors and the way each of them stands, as the old photo shows them. */
export const SOLL: ReadonlyArray<Zelle & { art: '/' | '\\' }> = [
  { r: 2, c: 1, art: '/' },
  { r: 0, c: 1, art: '/' },
  { r: 0, c: 4, art: '\\' },
  { r: 3, c: 4, art: '/' },
];
/**
 * Every cell the beam runs through, from the start to the receiver. The rules are the old page's:
 * „/“ sends a beam going right upwards and one going down to the left, „\“ the other way round.
 */
export const ROUTE: readonly Zelle[] = (() => {
  const weg: Zelle[] = [];
  let r = KAMMER.start.r;
  let c = -1;
  let dr = 0;
  let dc = 1;
  for (let n = 0; n < 64; n++) {
    r += dr;
    c += dc;
    if (r < 0 || c < 0 || r >= KAMMER.h || c >= KAMMER.w || KAMMER.waende.some((q) => q.r === r && q.c === c)) break;
    weg.push({ r, c });
    if (KAMMER.kern.r === r && KAMMER.kern.c === c) break;
    const m = SOLL.find((q) => q.r === r && q.c === c);
    if (m) [dr, dc] = m.art === '/' ? [-dc, -dr] : [dc, dr];
  }
  return weg;
})();

export const FELD = { w: 56, h: 56, x0: 1, y0: 2, p: 9, z: 8 } as const;

const istDa = (l: readonly Zelle[] | undefined, r: number, c: number): boolean => !!l?.some((q) => q.r === r && q.c === c);

/**
 * `spiegel`: the four strokes of the mirrors are on it.
 * `strahl`: the way to the receiver is lit, cell after cell, in the red of the old page.
 */
export function rasterbild(o: { spiegel: boolean; strahl: boolean }): Pix {
  const p = new Pix(FELD.w, FELD.h, C.VOID);
  for (let r = 0; r < KAMMER.h; r++)
    for (let c = 0; c < KAMMER.w; c++) {
      const x = FELD.x0 + c * FELD.p;
      const y = FELD.y0 + r * FELD.p;
      const wand = istDa(KAMMER.waende, r, c);
      const kern = KAMMER.kern!.r === r && KAMMER.kern!.c === c;
      const an = o.strahl && istDa(ROUTE, r, c);
      // The starting field had a brighter edge than the others. Here it is a hole as well, and nobody can tell.
      const start = KAMMER.start!.r === r && KAMMER.start!.c === c;
      const rand = wand ? C.S7 : an ? C.RED : kern ? C.S9 : start ? C.S8 : C.S4;
      p.rect(x + 1, y, FELD.z - 2, FELD.z, rand).rect(x, y + 1, FELD.z, FELD.z - 2, rand);
      p.rect(x + 1, y + 1, FELD.z - 2, FELD.z - 2, wand ? C.VOID : an ? C.RED_D : kern ? C.S1 : start ? C.VOID : C.S2);
      if (wand) p.rect(x + 2, y + 2, 4, 4, C.S5);
      if (kern) p.rect(x + 2, y + 2, 4, 4, an ? C.WHITE : C.S10);
      else if (an) p.rect(x + 3, y + 3, 2, 2, C.SALMON);
      if (start) p.rect(x + 3, y + 2, 1, 4, C.WHITE).rect(x + 4, y + 3, 1, 2, C.WHITE);
      KAMMER.ausgaenge!.forEach((a, n) => {
        if (a.r !== r || a.c !== c) return;
        // ↑ → ↓
        if (n === 1) p.rect(x + 2, y + 3, 4, 2, C.G2).rect(x + 5, y + 2, 1, 4, C.G2);
        else p.rect(x + 3, y + 2, 2, 4, C.G2).rect(x + 2, n === 0 ? y + 2 : y + 5, 4, 1, C.G2);
      });
      const m = SOLL.find((q) => q.r === r && q.c === c);
      if (m && o.spiegel) for (let i = 1; i <= 6; i++) p.set(x + i, m.art === '/' ? y + 7 - i : y + i, C.WHITE);
    }
  return p;
}

/**
 * The same field from behind, on the sheet with the lamp in its back: light where a cell is,
 * dark where a wall is, left and right changed over. No stroke can be seen from here; that is
 * the whole trouble.
 */
/** Whether a dot of the picture from behind lies in the hole of the starting field. */
export function imLoch(u: number, y: number): boolean {
  const x0 = FELD.x0 + (KAMMER.w - 1 - KAMMER.start!.c) * FELD.p;
  const y0 = FELD.y0 + KAMMER.start!.r * FELD.p;
  return u > x0 && u < x0 + FELD.z - 1 && y > y0 && y < y0 + FELD.z - 1;
}
export function rasterHinten(o: { an: boolean; strahl: boolean }): Pix {
  const p = new Pix(FELD.w, FELD.h, C.VOID);
  for (let r = 0; r < KAMMER.h; r++)
    for (let c = 0; c < KAMMER.w; c++) {
      const x = FELD.x0 + (KAMMER.w - 1 - c) * FELD.p;
      const y = FELD.y0 + r * FELD.p;
      const wand = istDa(KAMMER.waende, r, c);
      const kern = KAMMER.kern!.r === r && KAMMER.kern!.c === c;
      const rot = o.strahl && istDa(ROUTE, r, c);
      const hell = !o.an ? C.S9 : rot ? C.SALMON : C.PEACH;
      p.rect(x, y, FELD.z, FELD.z, wand || kern ? (o.an ? C.BR0 : C.S6) : hell);
      if (KAMMER.start!.r === r && KAMMER.start!.c === c) {
        // The hole: a hem, and behind it the dark hall in front.
        p.rect(x, y, FELD.z, FELD.z, o.an ? C.BR3 : C.S7).rect(x + 1, y + 1, FELD.z - 2, FELD.z - 2, C.VOID);
        continue;
      }
      if (kern) p.rect(x + 2, y + 2, 4, 4, o.an ? C.VOID : C.S4);
      if (!wand && !kern && o.an && !rot) p.rect(x + 2, y + 2, 4, 4, C.WHITE);
    }
  return p;
}
