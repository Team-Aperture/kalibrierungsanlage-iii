/** The three boards of Kapitel 0, checked by searches that share no code with the game. */
import { describe, expect, it } from 'vitest';
import * as Kaffee from '../../src/game/puzzles/k0/kaffee';
import * as Knick from '../../src/game/puzzles/k0/knick';
import * as Welle from '../../src/game/puzzles/k0/welle';

const perms = (n: number): number[][] => (n ? perms(n - 1).flatMap((p) => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)])) : [[]]);

describe('Rätsel 1: Erst mal Kaffee', () => {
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

describe('Rätsel 2: Der Knick', () => {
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

describe('Rätsel 3: Nie zwei, nie keiner', () => {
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
