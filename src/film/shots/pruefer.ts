/**
 * How the external inspector arrives. At the bus stop there is one sign too many. Then somebody
 * rides past the front door as if it were not there, round to the back, where nobody ever looks.
 * One never sees his face, only the back of it.
 */

import { hatsOn, drawHat } from '../../art/actors/hut';
import { drawRide, RIDE, type Ride } from '../../art/actors/rad';
import { cv, kopf } from '../../art/fotos/hilfe';
import { C, RAMP } from '../../art/palette';
import { drawActor } from '../cast';
import type { Draw, Size } from '../film';
import { fbm, hash2, layer, type Pix, quantize } from '../raster';
import { clamp01, fill, fir, grass, hills, lerp, mirrored, tree, wall, type G } from '../scenery';
import { arrive, buses, leave, overlay, stage, szene } from './haltestelle';
import { UH, UW, welsUp } from './teich';

/** His bicycle, with or without him; (x, y) is the ground between the wheels. */
const BW = 84;
const BH = 88;
const BX = 40;
const BY = 82;
const radl = (r: Partial<Ride>): HTMLCanvasElement => {
  const f = drawRide(BW, BH, BX, BY, { ...RIDE, ...r });
  return cv(f.p, f.w, f.h);
};
const stelle = (g: G, img: HTMLCanvasElement, x: number, y: number): void => g.drawImage(img, Math.round(x) - BX, Math.round(y) - BY);

// ---------------------------------------------------------------- 1 · the stop, with one sign too many

export function haltZwei(s: Size): Draw {
  const wide = 130;
  const st = stage(s, 'vormittag', wide);
  const b = buses();
  const cam = overlay(s, '11:41 UHR');
  const y0 = st.road + 4;
  const seins = radl({ empty: true });
  // A pole like any other, except that it is wearing shoes.
  const px = st.m - 2;
  const pfosten = layer(16, 62, (p) => p.rect(7, 0, 2, 58, C.S6).rect(7, 0, 1, 58, C.S9).rect(3, 56, 5, 3, C.S3).rect(3, 58, 6, 1, C.S9).rect(9, 56, 5, 3, C.S3).rect(9, 58, 6, 1, C.S9).rect(4, 52, 2, 1, C.AMBER));
  const wort = ['HALT', 'DANKE!'].map((w) => { const c = document.createElement('canvas'); c.width = c.height = 41; kopf(c.getContext('2d')!, w, 20, 20, 13.4); return c; });
  const blick = s.portrait ? [-104, -104, 4, 4, -104] : [-104, -104, -34, -34, -104];
  return (g, n) => {
    const i = Math.min(n.beat, 4);
    // It turns away from the bicycles for a moment, and that is all it takes.
    const cx = st.m + lerp(blick[Math.max(0, i - 1)], blick[i], n.ease(i, i === 4 ? 1.4 : 2.2, i === 4 ? 0.1 : 0.4));
    const weg = i >= 4;
    const come = i < 2 ? 0 : i > 2 ? 1 : n.ease(2, 2.6, 0.9);
    const shut = come < 1 || (i >= 3 && (n.still || n.bt > 2.4));
    const go = i < 3 ? 0 : leave(s, st, n.bt - 3);
    g.save();
    g.translate(Math.round(s.W / 2 - cx), 0);
    szene(g, st, b, shut ? b.zu : i >= 3 ? b.froh : b.wartet, i < 2 || i > 3 || (i === 3 && n.still) ? null : arrive(st, come) - (come < 1 ? wide : 0) + go, !shut);
    if (!weg) {
      stelle(g, seins, st.m - 207, y0 + 4);
      g.drawImage(pfosten, px - 8, y0 - 55);
      const d = i === 3 && (n.still || n.bt > 1.4) ? 1 : 0;
      g.drawImage(wort[d], px - 20, y0 - 86);
    }
    g.restore();
    cam(g, n);
    // Kamera 9 blinks.
    if (n.blitz && i === 4 && !n.still && n.bt < 0.16) fill(g, C.VOID, 0, 0, s.W, s.H);
  };
}

// ---------------------------------------------------------------- 2 · round the house

