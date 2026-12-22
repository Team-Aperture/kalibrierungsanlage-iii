/**
 * Art for chapter 3, place 2 – ARCHIVHALLE. The heart of Flügel C: five arches, each in the
 * style of the games behind it, a window with an old television in front of it, a reading
 * chair, two lists on a board, and in the middle of the carpet a cabinet under a cloth.
 */

import { AR, type Box3 } from '../../../content/rooms/k3.layout';
import { fbm, hash2 } from '../../../core/rng';
import { archFrame, cabinet, egg, eggBox, PIC, television, type Picture } from '../../archiv';
import { buildShell, crate, edgeGateBoxes, edgeGatePart, lamp, lighting, planks, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, seam, steel } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';

const { L, W, H } = AR;

const common = [
  spot(206, 150, 150, [0, 0, -1], 190, 1.35, 'neutral', 0.86, 0.5),
  lamp(AR.lamp.x, AR.lamp.y, AR.lamp.z - 6, 118, 2.0, 'amber'),
  lamp(53, 20, 40, 74, 1.5, 'green'),
  lamp(123, 20, 40, 78, 1.6, 'red'),
  lamp(193, 20, 40, 78, 1.3, 'cold'),
  lamp(20, 63, 42, 78, 1.5, 'amber'),
  lamp(20, 185, 42, 82, 1.4, 'red'),
  lamp(40, 124, 96, 130, 1.0, 'neutral'),
  lamp(120, 210, 70, 130, 0.9, 'neutral'),
  lamp(330, 164, 50, 80, 0.8, 'cold'),
];
export const AR_LIGHTING: Record<string, LightingState> = {
  tag: lighting('tag', 0.4, [...common, spot(286, -40, 110, [0, 0.7, -0.7], 220, 1.8, 'neutral', 0.9, 0.55)]),
  abend: lighting('abend', 0.3, [...common, spot(286, -40, 110, [0, 0.7, -0.7], 200, 1.2, 'cold', 0.9, 0.55)]),
};

const crowPixels = ['..#..#..', '.######.', '##.##.##', '########', '.#.##.#.', '#......#'];

const floorShader: Shader = (f) => {
  // Oiled floorboards, and a large round carpet with a woven pattern of small birds.
  planks(f, 3101, 12, 0.46);
  f.alb = 0.4 + (fbm(f.x * 0.04, f.y * 0.4, 3102, 2) - 0.5) * 0.16;
  if (seam(f.y, 11, 0.8)) f.alb -= 0.16;
  if (seam(f.x + Math.floor(f.y / 11) * 37, 74, 0.8)) f.alb -= 0.14;
  const r = AR.rug;
  const d = Math.hypot(f.x - r.x, f.y - r.y);
  if (d < r.r) {
    f.mat = M.RED_PAINT;
    f.alb = 0.34 + (fbm(f.x * 0.3, f.y * 0.3, 3103, 2) - 0.5) * 0.08;
    if (d > r.r - 2 || (d > r.r - 8 && d < r.r - 6)) {
      f.mat = M.COPPER;
      f.alb = 0.6;
    } else if (d < r.r - 9) {
      const a = Math.floor((f.x + 400) / 1.5);
      const b = Math.floor((f.y + 400) / 1.5);
      const row = Math.floor(b / 12);
      const cu = (a + (row % 2) * 7) % 14;
      const cv = b % 12;
      if (crowPixels[cv]?.[cu] === '#') {
        f.mat = row % 3 === 0 ? M.COPPER : M.STEEL_DARK;
        f.alb = row % 3 === 0 ? 0.55 : 0.2;
      }
    }
  }
  return true;
};

const LOOKS = {
  a1: { mat: M.GREEN_PAINT, alb: 0.5, trim: M.GREEN_PAINT, emi: C.MINT },
  a2: { mat: M.STEEL, alb: 0.42, trim: M.RED_FLAT, emi: C.RED },
  a3: { mat: M.STEEL_DARK, alb: 0.26, trim: M.COLD, emi: C.CYAN },
  a4: { mat: M.RED_PAINT, alb: 0.42, trim: M.COPPER, emi: C.AMBER },
  a5: { mat: M.HAZARD, alb: 0.6, trim: M.RED_FLAT, emi: C.SALMON },
} as const;

