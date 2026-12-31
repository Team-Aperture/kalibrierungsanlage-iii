/**
 * Art for chapter 2, place 2 – PRÜFSTRECKE (Ebene 0). Where H1-HATZZ walked before
 * anybody else was let in: two mirrored lanes, a control desk with one stick for two
 * keys, and the things the Vorab-Lauf left behind – the first [ MENÜ ] button (hand-made),
 * the board that once said something else than it meant, a very long tally.
 */

import { VL, type Box3 } from '../../../content/rooms/k2.layout';
import { fbm, hash2 } from '../../../core/rng';
import { bevel, darkPaint, hazard, steel } from '../../shaders';
import { buildShell, cardboard, cladding, crate, lamp, lighting, panels, plates, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';
import { liftFrame, liftOpenings } from '../../umlauf';

const { L, W, H } = VL;
const LN = VL.lanes;

export const VL_LIGHTING: Record<string, LightingState> = {
  test: lighting('test', 0.4, [
    spot(184, 80, 104, [0, 0, -1], 170, 1.5, 'neutral', 0.7, 0.3),
    spot(184, 128, 104, [0, 0, -1], 170, 1.5, 'neutral', 0.7, 0.3),
    lamp(46, 34, 72, 100, 1.1, 'neutral'),
    lamp(180, 16, 84, 150, 1.0, 'neutral'),
    lamp(270, 24, 70, 90, 0.8, 'amber'),
    lamp(20, 120, 80, 110, 1.0, 'neutral'),
    lamp(83, 104, 40, 60, 0.7, 'amber'),
    lamp(285, 104, 56, 70, 0.8, 'amber'),
    lamp(200, 340, 130, 440, 0.42, 'cold', { wrap: 0.85 }),
  ]),
};

const TILE = 20;

const floorShader: Shader = (f) => {
  plates(f, 26, 2201, 0.42);
  const x = f.x - LN.x0;
  const long = LN.x1 - LN.x0;
  for (const [k, lane] of [LN.a, LN.b].entries()) {
    if (f.x < LN.x0 - 4 || f.x > LN.x1 + 4 || f.y < lane.y0 - 4 || f.y > lane.y1 + 4) continue;
    const inside = x > 0 && x < long && f.y > lane.y0 && f.y < lane.y1;
    if (!inside) {
      // Raised rim in the colour of its key.
      f.mat = k ? M.GREEN_PAINT : M.COPPER;
      f.alb = 0.56 + (Math.floor((f.x + f.y) / 6) % 2 ? 0.12 : 0);
      return true;
    }
    cladding(f, TILE, 18, 2202 + k, 0.62);
    f.mat = M.COLD;
    const i = Math.floor(x / TILE);
    const j = Math.floor((f.y - lane.y0) / 18);
    const u = x - i * TILE;
    const v = f.y - lane.y0 - j * 18;
    f.alb = 0.5 + (hash2(i, k ? 1 - j : j, 2203) - 0.5) * 0.08;
    if (u < 1 || v < 1) f.alb = 0.2;
    // Little arrows: the front lane is the mirror image of the back one.
    const up = k ? v : 18 - v;
    if ((i === 2 || i === 5) && j === (k ? 1 : 0) && Math.abs(u - 10) < (up - 5) * 0.6 && up > 5 && up < 10) f.alb = 0.85;
    // Goal field at the end.
    if (i === long / TILE - 1) {
      f.mat = (Math.floor(u / 5) + Math.floor(v / 4.5)) % 2 ? M.PAPER : M.STEEL_DARK;
      f.alb = (Math.floor(u / 5) + Math.floor(v / 4.5)) % 2 ? 0.8 : 0.2;
    }
    if (fbm(f.x * 0.12, f.y * 0.12, 2204, 3) > 0.68) f.alb -= 0.1;
    return true;
  }
  // The mirror line.
  const mid = (LN.a.y1 + LN.b.y0) / 2;
  if (Math.abs(f.y - mid) < 0.9 && x > -4 && x < long + 4 && Math.floor(x / 8) % 2 === 0) {
    f.mat = M.PAPER;
    f.alb = 0.9;
    return true;
  }
  // Skid marks at the start: somebody pressed "go" before the other one was ready.
  if (x < 0 && x > -20 && (Math.abs(f.y - 128) < 1 || Math.abs(f.y - 132) < 1) && hash2(Math.floor(x), 3, 2205) > 0.3) {
    f.mat = M.RUBBER;
    f.alb = 0.1;
  }
  return true;
};

/** Tally of attempts: bundles of five, with the later ones getting more careless. */
function tally(f: Frag): boolean {
  const b = VL.tally;
  const u = f.x - b.x0;
  const v = f.z - b.z0;
  const w = b.x1 - b.x0;
  const h = b.z1 - b.z0;
  if (u < 0 || v < 0 || u > w || v > h) return false;
  f.mat = M.STEEL_DARK;
  f.alb = 0.3 + (fbm(u * 0.2, v * 0.2, 2210, 2) - 0.5) * 0.1;
  if (u < 1 || v < 1 || u > w - 1 || v > h - 1) {
    f.mat = M.WOOD;
    f.alb = 0.6;
    return true;
  }
  const c = Math.floor((u - 3) / 9);
  const r = Math.floor((v - 2) / 7);
  const lu = u - 3 - c * 9;
  const lv = v - 2 - r * 7;
  if (c < 0 || c > 3 || r < 0 || r > 3 || (r === 0 && c > 1)) return true;
  const wob = (hash2(c, r, 2211) - 0.5) * (4 - r) * 0.5;
  const bar = [1, 2.6, 4.2, 5.8].some((q) => Math.abs(lu - q - (lv - 2.5) * wob * 0.2) < 0.5) && lv > 0.6 && lv < 5.4;
  const cross = Math.abs(lv - 0.8 - lu * 0.66) < 0.6 && lu < 7;
  if (bar || cross) {
    f.mat = M.PAPER;
    f.alb = 0.95;
  }
  return true;
}

/** "Da fehlen Fragmente": an enamel board, and what a pencil added to it. */
function fragmentBoard(f: Frag): boolean {
  const b = VL.board;
  const u = f.x - b.x0;
  const v = f.z - b.z0;
  const w = b.x1 - b.x0;
  const h = b.z1 - b.z0;
  if (u < 0 || v < 0 || u > w || v > h) return false;
  f.mat = M.PAPER;
  f.alb = 0.86;
  if (u < 1 || v < 1 || u > w - 1 || v > h - 1) {
    f.alb = 0.4;
    return true;
  }
  if (v > h - 9) {
    f.mat = M.RED_PAINT;
    f.alb = 0.5;
    sign(f, 'FRAGMENTE', b.x0 + 8, b.z1 - 2, 1);
    return true;
  }
  if (sign(f, 'DA FEHLEN', b.x0 + 5, b.z1 - 12, 0.15, M.STEEL_DARK)) return true;
  if (sign(f, 'NOCH ZWEI', b.x0 + 5, b.z1 - 19, 0.15, M.STEEL_DARK)) return true;
  // The magnet row: seven holders, two empty.
  if (v > 3 && v < 10) {
    const i = Math.floor((u - 3) / 6.6);
    const lu = u - 3 - i * 6.6;
    if (i >= 0 && i < 7 && lu < 5) {
      const empty = i === 2 || i === 5;
      f.mat = empty ? M.STEEL_DARK : M.GREEN_FLAT;
      f.alb = empty ? (lu < 0.8 || lu > 4.2 || v < 3.8 || v > 9.2 ? 0.4 : 0.9) : 0.62;
      if (empty && !(lu < 0.8 || lu > 4.2 || v < 3.8 || v > 9.2)) {
        f.mat = M.PAPER;
        f.alb = 0.7;
      }
    }
  }
  return true;
}

/** "Einer davon stimmt nicht" – and the correction underneath. */
function notice(f: Frag): boolean {
  const b = VL.notice;
  const u = f.x - b.x0;
  const v = f.z - b.z0;
  const w = b.x1 - b.x0;
  const h = b.z1 - b.z0;
  if (u < 0 || v < 0 || u > w || v > h) return false;
  f.mat = M.HAZARD;
  f.alb = 0.84;
  const edge = Math.min(u, v, w - u, h - v);
  if (edge < 2.4) {
    hazard(f, 6, 2220);
    return true;
  }
  if (sign(f, 'EINER DAVON', b.x0 + 13, b.z1 - 4, 0.12, M.STEEL_DARK)) return true;
  if (sign(f, 'STIMMT NICHT', b.x0 + 11, b.z1 - 11, 0.12, M.STEEL_DARK)) return true;
  // A strip of tape with handwriting.
  if (v > 5 && v < 14 && u > 10 && u < w - 10) {
    f.mat = M.PAPER;
    f.alb = 0.94;
    if (sign(f, 'ES WAREN 2', b.x0 + 15, b.z0 + 12, 0.6, M.RED_FLAT)) return true;
  }
  return true;
}

const backShader: Shader = (f) => {
  if (liftFrame(f, 'EBENE 0')) return true;
  if (tally(f) || fragmentBoard(f) || notice(f)) return true;
  if (sign(f, 'PRÜFSTRECKE', 100, 100, 0.95)) return true;
  if (sign(f, 'VORAB-LAUF', 158, 100, 0.8, M.HAZARD)) return true;
  if (f.z > 24) cladding(f, 34, 32, 2230, 0.47);
  else panels(f, { seed: 2231, base: 0.44, dado: 24, rust: 0.05, top: 24, w: 34 });
  if (Math.abs(f.z - 24) < 1) {
    f.mat = M.HAZARD;
    f.alb = 0.7;
  }
  return true;
};

const leftShader: Shader = (f) => {
  // Two doors of test chambers: 12 and 14. There is no 13, and nobody noticed for years.
  const d = VL.doors;
  for (const [i, y0] of [d.y0, d.y0 + 20].entries()) {
    const y1 = y0 + 15;
    if (f.y > y0 && f.y < y1 && f.z < d.h) {
      const u = y1 - f.y;
      darkPaint(f, 0.46, 2240 + i);
      if (u < 1 || u > 14 || f.z > d.h - 1) f.alb = 0.18;
      else if (f.z > 24 && f.z < 34 && u > 2 && u < 13) {
        f.mat = M.PAPER;
        f.alb = 0.8;
        if (sign(f, i ? '12' : '14', W - y1 + 4, 32, 0.15, M.STEEL_DARK)) return true;
      } else if (Math.abs(f.z - 18) < 1 && u > 10 && u < 13) f.alb = 0.95;
      else if (f.z < 7) hazard(f, 6, 2242);
      return true;
    }
  }
  // The arm's own wall plate; for years nobody has seen it, because of the shelf.
  const ay = VL.shelf[4] - f.y;
  if (ay > 0 && ay < 12 && f.z > 25 && f.z < 43) {
    steel(f, 0.62, 2243);
    if (ay < 1 || ay > 11 || f.z < 26 || f.z > 42) f.alb = 0.3;
    else if (Math.hypot(((ay + 3) % 6) - 3 + 0, ((f.z - 25 + 4) % 14) - 4) < 0.9) f.alb = 0.15;
    return true;
  }
  // The lettering sits over the two doors and moves with them (see VL.doors).
  if (sign(f, 'KAMMERN', W - VL.doors.y0 - 34, 58, 0.8)) return true;
  if (f.z > 24) cladding(f, 34, 32, 2232, 0.45);
  else panels(f, { seed: 2233, base: 0.42, dado: 24, rust: 0.06, top: 24, w: 34 });
  if (Math.abs(f.z - 24) < 1) {
    f.mat = M.HAZARD;
    f.alb = 0.7;
  }
  return true;
};

export function buildVorabBg(): Surface {
  const s = buildShell({ L, W, H, floor: floorShader, back: backShader, left: leftShader, openings: liftOpenings() });
  // Low posts and shutters on the lanes (the real course is in the panel; this is the building).
  for (const [k, lane] of [LN.a, LN.b].entries()) {
    const y = (n: number) => (k ? lane.y1 - n : lane.y0 + n);
    for (const [i, n] of [[1.5, 27], [3.5, 9], [4.5, 27], [6.5, 9]]) {
      const cx = LN.x0 + i * TILE;
      const cy = y(n);
      s.cylV(cx, cy, 3.2, 0, 7, (f) => {
        f.mat = f.tag === TAG.CYL_SIDE && f.v > 3 && f.v < 5 ? (k ? M.GREEN_FLAT : M.AMBER_FLAT) : M.STEEL;
        f.alb = f.mat === M.STEEL ? 0.6 : 0.6;
        return true;
      });
    }
  }
  return s;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export const DESK_BOX: Box3 = VL.desk;
export function buildDesk(): Surface {
  const b = VL.desk;
  const s = surfaceFor([[b[0], b[1], 0, b[3], b[4], b[5] + 14]]);
  s.box(b[0] + 2, b[1] + 2, 0, b[3] - 2, b[4] - 2, 18, (f) => {
    darkPaint(f, 0.42, 2250);
    if (f.tag !== FACE.TOP && f.v < 5) hazard(f, 6, 2251);
    bevel(f, 0.2);
    return true;
  });
  s.box(b[0], b[1], 18, b[3], b[4], b[5], (f) => {
    steel(f, 0.6, 2252);
    if (f.tag === FACE.TOP) {
      const u = f.u - 9;
      const v = f.v - 12;
      // One cross for two keys.
      if ((Math.abs(u) < 1.6 && Math.abs(v) < 6) || (Math.abs(v) < 1.6 && Math.abs(u) < 6)) f.alb = 0.2;
      if (Math.hypot(f.u - 4, f.v - 3.5) < 1.6) {
        f.mat = M.AMBER_FLAT;
        f.alb = 0.7;
      }
      if (Math.hypot(f.u - 14, f.v - 3.5) < 1.6) {
        f.mat = M.GREEN_FLAT;
        f.alb = 0.9;
      }
      if (f.v > 19.5 && f.v < 22.5 && f.u > 3 && f.u < 15) {
        f.mat = M.PAPER;
        f.alb = 0.8;
      }
    }
    bevel(f, 0.3);
    return true;
  });
  s.box(b[0] + 8, b[1] + 11, b[5], b[0] + 10, b[1] + 13, b[5] + 7, (f) => (steel(f, 0.8, 2253), true));
  s.cylV(b[0] + 9, b[1] + 12, 2.4, b[5] + 7, b[5] + 11, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = f.tag === TAG.CYL_SIDE ? 0.52 : 0.8;
    return true;
  });
  return s;
}

export const PRESS_BOX: Box3 = VL.press;
/** The stamp press that gives out the Prüfsiegel. */
export function buildPress(): Surface {
  const b = VL.press;
  const s = surfaceFor([[b[0], b[1], 0, b[3], b[4], 46]]);
  s.box(b[0], b[1], 0, b[3], b[4], 14, (f) => {
    darkPaint(f, 0.4, 2260);
    if (f.tag === FACE.LEFT && f.v > 3 && f.v < 11 && f.u > 0.6 && f.u < 25.4) {
      f.mat = M.PAPER;
      f.alb = 0.9;
      if (sign(f, 'SIEGEL', 1.6, 9.5, 0.1, M.STEEL_DARK)) return true;
      return true;
    }
    if (f.tag === FACE.TOP) {
      const d = Math.hypot(f.u - 13, f.v - 12);
      if (d < 6) f.alb = 0.12;
      else if (d < 7.4) f.alb = 0.8;
    }
    bevel(f, 0.25);
    return true;
  });
  s.box(b[0] + 1, b[1] + 1, 14, b[0] + 5, b[1] + 5, 36, (f) => (steel(f, 0.6, 2261), bevel(f, 0.2), true));
  s.box(b[3] - 5, b[1] + 1, 14, b[3] - 1, b[1] + 5, 36, (f) => (steel(f, 0.6, 2262), bevel(f, 0.2), true));
  s.box(b[0], b[1], 32, b[3], b[1] + 14, 42, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = f.tag === FACE.TOP ? 0.62 : 0.5;
    bevel(f, 0.2);
    return true;
  });
  s.cylV(b[0] + 13, b[1] + 12, 4.4, 24, 32, (f) => (steel(f, f.tag === TAG.CYL_SIDE ? 0.75 : 0.9, 2263), true));
  s.cylV(b[0] + 13, b[1] + 12, 6, 21, 24, (f) => (steel(f, 0.62, 2264), true));
  return s;
}

