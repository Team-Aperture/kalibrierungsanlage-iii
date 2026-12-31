/**
 * KAPITEL 3 · optional „DUNKELPROTOKOLL“ (pure logic). The spin-off that was never released:
 * a dark maze seen through one's own eyes. Three pages lie in it, and something with one red
 * eye walks after you. It only wants a form signed, in triplicate. Whoever it reaches with an
 * incomplete form gets filed, and that is the end of the run.
 *
 * Turn by turn: nothing moves unless the player does, and the eye walks half as fast. Every
 * fourth step lightning shows the whole corridor (and the eye, wherever it is); otherwise you
 * see one cell ahead. How far away it is can always be heard.
 */

export const MAZE = ['#########', '#S..#..1#', '#.#.#.#.#', '#.#...#.#', '#.###.#.#', '#...#...#', '###.#.#.#', '#3..V.#2#', '#########'];
export const SIZE = 9;

export type Act = 'vor' | 'links' | 'rechts' | 'warten';
/** North, east, south, west. */
export type Facing = 0 | 1 | 2 | 3;
export const AHEAD: ReadonlyArray<readonly [number, number]> = [[0, -1], [1, 0], [0, 1], [-1, 0]];

export interface Dark {
  x: number;
  y: number;
  dir: Facing;
  /** Bit per page. */
  pages: number;
  /** The unit. */
  vx: number;
  vy: number;
  steps: number;
  /** How often the unit has caught the player with an incomplete form. */
  visits: number;
  signed: boolean;
  /** It reached the player before the form was complete: this run is over. */
  caught: boolean;
  /** Cells that have been stood on or seen. */
  seen: Set<number>;
  /** Where the unit was when it was last seen (cell), or -1. */
  spot: number;
}

const find = (ch: string): [number, number] => {
  const y = MAZE.findIndex((r) => r.includes(ch));
  return [MAZE[y].indexOf(ch), y];
};
export const wall = (x: number, y: number): boolean => (MAZE[y]?.[x] ?? '#') === '#';
const HOME = find('V');
export const ALL_PAGES = 7;
export const PAGE_AT: ReadonlyArray<readonly [number, number]> = ['1', '2', '3'].map(find);

export function startOf(visits = 0): Dark {
  const [x, y] = find('S');
  return look({ x, y, dir: 1, pages: 0, vx: HOME[0], vy: HOME[1], steps: 0, visits, signed: false, caught: false, seen: new Set(), spot: -1 });
}

export const lightning = (d: Dark): boolean => d.steps % 4 === 0;

/** Is the unit in view: straight ahead in the light of a flash, or right in front of the player. */
export function eyeAhead(d: Dark): number {
  const [dx, dy] = AHEAD[d.dir];
  for (let k = 1; k < SIZE; k++) {
    const x = d.x + dx * k;
    const y = d.y + dy * k;
    if (wall(x, y)) return 0;
    if (x === d.vx && y === d.vy) return lightning(d) || k === 1 ? k : 0;
  }
  return 0;
}

/** Remembers what can be seen from here. A flash shows the corridor ahead, and the red eye wherever it stands. */
function look(d: Dark): Dark {
  const seen = new Set(d.seen);
  seen.add(d.y * SIZE + d.x);
  const [dx, dy] = AHEAD[d.dir];
  for (let k = 1; k <= (lightning(d) ? 8 : 1); k++) {
    const x = d.x + dx * k;
    const y = d.y + dy * k;
    if (wall(x, y)) break;
    seen.add(y * SIZE + x);
  }
  const spot = lightning(d) || eyeAhead(d) ? d.vy * SIZE + d.vx : d.spot;
  return { ...d, seen, spot };
}

/** Steps between the two, along the corridors. */
export const gap = (d: Dark): number => distances(d.x, d.y)[d.vy * SIZE + d.vx];

/** Steps from every cell to (x, y). The corridors never change, so each cell is counted out once and kept. */
const FAR = new Map<number, readonly number[]>();
export function distances(x: number, y: number): readonly number[] {
  const known = FAR.get(y * SIZE + x);
  if (known) return known;
  const out = new Array<number>(SIZE * SIZE).fill(Infinity);
  out[y * SIZE + x] = 0;
  const queue = [y * SIZE + x];
  for (const c of queue)
    for (const [dx, dy] of AHEAD) {
      const X = (c % SIZE) + dx;
      const Y = Math.floor(c / SIZE) + dy;
      if (wall(X, Y) || out[Y * SIZE + X] !== Infinity) continue;
      out[Y * SIZE + X] = out[c] + 1;
      queue.push(Y * SIZE + X);
    }
  FAR.set(y * SIZE + x, out);
  return out;
}