const panelled = (f: Frag, seed: number): void => {
  if (f.v < 34) {
    planks(f, seed, 200, 0.34);
    f.alb = 0.32 + (fbm(f.u * 0.4, f.v * 0.05, seed, 2) - 0.5) * 0.12;
    if (seam(f.u, 14, 1)) f.alb = 0.14;
    if (f.v > 31.6) f.alb = 0.56;
    if (f.v < 4) f.alb = 0.18;
    return;
  }
  f.mat = M.STEEL_DARK;
  f.alb = 0.4 + (fbm(f.u * 0.04, f.v * 0.05, seed + 1, 3) - 0.5) * 0.14;
  // Wallpaper of tiny crosses, like the pad of a controller.
  const u = Math.floor(f.u / 1.3) % 12;
  const v = Math.floor(f.v / 1.3) % 12;
  const k = Math.floor(f.v / 15.6) % 2 ? 6 : 0;
  const uu = (u + k) % 12;
  if ((uu === 5 && v > 3 && v < 7) || (v === 5 && uu > 3 && uu < 7)) f.alb += 0.16;
  if (f.v > H - 6) f.alb = 0.24;
};

/** The view: the slope with firs, and the roof of the main building far down the valley. */
const view: Shader = (f) => {
  f.mat = M.GLASS;
  const u = f.u;
  const v = f.v;
  const ridge = 24 + Math.sin(u * 0.09) * 5 + fbm(u * 0.08, 1, 3110, 2) * 8;
  f.emi = v > ridge ? (v > 46 ? C.S7 : v > 34 ? C.S8 : C.S9) : C.S5;
  const near = 9 + Math.sin(u * 0.12 + 2) * 3;
  if (v < near) f.emi = C.S3;
  for (let i = 0; i < 8; i++) {
    const cx = 4 + i * 10 + hash2(i, 1, 3111) * 5;
    const h = 11 + hash2(i, 2, 3111) * 9;
    const y = v - near + 3;
    if (y > 0 && y < h && Math.abs(u - cx) < ((h - y) / h) * 4.4 - (Math.floor(y) % 3)) f.emi = i % 2 ? C.S2 : C.G0;
  }
  // The other building, with its chimney lamp.
  if (u > 50 && u < 68 && v > 18 && v < 24) f.emi = C.S4;
  if (u > 62 && u < 64 && v > 18 && v < 34) f.emi = C.S4;
  if (u > 62 && u < 64 && v > 33 && v < 35) f.emi = C.RED;
  return true;
};
const nightView: Shader = (f) => {
  view(f);
  const v = f.v;
  const map: Record<number, number> = { [C.S7]: C.S1, [C.S8]: C.S2, [C.S9]: v < 28 ? C.RED_D : C.S3, [C.S5]: C.S1, [C.S3]: C.VOID, [C.S2]: C.VOID, [C.G0]: C.VOID, [C.S4]: C.S2 };
  f.emi = map[f.emi] ?? f.emi;
  if (f.emi === C.S1 && v > 36 && hash2(Math.floor(f.u), Math.floor(v), 3112) > 0.985) f.emi = C.S9;
  if (f.u > 52 && f.u < 60 && v > 19 && v < 21 && Math.floor(f.u) % 3) f.emi = C.AMBER;
  return true;
};

const backShader: Shader = (f) => {
  for (const [k, num, name] of [['a1', '1', 'HOSENTASCHE'], ['a2', '2', 'GRUFT'], ['a3', '3', 'SPIELHALLE']] as const) {
    const o = AR[k];
    const c = (o.x0 + o.x1) / 2;
    if (archFrame(f, f.x, f.z, { a0: o.x0, a1: o.x1, h: AR.archH }, LOOKS[k], num, name, c - name.length * 2, c)) return true;
  }
  const w = AR.window;
  if (f.x > w.x0 - 4 && f.x < w.x1 + 4 && f.z > w.z0 - 4 && f.z < w.z1 + 4) {
    f.mat = M.WOOD;
    f.alb = f.z < w.z0 - 2 ? 0.7 : 0.44;
    return true;
  }
  panelled(f, 3120);
  return true;
};

