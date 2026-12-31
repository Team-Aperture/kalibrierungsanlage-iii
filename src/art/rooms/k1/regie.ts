/**
 * Art for chapter 1, place 8 – REGIE. The control booth above the hall. Its front
 * wall (the hall's back wall with the big window) is cut away like every near wall,
 * so the operator's desk, the six-place display sill and the signal flap stand on a
 * balcony edge; below it, 56 units down, lies the hall floor with the visitor button.
 * Regie coordinates: hall x − RG.dx, hall y + RG.dy, hall floor at z = −RG.drop.
 */

import { MH, RG, hallToRegie, type Box3 } from '../../../content/rooms/k1.layout';
import { fbm, hash2 } from '../../../core/rng';
import { buildShell, cladding, concrete, doorFrame, floorLine, glass, lamp, lighting, panels, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { bevel, darkPaint, seam, steel, stencil } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';
import { buttonSign, buttonSignBox, WAIT_SIGN_X } from './musterhalle';
import { buildDesk, deskLocalBox } from './rangierboden';

const { L, W, H } = RG;
const D = -RG.drop;
const PIT = RG.pitY;

const hallLamp = (hx: number, hy: number, hz: number, r: number, i: number) => {
  const p = hallToRegie(hx, hy);
  return lamp(p.x, p.y, D + hz, r, i, 'neutral');
};

export const RG_LIGHTING: Record<string, LightingState> = {
  work: lighting('work', 0.34, [
    spot(136, 30, 80, [0, 0.2, -0.98], 120, 1.9, 'neutral', 0.9, 0.55),
    lamp(136, 30, 60, 140, 0.8, 'neutral'),
    lamp(20, 26, 56, 70, 0.7, 'cold'),
    lamp(222, 40, 40, 60, 0.6, 'amber'),
    hallLamp(262, 40, 80, 160, 1.4),
    hallLamp(176, 100, 100, 220, 0.9),
    lamp(160, 360, 120, 460, 0.45, 'cold', { wrap: 0.85 }),
  ]),
};

// ---------------------------------------------------------------------------
// Shell and the hall below
// ---------------------------------------------------------------------------

const floorShader: Shader = (f) => {
  steel(f, 0.4, 1601);
  if (seam(f.x, 16, 0.8)) f.alb -= 0.08;
  // Rubber mat in front of the desk, worn where the operator stands.
  if (f.x > 104 && f.x < 168 && f.y > 8 && f.y < 32) {
    f.mat = M.RUBBER;
    f.alb = 0.28 + (Math.floor(f.x) % 3 === 0 ? 0.04 : 0);
    if (Math.hypot(f.x - 136, f.y - 22) < 8) f.alb += 0.06;
  }
  // Fixing rails where the desk belongs.
  const d = RG.desk;
  if (f.x > d.x0 - 2 && f.x < d.x1 + 2 && (Math.abs(f.y - d.y0 - 2) < 1.2 || Math.abs(f.y - d.y1 + 2) < 1.2)) {
    f.mat = M.STEEL;
    f.alb = 0.7;
  }
  return true;
};

const backShader: Shader = (f) => {
  const x = f.x;
  const z = f.z;
  const w = RG.windows;
  if (x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1) {
    const pane = Math.floor((x - w.x0) / 34);
    const lx = x - w.x0 - pane * 34;
    if (lx < 2 || z < w.z0 + 2 || z > w.z1 - 2) {
      steel(f, 0.5, 1602);
      return true;
    }
    glass(f, true, 0.34);
    f.alb += (z - w.z0) * 0.006;
    return true;
  }
  // Three old monitors set into the wall, dark until something happens.
  for (let i = 0; i < 3; i++) {
    const mx = 20 + i * 16;
    if (x > mx && x < mx + 13 && z > 40 && z < 51) {
      f.mat = M.STEEL_DARK;
      f.alb = x < mx + 1.5 || x > mx + 11.5 || z < 41.5 || z > 49.5 ? 0.45 : 0.14;
      if (f.alb < 0.2 && (Math.floor(z) % 2 === 0)) f.alb = 0.18;
      return true;
    }
  }
  if (sign(f, 'REGIE · PRÜFSTAND A', 20, 36, 0.9)) return true;
  // Clock.
  const cr = Math.hypot(x - 224, z - 66);
  if (cr < 6) {
    f.mat = M.PAPER;
    f.alb = cr > 5 ? 0.4 : 0.82;
    if ((Math.abs(x - 224) < 0.5 && z > 66 && z < 70.5) || (Math.abs(z - 66) < 0.5 && x > 224 && x < 227)) {
      f.mat = M.STEEL_DARK;
      f.alb = 0.15;
    }
    return true;
  }
  // Pinboard with the shift log.
  if (x > 210 && x < 250 && z > 26 && z < 52) {
    f.mat = M.WOOD;
    f.alb = 0.46;
    for (const [px, pz, pw, ph] of [[213, 30, 10, 14], [226, 34, 9, 12], [238, 29, 9, 15]]) {
      if (x > px && x < px + pw && z > pz && z < pz + ph) {
        f.mat = M.PAPER;
        f.alb = 0.8 - (Math.floor(z) % 2 === 0 && x > px + 1 && x < px + pw - 1 ? 0.18 : 0);
      }
    }
    return true;
  }
  panels(f, { seed: 1603, base: 0.46, dado: 20, rust: 0.06, top: H, w: 34 });
  return true;
};

const leftShader: Shader = (f) => {
  if (doorFrame(f, f.y, f.z, { a0: RG.door.y0, a1: RG.door.y1, h: RG.door.h }, 'HAUSPOST', W - RG.door.y1 + 1)) return true;
  panels(f, { seed: 1604, base: 0.44, dado: 20, rust: 0.08, top: H, w: 30 });
  return true;
};

/** The hall floor seen from above, in Regie coordinates. */
const pitFloor: Shader = (f) => {
  const hx = f.x + RG.dx;
  const hy = f.y - RG.dy;
  concrete(f, 801, 64);
  const demo = MH.demo;
  if (hx > demo.x0 && hx < demo.x1 && hy > demo.y0 && hy < demo.y1) {
    const inner = hx > demo.x0 + 4 && hx < demo.x1 - 4 && hy > demo.y0 + 4 && hy < demo.y1 - 4;
    if (!inner) floorLine(f, 'hazard', true);
    else {
      f.mat = M.COLD;
      const tx = Math.floor((hx - demo.x0 - 4) / 16);
      const ty = Math.floor((hy - demo.y0 - 4) / 16);
      f.alb = 0.48 + (hash2(tx, ty, 802) - 0.5) * 0.08 + (fbm(hx * 0.06, hy * 0.06, 803, 2) - 0.5) * 0.1;
      const px = (((hx - demo.x0 - 4) % 16) + 16) % 16;
      const py = (((hy - demo.y0 - 4) % 16) + 16) % 16;
      if (px < 0.8 || py < 0.8) f.alb = 0.2;
      const cx = (demo.x0 + demo.x1) / 2;
      const cy = (demo.y0 + demo.y1) / 2;
      const r = Math.hypot(hx - cx, hy - cy);
      if ((Math.abs(r - 34) < 1.2 || Math.abs(r - 20) < 0.8) && fbm(hx * 0.3, hy * 0.3, 806, 2) < 0.66) {
        f.mat = M.HAZARD;
        f.alb = 0.78;
      }
    }
  }
  if (Math.abs(hy - 52) < 1 && hx > 236 && hx < 300) floorLine(f, 'white', true);
  // Fade towards the far edges so the cut-out dissolves into the dark.
  const edge = Math.min(f.x, L - f.x, (PIT - f.y) * 1.4);
  if (edge < 40) f.alb *= Math.max(0.15, edge / 40);
  return true;
};

/** The hall's back wall below the booth (its +y face), in Regie coordinates. */
const hallWall: Shader = (f) => {
  const hx = f.x + RG.dx;
  const hz = f.z - D;
  if (stencil(f, 'BITTE HIER WARTEN', WAIT_SIGN_X - RG.dx, 40)) {
    f.mat = M.PAPER;
    f.alb = 0.8;
    return true;
  }
  cladding(f, 32, 32, 1605, 0.6);
  if (hz < 20) f.alb -= 0.06;
  void hx;
  const edge = Math.min(f.x, L - f.x);
  if (edge < 40) f.alb *= Math.max(0.15, edge / 40);
  return true;
};

export function buildRegieBg(): Surface {
  const s = buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [{ wall: 'left', a0: RG.door.y0, a1: RG.door.y1, z0: 0, z1: RG.door.h, sill: true }],
    extent: [[0, W, D - 2, L, PIT, 0]],
  });
  // Balcony edge: the hall wall's top (cut) and its face down to the hall floor.
  s.box(0, W, D, L, W + 4, 0, (f) => {
    if (f.tag === FACE.TOP) {
      darkPaint(f, 0.34, 1606);
      if (seam(f.u, 8, 0.8)) f.alb = 0.5;
      return true;
    }
    return hallWall(f);
  }, 3);
  s.box(0, W + 4, D - 6, L, PIT, D, pitFloor, 1);
  // Low railing posts along the edge (no rail across the view).
  for (let x = 8; x < L; x += 40) {
    if (x > RG.display.x0 - 4 && x < RG.display.x1 + 4) continue;
    s.box(x, W + 0.5, 0, x + 2, W + 2.5, 14, (f) => (steel(f, 0.6, 1607 + x), bevel(f, 0.25), true));
  }
  return s;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

