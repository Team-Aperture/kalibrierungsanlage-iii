/**
 * Measurements of the seven places of Kapitel 3 (Flügel C). World units; x runs along the
 * back wall, y along the left wall, z up. Art, collision and scripts all read from here.
 */

export type Box3 = [number, number, number, number, number, number];

// ---------------------------------------------------------------------------
// 1 · FLÜGEL C (the corridor nobody has walked for years, except for one)
// ---------------------------------------------------------------------------
export const FC = {
  L: 304,
  W: 92,
  H: 96,
  door: { y0: 34, y1: 62, h: 52 },
  windows: [
    { x0: 62, x1: 98 },
    { x0: 134, x1: 170 },
    { x0: 206, x1: 242 },
  ],
  windowZ: { z0: 34, z1: 76 },
  sofa: [54, 2, 0, 106, 22, 22] as Box3,
  machine: [180, 2, 0, 200, 20, 52] as Box3,
  tape: { x: 256, y0: 4, y1: 88 },
  crates: [14, 2, 0, 42, 20, 20] as Box3,
  plant: [120, 6, 0, 132, 18, 14] as Box3,
  egg: { x: 128, y: 14, z: 13 },
  arrivals: {
    fromOutside: { x: 286, y: 60, facing: 'W' as const },
    fromArchiv: { x: 16, y: 48, facing: 'E' as const },
  },
} as const;

// ---------------------------------------------------------------------------
// 2 · ARCHIVHALLE (hub)
// ---------------------------------------------------------------------------
const ARCH = 38;
export const AR = {
  L: 344,
  W: 244,
  H: 128,
  archH: 58,
  /** Back wall: rooms 1 to 3. */
  a1: { x0: 34, x1: 34 + ARCH },
  a2: { x0: 104, x1: 104 + ARCH },
  a3: { x0: 174, x1: 174 + ARCH },
  /** Left wall: rooms 4 and 5. */
  a4: { y0: 44, y1: 44 + ARCH },
  a5: { y0: 166, y1: 166 + ARCH },
  board: { y0: 96, y1: 152, z0: 26, z1: 76 },
  window: { x0: 248, x1: 324, z0: 40, z1: 100 },
  tv: [262, 4, 0, 306, 26, 44] as Box3,
  /** The cabinet for two, under its cloth. */
  duo: [186, 116, 0, 226, 144, 50] as Box3,
  chair: [262, 92, 0, 290, 118, 26] as Box3,
  books: [296, 96, 0, 310, 110, 18] as Box3,
  lamp: { x: 298, y: 86, z: 56 },
  shelf: [30, 218, 0, 118, 232, 34] as Box3,
  bench: [146, 214, 0, 206, 232, 20] as Box3,
  cache: [318, 40, 0, 334, 56, 16] as Box3,
  /** Pneumatic post, on the wall between rooms 1 and 2. */
  post: [80, 0, 24, 96, 8, 50] as Box3,
  gate: { y0: 146, y1: 182, h: 56 },
  egg: { x: 112, y: 225, z: 36 },
  rug: { x: 206, y: 158, r: 58 },
  arrivals: {
    fromFluegel: { x: 326, y: 164, facing: 'W' as const },
    fromTasche: { x: 53, y: 18, facing: 'S' as const },
    fromGruft: { x: 123, y: 18, facing: 'S' as const },
    fromSpielhalle: { x: 193, y: 18, facing: 'S' as const },
    fromKulisse: { x: 18, y: 63, facing: 'E' as const },
    fromMikro: { x: 18, y: 185, facing: 'E' as const },
  },
} as const;

// ---------------------------------------------------------------------------
// 3 · RAUM 1: HOSENTASCHE (a room inside a handheld, four shades of green)
// ---------------------------------------------------------------------------
export const TA = {
  L: 216,
  W: 160,
  H: 92,
  door: { y0: 62, y1: 98, h: 54 },
  screen: { x0: 40, x1: 148, z0: 18, z1: 78 },
  wheel: { y: 128, z: 40, r: 22 },
  pad: { x: 52, y: 122, r: 24 },
  buttons: [
    { x: 150, y: 128, r: 11 },
    { x: 180, y: 112, r: 11 },
  ],
  stand: [100, 74, 0, 120, 92, 20] as Box3,
  batteries: [170, 4, 0, 206, 24, 50] as Box3,
  grid: { x0: 156, x1: 208, y0: 138, y1: 156 },
  egg: { x: 180, y: 112, z: 8 },
  arrivals: { fromArchiv: { x: 16, y: 80, facing: 'E' as const } },
} as const;