const leftShader: Shader = (f) => {
  for (const [k, num, name] of [['a4', '4', 'KULISSE'], ['a5', '5', 'MIKRO']] as const) {
    const o = AR[k];
    const c = (o.y0 + o.y1) / 2;
    if (archFrame(f, f.y, f.z, { a0: o.y0, a1: o.y1, h: AR.archH }, LOOKS[k], num, name, W - c - name.length * 2, W - c)) return true;
  }
  // Two lists: what he can change, and what he cannot. The second one ends with HATZZ.
  const b = AR.board;
  if (f.y > b.y0 && f.y < b.y1 && f.z > b.z0 && f.z < b.z1) {
    const u = b.y1 - f.y;
    const v = f.z - b.z0;
    const ww = b.y1 - b.y0;
    const hh = b.z1 - b.z0;
    if (u < 2 || u > ww - 2 || v < 2 || v > hh - 2) {
      f.mat = M.WOOD;
      f.alb = 0.6;
      return true;
    }
    f.mat = M.GREEN_PAINT;
    f.alb = 0.2 + (fbm(u * 0.1, v * 0.1, 3130, 2) - 0.5) * 0.1;
    if (Math.abs(u - ww / 2) < 0.6 && v < hh - 5) {
      f.mat = M.PAPER;
      f.alb = 0.7;
    }
    const line = Math.floor((hh - 6 - v) / 5);
    const col = u < ww / 2 ? 0 : 1;
    const lu = col ? u - ww / 2 - 4 : u - 5;
    const len = [[14, 17, 0, 0, 0, 0], [16, 12, 18, 15, 19, 13, 11]][col][line] ?? 0;
    const inner = (hh - 6 - v) % 5;
    if (line === 0 ? inner > 3 && lu > -1 && lu < 20 : inner > 1 && inner < 3 && lu > 0 && lu < len && hash2(Math.floor(lu), line + col * 9, 3131) > 0.28) {
      f.mat = M.PAPER;
      f.alb = 0.9;
    }
    // The last entry is underlined. Twice.
    if (col && line === 6 && (inner < 0.6 || inner > 3.8) && lu < 12) {
      f.mat = M.RED_FLAT;
      f.alb = 0.9;
    }
    return true;
  }
  panelled(f, 3140);
  return true;
};

const beyond = (c: number, alb: number, hue: number): Shader => (f) => {
  // A first glimpse of the room behind: its colour, darker towards the top.
  f.mat = hue;
  f.alb = alb * (0.5 + 0.5 * Math.max(0, 1 - f.v / 60)) + (hash2(Math.floor(f.u / 3), Math.floor(f.v / 3), c) - 0.5) * 0.1;
  return true;
};

const GATE = { y0: AR.gate.y0, y1: AR.gate.y1, h: AR.gate.h };
export const AR_GATE = edgeGateBoxes(L, GATE);

export function buildArchivBg(night = false): Surface {
  const w = AR.window;
  const s = buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [
      { wall: 'back', a0: AR.a1.x0, a1: AR.a1.x1, z0: 0, z1: AR.archH, arch: true, depth: 14, inner: beyond(1, 0.6, M.GREEN_PAINT) },
      { wall: 'back', a0: AR.a2.x0, a1: AR.a2.x1, z0: 0, z1: AR.archH, arch: true, depth: 14, inner: beyond(2, 0.4, M.STEEL) },
      { wall: 'back', a0: AR.a3.x0, a1: AR.a3.x1, z0: 0, z1: AR.archH, arch: true, depth: 14, inner: beyond(3, 0.5, M.COLD) },
      { wall: 'left', a0: AR.a4.y0, a1: AR.a4.y1, z0: 0, z1: AR.archH, arch: true, depth: 14, inner: beyond(4, 0.6, M.RED_PAINT) },
      { wall: 'left', a0: AR.a5.y0, a1: AR.a5.y1, z0: 0, z1: AR.archH, arch: true, depth: 14, inner: beyond(5, 0.6, M.HAZARD) },
      { wall: 'back', a0: w.x0, a1: w.x1, z0: w.z0, z1: w.z1, depth: 6, inner: night ? nightView : view },
    ],
  });
  // Glazing bars.
  const bar: Shader = (f) => ((f.mat = M.WOOD), (f.alb = 0.5), true);
  for (const x of [w.x0 + 25, w.x0 + 51]) s.box(x - 0.8, -1.4, w.z0, x + 0.8, 0, w.z1, bar);
  s.box(w.x0, -1.4, w.z0 + 34, w.x1, 0, w.z0 + 35.4, bar);
  return s;
}

/** Shut arches wear a roller blind with a padlock painted on it. */
export function buildBlind(k: 'a3' | 'a4' | 'a5'): Surface {
  const o = AR[k];
  const back = 'x0' in o;
  const a0 = 'x0' in o ? o.x0 : o.y0;
  const a1 = 'x0' in o ? o.x1 : o.y1;
  const s = surfaceFor([back ? [a0, -3, 0, a1, 0, AR.archH] : [-3, a0, 0, 0, a1, AR.archH]]);
  const r = (a1 - a0) / 2;
  const h = AR.archH;
  const sh: Shader = (f) => {
    const a = back ? f.x : f.y;
    if (f.z > h - r && Math.hypot(a - a0 - r, f.z - (h - r)) > r) return false;
    f.mat = M.STEEL_DARK;
    f.alb = 0.34 + (Math.floor(f.z) % 4 === 0 ? -0.16 : Math.floor(f.z) % 4 === 3 ? 0.1 : 0);
    const u = a - a0 - r;
    const v = f.z - 24;
    if (Math.abs(u) < 6 && v > -7 && v < 3) {
      f.mat = M.HAZARD;
      f.alb = Math.hypot(u, v + 1.6) < 1.6 || (Math.abs(u) < 0.8 && v < -1 && v > -5) ? 0.1 : 0.8;
    } else if (v >= 3 && v < 9 && Math.abs(Math.hypot(u, v - 3) - 4) < 1) {
      f.mat = M.HAZARD;
      f.alb = 0.8;
    }
    return true;
  };
  if (back) s.quad({ x: a0, y: -2, z: 0 }, { x: a1 - a0, y: 0, z: 0 }, { x: 0, y: 0, z: h }, sh, FACE.LEFT);
  else s.quad({ x: -2, y: a1, z: 0 }, { x: 0, y: -(a1 - a0), z: 0 }, { x: 0, y: 0, z: h }, sh, FACE.RIGHT);
  return s;
}
export const blindBox = (k: 'a3' | 'a4' | 'a5'): Box3 => {
  const o = AR[k];
  return 'x0' in o ? [o.x0, -3, 0, o.x1, -1, AR.archH] : [-3, o.y0, 0, -1, o.y1, AR.archH];
};

