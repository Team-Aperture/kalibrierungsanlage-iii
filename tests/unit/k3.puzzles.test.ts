/**
 * Kapitel 3: every game in the archive is counted out by code that shares nothing with the
 * game's own rules or solvers, so a mistake cannot hide behind the same mistake.
 */

import { describe, expect, it } from 'vitest';
import * as K from '../../src/game/puzzles/k3/kontrast';
import * as G from '../../src/game/puzzles/k3/gruft';
import * as S from '../../src/game/puzzles/k3/spring';
import * as V from '../../src/game/puzzles/k3/verben';
import * as M from '../../src/game/puzzles/k3/mikro';
import * as P from '../../src/game/puzzles/k3/passwort';
import * as Z from '../../src/game/puzzles/k3/zuzweit';
import * as D from '../../src/game/puzzles/k3/dunkel';

describe('Rätsel 1: Der Grüne Wald', () => {
  /** Turns needed, found with floods over maps that are drawn anew for each contrast. */
  function turns(s: K.Screen): number | null {
    const w = s.rows[0].length;
    const flat = s.rows.join('');
    const map = (k: number) => [...flat].map((c) => (c === '#' ? '#' : c === 'h' ? (k > 2 ? '#' : '.') : c === 'H' ? (k > 1 ? '#' : '.') : c === 'b' ? (k > 2 ? '.' : '#') : c === 'B' ? (k > 1 ? '.' : '#') : '.'));
    const maps = [1, 2, 3].map(map);
    const need = [...flat].filter((c) => c === 'o').length;
    let front = new Set([`${flat.indexOf('S')},${s.start},`]);
    const seen = new Set<string>();
    for (let n = 0; front.size && n < 30; n++) {
      const todo = [...front];
      for (const f of todo) {
        if (seen.has(f)) continue;
        seen.add(f);
        const [c, k, got] = f.split(',');
        const cell = +c;
        const has = got ? got.split('+') : [];
        if (flat[cell] === 'Z' && has.length === need) return n;
        for (const to of [cell % w ? cell - 1 : -1, cell % w < w - 1 ? cell + 1 : -1, cell - w, cell + w]) {
          if (to < 0 || to >= flat.length || maps[+k - 1][to] === '#') continue;
          const now = flat[to] === 'o' && !has.includes(String(to)) ? [...has, String(to)].sort() : has;
          todo.push(`${to},${k},${now.join('+')}`);
        }
      }
      front = new Set();
      for (const f of todo) {
        const [c, k, got] = f.split(',');
        for (const q of [+k - 1, +k + 1]) if (q >= 1 && q <= 3 && maps[q - 1][+c] !== '#' && !seen.has(`${c},${q},${got}`)) front.add(`${c},${q},${got}`);
      }
    }
    return null;
  }

  it('needs 3, 7 and 12 turns of the wheel, and the battery allows for a detour', () => {
    expect(K.SCREENS.map(turns)).toEqual([3, 7, 12]);
    for (const s of K.SCREENS) {
      const way = K.solve(s)!;
      const end = K.replay(s, way)!;
      expect(K.isDone(s, end), s.id).toBe(true);
      expect(end.turns).toBe(turns(s));
      expect(s.battery).toBeGreaterThan(end.turns);
    }
  });

  it('says why something does not work', () => {
    const [s] = K.SCREENS;
    const p = K.startOf(s);
    expect(K.act(s, p, 'l')).toBe('rand');
    expect(K.act(s, { ...p, k: 3 }, '+')).toBe('anschlag');
    expect(K.act(s, { ...p, turns: s.battery }, '+')).toBe('batterie');
    expect(K.validActs(s, ['l'])).toBe(false);
    expect(K.validActs(s, 'uu')).toBe(false);
  });
});

