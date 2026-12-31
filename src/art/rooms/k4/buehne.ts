/**
 * Art for chapter 4, place 6 – BÜHNE. The page of Kammer 04 from behind: the light only shines
 * through, every word runs the wrong way, and all of it is held up by battens and good will.
 */

import { BU, type Box3 } from '../../../content/rooms/k4.layout';
import { fbm, hash2 } from '../../../core/rng';
import { bayer, CLEAR, Pix, quantize } from '../../../film/raster';
import { anfang, liest, WAENDE } from '../../../game/puzzles/k4/zweiseiten';
import { glyphBits } from '../../font';
import { punkte } from '../../fotos';
import { buildShell, lamp, lighting, planks, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, hazard, steel } from '../../shaders';
import { FACE, TAG, type Shader, type Surface } from '../../surface';
import { wandY } from '../../fotos/schrift';
import { TAFEL, titelBox, wandbildHinten } from './kammer';
import { FELD, imLoch, rasterHinten } from './rasterbild';
import { buildKreuz } from './sektor';
import { dielen, eimer, karton, kleiderstaender, latte, leuchte, male, schildFlaeche, trittleiter, wandtext } from './teile';

const { L, W, H, ding } = BU;
export const BU_LIGHTING: Record<string, LightingState> = {
  an: lighting('an', 0.42, [
    lamp(70, 74, 100, 170, 2.0, 'amber'),
    lamp(210, 74, 100, 170, 1.9, 'amber'),
    lamp(14, 111, 40, 60, 1.2, 'neutral'),
    lamp(BU.loch.x, 12, BU.loch.z, 66, 1.4, 'green'),
    lamp(150, 170, 110, 240, 1.0, 'neutral', { wrap: 0.8 }),
  ]),
  // The hall is dark, and somebody has switched on the lamp behind the sheet.
  premiere: lighting('premiere', 0.3, [
    spot(BU.lampe.x, BU.lampe.y, 26, [0.12, -1, 0.24], 200, 3.2, 'amber', 0.86, 0.6),
    lamp(BU.lampe.x, BU.lampe.y, 34, 70, 1.4, 'amber'),
    lamp(BU.loch.x, 12, BU.loch.z, 80, 1.8, 'green'),
    lamp(150, 170, 110, 240, 0.7, 'cold', { wrap: 0.8 }),
  ]),
};

