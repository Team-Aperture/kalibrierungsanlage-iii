/** The credits of ZU ZWEIT, and what the two in front of the cabinet do not notice: outside it gets dark. */

import { C, RAMP } from '../../art/palette';
import { drawActor, drawPlayer } from '../cast';
import { bayer, fbm, hash2, layer, quantize, type Pix } from '../raster';
import { clamp01, fill, lerp } from '../scenery';
import type { Draw, Now, Size } from '../film';

/** Eight-pixel people: the little TESTPERSON and the little crow of the game. */
const DU = [['.OO.', '.PP.', 'OOOO', '.OO.', '.SS.', '.S.S'], ['.OO.', '.PP.', 'OOOO', '.OO.', '.SS.', 'S.S.']];
const KR = [['.KK.', 'KKAA', 'KWK.', 'KKKK', '.KK.', '.A.A'], ['.KK.', 'KKAA', 'KWK.', 'KKKK', '.KK.', 'A.A.']];
const INK: Record<string, number> = { O: C.OCHRE, P: C.PEACH, S: C.S5, K: C.S3, A: C.AMBER, W: C.WHITE };
function klein(g: CanvasRenderingContext2D, rows: string[], x: number, y: number, k: number, night: boolean): void {
  rows.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && fill(g, night && c === 'K' ? C.S6 : INK[c], x + i * k, y + j * k, k, k)));
}

const TAGE: Array<[sky: number[], hill: number, near: number, tree: number]> = [
  [[C.CYAN, C.S9, C.S10, C.WHITE], C.G2, C.G1, C.G0],
  [[C.S6, C.OCHRE, C.AMBER, C.PEACH], C.BR3, C.BR2, C.BR1],
  [[C.VOID, C.S1, C.S2, C.S4], C.S4, C.S3, C.S1],
];

/** The picture on the screen: hills that go by, in the four or five colours the game can afford. */
export function bildschirm(s: Size, o: { beats: number }): Draw {
  const { W, H } = s;
  const gy = Math.round(s.portrait ? H * 0.72 : s.safe - 22);
  const L = 256;
  const strips = TAGE.map(([sky, hill, near, tree], day) => ({
    sky: layer(W, H, (p) => {
      // Four flat bands, like the old ones did it.
      for (let i = 0; i < 4; i++) p.each(0, Math.round((i * gy) / 4), W, Math.ceil(gy / 4) + 1, (x, y) => (bayer(x, y) < (y - (i * gy) / 4) / (gy / 4) - 0.55 && i < 3 ? sky[i + 1] : sky[i]));
      if (day === 2) for (let i = 0; i < 60; i++) p.rect(hash2(i, 1, 171) * W, hash2(i, 2, 171) * gy * 0.7, 1, 1, i % 4 ? C.S7 : C.WHITE);
      const sx = Math.round(W * 0.76);
      if (day < 2) p.ellipse(sx, day ? gy * 0.62 : gy * 0.24, 13, 13, day ? C.SALMON : C.AMBER).ellipse(sx, day ? gy * 0.62 : gy * 0.24, 10, 10, day ? C.PEACH : C.WHITE);
      else p.ellipse(sx, gy * 0.22, 9, 9, C.WHITE).ellipse(sx - 4, gy * 0.2, 8, 8, C.VOID);
      p.rect(0, gy, W, H - gy, near);
    }),
    far: layer(L * 3, gy, (p) => {
      for (let x = 0; x < L * 3; x++) {
        const h = 26 + Math.round(Math.sin((x / L) * Math.PI * 2) * 12 + Math.sin((x / L) * Math.PI * 6) * 5);
        p.rect(x, gy - h, 1, h, hill);
        p.rect(x, gy - h, 1, 2, near);
      }
    }),
    near: layer(L * 3, 40, (p) => {
      for (let i = 0; i < 12; i++) {
        const x = i * 64 + ((i * 29) % 31);
        for (let k = 0; k < 5; k++) p.rect(x + k * 2, 26 - k * 5, 19 - k * 4, 5, tree);
        p.rect(x + 8, 30, 4, 10, day === 2 ? C.BR0 : C.BR2);
      }
    }),
  }));
  return (g, n) => {
    const day = Math.min(2, Math.floor((n.beat * 3) / o.beats));
    const { sky, far, near } = strips[day];
    const last = n.beat === o.beats - 1;
    const x = n.still ? 0 : n.t * 26;
    g.drawImage(sky, 0, 0);
    g.drawImage(far, -Math.round((x * 0.35) % L), 0);
    g.drawImage(near, -Math.round(x % L), gy - 34);
    fill(g, day === 2 ? C.S2 : C.G0, 0, gy, W, 3);
    // They walk side by side; at the very end they sit down.
    const k = Math.max(3, Math.round(W / 105));
    const f = n.still || last ? 0 : Math.floor(n.t * 6) % 2;
    const px = Math.round(W * 0.42);
    const hop = !n.still && !last && Math.floor(n.t / 5.5) % 2 === 1 ? Math.max(0, Math.sin(((n.t % 5.5) / 0.7) * Math.PI)) * 9 * (n.t % 5.5 < 0.7 ? 1 : 0) : 0;
    const cut = last ? 5 : 6;
    klein(g, DU[f].slice(0, cut), px, gy - cut * k, k, day === 2);
    klein(g, KR[f].slice(0, cut), px + 7 * k, gy - cut * k - Math.round(hop), k, day === 2);
  };
}

