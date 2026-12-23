/**
 * The gallery's share of Kapitel 0: the warm doorway to the break room, the gate box with its
 * discs, the player's locker, the tool board, the desk with the player's file and the repeater
 * that shows what M-3 measures.
 */

import { SL } from '../../../content/rooms/schleuse.layout';
import type { Box3 } from '../../../content/rooms/wartungszelle.layout';
import { bevel, darkPaint, inRect, planksLike, rustStreaks, steel, stencil, vent } from './shaderlib';
import { M } from '../../materials';
import { C } from '../../palette';
import { FACE, Surface, TAG, type Frag } from '../../surface';
import { note, warmLight } from './zettel';

function surfaceFor(box: Box3, extra: Box3[] = []): Surface {
  return Surface.forBoxes([box, ...extra], 2);
}

/** Part of the back wall: the open door of the break room (u = x, z = height). */
export function pauseDoor(f: Frag, u: number, z: number): boolean {
  const d = SL.pause;
  if (u < d.x0 - 3 || u > d.x1 + 3 || z > d.h + 13) return false;
  if (u > d.x0 && u < d.x1 && z < d.h) {
    warmLight(f, u - d.x0, z, d.x1 - d.x0, d.h);
    // The back of a chair, far inside.
    const cu = u - d.x0 - 13;
    if (Math.abs(cu) < 4 && z > 3 && z < 19 && (z > 12 || Math.abs(cu) > 2.8 || Math.abs(z - 9) < 1)) f.emi = C.BR1;
    return true;
  }
  if (z < d.h + 3) {
    steel(f, 0.62, 601);
    if (u > d.x0 - 1 && u < d.x1 + 1) f.alb = 0.95;
    return true;
  }
  if (z > d.h + 4 && z < d.h + 12.4 && u > d.x0 - 1 && u < d.x1 + 1) {
    f.mat = M.GREEN_PAINT;
    f.alb = 0.4;
    if (stencil(f, 'PAUSE', d.x0 + 1.5, d.h + 11.5 + SL.PD)) f.emi = C.WHITE;
    return true;
  }
  return false;
}

/** Crank control box beside the gate: two discs on a shaft for three, or all of them. */
export function buildGateBox(complete: boolean): Surface {
  const [x0, y0, z0, x1, y1, z1] = SL.gateBox;
  const s = surfaceFor(SL.gateBox, [[x0 - 2, 0, z0 - 5, x1, 18, z1 + 2]]);
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    steel(f, f.tag === FACE.TOP ? 0.34 : 0.56, 431);
    if (f.tag === FACE.LEFT) {
      if (f.v > 24.4 && f.v < 30 && f.u > 1.4 && f.u < 22.6) {
        f.mat = M.HAZARD;
        f.alb = 0.9;
        if (stencil(f, 'HAND', 4.5, 29.4)) f.alb = 0.1;
        return true;
      }
      if (inRect(f, 2, 9, 20, 14)) {
        // Window: a shaft with room for three discs.
        f.mat = M.STEEL_DARK;
        f.alb = 0.1;
        if (Math.abs(f.v - 16) < 0.9) {
          f.mat = M.STEEL_FLAT;
          f.alb = 0.8;
        }
        const discs: Array<[number, number, boolean]> = [[6, C.AMBER, true], [12, C.S10, true], [18, C.MINT, complete]];
        for (const [du, col, there] of discs) {
          const a = Math.abs(f.u - du);
          const b = Math.abs(f.v - 16);
          if (a < 1.5 && b < 5.6) {
            if (there) f.emi = a < 0.6 || b > 4.6 ? col : col === C.AMBER ? C.BR4 : col === C.S10 ? C.S8 : C.G2;
            else if ((a > 0.8 || b > 4.8) && Math.floor(f.v) % 2 === 0) f.emi = C.S6;
          }
        }
        return true;
      }
      if (inRect(f, 1, 8, 22, 16)) {
        f.alb = 0.24;
        return true;
      }
      if (Math.hypot(f.u - 12, f.v - 4.4) < 2.6) {
        f.alb = Math.hypot(f.u - 12, f.v - 4.4) < 1.3 ? 0.06 : 0.85;
        return true;
      }
    }
    bevel(f, 0.25);
    return true;
  });
  if (complete) {
    const cx = x0 + 12;
    const cz = z0 + 4.4;
    s.pipe('y', y1, y1 + 5, cx, cz, 0.8, (f) => (steel(f, 0.85, 432), true));
    s.box(cx - 0.8, y1 + 4.5, cz - 7, cx + 0.8, y1 + 6, cz + 0.8, (f) => (steel(f, 0.8, 433), true));
    s.pipe('y', y1 + 4, y1 + 9, cx, cz - 7, 1.2, (f) => {
      f.mat = M.RED_PAINT;
      f.alb = 0.6;
      return true;
    });
  }
  return s;
}

