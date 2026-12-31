/**
 * Art for chapter 4, place 2 – RÜCKGANG. The same seven flats from behind: battens, pencil,
 * light through the cracks. From here one goes to all the things nobody was supposed to see.
 */

import { BLENDEN, RG, blendeHinten, type Blende, type Box3 } from '../../../content/rooms/k4.layout';
import { fbm, hash2 } from '../../../core/rng';
import { quantize } from '../../../film/raster';
import { faceTextPixel } from '../../font';
import { buildShell, concrete, doorFrame, edgeGateBoxes, edgeGatePart, lamp, lighting, planks, sign, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, steel } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';
import { BH, BW, blendeBild, blendeRueck, bw, dielen, haenge, karton, kleiderstaender, latte, leuchte, male, radl, rueckBuchstabe, torBalken, tuch } from './teile';

const { L, W, H } = RG;
/** The foyer shines through the cracks between the flats and fans out over the floor. */
const LX = 169, LY = -86, LZ = 74;
const ritzen = (X: number, Y: number, Z: number): number => {
  if (Y < 7) return 0;
  const t = (6 - LY) / (Y - LY);
  const x = LX + (X - LX) * t;
  const z = LZ + (Z - LZ) * t;
  if (z > BH) return 0.18;
  if (x < 35 || x > 299) return 0;
  const m = (x - 36) % 38;
  return m > 34.2 || m < 0 ? 1 : 0;
};
const common = [
  lamp(LX, LY, LZ, 300, 5.4, 'amber', { wrap: 0.9, mask: ritzen }),
  lamp(93, 62, 88, 150, 2.3, 'amber'),
  lamp(250, 66, 88, 150, 2.2, 'amber'),
  lamp(150, 150, 90, 230, 0.9, 'neutral', { wrap: 0.8 }),
  lamp(17, 14, 62, 56, 1.9, 'red'),
  lamp(320, 14, 34, 60, 1.6, 'cold'),
  lamp(10, 64, 40, 62, 1.5, 'amber'),
  lamp(330, 69, 40, 56, 1.0, 'neutral'),
];
export const RG_LIGHTING: Record<string, LightingState> = {
  an: lighting('an', 0.46, common),
  // The same light. A state of its own only because the wall has another picture then: see buildRueckgangBg.
  gewendet: lighting('gewendet', 0.46, common),
};

const kreide = (f: Frag, d: number, w = 0.8): boolean => {
  if (Math.abs(d) > w || hash2(Math.floor(f.x), Math.floor(f.y), 4203) < 0.24) return false;
  return male(f, C.S10);
};
const floorShader: Shader = (f) => {
  dielen(f, 4201, 13, 0.4);
  const { x, y } = f;
  // Tape crosses, one per person, and an arrow for those who still get it wrong.
  for (const [cx, cy, c] of [[70, 78, C.AMBER], [150, 70, C.WHITE], [222, 62, C.MINT], [268, 80, C.RED]] as const)
    if ((Math.abs(x - cx - (y - cy)) < 1.1 || Math.abs(x - cx + (y - cy)) < 1.1) && Math.abs(x - cx) < 5) return male(f, c, 0.9);
  if (Math.abs(x - 167) < 1 && y > 36 && y < 58 && kreide(f, 0)) return true;
  if (y > 32 && y < 42 && kreide(f, Math.abs(x - 167) - (y - 33) * 0.8, 1)) return true;
  // A cable that has been stepped on for years.
  const k = 112 + Math.sin(x * 0.05) * 6 + Math.sin(x * 0.013) * 6;
  if (Math.abs(y - k) < 1.2) {
    darkPaint(f, y < k ? 0.34 : 0.12, 4202);
    return true;
  }
  return true;
};

