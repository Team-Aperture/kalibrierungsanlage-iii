/**
 * What the places of Kapitel 4 share. Half of them are scenery, so most of it is painted: a
 * picture is drawn flat, dot by dot, and `male` puts it on a face so that it takes the light
 * of the room like everything else. The other half is the back of that scenery.
 */

import { BLENDEN, type Blende, type Box3 } from '../../../content/rooms/k4.layout';
import { fbm, hash2 } from '../../../core/rng';
import { CLEAR, Pix, quantize } from '../../../film/raster';
import { faceTextPixel, glyphBits } from '../../font';
import type { Gefaelle } from '../../fotos/schrift';
import { cardboard, edgeGatePart, planks, sign, surfaceFor } from '../../kit';
import { M } from '../../materials';
import { C, RAMP } from '../../palette';
import { bevel, darkPaint, steel } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';

// ---------------------------------------------------------------------------
// Paint
// ---------------------------------------------------------------------------

/** For every colour of the palette: which material, and how bright, comes out as this colour in full light. */
const FARBE: Array<[number, number]> = (() => {
  const from: Array<[number, readonly number[]]> = [[M.STEEL, RAMP.steel], [M.WOOD, RAMP.wood], [M.RED_PAINT, RAMP.red], [M.GREEN_PAINT, RAMP.green], [M.COLD, RAMP.cold]];
  const out: Array<[number, number]> = [];
  for (let c = 0; c < 28; c++) {
    const order = c >= 21 && c <= 25 ? [3] : c >= 17 && c <= 20 ? [2] : (c >= 11 && c <= 16) || c === 26 ? [1] : c >= 8 && c <= 10 ? [4, 0] : c === 27 ? [4] : [0];
    const [mat, ramp] = from[order.find((k) => from[k][1].includes(c)) ?? 0];
    out.push([mat, (Math.max(0, ramp.indexOf(c)) + 0.5) / ramp.length]);
  }
  return out;
})();
const FLACH: Record<number, number> = { [M.STEEL]: M.STEEL_FLAT, [M.RED_PAINT]: M.RED_FLAT, [M.GREEN_PAINT]: M.GREEN_FLAT };

/** Paints a palette colour onto a fragment; `licht` is how much light the spot usually gets. */
export function male(f: Frag, c: number, licht = 1, flach = false): boolean {
  if (c === CLEAR) return false;
  const [mat, alb] = FARBE[c];
  f.mat = flach ? (FLACH[mat] ?? mat) : mat;
  f.alb = alb / licht;
  return true;
}
/** Shows a picture on a face; (u0, v0) is its lower left corner. */
export function haenge(f: Frag, p: Pix, u0: number, v0: number, licht = 1): boolean {
  const x = Math.floor(f.u - u0);
  const y = p.h - 1 - Math.floor(f.v - v0);
  if (x < 0 || y < 0 || x >= p.w || y >= p.h) return false;
  return male(f, p.get(x, y), licht);
}

const once = <K, V>(make: (k: K) => V): ((k: K) => V) => {
  const m = new Map<K, V>();
  return (k) => {
    if (!m.has(k)) m.set(k, make(k));
    return m.get(k)!;
  };
};

/** Raw battens: what every beautiful thing in this chapter is nailed to. */
export const latte: Shader = (f) => {
  planks(f, 4001, 60, 0.6);
  f.alb = 0.56 + (fbm(f.u * (f.w > f.h ? 0.08 : 0.5), f.v * (f.w > f.h ? 0.5 : 0.08), 4002, 2) - 0.5) * 0.34;
  bevel(f, 0.22);
  return true;
};
/** Raw floorboards, running away from the viewer. */
export function dielen(f: Frag, seed: number, breite = 11, base = 0.42): void {
  f.mat = M.WOOD;
  const k = Math.floor(f.x / breite);
  f.alb = base + (hash2(k, 1, seed) - 0.5) * 0.12 + (fbm(f.x * 0.5, f.y * 0.04, seed, 2) - 0.5) * 0.2;
  const m = ((f.x % breite) + breite) % breite;
  if (m < 0.8) f.alb = 0.14;
  if ((f.y + hash2(k, 2, seed) * 80) % 80 < 0.8) f.alb = 0.16;
  // Two nails at every joint.
  if ((f.y + hash2(k, 2, seed) * 80) % 80 < 3 && (f.y + hash2(k, 2, seed) * 80) % 80 > 2 && (Math.abs(m - 2.5) < 0.6 || Math.abs(m - breite + 2.5) < 0.6)) f.alb = 0.8;
}

