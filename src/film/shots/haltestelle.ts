/**
 * Camera 9 hangs at the bus stop because of the bicycles. Every evening it sees the last bus
 * arrive, open its door and leave again. One evening in June somebody got on, and ever since
 * then it has been counting who gets off.
 */

import { C, RAMP } from '../../art/palette';
import type { Draw, Now, Size } from '../film';
import { bayer, fbm, hash2, layer, Pix, quantize, type Ramp } from '../raster';
import { cone, fill, fir, hills, rain, splashes, tree, type G } from '../scenery';
import { FAC_H, FAC_W, facility, PANES } from './anlage';

const WARM: Ramp = [C.BR2, C.BR3, C.BR4, C.OCHRE, C.AMBER, C.PEACH];

// ---------------------------------------------------------------------------
// The player, for once as somebody else sees them
// ---------------------------------------------------------------------------

const PW = 48;
const PH = 58;
const FX = 24;
const FY = 55;

/** The coat with its belt, and the strap with the little lamp. */
function coat(p: Pix, x: number, top: number, bottom: number, w0: number, w1: number): void {
  for (let y = top; y < bottom; y++) {
    const w = Math.round(w0 + ((w1 - w0) * (y - top)) / (bottom - top));
    const x0 = x - Math.round(w / 2);
    const belt = y > top + 13 && y < top + 17;
    p.rect(x0, y, w, 1, belt ? C.S2 : C.BR3).rect(x0, y, 2, 1, belt ? C.S4 : C.BR4).rect(x0 + w - 3, y, 3, 1, belt ? C.S1 : C.BR2);
  }
  p.rect(x - Math.round(w1 / 2), bottom - 1, w1, 1, C.BR1);
}

/** The hood is always up, so nobody can tell who it is. That includes camera 9. */
function hood(p: Pix, x: number, y: number, side: boolean): void {
  p.ellipse(x, y, 8.4, 9, C.BR3).ellipse(x - 1.4, y - 1.4, 6.6, 7.2, C.BR4);
  p.rect(x - 4, y - 9, 6, 1, C.OCHRE);
  if (side) p.ellipse(x + 4.4, y + 1.4, 3.8, 5.8, C.VOID).rect(x + 4, y + 4, 3, 2, C.OCHRE).rect(x + 6, y + 3, 1, 1, C.BR4);
  else p.ellipse(x, y + 1.4, 5.4, 6.2, C.VOID).rect(x - 2, y + 5, 4, 2, C.OCHRE).rect(x - 3, y + 4, 2, 1, C.BR4);
}

/** Walking to the right: `step` 0 stands, 1 and 2 walk. The rucksack comes along everywhere. */
function vonDerSeite(p: Pix, step: 0 | 1 | 2): void {
  const legs = step === 0 ? [[-4, 0], [1, 0]] : step === 1 ? [[-7, 2], [4, 0]] : [[-3, 0], [0, 2]];
  for (const [dx, up] of legs) p.rect(FX + dx, FY - 13, 4, 12 - up, C.S3).rect(FX + dx, FY - 3 - up, 4, 2, C.S2).rect(FX + dx, FY - 1 - up, 6, 1, C.S1);
  p.rect(FX - 13, FY - 34, 8, 16, C.S5).rect(FX - 13, FY - 34, 8, 1, C.S7).rect(FX - 14, FY - 26, 3, 7, C.S4).rect(FX - 12, FY - 30, 6, 1, C.S7);
  coat(p, FX, FY - 35, FY - 10, 11, 15);
  p.line(FX - 3, FY - 35, FX - 5, FY - 22, C.S7).rect(FX + 3, FY - 31, 2, 2, C.PEACH);
  // The arm swings a little.
  const h = step === 1 ? 4 : step === 2 ? -3 : 1;
  for (let k = 0; k < 4; k++) p.line(FX - 1 + k, FY - 32, FX - 1 + k + h, FY - 18, k === 0 ? C.BR4 : C.BR2);
  p.rect(FX - 1 + h, FY - 18, 4, 3, C.S3);
  hood(p, FX, FY - 42, true);
}

