/**
 * Art for chapter 2, place 1 – VERSCHLUSSWERKSTATT (Ebene −1). B-RADF1SH's workshop:
 * warm light over the bench, the RUHE plate with the two crossed keys, the Vierfach-Schloss
 * of Kapitel 4 in its parts, a wall of hinges sorted by squeak, and a lever nobody dares
 * to pull.
 */

import { WS, type Box3 } from '../../../content/rooms/k2.layout';
import { fbm, hash2 } from '../../../core/rng';
import { bevel, darkPaint, hazard, seam, steel } from '../../shaders';
import { buildShell, concrete, crate, lamp, lighting, panels, planks, sign, spot, surfaceFor, table, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';
import { liftFrame, liftOpenings } from '../../umlauf';

const { L, W, H } = WS;

export const WS_LIGHTING: Record<string, LightingState> = {
  work: lighting('work', 0.4, [
    spot(127, 40, 104, [0, -0.42, -1], 130, 2.6, 'neutral', 0.8, 0.42),
    spot(147, 104, 78, [0, 0, -1], 130, 1.7, 'amber', 0.8, 0.42),
    lamp(147, 108, 40, 100, 0.5, 'amber'),
    lamp(236, 44, 88, 130, 1.3, 'neutral'),
    lamp(46, 34, 72, 100, 1.1, 'neutral'),
    lamp(24, 74, 84, 110, 1.0, 'neutral'),
    lamp(26, 150, 70, 90, 0.8, 'neutral'),
    lamp(232, 96, 60, 90, 0.5, 'amber'),
    lamp(180, 330, 130, 420, 0.4, 'cold', { wrap: 0.85 }),
  ]),
};

const floorShader: Shader = (f) => {
  concrete(f, 2001, 46);
  f.alb += 0.02;
  // Worn path from the lift to the bench and to the plate.
  const path = Math.abs(f.y - 30) < 9 && f.x > 30 && f.x < 176;
  if (path) f.alb += 0.05 * (0.6 + fbm(f.x * 0.1, f.y * 0.1, 2002, 2));
  // Rubber mat in front of the bench.
  if (f.x > 108 && f.x < 186 && f.y > 124 && f.y < 142) {
    f.mat = M.RUBBER;
    f.alb = 0.3 + ((Math.floor(f.x) + Math.floor(f.y)) % 4 === 0 ? 0.12 : 0);
    if (f.x < 109.2 || f.x > 184.8 || f.y < 125.2 || f.y > 140.8) f.alb = 0.48;
    return true;
  }
  // Drain.
  if (f.x > 70 && f.x < 86 && f.y > 146 && f.y < 162) {
    steel(f, 0.5, 2003);
    if (f.x > 71 && f.x < 85 && f.y > 147 && f.y < 161 && Math.floor(f.x) % 3 === 0) f.alb = 0.06;
    return true;
  }
  // Pallet square around the big lock.
  const lx = Math.abs(f.x - WS.lock.x);
  const ly = Math.abs(f.y - WS.lock.y);
  const r = Math.max(lx, ly);
  if (r > 28 && r < 30 && fbm(f.x * 0.2, f.y * 0.2, 2004, 2) < 0.66) {
    f.mat = M.HAZARD;
    f.alb = 0.72;
    return true;
  }
  // Screws that rolled away. There are always some.
  const s = hash2(Math.floor(f.x / 2), Math.floor(f.y / 2), 2005);
  if (s > 0.9985 || (Math.hypot(f.x - 127, f.y - 30) < 26 && s > 0.988)) {
    f.mat = M.STEEL_FLAT;
    f.alb = 1;
  }
  return true;
};

/** Silhouettes on the tool board: painted outlines, most of them occupied. */
function toolBoard(f: Frag): boolean {
  const b = WS.tools;
  const u = f.x - b.x0;
  const v = f.z - b.z0;
  const w = b.x1 - b.x0;
  const h = b.z1 - b.z0;
  if (u < 0 || v < 0 || u > w || v > h) return false;
  f.mat = M.WOOD;
  f.alb = 0.42 + (fbm(u * 0.3, v * 0.05, 2010, 2) - 0.5) * 0.1;
  if (u < 1.4 || v < 1.4 || u > w - 1.4 || v > h - 1.4) {
    f.alb = 0.62;
    return true;
  }
  if (Math.floor(u) % 4 === 2 && Math.floor(v) % 4 === 2) f.alb = 0.2;
  // Three wrenches of exactly the same size.
  for (let i = 0; i < 3; i++) {
    const cu = 7 + i * 7;
    const du = Math.abs(u - cu);
    const jaw = v > 27 && v < 33 && du < 3 && !(v > 29.5 && du < 1.1);
    if ((du < 1.1 && v > 9 && v < 28) || jaw || Math.hypot(u - cu, v - 9) < 2.3) {
      f.mat = M.STEEL_FLAT;
      f.alb = u < cu ? 0.95 : 0.66;
      return true;
    }
  }
  // Prüfhaken: long rod, bent end. Its outline is painted red, because it is always in use.
  const du = u - 31;
  if ((Math.abs(du) < 0.9 && v > 8 && v < 30) || (Math.abs(Math.hypot(u - 33, v - 30) - 2) < 0.9 && v > 29.5)) {
    f.mat = M.RED_FLAT;
    f.alb = 0.55;
    return true;
  }
  // Hammer.
  if ((Math.abs(u - 37.5) < 0.9 && v > 8 && v < 27) || (v >= 27 && v < 31 && u > 34.6 && u < 40.6)) {
    f.mat = v >= 27 ? M.STEEL_FLAT : M.WOOD;
    f.alb = v >= 27 ? 0.7 : 0.85;
    return true;
  }
  return true;
}

/** Twelve hinges, sorted by squeak, low to high. */
function hingeBoard(f: Frag): boolean {
  const b = WS.hinges;
  const u = f.x - b.x0;
  const v = f.z - b.z0;
  const w = b.x1 - b.x0;
  const h = b.z1 - b.z0;
  if (u < 0 || v < 0 || u > w || v > h) return false;
  planks(f, 2020, 9, 0.5);
  if (u < 1.2 || v < 1.2 || u > w - 1.2 || v > h - 1.2) {
    f.alb = 0.3;
    return true;
  }
  if (sign(f, 'QUIETSCHT', b.x0 + 5, b.z1 - 2, 0.9)) return true;
  const c = Math.floor((u - 2) / 10.5);
  const r = Math.floor((v - 2) / 12);
  if (c < 0 || c > 3 || r < 0 || r > 2) return true;
  const cu = 2 + c * 10.5 + 5.2;
  const cv = 2 + r * 12 + 6;
  // From big (low) at the lower left to small (high) at the upper right.
  const s = 4.4 - (r * 4 + c) * 0.19;
  const du = Math.abs(u - cu);
  const dv = Math.abs(v - cv);
  if (du < s && dv < s * 0.82) {
    f.mat = M.COPPER;
    f.alb = 0.52 + (u < cu ? 0.1 : 0) - (dv > s * 0.82 - 1 ? 0.2 : 0);
    if (du < 0.9) f.alb = Math.floor(v) % 2 ? 0.85 : 0.3;
    else if (du > s * 0.5 && du < s * 0.5 + 1 && Math.abs(dv - s * 0.42) < 0.6) f.alb = 0.1;
    return true;
  }
  if (du < 1.4 && v < cv - s * 0.82 - 0.4 && v > cv - s * 0.82 - 2) {
    f.mat = M.PAPER;
    f.alb = 0.8;
  }
  return true;
}

const backShader: Shader = (f) => {
  if (liftFrame(f, 'EBENE -1')) return true;
  if (toolBoard(f)) return true;
  if (hingeBoard(f)) return true;
  // Stencil over the plate.
  if (sign(f, 'WERKSTATT', 108, 96, 0.8)) return true;
  panels(f, { seed: 2031, base: 0.46, dado: 20, rust: 0.1, top: H, w: 34 });
  return true;
};

const leftShader: Shader = (f) => {
  const y = f.y;
  const z = f.z;
  // The ordinary door: no hazard frame, no label. That is why nobody asks.
  const d = WS.door;
  if (y > d.y0 - 2 && y < d.y1 + 2 && z < d.h + 2) {
    if (y < d.y0 || y > d.y1 || z > d.h) {
      steel(f, 0.3, 2040);
      return true;
    }
    planks(f, 2041, 100, 0.4);
    f.mat = M.WOOD;
    f.alb = 0.4 + (fbm(y * 0.4, z * 0.05, 2042, 2) - 0.5) * 0.14;
    const u = d.y1 - y;
    const wide = d.y1 - d.y0;
    if ((u > 4 && u < wide - 4 && ((z > 5 && z < 20) || (z > 25 && z < 43))) && (u < 5 || u > wide - 5 || z < 6 || (z > 19 && z < 26) || z > 42)) f.alb = 0.22;
    if (Math.hypot(u - (wide - 3), z - 22) < 1.4) {
      f.mat = M.COPPER;
      f.alb = 0.85;
    }
    return true;
  }
  // Calendar: November with a 31st.
  const c = WS.calendar;
  if (y > c.y0 && y < c.y1 && z > c.z0 && z < c.z1) {
    const u = c.y1 - y;
    const v = z - c.z0;
    f.mat = M.PAPER;
    f.alb = 0.86;
    if (v > 17) {
      f.mat = M.RED_FLAT;
      f.alb = 0.5;
      if (v < 21 && Math.floor(u) % 3 === 1) f.alb = 0.95;
      return true;
    }
    const col = Math.floor((u - 1) / 2);
    const row = Math.floor((v - 1) / 3);
    if (col >= 0 && col < 7 && row >= 0 && row < 5 && Math.floor(u - 1) % 2 === 0 && Math.floor(v - 1) % 3 === 1) {
      f.mat = M.STEEL_DARK;
      f.alb = 0.3;
    }
    // The last field is circled in red.
    if (Math.abs(Math.hypot(u - 6.5, v - 2.5) - 2.2) < 0.6) {
      f.mat = M.RED_FLAT;
      f.alb = 0.6;
    }
    return true;
  }
  // Plate behind the lever: hazard stripes and an empty label holder.
  const h = WS.lever;
  if (y > h.y0 - 2 && y < h.y1 + 2 && z > h.z0 - 2 && z < h.z1 + 14) {
    if (z > h.z1 + 4) {
      steel(f, 0.7, 2043);
      const u = h.y1 + 2 - y;
      if (z > h.z1 + 6 && z < h.z1 + 12 && u > 2 && u < h.y1 - h.y0 + 2) {
        // Here a label should be.
        f.mat = M.STEEL_DARK;
        f.alb = 0.16;
      }
      return true;
    }
    hazard(f, 6, 2044);
    if (y > h.y0 + 1 && y < h.y1 - 1 && z > h.z0 + 1 && z < h.z1 + 1) {
      darkPaint(f, 0.4, 2045);
      if (Math.abs((h.y0 + h.y1) / 2 - y) < 1.6 && z > h.z0 + 4 && z < h.z1 - 2) f.alb = 0.05;
    }
    return true;
  }
  // Drawings: ideas for a lock that turned out too clever.
  const dr = WS.drawings;
  if (y > dr.y0 && y < dr.y1 && z > dr.z0 - 4 && z < dr.z1 + 4) {
    const u = dr.y1 - y;
    const sheets: Array<[number, number, number, number, number]> = [
      [1, 2, 20, 26, 0.86],
      [16, 12, 34, 38, 0.95],
      [30, 0, 45, 20, 0.78],
    ];
    for (let i = sheets.length - 1; i >= 0; i--) {
      const [u0, v0, u1, v1, a] = sheets[i];
      const v = z - dr.z0;
      if (u < u0 || u > u1 || v < v0 || v > v1) continue;
      f.mat = i === 1 ? M.COLD : M.PAPER;
      f.alb = i === 1 ? 0.42 : a;
      const cu = (u0 + u1) / 2;
      const cv = (v0 + v1) / 2;
      const r = Math.hypot(u - cu, (v - cv) * 1.05);
      const ink = i === 1 ? 0.95 : 0.35;
      if (Math.hypot(u - cu, v - v1 + 1.6) < 1) {
        f.mat = M.RED_FLAT;
        f.alb = 0.6;
        return true;
      }
      if (i === 1) {
        // Blueprint of the four rings.
        if ([2.4, 4.8, 7.2].some((q) => Math.abs(r - q) < 0.45) || (Math.abs(u - cu) < 0.4 && r < 8) || (v < v0 + 4 && v > v0 + 2 && Math.floor(u) % 2 === 0)) f.alb = ink;
      } else if (Math.abs(r - 5) < 0.45 || (v < v0 + 6 && Math.floor(v) % 2 === 0 && u > u0 + 2 && u < u1 - 3)) {
        f.mat = M.STEEL_DARK;
        f.alb = ink;
      }
      if (u < u0 + 0.7 || v < v0 + 0.7) f.alb *= 0.7;
      return true;
    }
  }
  panels(f, { seed: 2046, base: 0.44, dado: 20, rust: 0.1, top: H, w: 26 });
  return true;
};

export function buildWerkstattBg(): Surface {
  const s = buildShell({ L, W, H, floor: floorShader, back: backShader, left: leftShader, openings: liftOpenings() });
  // Lamp arm above the plate.
  s.box(125, 0, 88, 129, 14, 90, (f) => (darkPaint(f, 0.5, 2050), true));
  s.box(120, 10, 82, 134, 18, 88, (f) => {
    darkPaint(f, 0.46, 2051);
    if (f.tag !== FACE.TOP && f.v < 1.4) {
      f.mat = M.AMBER_FLAT;
      f.alb = 1;
    }
    bevel(f, 0.25);
    return true;
  });
  // Pipes under the ceiling of the left wall.
  s.pipe('y', 2, W - 4, 6, 88, 3, (f) => {
    f.mat = M.COPPER;
    f.alb = 0.4 + (f.tag === TAG.PIPE && seam(f.u, 30, 2) ? 0.25 : 0);
    return true;
  });
  return s;
}

// ---------------------------------------------------------------------------
// The RUHE plate
// ---------------------------------------------------------------------------

const PL = WS.plate;
export const PLATE_BOX: Box3 = [PL.x0, 0, PL.z0, PL.x1, 3, PL.z1];

/** Distance from (u, v) to the segment a–b, and the position along it (0…1). */
function seg(u: number, v: number, ax: number, ay: number, bx: number, by: number): { d: number; t: number; s: number } {
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx * dx + dy * dy;
  const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / l2));
  const ex = u - ax - dx * t;
  const ey = v - ay - dy * t;
  return { d: Math.hypot(ex, ey), t, s: Math.sign(ex * dy - ey * dx) };
}