const RUECK = 'HERZLICH WILLKOMMEN';
const LATTEN = [36, 106, 188, 269];
const backShader: Shader = (f) => {
  const { x, z } = f;
  if (x < 34 || x > 302) {
    concrete(f, 4210, 26);
    f.alb *= 0.8;
    if (doorFrame(f, x, z, { a0: RG.dunkel.x0, a1: RG.dunkel.x1, h: RG.dunkel.h })) return true;
    if (doorFrame(f, x, z, { a0: RG.sektor.x0, a1: RG.sektor.x1, h: RG.sektor.h })) return true;
    return true;
  }
  // The wallpaper hangs on a cloth, and from here one sees the cloth.
  const hell = 0.42 + Math.max(0, 1 - Math.abs(x - 169) / 170) * 0.2 + (z - 60) * 0.003;
  const mu = (x + (Math.floor(z / 8) % 2) * 6) % 12;
  const muster = (mu > 4.6 && mu < 6 && z % 8 > 1 && z % 8 < 6) ? 0.12 : 0;
  f.mat = M.WOOD;
  f.emi = quantize(hell - muster + (fbm(x * 0.4, z * 0.5, 4211, 2) - 0.5) * 0.12, [C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE, C.AMBER], Math.floor(x), Math.floor(z));
  // The shadow of the garland, and what it says to those who come from behind.
  const x0 = 40;
  const x1 = 298;
  const t = (x - x0) / (x1 - x0);
  const n = RUECK.length;
  const i = Math.floor(t * n);
  if (i >= 0 && i < n) {
    const mitte = x0 + ((i + 0.5) * (x1 - x0)) / n;
    const zz = 96 - Math.sin(((i + 0.5) / n) * Math.PI) * 10;
    const v = z - (zz - 14);
    if (Math.abs(z - (96 - Math.sin(t * Math.PI) * 10)) < 0.7) f.emi = C.BR1;
    if (v > 0 && v < 14 && Math.abs(x - mitte) < v * 0.44 + 0.4) {
      f.emi = C.BR1;
      if (rueckBuchstabe(f, RUECK[n - 1 - i], mitte - 1.5, zz - 3)) f.emi = C.AMBER;
    }
  }
  // Battens hold it up. They stand between the letters, so that none of them is covered.
  if (LATTEN.some((l) => x >= l && x < l + 3) || z > 103) {
    f.emi = -1;
    latte(f);
  }
  return true;
};
const leftShader: Shader = (f) => {
  concrete(f, 4212, 26);
  f.alb *= 0.82;
  if (f.y > RG.schilder.y0 - 5 && f.y < RG.schilder.y1 + 5) {
    // The plate over the door is a dark one: a lamp hangs right in front of it, and white letters on
    // grey steel (what the kit's door frame would paint) are bleached away by it.
    const pz = RG.schilder.h + 3;
    if (f.z > pz + 2.5 && f.z < pz + 9.5) {
      if (sign(f, 'SCHILDER', W - RG.schilder.y1 + 2, pz + 8)) return true;
      darkPaint(f, 0.12, 4213);
      return true;
    }
    if (doorFrame(f, f.y, f.z, { a0: RG.schilder.y0, a1: RG.schilder.y1, h: RG.schilder.h })) return true;
  }
  // Nobody has kept to it for a single afternoon.
  if (sign(f, 'BITTE HIER', 2, 66, 0.9) || sign(f, 'NICHTS', 2, 58, 0.9) || sign(f, 'ABSTELLEN', 2, 50, 0.9)) return true;
  return true;
};

/** The view back to the front: warm, tidy, and with a carpet in it. */
export const foyerBlick: Shader = (f) => {
  const u = f.u / f.w;
  const v = f.v / f.h;
  f.mat = M.COLD;
  if (v < 0.42) {
    const d = Math.abs(u - 0.5) / (0.18 + (0.42 - v) * 0.5);
    f.emi = d < 1 ? (d > 0.86 ? C.AMBER : C.RED) : (Math.floor((u - 0.5) / (0.5 - v) * 9 + 40) + Math.floor((0.44 - v) * 26)) % 2 ? C.S9 : C.S6;
  } else {
    f.emi = v > 0.92 ? C.AMBER : hash2(Math.floor(f.u / 2), Math.floor(f.v / 3), 4220) > 0.8 ? C.OCHRE : C.G1;
    if (Math.abs(u - 0.5) < 0.2 && v < 0.82) f.emi = Math.abs(u - 0.5) > 0.16 || Math.abs(u - 0.5) < 0.02 ? C.OCHRE : v < 0.56 ? C.MINT : C.S10;
  }
  return true;
};

