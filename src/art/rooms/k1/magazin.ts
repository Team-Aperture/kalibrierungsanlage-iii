/**
 * Art for chapter 1, places 3 and 4 – SCHRÄGMAGAZIN and RÜCKSTEG. They share one
 * object: the slanted storage rack holding the booth's window shutter. From the
 * magazine we see its front (bays 1…6 left to right, the mounts climbing as they go
 * deeper); from the Rücksteg we see the same rack from behind, mirrored, with the
 * welded cable guide that blocks one rear mount.
 */

import { MG, RS, type Box3 } from '../../../content/rooms/k1.layout';
import { fbm, hash2 } from '../../../core/rng';
import { buildShell, cardboard, concrete, crate, doorFrame, edgeGateBoxes, edgeGatePart, lamp, lighting, panels, pipeShader, plates, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { bevel, darkPaint, hazard, seam, steel, stencil } from '../../shaders';
import { FACE, TAG, type Shader, type Surface } from '../../surface';
import { gateLintel } from './musterhalle';

/** Rack geometry shared by both views. */
export const RACK = { bays: 6, depths: 4, rise: 4 } as const;

/** Height of a mount at depth d (the shelves climb towards the back: "schräg"). */
export const mountZ = (d: number) => MG.rack.z + d * RACK.rise;

// ---------------------------------------------------------------------------
// Lighting
// ---------------------------------------------------------------------------

export const MG_LIGHTING: Record<string, LightingState> = {
  work: lighting('work', 0.28, [
    lamp(120, 30, 100, 150, 1.3, 'neutral'),
    lamp(120, -24, 70, 110, 0.9, 'neutral'),
    spot(120, 60, 104, [0, -0.5, -0.86], 170, 0.9, 'neutral', 0.9, 0.7),
    lamp(26, 44, 50, 60, 0.8, 'green'),
    lamp(214, 44, 50, 60, 0.8, 'green'),
    lamp(230, 100, 60, 90, 0.5, 'cold'),
    lamp(160, 320, 120, 420, 0.42, 'cold', { wrap: 0.85 }),
  ]),
};

export const RS_LIGHTING: Record<string, LightingState> = {
  dim: lighting('dim', 0.24, [
    lamp(40, 30, 70, 90, 0.9, 'neutral'),
    lamp(128, -30, 64, 100, 0.7, 'neutral'),
    lamp(150, 24, 76, 110, 1.0, 'neutral'),
    lamp(rearGuideX(), 20, 46, 60, 0.55, 'neutral'),
    // The hatch to the hall and its red latch look at the camera from the room's east edge: a lamp on their side,
    // or the word on the hatch and the latch itself stay black.
    lamp(RS.L + 16, 26, 40, 64, 1.0, 'neutral'),
    lamp(160, 200, 90, 300, 0.35, 'cold', { wrap: 0.85 }),
  ]),
};

function rearGuideX(): number {
  return RS.rack.x0 + (6 - 5 + 0.5) * RS.rack.bay;
}

// ---------------------------------------------------------------------------
// The rack (shared modelling, parameterised by view)
// ---------------------------------------------------------------------------

interface RackView {
  /** World x of bay b's left edge. */
  bayX0: (b: number) => number;
  /** World y of depth d's centre (front face at y = 0 going into the wall). */
  depthY: (d: number) => number;
  /** True when looking at the back. */
  rear: boolean;
  x0: number;
  x1: number;
}

const frontView: RackView = {
  bayX0: (b) => MG.rack.x0 + (b - 1) * MG.rack.bay,
  depthY: (d) => -(d + 0.5) * MG.rack.depth,
  rear: false,
  x0: MG.rack.x0,
  x1: MG.rack.x0 + 6 * MG.rack.bay,
};

const rearView: RackView = {
  bayX0: (b) => RS.rack.x0 + (6 - b) * RS.rack.bay,
  depthY: (d) => -(3 - d + 0.5) * RS.rack.depth,
  rear: true,
  x0: RS.rack.x0,
  x1: RS.rack.x0 + 6 * RS.rack.bay,
};

const DEPTH = 4 * MG.rack.depth;

function rackModel(s: Surface, v: RackView): void {
  const top = MG.rack.top;
  // Back plate (seen through the rack): the stored shutter slats.
  s.quad({ x: v.x0, y: -DEPTH, z: 8 }, { x: v.x1 - v.x0, y: 0, z: 0 }, { x: 0, y: 0, z: top - 8 }, (f) => {
    darkPaint(f, 0.18, 1001);
    const slat = ((f.v % 7) + 7) % 7;
    if (f.v > 34 && slat < 5) {
      steel(f, 0.4, 1002);
      if (slat < 1) f.alb = 0.55;
      if (slat > 4) f.alb = 0.2;
    }
    return true;
  }, FACE.LEFT);
  // Floor of the rack recess.
  s.box(v.x0, -DEPTH, 0, v.x1, 0, 1, (f) => (plates(f, 14, 1003, 0.36), true), 1);
  // Bay dividers.
  for (let b = 0; b <= 6; b++) {
    const x = v.rear ? v.x0 + b * RS.rack.bay : v.bayX0(b + 1);
    s.box(x - 1, -DEPTH, 0, x + 1, 0, top, (f) => {
      darkPaint(f, 0.46, 1004 + b);
      if (f.tag === FACE.RIGHT && seam(f.u, 14, 0.8)) f.alb -= 0.15;
      if (f.tag === FACE.LEFT && f.v > top - 12 && f.v < top - 4) {
        f.alb = 0.7;
      }
      bevel(f, 0.25);
      return true;
    });
  }
  // Slanted shelves, one per bay, climbing towards the back.
  for (let b = 1; b <= 6; b++) {
    const bx = v.bayX0(b);
    const w = MG.rack.bay;
    for (let d = 0; d < 4; d++) {
      const y = v.depthY(d);
      const z = mountZ(d) - 4;
      s.box(bx + 1, y - MG.rack.depth / 2, z - 1.5, bx + w - 1, y + MG.rack.depth / 2, z, (f) => {
        steel(f, 0.5, 1010 + b * 4 + d);
        if (f.tag === FACE.TOP && seam(f.v, MG.rack.depth, 0.8)) f.alb -= 0.15;
        return true;
      });
    }
    // Bay numbers on the front of the top beam (also stencilled on the back).
    const label = String(b);
    s.box(bx + 1, -1, top - 8, bx + w - 1, 0.5, top - 2, (f) => {
      steel(f, 0.62, 1030 + b);
      if (f.tag === FACE.LEFT && stencil(f, label, (w - 2) / 2 - 1.5, f.h - 0.5)) f.alb = 0.18;
      return true;
    });
  }
  // Top beam and depth ticks on the side frame (0 front … 3 back).
  s.box(v.x0 - 2, -DEPTH, top, v.x1 + 2, 0, top + 4, (f) => (darkPaint(f, 0.42, 1040), bevel(f, 0.3), true));
}

/** Mount shoe at (b, d); `missing` draws the broken stub instead. */
function mountShoe(s: Surface, v: RackView, b: number, d: number, kind: 'shoe' | 'missing' | 'guide'): void {
  const cx = v.bayX0(b) + MG.rack.bay / 2;
  const y = v.depthY(d);
  const z = mountZ(d) - 4;
  if (kind === 'missing') {
    // Two sheared bolts where the front shoe used to be.
    for (const dx of [-3, 3]) s.box(cx + dx - 0.6, y - 0.6, z, cx + dx + 0.6, y + 0.6, z + 1.2, (f) => ((f.mat = M.RUST), (f.alb = 0.6), true));
    s.box(cx - 5, y - 2, z, cx + 5, y + 2, z + 0.3, (f) => {
      f.mat = M.STEEL;
      f.alb = 0.78;
      return true;
    });
    return;
  }
  if (kind === 'guide') {
    // Welded cable guide: a bent bracket with a cable bundle running through.
    s.box(cx - 6, y - 3, z, cx + 6, y + 3, z + 6, (f) => {
      steel(f, 0.55, 1050);
      if (f.tag !== FACE.TOP && f.v < 1.2) {
        f.mat = M.COPPER;
        f.alb = 0.75;
      }
      bevel(f, 0.25);
      return true;
    });
    s.pipe('y', y - 10, y + 12, cx - 2, z + 3.5, 1.4, (f) => ((f.mat = M.HAZARD), (f.alb = 0.75), true), false);
    s.pipe('y', y - 10, y + 12, cx + 1.5, z + 3.5, 1.4, (f) => ((f.mat = M.RUBBER), (f.alb = 0.2), true), false);
    return;
  }
  s.box(cx - 3, y - 2.5, z, cx + 3, y + 2.5, z + 2.5, (f) => (darkPaint(f, 0.55, 1051 + b * 4 + d), bevel(f, 0.3), true));
  s.box(cx - 1, y - 1, z + 2.5, cx + 1, y + 1, z + 3.2, (f) => ((f.mat = M.STEEL), (f.alb = 0.8), true));
}

// ---------------------------------------------------------------------------
// SCHRÄGMAGAZIN
// ---------------------------------------------------------------------------

const mgFloor: Shader = (f) => {
  concrete(f, 1101, 48);
  // Inspection line in front of the rack.
  if (f.y > 4 && f.y < 6 && f.x > MG.rack.x0 && f.x < MG.rack.x0 + 144) {
    f.mat = M.HAZARD;
    f.alb = 0.8;
  }
  // Optical conduits from the hoods to the twin eyepiece.
  return true;
};

const mgBack: Shader = (f) => {
  const x = f.x;
  const z = f.z;
  const r = MG.rack;
  if (x > r.x0 - 6 && x < r.x0 + 144 + 6 && z < r.top + 10) {
    hazard(f, 6, 1110);
    if (x < r.x0 - 5 || x > r.x0 + 144 + 5) f.alb = 0.2;
    return true;
  }
  // The lettering strip hangs between the rack's frame (up to z 94) and the rows the ceiling pipe covers
  // (5 in front of the wall, it hides z 105…113, where the strip used to be).
  if (sign(f, 'SCHRÄGMAGAZIN · LADEGUT: BLENDE 1', 40, 100.5, 0.88)) return true;
  if (z > 94 && z < 102) {
    steel(f, 0.52, 1111);
    return true;
  }
  panels(f, { seed: 1112, base: 0.46, dado: 28, rust: 0.16, top: 112 });
  return true;
};

const mgLeft: Shader = (f) => {
  if (doorFrame(f, f.y, f.z, { a0: MG.door.y0, a1: MG.door.y1, h: MG.door.h }, 'RÜCKSTEG', MG.W - MG.door.y1 + 1)) return true;
  panels(f, { seed: 1113, base: 0.44, dado: 28, rust: 0.12, top: 112, w: 24 });
  if (sign(f, 'ACHTUNG: SICHTACHSEN FREIHALTEN', 20, 70, 0.85)) return true;
  return true;
};

export function buildMagazinBg(): Surface {
  const s = buildShell({
    L: MG.L,
    W: MG.W,
    H: MG.H,
    floor: mgFloor,
    back: mgBack,
    left: mgLeft,
    openings: [
      { wall: 'back', a0: MG.rack.x0, a1: MG.rack.x0 + 144, z0: 0, z1: MG.rack.top, open: true },
      { wall: 'left', a0: MG.door.y0, a1: MG.door.y1, z0: 0, z1: MG.door.h, sill: true },
    ],
    extent: [
      [MG.rack.x0 - 2, -DEPTH - 2, 0, MG.rack.x0 + 146, 0, MG.rack.top + 4],
      [MG.L, MG.gate.y0, -6, MG.L + 24, MG.gate.y1, 0],
    ],
  });
  rackModel(s, frontView);
  for (let b = 1; b <= 6; b++) for (let d = 0; d < 4; d++) mountShoe(s, frontView, b, d, b === 2 && d === 0 ? 'missing' : 'shoe');
  // Conduits along the floor from both hoods to the eyepiece stand.
  s.pipe('x', 30, 120, 52, 1.5, 1.5, pipeShader(0.35, 1120), false);
  s.pipe('x', 120, 210, 52, 1.5, 1.5, pipeShader(0.35, 1121), false);
  s.box(MG.L, MG.gate.y0, -6, MG.L + 24, MG.gate.y1, 0, (f) => (concrete(f, 1122, 48), (f.alb *= 0.8), true), 1);
  s.pipe('x', 0, MG.L, 5, MG.H - 10, 3.5, pipeShader(0.46, 1123));
  return s;
}

/** Inspection hood: an angled cowl at a rack corner, looking along the rack. */
export function buildHood(right: boolean): Surface {
  const b = right ? MG.hoodR : MG.hoodL;
  const [x0, y0, , x1, y1, z1] = b;
  const s = surfaceFor([b]);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  s.cylV(cx, cy + 4, 2, 0, z1 - 12, (f) => (steel(f, 0.55, 1130), true));
  s.box(cx - 5, cy, 0, cx + 5, cy + 8, 2, (f) => (darkPaint(f, 0.4, 1131), bevel(f, 0.2), true));
  s.box(x0, y0, z1 - 14, x1, y1 - 4, z1, (f) => {
    darkPaint(f, 0.48, 1132);
    if (f.tag === FACE.LEFT && f.u > 3 && f.u < f.w - 3 && f.v > 3 && f.v < f.h - 3) {
      f.mat = M.GLASS;
      f.alb = 0.3;
    }
    if (f.tag === FACE.TOP && f.v < 3) f.alb = 0.2;
    bevel(f, 0.25);
    return true;
  });
  // Side label: which way the hood looks.
  s.box(x0 + 2, y1 - 4, z1 - 20, x1 - 2, y1 - 3, z1 - 14, (f) => {
    steel(f, 0.65, 1133);
    if (stencil(f, right ? 'R' : 'L', f.w / 2 - 1.5, f.h - 0.5)) f.alb = 0.2;
    return true;
  });
  // What the two heads are told apart by, and what the look texts name: a polished brass ring around the left
  // hood's pane, and a notch filed into the upper rim of the right one, as wide as a beak.
  s.quad({ x: x0, y: y1 - 4, z: z1 - 14 }, { x: x1 - x0, y: 0, z: 0 }, { x: 0, y: 0, z: 14 }, (f) => {
    if (right) {
      // A dark gap between two flanks of bare, freshly filed metal: dark on dark it could not be seen.
      const off = Math.abs(f.u - f.w / 2);
      if (f.v < f.h - 3.5 || off > 2.5) return false;
      f.mat = off > 1.2 ? M.STEEL : M.STEEL_DARK;
      f.alb = off > 1.2 ? 0.95 : 0.05;
      return true;
    }
    const rim = Math.min(f.u, f.v, f.w - f.u, f.h - f.v);
    if (rim < 1.2 || rim > 2.6) return false;
    f.mat = M.COPPER;
    f.alb = 0.9;
    return true;
  }, FACE.LEFT, 0.5);
  return s;
}

export const EYEPIECE_BOX: Box3 = [112, 46, 0, 128, 58, 30];
export function buildEyepiece(): Surface {
  const s = surfaceFor([EYEPIECE_BOX]);
  s.cylV(120, 52, 2.2, 0, 20, (f) => (steel(f, 0.55, 1140), true));
  s.box(112, 48, 20, 128, 56, 28, (f) => (darkPaint(f, 0.5, 1141), bevel(f, 0.25), true));
  for (const ex of [115, 125]) s.cylV(ex, 56, 1.8, 22, 26, (f) => ((f.mat = M.RUBBER), (f.alb = 0.22), true));
  return s;
}

export const LEVER_BOX: Box3 = MG.lever;
/** The bank lever ("Zugbank"): pulls all placed handles together. */
export function buildLever(pulled: boolean): Surface {
  const [x0, y0, , x1, y1, z1] = MG.lever;
  const s = surfaceFor([[x0, y0, 0, x1, y1 + 8, z1 + 6]]);
  s.box(x0, y0, 0, x1, y1, z1 - 12, (f) => {
    darkPaint(f, 0.46, 1150);
    if (f.tag === FACE.LEFT && f.v > f.h - 6 && f.v < f.h - 1) hazard(f, 4, 1151);
    bevel(f, 0.25);
    return true;
  });
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const ang = pulled ? 0.25 : -0.35;
  for (let t = 0; t < 16; t += 0.5) s.point(cx, cy + Math.sin(ang) * t + 2, z1 - 12 + Math.cos(ang) * t, M.STEEL, 0.7);
  s.box(cx - 2.5, cy + Math.sin(ang) * 16, z1 - 12 + Math.cos(ang) * 16, cx + 2.5, cy + Math.sin(ang) * 16 + 3, z1 - 9 + Math.cos(ang) * 16, (f) => ((f.mat = M.RED_PAINT), (f.alb = 0.7), true));
  return s;
}

export const MG_SHELF_BOX: Box3 = MG.shelf;
export function buildMgShelf(): Surface {
  const s = surfaceFor([MG.shelf, MG.cans]);
  const [x0, y0, , x1, y1, z1] = MG.shelf;
  for (const z of [0, 12, 24, 36]) s.box(x0, y0, z, x1, y1, z + 1.5, (f) => (steel(f, 0.5, 1160 + z), bevel(f, 0.2), true));
  for (const y of [y0, y1 - 1.5]) s.box(x0, y, 0, x1, y + 1.5, z1, (f) => (darkPaint(f, 0.4, 1165), true));
  cardboard(s, [x0 + 1, y0 + 3, 1.5, x1 - 1, y0 + 14, 9], 1166);
  cardboard(s, [x0 + 1, y0 + 18, 13.5, x1 - 1, y0 + 30, 21], 1167);
  // Oil cans.
  for (let i = 0; i < 3; i++) s.cylV(MG.cans[0] + 3 + i * 4.5, (MG.cans[1] + MG.cans[4]) / 2, 2, 0, 8, (f) => ((f.mat = i === 1 ? M.RED_PAINT : M.GREEN_PAINT), (f.alb = f.tag === TAG.CYL_TOP ? 0.5 : 0.6), true));
  return s;
}

export const MG_GATE = edgeGateBoxes(MG.L, MG.gate);

export const MGK = {
  bg: 'mg.bg',
  hood: (r: boolean) => `mg.hood.${r ? 'r' : 'l'}`,
  eyepiece: 'mg.eyepiece',
  lever: (p: boolean) => `mg.lever.${p ? 'down' : 'up'}`,
  shelf: 'mg.shelf',
  postA: 'mg.gate.a',
  postB: 'mg.gate.b',
  lintel: 'mg.gate.l',
} as const;

export function magazinJobs(): BakeJob[] {
  return [
    { key: MGK.bg, build: buildMagazinBg },
    { key: MGK.hood(false), build: () => buildHood(false) },
    { key: MGK.hood(true), build: () => buildHood(true) },
    { key: MGK.eyepiece, build: buildEyepiece },
    { key: MGK.lever(false), build: () => buildLever(false) },
    { key: MGK.lever(true), build: () => buildLever(true) },
    { key: MGK.shelf, build: buildMgShelf },
    { key: MGK.postA, build: () => edgeGatePart(MG_GATE.postA, undefined, 1170) },
    { key: MGK.postB, build: () => edgeGatePart(MG_GATE.postB, undefined, 1171) },
    { key: MGK.lintel, build: () => gateLintel(MG_GATE.lintel, 'HALLE', 1172) },
  ];
}

// ---------------------------------------------------------------------------
// RÜCKSTEG
// ---------------------------------------------------------------------------

const rsFloor: Shader = (f) => {
  // Narrow grating walkway.
  steel(f, 0.44, 1201);
  const gx = (((f.x + f.y) % 3) + 3) % 3;
  const gy = (((f.x - f.y) % 3) + 3) % 3;
  if (f.y > 4 && f.y < RS.W - 4 && gx < 1.3 && gy < 1.3) f.alb = 0.12;
  if (seam(f.x, 32, 1)) f.alb = 0.3;
  if (f.y < 4 || f.y > RS.W - 4) {
    steel(f, 0.55, 1202);
    if (f.y > RS.W - 1.5) f.alb = 0.3;
  }
  return true;
};

const rsBack: Shader = (f) => {
  const x = f.x;
  const z = f.z;
  const v = rearView;
  if (x > v.x0 - 5 && x < v.x1 + 5 && z < MG.rack.top + 8) {
    darkPaint(f, 0.38, 1210);
    if (x < v.x0 - 4 || x > v.x1 + 4) f.alb = 0.2;
    return true;
  }
  if (sign(f, 'RÜCKSEITE GESTELL BLENDE 1 · NICHT BETRETEN', 8, 104, 0.85)) return true;
  panels(f, { seed: 1211, base: 0.4, dado: 22, rust: 0.24, top: 96, w: 24 });
  return true;
};

const rsLeft: Shader = (f) => {
  if (doorFrame(f, f.y, f.z, { a0: RS.door.y0, a1: RS.door.y1, h: RS.door.h })) return true;
  panels(f, { seed: 1212, base: 0.4, dado: 22, rust: 0.2, top: 96, w: 16 });
  return true;
};

export function buildRueckstegBg(): Surface {
  const s = buildShell({
    L: RS.L,
    W: RS.W,
    H: RS.H,
    floor: rsFloor,
    back: rsBack,
    left: rsLeft,
    openings: [
      { wall: 'back', a0: rearView.x0, a1: rearView.x1, z0: 0, z1: MG.rack.top, open: true },
      { wall: 'left', a0: RS.door.y0, a1: RS.door.y1, z0: 0, z1: RS.door.h, sill: true },
    ],
    extent: [
      [rearView.x0 - 2, -DEPTH - 2, 0, rearView.x1 + 2, 0, MG.rack.top + 4],
      [RS.L, RS.gate.y0, -6, RS.L + 24, RS.gate.y1, 0],
    ],
  });
  rackModel(s, rearView);
  for (let b = 1; b <= 6; b++) for (let d = 0; d < 4; d++) mountShoe(s, rearView, b, d, b === 5 && d === 2 ? 'guide' : b === 2 && d === 0 ? 'missing' : 'shoe');
  // Cables from the guide along the wall and up.
  const gx = rearGuideX();
  s.pipe('x', gx, RS.L, 3, mountZ(2) + 2, 1.3, (f) => ((f.mat = M.HAZARD), (f.alb = 0.7), true));
  s.box(RS.L, RS.gate.y0, -6, RS.L + 24, RS.gate.y1, 0, (f) => (concrete(f, 1213, 48), (f.alb *= 0.8), true), 1);
  // A handrail along the open side.
  s.pipe('x', 0, RS.L, RS.W - 1, 14, 0.9, pipeShader(0.6, 1214));
  for (let x = 16; x < RS.L; x += 32) s.box(x, RS.W - 2, 0, x + 1.5, RS.W - 0.5, 14, (f) => (steel(f, 0.55, 1215), true));
  return s;
}

/** The gate frame at the Rücksteg's east end: a hatch that is shut until its latch is opened from this side. */
export const RS_GATE = edgeGateBoxes(RS.L, RS.gate);

/** The shut hatch: a steel slab in the frame. Its wide face looks at the camera and carries the word. */
export const RS_HATCH_BOX: Box3 = [RS.L - 3, RS.gate.y0, 0, RS.L - 1, RS.gate.y1, RS.gate.h];
export function buildRsHatch(): Surface {
  const [x0, y0, z0, x1, y1, z1] = RS_HATCH_BOX;
  const s = surfaceFor([RS_HATCH_BOX]);
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    steel(f, 0.5, 1220);
    if (f.tag === FACE.RIGHT) {
      if (seam(f.u, 12, 0.8) || f.v < 1) f.alb -= 0.12;
      if (stencil(f, 'HALLE', f.w / 2 - 10, 36)) {
        f.mat = M.PAPER;
        f.alb = 0.92;
      }
    }
    return true;
  });
  return s;
}

