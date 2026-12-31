/**
 * KAPITEL 2 · RÄTSEL 2 „Im Gleichschritt“ (pure logic).
 *
 * Two lanes lie side by side. One control moves both keys at once: H1 goes where you
 * point, HATZZ goes the same way up and down but mirrored left and right. A key that
 * would run into a wall stays where it is while the other one still moves; that is the
 * only way to change how the two stand to each other. Both have to float over their
 * keyholes at the same time.
 *
 * Shutters: a round pad opens the shutter with the same sign as long as somebody floats
 * over it (either key, either lane).
 */

export type Dir = 'up' | 'down' | 'left' | 'right';
export const DIRS: Dir[] = ['up', 'down', 'left', 'right'];

export interface Lane {
  /** '#' wall, '.' floor, 'S' start, 'K' keyhole, 'a' pad, 'A' shutter. */
  rows: string[];
}

export interface Course {
  id: string;
  /** H1 on the left, HATZZ on the right. */
  h1: Lane;
  hatzz: Lane;
}

export interface Pair {
  /** Cell index in H1's lane. */
  a: number;
  /** Cell index in HATZZ's lane. */
  b: number;
}

const VEC: Record<Dir, readonly [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const mirrored = (d: Dir): Dir => (d === 'left' ? 'right' : d === 'right' ? 'left' : d);

export const width = (l: Lane): number => l.rows[0].length;
const at = (l: Lane, i: number): string => l.rows[Math.floor(i / width(l))][i % width(l)];
const find = (l: Lane, ch: string): number => {
  const k = l.rows.join('').indexOf(ch);
  return k;
};

export const startOf = (c: Course): Pair => ({ a: find(c.h1, 'S'), b: find(c.hatzz, 'S') });
export const isDone = (c: Course, p: Pair): boolean => at(c.h1, p.a) === 'K' && at(c.hatzz, p.b) === 'K';

/** Is the shutter up right now? (Judged before the step.) */
export const padPressed = (c: Course, p: Pair): boolean => at(c.h1, p.a) === 'a' || at(c.hatzz, p.b) === 'a';

function step(l: Lane, i: number, d: Dir, open: boolean): number {
  const w = width(l);
  const x = (i % w) + VEC[d][0];
  const y = Math.floor(i / w) + VEC[d][1];
  if (x < 0 || y < 0 || x >= w || y >= l.rows.length) return i;
  const ch = l.rows[y][x];
  if (ch === '#' || (ch === 'A' && !open)) return i;
  return y * w + x;
}

export interface Step {
  pair: Pair;
  /** Which key was held up by a wall. */
  heldA: boolean;
  heldB: boolean;
}

export function move(c: Course, p: Pair, d: Dir): Step {
  const open = padPressed(c, p);
  const a = step(c.h1, p.a, d, open);
  const b = step(c.hatzz, p.b, mirrored(d), open);
  return { pair: { a, b }, heldA: a === p.a, heldB: b === p.b };
}

export function replay(c: Course, history: readonly Dir[]): Pair {
  let p = startOf(c);
  for (const d of history) p = move(c, p, d).pair;
  return p;
}

/** `max` is far more than anybody walks: a list that was merely long used to be thrown away after a reload. */
export function validHistory(v: unknown, max = 5000): v is Dir[] {
  return Array.isArray(v) && v.length <= max && v.every((d) => DIRS.includes(d as Dir));
}

/** Shortest way from a position to both keyholes (breadth-first), or null. */
export function solve(c: Course, from: Pair = startOf(c)): Dir[] | null {
  const key = (p: Pair) => p.a * 1000 + p.b;
  const prev = new Map<number, { p: Pair; d: Dir } | null>([[key(from), null]]);
  let frontier = [from];
  while (frontier.length) {
    const next: Pair[] = [];
    for (const p of frontier) {
      if (isDone(c, p)) {
        const out: Dir[] = [];
        let cur = p;
        for (let e = prev.get(key(cur)); e; e = prev.get(key(cur))) {
          out.unshift(e.d);
          cur = e.p;
        }
        return out;
      }
      for (const d of DIRS) {
        const q = move(c, p, d).pair;
        if (prev.has(key(q))) continue;
        prev.set(key(q), { p, d });
        next.push(q);
      }
    }
    frontier = next;
  }
  return null;
}

// ---------------------------------------------------------------- the three courses

export const COURSES: Course[] = [
  // Practice: one wall is enough to shift the two against each other.
  { id: 'uebung', h1: { rows: ['....', '....', '.K.S', '.#..'] }, hatzz: { rows: ['...#', '.#.K', '..S.', '.#..'] } },
  { id: 'bahn1', h1: { rows: ['..S..', '....#', '..#.#', '##..K', '....#'] }, hatzz: { rows: ['#S.#.', '.#...', '.#.#.', '...K.', '.#.#.'] } },
  // With a shutter: HATZZ only gets through while H1 floats over the pad.
  {
    id: 'bahn2',
    h1: { rows: ['..#.#.', '..S...', '.#..#.', '...#..', '...K.#', '.#.#a.'] },
    hatzz: { rows: ['#....K', '..##.A', '##..#.', '....#.', 'S#..#.', '.#....'] },
  },
];
