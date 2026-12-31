/**
 * Art for chapter 4, place 1 – FOYER. Everything here looks its best from exactly one side:
 * seven painted flats, a carpet, bunting, a glass door nobody will use today.
 */

import { BLENDEN, FO, blendeVorn, type Blende, type Box3 } from '../../../content/rooms/k4.layout';
import { fbm, hash2 } from '../../../core/rng';
import { Pix } from '../../../film/raster';
import { buildShell, edgeGateBoxes, lamp, lighting, planks, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { television, type Picture } from '../../archiv';
import { bayer } from '../../dither';
import { textPixel, textWidth } from '../../font';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, stencil } from '../../shaders';
import { FACE, TAG, type Shader, type Surface } from '../../surface';
import { BH, BW, blende, girlande, goldTor, haenge, leuchte, male, tapete } from './teile';

const { L, W, H } = FO;
const base = [
  spot(170, 150, 150, [0, -0.62, -0.78], 260, 1.5, 'neutral', 0.86, 0.45),
  lamp(FO.lampen[0].x, FO.lampen[0].y, 56, 96, 1.5, 'amber'),
  lamp(FO.lampen[1].x, FO.lampen[1].y, 56, 96, 1.5, 'amber'),
  lamp(169, 150, 100, 220, 0.9, 'neutral', { wrap: 0.7 }),
];
export const FO_LIGHTING: Record<string, LightingState> = {
  mittag: lighting('mittag', 0.4, [...base, spot(-30, 116, 74, [0.92, 0.02, -0.38], 230, 1.7, 'neutral', 0.9, 0.55)]),
  abend: lighting('abend', 0.34, [...base, spot(-30, 116, 74, [0.92, 0.02, -0.38], 200, 0.9, 'amber', 0.9, 0.55), lamp(170, 96, 60, 120, 1.1, 'amber')]),
  nacht: lighting('nacht', 0.34, [...base, spot(-30, 116, 74, [0.92, 0.02, -0.38], 160, 0.4, 'cold', 0.9, 0.55), lamp(170, 96, 60, 120, 1.1, 'amber')]),
};

const papier = new Pix(24, 16);
tapete(papier);