/** Six-place display sill along the glass. */
export const SILL_BOX: Box3 = [RG.display.x0, RG.display.y - 2, 0, RG.display.x1, RG.display.y + 4, RG.display.z];
export const SILL_SLOT = (i: number) => ({ x: RG.display.x0 + 8 + i * 16, y: RG.display.y + 1, z: RG.display.z });
export function buildSill(): Surface {
  const b = SILL_BOX;
  const s = surfaceFor([b]);
  s.box(b[0], b[1], b[2], b[3], b[4], b[5], (f) => {
    darkPaint(f, 0.42, 1610);
    if (f.tag === FACE.TOP) {
      const slot = (((f.x - b[0]) % 16) + 16) % 16;
      if (slot > 4 && slot < 12 && f.y > b[1] + 1 && f.y < b[4] - 1) f.alb = 0.22;
      if (slot > 7 && slot < 9 && f.y > b[4] - 1.2) {
        f.mat = M.PAPER;
        f.alb = 0.8;
      }
    } else if (f.tag === FACE.LEFT) {
      if (f.v > f.h - 3) f.alb = 0.56;
      const slot = Math.floor((f.x - b[0]) / 16);
      // Number plates of 10 × 8 with the digit in the middle: on the old 6 × 6 the 3 × 5 digit filled the plate
      // and read as a blob, and the test speaks of „Nummer 2 und Nummer 5“.
      if (f.v > 5 && f.v < 13 && ((f.x - b[0]) % 16) > 3 && ((f.x - b[0]) % 16) < 13) {
        f.mat = M.PAPER;
        f.alb = 0.8;
        if (stencil(f, String(slot + 1), slot * 16 + 6.5, 11.5)) {
          f.mat = M.STEEL_DARK;
          f.alb = 0.1;
        }
      }
    }
    bevel(f, 0.2);
    return true;
  });
  return s;
}