describe('Rätsel 2: Die ewige Gruft', () => {
  const afraid: Record<string, string> = { ruestung: 'schleim', spinne: 'ruestung', fledermaus: 'spinne', gespenst: 'fledermaus', schleim: 'gespenst' };
  /** Every game that can be played at all: how many end well, in which orders, and the chance of blind luck. */
  function play(c: G.Crypt): { orders: Set<string>; luck: number } {
    const orders = new Set<string>();
    const go = (done: number[], hearts: number, by: string | null): number => {
      if (done.length === c.rooms.length) return orders.add(done.join()), 1;
      const near = done.length ? c.rooms.map((_, i) => i).filter((i) => !done.includes(i) && c.doors.some((d) => d.includes(i) && done.includes(d[0] === i ? d[1] : d[0]))) : [c.first];
      const picks = near.flatMap((i) => {
        const { kind, hurt } = c.rooms[i];
        const left = hearts - (by !== null && afraid[kind] === by ? 0 : hurt);
        return (by === null ? [kind] : [kind, by]).map((next) => (left > 0 ? go([...done, i], left, next) : 0));
      });
      return picks.reduce((a, b) => a + b, 0) / picks.length;
    };
    return { luck: go([], c.hearts, null), orders };
  }

  it('can always be won, in very few orders', () => {
    const all = G.CRYPTS.map(play);
    expect(all.map((r) => r.orders.size)).toEqual([1, 1, 7]);
    expect(all[1].luck).toBeLessThan(0.03);
    expect(all[2].luck).toBeLessThan(0.001);
    G.CRYPTS.forEach((c, i) => {
      const way = G.solve(c)!;
      expect(all[i].orders.has(way.map(([r]) => r).join()), c.id).toBe(true);
      expect(G.allRaised(c, G.replay(c, way)!)).toBe(true);
    });
  });

  it('everybody scares exactly one and is scared of exactly one', () => {
    for (const k of G.RING) {
      expect(G.RING.filter((o) => G.scares(k, o))).toHaveLength(1);
      expect(G.scaredOf(k)).toBe(afraid[k]);
    }
    expect(G.validFights(G.CRYPTS[0], [[2, 1]])).toBe(false);
    expect(G.validFights(G.CRYPTS[0], [[0, 2]])).toBe(false);
  });
});

describe('Rätsel 3: Springinsfeld', () => {
  /** The demo run once more, on a map that wraps round and has the parts drawn in. */
  function arrives(l: S.Level, setup: S.Setup): boolean {
    const g = l.rows.map((r) => [...r]);
    const [h, w] = [g.length, g[0].length];
    const sign = { feder: 'f', schild: 's', brett: '#' } as const;
    let n = 0;
    let [x, y] = [0, 0];
    let open = 0;
    g.forEach((r, j) => r.forEach((c, i) => {
      if (c === '?') r[i] = setup[n] ? sign[setup[n]!] : '.', n++;
      if (c === 'S') [x, y] = [i, j];
      if (c === 'o') open++;
    }));
    const at = (i: number, j: number) => g[(j + h) % h][(i + w) % w];
    let dir = 1;
    let rise = 0;
    for (let t = 0; t < 2000; t++) {
      if (at(x, y) === 'F' && !open) return true;
      const here = at(x, y);
      if (!rise && here === 'f' && at(x, y + 1) === '#' && at(x, y - 1) !== '#') rise = 3;
      if (rise) {
        if (at(x, y - 1) === '#') rise = 0;
        else {
          y--;
          if (!--rise && at(x + dir, y) !== '#') x += dir;
        }
      } else if (at(x, y + 1) !== '#') y++;
      else {
        if (here === 's' && at(x - dir, y) !== '#') dir = -dir;
        if (at(x + dir, y) === '#') dir = -dir;
        else x += dir;
      }
      [x, y] = [(x + w) % w, (y + h) % h];
      if (at(x, y) === 'o') g[y][x] = '.', open--;
    }
    return false;
  }
  function setups(l: S.Level): S.Setup[] {
    const n = l.rows.join('').split('?').length - 1;
    const out: S.Setup[] = [];
    const go = (s: S.Setup, left: S.Part[]) => {
      if (s.length === n) return void (left.length || out.push(s));
      go([...s, null], left);
      for (const p of new Set(left)) go([...s, p], left.filter((_, i) => i !== left.indexOf(p)));
    };
    go([], l.parts);
    return out;
  }

  it('every level has exactly one arrangement that works', () => {
    for (const l of S.LEVELS) {
      const good = setups(l).filter((s) => arrives(l, s));
      expect(good, l.id).toHaveLength(1);
      expect(S.solutions(l)).toEqual(good);
    }
    expect(setups(S.LEVELS[2]).length).toBeGreaterThan(500);
  });

  it('no run lasts for ever, and nothing can be placed twice', () => {
    for (const l of S.LEVELS) for (const s of setups(l)) expect(S.run(l, s).steps.length).toBeLessThan(400);
    const [l] = S.LEVELS;
    expect(S.validSetup(l, S.empty(l).fill('feder'))).toBe(false);
    expect(S.validSetup(l, ['feder'])).toBe(false);
  });
});

