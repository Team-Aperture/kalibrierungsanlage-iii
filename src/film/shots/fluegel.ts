/** Flügel C from outside: breakfast with a view of it, the way down through the wet grass, the locked door, and the same windows at night. */

import { C, RAMP } from '../../art/palette';
import { drawActor, drawPlayer } from '../cast';
import { bayer, fbm, hash2, layer, quantize, type Pix } from '../raster';
import { clamp01, fill, fir, hills, lerp, moon, wall, wallLamp } from '../scenery';
import type { Draw, Now, Size } from '../film';

const SKY_DAY = [C.S7, C.S8, C.S9, C.S9, C.S10, C.S10, C.PEACH, C.WHITE];
const SKY_NIGHT = [C.VOID, C.S1, C.S2, C.S3, C.S4, C.S5];
const WORD = 'KALIBRIERUNGSANLAGE';

function himmel(p: Pix, w: number, h: number, night: boolean, warmX: number): void {
  p.each(0, 0, w, h, (x, y) => {
    const v = y / h;
    const cloud = Math.max(0, fbm(x * 0.013, y * 0.05, night ? 141 : 131, 4) - 0.46);
    if (night) {
      if (v < 0.75 && cloud < 0.03 && hash2(x, y, 141) < 0.004) return hash2(y, x, 141) > 0.6 ? C.WHITE : C.S8;
      return quantize(0.12 + v * v * 0.55 + cloud * 0.5, SKY_NIGHT, x, y);
    }
    const warm = Math.max(0, 1 - Math.hypot((x - warmX) / (w * 0.55), (y - h) / (h * 0.8)));
    return quantize(0.14 + v * 0.5 + warm * 0.34 + cloud * 1.1, SKY_DAY, x, y);
  });
}

/** The big house up on the slope, small, with its nineteen letters. */
function oben(p: Pix, x: number, y: number, k: number, night: boolean): void {
  const sw = WORD.length * 4 * k - k;
  const w = sw + 26;
  p.each(x - w / 2, y - 22, w, 30, (px, py) => quantize((night ? 0.16 : 0.78) + (py < y - 20 ? 0.2 : 0) + (fbm(px * 0.08, py * 0.08, 132, 2) - 0.5) * 0.1 - ((px - x) % 17 === 0 ? 0.06 : 0), RAMP.steelDark, px, py));
  for (let i = 0; i < Math.floor(w / 9) - 1; i++) for (let r = 0; r < 2; r++) if (hash2(i, r, 133) > 0.4) p.rect(x - w / 2 + 5 + i * 9, y - 16 + r * 9, 4, 4, night ? (hash2(r, i, 133) > 0.5 ? C.AMBER : C.S2) : C.S4);
  if (night) p.glow(x, y - 26, sw * 0.62, 22, [C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE], 0.65);
  for (let i = 0; i <= 6; i++) p.rect(x - sw / 2 + (i * sw) / 6, y - 26, 1, 5, night ? C.S5 : C.S4);
  p.text(WORD, Math.round(x - sw / 2), y - 25 - 5 * k, night ? C.AMBER : C.BR1, k);
}

interface Hang {
  /** Height of the meadow at x. */
  y: (x: number) => number;
  /** Ground in front of the wing. */
  gy: number;
  /** The wing: left edge, roof. */
  x0: number;
  top: number;
}
const WINDOWS = 5;

function hang(s: Size): Hang {
  const gy = Math.round(s.portrait ? s.H * 0.8 : s.safe - 14);
  const x0 = Math.round(s.W * (s.portrait ? 0.3 : 0.4));
  const top = gy - (s.portrait ? 62 : 60);
  const up = Math.round(s.portrait ? s.H * 0.3 : 58);
  return { gy, x0, top, y: (x) => Math.round(gy - up * Math.pow(clamp01((x0 + 6 - x) / (x0 + 6)), 1.25)) };
}

