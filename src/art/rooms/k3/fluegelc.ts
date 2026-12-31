/**
 * Art for chapter 3, place 1 – FLÜGEL C. A corridor that has been closed for years: dust
 * sheets over everything, windows blind with dirt and the first sun behind them, and in the
 * dust the footprints of somebody with three toes.
 */

import { FC, type Box3 } from '../../../content/rooms/k3.layout';
import { fbm, hash2 } from '../../../core/rng';
import { egg, eggBox } from '../../archiv';
import { buildShell, cardboard, crate, doorFrame, lamp, lighting, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, grime, hazard, rustStreaks, seam } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';

const { L, W, H } = FC;

const sun = (w: { x0: number; x1: number }) => spot((w.x0 + w.x1) / 2, -30, 92, [0, 0.62, -0.78], 170, 1.7, 'amber', 0.9, 0.6);
const tubes = [lamp(280, 60, 70, 120, 0.9, 'cold'), lamp(160, 80, 80, 260, 0.45, 'cold', { wrap: 0.8 })];
const base = [...FC.windows.map(sun), ...tubes];
export const FC_LIGHTING: Record<string, LightingState> = {
  // Green light flickers under the door while somebody is in there.
  zu: lighting('zu', 0.34, [...base, lamp(4, 48, 6, 62, 1.5, 'green')]),
  offen: lighting('offen', 0.4, [...base, lamp(-6, 48, 34, 110, 1.9, 'amber')]),
  // The same evening as in the hall next door: no sun in the panes, only the tubes and the warm light from the open door.
  abend: lighting('abend', 0.34, [...tubes, lamp(-6, 48, 34, 110, 1.9, 'amber')]),
};

/** Footprints: three toes forward, one back, from the door along the corridor and back again. */
function print(x: number, y: number): boolean {
  for (const [y0, dir, phase] of [[56, -1, 0], [40, 1, 7]] as const) {
    const n = Math.round((x - phase) / 17);
    const px = n * 17 + phase;
    if (px < 16 || px > 236) continue;
    const py = y0 + (n % 2 ? 4 : -4) + (hash2(n, y0, 5) - 0.5) * 2;
    const u = (x - px) * dir;
    const v = y - py;
    if (u > -4 && u < 4.6 && (Math.abs(v) < 0.7 || (u > 0 && Math.abs(Math.abs(v) - u * 0.75) < 0.7))) return true;
  }
  return false;
}

const floorShader: Shader = (f) => {
  const t = 20;
  const i = Math.floor(f.x / t);
  const j = Math.floor(f.y / t);
  f.mat = M.STEEL;
  f.alb = 0.42 + ((i + j) % 2 ? 0.08 : 0) + (fbm(f.x * 0.05, f.y * 0.05, 3001, 3) - 0.5) * 0.16;
  if (seam(f.x, t, 0.8) || seam(f.y, t, 0.8)) f.alb -= 0.12;
  // Dust lies thick at the edges.
  const dust = Math.max(0, Math.abs(f.y - 48) - 22) / 26;
  f.alb += dust * 0.14 + (fbm(f.x * 0.12, f.y * 0.12, 3002, 2) > 0.62 ? 0.05 : 0);
  if (print(f.x, f.y)) {
    f.mat = M.STEEL_DARK;
    f.alb = 0.2;
  }
  return true;
};

const wall = (f: Frag, seed: number): void => {
  // Institutional green below, cream above, and a handrail between them.
  if (f.v < 30) {
    f.mat = M.GREEN_PAINT;
    f.alb = 0.32 + (fbm(f.u * 0.06, f.v * 0.08, seed, 3) - 0.5) * 0.2;
    if (fbm(f.u * 0.1, f.v * 0.1, seed + 3, 2) > 0.72) {
      f.mat = M.STEEL;
      f.alb = 0.4;
    }
  } else {
    f.mat = M.STEEL;
    f.alb = 0.54 + (fbm(f.u * 0.04, f.v * 0.05, seed + 1, 3) - 0.5) * 0.2;
    if (f.v > H - 7) f.alb = 0.3;
  }
  if (Math.abs(f.v - 30) < 1.6) {
    f.mat = M.WOOD;
    f.alb = 0.6 - Math.abs(f.v - 30.4) * 0.2;
  }
  if (f.v < 3) darkPaint(f, 0.3, seed + 2);
  rustStreaks(f, H, 0.12, seed + 4);
  grime(f, 12, seed + 5);
};

