/**
 * Art for Kapitel 0, place 3 – PAUSENRAUM. Warm light over a table for three, a wall that is
 * nothing but complaints, and three chairs that nobody has ever sat on.
 */

import { SR, type Box3 } from '../../../content/rooms/k0.layout';
import { fbm, hash2 } from '../../../core/rng';
import { bevel, darkPaint, hazard, inRect, seam, steel } from '../../shaders';
import { buildShell, lamp, lighting, planks, sign, spot, surfaceFor, table, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';

const { L, W, H } = SR;

const common = [
  lamp(62, 30, 40, 60, 0.6, 'green'),
  lamp(122, 26, 58, 84, 0.95, 'neutral'),
  lamp(32, 150, 40, 80, 0.7, 'cold'),
  lamp(22, 84, 74, 90, 0.9, 'neutral'),
  lamp(26, 26, 76, 90, 0.85, 'neutral'),
  lamp(178, 30, 70, 80, 0.8, 'neutral'),
  lamp(188, 150, 60, 90, 0.6, 'neutral', { wrap: 0.6 }),
  lamp(110, 260, 120, 360, 0.36, 'neutral', { wrap: 0.85 }),
];
export const SR_LIGHTING: Record<string, LightingState> = {
  an: lighting('an', 0.36, [spot(SR.lamp.x, SR.lamp.y, SR.lamp.z, [0, 0, -1], 140, 1.7, 'amber', 0.72, 0.3), lamp(SR.lamp.x, SR.lamp.y, 44, 130, 0.5, 'amber'), ...common]),
  aus: lighting('aus', 0.32, common),
};

const paper = (f: Frag, alb: number, warm = false): void => {
  f.mat = warm ? M.SKIN : M.PAPER;
  f.alb = alb;
};

const floorShader: Shader = (f) => {
  // Linoleum, light and dark, polished every day by nobody.
  const tx = Math.floor(f.x / 12);
  const ty = Math.floor(f.y / 12);
  f.mat = M.COLD;
  f.alb = ((tx + ty) % 2 ? 0.44 : 0.52) + (hash2(tx, ty, 401) - 0.5) * 0.06 + (fbm(f.x * 0.06, f.y * 0.06, 402, 2) - 0.5) * 0.12;
  if (seam(f.x, 12, 0.6) || seam(f.y, 12, 0.6)) f.alb -= 0.1;
  // A round carpet under the table.
  const r = Math.hypot(f.x - 105, f.y - 80);
  if (r < 47) {
    f.mat = M.CLOTH;
    f.alb = Math.floor(r / 4.4) % 2 ? 0.44 : 0.34;
    if (r > 44.5) f.alb = 0.24;
    else if (r > 38 && r < 40.5) {
      f.mat = M.RED_PAINT;
      f.alb = 0.3;
    }
  }
  return true;
};

/** The wall of complaints: sixteen columns, seven rows, one hundred and twelve sheets. */
function board(f: Frag): boolean {
  const b = SR.board;
  const u = b.y1 - f.y;
  const v = f.z - b.z0;
  const w = b.y1 - b.y0;
  const h = b.z1 - b.z0;
  if (u < -2 || v < -2 || u > w + 2 || v > h + 2) return false;
  if (u < 0 || v < 0 || u > w || v > h) {
    planks(f, 411, 30, 0.42);
    return true;
  }
  f.mat = M.WOOD;
  f.alb = 0.6 + (hash2(Math.floor(u), Math.floor(v), 412) - 0.5) * 0.14;
  const cw = (w - 1) / 16;
  const ch = (h - 1) / 7;
  const c = Math.floor((u - 0.5) / cw);
  const r = Math.floor((v - 0.5) / ch);
  if (c < 0 || r < 0 || c > 15 || r > 6) return true;
  // As straight as with a ruler. Number 1 hangs at the top left.
  const du = u - 0.5 - (c + 0.5) * cw;
  const dv = v - 0.5 - (r + 0.5) * ch;
  if (Math.abs(du) > 1.75 || Math.abs(dv) > 2.8) return true;
  // Yellow sheets for the first visit, pale blue ones for the second.
  if ((6 - r) * 16 + c < 42) {
    f.mat = M.HAZARD;
    f.alb = 0.95;
  } else {
    f.mat = M.COLD;
    f.alb = 0.96;
  }
  if (Math.abs(dv - 0.9) < 0.5 || (Math.abs(dv + 1.1) < 0.5 && du < 0.8)) f.alb = 0.46;
  return true;
}

export const FRAME_COLS = 4;
/** Where frame n of eleven hangs (left lower corner, along the wall and up). */
export function frameAt(n: number): { u: number; v: number } {
  return { u: (n % FRAME_COLS) * 9 + 1, v: SR.frames.z1 - SR.frames.z0 - 13 - Math.floor(n / FRAME_COLS) * 14 };
}
/** PERSONAL DES MONATS, eleven times, and nobody in any of them. */
function frames(f: Frag): boolean {
  const b = SR.frames;
  const u = b.y1 - f.y;
  const v = f.z - b.z0;
  for (let n = 0; n < 11; n++) {
    const at = frameAt(n);
    const du = u - at.u;
    const dv = v - at.v;
    if (du < 0 || dv < 0 || du > 7.4 || dv > 11) continue;
    if (dv < 2.4) {
      f.mat = M.COPPER;
      f.alb = du > 1.4 && du < 6 && dv > 0.9 && dv < 1.7 ? 0.2 : 0.7;
      return true;
    }
    f.mat = M.COPPER;
    f.alb = 0.46;
    if (du > 1 && du < 6.4 && dv > 3.4 && dv < 10) {
      paper(f, 0.62);
      // A pencilled outline: head and shoulders of nobody.
      const hd = Math.hypot(du - 3.7, dv - 7.6);
      if ((hd < 1.7 && hd > 0.9) || (dv < 5.6 && Math.abs(Math.hypot(du - 3.7, (dv - 3.4) * 1.1) - 2.2) < 0.5)) f.alb = 0.36;
    }
    return true;
  }
  return false;
}

const leftShader: Shader = (f) => {
  const u = W - f.y;
  if (board(f) || frames(f)) return true;
  if (f.z > SR.board.z1 + 3.5 && f.z < SR.board.z1 + 11.5 && u > W - SR.board.y1 + 12 && u < W - SR.board.y1 + 60) {
    steel(f, 0.7, 420);
    if (sign(f, 'BESCHWERDEN', W - SR.board.y1 + 14, SR.board.z1 + 10, 0.12, M.STEEL_DARK)) return true;
    return true;
  }
  plaster(f, 430);
  return true;
};

/** Painted wall: wooden dado, a rail, warm plaster above it. */
function plaster(f: Frag, seed: number): void {
  if (f.z < 13) {
    planks(f, seed, 200, 0.5);
    f.alb = 0.5 + (fbm(f.u * 0.5, f.v * 0.06, seed, 2) - 0.5) * 0.14;
    if (seam(f.u, 8, 0.8)) f.alb = 0.26;
    if (f.z < 2) f.alb = 0.3;
    return;
  }
  if (f.z < 15) {
    f.mat = M.WOOD;
    f.alb = f.z > 14.2 ? 0.84 : 0.62;
    return;
  }
  // Wallpaper, brown and cosy, with a row of small diamonds in every second stripe.
  const st = Math.floor(f.u / 8);
  f.mat = M.RUST;
  f.alb = (st % 2 ? 0.36 : 0.44) + (fbm(f.u * 0.05, f.v * 0.05, seed + 1, 3) - 0.5) * 0.1;
  if (st % 2) {
    const du = Math.abs((f.u % 8) - 4);
    const dv = Math.abs((f.z % 10) - 5);
    if (du + dv < 1.6) f.alb = 0.56;
  }
  if (f.z > H - 3) {
    f.mat = M.WOOD;
    f.alb = 0.3;
  }
}

const backShader: Shader = (f) => {
  const l = SR.list;
  const k = SR.clock;
  // The clock. It does not like to be watched.
  const kd = Math.hypot(f.x - k.x, f.z - k.z);
  if (kd < 6.4) {
    if (kd > 5.2) steel(f, 0.8, 433);
    else {
      paper(f, 0.98);
      const a = Math.atan2(f.x - k.x, f.z - k.z);
      if (kd > 4 && Math.abs(Math.sin(a * 2)) < 0.24) f.alb = 0.1;
      // 21:40
      if ((kd < 4.4 && Math.abs(a + (Math.PI * 2) / 3) < 0.7 / Math.max(1, kd)) || (kd < 3 && Math.abs(a + 1.22) < 0.8 / Math.max(1, kd))) f.alb = 0.05;
    }
    return true;
  }
  // The sign under the clock, which its look text reads out: a yellow sheet like the ones on the board.
  const nu = f.x - (k.x - 4.5);
  const nv = f.z - (k.z - 17);
  if (nu > 0 && nu < 9 && nv > 0 && nv < 6.5) {
    f.mat = M.HAZARD;
    f.alb = 0.95;
    if ((Math.abs(nv - 4.4) < 0.5 && nu > 1 && nu < 8) || (Math.abs(nv - 2.4) < 0.5 && nu > 1 && nu < 6)) f.alb = 0.46;
    return true;
  }
  // The list of what was really meant, on a clipboard under the screen.
  if (f.x > l.x0 && f.x < l.x1 && f.z > l.z0 && f.z < l.z1) {
    const u = f.x - l.x0;
    const v = f.z - l.z0;
    f.mat = M.WOOD;
    f.alb = 0.42;
    if (u > 1.4 && u < 18.6 && v > 1.2 && v < 16.4) {
      paper(f, 0.94);
      if (Math.floor(v) % 2 === 0 && v < 15) {
        if (u < 5 && u > 3) f.alb = 0.2;
        else if (u > 6 && u < 11 + hash2(Math.floor(v), 1, 431) * 6) f.alb = 0.4;
      }
    } else if (v > 16.4 && Math.abs(u - 10) < 3) {
      steel(f, 0.9, 432);
    }
    return true;
  }
  plaster(f, 440);
  return true;
};

export function buildPausenraumBg(): Surface {
  const s = buildShell({ L, W, H, floor: floorShader, back: backShader, left: leftShader });
  // Light from the gallery falls in over the doorstep.
  const d = SR.door;
  s.box(d.x0, W - 5, 0, d.x1, W, 0.5, (f) => (hazard(f, 6, 441), true), 1);
  s.box(d.x0 + 3, W - 21, 0, d.x1 - 3, W - 8, 0.6, (f) => {
    f.mat = M.RUBBER;
    f.alb = 0.34 + ((Math.floor(f.x) + Math.floor(f.y)) % 3 === 0 ? 0.16 : 0);
    if (f.u < 1 || f.v < 1 || f.u > f.w - 1 || f.v > f.h - 1) f.alb = 0.56;
    return true;
  }, 1);
  return s;
}

// ---------------------------------------------------------------------------
// Along the back wall
// ---------------------------------------------------------------------------

/** A row of little stars, as on the door of somebody important. */
function stern(f: Frag, u: number, v: number, n: number): boolean {
  const k = Math.round(u / 6);
  if (k < 0 || k >= n) return false;
  const a = Math.abs(u - k * 6);
  const b = Math.abs(v);
  if (a + b > 2.4 || (a > 0.7 && b > 0.7)) return false;
  f.mat = M.HAZARD;
  f.alb = 0.95;
  return true;
}

export const LOCKERS_BOX: Box3 = SR.lockers;
/** LEITER, and next to it a slightly smaller one. */
export function buildLockers(): Surface {
  const [x0, y0, , x1, y1, z1] = SR.lockers;
  const s = surfaceFor([SR.lockers]);
  const mid = x0 + 27;
  for (const [a, b, name, sterne] of [
    [x0, mid - 0.4, 'LEITER', 3],
    [mid + 0.4, x1, 'STV.', 2],
  ] as const)
    s.box(a, y0, 2, b, y1, z1, (f) => {
      steel(f, 0.52, sterne === 3 ? 451 : 452);
      if (f.tag === FACE.LEFT) {
        if (f.u < 1 || f.u > f.w - 1 || f.v < 1 || f.v > f.h - 1) f.alb = 0.26;
        else if (f.v > 30 && f.v < 38 && f.u > 1 && f.u < f.w - 1) {
          paper(f, 0.9);
          if (sign(f, name, (f.w - (name.length * 4 - 1)) / 2, 36.4, 0.14, M.STEEL_DARK)) return true;
        } else if (stern(f, f.u - f.w / 2 + (sterne - 1) * 3, f.v - 24, sterne)) return true;
        else if (f.v > 40 && f.v < 46 && Math.floor(f.v) % 2 === 0 && f.u > 4 && f.u < f.w - 4) f.alb = 0.14;
        else if (f.u > f.w - 4 && f.u < f.w - 2.4 && f.v > 15 && f.v < 20) f.alb = 0.92;
      }
      bevel(f, 0.2);
      return true;
    });
  s.box(x0, y0, 0, x1, y1, 2, (f) => (darkPaint(f, 0.2, 453), true));
  // A suitcase on top, just in case. It is empty.
  s.box(x0 + 5, 2, z1, x0 + 23, 11, z1 + 8, (f) => {
    f.mat = M.CLOTH;
    f.alb = 0.6;
    if (f.u < 1 || f.u > f.w - 1 || f.v < 0.8 || f.v > f.h - 0.8) f.alb = 0.36;
    if (f.tag === FACE.LEFT && Math.abs(f.u - 9) < 2.4 && f.v > 4 && f.v < 6) f.alb = 0.2;
    return true;
  });
  return s;
}

export const NEBEN_BOX: Box3 = SR.schirm;
export const NEBEN_SCREEN = { O: { x: SR.schirm[0] + 2, y: SR.schirm[4] + 0.02, z: SR.schirm[2] + 5 }, U: { x: 20, y: 0, z: 0 }, V: { x: 0, y: 0, z: 15 }, w: 20, h: 15 };
/** A small screen, hung so that it can be read from the green chair. */
export function buildNebenstelle(): Surface {
  const [x0, y0, z0, x1, y1, z1] = SR.schirm;
  const s = surfaceFor([[x0, y0, z0 - 4, x1, y1 + 2, z1]]);
  s.box(x0 + 6, y0, z0 - 3, x1 - 6, y1 - 3, z0, (f) => (darkPaint(f, 0.3, 460), true));
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    steel(f, 0.5, 461);
    if (f.tag === FACE.LEFT) {
      const S = NEBEN_SCREEN;
      const u = f.x - S.O.x;
      const v = f.z - S.O.z;
      if (u > 0 && u < 20 && v > 0 && v < 15) {
        f.mat = M.GLASS;
        f.alb = 0.25;
        return true;
      }
      if (u > -1 && u < 21 && v > -1 && v < 16) {
        f.alb = 0.14;
        return true;
      }
      if (v < -1.4 && v > -4 && u > 0 && u < 9 && Math.floor(u) % 2 === 0) f.alb = 0.18;
      if (Math.hypot(u - 17, v + 2.6) < 0.9) {
        f.mat = M.RED_FLAT;
        f.alb = 0.7;
      }
    }
    bevel(f, 0.3);
    return true;
  });
  return s;
}