export const TV_BOX: Box3 = AR.tv;
export function buildTv(pic: Picture | null): Surface {
  const [x0, y0, , x1, y1] = AR.tv;
  const s = surfaceFor([[x0 - 2, y0, 0, x1 + 2, y1, 66]]);
  // Low cabinet with a console, a tangle of cables, and two controllers put away neatly.
  s.box(x0 - 2, y0, 0, x1 + 2, y1, 16, (f) => {
    planks(f, 3150, 40, 0.5);
    if (f.tag === FACE.LEFT && (seam(f.u, 24, 1) || f.v < 2 || (f.v > 7 && f.v < 9 && f.u % 24 > 9 && f.u % 24 < 15))) f.alb = 0.2;
    bevel(f, 0.2);
    return true;
  });
  s.box(x0 + 33, y0 + 8, 16, x1 + 1, y1 - 3, 19, (f) => {
    f.mat = M.STEEL_DARK;
    f.alb = 0.5;
    if (f.tag === FACE.TOP && f.u > 3 && f.u < 8 && f.v > 2 && f.v < 7) f.alb = 0.15;
    if (f.tag === FACE.LEFT && f.u > 1 && f.u < 2.4 && f.v > 1) f.emi = C.RED;
    return true;
  });
  television(s, [x0, y0 + 1, 16, x0 + 32, y1 - 3, 42], { pic, wood: true, seed: 3151, aerial: true });
  return s;
}

export const DUO_BOX: Box3 = AR.duo;
/** Under the cloth: something high with two shoulders. */
export function buildCloth(): Surface {
  const [x0, y0, , x1, y1, z1] = AR.duo;
  const s = surfaceFor([[x0 - 3, y0 - 3, 0, x1 + 3, y1 + 3, z1 + 3]]);
  const cloth: Shader = (f) => {
    const fold = fbm(f.u * 0.26, f.v * 0.03, 3160, 2);
    f.mat = M.RED_PAINT;
    f.alb = f.tag === FACE.TOP ? 0.62 : 0.4 + (fold - 0.5) * 0.7;
    if (f.tag !== FACE.TOP) {
      if (f.h < 6 && f.v < 1 + fold * 3) return false;
      // A gold hem.
      if (f.z < 5 + fold * 3 && f.z > 3 + fold * 3) {
        f.mat = M.COPPER;
        f.alb = 0.7;
      }
    }
    return true;
  };
  s.box(x0 - 2, y0 - 1, 0, x1 + 2, y1 + 2, 26, cloth);
  s.box(x0 - 1, y0 - 1, 25, x1 + 1, y1 - 7, z1, cloth);
  s.box(x0 + 5, y0 + 1, z1, x1 - 5, y1 - 10, z1 + 1.6, cloth);
  return s;
}

/** ZU ZWEIT: twice as wide as any other cabinet, two sticks, one screen. */
export function buildDuo(pic: Picture | null, lit: boolean): Surface {
  const s = surfaceFor([[AR.duo[0], AR.duo[1], 0, AR.duo[3], AR.duo[4], AR.duo[5] + 6]]);
  cabinet(s, [AR.duo[0], AR.duo[1], 0, AR.duo[3], AR.duo[4], AR.duo[5] + 5], { side: M.RED_PAINT, alb: 0.52, stripe: M.COPPER, name: 'ZU ZWEIT', pic, lamp: lit ? C.AMBER : undefined, seed: 3170, two: true });
  return s;
}

