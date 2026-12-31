/**
 * Camera 9 hangs at the bus stop because of the bicycles. Every evening it sees the last bus
 * arrive, open its door and leave again. One evening in June somebody got on, and ever since
 * then it has been counting who gets off.
 *
 * It looks across the pavement to the road, so the bus passes behind everything that stands at
 * the stop: it comes from the left, shows the side with the doors, and leaves to the right.
 */

import { C, RAMP } from '../../art/palette';
import type { Draw, Now, Size } from '../film';
import { bayer, fbm, hash2, layer, Pix, quantize, type Ramp } from '../raster';
import { beam, cone, fill, fir, hills, rain, splashes, tree, type G } from '../scenery';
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

/** From behind, climbing: `step` 0 stands, 1 lifts a foot. */
function vonHinten(p: Pix, step: 0 | 1): void {
  p.rect(FX - 5, FY - 13, 4, 11, C.S3).rect(FX - 6, FY - 3, 5, 3, C.S2);
  p.rect(FX + 1, FY - 13 - step * 3, 4, 11, C.S3).rect(FX + 1, FY - 3 - step * 3, 5, 3, C.S2);
  p.rect(FX - 11, FY - 33, 4, 15, C.BR4).rect(FX - 11, FY - 18, 4, 3, C.S3).rect(FX + 7, FY - 33, 4, 15, C.BR2).rect(FX + 7, FY - 18, 4, 3, C.S3);
  coat(p, FX, FY - 35, FY - 10, 15, 18);
  p.rect(FX - 6, FY - 35, 12, 18, C.S5).rect(FX - 6, FY - 35, 12, 1, C.S7).rect(FX - 5, FY - 30, 10, 1, C.S7).rect(FX - 4, FY - 26, 8, 6, C.S4).rect(FX + 5, FY - 34, 1, 17, C.S3);
  p.ellipse(FX, FY - 42, 8.4, 9, C.BR3).ellipse(FX - 1.4, FY - 43.4, 6.6, 7.2, C.BR4).rect(FX - 4, FY - 51, 6, 1, C.OCHRE).rect(FX, FY - 48, 1, 12, C.BR3);
}

const figur = () => ({
  geh: ([0, 1, 0, 2] as const).map((q) => layer(PW, PH, (p) => vonDerSeite(p, q))),
  steig: ([0, 1] as const).map((q) => layer(PW, PH, (p) => vonHinten(p, q))),
  wink: ([1, 2] as const).map((q) => layer(PW, PH, (p) => vonVorn(p, q))),
  vorn: layer(PW, PH, (p) => vonVorn(p, 0)),
});
/** Draws a picture of the player with the feet on (x, y); `links` turns them round. */
function put(g: G, img: HTMLCanvasElement, x: number, y: number, links = false): void {
  g.save();
  g.translate(Math.round(x), Math.round(y) - FY);
  if (links) g.scale(-1, 1);
  g.drawImage(img, -FX, 0);
  g.restore();
}

// ---------------------------------------------------------------------------
// The bus from the side with the doors, driving to the right
// ---------------------------------------------------------------------------

const BUS_W = 234;
const BUS_H = 87;
/** The front door in the bus layer, and the height of its step. */
const TUER = { x: 184, w: 27, y: 21, step: 74 };
const RAEDER = [44, 162];
const RAD = 12;

type Blick = 'strasse' | 'tuer' | 'froh';

