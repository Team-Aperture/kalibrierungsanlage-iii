/**
 * KAPITEL 3 · RÄTSEL 1 „Der Grüne Wald“ (pure logic). A monochrome handheld game with a
 * contrast wheel on its side.
 *
 * What cannot be seen on the screen is not there. Pale things show only at strong contrast,
 * medium ones at normal and strong, dark ones always. Hedges stand in the way as long as
 * they can be seen; planks carry the wanderer only as long as they can be seen. Turning the
 * wheel costs battery, walking is free. The wheel does not turn while the wanderer stands
 * where a hedge would grow or a plank would vanish.
 */

/** 1 pale, 2 normal, 3 strong. */
export type Contrast = 1 | 2 | 3;
export type Act = 'u' | 'd' | 'l' | 'r' | '+' | '-';
export const ACTS: Act[] = ['u', 'd', 'l', 'r', '+', '-'];

export interface Screen {
  id: string;
  /**
   * '.' ground, '#' water (dark, always there), 'h'/'H' hedge pale/medium,
   * 'b'/'B' plank over water pale/medium, 'S' start, 'Z' goal, 'o' mushroom.
   */
  rows: string[];
  start: Contrast;
  /** Turns of the wheel the battery is good for. */
  battery: number;
}

export interface Pos {
  cell: number;
  k: Contrast;
  /** Bit per mushroom, in reading order. */
  got: number;
  turns: number;
}

const VEC: Record<'u' | 'd' | 'l' | 'r', readonly [number, number]> = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };

export const width = (s: Screen): number => s.rows[0].length;
export const at = (s: Screen, i: number): string => s.rows[Math.floor(i / width(s))][i % width(s)];
export const items = (s: Screen): number[] => [...s.rows.join('')].flatMap((ch, i) => (ch === 'o' ? [i] : []));

/** Is this thing on the screen at this contrast? (Ground counts as "nothing to see".) */
export function visible(ch: string, k: Contrast): boolean {
  if (ch === 'h' || ch === 'b') return k === 3;
  if (ch === 'H' || ch === 'B') return k >= 2;
  return true;
}

export function walkable(ch: string, k: Contrast): boolean {
  if (ch === '#') return false;
  if (ch === 'h' || ch === 'H') return !visible(ch, k);
  if (ch === 'b' || ch === 'B') return visible(ch, k);
  return true;
}

export const startOf = (s: Screen): Pos => ({ cell: s.rows.join('').indexOf('S'), k: s.start, got: 0, turns: 0 });
export const allGot = (s: Screen, p: Pos): boolean => p.got === (1 << items(s).length) - 1;
export const isDone = (s: Screen, p: Pos): boolean => at(s, p.cell) === 'Z' && allGot(s, p);

export type Refusal = 'rand' | 'wasser' | 'hecke' | 'steg' | 'anschlag' | 'batterie' | 'waechst' | 'weg';

/** Tries one action; a refusal says why nothing happened. */
export function act(s: Screen, p: Pos, a: Act): Pos | Refusal {
  if (a === '+' || a === '-') {
    const k = p.k + (a === '+' ? 1 : -1);
    if (k < 1 || k > 3) return 'anschlag';
    if (p.turns >= s.battery) return 'batterie';
    const ch = at(s, p.cell);
    if (!walkable(ch, k as Contrast)) return ch === 'h' || ch === 'H' ? 'waechst' : 'weg';
    return { ...p, k: k as Contrast, turns: p.turns + 1 };
  }
  const w = width(s);
  const x = (p.cell % w) + VEC[a][0];
  const y = Math.floor(p.cell / w) + VEC[a][1];
  if (x < 0 || y < 0 || x >= w || y >= s.rows.length) return 'rand';
  const cell = y * w + x;
  const ch = at(s, cell);
  if (!walkable(ch, p.k)) return ch === '#' ? 'wasser' : ch === 'h' || ch === 'H' ? 'hecke' : 'steg';
  const i = items(s).indexOf(cell);
  return { ...p, cell, got: i < 0 ? p.got : p.got | (1 << i) };
}

export function replay(s: Screen, acts: readonly Act[]): Pos | null {
  let p = startOf(s);
  for (const a of acts) {
    const q = act(s, p, a);
    if (typeof q === 'string') return null;
    p = q;
  }
  return p;
}

/** Far more than anybody walks on one screen: a list that was merely long used to be thrown away after a reload. */
export const MAX_ACTS = 5000;
export function validActs(s: Screen, v: unknown, max = MAX_ACTS): v is Act[] {
  return Array.isArray(v) && v.length <= max && v.every((a) => ACTS.includes(a as Act)) && replay(s, v as Act[]) !== null;
}

/** Shortest walk at the current contrast, or null. */
export function walk(s: Screen, p: Pos, to: number): Act[] | null {
  const prev = new Map<number, { c: number; a: Act } | null>([[p.cell, null]]);
  const queue = [p.cell];
  for (const c of queue) {
    if (c === to) {
      const out: Act[] = [];
      for (let e = prev.get(c); e; e = prev.get(e.c)) out.unshift(e.a);
      return out;
    }
    for (const a of ['u', 'd', 'l', 'r'] as const) {
      const q = act(s, { ...p, cell: c }, a);
      if (typeof q === 'string' || prev.has(q.cell)) continue;
      prev.set(q.cell, { c, a });
      queue.push(q.cell);
    }
  }
  return null;
}

/** A way that needs as few turns of the wheel as possible (then as few steps), or null. */
export function solve(s: Screen, from: Pos = startOf(s)): Act[] | null {
  const key = (p: Pos) => p.cell * 4 + p.k + p.got * 4096;
  let layer: Array<{ p: Pos; way: Act[] }> = [{ p: from, way: [] }];
  const seen = new Set<number>([key(from)]);
  while (layer.length) {
    // Everything that can be walked to without touching the wheel …
    for (let i = 0; i < layer.length; i++) {
      const { p, way } = layer[i];
      if (isDone(s, p)) return way;
      for (const a of ['u', 'd', 'l', 'r'] as const) {
        const q = act(s, p, a);
        if (typeof q === 'string' || seen.has(key(q))) continue;
        seen.add(key(q));
        layer.push({ p: q, way: [...way, a] });
      }
    }
    // … and then one turn.
    const next: typeof layer = [];
    for (const { p, way } of layer)
      for (const a of ['+', '-'] as const) {
        const q = act(s, p, a);
        if (typeof q === 'string' || seen.has(key(q))) continue;
        seen.add(key(q));
        next.push({ p: q, way: [...way, a] });
      }
    layer = next;
  }
  return null;
}

// ---------------------------------------------------------------- the three screens

export const SCREENS: Screen[] = [
  // Practice: three turns, and all three contrasts are needed.
  { id: 'wiese', rows: ['...HZ', '.B.HH', '...bb', 'Sh.bo'], start: 2, battery: 5 },
  { id: 'wald', rows: ['..SH...', 'b###.h.', 'o####.#', '#....H.', 'oB.##.#', '..#Z.b.'], start: 2, battery: 8 },
  { id: 'insel', rows: ['...H..B.', 'b.H..#Z#', 'o#S#####', '.#.b###.', '.##o....', 'H##.B.h.', 'o##.....'], start: 2, battery: 13 },
];
