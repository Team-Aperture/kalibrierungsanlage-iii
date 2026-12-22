/**
 * Art for chapter 3, place 7 – Raum 5, MIKRO. Everything in here is over after four seconds:
 * walls in stripes, televisions stacked at angles, and nothing has the size it should have.
 */

import { MI, type Box3 } from '../../../content/rooms/k3.layout';
import { fbm } from '../../../core/rng';
import { art, egg, eggBox, PIC, television, type Picture } from '../../archiv';
import { buildShell, lamp, lighting, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, steel } from '../../shaders';
import { FACE, TAG, type Shader, type Surface } from '../../surface';

const { L, W, H } = MI;
const b = MI.button;
const base = [
  spot(b.x, b.y, 118, [0, 0, -1], 180, 1.9, 'neutral', 0.88, 0.5),
  lamp(66, 40, 60, 90, 1.5, 'cold'),
  lamp(152, 42, 50, 90, 1.5, 'amber'),
  lamp(20, 90, 60, 90, 0.9, 'neutral'),
  lamp(216, 60, 70, 110, 1.3, 'amber', { wrap: 0.5 }),
  lamp(190, 170, 70, 130, 1.1, 'neutral', { wrap: 0.6 }),
  lamp(50, 160, 70, 100, 1.1, 'neutral', { wrap: 0.6 }),
];
export const MI_LIGHTING: Record<string, LightingState> = { an: lighting('an', 0.36, base) };

const floorShader: Shader = (f) => {
  // A target around the big button, in a checkerboard that gets smaller towards the back.
  const d = Math.hypot(f.x - b.x, f.y - b.y);
  if (d < 62) {
    const r = Math.floor(d / 10.4);
    f.mat = r % 2 ? M.PAPER : M.RED_PAINT;
    f.alb = r % 2 ? 0.66 : 0.52;
    return true;
  }
  const s = 14;
  const k = (Math.floor(f.x / s) + Math.floor(f.y / s)) % 2;
  f.mat = k ? M.HAZARD : M.STEEL_DARK;
  f.alb = (k ? 0.52 : 0.3) + (fbm(f.x * 0.1, f.y * 0.1, 3901, 2) - 0.5) * 0.12;
  return true;
};

const WORDS = [['FANG!', 40, 104, M.PAPER], ['NICHT!', 98, 100, M.PAPER], ['HUEPF!', 194, 108, M.STEEL_DARK], ['SCHNELL!', 194, 92, M.STEEL_DARK]] as const;
const backShader: Shader = (f) => {
  for (const [t, u, v, m] of WORDS) if (sign(f, t, u, v, 1, m)) {
    f.emi = m === M.PAPER ? C.WHITE : C.VOID;
    return true;
  }
  // Rays from one point.
  const a = Math.atan2(f.z - 10, f.x - 128);
  const k = Math.floor((a / Math.PI) * 22 + 100) % 2;
  f.mat = k ? M.HAZARD : M.RED_PAINT;
  f.alb = (k ? 0.56 : 0.44) + (fbm(f.x * 0.06, f.z * 0.06, 3910, 2) - 0.5) * 0.1;
  if (f.z < 4) darkPaint(f, 0.2, 1);
  return true;
};
const leftShader: Shader = (f) => {
  // Everything big on this side: buttons of a coat, or of a controller.
  f.mat = M.COLD;
  f.alb = 0.4 + (Math.floor((f.y + f.z) / 9) % 2) * 0.1;
  const c = MI.clock;
  const d = Math.hypot(f.y - c.y, f.z - c.z);
  if (d < c.r + 3) {
    f.mat = M.STEEL_DARK;
    f.alb = 0.2;
    if (d < c.r) {
      f.mat = M.PAPER;
      f.alb = 0.95;
      // Four ticks only: at one, two, three and four seconds. The hand is late.
      const u = c.y - f.y;
      const v = f.z - c.z;
      if ((Math.abs(u) < 1.2 && Math.abs(v) > c.r - 6) || (Math.abs(v) < 1.2 && Math.abs(u) > c.r - 6)) f.alb = 0.1;
      if (Math.abs(u * 0.8 - v * 0.6) < 1.1 && u * 0.6 + v * 0.8 > -3 && u * 0.6 + v * 0.8 < c.r - 5) {
        f.mat = M.RED_FLAT;
        f.alb = 0.9;
      }
      if (d < 2) f.alb = 0.1;
    }
  }
  if (sign(f, 'ZEIT: 4', W - c.y - 14, c.z + 34, 1)) {
    f.emi = C.WHITE;
    return true;
  }
  if (f.z < 4) darkPaint(f, 0.2, 1);
  return true;
};