export const MENU_BOX: Box3 = VL.menu;
/** The very first [ MENÜ ] button: cardboard, felt pen, and it works. */
export function buildMenu(): Surface {
  const b = VL.menu;
  const s = surfaceFor([[b[0] - 2, b[1] - 2, 0, b[3] + 2, b[4] + 2, 40]]);
  s.box(b[0] + 1, b[1] + 1, 0, b[3] - 1, b[4] - 1, 16, (f) => {
    f.mat = M.COLD;
    f.alb = 0.56;
    if (f.v < 2) f.alb = 0.3;
    if (f.tag === FACE.LEFT && f.v > 6 && f.v < 12 && f.u > 2 && f.u < 10) {
      f.mat = M.COPPER;
      f.alb = Math.floor(f.v) % 2 ? 0.4 : 0.8;
    }
    bevel(f, 0.25);
    return true;
  });
  s.box(b[0], b[1], 16, b[3], b[4], 18, (f) => {
    f.mat = M.COLD;
    f.alb = 0.7;
    bevel(f, 0.3);
    return true;
  });
  // The button itself, standing up in a glass case.
  s.box(b[0] - 2, b[1] + 5, 19, b[3] + 2, b[1] + 8, 32, (f) => {
    f.mat = M.WOOD;
    f.alb = 0.72;
    if (f.tag === FACE.LEFT) {
      const edge = Math.min(f.u, f.v, f.w - f.u, f.h - f.v);
      if (edge > 1 && edge < 2) f.alb = 0.2;
      else if (sign(f, 'MENÜ', 1.5, 9.4, 0.1, M.STEEL_DARK)) return true;
    }
    return true;
  });
  return s;
}

