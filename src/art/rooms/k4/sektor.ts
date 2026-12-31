/**
 * Art for chapter 4, place 4 – WARTUNGSSEKTOR of KA-II, for once not from the side it was made
 * to be seen from. The text box is where it always was; one stands behind it now.
 */

import { SE, kachel, type Box3 } from '../../../content/rooms/k4.layout';
import { fbm, hash2 } from '../../../core/rng';
import { Pix } from '../../../film/raster';
import { punkte } from '../../fotos';
import { text5, wandY } from '../../fotos/schrift';
import { buildShell, lamp, lighting, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, hazard, steel } from '../../shaders';
import { FACE, TAG, type Shader, type Surface } from '../../surface';
import { buildHaufen } from './rueckgang';
import { leuchte, male, schildFlaeche, textkasten, trittleiter, wandtext } from './teile';

const { L, W, H, ding } = SE;
const common = [
  spot(74, 30, 118, [0.1, 0.35, -1], 230, 2.2, 'neutral', 0.72, 0.36),
  spot(196, 30, 118, [-0.1, 0.35, -1], 230, 2.2, 'neutral', 0.72, 0.36),
  lamp(ding.lampe.x, ding.lampe.y, 50, 92, 1.8, 'cold'),
  lamp(ding.pult.x, ding.pult.y + 6, 34, 54, 1.5, 'cold'),
  lamp(12, 144, 36, 74, 1.7, 'amber'),
  lamp(150, 190, 110, 260, 1.1, 'neutral', { wrap: 0.8 }),
];
export const SE_LIGHTING: Record<string, LightingState> = { an: lighting('an', 0.4, common) };