const TAG = [C.S7, C.S8, C.S9, C.S9, C.S10, C.S10, C.PEACH, C.WHITE];
const WORD = 'KALIBRIERUNGSANLAGE';
/** Things along the way, measured from the left edge of the first picture. */
const W1 = { x: 60, w: 360 };
const HECKE = { x: 452, w: 176 };
const W2 = { x: 640, w: 520 };
const TEICH = 1206;
/** Seconds he needs for each stretch. */
const ZEIT = [8.4, 7.4, 5.6, 7.4];

/** The front: painted twice, with a carpet, a garland and a bell that nobody will ring. */
function vorderseite(p: Pix, gy: number, h: number): void {
  const { x, w } = W1;
  const by = gy - 22;
  const top = by - h;
  wall(p, x, top, w, h, 0.86, 401, { pw: 60, ph: 34, ramp: [C.S7, C.S8, C.S9, C.S10, C.WHITE, C.WHITE] });
  p.rect(x - 4, top - 6, w + 8, 7, C.S6).rect(x - 4, top - 6, w + 8, 1, C.S10);
  for (let i = 0; i < 5; i++) {
    const wx = x + 18 + i * 34 + (i > 2 ? 86 : 0);
    if (wx + 22 > x + w) break;
    for (let r = 0; r < Math.floor((h - 26) / 38); r++) {
      const wy = top + 14 + r * 38;
      p.block(wx - 2, wy - 2, 24, 26, C.S6, C.S9, C.S4).each(wx, wy, 20, 22, (a, b) => quantize(0.7 - (b - wy) * 0.02 + ((a + b) % 19 < 3 ? 0.2 : 0), [C.S4, C.S5, C.S6, C.S7, C.S8], a, b)).rect(wx + 9, wy, 1, 22, C.S9);
      // Flower boxes. They are painted on.
      p.rect(wx - 2, wy + 24, 24, 4, C.BR3).rect(wx - 2, wy + 24, 24, 1, C.BR4);
      for (let k = 0; k < 6; k++) p.rect(wx + k * 4, wy + 21 + (k % 2), 2, 3, k % 3 ? C.G2 : C.RED);
    }
  }
  // The glass door, all lit up, with a garland and its bell.
  const dx = x + 150;
  const dh = Math.min(64, h - 10);
  p.rect(dx - 7, by - dh - 9, 84, dh + 9, C.S3).rect(dx - 7, by - dh - 9, 84, 1, C.S8).rect(dx - 5, by - dh - 7, 80, 9, C.S1);
  p.text('KA III', dx + 24, by - dh - 5, C.AMBER);
  p.each(dx, by - dh + 4, 70, dh - 4, (a, b) => quantize(0.96 - Math.abs(a - dx - 35) * 0.008 - (by - b) * 0.004, [C.BR2, C.BR4, C.OCHRE, C.AMBER, C.PEACH, C.WHITE], a, b));
  p.rect(dx + 34, by - dh + 4, 2, dh - 4, C.S5).rect(dx + 28, by - 32, 2, 12, C.S9).rect(dx + 40, by - 32, 2, 12, C.S9);
  for (let k = 0; k < 18; k++) p.rect(dx + k * 4, by - dh + 6 + Math.round(Math.sin((k / 17) * Math.PI) * 7), 3, 3, [C.RED, C.AMBER, C.G2, C.WHITE][k % 4]);
  p.block(dx + 86, by - 40, 13, 17, C.S5, C.S9, C.S2).ellipse(dx + 92.5, by - 33, 3, 3, C.AMBER).text('?', dx + 91, by - 28, C.S9);
  // The carpet runs down to the road, straight and very red.
  for (let y = by; y < gy - 1; y++) {
    const k = (y - by) / (gy - by);
    p.rect(dx + 12 - k * 10, y, 46 + k * 20, 1, y % 3 ? C.RED : C.RED_D).rect(dx + 12 - k * 10, y, 2, 1, C.AMBER).rect(dx + 56 + k * 10, y, 2, 1, C.AMBER);
  }
}

