/**
 * Art for chapter 2, place 4 – LICHTHOF (Ebene 2). A tall stone hall with three arched
 * windows. Moonlight falls through the panes onto the floor (the panes really cast it:
 * the wall and its glazing bars are shadow casters). In front of the round door hangs a
 * chandelier made of lost things, and it hangs crooked.
 */

import { LH, type Box3 } from '../../../content/rooms/k2.layout';
import { fbm, hash2 } from '../../../core/rng';
import { bayer } from '../../dither';
import { buildShell, lamp, lighting, planks, sign, surfaceFor, type BakeJob } from '../../kit';
import type { Light, LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, hazard, seam, steel } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';
import { liftFrame, liftOpenings } from '../../umlauf';

const { L, W, H } = LH;
const WZ = LH.windowZ;
const RD = LH.round;
const CH = LH.chandelier;

// ---------------------------------------------------------------------------
// Moonlight
// ---------------------------------------------------------------------------

const MOON = { x: -260, y: 40, z: 330 };
/** Glazing bars: one upright, four crossbars per window. */
const bars = (w: { y0: number; y1: number }): { v: number; h: number[] } => ({ v: (w.y0 + w.y1) / 2, h: [58, 82, 106, 126] });

/** Is there glass at (y, z) of the left wall? */
export function pane(y: number, z: number): boolean {
  if (z < WZ.z0 || z > WZ.z1) return false;
  for (const w of LH.windows) {
    if (y < w.y0 || y > w.y1) continue;
    const r = (w.y1 - w.y0) / 2;
    if (z > WZ.z1 - r && Math.hypot(y - w.y0 - r, z - (WZ.z1 - r)) > r) return false;
    const b = bars(w);
    return Math.abs(y - b.v) > 1.2 && !b.h.some((q) => Math.abs(z - q) < 1.1);
  }
  return false;
}

const arched = (w: { y0: number; y1: number }, y: number, z: number): boolean => {
  const r = (w.y1 - w.y0) / 2;
  return z > WZ.z0 && z < WZ.z1 && (z < WZ.z1 - r || Math.hypot(y - w.y0 - r, z - (WZ.z1 - r)) < r);
};

/** Light from the moon at a point of the hall: does the line to it pass through a pane? */
const throughWindow = (x: number, y: number, z: number): number => {
  const t = x / (x - MOON.x);
  return pane(y + (MOON.y - y) * t, z + (MOON.z - z) * t) ? 1 : 0.08;
};
const moon = (k: number): Light => lamp(MOON.x, MOON.y, MOON.z, 1100, k, 'cold', { wrap: 0.1, mask: throughWindow });

/**
 * The finished chandelier: light through a watering can and a diving helmet, as a hundred
 * small bright spots on the floor. `phase` lets them twinkle a little.
 */
export function dapples(phase: 0 | 1 | 2): { idx: Uint8Array; w: number; h: number; ox: number; oy: number } {
  const ox = -W;
  const oy = -20;
  const w = L + W;
  const h = (L + W) / 2 + 20;
  const idx = new Uint8Array(w * h).fill(255);
  for (let i = 0; i < 150; i++) {
    const a = hash2(i, 3, 2590) * Math.PI * 2;
    const r = 26 + Math.sqrt(hash2(i, 5, 2590)) * 118;
    const x = CH.x + Math.cos(a) * r * 1.1;
    const y = CH.y + 14 + Math.sin(a) * r * 0.86;
    if (x < 8 || y < 8 || x > L - 8 || y > W - 8) continue;
    const px = Math.round(x - y) - ox;
    const py = Math.round((x + y) / 2) - oy;
    const on = (i + phase) % 3;
    const c = on === 0 ? C.AMBER : on === 1 ? C.OCHRE : C.PEACH;
    const big = hash2(i, 7, 2590) > 0.55 && on !== 1;
    // A spot of light lies flat: twice as wide as deep.
    for (let j = 0; j < (big ? 2 : 1); j++) for (let k = -1 - j * 0; k <= (big ? 2 : 0); k++) idx[(py + j) * w + px + k] = c;
  }
  return { idx, w, h, ox, oy };
}

export const LH_LIGHTING: Record<string, LightingState> = {
  dim: lighting('dim', 0.36, [
    moon(3.1),
    lamp(46, 34, 72, 100, 0.9, 'neutral'),
    lamp(232, 90, 46, 110, 0.9, 'amber'),
    lamp(300, 46, 60, 80, 0.8, 'red'),
    lamp(210, 40, 130, 200, 0.6, 'cold'),
    lamp(232, 60, 84, 90, 0.5, 'neutral'),
    lamp(200, 380, 150, 480, 0.4, 'cold', { wrap: 0.85 }),
  ]),
  lit: lighting('lit', 0.46, [
    moon(1.8),
    lamp(232, 92, 130, 360, 0.95, 'amber', { wrap: 0.6 }),
    lamp(232, 110, 130, 260, 0.35, 'neutral', { wrap: 0.6 }),
    lamp(46, 34, 72, 100, 0.6, 'neutral'),
    lamp(232, -20, 50, 80, 1.5, 'amber', { wrap: 0.6 }),
    lamp(200, 380, 150, 480, 0.4, 'cold', { wrap: 0.85 }),
  ]),
};

/**
 * The beams themselves: for every pixel the line of sight is sampled, and each sample
 * asks whether the moon can see it through a pane. Palette indices, 255 = nothing.
 */