/** From behind every colour is a step darker, and warm ones hardly come through at all. */
const DIM: Record<number, number> = { [C.WHITE]: C.S7, [C.S10]: C.S6, [C.S9]: C.S6, [C.S8]: C.S5, [C.S7]: C.S5, [C.S6]: C.S4, [C.S5]: C.S4, [C.S4]: C.S3, [C.MINT]: C.G2, [C.CYAN]: C.G2, [C.G2]: C.G1, [C.G1]: C.G1, [C.RED]: C.RED_D, [C.SALMON]: C.RED_D };
const rueck: Pix = (() => {
  const p = new Pix(L, H);
  p.each(0, 0, L, H, (x, y) => {
    const c = wandbildHinten.get(L - 1 - x, y);
    return DIM[c] ?? (fbm(x * 0.4, y * 0.5, 4601, 2) > 0.62 && bayer(x, y) < 0.4 ? C.S3 : c === C.VOID ? C.S1 : c);
  });
  return p;
})();
const LATTEN: Array<[number, number, number, number]> = [[0, 5, 0, 128], [118, 123, 0, 92], [185, 189, 66, 92], [271, 276, 0, 128], [0, 276, 122, 128], [0, 276, 8, 14], [44, 276, 84, 89]];
const backShader: Shader = (f) => {
  for (const [x0, x1, z0, z1] of LATTEN)
    if (f.x > x0 && f.x < x1 && f.z > z0 && f.z < z1) {
      const quer = x1 - x0 > z1 - z0;
      f.mat = M.WOOD;
      f.alb = 0.6 + (fbm(f.x * (quer ? 0.09 : 0.6), f.z * (quer ? 0.6 : 0.09), 4602, 2) - 0.5) * 0.36;
      if (quer ? f.z - z0 < 1 : x1 - f.x < 1) f.alb = 0.2;
      if (Math.hypot((f.x % 46) - 3, f.z - (z0 + z1) / 2) < 1 && quer) f.alb = 1;
      return true;
    }
  const c = rueck.get(Math.floor(f.x), Math.floor(H - f.z));
  leuchte(f, c === CLEAR ? C.S1 : c);
  if (f.z < 8) {
    f.emi = -1;
    darkPaint(f, 0.3, 4603);
  }
  return true;
};
const leftShader: Shader = (f) => {
  planks(f, 4604, 18, 0.38);
  f.alb = 0.32 + (hash2(Math.floor(f.u / 18), 2, 4605) - 0.5) * 0.1 + (fbm(f.u * 0.4, f.v * 0.05, 4606, 2) - 0.5) * 0.16;
  if (f.u % 18 < 0.8) f.alb = 0.1;
  const d = BU.door;
  if (f.y > d.y0 - 4 && f.y < d.y1 + 4 && f.z < d.h + 4) {
    hazard(f, 7, 4607);
    if (f.y < d.y0 - 3 || f.y > d.y1 + 3 || f.z > d.h + 3) f.alb = 0.14;
    return true;
  }
  // The running order, in V-TGM's hand: short.
  const u = f.u - 10;
  const v = f.z - 44;
  if (u > 0 && u < 54 && v > 0 && v < 52) {
    leuchte(f, u < 1 || v < 1 || u > 53 || v > 51 ? C.S6 : C.S10);
    ['ABLAUF', '1. LICHT', '2. SATZ', '3. KERN', '4. NICHTS', '   UMWERFEN'].forEach((t, i) => {
      if (sign(f, t, 10 + 4, 44 + 46 - i * 8 , 0.2, M.STEEL_FLAT)) f.emi = i === 0 ? C.RED : C.VOID;
    });
  }
  return true;
};
const floorShader: Shader = (f) => {
  dielen(f, 4610, 22, 0.44);
  // Somebody has drawn the whole plan onto the boards, in chalk, and measured it twice.
  const u = (f.x - 6 + 220) % 22;
  const v = (f.y - 6 + 220) % 22;
  if ((v < 0.8 || u < 0.8) && f.x > 6 && f.x < 270 && f.y > 6 && f.y < 204 && hash2(Math.floor(f.x), Math.floor(f.y), 4611) > 0.45) {
    f.mat = M.COLD;
    f.alb = 0.5;
  }
  if (f.y < 5) f.alb *= 0.5;
  return true;
};
const gang: Shader = (f) => {
  f.mat = M.WOOD;
  f.emi = f.v < 4 ? C.BR3 : f.v > 34 && f.v < 38 ? C.OCHRE : Math.floor(f.u / 10) % 2 ? C.BR2 : C.BR3;
  if (Math.hypot(f.u - 26, f.v - 46) < 2.6) f.emi = C.WHITE;
  return true;
};
/** Through the flap one sees the front: dark, tidy, and a little bit too green. */
const seiteVorn: Shader = (f) => {
  f.mat = M.STEEL_FLAT;
  f.emi = f.v < 10 ? C.S2 : C.VOID;
  if (f.v > 20 && f.v < 21.4 && f.u > 5 && f.u < 21) f.emi = C.MINT;
  if (f.v > 26 && f.v < 27.4 && f.u > 5 && f.u < 16) f.emi = C.S9;
  if (f.v > 32 && f.v < 33.4 && f.u > 5 && f.u < 23) f.emi = C.S9;
  if (f.v > 5 && f.v < 12 && f.u > 7 && f.u < 20) f.emi = C.RED;
  return true;
};

