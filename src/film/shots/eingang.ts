/** The front door, twice: wide open the first time, full of scaffolding the second. */

import { C, RAMP } from '../../art/palette';
import { drawActor, drawPlayer } from '../cast';
import { fbm, hash2, layer, quantize, type Pix } from '../raster';
import { clamp01, cone, fill, hazard, lerp, sky, wall, wallLamp } from '../scenery';
import type { Draw, Size } from '../film';

const DW = 74;
const DH = 76;
const NAME = 'KALIBRIERUNGSANLAGE';

interface Front {
  /** World width, ground line, centre of the door. */
  w: number;
  gy: number;
  cx: number;
  top: number;
}

function frame(s: Size, wide: boolean): Front {
  return { w: wide ? s.W * 2 : s.W, gy: Math.round(s.portrait ? s.H * 0.66 : s.safe - 40), cx: Math.round(s.W * 0.5), top: Math.round(s.H * (s.portrait ? 0.14 : 0.07)) };
}

/** One door window, 28×34, with everything that has been put down behind it "just for a moment". */
function stuffed(p: Pix, x0: number, y0: number, which: 0 | 1): void {
  const w = 28;
  const h = 34;
  p.rect(x0 - 1, y0 - 1, w + 2, h + 2, C.S1);
  // One work lamp somewhere in the pile.
  p.each(x0, y0, w, h, (x, y) => quantize(0.86 - Math.hypot((x - x0 - (which ? 7 : 19)) / 26, (y - y0 - 9) / 30) * 0.7, [12, 13, 15, 16, 26], x, y));
  const put = (x: number, y: number, pw: number, ph: number, c: number) => {
    for (let j = 0; j < ph; j++) for (let i = 0; i < pw; i++) if (x + i >= 0 && x + i < w && y + j >= 0 && y + j < h) p.set(x0 + x + i, y0 + y + j, c);
  };
  if (which === 0) {
    // A ladder, planks, rolled-up carpet.
    for (let i = 0; i < 40; i++) {
      const x = Math.round(3 + i * 0.32);
      put(x, h - i, 2, 1, C.S1);
      put(x + 10, h - i, 2, 1, C.S1);
      if (i % 6 === 3) put(x, h - i, 11, 1, C.S1);
    }
    put(0, 3, 4, h, C.BR1);
    put(0, 3, 1, h, C.BR3);
    put(23, 8, 5, h, C.RED_D);
    put(23, 8, 5, 2, C.SALMON);
    put(8, 25, 15, 9, C.S2);
    put(8, 25, 15, 1, C.S6);
    put(12, 20, 7, 5, C.S5);
    put(12, 20, 7, 1, C.S9);
  } else {
    // Scaffolding with buckets, and a cube with its face against the glass.
    put(3, 0, 2, h, C.S1);
    put(22, 0, 2, h, C.S1);
    put(0, 15, w, 2, C.S1);
    put(0, 14, w, 1, C.BR3);
    put(6, 8, 6, 6, C.S5);
    put(6, 8, 6, 1, C.S9);
    put(14, 6, 7, 8, C.S3);
    put(14, 6, 7, 1, C.OCHRE);
    put(9, 19, 15, 15, C.S9);
    put(9, 19, 15, 1, C.WHITE);
    put(23, 19, 1, 15, C.S6);
    put(12, 23, 2, 3, C.S1);
    put(19, 23, 2, 3, C.S1);
    put(13, 29, 7, 1, C.S1);
    put(12, 28, 1, 1, C.S1);
    put(20, 28, 1, 1, C.S1);
  }
  // Glass.
  for (let i = 0; i < 9; i++) put(3 + i, 10 - i, 1, 1, C.PEACH);
}