export function moonbeams(strength = 0.5, [bright, mid, faint]: readonly [number, number, number] = [C.S9, C.S7, C.S6]): { idx: Uint8Array; w: number; h: number; ox: number; oy: number } {
  const ox = -W;
  const oy = -H;
  const w = L + W;
  const h = Math.ceil((L + W) / 2) + H;
  const idx = new Uint8Array(w * h).fill(255);
  const N = 26;
  for (let py = 0; py < h; py += 2)
    for (let px = 0; px < w; px += 2) {
      const sx = ox + px + 1;
      const sy = oy + py + 1;
      const x = sy + sx / 2;
      const y = sy - sx / 2;
      const s0 = Math.max(0, -x, -y);
      if (x + s0 > L || y + s0 > W || s0 > H) continue;
      const s1 = Math.min(H, L - x, W - y);
      if (s1 <= s0) continue;
      let lit = 0;
      const step = Math.max(2, (s1 - s0) / N);
      for (let s = s0 + step / 2; s < s1; s += step) {
        const X = x + s;
        const Y = y + s;
        const Z = s;
        const t = X / (X - MOON.x);
        if (pane(Y + (MOON.y - Y) * t, Z + (MOON.z - Z) * t)) lit += step * Math.max(0.25, 1 - X / 260);
      }
      const d = Math.min(0.62, (lit / 90) * strength);
      if (d < 0.03) continue;
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 2; i++) {
          const k = bayer(px + i, py + j);
          if (k < d) idx[(py + j) * w + px + i] = k < d * 0.3 ? bright : k < d * 0.66 ? mid : faint;
        }
    }
  return { idx, w, h, ox, oy };
}

/** The same beams once the sun is up. */
export const SUNBEAMS = [C.PEACH, C.OCHRE, C.BR4] as const;

/** What the windows show after the sunrise; goes over the night that is painted into the wall. */
export function morningPanes(): { idx: Uint8Array; w: number; h: number; ox: number; oy: number } {
  const D = 8;
  const ox = -D - W;
  const oy = -WZ.z1;
  const w = W + D;
  const h = WZ.z1 + W / 2;
  const idx = new Uint8Array(w * h).fill(255);
  const ramp = [C.AMBER, C.PEACH, C.PEACH, C.S10, C.S9, C.S8, C.S7];
  for (let py = 0; py < h; py++)
    for (let px = 0; px < w; px++) {
      const sx = ox + px + 0.5;
      const sy = oy + py + 0.5;
      const y = -D - sx;
      const z = (y - D) / 2 - sy;
      const front = -sx;
      // Seen through the opening at the front of the wall, on the glass at its back.
      if (!pane(y, z) || !LH.windows.some((q) => front > q.y0 && front < q.y1 && arched(q, front, front / 2 - sy))) continue;
      const n = bayer(px, py);
      const v = ((z - 48) / 92) * 6.6 + (n - 0.5) * 1.3 - Math.max(0, 1 - Math.hypot((y - 150) / 60, (z - 66) / 34)) * 2.4;
      let c: number = ramp[Math.max(0, Math.min(6, Math.round(v)))];
      const d = Math.hypot(y - 150, z - 68);
      if (d < 9) c = d < 7.6 ? C.WHITE : C.PEACH;
      const hill = 50 + Math.sin(y * 0.035) * 6 + fbm(y * 0.05, 3, 2503, 2) * 8;
      if (z < hill) c = n < 0.4 ? C.S8 : C.S7;
      for (let i = -1; i <= 1; i++) {
        const k = Math.floor(y / 9) + i;
        const cx = k * 9 + 4 + (hash2(k, 1, 2504) - 0.5) * 5;
        const top = 50 + hash2(k, 2, 2505) * 18;
        const hw = Math.max(0, (top - z) * 0.28) * (0.75 + ((((top - z) % 5) + 5) % 5) * 0.09);
        if (z < top && Math.abs(y - cx) < hw) c = n < 0.35 ? C.G1 : C.G0;
      }
      idx[py * w + px] = c;
    }
  return { idx, w, h, ox, oy };
}

// ---------------------------------------------------------------------------
// Shell
// ---------------------------------------------------------------------------

/** Night outside: stars, the moon, hills, firs, and very small the lamp of the bus stop. */
const night: Shader = (f) => {
  const y = f.y;
  const z = f.z;
  f.mat = M.COLD;
  f.alb = 0.2;
  for (const w of LH.windows) {
    const b = bars(w);
    if (y > w.y0 - 1 && y < w.y1 + 1 && (Math.abs(y - b.v) < 1.2 || b.h.some((q) => Math.abs(z - q) < 1.1))) {
      f.mat = M.STEEL_DARK;
      f.alb = 0.12;
      f.emi = C.S1;
      return true;
    }
  }
  const t = (z - 40) / 100;
  const n = bayer(f.px, f.py);
  const v = 5.2 - t * 4.2 + (n - 0.5);
  f.emi = [C.S1, C.S2, C.S3, C.S4, C.S5, C.S6][Math.max(0, Math.min(5, Math.round(v)))];
  if (z > 66 && hash2(Math.floor(y * 0.8), Math.floor(z * 0.8), 2501) > 0.984) f.emi = hash2(Math.floor(y), Math.floor(z), 2502) > 0.5 ? C.WHITE : C.S9;
  // The moon stands in the middle window.
  const d = Math.hypot(y - 94, z - 116);
  if (d < 8.4) {
    f.emi = d > 7.4 ? C.S10 : Math.hypot(y - 97, z - 118) < 2 || Math.hypot(y - 91, z - 113) < 1.5 ? C.S10 : C.WHITE;
    return true;
  }
  if (d < 14 && n < (14 - d) / 9) f.emi = C.S7;
  const hill = 50 + Math.sin(y * 0.035) * 6 + fbm(y * 0.05, 3, 2503, 2) * 8;
  if (z < hill) f.emi = C.S2;
  // Firs.
  for (let i = -1; i <= 1; i++) {
    const c = Math.floor(y / 9) + i;
    const cx = c * 9 + 4 + (hash2(c, 1, 2504) - 0.5) * 5;
    const top = 50 + hash2(c, 2, 2505) * 18;
    const hw = Math.max(0, (top - z) * 0.28) * (0.75 + ((((top - z) % 5) + 5) % 5) * 0.09);
    if (z < top && Math.abs(y - cx) < hw) f.emi = C.S1;
  }
  // The lamp of the bus stop, in the middle window: that is the one whose text speaks of it.
  if (Math.hypot(y - 108, z - 47) < 1.1) f.emi = C.AMBER;
  return true;
};

