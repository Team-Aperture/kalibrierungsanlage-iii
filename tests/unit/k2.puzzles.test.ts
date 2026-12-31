/**
 * Kapitel 2: every puzzle is counted out by code that shares nothing with the game's own
 * solvers, so a mistake in the rules cannot hide behind the same mistake in the solver.
 */

import { describe, expect, it } from 'vitest';
import * as S from '../../src/game/puzzles/k2/schrauben';
import * as G from '../../src/game/puzzles/k2/gleichschritt';
import * as F from '../../src/game/puzzles/k2/faecher';
import * as L from '../../src/game/puzzles/k2/leuchter';
import * as P from '../../src/game/puzzles/k2/stifte';
import * as B from '../../src/game/puzzles/k2/buehne';
import * as A from '../../src/game/puzzles/k2/abdruck';
import { validateK2 } from '../../src/state/k2';

function permutations<T>(xs: T[]): T[][] {
  if (xs.length <= 1) return [xs];
  return xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r]));
}

describe('Rätsel 1: Die Ruheplatte', () => {
  /** Boards as strings, moves found by pattern matching along rows and columns. */
  function walk(p: S.Plate): { wins: number; positions: number; chance: number; longest: number } {
    const cells = Array.from({ length: p.w * p.h }, (_, i) => (S.has(p.start, i) ? '#' : S.has(p.holes, i) ? 'o' : ' ')).join('');
    const lines: number[][] = [];
    for (let y = 0; y < p.h; y++) for (let x = 0; x + 2 < p.w; x++) lines.push([0, 1, 2].map((k) => y * p.w + x + k));
    for (let y = 0; y + 2 < p.h; y++) for (let x = 0; x < p.w; x++) lines.push([0, 1, 2].map((k) => (y + k) * p.w + x));
    const memo = new Map<string, number>();
    let longest = 0;
    const chance = (b: string, depth: number): number => {
      longest = Math.max(longest, depth);
      const known = memo.get(b);
      if (known !== undefined) return known;
      const next: string[] = [];
      for (const [i, j, k] of lines) {
        const t = b[i] + b[j] + b[k];
        if (t !== '##o' && t !== 'o##') continue;
        const c = [...b];
        c[i] = t === '##o' ? 'o' : '#';
        c[j] = 'o';
        c[k] = t === '##o' ? '#' : 'o';
        next.push(c.join(''));
      }
      const won = b.replace(/[^#]/g, '').length === 1 && b.indexOf('#') === p.goal;
      const v = won ? 1 : next.length ? next.reduce((a, n) => a + chance(n, depth + 1), 0) / next.length : 0;
      memo.set(b, v);
      return v;
    };
    const c = chance(cells, 0);
    return { wins: [...memo.values()].filter((v) => v > 0).length, positions: memo.size, chance: c, longest };
  }

  it('every clamp can be opened, and needs one jump less than it has screws', () => {
    expect(S.PLATES.map((p) => S.count(p.start))).toEqual([3, 8, 12]);
    for (const p of S.PLATES) {
      const path = S.solve(p, p.start)!;
      expect(path, p.id).not.toBeNull();
      expect(path.length).toBe(S.count(p.start) - 1);
      expect(S.isOpen(p, S.replay(p, path)!)).toBe(true);
    }
  });

  it('gets harder: luck helps in the practice and hardly ever with the last clamp', () => {
    const [a, b, c] = S.PLATES.map(walk);
    expect(a.chance).toBeGreaterThan(0.2);
    expect(b.chance).toBeGreaterThan(0.002);
    expect(b.chance).toBeLessThan(0.03);
    expect(c.chance).toBeGreaterThan(0);
    expect(c.chance).toBeLessThan(0.0005);
    expect(c.positions).toBeGreaterThan(1000);
  });

  it('recognises dead ends', () => {
    const p = S.SCHELLE_H1;
    let dead = 0;
    for (const j of S.jumps(p, p.start)) if (!S.solve(p, S.applyJump(p.start, j))) dead++;
    expect(dead).toBeGreaterThan(0);
    expect(S.replay(p, [[0, 2]])).toBeNull();
  });
});

describe('Rätsel 2: Im Gleichschritt', () => {
  /** Independent breadth-first count over coordinates. */
  function shortest(c: G.Course, shut = false): number | null {
    const cell = (rows: string[], x: number, y: number) => rows[y]?.[x] ?? '#';
    const find = (rows: string[], ch: string) => {
      const y = rows.findIndex((r) => r.includes(ch));
      return [rows[y].indexOf(ch), y] as const;
    };
    const [l, r] = [c.h1.rows, c.hatzz.rows];
    const s = [...find(l, 'S'), ...find(r, 'S')];
    const seen = new Set([s.join()]);
    let front = [s];
    for (let n = 0; front.length; n++) {
      const next: number[][] = [];
      for (const [ax, ay, bx, by] of front) {
        if (cell(l, ax, ay) === 'K' && cell(r, bx, by) === 'K') return n;
        const open = !shut && (cell(l, ax, ay) === 'a' || cell(r, bx, by) === 'a');
        const free = (rows: string[], x: number, y: number) => !(cell(rows, x, y) === '#' || (cell(rows, x, y) === 'A' && !open));
        for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const q = [ax, ay, bx, by];
          if (free(l, ax + dx, ay + dy)) [q[0], q[1]] = [ax + dx, ay + dy];
          if (free(r, bx - dx, by + dy)) [q[2], q[3]] = [bx - dx, by + dy];
          if (!seen.has(q.join())) {
            seen.add(q.join());
            next.push(q);
          }
        }
      }
      front = next;
    }
    return null;
  }

  it('shortest ways: 5, 12 and 23 steps', () => {
    expect(G.COURSES.map((c) => shortest(c))).toEqual([5, 12, 23]);
    for (const c of G.COURSES) {
      const path = G.solve(c)!;
      expect(path.length).toBe(shortest(c));
      expect(G.isDone(c, G.replay(c, path))).toBe(true);
    }
  });

  it('the last course needs its shutter', () => {
    expect(shortest(G.COURSES[2], true)).toBeNull();
  });

  it('left and right are mirrored for HATZZ, up and down are not', () => {
    const c: G.Course = { id: 't', h1: { rows: ['...', '.S.', '..K'] }, hatzz: { rows: ['...', '.S.', 'K..'] } };
    expect(G.replay(c, ['right'])).toEqual({ a: 5, b: 3 });
    expect(G.replay(c, ['up'])).toEqual({ a: 1, b: 1 });
    expect(G.isDone(c, G.replay(c, ['right', 'down']))).toBe(true);
  });

  it('a very long walk is still there after a reload', () => {
    // Somebody who wanders for a long time without „Von vorn“: the save must not go back to the start for that.
    const steps: G.Dir[] = Array.from({ length: 1500 }, (_v, i) => (['left', 'up', 'right', 'down'] as const)[i % 4]);
    const k = validateK2({ gleich: { round: 2, steps, solved: false, help: 0 } });
    expect(k.gleich.steps).toEqual(steps);
    expect(G.validHistory(['left', 'sideways'])).toBe(false);
  });
});

describe('Rätsel 3: Schließfächer', () => {
  /** Opens lockers until nothing changes, straight from the definition. */
  function opened(w: F.Wall, hand: number[]): Set<number> {
    const open = new Set(hand);
    for (;;) {
      const keys = w.lockers.filter((l) => open.has(l.no)).flatMap((l) => l.keys);
      const more = w.lockers.filter((l) => !open.has(l.no) && (l.double ? keys.includes(`${l.no}a`) && keys.includes(`${l.no}b`) : keys.includes(`${l.no}`)));
      if (!more.length) return open;
      more.forEach((l) => open.add(l.no));
    }
  }

  it('exactly one choice opens everything', () => {
    const [small, big] = F.WALLS;
    expect(small.lockers.filter((l) => opened(small, [l.no]).size === 6).map((l) => l.no)).toEqual([2]);
    const good: number[][] = [];
    let near = 0;
    for (let a = 1; a <= 12; a++)
      for (let b = a + 1; b <= 12; b++) {
        const n = opened(big, [a, b]).size;
        if (n === 12) good.push([a, b]);
        if (n === 10 || n === 11) near++;
      }
    expect(good).toEqual([[8, 12]]);
    expect(near).toBeGreaterThanOrEqual(10);
    expect(F.solutions(small)).toEqual([[2]]);
    expect(F.solutions(big)).toEqual(good);
  });

  it('no locker is a giveaway: every one has its keys somewhere on the wall', () => {
    for (const w of F.WALLS)
      for (const l of w.lockers) {
        expect(l.keys.length, `${w.id} ${l.no}`).toBeGreaterThan(0);
        for (const t of F.needs(l)) expect(w.lockers.some((o) => o.no !== l.no && o.keys.includes(t)), `${w.id} ${t}`).toBe(true);
        for (const t of l.keys) expect(w.lockers.some((o) => F.needs(o).includes(t)), t).toBe(true);
      }
  });

  it('the chain names who opened whom', () => {
    const chain = F.chain(F.SCHRANKWAND, [8, 12]);
    expect(chain).toHaveLength(12);
    expect(chain.filter((o) => !o.by.length).map((o) => o.no)).toEqual([8, 12]);
    expect(F.missing(F.SCHRANKWAND, [8, 1], 12)).toEqual(['12a', '12b']);
  });
});

describe('Rätsel 4: Der Leuchter', () => {
  it('there is one way to hang the things, counted over all orders', () => {
    const [probe, big] = L.MOBILES;
    const level = (x: number[]) => {
      const [a, b, c, d, e, f, g] = x;
      const A = a + b + c;
      const C = f + g;
      const Bb = d + C + e;
      return 3 * a + 2 * b === 2 * c && 2 * f === g && 3 * d === C + 3 * e && 3 * Bb === 4 * A;
    };
    expect(permutations([1, 2, 3, 4, 5, 6, 7]).filter(level)).toEqual([[4, 1, 7, 5, 2, 3, 6]]);
    expect(permutations([1, 2, 4]).filter(([a, b, c]) => 4 * (b + c) === 3 * a && 2 * b === c)).toEqual([[4, 1, 2]]);
    expect(L.solutions(probe).map((h) => h.map((i) => probe.things[i]))).toEqual([[4, 1, 2]]);
    expect(L.solutions(big).map((h) => h.map((i) => big.things[i]))).toEqual([[4, 1, 7, 5, 2, 3, 6]]);
  });

  it('hanging a thing on a taken hook swaps the two', () => {
    expect(L.hang([0, 1, -1], 2, 0)).toEqual([-1, 1, 0]);
    expect(L.hang([0, 1, 2], 2, 0)).toEqual([2, 1, 0]);
    expect(L.hang([0, 1, 2], 1, 1)).toEqual([0, 1, 2]);
    expect(L.validHanging(L.PROBE, [0, 0, 1])).toBe(false);
  });
});

describe('Rätsel 5: Vier-Augen-Schloss', () => {
  function squares(n: number): number[][][] {
    const rows = permutations(Array.from({ length: n }, (_, i) => i + 1));
    const out: number[][][] = [];
    const rec = (g: number[][]): void => {
      if (g.length === n) {
        out.push(g);
        return;
      }
      for (const r of rows) if (g.every((q) => q.every((h, x) => h !== r[x]))) rec([...g, r]);
    };
    rec([]);
    return out;
  }
  const eye = (line: number[]) => line.filter((h, i) => line.slice(0, i).every((k) => k < h)).length;

  it('one solution each, counted over every square with no repeats', () => {
    for (const lock of P.LOCKS.slice(0, 2)) {
      const fits = squares(lock.n).filter((g) =>
        g.every((row, k) => {
          const col = g.map((r) => r[k]);
          const want = [lock.sees.left[k], lock.sees.right[k], lock.sees.top[k], lock.sees.bottom[k]];
          const got = [eye(row), eye([...row].reverse()), eye(col), eye([...col].reverse())];
          return want.every((w, i) => !w || w === got[i]);
        }),
      );
      expect(fits, lock.id).toHaveLength(1);
      expect(P.solutions(lock, 9)).toEqual([fits[0].flat()]);
    }
  });

  it('the five-by-five lock has one solution and needs no guessing', () => {
    const lock = P.LOCKS[2];
    const all = permutations([1, 2, 3, 4, 5]);
    // Rows that fit their own peepholes, then every way to stack them.
    const rows = lock.sees.left.map((l, y) => all.filter((r) => (!l || eye(r) === l) && (!lock.sees.right[y] || eye([...r].reverse()) === lock.sees.right[y])));
    const found: number[][] = [];
    const rec = (g: number[][]): void => {
      if (g.length === 5) {
        const ok = [0, 1, 2, 3, 4].every((x) => {
          const col = g.map((r) => r[x]);
          return (!lock.sees.top[x] || eye(col) === lock.sees.top[x]) && (!lock.sees.bottom[x] || eye([...col].reverse()) === lock.sees.bottom[x]);
        });
        if (ok) found.push(g.flat());
        return;
      }
      for (const r of rows[g.length]) if (g.every((q) => q.every((h, x) => h !== r[x]))) rec([...g, r]);
    };
    rec([]);
    expect(found).toHaveLength(1);
    expect(P.solutions(lock, 9)).toEqual(found);
    // Line by line: what every arrangement of a line has in common is enough to finish.
    const cand = Array.from({ length: 25 }, () => new Set([1, 2, 3, 4, 5]));
    for (let changed = true; changed; ) {
      changed = false;
      for (let k = 0; k < 5; k++)
        for (const [cells, a, b] of [
          [[0, 1, 2, 3, 4].map((i) => k * 5 + i), lock.sees.left[k], lock.sees.right[k]],
          [[0, 1, 2, 3, 4].map((i) => i * 5 + k), lock.sees.top[k], lock.sees.bottom[k]],
        ] as Array<[number[], number, number]>) {
          const fit = all.filter((r) => r.every((h, i) => cand[cells[i]].has(h)) && (!a || eye(r) === a) && (!b || eye([...r].reverse()) === b));
          cells.forEach((c, i) => {
            for (const h of [...cand[c]])
              if (!fit.some((r) => r[i] === h)) {
                cand[c].delete(h);
                changed = true;
              }
          });
        }
    }
    expect(cand.map((c) => [...c])).toEqual(found[0].map((h) => [h]));
  });

  it('says what is wrong', () => {
    const lock = P.LOCKS[0];
    const right = P.solutions(lock)[0];
    expect(P.isOpen(lock, right)).toBe(true);
    const swapped = right.slice();
    [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
    const t = P.trouble(lock, swapped);
    expect(t.twins.length + t.wrong.length).toBeGreaterThan(0);
    expect(P.trouble(lock, P.emptyPins(lock))).toEqual({ twins: [], wrong: [] });
  });
});

describe('Rätsel 6: Die Lastenbühne', () => {
  /** Bit-mask search written from the four sentences on the rule sheet. */
  function shortest(cast: string[], habits: string[]): { trips: number; ways: number } | null {
    const bit = (w: string) => (cast.includes(w) ? 1 << cast.indexOf(w) : 0);
    const has = (g: number, w: string) => (g & bit(w)) !== 0;
    const fine = (g: number) =>
      !(habits.includes('hatzz') && has(g, 'hatzz') && !has(g, 'h1') && !has(g, 'du')) &&
      !(habits.includes('glanz') && has(g, 'gun') && has(g, 'h1') && !has(g, 'du')) &&
      !(habits.includes('ja') && has(g, 'r3mi') && has(g, 'hatzz') && !has(g, 'vtgm')) &&
      !(habits.includes('deko') && has(g, 'zottl') && has(g, 'gun') && !has(g, 'vtgm'));
    const all = (1 << cast.length) - 1;
    let front = new Map<string, number>([['0,0', 1]]);
    const seen = new Set(['0,0']);
    for (let n = 0; front.size; n++) {
      const done = front.get(`${all},1`);
      if (done) return { trips: n, ways: done };
      const next = new Map<string, number>();
      for (const [state, ways] of front) {
        const [up, top] = state.split(',').map(Number);
        const here = top ? up : all & ~up;
        for (let g = 1; g <= all; g++) {
          if ((g & here) !== g || g.toString(2).replace(/0/g, '').length > 2 || !(has(g, 'du') || has(g, 'vtgm')) || !fine(g)) continue;
          const nu = top ? up & ~g : up | g;
          if (!fine(nu) || !fine(all & ~nu)) continue;
          const q = `${nu},${top ? 0 : 1}`;
          if (!seen.has(q)) next.set(q, (next.get(q) ?? 0) + ways);
        }
      }
      for (const q of next.keys()) seen.add(q);
      front = next;
    }
    return null;
  }

  it('takes 7 trips in the dry run and 15 for everybody', () => {
    const [probe, alle] = B.ROUNDS;
    expect(shortest(probe.cast, probe.habits)?.trips).toBe(7);
    expect(shortest(alle.cast, alle.habits)).toEqual({ trips: 15, ways: 16 });
    for (const r of B.ROUNDS) {
      const path = B.solve(r)!;
      expect(path.length).toBe(shortest(r.cast, r.habits)!.trips);
      expect(B.isDone(r, B.replay(r, path)!)).toBe(true);
    }
  });

  it('every habit matters: without it the way gets shorter', () => {
    const alle = B.ROUNDS[1];
    for (const h of alle.habits) expect(shortest(alle.cast, alle.habits.filter((x) => x !== h))!.trips, h).toBeLessThan(15);
  });

  it('names the habit and the place', () => {
    const alle = B.ROUNDS[1];
    expect(B.breaks(alle, B.START, ['hatzz', 'h1'])).toEqual({ rule: 'crank' });
    expect(B.breaks(alle, B.START, ['du', 'vtgm', 'h1'])).toEqual({ rule: 'seats' });
    const b = B.breaks(alle, B.START, ['du', 'vtgm']);
    expect(b).toMatchObject({ rule: 'habit', place: 'unten' });
    expect(B.breaks(alle, B.START, ['du', 'gun'])).toBeNull();
    expect(B.breaks(alle, B.START, ['vtgm', 'hatzz'])).toMatchObject({ rule: 'habit', place: 'buehne', habit: { id: 'hatzz' } });
    expect(B.validTrips(alle, [['du', 'gun'], ['du']])).toBe(true);
    expect(B.validTrips(alle, [['du', 'vtgm']])).toBe(false);
  });

  it('a very long list of rides is still there after a reload', () => {
    // Up with GUN1-BANDE and down again, three hundred times: pointless, allowed, and not to be forgotten.
    const trips: B.Trip[] = Array.from({ length: 600 }, () => ['du', 'gun']);
    expect(B.replay(B.ROUNDS[1], trips)).toEqual(B.START);
    const k = validateK2({ buehne: { round: 1, trips, solved: false, help: 0 } });
    expect(k.buehne.trips).toEqual(trips);
    // A list that breaks a rule is still thrown away, however short it is.
    expect(validateK2({ buehne: { round: 1, trips: [['du', 'vtgm']], solved: false, help: 0 } }).buehne.trips).toEqual([]);
  });
});

describe('Freiwillig: Der Abdruck', () => {
  /** Draws both shapes on a grid and compares them after turning, without using `side`. */
  const cells = (k: A.KeyShape): Array<[number, number]> => k.teeth.flatMap((t, i) => Array.from({ length: t }, (_, j) => [i, (j + 1) * k.side] as [number, number]));
  it('exactly one key made each imprint, and one look-alike did not', () => {
    for (const p of A.PRINTS) {
      const print = JSON.stringify(cells(p.imprint).map(([x, y]) => [x, -y]).sort());
      const fits = p.keys.map((k, i) => (k.ring === p.imprint.ring && JSON.stringify(cells(k).sort()) === print ? i : -1)).filter((i) => i >= 0);
      expect(fits, p.id).toHaveLength(1);
      expect(A.answer(p)).toBe(fits[0]);
      expect(p.keys.filter((k) => A.same(k, p.imprint)), `${p.id}: look-alike`).toHaveLength(1);
      expect(new Set(p.keys.map((k) => JSON.stringify([k.ring, k.teeth, k.side]))).size).toBe(p.keys.length);
    }
  });
});