/** What shines through the five windows at the end, one colour per generation. */
const GLOW: Array<[ramp: number[], c: number, hi: number]> = [
  [[C.G0, C.G1, C.G2, C.MINT], C.G2, C.MINT],
  [[C.BR1, C.BR3, C.OCHRE, C.AMBER], C.OCHRE, C.PEACH],
  [[C.RED_D, C.RED, C.SALMON, C.PEACH], C.RED, C.CYAN],
  [[C.S3, C.S5, C.S7, C.CYAN], C.S7, C.WHITE],
  [[C.BR2, C.RED, C.AMBER, C.PEACH], C.AMBER, C.WHITE],
];

function winRect(s: Size, h: Hang, i: number): { x: number; y: number; w: number; h: number } {
  const step = Math.floor((s.W - h.x0 - 58) / WINDOWS);
  return { x: h.x0 + 52 + i * step, y: h.top + 17, w: Math.min(18, step - 6), h: 21 };
}
const TVWIN = (h: Hang) => ({ x: h.x0 + 5, y: h.top + 14, w: 17, h: 26 });
const DOOR = (h: Hang) => ({ x: h.x0 + 29, y: h.gy - 38, w: 17, h: 38 });

/** The wing itself: low, long, brick at the foot, and a sign that was only meant for a while. */
function wing(p: Pix, s: Size, h: Hang, night: boolean): void {
  const w = s.W - h.x0;
  const v = night ? 0.2 : 0.74;
  wall(p, h.x0, h.top, w, h.gy - h.top, v, 134, { pw: 38, ph: 24, ramp: RAMP.steel });
  p.rect(h.x0 - 3, h.top - 4, w + 3, 5, night ? C.S3 : C.S7).rect(h.x0 - 3, h.top - 4, w + 3, 1, night ? C.S6 : C.S10);
  // Moss on the roof, stains below it, ivy up the corner.
  for (let x = h.x0; x < s.W; x++) {
    if (hash2(x >> 2, 1, 135) > 0.62) p.rect(x, h.top - 5, 1, 1 + Math.floor(hash2(x, 2, 135) * 2), night ? C.G0 : C.G1);
    if (hash2(x, 3, 135) > 0.86) p.rect(x, h.top + 2, 1, 4 + hash2(x, 4, 135) * 18, night ? C.S2 : C.S5);
  }
  p.each(h.x0, h.gy - 9, w, 9, (x, y) => ((y - h.gy) % 3 === 0 || (x + ((y - h.gy) % 6 < -2 ? 4 : 0)) % 9 === 0 ? (night ? C.S1 : C.BR1) : night ? C.BR0 : C.BR2));
  p.each(h.x0 - 3, h.top + 6, 22, h.gy - h.top - 6, (x, y) => (fbm(x * 0.3, y * 0.14, 136, 3) > 0.42 + ((x - h.x0 + 3) / 22) * 0.34 + (h.gy - y) * 0.0012 ? (hash2(x, y, 136) > 0.6 ? (night ? C.G1 : C.G2) : night ? C.G0 : C.G1) : undefined));
  const pane = (x: number, y: number, ww: number, hh: number) => {
    p.block(x - 2, y - 2, ww + 4, hh + 4, night ? C.S4 : C.S8, night ? C.S6 : C.S10, night ? C.S1 : C.S4);
    p.grad(x, y, ww, hh, [C.S1, C.S2, C.S3, night ? C.S3 : C.S5], 1, 0);
    p.rect(x + ww / 2, y, 1, hh, night ? C.S4 : C.S7).rect(x, y + hh / 2, ww, 1, night ? C.S4 : C.S7);
  };
  for (let i = 0; i < WINDOWS; i++) {
    const r = winRect(s, h, i);
    pane(r.x, r.y, r.w, r.h);
    // Blinds, half down, each a bit differently.
    if (!night) for (let k = 0; k < 4 + ((i * 7) % 9); k += 2) p.rect(r.x, r.y + k, r.w, 1, C.S6);
  }
  const t = TVWIN(h);
  pane(t.x, t.y, t.w, t.h);
  const d = DOOR(h);
  p.block(d.x - 3, d.y - 3, d.w + 6, d.h + 3, night ? C.S3 : C.S6, night ? C.S5 : C.S9, night ? C.S1 : C.S3);
  p.rect(d.x, d.y, d.w, d.h, night ? C.BR1 : C.BR3).rect(d.x, d.y, d.w, 1, night ? C.BR2 : C.BR4).rect(d.x + d.w - 5, d.y + 19, 2, 4, C.AMBER);
  p.rect(d.x + 1, h.top + 3, 15, 9, night ? C.S1 : C.S2).text('C', d.x + 7, h.top + 5, night ? C.S6 : C.S10);
}