export const CHAIR_BOX: Box3 = AR.chair;
export function buildChair(): Surface {
  const [x0, y0, , x1, y1] = AR.chair;
  const s = surfaceFor([[x0, y0, 0, x1, y1, 32]]);
  const c: Shader = (f) => {
    f.mat = M.GREEN_PAINT;
    f.alb = 0.46 + (f.tag === FACE.TOP ? 0.12 : 0) + (fbm(f.u * 0.3, f.v * 0.3, 3180, 2) - 0.5) * 0.14;
    if (f.tag !== FACE.TOP && f.h > 12 && (Math.floor(f.u) + 2) % 6 === 0 && Math.floor(f.v) % 6 === 3) f.alb = 0.14;
    bevel(f, 0.2);
    return true;
  };
  s.box(x0 + 2, y0 + 2, 0, x1 - 2, y1 - 2, 3, (f) => ((f.mat = M.WOOD), (f.alb = 0.3), true));
  s.box(x0 + 4, y0 + 4, 3, x1 - 1, y1 - 4, 11, c);
  s.box(x0, y0, 3, x0 + 7, y1, 30, c);
  s.box(x0 + 5, y0, 3, x1, y0 + 5, 17, c);
  s.box(x0 + 5, y1 - 5, 3, x1, y1, 17, c);
  // A cushion with a heart container on it.
  s.box(x0 + 8, y0 + 8, 11, x0 + 11, y1 - 8, 21, (f) => {
    f.mat = M.CLOTH;
    f.alb = 0.7;
    const u = Math.abs(f.u - 5);
    const v = f.v - 5;
    if (f.tag === FACE.RIGHT && u + Math.max(0, -v) < 3.6 && v < 2.6 && v > -4) f.mat = M.RED_FLAT;
    return true;
  });
  return s;
}

export const BOOKS_BOX: Box3 = AR.books;
/** One pile of games, one pile of philosophy, and it is the same pile. */
export function buildBooks(): Surface {
  const [x0, y0, , x1, y1] = AR.books;
  const s = surfaceFor([[x0 - 2, y0 - 2, 0, x1 + 2, y1 + 2, 30]]);
  let z = 0;
  const kinds = [M.RED_PAINT, M.GREEN_PAINT, M.STEEL_DARK, M.WOOD, M.COPPER, M.STEEL_DARK, M.RED_PAINT, M.HAZARD];
  kinds.forEach((m, i) => {
    const h = 1.8 + hash2(i, 1, 3190) * 1.6;
    const dx = (hash2(i, 2, 3190) - 0.5) * 4;
    const dy = (hash2(i, 3, 3190) - 0.5) * 4;
    s.box(x0 + 1 + dx, y0 + 1 + dy, z, x1 - 1 + dx, y1 - 1 + dy, z + h, (f) => {
      f.mat = m;
      f.alb = 0.5;
      if (f.tag === FACE.LEFT && f.v > 0.5 && f.v < h - 0.5) {
        f.mat = M.PAPER;
        f.alb = 0.8;
      }
      bevel(f, 0.2);
      return true;
    });
    z += h;
  });
  // A mug.
  s.cylV((x0 + x1) / 2, (y0 + y1) / 2, 2.4, z, z + 5, (f) => ((f.mat = M.PAPER), (f.alb = f.tag === TAG.CYL_SIDE ? 0.8 : 0.3), true));
  return s;
}

export const LAMP_BOX: Box3 = [AR.lamp.x - 8, AR.lamp.y - 8, 0, AR.lamp.x + 8, AR.lamp.y + 8, 72];
export function buildFloorLamp(): Surface {
  const { x, y, z } = AR.lamp;
  const s = surfaceFor([[x - 10, y - 10, 0, x + 10, y + 10, z + 16]]);
  s.cylV(x, y, 5, 0, 2, (f) => (darkPaint(f, 0.4, 3200), true));
  s.cylV(x, y, 1, 2, z, (f) => (steel(f, 0.6, 3201), true));
  s.cylV(x, y, 8, z, z + 12, (f) => {
    f.mat = M.CLOTH;
    f.alb = 1;
    if (f.tag === TAG.CYL_SIDE) f.emi = f.v < 1.4 || f.v > 10.6 ? C.OCHRE : f.v < 6 ? C.PEACH : C.AMBER;
    else f.emi = C.WHITE;
    return true;
  });
  return s;
}

