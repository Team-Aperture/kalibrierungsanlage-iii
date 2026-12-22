/** The facility on its hill at night: every window goes dark, and comes back. */

import { C, RAMP } from '../../art/palette';
import { drawPlayer } from '../cast';
import { fbm, hash2, hex, layer, Pix, quantize } from '../raster';
import { fill, fir, grass, hills, moon, sky, type G } from '../scenery';
import type { Draw, Size } from '../film';

export const FAC_W = 250;
export const FAC_H = 140;

interface Pane {
  x: number;
  y: number;
  w: number;
  h: number;
  /** 0…1: when it goes out / comes back. */
  k: number;
  c: number;
}

/** Windows of the facility, in facility coordinates. */
export const PANES: Pane[] = (() => {
  const out: Pane[] = [];
  const add = (x: number, y: number, w: number, h: number, c: number = C.AMBER) => out.push({ x, y, w, h, c, k: hash2(x, y, 41) });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) if (hash2(i, r, 6) > 0.12) add(16 + i * 8, 84 + r * 12, 4, 6, hash2(i, r, 7) > 0.8 ? C.PEACH : C.AMBER);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) if (hash2(i, r, 16) > 0.2) add(103 + i * 8, 58 + r * 11, 4, 5, hash2(i, r, 17) > 0.75 ? C.PEACH : C.AMBER);
  // The Regie: one long window near the top of the tower.
  add(103, 38, 44, 9, C.PEACH);
  for (let i = 0; i < 5; i++) add(166 + i * 9, 96, 5, 5, hash2(i, 1, 27) > 0.6 ? C.MINT : C.AMBER);
  return out;
})();

/** Paints the unlit building. `v` is the general brightness (0.2 = night). */
export function facility(p: Pix, v = 0.22): void {
  const conc = (base: number, seed: number) => (x: number, y: number) => {
    let l = base + (fbm(x * 0.09, y * 0.09, seed, 3) - 0.5) * 0.14;
    if (x % 16 === 0 || y % 14 === 0) l -= 0.05;
    return quantize(l, RAMP.steelDark, x, y);
  };
  const block = (x: number, y: number, w: number, h: number, base: number, seed: number) => {
    p.each(x, y, w, h, conc(base, seed));
    p.each(x, y, 2, h, conc(base + 0.2, seed));
    p.each(x, y, w, 1, conc(base + 0.24, seed));
    p.each(x + w - 5, y, 5, h, conc(base - 0.07, seed));
  };
  // Chimney behind everything.
  block(170, 6, 9, 92, v + 0.03, 5);
  p.rect(169, 5, 11, 3, C.S4).rect(170, 26, 9, 5, C.RED_D).rect(170, 38, 9, 5, C.RED_D);
  // Cooling tower.
  for (let y = 40; y < 116; y++) {
    const k = (y - 40) / 76;
    const hw = 17 - Math.sin(Math.min(1, k * 1.35) * Math.PI) * 5 + k * 4;
    for (let x = Math.round(226 - hw); x < 226 + hw; x++) {
      const e = (x - 226) / hw;
      p.set(x, y, quantize(v + 0.12 - e * 0.13 - (e > 0.6 ? 0.05 : 0) + (fbm(x * 0.2, y * 0.05, 8, 2) - 0.5) * 0.12, RAMP.steelDark, x, y));
    }
  }
  p.rect(210, 40, 32, 2, C.S5);
  // Chamber block with its shed roofs.
  for (let i = 0; i < 4; i++)
    for (let x = 0; x < 22; x++) {
      const top = 76 - Math.round((x / 22) * 11);
      for (let y = top; y < 78; y++) p.set(8 + i * 22 + x, y, quantize(v + 0.02 + (y === top ? 0.18 : 0) + (x > 19 ? 0.1 : 0), RAMP.steelDark, x, y));
    }
  block(8, 76, 88, 40, v, 11);
  // Tower.
  block(96, 28, 58, 88, v + 0.05, 12);
  p.rect(94, 26, 62, 3, C.S5).rect(96, 29, 58, 1, C.S1);
  p.rect(108, 14, 1, 12, C.S6).rect(105, 18, 7, 1, C.S5).rect(134, 8, 1, 18, C.S6).rect(131, 12, 7, 1, C.S5).rect(132, 16, 5, 1, C.S5);
  // Laboratories and a tank.
  block(154, 90, 58, 26, v - 0.02, 13);
  p.each(186, 78, 22, 12, (x, y) => (Math.hypot((x - 197) / 11, (y - 90) / 12) < 1 ? quantize(v + 0.14 - (x - 197) * 0.012, RAMP.steelDark, x, y) : undefined));
  p.rect(158, 86, 26, 2, C.S5).rect(158, 86, 2, 6, C.S5).rect(182, 78, 2, 10, C.S5);
  // Plinth, front steps and the entrance.
  block(0, 114, FAC_W, 26, v - 0.05, 14);
  p.rect(116, 100, 18, 14, C.S1).rect(114, 98, 22, 2, C.S6);
  p.text('KA', 137, 32, C.S7, 1);
  for (const w of PANES) p.rect(w.x, w.y, w.w, w.h, C.S1);
}

