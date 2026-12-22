/**
 * KAPITEL 3 · optional „DUNKELPROTOKOLL“ (pure logic). The spin-off that was never released:
 * a dark maze seen through one's own eyes. Three pages lie in it, and something with one red
 * eye walks after you. It only wants a form signed, in triplicate.
 *
 * Turn by turn: nothing moves unless the player does. Every fourth step lightning shows the
 * whole corridor, otherwise you see one cell ahead.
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
  /** How often the unit has come in vain. */
  visits: number;
  signed: boolean;
  /** Steps the unit still spends at its desk, looking for a stamp. */
  rest: number;
  /** Cells that have been stood on or seen. */
  seen: Set<number>;
}

const find = (ch: string): [number, number] => {
  const y = MAZE.findIndex((r) => r.includes(ch));
  return [MAZE[y].indexOf(ch), y];
};
export const wall = (x: number, y: number): boolean => (MAZE[y]?.[x] ?? '#') === '#';
const HOME = find('V');
export const ALL_PAGES = 7;
export const PAGE_AT: ReadonlyArray<readonly [number, number]> = ['1', '2', '3'].map(find);

export function startOf(): Dark {
  const [x, y] = find('S');
  return look({ x, y, dir: 1, pages: 0, vx: HOME[0], vy: HOME[1], steps: 0, visits: 0, signed: false, rest: 0, seen: new Set() });
}

export const lightning = (d: Dark): boolean => d.steps % 4 === 0;

/** Remembers what can be seen from here. */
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
  return { ...d, seen };
}

/** Steps from every cell to (x, y). */
export function distances(x: number, y: number): number[] {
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
  return out;
}

export type Happening = 'wand' | 'blatt' | 'unvollstaendig' | 'unterschrieben' | null;

export function act(d: Dark, a: Act): { d: Dark; what: Happening } {
  if (d.signed) return { d, what: null };
  if (a === 'links' || a === 'rechts') return { d: look({ ...d, dir: ((d.dir + (a === 'links' ? 3 : 1)) % 4) as Facing }), what: null };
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
  let { vx, vy, visits, rest } = d;
  let signed: boolean = d.signed;
  const meets = () => vx === x && vy === y;
  // One step for every two of the player's: the unit is in no hurry, it is in the right.
  if (rest > 0) rest--;
  else if (!meets() && steps % 2 === 0) {
    const far = distances(x, y);
    const next = AHEAD.map(([dx, dy]) => [vx + dx, vy + dy] as const).filter(([X, Y]) => !wall(X, Y)).sort((p, q) => far[p[1] * SIZE + p[0]] - far[q[1] * SIZE + q[0]])[0];
    [vx, vy] = next;
  }
  if (meets() && rest === 0) {
    if (pages === ALL_PAGES) {
      signed = true;
      what = 'unterschrieben';
    } else {
      visits++;
      [vx, vy] = HOME;
      rest = 10;
      what = 'unvollstaendig';
    }
  }
  return { d: look({ ...d, x, y, pages, vx, vy, visits, signed, rest, steps }), what };
}