const floorShader: Shader = (f) => {
  // Deck plates of 22 by 22, the measure of everything in here.
  const u = (f.x - 6 + 220) % 22;
  const v = (f.y - 6 + 220) % 22;
  darkPaint(f, 0.52, 4401);
  f.alb = 0.4 + (hash2(Math.floor((f.x - 6) / 22), Math.floor((f.y - 6) / 22), 4402) - 0.5) * 0.14 + (fbm(f.x * 0.1, f.y * 0.1, 4403, 2) - 0.5) * 0.1;
  if (u < 0.9 || v < 0.9) f.alb = 0.12;
  else if (u < 1.8 || v < 1.8) f.alb += 0.16;
  else if ((Math.abs(u - 3.6) < 0.7 || Math.abs(u - 19.4) < 0.7) && (Math.abs(v - 3.6) < 0.7 || Math.abs(v - 19.4) < 0.7)) f.alb = 0.85;
  else if ((Math.floor(f.x + f.y) % 6 === 0 && Math.floor(f.x - f.y + 400) % 6 < 3) || (Math.floor(f.x - f.y + 400) % 6 === 0 && Math.floor(f.x + f.y) % 6 < 3)) f.alb += 0.1;
  if (f.y < 9 && f.y > 3) {
    hazard(f, 7, 4404);
    f.alb *= 0.7;
  }
  return true;
};
const wandTafel = (f: Parameters<Shader>[0], a: number, z: number): void => {
  darkPaint(f, 0.44, 4410);
  f.alb = 0.34 + (hash2(Math.floor(a / 24), Math.floor(z / 24), 4411) - 0.5) * 0.12 + (fbm(a * 0.06, z * 0.08, 4412, 2) - 0.5) * 0.12;
  if (a % 24 < 0.9 || z % 24 < 0.9) f.alb = 0.1;
  else if (a % 24 < 1.8 || z % 24 < 1.8) f.alb += 0.14;
  else if (Math.abs((a % 24) - 12) < 0.8 && Math.abs((z % 24) - 12) < 0.8) f.alb = 0.8;
};
const kopfzeile = (() => {
  const p = new Pix(L, 14, C.VOID);
  p.rect(0, 13, L, 1, C.S5);
  // On the back wall: every letter set against the wall's slope, so that the S stays an S.
  const wand = wandY(0, 0, H);
  wandtext(p, 'KAPITEL 01 //', 8, 5, C.S7, 1, wand);
  wandtext(p, 'WARTUNGSSEKTOR', 64, 5, C.WHITE, 1, wand);
  wandtext(p, '[ MENÜ ]', L - 42, 5, C.S7, 1, wand);
  return p;
})();
const backShader: Shader = (f) => {
  if (f.z > H - 14) return leuchte(f, kopfzeile.get(Math.floor(f.x), Math.floor(H - f.z)));
  wandTafel(f, f.x, f.z);
  // A light strip that has been about to be replaced since KA-II.
  if (f.z > 96 && f.z < 99 && f.x > 20 && f.x < L - 20) return leuchte(f, f.x % 60 < 50 ? (f.z > 97 ? C.WHITE : C.S10) : C.S4);
  if (f.z > 2 && f.z < 7) {
    f.alb = 0.14;
    if (f.z > 6) f.alb = 0.5;
  }
  if (sign(f, '03-B', 226, 76, 0.7) || sign(f, 'NICHT ANFASSEN', 214, 68, 0.45)) return true;
  // Line 03-B: red up to the tape, green after it.
  const zz = 60 + Math.sin(f.x * 0.045) * 4;
  if (f.x > 176 && Math.abs(f.z - zz) < 1.5) return leuchte(f, f.x < 226 ? (f.z > zz ? C.RED : C.RED_D) : f.z > zz ? C.G2 : C.G1);
  if (f.x > 220 && f.x < 232 && Math.abs(f.z - zz) < 3.2) return leuchte(f, Math.floor(f.x) % 4 === 0 ? C.S7 : C.S10);
  return true;
};
const leftShader: Shader = (f) => {
  if (f.z > H - 14) return leuchte(f, f.z < H - 13 ? C.S5 : C.VOID);
  wandTafel(f, f.y, f.z);
  const d = SE.door;
  if (f.y > d.y0 - 4 && f.y < d.y1 + 4 && f.z < d.h + 4) {
    hazard(f, 7, 4420);
    if (f.y < d.y0 - 3 || f.y > d.y1 + 3 || f.z > d.h + 3) f.alb = 0.14;
  }
  // Four strokes and one across, a wall full of them.
  const u = f.u - 80;
  const v = f.z - 30;
  if (u > 0 && u < 96 && v > 0 && v < 54) {
    const q = Math.floor(u / 16);
    const r = Math.floor(v / 14);
    const a = u % 16;
    const b = v % 14;
    if (b > 2 && b < 11 && ((a < 12 && Math.floor(a) % 3 === 0 && a % 3 < 1) || Math.abs(b - 2 - a * 0.62) < 0.7) && !(q === 5 && r === 0 && a > 7)) {
      f.mat = M.STEEL;
      f.alb = 0.9;
    }
  }
  return true;
};
const warm: Shader = (f) => {
  f.mat = M.WOOD;
  f.emi = f.v < 4 ? C.BR3 : Math.floor(f.u / 7) % 2 ? C.BR2 : C.BR1;
  if (Math.hypot(f.u - 18, f.v - 44) < 3) f.emi = C.PEACH;
  else if (Math.hypot(f.u - 18, f.v - 44) < 9 && hash2(Math.floor(f.u), Math.floor(f.v), 4421) < 0.5) f.emi = C.AMBER;
  return true;
};
const kasten = (() => {
  const w = L + 10;
  const p = new Pix(w, SE.kasten.h, C.S1);
  p.rect(1, 1, 44, SE.kasten.h - 2, C.S2).rect(45, 1, 1, SE.kasten.h - 2, C.S4);
  // The speaker nobody ever saw: a small grille.
  p.rect(10, 9, 26, 28, C.S6).rect(9, 11, 28, 24, C.S6).rect(10, 10, 26, 26, C.S10).rect(12, 12, 22, 22, C.S3);
  for (let i = 0; i < 5; i++) p.rect(15, 15 + i * 4, 16, 2, C.S8);
  // The front of the box under the room's edge: see `textkasten` for where it stands.
  const wand = wandY(W + 7, -8, -4);
  text5(p, '*KLONK*', 56, 8, C.WHITE, wand);
  text5(p, 'Es klang, als hätte etwas aufgehört, sich zu bewegen.', 56, 22, C.S10, wand);
  // The little arrow in the corner.
  p.rect(w - 18, 34, 7, 1, C.CYAN).rect(w - 17, 35, 5, 1, C.CYAN).rect(w - 16, 36, 3, 1, C.CYAN).rect(w - 15, 37, 1, 1, C.CYAN);
  return p;
})();

