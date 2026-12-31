/**
 * What the rooms of the games archive are furnished with: arcade cabinets, tube
 * televisions and arches with a number above them. All pictures on the screens are our own.
 */

import type { Box3 } from '../content/rooms/k3.layout';
import { fbm, hash2 } from '../core/rng';
import { faceTextPixel, glyphBits } from './font';
import { sign } from './kit';
import { M } from './materials';
import { C } from './palette';
import { bevel, darkPaint, steel } from './shaders';
import { FACE, type Frag, type Shader, type Surface } from './surface';

/** A picture for a screen: palette colour for a pixel (u to the right, v down), or -1 for dark. */
export type Picture = (u: number, v: number, w: number, h: number) => number;

/** Glass tube: self-lit picture with scanlines and rounded corners. */
export function tube(f: Frag, u: number, v: number, w: number, h: number, pic: Picture | null): void {
  const cx = Math.abs(u - w / 2) / (w / 2);
  const cy = Math.abs(v - h / 2) / (h / 2);
  f.mat = M.GLASS;
  f.alb = 0.1;
  if (cx ** 6 + cy ** 6 > 0.9) return;
  if (!pic) {
    // Off: a soft reflection.
    f.alb = u + v < w * 0.55 && u + v > w * 0.38 ? 0.5 : 0.16;
    return;
  }
  const c = pic(Math.floor(u), Math.floor(v), Math.floor(w), Math.floor(h));
  f.emi = c < 0 ? C.S1 : c;
}

/** ASCII pictures: every letter a colour. */
const INK: Record<string, number> = { '.': C.VOID, w: C.WHITE, g: C.G2, m: C.MINT, c: C.CYAN, a: C.AMBER, r: C.RED, d: C.RED_D, o: C.OCHRE, s: C.S6, S: C.S4, b: C.BR3, p: C.PEACH, l: C.SALMON, G: C.G0, h: C.G1 };
export const art = (rows: string[]): Picture => (u, v, w, h) => {
  const x = Math.floor((u / w) * rows[0].length);
  const y = Math.floor((v / h) * rows.length);
  return INK[rows[Math.min(rows.length - 1, y)][Math.min(rows[0].length - 1, x)]] ?? C.VOID;
};

export const PIC = {
  kraehe: art(['c.....c...', '...mm.....', '.mmmmmm.c.', 'm.mmmm.m..', '...mm.....', '..........', '.r..r..r..', '.r..r..r..', 'gggggggggg']),
  blitz: art(['....a.....', '...aa..w..', '..aaaa....', '....aa....', 'w..aa.....', '...a....w.', '..........', 's.s.s.s.s.', 'ssssssssss']),
  spring: art(['cccccccccc', 'cccwwccccc', 'cccccccwwc', 'cccrrccccc', 'cccrpccaac', 'ccccrcccac', 'cchhhcchhh', 'ggggggcggg', 'bbbbbbcbbb']),
  wels: art(['SSSSSSSSSS', 'SSSSSSSSSS', 'S.oooo..oS', '.ooooooooo', 'owoooooo.o', '.oooooooSo', 'SS.oo.SSSS', 'SSSSSSSSSS', 'cScScScScS']),
  stapeln: art(['..........', '...rr.....', '...rr.....', '..........', '.......a..', 'mm....aaa.', 'mmccccrraa', 'gmmccddrra', 'ggggddddra']),
  auge: art(['..........', '..........', '...rrrr...', '..rddddr..', '..rdwwdr..', '..rddddr..', '...rrrr...', '..........', '..........']),
  still: art(['..........', '.wwww.www.', '..........', '...m..m...', '..mmmmmm..', '...m..m...', '..........', '.a.a.a.a..', '..........']),
  rausch: ((u, v) => (hash2(u, v, 91) > 0.6 ? C.S8 : hash2(u, v, 92) > 0.5 ? C.S5 : C.S2)) as Picture,
  balken: ((u, _v, w) => [C.S9, C.AMBER, C.CYAN, C.G2, C.SALMON, C.RED, C.S3][Math.floor((u / w) * 7)] ?? C.S3) as Picture,
} as const;

export interface CabinetLook {
  /** Colour of the side panels. */
  side: number;
  alb?: number;
  stripe?: number;
  /** Lit name above the screen. */
  name?: string;
  pic: Picture | null;
  /** Marquee lamp colour. */
  lamp?: number;
  seed: number;
  /** Two joysticks. */
  two?: boolean;
}