/** The driver at the wheel. Every evening they wait a moment, just in case. */
function fahrer(p: Pix, x: number, look: Blick): void {
  p.rect(x - 7, 42, 3, 25, C.S2).rect(x - 5, 60, 18, 7, C.S2);
  p.rect(x - 4, 46, 16, 15, C.S4).rect(x - 4, 46, 16, 1, C.S6).rect(x + 4, 47, 1, 13, C.S6);
  p.rect(x, 36, 9, 10, C.OCHRE).rect(x - 1, 32, 11, 4, C.S2).rect(x, 31, 9, 1, C.S2);
  if (look === 'strasse') p.rect(x + 7, 36, 6, 1, C.S1).rect(x + 6, 38, 1, 2, C.S1).rect(x + 9, 39, 1, 2, C.OCHRE).rect(x + 6, 43, 3, 1, C.BR2);
  else {
    p.rect(x - 2, 36, 12, 1, C.S1).rect(x + 1, 38, 1, 2, C.S1).rect(x + 6, 38, 1, 2, C.S1);
    if (look === 'froh') p.rect(x + 2, 43, 5, 1, C.BR2).rect(x + 1, 42, 1, 1, C.BR2).rect(x + 7, 42, 1, 1, C.BR2);
    else p.rect(x + 3, 43, 3, 1, C.BR2);
  }
  // One hand on the wheel, which is as large as on every bus.
  p.line(x + 9, 50, x + 15, 53, C.S6).rect(x + 14, 52, 3, 3, C.OCHRE);
  p.line(x + 15, 47, x + 18, 59, C.S1).line(x + 16, 47, x + 19, 59, C.S1);
}

function busSeite(p: Pix, o: { open: boolean; look: Blick; rider?: boolean }): void {
  p.each(2, 4, 226, 71, (x, y) => {
    if (x > 227 - Math.max(0, 42 - y) * 0.14 || (x < 5 && y < 9 - x)) return undefined;
    if (y >= 52 && y < 59) return y === 52 ? C.RED : C.RED_D;
    return quantize(0.6 - (y - 4) * 0.0034 + (y < 6 ? 0.22 : 0) + (fbm(x * 0.06, y * 0.2, 3, 2) - 0.5) * 0.08, RAMP.steel, x, y);
  });
  p.rect(16, 1, 80, 4, C.S5).rect(16, 1, 80, 1, C.S8).rect(2, 74, 225, 3, C.S2);
  // Lit inside: light walls, green seats, a rail.
  const glas = (x: number, w: number) => {
    p.rect(x, 15, w, 29, C.S1);
    p.each(x + 1, 16, w - 2, 27, (px, py) => quantize(0.92 - (py - 16) * 0.021, WARM, px, py));
    p.rect(x + 1, 20, w - 2, 1, C.BR3);
  };
  for (const [x, w] of [[8, 32], [43, 32], [78, 32], [113, 32], [148, 31]]) {
    glas(x, w);
    for (const dx of [4, 18]) p.rect(x + dx, 33, 9, 10, C.G1).rect(x + dx, 33, 9, 1, C.G2).rect(x + dx + 8, 34, 1, 9, C.G0);
  }
  if (o.rider) p.ellipse(164, 31, 6.6, 7.4, C.BR4).rect(156, 37, 17, 6, C.BR3).ellipse(166, 32, 4, 4.6, C.VOID).rect(160, 24, 6, 1, C.OCHRE);
  p.rect(112, 5, 46, 9, C.S1).text('7 ANLAGE', 119, 7, C.AMBER);
  // The windscreen, seen edge on, and a small window in front of the door.
  glas(214, 9);
  p.each(224, 13, 4, 31, (x, y) => (x > 227 - Math.max(0, 42 - y) * 0.14 ? undefined : y < 15 || y > 42 ? C.S1 : x === 224 ? C.S2 : C.S8));
  // The door, and what can be seen through it.
  const { x: X, w, y: Y, step } = TUER;
  p.rect(X - 1, Y - 1, w + 2, step - Y + 4, C.S1);
  p.each(X, Y, w, step - Y, (x, y) => quantize(0.97 - (y - Y) * 0.009 - Math.abs(x - X - 13) * 0.008, WARM, x, y));
  p.rect(X + 3, Y + 7, 21, 38, C.BR2).rect(X + 3, Y + 7, 21, 1, C.BR3);
  fahrer(p, X + 9, o.look);
  p.rect(X, step - 7, w, 3, C.S3).rect(X, step - 7, w, 1, C.OCHRE).rect(X, step - 1, w, 3, C.S4).rect(X, step - 1, w, 1, C.AMBER);
  if (o.open) {
    p.rect(X + 1, Y + 8, 1, step - Y - 9, C.PEACH);
    for (const [lx, hi] of [[X - 4, X - 4], [X + w, X + w + 3]]) p.rect(lx, Y - 1, 4, step - Y + 3, C.S5).rect(hi, Y - 1, 1, step - Y + 3, C.S8).rect(lx + 1, Y + 3, 2, 30, C.S9);
  } else
    for (const lx of [X, X + 14]) {
      const lw = lx === X ? 14 : 13;
      p.rect(lx, Y, lw, 3, C.S3).rect(lx, step - 14, lw, 14, C.S3).rect(lx, Y, 2, step - Y, C.S3).rect(lx + lw - 2, Y, 2, step - Y, C.S3).rect(lx, Y, lw, 1, C.S6).rect(lx, Y, 1, step - Y, C.S5);
      p.line(lx + 4, Y + 16, lx + 8, Y + 6, C.PEACH);
    }
  // Lamps, bumper, mirror, wheel arches.
  p.rect(221, 61, 7, 6, C.PEACH).rect(224, 61, 4, 6, C.WHITE).rect(2, 61, 3, 9, C.RED).rect(214, 69, 15, 6, C.S3).rect(214, 69, 15, 1, C.S5).rect(1, 71, 8, 4, C.S3);
  p.rect(221, 8, 10, 2, C.S5).rect(221, 8, 10, 1, C.S7).rect(229, 10, 1, 3, C.S5).rect(228, 13, 5, 12, C.S4).rect(228, 13, 5, 1, C.S7).rect(228, 14, 1, 11, C.S7);
  for (const wx of RAEDER) p.each(wx - 15, 60, 31, 17, (x, y) => (Math.hypot(x - wx, y - BUS_H + RAD) < 15 ? C.S1 : undefined));
}

