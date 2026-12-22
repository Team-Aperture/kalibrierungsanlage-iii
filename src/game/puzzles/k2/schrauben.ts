/**
 * KAPITEL 2 · RÄTSEL 1 „Die Ruheplatte“ (pure logic).
 *
 * The back of the rest plate is a lock made of holes and screws. A screw may jump over a
 * neighbouring screw (left, right, up, down) into the empty hole right behind it; the
 * screw it jumped over drops out. The clamp opens when a single screw is left and sits in
 * the marked hole.
 *
 * Positions are bit masks over the plate's cells (at most 30 of them).
 */

export interface Plate {
  id: string;
  w: number;
  h: number;
  /** Bit mask of the holes. */
  holes: number;
  start: number;
  /** Cell index of the marked hole. */
  goal: number;
}

/** from → to; the screw between them drops out. */
export type Jump = readonly [from: number, to: number];

/** '#' screw, 'o' empty hole, 'G' marked empty hole, 'S' marked hole with a screw, ' ' or '.' plain metal. */
export function plate(id: string, rows: string[]): Plate {
  const w = rows[0].length;
  let holes = 0;
  let start = 0;
  let goal = -1;
  rows.forEach((r, y) =>
    [...r].forEach((ch, x) => {
      const i = y * w + x;
      if (ch === '.' || ch === ' ') return;
      holes |= 1 << i;
      if (ch === '#' || ch === 'S') start |= 1 << i;
      if (ch === 'G' || ch === 'S') goal = i;
    }),
  );
  return { id, w, h: rows.length, holes, start, goal };
}

export const has = (mask: number, i: number): boolean => (mask & (1 << i)) !== 0;

export function count(mask: number): number {
  let n = 0;
  for (let m = mask; m; m &= m - 1) n++;
  return n;
}

const DIRS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
] as const;

/** Every legal jump in a position. */
export function jumps(p: Plate, pegs: number): Jump[] {
  const out: Jump[] = [];
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      const i = y * p.w + x;
      if (!has(pegs, i)) continue;
      for (const [dx, dy] of DIRS) {
        const tx = x + dx * 2;
        const ty = y + dy * 2;
        if (tx < 0 || ty < 0 || tx >= p.w || ty >= p.h) continue;
        const t = ty * p.w + tx;
        if (has(p.holes, t) && !has(pegs, t) && has(pegs, (y + dy) * p.w + x + dx)) out.push([i, t]);
      }
    }
  return out;
}

export const over = (j: Jump): number => (j[0] + j[1]) / 2;

export function isJump(p: Plate, pegs: number, j: Jump): boolean {
  return jumps(p, pegs).some(([a, b]) => a === j[0] && b === j[1]);
}

export function applyJump(pegs: number, j: Jump): number {
  return (pegs & ~(1 << j[0]) & ~(1 << over(j))) | (1 << j[1]);
}

/** Plays a history from the start; null if any step is illegal. */
export function replay(p: Plate, history: ReadonlyArray<Jump>): number | null {
  let pegs = p.start;
  for (const j of history) {
    if (!isJump(p, pegs, j)) return null;
    pegs = applyJump(pegs, j);
  }
  return pegs;
}

export const isOpen = (p: Plate, pegs: number): boolean => pegs === 1 << p.goal;
export const isStuck = (p: Plate, pegs: number): boolean => !isOpen(p, pegs) && jumps(p, pegs).length === 0;

/** Remaining jumps that open the clamp from here, or null when it cannot be opened any more. */
export function solve(p: Plate, pegs: number, dead: Set<number> = new Set()): Jump[] | null {
  if (isOpen(p, pegs)) return [];
  if (dead.has(pegs)) return null;
  for (const j of jumps(p, pegs)) {
    const rest = solve(p, applyJump(pegs, j), dead);
    if (rest) return [j, ...rest];
  }
  dead.add(pegs);
  return null;
}

// ---------------------------------------------------------------- the three clamps

/** Practice: the cover plate. */
export const DECKEL = plate('deckel', ['oooGo', 'o##oo', 'ooo#o', 'ooooo']);
/** H1's clamp: a small key made of eight screws. */
export const SCHELLE_H1 = plate('h1', ['Go#ooo', 'o#o###', 'oo#o##', 'oooooo']);
/** HATZZ's clamp: twelve screws in the shape of a big key. */
export const SCHELLE_HATZZ = plate('hatzz', ['###oGo', '#o####', '###o#o', 'oooooo']);

export const PLATES = [DECKEL, SCHELLE_H1, SCHELLE_HATZZ];
