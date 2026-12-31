/**
 * Art for chapter 2, place 5 – DACH. Open air after a whole night of rooms: the letters
 * KALIBRIERUNGSANLAGE seen from behind, a water tank, two vents, a bench nobody ever sat
 * on, and beyond the parapet the country in the first light. In the state `morgen` the
 * sun stands behind the sign and throws every single letter across the roof.
 */

import { DA, type Box3 } from '../../../content/rooms/k2.layout';
import { fbm, hash2 } from '../../../core/rng';
import { bayer } from '../../dither';
import { textPixel, textWidth } from '../../font';
import { lamp, lighting, planks, sign, surfaceFor, type BakeJob } from '../../kit';
import type { Light, LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, hazard, seam, steel } from '../../shaders';
import { FACE, Surface, TAG, type Shader } from '../../surface';
import { buildPlate, PLATE_BOX } from './werkstatt';

const { L, W } = DA;
const SG = DA.sign;
const NAME = 'KALIBRIERUNGSANLAGE';
/** Letter size: the 3×5 font, enlarged. */
const PW = (SG.x1 - SG.x0) / (textWidth(NAME) + 1);
const PH = 4.6;

/** Is the point (x, z) of the sign's plane part of a letter? From behind everything is mirrored. */
export function letterAt(x: number, z: number): boolean {
  const lx = Math.floor((SG.x1 - x) / PW);
  const ly = Math.floor((SG.z0 + PH * 5 - z) / PH);
  return lx >= 0 && ly >= 0 && ly < 5 && textPixel(NAME, lx, ly);
}

const SUN = { x: 214, y: -640, z: 330 };
/** Shadows of the letters, of the frame, of the parapet. */
const throughSign = (x: number, y: number, z: number): number => {
  const t = (y - SG.y) / (y - SUN.y);
  const X = x + (SUN.x - x) * t;
  const Z = z + (SUN.z - z) * t;
  if (Z < DA.parapet + 2) return 0;
  if (Z > SG.z0 - 4 && Z < SG.z0 - 2) return 0.3;
  if (Z < SG.z0 + PH * 5 + 3 && X > SG.x0 - 4 && X < SG.x1 + 4 && Math.abs((((X - SG.x0) % 37) + 37) % 37) < 1.6) return 0.3;
  return letterAt(X, Z) ? 0.06 : 1;
};
const sun = (k: number): Light => lamp(SUN.x, SUN.y, SUN.z, 1700, k, 'amber', { wrap: 0.35, mask: throughSign });

/** The sign itself lights the roof in front of it. */
const neon = (k: number): Light[] => [96, 150, 204, 258].map((x) => lamp(x, 6, 40, 96, k, 'amber', { wrap: 0.5 }));

/** The rest plate is baked where it hung in the workshop (see PLATTE_OFF); only it is meant here. */
const onPlate = (x: number, y: number, z: number): number => (x > PLATE_BOX[0] - 1 && x < PLATE_BOX[3] + 1 && y > -1 && y < 4 && z > PLATE_BOX[2] - 1 && z < PLATE_BOX[5] + 1 ? 1 : 0);

export const DA_LIGHTING: Record<string, LightingState> = {
  nacht: lighting('nacht', 0.42, [
    ...neon(0.85),
    lamp(50, 60, 40, 70, 1.0, 'amber'),
    lamp(120, -300, 300, 900, 0.8, 'cold', { wrap: 0.8 }),
    lamp(52, 150, 40, 80, 0.5, 'neutral'),
  ]),
  morgen: lighting('morgen', 0.5, [
    ...neon(0.4),
    sun(2.5),
    lamp(120, -300, 300, 900, 0.7, 'cold', { wrap: 0.9 }),
    lamp(50, 60, 40, 70, 0.6, 'amber'),
    // What the wet roof throws back: enough to read by.
    lamp(127, 60, 40, 130, 1.5, 'neutral', { wrap: 0.4, mask: onPlate }),
  ]),
};

// ---------------------------------------------------------------------------
// The country around
// ---------------------------------------------------------------------------