export const CALENDAR_BOX: Box3 = SR.calendar;
/** 27 has been showing for five months. 25 is today. */
export function buildCalendar(today: boolean): Surface {
  const [x0, , z0, x1, y1, z1] = SR.calendar;
  const s = surfaceFor([SR.calendar]);
  s.box(x0, 0, z0, x1, y1, z1, (f) => {
    if (f.tag !== FACE.LEFT) {
      paper(f, 0.8);
      return true;
    }
    if (f.v > f.h - 7) {
      f.mat = M.RED_PAINT;
      f.alb = 0.5;
      if (f.v > f.h - 2 && Math.floor(f.u) % 4 === 1) f.alb = 0.95;
      return true;
    }
    // A thick block of days that nobody has torn off, or a thin one.
    paper(f, 0.95);
    if (!today && (f.v < 2.4 || f.u > f.w - 1)) f.alb = Math.floor(f.v * 1.6 + f.u) % 2 ? 0.55 : 0.8;
    if (sign(f, today ? '25' : '27', 2.4, 11.4, 0.14, M.STEEL_DARK)) return true;
    return true;
  });
  return s;
}

export const COUNTER_BOX: Box3 = SR.counter;
export function buildCounter(): Surface {
  const [x0, y0, , x1, y1, z1] = SR.counter;
  const s = surfaceFor([[x0, y0, 0, x1, y1 + 1, z1 + 8]]);
  s.box(x0, y0, 0, x1, y1, z1 - 2, (f) => {
    f.mat = M.GREEN_PAINT;
    f.alb = 0.42 + (fbm(f.u * 0.2, f.v * 0.2, 470, 2) - 0.5) * 0.08;
    if (f.tag === FACE.LEFT) {
      const k = Math.floor(f.u / 18);
      const u = f.u - k * 18;
      if (f.v < 2.4) f.alb = 0.14;
      else if (u < 0.8 || u > 17.2) f.alb = 0.2;
      else if (u > 2 && u < 16 && f.v > 4 && f.v < 19 && (u < 3 || u > 15 || f.v < 5 || f.v > 18)) f.alb = 0.3;
      if (Math.abs(f.v - 16) < 0.7 && Math.abs(u - 9) < 2.4) {
        f.mat = M.COPPER;
        f.alb = 0.8;
      }
    }
    return true;
  });
  s.box(x0 - 0.5, y0, z1 - 2, x1 + 0.5, y1 + 0.8, z1, (f) => {
    planks(f, 471, 40, 0.72);
    return true;
  });
  // The biscuit tin. Its only biscuit is made of wood.
  s.cylV(122.5, 5.5, 2.6, z1, z1 + 5.5, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = f.tag === TAG.CYL_SIDE ? (f.v > 4.4 ? 0.82 : 0.5) : 0.62;
    return true;
  });
  return s;
}