export function buildSektorBg(): Surface {
  const d = SE.door;
  const s = buildShell({ L, W, H, floor: floorShader, back: backShader, left: leftShader, openings: [{ wall: 'left', a0: d.y0, a1: d.y1, z0: 0, z1: d.h, inner: warm, depth: 7 }], extent: [[-8, 0, -SE.kasten.h - 6, L + 4, W + 10, 0]] });
  textkasten(s, L, W, SE.kasten.h, kasten, C.CYAN);
  // Two lamps on the ceiling, seen from behind for the first time.
  for (const x of [74, 196]) {
    s.box(x - 9, 24, H - 6, x + 9, 34, H, (f) => (steel(f, 0.5, 4430), bevel(f, 0.2), true));
    s.box(x - 7, 26, H - 8, x + 7, 32, H - 6, (f) => leuchte(f, f.tag === FACE.LEFT ? C.WHITE : C.S10));
  }
  // What has grown in on its own.
  for (const [x0, n, k] of [[14, 40, 1], [24, 26, 2], [112, 22, 3], [168, 24, 4], [262, 22, 6]] as const)
    for (let j = 0; j < n; j++) {
      const x = x0 + Math.sin(j * 0.3 + k) * 1.8;
      s.box(x, 0.2, H - 15 - j, x + 1.4, 1, H - 14 - j, (f) => male(f, C.G1, 0.8));
      if (j % 5 === 3) s.box(x + ((j + k) % 2 ? 1 : -4), 0.4, H - 16 - j, x + ((j + k) % 2 ? 5 : 0), 1.4, H - 14 - j, (f) => male(f, C.G2, 0.8));
    }
  return s;
}

