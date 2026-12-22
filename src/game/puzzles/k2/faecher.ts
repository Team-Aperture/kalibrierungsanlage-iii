/**
 * KAPITEL 2 · RÄTSEL 3 „Schließfächer“ (pure logic).
 *
 * Every locker holds keys for other lockers; their tags can be read through the little
 * window. Some doors have two locks and need both halves of a key (a and b). H1 and HATZZ
 * may each open one locker of any kind, but only once: the lock keeps them until the whole
 * wall is open. Whatever lies inside opens the next door, and so on. Which lockers must the
 * two open so that in the end all of them stand open?
 */

/** A key tag: '7' fits the single lock of locker 7, '7a' / '7b' one half of a double lock. */
export type Tag = string;

export interface Locker {
  /** 1-based number on the door. */
  no: number;
  double: boolean;
  keys: Tag[];
}

export interface Wall {
  id: string;
  cols: number;
  /** How many lockers may be opened by hand (H1 first, then HATZZ). */
  picks: number;
  lockers: Locker[];
}

/** Compact form: '3: 7a 9' = locker 3 holds a half key for 7 and a key for 9; '7*: …' has two locks. */
export function wall(id: string, cols: number, picks: number, spec: string[]): Wall {
  const lockers = spec.map((s) => {
    const [head, tail] = s.split(':');
    return { no: parseInt(head, 10), double: head.includes('*'), keys: tail.trim().split(/\s+/).filter(Boolean) };
  });
  return { id, cols, picks, lockers };
}

export const tagTarget = (t: Tag): number => parseInt(t, 10);

export function needs(l: Locker): Tag[] {
  return l.double ? [`${l.no}a`, `${l.no}b`] : [String(l.no)];
}

export interface Opening {
  no: number;
  /** Lockers whose keys opened this one (empty: opened by hand). */
  by: number[];
}

/** The chain reaction, in order. */
export function chain(w: Wall, picks: readonly number[]): Opening[] {
  const out: Opening[] = [];
  const open = new Set<number>();
  const source = new Map<Tag, number>();
  const visit = (no: number, by: number[]): void => {
    if (open.has(no)) return;
    open.add(no);
    out.push({ no, by });
    const l = w.lockers.find((x) => x.no === no);
    for (const t of l?.keys ?? []) if (!source.has(t)) source.set(t, no);
  };
  for (const p of picks) visit(p, []);
  for (let changed = true; changed; ) {
    changed = false;
    for (const l of w.lockers) {
      if (open.has(l.no)) continue;
      const n = needs(l);
      if (n.every((t) => source.has(t))) {
        visit(l.no, [...new Set(n.map((t) => source.get(t)!))]);
        changed = true;
      }
    }
  }
  return out;
}

export const allOpen = (w: Wall, picks: readonly number[]): boolean => chain(w, picks).length === w.lockers.length;

/** Which keys are still missing for a closed locker. */
export function missing(w: Wall, picks: readonly number[], no: number): Tag[] {
  const got = new Set(chain(w, picks).flatMap((o) => w.lockers.find((l) => l.no === o.no)!.keys));
  return needs(w.lockers.find((l) => l.no === no)!).filter((t) => !got.has(t));
}

/** Lockers that contain a key for this one. */
export const suppliers = (w: Wall, no: number): number[] => w.lockers.filter((l) => l.keys.some((t) => tagTarget(t) === no)).map((l) => l.no);

/** Every choice that opens the whole wall. */
export function solutions(w: Wall): number[][] {
  const nos = w.lockers.map((l) => l.no);
  const out: number[][] = [];
  const rec = (from: number, picked: number[]): void => {
    if (picked.length === w.picks) {
      if (allOpen(w, picked)) out.push(picked);
      return;
    }
    for (let i = from; i < nos.length; i++) rec(i + 1, [...picked, nos[i]]);
  };
  rec(0, []);
  return out;
}

// ---------------------------------------------------------------- the two walls

export const UEBUNGSSCHRANK = wall('uebung', 3, 1, ['1: 6', '2*: 1 4', '3: 5', '4: 2a', '5: 1', '6: 2b 3 5']);
export const SCHRANKWAND = wall('wand', 4, 2, [
  '1: 8a',
  '2: 12b 4b',
  '3: 5',
  '4*: 6b 7 10',
  '5: 9',
  '6*: 2 8b',
  '7: 3',
  '8*: 1 4b',
  '9: 4a',
  '10: 12a',
  '11: 9',
  '12*: 6a 11',
]);
export const WALLS = [UEBUNGSSCHRANK, SCHRANKWAND];