function front(p: Pix, s: Size, f: Front, open: boolean): void {
  const { gy, cx, top } = f;
  sky(p, gy, 31, { stars: open ? 0.005 : 0.002, cloud: 0.5, low: 0.4 });
  const glow = (x: number, y: number) => {
    const d = Math.hypot((x - cx) / (open ? 150 : 90), (y - gy + 40) / (open ? 120 : 84));
    return 0.62 + clamp01(1 - d) * (open ? 0.75 : 0.42);
  };
  const end = open ? f.w : Math.round(s.W * 1.12);
  wall(p, 0, top, end, gy - top, 0.42, 4, { pw: 44, ph: 30, light: glow });
  p.rect(0, top - 3, end, 4, C.S6).rect(0, top - 3, end, 1, C.S8);
  p.each(0, gy - 12, end, 12, (x, y) => quantize(0.24 * glow(x, y) + (y === gy - 12 ? 0.14 : 0), RAMP.steel, x, y));
  // Name over the door, big enough for everyone who ever stood here.
  const tw = NAME.length * 8 - 2;
  p.block(cx - tw / 2 - 8, gy - DH - 32, tw + 16, 18, C.S2, C.S6, C.S1);
  p.text(NAME, Math.round(cx - tw / 2), gy - DH - 28, open ? C.PEACH : C.S9, 2);
  // Frame.
  p.block(cx - DW / 2 - 8, gy - DH - 7, DW + 16, DH + 7, C.S5, C.S8, C.S2);
  hazard(p, cx - DW / 2 - 6, gy - DH + 6, 4, DH - 6, open ? 1 : 0.6);
  hazard(p, cx + DW / 2 + 2, gy - DH + 6, 4, DH - 6, open ? 1 : 0.6);
  if (open) {
    // A lit corridor that goes on and on.
    p.each(cx - DW / 2, gy - DH, DW, DH, (x, y) => {
      const u = (x + 0.5 - cx) / (DW / 2);
      const v = (y + 0.5 - (gy - DH * 0.56)) / (DH * 0.56);
      const m = Math.max(Math.abs(u), v > 0 ? v / 0.8 : -v);
      const wallish = Math.abs(u) >= (v > 0 ? v / 0.8 : -v);
      const rib = Math.floor(5.2 / Math.max(0.12, m)) % 2;
      return quantize(0.98 - m * 0.42 - (rib ? 0.07 : 0) - (wallish ? 0.05 : 0) + (v < 0 && Math.abs(u) < 0.16 ? 0.3 : 0), [13, 15, 16, 26, 20, 27], x, y);
    });
  } else {
    // Closed leaves with small windows; behind them: planks, ladders, half a scaffold.
    p.each(cx - DW / 2, gy - DH, DW, DH, (x, y) => {
      const m = Math.abs(x - cx + 0.5) < 1;
      return quantize(m ? 0.12 : 0.5 * glow(x, y) + (fbm(x * 0.1, y * 0.05, 6, 2) - 0.5) * 0.14 - ((y - gy) % 19 === 0 ? 0.1 : 0), RAMP.steel, x, y);
    });
    stuffed(p, cx - DW / 2 + 4, gy - DH + 9, 0);
    stuffed(p, cx + 5, gy - DH + 9, 1);
    p.rect(cx - 7, gy - 34, 3, 12, C.S9).rect(cx + 4, gy - 34, 3, 12, C.S9);
  }
  for (const d of [-1, 1]) {
    const l = wallLamp(p, cx + d * (DW / 2 + 24), gy - DH + 8, open);
    if (open) cone(p, l.x, l.y + 5, DH - 14, 26, [13, 15, 16, 26, 20], 0.5);
  }
  // Forecourt.
  p.each(0, gy, f.w, p.h - gy, (x, y) => {
    const d = (y - gy) / Math.max(1, p.h - gy);
    const row = Math.floor(Math.sqrt(d) * 7);
    const joint = Math.sqrt(d) * 7 - row < 0.07 || (x + row * 23) % 46 === 0;
    let l = 0.36 + (fbm(x * 0.05, y * 0.12, 8, 3) - 0.5) * 0.2 - (joint ? 0.1 : 0) - d * 0.12;
    if (open) l += clamp01(1 - Math.abs(x - cx) / (DW * 0.42 + d * 130)) * (1 - d * 0.8) * 0.34;
    return quantize(l, RAMP.steelDark, x, y);
  });
  if (open)
    p.each(cx - 150, gy, 300, p.h - gy, (x, y) => {
      const d = (y - gy) / Math.max(1, p.h - gy);
      const a = clamp01(1 - Math.abs(x + 0.5 - cx) / (DW * 0.45 + d * 105)) * (1 - d) * 1.15;
      return a > 0.12 && hash2(x, y, 3) * 0.2 + a > 0.5 + ((x + y) % 2) * 0.28 ? quantize(a * 0.72, [12, 13, 15, 16, 26, 20], x, y) : undefined;
    });
}

