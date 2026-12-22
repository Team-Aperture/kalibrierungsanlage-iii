/**
 * Camera 9 hangs at the bus stop because of the bicycles. Every morning at six it also sees
 * two people at the door of the bus: one going home, one coming to work. They are only ever
 * shown the way camera 9 knows them, as two coats with a yellow and a pale blue scarf.
 */

import { C, RAMP } from '../../art/palette';
import type { Draw, Now, Size } from '../film';
import { bayer, CLEAR, fbm, hash2, layer, Pix, quantize, type Ramp } from '../raster';
import { cone, fill, fir, hills, tree, type G } from '../scenery';
import { FAC_H, FAC_W, facility, PANES } from './anlage';

type Season = 'herbst' | 'winter' | 'fruehling' | 'sommer';

const SKY: Record<Season, Ramp> = {
  herbst: [C.S1, C.S2, C.S3, C.S4, C.BR2, C.BR3, C.BR4],
  winter: [C.S2, C.S3, C.S4, C.S5, C.S6, C.S7, C.S8],
  fruehling: [C.S3, C.S4, C.S6, C.S7, C.S8, C.SALMON, C.PEACH],
  sommer: [C.S6, C.S7, C.S8, C.S9, C.PEACH, C.AMBER, C.PEACH, C.WHITE],
};
const WARM: Ramp = [C.BR2, C.BR3, C.BR4, C.OCHRE, C.AMBER, C.PEACH];

// ---------------------------------------------------------------------------
// The two of them
// ---------------------------------------------------------------------------

type Who = 'F' | 'N';
type Pose = 'da' | 'bitte' | 'halb' | 'hand';
const COLOURS: Record<Who, [number, number, number]> = { F: [C.AMBER, C.OCHRE, C.PEACH], N: [C.S10, C.S8, C.WHITE] };
const PW = 44;
const PH = 56;
const FX = 20;
const FY = 53;

/** One coat with a scarf, looking to the right, feet at (FX, FY). */
function person(p: Pix, who: Who, pose: Pose, cap: boolean): void {
  const [scarf, dark, bright] = COLOURS[who];
  const bow = pose === 'bitte' ? 2 : 0;
  // Legs and shoes.
  p.rect(FX - 5, FY - 12, 4, 11, C.S1).rect(FX + 1, FY - 12, 4, 11, C.S1);
  p.rect(FX - 5, FY - 1, 6, 1, C.VOID).rect(FX + 1, FY - 1, 6, 1, C.VOID);
  // Coat: narrow shoulders, wide hem, a lit front edge.
  for (let j = 0; j < 25; j++) {
    const w = 10 + Math.round(j * 0.24);
    const x = FX - Math.round(w / 2) + Math.round(bow * (1 - j / 25));
    const y = FY - 35 + j;
    p.rect(x, y, w, 1, j < 1 ? C.S5 : C.S3).rect(x + w - 1, y, 1, 1, C.BR4).rect(x, y, 1, 1, C.S2);
  }
  p.rect(FX, FY - 30, 1, 19, C.S2);
  // Shoulder bag with the sign of the shift.
  p.line(FX - 3 + bow, FY - 34, FX - 7, FY - 20, C.S1);
  p.rect(FX - 11, FY - 21, 9, 8, C.S5).rect(FX - 11, FY - 21, 9, 1, C.S7);
  if (who === 'F') p.rect(FX - 8, FY - 18, 3, 3, C.AMBER).rect(FX - 7, FY - 19, 1, 5, C.AMBER).rect(FX - 9, FY - 17, 5, 1, C.AMBER);
  else p.rect(FX - 9, FY - 19, 3, 5, C.S10).rect(FX - 8, FY - 19, 3, 3, C.S5).rect(FX - 7, FY - 15, 2, 1, C.S10);
  // Head, seen from the side and against the light.
  const hx = FX + bow + 1;
  const hy = FY - 42;
  p.ellipse(hx, hy, 5, 5.6, C.S2).rect(hx + 4, hy - 1, 2, 2, C.S2).rect(hx + 4, hy - 3, 1, 5, C.BR3);
  if (cap) {
    p.rect(hx - 6, hy - 3, 12, 3, C.S8).rect(hx - 6, hy - 3, 12, 1, C.S10);
    p.each(hx - 5, hy - 9, 10, 6, (x, y) => (Math.hypot((x + 0.5 - hx) / 5.4, (y + 0.5 - hy + 3) / 6) < 1 ? ((x + y) % 2 ? C.S9 : C.S10) : undefined));
    p.ellipse(hx, hy - 10, 2.4, 2.2, C.WHITE);
  } else if (who === 'F') p.rect(hx - 5, hy - 6, 9, 3, C.S4).rect(hx + 3, hy - 4, 4, 1, C.S4);
  else p.ellipse(hx - 1.5, hy - 2.5, 5, 4, C.S4).rect(hx - 6, hy - 1, 3, 5, C.S4);
  // Scarf: a thick ring and one end in the wind.
  p.rect(hx - 5, FY - 37, 10, 4, scarf).rect(hx - 5, FY - 34, 10, 1, dark).rect(hx + 2, FY - 37, 3, 1, bright);
  p.line(hx - 5, FY - 36, hx - 11, FY - 33, scarf).line(hx - 5, FY - 35, hx - 11, FY - 32, scarf).line(hx - 5, FY - 34, hx - 10, FY - 31, dark);
  // Arms.
  const sx = FX + bow + 3;
  const sy = FY - 31;
  const arm = (ex: number, ey: number, hand: boolean) => {
    for (let k = 0; k < 4; k++) p.line(sx - 1, sy + k, ex, ey + Math.min(k, 2), k === 0 ? C.S6 : C.S4);
    if (hand) p.rect(ex, ey - 1, 4, 2, C.S8).rect(ex + 3, ey - 2, 1, 1, C.S8);
    else p.rect(ex, ey, 2, 3, C.S8);
  };
  if (pose === 'bitte') arm(FX + 15, FY - 25, true);
  else if (pose === 'halb') arm(FX + 11, FY - 27, false);
  else if (pose === 'hand') arm(hx + 5, FY - 38, false);
  else arm(FX + 5, FY - 18, false);
}