export const ASHELF_BOX: Box3 = AR.shelf;
/** Cartridges, spine by spine. The labels are his handwriting. */
export function buildAShelf(): Surface {
  const [x0, y0, , x1, y1, z1] = AR.shelf;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 14]]);
  const spine = [M.STEEL_DARK, M.STEEL_DARK, M.STEEL, M.RED_PAINT, M.GREEN_PAINT, M.STEEL_DARK, M.HAZARD];
  s.box(x0, y0, 0, x1, y1, z1, (f) => {
    planks(f, 3210, 90, 0.5);
    if (f.tag === FACE.LEFT && f.u > 2 && f.u < x1 - x0 - 2 && f.v > 2 && f.v < z1 - 2) {
      const row = Math.floor((f.v - 2) / 10);
      const v = (f.v - 2) % 10;
      if (v > 8.4) return true;
      const i = Math.floor(f.u / 3.4);
      const u = f.u % 3.4;
      const h = hash2(i, row, 3211);
      if (h > 0.93 || v > 7.6 - h * 1.4) {
        darkPaint(f, 0.05, 1);
        return true;
      }
      f.mat = spine[Math.floor(hash2(i, row, 3212) * spine.length)];
      f.alb = u < 0.7 ? 0.2 : 0.5;
      if (v > 2 && v < 5.6 && u > 1) {
        f.mat = M.PAPER;
        f.alb = 0.85;
      }
    }
    bevel(f, 0.2);
    return true;
  });
  // On top: a lost joystick, a row of tiny consoles, a cup that says INSERT COFFEE.
  s.box(x0 + 8, y0 + 3, z1, x0 + 20, y1 - 3, z1 + 4, (f) => (darkPaint(f, 0.4, 3213), bevel(f, 0.3), true));
  s.box(x0 + 13.5, y0 + 6, z1 + 4, x0 + 14.5, y0 + 7, z1 + 9, (f) => (steel(f, 0.9, 1), true));
  s.box(x0 + 12.6, y0 + 5, z1 + 9, x0 + 15.4, y0 + 8, z1 + 11.6, (f) => ((f.mat = M.RED_PAINT), (f.alb = 0.8), true));
  for (const [dx, m] of [[30, M.STEEL], [46, M.WOOD]] as const) s.box(x0 + dx, y0 + 3, z1, x0 + dx + 12, y1 - 4, z1 + 3.4, (f) => ((f.mat = m), (f.alb = 0.6 - (f.tag === FACE.TOP && f.u % 3 < 1 ? 0.3 : 0)), bevel(f, 0.3), true));
  s.cylV(x0 + 68, y0 + 7, 2.6, z1, z1 + 5, (f) => ((f.mat = M.PAPER), (f.alb = f.tag === TAG.CYL_SIDE ? 0.85 : 0.2), true));
  return s;
}

export const ABENCH_BOX: Box3 = AR.bench;
/** Workbench: an open cartridge, a soldering iron, a tiny pair of glasses. */
export function buildABench(): Surface {
  const [x0, y0, , x1, y1, z1] = AR.bench;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 16]]);
  s.box(x0, y0, z1 - 3, x1, y1, z1, (f) => (planks(f, 3220, 20, 0.6), bevel(f, 0.25), true));
  for (const x of [x0 + 1, x1 - 13]) s.box(x, y0 + 1, 0, x + 12, y1 - 1, z1 - 3, (f) => (planks(f, 3221, 20, 0.4), f.tag === FACE.LEFT && seam(f.v, 6, 1) && (f.alb = 0.16), bevel(f, 0.2), true));
  s.box(x0 + 6, y0 + 5, z1, x0 + 18, y0 + 13, z1 + 2.4, (f) => ((f.mat = M.STEEL_DARK), (f.alb = 0.5), f.tag === FACE.TOP && f.u > 2 && f.u < 10 && f.v > 2 && f.v < 6 && ((f.mat = M.GREEN_PAINT), (f.alb = 0.7)), true));
  s.box(x0 + 24, y0 + 6, z1, x0 + 34, y0 + 8, z1 + 1.4, (f) => ((f.mat = f.u > 7 ? M.COPPER : M.RED_PAINT), (f.alb = 0.8), true));
  television(s, [x0 + 40, y0 + 2, z1, x1 - 4, y1 - 3, z1 + 12], { pic: null, seed: 3222 });
  return s;
}

export const CACHE_BOX: Box3 = AR.cache;
/** The Zwischenspeicher: a steel box with a flap and the letters CACHE. */
export function buildCache(): Surface {
  const [x0, y0, , x1, y1, z1] = AR.cache;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 3]]);
  crate(s, [x0, y0, 0, x1, y1, 6], 3230);
  s.box(x0 + 1, y0 + 1, 6, x1 - 1, y1 - 1, z1, (f) => {
    f.mat = M.GREEN_PAINT;
    f.alb = 0.5;
    if (f.tag === FACE.LEFT) {
      f.alb = 0.44;
      if (f.v > 7) f.alb = 0.6;
      if (f.v > 1 && f.v < 6.4) {
        f.mat = M.PAPER;
        f.alb = 0.9;
        if (f.v > 1.6 && f.v < 5 && hash2(Math.floor(f.u), Math.floor(f.v), 3231) > 0.45 && f.u > 2 && f.u < 12) f.alb = 0.2;
      }
    }
    if (f.tag === FACE.TOP && Math.abs(f.u - 7) < 3 && Math.abs(f.v - 7) < 1) {
      f.mat = M.COPPER;
      f.alb = 0.9;
    }
    bevel(f, 0.2);
    return true;
  });
  return s;
}