export function buildBuehneBg(): Surface {
  const s = buildShell({
    L, W, H, floor: floorShader, back: backShader, left: leftShader,
    openings: [
      { wall: 'back', a0: BU.klappe.x0, a1: BU.klappe.x1, z0: 0, z1: BU.klappe.h, inner: seiteVorn, depth: 5 },
      { wall: 'left', a0: BU.door.y0, a1: BU.door.y1, z0: 0, z1: BU.door.h, inner: gang, depth: 7 },
    ],
  });
  const k = BU.klappe;
  for (const [x0, x1, z0, z1] of [[k.x0 - 3, k.x0, 0, k.h + 3], [k.x1, k.x1 + 3, 0, k.h + 3], [k.x0, k.x1, k.h, k.h + 3]] as const) s.box(x0, 0, z0, x1, 1.6, z1, latte);
  // Two struts: the whole page leans on them.
  for (const x of [120, 268]) for (let i = 0; i < 40; i++) s.box(x, i * 0.45, 40 - i, x + 2.4, 1.4 + i * 0.45, 41.2 - i, (f) => (planks(f, 4612, 30, 0.6), true));
  // Work lamps.
  for (const x of [70, 210]) {
    for (let z = 102; z < H + 4; z++) s.point(x, 74, z, M.STEEL_DARK, 0.12);
    s.cylV(x, 74, 6, 99, 100, (f) => (steel(f, 0.5, 4613), true));
    s.cylV(x, 74, 3.4, 100, 104, (f) => (steel(f, 0.6, 4614), true));
    s.cylV(x, 74, 2, 96, 99, (f) => leuchte(f, f.tag === TAG.CYL_TOP ? C.AMBER : C.WHITE));
  }
  return s;
}

/**
 * The sheet is the back of the field: thirty cells, and the lamp behind it makes them glow in
 * front. While the lamp is off it is a sheet with pencil lines. `strahl`: the way to the
 * receiver is red, because somebody holds a sweet wrapper in front of the lamp, cell after cell.
 */
export const TUCH_BOX: Box3 = [BU.tuch.x0 - 4, 0, BU.tuch.z0 - 4, BU.tuch.x1 + 4, 3, BU.tuch.z1 + 4];
export function buildTuch(strahl: boolean | null): Surface {
  const s = surfaceFor([TUCH_BOX]);
  const { x0, x1, z0, z1 } = BU.tuch;
  const bild = rasterHinten({ an: strahl !== null, strahl: strahl === true });
  s.box(x0 - 3, 0, z0 - 3, x1 + 3, 1.6, z1 + 3, (f) => {
    if (f.tag !== FACE.LEFT || f.u < 3 || f.v < 3 || f.u > f.w - 3 || f.v > f.h - 3) return latte(f);
    const u = Math.floor(f.u - 3);
    const y = Math.floor(56 - (f.v - 3));
    const c = bild.get(u, y);
    const imFeld = y >= FELD.y0 && y < FELD.y0 + 5 * FELD.p - 1 && u >= FELD.x0 && u < FELD.x0 + 6 * FELD.p - 1;
    const imRaster = imFeld && c !== C.VOID;
    // The starting field is a hole in the sheet, with a hem. One can look through it, and send a beam.
    if (imLoch(u, y)) return leuchte(f, C.VOID);
    if (strahl === null) {
      // Only a sheet, with the lines of the cells in pencil: dark enough to be there in the work light too.
      male(f, imRaster ? C.S10 : imFeld ? C.S6 : C.S9, 1.2);
      f.alb += Math.sin(u * 0.34 + Math.sin(y * 0.1)) * 0.06;
      return true;
    }
    return leuchte(f, imRaster ? c : quantize(0.62 - Math.hypot(u - 28, y - 26) / 90, [C.BR1, C.OCHRE, C.AMBER], Math.floor(f.u), Math.floor(f.v)));
  });
  return s;
}
/** N3-CR0W's side of the headline. The boards are index cards; nobody but the back ever read them. */
export function buildRuecktitel(richtig: boolean): Surface {
  const w = WAENDE[2];
  const hang = richtig ? w.vorn.flatMap((r) => [...r]).map((_, i) => i) : anfang(w);
  const zeilen = liest(w, hang).hinten;
  const box = titelBox(BU.titel);
  const s = surfaceFor([box]);
  zeilen.forEach((t, r) => {
    // On whole dots, and exactly behind the boards of the front (which round the other way).
    const x0 = Math.ceil((BU.titel.x0 + BU.titel.x1) / 2 - (t.length * TAFEL.bw) / 2);
    [...t].forEach((c, i) => {
      const p = new Pix(TAFEL.bw, TAFEL.bh, C.PEACH);
      p.each(0, 0, TAFEL.bw, TAFEL.bh, (x, y) => (hash2(x + i * 11, y + r * 20, 4620) < 0.1 ? C.S10 : undefined));
      p.rect(0, 0, TAFEL.bw, 1, C.WHITE).rect(TAFEL.bw - 1, 0, 1, TAFEL.bh, C.BR3).rect(0, TAFEL.bh - 1, TAFEL.bw, 1, C.BR3).rect(5, 0, 1, 1, C.RED);
      // The card hangs on the wall and is sheared with it; its letter is set against that and stands upright.
      if (c !== ' ') wandtext(p, c, 2, 3, r === 0 ? C.VOID : C.RED_D, 2, wandY(1.4, x0 + i * TAFEL.bw, TAFEL.reihe[r] + TAFEL.bh));
      s.box(x0 + i * TAFEL.bw, 0, TAFEL.reihe[r], x0 + (i + 1) * TAFEL.bw, 1.4, TAFEL.reihe[r] + TAFEL.bh, (f) => leuchte(f, f.tag === FACE.LEFT ? p.get(Math.floor(f.u), Math.floor(f.h - f.v)) : C.BR4));
    });
  });
  return s;
}
/** Somebody has always hung a tiny photo here. It is not in anybody's inventory. */
export const MINI_BOX: Box3 = [118 - 3, 0, 16, 118 + 16, 1, 30];
export function buildMini(): Surface {
  const s = surfaceFor([MINI_BOX]);
  const px = punkte('halle', 9);
  s.box(115, 0, 17, 126, 0.8, 25, (f) => {
    if (f.tag !== FACE.LEFT) return leuchte(f, C.S8);
    const x = Math.floor(f.u) - 1;
    const y = Math.floor(f.h - f.v) - 1;
    return leuchte(f, x < 0 || y < 0 || x > 8 || y > 5 ? C.WHITE : px[y * 9 + x]);
  });
  s.box(120, 0, 25, 121.4, 1, 26.6, (f) => leuchte(f, C.RED));
  return s;
}

