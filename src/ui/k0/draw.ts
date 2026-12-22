/**
 * What the boards of Kapitel 0 have in common: the signs of the three shifts. Früh is always
 * yellow with a sun, Nacht pale blue with a moon, Spät green with a sun going down, so every
 * colour also has a shape.
 */

import { C } from '../../art/palette';
import { glyph, px, rect, type Buf } from '../k1/panel';

export type Schicht = 'F' | 'N' | 'S';

export const SCHICHT: Record<Schicht, { name: string; hell: number; mitte: number; dunkel: number }> = {
  F: { name: 'Früh', hell: C.AMBER, mitte: C.OCHRE, dunkel: C.BR3 },
  N: { name: 'Nacht', hell: C.S10, mitte: C.S8, dunkel: C.S6 },
  S: { name: 'Spät', hell: C.MINT, mitte: C.G2, dunkel: C.G1 },
};

const SONNE = ['...#...', '.#...#.', '..###..', '#.###.#', '..###..', '.#...#.', '...#...'];
const MOND = ['..###..', '.##....', '##.....', '##.....', '##....#', '.##..##', '..###..'];
const ABEND = ['...#...', '#.....#', '..###..', '.#####.', '#######', '.......', '.#####.'];

/** 7 × 7 sign of a shift. */
export function zeichen(b: Buf, who: Schicht, x: number, y: number, c = SCHICHT[who].hell): void {
  glyph(b, who === 'F' ? SONNE : who === 'N' ? MOND : ABEND, x, y, c);
}

/** A sticky note with its sign, `w` × `h`. */
export function zettel(b: Buf, who: Schicht, x: number, y: number, w: number, h: number): void {
  const s = SCHICHT[who];
  rect(b, x + 1, y + 1, w, h, C.VOID);
  rect(b, x, y, w, h, s.hell);
  rect(b, x, y, w, 1, s.mitte);
  for (let k = 0; k < 3; k++) px(b, x + w - 1 - k, y + h - 1, s.mitte);
  px(b, x + w - 1, y + h - 2, s.mitte);
}

/** Small badge: tick or cross on a tag in the colour of the shift that cares. */
export function urteil(b: Buf, who: Schicht, cx: number, cy: number, ok: boolean): void {
  const s = SCHICHT[who];
  const x = Math.round(cx) - 5;
  const y = Math.round(cy) - 5;
  rect(b, x, y, 11, 10, C.VOID);
  rect(b, x + 1, y + 1, 9, 8, ok ? C.G0 : C.BR0);
  rect(b, x + 1, y, 9, 1, s.mitte);
  rect(b, x + 1, y + 9, 9, 1, s.mitte);
  rect(b, x, y + 1, 1, 8, s.mitte);
  rect(b, x + 10, y + 1, 1, 8, s.mitte);
  if (ok) glyph(b, ['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....'], x + 2, y + 2, C.MINT);
  else glyph(b, ['##...##', '.##.##.', '..###..', '..###..', '.##.##.', '##...##'], x + 2, y + 2, C.SALMON);
}
