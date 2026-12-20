/**
 * KAPITEL 1 · PUZZLE "Sperrgut" (pure logic, no rendering).
 *
 * The original hint desk is three floor squares long and moves as one piece on the
 * powered loading floor of the Rangierboden. Its two ends are told apart by a
 * permanent metal notch (and Z0TTL-77's two hearts): H is the filled-heart end, D the
 * other end. The middle square is always occupied too.
 *
 * Moves (no momentum, no limit, all reversible):
 *  · slide one square along the desk's own length, towards H or towards D;
 *  · a quarter turn clockwise or counter-clockwise around either end. The pivot end
 *    stays put and the other end sweeps round. The carrier's folding safety frame
 *    needs the whole 3×3 square spanned by the old and the new position free,
 *    including the outer corner.
 *
 * Coordinates: columns x = 1…W to the right, rows y = 1…H downwards in the local
 * floor plan. "Clockwise" is clockwise in that plan (east → south); the dimetric
 * projection preserves orientation, so it is also clockwise on screen.
 */

export type P = readonly [number, number];

export interface DeskState {
  h: P;
  d: P;
}

export type MoveId = 'toH' | 'toD' | 'cwH' | 'ccwH' | 'cwD' | 'ccwD';
export const MOVES: MoveId[] = ['toH', 'toD', 'cwH', 'ccwH', 'cwD', 'ccwD'];

export interface FloorDef {
  w: number;
  h: number;
  obstacles: P[];
  start: DeskState;
  dock: DeskState;
}

export const SPERRGUT: FloorDef = {
  w: 7,
  h: 6,
  obstacles: [
    [4, 6],
    [2, 5],
    [6, 3],
    [4, 1],
    [5, 2],
  ],
  start: { h: [1, 2], d: [3, 2] },
  dock: { h: [7, 5], d: [5, 5] },
};

const eq = (a: P, b: P) => a[0] === b[0] && a[1] === b[1];
export const sameState = (a: DeskState, b: DeskState) => eq(a.h, b.h) && eq(a.d, b.d);
export const stateKey = (s: DeskState) => `${s.h[0]},${s.h[1]}|${s.d[0]},${s.d[1]}`;

export function middle(s: DeskState): P {
  return [(s.h[0] + s.d[0]) / 2, (s.h[1] + s.d[1]) / 2];
}

export function cells(s: DeskState): P[] {
  return [s.h, middle(s), s.d];
}

export function isDocked(s: DeskState, def: FloorDef = SPERRGUT): boolean {
  return sameState(s, def.dock);
}

function free(p: P, def: FloorDef): boolean {
  return p[0] >= 1 && p[0] <= def.w && p[1] >= 1 && p[1] <= def.h && !def.obstacles.some((o) => eq(o, p));
}

/** A well-formed desk: three collinear, adjacent squares inside the floor, not on an obstacle. */
export function validState(s: DeskState, def: FloorDef = SPERRGUT): boolean {
  const dx = s.d[0] - s.h[0];
  const dy = s.d[1] - s.h[1];
  const straight = (Math.abs(dx) === 2 && dy === 0) || (Math.abs(dy) === 2 && dx === 0);
  return straight && cells(s).every((c) => Number.isInteger(c[0]) && Number.isInteger(c[1]) && free(c, def));
}

/** Clockwise quarter turn of a plan vector (y down): east → south. */
const cw = (v: P): P => [-v[1], v[0]];
const ccw = (v: P): P => [v[1], -v[0]];

export interface MoveResult {
  ok: boolean;
  next: DeskState;
  /** Squares the move needs free (the desk's new squares, or the pivot's 3×3 frame). */
  sweep: P[];
  /** First obstructing or off-floor square, if the move is blocked. */
  blocked: P | null;
}

export function tryMove(s: DeskState, m: MoveId, def: FloorDef = SPERRGUT): MoveResult {
  let next: DeskState;
  let sweep: P[];
  if (m === 'toH' || m === 'toD') {
    const ux = Math.sign(s.h[0] - s.d[0]);
    const uy = Math.sign(s.h[1] - s.d[1]);
    const k = m === 'toH' ? 1 : -1;
    next = { h: [s.h[0] + ux * k, s.h[1] + uy * k], d: [s.d[0] + ux * k, s.d[1] + uy * k] };
    sweep = cells(next);
  } else {
    const aroundH = m === 'cwH' || m === 'ccwH';
    const pivot = aroundH ? s.h : s.d;
    const far = aroundH ? s.d : s.h;
    const v: P = [far[0] - pivot[0], far[1] - pivot[1]];
    const nv = m === 'cwH' || m === 'cwD' ? cw(v) : ccw(v);
    const nfar: P = [pivot[0] + nv[0], pivot[1] + nv[1]];
    next = aroundH ? { h: pivot, d: nfar } : { h: nfar, d: pivot };
    const x0 = Math.min(pivot[0], far[0], nfar[0]);
    const y0 = Math.min(pivot[1], far[1], nfar[1]);
    sweep = [];
    for (let y = y0; y < y0 + 3; y++) for (let x = x0; x < x0 + 3; x++) sweep.push([x, y]);
  }
  const blocked = sweep.find((p) => !free(p, def)) ?? null;
  return { ok: !blocked, next, sweep, blocked };
}