function reifen(p: Pix, a: number): void {
  p.ellipse(RAD, RAD, 12, 12, C.VOID).ellipse(RAD, RAD, 11, 11, C.S2).ellipse(RAD, RAD, 7, 7, C.S6).ellipse(RAD, RAD, 5.6, 5.6, C.S7).ellipse(RAD, RAD, 2.4, 2.4, C.S3);
  for (let i = 0; i < 4; i++) p.rect(RAD + Math.cos(a + (i * Math.PI) / 2) * 4.4 - 0.5, RAD + Math.sin(a + (i * Math.PI) / 2) * 4.4 - 0.5, 2, 2, C.S3);
}

// ---------------------------------------------------------------------------
// The stop, from June to November
// ---------------------------------------------------------------------------

type Monat = 'juni' | 'juli' | 'august' | 'september' | 'oktober' | 'november' | 'vormittag';

interface Abend {
  sky: Ramp;
  /** How much daylight is left when the last bus comes: 0 is none. */
  day: number;
  /** Share of the windows that are still lit. In June somebody had just switched everything on. */
  licht: number;
  /** What hangs on the tree: colours, how much of it, how far around. */
  crown?: [number[], number, number];
  /** Broad daylight on top of `day`, which only knows evenings. */
  hell?: number;
}

const NACHT: Ramp = [C.S1, C.S2, C.S3, C.S4, C.BR2, C.BR3, C.BR4];
const ABEND: Record<Monat, Abend> = {
  juni: { sky: [C.S3, C.S5, C.S6, C.S7, C.SALMON, C.PEACH, C.AMBER], day: 0.9, licht: 0.86, crown: [[C.G1, C.G2, C.G1, C.G0], 130, 29] },
  juli: { sky: [C.S3, C.S4, C.S5, C.S6, C.SALMON, C.SALMON, C.PEACH], day: 0.7, licht: 0.4, crown: [[C.G1, C.G2, C.G1, C.G0], 130, 29] },
  august: { sky: [C.S2, C.S3, C.S4, C.S5, C.S6, C.SALMON, C.PEACH], day: 0.4, licht: 0.16, crown: [[C.G0, C.G1, C.BR4, C.G0], 125, 28] },
  september: { sky: NACHT, day: 0, licht: 0.05, crown: [[C.OCHRE, C.BR4, C.G1, C.BR3], 105, 28] },
  oktober: { sky: NACHT, day: 0, licht: 0, crown: [[C.BR3, C.BR4, C.OCHRE, C.RED_D], 46, 26] },
  november: { sky: [C.S1, C.S1, C.S2, C.S3, C.S3, C.S4, C.S5], day: 0, licht: 0 },
  // Kapitel 4: broad daylight, for once.
  vormittag: { sky: [C.S7, C.S8, C.S9, C.S9, C.S10, C.S10, C.PEACH, C.WHITE], day: 1, licht: 0.24, hell: 1 },
};