/** A small enamel cup with a coloured band; its handle points to the right. */
function cup(s: Surface, x: number, y: number, z: number, wem: 1 | 2 | 'sie', full = false): void {
  const band = wem === 1 ? M.HAZARD : wem === 2 ? M.COLD : M.GREEN_PAINT;
  s.box(x + 1.6, y - 0.6, z + 1, x + 3.4, y + 0.6, z + 3.6, (f) => (paper(f, 0.8), true));
  s.cylV(x, y, 2.1, z, z + 4.8, (f) => {
    paper(f, 0.98);
    if (f.tag === TAG.CYL_SIDE) {
      if (f.v > 1.4 && f.v < 3.2) {
        f.mat = band;
        f.alb = wem === 2 ? 0.66 : 0.8;
      }
    } else if (Math.hypot(f.x - x, f.y - y) < 1.5) {
      f.mat = full ? M.WOOD : M.PAPER;
      f.alb = full ? 0.2 : 0.4;
    }
    return true;
  });
}

export const COFFEE_BOX: Box3 = SR.machine;
/** The machine with priority 1. `full`: the player's cup is finally standing under it. */
export function buildCoffee(full: boolean): Surface {
  const [x0, y0, z0, x1, y1, z1] = SR.machine;
  const s = surfaceFor([[x0, y0, z0, x1 + 1, y1 + 2, z1 + 2]]);
  const red = (alb: number): Shader => (f) => {
    f.mat = M.RED_PAINT;
    f.alb = alb + (f.tag === FACE.TOP ? 0.16 : 0);
    bevel(f, 0.18);
    return true;
  };
  s.box(x0, y0, z0, x1, y1, z0 + 2.4, (f) => {
    steel(f, 0.62, 480);
    if (f.tag === FACE.TOP && Math.floor(f.u) % 2 === 0) f.alb = 0.2;
    if (f.tag === FACE.TOP && !full && Math.hypot(f.u - 7, f.v - 9) < 3) {
      f.mat = M.WOOD;
      f.alb = 0.16;
    }
    return true;
  });
  s.box(x0, y0, z0 + 2.4, x1, y0 + 6, z1, red(0.4));
  if (full) cup(s, x0 + 7.2, y0 + 9.5, z0 + 2.4, 'sie', true);
  s.box(x0, y0 + 6, z0 + 12, x1, y1, z1, (f) => {
    red(0.5)(f);
    if (f.tag === FACE.LEFT) {
      if (f.v > 4.4 && f.v < 8 && f.u > 1.6 && f.u < 8) {
        f.mat = M.STEEL_DARK;
        f.alb = 0.1;
        if (Math.floor(f.u) % 2 === 0 && f.v > 5.4 && f.v < 7) f.emi = C.AMBER;
      }
      if (Math.hypot(f.u - 11.6, f.v - 6.2) < 1.3) f.emi = C.MINT;
      if (f.v < 1.2) f.alb = 0.2;
    }
    return true;
  });
  s.box(x0 + 6, y0 + 8, z0 + 9.6, x0 + 9, y0 + 11, z0 + 12, (f) => (steel(f, 0.9, 481), true));
  // Water tank.
  s.box(x0 + 2, y0 + 1, z1, x1 - 2, y0 + 5, z1 + 1.4, (f) => (steel(f, 0.7, 482), true));
  return s;
}