/** Breadth-first search over ordered desk states. */
export function explore(def: FloorDef = SPERRGUT): { states: Map<string, DeskState>; dist: Map<string, number> } {
  const states = new Map<string, DeskState>();
  const dist = new Map<string, number>();
  const q: DeskState[] = [def.start];
  states.set(stateKey(def.start), def.start);
  dist.set(stateKey(def.start), 0);
  while (q.length) {
    const s = q.shift()!;
    for (const m of MOVES) {
      const r = tryMove(s, m, def);
      if (!r.ok) continue;
      const k = stateKey(r.next);
      if (states.has(k)) continue;
      states.set(k, r.next);
      dist.set(k, dist.get(stateKey(s))! + 1);
      q.push(r.next);
    }
  }
  return { states, dist };
}

/** Distance of every reachable state to the dock (reverse BFS: all moves are reversible). */
export function distancesToDock(def: FloorDef = SPERRGUT): Map<string, number> {
  const d = new Map<string, number>();
  const q: DeskState[] = [def.dock];
  d.set(stateKey(def.dock), 0);
  while (q.length) {
    const s = q.shift()!;
    for (const m of MOVES) {
      const r = tryMove(s, m, def);
      if (!r.ok) continue;
      const k = stateKey(r.next);
      if (d.has(k)) continue;
      d.set(k, d.get(stateKey(s))! + 1);
      q.push(r.next);
    }
  }
  return d;
}

let cachedDock: Map<string, number> | null = null;

/** A legal move from the current state that lies on a shortest route to the dock. */
export function helpfulMove(s: DeskState, def: FloorDef = SPERRGUT): MoveId | null {
  const dist = def === SPERRGUT ? (cachedDock ??= distancesToDock(def)) : distancesToDock(def);
  const here = dist.get(stateKey(s));
  if (here === undefined || here === 0) return null;
  for (const m of MOVES) {
    const r = tryMove(s, m, def);
    if (r.ok && dist.get(stateKey(r.next)) === here - 1) return m;
  }
  return null;
}

export function movesToDock(s: DeskState, def: FloorDef = SPERRGUT): number | null {
  const dist = def === SPERRGUT ? (cachedDock ??= distancesToDock(def)) : distancesToDock(def);
  return dist.get(stateKey(s)) ?? null;
}

/** Number of distinct shortest move sequences from start to dock. */
export function countShortestPaths(def: FloorDef = SPERRGUT): { length: number; count: number } {
  const { dist } = explore(def);
  const target = dist.get(stateKey(def.dock));
  if (target === undefined) return { length: -1, count: 0 };
  const ways = new Map<string, number>([[stateKey(def.start), 1]]);
  const layers: DeskState[][] = [[def.start]];
  for (let k = 0; k < target; k++) {
    const nextLayer = new Map<string, DeskState>();
    for (const s of layers[k]) {
      for (const m of MOVES) {
        const r = tryMove(s, m, def);
        if (!r.ok) continue;
        const key = stateKey(r.next);
        if (dist.get(key) !== k + 1) continue;
        ways.set(key, (ways.get(key) ?? 0) + ways.get(stateKey(s))!);
        nextLayer.set(key, r.next);
      }
    }
    layers.push([...nextLayer.values()]);
  }
  return { length: target, count: ways.get(stateKey(def.dock)) ?? 0 };
}

export function parseState(v: unknown, def: FloorDef = SPERRGUT): DeskState | null {
  if (typeof v !== 'object' || v === null) return null;
  const o = v as { h?: unknown; d?: unknown };
  const pt = (p: unknown): P | null => (Array.isArray(p) && p.length === 2 && p.every((n) => Number.isInteger(n)) ? [p[0] as number, p[1] as number] : null);
  const h = pt(o.h);
  const d = pt(o.d);
  if (!h || !d) return null;
  const s = { h, d };
  return validState(s, def) && explore(def).states.has(stateKey(s)) ? s : null;
}