const floorShader: Shader = (f) => {
  // Polished tiles, and a border that has been measured twice.
  const q = 14;
  const a = (Math.floor(f.x / q) + Math.floor(f.y / q)) % 2;
  f.mat = M.COLD;
  f.alb = (a ? 0.62 : 0.32) + (fbm(f.x * 0.05, f.y * 0.05, 4101, 2) - 0.5) * 0.1;
  if (f.x % q < 0.7 || f.y % q < 0.7) f.alb = 0.24;
  // Somebody has polished it so well that the lamps show in it.
  for (const l of FO.lampen) if (Math.hypot((f.x - l.x - 9) / 9, (f.y - l.y - 9) / 9) < 1 && hash2(Math.floor(f.x), Math.floor(f.y), 4102) < 0.6) male(f, C.PEACH);
  const t = FO.teppich;
  const m = (t.y0 + t.y1) / 2;
  const r = (t.y1 - t.y0) / 2;
  const d = f.x > t.x1 - r ? Math.hypot(f.x - t.x1 + r, f.y - m) : Math.abs(f.y - m);
  if (d < r) {
    f.mat = M.RED_PAINT;
    f.alb = 0.56 + (fbm(f.x * 0.3, f.y * 0.3, 4103, 2) - 0.5) * 0.12;
    if (d > r - 1.4 || (d > r - 4.4 && d < r - 3.2)) male(f, C.AMBER);
    else if (d < r - 6 && (Math.floor(f.x / 3) + Math.floor(f.y / 3)) % 6 === 0) f.alb -= 0.16;
  }
  return true;
};
const wand = (f: Parameters<Shader>[0], a: number): void => {
  if (f.z < 26) {
    planks(f, 4110, 26, 0.5);
    if (a % 22 < 1) f.alb = 0.2;
    if (f.z > 24) male(f, C.OCHRE);
    if (f.z < 4) f.alb = 0.26;
  } else if (f.z > 101) {
    male(f, f.z > 111 ? C.S7 : f.z > 108 ? C.S10 : Math.floor(a / 4) % 2 ? C.OCHRE : C.AMBER, 0.9);
    if (f.z < 102.4) male(f, C.BR3);
  } else {
    male(f, papier.get(Math.floor(a) % 24, Math.floor(f.z) % 16), 0.95);
  }
};
const backShader: Shader = (f) => (wand(f, f.x), true);
const leftShader: Shader = (f) => {
  const g = FO.glas;
  wand(f, f.y);
  // Brass around the glass door.
  if (f.y > g.y0 - 4 && f.y < g.y1 + 4 && f.z < g.h + 4) male(f, Math.floor(f.z) % 9 === 0 ? C.OCHRE : C.AMBER, 0.95);
  // A sheet of paper that has been straightened seven times.
  const u = f.u - (W - 78);
  if (u > 0 && u < 40 && f.z > 40 && f.z < 78) {
    male(f, u < 1 || u > 39 || f.z < 41 || f.z > 77 ? C.S6 : C.WHITE);
    // The red is a dark one: at noon the sun through the glass door bleached a brighter one into the paper.
    if (sign(f, 'BALD', W - 78 + 4, 73, 0.2, M.STEEL_FLAT) || sign(f, 'OFFEN!', W - 78 + 4, 63, 0.55, M.RED_FLAT) || sign(f, 'LÄCHELN!', W - 78 + 4, 53, 0.2, M.STEEL_FLAT)) return true;
  }
  return true;
};
type Zeit = 'mittag' | 'abend' | 'nacht';
const verlauf = (t: number, farben: readonly number[], u: number, v: number): number => farben[Math.max(0, Math.min(farben.length - 1, Math.floor(t * (farben.length - 1) + bayer(u, v))))];
/** Behind the glass door: a path, a hedge, the bus stop far away, and nobody on it. The day goes by out there. */
const draussen = (zeit: Zeit): Shader => (f) => {
  const u = Math.floor(f.u);
  const v = Math.floor(f.v);
  f.mat = M.COLD;
  const weg = Math.abs(f.u - 24) < 5 + (34 - f.v) * 0.5;
  if (f.v > 34) {
    if (zeit === 'mittag') f.emi = f.v > 52 ? C.S10 : hash2(Math.floor(u / 4), Math.floor(v / 3), 4120) > 0.7 ? C.WHITE : C.S10;
    else if (zeit === 'abend') f.emi = verlauf((f.v - 35) / 26, [C.PEACH, C.AMBER, C.SALMON, C.RED_D, C.S4], u, v);
    else f.emi = Math.hypot(f.u - 37, f.v - 56) < 4.4 ? (Math.hypot(f.u - 38.5, f.v - 57) < 2 ? C.PEACH : C.WHITE) : hash2(u, v, 4122) > 0.975 ? C.S9 : C.S1;
  } else if (f.v > 14 && !weg) {
    const hell = fbm(f.u * 0.4, f.v * 0.4, 4121, 2) > 0.5;
    f.emi = zeit === 'mittag' ? (hell ? C.G2 : C.MINT) : zeit === 'abend' ? (hell ? C.G1 : f.v > 31 ? C.OCHRE : C.G2) : hell ? C.G0 : f.v > 31 ? C.G2 : C.G1;
  } else if (zeit === 'nacht') f.emi = verlauf(1 - f.v / 20, [C.S2, C.S3, C.BR3, C.OCHRE, C.AMBER], u, v);
  else f.emi = (u + v) % 7 === 0 ? (zeit === 'abend' ? C.S6 : C.S8) : zeit === 'abend' ? C.S8 : C.S9;
  // The stop at the end of the path has one sign, and it is yellow and green.
  if (u === 30 && f.v > 31 && f.v < 39) f.emi = zeit === 'nacht' ? C.S4 : C.S6;
  if (Math.hypot(f.u - 30.5, f.v - 40.5) < 2.7) f.emi = u === 30 && v === 40 ? C.G2 : C.AMBER;
  // Two panes, a bar, a very clean handle.
  if (Math.abs(f.u - 24) < 1.2 || f.u < 1.4 || f.u > 46.6 || f.v > 64) f.emi = C.OCHRE;
  if (f.v > 26 && f.v < 28 && Math.abs(Math.abs(f.u - 24) - 8) < 6) f.emi = C.AMBER;
  if ((f.u + f.v) % 40 < 2.4 && f.emi !== C.OCHRE) f.emi = zeit === 'mittag' ? C.WHITE : zeit === 'abend' ? C.PEACH : C.S5;
  return true;
};

