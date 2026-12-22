/**
 * KAPITEL 2 · RÄTSEL 5 „Vier-Augen-Schloss“ (pure logic).
 *
 * A square of pins. In every row and in every column each height occurs exactly once. The
 * peepholes around the edge say how many pins an eye sees from there: a pin hides every
 * lower pin behind it. Some peepholes are blind.
 */

export type Side = 'left' | 'right' | 'top' | 'bottom';
export const SIDES: Side[] = ['left', 'right', 'top', 'bottom'];

export interface Lock {
  id: string;
  n: number;
  /** For every side the number of pins seen, 0 = blind. Left/right by row, top/bottom by column. */
  sees: Record<Side, number[]>;
}

/** Row by row, 0 = not set yet. */
export type Pins = number[];

export const emptyPins = (l: Lock): Pins => Array(l.n * l.n).fill(0);

/** Cell indices along a line of sight, nearest first. */
export function sight(n: number, side: Side, k: number): number[] {
  return Array.from({ length: n }, (_, i) => {
    const near = side === 'left' || side === 'top' ? i : n - 1 - i;
    return side === 'left' || side === 'right' ? k * n + near : near * n + k;
  });
}

/** How many pins can be seen along a line of heights. */
export function seen(line: readonly number[]): number {
  let max = 0;
  let c = 0;
  for (const h of line)
    if (h > max) {
      max = h;
      c++;
    }
  return c;
}

export interface Trouble {
  /** Cells that repeat a height in their row or column. */
  twins: number[];
  /** Completed lines whose peephole sees the wrong number. */
  wrong: Array<{ side: Side; k: number; sees: number; wants: number }>;
}

export function trouble(l: Lock, p: Pins): Trouble {
  const twins = new Set<number>();
  for (let k = 0; k < l.n; k++)
    for (const side of ['left', 'top'] as const) {
      const cells = sight(l.n, side, k);
      for (const a of cells) for (const b of cells) if (a !== b && p[a] && p[a] === p[b]) twins.add(a).add(b);
    }
  const wrong: Trouble['wrong'] = [];
  for (const side of SIDES)
    l.sees[side].forEach((wants, k) => {
      if (!wants) return;
      const line = sight(l.n, side, k).map((i) => p[i]);
      if (line.some((h) => !h)) return;
      const s = seen(line);
      if (s !== wants) wrong.push({ side, k, sees: s, wants });
    });
  return { twins: [...twins].sort((a, b) => a - b), wrong };
}

export function isOpen(l: Lock, p: Pins): boolean {
  if (p.some((h) => !h)) return false;
  const t = trouble(l, p);
  return !t.twins.length && !t.wrong.length;
}

export function validPins(l: Lock, v: unknown): v is Pins {
  return Array.isArray(v) && v.length === l.n * l.n && v.every((h) => Number.isInteger(h) && h >= 0 && h <= l.n);
}

/** Pencil notes: one bit per height and cell. */
export function validNotes(l: Lock, v: unknown): v is number[] {
  return Array.isArray(v) && v.length === l.n * l.n && v.every((x) => Number.isInteger(x) && x >= 0 && x < 1 << (l.n + 1));
}

/** All solutions (up to a limit), cell by cell. */
export function solutions(l: Lock, limit = 2): Pins[] {
  const { n } = l;
  const p = emptyPins(l);
  const out: Pins[] = [];
  const ok = (side: Side, k: number): boolean => {
    const wants = l.sees[side][k];
    return !wants || seen(sight(n, side, k).map((i) => p[i])) === wants;
  };
  const rec = (i: number): void => {
    if (out.length >= limit) return;
    if (i === n * n) {
      out.push(p.slice());
      return;
    }
    const x = i % n;
    const y = Math.floor(i / n);
    for (let h = 1; h <= n; h++) {
      let free = true;
      for (let k = 0; k < x && free; k++) if (p[y * n + k] === h) free = false;
      for (let k = 0; k < y && free; k++) if (p[k * n + x] === h) free = false;
      if (!free) continue;
      p[i] = h;
      if ((x < n - 1 || (ok('left', y) && ok('right', y))) && (y < n - 1 || (ok('top', x) && ok('bottom', x)))) rec(i + 1);
      p[i] = 0;
    }
  };
  rec(0);
  return out;
}

// ---------------------------------------------------------------- the three locks

export const LOCKS: Lock[] = [
  { id: 'uebung', n: 3, sees: { left: [1, 3, 2], right: [2, 1, 2], top: [1, 3, 2], bottom: [2, 1, 2] } },
  // One peephole on every side: exactly four eyes.
  { id: 'schloss1', n: 4, sees: { left: [0, 0, 2, 0], right: [0, 0, 1, 0], top: [1, 0, 0, 0], bottom: [0, 0, 3, 0] } },
  { id: 'schloss2', n: 5, sees: { left: [0, 3, 0, 0, 2], right: [0, 0, 1, 4, 0], top: [3, 0, 1, 0, 0], bottom: [0, 0, 0, 2, 3] } },
];