/** Lit windows for a given level per pane (true = lit). */
export function litPanes(g: G, ox: number, oy: number, lit: (w: Pane) => boolean): void {
  for (const w of PANES) {
    if (!lit(w)) continue;
    fill(g, w.c, ox + w.x, oy + w.y, w.w, w.h);
    if (w.w > 20) {
      g.fillStyle = hex(C.S4);
      for (let i = 11; i < w.w; i += 11) g.fillRect(ox + w.x + i, oy + w.y, 1, w.h);
    }
  }
}

export function anlage(s: Size): Draw {
  const { W, H } = s;
  const hz = Math.round(H * (s.portrait ? 0.68 : 0.66));
  const fx = Math.round(W * (s.portrait ? 0.54 : 0.6) - FAC_W / 2);
  const fy = hz - FAC_H + 22;
  const back = layer(W, H, (p) => {
    sky(p, hz + 14, 3, { low: 0.5 });
    moon(p, Math.round(W * 0.13), Math.round(H * 0.2), 9);
    hills(p, hz + 10, 40, 0.011, 4, 0.3);
    hills(p, hz + 16, 34, 0.02, 9, 0.22, { rim: 0.05 });
  });
  const fac = layer(FAC_W, FAC_H, (p) => facility(p));
  const front = layer(W, H, (p) => {
    const top = hills(p, hz + 26, 16, 0.013, 21, 0.17, { rim: 0.1 });
    for (let i = 0; i < 26; i++) {
      const x = Math.round(hash2(i, 1, 5) * W);
      if (x > fx + 70 && x < fx + 190) continue;
      fir(p, x, top(x) + 3, 12 + hash2(i, 2, 5) * 20, hash2(i, 3, 5) > 0.5 ? C.S1 : C.S2, i);
    }
    // The road up to the door, with its lamps.
    for (let y = hz + 14; y < H; y++) {
      const k = (y - hz - 14) / (H - hz - 14);
      const cx = fx + 125 - Math.sin(k * 2.4) * W * 0.24;
      const hw = 2 + k * k * 34;
      p.each(cx - hw, y, hw * 2, 1, (x, yy) => quantize(0.34 - k * 0.12 + (fbm(x * 0.1, yy * 0.3, 3, 2) - 0.5) * 0.16, RAMP.steelDark, x, yy));
    }
    // The ledge the player looks from.
    const ly = s.safe - 2;
    p.each(0, ly - 6, W, H - ly + 6, (x, y) => {
      const t = ly + Math.round((x / W) * 26 - 6 + fbm(x * 0.05, 2, 3, 2) * 6);
      return y >= t ? quantize(y === t ? 0.2 : 0.06, RAMP.steelDark, x, y) : undefined;
    });
    grass(p, 0, W, (x) => ly + Math.round((x / W) * 26 - 7 + fbm(x * 0.05, 2, 3, 2) * 6), C.S2, 7, 6, 0.6);
  });
  const px = Math.round(W * 0.16);
  const py = s.safe - 2 + Math.round((px / W) * 26 - 3);
  return (g, n) => {
    g.drawImage(back, 0, 0);
    g.drawImage(fac, fx, fy);
    const off = n.ease(0, 4.4, 1.6);
    const on = n.ease(1, 3.6, 1.6);
    litPanes(g, fx, fy, (w) => (n.beat === 0 ? (n.still ? w.k > 0.45 : off < 0.04 + w.k * 0.92) : on > w.k * 0.96 && on > 0));
    // The chimney's red lamp never quite stops.
    const blink = n.still || Math.sin(n.t * 2.2) > -0.35;
    fill(g, blink ? C.RED : C.RED_D, fx + 173, fy + 2, 3, 3);
    if (blink) {
      fill(g, C.RED_D, fx + 171, fy + 3, 1, 1);
      fill(g, C.RED_D, fx + 177, fy + 3, 1, 1);
    }
    // The way in is lit whenever the house is.
    if (n.beat === 0 ? off < 0.98 && !n.still : on > 0.5) fill(g, C.PEACH, fx + 118, fy + 102, 14, 12);
    // Two of them at the long window: a slim one and a small round one.
    if (n.beat >= 1 && on > 0.95) {
      fill(g, C.S1, fx + 116, fy + 40, 3, 7);
      fill(g, C.S1, fx + 115, fy + 39, 5, 3);
      fill(g, C.S1, fx + 130, fy + 42, 5, 5);
      fill(g, C.S1, fx + 131, fy + 41, 3, 1);
    }
    g.drawImage(front, 0, 0);
    drawPlayer(g, px, py, 'NE', 'idle', n.t * 2, 0.56);
  };
}