/**
 * The red latch sits on the frame's post, right beside the hatch, on the face one sees (inside the post it
 * could not be seen at all). Shut, its bar lies across the hatch; open, it stands up.
 */
export const LATCH_BOX: Box3 = [RS.L, RS.gate.y1 - 1, 20, RS.L + 2.5, RS.gate.y1 + 5, 30];
const LATCH_BAR: Box3 = [RS.L - 0.5, RS.gate.y1 - 10, 23.5, RS.L + 1.5, RS.gate.y1 - 1, 26.5];
const LATCH_BAR_UP: Box3 = [RS.L + 0.5, RS.gate.y1 + 1, 30, RS.L + 2, RS.gate.y1 + 3, 39];
export function buildLatch(open: boolean): Surface {
  const bar = open ? LATCH_BAR_UP : LATCH_BAR;
  const s = surfaceFor([LATCH_BOX, LATCH_BAR, LATCH_BAR_UP]);
  const [x0, y0, z0, x1, y1, z1] = LATCH_BOX;
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = f.tag === FACE.TOP ? 0.98 : 0.85;
    bevel(f, 0.2);
    return true;
  });
  s.box(bar[0], bar[1], bar[2], bar[3], bar[4], bar[5], (f) => (steel(f, 0.8, 1221), true));
  return s;
}