/** The hall from behind: two backs, one screen, and a window in which the day goes by. */
export function ruecken(s: Size): Draw {
  const { W, H } = s;
  const gy = Math.round(s.portrait ? H * 0.8 : s.safe - 10);
  const m = Math.round(W * (s.portrait ? 0.4 : 0.38));
  const wx = Math.round(W * 0.7);
  const ww = Math.min(74, W - wx - 10);
  const wy = Math.max(12, gy - 132);
  const wh = 84;
  const cab = { w: 86, h: Math.min(112, gy - 20) };
  const paint = (p: Pix, v: number, c: number[]) => {
    p.each(0, 0, W, gy, (x, y) => quantize(v * (0.42 + (fbm(x * 0.04, y * 0.05, 181, 3) - 0.5) * 0.16 - ((x - m) % 52 === 0 || y % 40 === 0 ? 0.07 : 0) + clamp01(1 - Math.hypot((x - wx - ww / 2) / 130, (y - wy - wh / 2) / 100)) * 0.24), RAMP.steelDark, x, y));
    // Shelves full of games, in the dark left and right.
    for (const x0 of [4, m + cab.w / 2 + 16]) {
      const w = x0 === 4 ? m - cab.w / 2 - 20 : wx - m - cab.w / 2 - 26;
      if (w < 20) continue;
      for (let r = 0; r < 4; r++) {
        const y = gy - 24 - r * 24;
        p.rect(x0, y + 18, w, 3, C.BR2).rect(x0, y + 18, w, 1, C.BR3);
        for (let i = 0; i < w - 4; ) {
          const bw = 3 + Math.floor(hash2(i, r + x0, 182) * 4);
          const hh = 11 + Math.floor(hash2(i, r + x0, 183) * 6);
          p.rect(x0 + i + 1, y + 18 - hh, bw, hh, [C.RED_D, C.G1, C.S5, C.BR3, C.S3, C.OCHRE][Math.floor(hash2(i, r + x0, 184) * 6)]).rect(x0 + i + 1, y + 18 - hh, 1, hh, v > 0.7 ? C.S8 : C.S5);
          i += bw + 1;
        }
      }
    }
    p.block(wx - 4, wy - 4, ww + 8, wh + 8, C.S6, C.S9, C.S2);
    p.grad(wx, wy, ww, wh, c, 0, 1);
    // The slope behind the glass, and the sign on top of it.
    for (let x = 0; x < ww; x++) {
      const h = 20 + Math.round(ww * 0.4 - x * 0.35 + Math.sin(x * 0.2) * 2);
      p.rect(wx + x, wy + wh - h, 1, h, v > 0.7 ? C.G1 : v > 0.45 ? C.BR1 : C.S1);
    }
    p.rect(wx + 4, wy + 27, 26, 7, v > 0.7 ? C.S5 : C.S2);
    p.rect(wx + ww / 2, wy, 2, wh, C.S6).rect(wx, wy + wh / 2, ww, 2, C.S6);
    // Carpet.
    p.each(0, gy, W, H - gy, (x, y) => {
      const d = (y - gy) / Math.max(1, H - gy);
      const r = Math.hypot((x - m) / 1.8, (y - gy - 24) * 1.4);
      return quantize(v * (0.44 - d * 0.16) + (Math.floor(r / 9) % 2 ? 0.07 : 0), r < 58 ? [C.BR0, C.BR1, C.RED_D, C.BR3] : RAMP.wood.slice(0, 5), x, y);
    });
  };
  const times: Array<[number, number[]]> = [
    [1, [C.S9, C.S10, C.WHITE, C.WHITE]],
    [0.78, [C.S8, C.OCHRE, C.AMBER, C.PEACH]],
    [0.52, [C.S2, C.S3, C.RED_D, C.SALMON]],
    [0.34, [C.VOID, C.S1, C.S1, C.S2]],
  ];
  const rooms = times.map(([v, c]) =>
    layer(W, H, (p) => {
      paint(p, v, c);
      // Light of the screen on whatever stands around it.
      p.glow(m, gy - cab.h * 0.6, 92, 78, [C.G0, C.G1, C.S6, C.S8], 0.4 + (1 - v) * 0.4);
      const x = m - cab.w / 2;
      const y = gy - cab.h;
      p.block(x, y, cab.w, cab.h, C.RED_D, C.SALMON, C.BR1).rect(x + 3, y + 3, cab.w - 6, 13, C.VOID).text('ZU ZWEIT', m - 31, y + 5, C.AMBER, 2);
      p.block(x + 8, y + 20, cab.w - 16, 48, C.S1, C.S5, C.VOID);
      p.block(x - 3, y + 72, cab.w + 6, 9, C.RED, C.SALMON, C.RED_D);
      for (const d of [-24, 18]) p.rect(m + d, y + 66, 2, 7, C.S8).ellipse(m + d + 1, y + 65, 3, 3, C.WHITE);
      if (v < 0.4) {
        for (let i = 0; i < 9; i++) p.rect(wx + 5 + i * 3, wy + 24, 2, 3, C.AMBER);
        for (let i = 0; i < 16; i++) p.rect(wx + 3 + hash2(i, 1, 185) * (ww - 6), wy + 2 + hash2(i, 2, 185) * 20, 1, 1, C.WHITE);
      }
    }),
  );
  const strip = [C.CYAN, C.AMBER, C.S4, C.S2];
  return (g, n: Now) => {
    const night = n.still ? Math.min(3, n.beat + 1) : Math.min(3, Math.floor(lerp(0, 4, clamp01((n.beat + clamp01(n.bt / 6)) / 3))));
    g.drawImage(rooms[night], 0, 0);
    const sx = m - cab.w / 2 + 11;
    const sy = gy - cab.h + 23;
    const sw = cab.w - 22;
    fill(g, strip[night], sx, sy, sw, 42);
    const x = n.still ? 0 : (n.t * 14) % 24;
    for (let i = -1; i < 4; i++) fill(g, C.G1, sx + Math.max(0, i * 24 - x), sy + 26 + ((i + 8) % 2) * 3, Math.max(0, Math.min(18, sw - Math.max(0, i * 24 - x))), 16);
    fill(g, C.G0, sx, sy + 34, sw, 8);
    fill(g, C.OCHRE, sx + 22, sy + 28, 3, 6);
    fill(g, C.VOID, sx + 30, sy + 28, 3, 6);
    drawPlayer(g, m - 21, gy + 13, 'N', 'idle', n.t * 2, night === 3 ? 0.7 : 0.9);
    drawActor(g, 'crow', !n.still && n.beat >= 1 && n.bt % 4 < 1.4 ? 'spielen_ne' : 'idle_ne', n.t, m + 21, gy + 13, night === 3 ? -1 : 0);
    // The others have settled down behind them.
    drawActor(g, 'h1', 'idle_nw', n.t, m + 58, gy + 22 + (n.still ? 0 : Math.round(Math.sin(n.t * 2) * 1)), night === 3 ? -1 : 0);
    if (n.beat >= 1) drawActor(g, 'hatzz', n.beat === 1 ? 'idle_nw' : 'schlaf_nw', n.t, m + 76, gy + 28 + (n.still ? 0 : Math.round(Math.sin(n.t * 2 + 1) * 1)), night === 3 ? -1 : 0);
  };
}
