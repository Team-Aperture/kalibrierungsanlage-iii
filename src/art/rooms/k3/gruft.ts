/**
 * Art for chapter 3, place 4 – Raum 2, GRUFT. A crypt as a role-playing game would build it:
 * far too tall an organ, far too many candles, monsters of painted cardboard, and a small
 * dial on the wall that sets the drama.
 */

import { GR, type Box3 } from '../../../content/rooms/k3.layout';
import { fbm, hash2 } from '../../../core/rng';
import { egg, eggBox } from '../../archiv';
import { buildShell, lamp, lighting, planks, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, steel } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';

const { L, W, H } = GR;
const flames = [...GR.torches.map((t) => lamp(t.x, 8, t.z + 8, 96, 2.0, 'amber')), lamp(8, GR.torchLeft.y, GR.torchLeft.z + 8, 96, 1.9, 'amber'), lamp(124, 96, 34, 70, 1.7, 'amber')];
export const GR_LIGHTING: Record<string, LightingState> = {
  drama: lighting('drama', 0.26, [...flames, spot(124, -10, 112, [0, 0.55, -0.83], 170, 1.5, 'red', 0.92, 0.7), lamp(206, 128, 74, 130, 1.5, 'cold', { wrap: 0.7 }), lamp(60, 150, 70, 120, 1.0, 'cold', { wrap: 0.6 })]),
  ruhe: lighting('ruhe', 0.5, [...flames, spot(124, 80, 110, [0, 0, -1], 190, 1.3, 'neutral', 0.86, 0.5), lamp(206, 128, 74, 140, 1.4, 'neutral', { wrap: 0.7 }), lamp(60, 150, 70, 130, 1.0, 'neutral', { wrap: 0.6 })]),
};

function stones(f: Frag, a: number, b: number, w: number, h: number, seed: number, base: number): void {
  const row = Math.floor(b / h);
  const u = a + (row % 2) * (w / 2);
  const i = Math.floor(u / w);
  const fu = u - i * w;
  const fv = b - row * h;
  f.mat = M.STEEL;
  f.alb = base + (hash2(i, row, seed) - 0.5) * 0.18 + (fbm(a * 0.2, b * 0.2, seed + 1, 2) - 0.5) * 0.14;
  if (fu < 1 || fv < 1) f.alb = base * 0.4;
  else if (fv > h - 1.2) f.alb += 0.1;
}

const floorShader: Shader = (f) => {
  stones(f, f.x, f.y, 24, 20, 3401, 0.46);
  // A red runner towards the organ, frayed.
  if (f.x > 106 && f.x < 142 && f.y < 150 - hash2(Math.floor(f.x), 1, 3402) * 5) {
    f.mat = M.RED_PAINT;
    f.alb = 0.42 + (fbm(f.x * 0.2, f.y * 0.2, 3403, 2) - 0.5) * 0.16;
    if (f.x < 109 || f.x > 139) {
      f.mat = M.COPPER;
      f.alb = 0.6;
    }
  }
  return true;
};

const flameShape = (f: Frag, u: number, v: number): boolean => {
  if (v < 0 || v > 9 || Math.abs(u) > 3 - v * 0.33 + Math.sin(v) * 0.4) return false;
  f.mat = M.GLASS;
  f.emi = v < 3 && Math.abs(u) < 1.2 ? C.WHITE : v < 6 ? C.AMBER : C.OCHRE;
  return true;
};

const torch = (f: Frag, a: number, z: number, ta: number, tz: number): boolean => {
  const u = a - ta;
  const v = z - tz;
  if (Math.abs(u) < 1.2 && v > -12 && v <= 0) {
    f.mat = M.WOOD;
    f.alb = 0.5;
    return true;
  }
  if (Math.abs(u) < 3 && v > -3 && v <= 0) {
    steel(f, 0.4, 1);
    return true;
  }
  return flameShape(f, u, v);
};

