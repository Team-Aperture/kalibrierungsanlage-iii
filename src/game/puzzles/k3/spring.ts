/**
 * KAPITEL 3 · RÄTSEL 3 „Springinsfeld“ (pure logic). An arcade platformer whose joystick has
 * gone missing: the hero only runs by himself, as in the demo. The player puts parts into
 * the level first and then presses start.
 *
 * One tick after another: without ground under him he falls one cell. On the ground he runs
 * one cell the way he faces; at a wall he turns round. A trampoline throws him three cells
 * high, and at the very top he leans one cell forward. A signpost makes him turn round. A plank is ground. The
 * screen has no edges, as was usual back then: whoever leaves it on the right comes back on
 * the left, and whoever falls out at the bottom comes back in at the top. The flag counts
 * once every coin has been collected.
 */

export type Part = 'feder' | 'schild' | 'brett';
export const PARTS: Part[] = ['feder', 'schild', 'brett'];

export interface Level {
  id: string;
  /** '#' block, '.' air, 'o' coin, 'S' start (facing right), 'F' flag, '?' free place for a part. */
  rows: string[];
  /** The parts that have to be placed, all of them. */
  parts: Part[];
}

export interface Runner {
  x: number;
  y: number;
  dir: 1 | -1;
  /** Cells still to rise after a trampoline. */
  up: number;
  coins: number;
}

export type End = 'flagge' | 'kreis';
export interface Run {
  /** Every position, the first one is the start. */
  steps: Runner[];
  end: End;
}

export const width = (l: Level): number => l.rows[0].length;
export const height = (l: Level): number => l.rows.length;
/** Places where parts can go, in reading order. */
export const places = (l: Level): number[] => [...l.rows.join('')].flatMap((ch, i) => (ch === '?' ? [i] : []));
export const coins = (l: Level): number[] => [...l.rows.join('')].flatMap((ch, i) => (ch === 'o' ? [i] : []));

/** What stands on each place (null = nothing). */
export type Setup = Array<Part | null>;
export const empty = (l: Level): Setup => places(l).map(() => null);

export function validSetup(l: Level, v: unknown): v is Setup {
  if (!Array.isArray(v) || v.length !== places(l).length) return false;
  const left = l.parts.slice();
  for (const p of v) {
    if (p === null) continue;
    const i = left.indexOf(p as Part);
    if (i < 0) return false;
    left.splice(i, 1);
  }
  return true;
}
/** Parts that have not been placed yet. */
export function remaining(l: Level, s: Setup): Part[] {
  const left = l.parts.slice();
  for (const p of s) if (p) left.splice(left.indexOf(p), 1);
  return left;
}

export function run(l: Level, s: Setup, max = 400): Run {
  const w = width(l);
  const h = height(l);
  const cells = [...l.rows.join('')];
  const part = new Map<number, Part>();
  places(l).forEach((c, i) => s[i] && part.set(c, s[i]!));
  const money = coins(l);
  const idx = (x: number, y: number) => (((y % h) + h) % h) * w + (((x % w) + w) % w);
  const solid = (x: number, y: number) => cells[idx(x, y)] === '#' || part.get(idx(x, y)) === 'brett';
  const start = cells.indexOf('S');
  let r: Runner = { x: start % w, y: Math.floor(start / w), dir: 1, up: 0, coins: 0 };
  const steps = [r];
  const seen = new Set<string>();
  const all = (1 << money.length) - 1;
  for (let t = 0; t < max; t++) {
    const here = idx(r.x, r.y);
    if (cells[here] === 'F' && r.coins === all) return { steps, end: 'flagge' };
    const key = `${here}|${r.dir}|${r.up}|${r.coins}`;
    if (seen.has(key)) return { steps, end: 'kreis' };
    seen.add(key);
    let { x, y, dir, up } = r;
    const free = (d: number) => !solid(x + d, y);
    if (up === 0 && solid(x, y + 1) && part.get(here) === 'feder' && !solid(x, y - 1)) up = 3;
    if (up > 0) {
      if (solid(x, y - 1)) up = 0;
      else {
        y -= 1;
        up -= 1;
        // At the very top he leans forward.
        if (up === 0 && free(dir)) x += dir;
      }
    } else if (!solid(x, y + 1)) y += 1;
    else {
      const back = -dir as 1 | -1;
      if (part.get(here) === 'schild' && free(back)) dir = back;
      if (free(dir)) x += dir;
      else dir = -dir as 1 | -1;
    }
    const cell = idx(x, y);
    const m = money.indexOf(cell);
    r = { x: cell % w, y: Math.floor(cell / w), dir, up, coins: m < 0 ? r.coins : r.coins | (1 << m) };
    steps.push(r);
  }
  return { steps, end: 'kreis' };
}

/** Every way to place all parts so that he makes it. */
export function solutions(l: Level, limit = Infinity): Setup[] {
  const n = places(l).length;
  const out: Setup[] = [];
  const s: Setup = empty(l);
  const go = (i: number, left: Part[]): void => {
    if (out.length >= limit) return;
    if (!left.length) {
      if (run(l, s).end === 'flagge') out.push(s.slice());
      return;
    }
    if (n - i < left.length) return;
    for (const p of [...new Set(left)]) {
      const rest = left.slice();
      rest.splice(rest.indexOf(p), 1);
      s[i] = p;
      go(i + 1, rest);
    }
    s[i] = null;
    go(i + 1, left);
  };
  go(0, l.parts);
  return out;
}

// ---------------------------------------------------------------- the three levels

export const LEVELS: Level[] = [
  { id: 'demo', rows: ['.........', '...?F.o..', '.........', '?......?S', '#....####', '#........'], parts: ['feder', 'schild'] },
  { id: 'welt1', rows: ['...o?.#?#..', '....#...o..', '.#.........', '...........', 'o.F..S???.?', '##.?.######', '..##....#..'], parts: ['feder', 'feder', 'schild'] },
  {
    id: 'welt2',
    rows: ['#o?..?.....o', '....###o?###', '?F....S...##', '#.?..###....', '.##??o......', '..###.?..#..', '..##..##.##.', '.##.......#?'],
    parts: ['feder', 'feder', 'schild', 'schild', 'brett'],
  },
];