/** The pneumatic post: a brass tube out of the ceiling, a box with a flap, and a tidy pile underneath. */
export const POST_BOX: Box3 = AR.post;
export function buildPost(offen: boolean): Surface {
  const [x0, , z0, x1, y1, z1] = AR.post;
  const cx = (x0 + x1) / 2;
  const s = surfaceFor([[x0 - 2, 0, z0 - 4, x1 + 2, y1 + 6, H]]);
  const brass = (alb: number): Shader => (f) => {
    f.mat = M.COPPER;
    f.alb = alb;
    // Couplings, one every arm's length.
    if (f.v % 26 < 2.4) f.alb = alb + 0.3;
    return true;
  };
  s.cylV(cx, 4, 3.4, z1, H, brass(0.62));
  // The little shelf with the letters of eleven years.
  s.box(x0 - 1, 0, z0 - 2, x1 + 1, y1 + 2, z0, (f) => {
    planks(f, 3240, 30, 0.6);
    return true;
  });
  s.box(x0, 0, z0, x1, y1, z1, (f) => {
    f.mat = M.STEEL;
    f.alb = 0.52;
    if (f.tag === FACE.LEFT) {
      const u = f.u;
      const v = f.v;
      if (u < 1.2 || u > x1 - x0 - 1.2 || v > z1 - z0 - 1.2) {
        f.mat = M.COPPER;
        f.alb = 0.8;
      } else if (v < 9 && u > 2.4 && u < 14.6) {
        // The pile: one envelope per year, edge on.
        f.mat = M.PAPER;
        f.alb = v % 1.7 < 0.5 ? 0.3 : 0.86;
        if (u > 6 && u < 8 && v > 7) {
          f.mat = M.RED_FLAT;
          f.alb = 0.8;
        }
      } else if (v > 11 && v < 21.5 && u > 2.6 && u < 14.4) {
        // The mouth of the tube, and the flap in front of it.
        f.mat = offen ? M.STEEL_DARK : M.COPPER;
        f.alb = offen ? 0.08 : 0.62;
        if (!offen && (v < 12.4 || v > 20 || u < 4 || u > 13)) f.alb = 0.9;
        if (!offen && v > 14.6 && v < 16 && u > 6.4 && u < 10.6) f.alb = 0.16;
      }
    }
    bevel(f, 0.14);
    return true;
  });
  // The lever.
  s.box(x1, 4, z0 + 15, x1 + 1.6, 5.6, z0 + 23, (f) => ((f.mat = M.RED_FLAT), (f.alb = 0.8), true));
  if (offen) {
    // Flap down, and a card that has only just arrived.
    s.box(x0 + 3, y1, z0 + 10, x1 - 3, y1 + 5, z0 + 11, (f) => ((f.mat = M.COPPER), (f.alb = 0.9), true));
    s.box(x0 + 4.4, y1 - 0.4, z0 + 11, x1 - 4.4, y1 + 3.4, z0 + 17, (f) => {
      f.mat = M.PAPER;
      f.alb = 0.96;
      if (f.tag === FACE.LEFT && f.v > 2 && f.v < 3 && f.u > 1.4 && f.u < 6) f.alb = 0.3;
      return true;
    });
  }
  return s;
}

export const AEGG_BOX = eggBox(AR.egg);
export function buildAEgg(): Surface {
  const s = surfaceFor([AEGG_BOX]);
  egg(s, AR.egg.x, AR.egg.y, AR.egg.z, M.GREEN_FLAT, M.PAPER);
  return s;
}

const TV_TEXT: Picture = (u, v, w, h) => {
  // The pattern of Kanal 0 as six marks: two, three, one.
  const k = Math.floor((u / w) * 11);
  const y = v / h;
  if (y > 0.42 && y < 0.6 && [1, 2, 4, 5, 6, 8].includes(k)) return C.WHITE;
  return hash2(u, v, 93) > 0.7 ? C.S6 : hash2(u, v, 94) > 0.4 ? C.S4 : C.S3;
};
const TV_THREE: Picture = (u, v, w, h) => {
  const y = v / h;
  if (y > 0.3 && y < 0.72) {
    const x = Math.floor((u / w) * 12);
    if (x > 0 && x < 11 && (Math.floor(y * 14) % 2 || x % 3)) return C.MINT;
  }
  return C.VOID;
};