export const SKY = { ox: -400, oy: -250, w: 860, h: 460 };
const HORIZON = -34;
export const BUS_STOP = { x: 226, y: 4 };
/** The road below, for headlights: x at a given height of the picture. */
export const roadAt = (y: number): number => 232 + Math.sin(y * 0.03) * 24 - (y - HORIZON) * 0.55;

/** What one sees over the parapets. `day` 0: the last hour of the night, 1: sunrise. */
export function roofSky(day: 0 | 1): { idx: Uint8Array; w: number; h: number; ox: number; oy: number } {
  const { ox, oy, w, h } = SKY;
  const idx = new Uint8Array(w * h);
  const night = [C.S1, C.S2, C.S2, C.S3, C.S4, C.S5, C.S6, C.S7];
  const dawn = [C.S3, C.S4, C.S5, C.S6, C.S7, C.S8, C.S9, C.PEACH, C.PEACH, C.AMBER];
  const sunX = 118;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = ox + i;
      const y = oy + j;
      const n = bayer(i, j);
      let c: number;
      if (y < HORIZON) {
        const t = 1 - (HORIZON - y) / 210;
        const ramp = day ? dawn : night;
        let v = Math.max(0, t) ** (day ? 1.7 : 2.4) * (ramp.length - 1);
        if (day) v += Math.max(0, 1 - Math.hypot((x - sunX) / 230, (y - HORIZON) / 70)) * 2.6;
        // Long flat clouds.
        const cl = fbm(x * 0.012, y * 0.05, 2701, 4);
        if (cl > 0.56 && y > HORIZON - 150) v += day ? (cl - 0.56) * 14 : -(cl - 0.56) * 7;
        c = ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v + n)))];
        if (!day && y < HORIZON - 24 && hash2(x, y, 2702) > 0.9972 && cl < 0.56) c = hash2(x, y, 2703) > 0.5 ? C.WHITE : C.S9;
        if (day) {
          const d = Math.hypot(x - sunX, y - HORIZON + 5);
          if (d < 13) c = d < 11 ? C.WHITE : C.PEACH;
        }
        const hill = HORIZON - 9 - Math.sin(x * 0.013 + 1) * 6 - fbm(x * 0.02, 1, 2704, 3) * 16;
        if (y > hill) c = day ? (n < 0.4 + (y - HORIZON + 8) * 0.08 ? C.S8 : C.S7) : n < 0.3 + (y - HORIZON + 8) * 0.06 ? C.S4 : C.S3;
      } else {
        // The forest from above, darker the nearer it is.
        const d = (y - HORIZON) / 190;
        const sz = 3 + d * 9;
        const tx = Math.floor(x / sz + (Math.floor(y / (sz * 0.6)) % 2) * 0.5);
        const ty = Math.floor(y / (sz * 0.6));
        const u = x / sz + (ty % 2) * 0.5 - tx - 0.5;
        const v = y / (sz * 0.6) - ty - 0.5;
        const crown = 1 - Math.hypot(u, v) * 1.7 + (hash2(tx, ty, 2705) - 0.5) * 0.5;
        const b = (day ? 2.6 : 1.7) * (1 - d * 0.75) + crown * (day ? 1.5 : 0.8) + (n - 0.5);
        c = (day ? [C.S1, C.G0, C.G0, C.G1, C.G1, C.G2] : [C.VOID, C.S1, C.S1, C.G0, C.S2, C.S3])[Math.max(0, Math.min(5, Math.round(b + (day ? 0.9 : 0.3))))];
        // Mist in the hollows.
        const mist = fbm(x * 0.014, y * 0.05, 2706, 3) - 0.5 - d * 0.5;
        if (mist > 0 && n < mist * (day ? 5 : 3)) c = day ? C.S8 : C.S5;
        // The road to the bus stop, and its lamp.
        const road = roadAt(y);
        const rw = 1.2 + d * 9;
        if (Math.abs(x - road) < rw) c = Math.abs(x - road) < rw * 0.1 && Math.floor(y / 5) % 2 ? (day ? C.S9 : C.S7) : day ? C.S6 : C.S4;
        // Kühlteich KB 4.
        const pd = Math.hypot((x + 196) / 74, (y - 18) / 15);
        const wob = fbm(x * 0.05, y * 0.2, 2707, 2) * 0.24;
        if (pd + wob < 1.08) {
          const k = 1 - Math.abs(y - 18) / 18;
          // By day the pond is orange, as the text at the parapet says (peach and blue-grey made it pale pink).
          c = day ? (n < 0.35 + k * 0.4 ? C.PEACH : C.AMBER) : n < 0.3 + k * 0.2 ? C.S6 : C.S5;
          if (hash2(Math.floor(x / 5), y, 2708) > 0.8) c = day ? C.WHITE : C.S7;
          if (pd + wob > 0.98) c = C.S2;
          // Somebody very large is up early.
          const bx = x + 178;
          const by = y - 21;
          // … and the catfish has turned orange with it. Only a hat, if he wears one, stays black (see the room).
          if (by <= 0 && by > -3.4 + (bx * bx) / 34 && Math.abs(bx) < 11) c = day ? C.OCHRE : C.S1;
          const ring = Math.abs(Math.hypot(bx / 2.6, by) - 7.4);
          if (ring < 0.5) c = day ? C.WHITE : C.S8;
        }
        // Bus stop: shelter, lamp, nobody waiting.
        const sx = x - BUS_STOP.x;
        const sy = y - BUS_STOP.y;
        if (Math.hypot(sx, sy) < 9 && n < 0.34 - Math.hypot(sx, sy) * 0.03) c = C.OCHRE;
        if (sx > 2 && sx < 12 && sy > -1 && sy < 6) c = sy < 0.5 ? C.S7 : sx < 3 || sx > 11 ? C.S5 : C.BR2;
        if (Math.abs(sx) < 0.6 && sy > -5 && sy < 6) c = C.S6;
        if (Math.hypot(sx, sy + 5) < 1.5) c = C.PEACH;
        // Towards the lower edge the slope falls away into the dark.
        const fade = (y - 96) / 84;
        if (fade > 0 && n < fade) c = fade > 0.62 || !day ? C.VOID : C.G0;
        if (fade > 0.9) c = C.VOID;
      }
      const wing = y > HORIZON ? wingAt(x, y, day, n) : null;
      idx[j * w + i] = wing ?? c;
    }
  return { idx, w, h, ox, oy };
}