export const RADIO_BOX: Box3 = SR.radio;
/** The same make as the one in your kitchen. */
export function buildRadio(): Surface {
  const [x0, y0, z0, x1, y1, z1] = SR.radio;
  const s = surfaceFor([[x0, y0, z0, x1, y1, z1 + 9]]);
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    f.mat = M.WOOD;
    f.alb = f.tag === FACE.TOP ? 0.82 : 0.56;
    if (f.tag === FACE.LEFT) {
      if (f.u > 1.4 && f.u < 9 && f.v > 1.6 && f.v < 9.4) f.alb = (Math.floor(f.u) + Math.floor(f.v)) % 2 ? 0.3 : 0.12;
      else if (f.u > 10.4 && f.u < 16.6 && f.v > 5.4 && f.v < 9.2) f.emi = Math.floor(f.u) === 13 ? C.RED : C.AMBER;
      else if (Math.hypot(f.u - 11.8, f.v - 3) < 1.3 || Math.hypot(f.u - 15.4, f.v - 3) < 1.3) {
        f.mat = M.STEEL_FLAT;
        f.alb = 0.8;
      }
    }
    bevel(f, 0.15);
    return true;
  });
  for (let i = 0; i < 7; i++) s.box(x1 - 3 + i * 0.4, y0 + 1, z1 + i * 1.2, x1 - 2.2 + i * 0.4, y0 + 2, z1 + 1.4 + i * 1.2, (f) => (steel(f, 0.9, 490), true));
  return s;
}