/**
 * Spind 3, reserved for the player. Closed, open with everything in it, or open with the crank
 * and the certificate taken out.
 */
export function buildLocker(state: 'closed' | 'crank' | 'empty'): Surface {
  const [x0, y0, z0, x1, y1, z1] = SL.locker;
  const s = surfaceFor(SL.locker, [[x0, y0, z0, x1, y1 + 18, z1]]);
  const open = state !== 'closed';
  const label = (f: Frag): boolean => {
    if (inRect(f, 3, 28, 14, 7)) {
      f.mat = M.GREEN_PAINT;
      f.alb = 0.4;
      if (stencil(f, 'SIE', 4.6, 34)) f.emi = C.WHITE;
      return true;
    }
    // The protective film is still on the handle.
    if (inRect(f, 14.6, 10, 3.4, 8) && (f.u < 15.4 || f.v > 17 || (f.u + f.v) % 3 < 0.8)) {
      f.mat = M.PAPER;
      f.alb = 0.8;
      return true;
    }
    return false;
  };
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    steel(f, 0.52, 441);
    // An open door is a hole in the front; what is inside is drawn behind it.
    if (f.tag === FACE.LEFT && open && f.u > 1 && f.u < f.w - 1 && f.v > 2 && f.v < f.h - 1) return false;
    if (f.tag === FACE.LEFT && !open) {
      if (label(f)) return true;
      if (vent(f, 4, 38, 12, 5, 2)) return true;
      if (inRect(f, 15.4, 11, 1.8, 6)) f.alb = 0.95;
      rustStreaks(f, 36, 0.12, 443);
    }
    bevel(f, 0.25);
    return true;
  });
  if (open) {
    s.quad({ x: x0 + 1, y: y0 + 1, z: 2 }, { x: x1 - x0 - 2, y: 0, z: 0 }, { x: 0, y: 0, z: z1 - 3 }, (f) => {
      darkPaint(f, 0.5, 442);
      // Bunting, for the occasion.
      const k = Math.floor(f.u / 3);
      const du = Math.abs((f.u % 3) - 1.5);
      const rope = f.h - 1.6 - Math.sin((f.u / f.w) * Math.PI) * 2;
      if (f.v < rope && f.v > rope - 4 + du * 2.4) f.emi = [C.AMBER, C.S10, C.MINT][k % 3];
      else if (Math.abs(f.v - rope) < 0.5) f.emi = C.S8;
      return true;
    }, FACE.LEFT);
    s.quad({ x: x0 + 1, y: y1, z: 2 }, { x: 0, y: y0 - y1 + 1, z: 0 }, { x: 0, y: 0, z: z1 - 3 }, (f) => (darkPaint(f, 0.36, 449), true), FACE.RIGHT);
    s.quad({ x: x0 + 1, y: y0 + 1, z: 2 }, { x: x1 - x0 - 2, y: 0, z: 0 }, { x: 0, y: y1 - y0 - 1, z: 0 }, (f) => (steel(f, 0.44, 450), true), FACE.TOP);
    s.box(x0 + 1.5, y0 + 1, 28, x1 - 1.5, y1 - 0.5, 29, (f) => (steel(f, 0.6, 445), true));
    // A helmet, green, without a single scratch.
    s.cylV(x0 + 6.4, y0 + 7, 3.6, 29, 30.4, (f) => ((f.mat = M.GREEN_PAINT), (f.alb = 0.6), true));
    s.cylV(x0 + 6.4, y0 + 6.4, 2.8, 30.4, 33, (f) => ((f.mat = M.GREEN_PAINT), (f.alb = f.tag === TAG.CYL_SIDE ? 0.72 : 0.85), true));
    // A knitted cap on a hook.
    s.box(x0 + 12, y0 + 3, 20, x0 + 17, y0 + 6, 25, (f) => {
      f.mat = M.GREEN_PAINT;
      f.alb = f.v < 1.4 ? 0.8 : Math.floor(f.u) % 2 ? 0.5 : 0.6;
      return true;
    });
    if (state === 'crank') {
      s.box(x0 + 5, y0 + 4, 3, x0 + 6.4, y0 + 5.2, 24, (f) => (steel(f, 0.9, 446), true));
      s.box(x0 + 5, y0 + 4, 21, x0 + 10, y0 + 5.2, 22.4, (f) => (steel(f, 0.9, 447), true));
      s.box(x0 + 9, y0 + 3.8, 14, x0 + 10.4, y0 + 5.4, 22, (f) => ((f.mat = M.RED_PAINT), (f.alb = 0.7), true));
      // The certificate.
      s.box(x0 + 12, y0 + 5, 4, x0 + 17, y0 + 5.6, 11, (f) => {
        f.mat = M.PAPER;
        f.alb = 0.98;
        if (f.tag === FACE.LEFT && Math.hypot(f.u - 2.5, f.v - 3.4) < 1.2) f.emi = C.MINT;
        return true;
      });
    }
    s.quad({ x: x0, y: y1, z: z0 + 1 }, { x: 2, y: 17, z: 0 }, { x: 0, y: 0, z: z1 - z0 - 2 }, (f) => {
      steel(f, 0.52, 448);
      if (vent(f, 3, 36, 11, 5, 2)) return true;
      if (f.u < 1 || f.u > f.w - 1) f.alb -= 0.15;
      return true;
    });
  }
  return s;
}

