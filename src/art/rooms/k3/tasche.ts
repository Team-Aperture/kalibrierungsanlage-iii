/**
 * Art for chapter 3, place 3 – Raum 1, HOSENTASCHE. You stand inside a handheld the size of
 * a room: a cross to step on, two buttons as pedestals, a battery cupboard, and the screen
 * as a wall. Everything in here has exactly four colours.
 */

import { TA, type Box3 } from '../../../content/rooms/k3.layout';
import { fbm, hash2 } from '../../../core/rng';
import { capWord, egg, eggBox, floorWord } from '../../archiv';
import { buildShell, lamp, lighting, sign, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, seam, steel } from '../../shaders';
import { FACE, TAG, type Shader, type Surface } from '../../surface';

const { L, W, H } = TA;
/** The four shades, dark to light. */
export const FOUR = [C.G0, C.G1, C.G2, C.MINT] as const;

const base = [lamp(94, 60, 60, 190, 1.5, 'neutral', { wrap: 0.5 }), lamp(170, 120, 80, 170, 1.1, 'neutral', { wrap: 0.6 }), lamp(20, 80, 60, 90, 0.7, 'neutral')];
export const TA_LIGHTING: Record<string, LightingState> = {
  /** Contrast too weak: everything is there, but washed out. Whoever walks about stays readable. */
  blass: { ...lighting('blass', 0.62, base), mono: [C.G1, C.G2, C.G2, C.MINT], monoFolk: FOUR },
  klar: { ...lighting('klar', 0.34, base), mono: FOUR },
};

/** Where LAUFEN stands on the floor: in front of the cross, under its lower arm. */
const WORD = { x: TA.pad.x - 12, y: TA.pad.y + 35 };
const floorShader: Shader = (f) => {
  f.mat = M.STEEL;
  f.alb = 0.5 + (Math.floor(f.x / 4) + Math.floor(f.y / 4)) % 2 * 0.05;
  // The printed name under the cross.
  const name = floorWord(f, 'LAUFEN', WORD.x, WORD.y);
  if (seam(f.x, 36, 1) || seam(f.y, 40, 1)) f.alb = 0.26;
  // The speaker, bottom right, as it should be.
  const g = TA.grid;
  if (f.x > g.x0 && f.x < g.x1 && f.y > g.y0 && f.y < g.y1) f.alb = Math.floor((f.x - g.x0 + (f.y - g.y0) * 0.6) / 4) % 2 ? 0.16 : 0.6;
  if (name) {
    // Print that keeps the lightest of the four greens: this corner of the floor is dim, and lit paint would
    // drown in the dots of the floor around it.
    f.mat = M.PAPER;
    f.alb = 0.95;
    f.emi = C.WHITE;
  }
  return true;
};

/** The picture on the wall: an island seen from above, a path, a boat. */
function world(u: number, v: number): number {
  const x = Math.floor(u / 2);
  const y = Math.floor(v / 2);
  const land = Math.hypot((x - 27) / 24, (y - 15) / 12) + (fbm(x * 0.2, y * 0.2, 3301, 2) - 0.5) * 0.5;
  if (land > 0.92) return (x + y * 2) % 7 === 0 ? C.G2 : C.G1;
  if (land > 0.82) return C.G2;
  if (Math.abs(y - 17 - Math.sin(x * 0.3) * 3) < 1.1) return C.MINT;
  const t = hash2(Math.floor(x / 3), Math.floor(y / 3), 3302);
  if (t > 0.62) return (x % 3 === 1 && y % 3 === 2) || y % 3 !== 2 ? C.G0 : C.G2;
  return C.G2;
}

const backShader: Shader = (f) => {
  const s = TA.screen;
  const u = f.x - s.x0;
  const v = s.z1 - f.z;
  const w = s.x1 - s.x0;
  const h = s.z1 - s.z0;
  if (u > -8 && u < w + 8 && v > -7 && v < h + 9) {
    if (u < 0 || u > w || v < 0 || v > h) {
      darkPaint(f, 0.16, 3310);
      if (Math.hypot(u + 4, v - h / 2) < 1.5) {
        f.mat = M.PAPER;
        f.alb = 1;
      }
      // Two units lower than the band's upper edge: the letters step up to their right and need that room.
      if (v > h + 1.5 && v < h + 7.5 && sign(f, 'VIER FARBEN REICHEN', 56, s.z0 - 3.6, 0.9)) return true;
      return true;
    }
    f.mat = M.GLASS;
    f.alb = 0.4;
    f.emi = world(u, v);
    return true;
  }
  steel(f, 0.5, 3311);
  f.alb = 0.5 + (Math.floor(f.x / 4) + Math.floor(f.z / 4)) % 2 * 0.04;
  if (f.z < 4 || f.z > H - 6) f.alb = 0.2;
  return true;
};