export const SHELF_BOX: Box3 = VL.shelf;
/** The shelf that hides the Archivarm. Still. */
export function buildShelf(): Surface {
  const b = VL.shelf;
  const s = surfaceFor([b]);
  for (const y of [b[1], b[4] - 2]) s.box(b[0], y, 0, b[3], y + 2, b[5], (f) => (steel(f, 0.46, 2270), bevel(f, 0.25), true));
  for (const z of [4, 22, 40, 60]) s.box(b[0], b[1] + 2, z, b[3], b[4] - 2, z + 2, (f) => (steel(f, 0.52, 2271), bevel(f, 0.25), true));
  // Folders.
  for (const [r, z] of [6, 24, 42].entries()) {
    let y: number = b[1] + 3;
    let i = 0;
    while (y < b[4] - 7) {
      const t = 2.5 + hash2(i, r, 2272) * 2.5;
      const h = 11 + hash2(i, r, 2273) * 4;
      const col = hash2(i, r, 2274);
      if (col > 0.12) {
        s.box(b[0] + 2, y, z, b[3] - 1.5, y + t, z + h, (f) => {
          f.mat = col > 0.75 ? M.RED_PAINT : col > 0.5 ? M.GREEN_PAINT : col > 0.3 ? M.COLD : M.WOOD;
          f.alb = 0.42 + (f.tag === FACE.TOP ? 0.2 : 0);
          if (f.tag === FACE.RIGHT && f.v > h * 0.55 && f.v < h * 0.8) {
            f.mat = M.PAPER;
            f.alb = 0.8;
          }
          return true;
        });
      }
      y += t + 0.3;
      i++;
    }
  }
  return s;
}