/** From the front, on the bench. */
function sitting(p: Pix, x: number, y: number, who: Who, cap: boolean, lean: number): void {
  const [scarf, dark] = COLOURS[who];
  p.rect(x - 6, y - 2, 5, 12, C.S1).rect(x + 1, y - 2, 5, 12, C.S1).rect(x - 7, y + 10, 6, 2, C.VOID).rect(x + 1, y + 10, 6, 2, C.VOID);
  p.rect(x - 7, y - 21, 14, 21, C.S3).rect(x - 7, y - 21, 14, 1, C.S5).rect(x - 8, y - 18, 2, 14, C.S4).rect(x + 6, y - 18, 2, 14, C.S4).rect(x, y - 16, 1, 15, C.S2);
  const hx = x + lean;
  p.ellipse(hx, y - 28, 5.4, 6, C.S2);
  if (cap) {
    p.rect(hx - 6, y - 32, 12, 3, C.S8).rect(hx - 6, y - 32, 12, 1, C.S10);
    p.each(hx - 5, y - 38, 10, 6, (px, py) => (Math.hypot((px + 0.5 - hx) / 5.4, (py + 0.5 - y + 32) / 6) < 1 ? ((px + py) % 2 ? C.S9 : C.S10) : undefined));
    p.ellipse(hx, y - 39, 2.4, 2.2, C.WHITE);
  } else p.ellipse(hx, y - 31, 5.6, 4, C.S4);
  p.rect(hx - 5, y - 24, 10, 4, scarf).rect(hx - 5, y - 21, 10, 1, dark).rect(hx + 1, y - 21, 3, 9, scarf).rect(hx + 3, y - 21, 1, 9, dark);
}

// ---------------------------------------------------------------------------
// The bus from the front, with its door on the kerb side
// ---------------------------------------------------------------------------

const BUS_W = 108;
const BUS_H = 94;
/** Middle of the door and height of its step, in the bus layer. */
const DOOR_X = 13;
const STEP_Y = 77;