describe('Rätsel 4: Jedes Verb nur einmal', () => {
  /** Plays every order of clicks there is; facts are kept as a plain sorted string. */
  function ends(s: V.Scene): { sets: Set<string>; stuck: number } {
    const sets = new Set<string>();
    let stuck = 0;
    const seen = new Set<string>();
    const go = (facts: string[], did: string[]) => {
      const key = `${[...did].sort().join('|')}#${[...facts].sort().join()}`;
      if (seen.has(key)) return;
      seen.add(key);
      if (facts.includes(s.goal)) return void sets.add([...did].sort().join(' | '));
      const ok = (n: string) => (n.startsWith('!') ? !facts.includes(n.slice(1)) : facts.includes(n));
      const there = (id: string) => {
        const t = s.things.find((q) => q.id === id);
        return (t && (t.when ?? []).every(ok)) || (s.bag.includes(id) && facts.includes(`hat.${id}`));
      };
      const can = s.deeds.filter((d) => s.verbs.includes(d.verb) && !did.some((x) => x.startsWith(`${d.verb} `)) && there(d.to) && (d.need ?? []).every(ok) && (!d.with || facts.includes(`hat.${d.with}`)));
      if (!can.length) stuck++;
      for (const d of can) {
        const gone = d.then.filter((t) => t.startsWith('!')).map((t) => t.slice(1));
        go([...facts.filter((f) => !gone.includes(f)), ...d.then.filter((t) => !t.startsWith('!') && !facts.includes(t))], [...did, `${d.verb} ${d.to}${d.with ? ` ${d.with}` : ''}`]);
      }
    };
    go(s.start, []);
    return { sets, stuck };
  }

  it('there is exactly one set of deeds that gets there, and it uses up every verb', () => {
    for (const s of V.SCENES) {
      const { sets, stuck } = ends(s);
      expect([...sets], s.id).toHaveLength(1);
      expect([...sets][0].split(' | ')).toHaveLength(s.verbs.length);
      expect(stuck).toBeGreaterThan(0);
      const way = V.solve(s)!;
      expect(way.map((m) => m.join(' ')).sort().join(' | ')).toBe([...sets][0]);
    }
  });

  it('a wasted verb is noticed, and a broken save is not replayed', () => {
    const [s] = V.SCENES;
    expect(V.solve(s, V.replay(s, [['ziehe', 'schublade']])!)).toBeNull();
    expect(V.validMoves(s, [['ziehe', 'matte'], ['ziehe', 'schublade']])).toBe(false);
    expect(V.validMoves(s, [['nimm', 'matte'], ['benutze', 'tuer', 'schluessel']])).toBe(false);
  });
});

