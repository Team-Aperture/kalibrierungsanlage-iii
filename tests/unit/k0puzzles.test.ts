/** The five boards of Kapitel 0, checked by searches that share no code with the game. */
import { describe, expect, it } from 'vitest';
import * as Kaffee from '../../src/game/puzzles/k0/kaffee';
import * as Kiste from '../../src/game/puzzles/k0/kiste';
import * as Knick from '../../src/game/puzzles/k0/knick';
import * as Regal from '../../src/game/puzzles/k0/regal';
import * as Welle from '../../src/game/puzzles/k0/welle';

const perms = (n: number): number[][] => (n ? perms(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)])) : [[]]);

describe('Rätsel 1: Zwei Vorschriften, ein Regal', () => {
  it('lists the tins alphabetically, each with its own letter and size', () => {
    for (const s of Regal.SHELVES) {
      const names = s.tins.map((t) => t.label);
      expect([...names].sort((a, b) => a.localeCompare(b, 'de'))).toEqual(names);
      expect(new Set(names.map((n) => n[0])).size).toBe(names.length);
      expect(new Set(s.tins.map((t) => t.size)).size).toBe(names.length);
      expect(s.tins).toHaveLength(s.cols * s.rows);
      expect(Regal.validOrder(s, s.start)).toBe(true);
      expect(Regal.isSolved(s, s.start)).toBe(false);
    }
  });
  it('has exactly one arrangement that keeps every rule, and each rule is needed', () => {
    for (const s of Regal.SHELVES) {
      const c = s.cols;
      const abc = (o: number[]) => o.every((t, p) => p % c === c - 1 || t < o[p + 1]);
      const size = (o: number[]) => o.every((t, p) => p + c >= o.length || s.tins[t].size < s.tins[o[p + c]].size);
      const apart = (o: number[]) => {
        if (!s.apart) return true;
        const [p, q] = s.apart.map((t) => o.indexOf(t));
        const side = Math.abs(p - q) === 1 && Math.floor(p / c) === Math.floor(q / c);
        return !side && Math.abs(p - q) !== c;
      };
      const all = perms(s.tins.length);
      const good = all.filter((o) => abc(o) && size(o) && apart(o));
      expect(good).toHaveLength(1);
      expect(Regal.solutions(s)).toEqual(good);
      expect(Regal.isSolved(s, good[0])).toBe(true);
      expect(all.filter((o) => size(o) && apart(o)).length).toBeGreaterThan(1);
      expect(all.filter((o) => abc(o) && apart(o)).length).toBeGreaterThan(1);
      if (s.apart) expect(all.filter((o) => abc(o) && size(o)).length).toBe(7);
      // Following only one of the two regulations is not enough.
      const bySize = s.tins.map((_t, i) => i).sort((a, b) => s.tins[a].size - s.tins[b].size);
      expect(Regal.isSolved(s, bySize)).toBe(false);
    }
  });
  it('swaps two places and rejects broken saves', () => {
    const s = Regal.SHELVES[0];
    expect(Regal.swap(s.start, 0, 3)).toEqual([3, 1, 2, 0]);
    expect(Regal.validOrder(s, [0, 1, 2, 2])).toBe(false);
    expect(Regal.validOrder(s, [0, 1, 2])).toBe(false);
    expect(Regal.validOrder(s, 'x')).toBe(false);
  });
});