const um = (p: { x: number; y: number }, r: number, h: number, ry = r): Box3 => [p.x - r, p.y - ry, 0, p.x + r, p.y + ry, h];
export const SE_BOX = {
  fass: um(ding.fass, 9, 26),
  leiter: um(ding.leiter, 10, 28, 11),
  pult: um(ding.pult, 11, 32, 8),
  schild: um(ding.schild, 14, 52, 4),
  lampe: um(ding.lampe, 7, 56),
  pflanze: um(ding.pflanze, 11, 40),
  rohr: um(ding.rohr, 7, 70),
  eimer: um(ding.eimer, 6, 12),
} satisfies Record<string, Box3>;
type Teil = keyof typeof SE_BOX;
const BAU: Record<Teil, (s: Surface, x: number, y: number) => void> = {
  fass: (s, x, y) => {
    for (let i = 0; i < 24; i++) s.cylV(x, y, 8.4 + (i === 7 || i === 16 || i === 23 ? 0.7 : 0), i, i + 1.05, (f) => {
      steel(f, i === 7 || i === 16 || i === 23 ? 0.9 : 0.56, 4440);
      if (f.tag === TAG.CYL_TOP) f.alb = Math.hypot(f.x - x - 3, f.y - y) < 2 ? 0.2 : 0.7;
      if (f.tag === TAG.CYL_SIDE && i > 9 && i < 15 && Math.abs(f.u - 13) < (15 - i) * 0.8) return leuchte(f, C.AMBER);
      return true;
    });
  },
  leiter: (s, x, y) => trittleiter(s, x, y - 4, 26),
  pult: (s, x, y) => {
    s.box(x - 3, y - 3, 0, x + 3, y + 3, 14, (f) => (darkPaint(f, 0.44, 4441), bevel(f, 0.2), true));
    s.box(x - 11, y - 6, 14, x + 11, y + 7, 17, (f) => {
      steel(f, 0.6, 4442);
      if (f.tag === FACE.TOP && f.v > 8 && f.u > 3 && f.u < 19 && Math.floor(f.u) % 3 && f.v < 11) return leuchte(f, Math.floor(f.u / 3) % 3 === 0 ? C.CYAN : C.S9);
      bevel(f, 0.2);
      return true;
    });
    s.box(x - 11, y - 6, 17, x + 11, y - 1, 32, (f) => {
      if (f.tag === FACE.LEFT && f.u > 2 && f.u < 20 && f.v > 2 && f.v < 13) return leuchte(f, f.u > 4 && f.u < 14 && f.v > 9 && f.v < 11 ? C.S10 : f.u > 4 && f.u < 11 && f.v > 6 && f.v < 7.4 ? C.S7 : f.u > 15 && f.u < 18 && f.v > 5 && f.v < 8 ? C.CYAN : C.G0);
      steel(f, 0.62, 4443);
      bevel(f, 0.25);
      return true;
    });
  },
  schild: (s, x, y) => {
    s.box(x - 5, y - 3, 0, x + 5, y + 3, 1.6, (f) => (steel(f, 0.4, 4444), true));
    s.box(x - 1, y - 1, 1.6, x + 1, y + 1, 34, (f) => (steel(f, 0.8, 4445), true));
    s.box(x - 14, y - 1, 34, x + 14, y + 1, 51, (f) => (f.tag === FACE.LEFT ? schildFlaeche(f, f.u, f.v, 28, 17, { zeilen: ['NEUES', 'SCHILD'], farbe: C.OCHRE, tinte: C.VOID, rand: C.VOID }, 0.6) : male(f, C.BR3)));
  },
  lampe: (s, x, y) => {
    s.cylV(x, y, 5.4, 0, 2, (f) => (steel(f, 0.5, 4446), true));
    s.cylV(x, y, 1, 2, 46, (f) => (steel(f, 0.8, 4447), true));
    s.box(x - 6, y - 4, 45, x + 6, y + 4, 54, (f) => (f.tag === FACE.LEFT && f.u > 1.4 && f.u < 10.6 && f.v > 1.4 && f.v < 7.6 ? leuchte(f, Math.floor(f.u) % 3 ? C.WHITE : C.S10) : (steel(f, 0.6, 4448), bevel(f, 0.2), true)));
  },
  pflanze: (s, x, y) => {
    for (let i = 0; i < 11; i++) s.cylV(x, y, 6 + i * 0.22, i, i + 1.05, (f) => (f.tag === TAG.CYL_TOP ? male(f, C.BR1) : (steel(f, i > 8 ? 0.8 : 0.5, 4449), true)));
    for (let k = 0; k < 13; k++) {
      const a = k * 2.4;
      for (let i = 0; i < 20; i++) {
        const t = i / 20;
        const r = t * (5 + (k % 4) * 2);
        for (const w of [-1.3, 0, 1.3]) s.point(x + Math.cos(a) * r - Math.sin(a) * w * (1 - t), y + Math.sin(a) * r + Math.cos(a) * w * (1 - t), 11 + Math.sin(t * 2.2) * (17 + (k % 3) * 5), M.GREEN_PAINT, 0.42 + (w > 0 ? 0.22 : 0) + t * 0.16);
      }
    }
  },
  rohr: (s, x, y) => {
    s.cylV(x, y, 6.4, 0, 2, (f) => (steel(f, 0.6, 4450), true));
    s.cylV(x, y, 4, 2, 70, (f) => (steel(f, Math.floor(f.v) % 22 < 2 ? 0.9 : 0.5, 4451), true));
    s.quad({ x: x - 7, y: y + 4.6, z: 28 }, { x: 14, y: 0, z: 0 }, { x: 0, y: 0, z: 14 }, (f) => {
      const d = Math.hypot(f.u - 7, f.v - 7);
      if (d > 7 || (d < 5.2 && d > 1.8 && Math.min(Math.abs(f.u - 7), Math.abs(f.v - 7)) > 0.8)) return false;
      return leuchte(f, d > 5.2 || d < 1.8 ? (f.v > 7 ? C.RED : C.RED_D) : C.RED_D);
    }, FACE.LEFT);
  },
  // It stands in the darkest corner: a bright rim, and the handle hangs down.
  eimer: (s, x, y) => {
    for (let i = 0; i < 12; i++) s.cylV(x, y, 6 * (0.76 + (0.24 * i) / 12), i, i + 1.05, (f) => {
      steel(f, 1, 4452);
      if (i < 11) return i === 3 ? leuchte(f, C.S5) : true;
      return leuchte(f, f.tag !== TAG.CYL_TOP ? C.S8 : Math.hypot(f.x - x, f.y - y) > 4.6 ? C.S10 : C.S1);
    });
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      s.point(x + Math.cos(a) * 6.2, y + 6.4, 10.4 - Math.sin(a) * 6.4, M.STEEL, 1);
    }
  },
};
export function buildSe(t: Teil): Surface {
  const s = surfaceFor([SE_BOX[t]], 4);
  BAU[t](s, (SE_BOX[t][0] + SE_BOX[t][3]) / 2, (SE_BOX[t][1] + SE_BOX[t][4]) / 2);
  return s;
}