/** Signal flap with the brass flag; the counterpart of the hall's round window. */
export const FLAP_BOX: Box3 = [208, 46, 0, 236, 58, 40];
export function buildFlap(up: boolean): Surface {
  const s = surfaceFor([FLAP_BOX]);
  s.box(210, 48, 0, 234, 58, 16, (f) => {
    darkPaint(f, 0.36, 1620);
    // The word is 31 wide and the face 24: two lines on a plate that has a margin around them (one line showed
    // BESU, on a plate no higher than its letters).
    if (f.tag === FACE.LEFT && f.v > 1.5 && f.v < 14.5 && f.u > 1.5 && f.u < 22.5) {
      steel(f, 0.74, 1621);
      if (stencil(f, 'BESU-', 2.5, 13) || stencil(f, 'CHER', 2.5, 7)) {
        f.mat = M.STEEL_DARK;
        f.alb = 0.1;
      }
    }
    bevel(f, 0.25);
    return true;
  });
  // Copper ring of the round window, seen edge-on behind the flap.
  s.cylV(RG.round.x, 57, 1.4, 16, 16 + 2 * RG.round.r, (f) => ((f.mat = M.COPPER), (f.alb = 0.55), true));
  // Pivot + arm + flag.
  const px = 228;
  s.box(px - 1, 51, 15, px + 1, 53, 17, (f) => (steel(f, 0.7, 1622), true));
  const ang = up ? Math.PI * 0.5 : Math.PI * 0.94;
  for (let t = 0; t < 14; t += 0.5) s.point(px + Math.cos(ang) * t, 52, 16 + Math.sin(ang) * t, M.COPPER, 0.65);
  const fx = px + Math.cos(ang) * 14;
  const fz = 16 + Math.sin(ang) * 14;
  s.quad({ x: fx - 0.5, y: 52, z: fz - 3.5 }, { x: -8, y: 0, z: 0 }, { x: 0, y: 0, z: 7 }, (f) => {
    f.mat = M.COPPER;
    f.alb = 0.88;
    if (f.u < 0.8 || f.v < 0.8) f.alb = 0.5;
    return true;
  }, FACE.LEFT);
  return s;
}