describe('Rätsel 2: Erst mal Kaffee', () => {
  it('can be started in exactly one order', () => {
    for (const net of Kaffee.NETS) {
      const works = perms(net.devices.length).filter((o) => {
        let l = 0;
        return o.every((i) => {
          const ok = l + net.devices[i].start <= net.power;
          l += net.devices[i].run;
          return ok;
        });
      });
      expect(works).toHaveLength(1);
      expect(Kaffee.orders(net)).toEqual(works);
      // The simple recipes fail: biggest first, and in the real thing also smallest first or by what they need later.
      const recipes = [(d: Kaffee.Device) => -d.start, (d: Kaffee.Device) => d.start, (d: Kaffee.Device) => -d.run, (d: Kaffee.Device) => d.run];
      for (const by of net === Kaffee.NETS[0] ? recipes.slice(0, 3) : recipes) {
        const o = net.devices.map((_d, i) => i).sort((a, b) => by(net.devices[a]) - by(net.devices[b]));
        expect(Kaffee.validOn(net, o)).toBe(false);
      }
    }
  });
  it('starts with the coffee machine, which is not the biggest device', () => {
    const net = Kaffee.NETS[1];
    expect(net.devices[Kaffee.orders(net)[0][0]].id).toBe('kaffee');
    expect(Math.max(...net.devices.map((d) => d.start))).toBeGreaterThan(net.devices.find((d) => d.id === 'kaffee')!.start);
  });
  it('never traps the player: whatever is on can be switched off again', () => {
    for (const net of Kaffee.NETS) {
      const seen = new Set<string>(['']);
      const queue: number[][] = [[]];
      while (queue.length) {
        const on = queue.shift()!;
        expect(Kaffee.validOn(net, on)).toBe(true);
        for (let i = 0; i < net.devices.length; i++) {
          const n = Kaffee.toggle(net, on, i);
          if (!n) continue;
          expect(Kaffee.load(net, n)).toBeLessThanOrEqual(net.power);
          const k = n.join();
          if (!seen.has(k)) {
            seen.add(k);
            queue.push(n);
          }
        }
      }
      expect([...seen].some((k) => k && Kaffee.isStuck(net, k.split(',').map(Number)))).toBe(true);
    }
    expect(Kaffee.validOn(Kaffee.NETS[0], [9])).toBe(false);
    expect(Kaffee.validOn(Kaffee.NETS[0], null)).toBe(false);
  });
});

describe('Rätsel 3: Der Knick', () => {
  it('folds in exactly one place, and never by accident to begin with', () => {
    for (const n of Knick.BESCHWERDEN) {
      const w = n.rows[0].length;
      expect(n.rows.every((r) => r.length === w)).toBe(true);
      expect(w).toBeLessThanOrEqual(36);
      const hits: Array<[number, number]> = [];
      for (let a = 0; a < w; a++)
        for (let b = a + 1; b <= w; b++) {
          const read = n.rows.map((r) => `${r.slice(0, a)}${r.slice(b)}`.split(' ').filter(Boolean).join(' '));
          if (read.join('/') === n.reads.join('/')) hits.push([a, b]);
        }
      expect(hits).toHaveLength(1);
      expect(Knick.solution(n)).toEqual(hits[0]);
      expect(Knick.isSolved(n, ...hits[0])).toBe(true);
      expect(Knick.isSolved(n, ...n.start)).toBe(false);
      expect(Knick.validFold(n, ...n.start)).toBe(true);
      // Every complaint is a proper sentence before it is folded, too.
      expect(n.rows.join(' ').replace(/ +/g, ' ').trim()).toMatch(/^[A-ZÄÖÜ ]+$/);
    }
  });
  it('keeps the folds on the page and apart', () => {
    const n = Knick.BESCHWERDEN[0];
    const w = Knick.width(n);
    expect(Knick.clampFold(n, -3, 5, 'a')).toEqual([0, 5]);
    expect(Knick.clampFold(n, 9, 5, 'a')).toEqual([4, 5]);
    expect(Knick.clampFold(n, 4, 2, 'b')).toEqual([4, 5]);
    expect(Knick.clampFold(n, 4, 99, 'b')).toEqual([4, w]);
    expect(Knick.validFold(n, 5, 5)).toBe(false);
    expect(Knick.validFold(n, 0.5, 5)).toBe(false);
  });
});