// ---------------------------------------------------------------------------
// The things of the plan
// ---------------------------------------------------------------------------
const um = (p: { x: number; y: number }, r: number, h: number, ry = r): Box3 => [p.x - r, p.y - ry, 0, p.x + r, p.y + ry, h];
export const BU_BOX = {
  leise: um(ding.leise, 14, 52, 4),
  noten: um(ding.noten, 10, 34, 6),
  leiter: um(ding.leiter, 10, 28, 11),
  kurbeln: um(ding.kurbeln, 11, 40, 6),
  turm: um(ding.turm, 11, 46, 9),
  eimer: um(ding.eimer, 6, 12),
  staender: [ding.staender.x - 8, ding.staender.y - 6, 0, ding.staender.x + 11, ding.staender.y + 6, 52] as Box3,
} satisfies Record<string, Box3>;
type Teil = keyof typeof BU_BOX;
const BAU: Record<Teil, (s: Surface, x: number, y: number) => void> = {
  leise: (s, x, y) => {
    s.box(x - 5, y - 3, 0, x + 5, y + 3, 1.6, (f) => (steel(f, 0.4, 4630), true));
    s.box(x - 1, y - 1, 1.6, x + 1, y + 1, 32, (f) => (planks(f, 4631, 30, 0.6), true));
    s.box(x - 15, y - 1, 32, x + 15, y + 1, 52, (f) => {
      if (f.tag !== FACE.LEFT) return male(f, C.BR3);
      schildFlaeche(f, f.u, f.v, 30, 20, { zeilen: ['BITTE', 'LEISE'], farbe: C.OCHRE, tinte: C.VOID, rand: C.VOID }, 0.62);
      for (const [u, n] of [[9, 4], [16, 6], [22, 3]] as const) if (Math.abs(f.u - u) < 0.6 && f.v < 6 && f.v > 6 - n) f.emi = C.VOID;
      return true;
    });
  },
  noten: (s, x, y) => {
    for (const d of [-1, 1]) for (let k = 0; k < 7; k++) s.box(x + d * k * 0.8 - 0.5, y - 0.5, 7 - k, x + d * k * 0.8 + 0.5, y + 0.5, 8 - k, (f) => (steel(f, 0.7, 4632), true));
    s.box(x - 0.6, y - 0.6, 7, x + 0.6, y + 0.6, 22, (f) => (steel(f, 0.8, 4633), true));
    s.box(x - 8, y - 1, 21, x + 8, y + 1, 34, (f) => (f.tag === FACE.LEFT && f.u > 1 && f.u < 15 && f.v > 1 ? leuchte(f, f.v > 10 ? C.WHITE : Math.floor(f.v) % 3 === 0 && f.u > 3 && f.u < (f.v < 4 ? 9 : 13) ? (f.v < 4 ? C.RED : C.S6) : C.WHITE) : (darkPaint(f, 0.4, 4634), true)));
    // The microphone, on its own stand.
    s.cylV(x - 13, y + 5, 3, 0, 1.4, (f) => (steel(f, 0.4, 4635), true));
    s.box(x - 13.5, y + 4.5, 1, x - 12.5, y + 5.5, 25, (f) => (steel(f, 0.8, 4636), true));
    s.cylV(x - 13, y + 5, 2.2, 25, 30, (f) => leuchte(f, f.v < 1 ? C.RED : (Math.floor(f.u) + Math.floor(f.v)) % 2 ? C.S9 : C.S5));
  },
  leiter: (s, x, y) => trittleiter(s, x, y - 4, 26),
  kurbeln: (s, x, y) => {
    s.box(x - 11, y - 4, 0, x + 11, y + 4, 34, (f) => {
      planks(f, 4637, 40, 0.5);
      bevel(f, 0.2);
      if (f.tag === FACE.LEFT) for (let k = 0; k < 4; k++) {
        const cx = 6 + (k % 2) * 10;
        const cz = 25 - Math.floor(k / 2) * 14;
        const d = Math.hypot(f.u - cx, f.v - cz);
        if (d < 3.4) male(f, d > 2.6 ? C.S5 : C.S8, 1.2);
      }
      return true;
    });
    // The four yellow handles, which used to belong to a door.
    for (let k = 0; k < 4; k++) {
      const cx = x - 11 + 6 + (k % 2) * 10;
      const cz = 25 - Math.floor(k / 2) * 14;
      const a = [0.4, 2.2, -0.8, 1.2][k];
      for (let i = 0; i < 6; i++) s.box(cx + Math.cos(a) * i - 0.7, y + 4, cz + Math.sin(a) * i - 0.7, cx + Math.cos(a) * i + 0.7, y + 5.4, cz + Math.sin(a) * i + 0.7, (f) => leuchte(f, f.tag === FACE.TOP ? C.PEACH : C.AMBER));
    }
  },
  turm: (s, x, y) => {
    s.box(x - 10, y - 8, 0, x + 10, y + 8, 18, (f) => {
      steel(f, 0.6, 4638);
      if (f.tag === FACE.LEFT) {
        if (f.v % 9 < 1) f.alb = 0.14;
        else if (Math.abs(f.u - 10) < 5 && f.v % 9 > 3 && f.v % 9 < 7) male(f, Math.abs(f.u - 10) < 4 && f.v % 9 > 4 && f.v % 9 < 6 ? C.WHITE : C.S4);
      }
      bevel(f, 0.2);
      return true;
    });
    s.box(x - 8, y - 6, 18, x + 8, y + 6, 32, (f) => {
      steel(f, 0.52, 4639);
      if (f.tag === FACE.LEFT && f.u > 1.4 && f.u < 11.4 && f.v > 2 && f.v < 12.4) return leuchte(f, f.u + f.v > 9 && f.u + f.v < 12 ? C.S5 : C.S1);
      if (f.tag === FACE.LEFT && Math.hypot(f.u - 13.6, f.v - 10) < 1) return leuchte(f, C.RED);
      bevel(f, 0.25);
      return true;
    });
    karton(s, [x - 10, y - 7, 32, x + 10, y + 7, 42], 45);
  },
  eimer: (s, x, y) => eimer(s, x, y),
  staender: (s) => kleiderstaender(s, ding.staender.x, ding.staender.y),
};
export function buildBu(t: Teil): Surface {
  const s = surfaceFor([BU_BOX[t]], t === 'noten' ? 12 : 4);
  const b = BU_BOX[t];
  BAU[t](s, (b[0] + b[3]) / 2, (b[1] + b[4]) / 2);
  return s;
}