/** The desk from the Rangierboden, docked (H end east). */
export const RG_DESK_C = { x: (RG.desk.x0 + RG.desk.x1) / 2, y: (RG.desk.y0 + RG.desk.y1) / 2 };
export const RG_DESK_BOX: Box3 = (() => {
  const b = deskLocalBox('E');
  return [b[0] + RG_DESK_C.x, b[1] + RG_DESK_C.y, 0, b[3] + RG_DESK_C.x, b[4] + RG_DESK_C.y, b[5]];
})();
export function buildRegieDesk(photo = false, plate = false): Surface {
  return buildDesk('E', 0, RG_DESK_C, photo ? 'photo' : 'empty', plate);
}

/** Document camera with three stands: the hint goes on one, decoys on the others. */
export const DOCCAM_BOX: Box3 = [168, 16, 0, 196, 34, 34];
export const DOCCAM_STANDS = [
  { x: 174, y: 22 },
  { x: 182, y: 28 },
  { x: 190, y: 22 },
];
export function buildDocCam(): Surface {
  const b = DOCCAM_BOX;
  const s = surfaceFor([b]);
  // Little table.
  s.box(b[0], b[1], 12, b[3], b[4], 14, (f) => (steel(f, 0.6, 1630), bevel(f, 0.25), true));
  for (const [x, y] of [[b[0] + 1, b[1] + 1], [b[3] - 3, b[1] + 1], [b[0] + 1, b[4] - 3], [b[3] - 3, b[4] - 3]]) {
    s.box(x, y, 0, x + 2, y + 2, 12, (f) => (steel(f, 0.45, 1631), true));
  }
  // Three round stands.
  DOCCAM_STANDS.forEach((p, i) => {
    s.cylV(p.x, p.y, 3, 14, 15.2, (f) => {
      f.mat = M.COLD;
      f.alb = f.tag === TAG.CYL_TOP ? 0.82 : 0.55;
      if (f.tag === TAG.CYL_TOP && Math.hypot(f.u, f.v) < 0.9) {
        f.mat = i === 1 ? M.GREEN_FLAT : M.STEEL_DARK;
        f.alb = 0.6;
      }
      return true;
    });
  });
  // Arm and camera head over the middle stand.
  for (let t = 0; t <= 1; t += 0.03) s.point(194, 32, 14 + t * 18, M.STEEL, 0.6);
  for (let t = 0; t <= 1; t += 0.03) s.point(194 - t * 12, 32 - t * 4, 32, M.STEEL, 0.6);
  s.box(179, 25, 28, 185, 31, 32, (f) => {
    darkPaint(f, 0.3, 1632);
    if (f.tag === FACE.TOP && Math.hypot(f.x - 184, f.y - 30) < 0.8) {
      f.mat = M.RED_FLAT;
      f.alb = 0.85;
    }
    bevel(f, 0.3);
    return true;
  });
  return s;
}