const backShader = (night: boolean): Shader => (f) => {
  for (const w of FC.windows) {
    if (f.x < w.x0 - 3 || f.x > w.x1 + 3 || f.z < FC.windowZ.z0 - 3 || f.z > FC.windowZ.z1 + 3) continue;
    const u = f.x - w.x0;
    const v = f.z - FC.windowZ.z0;
    const ww = w.x1 - w.x0;
    const hh = FC.windowZ.z1 - FC.windowZ.z0;
    if (u < 0 || u > ww || v < 0 || v > hh) {
      f.mat = M.WOOD;
      f.alb = 0.4;
      return true;
    }
    // Two boards nailed across the last one.
    if (w.x0 > 200 && (Math.abs(v - 12 - u * 0.14) < 3.4 || Math.abs(v - 31 + u * 0.2) < 3.4)) {
      f.mat = M.WOOD;
      f.alb = 0.56 + (fbm(f.u * 0.4, f.v * 0.1, 3010, 2) - 0.5) * 0.2;
      return true;
    }
    if (Math.abs(u - ww / 2) < 1.2 || Math.abs(v - hh * 0.6) < 1) {
      f.mat = M.WOOD;
      f.alb = 0.3;
      return true;
    }
    f.mat = M.GLASS;
    f.alb = 0.3;
    // Dirty panes with the sunrise behind them; somebody has wiped a round peephole.
    const wiped = w.x0 < 90 && Math.hypot(u - 9, v - 11) < 6;
    const g = v / hh + (fbm(f.x * 0.09, f.z * 0.09, 3011, 3) - 0.5) * 0.5;
    if (night) {
      // In the evening the same panes are dark, and the dirt is all that is left to see on them.
      f.emi = wiped ? (v < 9 ? C.VOID : C.S1) : g > 0.66 ? C.S2 : g > 0.3 ? C.S1 : C.VOID;
      if (!wiped && hash2(Math.floor(f.x), Math.floor(f.z), 3012) > 0.86) f.emi = C.S2;
      return true;
    }
    f.emi = wiped ? (v < 9 ? C.S5 : g > 0.4 ? C.PEACH : C.SALMON) : g > 0.92 ? C.S7 : g > 0.66 ? C.BR4 : g > 0.38 ? C.OCHRE : g > 0.2 ? C.BR4 : C.BR3;
    if (!wiped && hash2(Math.floor(f.x), Math.floor(f.z), 3012) > 0.86) f.emi = C.BR3;
    return true;
  }
  // Notice board with paper nobody has read since.
  if (f.x > 104 && f.x < 128 && f.z > 42 && f.z < 66) {
    f.mat = M.WOOD;
    f.alb = 0.42;
    const u = f.x - 104;
    const v = f.z - 42;
    if (u < 1.4 || u > 22.6 || v < 1.4 || v > 22.6) f.alb = 0.24;
    else if ((u > 3 && u < 11 && v > 9 && v < 20) || (u > 13 && u < 21 && v > 4 && v < 14)) {
      f.mat = M.PAPER;
      f.alb = Math.floor(v) % 2 ? 0.86 : 0.6;
    }
    return true;
  }
  if (sign(f, 'FLÜGEL C', 262, 64, 0.2, M.STEEL_DARK)) return true;
  wall(f, 3020);
  return true;
};

const D = { a0: FC.door.y0, a1: FC.door.y1, h: FC.door.h };
const leftShader: Shader = (f) => {
  if (sign(f, 'ARCHIV', W - 60, 68, 0.2, M.STEEL_DARK)) return true;
  if (doorFrame(f, f.y, f.z, D)) {
    // No hazard stripes here: a plain wooden frame.
    f.mat = M.WOOD;
    f.alb = 0.36 + (f.z > D.h + 1 ? 0.14 : 0);
    return true;
  }
  wall(f, 3030);
  return true;
};

export function buildFluegelBg(night = false): Surface {
  const s = buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader(night),
    left: leftShader,
    openings: [
      {
        wall: 'left',
        a0: D.a0,
        a1: D.a1,
        z0: 0,
        z1: D.h,
        inner: (f) => {
          // The warm light of the hall.
          f.mat = M.WOOD;
          f.alb = 0.8;
          return true;
        },
      },
    ],
  });
  // Barrier tape at the outer end, hanging in a tired bow. Whoever is allowed in climbs over.
  const t = FC.tape;
  for (const y of [t.y0, t.y1]) s.box(t.x - 1, y - 1, 0, t.x + 1, y + 1, 26, (f) => (hazard(f, 5, 3040), true));
  return s;
}