const backShader: Shader = (f) => {
  for (const t of GR.torches) if (torch(f, f.x, f.z, t.x, t.z)) return true;
  // Gothic windows with nothing behind them but paint.
  for (const c of [34, 214]) {
    const u = Math.abs(f.x - c);
    const top = 96 - u * u * 0.13;
    if (u < 12 && f.z > 56 && f.z < top) {
      f.mat = M.PAPER;
      f.alb = 0.2;
      const k = Math.floor((f.x + f.z) / 7) + Math.floor((f.x - f.z + 200) / 7);
      if (u < 0.8 || u > 10.6 || f.z > top - 1.6 || f.z < 57.6) f.alb = 0.1;
      else {
        f.mat = [M.COLD, M.RED_FLAT, M.AMBER_FLAT, M.COLD][k % 4];
        f.alb = 0.55;
      }
      return true;
    }
  }
  stones(f, f.x, f.z, 18, 11, 3410, 0.42);
  if (f.z < 9) f.alb *= 0.7;
  return true;
};

const leftShader: Shader = (f) => {
  if (torch(f, f.y, f.z, GR.torchLeft.y, GR.torchLeft.z)) return true;
  if (sign(f, 'WER DIES LIEST', W - 176, 74, 0.8, M.PAPER) || sign(f, 'KANN LESEN', W - 172, 66, 0.8, M.PAPER)) return true;
  stones(f, f.y, f.z, 18, 11, 3420, 0.42);
  if (f.z < 9) f.alb *= 0.7;
  return true;
};

export function buildGruftBg(): Surface {
  const d = GR.door;
  const s = buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [{ wall: 'left', a0: d.y0, a1: d.y1, z0: 0, z1: d.h, arch: true }],
  });
  // Cobwebs in the corner: threads between the walls.
  for (let i = 0; i < 26; i++) for (let k = 0; k < 4; k++) if ((i + k) % 3) s.point(1 + k * 5, Math.max(0.5, 18 - i * 0.7 - k * 4), 100 - Math.abs(i - 13) * 0.5 - k * 3, M.PAPER, 0.6);
  return s;
}

export const ORGAN_BOX: Box3 = GR.organ;
export function buildOrgan(): Surface {
  const [x0, y0, , x1, y1] = GR.organ;
  const s = surfaceFor([[x0, y0, 0, x1, y1 + 8, 100]]);
  const wood: Shader = (f) => {
    planks(f, 3430, 40, 0.4);
    if (f.tag === FACE.LEFT && f.v > 3 && f.v < 24 && (f.u % 26 < 1.4 || f.v < 4.4 || f.v > 22.6)) f.alb = 0.62;
    bevel(f, 0.25);
    return true;
  };
  s.box(x0, y0, 0, x1, y1 - 2, 30, wood);
  // Two rows of keys; one of them is yellowed, one is a doorbell.
  s.box(x0 + 22, y1 - 2, 14, x1 - 22, y1 + 6, 20, (f) => {
    darkPaint(f, 0.2, 3431);
    if (f.tag === FACE.TOP) {
      f.mat = M.PAPER;
      const k = Math.floor(f.u / 2.2);
      f.alb = f.u % 2.2 < 0.5 ? 0.2 : k === 9 ? 0.5 : 0.95;
      if (f.v < 4 && k % 7 !== 2 && k % 7 !== 6 && f.u % 2.2 > 1.1) f.alb = 0.08;
      if (k === 14) f.mat = M.RED_FLAT;
    }
    bevel(f, 0.2);
    return true;
  });
  // Pipes, tallest at the sides.
  for (let i = 0; i < 13; i++) {
    const x = x0 + 6 + i * 5.7;
    const h = 34 + Math.abs(i - 6) * 5.4 + (i % 2) * 2;
    s.cylV(x, y0 + 9, 2.6, 30, 30 + h, (f) => {
      f.mat = M.COPPER;
      f.alb = f.tag === TAG.CYL_SIDE ? 0.66 : 0.06;
      if (f.tag === TAG.CYL_SIDE) {
        if (f.v > 5 && f.v < 9) f.alb = 0.1;
        if (f.v < 1.6 || f.v > h - 1.6 || (f.v > 10 && f.v < 11)) f.alb = 0.95;
      }
      return true;
    });
  }
  s.box(x0, y0, 30, x0 + 3, y0 + 14, 88, wood);
  s.box(x1 - 3, y0, 30, x1, y0 + 14, 88, wood);
  return s;
}