export const HOOKS_BOX: Box3 = SR.hooks;
/** Three hooks, two cups, and both of them still have their price tags. */
export function buildHooks(): Surface {
  const [x0, , z0, x1, y1, z1] = SR.hooks;
  const s = surfaceFor([[x0, 0, z0 - 6, x1, y1 + 2, z1]]);
  s.box(x0, 0, z0 + 3, x1, 1.6, z1, (f) => {
    planks(f, 500, 30, 0.62);
    if (f.tag === FACE.LEFT) {
      if (f.u < 0.8 || f.v < 0.8 || f.u > f.w - 0.8 || f.v > f.h - 0.8) f.alb = 0.34;
      for (const [name, u] of [['1', 8.4], ['2', 28.4], ['SIE', 44.5]] as const)
        if (f.u > u - 1 && f.u < u + name.length * 4 && f.v > 2 && f.v < 9.6) {
          paper(f, 0.92);
          if (sign(f, name, u, 8.4, 0.12, M.STEEL_DARK)) return true;
        }
    }
    return true;
  });
  for (const [x, wem] of [[104, 1], [124, 2], [144, null]] as const) {
    s.box(x - 0.6, 1.6, z0 + 1.6, x + 0.6, 4.4, z0 + 3, (f) => (steel(f, 0.95, 501), true));
    s.box(x - 0.6, 3.6, z0 + 3, x + 0.6, 4.4, z0 + 4.4, (f) => (steel(f, 0.95, 502), true));
    if (!wem) continue;
    cup(s, x - 1.6, 4.2, z0 - 3.4, wem);
    s.box(x - 4.6, 5, z0 - 5.4, x - 2.2, 5.6, z0 - 2, (f) => (paper(f, 1), (f.emi = f.v > 1.2 && f.v < 2.2 ? C.S6 : C.WHITE), true));
  }
  return s;
}

export const PIPE_BOX: Box3 = SR.pipe;
/** Feeding pipe W-1. Somebody large is waiting at the other end. */
export function buildPipe(fed: boolean): Surface {
  const [x0, , , x1, y1, z1] = SR.pipe;
  const s = surfaceFor([[x0 - 6, 0, 0, x1 + 6, y1 + 3, z1]]);
  const cx = (x0 + x1) / 2;
  s.cylV(cx, 5.4, 4.6, 0, z1, (f) => {
    steel(f, 0.6, 510);
    if (f.tag === TAG.CYL_SIDE && (Math.abs(f.v - 12) < 1.4 || Math.abs(f.v - 62) < 1.4)) f.alb = 0.88;
    return true;
  }, false);
  // Flap to put the food in.
  s.box(cx - 5, 8, 40, cx + 5, y1 + 2, 50, (f) => {
    f.mat = M.COPPER;
    f.alb = f.tag === FACE.TOP ? 0.2 : 0.62;
    if (f.tag === FACE.LEFT && (f.u < 0.9 || f.u > f.w - 0.9 || f.v < 0.9 || f.v > f.h - 0.9)) f.alb = 0.4;
    if (f.tag === FACE.LEFT && Math.abs(f.v - 6) < 0.8 && Math.abs(f.u - 5) < 2.4) f.alb = 0.95;
    bevel(f, 0.15);
    return true;
  });
  // The sign that has to be turned over.
  s.box(cx - 13.5, y1, 24, cx + 13.5, y1 + 1.4, 34, (f) => {
    if (f.tag !== FACE.LEFT) {
      paper(f, 0.8);
      return true;
    }
    paper(f, 0.96);
    if (f.u < 1 || f.u > f.w - 1 || f.v < 1 || f.v > f.h - 1) f.emi = fed ? C.G2 : C.RED_D;
    else if (sign(f, fed ? 'SATT' : 'HUNGER', fed ? 6 : 2, 7.4, 1)) f.emi = fed ? C.G1 : C.RED_D;
    return true;
  });
  return s;
}

export const PLANT_BOX: Box3 = SR.plant;
/** It has grown every year. It is made of plastic. */
export function buildPlant(clean: boolean): Surface {
  const [x0, y0, , x1, y1, z1] = SR.plant;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const s = surfaceFor([[x0 - 6, y0 - 6, 0, x1 + 6, y1 + 6, z1 + 4]]);
  s.cylV(cx, cy, 5.6, 0, 11, (f) => {
    f.mat = M.RUST;
    f.alb = f.tag === TAG.CYL_SIDE ? (f.v > 9 ? 0.86 : 0.64) : Math.hypot(f.x - cx, f.y - cy) < 4.6 ? 0.2 : 0.8;
    return true;
  });
  const blade = (ang: number, len: number, rise: number, k: number): void => {
    for (let i = 0; i < 18; i++) {
      const t = i / 17;
      const r = len * t;
      const z = 11 + rise * Math.sin(t * Math.PI * 0.62) + (t > 0.7 ? -(t - 0.7) * rise * 0.5 : 0);
      const wd = 0.7 + Math.sin(Math.min(1, t * 1.15) * Math.PI) * 1.5;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r;
      s.box(x - wd, y - wd, z, x + wd, y + wd, z + 1.5, (f) => {
        f.mat = clean ? M.GREEN_PAINT : M.STEEL;
        f.alb = clean ? 0.56 + t * 0.22 + (f.tag === FACE.TOP ? 0.16 : 0) : 0.5 + (f.tag === FACE.TOP ? 0.16 : 0);
        if (!clean && hash2(i, k, 520) > 0.62) {
          f.mat = M.GREEN_PAINT;
          f.alb = 0.4;
        }
        return true;
      });
    }
  };
  const kinds: Array<[number, number, number]> = [[-2.5, 8, 26], [-0.7, 8, 24], [0.5, 9, 21], [2.1, 9, 23], [3.6, 7, 28], [1.3, 7, 28], [-1.6, 5, 30]];
  kinds.forEach(([a, l, r], k) => blade(a, l, r, k));
  return s;
}

// ---------------------------------------------------------------------------
// The table for three
// ---------------------------------------------------------------------------