/** The Archivarm peeking out from behind the shelf: joints, a three-finger gripper. `k` waves. */
export const ARM_BOX: Box3 = [0, VL.shelf[4], 0, 16, VL.shelf[4] + 22, 70];
export function buildArm(k: number): Surface {
  const s = surfaceFor([[0, VL.shelf[4] - 4, 20, 24, VL.shelf[4] + 34, 84]]);
  const y0 = VL.shelf[4] + 1;
  const joint = (x: number, y: number, z: number, r: number) =>
    s.box(x - r, y - r, z - r, x + r, y + r, z + r, (f) => {
      f.mat = M.COPPER;
      f.alb = f.tag === FACE.TOP ? 0.86 : 0.6;
      return true;
    });
  const bar = (a: [number, number, number], b: [number, number, number]) => {
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = a[0] + (b[0] - a[0]) * t;
      const y = a[1] + (b[1] - a[1]) * t;
      const z = a[2] + (b[2] - a[2]) * t;
      s.box(x - 1.3, y - 1.3, z - 1.3, x + 1.3, y + 1.3, z + 1.3, (f) => (steel(f, 0.72, 2280), true));
    }
  };
  const elbow: [number, number, number] = [9, y0 + 12, 46];
  const sway = [-5, 0, 5][k];
  const hand: [number, number, number] = [10, y0 + 12 + sway, 64 - Math.abs(sway) * 0.3];
  bar([2, y0 - 2, 34], elbow);
  bar(elbow, hand);
  joint(...elbow, 2.6);
  joint(...hand, 2.2);
  for (const d of [-3.4, 0, 3.4]) bar([hand[0], hand[1] + d * 0.4, hand[2] + 2], [hand[0], hand[1] + d + sway * 0.25, hand[2] + 8]);
  return s;
}