/** From the front. `arm`: 0 down, 1 and 2 waving. */
function vonVorn(p: Pix, arm: 0 | 1 | 2): void {
  p.rect(FX - 5, FY - 13, 4, 11, C.S3).rect(FX + 1, FY - 13, 4, 11, C.S3).rect(FX - 6, FY - 3, 5, 3, C.S2).rect(FX + 1, FY - 3, 5, 3, C.S2);
  p.rect(FX - 11, FY - 34, 4, 12, C.S5).rect(FX + 7, FY - 34, 4, 12, C.S5);
  // Arms first, so that the coat lies over the shoulders.
  p.rect(FX - 11, FY - 33, 4, 15, C.BR4).rect(FX - 11, FY - 18, 4, 3, C.S3);
  if (arm === 0) p.rect(FX + 7, FY - 33, 4, 15, C.BR2).rect(FX + 7, FY - 18, 4, 3, C.S3);
  else {
    const dx = arm === 1 ? 3 : 8;
    for (let k = 0; k < 4; k++) p.line(FX + 6 + k, FY - 30, FX + 9 + k, FY - 37, C.BR3).line(FX + 9 + k, FY - 37, FX + 7 + k + dx, FY - 47, k === 0 ? C.BR4 : C.BR3);
    p.rect(FX + 7 + dx, FY - 52, 5, 5, C.S5).rect(FX + 7 + dx, FY - 54, 1, 2, C.S5).rect(FX + 9 + dx, FY - 54, 1, 2, C.S5).rect(FX + 11 + dx, FY - 53, 1, 1, C.S5);
  }
  coat(p, FX, FY - 35, FY - 10, 15, 18);
  p.rect(FX, FY - 18, 1, 8, C.BR1).line(FX - 6, FY - 34, FX + 5, FY - 22, C.S7).rect(FX - 5, FY - 31, 3, 2, C.PEACH);
  p.rect(FX - 6, FY - 15, 4, 1, C.BR1).rect(FX + 3, FY - 15, 4, 1, C.BR1);
  hood(p, FX, FY - 42, false);
}

const figur = () => ({
  geh: ([0, 1, 0, 2] as const).map((q) => layer(PW, PH, (p) => vonDerSeite(p, q))),
  wink: ([1, 2] as const).map((q) => layer(PW, PH, (p) => vonVorn(p, q))),
  vorn: layer(PW, PH, (p) => vonVorn(p, 0)),
});
/** Draws a picture of the player with the feet on (x, y). */
const put = (g: G, img: HTMLCanvasElement, x: number, y: number): void => g.drawImage(img, Math.round(x) - FX, Math.round(y) - FY);

// ---------------------------------------------------------------------------
// The bus from the front, with its door on the kerb side
// ---------------------------------------------------------------------------

const BUS_W = 108;
const BUS_H = 94;
/** Middle of the door and height of its step, in the bus layer. */
const DOOR_X = 13;
const STEP_Y = 77;