export const TABLE_BOX: Box3 = SR.table;
/** As good as new. In front lies a game of patience that lacks one card, or one hand. */
export function buildTable(fertig: boolean): Surface {
  const b = SR.table;
  const s = surfaceFor([b]);
  table(
    s,
    b,
    (f) => {
      planks(f, 530, 8, 0.36);
      if (f.tag !== FACE.TOP) {
        f.alb = 0.28;
        return true;
      }
      if (f.u < 1 || f.v < 1 || f.u > f.w - 1 || f.v > f.h - 1) f.alb = 0.26;
      // Seven piles of cards, laid out with a ruler. The fifth one waits for the last card.
      const pile = Math.floor((f.u - 11) / 4.4);
      const cu = f.u - 11 - pile * 4.4 - 1.8;
      const cv = f.v - 28;
      if (pile >= 0 && pile < 7 && Math.abs(cu) < 1.7 && Math.abs(cv) < 2.7) {
        const da = fertig || pile !== 4;
        if (!da) {
          if (Math.abs(cu) > 1 || Math.abs(cv) > 2) f.alb = 0.56;
          return true;
        }
        paper(f, 0.98);
        if (Math.abs(cu) + Math.abs(cv) < 1.1) {
          f.mat = pile % 2 ? M.STEEL_DARK : M.RED_FLAT;
          f.alb = pile % 2 ? 0.2 : 0.6;
        }
      }
      return true;
    },
    (f) => (planks(f, 531, 30, 0.4), true),
  );
  return s;
}

/** `side`: where the back of the chair is. `name`: 1, 2, or the player. */
function chair(b: Box3, side: 'x0' | 'x1' | 'y1', name: '1' | '2' | 'SIE'): Surface {
  const [x0, y0, , x1, y1, z1] = b;
  const s = surfaceFor([b]);
  const wood: Shader = (f) => {
    if (name !== 'SIE') {
      planks(f, 540 + Number(name), 4, 0.5);
      // Chair 1 still has the film from the shop on its seat.
      if (name === '1' && f.tag === FACE.TOP && f.w > 4 && f.h > 4) f.alb += Math.floor((f.u + f.v) / 2) % 3 === 0 ? 0.42 : 0.16;
    } else {
      f.mat = M.GREEN_PAINT;
      f.alb = f.tag === FACE.TOP ? 0.44 : 0.38;
    }
    bevel(f, 0.18);
    return true;
  };
  for (const [lx, ly] of [[x0, y0], [x1 - 1.6, y0], [x0, y1 - 1.6], [x1 - 1.6, y1 - 1.6]]) s.box(lx, ly, 0, lx + 1.6, ly + 1.6, 11, wood);
  s.box(x0, y0, 11, x1, y1, 12.6, wood);
  // Chair 2 has a folded beer mat under one leg, to be on the safe side.
  if (name === '2') s.box(x0 - 0.8, y1 - 2.4, 0, x0 + 2.4, y1 + 0.8, 0.8, (f) => (paper(f, 0.95), true));
  const back: Box3 = side === 'x0' ? [x0, y0, 12.6, x0 + 1.8, y1, z1] : side === 'x1' ? [x1 - 1.8, y0, 12.6, x1, y1, z1] : [x0, y1 - 1.8, 12.6, x1, y1, z1];
  s.box(...back, (f) => {
    wood(f);
    if (f.tag === (side === 'y1' ? FACE.LEFT : FACE.RIGHT)) {
      if (f.v < 3.4 && f.u > 1.6 && f.u < f.w - 1.6) return false;
      if (sign(f, name, (f.w - (name.length * 4 - 1)) / 2, 10.4, 1)) {
        f.emi = C.S10;
        return true;
      }
    }
    return true;
  });
  return s;
}
export const buildChair1 = (): Surface => chair(SR.chair1, 'x0', '1');
export const buildChair2 = (): Surface => chair(SR.chair2, 'x1', '2');
export const buildChairSie = (): Surface => chair(SR.chairSie, 'y1', 'SIE');