/**
 * The chalk cross on the welded guide. The bracket itself sits a row deep behind a bay divider; what one sees of
 * the guide from the walkway is the end of its cable bundle, and that is where the cross is drawn.
 */
export const CROSS_BOX: Box3 = [rearGuideX() - 5.25, rearView.depthY(2) + 11, mountZ(2) - 4, rearGuideX() + 1.75, rearView.depthY(2) + 12.2, mountZ(2) + 3];
export function buildChalkCross(): Surface {
  const [x0, , z0, x1, y1, z1] = CROSS_BOX;
  const s = surfaceFor([CROSS_BOX]);
  s.quad({ x: x0, y: y1, z: z0 }, { x: x1 - x0, y: 0, z: 0 }, { x: 0, y: 0, z: z1 - z0 }, (f) => {
    // Two strokes, one of them a little too long and not quite straight: drawn by hand.
    const a = Math.abs(f.u - f.v) < 0.95;
    const b = Math.abs(f.u + f.v * 0.8 - 6.2) < 0.95;
    if (!a && !b) return false;
    f.mat = M.PAPER;
    f.alb = 0.95;
    return true;
  }, FACE.LEFT, 1);
  return s;
}

export const CHALK_POS = { x: rearGuideX(), y: rearView.depthY(2), z: mountZ(2) + 2 };

