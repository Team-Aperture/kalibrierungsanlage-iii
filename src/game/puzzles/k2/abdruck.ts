/**
 * KAPITEL 2 · FREIWILLIGES RÄTSEL „Der Abdruck“ (pure logic).
 *
 * Somebody pressed a key into clay. An imprint is a mirror image: the key that looks
 * exactly like it is the wrong one. All keys lie on the bench with their number facing up,
 * turned any way you like, but never flipped over.
 */

export type Ring = 'rund' | 'eckig' | 'herz';

export interface KeyShape {
  ring: Ring;
  /** Length of the teeth from the ring to the tip, 0 = gap. */
  teeth: number[];
  /** Seen from the ring towards the tip the teeth point to the right (1) or to the left (-1). */
  side: 1 | -1;
}

export interface Candidate extends KeyShape {
  /** Quarter turns on the bench. */
  turn: 0 | 1 | 2 | 3;
}

export interface Print {
  id: string;
  imprint: KeyShape;
  keys: Candidate[];
}

export const mirror = (k: KeyShape): KeyShape => ({ ring: k.ring, teeth: k.teeth, side: k.side === 1 ? -1 : 1 });
export const same = (a: KeyShape, b: KeyShape): boolean => a.ring === b.ring && a.side === b.side && a.teeth.length === b.teeth.length && a.teeth.every((t, i) => t === b.teeth[i]);
export const madeBy = (imprint: KeyShape, key: KeyShape): boolean => same(mirror(key), imprint);

const k = (ring: Ring, teeth: string, side: 1 | -1, turn: 0 | 1 | 2 | 3): Candidate => ({ ring, teeth: [...teeth].map(Number), side, turn });

export const PRINTS: Print[] = [
  {
    id: 'eins',
    imprint: { ring: 'rund', teeth: [0, 2, 0, 1], side: 1 },
    keys: [k('rund', '0201', 1, 0), k('rund', '0201', -1, 1), k('rund', '0102', -1, 2), k('eckig', '0201', -1, 0)],
  },
  {
    id: 'zwei',
    imprint: { ring: 'eckig', teeth: [1, 3, 0, 2], side: -1 },
    keys: [k('eckig', '1302', -1, 2), k('eckig', '2031', 1, 0), k('eckig', '1203', 1, 1), k('rund', '1302', 1, 2), k('eckig', '1302', 1, 3), k('eckig', '2031', -1, 3)],
  },
  {
    id: 'drei',
    imprint: { ring: 'herz', teeth: [2, 0, 3, 1, 3], side: 1 },
    keys: [k('herz', '31302', -1, 0), k('herz', '20313', 1, 1), k('herz', '20331', -1, 3), k('herz', '30213', -1, 2), k('herz', '31302', 1, 3), k('herz', '20313', -1, 2)],
  },
];

export const answer = (p: Print): number => p.keys.findIndex((key) => madeBy(p.imprint, key));