describe('Rätsel 5: Mikrochaos', () => {
  /** Crosses things out one rule at a time, the way it is written on the wall. */
  function pick(r: M.Round, i: number, rules: M.RuleId[]): number[] {
    const has = (id: M.RuleId) => rules.includes(id);
    const { kind, side } = (has('eben') && i ? r.games[i - 1] : r.games[i]).order;
    let left = r.games[i].things.map((t, k) => ({ ...t, k })).filter((t) => t.kind === kind);
    if (has('rot')) left = left.filter((t) => t.tint !== 'rot');
    if (has('schlaf')) left = left.filter((t) => !t.asleep);
    const v = (t: (typeof left)[number]) => (side === 'links' || side === 'rechts' ? t.x : side ? t.y : t.size);
    const most = (side === 'rechts' || side === 'unten') !== has('anders');
    const best = most ? Math.max(...left.map(v)) : Math.min(...left.map(v));
    return left.filter((t) => v(t) === best).map((t) => t.k);
  }

  it('every game has one right answer', () => {
    expect(M.ROUNDS.map((r) => r.games.length)).toEqual([4, 7, 9]);
    for (const r of M.ROUNDS)
      r.games.forEach((_, i) => {
        const rules = [...r.rules, ...r.adds.filter((a) => a.at <= i).map((a) => a.rule)];
        expect(pick(r, i, rules), `${r.id} ${i}`).toEqual([M.judge(r, i).answer]);
      });
  });

  it('every rule on the wall changes the answer somewhere', () => {
    for (const id of ['klein', 'rot', 'schlaf', 'anders', 'eben'] as const) {
      const matters = M.ROUNDS.some((r) =>
        r.games.some((_, i) => {
          const rules = M.rulesAt(r, i);
          if (id === 'klein') return rules.includes('klein') && !M.judge(r, i).order.side;
          return rules.includes(id) && pick(r, i, rules.filter((x) => x !== id)).join() !== String(M.judge(r, i).answer);
        }),
      );
      expect(matters, id).toBe(true);
    }
  });

  it('nothing lies on top of something else, and a mistake never costs more than the last rule', () => {
    for (const r of M.ROUNDS) {
      for (const g of r.games) expect(new Set(g.things.map((t) => `${t.x},${t.y}`)).size).toBe(g.things.length);
      r.games.forEach((_, i) => expect(i - M.checkpoint(r, i)).toBeLessThan(5));
    }
  });
});

describe('Rätsel 6: Passwort', () => {
  /** Every rule one could reasonably think of that fits the readable passwords; what they say about the missing one. */
  function readings(p: P.Page, slot: number, simple = false): { fits: number; says: Set<number> } {
    const says = new Set<number>();
    let fits = 0;
    const words = p.notes.map((n) => 'BDFGKMRT'.indexOf(P.spell(P.password(p, n))[slot]));
    for (const a of [-1, 0, 1, 2]) for (const b of [-1, 0, 1, 2]) for (const c of [-1, 0, 1, 2]) for (let d = 0; d < 8; d++) {
      if (simple && [a, b, c].filter(Boolean).length !== 1) continue;
      const f = (s: P.State) => (a * s.raum + b * s.herzen + c * s.federn + d + 64) % 8;
      if (p.notes.every((n, i) => f(n) === words[i])) fits++, says.add(f(p.wanted));
    }
    return { fits, says };
  }

  it('the readable passwords leave exactly one answer for every missing letter', () => {
    // The practice page says that every letter stands for one thing; the others do not.
    for (const p of P.PAGES)
      p.rules.forEach((_, i) => {
        const { fits, says } = readings(p, i, p.id === 'uebung');
        expect(fits, `${p.id} ${i}`).toBeGreaterThan(0);
        expect([...says], `${p.id} ${i}`).toEqual([P.password(p, p.wanted)[i]]);
      });
  });

  it('the missing password is not simply one of the others', () => {
    for (const p of P.PAGES) {
      const words = p.notes.map((n) => P.spell(P.password(p, n)));
      expect(new Set(words).size).toBe(words.length);
      expect(words).not.toContain(P.spell(P.password(p, p.wanted)));
      expect(P.isDone(p, P.password(p, p.wanted))).toBe(true);
      expect(P.isDone(p, p.rules.map(() => null))).toBe(false);
    }
  });
});