/** The back: nobody has painted anything here, but it is all in its place. */
function rueckseite(p: Pix, gy: number, h: number): { lx: number; ly: number } {
  const { x, w } = W2;
  const by = gy - 12;
  const top = by - h;
  wall(p, x, top, w, h, 0.47, 402, { pw: 44, ph: 26, ramp: RAMP.steel });
  p.rect(x - 3, top - 4, w + 6, 5, C.S4).rect(x - 3, top - 4, w + 6, 1, C.S8);
  // Moss, rust, a drainpipe, and wires that somebody has labelled one by one.
  p.each(x, by - 26, w, 26, (a, b) => (fbm(a * 0.06, b * 0.12, 403, 3) > 0.42 + (by - b) * 0.012 ? (hash2(a, b, 403) > 0.5 ? C.G1 : C.G0) : undefined));
  p.block(x + 14, top + 1, 6, h - 1, C.S5, C.S8, C.S2).block(x + 12, top + 26, 10, 3, C.S6, C.S9, C.S3).block(x + 12, top + 58, 10, 3, C.S6, C.S9, C.S3);
  for (let k = 0; k < 4; k++) {
    p.rect(x + 24, top + 14 + k * 4, 116, 1, [C.RED_D, C.G2, C.OCHRE, C.S9][k]);
    p.rect(x + 40 + k * 22, top + 12 + k * 4, 7, 5, C.WHITE).rect(x + 41 + k * 22, top + 14 + k * 4, 5, 1, C.S6);
  }
  // One window is lit. They have been painting since last night.
  const fx = x + 60;
  const fy = top + 34;
  p.block(fx - 3, fy - 3, 62, 40, C.S4, C.S7, C.S2).each(fx, fy, 56, 34, (a, b) => quantize(0.9 - Math.hypot((a - fx - 30) / 60, (b - fy - 8) / 44) * 0.5, [C.BR2, C.BR4, C.OCHRE, C.AMBER, C.PEACH], a, b));
  p.rect(fx + 27, fy, 1, 34, C.S5);
  // The back door, with the mat.
  const tx = x + 402;
  p.block(tx - 3, by - 55, 36, 55, C.S4, C.S7, C.S2).each(tx, by - 52, 30, 52, (a, b) => quantize(0.5 + (fbm(a * 0.3, b * 0.05, 404, 2) - 0.5) * 0.3, [C.BR0, C.BR1, C.BR2, C.BR3], a, b)).rect(tx + 24, by - 28, 3, 5, C.S9);
  // Pots of paint, brushes, a ladder, and the first sheet that was too short.
  for (const [k, c] of [C.RED, C.WHITE, C.AMBER, C.G2].entries()) p.block(tx - 52 + k * 11, by - 9, 9, 9, C.S7, C.S10, C.S4).rect(tx - 52 + k * 11, by - 9, 9, 2, c).rect(tx - 50 + k * 11, by - 7, 2, 3, c);
  p.line(tx + 52, by, tx + 62, by - 58, C.BR4).line(tx + 62, by, tx + 72, by - 58, C.BR3);
  for (let k = 1; k < 7; k++) p.line(tx + 52 + k * 1.5, by - k * 8, tx + 62 + k * 1.5, by - k * 8, C.OCHRE);
  // Washing: gloves, a very large tea towel, and a sheet with a monogram.
  const wx = x + 140;
  p.line(wx, by - 40, wx + 120, by - 42, C.S9).rect(wx, by - 44, 2, 44, C.BR3).rect(wx + 120, by - 46, 2, 46, C.BR3);
  p.each(wx + 10, by - 39, 52, 31, (a, b) => (b > by - 10 + Math.sin(a * 0.3) * 1.4 ? undefined : quantize(0.86 + Math.sin(a * 0.42 + b * 0.05) * 0.12, [C.S8, C.S9, C.S10, C.WHITE], a, b))).text('R3', wx + 50, by - 17, C.RED);
  for (let k = 0; k < 2; k++) p.rect(wx + 72 + k * 12, by - 40, 7, 8, C.OCHRE).rect(wx + 72 + k * 12, by - 33, 2, 4, C.OCHRE).rect(wx + 75 + k * 12, by - 33, 1, 5, C.OCHRE).rect(wx + 77 + k * 12, by - 33, 2, 3, C.OCHRE);
  p.rect(wx + 100, by - 41, 13, 20, C.RED).rect(wx + 103, by - 41, 2, 20, C.WHITE).rect(wx + 108, by - 41, 2, 20, C.WHITE);
  // The big letters, seen from the side nobody ever sees.
  const k = 3;
  const lw = WORD.length * 4 * k;
  const lx = x + 214;
  const ly = top - 26;
  for (let i = 0; i <= 9; i++) {
    const sx = lx + (i * lw) / 9;
    p.rect(sx, ly - 2, 2, 26, C.S6).rect(sx, ly - 2, 1, 26, C.S9).line(sx, ly + 20, sx + 12, ly + 6, C.S5);
  }
  p.rect(lx - 4, ly + 4, lw + 8, 2, C.S5).rect(lx - 4, ly + 4, lw + 8, 1, C.S8).rect(lx - 4, ly + 12, lw + 8, 2, C.S5).rect(lx - 4, ly + 12, lw + 8, 1, C.S8);
  mirrored(p, WORD, lx + 1, ly + 1, C.VOID, k);
  mirrored(p, WORD, lx, ly, C.S7, k);
  for (let i = 0; i < 34; i++) p.set(lx + hash2(i, 1, 405) * lw, ly + 2 + hash2(i, 2, 405) * 12, hash2(i, 3, 405) > 0.5 ? C.OCHRE : C.S10);
  // Wire, wire, and one shoelace with a bow in it.
  for (const i of [2, 6]) for (let q = 0; q < 5; q++) p.line(lx + i * 24 + q * 2, ly + 3, lx + i * 24 + 3 + q * 2, ly + 14, C.S9);
  // The bow, a little larger than it needs to be. It has to hold a U.
  const bx = lx + 126;
  const by2 = ly + 8;
  p.rect(bx - 6, ly + 4, 13, 2, C.RED).rect(bx - 6, ly + 4, 13, 1, C.SALMON).line(bx - 1, by2 + 1, bx - 7, by2 + 14, C.SALMON).line(bx, by2 + 1, bx - 6, by2 + 14, C.RED).line(bx + 1, by2 + 1, bx + 6, by2 + 12, C.SALMON).line(bx + 2, by2 + 1, bx + 7, by2 + 12, C.RED);
  for (const d of [-1, 1]) p.ellipse(bx + d * 6, by2 + 1, 6, 3.6, C.VOID).ellipse(bx + d * 6, by2 + 1, 5.2, 2.9, C.RED).ellipse(bx + d * 6.4, by2 + 1, 2.4, 1, C.S4);
  p.rect(bx - 2, by2 - 1, 5, 5, C.VOID).rect(bx - 1, by2, 3, 3, C.SALMON);
  return { lx, ly };
}

