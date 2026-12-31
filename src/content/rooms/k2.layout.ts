/**
 * Spatial layouts of chapter 2 – "VIER AUGEN". Coordinates as in chapter 1: x runs to
 * the lower right, y to the lower left, z up; every room has its origin at the inner
 * corner of its back (y = 0) and left (x = 0) walls.
 *
 *   Ebene −1  WERKSTATT  ─┐
 *   Ebene  0  VORABLAUF   │  the Umlaufaufzug passes through all four, always at the
 *   Ebene  1  FUNDBÜRO    │  same spot of the back wall, and never stops
 *   Ebene  2  LICHTHOF  ──┘──▶ round door ──▶ Lastenbühne ──▶ DACH
 */

import type { Box3 } from './wartungszelle.layout';

export type { Box3 };

/** The Umlaufaufzug: two openings in the back wall, left one going up, right one down. */
export const LIFT = {
  x0: 16,
  /** Width of one opening, and of the pillar between them. */
  w: 28,
  gap: 8,
  h: 58,
  /** Wall thickness in front of the cabins, and depth of a cabin. */
  wall: 6,
  depth: 20,
  /** Distance from cabin floor to cabin floor, and thickness of the floor. */
  pitch: 74,
  slab: 8,
  get x1(): number {
    return this.x0 + this.w * 2 + this.gap;
  },
  /** Where one stands to get in (and steps out to). */
  door: { x: 46, y: 9 },
  arrival: { x: 46, y: 26, facing: 'S' as const },
} as const;

// ---------------------------------------------------------------------------
// 1 · VERSCHLUSSWERKSTATT (Ebene −1)
// ---------------------------------------------------------------------------
export const WS = {
  L: 272,
  W: 184,
  H: 104,
  /** The RUHE plate with the two crossed keys. */
  plate: { x0: 104, x1: 150, z0: 22, z1: 68 },
  tools: { x0: 164, x1: 206, z0: 34, z1: 72 },
  hinges: { x0: 216, x1: 262, z0: 26, z1: 72 },
  calendar: { y0: 12, y1: 28, z0: 44, z1: 66 },
  lever: { y0: 46, y1: 60, z0: 20, z1: 52 },
  drawings: { y0: 74, y1: 120, z0: 34, z1: 70 },
  /** An ordinary door. Nobody ever asks where it goes. */
  door: { y0: 136, y1: 160, h: 48 },
  bench: [106, 98, 0, 188, 122, 20] as Box3,
  lock: { x: 232, y: 72, r: 24, h: 18 },
  drums: [14, 160, 0, 44, 182, 24] as Box3,
  crates: [228, 142, 0, 262, 172, 30] as Box3,
  stool: [134, 128, 0, 146, 140, 12] as Box3,
  arrivals: {
    fromLift: LIFT.arrival,
    fromDoor: { x: 14, y: 148, facing: 'E' as const },
  },
  brad: { atPlate: { x: 160, y: 24 }, atBench: { x: 176, y: 88 } },
} as const;

// ---------------------------------------------------------------------------
// 2 · PRÜFSTRECKE (Ebene 0) – where the Vorab-Lauf began
// ---------------------------------------------------------------------------
export const VL = {
  L: 304,
  W: 192,
  H: 112,
  /** Two lanes along x: H1's in the back, HATZZ's in front, mirrored about the line between. */
  lanes: { x0: 104, x1: 244, a: { y0: 62, y1: 98 }, b: { y0: 110, y1: 146 } },
  desk: [74, 92, 0, 92, 116, 24] as Box3,
  press: [272, 92, 0, 298, 116, 36] as Box3,
  menu: [112, 26, 0, 126, 40, 22] as Box3,
  tally: { x0: 100, x1: 140, z0: 40, z1: 70 },
  board: { x0: 154, x1: 206, z0: 34, z1: 72 },
  notice: { x0: 220, x1: 290, z0: 38, z1: 72 },
  shelf: [0, 92, 0, 14, 132, 62] as Box3,
  /** How far the shelf goes towards the back wall once somebody finally pushes it aside. */
  shelfAside: 14,
  /** Kammer 14 and Kammer 12. They end well before y = 64: from there on the pushed shelf stands in front of the wall. */
  doors: { y0: 24, y1: 56, h: 46 },
  crates: [22, 162, 0, 60, 188, 24] as Box3,
  arrivals: { fromLift: LIFT.arrival },
} as const;