export const DOOR_BOX: Box3 = [-3, D.a0, 0, 0, D.a1, D.h];
/** The door: ordinary wood, a peephole, a slot, and a handwritten sign. */
export function buildDoor(): Surface {
  const s = surfaceFor([DOOR_BOX]);
  s.box(-3, D.a0, 0, -1, D.a1, D.h, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = 0.3 + (fbm(f.u * 0.2, f.v * 0.08, 3050, 2) - 0.5) * 0.12;
    if (f.tag !== FACE.RIGHT) return true;
    const w = D.a1 - D.a0;
    const u = f.u;
    const v = f.v;
    // Light under the door and through the slot.
    if (v < 1.2) {
      f.emi = C.MINT;
      return true;
    }
    for (const [v0, v1] of [[4, 19], [36, 49]] as const)
      if (u > 3 && u < w - 3 && v > v0 && v < v1 && (u < 4 || u > w - 4 || v < v0 + 1 || v > v1 - 1)) f.alb = u < 4 || v > v1 - 1 ? 0.14 : 0.5;
    // BITTE KLOPFEN.
    if (v > 21 && v < 34) {
      f.mat = M.PAPER;
      f.alb = 0.88;
      if (sign(f, 'BITTE', 4.6, 32.6, 0.1, M.STEEL_DARK) || sign(f, 'KLOPFEN', 0.6, 26.6, 0.1, M.RED_FLAT)) return true;
    }
    if (Math.hypot(u - (w - 4), v - 18.6) < 1.7) {
      f.mat = M.COPPER;
      f.alb = 1;
    }
    if (Math.hypot(u - w / 2, v - 42) < 1.3) f.emi = C.G2;
    return true;
  });
  return s;
}

/** A dust sheet: the shape of what is under it, softened, with folds. */
function sheet(s: Surface, b: Box3, seed: number): void {
  s.box(...b, (f) => {
    f.mat = M.PAPER;
    const fold = fbm(f.u * 0.34, f.v * 0.05, seed, 2);
    f.alb = f.tag === FACE.TOP ? 0.78 : 0.52 + (fold - 0.5) * 0.6;
    if (f.tag !== FACE.TOP && f.v < 2 + fold * 3.4) return false;
    if (hash2(Math.floor(f.u / 2), Math.floor(f.v / 2), seed + 1) > 0.93) f.alb -= 0.1;
    return true;
  });
}

export const SOFA_BOX: Box3 = FC.sofa;
export function buildSofa(): Surface {
  const [x0, y0, , x1, y1] = FC.sofa;
  const s = surfaceFor([[x0, y0, 0, x1, y1, 26]]);
  sheet(s, [x0 + 3, y0 + 7, 0, x1 - 3, y1, 11], 3060);
  sheet(s, [x0, y0, 0, x1, y0 + 8, 23], 3062);
  sheet(s, [x0, y0 + 4, 0, x0 + 6, y1 - 1, 16], 3064);
  sheet(s, [x1 - 6, y0 + 4, 0, x1, y1 - 1, 16], 3066);
  return s;
}

export const MACHINE_BOX: Box3 = FC.machine;
/** Under this one there is clearly a drinks machine. One corner of the sheet has slipped. */
export function buildMachine(): Surface {
  const [x0, y0, , x1, y1, z1] = FC.machine;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 1]]);
  s.box(x0 + 0.6, y0, 0, x1 - 0.6, y1 - 0.6, z1 - 1, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = 0.5;
    if (f.tag === FACE.LEFT && f.u > 3 && f.u < 9 && f.v > 6 && f.v < 11) darkPaint(f, 0.1, 1);
    return true;
  });
  s.box(x0, y0, 0, x1, y1, z1, (f) => {
    const fold = fbm(f.u * 0.3, f.v * 0.05, 3070, 2);
    const slip = f.tag === FACE.LEFT ? 20 - f.u * 1.4 : f.tag === FACE.RIGHT ? 3 : 0;
    if (f.tag !== FACE.TOP && f.v < slip + fold * 4) return false;
    f.mat = M.PAPER;
    f.alb = f.tag === FACE.TOP ? 0.8 : 0.5 + (fold - 0.5) * 0.6;
    return true;
  });
  return s;
}

export const FCRATES_BOX: Box3 = FC.crates;
export function buildFCrates(): Surface {
  const s = surfaceFor([[14, 2, 0, 44, 22, 34]]);
  crate(s, [15, 3, 0, 33, 19, 15], 3080, 'C');
  cardboard(s, [17, 4, 15, 31, 16, 25], 3081);
  cardboard(s, [34, 6, 0, 43, 18, 9], 3082);
  return s;
}