/** `left`: H1 (head at the lower left), `right`: HATZZ. */
export function buildPlate(left: boolean, right: boolean): Surface {
  const s = surfaceFor([PLATE_BOX]);
  const w = PL.x1 - PL.x0;
  s.box(PL.x0, 0, PL.z0, PL.x1, 3, PL.z1, (f) => {
    if (f.tag !== FACE.LEFT) {
      f.mat = M.PAPER;
      f.alb = 0.5;
      return true;
    }
    const u = f.u;
    const v = f.v;
    // Rounded corners.
    const cx = Math.max(3, Math.min(w - 3, u));
    const cz = Math.max(3, Math.min(w - 3, v));
    if (Math.hypot(u - cx, v - cz) > 3) return false;
    const edge = Math.min(u, v, w - u, w - v);
    f.mat = M.PAPER;
    f.alb = 0.93 + (fbm(u * 0.3, v * 0.3, 2060, 2) - 0.5) * 0.08;
    if (edge < 1) f.alb = 0.5;
    // Enamel chipped off at the rim.
    if (edge < 3.4 && fbm(u * 0.34, v * 0.34, 2061, 3) > 0.62) {
      f.mat = M.RUST;
      f.alb = 0.62;
      return true;
    }
    for (const [sx, sy] of [[4, 4], [w - 4, 4], [4, w - 4], [w - 4, w - 4]]) {
      const d = Math.hypot(u - sx, v - sy);
      if (d < 2) {
        f.mat = M.STEEL_FLAT;
        f.alb = Math.abs(u - sx + (v - sy)) < 0.8 ? 0.3 : 0.9;
        return true;
      }
    }
    // What was behind the two all along: their job. Readable only once both are gone.
    if (!left && !right) {
      if (sign(f, 'H1-HATZZ', 8, 41, 0.12, M.STEEL_DARK)) return true;
      if (sign(f, 'WEGBE-', 11.5, 33.5, 0.3, M.RED_FLAT)) return true;
      if (sign(f, 'GLEITUNG', 8, 27, 0.3, M.RED_FLAT)) return true;
      if (v > 21 && v < 42 && u > 5 && u < 41) return true;
    }
    const m = w / 2;
    const keys: Array<[boolean, number]> = [
      [right, 1],
      [left, -1],
    ];
    // The upper key is drawn last and therefore wins: H1 lies on top.
    for (let i = keys.length - 1; i >= 0; i--) {
      const [here, side] = keys[i];
      const hx = m + side * 10.5;
      const tx = m - side * 12.5;
      const head = Math.hypot(u - hx, v - 12);
      const sh = seg(u, v, hx, 12, tx, 40);
      if (!here) {
        // Where a key used to be, the enamel is still white.
        if (Math.abs(head - 7.6) < 0.6 || (sh.d < 2.4 && sh.d > 1.7 && head > 7.6)) {
          f.mat = M.STEEL_DARK;
          f.alb = 0.75;
        }
        continue;
      }
      if (head < 7.8) {
        if (head < 4.9) {
          f.mat = M.STEEL_DARK;
          f.alb = 0.02;
          if (Math.abs(v - 10.6) < 0.55 && Math.abs(u - hx) < 2.6) {
            f.mat = M.PAPER;
            f.alb = 1;
          } else if (Math.hypot(u - hx + 2, v - 14.4) < 0.9) {
            f.mat = M.STEEL_FLAT;
            f.alb = 1;
          }
          return true;
        }
        f.mat = M.STEEL_FLAT;
        f.alb = 0.72 + (v - 12) * 0.03 - (u - hx) * 0.02 - (head > 7 ? 0.3 : head < 5.6 ? 0.16 : 0);
        return true;
      }
      // Clamp around the ring, open on top; clamps at the crossing and at the bit.
      if (head < 9.8 && v < 17) {
        f.mat = M.RED_PAINT;
        f.alb = head > 9 ? 0.3 : 0.62;
        if (Math.hypot(u - hx, v - 3.6) < 1.1) {
          f.mat = M.STEEL_FLAT;
          f.alb = 1;
        }
        return true;
      }
      if (sh.d < 3.6 && ((sh.t > 0.36 && sh.t < 0.48) || (sh.t > 0.76 && sh.t < 0.88))) {
        const mid = sh.t < 0.6 ? 0.42 : 0.82;
        f.mat = M.RED_PAINT;
        f.alb = sh.d > 2.8 ? 0.34 : 0.66;
        if (sh.d < 1 && Math.abs(sh.t - mid) < 0.025) {
          f.mat = M.STEEL_FLAT;
          f.alb = 1;
        }
        return true;
      }
      // Shaft and bit.
      const tooth = (sh.t > 0.9 || (sh.t > 0.72 && sh.t < 0.79)) && sh.s === side && sh.d < 6;
      if (sh.d < 1.9 || tooth) {
        f.mat = M.STEEL_FLAT;
        f.alb = tooth && sh.d > 1.9 ? 0.62 : sh.s === side ? 0.92 : 0.66;
        return true;
      }
      if (sh.d < 2.6) {
        f.mat = M.STEEL_DARK;
        f.alb = 0.35;
        return true;
      }
    }
    return true;
  });
  // Dark backing behind the plate so it sits on the wall.
  return s;
}