export function buildFoyerBg(zeit: Zeit = 'mittag'): Surface {
  const g = FO.glas;
  const s = buildShell({ L, W, H, floor: floorShader, back: backShader, left: leftShader, openings: [{ wall: 'left', a0: g.y0, a1: g.y1, z0: 0, z1: g.h, inner: draussen(zeit), depth: 5 }] });
  // The backs of the flats lean on struts; from here one only sees where they are screwed down.
  for (let i = 0; i < 7; i++) {
    const b = blendeVorn(i);
    for (const x of [b.x0 + 4, b.x1 - 6]) s.box(x, 24, 0, x + 2, 40, 1.6, (f) => (planks(f, 4130, 20, 0.6), true));
  }
  // Two columns of light for the lamps' stands.
  for (const l of FO.lampen) s.disc(l.x, l.y, 0.4, 7, (f) => male(f, C.BR3), TAG.CYL_TOP);
  return s;
}

export const blendeBox = (i: number): Box3 => {
  const b = blendeVorn(i);
  return [b.x0, FO.blenden.y0, 0, b.x1, FO.blenden.y1, BH];
};
export function buildBlende(i: number, hinten = false): Surface {
  const b = blendeBox(i);
  const s = surfaceFor([b]);
  blende(s, b[0], b[1], b[4], BLENDEN[i] as Blende, hinten ? 'hinten' : 'vorn', 1.15);
  return s;
}
/** The painted door, standing open: behind it the house goes on, and it is not pretty at all. */
export function buildTuerOffen(): Surface {
  const b = blendeBox(3);
  const s = surfaceFor([[b[0], b[1] - 16, 0, b[3], b[4] + 14, BH]]);
  const p = (f: Parameters<Shader>[0]): boolean => haenge(f, bildTuer, 0, 0, 1.15);
  s.box(b[0], b[1], 0, b[3], b[4], BH, (f) => {
    if (f.tag !== FACE.LEFT) return (planks(f, 4131, 20, 0.6), true);
    if (f.u > 5 && f.u < BW - 5 && f.v < 43) return false;
    return p(f);
  });
  s.quad({ x: b[0] + 5, y: b[1], z: 0 }, { x: BW - 10, y: 0, z: 0 }, { x: 0, y: 0, z: 43 }, (f) => {
    darkPaint(f, 0.16, 4132);
    if (Math.floor(f.u / 5) % 2 && f.v > 24) f.alb = 0.1;
    if (f.v < 3) planks(f, 4133, 9, 0.4);
    // A bare bulb a long way back.
    const d = Math.hypot(f.u - 15, f.v - 31);
    if (d < 1.6) f.emi = C.WHITE;
    else if (d < 5 && hash2(Math.floor(f.u), Math.floor(f.v), 4134) < 0.6 - d * 0.1) f.emi = C.AMBER;
    return true;
  }, FACE.LEFT, -0.2);
  // The left leaf has swung out into the foyer.
  s.quad({ x: b[0] + 5, y: b[4] + 12, z: 0 }, { x: 0, y: -12, z: 0 }, { x: 0, y: 0, z: 43 }, (f) => {
    male(f, f.u < 1 || f.u > 11 || f.v < 1 || f.v > 42 ? C.BR1 : (f.u > 3 && f.u < 9 && ((f.v > 6 && f.v < 21) || (f.v > 27 && f.v < 39))) ? C.BR2 : C.BR3, 1.1);
    if (f.u < 3 && f.v > 22 && f.v < 25) male(f, C.AMBER);
    return true;
  }, FACE.RIGHT);
  return s;
}
const bildTuer = (() => {
  const p = new Pix(BW, BH);
  tapete(p);
  p.rect(2, 4, 30, 60, C.BR1).rect(3, 5, 28, 59, C.OCHRE).rect(3, 5, 28, 1, C.AMBER);
  p.each(5, 7, 24, 13, (x, y) => (Math.hypot(x - 16.5, y - 19) < 12 ? (Math.floor(Math.atan2(y - 19, x - 16.5) * 3.2) % 2 ? C.AMBER : C.PEACH) : C.BR3));
  return p;
})();