/** The visitor button down in the hall, in Regie coordinates. */
const HB = MH.button;
export const PIT_BUTTON_BOX: Box3 = [HB[0] - RG.dx, HB[1] + RG.dy, D, HB[3] - RG.dx, HB[4] + RG.dy, D + HB[5]];
export function buildPitButton(pressed: boolean): Surface {
  const [x0, y0, z0, x1, y1, z1] = PIT_BUTTON_BOX;
  const s = surfaceFor([PIT_BUTTON_BOX, buttonSignBox(PIT_BUTTON_BOX)]);
  s.box(x0 + 1, y0 + 1, z0, x1 - 1, y1 - 1, z1 - 6, (f) => (darkPaint(f, 0.44, 871), bevel(f, 0.2), true));
  // The sign HILFE on the pedestal's front, as in the hall.
  buttonSign(s, PIT_BUTTON_BOX);
  s.box(x0, y0, z1 - 6, x1, y1, z1 - 2, (f) => (steel(f, 0.62, 873), bevel(f, 0.25), true));
  s.cylV((x0 + x1) / 2, (y0 + y1) / 2, 4.5, z1 - 2, pressed ? z1 - 1.2 : z1, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = f.tag === TAG.CYL_TOP ? 0.8 : 0.5;
    return true;
  });
  return s;
}

/** The two hall viewers (the tall one and the low one) seen from above. */
export function buildPitViewers(): Surface {
  const boxes = [MH.viewerHigh, MH.viewerLow].map((v) => [v[0] - RG.dx, v[1] + RG.dy, D, v[3] - RG.dx, v[4] + RG.dy, D + v[5]] as Box3);
  const s = surfaceFor(boxes);
  for (const b of boxes) {
    const cx = (b[0] + b[3]) / 2;
    const cy = (b[1] + b[4]) / 2;
    s.cylV(cx, cy, 1.2, b[2], b[5] - 6, (f) => (steel(f, 0.5, 1640), true));
    s.box(cx - 4, cy - 2.5, b[5] - 6, cx + 4, cy + 2.5, b[5], (f) => (darkPaint(f, 0.4, 1641), bevel(f, 0.3), true));
  }
  return s;
}
export const PIT_VIEWERS_BOX: Box3 = [MH.viewerHigh[0] - RG.dx, MH.viewerHigh[1] + RG.dy, D, MH.viewerLow[3] - RG.dx, MH.viewerLow[4] + RG.dy, D + MH.viewerHigh[5]];

export const RGK = {
  bg: 'rg.bg',
  sill: 'rg.sill',
  flap: (up: boolean) => `rg.flap.${up ? 'up' : 'down'}`,
  desk: (photo: boolean, plate = false) => `rg.desk${photo ? '.photo' : ''}${plate ? '.plate' : ''}`,
  doccam: 'rg.doccam',
  button: (p: boolean) => `rg.button.${p ? 'down' : 'up'}`,
  viewers: 'rg.viewers',
} as const;

export function regieJobs(): BakeJob[] {
  return [
    { key: RGK.bg, build: buildRegieBg },
    { key: RGK.sill, build: buildSill },
    { key: RGK.flap(false), build: () => buildFlap(false) },
    { key: RGK.flap(true), build: () => buildFlap(true) },
    { key: RGK.desk(false), build: () => buildRegieDesk(false) },
    { key: RGK.desk(true), build: () => buildRegieDesk(true) },
    { key: RGK.desk(false, true), build: () => buildRegieDesk(false, true) },
    { key: RGK.desk(true, true), build: () => buildRegieDesk(true, true) },
    { key: RGK.doccam, build: buildDocCam },
    { key: RGK.button(false), build: () => buildPitButton(false) },
    { key: RGK.button(true), build: () => buildPitButton(true) },
    { key: RGK.viewers, build: buildPitViewers },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: RG_LIGHTING,
  items: () => [
    { key: RGK.bg, build: buildRegieBg, bg: true },
    { key: RGK.sill, build: buildSill, box: B(SILL_BOX) },
    { key: 'flap', build: () => buildFlap(true), box: B(FLAP_BOX) },
    { key: RGK.desk(true), build: () => buildRegieDesk(true), box: B(RG_DESK_BOX) },
    { key: RGK.doccam, build: buildDocCam, box: B(DOCCAM_BOX) },
    { key: 'button', build: () => buildPitButton(false), box: B(PIT_BUTTON_BOX) },
    { key: RGK.viewers, build: buildPitViewers, box: B(PIT_VIEWERS_BOX) },
  ],
};

export type { Frag };