/** The mirror stands against the page. Somebody will only see a coat stand in it. */
export const SPIEGEL_BOX: Box3 = [BU.spiegel.x0 - 3, 0, 0, BU.spiegel.x1 + 3, 5, BU.spiegel.z1 + 6];
export function buildSpiegel(): Surface {
  const s = surfaceFor([SPIEGEL_BOX]);
  const { x0, x1, z0, z1 } = BU.spiegel;
  for (const x of [x0 + 2, x1 - 5]) s.box(x, 1, 0, x + 3, 4, z0, latte);
  s.box(x0 - 3, 1, z0 - 3, x1 + 3, 4, z1 + 3, (f) => {
    const r = f.u < 3 || f.v < 3 || f.u > f.w - 3 || f.v > f.h - 3;
    if (f.tag !== FACE.LEFT) return male(f, C.OCHRE);
    if (r) return male(f, (f.u < 1 || f.v > f.h - 1) ? C.AMBER : C.OCHRE);
    const u = f.u - 3;
    const v = f.v - 3;
    // The boards of the floor, the dark of the wings, two streaks of light.
    const w = u + v * 0.6;
    if (w % 40 > 30 && w % 40 < 34) return leuchte(f, C.S8);
    if (w % 40 > 35.4 && w % 40 < 36.6) return leuchte(f, C.S7);
    return leuchte(f, v < 12 ? (Math.floor(u / 6 + v * 0.1) % 2 ? C.BR2 : C.BR3) : quantize(0.62 - v * 0.01, [C.S2, C.S3, C.S4, C.S5], Math.floor(f.u), Math.floor(f.v)));
  });
  return s;
}
export const LAMPE_BOX: Box3 = [BU.lampe.x - 9, BU.lampe.y - 9, 0, BU.lampe.x + 9, BU.lampe.y + 9, 34];
export function buildLampe(an: boolean): Surface {
  const s = surfaceFor([LAMPE_BOX]);
  const { x, y } = BU.lampe;
  s.box(x - 8, y - 6, 0, x + 8, y + 7, 16, (f) => (planks(f, 4640, 8, 0.52), bevel(f, 0.25), true));
  s.box(x - 5, y - 6, 16, x + 5, y + 5, 27, (f) => {
    steel(f, 0.5, 4641);
    if (f.tag === FACE.LEFT && f.v > 3 && f.v < 8 && Math.floor(f.u) % 2) f.alb = 0.1;
    bevel(f, 0.2);
    return true;
  });
  s.cylV(x, y - 7, 3.4, 18, 25, (f) => leuchte(f, an ? C.WHITE : C.S6));
  if (an) s.box(x - 4, y - 5, 27, x + 4, y + 4, 28, (f) => leuchte(f, C.AMBER));
  return s;
}
/** Boards and index cards, waiting to become a wall. */
export const BRETTER_BOX: Box3 = [BU.bretter[0], BU.bretter[1], 0, BU.bretter[3], BU.bretter[4], 22];
export function buildBretter(): Surface {
  const s = surfaceFor([BRETTER_BOX]);
  const [x0, y0] = BU.bretter;
  'STRAHLUMLEITUNGKAMMER04'.split('').forEach((c, i) => {
    const q = i % 12;
    const r = Math.floor(i / 12);
    const x = x0 + 1 + q * 3.4;
    s.box(x, y0 + 2 + r * 9, 0, x + 1.4, y0 + 10 + r * 9, 12 + hash2(i, 1, 4642) * 4, (f) => (f.tag === FACE.RIGHT ? male(f, f.v > 9 ? C.S3 : C.G1) : male(f, f.tag === FACE.TOP ? C.PEACH : C.BR4)));
    if (i % 9 === 4) s.box(x0 + 4 + q * 2, y0 + 12, 0, x0 + 15 + q * 2, y0 + 20, 1.4, (f) => (f.tag === FACE.TOP ? leuchte(f, glyphFlach(c, f.u - 2, f.v - 1) ? C.VOID : C.PEACH) : male(f, C.BR3)));
  });
  return s;
}
const glyphFlach = (c: string, u: number, v: number): boolean => {
  const x = Math.floor(u / 2);
  const y = Math.floor(v / 1.3);
  return x >= 0 && x < 3 && y >= 0 && y < 5 && glyphBits(c)[y * 3 + x] === 1;
};
/** The shelf with things that are about to become a picture. */
export const DINGE_BOX: Box3 = [214, 176, 0, 262, 198, 26];
export function buildDinge(): Surface {
  const s = surfaceFor([DINGE_BOX]);
  s.box(214, 178, 0, 262, 198, 12, (f) => (planks(f, 4650, 12, 0.5), bevel(f, 0.24), true));
  // Four spare mirrors, each wrapped in newspaper; two of them have a red dot: SERVICE.
  ([[218, 181], [229, 181], [218, 190], [229, 190]] as const).forEach(([x, y], i) => {
    s.box(x, y, 12, x + 8, y + 6, 13.4, (f) => male(f, f.tag === FACE.TOP ? ((Math.floor(f.x * 2) + Math.floor(f.y)) % 3 ? C.S10 : C.S8) : C.S7));
    if (i % 3 === 0) s.box(x + 5, y + 1, 13.4, x + 7, y + 3, 13.8, (f) => leuchte(f, C.RED));
  });
  // A paper bag of red sweets. One is missing: its wrapper is the beam.
  s.box(243, 183, 12, 256, 194, 14.5, (f) => male(f, f.tag === FACE.TOP ? C.BR3 : C.BR2));
  ([[246, 185], [250, 187], [247, 190], [252, 191], [251, 184]] as const).forEach(([x, y]) => s.box(x, y, 14.5, x + 2, y + 2, 15.5, (f) => leuchte(f, f.tag === FACE.TOP ? C.SALMON : C.RED)));
  return s;
}
/** Chalk: here stood whoever took that picture. */
export const BKREUZ_BOX: Box3 = [BU.ort.x - 8, BU.ort.y - 8, 0, BU.ort.x + 8, BU.ort.y + 8, 1];