/** Tool board: every tool has its outline, and one of the outlines is empty. */
export function buildTools(complete: boolean): Surface {
  const [x0, , z0, x1, y1, z1] = SL.tools;
  const s = surfaceFor(SL.tools);
  s.box(x0, 0, z0, x1, y1, z1, (f) => {
    planksLike(f, 0.5, 611);
    if (f.tag !== FACE.LEFT) return true;
    const { u, v } = f;
    if (u < 0.8 || v < 0.8 || u > f.w - 0.8 || v > f.h - 0.8) {
      f.alb = 0.3;
      return true;
    }
    if (Math.floor(u) % 3 === 0 && Math.floor(v) % 3 === 0) f.alb = 0.3;
    const tool = (on: boolean, col = 0.95, mat: number = M.STEEL_FLAT) => {
      f.mat = on ? mat : M.WOOD;
      f.alb = on ? col : 0.16;
      return true;
    };
    // Hammer, saw, screwdriver.
    if (inRect(f, 2, 20, 5, 2.4)) return tool(true);
    if (inRect(f, 4, 13, 1.4, 7)) return tool(true, 0.7, M.RED_PAINT);
    if (u > 8.6 && u < 14 && v > 21 && v < 24) return tool(true, 0.7, M.HAZARD);
    if (u > 9 && u < 9 + (v - 11) * 0.42 && v > 11 && v < 21) return tool(true);
    if (inRect(f, 3.8, 3, 1.4, 5)) return tool(true);
    if (inRect(f, 3.4, 8, 2.2, 3.4)) return tool(true, 0.75, M.HAZARD);
    // The wrench, or the place where it belongs.
    const head = Math.hypot(u - 11, v - 8.4);
    if ((head < 2.4 && !(Math.abs(u - 11) < 0.8 && v > 8.4)) || inRect(f, 10.2, 2, 1.6, 5)) return tool(complete);
    return true;
  });
  return s;
}

/** … and here is what fell off it. */
export function buildWrench(): Surface {
  const [x0, y0, , x1, y1, z1] = SL.wrench;
  const s = surfaceFor(SL.wrench);
  const cy = (y0 + y1) / 2;
  s.box(x0, cy - 0.9, 0, x1 - 3, cy + 0.9, z1, (f) => (steel(f, 1, 621), true));
  s.box(x1 - 4, y0, 0, x1 - 2, y1, z1, (f) => (steel(f, 1, 622), true));
  s.box(x1 - 2, y0, 0, x1, y0 + 1.6, z1, (f) => (steel(f, 1, 623), true));
  s.box(x1 - 2, y1 - 1.6, 0, x1, y1, z1, (f) => (steel(f, 1, 624), true));
  return s;
}