/** An arcade cabinet that faces the front (+y). */
export function cabinet(s: Surface, b: Box3, o: CabinetLook): void {
  const [x0, y0, , x1, y1, z1] = b;
  const w = x1 - x0;
  const side: Shader = (f) => {
    f.mat = o.side;
    f.alb = (o.alb ?? 0.5) + (fbm(f.u * 0.2, f.v * 0.2, o.seed, 2) - 0.5) * 0.08;
    if (o.stripe !== undefined && f.tag === FACE.RIGHT && Math.abs(f.u * 0.7 + f.v * 0.5 - 22) < 3) {
      f.mat = o.stripe;
      f.alb = 0.8;
    }
    bevel(f, 0.2);
    return true;
  };
  // Base with the coin door.
  s.box(x0, y0, 0, x1, y1 - 2, 22, (f) => {
    side(f);
    if (f.tag === FACE.LEFT) {
      darkPaint(f, 0.3, o.seed);
      const u = f.u - w / 2;
      if (Math.abs(u) < 5 && f.v > 4 && f.v < 15) {
        steel(f, 0.6, o.seed + 1);
        if (Math.abs(Math.abs(u) - 2) < 0.6 && f.v > 9 && f.v < 13) f.emi = C.AMBER;
        if (Math.abs(u) > 4.2 || f.v < 5 || f.v > 14) f.alb = 0.25;
      }
      if (f.v < 2) f.alb = 0.1;
    }
    return true;
  });
  // Upper body, set back, with the screen.
  s.box(x0, y0, 22, x1, y1 - 9, z1 - 9, (f) => {
    side(f);
    if (f.tag === FACE.LEFT) {
      darkPaint(f, 0.2, o.seed + 2);
      const h = z1 - 9 - 24;
      if (f.u > 2.5 && f.u < w - 2.5 && f.v > 2 && f.v < h + 1) tube(f, f.u - 2.5, h + 1 - f.v, w - 5, h - 1, o.pic);
    }
    return true;
  });
  // Marquee.
  s.box(x0, y0, z1 - 9, x1, y1 - 5, z1, (f) => {
    side(f);
    // The lit strip takes the whole height: upright letters on a slanting face need a row more than they are tall.
    if (f.tag === FACE.LEFT && f.v > 0.6 && f.v < 8.9 && f.u > 1 && f.u < w - 1) {
      f.mat = M.STEEL_DARK;
      f.alb = 0.1;
      if (o.lamp !== undefined) f.emi = f.v < 1.4 || f.v > 8.2 ? o.lamp : C.VOID;
      if (o.name && o.lamp !== undefined) {
        const t = o.name.slice(0, Math.floor((w - 2) / 4));
        const before = f.mat;
        if (sign(f, t, Math.round((w - t.length * 4) / 2) + 0.5, 6.5, 1, M.PAPER)) f.emi = C.WHITE;
        else f.mat = before;
      }
    }
    return true;
  });
  // Control panel: joystick and buttons.
  s.box(x0, y1 - 9, 20, x1, y1, 23, (f) => {
    darkPaint(f, 0.34, o.seed + 3);
    if (f.tag === FACE.TOP) {
      const btn = (u: number, v: number, c: number) => {
        if (Math.hypot(f.u - u, f.v - v) < 1.3) {
          f.mat = c;
          f.alb = 0.95;
        }
      };
      btn(w * 0.62, 5, M.RED_FLAT);
      btn(w * 0.8, 4, M.AMBER_FLAT);
    }
    bevel(f, 0.25);
    return true;
  });
  const stick = (u: number) => {
    s.box(x0 + u - 0.5, y1 - 5.5, 23, x0 + u + 0.5, y1 - 4.5, 27, (f) => (steel(f, 0.9, 1), true));
    s.box(x0 + u - 1.3, y1 - 6.3, 27, x0 + u + 1.3, y1 - 3.7, 29.6, (f) => ((f.mat = M.RED_PAINT), (f.alb = 0.8), true));
  };
  stick(w * 0.3);
  if (o.two) stick(w * 0.92 - 1);
}

/** A tube television that faces the front, with or without a picture. */
export function television(s: Surface, b: Box3, o: { pic: Picture | null; wood?: boolean; seed: number; aerial?: boolean; mat?: number }): void {
  const [x0, y0, z0, x1, y1, z1] = b;
  const w = x1 - x0;
  const h = z1 - z0;
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    f.mat = o.mat ?? (o.wood ? M.WOOD : M.STEEL_DARK);
    f.alb = (o.wood ? 0.42 : 0.4) + (fbm(f.u * 0.5, f.v * 0.1, o.seed, 2) - 0.5) * 0.12;
    if (f.tag === FACE.LEFT) {
      const sw = w * 0.74;
      if (f.u > 1.5 && f.u < sw && f.v > 1.5 && f.v < h - 1.5) {
        tube(f, f.u - 1.5, h - 1.5 - f.v, sw - 1.5, h - 3, o.pic);
        return true;
      }
      // Knobs and the loudspeaker.
      const ku = f.u - (sw + (w - sw) / 2);
      if (Math.hypot(ku, f.v - h * 0.76) < 1.6 || Math.hypot(ku, f.v - h * 0.54) < 1.6) {
        f.mat = M.COPPER;
        f.alb = 0.9;
      } else if (f.v < h * 0.38 && f.v > 2 && Math.abs(ku) < (w - sw) / 2 - 1 && Math.floor(f.v) % 2 === 0) f.alb = 0.08;
    }
    bevel(f, 0.25);
    return true;
  });
  if (o.aerial) {
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    s.box(cx - 3, cy - 2, z1, cx + 3, cy + 2, z1 + 2, (f) => (darkPaint(f, 0.3, 2), true));
    for (let i = 0; i < 16; i++) {
      const g: Shader = (f) => (steel(f, 1, 3), true);
      s.box(cx - 1 - i * 0.7, cy - 0.4, z1 + 2 + i, cx - i * 0.7, cy + 0.4, z1 + 3 + i, g);
      if (i < 13) s.box(cx + i * 0.6, cy - 0.4, z1 + 2 + i, cx + 1 + i * 0.6, cy + 0.4, z1 + 3 + i, g);
    }
  }
}