export const TRESEN_BOX: Box3 = [FO.tresen[0], FO.tresen[1], 0, FO.tresen[3], FO.tresen[4], 40];
/** Reception: a bell, a guest book with one signature in it, and a vase. */
export function buildTresen(): Surface {
  const [x0, y0, , x1, y1, z1] = FO.tresen;
  const s = surfaceFor([TRESEN_BOX]);
  s.box(x0 + 2, y0 + 2, 0, x1 - 2, y1 - 2, z1 - 3, (f) => {
    planks(f, 4140, 40, 0.46);
    if (f.tag !== FACE.TOP) {
      const u = f.u % 14;
      if (u < 1.4 || f.v < 3 || f.v > f.h - 2) f.alb = 0.26;
      else if (u > 3 && u < 12 && f.v > 5 && f.v < f.h - 4) f.alb = 0.62;
    }
    return true;
  });
  s.box(x0, y0, z1 - 3, x1, y1, z1, (f) => {
    planks(f, 4141, 60, 0.7);
    if (f.tag !== FACE.TOP) male(f, C.OCHRE);
    bevel(f, 0.3);
    return true;
  });
  // The bell, the book, the vase.
  s.cylV(x0 + 8, y0 + 12, 3.4, z1, z1 + 1, (f) => male(f, C.BR2));
  s.cylV(x0 + 8, y0 + 12, 2.8, z1 + 1, z1 + 3, (f) => male(f, C.AMBER));
  s.cylV(x0 + 8, y0 + 12, 0.8, z1 + 3, z1 + 4, (f) => male(f, C.PEACH));
  s.box(x0 + 6, y0 + 24, z1, x0 + 18, y0 + 40, z1 + 1, (f) => (f.tag === FACE.TOP ? male(f, Math.abs(f.v - 8) < 0.7 ? C.S6 : f.v < 7 && Math.floor(f.u) % 3 === 1 && f.v > 2 && f.u < 7 ? C.S5 : C.WHITE) : male(f, C.RED_D)));
  s.cylV(x0 + 11, y0 + 52, 2.6, z1, z1 + 6, (f) => male(f, f.tag === TAG.CYL_SIDE && f.v > 3.4 && f.v < 4.6 ? C.AMBER : C.WHITE));
  for (let k = 0; k < 11; k++) {
    const a = k * 2.4;
    const r = 1 + (k % 4);
    for (let i = 0; i < 5; i++) s.point(x0 + 11 + (Math.cos(a) * r * i) / 5, y0 + 52 + (Math.sin(a) * r * i) / 5, z1 + 6 + i * 1.2, M.GREEN_PAINT, 0.6);
    s.box(x0 + 10.4 + Math.cos(a) * r, y0 + 51.4 + Math.sin(a) * r, z1 + 12, x0 + 12 + Math.cos(a) * r, y0 + 53 + Math.sin(a) * r, z1 + 13.6, (f) => male(f, [C.RED, C.PEACH, C.AMBER][k % 3]));
  }
  return s;
}

/** What N3-CR0W's television shows: a word at a time, and in between the picture of a quiet evening. */
export const schrift = (wort: string): Picture => (u, v, w, h) => {
  const x0 = Math.floor((w - textWidth(wort)) / 2);
  const y0 = Math.floor((h - 5) / 2);
  if (textPixel(wort, u - x0, v - y0)) return C.VOID;
  return v % 2 && hash2(u, v, 4150) < 0.12 ? C.S9 : C.WHITE;
};
export const FTV_BOX: Box3 = [FO.tv[0], FO.tv[1], 0, FO.tv[3] + 18, FO.tv[4], 62];
export function buildFtv(wort: string): Surface {
  const [x0, y0, , , y1] = FO.tv;
  const s = surfaceFor([FTV_BOX]);
  s.box(x0, y0 + 2, 9, x0 + 40, y1 - 2, 11, (f) => (planks(f, 4151, 40, 0.6), bevel(f, 0.25), true));
  for (const [x, y] of [[x0 + 1, y0 + 3], [x0 + 37, y0 + 3], [x0 + 1, y1 - 5], [x0 + 37, y1 - 5]]) s.box(x, y, 0, x + 2, y + 2, 9, (f) => (planks(f, 4152, 40, 0.4), true));
  television(s, [x0 + 1, y0 + 4, 11, x0 + 39, y1 - 4, 35], { pic: schrift(wort), wood: true, seed: 4153, aerial: true });
  return s;
}