const innen: Record<string, Shader> = {
  dunkel: (f) => {
    // A black curtain with a little red at the bottom.
    f.mat = M.CLOTH_DARK;
    f.emi = Math.sin(f.u * 1.1) > 0.5 ? C.S2 : C.S1;
    if (f.v < 3) f.emi = f.v < 1.5 ? C.RED : C.RED_D;
    return true;
  },
  sektor: (f) => {
    // Dark blue-grey, and far away something blinks in cyan.
    const d = Math.hypot(f.u - f.w / 2, f.v - 22);
    f.mat = M.STEEL_DARK;
    f.emi = quantize(0.7 - d * 0.02 - (Math.floor(f.v / 7) % 2) * 0.1, [C.VOID, C.S1, C.S2, C.S3, C.S4], Math.floor(f.u), Math.floor(f.v));
    if (f.v > 30 && f.v < 33 && f.u > 12 && f.u < 18) f.emi = C.CYAN;
    return true;
  },
  schilder: (f) => {
    f.mat = M.WOOD;
    f.emi = quantize(0.62 - Math.abs(f.u - f.w / 2) * 0.012 - (f.v > 40 ? (f.v - 40) * 0.02 : 0), [C.BR0, C.BR1, C.BR2, C.BR3, C.BR4], Math.floor(f.u), Math.floor(f.v));
    for (const [u, v, w, h, c] of [[4, 24, 9, 6, C.RED], [16, 30, 10, 7, C.AMBER], [27, 22, 7, 6, C.WHITE], [10, 40, 8, 5, C.MINT]] as const) {
      if (f.u > u && f.u < u + w && f.v > v && f.v < v + h) f.emi = Math.floor(f.v - v) === 3 && f.u > u + 2 && f.u < u + w - 2 ? C.BR0 : c;
      if ((Math.abs(f.u - u - 1.5) < 0.6 || Math.abs(f.u - u - w + 1.5) < 0.6) && f.v >= v + h) f.emi = C.BR0;
    }
    return true;
  },
};

/** `gewendet`: after the verdict the flats stand the other way round, and the painted sides face this corridor. */
export function buildRueckgangBg(gewendet = false): Surface {
  const s = buildShell({
    L, W, H, floor: floorShader, back: backShader, left: leftShader,
    openings: [
      { wall: 'back', a0: RG.dunkel.x0, a1: RG.dunkel.x1, z0: 0, z1: RG.dunkel.h, inner: innen.dunkel, depth: 6 },
      { wall: 'back', a0: RG.sektor.x0, a1: RG.sektor.x1, z0: 0, z1: RG.sektor.h, inner: innen.sektor, depth: 8 },
      { wall: 'left', a0: RG.schilder.y0, a1: RG.schilder.y1, z0: 0, z1: RG.schilder.h, inner: innen.schilder, depth: 8 },
    ],
  });
  for (let i = 0; i < 7; i++) {
    const { x0 } = blendeHinten(i);
    const b = BLENDEN[i] as Blende;
    const pic = gewendet && b !== 'tuer' ? blendeBild(b) : blendeRueck(b);
    s.box(x0, RG.blenden.y0, 0, x0 + BW, RG.blenden.y1, BH, (f) => {
      if (f.tag !== FACE.LEFT) return latte(f);
      if (b === 'tuer') {
        // The only one that is what it says.
        if (f.u > 4 && f.u < BW - 4 && f.v < 46) {
          const g = { ...f, u: f.u - 4, w: BW - 8, h: 46 } as Frag;
          foyerBlick(g);
          f.mat = g.mat;
          f.emi = g.emi;
          return true;
        }
        if (sign(f, 'VORN', 9.5, 60, 0.95)) return true;
        return haenge(f, pic, 0, 0, 1.1);
      }
      // The painted side has no pencilled name on it, and no label.
      if (gewendet) return haenge(f, pic, 0, 0, 1.1);
      if (bw(f, 8, 12)) return true;
      if (sign(f, { saeule: 'SÄULE 1', palme: 'PALME', fenster: 'FENSTER', kamin: 'KAMIN', loewe: 'LÖWE', saeule2: 'SÄULE 2' }[b], 5, 60, 1, M.PAPER)) return true;
      return haenge(f, pic, 0, 0, 1.1);
    });
    // A strut to the floor, and a sandbag that keeps it from joining the audience. Turned round, both are on the other side.
    if (b !== 'tuer' && !gewendet) {
      for (let k = 0; k < 16; k++) s.box(x0 + 28, 8 + k * 0.7, 22 - k * 1.4, x0 + 30, 9.4 + k * 0.7, 23.6 - k * 1.4, (f) => (planks(f, 4230, 30, 0.62), true));
      s.cylV(x0 + 29, 21, 4, 0, 3.4, (f) => {
        f.mat = M.CLOTH;
        f.alb = 0.4 + (hash2(Math.floor(f.x), Math.floor(f.y), 4231) - 0.5) * 0.14;
        return true;
      });
    }
  }
  // Bare bulbs on long wires. The left one hangs just beside the name pencilled on the first flat, not across it.
  for (const [x, y] of [[93, 62], [250, 66]] as const) {
    for (let z = 91; z < H + 6; z++) s.point(x, y, z, M.STEEL_DARK, 0.12);
    s.cylV(x, y, 1.4, 89, 91.4, (f) => (steel(f, 0.6, 4232), true));
    s.cylV(x, y, 2, 85, 89, (f) => {
      f.mat = M.AMBER_FLAT;
      f.emi = f.tag === TAG.CYL_TOP ? C.AMBER : C.WHITE;
      return true;
    });
  }
  // The red lamp above the darkroom.
  s.box(13, 0, 62, 21, 4, 66, (f) => {
    f.mat = M.RED_FLAT;
    f.emi = f.tag === FACE.TOP ? C.SALMON : f.u > 1 && f.u < 3 ? C.PEACH : C.RED;
    return true;
  });
  return s;
}