function busFront(p: Pix, o: { open: boolean; look: 'strasse' | 'tuer' | 'froh' }): void {
  const X = 25;
  // The side, foreshortened.
  p.each(2, 13, X - 2, 73, (x, y) => quantize(0.3 + (x - 2) * 0.006 - (y - 13) * 0.002, RAMP.steel, x, y));
  p.rect(2, 13, X - 2, 1, C.S7);
  if (o.open) {
    p.each(3, 24, 20, STEP_Y - 24, (x, y) => quantize(0.98 - (y - 24) * 0.009 - Math.abs(x - 15) * 0.012, WARM, x, y));
    p.rect(3, STEP_Y, 20, 9, C.S4).rect(3, STEP_Y, 20, 1, C.AMBER).rect(3, STEP_Y + 4, 20, 1, C.S2);
    p.rect(21, 28, 1, STEP_Y - 28, C.BR3);
    p.rect(0, 23, 3, 61, C.S5).rect(0, 23, 1, 61, C.S7).rect(1, 28, 1, 30, C.S9);
  } else {
    p.rect(3, 24, 20, 60, C.S3).rect(12, 24, 1, 60, C.S1).rect(3, 24, 20, 1, C.S6);
    p.each(5, 28, 6, 40, (x, y) => quantize(0.8 - (y - 28) * 0.01, WARM, x, y)).each(15, 28, 6, 40, (x, y) => quantize(0.8 - (y - 28) * 0.01, WARM, x, y));
  }
  // The front.
  p.each(X, 3, 78, 82, (x, y) => {
    const u = Math.min(x - X, X + 77 - x);
    if (y < 9 && u < (9 - y) * 0.9) return undefined;
    return quantize(0.6 - (y - 3) * 0.0036 + (y < 5 ? 0.22 : 0) - (u < 1 ? 0.2 : 0) + (fbm(x * 0.06, y * 0.2, 3, 2) - 0.5) * 0.06, RAMP.steel, x, y);
  });
  p.rect(X + 14, 8, 50, 10, C.S1).text('7 ANLAGE', X + 23, 11, C.AMBER);
  p.rect(X + 4, 21, 70, 31, C.S1);
  p.each(X + 6, 23, 66, 27, (x, y) => quantize(0.86 - (y - 23) * 0.022 - Math.abs(x - X - 39) * 0.004, WARM, x, y));
  p.rect(X + 38, 23, 2, 27, C.S2);
  // The driver, who waits a moment every evening, just in case.
  const hx = X + 51;
  p.rect(hx - 5, 42, 19, 8, C.S4).rect(hx - 5, 42, 19, 1, C.S6);
  p.rect(hx, 32, 9, 10, C.OCHRE).rect(hx - 1, 29, 11, 4, C.S2).rect(hx - 2, 32, 7, 1, C.S1);
  const e = o.look === 'strasse' ? 2 : 0;
  p.rect(hx + 1 + e, 35, 1, 2, C.S1).rect(hx + 5 + e, 35, 1, 2, C.S1);
  if (o.look === 'froh') p.rect(hx + 2, 39, 4, 1, C.BR2).rect(hx + 1, 38, 1, 1, C.BR2).rect(hx + 6, 38, 1, 1, C.BR2);
  else p.rect(hx + 3, 39, 4, 1, C.BR2);
  p.ellipse(hx + 4, 50, 9, 3.4, C.S1).ellipse(hx + 4, 51, 7, 2.4, C.BR3);
  p.rect(X + 6, 50, 66, 2, C.S1).line(X + 12, 50, X + 30, 40, C.S1).line(X + 44, 50, X + 62, 42, C.S1);
  // Stripe, lamps, plate, bumper, wheels, mirrors.
  p.rect(X, 57, 78, 6, C.RED_D).rect(X, 57, 78, 1, C.RED);
  for (const lx of [X + 11, X + 66]) p.ellipse(lx, 69, 5.4, 4.6, C.S3).ellipse(lx, 69, 4.2, 3.6, C.PEACH).ellipse(lx - 0.6, 68.4, 2.6, 2, C.WHITE);
  p.rect(X + 29, 66, 21, 8, C.S10).text('KA 7', X + 32, 68, C.S1);
  p.rect(X - 1, 76, 80, 6, C.S3).rect(X - 1, 76, 80, 1, C.S5);
  p.rect(X + 5, 82, 13, 10, C.S1).rect(X + 60, 82, 13, 10, C.S1).rect(2, 84, 10, 6, C.S1);
  p.rect(X - 6, 22, 4, 11, C.S2).rect(X - 6, 22, 4, 1, C.S6).rect(X + 79, 22, 4, 11, C.S2).rect(X + 79, 22, 4, 1, C.S6).rect(X - 3, 24, 4, 1, C.S2).rect(X + 77, 24, 3, 1, C.S2);
}

// ---------------------------------------------------------------------------
// The stop, from June to November
// ---------------------------------------------------------------------------

