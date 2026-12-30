/**
 * Measurements of the seven places of Kapitel 4. World units; x runs along the back wall, y
 * along the left wall, z up. Two pairs of rooms are the two sides of the same wall: FOYER and
 * RÜCKGANG share seven painted flats, KAMMER 04 and BÜHNE share one very large page.
 */

import { BUEHNE as PLAN_BUEHNE, RAEUME, type DingArt, type Punkt } from '../../game/puzzles/k4/standpunkt';

export type Box3 = [number, number, number, number, number, number];

/** Edge length of a floor tile on the plans of „Standpunkt“, and where the first one begins. */
export const KACHEL = 22;
const RAND = 6;
/** The middle of a tile, in room coordinates. */
export const kachel = (p: Punkt): { x: number; y: number } => ({ x: RAND + (p.x + 0.5) * KACHEL, y: RAND + (p.y + 0.5) * KACHEL });
const aus = (r: (typeof RAEUME)[number]) => Object.fromEntries(r.dinge.map((d) => [d.id, kachel(d)])) as Record<DingArt, { x: number; y: number }>;

// ---------------------------------------------------------------------------
// The seven flats: what is painted on them, from the foyer's left to its right
// ---------------------------------------------------------------------------
export const BLENDEN = ['saeule', 'palme', 'fenster', 'tuer', 'kamin', 'loewe', 'saeule2'] as const;
export type Blende = (typeof BLENDEN)[number];
const BL = { x0: 36, w: 34, step: 38, h: 64 };
/** Where flat `i` stands, seen from the foyer; from behind the order is the other way round. */
export const blendeVorn = (i: number): { x0: number; x1: number } => ({ x0: BL.x0 + i * BL.step, x1: BL.x0 + i * BL.step + BL.w });
export const blendeHinten = (i: number): { x0: number; x1: number } => blendeVorn(6 - i);

// ---------------------------------------------------------------------------
// 1 · FOYER (the front: carpet, garland, painted splendour)
// ---------------------------------------------------------------------------
export const FO = {
  L: 338,
  W: 200,
  H: 116,
  /** The flats stand a good step in front of the back wall. */
  blenden: { y0: 40, y1: 44, h: BL.h },
  /** The painted double door in the middle opens after all. */
  tuer: { x0: 36 + 3 * 38, x1: 36 + 3 * 38 + 34, y: 44 },
  /** The real front door, all glass. */
  glas: { y0: 92, y1: 140, h: 66 },
  teppich: { x0: 0, x1: 232, y0: 102, y1: 130 },
  tresen: [250, 96, 0, 274, 158, 25] as Box3,
  tv: [28, 158, 0, 50, 180, 30] as Box3,
  palme: [300, 60, 0, 320, 80, 46] as Box3,
  girlande: { x0: 40, x1: 298, z: 92 },
  /** The way into Kammer 04, behind a curtain that stays shut until the evening. */
  kammer: { y0: 112, y1: 148, h: 58 },
  lampen: [
    { x: 60, y: 74 },
    { x: 262, y: 74 },
  ],
  arrivals: {
    start: { x: 150, y: 118, facing: 'NE' as const },
    fromRueckgang: { x: 167, y: 62, facing: 'S' as const },
    fromKammer: { x: 318, y: 130, facing: 'W' as const },
  },
} as const;

// ---------------------------------------------------------------------------
// 2 · RÜCKGANG (the same seven flats from behind; everything else branches off here)
// ---------------------------------------------------------------------------
export const RG = {
  L: 338,
  W: 128,
  H: 108,
  blenden: { y0: 4, y1: 8, h: BL.h },
  tuer: { x0: 36 + 3 * 38, x1: 36 + 3 * 38 + 34 },
  dunkel: { x0: 3, x1: 31, h: 54 },
  sektor: { x0: 305, x1: 335, h: 56 },
  schilder: { y0: 46, y1: 82, h: 56 },
  buehne: { y0: 50, y1: 88, h: 58 },
  /** Where the folding ruler lies on two trestles. */
  tisch: [206, 82, 0, 250, 104, 19] as Box3,
  /** The door that only leans here, with four yellow handles. */
  lehnt: [92, 96, 0, 128, 106, 50] as Box3,
  /** Three heaps under three cloths: „Nichts“. */
  tuecher: [
    [44, 14, 0, 70, 34, 22],
    [112, 14, 0, 140, 34, 28],
    [264, 14, 0, 292, 34, 20],
  ] as Box3[],
  rad: [286, 92, 0, 326, 104, 26] as Box3,
  staender: { x: 24, y: 104 },
  arrivals: {
    fromFoyer: { x: 167, y: 26, facing: 'S' as const },
    fromSchilder: { x: 16, y: 64, facing: 'E' as const },
    fromSektor: { x: 319, y: 20, facing: 'S' as const },
    fromBuehne: { x: 320, y: 70, facing: 'W' as const },
    fromDunkel: { x: 17, y: 20, facing: 'S' as const },
  },
} as const;