/** Barriers, the sign and R-3MI's note: the door as it has been since the summer. */
function umbau(p: Pix, f: Front): void {
  const { gy, cx } = f;
  for (const bx of [cx - 42, cx + 6]) {
    p.rect(bx + 3, gy - 16, 2, 22, C.S7).rect(bx + 32, gy - 16, 2, 22, C.S7).rect(bx, gy + 5, 9, 2, C.S4).rect(bx + 28, gy + 5, 9, 2, C.S4);
    p.each(bx, gy - 16, 37, 8, (x, y) => ((((x + y) % 12) + 12) % 12 < 6 ? C.RED_D : C.S10));
    p.rect(bx, gy - 16, 37, 1, C.WHITE);
  }
  const sx = cx - 82;
  p.rect(sx - 20, gy - 20, 3, 24, C.S5).rect(sx + 17, gy - 20, 3, 24, C.S5);
  p.block(sx - 27, gy - 50, 54, 33, C.OCHRE, C.AMBER, C.BR1);
  p.text('UMBAU', sx - 19, gy - 46, C.BR0, 2).text('BITTE HINTEN', sx - 23, gy - 33, C.BR0).text('HERUM', sx - 10, gy - 26, C.BR0);
  const zx = cx + 52;
  p.rect(zx, gy - 46, 17, 21, C.WHITE).rect(zx, gy - 26, 17, 1, C.S8).rect(zx + 7, gy - 48, 3, 3, C.RED);
  for (let j = 0; j < 4; j++) p.rect(zx + 3, gy - 41 + j * 4, 6 + ((j * 7) % 6), 1, C.S3);
}

/**
 * The night before Kapitel 4. The same closed door as in the prologue; then somebody switches
 * the light on behind it, and a whole summer of building work is finished in thirteen hours.
 */