type Monat = 'juni' | 'juli' | 'august' | 'september' | 'oktober' | 'november';

interface Abend {
  sky: Ramp;
  /** How much daylight is left when the last bus comes: 0 is none. */
  day: number;
  /** Share of the windows that are still lit. In June somebody had just switched everything on. */
  licht: number;
  /** What hangs on the tree: colours, how much of it, how far around. */
  crown?: [number[], number, number];
}

const NACHT: Ramp = [C.S1, C.S2, C.S3, C.S4, C.BR2, C.BR3, C.BR4];
const ABEND: Record<Monat, Abend> = {
  juni: { sky: [C.S3, C.S5, C.S6, C.S7, C.SALMON, C.PEACH, C.AMBER], day: 0.9, licht: 0.86, crown: [[C.G1, C.G2, C.G1, C.G0], 130, 29] },
  juli: { sky: [C.S3, C.S4, C.S5, C.S6, C.SALMON, C.SALMON, C.PEACH], day: 0.7, licht: 0.4, crown: [[C.G1, C.G2, C.G1, C.G0], 130, 29] },
  august: { sky: [C.S2, C.S3, C.S4, C.S5, C.S6, C.SALMON, C.PEACH], day: 0.4, licht: 0.16, crown: [[C.G0, C.G1, C.BR4, C.G0], 125, 28] },
  september: { sky: NACHT, day: 0, licht: 0.05, crown: [[C.OCHRE, C.BR4, C.G1, C.BR3], 105, 28] },
  oktober: { sky: NACHT, day: 0, licht: 0, crown: [[C.BR3, C.BR4, C.OCHRE, C.RED_D], 46, 26] },
  november: { sky: [C.S1, C.S1, C.S2, C.S3, C.S3, C.S4, C.S5], day: 0, licht: 0 },
};

interface Stage {
  /** Middle of the stop in the picture, and the line where the road begins. */
  m: number;
  road: number;
  back: HTMLCanvasElement;
}