// ---------------------------------------------------------------------------
// 3 · FUNDBÜRO (Ebene 1)
// ---------------------------------------------------------------------------
export const FB = {
  L: 288,
  W: 192,
  H: 108,
  lockers: { x0: 104, x1: 184, z0: 6, z1: 72, cols: 4, rows: 3 },
  shelf: [196, 0, 0, 282, 14, 76] as Box3,
  counter: [44, 96, 0, 60, 164, 22] as Box3,
  bell: { x: 52, y: 110, z: 22 },
  machine: [72, 76, 0, 84, 88, 30] as Box3,
  chairs: [128, 150, 0, 204, 164, 12] as Box3,
  clock: { y: 66, z: 72, r: 11 },
  display: { y0: 92, y1: 142, z0: 62, z1: 80 },
  sign: { y0: 92, y1: 160, z0: 84, z1: 98 },
  back: [0, 98, 0, 12, 176, 56] as Box3,
  umbrellas: [230, 92, 0, 246, 108, 20] as Box3,
  heap: [244, 128, 0, 280, 166, 26] as Box3,
  /** On two crates behind the counter, otherwise nobody would see who is in charge. */
  zottl: { x: 34, y: 124, z: 20 },
  /** Waiting on the third chair. */
  vtgm: { x: 176, y: 159, z: 12 },
  arrivals: { fromLift: LIFT.arrival },
} as const;

// ---------------------------------------------------------------------------
// 4 · LICHTHOF (Ebene 2)
// ---------------------------------------------------------------------------
export const LH = {
  L: 320,
  W: 232,
  H: 188,
  /** Round door in the back wall, standing on the floor. */
  round: { x: 232, z: 31, r: 31 },
  /** The chandelier: hanging in the way, later under the roof. */
  chandelier: { x: 222, y: 74, low: 10, high: 111, r: 62, h: 70 },
  winch: [298, 26, 0, 314, 46, 26] as Box3,
  windows: [
    { y0: 28, y1: 68 },
    { y0: 84, y1: 124 },
    { y0: 140, y1: 180 },
  ],
  windowZ: { z0: 34, z1: 146 },
  /** The painted window (one of the seven oddities). */
  fake: { x0: 104, x1: 136, z0: 40, z1: 84 },
  arrows: [226, 148, 0, 238, 160, 52] as Box3,
  step: { x0: 60, x1: 100, y: 88 },
  planters: [
    [20, 92, 0, 40, 112, 14],
    [20, 196, 0, 40, 216, 14],
    [286, 176, 0, 306, 196, 14],
  ] as Box3[],
  bench: [64, 206, 0, 116, 218, 12] as Box3,
  medallion: { x: 156, y: 148, r: 44 },
  /** Where the round door leaf stands once it has rolled aside. */
  leaf: { open: 168 },
  arrivals: {
    fromLift: LIFT.arrival,
    fromRoof: { x: 232, y: 18, facing: 'S' as const },
  },
} as const;

// ---------------------------------------------------------------------------
// 5 · DACH
// ---------------------------------------------------------------------------
export const DA = {
  L: 304,
  W: 216,
  parapet: 12,
  /** The sign stands on the back parapet and is read from the street: from here it runs backwards. */
  sign: { x0: 74, x1: 296, z0: 24, z1: 50, y: -5 },
  hatch: [22, 124, 0, 82, 176, 3] as Box3,
  stairs: [0, 20, 0, 46, 72, 50] as Box3,
  vents: [
    [228, 40, 0, 252, 62, 24],
    [270, 96, 0, 288, 112, 16],
  ] as Box3[],
  tank: { x: 262, y: 176, r: 20, z0: 12, z1: 44 },
  /** A loose brick at the foot of the big vent. */
  tin: { x: 240, y: 70 },
  bench: [126, 34, 0, 178, 47, 12] as Box3,
  mast: { x: 206, y: 14, h: 96 },
  arrivals: {
    fromStage: { x: 96, y: 150, facing: 'E' as const },
  },
} as const;