/** Flügel C: a low building of the same firm, further down in the forest. It has been closed for years. */
const WING = { x: 262, y: 26, a: 46, b: 14, h: 9 };
/** The window in it that is not quite as dark as the others (screen position). */
export const WING_WINDOW = { x: WING.x + 31 - WING.b, y: WING.y + (31 + WING.b) / 2 - 6 };
function wingAt(px: number, py: number, day: 0 | 1, n: number): number | null {
  const x = px + 0.5 - WING.x;
  const y = py + 0.5 - WING.y;
  const { a, b, h } = WING;
  const pick = (dark: number, light: number, v: number): number => (n < v ? light : dark);
  const X = x / 2 + y + h;
  const Y = y + h - x / 2;
  if (X >= 0 && X < a && Y >= 0 && Y < b) return X < 1 || Y < 1 || X > a - 1 || Y > b - 1 ? (day ? C.S8 : C.S5) : pick(day ? C.S5 : C.S2, day ? C.S6 : C.S3, 0.4);
  const lx = x + b;
  const lz = (lx + b) / 2 - y;
  if (lx >= 0 && lx < a && lz >= 0 && lz < h) {
    if (lz > 3 && lz < 7 && lx % 6 > 2 && lx % 6 < 5) return day ? C.S3 : C.VOID;
    return pick(day ? C.BR1 : C.S1, day ? C.BR2 : C.BR0, 0.55);
  }
  const ry = a - x;
  const rz = (a + ry) / 2 - y;
  if (ry >= 0 && ry < b && rz >= 0 && rz < h) return pick(day ? C.BR2 : C.BR0, day ? C.BR3 : C.BR1, 0.4);
  return null;
}

// ---------------------------------------------------------------------------
// Roof
// ---------------------------------------------------------------------------