const leftShader: Shader = (f) => {
  steel(f, 0.44, 3320);
  f.alb = 0.42 + (Math.floor(f.y / 4) + Math.floor(f.z / 4)) % 2 * 0.04;
  const d = TA.door;
  if (f.y > d.y0 - 4 && f.y < d.y1 + 4 && f.z < d.h + 4) f.alb = 0.14;
  // Contrast scale next to the big wheel.
  const k = TA.wheel;
  if (Math.abs(f.y - (k.y - 30)) < 2.4 && Math.abs(f.z - k.z) < 22) f.alb = 0.1 + ((f.z - k.z + 22) / 44) * 0.9;
  if (sign(f, 'KONTRAST', W - k.y - 16, k.z + 33, 0.1, M.STEEL_DARK)) return true;
  if (f.z < 4 || f.z > H - 6) f.alb = 0.2;
  return true;
};

export function buildTascheBg(): Surface {
  const d = TA.door;
  return buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [{ wall: 'left', a0: d.y0, a1: d.y1, z0: 0, z1: d.h, arch: true }],
  });
}

export const WHEEL_BOX: Box3 = [0, TA.wheel.y - TA.wheel.r, TA.wheel.z - TA.wheel.r, 6, TA.wheel.y + TA.wheel.r, TA.wheel.z + TA.wheel.r];
/** The contrast wheel, as high as a person, with ribs to grip. */
export function buildWheel(turn = 0): Surface {
  const k = TA.wheel;
  const s = surfaceFor([WHEEL_BOX]);
  for (let i = 0; i < 5; i++)
    s.quad({ x: 1 + i, y: k.y + k.r, z: k.z - k.r }, { x: 0, y: -2 * k.r, z: 0 }, { x: 0, y: 0, z: 2 * k.r }, (f) => {
      const a = k.r - f.u;
      const b = f.v - k.r;
      const d = Math.hypot(a, b);
      if (d > k.r) return false;
      steel(f, 0.5, 3330);
      const an = ((Math.atan2(b, a) / Math.PI) * 180 + turn + 720) % 24;
      f.alb = d > k.r - 4 ? (an < 12 ? 0.75 : 0.16) : d > k.r - 6 ? 0.1 : 0.55;
      if (d < 4) f.alb = 0.9;
      const mark = ((Math.atan2(b, a) / Math.PI) * 180 + turn + 720) % 360;
      if (d < k.r - 7 && d > 6 && (mark < 9 || mark > 351)) f.alb = 0.08;
      return true;
    }, FACE.RIGHT);
  return s;
}

export const PAD_BOX: Box3 = [TA.pad.x - TA.pad.r, TA.pad.y - TA.pad.r, 0, TA.pad.x + TA.pad.r, TA.pad.y + TA.pad.r, 5];
export function buildPad(): Surface {
  const { x, y, r } = TA.pad;
  const s = surfaceFor([PAD_BOX]);
  const sh: Shader = (f) => {
    darkPaint(f, 0.3, 3340);
    if (f.tag === FACE.TOP) {
      const u = f.x - x;
      const v = f.y - y;
      f.alb = 0.34;
      if (Math.hypot(u, v) < 4) f.alb = 0.16;
      const m = Math.max(Math.abs(u), Math.abs(v));
      const n = Math.min(Math.abs(u), Math.abs(v));
      if (m > 13 && m < 20 && n < (20 - m) * 0.7) f.alb = 0.85;
    }
    bevel(f, 0.3);
    return true;
  };
  s.box(x - r, y - 8, 0, x + r, y + 8, 4, sh);
  s.box(x - 8, y - r, 0, x + 8, y + r, 4, sh);
  return s;
}

export const buttonBox = (i: 0 | 1): Box3 => {
  const b = TA.buttons[i];
  return [b.x - b.r, b.y - b.r, 0, b.x + b.r, b.y + b.r, 8];
};
export function buildButton(i: 0 | 1): Surface {
  const b = TA.buttons[i];
  const s = surfaceFor([buttonBox(i)]);
  s.cylV(b.x, b.y, b.r, 0, 7, (f) => {
    darkPaint(f, f.tag === TAG.CYL_SIDE ? 0.3 : 0.5, 3350 + i);
    if (f.tag !== TAG.CYL_SIDE && capWord(f, i ? 'A' : 'B', b.x, b.y, 7)) {
      f.mat = M.PAPER;
      f.alb = 1;
    }
    return true;
  });
  return s;
}