export interface Stage {
  /** Middle of the stop in the picture, and the line of the kerb. */
  m: number;
  road: number;
  /** Everything behind the bus, and the pavement with all that stands on it in front. */
  back: HTMLCanvasElement;
  front: HTMLCanvasElement;
  dunkel: boolean;
}

/** `wide`: how much more there is on either side, for a camera that moves. */
export function stage(s: Size, monat: Monat, wide = 0): Stage {
  const { H } = s;
  const W = s.W + wide * 2;
  const { sky, day, licht, crown, hell = 0 } = ABEND[monat];
  const land = hell ? RAMP.steel : RAMP.steelDark;
  const road = s.portrait ? Math.round(H * 0.78) : s.safe - 22;
  const m = Math.round(s.W * (s.portrait ? 0.46 : 0.5)) + wide;
  const back = layer(W, H, (p) => {
    const hz = road - 30;
    p.each(0, 0, W, hz + 8, (x, y) => {
      const v = y / hz;
      const cloud = Math.max(0, fbm(x * 0.012, y * 0.05, 131, 4) - 0.47);
      const glow = day ? Math.max(0, 1 - Math.hypot((x - W * 0.24) / (W * 0.7), (y - hz) / (hz * 0.8))) * day : 0;
      if (monat !== 'november' && monat !== 'vormittag' && v < 0.5 - day * 0.3 && cloud < 0.02 && hash2(x, y, 132) < 0.0022 - day * 0.001) return C.S9;
      return quantize(0.05 + hell * 0.14 + v * v * 0.48 + glow * 0.36 * (1 - hell * 0.55) + cloud * (0.3 + glow + hell * 0.3), sky, x, y);
    });
    hills(p, hz + 2, 34, 0.011, 133, 0.24 + day * 0.14 + hell * 0.26, { rim: 0.1, ramp: land });
    // The facility on its hill, a little darker every month.
    const hx = Math.round(m + (s.portrait ? 6 : 26));
    // Low enough for the top of the tower to stay in the picture on a flat screen.
    const foot = s.portrait ? hz - 38 : Math.max(hz - 46, Math.min(hz + 4, 100));
    for (let x = 0; x < W; x++) {
      const y0 = Math.round(hz + 4 - (hz + 4 - foot) * Math.min(1, 1.18 * Math.exp(-(((x - hx) / 205) ** 2))));
      for (let y = y0; y < hz + 8; y++) p.set(x, y, quantize(0.2 + day * 0.16 + (y === y0 ? 0.12 : 0) + (fbm(x * 0.05, y * 0.05, 134, 2) - 0.5) * (hell ? 0.5 : 0.08), hell ? [C.G0, C.G0, C.G1, C.G1, C.G2] : RAMP.steelDark, x, y));
    }
    const house = new Pix(FAC_W, FAC_H);
    facility(house, 0.24 + day * 0.14 + hell * 0.3);
    for (const w of PANES) {
      if (w.k >= licht && !(w.w > 20 && licht > 0.8)) continue;
      house.rect(w.x, w.y, w.w, w.h, w.c);
      for (let i = 11; w.w > 20 && i < w.w; i += 11) house.rect(w.x + i, w.y, 1, w.h, C.S4);
    }
    p.each(hx - 125, foot - 112, FAC_W, 114, (x, y) => house.get(x - hx + 125, y - foot + 112));
    p.rect(hx - 125 + 173, foot - 112 + 3, 3, 2, C.RED);
    const top = hills(p, road - 12, 12, 0.02, 135, 0.15 + day * 0.12 + hell * 0.2, { rim: 0.08, ramp: hell ? [C.S1, C.G0, C.G0, C.G1, C.G2] : RAMP.steelDark });
    for (let i = 0; i < Math.round(W / 11); i++) {
      const x = hash2(i, 1, 136) * W;
      fir(p, x, top(x) + 3, 14 + hash2(i, 2, 136) * 20, hell ? C.G0 : day > 0.5 ? C.S3 : hash2(i, 3, 136) > 0.5 ? C.S1 : C.S2, i);
    }
    // The road, seen across the pavement.
    p.each(0, road - 12, W, 12, (x, y) => {
      if (y === road - 12) return C.S4;
      if (y === road - 7 && (x + 7) % 26 < 13) return C.S6;
      return quantize(0.22 + day * 0.12 + hell * 0.12 + (fbm(x * 0.03, y * 0.25, 139, 3) - 0.5) * 0.16, land, x, y);
    });
  });
  const front = layer(W, H, (p) => {
    const y0 = road + 4;
    const sx = m - 96;
    // The kerb, and slabs that get larger towards the camera.
    p.rect(0, road, W, 1, C.S7).rect(0, road + 1, W, 1, C.S4);
    let row = 0;
    let next = 6;
    let depth = 5;
    for (let y = road + 2; y < H; y++) {
      const d = y - road - 2;
      const joint = d === next;
      if (joint) {
        row++;
        depth += 3;
        next += depth;
      }
      const w = 18 + d * 0.62;
      for (let x = 0; x < W; x++) {
        const u = (x - m) / w + (row % 2) / 2 + 400;
        const lamp = day < 0.5 ? Math.max(0, 1 - Math.hypot((x - sx - 34) / 62, (d - 3) / 17)) * 0.42 : 0;
        const v = 0.33 + day * 0.14 + hell * 0.2 - Math.min(0.14, d * 0.0022) + (hash2(Math.floor(u), row, 140) - 0.5) * 0.05 + (fbm(x * 0.05, y * 0.12, 141, 2) - 0.5) * 0.08 + lamp;
        p.set(x, y, quantize(joint || (u % 1) * w < 1 ? v - 0.11 : v, RAMP.steel, x, y));
      }
    }
    // One tree that has more to do with the seasons than the firs.
    const tx = Math.round(m - (s.portrait ? 88 : 132));
    tree(p, tx, y0 - 2, 74, day ? C.BR2 : C.S1, 5);
    if (crown)
      for (let i = 0; i < crown[1]; i++) {
        const a = hash2(i, 4, 137) * Math.PI * 2;
        const q = Math.sqrt(hash2(i, 5, 137)) * crown[2];
        p.ellipse(tx + Math.cos(a) * q, y0 - 50 + Math.sin(a) * q * 0.62, 2.4, 1.8, crown[0][i % crown[0].length]);
      }
    // Shelter with a bench and a tube that comes on when it gets dark.
    p.rect(sx, y0 - 66, 66, 4, C.S7).rect(sx, y0 - 66, 66, 1, C.S9).rect(sx + 2, y0 - 62, 3, 62, C.S5).rect(sx + 61, y0 - 62, 3, 62, C.S5);
    p.each(sx + 5, y0 - 60, 56, 42, (x, y) => ((x + y * 2) % 7 === 0 ? (day > 0.5 ? C.S8 : C.S6) : (x + y) % 2 ? (day > 0.5 ? C.S6 : C.S3) : undefined));
    if (day < 0.5) {
      p.rect(sx + 20, y0 - 61, 28, 2, C.WHITE);
      cone(p, sx + 34, y0 - 59, 54, 30, [C.S3, C.S5, C.S7, C.S9, C.S10], 0.5);
    }
    p.rect(sx + 8, y0 - 15, 50, 3, C.BR4).rect(sx + 8, y0 - 15, 50, 1, C.OCHRE).rect(sx + 13, y0 - 12, 2, 11, C.S5).rect(sx + 51, y0 - 12, 2, 11, C.S5);
    // Stop sign.
    p.rect(m - 24, y0 - 58, 2, 58, C.S6).ellipse(m - 23, y0 - 64, 9, 9, C.G2).ellipse(m - 23, y0 - 64, 7.6, 7.6, C.AMBER).text('H', m - 26, y0 - 69, C.G2, 2);
    // The bicycles, which are the reason for camera 9.
    rad(p, m - 168, y0 + 2, C.RED);
    rad(p, m - 131, y0 + 2, C.G2);
  });
  return { m, road, back, front, dunkel: day < 0.5 };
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
export function overlay(s: Size, date: string, ein = false): (g: G, n: Now, zahl?: number) => void {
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

export const buses = () => {
  const bus = (open: boolean, look: Blick, rider = false) => layer(BUS_W, BUS_H, (p) => busSeite(p, { open, look, rider }));
  return {
    wartet: bus(true, 'tuer'),
    froh: bus(true, 'froh'),
    zu: bus(false, 'strasse'),
    mitDir: bus(false, 'strasse', true),
    rad: [0, 1, 2, 3].map((i) => layer(RAD * 2 + 1, RAD * 2 + 1, (p) => reifen(p, (i * Math.PI) / 8))),
    lampe: beam(92, 15, [C.S3, C.BR2, C.BR4, C.OCHRE, C.AMBER, C.PEACH], 0.75),
    // Warm light that falls out of the open door onto the pavement.
    schein: layer(60, 14, (p) => p.each(0, 0, 60, 14, (x, y) => (Math.abs(x - 30) <= 13 + y && bayer(x, y) < 0.62 - y * 0.04 ? (y < 5 ? C.AMBER : C.OCHRE) : undefined))),
  };
};
type Busse = ReturnType<typeof buses>;

/** Where things stand around the door. */
export const spots = (st: Stage) => {
  const door = st.m + 23;
  const by = st.road + 1 - BUS_H;
  return { bx: door - TUER.x - 13, by, door, step: by + TUER.step, kerb: door - 33, ground: st.road + 9 };
};

/** How far the bus still has to go when it arrives, and how far it has got when it leaves. */
export const arrive = (st: Stage, k: number) => -Math.round((1 - k) * (spots(st).bx + BUS_W + 96));
export const leave = (s: Size, st: Stage, sec: number) => Math.min(s.W - spots(st).bx + 20, Math.round(Math.max(0, sec) ** 2 * 48));

/** The whole stop with the bus between the two layers. `dx` is how far the bus is from its place, `null` that it is gone. */
export function szene(g: G, st: Stage, b: Busse, img: HTMLCanvasElement, dx: number | null, offen: boolean): void {
  const at = spots(st);
  g.drawImage(st.back, 0, 0);
  if (dx !== null) {
    const x = at.bx + dx;
    if (st.dunkel) g.drawImage(b.lampe, x + 226, at.by + 49);
    g.drawImage(img, x, at.by - (dx % 40 > 34 ? 1 : 0));
    const turn = Math.floor(dx / RAD / (Math.PI / 8));
    for (const wx of RAEDER) g.drawImage(b.rad[((turn % 4) + 4) % 4], x + wx - RAD, at.by + BUS_H - RAD * 2 - 1);
  }
  g.drawImage(st.front, 0, 0);
  if (dx !== null && offen) g.drawImage(b.schein, at.door - 30, st.road + 1);
}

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
    const come = n.beat ? 1 : n.ease(0, 2.4, 0.5);
    const shut = come < 1 || (n.beat >= 3 && (n.still || n.bt > 1.3));
    const go = n.beat < 3 ? 0 : leave(s, st, n.bt - 1.9);
    szene(g, st, b, !shut ? (n.beat >= 2 ? b.froh : b.wartet) : n.beat >= 3 && n.bt > 1.7 ? b.mitDir : b.zu, n.beat >= 3 && n.still ? null : arrive(st, come) + go, !shut);
    // Along the pavement, a wave, and in.
    const k = n.ease(1, 3.4, 0.2);
    if (n.beat === 1) put(g, k < 1 ? du.geh[Math.floor(n.t * 7) % 4] : du.vorn, from + (at.kerb - from) * k, at.ground);
    else if (n.beat === 2) put(g, n.still || n.bt > 4.4 ? du.wink[1] : du.wink[Math.floor(n.bt * 4) % 2], at.kerb, at.ground);
    else if (n.beat === 3 && !shut) {
      const quer = Math.min(1, n.bt / 0.5);
      const hoch = Math.max(0, Math.min(1, (n.bt - 0.5) / 0.55));
      put(g, quer < 1 ? du.geh[Math.floor(n.t * 7) % 4] : du.steig[hoch < 1 ? Math.floor(n.t * 6) % 2 : 0], at.kerb + (at.door - at.kerb) * quer, at.ground + (at.step - at.ground) * hoch);
    }
    cam(g, n, n.beat < 3 ? undefined : 1);
  };
}