const floorShader: Shader = (f) => {
  // Bitumen sheets with a sprinkling of gravel, patched, and the patches patched.
  f.mat = M.STEEL_DARK;
  const sheet = Math.floor(f.y / 27);
  f.alb = 0.52 + (hash2(sheet, 1, 2710) - 0.5) * 0.08 + (fbm(f.x * 0.04, f.y * 0.04, 2711, 3) - 0.5) * 0.2 + (hash2(Math.floor(f.x), Math.floor(f.y), 2712) - 0.5) * 0.16;
  const v = f.y - sheet * 27;
  if (v < 0.9) f.alb = 0.24;
  else if (v < 2) f.alb += 0.1;
  for (const [x0, y0, x1, y1] of [[150, 96, 190, 122], [60, 84, 84, 104], [196, 152, 226, 170]]) {
    if (f.x > x0 && f.x < x1 && f.y > y0 && f.y < y1) {
      f.alb = 0.4 + (fbm(f.x * 0.1, f.y * 0.1, 2713, 2) - 0.5) * 0.12;
      if (f.x < x0 + 1 || f.x > x1 - 1 || f.y < y0 + 1 || f.y > y1 - 1) f.alb = 0.2;
    }
  }
  // Puddles keep a piece of the sky.
  const p = fbm(f.x * 0.028 + 3, f.y * 0.04, 2714, 3);
  if (p > 0.63 && f.x > 60 && f.y > 58) {
    f.mat = M.PAPER;
    f.alb = p > 0.645 ? 0.62 + (hash2(Math.floor(f.x / 4), Math.floor(f.y), 2715) > 0.8 ? 0.2 : 0) : 0.2;
  }
  // Painted ring around the hatch, and an arrow somebody drew with chalk.
  const h = DA.hatch;
  if (f.x > h[0] - 5 && f.x < h[3] + 5 && f.y > h[1] - 5 && f.y < h[4] + 5 && !(f.x > h[0] - 1 && f.x < h[3] + 1 && f.y > h[1] - 1 && f.y < h[4] + 1)) {
    if (fbm(f.x * 0.3, f.y * 0.3, 2716, 2) < 0.7) hazard(f, 8, 2717);
  }
  return true;
};

const brick: Shader = (f) => {
  f.mat = M.RUST;
  const r = Math.floor(f.z / 5);
  const a = f.tag === FACE.LEFT ? f.x : f.y;
  const c = Math.floor((a + (r % 2 ? 5 : 0)) / 10);
  const u = a + (r % 2 ? 5 : 0) - c * 10;
  const v = f.z - r * 5;
  // The building sinks into the dark below the edge of the roof.
  const fade = Math.max(0, 1 + (f.z + 4) / 74);
  f.alb = (0.5 + (hash2(c, r, 2720) - 0.5) * 0.18) * fade;
  if (u < 0.8 || v < 0.8) f.alb = 0.16 * fade;
  // Windows, a few of them awake.
  const wu = ((a % 46) + 46) % 46;
  if (f.z < -20 && f.z > -52 && wu > 14 && wu < 32) {
    const i = Math.floor(a / 46);
    const on = (f.tag === FACE.LEFT && (i === 1 || i === 4)) || (f.tag === FACE.RIGHT && i === 2);
    f.mat = M.STEEL_DARK;
    f.alb = 0.05;
    if (wu < 15.4 || wu > 30.6 || Math.abs(wu - 23) < 0.8 || f.z > -21.6 || f.z < -50.4 || Math.abs(f.z + 36) < 0.8) f.alb = 0.4 * fade;
    else if (on) f.emi = bayer(f.px, f.py) < 0.5 - (f.z + 36) * 0.02 ? C.OCHRE : C.BR3;
  }
  return true;
};

