/**
 * KAPITEL 3 · RÄTSEL 6 „Passwort“ (pure logic). Before there were memory cards, a game told
 * you a word when you switched it off, and the word contained everything you had done.
 *
 * Every letter of a password depends on what the notebook says about that game: the room, the
 * hearts, the feathers. The alphabet has eight letters and starts again after the last one.
 * The player finds out from old passwords what each letter stands for and works out the one
 * that has become unreadable.
 */

/** No vowels, so that no password ever spells anything. */
export const LETTERS = 'BDFGKMRT';
export type Trait = 'raum' | 'herzen' | 'federn';
export const TRAITS: Trait[] = ['raum', 'herzen', 'federn'];
export type State = Record<Trait, number>;

/** One letter: sum of the weighted traits plus a constant, counted round the alphabet. */
export interface Rule {
  raum: number;
  herzen: number;
  federn: number;
  plus: number;
}

export interface Page {
  id: string;
  rules: Rule[];
  /** Entries with a password that can still be read. */
  notes: State[];
  /** The entry whose password is needed. */
  wanted: State;
}

export const letter = (r: Rule, s: State): number => (((r.raum * s.raum + r.herzen * s.herzen + r.federn * s.federn + r.plus) % 8) + 8) % 8;
export const password = (p: Page, s: State): number[] => p.rules.map((r) => letter(r, s));
export const spell = (v: ReadonlyArray<number | null>): string => v.map((x) => (x === null ? '·' : LETTERS[x])).join('');
export const isDone = (p: Page, v: ReadonlyArray<number | null>): boolean => password(p, p.wanted).every((x, i) => v[i] === x);

export function validEntry(p: Page, v: unknown): v is Array<number | null> {
  return Array.isArray(v) && v.length === p.rules.length && v.every((x) => x === null || (Number.isInteger(x) && x >= 0 && x < 8));
}

const R = (raum: number, herzen: number, federn: number, plus: number): Rule => ({ raum, herzen, federn, plus });
const E = (raum: number, herzen: number, federn: number): State => ({ raum, herzen, federn });

export const PAGES: Page[] = [
  // Practice: first letter = room, second = hearts, third = feathers. Room 1 is B, room 2 is D …
  { id: 'uebung', rules: [R(1, 0, 0, -1), R(0, 1, 0, -1), R(0, 0, 1, 0)], notes: [E(1, 3, 0), E(2, 1, 4), E(4, 2, 1), E(5, 5, 2)], wanted: E(3, 2, 5) },
  // Backwards, with a jump of two, and one letter that adds two things together.
  { id: 'heft', rules: [R(0, -1, 0, 8), R(1, 0, 0, 2), R(0, 0, 2, 0), R(1, 1, 0, 0)], notes: [E(1, 3, 0), E(2, 3, 1), E(3, 1, 3), E(5, 4, 2), E(6, 2, 3)], wanted: E(7, 5, 1) },
  // The last page: two letters still stand for one thing each, two mix two of them, and the last one mixes all three.
  { id: 'letzte', rules: [R(1, 0, 0, 0), R(-1, 1, 0, 0), R(0, 0, 1, 3), R(0, 2, 1, 0), R(1, 1, 1, 0)], notes: [E(1, 1, 0), E(2, 1, 0), E(2, 2, 0), E(4, 2, 3), E(5, 4, 3), E(7, 3, 6)], wanted: E(8, 1, 5) },
];
