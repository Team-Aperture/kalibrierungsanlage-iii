/**
 * RÄTSEL 1 „Zwei Vorschriften, ein Regal“: tins on a shelf. Regulation 12 wants every row in
 * alphabetical order, regulation 13 wants the sizes to grow from top to bottom. Both are
 * approved, so both have to hold. On the big shelf there is also one pair of tins that must
 * not stand side by side or on top of each other, because it hisses.
 */

export interface Tin {
  /** Starts with its own letter: no two tins of a shelf share one. */
  label: string;
  /** 1 (small) … 9 (large). */
  size: number;
}

export interface Shelf {
  cols: number;
  rows: number;
  /** In alphabetical order, so a tin's index is also its place in the alphabet. */
  tins: Tin[];
  /** Tin index per place (row by row). */
  start: number[];
  /** Two tins that must not be neighbours. */
  apart?: [number, number];
}

export const SHELVES: Shelf[] = [
  {
    cols: 2,
    rows: 2,
    tins: [
      { label: 'DÜBEL', size: 4 },
      { label: 'HAKEN', size: 1 },
      { label: 'NÄGEL', size: 3 },
      { label: 'SCHRAUBEN', size: 2 },
    ],
    start: [0, 1, 2, 3],
  },
  {
    cols: 3,
    rows: 3,
    tins: [
      { label: 'BINDFADEN', size: 5 },
      { label: 'ENTKALKER', size: 1 },
      { label: 'F3', size: 4 },
      { label: 'KEKSE (LEER)', size: 7 },
      { label: 'TEE', size: 2 },
      { label: 'UNBEKANNT', size: 3 },
      { label: 'WELSFUTTER', size: 9 },
      { label: 'X', size: 6 },
      { label: 'ZEUG', size: 8 },
    ],
    start: [0, 1, 2, 3, 4, 5, 6, 7, 8],
    apart: [1, 4],
  },
];

/** Regulation 12 is the alphabet and looks to the right, regulation 13 is the size and looks down. */
export interface Link {
  rule: 'abc' | 'size';
  a: number;
  b: number;
  ok: boolean;
}

export function links(s: Shelf, order: readonly number[]): Link[] {
  const out: Link[] = [];
  for (let y = 0; y < s.rows; y++)
    for (let x = 0; x < s.cols; x++) {
      const p = y * s.cols + x;
      if (x + 1 < s.cols) out.push({ rule: 'abc', a: p, b: p + 1, ok: order[p] < order[p + 1] });
      if (y + 1 < s.rows) out.push({ rule: 'size', a: p, b: p + s.cols, ok: s.tins[order[p]].size < s.tins[order[p + s.cols]].size });
    }
  return out;
}

/** The two tins that cannot stand each other: true while they are neighbours. */
export function tooClose(s: Shelf, order: readonly number[]): boolean {
  if (!s.apart) return false;
  const [p, q] = s.apart.map((t) => order.indexOf(t));
  return Math.abs((p % s.cols) - (q % s.cols)) + Math.abs(Math.floor(p / s.cols) - Math.floor(q / s.cols)) === 1;
}

export const isSolved = (s: Shelf, order: readonly number[]): boolean => links(s, order).every((l) => l.ok) && !tooClose(s, order);

export function swap(order: readonly number[], i: number, j: number): number[] {
  const o = order.slice();
  [o[i], o[j]] = [o[j], o[i]];
  return o;
}

/** Every arrangement that keeps all rules, found by filling place after place. */
export function solutions(s: Shelf, limit = Infinity): number[][] {
  const n = s.tins.length;
  const out: number[][] = [];
  const o: number[] = [];
  const place = (p: number): void => {
    if (out.length >= limit) return;
    if (p === n) {
      if (!tooClose(s, o)) out.push(o.slice());
      return;
    }
    for (let t = 0; t < n; t++) {
      if (o.includes(t)) continue;
      if (p % s.cols && o[p - 1] > t) continue;
      if (p >= s.cols && s.tins[o[p - s.cols]].size > s.tins[t].size) continue;
      o.push(t);
      place(p + 1);
      o.pop();
    }
  };
  place(0);
  return out;
}

export function validOrder(s: Shelf, raw: unknown): raw is number[] {
  return Array.isArray(raw) && raw.length === s.tins.length && s.tins.every((_t, i) => raw.includes(i));
}