/** `wide`: how much more there is on either side, for a camera that moves. */
function stage(s: Size, monat: Monat, wide = 0): Stage {
  const { H } = s;
  const W = s.W + wide * 2;
  const { sky, day, licht, crown } = ABEND[monat];
  const road = s.portrait ? Math.round(H * 0.78) : s.safe - 22;
  const m = Math.round(s.W * (s.portrait ? 0.46 : 0.5)) + wide;
  const back = layer(W, H, (p) => {
    const hz = road - 30;
    p.each(0, 0, W, hz + 8, (x, y) => {
      const v = y / hz;
      const cloud = Math.max(0, fbm(x * 0.012, y * 0.05, 131, 4) - 0.47);
      const glow = day ? Math.max(0, 1 - Math.hypot((x - W * 0.24) / (W * 0.7), (y - hz) / (hz * 0.8))) * day : 0;
      if (monat !== 'november' && v < 0.5 - day * 0.3 && cloud < 0.02 && hash2(x, y, 132) < 0.0022 - day * 0.001) return C.S9;
      return quantize(0.05 + v * v * 0.48 + glow * 0.36 + cloud * (0.3 + glow), sky, x, y);
    });
    hills(p, hz + 2, 34, 0.011, 133, 0.24 + day * 0.14, { rim: 0.1, ramp: RAMP.steelDark });
    // The facility on its hill, a little darker every month.
    const hx = Math.round(m + (s.portrait ? 6 : 26));
    // Low enough for the top of the tower to stay in the picture on a flat screen.
    const foot = s.portrait ? hz - 38 : Math.max(hz - 46, Math.min(hz + 4, 100));
    for (let x = 0; x < W; x++) {
      const y0 = Math.round(hz + 4 - (hz + 4 - foot) * Math.min(1, 1.18 * Math.exp(-(((x - hx) / 205) ** 2))));
      for (let y = y0; y < hz + 8; y++) p.set(x, y, quantize(0.2 + day * 0.16 + (y === y0 ? 0.12 : 0) + (fbm(x * 0.05, y * 0.05, 134, 2) - 0.5) * 0.08, RAMP.steelDark, x, y));
    }
    const house = new Pix(FAC_W, FAC_H);
    facility(house, 0.24 + day * 0.14);
    for (const w of PANES) {
      if (w.k >= licht && !(w.w > 20 && licht > 0.8)) continue;
      house.rect(w.x, w.y, w.w, w.h, w.c);
      for (let i = 11; w.w > 20 && i < w.w; i += 11) house.rect(w.x + i, w.y, 1, w.h, C.S4);
    }
    p.each(hx - 125, foot - 112, FAC_W, 114, (x, y) => house.get(x - hx + 125, y - foot + 112));
    p.rect(hx - 125 + 173, foot - 112 + 3, 3, 2, C.RED);
    const top = hills(p, road - 12, 12, 0.02, 135, 0.15 + day * 0.12, { rim: 0.08, ramp: RAMP.steelDark });
    for (let i = 0; i < Math.round(W / 11); i++) {
      const x = hash2(i, 1, 136) * W;
      fir(p, x, top(x) + 3, 14 + hash2(i, 2, 136) * 20, day > 0.5 ? C.S3 : hash2(i, 3, 136) > 0.5 ? C.S1 : C.S2, i);
    }
    // One tree that has more to do with the seasons than the firs.
    const tx = Math.round(m - (s.portrait ? 88 : 132));
    tree(p, tx, road - 2, 74, day ? C.BR2 : C.S1, 5);
    if (crown)
      for (let i = 0; i < crown[1]; i++) {
        const a = hash2(i, 4, 137) * Math.PI * 2;
        const q = Math.sqrt(hash2(i, 5, 137)) * crown[2];
        p.ellipse(tx + Math.cos(a) * q, road - 50 + Math.sin(a) * q * 0.62, 2.4, 1.8, crown[0][i % crown[0].length]);
      }
    // Pavement and road.
    p.each(0, road - 2, W, H - road + 2, (x, y) => {
      const d = y - road + 2;
      if (d < 9) return d === 0 ? C.S7 : (x + d * 2) % 24 === 0 ? C.S3 : quantize(0.42 + day * 0.16 - d * 0.012, RAMP.steel, x, y);
      if (d < 12) return d === 9 ? C.S6 : C.S2;
      return quantize(0.22 + day * 0.12 + (fbm(x * 0.03, y * 0.25, 139, 3) - 0.5) * 0.16 - d * 0.0008, RAMP.steelDark, x, y);
    });
    // Shelter with a bench and a tube that comes on when it gets dark.
    const sx = m - 96;
    p.rect(sx, road - 66, 66, 4, C.S7).rect(sx, road - 66, 66, 1, C.S9).rect(sx + 2, road - 62, 3, 62, C.S5).rect(sx + 61, road - 62, 3, 62, C.S5);
    p.each(sx + 5, road - 60, 56, 42, (x, y) => ((x + y * 2) % 7 === 0 ? (day > 0.5 ? C.S8 : C.S6) : (x + y) % 2 ? (day > 0.5 ? C.S6 : C.S3) : undefined));
    if (day < 0.5) {
      p.rect(sx + 20, road - 61, 28, 2, C.WHITE);
      cone(p, sx + 34, road - 59, 54, 30, [C.S3, C.S5, C.S7, C.S9, C.S10], 0.5);
    }
    p.rect(sx + 8, road - 15, 50, 3, C.BR4).rect(sx + 8, road - 15, 50, 1, C.OCHRE).rect(sx + 13, road - 12, 2, 11, C.S5).rect(sx + 51, road - 12, 2, 11, C.S5);
    // Stop sign.
    p.rect(m - 24, road - 58, 2, 58, C.S6).ellipse(m - 23, road - 64, 9, 9, C.G2).ellipse(m - 23, road - 64, 7.6, 7.6, C.AMBER).text('H', m - 26, road - 69, C.G2, 2);
    // The bicycles, which are the reason for camera 9.
    rad(p, m - 168, road - 3, C.RED);
    rad(p, m - 131, road - 3, C.G2);
  });
  return { m, road, back };
}

