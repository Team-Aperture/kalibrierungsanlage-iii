/**
 * Spatial layouts of chapter 1 – "NACH DIR". All coordinates are world units
 * (16 per floor tile); each room has its own origin at the inner corner of its back
 * (y = 0) and left (x = 0) walls. Doors sit in those two visible walls or, where the
 * direction of travel matters (east/west), in a free-standing gate frame on the
 * room's right edge.
 *
 *   Laufsteg B-0 ──Tür 0-2──▶ VORRAUM ──▶ MUSTERHALLE ◀── Rücksteg-Klappe ◀── RÜCKSTEG
 *                                         │  │  │  └──▶ RANGIERBODEN (Ost)          ▲
 *                                         │  │  └──▶ SCHRÄGMAGAZIN (West) ─────────┘
 *                                         │  └──▶ LACKNISCHE 77
 *                                         └──▶ HAUSPOST ──▶ REGIE (über der Halle)
 */

import type { Box3 } from './wartungszelle.layout';

export type { Box3 };

/** Gate frame on a room's right edge (x = L): opening y0…y1, height h. */
export interface EdgeGate {
  y0: number;
  y1: number;
  h: number;
}

// ---------------------------------------------------------------------------
// 1 · VORRAUM (Schleuse 0-2, threshold)
// ---------------------------------------------------------------------------
export const VR = {
  L: 176,
  W: 104,
  H: 80,
  door: { y0: 40, y1: 64, h: 48 },
  gate: { y0: 36, y1: 72, h: 56 } as EdgeGate,
  /** High window in the back wall; its light lands on the floor as a band. */
  skylight: { x0: 52, x1: 108, z0: 58, z1: 74 },
  band: { x0: 62, x1: 104 },
  title: { u0: 30, vTop: 40 },
  crates: [
    [112, 6, 0, 136, 28, 22],
    [118, 10, 22, 132, 24, 32],
  ] as Box3[],
  cube: [140, 8, 0, 156, 24, 16] as Box3,
  lampX: 150,
  stool: [14, 76, 0, 24, 86, 12] as Box3,
  thermos: [16, 78, 12, 20, 82, 19] as Box3,
  list: [0, 72, 24, 2, 88, 40] as Box3,
  pipes: { z: 66 },
  arrivals: {
    fromCatwalk: { x: 15, y: 52, facing: 'E' as const },
    fromHall: { x: 158, y: 54, facing: 'W' as const },
  },
  zottl: { x: 124, y: 36 },
  gun: { x: 30, y: 62 },
} as const;

// ---------------------------------------------------------------------------
// 2 · MUSTERHALLE (hub)
// ---------------------------------------------------------------------------
export const MH = {
  L: 352,
  W: 272,
  H: 144,
  /** Booth (Regie) behind the back wall: floor height and depth. */
  booth: { z: 56, depth: 60, x0: 112, x1: 244 },
  window: { x0: 120, x1: 232, z0: 64, z1: 112 },
  round: { x: 262, z: 90, r: 9 },
  button: [255, 15, 0, 269, 29, 26] as Box3,
  viewerHigh: [222, 22, 0, 232, 32, 44] as Box3,
  viewerLow: [286, 24, 0, 296, 34, 18] as Box3,
  doors: {
    lack: { x0: 22, x1: 50, h: 46 },
    post: { x0: 304, x1: 334, h: 50 },
    latch: { y0: 28, y1: 50, h: 42 },
    mag: { y0: 104, y1: 142, h: 58 },
    vor: { y0: 200, y1: 238, h: 54 },
  },
  gate: { y0: 112, y1: 176, h: 72 } as EdgeGate,
  highWindows: { x0: 30, x1: 104, z0: 116, z1: 136 },
  rail: { z: 124, x0: 232, x1: 320 },
  radiator: [2, 160, 0, 14, 196, 30] as Box3,
  hook: { y: 176, z: 104 },
  demo: { x0: 96, y0: 92, x1: 288, y1: 220 },
  crates: [258, 214, 0, 286, 240, 20] as Box3,
  bench: [96, 244, 0, 144, 256, 12] as Box3,
  arrivals: {
    fromVorraum: { x: 16, y: 219, facing: 'E' as const },
    fromMagazin: { x: 16, y: 123, facing: 'E' as const },
    fromRuecksteg: { x: 17, y: 39, facing: 'E' as const },
    fromLacknische: { x: 36, y: 16, facing: 'S' as const },
    fromHauspost: { x: 319, y: 17, facing: 'S' as const },
    fromRangier: { x: 332, y: 144, facing: 'W' as const },
  },
  /** Where the hosts wait on the visitor side. */
  r3mi: { x: 244, y: 44 },
  vtgm: { x: 280, y: 46 },
} as const;

// ---------------------------------------------------------------------------
// 3 · SCHRÄGMAGAZIN (west wing)
// ---------------------------------------------------------------------------
export const MG = {
  L: 240,
  W: 168,
  H: 124,
  /** The rack is built into the back wall: 6 bays × 4 depths, front face at y = 0. */
  rack: { x0: 48, bay: 24, depth: 14, z: 30, top: 84 },
  hoodL: [16, 30, 0, 36, 48, 44] as Box3,
  hoodR: [204, 30, 0, 224, 48, 44] as Box3,
  lever: [184, 6, 0, 196, 14, 30] as Box3,
  door: { y0: 22, y1: 46, h: 46 },
  gate: { y0: 80, y1: 124, h: 60 } as EdgeGate,
  shelf: [0, 120, 0, 10, 156, 40] as Box3,
  cans: [20, 140, 0, 34, 152, 10] as Box3,
  arrivals: {
    fromHall: { x: 222, y: 102, facing: 'W' as const },
    fromRuecksteg: { x: 11, y: 34, facing: 'E' as const },
  },
  zottl: { x: 120, y: 60 },
} as const;