export function nachtschicht(s: Size): Draw {
  const f = frame(s, false);
  const { gy, cx } = f;
  /** The letterbox for applications, as far to the right as the picture allows. */
  const lx = Math.min(s.W - 20, cx + 88);
  const bg = layer(s.W, s.H, (p) => {
    front(p, s, f, false);
    umbau(p, f);
    p.rect(lx - 1, gy - 30, 3, 30, C.S5);
    p.block(lx - 10, gy - 46, 21, 16, C.OCHRE, C.AMBER, C.BR1).rect(lx - 6, gy - 42, 13, 2, C.BR0);
    p.text('POST', lx - 7, gy - 37, C.BR0);
  });
  // What one sees through the two door windows once the ladders are gone: light, and a lot of gold.
  const hell = layer(28, 34, (p) => {
    p.each(0, 0, 28, 34, (x, y) => quantize(0.98 - Math.hypot((x - 14) / 34, (y - 10) / 40) * 0.5, [16, 26, 20, 27], x, y));
    for (let i = 0; i < 9; i++) p.set(3 + i, 10 - i, C.WHITE);
  });
  const streifen = layer(50, 11, (p) => {
    p.rect(0, 0, 50, 11, C.WHITE).rect(0, 10, 50, 1, C.S8).rect(0, 0, 50, 1, C.S10);
    p.text('FERTIG', 5, 2, C.RED, 1).text('!', 31, 2, C.RED, 1);
  });
  const wx = [cx - DW / 2 + 4, cx + 5];
  const wy = gy - DH + 9;
  return (g, n) => {
    g.drawImage(bg, 0, 0);
    const t = n.still ? 0 : n.t;
    // Warning lamps on the barriers.
    const b = Math.floor(t * 1.6) % 2;
    fill(g, b ? C.AMBER : C.BR3, cx - 26, gy - 21, 5, 5);
    fill(g, b ? C.BR3 : C.AMBER, cx + 22, gy - 21, 5, 5);
    // Beat 3: light behind the door, and people who carry things past the windows.
    const an = n.beat > 3 ? 1 : n.ease(3, 0.5, 0.9);
    if (an > 0) {
      const flacker = n.still || !n.blitz || n.beat > 3 || n.bt > 2.2 ? 1 : Math.floor(n.bt * 9) % 3 ? 1 : 0.35;
      g.globalAlpha = an * flacker;
      for (const x of wx) g.drawImage(hell, x, wy);
      g.globalAlpha = 1;
      if (flacker === 1) {
        g.save();
        g.beginPath();
        for (const x of wx) g.rect(x, wy, 28, 34);
        g.clip();
        // A ladder on its way out, a head with an antenna, and a wide one with two beaks.
        const zug = n.still ? 20 : ((t * 17) % 150) - 30;
        fill(g, C.S1, wx[0] + zug, wy + 6, 44, 2);
        fill(g, C.S1, wx[0] + zug, wy + 13, 44, 2);
        for (let i = 0; i < 6; i++) fill(g, C.S1, wx[0] + zug + 4 + i * 7, wy + 6, 2, 8);
        fill(g, C.S1, wx[0] + zug + 18, wy + 15, 9, 19);
        fill(g, C.S1, wx[0] + zug + 21, wy + 11, 1, 5);
        const quer = n.still ? 58 : 118 - ((t * 11) % 170);
        fill(g, C.S1, wx[0] + quer, wy + 20, 16, 14);
        fill(g, C.S1, wx[0] + quer - 2, wy + 24, 3, 2);
        fill(g, C.S1, wx[0] + quer + 15, wy + 24, 3, 2);
        g.restore();
      }
    }
    // The sign gets a strip of paper across it, a little crooked.
    if (n.beat > 3 || (n.beat === 3 && (n.still || n.bt > 5))) g.drawImage(streifen, cx - 82 - 25, gy - 35);
    // Beat 4, three in the morning: R-3MI and an envelope.
    if (n.beat >= 4) {
      const k = n.still ? 1 : clamp01((n.bt - 0.6) / 3.2);
      const x = lerp(cx + 2, lx - 12, k);
      drawActor(g, 'r3mi', k < 1 ? 'walk_se' : 'press_ne', k < 1 ? t : Math.max(0, n.bt - 3.8), x, gy + 7);
      if (k < 1) fill(g, C.WHITE, Math.round(x) + 5, gy - 8, 6, 4);
    }
  };
}

/** KA-II, the last evening: the keys have changed hands, somebody goes home. */
export function abschied(s: Size): Draw {
  const f = frame(s, false);
  const bg = layer(s.W, s.H, (p) => front(p, s, f, true));
  const { gy, cx } = f;
  const reach = s.portrait ? 70 : 34;
  return (g, n) => {
    g.drawImage(bg, 0, 0);
    drawActor(g, 'r3mi', n.beat === 0 || (n.t % 5) < 3 ? 'wave_sw' : 'idle_sw', n.t, cx - 17, gy + 5);
    drawActor(g, 'vtgm', n.beat === 1 && n.bt > 3 && !n.still ? 'nod_sw' : 'idle_sw', n.beat === 1 ? Math.max(0, n.bt - 3) : n.t, cx + 15, gy + 5);
    // Home is down to the left; one look back.
    const k = n.still ? 0.6 : clamp01(n.t / 7.5);
    const x = lerp(cx - 2, cx - s.W * 0.33, k);
    const y = gy + 14 + reach * Math.min(1, k * 1.5);
    const stand = k >= 1 || n.still;
    drawPlayer(g, x, y, stand ? 'NE' : 'SW', stand ? 'idle' : 'walk', stand ? n.t * 2 : n.t * 8, 0.98);
  };
}

