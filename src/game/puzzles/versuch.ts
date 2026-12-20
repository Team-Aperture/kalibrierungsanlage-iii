/**
 * KAPITEL 1 · PUZZLE "Dein erster Versuch" and the hint the player gives (pure logic).
 *
 * Six mail penguins sit on a little stage, fully visible to both testers. A hidden
 * selector draws one target. R-3MI's high viewer shows only the target's HEADGEAR,
 * V-TGM's low viewer only its BELLY EMBLEM. Each tester alone has a genuine choice
 * (two candidates); together they must be able to name exactly one bird – for every
 * possible draw. The player designs the test by fitting the six headpieces.
 *
 * Bellies, left to right:  A B C A C B   (A bell, B cup, C feather)
 * Headpieces: two caps (1), two funnels (2), two propellers (3). Each bird's head
 * has a fitting that rules out one type; the excluded types in slot order are
 * 1 1 2 2 3 3.
 */

import type { Emblem } from './letzteReihe';

export type Head = 1 | 2 | 3;
export const HEADS: Head[] = [1, 2, 3];
export const BELLIES: Emblem[] = ['A', 'B', 'C', 'A', 'C', 'B'];
export const EXCLUDED: Head[] = [1, 1, 2, 2, 3, 3];
export const PER_TYPE = 2;
export const SLOTS = 6;

/** A build: headpiece per slot, 0 = empty. */
export type Build = Array<Head | 0>;

export const fits = (slot: number, head: Head): boolean => EXCLUDED[slot] !== head;

export function complete(b: Build): b is Head[] {
  return b.length === SLOTS && b.every((h) => h !== 0);
}

/** Uses at most two of each type and only compatible fittings. */
export function legal(b: Build): boolean {
  if (b.length !== SLOTS) return false;
  for (const h of HEADS) if (b.filter((x) => x === h).length > PER_TYPE) return false;
  return b.every((h, i) => h === 0 || (HEADS.includes(h) && fits(i, h)));
}

/** Birds sharing the target's headpiece (R-3MI's candidates). */
export function headSet(b: Head[], target: number): number[] {
  return b.map((h, i) => (h === b[target] ? i : -1)).filter((i) => i >= 0);
}

/** Birds sharing the target's belly emblem (V-TGM's candidates). */
export function bellySet(target: number): number[] {
  return BELLIES.map((e, i) => (e === BELLIES[target] ? i : -1)).filter((i) => i >= 0);
}

/** What the two testers can identify together for this draw. */
export function identify(b: Head[], target: number): number[] {
  const belly = new Set(bellySet(target));
  return headSet(b, target).filter((i) => belly.has(i));
}

export function isFair(b: Build): boolean {
  if (!complete(b) || !legal(b)) return false;
  return b.every((_, t) => {
    const both = identify(b as Head[], t);
    return both.length === 1 && both[0] === t;
  });
}

/** A concrete pair the testers could not tell apart (same headgear and same belly). */
export function ambiguousPair(b: Build): [number, number] | null {
  if (!complete(b)) return null;
  for (let i = 0; i < SLOTS; i++) {
    for (let j = i + 1; j < SLOTS; j++) if (b[i] === b[j] && BELLIES[i] === BELLIES[j]) return [i, j];
  }
  return null;
}

/** Every distinct arrangement of the six headpieces (multiset permutations). */
export function allArrangements(): Head[][] {
  const out: Head[][] = [];
  const counts: Record<Head, number> = { 1: PER_TYPE, 2: PER_TYPE, 3: PER_TYPE };
  const cur: Head[] = [];
  const rec = () => {
    if (cur.length === SLOTS) {
      out.push(cur.slice());
      return;
    }
    for (const h of HEADS) {
      if (!counts[h]) continue;
      counts[h]--;
      cur.push(h);
      rec();
      cur.pop();
      counts[h]++;
    }
  };
  rec();
  return out;
}

export function fittingArrangements(): Head[][] {
  return allArrangements().filter((b) => legal(b));
}

export function fairArrangements(): Head[][] {
  return allArrangements().filter((b) => isFair(b));
}

/**
 * The hint the player sends: two different wrong birds under the document camera.
 * On R-3MI's stand the OTHER bird with the right headgear (and a different belly),
 * on V-TGM's stand the OTHER bird with the right belly (and different headgear).
 */
export function decoys(b: Head[], target: number): { r: number; v: number } | null {
  const r = headSet(b, target).filter((i) => i !== target && BELLIES[i] !== BELLIES[target]);
  const v = bellySet(target).filter((i) => i !== target && b[i] !== b[target]);
  if (r.length !== 1 || v.length !== 1 || r[0] === v[0]) return null;
  return { r: r[0], v: v[0] };
}

export type StandVerdict =
  | 'ok'
  | 'empty'
  /** The target itself would give the answer away. */
  | 'target'
  /** Same bird on both stands. */
  | 'same'
  /** Shares neither feature with the target: shows nothing about the clue. */
  | 'unrelated'
  /** Shares the other tester's feature instead of this tester's. */
  | 'swapped';

/** Judges the bird on one stand. `who` is 'r' (headgear stand) or 'v' (belly stand). */
export function judgeStand(b: Head[], target: number, who: 'r' | 'v', bird: number | null, other: number | null): StandVerdict {
  if (bird === null) return 'empty';
  if (bird === target) return 'target';
  if (other !== null && other === bird) return 'same';
  const sameHead = b[bird] === b[target];
  const sameBelly = BELLIES[bird] === BELLIES[target];
  if (who === 'r') return sameHead ? 'ok' : sameBelly ? 'swapped' : 'unrelated';
  return sameBelly ? 'ok' : sameHead ? 'swapped' : 'unrelated';
}

export const HEAD_NAMES: Record<Head, { nom: string; dat: string; art: 'die' | 'der' | 'der' }> = {
  1: { nom: 'Mütze', dat: 'Mütze', art: 'die' },
  2: { nom: 'Trichter', dat: 'Trichter', art: 'der' },
  3: { nom: 'Propeller', dat: 'Propeller', art: 'der' },
};

export const BELLY_NAMES: Record<Emblem, { nom: string; art: 'die' | 'der' }> = {
  A: { nom: 'Glocke', art: 'die' },
  B: { nom: 'Tasse', art: 'die' },
  C: { nom: 'Feder', art: 'die' },
};

/**
 * The short German line sent with the hint, tied to the player's actual selection:
 * "Bei dem hier stimmt die Mütze. Bei dem da stimmt die Feder. Und bei welchem stimmt beides?"
 */
export function hintLine(b: Head[], target: number): string {
  const head = HEAD_NAMES[b[target]];
  const belly = BELLY_NAMES[BELLIES[target]];
  return `Bei dem hier stimmt ${head.art} ${head.nom}. Bei dem da stimmt ${belly.art} ${belly.nom}. Und bei welchem stimmt beides?`;
}

/** Validates a saved build (legal partial or complete). */
export function validBuild(v: unknown): v is Build {
  return Array.isArray(v) && v.length === SLOTS && v.every((h) => h === 0 || h === 1 || h === 2 || h === 3) && legal(v as Build);
}