export function buildDachBg(): Surface {
  const T = 6;
  const P = DA.parapet;
  const s = Surface.forBoxes([[-T - 2, -14, -78, L + T + 2, W + T + 2, 66]], 2);
  s.box(0, 0, -2, L, W, 0, floorShader, 1);
  // Facade below the front edges.
  s.box(-T, -T, -76, L + T, W + T, -1, brick, 6);
  const cope: Shader = (f) => {
    if (f.tag === FACE.TOP) {
      f.mat = M.STEEL;
      f.alb = 0.66 + (seam(f.x + f.y, 30, 1) ? -0.36 : 0);
      bevel(f, 0.2);
      return true;
    }
    f.mat = M.RUST;
    f.alb = 0.4;
    return brick(f);
  };
  // Parapets: waist-high at the back, a kerb in front so nothing is hidden.
  s.box(-T, -T, 0, L + T, 0, P, cope);
  s.box(-T, -T, 0, 0, W + T, P, cope);
  s.box(0, W, 0, L + T, W + T, 3, cope);
  s.box(L, 0, 0, L + T, W + T, 3, cope);
  // The frame of the sign.
  const frame: Shader = (f) => (steel(f, 0.42, 2730), true);
  for (let x = SG.x0 + 2; x <= SG.x1; x += 37) {
    s.box(x - 1, SG.y - 1, P, x + 1, SG.y + 1, SG.z0 + PH * 5 + 4, frame);
    for (let k = 0; k < 12; k++) s.box(x - 0.7, SG.y + k * 0.9, P + 20 - k * 1.7, x + 0.7, SG.y + 1 + k * 0.9, P + 21.6 - k * 1.7, frame);
  }
  for (const z of [SG.z0 - 3, SG.z0 + PH * 5 + 1]) s.box(SG.x0 - 4, SG.y - 1, z, SG.x1 + 4, SG.y + 1, z + 1.6, frame);
  // The letters: dark sheet-metal backs, the light escapes around their edges.
  s.quad({ x: SG.x0 - 6, y: SG.y + 1.4, z: SG.z0 - 6 }, { x: SG.x1 - SG.x0 + 12, y: 0, z: 0 }, { x: 0, y: 0, z: PH * 5 + 12 }, (f) => {
    const { x, z } = f;
    if (letterAt(x, z)) {
      // Bulbs in sheet-metal troughs.
      const lx = (((SG.x1 - x) % PW) + PW) % PW;
      const lz = (((z - SG.z0) % PH) + PH) % PH;
      f.mat = M.AMBER_FLAT;
      f.emi = Math.hypot(lx - PW / 2, lz - PH / 2) < 1.15 ? C.PEACH : C.AMBER;
      return true;
    }
    let near = 9;
    for (let d = 1; d <= 3; d++) {
      if (letterAt(x - d, z) || letterAt(x + d, z) || letterAt(x, z - d) || letterAt(x, z + d) || letterAt(x - d * 0.7, z - d * 0.7) || letterAt(x + d * 0.7, z + d * 0.7) || letterAt(x - d * 0.7, z + d * 0.7) || letterAt(x + d * 0.7, z - d * 0.7)) {
        near = d;
        break;
      }
    }
    if (near > 3) return false;
    if (bayer(f.px, f.py) > [0, 1, 0.34, 0.12][near]) return false;
    f.mat = M.AMBER_FLAT;
    f.emi = near === 1 ? C.BR1 : C.BR2;
    return true;
  }, FACE.LEFT);
  // Mast with stays; its lamp is an overlay.
  const m = DA.mast;
  s.cylV(m.x, m.y, 4, 0, 3, (f) => (steel(f, 0.5, 2731), true));
  s.cylV(m.x, m.y, 1.2, 3, m.h, (f) => {
    steel(f, 0.6, 2732);
    if (Math.floor(f.z / 12) % 2) {
      f.mat = M.RED_PAINT;
      f.alb = 0.5;
    }
    return true;
  });
  for (const [z, w] of [[m.h - 14, 9], [m.h - 22, 12], [m.h - 30, 7]]) s.box(m.x - w, m.y - 0.6, z, m.x + w, m.y + 0.6, z + 1.2, (f) => (steel(f, 0.7, 2733), true));
  return s;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export const STAIRS_BOX: Box3 = DA.stairs;
/** The stairs house. Its door is as ordinary as the one in the workshop. */
export function buildStairs(open: boolean): Surface {
  const b = DA.stairs;
  const s = surfaceFor([[b[0], b[1], 0, b[3] + 4, b[4] + 4, b[5] + 6]]);
  s.box(b[0], b[1], 0, b[3], b[4], b[5], (f) => {
    if (f.tag === FACE.TOP) {
      f.mat = M.STEEL_DARK;
      f.alb = 0.5;
      return true;
    }
    f.mat = M.STEEL;
    f.alb = 0.52 + (fbm(f.u * 0.08, f.v * 0.08, 2740, 3) - 0.5) * 0.2;
    if (f.v < 4) f.alb = 0.3;
    if (f.tag === FACE.RIGHT) {
      const u = f.u - 14;
      if (u > -2 && u < 24 && f.v < 42) {
        if (u < 0 || u > 22 || f.v > 40) {
          steel(f, 0.3, 2741);
          return true;
        }
        if (open) {
          // Warm light, and the first steps down.
          f.mat = M.STEEL_DARK;
          f.alb = 0.1;
          const step = Math.floor((22 - u) / 4);
          f.emi = f.v < 2 + step * 3.4 ? (Math.floor(f.v - step * 3.4) === 1 ? C.AMBER : C.BR3) : bayer(f.px, f.py) < 0.5 ? C.OCHRE : C.BR4;
          return true;
        }
        planks(f, 2742, 100, 0.4);
        f.alb = 0.42 + (fbm(f.y * 0.4, f.z * 0.05, 2743, 2) - 0.5) * 0.14;
        if ((u > 3 && u < 19 && ((f.v > 5 && f.v < 18) || (f.v > 22 && f.v < 37))) && (u < 4 || u > 18 || f.v < 6 || (f.v > 17 && f.v < 23) || f.v > 36)) f.alb = 0.22;
        if (Math.hypot(u - 19.5, f.v - 20) < 1.3) {
          f.mat = M.COPPER;
          f.alb = 0.85;
        }
        return true;
      }
      // The one word the narrator points at. White on a dark plate over the door, like the other signs of
      // the house: dark letters on the steel could not be read, and white ones alone would fade on the sunlit wall.
      if (f.u > 11 && f.u < 39 && f.v > 42.5 && f.v < 49.5) {
        darkPaint(f, 0.3, 2744);
        sign(f, 'TREPPE', 13, 48, 0.95);
        return true;
      }
    }
    return true;
  });
  // The roof juts out only a little on the door side, so that it does not hang over the word.
  s.box(b[0], b[1] - 2, b[5], b[3] + 1, b[4] + 3, b[5] + 3, (f) => {
    f.mat = M.STEEL;
    f.alb = f.tag === FACE.TOP ? 0.6 : 0.42;
    bevel(f, 0.2);
    return true;
  });
  // The lamp, beside the word (it used to stand in front of the two P).
  s.box(b[3], 64, 43, b[3] + 4, 68, 46, (f) => ((f.mat = M.AMBER_FLAT), (f.alb = 1), (f.emi = f.tag === FACE.TOP ? C.OCHRE : C.PEACH), true));
  return s;
}

export const HATCH_BOX: Box3 = DA.hatch;
export function buildHatch(): Surface {
  const b = DA.hatch;
  const s = surfaceFor([b]);
  s.box(...b, (f) => {
    steel(f, 0.56, 2750);
    if (f.tag === FACE.TOP) {
      if ((Math.floor(f.u / 3) + Math.floor(f.v / 3)) % 2) f.alb += 0.08;
      if (Math.abs(f.u - 30) < 0.8) f.alb = 0.1;
      if (f.u < 5 || f.v < 5 || f.u > f.w - 5 || f.v > f.h - 5) hazard(f, 6, 2751);
    }
    bevel(f, 0.2);
    return true;
  });
  return s;
}

export function buildVent(b: Box3, seed: number): Surface {
  const s = surfaceFor([[b[0] - 2, b[1] - 2, 0, b[3] + 2, b[4] + 2, b[5] + 4]]);
  s.box(...b, (f) => {
    steel(f, 0.5, seed);
    if (f.tag !== FACE.TOP && f.u > 3 && f.u < f.w - 3 && f.v > 4 && f.v < f.h - 3) f.alb = Math.floor(f.v) % 3 === 0 ? 0.74 : 0.1;
    if (f.tag !== FACE.TOP && f.v < 2) f.alb = 0.26;
    bevel(f, 0.2);
    return true;
  });
  s.box(b[0] - 2, b[1] - 2, b[5], b[3] + 2, b[4] + 2, b[5] + 3, (f) => (steel(f, 0.62, seed + 1), bevel(f, 0.3), true));
  return s;
}

export const TIN_BOX: Box3 = [DA.tin.x - 6, DA.tin.y - 5, 0, DA.tin.x + 6, DA.tin.y + 5, 8];
/** 0: a loose brick, 1: the brick pushed aside and the tin in its hole, 2: tin open. */
export function buildTin(state: 0 | 1 | 2): Surface {
  const { x, y } = DA.tin;
  const s = surfaceFor([[x - 16, y - 10, 0, x + 14, y + 10, 14]]);
  const br = (bx: number, by: number): void => s.box(bx - 4, by - 2.4, 0, bx + 4, by + 2.4, 4, (f) => ((f.mat = M.RUST), (f.alb = 0.56 + (f.tag === FACE.TOP ? 0.16 : 0)), bevel(f, 0.2), true));
  if (state === 0) {
    br(x, y - 2);
    return s;
  }
  br(x - 9, y + 4);
  s.box(x - 5, y - 4, 0, x + 5, y + 3, 5, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = f.tag === FACE.TOP ? 0.6 : 0.48;
    if (f.tag === FACE.TOP && state === 1) {
      if (f.u > 2 && f.u < 8 && f.v > 2 && f.v < 5) {
        f.mat = M.PAPER;
        f.alb = 0.86;
      }
    } else if (f.tag === FACE.TOP) {
      f.mat = f.u > 1 && f.u < 9 && f.v > 1 && f.v < 6 ? M.PAPER : M.RED_PAINT;
      f.alb = f.u > 1 && f.u < 9 && f.v > 1 && f.v < 6 ? (Math.floor(f.v) % 2 ? 0.9 : 0.6) : 0.5;
    }
    bevel(f, 0.2);
    return true;
  });
  if (state === 2) s.box(x - 5, y - 5, 5, x + 5, y - 4, 11, (f) => ((f.mat = M.RED_PAINT), (f.alb = 0.4), bevel(f, 0.3), true));
  return s;
}