/** Frame around an arch on a wall, in the colours of the room behind it, with its number. */
export function archFrame(f: Frag, a: number, z: number, o: { a0: number; a1: number; h: number }, look: { mat: number; alb: number; trim: number; emi: number }, num: string, name: string, u0: number, um: number): boolean {
  const r = (o.a1 - o.a0) / 2;
  const c = (o.a0 + o.a1) / 2;
  const d = z > o.h - r ? Math.hypot(a - c, z - (o.h - r)) : Math.abs(a - c);
  if (d < r + 5) {
    f.mat = look.mat;
    f.alb = look.alb + (hash2(Math.floor(a / 4), Math.floor(z / 4), 17) - 0.5) * 0.12;
    if (d > r + 4) {
      f.mat = look.trim;
      f.alb = 0.85;
    } else if (Math.floor(z / 5) % 2) f.alb -= 0.1;
    return true;
  }
  if (z > o.h + 9 && z < o.h + 24 && Math.abs(a - c) < 9) {
    darkPaint(f, 0.24, 18);
    if (z > o.h + 23 || z < o.h + 10 || Math.abs(a - c) > 8) {
      f.mat = look.trim;
      f.alb = 0.8;
      return true;
    }
    // The number, twice as large as everything else.
    const g = { u: Math.floor((f.u - um + 3) / 2), v: Math.floor((o.h + 22 - z) / 2) };
    if (digit(num, g.u, g.v)) {
      f.emi = look.emi;
    }
    return true;
  }
  if (z > o.h + 26 && z < o.h + 34 && Math.abs(a - c) < 34) {
    // One unit below the band's upper edge: on the back wall every letter steps up to its right, and a letter
    // that starts at the edge loses the top of its last column there (T and I turned into 1).
    if (!sign(f, name, u0, o.h + 32, 0.95)) return false;
    f.emi = look.emi;
    return true;
  }
  return false;
}
/**
 * A word on a lying face that looks at the ceiling (the top of a round button): written straight towards the
 * viewer, two screen pixels to the dot. Laid flat with the face, a letter of this font is squeezed to less
 * than a pixel per row and cannot be read.
 */
export function capWord(f: Frag, word: string, cx: number, cy: number, z: number): boolean {
  const w = word.length * 8 - 2;
  const lx = f.px - Math.round(cx - cy - w / 2);
  const ly = f.py - Math.round((cx + cy) / 2 - z - 5);
  if (lx < 0 || ly < 0 || ly >= 10 || lx >= w) return false;
  const gx = Math.floor((lx % 8) / 2);
  return gx < 3 && glyphBits(word[Math.floor(lx / 8)])[Math.floor(ly / 2) * 3 + gx] === 1;
}

/**
 * A word printed on the floor along the line y = y0, starting at x0: drawn like the lettering on a wall that
 * stood on that line (upright letters that step along it). Laid flat on the floor this font cannot be read.
 */
export function floorWord(f: Frag, word: string, x0: number, y0: number): boolean {
  return f.y < y0 && faceTextPixel(word, f.x - f.y + y0, y0 - f.y, x0, 6, 1);
}

const DIGITS: Record<string, string[]> = { 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['##.', '..#', '.#.', '#..', '###'], 3: ['##.', '..#', '.#.', '..#', '##.'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'] };
const digit = (n: string, u: number, v: number): boolean => DIGITS[n]?.[v]?.[u] === '#';

/** A painted egg, as N3-CR0W hides them. */
export function egg(s: Surface, x: number, y: number, z: number, a: number, b: number): void {
  const c = (m: number, alb: number): Shader => (f) => ((f.mat = m), (f.alb = alb + (f.tag === FACE.TOP ? 0.2 : 0)), true);
  s.cylV(x, y, 1.5, z, z + 1, c(a, 0.7));
  s.cylV(x, y, 2.3, z + 1, z + 3, c(b, 0.9));
  s.cylV(x, y, 2.2, z + 3, z + 4.4, c(a, 0.8));
  s.cylV(x, y, 1.4, z + 4.4, z + 6, c(b, 0.9));
}
export const eggBox = (e: { x: number; y: number; z: number }): Box3 => [e.x - 3, e.y - 3, e.z, e.x + 3, e.y + 3, e.z + 6];