const floorShader: Shader = (f) => {
  // Pale stone slabs, laid diagonally, with dark cut corners.
  const t = 22;
  const i = Math.floor(f.x / t);
  const j = Math.floor(f.y / t);
  const u = f.x - i * t;
  const v = f.y - j * t;
  f.mat = M.STEEL;
  f.alb = 0.56 + (hash2(i, j, 2510) - 0.5) * 0.12 + (fbm(f.x * 0.05, f.y * 0.05, 2511, 3) - 0.5) * 0.16;
  if (u < 0.8 || v < 0.8) f.alb = 0.26;
  const du = Math.min(u, t - u);
  const dv = Math.min(v, t - v);
  if (du + dv < 4.4) f.alb = 0.2 + (hash2(i + (u > t / 2 ? 1 : 0), j + (v > t / 2 ? 1 : 0), 2512) - 0.5) * 0.08;
  // A border along the walls.
  const e = Math.min(f.x, f.y, L - f.x, W - f.y);
  if (e < 7) {
    f.alb = 0.3;
    if (e > 5) {
      f.mat = M.COPPER;
      f.alb = 0.42;
    }
  }
  // The medallion: a compass rose of inlaid brass, worn where everybody stops to look up.
  const mx = f.x - LH.medallion.x;
  const my = f.y - LH.medallion.y;
  const r = Math.hypot(mx, my);
  const R = LH.medallion.r;
  if (r < R) {
    const a = Math.atan2(my, mx);
    f.mat = M.STEEL_DARK;
    f.alb = 0.36 + (fbm(f.x * 0.2, f.y * 0.2, 2513, 2) - 0.5) * 0.1;
    if (r > R - 2 || Math.abs(r - (R - 7)) < 0.7) {
      f.mat = M.COPPER;
      f.alb = 0.66;
    } else if (r > R - 7) {
      if (Math.floor(((a + Math.PI) / (Math.PI * 2)) * 48) % 2 === 0) {
        f.mat = M.PAPER;
        f.alb = 0.62;
      }
    } else {
      // Eight points, each half light and half dark.
      for (let k = 0; k < 8; k++) {
        const c = (k * Math.PI) / 4;
        const long = k % 2 ? 23 : 35;
        const along = mx * Math.cos(c) + my * Math.sin(c);
        const across = -mx * Math.sin(c) + my * Math.cos(c);
        const hw = (1 - along / long) * (k % 2 ? 4.6 : 6.6) * Math.min(1, along / 6);
        if (along > 0 && along < long && Math.abs(across) < hw) {
          f.mat = across > 0 ? M.COPPER : M.PAPER;
          f.alb = across > 0 ? 0.5 : 0.78;
          if (k % 2 === 0) break;
        }
      }
      if (r < 5) {
        f.mat = M.COPPER;
        f.alb = r < 2 ? 0.2 : 0.8;
      }
    }
    if (fbm(f.x * 0.1, f.y * 0.1, 2514, 2) > 0.66) f.alb *= 0.8;
    return true;
  }
  // The step that is not there. The paint is very sure of itself.
  const st = LH.step;
  if (f.x > st.x0 && f.x < st.x1 && Math.abs(f.y - st.y) < 5) {
    if (Math.abs(f.y - st.y) < 3) {
      if (fbm(f.x * 0.3, f.y * 0.3, 2515, 2) < 0.7) hazard(f, 8, 2516);
      return true;
    }
  }
  // Rail in which the round door rolls.
  if (f.x > 130 && f.x < 272 && f.y > 1.5 && f.y < 6) {
    steel(f, 0.3, 2517);
    if (f.y > 3 && f.y < 4.4) f.alb = 0.75;
  }
  return true;
};

/** Tall pilasters and stone courses. */
function stone(f: Frag, a: number, seed: number): void {
  const z = f.z;
  const course = 16;
  const r = Math.floor(z / course);
  const off = r % 2 ? 14 : 0;
  const c = Math.floor((a + off) / 28);
  const u = a + off - c * 28;
  const v = z - r * course;
  f.mat = M.STEEL;
  f.alb = 0.5 + (hash2(c, r, seed) - 0.5) * 0.1 + (fbm(a * 0.05, z * 0.05, seed + 1, 3) - 0.5) * 0.16;
  if (u < 0.8 || v < 0.8) f.alb -= 0.16;
  else if (v > course - 1.4) f.alb += 0.08;
  if (z < 14) {
    f.mat = M.STEEL_DARK;
    f.alb = 0.34 + (z > 12 ? 0.3 : 0);
  }
  if (z > H - 14) {
    f.alb = z > H - 12 ? 0.36 : 0.74;
    if (z > H - 9 && z < H - 4 && Math.floor(a / 5) % 2) f.alb = 0.2;
  }
}