export function hintenherum(s: Size): Draw {
  const { W, H, portrait } = s;
  const gy = Math.round(portrait ? H * 0.76 : s.safe - 14);
  const rx = Math.round(W * (portrait ? 0.4 : 0.38));
  // Where he is at the end of each beat, in dots along the way. He stops next to the catfish, not in front of it.
  // The first stop depends on the width of the picture: he stands between the two signs (EINGANG ends at 398, HIER
  // begins at 486), not with his head in front of one of them.
  const ZIEL = [442 - rx, 590, 820, TEICH + 70 - rx - 38];
  const L = ZIEL[3] + W + 4;
  const hv = Math.min(portrait ? 136 : 96, gy - 54);
  const hr = Math.min(portrait ? 112 : 78, gy - 66);
  const fern = layer(W + 260, H, (p) => {
    p.each(0, 0, p.w, gy, (x, y) => {
      const cloud = Math.max(0, fbm(x * 0.012, y * 0.045, 411, 4) - 0.45);
      return quantize(0.2 + (y / gy) * 0.46 + cloud * 1.1, TAG, x, y);
    });
    hills(p, gy - 46, 36, 0.011, 412, 0.84, { rim: 0.08 });
    const t = hills(p, gy - 18, 26, 0.016, 413, 0.58, { rim: 0.12 });
    for (let i = 0; i < 40; i++) {
      const x = hash2(i, 1, 414) * p.w;
      fir(p, x, t(x) + 5, 16 + hash2(i, 2, 414) * 26, hash2(i, 3, 414) > 0.5 ? C.G1 : C.G0, i);
    }
  });
  const welt = layer(L, H, (p) => {
    // Lawn behind the path, with the first frost on it.
    p.each(0, gy - 24, L, 26, (x, y) => (x > TEICH + 10 ? undefined : hash2(x, y, 415) < 0.05 ? C.S10 : quantize(0.62 - (gy - y) * 0.012 + (fbm(x * 0.06, y * 0.2, 416, 3) - 0.5) * 0.6, [C.G0, C.G1, C.G2, C.G2], x, y)));
    vorderseite(p, gy, hv);
    rueckseite(p, gy, hr);
    // The way everybody is supposed to take.
    const zeig = (x: number, t1: string, w: number, links: boolean) => {
      p.rect(x + w / 2 - 1, gy - 26, 3, 24, C.BR2).rect(x + w / 2 - 1, gy - 26, 1, 24, C.BR4).rect(x - 1, gy - 43, w + 2, 17, C.VOID).block(x, gy - 42, w, 15, C.WHITE, C.WHITE, C.S8);
      p.text(t1, x + (links ? 14 : 5), gy - 37, C.RED_D);
      if (links) p.rect(x + 5, gy - 35, 6, 1, C.RED_D).rect(x + 5, gy - 36, 2, 3, C.RED_D).rect(x + 7, gy - 37, 1, 5, C.RED_D);
    };
    zeig(W1.x + 292, 'EINGANG', 46, true);
    // A hedge that has never been cut from this side, and a sign for those who go on anyway.
    p.each(HECKE.x, gy - 60, HECKE.w, 58, (x, y) => {
      const u = Math.min(x - HECKE.x, HECKE.x + HECKE.w - x) / 14;
      const v = (y - gy + 60) / 9 + fbm(x * 0.12, 2, 417, 2) * 1.4 - 0.7;
      if (Math.min(u, v) < 0.3 + (hash2(x, y, 417) - 0.5) * 0.4) return undefined;
      const k = fbm(x * 0.17, y * 0.17, 418, 3);
      return k > 0.62 ? C.MINT : k > 0.52 ? C.G2 : k > 0.4 ? C.G1 : C.G0;
    });
    zeig(HECKE.x + 34, 'HIER IST NICHTS', 69, false);
    tree(p, HECKE.x + 150, gy - 6, 92, C.BR1, 7);
    tree(p, W1.x - 34, gy - 6, 100, C.BR1, 11);
    // The pond, a little below the path.
    p.each(TEICH, gy - 34, L - TEICH, 34, (x, y) => (x < TEICH + 6 + Math.sin(y * 0.4) * 2 ? undefined : quantize(0.7 - (y - gy + 34) * 0.009 + (fbm(x * 0.03, y * 0.3, 419, 3) - 0.5) * 0.4, [C.S3, C.S4, C.G0, C.S5, C.G1, C.S7, C.S8], x, y)));
    p.rect(TEICH, gy - 35, L - TEICH, 1, C.S9);
    for (let i = 0; i < 46; i++) {
      const x = i < 14 ? TEICH + hash2(i, 1, 420) * 26 : TEICH + 150 + hash2(i, 1, 420) * (L - TEICH - 150);
      const h = 18 + hash2(i, 2, 420) * 26;
      const lean = (hash2(i, 3, 420) - 0.5) * 9;
      p.line(x, gy - 2, x + lean, gy - 2 - h, i % 3 ? C.G1 : C.OCHRE);
      if (i % 4 === 0) p.rect(x + lean - 1, gy - 4 - h, 2, 7, C.BR2);
    }
    // The path itself.
    p.each(0, gy - 2, L, H - gy + 2, (x, y) => {
      const d = y - gy + 2;
      if (d > 26 + fbm(x * 0.03, 1, 421, 2) * 8) return hash2(x, y, 422) < 0.03 ? C.S10 : quantize(0.6 - d * 0.006 + (fbm(x * 0.05, y * 0.16, 423, 3) - 0.5) * 0.6, [C.G0, C.G1, C.G2, C.G2, C.MINT], x, y);
      return quantize(0.62 - d * 0.005 + (d < 2 ? 0.12 : 0) + (fbm(x * 0.05, y * 0.3, 424, 3) - 0.5) * 0.34, [C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE, C.PEACH], x, y);
    });
    grass(p, 0, L, () => gy - 2, C.G1, 425, 5, 0.4);
  });
  const vorn = layer(L + 400, 30, (p) => {
    // Grass right in front of the camera.
    for (let i = 0; i < p.w * 0.42; i++) {
      const x = hash2(i, 1, 426) * p.w;
      const h = 6 + hash2(i, 2, 426) * 20 * (hash2(i, 5, 426) > 0.8 ? 1 : 0.5);
      p.line(x, 29, x + (hash2(i, 3, 426) - 0.5) * 8, 29 - h, hash2(i, 4, 426) > 0.5 ? C.G0 : C.S1);
    }
  });
  const wels = layer(UW, UH, (p) => welsUp(p, true));
  const schlaf = layer(UW, UH, (p) => welsUp(p, false));
  const licht = W2.x + 60;

  // The wheel has sixteen positions that look different; the pedals go half as fast.
  const FR = 16;
  const fahrt = Array.from({ length: FR }, (_, i) => radl({ turn: (i / FR) * ((Math.PI * 2) / 7) * 3, pedal: (i / FR) * Math.PI * 2, hinten: true, bob: i % 8 < 4 ? 0 : 1, lean: 0.25 }));
  const halt = [0, 1, 2].map((i) => radl({ stand: true, hinten: true, tilt: [-0.9, -0.5, 0.9][i], wave: i === 1 ? 1 : 0, lean: -0.2 }));

  let pos: number | null = null;
  let last = 0;
  return (g, n) => {
    const i = Math.min(n.beat, 3);
    const from = i ? ZIEL[i - 1] : 0;
    if (pos === null || n.still) pos = n.still ? ZIEL[i] : from + (ZIEL[i] - from) * clamp01(n.bt / ZEIT[i]);
    else {
      const dt = Math.min(0.1, Math.max(0, n.t - last));
      // Whoever reads faster than he rides makes him pedal harder.
      const v = pos < from ? 130 : (ZIEL[i] - from) / ZEIT[i];
      pos = Math.min(ZIEL[i], pos + v * dt);
    }
    last = n.t;
    const x = Math.round(pos);
    const steht = pos >= ZIEL[i] && i >= 2;
    g.drawImage(fern, -Math.round(pos * 0.16), 0);
    // Behind the lit window: the last coat.
    g.drawImage(welt, -x, 0);
    if (licht - x > -70 && licht - x < W) {
      g.save();
      g.beginPath();
      g.rect(licht - x, gy - 12 - hr + 34, 56, 34);
      g.clip();
      const y = gy - 12 - hr + 34;
      drawActor(g, 'r3mi', 'press_ne', n.still ? 0 : n.t, licht - x + 16, y + 45 + (n.still ? 0 : Math.round(Math.sin(n.t * 5))), -1);
      drawActor(g, 'zottl', 'idle_nw', n.still ? 0 : n.t, licht - x + 42, y + 41, -1);
      g.restore();
    }
    // The catfish has heard the bell and comes up.
    const auf = i < 3 ? 0 : n.still ? 1 : clamp01((pos - ZIEL[2] - 90) / 130);
    if (auf > 0) {
      const wx = TEICH + 70 - x;
      const wy = gy - 34 + Math.round((1 - auf * auf * (3 - 2 * auf)) * 60) - 24;
      g.save();
      g.beginPath();
      g.rect(0, 0, W, gy - 4);
      g.clip();
      const nickt = steht && !n.still && n.bt % 2.6 < 0.5 ? 2 : 0;
      g.drawImage(nickt ? schlaf : wels, wx, wy + nickt);
      if (hatsOn()) drawHat(g, 'wels', { tilt: 0.06, sway: 0, fall: 1, grow: 1 }, wx + 46, wy + 8 + nickt, 0);
      g.restore();
      for (let r = 0; r < 3; r++) fill(g, C.S9, wx - 6 - r * 5 + Math.sin(n.t * 1.4 + r) * 2, gy - 8 + r * 2, 118 + r * 10, 1);
    }
    const f = Math.floor((((pos / 26) % 1) + 1) * FR) % FR;
    if (!steht) stelle(g, fahrt[f], rx, gy + 9);
    else stelle(g, halt[i === 2 ? (n.bt - ZEIT[2] > 2.2 ? 1 : 0) : 2 - (n.still || n.bt % 2.6 > 0.5 ? 1 : 0) * 2], rx, gy + 9);
    g.drawImage(vorn, -Math.round(pos * 1.5) % 1200, H - 30);
  };
}