/** The board with the two photos and the plan underneath: front and back, side by side. */
export const TAFEL_BOX: Box3 = [SE.tafel.x0 - 4, 0, 24, SE.tafel.x1 + 4, 3, 78];
export function buildTafel(): Surface {
  const s = surfaceFor([TAFEL_BOX]);
  const { x0, x1, z0, z1 } = SE.tafel;
  const vorn = punkte('sektor', 22);
  s.box(x0 - 3, 0, z0 - 9, x1 + 3, 2, z1 + 9, (f) => {
    if (f.tag !== FACE.LEFT || f.u < 1.4 || f.v < 1.4 || f.u > f.w - 1.4 || f.v > f.h - 1.4) return (steel(f, 0.7, 4460), true);
    male(f, C.BR4, 1.2);
    f.alb += (hash2(Math.floor(f.u), Math.floor(f.v), 4461) - 0.5) * 0.16;
    // Photo, plan, two strings.
    const pu = Math.floor(f.u - 4);
    const pv = Math.floor(f.h - 5 - f.v);
    const ph = Math.round((22 * 128) / 192);
    if (pu >= -1 && pv >= -1 && pu <= 22 && pv <= ph) return leuchte(f, pu < 0 || pv < 0 || pu > 21 || pv > ph - 1 ? C.WHITE : vorn[pv * 22 + pu]);
    const qu = Math.floor(f.u - 20);
    const qv = Math.floor(f.h - 22 - f.v);
    if (qu >= 0 && qv >= 0 && qu < 28 && qv < 21) return leuchte(f, qu < 1 || qv < 1 || qu > 26 || qv > 19 ? C.S7 : Math.abs(qv - 3 - qu * 0.6) < 0.8 ? C.RED : Math.abs(qv - 18 + (qu - 10) * 0.9) < 0.8 && qu > 9 ? C.RED : qu % 4 === 0 || qv % 4 === 0 ? C.S9 : C.WHITE);
    if (Math.hypot(f.u - 38, f.v - 40) < 1.6 || Math.hypot(f.u - 10, f.v - 14) < 1.6) return leuchte(f, C.RED);
    return true;
  });
  return s;
}
/** Where somebody stood: a cross of tape on the floor, once it has been found. */
export const ORT_BOX: Box3 = [kachel({ x: 6, y: 8 }).x - 8, kachel({ x: 6, y: 8 }).y - 8, 0, kachel({ x: 6, y: 8 }).x + 8, kachel({ x: 6, y: 8 }).y + 8, 1];
export const buildKreuz = (box: Box3, c: number): Surface => {
  const s = surfaceFor([box]);
  s.quad({ x: box[0], y: box[1], z: 0.2 }, { x: 16, y: 0, z: 0 }, { x: 0, y: 16, z: 0 }, (f) => ((Math.abs(f.u - f.v) < 1.4 || Math.abs(f.u + f.v - 16) < 1.4) && hash2(Math.floor(f.u), Math.floor(f.v), 4470) > 0.14 ? leuchte(f, c) : false), FACE.TOP);
  return s;
};

/** R-3MI's folders have moved: there is somebody in the corridor who looks at every heap. */
export const ORDNER_BOX: Box3 = [226, 30, 0, 252, 50, 22];
export const SEK = { bg: 'se4.bg', teil: (t: Teil) => `se4.${t}`, tafel: 'se4.tafel', ort: 'se4.ort', ordner: (zu: boolean) => `se4.ordner${zu ? 'z' : ''}` } as const;
export const SE_TEILE = Object.keys(SE_BOX) as Teil[];
const parts: [string, () => Surface, Box3][] = [
  ...SE_TEILE.map((t): [string, () => Surface, Box3] => [SEK.teil(t), () => buildSe(t), SE_BOX[t]]),
  [SEK.tafel, buildTafel, TAFEL_BOX],
];
export const sektorJobs = (): BakeJob[] => [{ key: SEK.bg, build: buildSektorBg }, ...parts.map(([key, build]) => ({ key, build })), { key: SEK.ort, build: () => buildKreuz(ORT_BOX, C.CYAN) }, ...[true, false].map((zu) => ({ key: SEK.ordner(zu), build: () => buildHaufen(0, zu, ORDNER_BOX) }))];
export const PREVIEW = {
  lighting: SE_LIGHTING,
  items: () => [{ key: SEK.bg, build: buildSektorBg, bg: true }, ...parts.map(([key, build, box]) => ({ key, build, box: box as number[] })), { key: SEK.ort, build: () => buildKreuz(ORT_BOX, C.CYAN), box: ORT_BOX as number[] }],
};