const backShader: Shader = (f) => {
  if (liftFrame(f, 'EBENE 2')) return true;
  const x = f.x;
  const z = f.z;
  // Frame of the round door.
  const d = Math.hypot(x - RD.x, z - RD.z);
  if (d < RD.r + 8 && z >= 0) {
    steel(f, 0.6, 2520);
    const a = Math.atan2(z - RD.z, x - RD.x);
    if (d > RD.r + 6.6 || d < RD.r + 1.2) f.alb = 0.24;
    else if (Math.abs((((a * 12) / Math.PI) % 1) + (a < 0 ? 1 : 0) - 0.5) < 0.12 && Math.abs(d - RD.r - 4) < 1.4) f.alb = 1;
    if (z > RD.z && d < RD.r + 6 && Math.floor(((a + 9) * 24) / Math.PI) % 2 === 0 && d > RD.r + 1.6) {
      f.mat = M.HAZARD;
      f.alb = 0.66;
    }
    return true;
  }
  if (x > RD.x - 32 && x < RD.x + 32 && z > 80 && z < 94) {
    darkPaint(f, 0.3, 2521);
    if (z < 81 || z > 93 || x < RD.x - 31 || x > RD.x + 31) {
      f.mat = M.HAZARD;
      f.alb = 0.6;
      return true;
    }
    if (sign(f, 'LASTENBÜHNE', RD.x - 22, 91, 0.95)) return true;
    // White like the line above: amber letters drowned in the amber light of the raised chandelier.
    if (sign(f, 'ZUM DACH', RD.x - 16, 85.4, 0.95)) return true;
    return true;
  }
  // The painted window: outside it is always day.
  const w = LH.fake;
  if (x > w.x0 - 3 && x < w.x1 + 3 && z > w.z0 - 3 && z < w.z1 + 3) {
    if (x < w.x0 || x > w.x1 || z < w.z0 || z > w.z1) {
      f.mat = M.WOOD;
      f.alb = 0.66;
      return true;
    }
    const u = x - w.x0;
    const v = z - w.z0;
    const cu = (w.x1 - w.x0) / 2;
    const cv = (w.z1 - w.z0) / 2;
    if (Math.abs(u - cu) < 1 || Math.abs(v - cv) < 1) {
      f.mat = M.WOOD;
      f.alb = 0.6;
      return true;
    }
    f.mat = M.COLD;
    f.alb = 0.84 + (fbm(u * 0.2, v * 0.2, 2522, 2) - 0.5) * 0.2;
    // The sun stands low, in the lower left pane: the raised chandelier hangs in front of the upper ones, and
    // the sun is how one tells that this window is painted.
    if (Math.hypot(u - 8, v - 16) < 4.4) {
      f.mat = M.HAZARD;
      f.alb = 1;
    } else if (v < 9 + Math.sin(u * 0.3) * 2) {
      f.mat = M.GREEN_PAINT;
      f.alb = 0.7;
      if (hash2(Math.floor(u / 2), Math.floor(v / 2), 2523) > 0.86) {
        f.mat = M.RED_FLAT;
        f.alb = 0.8;
      }
    } else if (Math.hypot((u - 9) * 0.6, v - 28) < 3.4) f.alb = 1;
    return true;
  }
  if (x > 146 && x < 190 && z > 112 && z < 126) {
    darkPaint(f, 0.3, 2524);
    if (x < 147 || x > 189 || z < 113 || z > 125) {
      f.mat = M.HAZARD;
      f.alb = 0.6;
      return true;
    }
    if (sign(f, 'LICHTHOF', 152, 121.5, 0.95)) return true;
    return true;
  }
  stone(f, x, 2530);
  // Pilasters.
  for (const px of [92, 200, 286]) {
    const u = x - px;
    if (Math.abs(u) < 7 && z > 14 && z < H - 14) {
      f.alb = 0.56 - u * 0.012 + (z > H - 20 || z < 19 ? 0.16 : 0);
      if (Math.abs(u) > 6) f.alb = 0.26;
      else if (Math.abs(Math.abs(u) - 2.4) < 0.6) f.alb -= 0.12;
      if (z > H - 21 && z < H - 19.6) f.alb = 0.2;
    }
  }
  return true;
};

const leftShader: Shader = (f) => {
  const y = f.y;
  const z = f.z;
  for (const w of LH.windows) {
    const r = (w.y1 - w.y0) / 2;
    const c = w.y0 + r;
    const top = WZ.z1 - r;
    const d = z > top ? Math.hypot(y - c, z - top) - r : Math.abs(y - c) - r;
    // Moulded frame, keystone, sill.
    if (d < 5 && z > WZ.z0 - 5) {
      f.mat = M.STEEL;
      f.alb = d < 1 ? 0.3 : d > 4 ? 0.34 : 0.74;
      if (z > top + r + 0.5 && Math.abs(y - c) < 4) f.alb = 0.9;
      if (z < WZ.z0) f.alb = z > WZ.z0 - 1.4 ? 0.95 : 0.6;
      return true;
    }
  }
  // Light letters, as on the other walls: dark ones could not be read on this stone. Both lines begin left of
  // the front window's frame (it reaches y 185), which used to cut the end of the first one off.
  if (sign(f, 'BITTE NICHT', W - 229, 74, 0.85)) return true;
  if (sign(f, 'ANLEHNEN', W - 226, 67, 0.85)) return true;
  stone(f, W - y, 2540);
  return true;
};

export function buildLichthofBg(): Surface {
  const s = buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [
      ...liftOpenings(),
      { wall: 'back', a0: RD.x - RD.r, a1: RD.x + RD.r, z0: 0, z1: RD.r * 2, round: true, open: true },
      ...LH.windows.map((w) => ({ wall: 'left' as const, a0: w.y0, a1: w.y1, z0: WZ.z0, z1: WZ.z1, arch: true, inner: night })),
    ],
    extent: [[RD.x - 36, -46, -2, RD.x + 36, 0, 70]],
  });
  // Reveal of the round door.
  for (let k = 0; k < 24; k++) {
    const at = (i: number) => ((135 + i * 7.5) * Math.PI) / 180;
    const p = [RD.x + RD.r * Math.cos(at(k)), RD.z + RD.r * Math.sin(at(k))];
    const q = [RD.x + RD.r * Math.cos(at(k + 1)), RD.z + RD.r * Math.sin(at(k + 1))];
    s.quad({ x: p[0], y: 0, z: p[1] }, { x: 0, y: -8, z: 0 }, { x: q[0] - p[0], y: 0, z: q[1] - p[1] }, (f) => (steel(f, 0.5, 2550), true));
  }
  // The Lastenbühne behind it: a steel platform in an open shaft.
  s.box(RD.x - 34, -44, -2, RD.x + 34, -8, 0, (f) => {
    steel(f, 0.6, 2551);
    if ((Math.floor(f.u / 3) + Math.floor(f.v / 3)) % 2) f.alb += 0.08;
    if (seam(f.u, 18, 0.9)) f.alb = 0.24;
    if (f.v > 31 || f.v < 5 || f.u < 5 || f.u > 63) hazard(f, 6, 2552);
    return true;
  }, 1);
  s.box(RD.x - 36, -46, 0, RD.x + 36, -44, 70, (f) => {
    darkPaint(f, 0.42, 2553);
    // Guide rails, cables, crossbeams.
    const u = f.x - RD.x;
    if (Math.abs(Math.abs(u) - 26) < 2) f.alb = 0.8;
    else if (Math.abs(u) < 0.7 || Math.abs(Math.abs(u) - 5) < 0.6) f.alb = 0.95;
    else if (((f.z + 100) % 20) < 3) f.alb = 0.62;
    else if (Math.abs((((f.z + u * 0.8) % 20) + 20) % 20) < 1.4) f.alb = 0.5;
    return true;
  }, 2);
  return s;
}