function rad(p: Pix, x: number, y: number, c: number): void {
  const ring = (cx: number) => {
    for (let a = 0; a < 40; a++) p.set(cx + Math.cos((a / 20) * Math.PI) * 6, y - 6 + Math.sin((a / 20) * Math.PI) * 6, C.S8);
  };
  ring(x);
  ring(x + 19);
  p.line(x, y - 6, x + 6, y - 14, c).line(x + 6, y - 14, x + 15, y - 14, c).line(x + 6, y - 14, x + 10, y - 6, c).line(x + 10, y - 6, x + 15, y - 14, c).line(x + 15, y - 17, x + 19, y - 6, c).line(x, y - 6, x + 10, y - 6, c);
  p.rect(x + 4, y - 16, 5, 1, C.S2).rect(x + 13, y - 18, 4, 1, C.S9);
}

/** Leaves from the only tree that has any. */
function leaves(g: G, W: number, y1: number, t: number): void {
  for (let i = 0; i < Math.round(W * 0.1); i++) {
    const v = 13 * (0.7 + hash2(i, 1, 141) * 0.7);
    const y = (hash2(i, 2, 141) * y1 + t * v) % y1;
    const x = (((hash2(i, 3, 141) * W + Math.sin(t * 1.1 + i) * 7 - y * 0.35) % W) + W) % W;
    fill(g, [C.OCHRE, C.BR4, C.RED_D][i % 3], x, y, 2, 1);
  }
}

/** Camera 9's own lettering, kept away from the button that skips the film. */
function overlay(s: Size, date: string, ein = false): (g: G, n: Now, zahl?: number) => void {
  const base = (zahl: number | null) =>
    layer(150, 34, (p) => {
      // On a dark plate, or nobody can read it in front of a lit shelter.
      p.rect(3, 2, 48, 9, C.VOID).rect(3, 11, date.length * 4 + 5, 8, C.VOID);
      if (zahl !== null) p.rect(3, 19, 65, 8, C.VOID);
      p.rect(0, 0, 14, 1, C.S9).rect(0, 0, 1, 9, C.S9);
      p.text('KAMERA 9', 6, 5, C.S10).text(date, 6, 13, C.S9);
      if (zahl !== null) p.text(`${ein ? 'EINGESTIEGEN' : 'AUSGESTIEGEN'}: ${zahl}`, 6, 21, zahl ? C.MINT : C.S9);
    });
  const cvs = [base(null), base(0), base(1)];
  const y0 = s.portrait ? 7 : 23;
  return (g, n, zahl) => {
    g.drawImage(cvs[zahl === undefined ? 0 : zahl + 1], 9, y0);
    if (n.still || Math.floor(n.t * 1.2) % 2 === 0) fill(g, C.RED, 49, y0 + 5, 4, 4);
    for (const [x, y, w, h] of [[s.W - 22, s.H - 9, 13, 1], [s.W - 10, s.H - 17, 1, 9]]) fill(g, C.S9, x, y, w, h);
  };
}

/** Camera 9 has a zoom: everything `draw` paints, twice as big, with `cx` in the middle. */
function zoom(g: G, s: Size, st: Stage, cx: number, draw: () => void): void {
  g.save();
  g.imageSmoothingEnabled = false;
  g.translate(Math.round(s.W / 2) - Math.round(cx) * 2, s.safe - (s.portrait ? 40 : 24) - spots(st).ground * 2);
  g.scale(2, 2);
  draw();
  g.restore();
}

/** Warm light that falls out of the open door onto the pavement. */
function spill(g: G, x: number, y: number): void {
  for (let j = 0; j < 9; j++) for (let i = 0; i < 26 + j * 2; i++) if (bayer(i, j) < 0.5 - j * 0.04) fill(g, j < 4 ? C.AMBER : C.OCHRE, x - 14 - j * 2 + i, y + j, 1, 1);
}