export const RSK = {
  bg: 'rs.bg',
  hatch: 'rs.hatch',
  cross: 'rs.cross',
  latch: (o: boolean) => `rs.latch.${o ? 'open' : 'shut'}`,
  postA: 'rs.gate.a',
  postB: 'rs.gate.b',
  lintel: 'rs.gate.l',
  crates: 'rs.crates',
} as const;

export const RS_CRATES: Box3 = [20, 36, 0, 36, 46, 12];

export function rueckstegJobs(): BakeJob[] {
  return [
    { key: RSK.bg, build: buildRueckstegBg },
    { key: RSK.hatch, build: buildRsHatch },
    { key: RSK.cross, build: buildChalkCross },
    { key: RSK.latch(false), build: () => buildLatch(false) },
    { key: RSK.latch(true), build: () => buildLatch(true) },
    { key: RSK.postA, build: () => edgeGatePart(RS_GATE.postA, undefined, 1230) },
    { key: RSK.postB, build: () => edgeGatePart(RS_GATE.postB, undefined, 1231) },
    { key: RSK.lintel, build: () => edgeGatePart(RS_GATE.lintel, undefined, 1232) },
    {
      key: RSK.crates,
      build: () => {
        const s = surfaceFor([RS_CRATES]);
        crate(s, RS_CRATES, 1233);
        return s;
      },
    },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: { ...MG_LIGHTING, ...RS_LIGHTING },
  items: (light: string) =>
    light === 'dim'
      ? [
          { key: RSK.bg, build: buildRueckstegBg, bg: true },
          { key: 'hatch', build: buildRsHatch, box: B(RS_HATCH_BOX) },
          { key: 'latch', build: () => buildLatch(false), box: B(LATCH_BOX) },
          { key: 'pa', build: () => edgeGatePart(RS_GATE.postA), box: B(RS_GATE.postA) },
          { key: 'pb', build: () => edgeGatePart(RS_GATE.postB), box: B(RS_GATE.postB) },
          { key: 'pl', build: () => edgeGatePart(RS_GATE.lintel), box: B(RS_GATE.lintel) },
        ]
      : [
          { key: MGK.bg, build: buildMagazinBg, bg: true },
          { key: 'hl', build: () => buildHood(false), box: B(MG.hoodL) },
          { key: 'hr', build: () => buildHood(true), box: B(MG.hoodR) },
          { key: 'eye', build: buildEyepiece, box: B(EYEPIECE_BOX) },
          { key: 'lever', build: () => buildLever(false), box: B(MG.lever) },
          { key: 'shelf', build: buildMgShelf, box: B([0, 120, 0, 34, 156, 40]) },
          { key: 'pa', build: () => edgeGatePart(MG_GATE.postA), box: B(MG_GATE.postA) },
          { key: 'pb', build: () => edgeGatePart(MG_GATE.postB), box: B(MG_GATE.postB) },
          { key: 'pl', build: () => gateLintel(MG_GATE.lintel, 'HALLE', 1172), box: B(MG_GATE.lintel) },
        ],
};

export { fbm, hash2 };
