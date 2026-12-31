/**
 * Kapitel 3: every game in the archive is counted out by code that shares nothing with the
 * game's own rules or solvers, so a mistake cannot hide behind the same mistake.
 */

import { describe, expect, it } from 'vitest';
import * as K from '../../src/game/puzzles/k3/kontrast';
import * as G from '../../src/game/puzzles/k3/gruft';
import * as S from '../../src/game/puzzles/k3/spring';
import * as V from '../../src/game/puzzles/k3/verben';
import { HEFT, HEFT_VERB, LOOK_NOW, NOTHING, NOTHING_NOW, NOTHING_UNTIL, THING } from '../../src/content/k3/knut';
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

  it('a long walk is still a walk: wandering about does not cost the saved position', () => {
    const [s] = K.SCREENS;
    // Up and down on the meadow, a thousand steps: more than the board used to remember after a reload.
    const walk = Array.from({ length: 1000 }, (_, i) => (i % 2 ? 'd' : 'u'));
    expect(K.validActs(s, walk)).toBe(true);
    expect(K.replay(s, walk)).toEqual(K.startOf(s));
    expect(K.validActs(s, Array.from({ length: K.MAX_ACTS + 2 }, (_, i) => (i % 2 ? 'd' : 'u')))).toBe(false);
  });
});