export const FPALME_BOX: Box3 = [FO.palme[0] - 10, FO.palme[1] - 10, 0, FO.palme[3] + 10, FO.palme[4] + 10, 64];
/** The real one. Next to its painted sister it looks slightly less convincing. */
export function buildFpalme(): Surface {
  const s = surfaceFor([FPALME_BOX]);
  const x = (FO.palme[0] + FO.palme[3]) / 2;
  const y = (FO.palme[1] + FO.palme[4]) / 2;
  for (let i = 0; i < 12; i++) s.cylV(x, y, 6 + i * 0.22, i, i + 1.05, (f) => male(f, i > 9 ? C.SALMON : f.tag === TAG.CYL_TOP ? C.BR1 : C.RED_D, 0.9));
  for (let i = 0; i < 34; i++) s.cylV(x + Math.sin(i * 0.12) * 1.2, y, 1.5, 11 + i, 12.2 + i, (f) => male(f, i % 4 ? C.BR4 : C.BR2));
  for (let k = 0; k < 9; k++) {
    const a = k * 0.7 + 0.2;
    for (let i = 0; i < 26; i++) {
      const t = i / 26;
      const r = t * 17;
      const z = 45 + Math.sin(t * 2.4) * 9 - t * t * 17;
      for (const w of [-1.4, -0.5, 0.5, 1.4]) {
        const ww = w * (1 - t) * 1.3;
        s.point(x + Math.cos(a) * r - Math.sin(a) * ww, y + Math.sin(a) * r + Math.cos(a) * ww, z - Math.abs(ww) * 0.5, M.GREEN_PAINT, 0.44 + (w > 0 ? 0.24 : 0) + t * 0.2);
      }
    }
  }
  return s;
}

export const lampeBox = (i: number): Box3 => [FO.lampen[i].x - 9, FO.lampen[i].y - 9, 0, FO.lampen[i].x + 9, FO.lampen[i].y + 9, 64];
export function buildStehlampe(i: number): Surface {
  const { x, y } = FO.lampen[i];
  const s = surfaceFor([lampeBox(i)]);
  s.cylV(x, y, 5, 0, 1.6, (f) => male(f, C.OCHRE));
  s.cylV(x, y, 0.9, 1.6, 48, (f) => male(f, C.AMBER, 1.1));
  for (let k = 0; k < 13; k++) s.cylV(x, y, 8.4 - k * 0.3, 46 + k, 47.05 + k, (f) => {
    f.mat = M.AMBER_FLAT;
    f.emi = k === 0 || k === 12 ? C.OCHRE : k < 8 ? C.PEACH : C.AMBER;
    return true;
  });
  return s;
}

export const GIRL_BOX: Box3 = [FO.girlande.x0, 37, FO.girlande.z - 26, FO.girlande.x1, 39, FO.girlande.z + 2];
export function buildGirlande(): Surface {
  const s = surfaceFor([GIRL_BOX]);
  girlande(s, FO.girlande.x0, FO.girlande.x1, 38, FO.girlande.z, 19, [C.RED, C.AMBER, C.G2, C.WHITE, C.RED_D], 'HERZLICH WILLKOMMEN', false);
  return s;
}

const GATE = edgeGateBoxes(L, FO.kammer);
export const FOK_POSTA: Box3 = GATE.postA;
export const FOK_POSTB: Box3 = GATE.postB;
export const FOK_LINTEL: Box3 = GATE.lintel;
export const FOK_VORHANG: Box3 = [L - 5, FO.kammer.y0, 0, L - 2, FO.kammer.y1, FO.kammer.h];
/** A curtain that is only opened in the evening. */
export function buildVorhang(): Surface {
  const s = surfaceFor([FOK_VORHANG]);
  const [x0, y0, z0, x1, y1, z1] = FOK_VORHANG;
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    const w = Math.sin(f.y * 0.95) * 0.5 + 0.5;
    f.mat = M.RED_PAINT;
    f.alb = 0.4;
    f.emi = f.v < 2 && f.tag !== FACE.TOP ? C.AMBER : f.v < 3 && f.tag !== FACE.TOP ? C.BR1 : w > 0.7 ? C.RED : w > 0.25 ? C.RED_D : C.BR1;
    return true;
  });
  return s;
}