const buses = () => ({
  auf: layer(BUS_W, BUS_H, (p) => busFront(p, { open: true, look: 'strasse' })),
  wartet: layer(BUS_W, BUS_H, (p) => busFront(p, { open: true, look: 'tuer' })),
  froh: layer(BUS_W, BUS_H, (p) => busFront(p, { open: true, look: 'froh' })),
  zu: layer(BUS_W, BUS_H, (p) => busFront(p, { open: false, look: 'strasse' })),
});

/** Where things stand around the door. */
const spots = (st: Stage) => {
  const bx = st.m + 10;
  const by = st.road + 7 - 86;
  return { bx, by, door: bx + DOOR_X, step: by + STEP_Y, kerb: bx - 20, ground: st.road + 5 };
};

/** How far the bus still has to go when it arrives, and how far it has got when it leaves. */
const arrive = (s: Size, st: Stage, k: number) => Math.round((1 - k) * (s.W - spots(st).bx + 20));
const leave = (s: Size, st: Stage, sec: number, still: boolean) => (still ? s.W : Math.min(s.W - spots(st).bx + 20, Math.round(Math.max(0, sec) ** 2 * 34)));

// ---------------------------------------------------------------------------
// The shots
// ---------------------------------------------------------------------------

/** 27 June: somebody gets on, tired and rather pleased, after waving into the wrong camera. */
export function letzterBus(s: Size): Draw {
  const st = stage(s, 'juni');
  const at = spots(st);
  const b = buses();
  const du = figur();
  const cam = overlay(s, '27.06. 21:12', true);
  const from = s.portrait ? -24 : at.kerb - 190;
  return (g, n) => {
    g.drawImage(st.back, 0, 0);
    const come = n.beat ? 1 : n.ease(0, 2.4, 0.5);
    const go = n.beat < 3 ? 0 : leave(s, st, n.bt - 1.6, n.still);
    const shut = come < 1 || (n.beat >= 3 && (n.still || n.bt > 1));
    if (go < s.W) g.drawImage(shut ? b.zu : n.beat >= 2 ? b.froh : b.wartet, at.bx + arrive(s, st, come) + go, at.by);
    if (!shut) spill(g, at.door, at.ground - 1);
    // Along the pavement, a wave, and in.
    const k = n.ease(1, 3.4, 0.2);
    if (n.beat === 1 || (n.beat === 0 && !n.still)) {
      if (n.beat === 1) put(g, k < 1 ? du.geh[Math.floor(n.t * 7) % 4] : du.vorn, from + (at.kerb - from) * k, at.ground);
    } else if (n.beat === 2) put(g, n.still || n.bt > 4.4 ? du.wink[1] : du.wink[Math.floor(n.bt * 4) % 2], at.kerb, at.ground);
    else if (n.beat === 3 && !shut) put(g, du.geh[Math.floor(n.t * 7) % 4], at.kerb + (at.door - at.kerb) * Math.min(1, n.bt / 0.7), at.ground + (at.step - at.ground) * Math.min(1, n.bt / 0.7));
    cam(g, n, n.beat < 3 ? undefined : 1);
  };
}

/** The evenings after that. The driver waits a moment every time. */
export function jedenAbend(s: Size): Draw {
  const st = stage(s, 'juli');
  const at = spots(st);
  const b = buses();
  const tage = ['28.06. 21:12', '29.06. 21:12', '30.06. 21:12', '01.07. 21:12', '02.07. 21:12'].map((d) => overlay(s, d));
  return (g, n) => {
    g.drawImage(st.back, 0, 0);
    const come = n.beat ? 1 : n.ease(0, 2.4, 0.5);
    const shut = come < 1 || (n.beat === 2 && (n.still || n.bt > 1.4));
    // In the last beat one evening follows the other: open, shut, open, shut.
    const day = n.beat < 3 ? 0 : n.still ? 4 : Math.min(4, 1 + Math.floor(n.bt / 1.3));
    const zu = n.beat < 3 ? shut : !n.still && n.bt % 1.3 > 1;
    const go = n.beat === 2 ? leave(s, st, n.bt - 2, false) : 0;
    g.drawImage(zu ? b.zu : b.wartet, at.bx + arrive(s, st, come) + (n.still ? 0 : go), at.by);
    if (!zu && come >= 1) spill(g, at.door, at.ground - 1);
    tage[day](g, n, n.beat < 2 ? undefined : 0);
  };
}