export function buildMikroBg(): Surface {
  const d = MI.door;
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

const P: Record<string, Picture> = {
  pfeil: art(['aaaaaaaaaa', 'aaaarraaaa', 'aaarrrraaa', 'aarrrrrraa', 'aaaarraaaa', 'aaaarraaaa', 'aaaarraaaa', 'aaaaaaaaaa']),
  auge: art(['cccccccccc', 'cccwwwwccc', 'ccwwwwwwcc', 'cwww..wwwc', 'cwww..wwwc', 'ccwwwwwwcc', 'cccwwwwccc', 'cccccccccc']),
  fisch: art(['SSSSSSSSSS', 'SSSoooSSSS', 'oSooooooSS', 'ooooo.oooS', 'ooooooooSS', 'oSooooooSS', 'SSSoooSSSS', 'SSSSSSSSSS']),
  drei: art(['..........', '..llllll..', '......ll..', '...llll...', '......ll..', '......ll..', '..llllll..', '..........']),
  knopf: art(['pppppppppp', 'pprrrrrrpp', 'prrrrrrrrp', 'prr.rr.rrp', 'prrrrrrrrp', 'prr.rr.rrp', 'pprrrrrrpp', 'pppppppppp']),
};

export const TOWER1_BOX: Box3 = MI.tower1;
export const TOWER2_BOX: Box3 = MI.tower2;
type Tv = [dx: number, dy: number, dz: number, w: number, d: number, h: number, pic: Picture | null, mat: number];
function stack(at: Box3, tvs: Tv[], seed: number): Surface {
  const s = surfaceFor([[at[0] - 4, at[1], 0, at[3] + 4, at[4] + 2, at[5] + 22]]);
  tvs.forEach(([dx, dy, dz, w, d, h, pic, mat], i) => television(s, [at[0] + dx, at[1] + dy, dz, at[0] + dx + w, at[1] + dy + d, dz + h], { pic, seed: seed + i, mat, aerial: i === tvs.length - 1 }));
  return s;
}
export const buildTower1 = (): Surface =>
  stack(MI.tower1, [[0, 2, 0, 30, 20, 26, P.fisch, M.WOOD], [32, 4, 0, 20, 18, 18, PIC.rausch, M.STEEL], [30, 3, 18, 22, 18, 20, P.pfeil, M.RED_PAINT], [3, 4, 26, 26, 16, 22, P.auge, M.STEEL_DARK], [12, 3, 48, 32, 18, 26, PIC.balken, M.GREEN_PAINT], [22, 5, 74, 16, 12, 14, P.drei, M.COPPER]], 3920);
export const buildTower2 = (): Surface =>
  stack(MI.tower2, [[0, 2, 0, 36, 24, 32, PIC.wels, M.STEEL_DARK], [38, 4, 0, 28, 20, 24, P.knopf, M.WOOD], [40, 5, 24, 22, 16, 18, P.drei, M.COLD], [6, 4, 32, 30, 18, 26, PIC.stapeln, M.RED_PAINT], [16, 6, 58, 14, 12, 12, P.auge, M.PAPER]], 3930);

export const SHOE_BOX: Box3 = MI.shoe;
/** A lace-up shoe as long as a sofa. Somebody has put a lamp in it and used it as one. */
export function buildShoe(): Surface {
  const [x0, y0, , x1, y1] = MI.shoe;
  const s = surfaceFor([[x0, y0, 0, x1, y1, 40]]);
  const leather: Shader = (f) => {
    f.mat = M.RED_PAINT;
    f.alb = 0.46 + (f.tag === FACE.TOP ? 0.12 : 0) + (fbm(f.u * 0.2, f.v * 0.2, 3940, 2) - 0.5) * 0.12;
    bevel(f, 0.2);
    return true;
  };
  s.box(x0, y0, 0, x1, y1, 5, (f) => ((f.mat = M.PAPER), (f.alb = f.tag === FACE.TOP ? 0.8 : f.v < 2 ? 0.4 : 0.8), bevel(f, 0.2), true));
  for (let i = 0; i < 5; i++) s.box(x0 + 20, y0 + 2 + i * 0.6, 5 + i * 2.4, x1 - 2 - i * 2.4, y1 - 2 - i * 0.6, 7.4 + i * 2.4, leather);
  s.box(x0 + 1, y0 + 3, 5, x0 + 26, y1 - 3, 30, (f) => {
    leather(f);
    if (f.tag === FACE.TOP && f.u > 3 && f.u < 21 && f.v > 3 && f.v < 17) {
      f.mat = M.CLOTH;
      f.alb = 0.3;
    }
    return true;
  });
  // Laces over the slope.
  for (let i = 0; i < 4; i++) s.box(x0 + 24 + i * 4.4, y0 + 7, 17 - i * 2.4 + 2.6, x0 + 26 + i * 4.4, y1 - 7, 18.4 - i * 2.4 + 2.6, (f) => ((f.mat = M.PAPER), (f.alb = 0.95), true));
  return s;
}

export const BUTTON_BOX: Box3 = [b.x - b.r, b.y - b.r, 0, b.x + b.r, b.y + b.r, b.h];
/** One button. It says LOS on it and can be pressed with two feet. */
export function buildBigButton(): Surface {
  const s = surfaceFor([[b.x - b.r, b.y - b.r, 0, b.x + b.r, b.y + b.r, b.h + 2]]);
  s.cylV(b.x, b.y, b.r, 0, 5, (f) => (steel(f, 0.6, 3950), f.tag === TAG.CYL_SIDE && Math.floor(f.u / 5) % 2 && ((f.mat = M.HAZARD), (f.alb = 0.8)), true));
  s.cylV(b.x, b.y, b.r - 4, 5, b.h, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = f.tag === TAG.CYL_SIDE ? 0.4 : 0.56;
    if (f.tag !== TAG.CYL_SIDE) {
      const u = Math.floor((f.x - b.x + 9) / 1.7);
      const v = Math.floor((f.y - b.y + 4) / 1.7);
      const g = ['#...##..##', '#..#..#.#.', '#..#..#..#', '##..##..##'];
      if (g[v]?.[u] === '#') {
        f.mat = M.PAPER;
        f.alb = 1;
      }
    }
    return true;
  });
  return s;
}