/**
 * What is left on the wall once B-RADF1SH has carried the plate up the stairs: four screw holes, and a
 * rectangle of paint that five months of workshop air never reached. Only a face, flat on the wall.
 */
export function buildPlateGone(): Surface {
  const s = surfaceFor([PLATE_BOX]);
  const w = PL.x1 - PL.x0;
  s.box(
    PL.x0 + 1.5,
    0,
    PL.z0 + 1.5,
    PL.x1 - 1.5,
    0.4,
    PL.z1 - 1.5,
    (f) => {
      // The seam of the wall panels and its rivets run on through the clean patch (the wall has one every 34).
      if (((f.x % 34) + 34) % 34 < 4) return false;
      steel(f, 0.6, 2063);
      const u = f.x - PL.x0;
      const v = f.z - PL.z0;
      for (const [sx, sy] of [[4, 4], [w - 4, 4], [4, w - 4], [w - 4, w - 4]])
        if (Math.hypot(u - sx, v - sy) < 1.3) {
          f.mat = M.STEEL_DARK;
          f.alb = 0.06;
        }
      return true;
    },
    2,
  );
  return s;
}

// ---------------------------------------------------------------------------
// Lever
// ---------------------------------------------------------------------------

export const LEVER_BOX: Box3 = [0, WS.lever.y0, WS.lever.z0, 12, WS.lever.y1, WS.lever.z1];
export function buildLever(down: boolean): Surface {
  const s = surfaceFor([[0, WS.lever.y0 - 2, WS.lever.z0 - 6, 20, WS.lever.y1 + 2, WS.lever.z1 + 6]]);
  const cy = (WS.lever.y0 + WS.lever.y1) / 2;
  const cz = (WS.lever.z0 + WS.lever.z1) / 2;
  s.box(0, cy - 4, cz - 5, 3, cy + 4, cz + 5, (f) => (steel(f, 0.55, 2070), bevel(f, 0.3), true));
  // The arm: up is off, down is … also something.
  const dir = down ? -1 : 1;
  for (let i = 0; i <= 14; i++) {
    const x = 3 + i * 0.75;
    const z = cz + dir * i * 0.95;
    s.box(x, cy - 1.2, z - 1.2, x + 1.6, cy + 1.2, z + 1.2, (f) => (steel(f, 0.85, 2071), true));
  }
  const gx = 3 + 15 * 0.75;
  const gz = cz + dir * 15 * 0.95;
  s.box(gx - 1, cy - 3.4, gz - 2.4, gx + 4, cy + 3.4, gz + 2.4, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = f.tag === FACE.TOP ? 0.86 : 0.64;
    bevel(f, 0.2);
    return true;
  });
  return s;
}