export const GTABLE_BOX: Box3 = GR.table;
/** Where THE ETERNAL CRYPT is played: a board, some dice, four candles. */
export function buildGTable(): Surface {
  const [x0, y0, , x1, y1, z1] = GR.table;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 16]]);
  s.box(x0, y0, z1 - 4, x1, y1, z1, (f) => {
    planks(f, 3440, 44, 0.52);
    if (f.tag === FACE.TOP && f.u > 8 && f.u < 36 && f.v > 3 && f.v < 21) {
      f.mat = M.PAPER;
      const i = Math.floor((f.u - 8) / 4);
      const j = Math.floor((f.v - 3) / 4);
      f.alb = (i + j) % 2 ? 0.66 : 0.84;
      if (hash2(i, j, 3441) > 0.76) {
        f.mat = [M.GREEN_FLAT, M.RED_FLAT, M.STEEL_DARK][Math.floor(hash2(i, j, 3442) * 3)];
        f.alb = 0.8;
      }
    }
    bevel(f, 0.2);
    return true;
  });
  s.box(x0 + 6, y0 + 5, 0, x1 - 6, y1 - 5, z1 - 4, (f) => (planks(f, 3443, 40, 0.3), true));
  for (const [x, y, h] of [[x0 + 4, y0 + 4, 7], [x1 - 4, y0 + 5, 9], [x1 - 4, y1 - 4, 5], [x0 + 4, y1 - 4, 6]] as const) {
    s.cylV(x, y, 1.6, z1, z1 + h, (f) => ((f.mat = M.PAPER), (f.alb = 0.85), true));
    for (let k = 0; k < 4; k++) s.point(x, y, z1 + h + k, M.PAPER, 1, k < 2 ? C.WHITE : C.AMBER);
  }
  return s;
}

export const COFFIN_BOX: Box3 = GR.coffin;
/** The coffin in the corner is a sandbox: there are three toy cars and a blanket in it. */
export function buildCoffin(): Surface {
  const [x0, y0, , x1, y1, z1] = GR.coffin;
  const s = surfaceFor([[x0, y0 - 4, 0, x1, y1, z1 + 30]]);
  s.box(x0, y0, 0, x1, y1, z1, (f) => {
    planks(f, 3450, 52, 0.42);
    if (f.tag === FACE.LEFT && (f.v < 1.6 || f.v > z1 - 2)) {
      f.mat = M.COPPER;
      f.alb = 0.7;
    }
    if (f.tag === FACE.TOP && f.u > 2 && f.u < x1 - x0 - 2 && f.v > 2 && f.v < y1 - y0 - 2) {
      f.mat = M.RED_PAINT;
      f.alb = 0.36 + (fbm(f.u * 0.2, f.v * 0.2, 3451, 2) - 0.5) * 0.3;
      if (f.u < 14) {
        f.mat = M.PAPER;
        f.alb = 0.85;
      }
    }
    bevel(f, 0.2);
    return true;
  });
  // The lid leans against the wall.
  s.box(x0 + 4, y0 - 3, 0, x1 - 4, y0, z1 + 26, (f) => {
    planks(f, 3452, 52, 0.36);
    // Not a cross: a control pad.
    if (f.tag === FACE.LEFT && Math.abs(f.u - 22) < (Math.abs(f.v - 29) < 2.4 ? 7 : 2.4) && Math.abs(f.v - 29) < 7) {
      f.mat = M.COPPER;
      f.alb = 0.9;
    }
    return true;
  });
  return s;
}

export const CHEST_BOX: Box3 = GR.chest;
export function buildChest(): Surface {
  const [x0, y0, , x1, y1, z1] = GR.chest;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 1]]);
  s.box(x0, y0, 0, x1, y1, z1, (f) => {
    planks(f, 3460, 24, 0.5);
    if (f.tag !== FACE.TOP) {
      if (Math.abs(f.v - 10) < 1 || f.u < 2 || f.u > f.w - 2) {
        f.mat = M.COPPER;
        f.alb = 0.8;
      }
      if (f.tag === FACE.LEFT && Math.abs(f.u - 12) < 2.4 && f.v > 5 && f.v < 12) {
        f.mat = M.HAZARD;
        f.alb = Math.hypot(f.u - 12, f.v - 9) < 1 ? 0.05 : 0.95;
      }
    }
    bevel(f, 0.25);
    return true;
  });
  return s;
}