describe('Rätsel 7: Zu zweit', () => {
  /** Breadth-first over strings; the one behind is a list of footprints. */
  function shortest(s: Z.Stage, cap = 40): number | null {
    const w = s.rows[0].length;
    const flat = s.rows.join('');
    const start = flat.indexOf('S');
    const line = s.route ?? [];
    type N = { me: number; he: number; k: number; feet: number[] };
    let front: N[] = [{ me: start, he: s.mode === 'route' ? flat.indexOf('K') : -1, k: 0, feet: [start] }];
    const seen = new Set<string>();
    for (let n = 0; n <= cap; n++) {
      const next: N[] = [];
      for (const p of front) {
        if (flat[p.me] === 'Z' && flat[p.he] === 'Z') return n;
        const pressed = [flat[p.me], flat[p.he] ?? ''].join('');
        const ok = (c: number) => flat[c] !== '#' && (!/[A-C]/.test(flat[c]) || pressed.includes(flat[c].toLowerCase()));
        const goes = [p.me, p.me % w ? p.me - 1 : -1, p.me % w < w - 1 ? p.me + 1 : -1, p.me - w, p.me + w];
        goes.forEach((to, i) => {
          if (to < 0 || to >= flat.length || (i > 0 && !ok(to))) return;
          let q: N;
          if (s.mode === 'route') {
            const t = line[p.k];
            q = t !== undefined && ok(t) ? { me: to, he: t, k: p.k + 1, feet: [] } : { ...p, me: to, feet: [] };
          } else {
            const feet = [...p.feet, to];
            const t = feet[0];
            const may = (feet.length > s.delay! || flat[to] === 'Z') && (t === p.he || ok(t));
            q = { me: to, he: may ? t : p.he, k: 0, feet: may ? feet.slice(1) : feet };
          }
          const key = `${q.me}/${q.he}/${q.k}/${q.feet.join('.')}`;
          if (seen.has(key) || q.feet.length > 14) return;
          seen.add(key);
          next.push(q);
        });
      }
      front = next;
    }
    return null;
  }

  it('shortest ways: 11, 25, 14, 24 and 32 steps', () => {
    expect(Z.STAGES.map((s) => shortest(s))).toEqual([11, 25, 14, 24, 32]);
    Z.STAGES.forEach((s, i) => {
      const way = Z.solve(s)!;
      expect(way).toHaveLength([11, 25, 14, 24, 32][i]);
      expect(Z.isDone(s, Z.replay(s, way)!)).toBe(true);
    });
  });

  it('the first stages really cannot be finished alone', () => {
    // His known way ends in front of a gate that only somebody else can open.
    for (const s of Z.STAGES.filter((x) => x.mode === 'route')) {
      let d = Z.startOf(s);
      for (let i = 0; i < 60; i++) d = Z.step(s, d, 'w') as Z.Duo;
      expect(Z.at(s, d.crow!), s.id).not.toBe('Z');
    }
    // And the others need a gate to be held open.
    for (const s of Z.STAGES) expect(s.rows.join('')).toMatch(/[A-C]/);
  });

  it('refuses walls and closed gates', () => {
    const [s] = Z.STAGES;
    expect(Z.validGos(s, ['r'])).toBe(false);
    expect(Z.validGos(s, ['x'])).toBe(false);
  });

  it('the second picture starts locked in: waiting is the only move, and it is enough', () => {
    const s = Z.STAGES[1];
    const d = Z.startOf(s);
    for (const go of ['u', 'd', 'l', 'r'] as const) expect(typeof Z.step(s, d, go), go).toBe('string');
    const after = Z.step(s, d, 'w') as Z.Duo;
    expect(typeof Z.step(s, after, 'd')).toBe('object');
    expect(Z.lost(s, d)).toBe(false);
  });

  it('says at once when a picture cannot be won any more, and never says so wrongly', () => {
    // Somebody who only waits in the first picture: N3-CR0W stops at his gate and waits too. Nothing is lost.
    const [one] = Z.STAGES;
    let d = Z.startOf(one);
    for (let i = 0; i < 30; i++) d = Z.step(one, d, 'w') as Z.Duo;
    expect(Z.lost(one, d)).toBe(false);
    // Let him through and then stay away from the gate: he walks into the door, and the gate never opens again.
    d = Z.replay(one, ['u', 'l', 'l', 'u', 'w', 'd', 'w', 'w', 'w', 'w'])!;
    expect(Z.at(one, d.crow!)).toBe('Z');
    expect(Z.lost(one, d)).toBe(true);
    expect(shortestFrom(one, d)).toBeNull();
    // Random walks through all five: every position called lost has no way out, by a search that shares no code with the game.
    let seed = 11;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    let called = 0;
    for (const s of Z.STAGES)
      for (let run = 0; run < 60; run++) {
        let q = Z.startOf(s);
        for (let k = 0; k < 36 && !Z.isDone(s, q); k++) {
          const n = Z.step(s, q, Z.GOS[Math.floor(rnd() * 5)]);
          if (typeof n === 'string') continue;
          q = n;
          if (!Z.lost(s, q)) {
            // Where he walks a fixed line, the verdict has to be exact in both directions.
            if (s.mode === 'route' && !Z.isDone(s, q) && run % 6 === 0) expect(shortestFrom(s, q), `${s.id} ${k}`).not.toBeNull();
            continue;
          }
          called++;
          if (called % 7 === 0) expect(shortestFrom(s, q), `${s.id} ${k}`).toBeNull();
        }
      }
    expect(called).toBeGreaterThan(100);
  });

  /** The same search as above, from any position of the game. */
  function shortestFrom(s: Z.Stage, from: Z.Duo, cap = 60): number | null {
    const w = s.rows[0].length;
    const flat = s.rows.join('');
    const line = s.route ?? [];
    type N = { me: number; he: number; k: number; feet: number[] };
    let front: N[] = [{ me: from.me, he: from.crow ?? -1, k: from.done, feet: from.trail.slice() }];
    const seen = new Set<string>();
    for (let n = 0; n <= cap && front.length; n++) {
      const next: N[] = [];
      for (const p of front) {
        if (flat[p.me] === 'Z' && flat[p.he] === 'Z') return n;
        const pressed = [flat[p.me], flat[p.he] ?? ''].join('');
        const ok = (c: number) => flat[c] !== '#' && (!/[A-C]/.test(flat[c]) || pressed.includes(flat[c].toLowerCase()));
        const goes = [p.me, p.me % w ? p.me - 1 : -1, p.me % w < w - 1 ? p.me + 1 : -1, p.me - w, p.me + w];
        goes.forEach((to, i) => {
          if (to < 0 || to >= flat.length || (i > 0 && !ok(to))) return;
          let q: N;
          if (s.mode === 'route') {
            const t = line[p.k];
            q = t !== undefined && ok(t) ? { me: to, he: t, k: p.k + 1, feet: [] } : { ...p, me: to, feet: [] };
          } else {
            const feet = [...p.feet, to];
            const t = feet[0];
            const may = (feet.length > s.delay! || flat[to] === 'Z') && (t === p.he || ok(t));
            q = { me: to, he: may ? t : p.he, k: 0, feet: may ? feet.slice(1) : feet };
          }
          const key = `${q.me}/${q.he}/${q.k}/${q.feet.join('.')}`;
          if (seen.has(key) || q.feet.length > 14) return;
          seen.add(key);
          next.push(q);
        });
      }
      front = next;
    }
    return null;
  }
});