function wiesengrund(p: Pix, s: Size, h: Hang, night: boolean): void {
  const ramp = night ? [C.VOID, C.S1, C.G0, C.G1] : [C.G0, C.G1, C.G2, C.G2, C.MINT];
  for (let x = 0; x < s.W; x++) {
    const top = h.y(x);
    p.each(x, top, 1, s.H - top, (px, py) => {
      const d = (py - top) / Math.max(1, s.H - top);
      if (!night && hash2(px, py, 137) < 0.012 + d * 0.01) return hash2(py, px, 137) > 0.4 ? C.S10 : C.WHITE;
      return quantize((night ? 0.5 : 0.8) - d * 0.5 + (fbm(px * 0.05, py * 0.2, 138, 3) - 0.5) * 0.6, ramp, px, py);
    });
    if (hash2(x, 5, 137) > 0.35) p.rect(x, top - 1 - Math.floor(hash2(x, 6, 137) * 4), 1, 4, night ? C.G0 : hash2(x, 7, 137) > 0.5 ? C.G2 : C.G1);
  }
  // Three pairs of eyes have not trodden this path yet: flowers in the way.
  if (!night)
    for (let i = 0; i < 22; i++) {
      const x = hash2(i, 1, 139) * s.W;
      const y = h.y(x) + 8 + hash2(i, 2, 139) * (s.H - h.y(x) - 12);
      p.rect(x, y, 2, 2, [C.WHITE, C.AMBER, C.SALMON][i % 3]).rect(x, y + 2, 1, 3, C.G2);
    }
}

/** Where the three of them are on their way through the meadow. */
function drei(g: CanvasRenderingContext2D, n: Now, h: Hang, x: number, dir: 1 | -1, walking: boolean, o: { talk?: 'h1' | 'hatzz' | null; depth?: number; level?: number; steps?: number } = {}): void {
  const { talk = null, depth = 16, level = 0.95, steps = 0 } = o;
  const f = dir > 0 ? 'se' : 'sw';
  const bob = (k: number) => (n.still ? 0 : Math.round(Math.sin(n.t * 2.4 + k) * 1.5));
  const zig = walking && !n.still ? Math.sin(n.t * 3.1) * 12 : 0;
  const foot = (px: number) => h.y(px) + depth;
  drawActor(g, 'h1', talk === 'h1' ? `talk_${f}` : walking ? `walk_${f}` : `idle_${f}`, n.t, x - dir * 19, foot(x - dir * 19) - 9 + bob(0), steps);
  drawPlayer(g, x, foot(x), dir > 0 ? 'E' : 'W', walking ? 'walk' : 'idle', walking ? n.t * 9 : n.t * 2, level);
  const hx = x + dir * 24 + zig;
  drawActor(g, 'hatzz', talk === 'hatzz' ? `talk_${f}` : walking ? `walk_${f}` : `idle_${f}`, n.t, hx, foot(hx) - 14 + bob(2), steps);
}