/** The finale: the flats have been turned round, and what was under the cloths stands in front of them. */
export const AUSST: ReadonlyArray<{ id: 'ordner' | 'schild' | 'karten' | 'heft' | 'griff' | 'karton'; box: Box3 }> = [
  // Left of the floor lamp, not around it (the lamp stands at x 60).
  { id: 'heft', box: [34, 66, 0, 48, 80, 22] },
  { id: 'schild', box: [90, 66, 0, 104, 80, 22] },
  { id: 'karten', box: [128, 66, 0, 142, 80, 22] },
  { id: 'ordner', box: [200, 66, 0, 214, 80, 22] },
  { id: 'griff', box: [236, 66, 0, 250, 80, 22] },
  { id: 'karton', box: [274, 66, 0, 288, 80, 22] },
];
export function buildAusst(k: number, geprueft: boolean): Surface {
  const { id, box } = AUSST[k];
  const [x0, y0, , x1, y1, z] = box;
  const s = surfaceFor([[x0 - 4, y0 - 4, 0, x1 + 4, y1 + 4, z + 26]]);
  s.box(x0, y0, 0, x1, y1, z, (f) => {
    male(f, C.S10);
    if (f.tag !== FACE.TOP && f.v < 2) male(f, C.S6);
    bevel(f, 0.1);
    // A green sticker, straight.
    if (geprueft && f.tag === FACE.LEFT) {
      const d = Math.hypot(f.u - 7, f.v - 12);
      if (d < 4.6) male(f, d > 3.6 ? C.G2 : Math.abs(f.v - 12 - (f.u < 6.4 ? 6.4 - f.u : (f.u - 6.4) * 0.8) + 1.4) < 0.9 && f.u > 4.6 && f.u < 9.6 ? C.G2 : C.WHITE);
    }
    return true;
  });
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  if (id === 'ordner') s.box(cx - 5, cy - 3, z, cx + 5, cy + 5, z + 7, (f) => (f.tag === FACE.LEFT && f.v > 1 && f.v < 6 ? male(f, Math.floor(f.v) % 2 ? C.WHITE : C.S8) : male(f, C.RED_D)));
  if (id === 'karton') {
    s.box(cx - 6, cy - 5, z, cx + 6, cy + 5, z + 8, (f) => male(f, f.tag === FACE.TOP ? C.BR2 : C.BR4));
    s.box(cx - 3, cy - 2, z + 8, cx + 3, cy + 2, z + 11, (f) => male(f, Math.abs(f.u - 3) < 0.8 ? C.AMBER : C.RED));
  }
  if (id === 'heft') s.box(cx - 4, cy - 3, z, cx + 4, cy + 3, z + 1.4, (f) => male(f, f.tag === FACE.TOP ? (f.u < 1.4 ? C.RED_D : C.PEACH) : C.WHITE));
  if (id === 'karten') {
    s.box(cx - 4, cy - 1.5, z, cx + 4, cy + 1.5, z + 1.4, (f) => male(f, C.BR3));
    s.box(cx - 6, cy - 0.6, z + 1.4, cx + 6, cy + 0.4, z + 10, (f) => male(f, f.tag !== FACE.LEFT ? C.S8 : f.v > 6.4 && f.v < 7.4 ? C.RED : f.u > 1.4 && f.u < 10.4 && Math.floor(f.v) % 2 && f.v < 6 ? C.S6 : C.WHITE));
  }
  if (id === 'griff') {
    s.box(cx - 5.5, cy - 4, z, cx + 5.5, cy + 4, z + 3, (f) => male(f, f.tag === FACE.TOP ? C.RED : C.RED_D));
    s.box(cx - 5, cy - 1, z + 3, cx - 3.4, cy + 1, z + 5.4, (f) => male(f, C.OCHRE));
    s.box(cx + 3.4, cy - 1, z + 3, cx + 5, cy + 1, z + 5.4, (f) => male(f, C.OCHRE));
    s.box(cx - 5, cy - 1, z + 5.4, cx + 5, cy + 1, z + 7.4, (f) => male(f, f.u > 2.6 && f.u < 3.8 && f.tag !== FACE.RIGHT ? C.BR2 : C.AMBER));
  }
  if (id === 'schild') {
    s.box(cx - 0.8, cy - 1, z, cx + 0.8, cy + 1, z + 6, (f) => male(f, C.BR3));
    s.box(cx - 13, cy - 1, z + 6, cx + 13, cy + 1, z + 17, (f) => {
      male(f, C.RED);
      if (f.tag === FACE.LEFT && stencil(f, 'LINGS', 3.4, 8)) return leuchte(f, C.WHITE);
      bevel(f, 0.2);
      return true;
    });
  }
  return s;
}
export const WOERTER = ['SERVUS', 'KOMME.', 'HEUTE.', 'PRÜFE.', 'ALLES.', 'SDBH-R', 'DANKE!', 'MORGEN'] as const;
export const FOK = {
  bg: 'fo.bg', bgAbend: 'fo.bg.abend', bgNacht: 'fo.bg.nacht', blende: (i: number, h = false) => `fo.blende${i}${h ? 'h' : ''}`, tuer: 'fo.tuer', tresen: 'fo.tresen', tv: (w: string) => `fo.tv.${w}`, palme: 'fo.palme', lampe: (i: number) => `fo.lampe${i}`,
  girlande: 'fo.girlande', postA: 'fo.postA', postB: 'fo.postB', lintel: 'fo.lintel', vorhang: 'fo.vorhang', ausst: (k: number, g: boolean) => `fo.ausst${k}${g ? 'g' : ''}`,
} as const;
const parts: [string, () => Surface, Box3][] = [
  ...BLENDEN.map((_, i): [string, () => Surface, Box3] => [FOK.blende(i), () => buildBlende(i), blendeBox(i)]),
  [FOK.tresen, buildTresen, TRESEN_BOX],
  [FOK.tv('SERVUS'), () => buildFtv('SERVUS'), FTV_BOX],
  [FOK.palme, buildFpalme, FPALME_BOX],
  [FOK.lampe(0), () => buildStehlampe(0), lampeBox(0)],
  [FOK.lampe(1), () => buildStehlampe(1), lampeBox(1)],
  [FOK.girlande, buildGirlande, GIRL_BOX],
  [FOK.postA, () => goldTor(FOK_POSTA), FOK_POSTA],
  [FOK.postB, () => goldTor(FOK_POSTB), FOK_POSTB],
  [FOK.lintel, () => goldTor(FOK_LINTEL), FOK_LINTEL],
  [FOK.vorhang, buildVorhang, FOK_VORHANG],
];
export const foyerJobs = (): BakeJob[] => [
  { key: FOK.bg, build: () => buildFoyerBg(), lights: ['mittag'] },
  { key: FOK.bgAbend, build: () => buildFoyerBg('abend'), lights: ['abend'] },
  { key: FOK.bgNacht, build: () => buildFoyerBg('nacht'), lights: ['nacht'] },
  ...parts.map(([key, build]) => ({ key, build })),
  { key: FOK.tuer, build: buildTuerOffen },
  ...BLENDEN.map((_, i) => ({ key: FOK.blende(i, true), build: () => buildBlende(i, true), lights: ['nacht'] })),
  ...WOERTER.slice(1).map((w) => ({ key: FOK.tv(w), build: () => buildFtv(w) })),
  ...AUSST.flatMap((_, k) => [false, true].map((g) => ({ key: FOK.ausst(k, g), build: () => buildAusst(k, g), lights: ['nacht'] }))),
];
export const PREVIEW = {
  lighting: FO_LIGHTING,
  items: (light?: string) =>
    light === 'nacht'
      ? [
          { key: FOK.bg, build: () => buildFoyerBg('nacht'), bg: true },
          ...BLENDEN.map((_, i) => (i === 3 ? { key: 'd', build: buildTuerOffen, box: blendeBox(3) as number[] } : { key: `h${i}`, build: () => buildBlende(i, i % 2 === 0), box: blendeBox(i) as number[] })),
          ...parts.slice(7, -1).map(([key, build, box]) => ({ key, build, box: box as number[] })),
          ...AUSST.map((a, k) => ({ key: `a${k}`, build: () => buildAusst(k, k % 2 === 0), box: a.box as unknown as number[] })),
        ]
      : [{ key: FOK.bg, build: () => buildFoyerBg(light === 'abend' ? 'abend' : 'mittag'), bg: true }, ...parts.map(([key, build, box]) => ({ key, build, box: box as number[] }))],
};