/** The desk: the player's file, a place to sign, and a slot that confirms it. */
export function buildDesk(paper: boolean): Surface {
  const [x0, y0, , x1, y1, z1] = SL.desk;
  const s = surfaceFor(SL.desk, [[x0, 0, 0, x1, y1 + 3, z1 + 14]]);
  s.box(x0 + 1, y0, 0, x1 - 1, y1 - 2, z1 - 6, (f) => {
    planksLike(f, 0.5, 631);
    if (f.tag === FACE.LEFT) {
      if (inRect(f, 2, 7, 14, 7)) {
        f.mat = M.GREEN_PAINT;
        f.alb = 0.4;
        if (stencil(f, 'SIE', 3.6, 13)) f.emi = C.WHITE;
        return true;
      }
      if (inRect(f, 3, 3, 12, 2)) {
        f.alb = 0.05;
        return true;
      }
    }
    bevel(f, 0.2);
    return true;
  });
  if (paper)
    s.quad({ x: x0 + 5, y: y1 - 1.9, z: 4.6 }, { x: 8, y: 0, z: 0 }, { x: 0, y: 2.4, z: -4.4 }, (f) => {
      f.mat = M.PAPER;
      f.alb = Math.floor(f.v * 2) % 2 && f.u > 1 && f.u < 6 ? 0.5 : 1;
      return true;
    }, FACE.LEFT);
  // Slanted top with a very thick folder on it.
  const O = { x: x0, y: y0, z: z1 };
  const U = { x: x1 - x0, y: 0, z: 0 };
  const V = { x: 0, y: y1, z: -6 };
  s.quad(O, U, V, (f) => {
    planksLike(f, 0.62, 632);
    const u = f.u - 3;
    const v = f.v - 1.6;
    // The green pen, once somebody has asked for it nicely.
    if (f.u > 16.6 && f.u < 17.8 && f.v > 3 && f.v < 11) {
      f.mat = M.GREEN_PAINT;
      f.alb = 0.8;
      return true;
    }
    if (u > -0.8 && u < 12.8 && v > -0.8 && v < 10.4) {
      // Papers sticking out on two sides, and the cover with its label.
      f.mat = M.PAPER;
      f.alb = Math.floor((u + v) * 2) % 2 ? 0.94 : 0.7;
      if (u > 0 && u < 12 && v > 0 && v < 9.6) {
        f.mat = M.HAZARD;
        f.alb = u < 1.4 ? 0.5 : 0.72;
        if (u > 3 && u < 10.6 && v > 2 && v < 6) {
          f.mat = M.PAPER;
          f.alb = v > 3.4 && v < 4.4 && u > 4 && u < 9.4 ? 0.3 : 1;
        }
      }
    }
    return true;
  }, FACE.TOP);
  s.quad({ x: x1, y: y1, z: 0 + z1 - 6 - 2 }, { x: 0, y: -y1, z: 0 }, { x: 0, y: 0, z: 2 }, (f) => (planksLike(f, 0.4, 633), true), FACE.RIGHT);
  // Its own small lamp.
  s.cylV(x0 + 2, 1.6, 0.6, z1 - 1, z1 + 9, (f) => (steel(f, 0.8, 634), true));
  s.box(x0 + 1, 1, z1 + 9, x0 + 8, 4.4, z1 + 11, (f) => {
    f.mat = M.GREEN_PAINT;
    f.alb = 0.55;
    if (f.tag === FACE.LEFT && f.v < 0.9) f.emi = C.PEACH;
    return true;
  });
  return s;
}

export const M3_FACE = { O: { x: SL.m3[0] + 2, y: SL.m3[4] + 0.02, z: SL.m3[2] + 2 }, U: { x: 16, y: 0, z: 0 }, V: { x: 0, y: 0, z: 11 }, w: 16, h: 11 };
/** What M-3 measures, for everybody who walks past. */
export function buildRepeater(): Surface {
  const [x0, , z0, x1, y1, z1] = SL.m3;
  const s = surfaceFor(SL.m3);
  s.box(x0, 0, z0, x1, y1, z1, (f) => {
    darkPaint(f, 0.56, 641);
    if (f.tag === FACE.LEFT) {
      if (inRect(f, 2, 2, 16, 11)) {
        f.mat = M.GLASS;
        f.alb = 0.2;
        return true;
      }
      if (inRect(f, 1, 1, 18, 13)) {
        f.alb = 0.16;
        return true;
      }
      if (stencil(f, 'M-3', 4.6, 19)) {
        f.mat = M.PAPER;
        f.alb = 1;
        return true;
      }
    }
    bevel(f, 0.25);
    return true;
  });
  return s;
}

/** Sheets on the back wall of the gallery. */
export function gangNotes(f: Frag): boolean {
  // At the gate box: where the crank is, and a much smaller one that says yes.
  // Opposite the railing: how far the paper planes have got.
  const z = SL.PD;
  return note(f, 113, z + 28, 'gelb', 7, 7) || note(f, 115, z + 22, 'weiss', 3, 3) || note(f, 43, z + 30, 'blau', 8, 9);
}