export const TISCH_BOX: Box3 = [RG.tisch[0], RG.tisch[1], 0, RG.tisch[3], RG.tisch[4], 25];
/** Two trestles, a board, and the longest folding ruler anybody has ever completely unfolded. */
export function buildTisch(offen: boolean): Surface {
  const [x0, y0, , x1, y1, z] = RG.tisch;
  const s = surfaceFor([TISCH_BOX]);
  for (const x of [x0 + 5, x1 - 9]) for (const y of [y0 + 3, y1 - 5]) for (let k = 0; k < z - 2; k++) s.box(x + (k / z) * 1.6, y + (y < y0 + 8 ? 1 : -1) * (k / z) * 3, k, x + 2 + (k / z) * 1.6, y + 2 + (y < y0 + 8 ? 1 : -1) * (k / z) * 3, k + 1.1, (f) => (planks(f, 4240, 30, 0.5), true));
  s.box(x0, y0, z - 2, x1, y1, z, (f) => (planks(f, 4241, 9, 0.36), bevel(f, 0.2), true));
  const gelb = (f: Frag, m: number): boolean => leuchte(f, m % 1 < 0.2 ? C.BR1 : C.AMBER);
  if (offen) {
    // Zigzag over the whole table, and a little beyond it.
    const p: [number, number][] = [[-3, 5], [11, 17], [15, 3], [25, 18], [30, 4], [39, 18], [46, 6]];
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, ay] = p[i];
      const [bx, by] = p[i + 1];
      const n = Math.hypot(bx - ax, by - ay) * 1.6;
      for (let k = 0; k <= n; k++) {
        const x = x0 + ax + ((bx - ax) * k) / n;
        const y = y0 + ay + ((by - ay) * k) / n;
        s.box(x - 1.2, y - 1.2, z, x + 1.2, y + 1.2, z + 1.4, (f) => (f.tag === FACE.TOP ? gelb(f, k / 4) : leuchte(f, C.OCHRE)));
      }
    }
    for (const [ax, ay] of p.slice(1, -1)) s.cylV(x0 + ax, y0 + ay, 1.3, z + 1.4, z + 2, (f) => leuchte(f, C.S10));
  } else {
    s.box(x0 + 16, y0 + 8, z, x0 + 28, y0 + 13, z + 3.4, (f) => (f.tag === FACE.RIGHT ? gelb(f, f.v / 2) : (darkPaint(f, 0.3, 4242), bevel(f, 0.2)), true));
  }
  return s;
}