export const TINY_BOX: Box3 = MI.tinyChair;
/** A chair for somebody who is eleven centimetres tall. It is occupied by a "RESERVIERT" sign. */
export function buildTiny(): Surface {
  const [x0, y0, , x1, y1] = MI.tinyChair;
  const s = surfaceFor([[x0 - 1, y0 - 1, 0, x1 + 1, y1 + 1, 16]]);
  const w: Shader = (f) => ((f.mat = M.WOOD), (f.alb = 0.75 + (f.tag === FACE.TOP ? 0.15 : 0)), true);
  for (const [x, y] of [[x0, y0], [x1 - 1, y0], [x0, y1 - 1], [x1 - 1, y1 - 1]] as const) s.box(x, y, 0, x + 1, y + 1, 5, w);
  s.box(x0, y0, 5, x1, y1, 6, w);
  s.box(x0, y0, 6, x1, y0 + 1, 13, (f) => (f.tag === FACE.LEFT && f.v > 1 && f.v < 6 && Math.floor(f.u) % 2 ? false : w(f)));
  s.box(x0 + 2, y0 + 4, 6, x1 - 2, y0 + 5, 9, (f) => ((f.mat = M.PAPER), (f.alb = 1), true));
  return s;
}

export const SPOON_BOX: Box3 = MI.spoon;
/** Next to it lies a spoon that is longer than the door is high. */
export function buildSpoon(): Surface {
  const [x0, y0, , x1, y1] = MI.spoon;
  const cy = (y0 + y1) / 2;
  const s = surfaceFor([[x0, y0, 0, x1, y1, 9]]);
  const st: Shader = (f) => (steel(f, 0.85, 3960), f.tag === FACE.TOP && (f.alb = 0.95), true);
  s.box(x0, cy - 3.4, 2, x0 + 8, cy + 3.4, 4, st);
  s.box(x0 + 6, cy - 2, 2, x1 - 26, cy + 2, 4, st);
  for (let i = 0; i < 14; i++) {
    const t = (i - 6.5) / 7;
    const h = Math.sqrt(Math.max(0, 1 - t * t)) * 10;
    s.box(x1 - 28 + i * 2, cy - h, 1, x1 - 26 + i * 2, cy + h, 5, (f) => {
      steel(f, 0.8, 3961);
      if (f.tag === FACE.TOP) f.alb = Math.abs(f.y - cy) > h - 1.6 ? 1 : 0.5 + t * 0.2;
      return true;
    });
  }
  return s;
}

export const MEGG_BOX = eggBox(MI.egg);
export function buildMEgg(): Surface {
  const s = surfaceFor([MEGG_BOX]);
  egg(s, MI.egg.x, MI.egg.y, MI.egg.z, M.HAZARD, M.GREEN_FLAT);
  return s;
}

export const MIK = { bg: 'mi.bg', t1: 'mi.t1', t2: 'mi.t2', shoe: 'mi.shoe', button: 'mi.button', tiny: 'mi.tiny', spoon: 'mi.spoon', egg: 'mi.egg' } as const;
const parts: [string, () => Surface, Box3][] = [
  [MIK.t1, buildTower1, TOWER1_BOX],
  [MIK.t2, buildTower2, TOWER2_BOX],
  [MIK.shoe, buildShoe, SHOE_BOX],
  [MIK.button, buildBigButton, BUTTON_BOX],
  [MIK.tiny, buildTiny, TINY_BOX],
  [MIK.spoon, buildSpoon, SPOON_BOX],
  [MIK.egg, buildMEgg, MEGG_BOX],
];
export const mikroJobs = (): BakeJob[] => [{ key: MIK.bg, build: buildMikroBg }, ...parts.map(([key, build]) => ({ key, build }))];
export const PREVIEW = {
  lighting: MI_LIGHTING,
  items: () => [{ key: MIK.bg, build: buildMikroBg, bg: true }, ...parts.map(([key, build, box]) => ({ key, build, box: box as number[] }))],
};