export const VCRATES_BOX: Box3 = VL.crates;
export function buildVCrates(): Surface {
  const s = surfaceFor([VCRATES_BOX]);
  crate(s, [22, 164, 0, 48, 188, 16], 2290, 'VORAB');
  cardboard(s, [26, 168, 16, 42, 184, 24], 2291);
  cardboard(s, [50, 172, 0, 60, 186, 9], 2292);
  return s;
}

export const VLK = {
  bg: 'vl.bg',
  desk: 'vl.desk',
  press: 'vl.press',
  menu: 'vl.menu',
  shelf: 'vl.shelf',
  arm0: 'vl.arm0',
  arm1: 'vl.arm1',
  arm2: 'vl.arm2',
  crates: 'vl.crates',
} as const;

export function vorablaufJobs(): BakeJob[] {
  return [
    { key: VLK.bg, build: buildVorabBg },
    { key: VLK.desk, build: buildDesk },
    { key: VLK.press, build: buildPress },
    { key: VLK.menu, build: buildMenu },
    { key: VLK.shelf, build: buildShelf },
    { key: VLK.arm0, build: () => buildArm(0) },
    { key: VLK.arm1, build: () => buildArm(1) },
    { key: VLK.arm2, build: () => buildArm(2) },
    { key: VLK.crates, build: buildVCrates },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: VL_LIGHTING,
  lift: true,
  liftT: 3,
  items: () => [
    { key: VLK.bg, build: buildVorabBg, bg: true },
    { key: VLK.desk, build: buildDesk, box: B(DESK_BOX) },
    { key: VLK.press, build: buildPress, box: B(PRESS_BOX) },
    { key: VLK.menu, build: buildMenu, box: B(MENU_BOX) },
    { key: VLK.shelf, build: buildShelf, box: B(SHELF_BOX) },
    { key: VLK.arm1, build: () => buildArm(2), box: B(ARM_BOX) },
    { key: VLK.crates, build: buildVCrates, box: B(VCRATES_BOX) },
  ],
};