export const BUK = {
  bg: 'bu.bg', tuch: (b: boolean | null) => `bu.tuch${b === null ? '' : b ? 1 : 0}`, titel: (r: boolean) => `bu.titel${r ? 1 : 0}`, mini: 'bu.mini', teil: (t: Teil) => `bu.${t}`, spiegel: 'bu.spiegel', lampe: (an: boolean) => `bu.lampe${an ? 1 : 0}`, bretter: 'bu.bretter', dinge: 'bu.dinge', kreuz: 'bu.kreuz',
} as const;
export const BU_TEILE = Object.keys(BU_BOX) as Teil[];
const parts: [string, () => Surface, Box3][] = [
  ...BU_TEILE.map((t): [string, () => Surface, Box3] => [BUK.teil(t), () => buildBu(t), BU_BOX[t]]),
  [BUK.spiegel, buildSpiegel, SPIEGEL_BOX],
  [BUK.lampe(false), () => buildLampe(false), LAMPE_BOX],
  [BUK.bretter, buildBretter, BRETTER_BOX],
  [BUK.dinge, buildDinge, DINGE_BOX],
];
export const buehneJobs = (): BakeJob[] => [
  { key: BUK.bg, build: buildBuehneBg },
  ...parts.map(([key, build]) => ({ key, build })),
  { key: BUK.lampe(true), build: () => buildLampe(true) },
  { key: BUK.kreuz, build: () => buildKreuz(BKREUZ_BOX, C.WHITE) },
  { key: BUK.mini, build: buildMini },
  { key: BUK.titel(false), build: () => buildRuecktitel(false) },
  { key: BUK.titel(true), build: () => buildRuecktitel(true) },
  { key: BUK.tuch(null), build: () => buildTuch(null) },
  ...[false, true].map((an) => ({ key: BUK.tuch(an), build: () => buildTuch(an) })),
];
export const PREVIEW = {
  lighting: BU_LIGHTING,
  items: (light?: string) => [
    { key: BUK.bg, build: buildBuehneBg, bg: true },
    { key: BUK.titel(true), build: () => buildRuecktitel(true), bg: true },
    { key: BUK.tuch(null), build: () => buildTuch(light === 'premiere' ? true : null), bg: true },
    { key: BUK.mini, build: buildMini, bg: true },
    { key: BUK.kreuz, build: () => buildKreuz(BKREUZ_BOX, C.WHITE), bg: true },
    ...parts.map(([key, build, box]) => ({ key, build, box: box as number[] })),
  ],
};