function busFront(p: Pix, o: { open: boolean; look: 'strasse' | 'uhr' | 'zwei' }): void {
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
  // The driver has seen it all, and every morning.
  const hx = X + 51;
  p.rect(hx - 5, 42, 19, 8, C.S4).rect(hx - 5, 42, 19, 1, C.S6);
  p.rect(hx, 32, 9, 10, C.OCHRE).rect(hx - 1, 29, 11, 4, C.S2).rect(hx - 2, 32, 7, 1, C.S1);
  const e = o.look === 'zwei' ? 0 : o.look === 'uhr' ? 1 : 2;
  p.rect(hx + 1 + e, 35, 1, 2, C.S1).rect(hx + 5 + e, 35, 1, 2, C.S1);
  if (o.look === 'zwei') p.rect(hx + 2, 39, 4, 1, C.BR2).rect(hx + 1, 38, 1, 1, C.BR2);
  else p.rect(hx + 3, 39, 4, 1, C.BR2);
  if (o.look === 'uhr') p.rect(hx - 8, 38, 5, 6, C.S4).rect(hx - 8, 35, 4, 3, C.OCHRE).rect(hx - 8, 38, 4, 2, C.WHITE).rect(hx - 7, 38, 1, 1, C.S1);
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
// The stop, in every season
// ---------------------------------------------------------------------------

interface Stage {
  m: number;
  road: number;
  back: HTMLCanvasElement;
}

function stage(s: Size, season: Season, late = false): Stage {
  const { W, H } = s;
  const road = s.portrait ? Math.round(H * 0.78) : s.safe - 22;
  const m = Math.round(W * (s.portrait ? 0.46 : 0.5));
  const white = season === 'winter';
  const day = season === 'sommer';
  const back = layer(W, H, (p) => {
    const hz = road - 30;
    p.each(0, 0, W, hz + 8, (x, y) => {
      const v = y / hz;
      const cloud = Math.max(0, fbm(x * 0.012, y * 0.05, 131, 4) - 0.47);
      const sun = day || season === 'fruehling' ? Math.max(0, 1 - Math.hypot((x - W * 0.2) / (W * 0.7), (y - hz) / (hz * 0.8))) : 0;
      if (!day && season !== 'fruehling' && v < 0.5 && cloud < 0.02 && hash2(x, y, 132) < 0.0022) return C.S9;
      return quantize(0.05 + v * v * (day ? 0.44 : 0.5) + sun * (late ? 0.5 : 0.36) + cloud * (0.3 + sun), SKY[season], x, y);
    });
    if (day) {
      const y = hz - (late ? 26 : 6);
      p.glow(W * 0.2, y, 60, 46, [C.PEACH, C.AMBER, C.PEACH, C.WHITE], 0.95).ellipse(W * 0.2, y, 9, 9, C.WHITE);
    }
    hills(p, hz + 2, 34, 0.011, 133, day ? 0.42 : 0.24, { rim: white ? 0.5 : 0.1, ramp: white ? RAMP.steel : RAMP.steelDark });
    // The facility on its hill, from the time when somebody was always in.
    const hx = Math.round(m + (s.portrait ? 6 : 26));
    // Low enough for the top of the tower to stay in the picture on a flat screen.
    const foot = s.portrait ? hz - 38 : Math.max(hz - 46, Math.min(hz + 4, 100));
    for (let x = 0; x < W; x++) {
      const y0 = Math.round(hz + 4 - (hz + 4 - foot) * Math.min(1, 1.18 * Math.exp(-(((x - hx) / 205) ** 2))));
      for (let y = y0; y < hz + 8; y++) p.set(x, y, quantize((day ? 0.4 : 0.2) + (y === y0 ? (white ? 0.55 : 0.12) : 0) + (fbm(x * 0.05, y * 0.05, 134, 2) - 0.5) * 0.08, white ? RAMP.steel : RAMP.steelDark, x, y));
    }
    const house = new Pix(FAC_W, FAC_H);
    facility(house, day ? 0.42 : 0.24);
    for (const w of PANES) if (w.w > 20 || w.k > (day ? 0.74 : 0.3)) house.rect(w.x, w.y, w.w, w.h, w.c);
    if (white) for (let x = 0; x < FAC_W; x++) for (let y = 0; y < FAC_H; y++) if (house.get(x, y) !== CLEAR) { house.rect(x, y, 1, 2, C.S10); break; }
    p.each(hx - 125, foot - 112, FAC_W, 114, (x, y) => house.get(x - hx + 125, y - foot + 112));
    p.rect(hx - 125 + 173, foot - 112 + 3, 3, 2, C.RED);
    const top = hills(p, road - 12, 12, 0.02, 135, day ? 0.3 : 0.15, { rim: white ? 0.6 : 0.08, ramp: white ? RAMP.steel : RAMP.steelDark });
    for (let i = 0; i < Math.round(W / 11); i++) {
      const x = hash2(i, 1, 136) * W;
      fir(p, x, top(x) + 3, 14 + hash2(i, 2, 136) * 20, day ? C.S3 : hash2(i, 3, 136) > 0.5 ? C.S1 : C.S2, i);
    }
    // One tree that has more to do with the seasons than the firs.
    const tx = Math.round(m - (s.portrait ? 88 : 132));
    tree(p, tx, road - 2, 74, day ? C.BR2 : C.S1, 5);
    const crown = (c: number[], n: number, r: number) => {
      for (let i = 0; i < n; i++) {
        const a = hash2(i, 4, 137) * Math.PI * 2;
        const q = Math.sqrt(hash2(i, 5, 137)) * r;
        p.ellipse(tx + Math.cos(a) * q, road - 50 + Math.sin(a) * q * 0.62, 2.4, 1.8, c[i % c.length]);
      }
    };
    if (season === 'herbst') crown([C.BR3, C.BR4, C.OCHRE, C.RED_D], 90, 27);
    if (season === 'fruehling') crown([C.SALMON, C.PEACH, C.PEACH, C.WHITE], 100, 27);
    if (day) crown([C.G1, C.G2, C.G1, C.G0], 130, 29);
    if (white) {
      // Snow lies on the branches only, so they are drawn once more on an empty sheet.
      const bare = new Pix(W, H);
      tree(bare, tx, road - 2, 74, C.S1, 5);
      const wood = (x: number, y: number) => bare.get(x, y) !== CLEAR;
      for (let x = Math.max(0, tx - 40); x < tx + 40; x++) for (let y = road - 86; y < road - 16; y++) if (wood(x, y) && !wood(x, y - 1)) p.set(x, y - 1, C.S9);
    }
    // Pavement and road.
    p.each(0, road - 2, W, H - road + 2, (x, y) => {
      const d = y - road + 2;
      if (d < 9) {
        if (white) return quantize(0.9 - d * 0.02 + (fbm(x * 0.05, y, 138, 2) - 0.5) * 0.2, RAMP.steel, x, y);
        return d === 0 ? C.S7 : (x + d * 2) % 24 === 0 ? C.S3 : quantize((day ? 0.6 : 0.42) - d * 0.012, RAMP.steel, x, y);
      }
      if (d < 12) return d === 9 ? C.S6 : C.S2;
      return quantize((day ? 0.36 : 0.22) + (fbm(x * 0.03, y * 0.25, 139, 3) - 0.5) * 0.16 - d * 0.0008, RAMP.steelDark, x, y);
    });
    if (white) for (let x = 0; x < W; x += 3) p.rect(x, road + 11 + ((x * 7) % 3), 2, 1, C.S8);
    // Shelter with a bench and a tube that is still on.
    const sx = m - 96;
    p.rect(sx, road - 66, 66, 4, white ? C.S10 : C.S7).rect(sx, road - 66, 66, 1, white ? C.WHITE : C.S9).rect(sx + 2, road - 62, 3, 62, C.S5).rect(sx + 61, road - 62, 3, 62, C.S5);
    if (white) p.each(sx - 1, road - 70, 68, 5, (x, y) => (y > road - 69 + Math.abs(Math.sin(x * 0.2)) * 2 ? C.WHITE : undefined));
    p.each(sx + 5, road - 60, 56, 42, (x, y) => ((x + y * 2) % 7 === 0 ? (day ? C.S8 : C.S6) : (x + y) % 2 ? (day ? C.S6 : C.S3) : undefined));
    if (!day) {
      p.rect(sx + 20, road - 61, 28, 2, C.WHITE);
      cone(p, sx + 34, road - 59, 54, 30, [C.S3, C.S5, C.S7, C.S9, C.S10], 0.5);
    }
    p.rect(sx + 8, road - 15, 50, 3, C.BR4).rect(sx + 8, road - 15, 50, 1, C.OCHRE).rect(sx + 13, road - 12, 2, 11, C.S5).rect(sx + 51, road - 12, 2, 11, C.S5);
    // Stop sign.
    p.rect(m - 24, road - 58, 2, 58, C.S6).ellipse(m - 23, road - 64, 9, 9, C.G2).ellipse(m - 23, road - 64, 7.6, 7.6, C.AMBER).text('H', m - 26, road - 69, C.G2, 2);
    // The bicycles, which are the reason for camera 9.
    if (!s.portrait) for (const bx of [m - 176, m - 152]) if (bx > 4) rad(p, bx, road - 3, bx === m - 176 ? C.RED : C.G2);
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

/** What comes down from the sky, or off the trees. */
function fallen(g: G, W: number, y1: number, t: number, season: Season): void {
  if (season === 'sommer') return;
  const c = { herbst: [C.OCHRE, C.BR4, C.RED_D], winter: [C.WHITE, C.S10, C.S9], fruehling: [C.PEACH, C.SALMON, C.WHITE] }[season];
  const n = Math.round(W * (season === 'winter' ? 0.42 : 0.12));
  for (let i = 0; i < n; i++) {
    const v = (season === 'winter' ? 17 : 13) * (0.7 + hash2(i, 1, 141) * 0.7);
    const y = (hash2(i, 2, 141) * y1 + t * v) % y1;
    const x = (((hash2(i, 3, 141) * W + Math.sin(t * 1.1 + i) * 7 - y * 0.35) % W) + W) % W;
    fill(g, c[i % 3], x, y, season === 'winter' ? 1 : 2, 1);
  }
}

/** Camera 9's own lettering, kept away from the button that skips the film. */
function overlay(s: Size, date: string): (g: G, n: Now) => void {
  const cv = layer(120, 34, (p) => {
    p.rect(0, 0, 14, 1, C.S9).rect(0, 0, 1, 9, C.S9);
    p.text('KAMERA 9', 6, 5, C.S10).text(date, 6, 13, C.S9);
  });
  const y0 = s.portrait ? 7 : 23;
  return (g, n) => {
    g.drawImage(cv, 9, y0);
    if (n.still || Math.floor(n.t * 1.2) % 2 === 0) fill(g, C.RED, 49, y0 + 5, 4, 4);
    for (const [x, y, w, h] of [[s.W - 22, s.H - 9, 13, 1], [s.W - 10, s.H - 17, 1, 9]]) fill(g, C.S9, x, y, w, h);
  };
}

/** Camera 9 has a zoom: everything `draw` paints, twice as big, around the door of the bus. */
function zoom(g: G, s: Size, st: Stage, draw: () => void): void {
  const at = spots(st);
  g.save();
  g.imageSmoothingEnabled = false;
  g.translate(Math.round(s.W / 2) - (at.door - 16) * 2, s.safe - (s.portrait ? 40 : 24) - at.ground * 2);
  g.scale(2, 2);
  draw();
  g.restore();
}

/** Warm light that falls out of the open door onto the pavement. */
function spill(g: G, x: number, y: number): void {
  for (let j = 0; j < 9; j++) for (let i = 0; i < 26 + j * 2; i++) if (bayer(i, j) < 0.5 - j * 0.04) fill(g, j < 4 ? C.AMBER : C.OCHRE, x - 14 - j * 2 + i, y + j, 1, 1);
}

interface Cast {
  F: Record<Pose, HTMLCanvasElement>;
  N: Record<Pose, HTMLCanvasElement>;
}
const POSES: Pose[] = ['da', 'bitte', 'halb', 'hand'];
function cast(cap: boolean): Cast {
  const all = (who: Who) => Object.fromEntries(POSES.map((q) => [q, layer(PW, PH, (p) => person(p, who, q, cap && who === 'F'))])) as Record<Pose, HTMLCanvasElement>;
  return { F: all('F'), N: all('N') };
}
/** Draws a person with the feet on (x, y); `left` mirrors. */
function put(g: G, img: HTMLCanvasElement, x: number, y: number, left: boolean): void {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  if (left) g.scale(-1, 1);
  g.drawImage(img, -FX, -FY);
  g.restore();
}

const buses = () => ({
  road: layer(BUS_W, BUS_H, (p) => busFront(p, { open: true, look: 'strasse' })),
  watch: layer(BUS_W, BUS_H, (p) => busFront(p, { open: true, look: 'uhr' })),
  two: layer(BUS_W, BUS_H, (p) => busFront(p, { open: true, look: 'zwei' })),
  shut: layer(BUS_W, BUS_H, (p) => busFront(p, { open: false, look: 'strasse' })),
});

/** Where things stand around the door. */
const spots = (st: Stage) => {
  const bx = st.m + 10;
  const by = st.road + 7 - 86;
  return { bx, by, door: bx + DOOR_X, step: by + STEP_Y, kerb: bx - 20, ground: st.road + 5 };
};

/** Nobody goes first: an arm on one side, then an arm on the other. */
function polite(g: G, c: Cast, st: Stage, turn: number): void {
  const at = spots(st);
  spill(g, at.door, at.ground - 1);
  const k = ((turn % 4) + 4) % 4;
  put(g, c.F[k === 2 ? 'bitte' : k === 1 ? 'halb' : 'da'], at.door + 1, at.step, true);
  put(g, c.N[k === 0 ? 'bitte' : k === 3 ? 'halb' : 'da'], at.kerb, at.ground, false);
}

// ---------------------------------------------------------------------------
// The shots
// ---------------------------------------------------------------------------

/** Every morning, still dark: the bus stops, and nobody gets in or out. */
export function jedenMorgen(s: Size): Draw {
  const st = stage(s, 'herbst');
  const at = spots(st);
  const b = buses();
  const c = cast(false);
  const cam = overlay(s, 'DI 06:00');
  return (g, n) => {
    g.drawImage(st.back, 0, 0);
    const come = n.ease(0, 2.4, 0.5);
    const x = at.bx + Math.round((1 - come) * (s.W - at.bx + 20));
    g.drawImage(n.beat === 0 && come < 1 ? b.shut : n.beat >= 4 ? b.watch : n.beat === 3 && n.bt > 3 ? b.two : b.road, x, at.by);
    if (come >= 1) {
      if (n.beat < 2) {
        spill(g, at.door, at.ground - 1);
        put(g, c.F.da, at.door + 1, at.step, true);
        put(g, c.N.da, at.kerb, at.ground, false);
      } else polite(g, c, st, n.still ? 0 : Math.floor(n.t / 0.85));
    } else put(g, c.N.da, at.kerb - 8, at.ground, false);
    if (!n.still) fallen(g, s.W, st.road, n.t, 'herbst');
    cam(g, n);
  };
}

/** Eleven years in four pictures. In the last one they try it at the same time. */
export function jahre(s: Size): Draw {
  const order: Season[] = ['herbst', 'winter', 'fruehling', 'sommer', 'sommer'];
  const stages = new Map(order.map((x) => [x, stage(s, x)] as const));
  const b = buses();
  const c = cast(false);
  const cams = ['06:01', '06:02', '06:02', '06:03', '06:11'].map((t) => overlay(s, t));
  return (g, n) => {
    const season = order[Math.min(n.beat, 4)];
    const st = stages.get(season)!;
    const at = spots(st);
    g.drawImage(st.back, 0, 0);
    g.drawImage(n.beat >= 3 ? b.two : b.watch, at.bx, at.by);
    if (n.beat < 3) polite(g, c, st, [0, 2, 0][n.beat] + (n.still || n.bt < 1.9 ? 0 : 2));
    else {
      // Stuck: two coats, one door.
      spill(g, at.door, at.ground - 1);
      const w = n.still ? 0 : Math.round(Math.sin(n.t * 9) * 1);
      put(g, c.F.halb, at.door + 3 + w, at.step, true);
      put(g, c.N.halb, at.door - 6 - w, at.step + 2, false);
    }
    if (!n.still) fallen(g, s.W, st.road, n.t + 9, season);
    cams[Math.min(n.beat, 4)](g, n);
  };
}

/** The two notes in the handover book, one right below the other. */
export function notizen(s: Size): Draw {
  const { W, H } = s;
  const m = Math.round(W / 2);
  const low = s.portrait ? H : s.safe;
  const k = s.portrait ? Math.min(168, W - 22) : 236;
  const nh = s.portrait ? 60 : 58;
  const y0 = Math.max(8, Math.round((low - nh * 2 - 26) / 2));
  const back = layer(W, H, (p) => {
    p.each(0, 0, W, H, (x, y) => quantize(0.3 + (fbm(x * 0.02, y * 0.4, 151, 3) - 0.5) * 0.3 - Math.hypot((x - m) / W, (y - low / 2) / low) * 0.34, [C.VOID, C.S1, C.BR0, C.BR1, C.BR2], x, y));
    // An open page.
    p.rect(m - k / 2 - 14, y0 - 12, k + 28, nh * 2 + 50, C.S9).rect(m - k / 2 - 14, y0 - 12, k + 28, 1, C.WHITE).rect(m - k / 2 - 14, y0 - 12, 2, nh * 2 + 50, C.S7);
    for (let y = y0 - 4; y < y0 + nh * 2 + 36; y += 8) p.rect(m - k / 2 - 10, y, k + 20, 1, C.S8);
  });
  const slip = (who: Who) =>
    layer(k, nh, (p) => {
      const [paper, edge, light] = who === 'F' ? [C.AMBER, C.OCHRE, C.PEACH] : [C.S10, C.S8, C.WHITE];
      p.rect(0, 0, k, nh, paper).rect(0, 0, k, 2, light).rect(0, nh - 2, k, 2, edge).rect(k - 1, 0, 1, nh, edge);
      const ink = who === 'F' ? C.BR1 : C.S3;
      // Handwriting: tidy dashes, or whatever the night allows.
      for (let r = 0; r < 4; r++) {
        let x = 34;
        for (let i = 0; x < k - (r === 3 ? k * 0.45 : 16); i++) {
          const w = 6 + Math.floor(hash2(i, r, who === 'F' ? 152 : 153) * 14);
          for (let u = 0; u < w; u++) {
            const wave = who === 'F' ? (u % 3 === 1 ? 1 : 0) : Math.round(Math.sin(u * 1.1 + i) * 1.6);
            p.rect(x + u, 13 + r * 11 - wave, 1, 2, ink);
          }
          x += w + 5;
        }
      }
      if (who === 'F') {
        p.ellipse(16, 16, 6, 6, C.BR3).ellipse(16, 16, 4, 4, C.PEACH);
        for (let a = 0; a < 8; a++) p.rect(16 + Math.cos((a * Math.PI) / 4) * 9 - 0.5, 16 + Math.sin((a * Math.PI) / 4) * 9 - 0.5, 2, 2, C.BR3);
      } else p.ellipse(16, 16, 8, 8, C.S5).ellipse(19, 14, 6.6, 6.6, C.S10);
    });
  const F = slip('F');
  const N = slip('N');
  return (g, n) => {
    g.drawImage(back, 0, 0);
    g.drawImage(F, m - Math.round(k / 2), y0 + Math.round((1 - n.ease(0, 0.7, 0.4)) * -(y0 + nh + 4)));
    const kb = n.ease(1, 0.7);
    if (kb > 0) g.drawImage(N, m - Math.round(k / 2) + 6, y0 + nh + 8 + Math.round((1 - kb) * (H - y0 - nh)));
  };
}

/** The last morning: warm, and somebody is wearing a woollen cap. */
export function letzterMorgen(s: Size): Draw {
  const st = stage(s, 'sommer');
  const at = spots(st);
  const b = buses();
  const c = cast(true);
  const cams = [overlay(s, '27.06. 05:59'), overlay(s, 'ZOOM 2X')];
  return (g, n) => {
    const come = n.ease(0, 2.2, 0.3);
    const scene = () => {
      g.drawImage(st.back, 0, 0);
      const x = at.bx + Math.round((1 - come) * (s.W - at.bx + 20));
      g.drawImage(come < 1 ? b.shut : b.road, x, at.by);
      if (come >= 1) {
        spill(g, at.door, at.ground - 1);
        put(g, c.F.da, at.door + 1, at.step, true);
      }
      const lift = n.beat < 2 ? 'da' : n.still || n.bt > 3.6 ? 'da' : n.bt > 2.4 ? 'halb' : n.bt > 0.8 ? 'bitte' : 'halb';
      put(g, c.N[lift], at.kerb - (come < 1 ? 8 : 0), at.ground, false);
    };
    if (n.beat < 2) scene();
    else zoom(g, s, st, scene);
    cams[n.beat < 2 ? 0 : 1](g, n);
  };
}

/** Camera 9 zooms in. Third row from below, one stitch. */
export function masche(s: Size): Draw {
  const { W, H } = s;
  const cw = 18;
  const ch = 15;
  const m = Math.round(W / 2);
  const low = s.portrait ? Math.round(H * 0.8) : s.safe - 8;
  const brim = Math.round(low - 42);
  const col = Math.floor(m / cw);
  const cx = col * cw + cw / 2;
  const row = 3;
  const ramp: Ramp = [C.S2, C.S4, C.S5, C.S7, C.S8, C.S9, C.S10, C.WHITE];
  const back = layer(W, H, (p) => {
    p.each(0, 0, W, H, (x, y) => {
      const shade = 0.86 - Math.hypot((x - m) / (W * 0.75), (y - brim + 30) / (H * 0.9)) * 0.5;
      const fuzz = (hash2(x, y, 161) - 0.5) * 0.1;
      if (y >= brim) {
        // The ribbed brim.
        const u = Math.abs(((x % 12) + 12) % 12 - 6) / 6;
        const seam = y < brim + 3 ? -0.3 : 0;
        return quantize((0.4 + Math.sqrt(1 - u * u) * 0.5 + seam + ((y >> 2) % 2) * 0.05) * shade + fuzz, ramp, x, y);
      }
      const r = Math.floor((brim - 1 - y) / ch);
      const v = ((brim - 1 - y) % ch) / ch;
      const c = Math.floor(x / cw);
      const u = ((x % cw) - cw / 2 + 0.5) / (cw / 2);
      if (c === col && r === row - 1) {
        // The dropped one: two loose threads, and a loop that hangs by itself.
        const bar = Math.abs(v - 0.28) < 0.06 || Math.abs(v - 0.72) < 0.06;
        return quantize((bar ? 0.82 : 0.12) * shade + fuzz * 0.5, ramp, x, y);
      }
      // A stitch is a V: two legs that meet at the bottom.
      const leg = Math.abs(Math.abs(u) - (0.18 + v * 0.52));
      return quantize((leg < 0.34 ? 0.98 - leg * 1.1 : 0.2) * shade + fuzz, ramp, x, y);
    });
    const yy = brim - row * ch;
    for (let a = 0; a < 60; a++) {
      const w = (a / 60) * Math.PI * 2;
      for (let q = 0; q < 3; q++) p.set(cx + Math.cos(w) * (4 + q * 0.6), yy + ch + 1 + Math.sin(w) * (5 + q * 0.6), q === 1 ? C.WHITE : C.S9);
    }
  });
  const cam = overlay(s, 'ZOOM 8X');
  const mark = layer(46, 40, (p) => {
    for (const [x, y, dx, dy] of [[0, 0, 1, 1], [45, 0, -1, 1], [0, 39, 1, -1], [45, 39, -1, -1]]) {
      p.rect(Math.min(x, x + dx * 9), y, 10, 1, C.AMBER).rect(Math.min(x, x + dx * 9), y + dy, 10, 1, C.AMBER);
      p.rect(x, Math.min(y, y + dy * 9), 1, 10, C.AMBER).rect(x + dx, Math.min(y, y + dy * 9), 1, 10, C.AMBER);
    }
  });
  return (g, n) => {
    g.drawImage(back, 0, 0);
    if (n.still || n.bt > 1.1 || n.beat > 0) if (n.still || n.beat > 0 || Math.floor(n.bt * 3) % 2 || n.bt > 2.6) g.drawImage(mark, Math.round(cx) - 23, brim - row * ch - 11);
    cam(g, n);
  };
}

/** Nobody says it. The bus leaves on time, and the bench is used for the first time. */
export function aufDerBank(s: Size): Draw {
  const early = stage(s, 'sommer');
  const late = stage(s, 'sommer', true);
  const at = spots(early);
  const b = buses();
  const c = cast(true);
  const bench = { x: early.m - 63, y: early.road - 14 };
  const both = layer(80, 60, (p) => {
    sitting(p, 28, 44, 'N', false, 2);
    sitting(p, 50, 44, 'F', true, -2);
  });
  const cams = [overlay(s, 'ZOOM 2X'), overlay(s, '27.06. 06:00'), overlay(s, '27.06. 07:12')];
  return (g, n) => {
    if (n.beat < 2) {
      const scene = () => {
        g.drawImage(early.back, 0, 0);
        const go = n.beat < 1 ? 0 : n.still ? 1 : Math.max(0, n.bt - 1.1);
        const x = at.bx + (n.beat < 1 ? 0 : n.still ? 999 : Math.round(go * go * 34));
        if (x < s.W + 10) g.drawImage(n.beat < 1 ? b.two : n.bt < 0.5 && !n.still ? b.two : b.shut, x, at.by);
        if (n.beat < 1) spill(g, at.door, at.ground - 1);
        // Both on the pavement now, face to face.
        put(g, c.F[n.beat < 1 && (n.still || n.bt > 2.2) ? 'hand' : 'da'], at.door - 8, at.ground, true);
        put(g, c.N[n.beat < 1 ? 'halb' : 'da'], at.kerb - 14, at.ground, false);
      };
      if (n.beat < 1) zoom(g, s, early, scene);
      else scene();
    } else {
      g.drawImage(late.back, 0, 0);
      g.drawImage(both, bench.x - 39, bench.y - 46);
      // A bird on the stop sign, for everybody who watches until the end.
      const bx = early.m - 24;
      const by = early.road - 77;
      fill(g, C.S2, bx, by, 4, 3);
      fill(g, C.S2, bx + (n.still || Math.floor(n.t * 1.4) % 3 ? 3 : -1), by - 2, 2, 2);
    }
    cams[Math.min(n.beat, 2)](g, n);
  };
}