export const ARK = {
  bg: 'ar.bg',
  bgNight: 'ar.bgnight',
  tv0: 'ar.tv0',
  tv1: 'ar.tv1',
  tv2: 'ar.tv2',
  tv3: 'ar.tv3',
  cloth: 'ar.cloth',
  duoOff: 'ar.duo0',
  duoOn: 'ar.duo1',
  chair: 'ar.chair',
  books: 'ar.books',
  lamp: 'ar.lamp',
  shelf: 'ar.shelf',
  bench: 'ar.bench',
  cache: 'ar.cache',
  egg: 'ar.egg',
  post0: 'ar.post0',
  post1: 'ar.post1',
  blind3: 'ar.blind3',
  blind4: 'ar.blind4',
  blind5: 'ar.blind5',
  postA: 'ar.posta',
  postB: 'ar.postb',
  lintel: 'ar.lintel',
} as const;

export function archivJobs(): BakeJob[] {
  return [
    { key: ARK.bg, build: () => buildArchivBg(), lights: ['tag'] },
    { key: ARK.bgNight, build: () => buildArchivBg(true), lights: ['abend'] },
    { key: ARK.tv0, build: () => buildTv(PIC.rausch) },
    { key: ARK.tv1, build: () => buildTv(TV_TEXT) },
    { key: ARK.tv2, build: () => buildTv(null) },
    { key: ARK.tv3, build: () => buildTv(TV_THREE) },
    { key: ARK.cloth, build: buildCloth },
    { key: ARK.duoOff, build: () => buildDuo(null, false) },
    { key: ARK.duoOn, build: () => buildDuo(PIC.still, true) },
    { key: ARK.chair, build: buildChair },
    { key: ARK.books, build: buildBooks },
    { key: ARK.lamp, build: buildFloorLamp },
    { key: ARK.shelf, build: buildAShelf },
    { key: ARK.bench, build: buildABench },
    { key: ARK.cache, build: buildCache },
    { key: ARK.egg, build: buildAEgg },
    { key: ARK.post0, build: () => buildPost(false) },
    { key: ARK.post1, build: () => buildPost(true) },
    { key: ARK.blind3, build: () => buildBlind('a3') },
    { key: ARK.blind4, build: () => buildBlind('a4') },
    { key: ARK.blind5, build: () => buildBlind('a5') },
    { key: ARK.postA, build: () => edgeGatePart(AR_GATE.postA) },
    { key: ARK.postB, build: () => edgeGatePart(AR_GATE.postB) },
    { key: ARK.lintel, build: () => edgeGatePart(AR_GATE.lintel, 'FLÜGEL C') },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: AR_LIGHTING,
  items: (light?: string) => [
    { key: ARK.bg, build: () => buildArchivBg(light === 'abend'), bg: true },
    { key: ARK.tv0, build: () => buildTv(light === 'abend' ? TV_TEXT : PIC.rausch), box: B(TV_BOX) },
    ...(light === 'abend'
      ? [{ key: ARK.duoOn, build: () => buildDuo(PIC.still, true), box: B(DUO_BOX) }]
      : [
          { key: ARK.cloth, build: buildCloth, box: B(DUO_BOX) },
          { key: ARK.blind3, build: () => buildBlind('a3'), box: B(blindBox('a3')) },
          { key: ARK.blind4, build: () => buildBlind('a4'), box: B(blindBox('a4')) },
          { key: ARK.blind5, build: () => buildBlind('a5'), box: B(blindBox('a5')) },
        ]),
    { key: ARK.chair, build: buildChair, box: B(CHAIR_BOX) },
    { key: ARK.books, build: buildBooks, box: B(BOOKS_BOX) },
    { key: ARK.lamp, build: buildFloorLamp, box: B(LAMP_BOX) },
    { key: ARK.shelf, build: buildAShelf, box: B(ASHELF_BOX) },
    { key: ARK.bench, build: buildABench, box: B(ABENCH_BOX) },
    { key: ARK.cache, build: buildCache, box: B(CACHE_BOX) },
    { key: ARK.egg, build: buildAEgg, box: B(AEGG_BOX) },
    { key: ARK.post0, build: () => buildPost(light === 'abend'), box: B(POST_BOX) },
    { key: ARK.postA, build: () => edgeGatePart(AR_GATE.postA), box: B(AR_GATE.postA) },
    { key: ARK.postB, build: () => edgeGatePart(AR_GATE.postB), box: B(AR_GATE.postB) },
    { key: ARK.lintel, build: () => edgeGatePart(AR_GATE.lintel, 'FLÜGEL C'), box: B(AR_GATE.lintel) },
  ],
};