// ---------------------------------------------------------------------------
// Round door leaf: 0 = no lenses, 1 = lenses in place
// ---------------------------------------------------------------------------

export const LEAF_BOX: Box3 = [RD.x - RD.r, 0, 0, RD.x + RD.r, 5, RD.r * 2];
export function buildLeaf(lenses: boolean): Surface {
  const s = surfaceFor([LEAF_BOX]);
  s.pipe('y', -3, 4, RD.x, RD.z, RD.r - 0.4, (f) => {
    steel(f, 0.56, 2560);
    if (f.tag === TAG.PIPE) {
      f.alb = Math.floor(f.v / 3) % 2 ? 0.4 : 0.7;
      return true;
    }
    const u = f.x - RD.x;
    const v = f.z - RD.z;
    const d = Math.hypot(u, v);
    const a = Math.atan2(v, u);
    f.alb = 0.5 + v * 0.004 + (fbm(u * 0.1, v * 0.1, 2561, 2) - 0.5) * 0.08;
    if (d > RD.r - 1.6) f.alb = 0.85;
    else if (d > RD.r - 5) {
      f.alb = 0.34;
      if (Math.abs((((a * 10) / Math.PI + 20) % 1) - 0.5) < 0.14 && Math.abs(d - RD.r + 3.2) < 1.2) f.alb = 1;
    }
    // Cross of ribs.
    if (d < RD.r - 5 && d > 9 && (Math.abs(Math.abs(u) - Math.abs(v)) < 2)) f.alb = Math.abs(u) - Math.abs(v) > 0 ? 0.74 : 0.4;
    // Four peepholes: left, right, top, bottom – each at eye height of somebody else.
    for (const [hu, hv, m] of [[-18, 0, M.AMBER_FLAT], [18, 0, M.GREEN_FLAT], [0, 18, M.STEEL_FLAT], [0, -18, M.STEEL_FLAT]] as const) {
      const h = Math.hypot(u - hu, v - hv);
      if (h > 5.4) continue;
      if (h > 3.6) {
        f.mat = M.COPPER;
        f.alb = 0.5 + (v - hv - (u - hu)) * 0.05;
        return true;
      }
      if (!lenses) {
        f.mat = M.STEEL_DARK;
        f.alb = 0.04;
        return true;
      }
      f.mat = m;
      f.alb = m === M.STEEL_FLAT ? 0.8 : 0.72;
      if (Math.hypot(u - hu + 1.2, v - hv - 1.2) < 1.1) {
        f.mat = M.PAPER;
        f.alb = 1;
      }
      return true;
    }
    // Key hole in the middle: wide enough for two.
    if (d < 8) {
      f.mat = M.COPPER;
      f.alb = d > 6.6 ? 0.36 : 0.62 + v * 0.02;
      if ((Math.abs(Math.abs(u) - 2.6) < 1.1 && Math.abs(v + 1) < 3) || Math.hypot(Math.abs(u) - 2.6, v - 2) < 1.8) {
        f.mat = M.STEEL_DARK;
        f.alb = 0.03;
      }
    }
    return true;
  });
  return s;
}

// ---------------------------------------------------------------------------
// Chandelier
// ---------------------------------------------------------------------------

