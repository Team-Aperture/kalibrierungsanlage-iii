/**
 * KAPITEL 3 · RÄTSEL 7 „Zu zweit“ (pure logic). A cabinet for two players that nobody could
 * ever finish alone.
 *
 * One step of the player is one step of the game; standing still is a step as well. A gate is
 * open as long as somebody stands on a plate with the same letter (judged before the step).
 * A gate never closes on anybody: whoever stands in it may walk on. The two can stand on the
 * same cell. Both have to reach the door.
 *
 * `route`: N3-CR0W walks a way he knows by heart, one cell per step, and waits in front of a
 * closed gate. `trail`: he does not know the level and walks exactly where the player walked,
 * `delay` steps behind; in front of a closed gate he waits and falls further behind.
 */

export type Go = 'u' | 'd' | 'l' | 'r' | 'w';
export const GOS: Go[] = ['u', 'd', 'l', 'r', 'w'];

export interface Stage {
  id: string;
  /** '#' wall, '.' floor, 'S' the player's start, 'K' N3-CR0W's start (route), 'Z' door, 'a'…'c' plates, 'A'…'C' gates. */
  rows: string[];
  mode: 'route' | 'trail';
  /** Cells N3-CR0W walks (route), without his start. */
  route?: number[];
  /** Steps he stays behind (trail). */
  delay?: number;
}

export interface Duo {
  me: number;
  /** Null: not in the picture yet (trail, before the first steps). */
  crow: number | null;
  /** route: how many cells he has walked. */
  done: number;
  /** trail: cells the player has been on and N3-CR0W has not. */
  trail: number[];
  steps: number;
}

const VEC: Record<Go, readonly [number, number]> = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0], w: [0, 0] };
export const width = (s: Stage): number => s.rows[0].length;
export const at = (s: Stage, i: number): string => s.rows[Math.floor(i / width(s))][i % width(s)];
const find = (s: Stage, ch: string): number => s.rows.join('').indexOf(ch);

export function startOf(s: Stage): Duo {
  const me = find(s, 'S');
  return s.mode === 'route' ? { me, crow: find(s, 'K'), done: 0, trail: [], steps: 0 } : { me, crow: null, done: 0, trail: [me], steps: 0 };
}

const isGate = (ch: string): boolean => ch === 'A' || ch === 'B' || ch === 'C';
export const isPlate = (ch: string): boolean => ch === 'a' || ch === 'b' || ch === 'c';

/** Letters of the gates that are open right now. */
export function openGates(s: Stage, d: Duo): Set<string> {
  const out = new Set<string>();
  for (const c of [d.me, d.crow]) if (c !== null && isPlate(at(s, c))) out.add(at(s, c).toUpperCase());
  return out;
}

export const isDone = (s: Stage, d: Duo): boolean => at(s, d.me) === 'Z' && d.crow !== null && at(s, d.crow) === 'Z';

export type Refusal = 'wand' | 'tor';

export function step(s: Stage, d: Duo, go: Go): Duo | Refusal {
  const w = width(s);
  const open = openGates(s, d);
  const passable = (c: number) => !isGate(at(s, c)) || open.has(at(s, c));
  const x = (d.me % w) + VEC[go][0];
  const y = Math.floor(d.me / w) + VEC[go][1];
  if (x < 0 || y < 0 || x >= w || y >= s.rows.length) return 'wand';
  const me = y * w + x;
  if (at(s, me) === '#') return 'wand';
  if (go !== 'w' && !passable(me)) return 'tor';
  const next: Duo = { me, crow: d.crow, done: d.done, trail: d.trail, steps: d.steps + 1 };
  if (s.mode === 'route') {
    const to = s.route![d.done];
    if (to !== undefined && passable(to)) {
      next.crow = to;
      next.done = d.done + 1;
    }
    return next;
  }
  next.trail = [...d.trail, me];
  const to = next.trail[0];
  // He keeps his distance until the player is through the door; then he catches up.
  if ((next.trail.length > s.delay! || at(s, me) === 'Z') && (to === d.crow || passable(to))) {
    next.crow = to;
    next.trail = next.trail.slice(1);
  }
  return next;
}