export const PLANT_BOX: Box3 = FC.plant;
/** Everything in here has been left alone, except the plant: that one has been watered. */
export function buildPlant(): Surface {
  const [x0, y0, , x1, y1] = FC.plant;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const s = surfaceFor([[x0 - 5, y0 - 5, 0, x1 + 5, y1 + 5, 42]]);
  s.cylV(cx, cy, 5, 0, 11, (f) => ((f.mat = M.COPPER), (f.alb = 0.46 + (f.tag === TAG.CYL_SIDE && f.v > 9 ? 0.2 : 0)), true));
  s.cylV(cx, cy, 4, 11, 11.6, (f) => ((f.mat = M.WOOD), (f.alb = 0.2), true));
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + 0.3;
    const len = 9 + hash2(i, 1, 3090) * 6;
    for (let k = 0; k < len * 2; k++) {
      const t = k / (len * 2);
      const r = t * 8 * (0.5 + hash2(i, 2, 3090) * 0.6);
      const z = 11 + Math.sin(t * 2.2) * len * 1.35;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      const w = 0.7 + Math.sin(t * Math.PI) * 1.1;
      s.box(x - w, y - w, z, x + w, y + w, z + 0.9, (f) => ((f.mat = M.GREEN_PAINT), (f.alb = 0.46 + t * 0.4), true));
    }
  }
  return s;
}

export const FTAPE_BOX: Box3 = [FC.tape.x - 1, FC.tape.y0, 14, FC.tape.x + 1, FC.tape.y1, 22];
export function buildTape(): Surface {
  const t = FC.tape;
  const s = surfaceFor([[t.x - 1, t.y0, 0, t.x + 1, t.y1, 28]]);
  // Torn in the middle, both halves on the floor.
  s.quad({ x: t.x, y: t.y0, z: 18 }, { x: -3, y: 22, z: -17 }, { x: 0, y: 0, z: 4 }, (f) => (hazard(f, 5, 3100), bevel(f, 0.1), true), FACE.RIGHT);
  s.quad({ x: t.x, y: t.y1 - 20, z: 1 }, { x: 0, y: 20, z: 17 }, { x: 0, y: 0, z: 4 }, (f) => (hazard(f, 5, 3101), bevel(f, 0.1), true), FACE.RIGHT);
  return s;
}

export const FEGG_BOX = eggBox(FC.egg);
export function buildFEgg(): Surface {
  const s = surfaceFor([FEGG_BOX]);
  egg(s, FC.egg.x, FC.egg.y, FC.egg.z, M.AMBER_FLAT, M.RED_FLAT);
  return s;
}

export const FCK = { bg: 'fc.bg', bgNight: 'fc.bgnight', door: 'fc.door', sofa: 'fc.sofa', machine: 'fc.machine', crates: 'fc.crates', plant: 'fc.plant', tape: 'fc.tape', egg: 'fc.egg' } as const;
export function fluegelJobs(): BakeJob[] {
  return [
    { key: FCK.bg, build: () => buildFluegelBg(), lights: ['zu', 'offen'] },
    { key: FCK.bgNight, build: () => buildFluegelBg(true), lights: ['abend'] },
    { key: FCK.door, build: buildDoor },
    { key: FCK.sofa, build: buildSofa },
    { key: FCK.machine, build: buildMachine },
    { key: FCK.crates, build: buildFCrates },
    { key: FCK.plant, build: buildPlant },
    { key: FCK.tape, build: buildTape },
    { key: FCK.egg, build: buildFEgg },
  ];
}
const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: FC_LIGHTING,
  items: (light?: string) => [
    { key: FCK.bg, build: () => buildFluegelBg(light === 'abend'), bg: true },
    ...(light === 'offen' || light === 'abend' ? [] : [{ key: FCK.door, build: buildDoor, box: B(DOOR_BOX) }]),
    { key: FCK.sofa, build: buildSofa, box: B(SOFA_BOX) },
    { key: FCK.machine, build: buildMachine, box: B(MACHINE_BOX) },
    { key: FCK.crates, build: buildFCrates, box: B(FCRATES_BOX) },
    { key: FCK.plant, build: buildPlant, box: B(PLANT_BOX) },
    { key: FCK.tape, build: buildTape, box: B(FTAPE_BOX) },
    { key: FCK.egg, build: buildFEgg, box: B(FEGG_BOX) },
  ],
};