export const LEHNT_BOX: Box3 = [RG.lehnt[0] - 4, RG.lehnt[1] - 14, 0, RG.lehnt[3] + 4, RG.lehnt[4] + 6, 60];
/** How far a wing reaches back once the door stands open. */
const FLUEGEL = 16;
/** The left wing, swung back. A thing of its own: whoever walks through is in front of it and behind the frame. */
export const FLUEGEL_BOX: Box3 = [RG.lehnt[0] + 2.4, RG.lehnt[1] + 2 - FLUEGEL, 0, RG.lehnt[0] + 3.8, RG.lehnt[1] + 2, 56];
/** A strut from the floor behind the frame up to its post. */
function stuetze(s: Surface, x: number, y: number): void {
  for (let k = 0; k < 24; k++) s.box(x, y - 12 + k * 0.5, 2 + k * 1.5, x + 2, y - 10.6 + k * 0.5, 4 + k * 1.5, (f) => (planks(f, 4250, 30, 0.5), true));
}
/** One wing of the door, green on both sides (it has no back). `u` counts from the hinge. */
function fluegel(f: Frag, u: number, w: number, v: number, griffe: readonly number[]): boolean {
  // Swung back, a wing faces the lamps: the same paint wants less of them than the shut door did.
  male(f, C.G2, 0.95);
  f.alb += (fbm(u * 0.4, v * 0.06, 4251, 2) - 0.5) * 0.12;
  if (u > 3 && u < w - 3 && ((v > 6 && v < 22) || (v > 32 && v < 48))) f.alb += u < 4 || v % 26 < 7 ? 0.2 : -0.1;
  if (u < 1 || u > w - 1 || v > 53) f.alb = 0.16;
  // Where the handles have been.
  for (const gu of griffe) if (Math.hypot(u - gu, v - 27) < 1.2) f.alb = 0.05;
  return true;
}
/** A door without a wall. Two handles to open it, two to close it. Without them it stands open, for good. */
export function buildLehnt(zu: boolean): Surface {
  const [x0, y0, , x1] = RG.lehnt;
  const s = surfaceFor([LEHNT_BOX]);
  const y = y0 + 2;
  // Struts behind, feet below. (The left strut of the open door is painted with the wing in front of it.)
  for (const x of [x0, x1 - 2]) {
    if (zu || x !== x0) stuetze(s, x, y);
    s.box(x - 1, y - 12, 0, x + 3, y + 8, 2, latte);
  }
  if (!zu) {
    // Only the frame is left in the opening: two posts and the beam across.
    s.box(x0 - 2, y, 0, x0 + 1, y + 3, 58, latte);
    s.box(x1 - 1, y, 0, x1 + 2, y + 3, 58, latte);
    s.box(x0 + 1, y, 54, x1 - 1, y + 3, 58, latte);
    // The right wing, swung back like the left one. From here one sees the side that used to face the other way.
    s.box(x1 - 3.8, y - FLUEGEL, 2, x1 - 2.4, y, 54, (f) => (f.tag === FACE.RIGHT ? fluegel(f, f.u, FLUEGEL, f.v + 2, [7.5, 13.6]) : latte(f)));
    // HATZZ's note, taped to the beam: it hangs where nobody can miss it and nobody bumps into it.
    s.quad({ x: 97, y: y + 3.02, z: 40 }, { x: 26, y: 0, z: 0 }, { x: 0, y: 0, z: 15 }, (f) => {
      f.mat = M.PAPER;
      f.emi = f.u < 0.8 || f.v < 0.8 || f.u > f.w - 0.8 ? C.S7 : C.S10;
      if (faceTextPixel('OFFEN!', f.u, f.v, 2, 13, 1) || faceTextPixel('IMMER!', f.u, f.v, 2, 6.5, 1)) f.emi = C.VOID;
      return true;
    }, FACE.LEFT, 0.1);
    return s;
  }
  s.box(x0 - 2, y, 0, x1 + 2, y + 3, 58, (f) => {
    if (f.tag === FACE.LEFT && f.u > 3 && f.u < f.w - 3 && f.v < 54) {
      const w = f.w - 6;
      const u = f.u - 3;
      male(f, C.G2, 0.72);
      f.alb += (fbm(f.u * 0.4, f.v * 0.06, 4251, 2) - 0.5) * 0.12;
      const px = u % (w / 2);
      if (px > 3 && px < w / 2 - 3 && ((f.v > 6 && f.v < 22) || (f.v > 32 && f.v < 48))) f.alb += px < 4 || f.v % 26 < 7 ? 0.2 : -0.1;
      if (u < 1 || u > w - 1 || f.v > 53) f.alb = 0.16;
      // Four handles in a row.
      for (const [gx, gz] of [[w * 0.24, 27], [w * 0.42, 27], [w * 0.6, 27], [w * 0.78, 27]] as const) {
        const du = u - gx;
        const dv = f.v - gz;
        if (Math.abs(du) < 1.6 && Math.abs(dv) < 5) leuchte(f, du > 0.6 ? C.OCHRE : C.AMBER);
        else if (Math.hypot(du, dv) < 2.8) leuchte(f, C.S10);
      }
      return true;
    }
    return latte(f);
  });
  return s;
}
/** The left wing of the open door, and the strut it hides most of. */
export function buildFluegel(): Surface {
  const [x0, y0, , x1, y1] = FLUEGEL_BOX;
  const s = surfaceFor([FLUEGEL_BOX, [RG.lehnt[0], y1 - 12, 0, RG.lehnt[0] + 2, y1, 40]]);
  stuetze(s, RG.lehnt[0], y1);
  s.box(x0, y0, 2, x1, y1, 54, (f) => (f.tag === FACE.RIGHT ? fluegel(f, f.u, FLUEGEL, f.v + 2, [8.2, 14.3]) : latte(f)));
  return s;
}

