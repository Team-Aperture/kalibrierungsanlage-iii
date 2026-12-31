/**
 * Layout of the third place of Kapitel 0 – PAUSENRAUM: laid out for at least three people, as
 * the regulations demand, and never used by anybody. Coordinates as everywhere else: x runs to
 * the lower right, y to the lower left, z up. One comes in from the gallery at the front edge.
 */

import type { Box3 } from './wartungszelle.layout';

export type { Box3 };

export const SR = {
  L: 192,
  W: 140,
  H: 80,
  /** Left wall: 112 complaints, and eleven frames next to them. */
  board: { y0: 48, y1: 120, z0: 15, z1: 63 },
  frames: { y0: 5, y1: 41, z0: 22, z1: 64 },
  /** Back wall, from the corner to the right. */
  lockers: [1, 0, 0, 47, 13, 52] as Box3,
  schirm: [50, 0, 29, 74, 9, 52] as Box3,
  list: { x0: 52, x1: 72, z0: 6, z1: 25 },
  calendar: [79, 0, 33, 91, 1.4, 56] as Box3,
  counter: [96, 0, 0, 150, 17, 24] as Box3,
  machine: [101, 2, 24, 116, 15, 46] as Box3,
  radio: [129, 3, 24, 147, 11, 35] as Box3,
  hooks: [94, 0, 51, 152, 6, 65] as Box3,
  pipe: [156, 0, 0, 172, 11, 80] as Box3,
  plant: [170, 104, 0, 186, 120, 42] as Box3,
  clock: { x: 176, z: 62 },
  /** The table, the box on it with its sign, and the three chairs. The green one is the player's. */
  table: [80, 62, 0, 130, 94, 17] as Box3,
  kiste: [92, 69, 17, 116, 85, 30] as Box3,
  chair1: [66, 72, 0, 78, 86, 25] as Box3,
  chair2: [132, 72, 0, 144, 86, 25] as Box3,
  chairSie: [96, 98, 0, 114, 109, 25] as Box3,
  /** Its cord goes up into the dark, past the lockers and not across their names. */
  lamp: { x: 111, y: 72, z: 62, top: 176 },
  door: { x0: 18, x1: 46, h: 46 },
  /** A few steps into the room: straight behind the door (y 120) one stands hidden behind the right post of its frame. */
  arrivals: { start: { x: 32, y: 104, facing: 'NE' as const } },
} as const;