/** One lost thing as a lamp, hanging from (x, y, z). */
function thing(s: Surface, k: number, x: number, y: number, z: number, lit: boolean): void {
  const m = (mat: number, a: number, side = 0.12): Shader => (f) => {
    f.mat = mat;
    f.alb = a + (f.tag === TAG.CYL_TOP || f.tag === FACE.TOP ? 0.2 : f.tag === TAG.CYL_SIDE ? (f.nx - f.ny) * -side : f.tag === FACE.RIGHT ? -side : 0);
    return true;
  };
  const glow = (cx: number, cy: number, r: number, z0: number, z1: number): void =>
    s.cylV(cx, cy, r, z0, z1, (f) => {
      f.mat = M.AMBER_FLAT;
      f.alb = lit ? 1 : 0.35;
      if (lit) f.emi = f.tag === TAG.CYL_TOP ? C.PEACH : (f.px + f.py) % 3 ? C.WHITE : C.PEACH;
      return true;
    });
  const st = (zz: number): void => s.box(x - 0.5, y - 0.5, zz, x + 0.5, y + 0.5, z, m(M.STEEL_FLAT, 0.6));
  if (k === 0) {
    // A bare bulb.
    st(z - 3);
    s.cylV(x, y, 1.6, z - 6, z - 3, m(M.COPPER, 0.6));
    glow(x, y, 3, z - 12, z - 6);
  } else if (k === 1) {
    // An umbrella, open.
    st(z - 3);
    glow(x, y, 1.6, z - 12, z - 8);
    for (let i = 5; i >= 0; i--) s.cylV(x, y, 1.6 + i * 1.5, z - 4 - i * 0.9, z - 3 - i * 0.9, (f) => ((f.mat = M.RED_PAINT), (f.alb = (Math.floor((Math.atan2(f.y - y, f.x - x) + Math.PI) * 1.27) % 2 ? 0.44 : 0.62)), true));
    s.box(x - 0.6, y - 0.6, z - 17, x + 0.6, y + 0.6, z - 8, m(M.WOOD, 0.7));
  } else if (k === 2) {
    // A watering can.
    st(z - 4);
    glow(x, y, 1.8, z - 16, z - 13);
    s.cylV(x, y, 4.4, z - 13, z - 6, m(M.GREEN_PAINT, 0.56));
    s.box(x + 3, y - 0.8, z - 11, x + 9, y + 0.8, z - 9.6, m(M.GREEN_PAINT, 0.6));
    s.box(x + 8, y - 1.6, z - 10.6, x + 10, y + 1.6, z - 7, m(M.GREEN_PAINT, 0.7));
    s.box(x - 0.8, y - 4, z - 5, x + 0.8, y + 4, z - 4, m(M.GREEN_PAINT, 0.7));
  } else if (k === 3) {
    // A rubber boot.
    st(z - 3);
    glow(x + 1, y, 1.8, z - 18, z - 15);
    s.box(x - 3, y - 2.6, z - 13, x + 3, y + 2.6, z - 3, m(M.HAZARD, 0.74, 0.2));
    s.box(x - 3, y - 2.6, z - 15.4, x + 7, y + 2.6, z - 11, m(M.HAZARD, 0.74, 0.2));
    s.box(x - 3, y - 2.8, z - 16.4, x + 7.4, y + 2.8, z - 15.2, m(M.RUBBER, 0.3));
  } else if (k === 4) {
    // A kettle.
    st(z - 4);
    glow(x, y, 1.8, z - 17, z - 14);
    s.cylV(x, y, 5, z - 14, z - 8, m(M.COPPER, 0.56));
    s.cylV(x, y, 3.4, z - 8, z - 6.6, m(M.COPPER, 0.6));
    s.cylV(x, y, 0.9, z - 6.6, z - 5, m(M.STEEL_FLAT, 0.4));
    s.box(x + 4, y - 0.8, z - 11, x + 8.4, y + 0.8, z - 9, m(M.COPPER, 0.62));
  } else if (k === 5) {
    // A diving helmet.
    st(z - 3);
    glow(x, y, 2, z - 19, z - 16);
    s.cylV(x, y, 6, z - 16, z - 14, m(M.COPPER, 0.5));
    s.cylV(x, y, 5, z - 14, z - 5, (f) => {
      f.mat = M.COPPER;
      f.alb = f.tag === TAG.CYL_TOP ? 0.8 : 0.56;
      const w = Math.hypot((f.x - f.y - (x - y)) * 0.8, f.z - (z - 9.6));
      if (f.tag === TAG.CYL_SIDE && w < 3.4) {
        f.mat = w > 2.4 ? M.STEEL_FLAT : M.STEEL_DARK;
        f.alb = w > 2.4 ? 0.9 : 0.05;
        if (lit && w <= 2.4) f.emi = C.AMBER;
      }
      return true;
    });
    s.cylV(x, y, 3, z - 5, z - 3, m(M.COPPER, 0.62));
  } else {
    // A bowling ball in a net.
    st(z - 3);
    glow(x, y, 1.8, z - 18, z - 15);
    for (let i = 0; i < 9; i++) {
      const q = (i - 4) / 4.6;
      s.cylV(x, y, 5.6 * Math.sqrt(1 - q * q), z - 14 + i * 1.25, z - 12.7 + i * 1.25, (f) => ((f.mat = M.RED_PAINT), (f.alb = 0.36 + i * 0.035), true));
    }
  }
}

/** `tilt` in radians per bar T, A, B, C; hanging = which thing on which slot. */
function mobile(s: Surface, tilt: [number, number, number, number], hanging: number[], lit: boolean): void {
  const { x, y } = CH;
  const top = CH.low + CH.h;
  const brass: Shader = (f) => ((f.mat = M.COPPER), (f.alb = f.tag === FACE.TOP ? 0.8 : f.tag === FACE.LEFT ? 0.58 : 0.4), true);
  const rod = (cx: number, z: number, half: [number, number], a: number, r = 1): void => {
    for (let u = half[0]; u <= half[1]; u += 1.2) s.box(cx + u * Math.cos(a) - 0.7, y - r, z + u * Math.sin(a) - r, cx + u * Math.cos(a) + 0.7, y + r, z + u * Math.sin(a) + r, brass);
  };
  const thread = (px: number, z0: number, z1: number): void => s.box(px - 0.5, y - 0.5, z0, px + 0.5, y + 0.5, z1, (f) => ((f.mat = M.STEEL_FLAT), (f.alb = 0.55), true));
  const at = (cx: number, z: number, u: number, a: number): [number, number] => [cx + u * Math.cos(a), z + u * Math.sin(a)];
  const boss = (cx: number, z: number): void => s.cylV(cx, y, 2.2, z - 2, z + 2, (f) => ((f.mat = M.COPPER), (f.alb = 0.7), true));
  const [tT, tA, tB, tC] = tilt;
  const zT = top - 6;
  rod(x, zT, [-32, 42], tT, 1.4);
  boss(x, zT);
  const [bx, bz] = at(x, zT, -30, tT);
  const [ax, az] = at(x, zT, 40, tT);
  const zB = bz - 12;
  const zA = az - 14;
  thread(bx, zB, bz);
  thread(ax, zA, az);
  rod(bx, zB, [-26, 26], tB);
  rod(ax, zA, [-29, 20], tA);
  boss(bx, zB);
  boss(ax, zA);
  const hang = (slot: number, cx: number, z: number, u: number, a: number, drop: number): void => {
    const [px, pz] = at(cx, z, u, a);
    if (drop) thread(px, pz - drop, pz);
    thing(s, hanging[slot], px, y, pz - drop, lit);
  };
  hang(0, ax, zA, -27, tA, 14);
  hang(1, ax, zA, -14, tA, 2);
  hang(2, ax, zA, 18, tA, 8);
  hang(3, bx, zB, -24, tB, 8);
  hang(4, bx, zB, 24, tB, 2);
  const [cx, cz] = at(bx, zB, 6, tB);
  const zC = cz - 14;
  thread(cx, zC, cz);
  rod(cx, zC, [-13, 9], tC);
  boss(cx, zC);
  hang(5, cx, zC, -12, tC, 0);
  hang(6, cx, zC, 8, tC, 4);
}

