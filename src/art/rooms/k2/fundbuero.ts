/**
 * Art for chapter 2, place 3 – FUNDBÜRO (Ebene 1). A counter with a bell, a number
 * machine that takes its job seriously, a wall of twelve lockers, a clock with thirteen
 * hours and a shelf on which GUN1-BANDE has handed itself in.
 */

import { FB, type Box3 } from '../../../content/rooms/k2.layout';
import { fbm, hash2 } from '../../../core/rng';
import { bevel, darkPaint, seam, steel } from '../../shaders';
import { buildShell, cardboard, factoryCube, lamp, lighting, planks, sign, spot, surfaceFor, table, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { FACE, TAG, type Shader, type Surface } from '../../surface';
import { liftFrame, liftOpenings } from '../../umlauf';

const { L, W, H } = FB;

export const FB_LIGHTING: Record<string, LightingState> = {
  open: lighting('open', 0.5, [
    spot(52, 130, 96, [0, 0, -1], 140, 1.9, 'amber', 0.82, 0.42),
    spot(144, 52, 108, [0, -0.5, -1], 150, 2.0, 'neutral', 0.76, 0.34),
    spot(238, 60, 108, [0, -0.5, -1], 150, 2.0, 'neutral', 0.76, 0.34),
    lamp(46, 34, 72, 110, 1.2, 'neutral'),
    lamp(20, 128, 92, 110, 1.1, 'neutral'),
    lamp(166, 130, 84, 170, 1.5, 'neutral'),
    lamp(262, 150, 60, 90, 0.8, 'amber'),
    lamp(90, 176, 70, 110, 0.7, 'neutral'),
    lamp(200, 340, 130, 440, 0.42, 'cold', { wrap: 0.85 }),
  ]),
};

const floorShader: Shader = (f) => {
  // Linoleum in two greens that never matched, waxed for decades.
  const t = 16;
  const i = Math.floor(f.x / t);
  const j = Math.floor(f.y / t);
  const u = f.x - i * t;
  const v = f.y - j * t;
  f.mat = M.STEEL_DARK;
  f.alb = 0.48 + ((i + j) % 2 ? 0.14 : 0) + (fbm(f.x * 0.06, f.y * 0.06, 2301, 3) - 0.5) * 0.12;
  if (u < 0.7 || v < 0.7) f.alb -= 0.16;
  // One tile was replaced. With the wrong one.
  if (i === 11 && j === 6) {
    f.mat = M.WOOD;
    f.alb = 0.5;
  }
  // Queue line in front of the counter: "BITTE HIER WARTEN".
  if (Math.abs(f.x - 84) < 1.2 && f.y > 98 && f.y < 164) {
    f.mat = M.HAZARD;
    f.alb = fbm(f.x, f.y * 0.2, 2302, 2) > 0.7 ? 0.3 : 0.85;
    return true;
  }
  // Worn runner along the way from the lift.
  if (Math.abs(f.y - 34) < 11 && f.x > 12 && f.x < 272) {
    f.mat = M.RED_PAINT;
    f.alb = 0.34 + (Math.abs(f.y - 34) > 9 ? 0.2 : 0) + (fbm(f.x * 0.08, f.y * 0.1, 2303, 3) - 0.5) * 0.2;
    if (Math.abs(f.y - 34) > 8 && Math.abs(f.y - 34) < 9) f.alb = 0.18;
  }
  return true;
};

const LK = FB.lockers;
const CW = (LK.x1 - LK.x0) / LK.cols;
const RH = (LK.z1 - LK.z0) / LK.rows;

const wallpaper = (f: Parameters<Shader>[0], seed: number, dado: number): void => {
  // Panelled dado in wood, above it enamel cream that has yellowed.
  if (f.v < dado) {
    planks(f, seed, 200, 0.36);
    f.alb = 0.36 + (fbm(f.u * 0.4, f.v * 0.06, seed, 2) - 0.5) * 0.12;
    if (seam(f.u, 11, 0.9)) f.alb = 0.16;
    if (f.v > dado - 2.4) f.alb = 0.6;
    if (f.v < 3) f.alb = 0.2;
    return;
  }
  f.mat = M.STEEL;
  f.alb = 0.58 + (fbm(f.u * 0.05, f.v * 0.05, seed + 1, 3) - 0.5) * 0.14;
  if (seam(f.u, 36, 0.8)) f.alb -= 0.14;
  if (f.v > H - 8) f.alb -= 0.16;
  if (Math.abs(f.v - (H - 8)) < 0.7) f.alb = 0.8;
};

const backShader: Shader = (f) => {
  if (liftFrame(f, 'EBENE 1')) return true;
  const x = f.x;
  const z = f.z;
  // Locker wall: twelve doors with number plates.
  if (x > LK.x0 - 3 && x < LK.x1 + 3 && z < LK.z1 + 3) {
    const c = Math.floor((x - LK.x0) / CW);
    const r = Math.floor((z - LK.z0) / RH);
    darkPaint(f, 0.34, 2310);
    if (c >= 0 && c < LK.cols && r >= 0 && r < LK.rows && z > LK.z0) {
      const u = x - LK.x0 - c * CW;
      const v = z - LK.z0 - r * RH;
      if (u > 1 && u < CW - 1 && v > 1 && v < RH - 1) {
        f.mat = M.GREEN_PAINT;
        f.alb = 0.4 + (hash2(c, r, 2311) - 0.5) * 0.06 + (fbm(x * 0.2, z * 0.2, 2312, 2) - 0.5) * 0.08;
        if (u < 2 || v > RH - 2) f.alb = 0.62;
        if (u > CW - 2 || v < 2) f.alb = 0.2;
        // Vents, number plate, key hole.
        if (v > 14 && v < 18 && u > 5 && u < CW - 5 && Math.floor(v) % 2 === 0) f.alb = 0.12;
        const n = String((LK.rows - 1 - r) * LK.cols + c + 1);
        if (v > 6 && v < 13 && u > 3 && u < 13) {
          f.mat = M.PAPER;
          f.alb = 0.86;
          if (sign(f, n, LK.x0 + c * CW + (n.length > 1 ? 5 : 7), LK.z0 + r * RH + 12, 0.15, M.STEEL_DARK)) return true;
        }
        if (Math.hypot(u - (CW - 4), v - 9.5) < 1.5) {
          f.mat = M.COPPER;
          f.alb = 0.8;
          if (Math.abs(u - (CW - 4)) < 0.5) f.alb = 0.1;
        }
      }
    }
    return true;
  }
  if (sign(f, 'SCHLIESSFÄCHER', 116, 86, 0.2, M.STEEL_DARK)) return true;
  if (sign(f, 'NACH TRAURIGKEIT', 208, 98, 0.2, M.STEEL_DARK)) return true;
  if (sign(f, 'SORTIERT', 224, 91, 0.2, M.STEEL_DARK)) return true;
  wallpaper(f, 2320, 26);
  return true;
};

const leftShader: Shader = (f) => {
  const y = f.y;
  const z = f.z;
  // The clock: thirteen marks.
  const ck = FB.clock;
  const d = Math.hypot(y - ck.y, z - ck.z);
  if (d < ck.r + 1.6) {
    if (d > ck.r) {
      steel(f, 0.3, 2330);
      return true;
    }
    f.mat = M.PAPER;
    f.alb = 0.92;
    const u = ck.y - y;
    const v = z - ck.z;
    const a = Math.atan2(u, v);
    const k = (a / (Math.PI * 2)) * 13;
    if (d > ck.r - 3 && Math.abs(k - Math.round(k)) < 0.11) {
      f.mat = M.STEEL_DARK;
      f.alb = 0.1;
    }
    // Hands: ten past one, or thirteen to.
    if ((Math.abs(u - v * 0.5) < 0.8 && u > 0 && d < 5) || (Math.abs(u + v * 0.15) < 0.6 && v > 0 && d < 8.4) || d < 1.2) {
      f.mat = M.STEEL_DARK;
      f.alb = 0.05;
    }
    return true;
  }
  // The sign above the counter, painted by somebody in a hurry.
  const s = FB.sign;
  if (y > s.y0 && y < s.y1 && z > s.z0 && z < s.z1) {
    f.mat = M.RED_PAINT;
    f.alb = 0.46;
    if (y < s.y0 + 1 || y > s.y1 - 1 || z < s.z0 + 1 || z > s.z1 - 1) {
      f.mat = M.COPPER;
      f.alb = 0.8;
      return true;
    }
    if (sign(f, 'FUNDBÜOR', W - s.y1 + 18, s.z1 - 4, 1)) return true;
    return true;
  }
  // "Now serving".
  const p = FB.display;
  if (y > p.y0 && y < p.y1 && z > p.z0 && z < p.z1) {
    f.mat = M.STEEL_DARK;
    f.alb = 0.05;
    const e = Math.min(y - p.y0, p.y1 - y, z - p.z0, p.z1 - z);
    if (e < 1.2) {
      steel(f, 0.6, 2331);
      return true;
    }
    if (sign(f, 'JETZT DRAN', W - p.y1 + 1, p.z1 - 3, 1, M.AMBER_FLAT)) return true;
    return true;
  }
  wallpaper(f, 2340, 26);
  return true;
};

export function buildFundBg(): Surface {
  return buildShell({ L, W, H, floor: floorShader, back: backShader, left: leftShader, openings: liftOpenings() });
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export const LOCKERS_BOX: Box3 = [LK.x0, 0, LK.z0, LK.x1, 10, LK.z1];
/** All twelve lockers standing open, and all of them empty. */
export function buildOpenLockers(): Surface {
  const s = surfaceFor([LOCKERS_BOX]);
  for (let r = 0; r < LK.rows; r++)
    for (let c = 0; c < LK.cols; c++) {
      const x = LK.x0 + c * CW;
      const z = LK.z0 + r * RH;
      s.quad({ x: x + 2, y: 0.4, z: z + 2 }, { x: CW - 4, y: 0, z: 0 }, { x: 0, y: 0, z: RH - 4 }, (f) => {
        f.mat = M.STEEL_DARK;
        f.alb = f.v < 3 ? 0.5 : f.u < 3 ? 0.06 : 0.16 + (f.v / RH) * 0.1;
        return true;
      }, FACE.LEFT);
      // The door leaf, swung open towards the room; no two of them equally far.
      const d = 7 + hash2(c, r, 2315) * 3;
      s.box(x + 1, 0, z + 1, x + 2.4, d, z + RH - 1, (f) => {
        f.mat = M.GREEN_PAINT;
        f.alb = f.tag === FACE.RIGHT ? 0.34 : f.tag === FACE.TOP ? 0.7 : 0.56;
        return true;
      });
    }
  return s;
}

export const DISPLAY_BOX: Box3 = [0, FB.display.y0, FB.display.z0, 1, FB.display.y1, FB.display.z1];
/** What the number board under "JETZT DRAN" says. */
export function buildDisplay(text: string): Surface {
  const p = FB.display;
  const s = surfaceFor([DISPLAY_BOX]);
  const w = p.y1 - p.y0;
  s.quad({ x: 0.4, y: p.y1, z: p.z0 }, { x: 0, y: -w, z: 0 }, { x: 0, y: 0, z: 9 }, (f) => {
    if (!sign(f, text, Math.round((w - text.length * 4) / 2), 7.5, 1, M.AMBER_FLAT)) return false;
    f.emi = C.AMBER;
    return true;
  }, FACE.RIGHT);
  return s;
}

export const SHELF_BOX: Box3 = FB.shelf;
/** Things people lost. The happier ones are further up. GUN1-BANDE sits on the middle board. */
/** With the three folded hats on the top board, or with the card that says they have been collected. */
export function buildLostShelf(hats = true): Surface {
  const b = FB.shelf;
  const s = surfaceFor([[b[0], 0, 0, b[3], b[4], b[5] + 20]]);
  const boards = [3, 27, 51, 74];
  s.box(b[0], 0, 0, b[3], 1, b[5], (f) => (planks(f, 2350, 12, 0.24), true));
  for (const x of [b[0], b[3] - 2]) s.box(x, 0, 0, x + 2, b[4], b[5], (f) => (planks(f, 2351, 30, 0.5), bevel(f, 0.2), true));
  for (const z of boards) s.box(b[0] + 2, 0, z, b[3] - 2, b[4], z + 2, (f) => (planks(f, 2352, 30, 0.52), bevel(f, 0.25), true));
  const flat = (m: number, a: number): Shader => (f) => ((f.mat = m), (f.alb = a + (f.tag === FACE.TOP ? 0.18 : f.tag === FACE.RIGHT ? -0.08 : 0)), bevel(f, 0.12), true);
  // Bottom board: a bowling ball, one boot, a suitcase that is too heavy for its size.
  s.cylV(208, 7, 5, 5, 14, (f) => ((f.mat = M.RED_PAINT), (f.alb = f.tag === TAG.CYL_SIDE ? 0.34 : 0.5), true));
  s.box(220, 3, 5, 228, 11, 8, flat(M.CLOTH, 0.44));
  s.box(220, 3, 8, 224, 11, 17, flat(M.CLOTH, 0.44));
  s.box(236, 2, 5, 262, 12, 19, (f) => {
    f.mat = M.WOOD;
    f.alb = 0.46;
    if (f.tag === FACE.LEFT && (Math.abs(f.u - 6) < 1 || Math.abs(f.u - 20) < 1)) f.alb = 0.72;
    if (f.tag === FACE.LEFT && f.v > 10 && Math.abs(f.u - 13) < 3) f.alb = 0.15;
    bevel(f, 0.25);
    return true;
  });
  // Middle board: place for two heads on the right, a diving helmet on the left.
  s.cylV(208, 7, 5.4, 29, 38, (f) => {
    f.mat = M.COPPER;
    f.alb = f.tag === TAG.CYL_SIDE ? 0.55 : 0.8;
    if (f.tag === TAG.CYL_SIDE && f.v > 3 && f.v < 7 && f.u % 11 < 5) {
      f.mat = M.STEEL_DARK;
      f.alb = 0.05;
    }
    return true;
  });
  s.cylV(208, 7, 3.6, 38, 41, flat(M.COPPER, 0.6));
  // Top board: three hats, flat as plates, a trophy for second place, a small globe.
  if (hats)
    for (const [x, m, a] of [[206, M.AMBER_FLAT, 0.72], [220, M.GREEN_FLAT, 0.8], [234, M.RED_FLAT, 0.55]] as const) {
      s.cylV(x, 7, 6, 53, 54.2, flat(M.STEEL_DARK, 0.34));
      s.cylV(x, 7, 4.2, 54.2, 55.2, flat(m, a));
      s.cylV(x, 7, 4, 55.2, 56.4, flat(M.STEEL_DARK, 0.42));
    }
  else
    s.box(214, 6, 53, 226, 8, 60, (f) => {
      f.mat = M.PAPER;
      f.alb = f.tag === FACE.LEFT && f.v > 1.4 && f.v < 5.6 && Math.floor(f.v) % 2 === 0 && f.u > 1.5 && f.u < 10.5 ? 0.42 : 0.9;
      return true;
    });
  s.cylV(252, 7, 2.2, 53, 56, flat(M.COPPER, 0.6));
  s.cylV(252, 7, 4, 56, 62, flat(M.COPPER, 0.7));
  s.cylV(268, 7, 4.4, 55, 63, (f) => ((f.mat = M.GREEN_PAINT), (f.alb = 0.4 + (fbm(f.u * 0.3, f.v * 0.3, 2353, 2) > 0.52 ? 0.3 : 0)), true));
  return s;
}

export const COUNTER_BOX: Box3 = FB.counter;
export function buildCounter(): Surface {
  const b = FB.counter;
  const s = surfaceFor([[b[0] - 2, b[1] - 2, 0, b[3] + 2, b[4] + 2, 40]]);
  s.box(b[0], b[1], 0, b[3], b[4], b[5] - 3, (f) => {
    planks(f, 2360, 200, 0.42);
    f.alb = 0.4 + (fbm(f.u * 0.4, f.v * 0.06, 2360, 2) - 0.5) * 0.12;
    if (f.tag !== FACE.TOP) {
      const w = f.tag === FACE.RIGHT ? 17 : 16;
      const u = f.u % w;
      if ((u > 2 && u < w - 2 && f.v > 3 && f.v < 16) && (u < 3 || u > w - 3 || f.v < 4 || f.v > 15)) f.alb = 0.2;
      if (f.v < 2) f.alb = 0.16;
    }
    return true;
  });
  s.box(b[0] - 2, b[1] - 2, b[5] - 3, b[3] + 2, b[4] + 2, b[5], (f) => {
    planks(f, 2361, 8, 0.6);
    if (f.tag === FACE.TOP) {
      // Ink pad, a pile of forms, the ring a cup left in 1987.
      if (f.u > 4 && f.u < 13 && f.v > 38 && f.v < 50) {
        f.mat = M.PAPER;
        f.alb = 0.9;
        if (f.u > 6 && f.u < 12 && Math.floor(f.v) % 2 === 0) f.alb = 0.5;
      } else if (f.u > 5 && f.u < 11 && f.v > 54 && f.v < 60) {
        f.mat = M.RED_FLAT;
        f.alb = 0.45;
      } else if (Math.abs(Math.hypot(f.u - 9, f.v - 27) - 3) < 0.5) f.alb = 0.4;
    }
    bevel(f, 0.25);
    return true;
  });
  // The bell.
  const bl = FB.bell;
  s.cylV(bl.x, bl.y, 3.4, b[5], b[5] + 1, (f) => (darkPaint(f, 0.3, 2362), true));
  s.cylV(bl.x, bl.y, 2.8, b[5] + 1, b[5] + 3.6, (f) => ((f.mat = M.COPPER), (f.alb = 0.8), true));
  s.cylV(bl.x, bl.y, 0.9, b[5] + 3.6, b[5] + 5, (f) => ((f.mat = M.STEEL_FLAT), (f.alb = 1), true));
  return s;
}

export const MACHINE_BOX: Box3 = FB.machine;
export function buildMachine(): Surface {
  const b = FB.machine;
  const s = surfaceFor([[b[0] - 1, b[1] - 1, 0, b[3] + 1, b[4] + 1, b[5] + 2]]);
  s.box(b[0] + 4, b[1] + 4, 0, b[3] - 4, b[4] - 4, 16, (f) => (steel(f, 0.5, 2370), true));
  s.box(b[0] + 1, b[1] + 1, 0, b[3] - 1, b[4] - 1, 2, (f) => (darkPaint(f, 0.4, 2371), bevel(f, 0.3), true));
  s.box(b[0], b[1], 14, b[3], b[4], b[5], (f) => {
    f.mat = M.RED_PAINT;
    f.alb = f.tag === FACE.TOP ? 0.7 : 0.5;
    if (f.tag === FACE.RIGHT || f.tag === FACE.LEFT) {
      if (f.v > 3 && f.v < 6 && f.u > 3 && f.u < 9) {
        f.mat = M.PAPER;
        f.alb = 1;
      } else if (f.v > 8 && f.v < 14 && f.u > 1 && f.u < 11 && sign(f, 'NR', 2.4, 13.5, 1)) return true;
    }
    bevel(f, 0.2);
    return true;
  });
  return s;
}

export const CHAIRS_BOX: Box3 = FB.chairs;
/** Four seats on one beam, moulded for nobody in particular. */
export function buildChairs(): Surface {
  const b = FB.chairs;
  const s = surfaceFor([[b[0], b[1], 0, b[3], b[4], 26]]);
  for (const x of [b[0] + 6, b[3] - 8]) s.box(x, b[1] + 6, 0, x + 2, b[1] + 8, 8, (f) => (steel(f, 0.5, 2380), true));
  s.box(b[0] + 2, b[1] + 6, 7, b[3] - 2, b[1] + 8, 9, (f) => (steel(f, 0.6, 2381), true));
  for (let i = 0; i < 4; i++) {
    const x = b[0] + 1 + i * 19;
    const c: Shader = (f) => {
      f.mat = i === 2 ? M.COPPER : M.GREEN_PAINT;
      f.alb = (i === 2 ? 0.34 : 0.32) + (f.tag === FACE.TOP ? 0.06 : 0);
      if (f.tag === FACE.LEFT && f.h > 6 && f.v > 7 && f.v < 9 && f.u > 6 && f.u < 11) f.alb = 0.1;
      bevel(f, 0.22);
      return true;
    };
    s.box(x, b[1] + 1, 11, x + 17, b[1] + 3, 25, c);
    s.box(x, b[1] + 2, 9, x + 17, b[4], 11.4, c);
  }
  return s;
}

export const BACK_BOX: Box3 = FB.back;
/** Drawers behind the counter: SEHR TRAURIG, TRAURIG, GEHT SO, WIEDER GUT. */
export function buildDrawers(): Surface {
  const b = FB.back;
  const s = surfaceFor([[b[0], b[1], 0, b[3], b[4], 70]]);
  s.box(b[0], b[1], 0, b[3], b[4], b[5], (f) => {
    planks(f, 2390, 100, 0.46);
    if (f.tag === FACE.RIGHT) {
      const c = Math.floor(f.u / 13);
      const r = Math.floor((f.v - 1) / 13.5);
      const u = f.u - c * 13;
      const v = f.v - 1 - r * 13.5;
      f.alb = 0.44 + (hash2(c, r, 2391) - 0.5) * 0.1;
      if (u < 1 || v < 1) f.alb = 0.14;
      else if (u < 2 || v > 12.5) f.alb = 0.62;
      if (v > 7 && v < 11 && u > 3 && u < 10) {
        f.mat = M.PAPER;
        f.alb = Math.floor(u) % 2 && v > 8 && v < 10 ? 0.4 : 0.85;
      }
      if (v > 3 && v < 5 && u > 5 && u < 8) {
        f.mat = M.COPPER;
        f.alb = 0.85;
      }
    }
    bevel(f, 0.2);
    return true;
  });
  // On top: a radio, a single rubber duck, a box of single gloves.
  s.box(2, 150, 56, 10, 164, 64, (f) => {
    f.mat = M.WOOD;
    f.alb = 0.5;
    if (f.tag === FACE.RIGHT) {
      if (f.u > 1 && f.u < 8 && Math.floor(f.v) % 2 === 0 && f.v > 1 && f.v < 7) f.alb = 0.15;
      if (Math.hypot(f.u - 11, f.v - 4) < 1.6) {
        f.mat = M.COPPER;
        f.alb = 0.9;
      }
    }
    bevel(f, 0.25);
    return true;
  });
  cardboard(s, [2, 122, 56, 11, 138, 63], 2392);
  s.cylV(6, 110, 3, 56, 59, (f) => ((f.mat = M.HAZARD), (f.alb = 0.85), true));
  s.cylV(6.5, 111, 1.8, 59, 62.4, (f) => ((f.mat = M.HAZARD), (f.alb = 0.95), true));
  return s;
}

export const UMBRELLA_BOX: Box3 = FB.umbrellas;
/** Fourteen umbrellas. It never rains in here. */
export function buildUmbrellas(): Surface {
  const b = FB.umbrellas;
  const s = surfaceFor([[b[0] - 3, b[1] - 3, 0, b[3] + 3, b[4] + 3, 36]]);
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4;
    const r = 1.5 + (i % 4) * 1.4;
    const x = 238 + Math.cos(a) * r;
    const y = 100 + Math.sin(a) * r;
    const h = 22 + hash2(i, 1, 2400) * 9;
    const m = [M.STEEL_DARK, M.RED_PAINT, M.GREEN_PAINT, M.CLOTH, M.STEEL_DARK][i % 5];
    s.cylV(x, y, 1.5, 6, h - 5, (f) => ((f.mat = m), (f.alb = 0.4 + (Math.floor(f.u) % 2) * 0.12), true));
    s.box(x - 0.6, y - 0.6, h - 5, x + 0.6, y + 0.6, h, (f) => ((f.mat = M.WOOD), (f.alb = 0.8), true));
    if (i % 3) s.box(x - 0.6, y - 0.6, h, x + 2.6, y + 0.6, h + 1.2, (f) => ((f.mat = M.WOOD), (f.alb = 0.8), true));
  }
  s.cylV(238, 100, 7.4, 0, 16, (f) => {
    if (f.tag !== TAG.CYL_SIDE) return false;
    f.mat = M.COPPER;
    f.alb = 0.5 + (f.v > 14.5 || f.v < 1 ? 0.3 : 0) - (seam(f.u, 5, 0.8) ? 0.14 : 0);
    return true;
  });
  return s;
}

export const HEAP_BOX: Box3 = FB.heap;
export function buildHeap(): Surface {
  const s = surfaceFor([[244, 128, 0, 282, 168, 34]]);
  cardboard(s, [246, 130, 0, 268, 148, 14], 2410);
  cardboard(s, [250, 150, 0, 278, 166, 11], 2411);
  factoryCube(s, [250, 132, 14, 263, 145, 27], { top: 'none', left: 'heart', right: 'none' }, 2412, '01');
  s.cylV(272, 138, 5, 0, 12, (f) => ((f.mat = M.HAZARD), (f.alb = 0.55 + (f.tag === TAG.CYL_SIDE && Math.abs(f.v - 6) < 1.4 ? 0.3 : 0)), true));
  table(s, [252, 152, 11, 264, 162, 18], (f) => ((f.mat = M.WOOD), (f.alb = 0.6), true));
  return s;
}

export const FBK = {
  bg: 'fb.bg',
  shelf: 'fb.shelf',
  shelfLeer: 'fb.shelf.leer',
  counter: 'fb.counter',
  machine: 'fb.machine',
  chairs: 'fb.chairs',
  drawers: 'fb.drawers',
  umbrellas: 'fb.umbrellas',
  heap: 'fb.heap',
  lockers: 'fb.lockers',
  nr47: 'fb.nr47',
  nr48: 'fb.nr48',
  alle: 'fb.alle',
} as const;

export function fundJobs(): BakeJob[] {
  return [
    { key: FBK.bg, build: buildFundBg },
    { key: FBK.shelf, build: () => buildLostShelf() },
    { key: FBK.shelfLeer, build: () => buildLostShelf(false) },
    { key: FBK.counter, build: buildCounter },
    { key: FBK.machine, build: buildMachine },
    { key: FBK.chairs, build: buildChairs },
    { key: FBK.drawers, build: buildDrawers },
    { key: FBK.umbrellas, build: buildUmbrellas },
    { key: FBK.heap, build: buildHeap },
    { key: FBK.lockers, build: buildOpenLockers },
    { key: FBK.nr47, build: () => buildDisplay('NR 47') },
    { key: FBK.nr48, build: () => buildDisplay('NR 48') },
    { key: FBK.alle, build: () => buildDisplay('ALLE') },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: FB_LIGHTING,
  lift: true,
  liftT: 2,
  items: (light?: string) => [
    { key: FBK.bg, build: buildFundBg, bg: true },
    ...(light === 'zu' ? [] : [{ key: FBK.lockers, build: buildOpenLockers, box: B(LOCKERS_BOX) }]),
    { key: FBK.nr47, build: () => buildDisplay('NR 47'), box: B(DISPLAY_BOX) },
    { key: FBK.shelf, build: () => buildLostShelf(light !== 'leer'), box: B(SHELF_BOX) },
    { key: FBK.counter, build: buildCounter, box: B(COUNTER_BOX) },
    { key: FBK.machine, build: buildMachine, box: B(MACHINE_BOX) },
    { key: FBK.chairs, build: buildChairs, box: B(CHAIRS_BOX) },
    { key: FBK.drawers, build: buildDrawers, box: B(BACK_BOX) },
    { key: FBK.umbrellas, build: buildUmbrellas, box: B(UMBRELLA_BOX) },
    { key: FBK.heap, build: buildHeap, box: B(HEAP_BOX) },
  ],
};