/** Where B-RADF1SH has leaned the rest plate: baked on the workshop's wall, moved here by the room. */
export const PLATTE_BOX: Box3 = [58, 30, 0, 104, 33, 46];
export const PLATTE_OFF = { dx: PLATTE_BOX[0] - PLATE_BOX[0] - PLATTE_BOX[1], dy: (PLATTE_BOX[0] - PLATE_BOX[0] + PLATTE_BOX[1]) / 2 + PLATE_BOX[2] };
/** Its back, with four holes and the word for it. */
export function buildPlateBack(): Surface {
  const b = PLATE_BOX;
  const s = surfaceFor([b]);
  s.box(b[0], b[1], b[2], b[3], b[4], b[5], (f) => {
    steel(f, 0.42, 2765);
    if (f.tag === FACE.LEFT) {
      const u = Math.min(f.u, f.w - f.u);
      const v = Math.min(f.v, f.h - f.v);
      if (Math.hypot(u - 5, v - 5) < 1.4) f.alb = 0.04;
      else if (sign(f, 'RÜCKSEITE', 5, 26, 0.9, M.PAPER)) return true;
    }
    bevel(f, 0.3);
    return true;
  });
  return s;
}

export const TANK_BOX: Box3 = [DA.tank.x - DA.tank.r, DA.tank.y - DA.tank.r, 0, DA.tank.x + DA.tank.r, DA.tank.y + DA.tank.r, 56];
export function buildTank(): Surface {
  const { x, y, r, z0, z1 } = DA.tank;
  const s = surfaceFor([TANK_BOX]);
  for (const [dx, dy] of [[-12, 12], [12, 12], [12, -12], [-12, -12]]) s.box(x + dx - 1.4, y + dy - 1.4, 0, x + dx + 1.4, y + dy + 1.4, z0, (f) => (planks(f, 2760, 30, 0.4), true));
  s.cylV(x, y, r, z0, z1, (f) => {
    planks(f, 2761, 400, 0.44);
    if (f.tag === TAG.CYL_SIDE) {
      f.alb = 0.44 + (hash2(Math.floor(f.u / 5), 1, 2762) - 0.5) * 0.14;
      if (seam(f.u, 5, 0.8)) f.alb = 0.2;
      if (Math.abs(f.v - 5) < 1 || Math.abs(f.v - 16) < 1 || Math.abs(f.v - 27) < 1) {
        f.mat = M.STEEL;
        f.alb = 0.5;
      }
    }
    return true;
  });
  for (let i = 0; i < 9; i++) s.cylV(x, y, r + 1 - i * 2.2, z1 + i * 1.1, z1 + i * 1.1 + 1.2, (f) => (steel(f, 0.44 + (i % 2) * 0.08, 2763), true));
  return s;
}