/** Three heaps: what everybody has pushed behind the scenery in the last ten minutes. */
export const HAUFEN: ReadonlyArray<{ id: 'ordner' | 'karton' | 'nichts'; box: Box3 }> = [
  { id: 'ordner', box: RG.tuecher[0] },
  { id: 'karton', box: RG.tuecher[1] },
  { id: 'nichts', box: RG.tuecher[2] },
];
export function buildHaufen(k: number, zu: boolean, box: Box3 = HAUFEN[k].box): Surface {
  const { id } = HAUFEN[k];
  const [x0, y0, , x1, y1, z] = box;
  const s = surfaceFor([[x0 - 3, y0 - 3, 0, x1 + 3, y1 + 6, z + 6]]);
  if (zu) {
    tuch(s, box, 4260 + k, [[[8, 8, 1.1], [18, 12, 0.96]], [[14, 9, 1.05]], [[13, 10, 0.9]]][k] as [number, number, number][]);
    // Something always sticks out.
    if (id === 'ordner') s.box(x0 + 5, y1 - 2, 0, x0 + 14, y1 + 3, 2.4, (f) => male(f, f.tag === FACE.TOP ? C.RED_D : Math.floor(f.v * 2) % 2 ? C.WHITE : C.S7));
    if (id === 'karton') s.box(x1 - 14, y1 - 1, 0, x1 - 11, y1 + 5, 0.8, (f) => male(f, C.RED));
    return s;
  }
  if (id === 'ordner') {
    // Mistakes, in order of appearance.
    for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) {
      const bx = x0 + 1 + q * 4 + (hash2(q, r, 4261) - 0.5);
      const dick = 3.4;
      s.box(bx, y0 + 2 + r * 6, 0, bx + dick, y0 + 7 + r * 6, 14 + hash2(q, r, 4262) * 5, (f) => {
        male(f, q % 3 === 1 ? C.RED : C.RED_D, 0.95);
        if (f.tag === FACE.TOP) male(f, C.S9);
        else if (f.tag === FACE.LEFT && f.v > f.h - 7 && f.v < f.h - 3) male(f, C.WHITE);
        return true;
      });
    }
  } else if (id === 'karton') {
    karton(s, [x0 + 2, y0 + 1, 0, x1 - 2, y1 - 1, 18], 41);
    for (const [px, py, c, b] of [[6, 5, C.RED, C.AMBER], [15, 9, C.G2, C.WHITE], [8, 13, C.AMBER, C.RED], [20, 4, C.S9, C.RED]] as const)
      s.box(x0 + px, y0 + py, 17, x0 + px + 6, y0 + py + 5, 21 + (px % 3), (f) => male(f, Math.abs(f.u - f.w / 2) < 0.8 || (f.tag === FACE.TOP && Math.abs(f.v - f.h / 2) < 0.8) ? b : c));
  } else {
    // Nothing. The cloth has been folded.
    s.box(x0 + 7, y0 + 6, 0, x1 - 7, y1 - 6, 3.4, (f) => (male(f, C.S9), f.tag !== FACE.TOP && Math.floor(f.v * 1.4) % 2 && male(f, C.S6), true));
  }
  return s;
}