// ---------------------------------------------------------------------------
// 4 · RAUM 2: GRUFT
// ---------------------------------------------------------------------------
export const GR = {
  L: 248,
  W: 180,
  H: 116,
  door: { y0: 70, y1: 106, h: 56 },
  organ: [84, 0, 0, 164, 20, 84] as Box3,
  table: [102, 84, 0, 146, 108, 18] as Box3,
  coffin: [186, 8, 0, 238, 32, 16] as Box3,
  chest: [22, 142, 0, 46, 160, 16] as Box3,
  statue: [26, 14, 0, 46, 34, 48] as Box3,
  /** Cardboard monsters on stands. */
  standees: [
    { x: 202, y: 60, kind: 'schleim' },
    { x: 208, y: 100, kind: 'ruestung' },
    { x: 206, y: 144, kind: 'gespenst' },
  ],
  torches: [
    { x: 66, z: 58 },
    { x: 182, z: 58 },
  ],
  torchLeft: { y: 40, z: 58 },
  drama: [84, 146, 0, 98, 158, 26] as Box3,
  egg: { x: 34, y: 151, z: 17 },
  arrivals: { fromArchiv: { x: 16, y: 88, facing: 'E' as const } },
} as const;

// ---------------------------------------------------------------------------
// 5 · RAUM 3: SPIELHALLE
// ---------------------------------------------------------------------------
export const SP = {
  L: 304,
  W: 196,
  H: 112,
  door: { y0: 120, y1: 156, h: 56 },
  /** Along the back wall; the third one is SPRINGINSFELD. */
  cabinets: [
    { x0: 84, name: 'KRÄHENFLUG', c: 0 },
    { x0: 116, name: 'BLITZ', c: 1 },
    { x0: 156, name: 'SPRINGINSFELD', c: 2 },
    { x0: 196, name: 'WELS 2', c: 3 },
    { x0: 228, name: 'STAPELN', c: 1 },
  ],
  cabW: 26,
  cabD: 24,
  cabH: 54,
  dunkel: [10, 14, 0, 36, 38, 54] as Box3,
  changer: [0, 84, 0, 12, 108, 46] as Box3,
  hockey: [96, 98, 0, 168, 138, 16] as Box3,
  counter: [214, 106, 0, 232, 170, 22] as Box3,
  prizes: [250, 100, 0, 268, 176, 40] as Box3,
  claw: [266, 10, 0, 298, 40, 60] as Box3,
  neon: { x0: 92, x1: 246, z0: 80, z1: 100 },
  egg: { x: 276, y: 30, z: 21 },
  arrivals: { fromArchiv: { x: 16, y: 138, facing: 'E' as const } },
} as const;

// ---------------------------------------------------------------------------
// 6 · RAUM 4: KULISSE
// ---------------------------------------------------------------------------
export const KU = {
  L: 288,
  W: 188,
  H: 128,
  door: { y0: 118, y1: 154, h: 56 },
  /** The stage: everything with y below `edge` stands on it. */
  stage: { x0: 58, x1: 288, y1: 84, z: 8 },
  steps: { x0: 58, x1: 84, y0: 84, y1: 96 },
  moon: { x: 214, z: 96, r: 13 },
  tavern: [98, 6, 8, 150, 20, 84] as Box3,
  boat: [204, 44, 8, 262, 66, 30] as Box3,
  waves: [180, 70, 8, 288, 82, 18] as Box3,
  lantern: { x: 172, y: 50, z: 46 },
  desk: [122, 138, 0, 166, 160, 20] as Box3,
  chairs: [196, 142, 0, 274, 170, 16] as Box3,
  /** Long enough for its label: REQUISITE needs 39 units from where a crate's stencil starts. */
  props: [14, 164, 0, 54, 182, 22] as Box3,
  egg: { x: 246, y: 55, z: 22 },
  arrivals: { fromArchiv: { x: 16, y: 136, facing: 'E' as const } },
} as const;

// ---------------------------------------------------------------------------
// 7 · RAUM 5: MIKRO
// ---------------------------------------------------------------------------
export const MI = {
  L: 256,
  W: 184,
  H: 120,
  door: { y0: 72, y1: 108, h: 56 },
  /** Stacks of televisions against the back wall. */
  tower1: [40, 2, 0, 92, 26, 92] as Box3,
  tower2: [118, 2, 0, 186, 28, 74] as Box3,
  clock: { y: 146, z: 66, r: 22 },
  shoe: [196, 20, 0, 246, 46, 34] as Box3,
  button: { x: 126, y: 104, r: 18, h: 12 },
  tinyChair: [66, 142, 0, 74, 150, 10] as Box3,
  spoon: [150, 150, 0, 236, 170, 8] as Box3,
  egg: { x: 206, y: 34, z: 26 },
  arrivals: { fromArchiv: { x: 16, y: 90, facing: 'E' as const } },
} as const;