export function replay(s: Stage, gos: readonly Go[]): Duo | null {
  let d = startOf(s);
  for (const g of gos) {
    const n = step(s, d, g);
    if (typeof n === 'string') return null;
    d = n;
  }
  return d;
}

/** Far more than anybody walks in one picture: a list that was merely long used to be thrown away after a reload. */
export const MAX_GOS = 5000;
export function validGos(s: Stage, v: unknown, max = MAX_GOS): v is Go[] {
  return Array.isArray(v) && v.length <= max && v.every((g) => GOS.includes(g as Go)) && replay(s, v as Go[]) !== null;
}

/**
 * What the rest of a picture depends on. Where he walks in the player's footsteps, it does not matter which
 * cells those were, only what they are: floor, a plate, a gate, the door, or the same cell once more (a wait).
 * Two positions that agree in this go on in exactly the same way, whatever the player does, so the search
 * treats them as one. (With the cells themselves in the key every detour was a position of its own, and a search
 * that started behind a waiting N3-CR0W ran out of budget before it found a way of fourteen steps.)
 */
function shape(s: Stage, d: Duo): string {
  if (s.mode === 'route') return `${d.me}|${d.done}`;
  const here = d.crow === null ? '-' : at(s, d.crow);
  let out = `${d.me}|${isPlate(here) || here === 'Z' || here === '-' ? here : '.'}|`;
  let prev = d.crow;
  for (const c of d.trail) {
    const ch = at(s, c);
    out += c === prev ? '=' : isPlate(ch) || isGate(ch) || ch === 'Z' ? ch : '.';
    prev = c;
  }
  return out;
}

/** Steps to the door from every cell, as if all gates stood open. */
function toDoor(s: Stage): number[] {
  const w = width(s);
  const n = w * s.rows.length;
  const out = new Array<number>(n).fill(Infinity);
  const door = find(s, 'Z');
  out[door] = 0;
  const queue = [door];
  for (const c of queue)
    for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
      const x = (c % w) + dx;
      const y = Math.floor(c / w) + dy;
      if (x < 0 || y < 0 || x >= w || y >= s.rows.length) continue;
      const to = y * w + x;
      if (at(s, to) === '#' || out[to] !== Infinity) continue;
      out[to] = out[c] + 1;
      queue.push(to);
    }
  return out;
}

/**
 * Shortest way for both through the door. `complete` says whether everything was looked at: only then does
 * "no way" mean that there is none (among the ways on which he falls at most fourteen steps further behind).
 *
 * The search goes for the door first: no way can be shorter than the player's own way to the door plus the
 * steps N3-CR0W then still has to walk in the player's footprints. Positions are taken in the order of what
 * they have cost plus that estimate, so the first way that arrives is still a shortest one.
 */
export function search(s: Stage, from: Duo = startOf(s), limit = 400_000): { way: Go[] | null; complete: boolean } {
  // Falling hopelessly behind is not worth searching. Counted from where he is now, not from the start.
  const far = Math.max(s.delay ?? 0, from.trail.length) + 14;
  const door = s.mode === 'trail' ? toDoor(s) : null;
  const least = (d: Duo): number => {
    if (!door) return 0;
    if (d.crow !== null && at(s, d.crow) === 'Z') return door[d.me];
    const z = d.trail.findIndex((c) => at(s, c) === 'Z');
    return z < 0 ? door[d.me] + d.trail.length : Math.max(door[d.me], z + 1);
  };
  interface Node {
    d: Duo;
    prev: Node | null;
    go: Go | null;
    cost: number;
  }
  const seen = new Set([shape(s, from)]);
  const open: Node[][] = [];
  const put = (n: Node): void => {
    const f = n.cost + least(n.d);
    if (Number.isFinite(f)) (open[f] ??= []).push(n);
  };
  put({ d: from, prev: null, go: null, cost: 0 });
  let cut = false;
  for (let f = 0; f < open.length; f++) {
    const row = open[f];
    if (!row) continue;
    // A row may grow while it is read: a step that costs one and brings the door one step nearer stays in it.
    for (let i = 0; i < row.length; i++) {
      const n = row[i];
      if (isDone(s, n.d)) {
        const out: Go[] = [];
        for (let e: Node | null = n; e?.go; e = e.prev) out.unshift(e.go);
        return { way: out, complete: true };
      }
      if (seen.size >= limit) return { way: null, complete: false };
      for (const go of GOS) {
        const d = step(s, n.d, go);
        if (typeof d === 'string') continue;
        if (d.trail.length > far) {
          cut = true;
          continue;
        }
        const k = shape(s, d);
        if (seen.has(k)) continue;
        seen.add(k);
        put({ d, prev: n, go, cost: n.cost + 1 });
      }
    }
  }
  return { way: null, complete: !cut };
}