/** The same door now. The world goes on to the right, round the back of the house. */
export function eingang(s: Size): Draw {
  const f = frame(s, true);
  const { gy, cx, top } = f;
  const back = Math.round(s.W * 1.12);
  const bg = layer(f.w, s.H, (p) => {
    front(p, s, f, false);
    // Round the corner nothing has been painted for visitors: brick, pipes, cables.
    wall(p, back, top + 14, f.w - back, gy - top - 14, 0.3, 14, { pw: 18, ph: 9, ramp: [0, 1, 2, 11, 3, 12, 5, 13] });
    p.rect(back - 6, top - 3, 6, gy - top + 3, C.S7).rect(back - 1, top, 1, gy - top, C.S2).rect(back, top + 11, f.w - back, 4, C.S5);
    for (const [y, h, a, b, c] of [[24, 9, C.S8, C.S6, C.S3], [38, 6, C.BR4, C.BR2, C.BR0], [48, 11, C.S6, C.S5, C.S2]] as const) {
      p.rect(back, top + y, f.w - back, h, b).rect(back, top + y, f.w - back, 2, a).rect(back, top + y + h - 2, f.w - back, 2, c);
      for (let x = back + 24; x < f.w; x += 58) p.rect(x, top + y - 1, 5, h + 2, b).rect(x, top + y - 1, 1, h + 2, a).rect(x + 5, top + y, 1, h, C.S1);
    }
    for (let i = 0; i < 4; i++) for (let x = back; x < f.w; x++) p.set(x, top + 64 + i * 2 + Math.round(Math.abs(Math.sin((x - back) * 0.035 + i * 0.14)) * 9), i === 1 ? C.RED_D : i === 3 ? C.S6 : C.S1);
    // Down pipe, meter box, a door nobody has used in years.
    const q = back + Math.round(s.W * 0.2);
    p.rect(q, top + 30, 9, gy - top - 30, C.S6).rect(q, top + 30, 2, gy - top - 30, C.S8).rect(q - 2, gy - 34, 13, 4, C.S7);
    p.block(q + 26, gy - 46, 26, 32, C.S5, C.S7, C.S2).rect(q + 31, gy - 41, 16, 9, C.S1).rect(q + 33, gy - 39, 5, 1, C.MINT).text('!', q + 38, gy - 27, C.AMBER, 1);
    for (const lx of [back + 30, back + Math.round(s.W * 0.52)]) {
      const l = wallLamp(p, lx, gy - 62, true);
      cone(p, l.x, l.y + 5, 56, 26, [12, 13, 15, 16, 26], 0.55);
    }
    // Arrow in fresh paint: this way, please.
    const ax = Math.round(s.W * 0.86);
    p.block(ax - 26, gy - 52, 58, 17, C.BR4, C.AMBER, C.BR1).text('WARTUNG', ax - 21, gy - 46, C.BR0).rect(ax + 12, gy - 45, 11, 2, C.BR0);
    for (let i = 0; i < 4; i++) p.rect(ax + 19 + i, gy - 47 + i, 1, 7 - i * 2, C.BR0);
    umbau(p, f);
    // Puddles keep a bit of the lamps.
    for (const [ux, uy, uw] of [[cx - 80, 16, 40], [cx + 70, 26, 54], [back + 40, 14, 46], [back + s.W * 0.55, 28, 50]] as const)
      p.each(ux, gy + uy - 5, uw, 10, (x, y) => (((x - ux - uw / 2) / (uw / 2)) ** 2 + ((y - gy - uy) / 5) ** 2 < 1 ? ((y - gy - uy + 40) % 4 === 0 && hash2(x >> 3, y, 5) > 0.45 ? C.S6 : C.S2) : undefined));
  });
  return (g, n) => {
    const go = n.ease(3, 5.5, 0.4);
    const x0 = cx - (s.portrait ? 26 : 44);
    const px = lerp(x0, back + s.W * 0.42, go);
    const cam = Math.round(Math.max(0, Math.min(f.w - s.W, px - s.W * 0.5)) * clamp01(go * 6));
    g.drawImage(bg, -cam, 0);
    // Warning lamps on the barriers.
    const b = Math.floor(n.t * 1.6) % 2;
    fill(g, b ? C.AMBER : C.BR3, cx - 26 - cam, gy - 21, 5, 5);
    fill(g, b ? C.BR3 : C.AMBER, cx + 22 - cam, gy - 21, 5, 5);
    const moving = go > 0 && go < 1;
    drawPlayer(g, px - cam, gy + (s.portrait ? 30 : 26), moving ? 'E' : go >= 1 ? 'E' : 'N', moving ? 'walk' : 'idle', moving ? n.t * 9 : n.t * 2, 0.8);
  };
}