// ---------------------------------------------------------------- 3 · the back of a round sign

export function fussmatte(s: Size): Draw {
  const { W, H, portrait } = s;
  // Everything at double size: the camera stands right behind him.
  const w = Math.ceil(W / 2);
  const h = Math.ceil(H / 2);
  const by = Math.round((portrait ? H * 0.68 : s.safe - 26) / 2);
  const m = Math.round(w * 0.5);
  const wand = layer(w, h, (p) => {
    wall(p, 0, 0, w, by, 0.46, 402, { pw: 44, ph: 26, ramp: RAMP.steel });
    p.each(0, by - 24, w, 24, (a, b) => (fbm(a * 0.06, b * 0.12, 431, 3) > 0.46 + (by - b) * 0.014 ? (hash2(a, b, 431) > 0.5 ? C.G1 : C.G0) : undefined));
    // The door stands open. Inside it is dark, and somewhere far away somebody is hammering.
    const dh = Math.min(84, by - 4);
    p.block(m - 24, by - dh - 4, 48, dh + 4, C.S4, C.S7, C.S2).each(m - 20, by - dh, 40, dh, (a, b) => quantize(0.3 + (b - by + dh) * 0.003 - Math.abs(a - m) * 0.009, [C.VOID, C.S1, C.S2, C.S3], a, b));
    p.rect(m - 4, by - dh + 20, 9, 16, C.BR3).rect(m - 4, by - dh + 20, 9, 1, C.OCHRE).rect(m - 3, by - dh + 36, 7, 1, C.BR2);
    p.block(m - 41, by - dh, 17, dh, C.BR2, C.BR4, C.BR0).rect(m - 38, by - 40, 3, 5, C.S9);
    const px = Math.min(m + 32, w - 44);
    p.rect(px - 1, by - 63, 43, 15, C.VOID).block(px, by - 62, 41, 13, C.S9, C.WHITE, C.S6).text('PERSONAL', px + 5, by - 58, C.S3);
    p.each(0, by, w, h - by, (x, y) => quantize(0.56 - (y - by) * 0.008 + (fbm(x * 0.07, y * 0.2, 432, 3) - 0.5) * 0.34, [C.S3, C.S4, C.S5, C.S6, C.S7], x, y));
    // The mat, meant for people who are leaving.
    p.each(m - 27, by + 6, 54, 15, (x, y) => (hash2(x, y, 433) > 0.8 ? C.BR3 : y === by + 6 ? C.BR4 : C.BR2)).rect(m - 28, by + 21, 56, 1, C.VOID).text('TSCHÜSS', m - 14, by + 11, C.PEACH);
  });
  const seins = radl({ empty: true });
  // And very close: grey steel, two bolts, and a small white plate.
  const R = Math.round(Math.min(W, s.safe) * 0.44);
  const mx = Math.round(W / 2);
  const my = Math.round((portrait ? H : s.safe) / 2) + 2;
  const scheibe = layer(W, H, (p) => {
    p.each(0, 0, W, H, (x, y) => quantize(0.24 + (fbm(x * 0.02, y * 0.03, 434, 3) - 0.5) * 0.2, [C.VOID, C.S1, C.S2], x, y));
    p.each(mx - R - 8, my - R - 4, R * 2 + 14, R * 2 + 10, (x, y) => (Math.hypot(x - mx + 6, y - my - 3) < R ? C.S4 : undefined));
    p.each(mx - R - 2, my - R - 2, R * 2 + 4, R * 2 + 4, (x, y) => {
      const nx = (x + 0.5 - mx) / R;
      const ny = (y + 0.5 - my) / R;
      const d = Math.hypot(nx, ny);
      if (d > 1.012) return undefined;
      if (d > 0.985) return C.VOID;
      if (d > 0.94) return nx + ny < 0 ? C.S10 : C.S6;
      if (d > 0.92) return nx + ny < 0 ? C.S6 : C.S9;
      return quantize(0.62 - (nx * 0.3 + ny * 0.42) + (fbm(x * 0.4, y * 0.03, 435, 3) - 0.5) * 0.16, [C.S5, C.S6, C.S7, C.S8, C.S9, C.S10], x, y);
    });
    // Two clamps that hold the sign, and scratches of many years.
    for (const dy of [-0.62, 0.62]) p.block(mx - 26, my + R * dy - 5, 52, 10, C.S6, C.S9, C.S3).ellipse(mx - 18, my + R * dy, 3.4, 3.4, C.S3).ellipse(mx - 18.6, my + R * dy - 0.6, 2.4, 2.4, C.S10).ellipse(mx + 18, my + R * dy, 3.4, 3.4, C.S3).ellipse(mx + 17.4, my + R * dy - 0.6, 2.4, 2.4, C.S10);
    for (let i = 0; i < 9; i++) {
      const a = hash2(i, 1, 436) * 6.3;
      const r = R * (0.5 + hash2(i, 2, 436) * 0.36);
      p.line(mx + Math.cos(a) * r, my + Math.sin(a) * r, mx + Math.cos(a) * r + 5, my + Math.sin(a) * r + 3, C.S9);
    }
  });
  const platte = (zeilen: string[], k: number): HTMLCanvasElement =>
    layer(134, 68, (p) => {
      p.rect(0, 0, 134, 68, C.VOID).rect(1, 1, 132, 66, C.S9).rect(2, 2, 130, 63, C.WHITE).rect(2, 65, 130, 1, C.S10);
      for (const [x, y] of [[5, 5], [127, 5], [5, 61], [127, 61]]) p.rect(x, y, 2, 2, C.S7);
      zeilen.forEach((z, i) => {
        const b = [...z].length * 4 * k - k;
        p.text(z, Math.round(67 - b / 2), Math.round(34 + (i - (zeilen.length - 1) / 2) * (6 * k + 1) - 2.5 * k), C.S2, k);
      });
    });
  const karten = [platte(['B. W.'], 5), platte(['BITTE', 'WENDEN'], 5)];
  return (g, n) => {
    g.imageSmoothingEnabled = false;
    if (n.beat < 2) {
      g.save();
      g.scale(2, 2);
      g.drawImage(wand, 0, 0);
      stelle(g, seins, m - 66, by + 8);
      // Left, right, left, right. Very thoroughly.
      const putzt = n.beat === 1 && !n.still && n.bt > 0.4 && n.bt < 3.4;
      const dx = putzt ? Math.round(Math.sin(n.bt * 9) * 2) : 0;
      // In the still version he waits beside the mat for the first caption: it is about the word on it.
      const k = n.beat ? 1 : n.still ? 0 : n.ease(0, 2.6, 3.2);
      drawActor(g, 'pruefer', k > 0 && k < 1 ? 'walk_ne' : 'idle_ne', n.still ? 0 : n.t, lerp(m - 34, m + 1, k) + dx, by + 18 - 1);
      g.restore();
      return;
    }
    g.drawImage(scheibe, 0, 0);
    // The plate turns round. It says exactly what it said before, only in full.
    const q = n.still ? 1 : clamp01((n.bt - 1.5) / 0.44);
    const breit = Math.max(2, Math.round(Math.abs(Math.cos(q * Math.PI)) * 134));
    g.drawImage(karten[q < 0.5 ? 0 : 1], mx - Math.floor(breit / 2), my - 34, breit, 68);
  };
}