/** The evenings after that. The driver waits a moment every time. */
export function jedenAbend(s: Size): Draw {
  const st = stage(s, 'juli');
  const b = buses();
  const tage = ['28.06. 21:12', '29.06. 21:12', '30.06. 21:12', '01.07. 21:12', '02.07. 21:12'].map((d) => overlay(s, d));
  return (g, n) => {
    const come = n.beat ? 1 : n.ease(0, 2.4, 0.5);
    // In the last beat one evening follows the other: open, shut, open, shut.
    const day = n.beat < 3 ? 0 : n.still ? 4 : Math.min(4, 1 + Math.floor(n.bt / 1.3));
    const zu = n.beat < 3 ? come < 1 || (n.beat === 2 && (n.still || n.bt > 1.4)) : !n.still && n.bt % 1.3 > 1;
    szene(g, st, b, zu ? b.zu : b.wartet, arrive(st, come) + (n.beat === 2 && !n.still ? leave(s, st, n.bt - 1.7) : 0), !zu);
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
    const draw = () => {
      szene(g, st, b, b.wartet, 0, true);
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
      szene(g, st, b, come < 1 ? b.zu : n.beat >= 2 ? b.froh : b.wartet, arrive(st, come), come >= 1);
      if (n.beat >= 2) {
        // A pause in the doorway, then down onto the pavement and out of the light.
        const sec = n.beat > 2 || n.still ? 9 : n.bt - 1.5;
        const runter = Math.max(0, Math.min(1, sec / 0.4));
        const weg = Math.max(0, Math.min(1, (sec - 0.4) / 0.6));
        put(g, weg > 0 && weg < 1 ? du.geh[Math.floor(n.t * 7) % 4] : du.vorn, at.door - 25 * weg, at.step + (at.ground - at.step) * runter, true);
      }
      if (!n.still) {
        splashes(g, 0, s.W, st.road + 2, s.H, n.t, Math.round(s.W / 9));
        rain(g, s.W, 0, st.road + 20, n.t, Math.round(s.W / 5));
      }
    };
    // Framed as the camera has stood since October: on the bus door. No bicycle is in this picture any more,
    // which is what the caption before and the conversation after both say.
    zoom(g, s, st, at.door - 9, draw);
    cam(g, n, n.beat < 1 ? undefined : n.beat < 3 ? 0 : 1);
    if (n.beat >= 4) {
      // Fourteen times in one minute, one on top of the other.
      const many = n.still ? 14 : Math.min(14, Math.floor(n.bt / 0.24) + 1);
      for (let i = 0; i < many; i++) g.drawImage(meldung, 12 + i * (s.portrait ? 1 : 3), (s.portrait ? 42 : 57) + i * 10);
    }
  };
}