export const STATUE_BOX: Box3 = GR.statue;
/** A stone knight who takes himself seriously. Somebody has given him a paper hat. */
export function buildStatue(): Surface {
  const [x0, y0, , x1, y1] = GR.statue;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const s = surfaceFor([[x0, y0, 0, x1, y1, 66]]);
  const st: Shader = (f) => {
    f.mat = M.STEEL;
    f.alb = 0.62 + (fbm(f.u * 0.4, f.v * 0.4, 3470, 2) - 0.5) * 0.24;
    bevel(f, 0.25);
    return true;
  };
  s.box(x0, y0, 0, x1, y1, 8, st);
  s.box(cx - 5, cy - 4, 8, cx + 5, cy + 4, 24, st);
  s.box(cx - 7, cy - 5, 24, cx + 7, cy + 5, 40, st);
  s.box(cx - 4, cy - 4, 40, cx + 4, cy + 4, 50, (f) => {
    st(f);
    if (f.tag !== FACE.TOP && f.v > 4 && f.v < 6) f.alb = 0.06;
    return true;
  });
  s.box(cx - 1, cy + 5, 8, cx + 1, cy + 7, 38, st);
  s.box(cx - 5, cy + 5, 30, cx + 5, cy + 7, 32, st);
  const hat: Shader = (f) => ((f.mat = M.PAPER), (f.alb = 0.9 - (Math.floor(f.v) % 2) * 0.12), true);
  for (let i = 0; i < 6; i++) s.box(cx - 7 + i, cy - 2, 50 + i, cx + 7 - i, cy + 2, 51 + i, hat);
  return s;
}

const FIGURES: Record<string, string[]> = {
  schleim: ['.....MM.....', '...MGGGGM...', '..MGGGGGGM..', '.MGGGGGGGGM.', '.GGWWGGWWGG.', 'GGGWKGGKWGGG', 'GGGGGGGGGGGG', 'GGGGKKKKGGGG', 'GGGGGGGGGGGG', '.hGGGGGGGGh.'],
  ruestung: ['....sSSs....', '...SSSSSS...', '...SKKKKS...', '...SSSSSS...', '..RSSssSSR..', '.SSSSssSSSS.', '.SS.SssS.SS.', '.SS.SSSS.SA.', '....SSSS..A.', '...SS..SS.A.', '...SS..SS.A.', '..SSS..SSS..'],
  gespenst: ['....WWWW....', '..WWWWWWWW..', '.WWWWWWWWWW.', '.WWKKWWKKWW.', '.WWKKWWKKWW.', '.WWWWWWWWWW.', '.WWWWKKWWWW.', '.WWWWKKWWWW.', '.WWWWWWWWWW.', '.WWWWWWWWWW.', '.WW.WWWW.WW.', '.W...WW...W.'],
};
const FIG: Record<string, [number, number]> = { G: [M.GREEN_FLAT, 0.8], M: [M.GREEN_FLAT, 1], h: [M.GREEN_PAINT, 0.4], W: [M.PAPER, 0.95], K: [M.STEEL_DARK, 0.05], S: [M.STEEL, 0.75], s: [M.STEEL, 1], R: [M.RED_FLAT, 0.9], A: [M.COPPER, 0.9] };