// ---------------------------------------------------------------------------
// Furniture
// ---------------------------------------------------------------------------

export const BENCH_BOX: Box3 = WS.bench;
export function buildBench(): Surface {
  const b = WS.bench;
  const s = surfaceFor([[b[0], b[1], 0, b[3], b[4], b[5] + 34]]);
  table(s, b, (f) => {
    planks(f, 2080, 6, 0.58);
    if (f.tag !== FACE.TOP) {
      f.alb = 0.42;
      return true;
    }
    const u = f.u;
    const v = f.v;
    // Plaster tray: three impressions.
    if (u > 56 && u < 80 && v > 4 && v < 20) {
      f.mat = M.PAPER;
      f.alb = u < 57 || v < 5 || u > 79 || v > 19 ? 0.55 : 0.92;
      for (let i = 0; i < 3; i++) {
        const cv = 7.5 + i * 4.4;
        if ((Math.hypot(u - 61, v - cv) < 1.9 && Math.hypot(u - 61, v - cv) > 0.8) || (Math.abs(v - cv) < 0.6 && u > 62 && u < 75) || (u > 70 && u < 74 && v > cv && v < cv + 1.8)) f.alb = 0.35;
      }
      return true;
    }
    // Three wrenches. The same three. No: another three.
    for (let i = 0; i < 3; i++) {
      const cv = 8 + i * 4;
      if ((Math.abs(v - cv) < 0.8 && u > 30 && u < 47) || Math.hypot(u - 48, v - cv) < 1.9) {
        f.mat = M.STEEL_FLAT;
        f.alb = Math.hypot(u - 49.4, v - cv) < 0.9 ? 0.25 : 0.95;
        return true;
      }
    }
    // Rings from cups.
    if (Math.abs(Math.hypot(u - 24, v - 16) - 2.6) < 0.5) f.alb = 0.4;
    return true;
  });
  // Shelf underneath with boxes.
  s.box(b[0] + 4, b[1] + 4, 5, b[3] - 4, b[4] - 3, 6.5, (f) => (planks(f, 2081, 30, 0.4), true));
  for (const [x, c] of [[114, 0.4], [130, 0.55], [150, 0.36], [166, 0.5]] as const) {
    s.box(x, b[4] - 14, 6.5, x + 12, b[4] - 4, 14, (f) => {
      f.mat = M.WOOD;
      f.alb = c;
      if (f.tag === FACE.LEFT && f.u > 3 && f.u < 9 && f.v > 2.5 && f.v < 5) {
        f.mat = M.PAPER;
        f.alb = 0.8;
      }
      bevel(f, 0.2);
      return true;
    });
  }
  // Vice.
  const top = b[5];
  s.box(110, 112, top, 122, 120, top + 4, (f) => (darkPaint(f, 0.5, 2082), bevel(f, 0.3), true));
  s.box(111, 111, top + 4, 115, 121, top + 9, (f) => (steel(f, 0.7, 2083), bevel(f, 0.3), true));
  s.box(117, 111, top + 4, 121, 121, top + 9, (f) => (steel(f, 0.62, 2084), bevel(f, 0.3), true));
  // Bench lamp: base, two arms, shade.
  s.cylV(180, 104, 4, top, top + 2, (f) => (darkPaint(f, 0.5, 2085), true));
  for (let i = 0; i < 12; i++) s.box(180 - i * 0.5, 104, top + 2 + i * 1.6, 181.4 - i * 0.5, 105.4, top + 4 + i * 1.6, (f) => (steel(f, 0.6, 2086), true));
  for (let i = 0; i < 12; i++) s.box(174 - i * 1.2, 104, top + 21 + i * 0.4, 176 - i * 1.2, 105.4, top + 22.4 + i * 0.4, (f) => (steel(f, 0.66, 2087), true));
  s.cylV(158, 105, 5, top + 21, top + 26, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = f.tag === TAG.CYL_SIDE ? 0.42 : 0.34;
    if (f.tag === TAG.CYL_SIDE && f.v < 1.2) {
      f.mat = M.AMBER_FLAT;
      f.alb = 1;
    }
    return true;
  });
  return s;
}