export function wiese(s: Size): Draw {
  const h = hang(s);
  const { W, H } = s;
  const back = layer(W, H, (p) => {
    himmel(p, W, h.gy, false, W * 0.8);
    hills(p, h.gy - (s.portrait ? 74 : 34), 40, 0.011, 140, 0.8, { rim: 0.12 });
    oben(p, Math.round(W * (s.portrait ? 0.4 : 0.24)), h.y(W * 0.12) - (s.portrait ? 40 : 14), 1, false);
    const top = hills(p, h.gy - 22, 22, 0.017, 142, 0.56, { rim: 0.12 });
    for (let i = 0; i < 26; i++) {
      const x = h.x0 * 0.7 + hash2(i, 1, 143) * (W - h.x0 * 0.7);
      fir(p, x, top(x) + 6, 24 + hash2(i, 2, 143) * 30, hash2(i, 3, 143) > 0.5 ? C.G1 : C.G0, i);
    }
    wing(p, s, h, false);
    wiesengrund(p, s, h, false);
    // Mist that has not quite left yet.
    p.each(0, h.gy - 26, W, 40, (x, y) => (fbm(x * 0.02, y * 0.12, 144, 3) > 0.62 && bayer(x, y) < 0.28 ? C.S9 : undefined));
  });
  const end = DOOR(h).x - 12;
  return (g, n) => {
    g.drawImage(back, 0, 0);
    const k = n.ease(0, 17, 0.4);
    const x = lerp(18, end, k);
    drei(g, n, h, x, 1, k > 0 && k < 1, { talk: n.beat === 1 ? 'hatzz' : n.beat === 2 ? 'h1' : null });
  };
}

/** The same meadow at night. The windows come on one after the other. */
export function lichter(s: Size): Draw {
  const h = hang(s);
  const { W, H } = s;
  const paint = (lit: number) =>
    layer(W, H, (p) => {
      himmel(p, W, h.gy, true, 0);
      moon(p, Math.round(W * 0.82), Math.round(H * 0.14), 9);
      hills(p, h.gy - (s.portrait ? 74 : 34), 40, 0.011, 140, 0.2, { rim: 0.12 });
      oben(p, Math.round(W * (s.portrait ? 0.4 : 0.24)), h.y(W * 0.12) - (s.portrait ? 40 : 14), 1, true);
      const top = hills(p, h.gy - 22, 22, 0.017, 142, 0.14, { rim: 0.1 });
      for (let i = 0; i < 26; i++) {
        const x = h.x0 * 0.7 + hash2(i, 1, 143) * (W - h.x0 * 0.7);
        fir(p, x, top(x) + 6, 24 + hash2(i, 2, 143) * 30, hash2(i, 3, 143) > 0.5 ? C.VOID : C.S1, i);
      }
      wing(p, s, h, true);
      wiesengrund(p, s, h, true);
      for (let i = 0; i < lit; i++) {
        const r = winRect(s, h, i);
        const [ramp, c, hi] = GLOW[i];
        p.glow(r.x + r.w / 2, r.y + r.h / 2, r.w * 1.5, r.h * 1.15, ramp.slice(0, 3), 0.55);
        p.each(r.x, r.y, r.w, r.h, (x, y) => quantize(0.95 - Math.hypot((x - r.x - r.w / 2) / r.w, (y - r.y - r.h * 0.6) / r.h) * 0.8, ramp, x, y));
        p.rect(r.x + r.w / 2, r.y, 1, r.h, C.S2).rect(r.x, r.y + r.h / 2, r.w, 1, C.S2);
        p.rect(r.x + 2, r.y + 3, 2, 2, hi).rect(r.x + r.w - 5, r.y + r.h - 6, 3, 2, c);
        // Light on the grass in front of it.
        p.each(r.x - 8, h.gy, r.w + 16, 22, (x, y) => (Math.abs(x - r.x - r.w / 2) < r.w / 2 + (y - h.gy) * 0.35 && bayer(x, y) < 0.5 - (y - h.gy) * 0.02 ? ramp[1] : undefined));
      }
    });
  const layers = [0, 1, 2, 3, 4, 5].map(paint);
  const t = TVWIN(h);
  const d = DOOR(h);
  const start = d.x - 14;
  return (g, n) => {
    const lit = n.beat === 0 ? 0 : n.beat > 1 || n.still ? 5 : Math.min(5, Math.floor(n.bt / 1.05));
    g.drawImage(layers[lit], 0, 0);
    // The door stands open, and there is light behind it.
    fill(g, C.BR2, d.x, d.y, d.w, d.h);
    fill(g, C.OCHRE, d.x + 1, d.y + 2, d.w - 4, d.h - 2);
    fill(g, C.AMBER, d.x + 3, d.y + 9, d.w - 9, d.h - 9);
    // The set at the window: three dots, thinking.
    fill(g, C.G0, t.x, t.y, t.w, t.h);
    const dots = n.still ? 3 : 1 + (Math.floor(n.t * 1.4) % 3);
    for (let i = 0; i < 3; i++) fill(g, i < dots ? C.MINT : C.G1, t.x + 3 + i * 5, t.y + 12, 2, 2);
    const k = n.ease(0, 30, 0.6);
    // They stop well inside the picture: HATZZ walks 24 px ahead and speaks last.
    const x = lerp(start, 60, k);
    const talk = n.beat === 3 ? 'hatzz' : n.beat === 4 ? 'h1' : null;
    drei(g, n, h, x, -1, k > 0 && k < 1 && !talk, { talk, level: 0.62, steps: -1 });
  };
}