export const RAD_BOX: Box3 = [RG.rad[0] - 2, RG.rad[1], 0, RG.rad[3] + 2, RG.rad[4], 30];
export function buildRad(): Surface {
  const s = surfaceFor([RAD_BOX]);
  radl(s, RG.rad[0], RG.rad[1] + 7);
  return s;
}
export const STAENDER_BOX: Box3 = [RG.staender.x - 8, RG.staender.y - 6, 0, RG.staender.x + 11, RG.staender.y + 6, 52];
export function buildStaender(): Surface {
  const s = surfaceFor([STAENDER_BOX]);
  kleiderstaender(s, RG.staender.x, RG.staender.y);
  return s;
}
const GATE = edgeGateBoxes(L, RG.buehne);
export const RGK_POSTA: Box3 = GATE.postA;
export const RGK_POSTB: Box3 = GATE.postB;
export const RGK_LINTEL: Box3 = GATE.lintel;

export const RGK = {
  bg: 'rg.bg', bgGewendet: 'rg.bg.gewendet', tisch: (offen: boolean) => `rg.tisch${offen ? 1 : 0}`, lehnt: (zu: boolean) => `rg.lehnt${zu ? 1 : 0}`, fluegel: 'rg.fluegel', haufen: (k: number, zu: boolean) => `rg.haufen${k}${zu ? 'z' : ''}`, rad: 'rg.rad', staender: 'rg.staender', postA: 'rg.postA', postB: 'rg.postB', lintel: 'rg.lintel',
} as const;
const parts: [string, () => Surface, Box3][] = [
  [RGK.tisch(true), () => buildTisch(true), TISCH_BOX],
  [RGK.lehnt(true), () => buildLehnt(true), LEHNT_BOX],
  ...HAUFEN.map((h, k): [string, () => Surface, Box3] => [RGK.haufen(k, true), () => buildHaufen(k, true), h.box]),
  [RGK.rad, buildRad, RAD_BOX],
  [RGK.staender, buildStaender, STAENDER_BOX],
  [RGK.postA, () => edgeGatePart(RGK_POSTA, undefined, 4270), RGK_POSTA],
  [RGK.postB, () => edgeGatePart(RGK_POSTB, undefined, 4271), RGK_POSTB],
  [RGK.lintel, () => torBalken(RGK_LINTEL, 'BÜHNE', 4272), RGK_LINTEL],
];
export const rueckgangJobs = (): BakeJob[] => [
  { key: RGK.bg, build: () => buildRueckgangBg(), lights: ['an'] },
  { key: RGK.bgGewendet, build: () => buildRueckgangBg(true), lights: ['gewendet'] },
  ...parts.map(([key, build]) => ({ key, build })),
  { key: RGK.tisch(false), build: () => buildTisch(false) },
  { key: RGK.lehnt(false), build: () => buildLehnt(false) },
  { key: RGK.fluegel, build: buildFluegel },
  ...HAUFEN.map((_, k) => ({ key: RGK.haufen(k, false), build: () => buildHaufen(k, false) })),
];
export const PREVIEW = {
  lighting: RG_LIGHTING,
  items: (light?: string) => [{ key: RGK.bg, build: () => buildRueckgangBg(light === 'gewendet'), bg: true }, ...parts.map(([key, build, box]) => ({ key, build, box: box as number[] }))],
};