export const LOCK_BOX: Box3 = [WS.lock.x - WS.lock.r, WS.lock.y - WS.lock.r, 0, WS.lock.x + WS.lock.r, WS.lock.y + WS.lock.r, WS.lock.h];
/** The Vierfach-Schloss, taken apart and laid flat: four rings, each with one of everything. */
export function buildLock(): Surface {
  const { x, y, r } = WS.lock;
  const s = surfaceFor([[x - r - 2, y - r - 2, 0, x + r + 2, y + r + 2, 24]]);
  // Pallet.
  for (let i = 0; i < 4; i++) s.box(x - r, y - r + 2 + i * 13, 0, x + r, y - r + 9 + i * 13, 4, (f) => (planks(f, 2090 + i, 7, 0.46), bevel(f, 0.15), true));
  const rings: Array<[number, number, number, number]> = [
    [r - 1, 4, 8, 0],
    [r - 7, 8, 12, 1],
    [r - 13, 12, 15, 2],
    [r - 18.5, 15, 19, 3],
  ];
  for (const [rr, z0, z1, k] of rings) {
    s.cylV(x, y, rr, z0, z1, (f) => {
      steel(f, 0.5 + k * 0.05, 2095 + k);
      if (f.tag === TAG.CYL_SIDE) {
        if (f.v > z1 - z0 - 1) f.alb = 0.85;
        else if (Math.floor(f.u) % 5 === 0) f.alb = 0.2;
        return true;
      }
      const dx = f.x - x;
      const dy = f.y - y;
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) + k * 1.1;
      if (d > rr - 1) f.alb = 0.86;
      // A brass mark, a red mark and an engraved groove on every ring.
      const aa = ((a % 6.283) + 6.283) % 6.283;
      if (d > rr - 5 && d < rr - 1.6) {
        if (aa < 0.32) {
          f.mat = M.COPPER;
          f.alb = 0.8;
        } else if (aa > 2.1 && aa < 2.42) {
          f.mat = M.RED_FLAT;
          f.alb = 0.6;
        } else if (Math.floor(aa * 9) % 3 === 0) f.alb -= 0.16;
      }
      if (k === 3 && d < 2.2) {
        f.mat = M.STEEL_DARK;
        f.alb = 0.03;
      }
      return true;
    });
  }
  return s;
}