/** Breakfast on the roof: rusks, tea, and the wing far below. */
export function brotzeit(s: Size): Draw {
  const { W, H } = s;
  const edge = Math.round(s.portrait ? H * 0.66 : s.safe - 46);
  const m = Math.round(W * 0.5);
  const back = layer(W, H, (p) => {
    himmel(p, W, edge + 10, false, W * 0.72);
    hills(p, edge - 30, 34, 0.012, 151, 0.92, { rim: 0.08 });
    const mid = hills(p, edge - 6, 26, 0.016, 152, 0.62, { rim: 0.12 });
    for (let i = 0; i < 40; i++) {
      const x = hash2(i, 1, 153) * W;
      if (Math.abs(x - W * 0.66) < 34) continue;
      fir(p, x, mid(x) + 5, 9 + hash2(i, 2, 153) * 12, hash2(i, 3, 153) > 0.5 ? C.G1 : C.G0, i);
    }
    // The wing, as small as a matchbox from up here.
    const wx = Math.round(W * 0.66) - 32;
    const wy = edge - 26;
    p.block(wx, wy, 64, 14, C.S8, C.WHITE, C.S4);
    for (let i = 0; i < 6; i++) p.rect(wx + 5 + i * 10, wy + 4, 5, 5, C.S3);
    p.rect(wx + 5, wy + 4, 5, 5, C.S2);
    // The parapet with a blanket on it.
    p.each(0, edge, W, H - edge, (x, y) => quantize(0.72 + (y < edge + 3 ? 0.22 : 0) + (fbm(x * 0.05, y * 0.12, 154, 3) - 0.5) * 0.16 - (y - edge) * 0.003, RAMP.steel, x, y));
    const bw = Math.min(W - 30, 250);
    p.each(m - bw / 2, edge + 4, bw, 40, (x, y) => {
      const u = Math.floor((x - m + bw / 2 + (y - edge) * 0.4) / 8) % 2;
      const v = Math.floor((y - edge) / 6) % 2;
      if ((x < m - bw / 2 + 2 || x > m + bw / 2 - 3) && hash2(x, y, 155) > 0.5) return undefined;
      return u && v ? C.RED_D : u || v ? C.RED : C.SALMON;
    });
    // The tower of rusks. It has seen a structural engineer.
    const tx = m - 52;
    for (let i = 0; i < 9; i++) {
      const o = Math.round(Math.sin(i * 1.7) * 2);
      p.rect(tx + o, edge + 20 - i * 4, 26, 4, C.OCHRE).rect(tx + o, edge + 20 - i * 4, 26, 1, C.PEACH).rect(tx + o + 25, edge + 21 - i * 4, 1, 3, C.BR3);
      for (let k = 0; k < 4; k++) p.rect(tx + o + 3 + k * 6, edge + 22 - i * 4, 2, 1, C.BR4);
    }
    p.ellipse(tx + 13, edge + 27, 22, 4, C.S9).ellipse(tx + 13, edge + 26, 20, 3, C.WHITE);
    // Flask and cups.
    const fx = m + 34;
    p.block(fx, edge - 12, 13, 36, C.G1, C.G2, C.G0).rect(fx + 2, edge - 18, 9, 6, C.S9).rect(fx + 2, edge - 18, 9, 1, C.WHITE).rect(fx, edge + 2, 13, 3, C.AMBER);
    for (const [cx, c] of [[m + 58, C.CYAN], [m + 2, C.WHITE], [m + 78, C.AMBER]] as const) p.block(cx, edge + 14, 11, 10, c, C.WHITE, C.S6).rect(cx + 11, edge + 16, 2, 5, c).rect(cx + 1, edge + 14, 9, 2, C.BR3);
    for (let i = 0; i < 30; i++) p.rect(m - 60 + hash2(i, 1, 156) * 130, edge + 12 + hash2(i, 2, 156) * 24, 1, 1, C.PEACH);
    // A folded slip: the list of today.
    p.block(m + 92, edge + 18, 20, 14, C.WHITE, C.WHITE, C.S8).text('?', m + 100, edge + 22, C.RED);
  });
  return (g, n) => {
    g.drawImage(back, 0, 0);
    // Steam.
    if (!n.still)
      for (const cx of [m + 63, m + 7, m + 83])
        for (let k = 0; k < 7; k++) {
          const a = (n.t * 0.5 + k / 7) % 1;
          fill(g, C.S10, cx + Math.sin(a * 7 + k) * 2, edge + 11 - a * 18, 1, 2);
        }
    // In the daylight nothing blinks: once more, quite faintly, in the sun.
    const wx = Math.round(W * 0.66) - 27;
    if (n.beat === 0 && !n.still && n.bt > 3 && n.bt < 3.3) fill(g, C.WHITE, wx, edge - 22, 5, 5);
    // Everybody who was on the roof this morning, on both sides of the blanket.
    // On a tall screen they sit in front of it instead, with their backs to us.
    const talk = n.beat === 2 && !n.still;
    const wer = (k: number): number => (talk ? Math.round(Math.abs(Math.sin(n.t * 5 + k)) * 1.6) : 0);
    if (!s.portrait) {
      drawActor(g, 'vtgm', 'idle_se', n.t, m - 168, edge + 30);
      drawActor(g, 'r3mi', talk ? 'wave_se' : 'idle_se', n.t, m - 136, edge + 18 - wer(1));
      drawActor(g, 'zottl', 'idle_sw', n.t, m + 170, edge + 18 - wer(2));
      drawActor(g, 'gun', 'idle_sw', n.t, m + 142, edge + 32 - wer(0));
    }
    // The two of them do not even wait for the tea to cool.
    const weg = n.beat === 3 ? (n.still ? (n.bt > 3 ? 1 : 0) : clamp01((n.bt - 4.6) / 2.4)) : n.beat > 3 ? 1 : 0;
    if (weg < 1) {
      const go = weg * weg * (W * 0.7);
      drawActor(g, 'h1', n.beat === 1 ? 'pruefen_se' : 'idle_se', n.t, m - 84 + go, edge + 2 - weg * 26 + (n.still ? 0 : Math.round(Math.sin(n.t * 2) * 1)));
      const grab = n.beat === 0 ? Math.sin(clamp01((n.bt - 2.2) / 1.6) * Math.PI) : 0;
      drawActor(g, 'hatzz', weg > 0 ? 'freude_se' : grab > 0.2 ? 'freude_sw' : 'idle_sw', n.t, m + 24 - grab * 40 + go * 1.2, edge + 1 - grab * 12 - weg * 34 + (n.still ? 0 : Math.round(Math.sin(n.t * 2.6) * 2)));
    }
    drawPlayer(g, m + 104, edge + 14, 'NW', 'idle', n.t * 2, 1);
    if (s.portrait) {
      drawActor(g, 'vtgm', 'idle_ne', n.t, m - 78, edge + 62);
      drawActor(g, 'r3mi', 'idle_ne', n.t, m - 44, edge + 68 - wer(1));
      drawActor(g, 'gun', 'idle_nw', n.t, m + 34, edge + 70 - wer(0));
      drawActor(g, 'zottl', 'idle_nw', n.t, m + 74, edge + 64 - wer(2));
    }
  };
}