describe('Rätsel 4: Zug um Zug', () => {
  /** The same rules written down a second time, as one flat table of turn ends. */
  type S = { d: 0 | 1 | 2; a: 0 | 1 | 2; w: 'D' | 'A' | 'k'; s: 'D' | 'A' | 'k' };
  const ends = (from: S, me: 'D' | 'A', both: boolean): S[] => {
    const seen = new Map<string, S>();
    const todo = [from];
    while (todo.length) {
      const x = todo.pop()!;
      const id = JSON.stringify(x);
      if (seen.has(id)) continue;
      seen.set(id, x);
      const mine = me === 'D' ? 'd' : 'a';
      const theirs = me === 'D' ? 'a' : 'd';
      // 0 = with its owner, 1 = open on the table, 2 = shut on the box
      if (x[mine] === 2) todo.push({ ...x, [mine]: 0 });
      else todo.push({ ...x, [mine]: 2 }, { ...x, [mine]: x[mine] === 1 ? 0 : 1 });
      if (x[theirs] === 1) todo.push({ ...x, [theirs]: 2 });
      if (x.d !== 2 && x.a !== 2)
        for (const t of both ? (['w', 's'] as const) : (['w'] as const)) {
          if (x[t] === me) todo.push({ ...x, [t]: 'k' });
          if (x[t] === 'k') todo.push({ ...x, [t]: me });
        }
    }
    return [...seen.values()];
  };
  const fewest = (both: boolean, tableAllowed = true): number => {
    let layer: S[] = [{ d: 0, a: 0, w: 'D', s: 'A' }];
    for (let n = 1; n < 12; n++) {
      const next = new Map<string, S>();
      for (const from of layer)
        for (const e of ends(from, n % 2 ? 'D' : 'A', both)) {
          // The inspection empties a box that nobody has locked.
          if ((e.w === 'k' || e.s === 'k') && e.d !== 2 && e.a !== 2) continue;
          if (!tableAllowed && (e.d === 1 || e.a === 1)) continue;
          if (e.w === 'A' && (!both || e.s === 'D')) return n;
          next.set(JSON.stringify(e), e);
        }
      layer = [...next.values()];
    }
    return 99;
  };
  it('needs exactly as many turns as the form has lines', () => {
    expect(Kiste.VORGAENGE.map((v) => v.things.length)).toEqual([1, 2]);
    expect(Kiste.VORGAENGE.map((v) => v.turns)).toEqual([fewest(false), fewest(true)]);
    expect(fewest(true)).toBe(4);
    // Without an open padlock on the table the swap would take seven turns: that is the riddle.
    expect(fewest(true, false)).toBe(7);
    for (const v of Kiste.VORGAENGE) {
      const p = Kiste.plan(v, Kiste.anfang());
      expect(p).not.toBeNull();
      expect(Kiste.isSolved(v, p!)).toBe(true);
      expect(Kiste.replay(v, p!)!.turn).toBe(v.turns - 1);
      expect(Kiste.plan({ ...v, turns: v.turns - 1 }, Kiste.anfang())).toBeNull();
    }
  });
  it('allows several plans for the practice, but only one for the real swap', () => {
    // A plan is what lies where after each turn. The player's own padlock is left out: it may
    // go back into the pocket or stay on the table once it has done its job.
    const plans = (both: boolean): Set<string> => {
      const found = new Set<string>();
      const go = (from: S, n: number, path: string): void => {
        for (const e of ends(from, n % 2 ? 'D' : 'A', both)) {
          if ((e.w === 'k' || e.s === 'k') && e.d !== 2 && e.a !== 2) continue;
          if (e.w === 'A' && (!both || e.s === 'D')) found.add(path);
          else if (n < 4) go(e, n + 1, `${path} ${e.a}${e.w}${e.s}`);
        }
      };
      go({ d: 0, a: 0, w: 'D', s: 'A' }, 1, '');
      return found;
    };
    expect(plans(false).size).toBeGreaterThan(1);
    expect(plans(true).size).toBe(1);
  });
  it('explains why something is not possible instead of losing anything', () => {
    const v = Kiste.VORGAENGE[0];
    const drin = Kiste.replay(v, ['ausweis'])!;
    expect(Kiste.refuse(v, drin, 'ende')).toBe('ungesichert');
    expect(Kiste.step(v, drin, 'ende')).toBeNull();
    const zu = Kiste.replay(v, ['ausweis', 'schliess', 'ende'])!;
    expect(Kiste.amZug(zu)).toBe('A');
    expect(Kiste.refuse(v, zu, 'ausweis')).toBe('zu');
    expect(Kiste.refuse(v, zu, 'oeffne')).toBe('geht nicht');
    // The key only takes part in the real thing.
    expect(Kiste.refuse(v, zu, 'schluessel')).toBe('geht nicht');
  });
  it('replays saved actions and rejects impossible ones', () => {
    const v = Kiste.VORGAENGE[1];
    expect(Kiste.validActs(v, ['leg', 'ende', 'leg', 'schluessel', 'fremd', 'ende'])).toBe(true);
    expect(Kiste.validActs(v, ['oeffne'])).toBe(false);
    expect(Kiste.validActs(v, ['tanzen'])).toBe(false);
    expect(Kiste.validActs(v, {})).toBe(false);
  });
});