export const CHANDELIER_BOX: Box3 = [CH.x - 60, CH.y - 8, CH.low - 8, CH.x + 64, CH.y + 8, CH.low + CH.h + 4];
export function buildChandelier(state: 'schief' | 'gerade' | 'an'): Surface {
  const s = surfaceFor([[CHANDELIER_BOX[0] - 8, CHANDELIER_BOX[1], CHANDELIER_BOX[2] - 20, CHANDELIER_BOX[3] + 8, CHANDELIER_BOX[4], CHANDELIER_BOX[5] + 14]]);
  if (state === 'schief') mobile(s, [-0.2, 0.34, -0.3, 0.5], [6, 1, 0, 5, 2, 3, 4], false);
  else mobile(s, [0, 0, 0, 0], [3, 0, 6, 4, 1, 2, 5], state === 'an');
  // Its own light would bleach the brass.
  if (state === 'an') for (let i = 0; i < s.alb.length; i++) s.alb[i] *= 0.62;
  // Ring at the top, for the chain.
  s.cylV(CH.x, CH.y, 1.6, CH.low + CH.h - 4, CH.low + CH.h + 1, (f) => ((f.mat = M.STEEL_FLAT), (f.alb = 0.8), true));
  return s;
}

/** The chain from the ceiling; cropped while the chandelier moves. */
export function buildChain(): Surface {
  const z0 = CH.low + CH.h;
  const s = surfaceFor([[CH.x - 3, CH.y - 3, z0, CH.x + 3, CH.y + 3, H + 2]]);
  for (let z = z0; z < H; z += 3.2) {
    const k = Math.round((z - z0) / 3.2) % 2;
    s.box(CH.x - (k ? 1.3 : 0.5), CH.y - (k ? 0.5 : 1.3), z, CH.x + (k ? 1.3 : 0.5), CH.y + (k ? 0.5 : 1.3), z + 3, (f) => ((f.mat = M.STEEL_FLAT), (f.alb = f.tag === FACE.TOP ? 0.9 : 0.6), true));
  }
  return s;
}

// ---------------------------------------------------------------------------
// Furniture
// ---------------------------------------------------------------------------

export const WINCH_BOX: Box3 = LH.winch;
export function buildWinch(ok: boolean): Surface {
  const b = LH.winch;
  const s = surfaceFor([[b[0], b[1], 0, b[3], b[4], H + 2]]);
  s.box(b[0], b[1], 0, b[3], b[4], 14, (f) => {
    darkPaint(f, 0.42, 2570);
    if (f.tag === FACE.LEFT && f.v < 4) hazard(f, 6, 2571);
    bevel(f, 0.25);
    return true;
  });
  s.box(b[0], b[1], 14, b[0] + 2, b[4], b[5], (f) => (steel(f, 0.6, 2572), bevel(f, 0.2), true));
  s.box(b[3] - 2, b[1], 14, b[3], b[4], b[5], (f) => (steel(f, 0.6, 2573), bevel(f, 0.2), true));
  s.pipe('x', b[0] + 2, b[3] - 2, b[1] + 10, 21, 5, (f) => (steel(f, 0.5 + (Math.floor(f.u / 1.5) % 2) * 0.25, 2574), true));
  // Crank with a red knob.
  s.box(b[3], b[1] + 9, 20, b[3] + 1.5, b[1] + 11, 30, (f) => (steel(f, 0.8, 2575), true));
  // Load indicator.
  s.box(b[0] + 3, b[4] - 6, 14, b[0] + 13, b[4] - 2, 22, (f) => {
    darkPaint(f, 0.3, 2576);
    if (f.tag === FACE.LEFT && f.u > 1.4 && f.u < 8.6 && f.v > 1.6 && f.v < 6.4) {
      f.mat = ok ? M.GREEN_FLAT : M.RED_FLAT;
      f.alb = Math.floor(f.v) % 2 ? 0.8 : 0.5;
      f.emi = Math.floor(f.v) % 2 ? (ok ? C.MINT : C.RED) : ok ? C.G2 : C.RED_D;
    }
    bevel(f, 0.2);
    return true;
  });
  // The chain runs up into the dark.
  for (let z = 26; z < H; z += 3.2) s.box(b[0] + 7.4, b[1] + 9.4, z, b[0] + 8.6, b[1] + 10.6, z + 2.4, (f) => ((f.mat = M.STEEL_FLAT), (f.alb = 0.5), true));
  return s;
}

export const ARROWS_BOX: Box3 = LH.arrows;
/** Signpost. The one for the roof points down. */
export function buildArrows(): Surface {
  const b = LH.arrows;
  const s = surfaceFor([[b[0] - 14, b[1] - 2, 0, b[3] + 16, b[4] + 4, b[5] + 4]]);
  const cx = (b[0] + b[3]) / 2;
  const cy = (b[1] + b[4]) / 2;
  s.cylV(cx, cy, 5, 0, 2, (f) => (darkPaint(f, 0.4, 2580), true));
  s.cylV(cx, cy, 1.4, 2, b[5], (f) => (steel(f, 0.66, 2581), true));
  const board = (z: number, text: string, dir: -1 | 0 | 1, mat: number): void => {
    const w = text.length * 4 + (dir ? 12 : 13);
    const x0 = cx - w / 2;
    s.box(x0, cy + 1, z, x0 + w, cy + 3, z + 9, (f) => {
      f.mat = mat;
      f.alb = mat === M.PAPER ? 0.84 : 0.5;
      if (f.tag !== FACE.LEFT) {
        f.alb -= 0.3;
        return true;
      }
      const u = f.u;
      const v = f.v - 4.5;
      if (dir && Math.abs(v) > (dir > 0 ? w - u : u) + 0.4) return false;
      const ink = mat === M.PAPER ? M.STEEL_DARK : M.PAPER;
      // In the board's own coordinates, like everything else on this face (with room coordinates no letter was ever drawn).
      if (sign(f, text, dir < 0 ? 8 : 4, 7, ink === M.PAPER ? 0.95 : 0.15, ink)) return true;
      const au = dir === 0 ? u - w + 6 : dir > 0 ? w - u - 5 : u - 5;
      const head = dir === 0 ? v + 3 >= 0 && v < 0.4 && Math.abs(au) < v + 3.4 : au > -2 && au < 1.4 && Math.abs(v) < au + 2;
      if (head || (dir === 0 && Math.abs(au) < 0.7 && v >= 0 && v < 3.4)) {
        f.mat = ink;
        f.alb = ink === M.PAPER ? 0.95 : 0.15;
      }
      return true;
    }, 7);
  };
  board(40, 'AUFZUG', -1, M.PAPER);
  board(29, 'DACH', 0, M.RED_PAINT);
  board(18, 'BÜHNE', 1, M.PAPER);
  return s;
}