/** Rack bay x (1…6) and depth d (0…3) → world centre of the mount in the magazine. */
export function rackCell(x: number, d: number): { x: number; y: number; z: number } {
  const r = MG.rack;
  return { x: r.x0 + (x - 0.5) * r.bay, y: -(d + 0.5) * r.depth, z: r.z };
}

// ---------------------------------------------------------------------------
// 4 · RÜCKSTEG (behind the rack)
// ---------------------------------------------------------------------------
export const RS = {
  L: 256,
  W: 48,
  H: 120,
  /** The rack seen from behind: bay 6 on the left, bay 1 on the right. */
  rack: { x0: 56, bay: 24, depth: 14, z: 30, top: 84 },
  door: { y0: 12, y1: 36, h: 44 },
  gate: { y0: 6, y1: 42, h: 52 } as EdgeGate,
  arrivals: {
    fromMagazin: { x: 16, y: 24, facing: 'E' as const },
    fromHall: { x: 238, y: 24, facing: 'W' as const },
  },
} as const;

/** Bay as seen from behind → world x centre in the Rücksteg. */
export function rearBayX(x: number): number {
  return RS.rack.x0 + (6 - x + 0.5) * RS.rack.bay;
}

// ---------------------------------------------------------------------------
// 5 · RANGIERBODEN (east wing)
// ---------------------------------------------------------------------------
export const RB = {
  L: 288,
  W: 200,
  H: 112,
  /** The 7 × 6 powered floor; plan (1,1) is its back-left cell. */
  grid: { x0: 96, y0: 48, cols: 7, rows: 6, cell: 16 },
  gate: { y0: 72, y1: 120, h: 64 },
  lift: { x0: 160, x1: 208, y0: 112, y1: 128, top: 92 },
  hatch: { x0: 224, x1: 264, z0: 30, z1: 62 },
  charger: [90, 60, 0, 96, 84, 8] as Box3,
  arrivals: {
    fromHall: { x: 16, y: 96, facing: 'E' as const },
  },
} as const;

/** Plan cell (1-based) → world centre on the Rangierboden. */
export function gridCell(cx: number, cy: number): { x: number; y: number } {
  const g = RB.grid;
  return { x: g.x0 + (cx - 0.5) * g.cell, y: g.y0 + (cy - 0.5) * g.cell };
}

// ---------------------------------------------------------------------------
// 6 · LACKNISCHE 77 (optional)
// ---------------------------------------------------------------------------
export const LN = {
  L: 160,
  W: 112,
  H: 80,
  door: { y0: 40, y1: 64, h: 44 },
  stand: [70, 34, 0, 90, 54, 18] as Box3,
  camera: [74, 80, 0, 86, 92, 34] as Box3,
  shelf: [30, 0, 0, 90, 10, 52] as Box3,
  rack: [104, 0, 0, 140, 8, 40] as Box3,
  cans: [8, 84, 0, 24, 100, 12] as Box3,
  arrivals: {
    fromHall: { x: 16, y: 52, facing: 'E' as const },
  },
} as const;

// ---------------------------------------------------------------------------
// 7 · HAUSPOST
// ---------------------------------------------------------------------------
export const HP = {
  L: 224,
  W: 136,
  H: 96,
  door: { y0: 52, y1: 76, h: 46 },
  regie: { x0: 176, x1: 202, h: 46 },
  rail: { z: 30, x0: 24, x1: 168, y: 6 },
  pigeon: [0, 88, 20, 6, 128, 70] as Box3,
  table: [72, 60, 0, 136, 84, 20] as Box3,
  dead: { y: 120, z: 30 },
  arrivals: {
    fromHall: { x: 16, y: 64, facing: 'E' as const },
    fromRegie: { x: 189, y: 17, facing: 'S' as const },
  },
} as const;

// ---------------------------------------------------------------------------
// 8 · REGIE (booth above the hall; the hall floor lies below the glass)
// ---------------------------------------------------------------------------
/** Regie x = hall x − RG.dx, Regie y = hall y + RG.dy, hall floor at z = −RG.drop. */
export const RG = {
  L: 272,
  /** Booth floor y 0…W; the glass stands at y = W. */
  W: 60,
  H: 88,
  dx: 40,
  dy: 60,
  drop: 56,
  /** How far the hall below is drawn (Regie y). */
  pitY: 236,
  door: { y0: 14, y1: 38, h: 46 },
  desk: { x0: 112, x1: 160, y0: 34, y1: 50, z: 18 },
  display: { x0: 92, x1: 188, y: 54, z: 22 },
  round: { x: 222, z: 34, r: 9 },
  windows: { x0: 64, x1: 200, z0: 58, z1: 80 },
  arrivals: {
    fromHauspost: { x: 16, y: 26, facing: 'E' as const },
  },
} as const;

/** A hall position expressed in Regie coordinates (for the view through the glass). */
export function hallToRegie(x: number, y: number): { x: number; y: number; z: number } {
  return { x: x - RG.dx, y: y + RG.dy, z: -RG.drop };
}