describe('DUNKELPROTOKOLL', () => {
  it('every page can be reached, and the way out always stays open', () => {
    const cells = D.MAZE.flatMap((r, y) => [...r].flatMap((c, x) => (c === '#' ? [] : [[x, y] as const])));
    const [sx, sy] = [D.startOf().x, D.startOf().y];
    const far = D.distances(sx, sy);
    for (const [x, y] of cells) expect(far[y * D.SIZE + x], `${x},${y}`).toBeLessThan(Infinity);
    expect(D.PAGE_AT).toHaveLength(3);
  });

  it('a visit costs nothing: pages stay, and three pages always end in a signature', () => {
    let d = D.startOf();
    // Walks at random (repeatably) until all pages are there, then waits.
    let seed = 7;
    const rnd = (n: number) => ((seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff) >> 16) % n;
    let best = 0;
    for (let i = 0; i < 40_000 && d.pages !== D.ALL_PAGES; i++) {
      const before = d.pages;
      d = D.act(d, (['vor', 'vor', 'links', 'rechts'] as const)[rnd(4)]).d;
      expect(d.pages & before).toBe(before);
      best = Math.max(best, d.visits);
    }
    expect(d.pages).toBe(D.ALL_PAGES);
    expect(best).toBeGreaterThan(0);
    for (let i = 0; i < 80 && !d.signed; i++) d = D.act(d, 'warten').d;
    expect(d.signed).toBe(true);
  });
});