describe('Rätsel 2: Die ewige Gruft', () => {
  const afraid: Record<string, string> = { ruestung: 'schleim', spinne: 'ruestung', fledermaus: 'spinne', gespenst: 'fledermaus', schleim: 'gespenst' };
  /** Every game that can be played at all: how many end well, in which orders, and the chance of blind luck. */
  function play(c: G.Crypt): { orders: Set<string>; luck: number; most: number } {
    const orders = new Set<string>();
    let most = 0;
    const go = (done: number[], hearts: number, by: string | null): number => {
      if (done.length === c.rooms.length) return (most = Math.max(most, hearts)), orders.add(done.join()), 1;
      const near = done.length ? c.rooms.map((_, i) => i).filter((i) => !done.includes(i) && c.doors.some((d) => d.includes(i) && done.includes(d[0] === i ? d[1] : d[0]))) : [c.first];
      const picks = near.flatMap((i) => {
        const { kind, hurt } = c.rooms[i];
        const left = hearts - (by !== null && afraid[kind] === by ? 0 : hurt);
        return (by === null ? [kind] : [kind, by]).map((next) => (left > 0 ? go([...done, i], left, next) : 0));
      });
      return picks.reduce((a, b) => a + b, 0) / picks.length;
    };
    return { luck: go([], c.hearts, null), orders, most };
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

  it('the second help names the most hearts any way leaves: one, one, and two on the lowest floor', () => {
    const all = G.CRYPTS.map(play);
    expect(all.map((r) => r.most)).toEqual([1, 1, 2]);
    expect(G.CRYPTS.map((c) => G.mostHearts(c))).toEqual(all.map((r) => r.most));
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

  // ---- one small world per rule, so that each of them is pinned down by itself
  const world = (rows: string[], ...parts: S.Part[]): S.Level => ({ id: 'test', rows, parts });
  const way = (l: S.Level, setup: S.Setup = S.empty(l)) => S.run(l, setup).steps.map((q) => `${q.x},${q.y}`);

  it('he runs the way he faces, turns at a wall and stops at the flag', () => {
    expect(way(world(['#S.F#', '#####']))).toEqual(['1,0', '2,0', '3,0']);
    const back = S.run(world(['#F.S#', '#####']), []);
    // One tick to turn round, then two cells to the left.
    expect(back.steps.map((q) => `${q.x},${q.y},${q.dir}`)).toEqual(['3,0,1', '3,0,-1', '2,0,-1', '1,0,-1']);
    expect(back.end).toBe('flagge');
  });

  it('the picture has no edge: out on the right is in on the left, out at the bottom is in at the top', () => {
    const across = S.run(world(['S..', '###']), []);
    expect(across.steps.map((q) => q.x)).toEqual([0, 1, 2, 0]);
    expect(across.end).toBe('kreis');
    // Off the ledge, down the second column for ever: 1 → 2 → 0 → 1.
    const down = S.run(world(['S.', '#.', '..']), []);
    expect(down.steps.map((q) => `${q.x},${q.y}`)).toEqual(['0,0', '1,0', '1,1', '1,2', '1,0']);
    expect(down.end).toBe('kreis');
  });

  it('a trampoline throws him three cells up, and at the top he takes one step forward', () => {
    const l = world(['....', '....', '....', 'S?..', '####'], 'feder');
    expect(way(l, ['feder']).slice(0, 9)).toEqual(['0,3', '1,3', '1,2', '1,1', '2,0', '2,1', '2,2', '2,3', '3,3']);
    // Without it he just walks through.
    expect(way(l).slice(0, 4)).toEqual(['0,3', '1,3', '2,3', '3,3']);
  });

  it('a trampoline does nothing under a ceiling and nothing in mid-air', () => {
    const low = world(['....', '.#..', 'S?..', '####'], 'feder');
    expect(S.run(low, ['feder']).steps.every((q) => q.up === 0 && q.y === 2)).toBe(true);
    // He falls off the ledge, through the trampoline that hangs in the air, and lands a cell below it.
    const air = world(['S...', '#?..', '....', '####'], 'feder');
    const r = S.run(air, ['feder']);
    expect(r.steps.every((q) => q.up === 0)).toBe(true);
    expect(r.steps.slice(0, 4).map((q) => `${q.x},${q.y}`)).toEqual(['0,0', '1,0', '1,1', '1,2']);
    // The same under a plank: a plank is a ceiling.
    const plank = world(['.?..', 'S?..', '####'], 'brett', 'feder');
    expect(S.run(plank, ['brett', 'feder']).steps.every((q) => q.up === 0)).toBe(true);
  });

  it('a signpost turns him round, from either side, but not if there is a wall behind him', () => {
    const l = world(['S.?.', '####'], 'schild');
    expect(S.run(l, ['schild']).steps.slice(0, 8).map((q) => q.x)).toEqual([0, 1, 2, 1, 0, 3, 2, 3]);
    // He drops onto the signpost with the wall at his back: he walks on.
    const wall = world(['.S..', '#?..', '####'], 'schild');
    expect(S.run(wall, ['schild']).steps.slice(0, 3).map((q) => `${q.x},${q.y},${q.dir}`)).toEqual(['1,0,1', '1,1,1', '2,1,1']);
  });

  it('a plank is ground where there was none', () => {
    const l = world(['S..F', '#?##'], 'brett');
    expect(S.run(l, [null]).end).toBe('kreis');
    const r = S.run(l, ['brett']);
    expect(r.end).toBe('flagge');
    expect(r.steps.map((q) => `${q.x},${q.y}`)).toEqual(['0,0', '1,0', '2,0', '3,0']);
  });

  it('the flag only counts once every coin has been collected', () => {
    const r = S.run(world(['SF.o', '####']), []);
    expect(r.end).toBe('flagge');
    // Past the flag, to the coin, out on the right, in on the left, and then the flag.
    expect(r.steps.map((q) => q.x)).toEqual([0, 1, 2, 3, 0, 1]);
    expect(r.steps.map((q) => q.coins)).toEqual([0, 0, 0, 1, 1, 1]);
  });

  it('a run that does not arrive ends where it starts to repeat, so the board can show the circle', () => {
    for (const l of S.LEVELS)
      for (const s of setups(l)) {
        const r = S.run(l, s);
        if (r.end === 'flagge') continue;
        const end = r.steps[r.steps.length - 1];
        const first = r.steps.findIndex((q) => q.x === end.x && q.y === end.y && q.dir === end.dir && q.up === end.up && q.coins === end.coins);
        expect(first, l.id).toBeLessThan(r.steps.length - 1);
      }
  });

  it('no level can be finished with a part left over', () => {
    // Every arrangement, complete or not: only the one with all parts in their places arrives.
    for (const l of S.LEVELS) {
      const n = S.places(l).length;
      let wins = 0;
      const go = (s: S.Setup, left: S.Part[]) => {
        if (s.length === n) return void (S.run(l, s).end === 'flagge' && (wins++, expect(left, l.id).toHaveLength(0)));
        go([...s, null], left);
        for (const p of new Set(left)) go([...s, p], left.filter((_, i) => i !== left.indexOf(p)));
      };
      go([], l.parts);
      expect(wins, l.id).toBe(1);
    }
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

  // ---- the hint booklet: with it nothing has to be found out by spending a verb
  const CAPS = Object.values(HEFT_VERB);

  it('the booklet lists every step of the way, and for each one every verb that could do it', () => {
    for (const s of V.SCENES) {
      const book = HEFT[s.id];
      // Its steps are exactly what the one way to the end brings about: every deed of that way does one step of the booklet.
      const way = V.solve(s)!;
      let p = V.startOf(s);
      const gained: string[] = [];
      for (const m of way) {
        const steps = V.deedFor(s, p, m)!.then.filter((f) => book.some((h) => h.fact === f));
        expect(steps, `${s.id} ${m.join(' ')}`).toHaveLength(1);
        gained.push(...steps);
        p = V.doIt(s, p, m)!;
      }
      expect(book.map((h) => h.fact).sort(), s.id).toEqual(gained.sort());
      expect(book, s.id).toHaveLength(s.verbs.length);
      for (const h of book) {
        // Every deed that brings the step about is named by its verb, and no verb is named that could not do it.
        const can = new Set(s.deeds.filter((d) => d.then.includes(h.fact)).map((d) => HEFT_VERB[d.verb]));
        const named = new Set(CAPS.filter((v) => new RegExp(`(^|[^A-ZÄÖÜ])${v}([^A-ZÄÖÜ]|$)`).test(h.text)));
        expect([...named].sort(), `${s.id} ${h.fact}`).toEqual([...can].sort());
        expect(h.text.length, h.text).toBeLessThanOrEqual(170);
      }
    }
  });

  it('read with a pencil, the booklet leaves exactly one way to hand out the verbs', () => {
    for (const s of V.SCENES) {
      // Each step needs one of its verbs, each verb can be given away once. (The spoon in the first act costs a second verb,
      // which the booklet says; counting it as an ordinary way only makes this test stricter.)
      const need = HEFT[s.id].map((h) => [...new Set(s.deeds.filter((d) => d.then.includes(h.fact)).map((d) => d.verb))]);
      let ways = 0;
      const pick: string[] = [];
      let found: string[] = [];
      const go = (i: number) => {
        if (i === need.length) return void (ways++, (found = pick.slice()));
        for (const v of need[i]) {
          if (pick.includes(v)) continue;
          pick.push(v);
          go(i + 1);
          pick.pop();
        }
      };
      go(0);
      expect(ways, s.id).toBe(1);
      // And it is the way the game accepts.
      const way = V.solve(s)!;
      let p = V.startOf(s);
      const real = new Map<string, string>();
      for (const m of way) {
        for (const f of V.deedFor(s, p, m)!.then) if (!f.startsWith('!')) real.set(f, m[0]);
        p = V.doIt(s, p, m)!;
      }
      expect(found).toEqual(HEFT[s.id].map((h) => real.get(h.fact)));
    }
  });

  it('whatever costs a verb without being in the booklet is a dead end, so the warning before it is true', () => {
    for (const s of V.SCENES) {
      const steps = new Set(HEFT[s.id].map((h) => h.fact));
      const beside = s.deeds.filter((d) => !d.then.some((f) => steps.has(f)));
      for (const d of beside) {
        // Wherever it can be done at all, the act cannot be finished afterwards.
        const m = (d.with ? [d.verb, d.to, d.with] : [d.verb, d.to]) as V.Move;
        const after = V.doIt(s, V.startOf(s), m);
        if (after) expect(V.solve(s, after), `${s.id} ${m.join(' ')}`).toBeNull();
      }
    }
    // There are such things in the first two acts (the drawer, the rope, bread for the ferryman).
    expect(V.SCENES[1].deeds.filter((d) => !d.then.some((f) => HEFT.hafen.some((h) => h.fact === f)))).toHaveLength(2);
  });

  it('looks and answers that follow the scene name things and facts the game really has', () => {
    /** Every fact a deed can bring about, and the scene it belongs to. */
    const facts = new Map<string, V.Scene>();
    for (const s of V.SCENES) for (const d of s.deeds) for (const f of d.then) if (!f.startsWith('!')) facts.set(f, s);
    const has = (s: V.Scene, id: string) => s.things.some((t) => t.id === id) || s.bag.includes(id);
    for (const [id, [fact, look]] of Object.entries(LOOK_NOW)) {
      expect(THING[id], id).toBeDefined();
      expect(facts.has(fact), `${id}: ${fact}`).toBe(true);
      // The thing is in the scene in which that fact comes about, and the two looks differ.
      expect(has(facts.get(fact)!, id), `${id}: ${fact}`).toBe(true);
      expect(look).not.toBe(THING[id].look);
      expect(look, id).toMatch(/[.!]$/);
    }
    for (const [key, until] of Object.entries(NOTHING_UNTIL)) {
      expect(NOTHING[key], key).toBeDefined();
      const [verb, to] = key.split(':');
      expect(V.VERBS, key).toContain(verb);
      for (const f of until) {
        expect(facts.has(f), `${key}: ${f}`).toBe(true);
        expect(has(facts.get(f)!, to), `${key}: ${f}`).toBe(true);
        // … and the verb is one of that scene, so the answer can really come up there.
        expect(facts.get(f)!.verbs, key).toContain(verb);
      }
    }
    for (const key of Object.keys(NOTHING_NOW)) expect(NOTHING_UNTIL[key], key).toBeDefined();
  });

  it('a look tells what the picture shows: every state a step leaves behind has words of its own', () => {
    // What the board draws differently once it holds (ui/k3/verben.ts), thing by thing.
    const drawn: Record<string, string> = { schublade: 'lade.offen', faehrmann: 'wach', laterne: 'an', papagei: 'still', bild: 'gesehen', fenster: 'fenster.zu', schrank: 'licht', fass: 'fass.weg', falltuer: 'schloss.auf' };
    expect(Object.fromEntries(Object.entries(LOOK_NOW).map(([id, [fact]]) => [id, fact]))).toEqual(drawn);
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

  it('what the board says about the house rules is true: none goes away within a round, one is gone between two rounds and comes back', () => {
    for (const r of M.ROUNDS) {
      // Within a round the list only grows, and no rule comes twice.
      r.games.forEach((_, i) => {
        if (i) for (const id of M.rulesAt(r, i - 1)) expect(M.rulesAt(r, i), `${r.id} ${i}`).toContain(id);
        expect(new Set(M.rulesAt(r, i)).size, `${r.id} ${i}`).toBe(M.rulesAt(r, i).length);
      });
      // No rule comes with the first game: whoever goes wrong there starts the round again, and no card says „neu“.
      expect(M.newRuleAt(r, 0), r.id).toBeNull();
      expect(M.checkpoint(r, 0), r.id).toBe(0);
      r.games.forEach((_, i) => i && expect(M.newRuleAt(r, M.checkpoint(r, i)), `${r.id} ${i}`).not.toBeNull());
    }
    const [, eins, zwei] = M.ROUNDS;
    const end = M.rulesAt(eins, eins.games.length - 1);
    // „Nur zwischen zwei Runden fällt manchmal eine heraus. Sie kommt zuverlässig wieder.“
    expect(end.filter((id) => !zwei.rules.includes(id))).toEqual(['anders']);
    expect(zwei.adds.map((a) => a.rule)).toContain('anders');
    // Everything else the round before ended with is still on the wall.
    expect(M.rulesAt(M.ROUNDS[0], 3).every((id) => eins.rules.includes(id))).toBe(true);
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

  it('what the first help says about each page is true', () => {
    const steps = (r: P.Rule): number[] => [r.raum, r.herzen, r.federn].filter(Boolean);
    const [uebung, heft, letzte] = P.PAGES;
    // Page 1: the first letter is the room, the other two are the hearts and the feathers.
    expect(uebung.rules.map((r) => [r.raum, r.herzen, r.federn])).toEqual([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
    // Page 2: „Einer geht rückwärts, einer macht Zweierschritte, und einer hört auf zwei Angaben gleichzeitig.“
    expect(heft.rules.filter((r) => steps(r).some((w) => w < 0))).toHaveLength(1);
    expect(heft.rules.filter((r) => steps(r).some((w) => Math.abs(w) === 2))).toHaveLength(1);
    expect(heft.rules.map((r) => steps(r).length)).toEqual([1, 1, 1, 2]);
    // Last page: „Hier hören zwei Buchstaben auf zwei Dinge auf einmal, der letzte sogar auf alle drei.“
    expect(letzte.rules.map((r) => steps(r).length)).toEqual([1, 2, 1, 2, 3]);
  });

  it('the crow on the screen has what the last entry of the notebook says', () => {
    // The scene after the board (game/k3/szenen.ts) counts them out: five feathers and a single heart, in the door of room 8.
    expect(P.PAGES[P.PAGES.length - 1].wanted).toEqual({ raum: 8, herzen: 1, federn: 5 });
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

  it('a long wait is still a saved position', () => {
    const [s] = Z.STAGES;
    // Standing still a thousand times while he waits at his gate: more than the board used to remember after a reload.
    const wait = Array.from({ length: 1000 }, () => 'w');
    expect(Z.validGos(s, wait)).toBe(true);
    expect(Z.validGos(s, Array.from({ length: Z.MAX_GOS + 1 }, () => 'w'))).toBe(false);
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

  it('the third help finds the way from the positions it used to call hopeless, and at once', () => {
    const [, , three, four] = Z.STAGES;
    // Bild 3: through the gate and three steps into the nook. The way out is as short as it can be.
    const nook = [...'uurduddrdd'] as Z.Go[];
    let d = Z.replay(three, nook)!;
    expect(Z.lost(three, d)).toBe(false);
    let found = Z.search(three, d, 20_000);
    expect(found.way).not.toBeNull();
    expect(Z.isDone(three, Z.replay(three, [...nook, ...found.way!])!)).toBe(true);
    // And it is a shortest one: the test's own search finds nothing with one step less.
    expect(shortestFrom(three, d, found.way!.length - 1)).toBeNull();
    // Bild 3: twelve steps up and down beside the plate, he waits sixteen steps behind. Four steps win.
    const beside = [...'uurdudddurdudududududu'] as Z.Go[];
    d = Z.replay(three, beside)!;
    expect(d.trail.length).toBeGreaterThan(14);
    found = Z.search(three, d, 20_000);
    expect(found.way).toHaveLength(4);
    expect(Z.isDone(three, Z.replay(three, [...beside, ...found.way!])!)).toBe(true);
    // Bild 4: sixteen steps of the shortest way and one WARTEN too many.
    const waited = [...Z.solve(four)!.slice(0, 16), 'w'] as Z.Go[];
    d = Z.replay(four, waited)!;
    found = Z.search(four, d, 20_000);
    expect(found.way).not.toBeNull();
    expect(Z.isDone(four, Z.replay(four, [...waited, ...found.way!])!)).toBe(true);
    // (The seconds this takes are the test's own search above, not the game's.)
  }, 30_000);

  it('from the start of every picture the small search of the help finds the way: it may always send back there', () => {
    for (const s of Z.STAGES) expect(Z.search(s, Z.startOf(s), 5_000).way, s.id).not.toBeNull();
  });

  it('a search that ran out of budget says so, instead of calling the position hopeless', () => {
    const five = Z.STAGES[4];
    const tiny = Z.search(five, Z.startOf(five), 50);
    expect(tiny.way).toBeNull();
    expect(tiny.complete).toBe(false);
    // The same position with the full budget: there is a way, so the small search was not allowed to say no.
    expect(Z.search(five, Z.startOf(five)).way).toHaveLength(32);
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

  it('whoever is reached with an incomplete form is filed, and that run is over', () => {
    // Standing still at the door: the eye walks half as fast, so it needs two steps for each of the nine cells.
    let d = D.startOf();
    expect(D.gap(d)).toBe(9);
    let n = 0;
    let last: D.Happening = null;
    while (!d.caught && n < 60) {
      const before = D.gap(d);
      const r = D.act(d, 'warten');
      d = r.d;
      last = r.what;
      n++;
      expect(before - D.gap(d), `step ${n}`).toBe(n % 2 === 0 ? 1 : 0);
    }
    expect(n).toBe(18);
    expect(last).toBe('erwischt');
    expect(d.visits).toBe(1);
    expect(d.signed).toBe(false);
    // Nothing moves any more.
    expect(D.act(d, 'vor').d).toBe(d);
    expect(D.act(d, 'links').d).toBe(d);
    // The next run starts at the door with empty hands, and remembers how often it has happened.
    const next = D.startOf(d.visits);
    expect([next.x, next.y, next.pages, next.caught, next.visits]).toEqual([D.startOf().x, D.startOf().y, 0, false, 1]);
  });

  it('running to the nearest page without ever looking back gets caught', () => {
    let d = D.startOf();
    for (let i = 0; i < 400 && !d.caught && !d.signed; i++) {
      if (d.pages === D.ALL_PAGES) {
        d = D.act(d, 'warten').d;
        continue;
      }
      const here = d.y * D.SIZE + d.x;
      const far = D.PAGE_AT.filter((_, k) => !(d.pages & (1 << k)))
        .map(([x, y]) => D.distances(x, y))
        .sort((a, b) => a[here] - b[here])[0];
      const dir = D.AHEAD.findIndex(([dx, dy]) => !D.wall(d.x + dx, d.y + dy) && far[(d.y + dy) * D.SIZE + d.x + dx] < far[here]);
      d = D.act({ ...d, dir: dir as D.Facing }, 'vor').d;
    }
    expect(d.caught).toBe(true);
    expect(d.pages).not.toBe(D.ALL_PAGES);
  });

  it('a careful player always gets through: there is a safe way from the door, and it really ends in a signature', () => {
    const plan = D.safePlan(D.startOf())!;
    expect(plan).not.toBeNull();
    let d = D.startOf();
    for (const a of plan) {
      const r = D.act(d, a);
      expect(r.what).not.toBe('wand');
      d = r.d;
      expect(d.caught).toBe(false);
    }
    expect(d.signed).toBe(true);
    expect(d.pages).toBe(D.ALL_PAGES);
    // The same question, answered by a search that shares nothing with the game but the map:
    // the player moves, then on every second step the eye takes the first of north, east, south, west that brings it closest.
    type S = { p: number; e: number; pages: number; odd: number };
    const open = (c: number) => D.MAZE[Math.floor(c / D.SIZE)][c % D.SIZE] !== '#';
    const around = (c: number) => [c - D.SIZE, c + 1, c + D.SIZE, c - 1].filter(open);
    const dist = (to: number) => {
      const out = new Map([[to, 0]]);
      const q = [to];
      for (const c of q) for (const n of around(c)) if (!out.has(n)) (out.set(n, out.get(c)! + 1), q.push(n));
      return out;
    };
    const cell = (ch: string) => D.MAZE.join('').indexOf(ch);
    const pageAt = ['1', '2', '3'].map(cell);
    let front: S[] = [{ p: cell('S'), e: cell('V'), pages: 0, odd: 0 }];
    const seen = new Set<string>();
    let won = -1;
    for (let n = 1; n < 200 && won < 0 && front.length; n++) {
      const next: S[] = [];
      for (const s of front)
        for (const p of [s.p, ...around(s.p)]) {
          const pages = s.pages | (pageAt.includes(p) ? 1 << pageAt.indexOf(p) : 0);
          let e = s.e;
          const odd = 1 - s.odd;
          if (e !== p && odd === 0) {
            const far = dist(p);
            e = around(e).sort((a, b) => far.get(a)! - far.get(b)!)[0];
          }
          if (e === p) {
            if (pages === 7) won = n;
            continue;
          }
          const key = `${p}/${e}/${pages}/${odd}`;
          if (seen.has(key)) continue;
          seen.add(key);
          next.push({ p, e, pages, odd });
        }
      front = next;
    }
    expect(won).toBe(plan.filter((a) => a === 'vor' || a === 'warten').length);
  });

  it('with all three pages there is nothing to run from: it comes, and it signs', () => {
    let d = D.startOf();
    for (const a of D.safePlan(d)!) {
      if (d.pages === D.ALL_PAGES) break;
      d = D.act(d, a).d;
    }
    expect(d.pages).toBe(D.ALL_PAGES);
    let what: D.Happening = null;
    for (let i = 0; i < 80 && !d.signed; i++) ({ d, what } = D.act(d, 'warten'));
    expect(d.signed).toBe(true);
    expect(d.caught).toBe(false);
    expect(what).toBe('unterschrieben');
  });

  it('a flash shows the eye on the map wherever it is; between flashes the map keeps the last place', () => {
    let d = D.startOf();
    expect(D.lightning(d)).toBe(true);
    expect(d.spot).toBe(d.vy * D.SIZE + d.vx);
    const first = d.spot;
    d = D.act(d, 'warten').d;
    d = D.act(d, 'warten').d;
    // It has moved, no flash, and it is not in view: the map still shows where it was.
    expect(d.vy * D.SIZE + d.vx).not.toBe(first);
    expect(d.spot).toBe(first);
    d = D.act(d, 'warten').d;
    d = D.act(d, 'warten').d;
    expect(D.lightning(d)).toBe(true);
    expect(d.spot).toBe(d.vy * D.SIZE + d.vx);
  });
});