export function buildPlanter(b: Box3, seed: number): Surface {
  const s = surfaceFor([[b[0] - 14, b[1] - 14, 0, b[3] + 14, b[4] + 14, 58]]);
  s.box(b[0], b[1], 0, b[3], b[4], b[5], (f) => {
    f.mat = M.STEEL;
    f.alb = 0.52 + (fbm(f.u * 0.2, f.v * 0.2, seed, 2) - 0.5) * 0.14;
    if (f.tag !== FACE.TOP && (f.v > b[5] - 3 || f.v < 2)) f.alb += 0.18;
    if (f.tag === FACE.TOP && f.u > 2 && f.v > 2 && f.u < f.w - 2 && f.v < f.h - 2) {
      f.mat = M.WOOD;
      f.alb = 0.2 + hash2(Math.floor(f.x), Math.floor(f.y), seed) * 0.12;
    }
    bevel(f, 0.15);
    return true;
  });
  const cx = (b[0] + b[3]) / 2;
  const cy = (b[1] + b[4]) / 2;
  // Fern: arching fronds with leaflets.
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * Math.PI * 2 + hash2(i, 1, seed) * 0.4;
    const reach = 12 + hash2(i, 2, seed) * 9;
    const tall = 18 + hash2(i, 3, seed) * 16;
    for (let k = 0; k <= 12; k++) {
      const t = k / 12;
      const px = cx + Math.cos(a) * reach * t;
      const py = cy + Math.sin(a) * reach * t;
      const pz = b[5] + tall * Math.sin(t * Math.PI * 0.72);
      const w = 0.8 + Math.sin(t * Math.PI) * 1.9;
      s.box(px - (Math.abs(Math.sin(a)) * w + 0.5), py - (Math.abs(Math.cos(a)) * w + 0.5), pz, px + Math.abs(Math.sin(a)) * w + 0.5, py + Math.abs(Math.cos(a)) * w + 0.5, pz + 0.9, (f) => {
        f.mat = M.GREEN_PAINT;
        f.alb = 0.24 + t * 0.1 + (k % 2 ? 0.05 : 0) - (f.tag === FACE.TOP ? 0 : 0.1);
        return true;
      });
    }
  }
  return s;
}

export const LBENCH_BOX: Box3 = LH.bench;
export function buildBench(): Surface {
  const b = LH.bench;
  const s = surfaceFor([b]);
  for (const x of [b[0] + 4, b[3] - 10]) s.box(x, b[1] + 1, 0, x + 6, b[4] - 1, b[5] - 3, (f) => ((f.mat = M.STEEL), (f.alb = 0.5), bevel(f, 0.2), true));
  s.box(b[0], b[1], b[5] - 3, b[3], b[4], b[5], (f) => (planks(f, 2590, 4, 0.6), bevel(f, 0.2), true));
  return s;
}

export const LHK = {
  bg: 'lh.bg',
  leaf0: 'lh.leaf0',
  leaf1: 'lh.leaf1',
  schief: 'lh.schief',
  gerade: 'lh.gerade',
  an: 'lh.an',
  chain: 'lh.chain',
  winch0: 'lh.winch0',
  winch1: 'lh.winch1',
  arrows: 'lh.arrows',
  planter: 'lh.planter',
  bench: 'lh.bench',
} as const;

export function lichthofJobs(): BakeJob[] {
  return [
    { key: LHK.bg, build: buildLichthofBg },
    { key: LHK.leaf0, build: () => buildLeaf(false) },
    { key: LHK.leaf1, build: () => buildLeaf(true) },
    { key: LHK.schief, build: () => buildChandelier('schief') },
    { key: LHK.gerade, build: () => buildChandelier('gerade') },
    { key: LHK.an, build: () => buildChandelier('an') },
    { key: LHK.chain, build: buildChain },
    { key: LHK.winch0, build: () => buildWinch(false) },
    { key: LHK.winch1, build: () => buildWinch(true) },
    { key: LHK.arrows, build: buildArrows },
    ...LH.planters.map((b, i) => ({ key: LHK.planter + i, build: () => buildPlanter(b, 2600 + i) })),
    { key: LHK.bench, build: buildBench },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: LH_LIGHTING,
  lift: true,
  liftT: 1.4,
  overlay: (light?: string) => moonbeams(light === 'lit' ? 0.3 : 0.5),
  items: (light?: string) => [
    { key: LHK.bg, build: buildLichthofBg, bg: true },
    { key: LHK.leaf1, build: () => buildLeaf(true), box: B(LEAF_BOX), ...(light === 'lit' ? { dx: LH.leaf.open - RD.x, dy: (LH.leaf.open - RD.x) / 2 } : {}) },
    { key: LHK.schief, build: () => buildChandelier(light === 'lit' ? 'an' : 'schief'), box: B(CHANDELIER_BOX), dy: light === 'lit' ? CH.low - CH.high : 0 },
    { key: LHK.chain, build: buildChain, box: B(CHANDELIER_BOX) },
    { key: LHK.winch0, build: () => buildWinch(light === 'lit'), box: B(WINCH_BOX) },
    { key: LHK.arrows, build: buildArrows, box: B(ARROWS_BOX) },
    ...LH.planters.map((b, i) => ({ key: LHK.planter + i, build: () => buildPlanter(b, 2600 + i), box: B(b) })),
    { key: LHK.bench, build: buildBench, box: B(LBENCH_BOX) },
  ],
};