/** The outer door, close. It has been closed "for the time being" for a very long time. */
export function aussentuer(s: Size): Draw {
  const { W, H } = s;
  const gy = Math.round(s.portrait ? H * 0.74 : s.safe - 20);
  const m = Math.round(W * 0.5);
  const DW = 56;
  const DH = Math.min(104, gy - 14);
  const paint = (open: boolean) =>
    layer(W, H, (p) => {
      wall(p, 0, 0, W, gy, 0.74, 161, { pw: 46, ph: 30, light: (x) => 1 - Math.abs(x - m) / (W * 1.1) });
      p.each(0, gy - 16, W, 16, (x, y) => ((y - gy) % 5 === 0 || (x + ((y - gy) % 10 < -4 ? 7 : 0)) % 15 === 0 ? C.BR1 : hash2(x >> 3, y >> 2, 162) > 0.5 ? C.BR2 : C.BR3));
      // Ivy, much more than a door that is only closed for a while should have.
      p.each(m - DW / 2 - 60, 0, DW + 120, gy, (x, y) => {
        const d = Math.abs(x - m) - DW / 2;
        if (d < -3 && y > gy - DH + 8) return undefined;
        const v = fbm(x * 0.09, y * 0.07, 163, 4) + (d < 24 ? 0.14 : 0) - (y / gy) * 0.06 - Math.max(0, d - 26) * 0.008;
        return v > 0.55 ? (hash2(x, y, 163) > 0.72 ? C.MINT : hash2(x >> 1, y >> 1, 164) > 0.45 ? C.G2 : C.G1) : v > 0.52 ? C.G0 : undefined;
      });
      p.block(m - DW / 2 - 6, gy - DH - 6, DW + 12, DH + 6, C.S5, C.S9, C.S2);
      if (open) {
        // Darkness, dust sheets, and far at the back a green line under another door.
        p.each(m - DW / 2, gy - DH, DW, DH, (x, y) => {
          const u = Math.abs(x + 0.5 - m) / (DW / 2);
          const v = (y - (gy - DH * 0.5)) / (DH * 0.5);
          return quantize(0.34 * Math.max(u, Math.abs(v)) + (v > 0.4 ? 0.12 : 0), [C.VOID, C.S1, C.S2, C.S3, C.S4], x, y);
        });
        for (const [x, w, hh] of [[-24, 13, 34], [10, 15, 26]] as const) p.each(m + x, gy - hh - 4, w, hh, (px, py) => (py - gy + hh + 4 < Math.abs(px - m - x - w / 2) * 0.7 ? undefined : quantize(0.6 - (py - gy + hh) * 0.008, [C.S4, C.S6, C.S8, C.S9], px, py)));
        p.rect(m - 7, gy - 58, 14, 26, C.S2).rect(m - 7, gy - 33, 14, 1, C.MINT).rect(m - 9, gy - 32, 18, 1, C.G1).rect(m - 3, gy - 50, 6, 4, C.WHITE);
        p.block(m + DW / 2 - 7, gy - DH, 7, DH, C.BR3, C.OCHRE, C.BR1);
      } else {
        p.each(m - DW / 2, gy - DH, DW, DH, (x, y) => quantize(0.62 + (fbm(x * 0.4, y * 0.02, 165, 2) - 0.5) * 0.3 - ((x - m + DW / 2) % 14 === 0 ? 0.24 : 0), [C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE], x, y));
        for (const y of [gy - DH + 14, gy - 22]) p.rect(m - DW / 2, y, DW, 5, C.S4).rect(m - DW / 2, y, DW, 1, C.S7);
        p.block(m + 12, gy - 54, 11, 18, C.S6, C.S9, C.S3).rect(m + 16, gy - 48, 3, 4, C.VOID).rect(m + 17, gy - 45, 1, 5, C.VOID);
        // The sign, painted over twice.
        p.block(m - 26, gy - DH + 24, 52, 27, C.S10, C.WHITE, C.S6).text('VORÜBER-', m - 15, gy - DH + 28, C.RED_D).text('GEHEND', m - 11, gy - DH + 35, C.RED_D).text('GESCHLOSSEN', m - 21, gy - DH + 42, C.RED_D);
        // A web across the corner; nobody was in a hurry.
        for (let i = 0; i < 4; i++) p.line(m - DW / 2, gy - DH + 6 + i * 6, m - DW / 2 + 6 + i * 6, gy - DH, C.S10);
        p.line(m - DW / 2, gy - DH, m - DW / 2 + 14, gy - DH + 14, C.S10);
      }
      wallLamp(p, m + DW / 2 + 22, gy - DH + 16, false);
      // Seen from outside, in front of the door: the letter stands the right way round.
      p.text('C', m - 3, gy - DH - 16, C.S9, 2);
      p.each(0, gy, W, H - gy, (x, y) => {
        const d = (y - gy) / Math.max(1, H - gy);
        const path = Math.abs(x - m) < 34 + d * 60;
        if (path && !(((x + ((y - gy) >> 3) * 9) % 24 < 2) || (y - gy) % 8 === 0)) return quantize(0.5 - d * 0.3 + (fbm(x * 0.1, y * 0.2, 166, 2) - 0.5) * 0.3, RAMP.steel, x, y);
        return hash2(x, y, 167) < 0.014 ? C.WHITE : quantize(0.62 - d * 0.5 + (fbm(x * 0.07, y * 0.2, 168, 3) - 0.5) * 0.6, [C.G0, C.G1, C.G2, C.G2, C.MINT], x, y);
      });
    });
  const zu = paint(false);
  const auf = paint(true);
  return (g, n) => {
    const open = n.beat === 2 && (n.still || n.bt > 3.4);
    g.drawImage(open ? auf : zu, 0, 0);
    const bob = (k: number) => (n.still ? 0 : Math.round(Math.sin(n.t * 2.4 + k) * 1.5));
    const near = n.beat === 2 && !open;
    drawActor(g, 'h1', n.beat === 1 ? 'pruefen_ne' : open ? 'freude_se' : 'idle_ne', n.t, m - 30 + (near ? 12 : 0), gy - 4 + bob(0));
    drawActor(g, 'hatzz', near ? 'druecken_nw' : open ? 'freude_sw' : n.beat === 1 ? 'talk_nw' : 'idle_nw', n.t, m + 40 - (near ? 18 : 0), gy - 6 + bob(2));
    drawPlayer(g, m + 4, gy + (s.portrait ? 30 : 16), 'N', 'idle', n.t * 2, 1);
  };
}