export const DBENCH_BOX: Box3 = DA.bench;
export function buildDachBench(): Surface {
  const b = DA.bench;
  const s = surfaceFor([[b[0], b[1] - 4, 0, b[3], b[4], 28]]);
  for (const x of [b[0] + 4, b[3] - 7]) {
    s.box(x, b[1], 0, x + 3, b[4], b[5] - 2, (f) => (darkPaint(f, 0.44, 2770), true));
    s.box(x, b[1] - 2, b[5] - 2, x + 3, b[1], 26, (f) => (darkPaint(f, 0.44, 2771), true));
  }
  for (let i = 0; i < 3; i++) s.box(b[0], b[1] + 1 + i * 4, b[5] - 2, b[3], b[1] + 4 + i * 4, b[5], (f) => (planks(f, 2772 + i, 30, 0.58), bevel(f, 0.2), true));
  for (let i = 0; i < 2; i++) s.box(b[0], b[1] - 1, 16 + i * 5, b[3], b[1] + 0.6, 19.6 + i * 5, (f) => (planks(f, 2775 + i, 30, 0.58), bevel(f, 0.2), true));
  return s;
}

export const DAK = {
  bg: 'da.bg',
  stairs0: 'da.stairs0',
  stairs1: 'da.stairs1',
  hatch: 'da.hatch',
  vent: 'da.vent',
  tin0: 'da.tin0',
  tin1: 'da.tin1',
  tin2: 'da.tin2',
  tank: 'da.tank',
  bench: 'da.bench',
  platte0: 'da.platte0',
  platte1: 'da.platte1',
} as const;