// ---------------------------------------------------------------------------
// 3 · SCHILDERLAGER (signs that went wrong, hanging from the ceiling like laundry)
// ---------------------------------------------------------------------------
export const SL = {
  L: 244,
  W: 184,
  H: 132,
  gate: { y0: 74, y1: 112, h: 58 },
  bank: [70, 4, 0, 132, 24, 22] as Box3,
  regal: [4, 40, 0, 22, 120, 62] as Box3,
  eimer: [146, 6, 0, 164, 24, 14] as Box3,
  /** The big one, still wet: BITTE LEISE. */
  staffelei: [176, 8, 0, 206, 26, 58] as Box3,
  haufen: [30, 144, 0, 74, 174, 18] as Box3,
  /** Signs on two cords each, in a row like laundry: middle, lower edge, width (along y), height. */
  haengt: [
    { x: 38, y: 28, z: 106, w: 32, h: 17 },
    { x: 38, y: 62, z: 102, w: 28, h: 17 },
    { x: 38, y: 96, z: 107, w: 32, h: 17 },
    { x: 38, y: 130, z: 101, w: 34, h: 17 },
    { x: 38, y: 164, z: 106, w: 26, h: 17 },
  ],
  arrivals: { fromRueckgang: { x: 226, y: 94, facing: 'W' as const } },
} as const;

// ---------------------------------------------------------------------------
// 4 · WARTUNGSSEKTOR (KA-II, seen by somebody who is standing in it)
// ---------------------------------------------------------------------------
export const SE = {
  L: 276,
  W: 210,
  H: 120,
  door: { y0: 126, y1: 162, h: 56 },
  ding: aus(RAEUME[1]),
  /** Here stood whoever pressed the shutter. */
  ort: kachel(RAEUME[1].ort),
  /** The text box is as wide as the room and hangs under its front edge. */
  kasten: { h: 46 },
  tafel: { x0: 104, x1: 150, z0: 36, z1: 66 },
  arrivals: { fromRueckgang: { x: 18, y: 144, facing: 'E' as const } },
} as const;

// ---------------------------------------------------------------------------
// 5 · KAMMER 04 (the front: a page from the very first facility, large enough to walk on)
// ---------------------------------------------------------------------------
export const KM = {
  L: 276,
  W: 210,
  H: 128,
  /** Seen from here the flap to the back is on the right, … */
  klappe: { x0: 234, x1: 262, h: 52 },
  /** … and the hole is the starting field of the grid itself: third row, first column. On the page it never looked like one. */
  loch: { x: 99, z: 58, r: 4 },
  feld: { x0: 94, x1: 150, z0: 26, z1: 82 },
  titel: { x0: 60, x1: 226, z0: 92, z1: 122 },
  senden: [56, 122, 0, 112, 148, 9] as Box3,
  zurueck: [128, 122, 0, 184, 148, 9] as Box3,
  route: [200, 122, 0, 246, 142, 9] as Box3,
  /** The scroll bar: a rail along the right edge, and the thumb somebody leans on. */
  leiste: [260, 30, 0, 270, 178, 3] as Box3,
  daumen: { h: 15, l: 46, oben: 36, unten: 126 },
  zeiger: { x: 214, y: 84, z: 30 },
  foyer: { y0: 60, y1: 98, h: 58 },
  kasten: { h: 40 },
  arrivals: {
    fromBuehne: { x: 248, y: 20, facing: 'S' as const },
    fromFoyer: { x: 18, y: 80, facing: 'E' as const },
  },
} as const;

// ---------------------------------------------------------------------------
// 6 · BÜHNE (the back of the same page: battens, cranks, a ladder, a cross made of chalk)
// ---------------------------------------------------------------------------
export const BU = {
  L: 276,
  W: 210,
  H: 128,
  door: { y0: 92, y1: 130, h: 58 },
  klappe: { x0: 14, x1: 42, h: 52 },
  ding: aus(PLAN_BUEHNE),
  /** The chalk cross. */
  ort: kachel(PLAN_BUEHNE.ort),
  spiegel: { x0: RAND + (PLAN_BUEHNE.spiegel!.x0 + 0.5) * KACHEL, x1: RAND + (PLAN_BUEHNE.spiegel!.x1 + 0.5) * KACHEL, z0: 12, z1: 56 },
  tuch: { x0: 126, x1: 182, z0: 26, z1: 82 },
  /** The same hole from behind: in the sheet, where the page has its starting field. */
  loch: { x: 176, z: 58, r: 4 },
  lampe: { x: 133, y: 118 },
  titel: { x0: 50, x1: 216, z0: 92, z1: 122 },
  bretter: [30, 176, 0, 74, 198, 14] as Box3,
  arrivals: {
    fromRueckgang: { x: 18, y: 111, facing: 'E' as const },
    fromKammer: { x: 28, y: 20, facing: 'S' as const },
  },
} as const;

// ---------------------------------------------------------------------------
// 7 · DUNKELKAMMER (nothing but red)
// ---------------------------------------------------------------------------
export const DU = {
  L: 200,
  W: 154,
  H: 104,
  door: { y0: 84, y1: 118, h: 54 },
  tisch: [52, 4, 0, 150, 26, 22] as Box3,
  /** Developer, stop bath, fixer. */
  schalen: [
    [58, 8, 22, 82, 23, 26],
    [88, 8, 22, 112, 23, 26],
    [118, 8, 22, 142, 23, 26],
  ] as Box3[],
  vergroesserer: [160, 4, 0, 188, 26, 62] as Box3,
  regal: [2, 18, 0, 16, 72, 66] as Box3,
  /** The line with the prints runs close to the table, so that nobody ever stands behind it. */
  leine: { y: 34, z: 92, x0: 6, step: 27 },
  hocker: { x: 150, y: 120 },
  uhr: { y: 48, z: 82, r: 9 },
  arrivals: { fromRueckgang: { x: 18, y: 101, facing: 'E' as const } },
} as const;