export const DRUMS_BOX: Box3 = WS.drums;
export function buildDrums(): Surface {
  const s = surfaceFor([DRUMS_BOX]);
  for (const [cx, cy, r, h, m] of [[23, 170, 8.5, 22, 0], [37, 174, 7, 17, 1]] as const) {
    s.cylV(cx, cy, r, 0, h, (f) => {
      f.mat = m ? M.STEEL : M.RED_PAINT;
      f.alb = m ? 0.5 : 0.46;
      if (f.tag === TAG.CYL_SIDE) {
        if (Math.abs(f.v - h * 0.35) < 0.8 || Math.abs(f.v - h * 0.7) < 0.8 || f.v > h - 1.2) f.alb += 0.24;
      } else if (Math.hypot(f.x - cx - 3, f.y - cy) < 1.6) f.alb = 0.12;
      else if (Math.hypot(f.x - cx, f.y - cy) > r - 1.2) f.alb += 0.25;
      return true;
    });
  }
  return s;
}

export const CRATES_BOX: Box3 = WS.crates;
export function buildCrates(): Surface {
  const s = surfaceFor([CRATES_BOX]);
  crate(s, [228, 142, 0, 262, 172, 18], 2101, 'KLACK');
  crate(s, [234, 146, 18, 256, 166, 30], 2102);
  return s;
}

