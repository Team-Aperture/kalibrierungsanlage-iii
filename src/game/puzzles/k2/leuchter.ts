/**
 * KAPITEL 2 · RÄTSEL 4 „Der Leuchter“ (pure logic).
 *
 * A chandelier made of lost things: bars hang on bars. A bar is level when weight times
 * distance is the same on both sides; whatever hangs on a lower bar counts with its whole
 * weight at the hook of that bar. The bars themselves weigh nothing. Every thing is used
 * exactly once.
 */

export interface Hook {
  /** Notches from the middle: negative left, positive right. */
  at: number;
  /** A numbered place for a thing, or another bar. */
  slot?: number;
  bar?: string;
}

export interface Bar {
  id: string;
  hooks: Hook[];
}

export interface Mobile {
  id: string;
  /** The first bar hangs on the ceiling. */
  bars: Bar[];
  slots: number;
  /** Weight of each thing. */
  things: number[];
}

/** For every slot the index of the thing on it, or −1. */
export type Hanging = number[];

export const emptyHanging = (m: Mobile): Hanging => Array(m.slots).fill(-1);
export const barOf = (m: Mobile, id: string): Bar => m.bars.find((b) => b.id === id)!;

export function weightOf(m: Mobile, h: Hanging, hook: Hook): number {
  if (hook.slot !== undefined) return h[hook.slot] < 0 ? 0 : m.things[h[hook.slot]];
  return barOf(m, hook.bar!).hooks.reduce((a, k) => a + weightOf(m, h, k), 0);
}

export interface Pull {
  left: number;
  right: number;
  /** Every place below this bar carries something. */
  full: boolean;
}

export function pull(m: Mobile, h: Hanging, id: string): Pull {
  let left = 0;
  let right = 0;
  let full = true;
  for (const k of barOf(m, id).hooks) {
    const v = Math.abs(k.at) * weightOf(m, h, k);
    if (k.at < 0) left += v;
    else right += v;
    if (!isFull(m, h, k)) full = false;
  }
  return { left, right, full };
}

function isFull(m: Mobile, h: Hanging, k: Hook): boolean {
  return k.slot !== undefined ? h[k.slot] >= 0 : barOf(m, k.bar!).hooks.every((x) => isFull(m, h, x));
}

export const isLevel = (m: Mobile, h: Hanging, id: string): boolean => {
  const p = pull(m, h, id);
  return p.full && p.left === p.right;
};

export const isSolved = (m: Mobile, h: Hanging): boolean => h.every((x) => x >= 0) && m.bars.every((b) => isLevel(m, h, b.id));

export function validHanging(m: Mobile, v: unknown): v is Hanging {
  if (!Array.isArray(v) || v.length !== m.slots) return false;
  const used = new Set<number>();
  for (const x of v) {
    if (!Number.isInteger(x) || x < -1 || x >= m.things.length) return false;
    if (x >= 0 && used.has(x)) return false;
    if (x >= 0) used.add(x);
  }
  return true;
}

/** Places a thing on a slot; whatever was there goes back (or swaps places with it). */
export function hang(h: Hanging, slot: number, thing: number): Hanging {
  const out = h.slice();
  const from = out.indexOf(thing);
  const other = out[slot];
  if (from >= 0) out[from] = other;
  out[slot] = thing;
  return out;
}

/** Every way to hang all things so that all bars are level (by weight, equal weights count once). */
export function solutions(m: Mobile, limit = 50): Hanging[] {
  const out: Hanging[] = [];
  const h = emptyHanging(m);
  const used = Array(m.things.length).fill(false);
  const rec = (s: number): void => {
    if (out.length >= limit) return;
    if (s === m.slots) {
      if (isSolved(m, h)) out.push(h.slice());
      return;
    }
    const tried = new Set<number>();
    for (let t = 0; t < m.things.length; t++) {
      if (used[t] || tried.has(m.things[t])) continue;
      tried.add(m.things[t]);
      used[t] = true;
      h[s] = t;
      rec(s + 1);
      h[s] = -1;
      used[t] = false;
    }
  };
  rec(0);
  return out;
}

// ---------------------------------------------------------------- the two mobiles

export const PROBE: Mobile = {
  id: 'probe',
  slots: 3,
  things: [1, 2, 4],
  bars: [
    { id: 'T', hooks: [{ at: -4, bar: 'A' }, { at: 3, slot: 0 }] },
    { id: 'A', hooks: [{ at: -2, slot: 1 }, { at: 1, slot: 2 }] },
  ],
};

export const LEUCHTER: Mobile = {
  id: 'leuchter',
  slots: 7,
  things: [1, 2, 3, 4, 5, 6, 7],
  bars: [
    { id: 'T', hooks: [{ at: -3, bar: 'B' }, { at: 4, bar: 'A' }] },
    { id: 'A', hooks: [{ at: -3, slot: 0 }, { at: -2, slot: 1 }, { at: 2, slot: 2 }] },
    { id: 'B', hooks: [{ at: -3, slot: 3 }, { at: 1, bar: 'C' }, { at: 3, slot: 4 }] },
    { id: 'C', hooks: [{ at: -2, slot: 5 }, { at: 1, slot: 6 }] },
  ],
};
export const MOBILES = [PROBE, LEUCHTER];