/** July to October. The bicycles are on the left. The door is on the right. */
export function wochen(s: Size): Draw {
  const wide = 110;
  const monate: Monat[] = ['juli', 'august', 'september', 'oktober'];
  const stages = monate.map((q) => stage(s, q, wide));
  const b = buses();
  const cams = ['19.07. 21:12', '16.08. 21:12', '13.09. 21:12', '18.10. 21:12'].map((d) => overlay(s, d));
  // Where the camera looks, measured from the stop sign.
  const mitte = s.portrait ? [-92, -58, -16, 14] : [-86, -38, -50, 14];
  return (g, n) => {
    const i = Math.min(n.beat, 3);
    const st = stages[i];
    const at = spots(st);
    const draw = () => {
      g.drawImage(st.back, 0, 0);
      g.drawImage(b.wartet, at.bx, at.by);
      spill(g, at.door, at.ground - 1);
      if (!n.still && i >= 2) leaves(g, s.W + wide * 2, st.road, n.t + 9);
    };
    // It creeps to its new place while the caption is still blaming the wind.
    const cx = st.m + mitte[i] + (i === 0 ? 0 : (mitte[i - 1] - mitte[i]) * 0.3 * (1 - n.ease(i, 2.2, 0.6)));
    if (i === 3 || (i === 2 && !s.portrait)) zoom(g, s, st, cx, draw);
    else {
      g.save();
      g.translate(Math.round(s.W / 2 - cx), 0);
      draw();
      g.restore();
    }
    cams[i](g, n, 0);
  };
}

/** Tonight. */
export function heute(s: Size): Draw {
  const st = stage(s, 'november');
  const at = spots(st);
  const b = buses();
  const du = figur();
  const cam = overlay(s, '25.11. 21:12');
  const meldung = layer(76, 9, (p) => p.rect(0, 0, 76, 9, C.G0).rect(0, 0, 1, 9, C.MINT).text('AUSGESTIEGEN: 1', 5, 2, C.MINT));
  return (g, n) => {
    const come = n.beat ? 1 : n.ease(0, 2.4, 0.5);
    const draw = () => {
      g.drawImage(st.back, 0, 0);
      g.drawImage(come < 1 ? b.zu : n.beat >= 2 ? b.froh : b.wartet, at.bx + arrive(s, st, come), at.by);
      if (come >= 1) spill(g, at.door, at.ground - 1);
      if (n.beat >= 2) {
        // A pause in the doorway, and then down onto the pavement.
        const k = n.beat > 2 || n.still ? 1 : Math.max(0, Math.min(1, (n.bt - 1.5) / 0.6));
        put(g, du.vorn, at.door + (at.kerb + 2 - at.door) * k, at.step + (at.ground - at.step) * k);
      }
      if (!n.still) {
        splashes(g, 0, s.W, st.road + 2, s.H, n.t, Math.round(s.W / 9));
        rain(g, s.W, 0, st.road + 20, n.t, Math.round(s.W / 5));
      }
    };
    if (n.beat < 3) draw();
    else zoom(g, s, st, at.door - 8, draw);
    cam(g, n, n.beat < 1 ? undefined : n.beat < 3 ? 0 : 1);
    if (n.beat >= 4) {
      // Fourteen times in one minute, one on top of the other.
      const many = n.still ? 14 : Math.min(14, Math.floor(n.bt / 0.24) + 1);
      for (let i = 0; i < many; i++) g.drawImage(meldung, 12 + i * (s.portrait ? 1 : 3), (s.portrait ? 42 : 57) + i * 10);
    }
  };
}