// ---------------------------------------------------------------------------
// The seven flats
// ---------------------------------------------------------------------------

export const BW = 34;
export const BH = 64;
/** What is pencilled on the back of each of them. */
export const BLENDEN_NAME: Record<Blende, string> = { saeule: 'SÄULE 1', palme: 'PALME', fenster: 'FENSTER', tuer: 'TÜR', kamin: 'KAMIN', loewe: 'LÖWE', saeule2: 'SÄULE 2' };

const TAPETE = [C.G0, C.G1, C.G1, C.G2];
const MARMOR = [C.S6, C.S7, C.S8, C.S9, C.S10, C.WHITE];
/** Wallpaper with a small gilded pattern, and a skirting board. */
export function tapete(p: Pix, dx = 0): void {
  p.each(0, 0, p.w, p.h, (x, y) => {
    const u = (x + dx + (Math.floor(y / 8) % 2) * 6) % 12;
    const v = y % 8;
    if ((u === 5 && v > 1 && v < 6) || (v === 3 && u > 3 && u < 7)) return C.OCHRE;
    return quantize(0.5 + (fbm(x * 0.1, y * 0.1, 4010, 2) - 0.5) * 0.3, TAPETE, x, y);
  });
}
function sockel(p: Pix): void {
  p.rect(0, p.h - 9, p.w, 9, C.BR3).rect(0, p.h - 9, p.w, 1, C.OCHRE).rect(0, p.h - 2, p.w, 2, C.BR1);
}
function saeule(p: Pix, schief: boolean): void {
  tapete(p);
  sockel(p);
  for (let y = 9; y < 56; y++) {
    const s = schief ? Math.round(Math.sin(y * 0.16) * 2.2) : 0;
    for (let x = 0; x < 16; x++) {
      const v = 1 - Math.abs((x - 5) / 13) - (x % 3 === 2 ? 0.26 : 0);
      p.set(9 + x + s, y, quantize(v, MARMOR, x, y));
    }
    p.set(8 + s, y, C.S4);
    p.set(25 + s, y, C.S4);
  }
  p.block(5, 55, 24, 4, C.S9, C.WHITE, C.S6).block(3, 59, 28, 5, C.S8, C.S10, C.S5);
  // The capital. On the second column it is the wrong way up, and nobody has said anything yet.
  if (!schief) p.block(4, 3, 26, 3, C.S10, C.WHITE, C.S7).block(7, 6, 20, 4, C.OCHRE, C.AMBER, C.BR4).ellipse(8, 8, 2.4, 2.4, C.AMBER).ellipse(26, 8, 2.4, 2.4, C.AMBER);
  else p.block(7, 3, 20, 3, C.OCHRE, C.AMBER, C.BR4).block(4, 6, 26, 4, C.S10, C.WHITE, C.S7).ellipse(8, 4, 2.4, 2.4, C.AMBER).ellipse(26, 4, 2.4, 2.4, C.AMBER);
}
const MALE: Record<Blende, (p: Pix) => void> = {
  saeule: (p) => saeule(p, false),
  saeule2: (p) => saeule(p, true),
  palme: (p) => {
    p.each(0, 0, BW, BH, (x, y) => quantize(0.95 - y * 0.006 + (fbm(x * 0.1, y * 0.1, 4020, 2) - 0.5) * 0.12, [C.OCHRE, C.AMBER, C.PEACH, C.PEACH], x, y));
    sockel(p);
    // Trunk, pot, and leaves in one stroke each.
    for (let y = 24; y < 50; y++) p.rect(16 + Math.sin(y * 0.12) * 1.4, y, 3, 1, y % 4 === 0 ? C.BR2 : C.BR4);
    for (const [dx, dy, n] of [[-13, 4, 15], [-14, 12, 16], [-7, -9, 14], [1, -14, 14], [9, -9, 15], [14, 3, 15], [13, 12, 15], [-3, 14, 12], [6, 13, 12]] as const)
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x = 17 + dx * t;
        const y = 22 + dy * t * t + (1 - t) * t * -6;
        p.rect(x - 1, y, 3 - Math.floor(t * 2), 2, t < 0.5 ? C.G2 : C.MINT).rect(x, y + 1, 1, 1, C.G1);
      }
    p.each(10, 48, 15, 12, (x, y) => (Math.abs(x - 17) < 7 - (y - 48) * 0.24 ? (y < 51 ? C.SALMON : x < 14 ? C.RED : C.RED_D) : undefined));
    // Painted at three in the morning: somebody has given the pot a face.
    p.rect(14, 53, 1, 1, C.VOID).rect(19, 53, 1, 1, C.VOID).rect(15, 56, 4, 1, C.VOID).rect(14, 55, 1, 1, C.VOID).rect(19, 55, 1, 1, C.VOID);
  },
  fenster: (p) => {
    tapete(p);
    sockel(p);
    p.rect(5, 6, 24, 40, C.WHITE).rect(5, 6, 24, 1, C.S10).rect(28, 6, 1, 40, C.S7);
    p.each(7, 8, 20, 36, (x, y) => {
      const hill = 34 - Math.sin(x * 0.28) * 3;
      if (y > hill) return y > hill + 1 ? C.G2 : C.MINT;
      return Math.hypot(x - 20, y - 17) < 4.4 ? C.AMBER : Math.hypot(x - 20, y - 17) < 5.6 ? C.PEACH : (Math.floor(y / 3) + Math.floor(x / 6)) % 5 === 0 && y < 28 ? C.WHITE : C.S10;
    });
    p.rect(16, 8, 2, 36, C.WHITE).rect(7, 24, 20, 2, C.WHITE).rect(4, 46, 26, 3, C.S10).rect(4, 48, 26, 1, C.S6);
    // Curtains, painted open.
    for (const [x0, d] of [[2, 1], [32, -1]] as const) for (let y = 4; y < 52; y++) for (let i = 0; i < 7 - Math.abs(y - 30) * 0.08; i++) p.set(x0 + i * d, y, i % 3 === 0 ? C.RED_D : C.RED);
    p.rect(1, 3, 32, 2, C.OCHRE).rect(1, 3, 32, 1, C.AMBER);
  },
  tuer: (p) => {
    tapete(p);
    p.rect(2, 4, 30, 60, C.BR1).rect(3, 5, 28, 59, C.OCHRE).rect(3, 5, 28, 1, C.AMBER);
    // A fanlight with sunbeams, then two leaves with panels.
    p.each(5, 7, 24, 13, (x, y) => (Math.hypot(x - 16.5, y - 19) < 12 ? (Math.floor(Math.atan2(y - 19, x - 16.5) * 3.2) % 2 ? C.AMBER : C.PEACH) : C.BR3));
    for (const x of [5, 17]) {
      p.block(x, 21, 12, 43, C.BR3, C.BR4, C.BR1).block(x + 2, 24, 8, 14, C.BR2, C.BR1, C.BR4).block(x + 2, 42, 8, 17, C.BR2, C.BR1, C.BR4);
    }
    p.rect(14, 39, 2, 3, C.AMBER).rect(18, 39, 2, 3, C.AMBER).rect(16, 21, 2, 43, C.BR0);
  },
  kamin: (p) => {
    tapete(p);
    sockel(p);
    p.block(3, 26, 28, 4, C.S10, C.WHITE, C.S6).block(5, 30, 24, 33, C.S8, C.S10, C.S5).rect(9, 35, 16, 28, C.VOID);
    p.each(9, 36, 16, 27, (x, y) => {
      const u = Math.abs(x - 16.5);
      const top = 41 + u * 1.5 + Math.sin(x * 1.7) * 3;
      if (y < top || y > 60) return undefined;
      const h = (y - top) / 14;
      return h < 0.3 ? C.RED_D : h < 0.65 ? C.RED : h < 1 ? C.SALMON : C.AMBER;
    });
    p.rect(10, 59, 14, 2, C.BR3).rect(11, 61, 12, 2, C.BR2);
    // Over the mantelpiece: an ancestor. It is the catfish from the pond.
    p.block(8, 5, 18, 17, C.OCHRE, C.AMBER, C.BR4).rect(10, 7, 14, 13, C.G0).ellipse(17, 14, 5.4, 3.6, C.BR3).ellipse(16, 13.4, 4, 2.4, C.BR4).rect(13, 12, 1, 1, C.WHITE).rect(20, 12, 1, 1, C.WHITE).line(12, 15, 10, 18, C.BR4).line(21, 15, 23, 18, C.BR4);
    p.rect(6, 23, 4, 3, C.AMBER).rect(24, 22, 3, 4, C.RED_D);
  },
  loewe: (p) => {
    tapete(p);
    sockel(p);
    p.block(4, 48, 26, 16, C.S7, C.S9, C.S4).rect(7, 53, 20, 6, C.S5);
    // Sitting, gilded, and a little surprised by it.
    p.ellipse(18, 40, 8.5, 9, C.OCHRE).rect(11, 38, 5, 11, C.OCHRE).rect(11, 38, 2, 11, C.AMBER).rect(10, 46, 8, 3, C.AMBER).rect(20, 46, 8, 3, C.OCHRE).line(27, 44, 31, 36, C.OCHRE).line(28, 44, 32, 36, C.BR4).ellipse(31, 34, 2, 2.4, C.BR3);
    p.ellipse(15, 23, 11, 11.5, C.BR4);
    for (let k = 0; k < 14; k++) p.line(15, 23, 15 + Math.cos(k * 0.449) * 11, 23 + Math.sin(k * 0.449) * 11.6, C.OCHRE);
    p.ellipse(14, 23, 7, 7.4, C.AMBER).ellipse(14, 28, 4.4, 3, C.PEACH).rect(10, 21, 2, 2, C.VOID).rect(16, 21, 2, 2, C.VOID).rect(10, 21, 1, 1, C.WHITE).rect(16, 21, 1, 1, C.WHITE).rect(12, 25, 4, 2, C.BR1).rect(13, 27, 1, 2, C.BR1).rect(11, 29, 6, 1, C.BR1).ellipse(8, 14, 2.4, 2.4, C.AMBER).ellipse(20, 14, 2.4, 2.4, C.AMBER);
  },
};
export const blendeBild = once((b: Blende): Pix => {
  const p = new Pix(BW, BH);
  MALE[b](p);
  return p;
});
/** The back of a flat: canvas, a frame of battens, one brace, and the picture shining through the wrong way round. */
export const blendeRueck = once((b: Blende): Pix => {
  const vorn = blendeBild(b);
  const p = new Pix(BW, BH);
  const hell: number[] = [C.VOID, C.S1, C.S2, C.S3, C.S4, C.S5, C.S6, C.S7, C.S8, C.S9, C.S10];
  p.each(0, 0, BW, BH, (x, y) => {
    const c = vorn.get(BW - 1 - x, y);
    const v = c === C.WHITE || c === C.PEACH || c === C.AMBER ? 0.2 : hell.includes(c) ? hell.indexOf(c) * 0.016 : c >= C.SALMON ? 0.12 : 0.05;
    return quantize(0.3 + v + (fbm(x * 0.5, y * 0.5, 4030 + BLENDEN.indexOf(b), 2) - 0.5) * 0.2, [C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE], x, y);
  });
  const holz = (x: number, y: number, w: number, h: number): void => {
    p.each(x, y, w, h, (px, py) => quantize(0.66 + (fbm(px * (w > h ? 0.1 : 0.7), py * (w > h ? 0.7 : 0.1), 4040, 2) - 0.5) * 0.5, [C.BR3, C.BR4, C.OCHRE, C.AMBER], px, py));
    p.rect(x, y + h, w, 1, C.BR0).rect(x + w, y, 1, h, C.BR0);
  };
  for (let i = 0; i < 40; i++) p.rect(4 + i * 0.66, 58 - i * 0.62, 3, 1, i % 5 ? C.BR4 : C.OCHRE).rect(4 + i * 0.66, 59 - i * 0.62, 3, 1, C.BR0);
  holz(0, 0, 3, BH); holz(BW - 3, 0, 3, BH); holz(0, 0, BW, 3); holz(0, 30, BW, 3); holz(0, BH - 4, BW, 4);
  for (const [x, y] of [[1, 1], [BW - 2, 1], [1, 31], [BW - 2, 31], [1, BH - 2], [BW - 2, BH - 2]] as const) p.rect(x, y, 1, 1, C.S10);
  return p;
});
/** One flat as a prop: a thin board with its two feet. */
export function blende(s: Surface, x0: number, y0: number, y1: number, b: Blende, seite: 'vorn' | 'hinten', licht: number): void {
  const pic = seite === 'vorn' ? blendeBild(b) : blendeRueck(b);
  s.box(x0, y0, 0, x0 + BW, y1, BH, (f) => {
    if (f.tag === FACE.LEFT) {
      if (seite === 'hinten' && f.v > 50 && f.v < 60 && sign(f, BLENDEN_NAME[b], 5, 58, 0.95)) return true;
      return haenge(f, pic, 0, 0, licht);
    }
    return latte(f);
  });
}