export function dachJobs(): BakeJob[] {
  return [
    { key: DAK.bg, build: buildDachBg },
    { key: DAK.stairs0, build: () => buildStairs(false) },
    { key: DAK.stairs1, build: () => buildStairs(true) },
    { key: DAK.hatch, build: buildHatch },
    ...DA.vents.map((b, i) => ({ key: DAK.vent + i, build: () => buildVent(b, 2780 + i * 5) })),
    { key: DAK.tin0, build: () => buildTin(0) },
    { key: DAK.tin1, build: () => buildTin(1) },
    { key: DAK.tin2, build: () => buildTin(2) },
    { key: DAK.tank, build: buildTank },
    { key: DAK.bench, build: buildDachBench },
    { key: DAK.platte0, build: buildPlateBack },
    { key: DAK.platte1, build: () => buildPlate(false, false) },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: DA_LIGHTING,
  under: (light?: string) => roofSky(light === 'morgen' ? 1 : 0),
  items: (light?: string) => [
    { key: DAK.bg, build: buildDachBg, bg: true },
    { key: DAK.stairs0, build: () => buildStairs(light === 'morgen'), box: B(STAIRS_BOX) },
    { key: DAK.hatch, build: buildHatch, box: B(HATCH_BOX), bg2: true },
    ...DA.vents.map((b, i) => ({ key: DAK.vent + i, build: () => buildVent(b, 2780 + i * 5), box: B(b) })),
    { key: DAK.tin1, build: () => buildTin(light === 'morgen' ? 2 : 0), box: B(TIN_BOX) },
    { key: DAK.tank, build: buildTank, box: B(TANK_BOX) },
    { key: DAK.bench, build: buildDachBench, box: B(DBENCH_BOX) },
    { key: DAK.platte0, build: light === 'morgen' ? () => buildPlate(false, false) : buildPlateBack, box: B(PLATTE_BOX), dx: PLATTE_OFF.dx, dy: PLATTE_OFF.dy },
  ],
};