/** Shortest way for both through the door, or null. */
export const solve = (s: Stage, from: Duo = startOf(s), limit = 400_000): Go[] | null => search(s, from, limit).way;

/** Where the player can still get to while N3-CR0W stands where he stands. */
function reach(s: Stage, d: Duo): Set<number> {
  const w = width(s);
  const held = d.crow !== null && isPlate(at(s, d.crow)) ? at(s, d.crow).toUpperCase() : '';
  const seen = new Set([d.me]);
  const queue = [d.me];
  for (const c of queue)
    for (const go of ['u', 'd', 'l', 'r'] as const) {
      const x = (c % w) + VEC[go][0];
      const y = Math.floor(c / w) + VEC[go][1];
      if (x < 0 || y < 0 || x >= w || y >= s.rows.length) continue;
      const n = y * w + x;
      const ch = at(s, n);
      // A gate lets the player in if N3-CR0W holds it open, or if the player steps into it straight off its own plate.
      if (ch === '#' || seen.has(n) || (isGate(ch) && ch !== held && at(s, c) !== ch.toLowerCase())) continue;
      seen.add(n);
      queue.push(n);
    }
  return seen;
}

/**
 * True only when it is certain that the two cannot both reach the door any more, so that the
 * board can say so at once instead of letting the player search for a way that is not there.
 */
export function lost(s: Stage, d: Duo): boolean {
  if (isDone(s, d)) return false;
  if (s.mode === 'route') {
    // Few positions (cell × how far he has walked): the search is complete.
    const key = (q: Duo) => q.me * 1000 + q.done;
    const seen = new Set([key(d)]);
    const queue = [d];
    for (const q of queue)
      for (const go of GOS) {
        const n = step(s, q, go);
        if (typeof n === 'string' || seen.has(key(n))) continue;
        if (isDone(s, n)) return false;
        seen.add(key(n));
        queue.push(n);
      }
    return true;
  }
  // In the player's footsteps: he is stuck for good if he waits at a gate whose plates the player cannot get to.
  const to = d.trail[0];
  if (d.crow === null || to === undefined || to === d.crow) return false;
  const gate = at(s, to);
  if (!isGate(gate) || openGates(s, d).has(gate)) return false;
  const can = reach(s, d);
  return ![...can].some((c) => at(s, c) === gate.toLowerCase());
}

// ---------------------------------------------------------------- the five stages

export const STAGES: Stage[] = [
  // The first two he has played a thousand times, always up to the gate.
  { id: 'eins', mode: 'route', rows: ['###.#.#', '#Z##aKA', '#a.A...', '#..#..S', '##.####'], route: [11, 18, 17, 16, 15, 8] },
  { id: 'zwei', mode: 'route', rows: ['#..#..#.', '..a.Z#.#', '.b###.#.', '..###.#.', '.#S#..##', '.AB..bKa'], route: [45, 44, 43, 42, 41, 40, 32, 24, 25, 17, 9, 10, 11, 12] },
  // From here on he has never been.
  { id: 'drei', mode: 'trail', delay: 3, rows: ['..#.a##', '#.#..#.', '...SA.a', '####Z..', '...##.#'] },
  { id: 'vier', mode: 'trail', delay: 3, rows: ['..A.##.#', '.###...#', 'b..#.#..', '.ZAS.##.', 'a#B##.#.', '##..ab..'] },
  { id: 'fuenf', mode: 'trail', delay: 3, rows: ['.a#..cC.#', '....###ba', '.###C#S#B', '..##...#.', '#....#A.Z', '#..###b..'] },
];