// ---------------------------------------------------------------------------
// Things under cloths, and other furniture
// ---------------------------------------------------------------------------

/** A dust sheet over something. The folds say more than the people standing in front of it. */
export function tuch(s: Surface, b: Box3, seed: number, buckel: ReadonlyArray<readonly [number, number, number]> = [], hell = 0.62): void {
  const [x0, y0, z0, x1, y1, z1] = b;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const rx = (x1 - x0) / 2;
  const ry = (y1 - y0) / 2;
  const h = z1 - z0;
  // A height field: flat on top, falling steeply, running out into folds on the floor.
  const hoehe = (x: number, y: number): number => {
    const u = (x - cx) / rx;
    const v = (y - cy) / ry;
    const a = Math.atan2(v, u);
    const falte = Math.sin(a * 11 + seed) * 0.05 + Math.sin(a * 5 + seed * 2) * 0.05;
    const d = (Math.abs(u) ** 3.4 + Math.abs(v) ** 3.4) ** (1 / 3.4) / (0.93 + falte);
    if (d >= 1) return 0;
    let top = h * (0.8 + (fbm(x * 0.12, y * 0.12, seed, 2) - 0.5) * 0.24);
    for (const [bx, by, bh] of buckel) top = Math.max(top, h * bh * (1.12 - Math.hypot((x - x0 - bx) / 7, (y - y0 - by) / 7) ** 2 * 0.4));
    return d < 0.62 ? top : top * Math.max(0.05, 1 - ((d - 0.62) / 0.38) ** 1.5);
  };
  const st = 0.5;
  for (let y = y0; y < y1; y += st)
    for (let x = x0; x < x1; x += st) {
      const z = hoehe(x, y);
      if (z <= 0) continue;
      const gx = (hoehe(x + 1, y) - hoehe(x - 1, y)) / 2;
      const gy = (hoehe(x, y + 1) - hoehe(x, y - 1)) / 2;
      const l = Math.hypot(gx, gy, 1);
      const alb = hell + (fbm(x * 0.3, y * 0.3, seed + 1, 2) - 0.5) * 0.1;
      const unten = Math.max(0, Math.min(z, hoehe(x + st, y), hoehe(x, y + st)) - 0.6);
      for (let k = z; k >= unten; k -= 0.7) s.point(x, y, z0 + k, M.COLD, k < 1 ? 0.3 : alb, undefined, -gx / l, -gy / l, 1 / l, 1.5);
    }
}
/** The box everything ends up in that nobody is supposed to see. */
export function karton(s: Surface, b: Box3, seed: number, text?: string): void {
  cardboard(s, b, seed);
  const [x0, , z0, x1, y1, z1] = b;
  if (text) s.quad({ x: x0, y: y1 + 0.02, z: z0 }, { x: x1 - x0, y: 0, z: 0 }, { x: 0, y: 0, z: z1 - z0 }, (f) => sign(f, text, 3, f.h - 3, 0.2, M.STEEL_DARK), FACE.LEFT, 0.1);
}
/** A coat stand with a green coat and a hat. R-3MI greets it every time. */
export function kleiderstaender(s: Surface, x: number, y: number): void {
  const holz: Shader = (f) => (planks(f, 4050, 40, 0.62), bevel(f, 0.2), true);
  s.box(x - 5, y - 1, 0, x + 5, y + 1, 1.6, holz);
  s.box(x - 1, y - 5, 0, x + 1, y + 5, 1.6, holz);
  s.box(x - 1, y - 1, 0, x + 1, y + 1, 44, holz);
  s.box(x - 7, y - 0.7, 36, x + 7, y + 0.7, 37.4, holz);
  for (const dx of [-7, 6]) s.box(x + dx, y - 0.7, 37.4, x + dx + 1, y + 0.7, 40, holz);
  s.cylV(x, y, 5.4, 43, 44, (f) => (darkPaint(f, 0.34, 4051), true));
  s.cylV(x, y, 3.4, 44, 49, (f) => {
    darkPaint(f, 0.32, 4052);
    if (f.tag === TAG.CYL_SIDE && f.v < 1.6) male(f, C.RED);
    return true;
  });
  s.quad({ x: x + 1, y: y + 1.4, z: 11 }, { x: 8, y: 0, z: 0 }, { x: 0, y: 0, z: 26 }, (f) => {
    if (f.v > 24 && f.u > 5) return false;
    f.mat = M.GREEN_PAINT;
    f.alb = 0.42 + Math.sin(f.u * 1.5) * 0.14 - (f.v < 1 ? 0.2 : 0);
    if (Math.abs(f.u - 4) < 0.6 && Math.floor(f.v) % 6 === 2) male(f, C.AMBER);
    return true;
  }, FACE.LEFT);
}
/** The stepladder from KA-II, whose existence R-3MI has disputed in writing. */
export function trittleiter(s: Surface, x: number, y: number, hoch = 26): void {
  const alu: Shader = (f) => (steel(f, 0.86, 4060), bevel(f, 0.15), true);
  const n = 4;
  for (let i = 0; i < n; i++) {
    const z = ((i + 1) * hoch) / n;
    const d = (n - 1 - i) * 2.6;
    s.box(x - 8, y - 1 + d, z - 1.6, x + 8, y + 4 + d, z, (f) => {
      steel(f, i === n - 1 ? 0.98 : 0.8, 4061);
      if (f.tag === FACE.TOP && Math.floor(f.v) % 2) f.alb -= 0.2;
      return true;
    });
  }
  for (let i = 0; i < hoch; i += 1) {
    const d = (1 - i / hoch) * n * 2.6;
    for (const dx of [-9, 8]) s.box(x + dx, y + d, i, x + dx + 1, y + d + 1.4, i + 1.1, alu);
    for (const dx of [-9, 8]) s.box(x + dx, y - 2 - d * 0.55, i, x + dx + 1, y - 0.6 - d * 0.55, i + 1.1, (f) => (steel(f, 0.5, 4062), true));
  }
}
export function eimer(s: Surface, x: number, y: number, r = 5.4, h = 10, farbe?: number): void {
  for (let i = 0; i < h; i++) s.cylV(x, y, r * (0.78 + (0.22 * i) / h), i, i + 1.05, (f) => {
    if (farbe !== undefined && i > h * 0.3 && i < h * 0.8) return male(f, farbe, 0.9);
    steel(f, 0.7, 4070);
    if (i === h - 1 && f.tag === TAG.CYL_TOP) f.alb = 0.2;
    return true;
  });
}
/** A paper label with the two letters this chapter is about. */
export function bw(f: Frag, u0: number, v0: number): boolean {
  const u = f.u - u0;
  const v = f.v - v0;
  if (u < 0 || v < 0 || u > 17 || v > 9.4) return false;
  f.mat = M.PAPER;
  f.emi = u < 0.8 || v < 0.8 || u > 16.2 || v > 8.6 ? C.S6 : C.S10;
  if (faceTextPixel('B.W.', f.u, f.v, u0 + 1.4, v0 + 7.4, 1)) f.emi = C.VOID;
  return true;
}
/** Bunting for the garland: `n` triangles between two points, sagging. */
export function girlande(s: Surface, x0: number, x1: number, y: number, z: number, n: number, farben: readonly number[], schrift: string, hinten: boolean): void {
  const at = (t: number): { x: number; z: number } => ({ x: x0 + (x1 - x0) * t, z: z - Math.sin(t * Math.PI) * 10 });
  for (let i = 0; i < (x1 - x0) * 1.2; i++) {
    const p = at(i / ((x1 - x0) * 1.2));
    s.point(p.x, y, p.z, M.PAPER, 0.5);
  }
  for (let i = 0; i < n; i++) {
    const p = at((i + 0.5) / n);
    const c = farben[i % farben.length];
    s.quad({ x: p.x - 6, y, z: p.z - 14 }, { x: 12, y: 0, z: 0 }, { x: 0, y: 0, z: 14 }, (f) => {
      if (Math.abs(f.u - 6) > f.v * 0.44 + 0.4) return false;
      male(f, c, 0.9);
      if (f.v > 12.8) f.alb *= 0.6;
      const dunkel = c === C.WHITE || c === C.AMBER;
      if (!hinten && sign(f, schrift[i % schrift.length], 4.4, 11.5, dunkel ? 0.1 : 1, dunkel ? M.STEEL_FLAT : M.PAPER)) return true;
      if (hinten) f.alb *= 0.7;
      return true;
    }, FACE.LEFT);
  }
}
/** Posts and lintel of the gate in the foyer: dark wood with gilded edges. */
export function goldTor(b: Box3): Surface {
  const s = surfaceFor([b]);
  s.box(b[0], b[1], b[2], b[3], b[4], b[5], (f) => {
    const rand = f.u < 1.2 || f.u > f.w - 1.2 || f.v > f.h - 1.4;
    f.mat = M.WOOD;
    f.alb = 0.4;
    f.emi = rand ? C.OCHRE : f.tag === FACE.RIGHT ? C.BR1 : C.BR2;
    if (f.tag === FACE.TOP) f.emi = rand ? C.AMBER : C.BR3;
    return true;
  });
  return s;
}
/** `Pix.text` (the 3×5 sign font, `k` dots to a block) for a picture that goes onto a wall: see `Gefaelle`. */
export function wandtext(p: Pix, text: string, x: number, y: number, c: number, k: number, wand: Gefaelle): void {
  [...text].forEach((ch, i) => {
    const g = glyphBits(ch);
    const x0 = x + i * 4 * k;
    // Column by column: the two halves of a block two dots wide may stand on different rows of the wall.
    for (let gy = 0; gy < 5; gy++) for (let gx = 0; gx < 3 * k; gx++) if (g[gy * 3 + Math.floor(gx / k)]) p.rect(x0 + gx, y + gy * k - (wand(x0 + gx) - wand(x0)), 1, k, c);
  });
}
/**
 * The beam of a gate on the right edge of a room, with its word on it. The kit's gate writes a word only
 * on a beam that runs along x; these run along y, and it is their long side that faces the viewer.
 */