export type Happening = 'wand' | 'blatt' | 'erwischt' | 'unterschrieben' | null;

export function act(d: Dark, a: Act): { d: Dark; what: Happening } {
  const r = move(d, a);
  return r.d === d ? r : { d: look(r.d), what: r.what };
}

/**
 * The rules of one step, without what the player remembers having seen. A search for a safe way takes
 * thousands of steps and needs nothing else: the memory would be copied for every one of them.
 */
function move(d: Dark, a: Act): { d: Dark; what: Happening } {
  if (d.signed || d.caught) return { d, what: null };
  if (a === 'links' || a === 'rechts') return { d: { ...d, dir: ((d.dir + (a === 'links' ? 3 : 1)) % 4) as Facing }, what: null };
  let { x, y } = d;
  if (a === 'vor') {
    const [dx, dy] = AHEAD[d.dir];
    if (wall(x + dx, y + dy)) return { d, what: 'wand' };
    x += dx;
    y += dy;
  }
  let what: Happening = null;
  const page = PAGE_AT.findIndex(([px, py]) => px === x && py === y);
  let pages = d.pages;
  if (page >= 0 && !(pages & (1 << page))) {
    pages |= 1 << page;
    what = 'blatt';
  }
  const steps = d.steps + 1;
  let { vx, vy, visits } = d;
  let signed: boolean = d.signed;
  let caught: boolean = d.caught;
  const meets = () => vx === x && vy === y;
  // One step for every two of the player's: the unit is in no hurry, it is in the right.
  if (!meets() && steps % 2 === 0) {
    const far = distances(x, y);
    const next = AHEAD.map(([dx, dy]) => [vx + dx, vy + dy] as const).filter(([X, Y]) => !wall(X, Y)).sort((p, q) => far[p[1] * SIZE + p[0]] - far[q[1] * SIZE + q[0]])[0];
    [vx, vy] = next;
  }
  if (meets()) {
    if (pages === ALL_PAGES) {
      signed = true;
      what = 'unterschrieben';
    } else {
      // An incomplete form. It files whatever it finds, and it has found the player.
      visits++;
      caught = true;
      what = 'erwischt';
    }
  }
  return { d: { ...d, x, y, pages, vx, vy, visits, signed, caught, steps }, what };
}

/** A walk in compass directions (0 north … 3 west, 4 = stand still) that ends in a signature without ever being caught, or null. */
export function safeWalk(from: Dark): number[] | null {
  if (from.signed) return [];
  if (from.caught) return null;
  // Facing does not matter: turning is free.
  const key = (d: Dark) => (((d.y * SIZE + d.x) * 8 + d.pages) * SIZE * SIZE + d.vy * SIZE + d.vx) * 2 + (d.steps % 2);
  const seen = new Set([key(from)]);
  let layer: Array<{ d: Dark; prev: unknown; go: number }> = [{ d: from, prev: null, go: -1 }];
  while (layer.length) {
    const next: typeof layer = [];
    for (const n of layer)
      for (let go = 0; go < 5; go++) {
        const r = go === 4 ? move(n.d, 'warten') : move({ ...n.d, dir: go as Facing }, 'vor');
        if (r.what === 'wand' || r.d.caught) continue;
        const e = { d: r.d, prev: n, go };
        if (r.d.signed) {
          const out: number[] = [];
          for (let q: typeof e | null = e; q && q.go >= 0; q = q.prev as typeof e | null) out.unshift(q.go);
          return out;
        }
        const k = key(r.d);
        if (seen.has(k)) continue;
        seen.add(k);
        next.push(e);
      }
    layer = next;
  }
  return null;
}

/** The same as key presses: turn until the way is ahead, then step. */
export function safePlan(from: Dark): Act[] | null {
  const walk = safeWalk(from);
  if (!walk) return null;
  const out: Act[] = [];
  let dir: number = from.dir;
  for (const go of walk) {
    if (go === 4) {
      out.push('warten');
      continue;
    }
    const turn = (go - dir + 4) % 4;
    if (turn === 3) out.push('links');
    else for (let k = 0; k < turn; k++) out.push('rechts');
    dir = go;
    out.push('vor');
  }
  return out;
}