export const standeeBox = (i: number): Box3 => {
  const t = GR.standees[i];
  return [t.x - 13, t.y - 4, 0, t.x + 13, t.y + 4, 30];
};
/** Cardboard on a wooden stand, printed on one side only. */
export function buildStandee(i: number): Surface {
  const t = GR.standees[i];
  const fig = FIGURES[t.kind];
  const w = fig[0].length;
  const h = fig.length;
  const px = 2;
  const s = surfaceFor([[t.x - 13, t.y - 4, 0, t.x + 13, t.y + 4, 32]]);
  s.box(t.x - 6, t.y - 4, 0, t.x + 6, t.y + 4, 2, (f) => (planks(f, 3480, 12, 0.5), true));
  s.quad({ x: t.x - (w * px) / 2 - 1, y: t.y, z: 2 }, { x: w * px + 2, y: 0, z: 0 }, { x: 0, y: 0, z: h * px + 2 }, (f) => {
    const at = (du: number, dv: number) => fig[h - 1 - Math.floor((f.v - 1 + dv) / px)]?.[Math.floor((f.u - 1 + du) / px)] ?? '.';
    const c = at(0, 0);
    if (c === '.') {
      // Cut out with a white rim.
      if ([[-1, 0], [1, 0], [0, -1], [0, 1]].every(([a, b]) => at(a, b) === '.')) return false;
      f.mat = M.PAPER;
      f.alb = 0.8;
      return true;
    }
    [f.mat, f.alb] = FIG[c];
    return true;
  }, FACE.LEFT);
  return s;
}

export const DRAMA_BOX: Box3 = GR.drama;
/** A lectern with a dial: DRAMA from one to eleven. */
export function buildDrama(): Surface {
  const [x0, y0, , x1, y1, z1] = GR.drama;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 1]]);
  s.box(x0 + 3, y0 + 3, 0, x1 - 3, y1 - 3, z1 - 8, (f) => (planks(f, 3490, 12, 0.4), bevel(f, 0.2), true));
  s.box(x0, y0, z1 - 8, x1, y1, z1, (f) => {
    darkPaint(f, 0.4, 3491);
    if (f.tag === FACE.TOP) {
      const u = f.u - 7;
      const v = f.v - 6;
      const d = Math.hypot(u, v);
      if (d < 4.4) {
        f.mat = M.PAPER;
        f.alb = d > 3.2 ? 0.2 : 0.95;
        if (Math.abs(u - v) < 1 && u > 0) f.mat = M.RED_FLAT;
      }
    }
    if (f.tag === FACE.LEFT && f.v > 2 && f.v < 6.4) f.emi = f.u > 11 ? C.RED : f.u > 8 ? C.AMBER : f.u > 2 ? C.OCHRE : C.VOID;
    bevel(f, 0.3);
    return true;
  });
  return s;
}

export const GEGG_BOX = eggBox(GR.egg);
export function buildGEgg(): Surface {
  const s = surfaceFor([GEGG_BOX]);
  egg(s, GR.egg.x, GR.egg.y, GR.egg.z, M.STEEL_DARK, M.RED_FLAT);
  return s;
}

export const GRK = { bg: 'gr.bg', organ: 'gr.organ', table: 'gr.table', coffin: 'gr.coffin', chest: 'gr.chest', statue: 'gr.statue', s0: 'gr.s0', s1: 'gr.s1', s2: 'gr.s2', drama: 'gr.drama', egg: 'gr.egg' } as const;
const parts: [string, () => Surface, Box3][] = [
  [GRK.organ, buildOrgan, ORGAN_BOX],
  [GRK.table, buildGTable, GTABLE_BOX],
  [GRK.coffin, buildCoffin, COFFIN_BOX],
  [GRK.chest, buildChest, CHEST_BOX],
  [GRK.statue, buildStatue, STATUE_BOX],
  [GRK.s0, () => buildStandee(0), standeeBox(0)],
  [GRK.s1, () => buildStandee(1), standeeBox(1)],
  [GRK.s2, () => buildStandee(2), standeeBox(2)],
  [GRK.drama, buildDrama, DRAMA_BOX],
  [GRK.egg, buildGEgg, GEGG_BOX],
];
export const gruftJobs = (): BakeJob[] => [{ key: GRK.bg, build: buildGruftBg }, ...parts.map(([key, build]) => ({ key, build }))];
export const PREVIEW = {
  lighting: GR_LIGHTING,
  items: () => [{ key: GRK.bg, build: buildGruftBg, bg: true }, ...parts.map(([key, build, box]) => ({ key, build, box: box as number[] }))],
};