export const STAND_BOX: Box3 = TA.stand;
/** On a plinth: the actual handheld, at its actual size. Fits into a trouser pocket. */
export function buildStand(): Surface {
  const [x0, y0, , x1, y1, z1] = TA.stand;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 20]]);
  s.box(x0, y0, 0, x1, y1, z1 - 2, (f) => {
    steel(f, 0.34, 3360);
    if (f.tag !== FACE.TOP && (seam(f.u, 10, 1) || seam(f.v, 9, 1))) f.alb = 0.14;
    bevel(f, 0.3);
    return true;
  });
  s.box(x0 - 1, y0 - 1, z1 - 2, x1 + 1, y1 + 1, z1, (f) => (steel(f, 0.8, 3361), true));
  const cy = (y0 + y1) / 2;
  s.box(x0 + 5, cy, z1, x1 - 5, cy + 3, z1 + 15, (f) => {
    steel(f, 0.85, 3362);
    if (f.tag === FACE.LEFT) {
      if (f.u > 1.4 && f.u < 8.6 && f.v > 7 && f.v < 13.6) f.emi = (Math.floor(f.u) + Math.floor(f.v)) % 3 ? C.G2 : C.MINT;
      else if ((Math.abs(f.u - 2.6) < 0.7 && Math.abs(f.v - 4) < 1.8) || (Math.abs(f.v - 4) < 0.7 && Math.abs(f.u - 2.6) < 1.8) || Math.hypot(f.u - 6, f.v - 3.4) < 0.9 || Math.hypot(f.u - 8, f.v - 4.8) < 0.9) f.alb = 0.1;
    }
    return true;
  });
  return s;
}

export const BATTERY_BOX: Box3 = TA.batteries;
export function buildBatteries(): Surface {
  const [x0, y0, , x1, y1, z1] = TA.batteries;
  const s = surfaceFor([TA.batteries]);
  s.box(x0, y0, 0, x1, y0 + 6, z1, (f) => (darkPaint(f, 0.2, 3370), bevel(f, 0.2), true));
  for (let i = 0; i < 4; i++) {
    const x = x0 + 5 + i * 8.7;
    const z = 3;
    s.cylV(x, y0 + 11, 4, z, z + 34, (f) => {
      steel(f, 0.5, 3371 + i);
      if (f.tag === TAG.CYL_SIDE) f.alb = f.v > 27 ? 0.95 : f.v > 25 ? 0.1 : 0.36 + (Math.floor(f.v / 3) % 2) * 0.06;
      return true;
    });
    s.cylV(x, y0 + 11, 1.6, z + 34, z + 37, (f) => (steel(f, 1, 1), true));
  }
  s.box(x0, y0 + 6, 0, x1, y1, 3, (f) => (darkPaint(f, 0.3, 3375), bevel(f, 0.2), true));
  return s;
}

export const TEGG_BOX = eggBox(TA.egg);
export function buildTEgg(): Surface {
  const s = surfaceFor([TEGG_BOX]);
  egg(s, TA.egg.x, TA.egg.y, TA.egg.z, M.PAPER, M.STEEL_DARK);
  return s;
}

export const TAK = { bg: 'ta.bg', wheel0: 'ta.wheel0', wheel1: 'ta.wheel1', pad: 'ta.pad', b: 'ta.b', a: 'ta.a', stand: 'ta.stand', batteries: 'ta.batteries', egg: 'ta.egg' } as const;
export function tascheJobs(): BakeJob[] {
  return [
    { key: TAK.bg, build: buildTascheBg },
    { key: TAK.wheel0, build: () => buildWheel(0) },
    { key: TAK.wheel1, build: () => buildWheel(118) },
    { key: TAK.pad, build: buildPad },
    { key: TAK.b, build: () => buildButton(0) },
    { key: TAK.a, build: () => buildButton(1) },
    { key: TAK.stand, build: buildStand },
    { key: TAK.batteries, build: buildBatteries },
    { key: TAK.egg, build: buildTEgg },
  ];
}
const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: TA_LIGHTING,
  items: () => [
    { key: TAK.bg, build: buildTascheBg, bg: true },
    { key: TAK.wheel0, build: () => buildWheel(0), box: B(WHEEL_BOX) },
    { key: TAK.pad, build: buildPad, box: B(PAD_BOX) },
    { key: TAK.b, build: () => buildButton(0), box: B(buttonBox(0)) },
    { key: TAK.a, build: () => buildButton(1), box: B(buttonBox(1)) },
    { key: TAK.stand, build: buildStand, box: B(STAND_BOX) },
    { key: TAK.batteries, build: buildBatteries, box: B(BATTERY_BOX) },
    { key: TAK.egg, build: buildTEgg, box: B(TEGG_BOX) },
  ],
};