export const STOOL_BOX: Box3 = WS.stool;
export function buildStool(): Surface {
  const b = WS.stool;
  const s = surfaceFor([b]);
  table(s, b, (f) => (planks(f, 2110, 4, 0.6), bevel(f, 0.2), true), (f) => (planks(f, 2111, 9, 0.42), true));
  return s;
}

export const WSK = {
  bg: 'ws.bg',
  plate2: 'ws.plate2',
  plate1: 'ws.plate1',
  plate0: 'ws.plate0',
  plateGone: 'ws.plateGone',
  leverUp: 'ws.leverUp',
  leverDown: 'ws.leverDown',
  bench: 'ws.bench',
  lock: 'ws.lock',
  drums: 'ws.drums',
  crates: 'ws.crates',
  stool: 'ws.stool',
} as const;

export function werkstattJobs(): BakeJob[] {
  return [
    { key: WSK.bg, build: buildWerkstattBg },
    { key: WSK.plate2, build: () => buildPlate(true, true) },
    { key: WSK.plate1, build: () => buildPlate(false, true) },
    { key: WSK.plate0, build: () => buildPlate(false, false) },
    { key: WSK.plateGone, build: buildPlateGone },
    { key: WSK.leverUp, build: () => buildLever(false) },
    { key: WSK.leverDown, build: () => buildLever(true) },
    { key: WSK.bench, build: buildBench },
    { key: WSK.lock, build: buildLock },
    { key: WSK.drums, build: buildDrums },
    { key: WSK.crates, build: buildCrates },
    { key: WSK.stool, build: buildStool },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: WS_LIGHTING,
  lift: true,
  items: () => [
    { key: WSK.bg, build: buildWerkstattBg, bg: true },
    { key: WSK.plate2, build: () => buildPlate(true, true), box: B(PLATE_BOX) },
    { key: WSK.leverUp, build: () => buildLever(false), box: B(LEVER_BOX) },
    { key: WSK.bench, build: buildBench, box: B(BENCH_BOX) },
    { key: WSK.lock, build: buildLock, box: B(LOCK_BOX) },
    { key: WSK.drums, build: buildDrums, box: B(DRUMS_BOX) },
    { key: WSK.crates, build: buildCrates, box: B(CRATES_BOX) },
    { key: WSK.stool, build: buildStool, box: B(STOOL_BOX) },
  ],
};