describe('Rätsel 5: Nie zwei, nie keiner', () => {
  it('has exactly one way to seat the discs', () => {
    for (const s of Welle.SHAFTS) {
      expect(s.discs.reduce((a, d) => a + d.bumps.length, 0)).toBe(s.n);
      const n = s.n;
      const found: string[] = [];
      const free = s.discs.length - 1;
      const kinds = s.canFlip ? 2 * n : n;
      for (let code = 0; code < kinds ** free; code++) {
        const hit = new Array<number>(n).fill(0);
        s.discs[0].bumps.forEach((b) => hit[b]++);
        let rest = code;
        const seats: Array<[number, boolean]> = [[0, false]];
        for (let d = 1; d <= free; d++) {
          const k = rest % kinds;
          rest = Math.floor(rest / kinds);
          const f = k >= n;
          seats.push([k % n, f]);
          s.discs[d].bumps.forEach((b) => hit[(((f ? n - b : b) + (k % n)) % n + n) % n]++);
        }
        if (hit.every((h) => h === 1)) found.push(JSON.stringify(seats));
      }
      expect(found).toHaveLength(1);
      expect(Welle.solutions(s).map((x) => JSON.stringify(x.map((q) => [q.turn, q.flip])))).toEqual(found);
      expect(Welle.isSolved(s, s.start)).toBe(false);
      expect(Welle.validSeats(s, s.start)).toBe(true);
    }
  });
  it('without the third disc the gate always drops again', () => {
    const s = Welle.SHAFTS[1];
    const [a, b] = s.discs;
    expect(a.bumps.length + b.bumps.length).toBeLessThan(s.n);
    expect(s.discs[2].id).toBe('hand');
  });
  it('turns, flips and leaves the rusted disc alone', () => {
    const s = Welle.SHAFTS[1];
    expect(Welle.turn(s, s.start, 0, 1)).toEqual(s.start);
    expect(Welle.flip(s, s.start, 0)).toEqual(s.start);
    expect(Welle.turn(s, s.start, 1, 1)[1].turn).toBe(s.start[1].turn + 1);
    let x = s.start.slice();
    for (let i = 0; i < s.n; i++) x = Welle.turn(s, x, 2, -1);
    expect(x).toEqual(s.start);
    expect(Welle.flip(Welle.SHAFTS[0], Welle.SHAFTS[0].start, 1)).toEqual(Welle.SHAFTS[0].start);
    expect(Welle.validSeats(s, [{ turn: 1, flip: false }, ...s.start.slice(1)])).toBe(false);
    expect(Welle.validSeats(s, null)).toBe(false);
  });
});