export const KISTE_BOX: Box3 = SR.kiste;
/** Closed, the gripper with the key held out, the key pulled back again, and the gripper with the badge. */
export type KisteState = 'zu' | 'hin' | 'her' | 'ausweis';
/** A wooden box with a sign, and a small gripper that lives in it. */
export function buildKiste(state: KisteState): Surface {
  const [x0, y0, z0, x1, y1, z1] = SR.kiste;
  const s = surfaceFor([[x0 - 6, y0 - 8, z0, x1 + 4, y1 + 10, z1 + 18]]);
  const open = state !== 'zu';
  const lid = z1 - 3.4;
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  // The sign stands behind the box, like the one at a counter.
  for (const px of [mx - 13, mx + 12]) s.box(px, y0 - 6, z0, px + 1.2, y0 - 5, z1 + 8, (f) => (steel(f, 0.8, 556), true));
  s.box(mx - 17.5, y0 - 5.4, z1 + 7, mx + 17.5, y0 - 4.4, z1 + 16, (f) => {
    f.mat = M.GREEN_PAINT;
    f.alb = 0.4;
    if (f.tag === FACE.LEFT && sign(f, 'RÜCKGABE', 2, 7.2, 1)) f.emi = C.WHITE;
    return true;
  });
  s.box(x0, y0, z0, x1, y1, lid, (f) => {
    planks(f, 550, 5, 0.6);
    if (f.tag === FACE.TOP) {
      f.alb = f.u < 1.4 || f.v < 1.4 || f.u > f.w - 1.4 || f.v > f.h - 1.4 ? 0.7 : 0.1;
      return true;
    }
    if (f.tag === FACE.LEFT && (f.u < 1.6 || f.u > f.w - 1.6)) {
      steel(f, 0.5, 551);
      return true;
    }
    return true;
  });
  const top: Shader = (f) => {
    planks(f, 552, 5, 0.42);
    if (f.u < 1.6 || f.u > f.w - 1.6) steel(f, 0.4, 553);
    bevel(f, 0.12);
    return true;
  };
  if (!open) {
    s.box(x0 - 0.5, y0 - 0.5, lid, x1 + 0.5, y1 + 0.5, z1, top);
    return s;
  }
  // The lid leans back, and out of the dark comes the arm.
  s.quad({ x: x0, y: y0, z: lid }, { x: x1 - x0, y: 0, z: 0 }, { x: 0, y: -4, z: 10 }, top, FACE.LEFT);
  const metal = (alb: number): Shader => (f) => (steel(f, alb, 557), bevel(f, 0.2), true);
  const h = lid + (state === 'her' ? 15 : state === 'hin' ? 9 : 11);
  const reach = state === 'hin' ? y1 + 6 : state === 'her' ? my + 3 : y1 + 1;
  s.cylV(mx, my - 3, 1.5, lid - 2, h, metal(0.72));
  s.box(mx - 1.1, my - 4, h, mx + 1.1, reach, h + 2, metal(0.86));
  s.box(mx - 2, my - 5, h - 0.8, mx + 2, my - 1, h + 2.8, metal(0.5));
  // Two fingers …
  for (const d of [-2.4, 1.4]) s.box(mx + d, reach - 1, h - 3, mx + d + 1, reach + 1, h + 0.6, metal(0.95));
  const gold: Shader = (f) => ((f.mat = M.HAZARD), (f.alb = 1), (f.emi = f.tag === FACE.LEFT ? C.AMBER : C.OCHRE), true);
  if (state === 'ausweis') {
    // … and what they hold now: a card with a stripe and a very bad photo.
    s.box(mx - 5, reach + 0.6, h - 8, mx + 5, reach + 1.4, h - 1.4, (f) => {
      paper(f, 0.98);
      if (f.tag !== FACE.LEFT) return true;
      if (f.v > 5) return gold(f);
      f.emi = C.WHITE;
      if (inRect(f, 1, 1, 4, 4.4)) f.emi = f.v > 2.6 && f.u > 1.8 && f.u < 3.4 ? C.PEACH : C.S6;
      else if (f.u > 5 && f.u < 9 && (Math.floor(f.v) === 1 || Math.floor(f.v) === 3)) f.emi = C.S7;
      return true;
    });
    return s;
  }
  // … and what they hold: a key as long as the arm is wide, with a tag on it.
  const kz = h - 4;
  for (const [u, v, w, hh] of [[-2, 0, 4, 1.2], [-2, 2.8, 4, 1.2], [-2, 0, 1.2, 4], [0.8, 0, 1.2, 4], [-0.6, -6, 1.2, 6], [0.6, -5.8, 1.8, 1.2], [0.6, -3.6, 1.4, 1.2]]) s.box(mx + u, reach + 0.4, kz + v, mx + u + w, reach + 1.6, kz + v + hh, gold);
  return s;
}

export const LAMP_BOX: Box3 = [SR.lamp.x - 8, SR.lamp.y - 8, SR.lamp.z - 2, SR.lamp.x + 8, SR.lamp.y + 8, SR.lamp.top];
/** The lamp over the table. `on` follows its loose contact. */
export function buildLamp(on: boolean): Surface {
  const { x, y, z, top } = SR.lamp;
  const s = surfaceFor([[x - 9, y - 9, z - 3, x + 9, y + 9, top]]);
  s.cylV(x, y, 0.5, z + 8, top, (f) => {
    f.mat = M.RUBBER;
    f.alb = 0.3;
    return true;
  }, false);
  s.cylV(x, y, 1.8, z + 6.4, z + 9, (f) => (steel(f, 0.9, 560), true));
  for (let i = 0; i < 5; i++) {
    const r = 7.6 - i * 1.25;
    s.cylV(x, y, r, z + i * 1.3, z + (i + 1) * 1.3, (f) => {
      // The shade is lit by nothing but its own bulb, so it carries its own colours.
      f.mat = M.GREEN_PAINT;
      f.alb = 0.5;
      const side = f.tag === TAG.CYL_SIDE ? f.x - f.y - (x - y) : 0;
      if (f.tag !== TAG.CYL_SIDE) f.emi = C.G2;
      else f.emi = i === 0 && f.v < 1 ? (on ? C.PEACH : C.S7) : side < -r * 0.3 ? C.G1 : side > r * 0.9 ? C.G1 : C.G2;
      return true;
    });
  }
  s.cylV(x, y, 2.6, z - 2, z, (f) => {
    f.mat = M.PAPER;
    f.alb = 0.4;
    if (on) f.emi = f.v < 1 ? C.PEACH : C.WHITE;
    return true;
  }, false);
  return s;
}

// ---------------------------------------------------------------------------
// The doorframe one comes in through (front edge, so it stands in front of everything)
// ---------------------------------------------------------------------------

const d = SR.door;
export const GATE_BOXES = {
  a: [d.x0 - 5, W - 5, 0, d.x0, W, d.h + 7] as Box3,
  b: [d.x1, W - 5, 0, d.x1 + 5, W, d.h + 7] as Box3,
  top: [d.x0, W - 5, d.h, d.x1, W, d.h + 7] as Box3,
};
export function buildGatePart(k: keyof typeof GATE_BOXES): Surface {
  const b = GATE_BOXES[k];
  const s = surfaceFor([b]);
  s.box(...b, (f) => {
    darkPaint(f, 0.4, 570);
    if (f.tag === FACE.LEFT) {
      if (k === 'top') {
        if (sign(f, 'GANG', (f.w - 15) / 2, f.h - 1, 0.95)) return true;
      } else if (f.v < 16) hazard(f, 6, 571);
    }
    bevel(f, 0.25);
    return true;
  });
  return s;
}

