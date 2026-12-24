/**
 * KAPITEL 4 · RÄTSEL 5 „Zwei Seiten“ (pure logic). Every board has a letter on the front and
 * another one on the back. From the front the wall has to say one thing, from behind (where
 * everything runs the other way round) quite another.
 */

export interface Brett {
  vorn: string;
  hinten: string;
}

export interface Tafelwand {
  id: string;
  /** Rows as read from the front. */
  vorn: readonly string[];
  /** The same rows as read from behind. */
  hinten: readonly string[];
  /** Pairs of places that have been mixed up. */
  tausch: ReadonlyArray<readonly [number, number]>;
}

export const plaetze = (w: Tafelwand): number => w.vorn.reduce((n, r) => n + r.length, 0);

/** The boards as they belong, place by place (front, left to right, row by row). */
export function bretter(w: Tafelwand): Brett[] {
  return w.vorn.flatMap((r, i) => [...r].map((v, k) => ({ vorn: v, hinten: w.hinten[i][r.length - 1 - k] })));
}

/** Which board hangs in which place. */
export type Hang = number[];

export function anfang(w: Tafelwand): Hang {
  const h = Array.from({ length: plaetze(w) }, (_, i) => i);
  for (const [a, b] of w.tausch) [h[a], h[b]] = [h[b], h[a]];
  return h;
}

export const gueltigerHang = (w: Tafelwand, v: unknown): v is Hang => Array.isArray(v) && v.length === plaetze(w) && v.every((x) => Number.isInteger(x) && x >= 0 && x < plaetze(w)) && new Set(v).size === v.length;

export function tausche(h: Hang, a: number, b: number): Hang {
  const q = h.slice();
  [q[a], q[b]] = [q[b], q[a]];
  return q;
}

/** What it says now, row by row. */
export function liest(w: Tafelwand, h: Hang): { vorn: string[]; hinten: string[] } {
  const b = bretter(w);
  let at = 0;
  const vorn: string[] = [];
  const hinten: string[] = [];
  for (const r of w.vorn) {
    const zeile = h.slice(at, at + r.length).map((i) => b[i]);
    vorn.push(zeile.map((x) => x.vorn).join(''));
    hinten.push(zeile.map((x) => x.hinten).reverse().join(''));
    at += r.length;
  }
  return { vorn, hinten };
}

export const vornRichtig = (w: Tafelwand, h: Hang): boolean => liest(w, h).vorn.every((r, i) => r === w.vorn[i]);
export const fertig = (w: Tafelwand, h: Hang): boolean => vornRichtig(w, h) && liest(w, h).hinten.every((r, i) => r === w.hinten[i]);
/** How many places show the right letter on the back. */
export const hintenRichtig = (w: Tafelwand, h: Hang): number => {
  const b = bretter(w);
  return h.filter((k, i) => b[k].hinten === b[i].hinten).length;
};

export const WAENDE: Tafelwand[] = [
  { id: 'probe', vorn: ['MITTE'], hinten: ['HALLO'], tausch: [[2, 3]] },
  { id: 'taste', vorn: ['STRAHL SENDEN'], hinten: ['DU FEHLST MIR'], tausch: [[0, 7], [8, 11], [9, 12]] },
  { id: 'wand', vorn: ['KAMMER 04', 'STRAHLUMLEITUNG'], hinten: ['NOCH EINE', 'RUNDE MIT DIR ?'], tausch: [[1, 12], [2, 3], [5, 11], [10, 20], [14, 17], [15, 21]] },
];