export function torBalken(b: Box3, wort: string, seed: number): Surface {
  const s = edgeGatePart(b, undefined, seed);
  const [, y0, z0, x1, y1, z1] = b;
  const w = y1 - y0;
  const u0 = Math.round((w - wort.length * 4 + 1) / 2);
  s.quad({ x: x1, y: y1, z: z0 }, { x: 0, y: -w, z: 0 }, { x: 0, y: 0, z: z1 - z0 }, (f) => {
    // A dark plate over the warning stripes, so that the word can be read.
    if (f.u < u0 - 2.5 || f.u > u0 + wort.length * 4 + 1.5 || f.v < 0.6 || f.v > f.h - 0.6) return false;
    // The letters keep their colour in any light: one of these gates stands in a dark corner.
    if (sign(f, wort, u0, f.h - 1.5)) return leuchte(f, C.S10);
    darkPaint(f, 0.16, seed + 3);
    return true;
  }, FACE.RIGHT, 0.1);
  return s;
}
/** A letter on the back wall, seen from the wrong side: readable, but not at once. */
export function rueckBuchstabe(f: Frag, ch: string, u0: number, vTop: number, k = 1): boolean {
  // The same nudge as in faceTextPixel: a pixel centre exactly on the edge between two columns must not
  // be decided by the last bit of a float (the W in the middle of the wall lost two of its strokes that way).
  const du = f.u - u0 + 1e-6;
  if (du < 0 || du >= 3 * k) return false;
  const ly = Math.floor((vTop - f.v + 0.5 * du + 0.5 + 1e-6) / k);
  return ly >= 0 && ly < 5 && glyphBits(ch)[ly * 3 + 2 - Math.floor(du / k)] === 1;
}
/** Large upright letters on the back wall. */
export function grossSchrift(f: Frag, text: string, u0: number, vTop: number, k: number): boolean {
  const du = f.u - u0;
  if (du < 0) return false;
  const gi = Math.floor(du / (4 * k));
  if (gi >= text.length) return false;
  const gx = du - gi * 4 * k;
  if (gx >= 3 * k) return false;
  const ly = Math.floor((vTop - f.v + 0.5 * gx + 0.5) / k);
  return ly >= 0 && ly < 5 && glyphBits(text[gi])[ly * 3 + Math.floor(gx / k)] === 1;
}
/** A flat colour that does not care about the light: for thin and important things. */
export function leuchte(f: Frag, c: number): boolean {
  f.mat = M.STEEL_FLAT;
  f.alb = 0.5;
  f.emi = c;
  return true;
}
/** The bicycle, leaning on its stand: side view on one thin sheet. */
export function radl(s: Surface, x0: number, y: number): void {
  const rohr = (ax: number, az: number, bx: number, bz: number, c: number, w = 1.5): Shader => (f) => {
    const t = Math.max(0, Math.min(1, ((f.u - ax) * (bx - ax) + (f.v - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
    if (Math.hypot(f.u - ax - (bx - ax) * t, f.v - az - (bz - az) * t) > w * 0.72) return false;
    return leuchte(f, c);
  };
  const teile: Shader[] = [];
  for (const cx of [8, 32]) teile.push((f) => {
    const d = Math.hypot(f.u - cx, f.v - 8);
    if (d > 8 || (d < 6.6 && d > 1.4 && Math.abs(Math.sin(Math.atan2(f.v - 8, f.u - cx) * 4)) > 0.16)) return false;
    return leuchte(f, d > 7.2 ? C.S3 : d > 6.4 ? C.S10 : C.S7);
  });
  teile.push(rohr(8, 8, 15, 20, C.G2), rohr(15, 20, 29, 20, C.G2), rohr(15, 20, 20, 8, C.G2), rohr(20, 8, 29, 20, C.G2), rohr(8, 8, 20, 8, C.G2), rohr(29, 22, 32, 8, C.MINT), rohr(14, 23, 15, 20, C.S8), rohr(11, 24, 18, 24, C.BR2, 2), rohr(29, 22, 30, 25, C.S9), rohr(27, 25.4, 32, 25, C.S9, 1.6));
  teile.push((f) => (Math.hypot(f.u - 33, f.v - 21) < 1.8 ? leuchte(f, C.WHITE) : Math.hypot(f.u - 5, f.v - 16) < 1.4 ? leuchte(f, C.RED) : false), (f) => (Math.hypot(f.u - 20, f.v - 8) < 2.6 ? leuchte(f, C.S9) : false));
  teile.forEach((t, i) => s.quad({ x: x0, y: y - i * 0.05, z: 0 }, { x: 40, y: 0, z: 0 }, { x: 0, y: 0, z: 27 }, t, FACE.LEFT, i * 0.02));
}

export interface SchildLook {
  zeilen: readonly string[];
  /** Board, writing, rim. */
  farbe: number;
  tinte: number;
  rand: number;
  /** Rows further up or down. */
  dv?: number;
  rund?: boolean;
}
/** A painted sign on a face `w` × `h`; false where a round sign has already ended. */
export function schildFlaeche(f: Frag, u: number, v: number, w: number, h: number, l: SchildLook, licht = 1, slope: 1 | -1 = 1): boolean {
  if (u < 0 || v < 0 || u > w || v > h) return false;
  let aussen = u < 1 || v < 1 || u > w - 1 || v > h - 1;
  if (l.rund) {
    const d = Math.hypot((u - w / 2) / (w / 2), (v - h / 2) / (h / 2));
    if (d > 1) return false;
    aussen = d > 0.86;
  }
  male(f, aussen ? l.rand : l.farbe, licht);
  if (!aussen) f.alb += (fbm(u * 0.4, v * 0.4, 4301, 2) - 0.5) * 0.08;
  const n = l.zeilen.length;
  l.zeilen.forEach((t, i) => {
    const top = h / 2 + (n * 7 - 2) / 2 - i * 7 + (l.dv ?? 0);
    if (faceTextPixel(t, u, v, (w - t.length * 4 + 1) / 2, top, slope)) {
      f.mat = M.STEEL_FLAT;
      f.emi = l.tinte;
    }
  });
  return true;
}
/** A sign hanging from the ceiling on two cords, facing right; `neig` is how far it has swung. */
export function haengeSchild(s: Surface, b: { x: number; y: number; z: number; w: number; h: number }, decke: number, l: SchildLook, neig: number): void {
  const { x, y, z, w, h } = b;
  for (const dy of [-w / 2 + 3, w / 2 - 3])
    for (let k = z + h; k < decke; k += 0.8) s.point(x, y + dy + (neig * (decke - k)) / (decke - z - h), k, M.STEEL, 0.6);
  s.box(x - 0.8, y - w / 2 + neig, z, x + 0.8, y + w / 2 + neig, z + h, (f) => {
    if (f.tag === FACE.RIGHT) return schildFlaeche(f, f.u, f.v, w, h, l, 1.9, -1);
    male(f, l.rand, 1.6);
    return true;
  });
}
/** A wall of text under the front edge of a room: that is where the first two games have always written. */
export function textkasten(s: Surface, L: number, W: number, hoch: number, bild: Pix, rand: number): void {
  s.box(-8, W + 1, -hoch - 4, L + 2, W + 7, -4, (f) => {
    const r = f.u < 1 || f.v < 1 || f.u > f.w - 1 || f.v > f.h - 1;
    f.mat = M.STEEL_FLAT;
    f.alb = 0.3;
    if (f.tag === FACE.TOP) f.emi = r ? rand : C.S3;
    else if (f.tag === FACE.RIGHT) f.emi = r ? rand : C.S1;
    else {
      const c = bild.get(Math.floor(f.u), Math.floor(f.h - f.v));
      f.emi = r ? rand : c === CLEAR ? C.S1 : c;
    }
    return true;
  });
}