/** Your picture in the last frame (after all seven complaints): PERSONAL DES MONATS, November. */
export const FOTO_BOX: Box3 = [0, SR.frames.y1 - frameAt(10).u - 7.4, SR.frames.z0 + frameAt(10).v, 1.2, SR.frames.y1 - frameAt(10).u, SR.frames.z0 + frameAt(10).v + 11];
export function buildFoto(): Surface {
  const s = surfaceFor([FOTO_BOX]);
  const [, y0, z0, , y1, z1] = FOTO_BOX;
  s.quad({ x: 0.3, y: y1 - 1, z: z0 + 3.4 }, { x: 0, y: -(y1 - y0 - 2), z: 0 }, { x: 0, y: 0, z: z1 - z0 - 4.4 }, (f) => {
    f.mat = M.GREEN_PAINT;
    f.alb = 0.34;
    const du = f.u - 2.9;
    if (Math.hypot(du, f.v - 4.1) < 1.4) {
      f.mat = M.SKIN;
      f.alb = 0.9;
    } else if (f.v < 2.6 && Math.abs(du) < 2.1) {
      f.mat = M.WOOD;
      f.alb = 0.8;
    }
    return true;
  }, FACE.RIGHT);
  return s;
}

export const SRK = {
  bg: 'sr.bg',
  lockers: 'sr.lockers',
  neben: 'sr.neben',
  kal0: 'sr.kal0',
  kal1: 'sr.kal1',
  counter: 'sr.counter',
  coffee0: 'sr.coffee0',
  coffee1: 'sr.coffee1',
  radio: 'sr.radio',
  hooks: 'sr.hooks',
  pipe0: 'sr.pipe0',
  pipe1: 'sr.pipe1',
  plant0: 'sr.plant0',
  plant1: 'sr.plant1',
  table0: 'sr.table0',
  table1: 'sr.table1',
  chair1: 'sr.chair1',
  chair2: 'sr.chair2',
  chairSie: 'sr.chairSie',
  kiste: (state: KisteState) => `sr.kiste.${state}`,
  lampOn: 'sr.lampOn',
  lampOff: 'sr.lampOff',
  gateA: 'sr.gateA',
  gateB: 'sr.gateB',
  gateTop: 'sr.gateTop',
  foto: 'sr.foto',
} as const;

export function pausenraumJobs(): BakeJob[] {
  return [
    { key: SRK.bg, build: buildPausenraumBg },
    { key: SRK.lockers, build: buildLockers },
    { key: SRK.neben, build: buildNebenstelle },
    { key: SRK.kal0, build: () => buildCalendar(false) },
    { key: SRK.kal1, build: () => buildCalendar(true) },
    { key: SRK.counter, build: buildCounter },
    { key: SRK.coffee0, build: () => buildCoffee(false) },
    { key: SRK.coffee1, build: () => buildCoffee(true) },
    { key: SRK.radio, build: buildRadio },
    { key: SRK.hooks, build: buildHooks },
    { key: SRK.pipe0, build: () => buildPipe(false) },
    { key: SRK.pipe1, build: () => buildPipe(true) },
    { key: SRK.plant0, build: () => buildPlant(false) },
    { key: SRK.plant1, build: () => buildPlant(true) },
    { key: SRK.table0, build: () => buildTable(false) },
    { key: SRK.table1, build: () => buildTable(true) },
    { key: SRK.chair1, build: buildChair1 },
    { key: SRK.chair2, build: buildChair2 },
    { key: SRK.chairSie, build: buildChairSie },
    ...(['zu', 'hin', 'her', 'ausweis'] as const).map((st) => ({ key: SRK.kiste(st), build: () => buildKiste(st) })),
    { key: SRK.lampOn, build: () => buildLamp(true) },
    { key: SRK.lampOff, build: () => buildLamp(false) },
    { key: SRK.gateA, build: () => buildGatePart('a') },
    { key: SRK.gateB, build: () => buildGatePart('b') },
    { key: SRK.gateTop, build: () => buildGatePart('top') },
    { key: SRK.foto, build: buildFoto },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: SR_LIGHTING,
  items: () => [
    { key: SRK.bg, build: buildPausenraumBg, bg: true },
    { key: SRK.lockers, build: buildLockers, box: B(LOCKERS_BOX) },
    { key: SRK.neben, build: buildNebenstelle, box: B(NEBEN_BOX) },
    { key: SRK.kal0, build: () => buildCalendar(false), box: B(CALENDAR_BOX) },
    { key: SRK.counter, build: buildCounter, box: B(COUNTER_BOX) },
    { key: SRK.coffee1, build: () => buildCoffee(true), box: B(COFFEE_BOX) },
    { key: SRK.radio, build: buildRadio, box: B(RADIO_BOX) },
    { key: SRK.hooks, build: buildHooks, box: B(HOOKS_BOX) },
    { key: SRK.pipe0, build: () => buildPipe(false), box: B(PIPE_BOX) },
    { key: SRK.plant0, build: () => buildPlant(true), box: B(PLANT_BOX) },
    { key: SRK.table0, build: () => buildTable(false), box: B(TABLE_BOX) },
    { key: SRK.chair1, build: buildChair1, box: B(SR.chair1) },
    { key: SRK.chair2, build: buildChair2, box: B(SR.chair2) },
    { key: SRK.chairSie, build: buildChairSie, box: B(SR.chairSie) },
    { key: SRK.kiste('zu'), build: () => buildKiste('zu'), box: B(KISTE_BOX) },
    { key: SRK.lampOn, build: () => buildLamp(true), box: B(LAMP_BOX) },
    { key: SRK.gateA, build: () => buildGatePart('a'), box: B(GATE_BOXES.a) },
    { key: SRK.gateB, build: () => buildGatePart('b'), box: B(GATE_BOXES.b) },
    { key: SRK.gateTop, build: () => buildGatePart('top'), box: B(GATE_BOXES.top) },
    { key: SRK.foto, build: buildFoto, box: B(FOTO_BOX) },
  ],
};
