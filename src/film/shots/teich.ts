/** Kühlbecken 4, seen from the side: a jetty, a lamp, and who has always lived here. */

import { C, RAMP } from '../../art/palette';
import { drawHat } from '../../art/actors/hut';
import { drawPlayer } from '../cast';
import { bayer, fbm, hash2, hex, layer, quantize, type Pix } from '../raster';
import { clamp01, cone, fill, fir, grass, hills, lerp, sky, type G } from '../scenery';
import { facility, FAC_H, FAC_W } from './anlage';
import type { Draw, Size } from '../film';

export const WATER = [0, 1, 21, 3, 22, 6] as const;
const SKIN = [1, 11, 12, 13, 14, 15, 16, 20] as const;

export const FW = 196;
export const FH = 74;

/** The Riesenwels from the side, facing left. Head at x = 0, tail at x = FW. */
export function wels(p: Pix): void {
  const mid = 36;
  const top = (k: number) => mid - (k < 0.1 ? 20 * Math.sqrt(k / 0.1) * 0.86 : lerp(17.2, 3.4, Math.pow((k - 0.1) / 0.9, 0.82)) + Math.sin(Math.min(1, (k - 0.1) / 0.35) * Math.PI) * 4);
  const bot = (k: number) => mid + (k < 0.07 ? 13 * Math.sqrt(k / 0.07) : lerp(13, 3, Math.pow((k - 0.07) / 0.93, 0.9)) + Math.sin(Math.min(1, (k - 0.07) / 0.45) * Math.PI) * 8);
  const L = 172;
  // Tail fin and the long fin along the belly.
  for (let x = L - 8; x < FW; x++) {
    const k = (x - L + 8) / (FW - L + 8);
    const h = 4 + Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.62) * 15;
    p.each(x, mid - h, 1, h * 2, (px, py) => (k > 0.9 && (py + px) % 3 === 0 ? undefined : quantize(0.3 + ((py + px * 2) % 5 === 0 ? 0.12 : 0) - k * 0.12, SKIN, px, py)));
  }
  for (let x = 74; x < L; x++) {
    const k = (x - 74) / (L - 74);
    const y0 = bot(x / L) - 2;
    const h = 10 * Math.sin(Math.min(1, k * 4) * Math.PI * 0.5) * (1 - k * 0.45) + (x % 5 === 0 ? 1 : 0);
    p.each(x, y0, 1, h, (px, py) => quantize(0.26 + ((px + Math.floor(py / 2)) % 5 === 0 ? 0.14 : 0), SKIN, px, py));
  }
  // Small back fin.
  for (let j = 0; j < 9; j++) p.rect(58 + j * 0.7, top(0.36) - 7 + j, 7 - j * 0.3, 1, j < 1 ? C.BR3 : C.BR1);
  // Body.
  for (let x = 0; x < L; x++) {
    const k = x / L;
    const t = top(k);
    const b = bot(k);
    for (let y = Math.round(t); y <= b; y++) {
      const v = (y - t) / Math.max(1, b - t);
      let l = 0.17 + v * v * 0.62;
      const spot = fbm(x * 0.075, y * 0.11, 33, 3);
      if (spot > 0.54 && v < 0.78) l -= 0.12;
      if (spot < 0.4) l += 0.07;
      if (y === Math.round(t)) l = 0.42;
      if (k < 0.17) l += 0.03;
      p.set(x, y, quantize(l, SKIN, x, y));
    }
  }
  // Gill line, breast fin.
  for (let j = 0; j < 22; j++) p.set(34 + Math.round(Math.sin((j / 22) * Math.PI) * 5), 26 + j, C.BR0);
  for (let j = 0; j < 12; j++) p.rect(38 + j * 0.9, 46 + j, 15 - j * 0.8, 1, (j % 3 === 0 ? C.BR3 : C.BR2));
  // Wide, patient mouth.
  for (let x = 0; x < 27; x++) p.set(x + 1, 39 + Math.round(Math.sin((x / 27) * Math.PI * 0.8) * 4), C.S1);
  for (let x = 4; x < 25; x++) p.set(x + 1, 40 + Math.round(Math.sin((x / 27) * Math.PI * 0.8) * 4), C.OCHRE);
  // Eye.
  p.ellipse(20, 27, 3.4, 3, C.S1).ellipse(20, 27, 2.4, 2.1, C.PEACH).rect(19, 26, 2, 2, C.S1).rect(19, 26, 1, 1, C.WHITE);
  // A little of the pond over everything.
  p.each(0, 0, FW, FH, (x, y) => (p.get(x, y) !== 255 && bayer(x, y) < 0.2 && Math.hypot(x - 20, y - 27) > 4 ? C.G0 : undefined));
}

/** Two long barbels and a few short ones, always feeling around. */
export function barbels(g: G, x: number, y: number, t: number, dir: number, len: number, up = 0): void {
  g.fillStyle = hex(C.BR3);
  for (const [oy, l, ph] of [[0, len, 0], [3, len * 0.42, 1.3], [5, len * 0.34, 2.2]] as const) {
    for (let i = 0; i < l; i++) {
      const k = i / l;
      const px = x + dir * i * 0.92;
      const py = y + oy + Math.sin(k * 3.2 + t * 1.3 + ph) * 7 * k + k * (oy ? 9 : 5) - up * k * 12;
      g.fillRect(Math.round(px), Math.round(py), k < 0.4 ? 2 : 1, k < 0.25 ? 2 : 1);
    }
  }
}

/** Draws the fish in slices so that a slow wave runs from head to tail. */
export function swim(g: G, cv: HTMLCanvasElement, x: number, y: number, t: number, still: boolean): void {
  for (let i = 0; i < FW; i += 2) {
    const k = i / FW;
    const dy = still ? 0 : Math.sin(t * 2.1 - k * 4.2) * k * k * 9;
    g.drawImage(cv, i, 0, 2, FH, Math.round(x) + i, Math.round(y + dy), 2, FH);
  }
}

export const UW = 104;
export const UH = 128;

/** Surfaced and looking at somebody: the head from the front, the body hanging down behind. */
export function welsUp(p: Pix, eyes: boolean): void {
  // Body: a tapering curve down to the right.
  for (let i = 60; i >= 0; i--) {
    const k = i / 60;
    const cx = 46 + Math.sin(k * 2.2) * 34;
    const cy = 40 + k * 78;
    const r = lerp(35, 3.5, Math.pow(k, 0.66));
    p.each(cx - r, cy - r, r * 2, r * 2, (x, y) => {
      const dx = (x + 0.5 - cx) / r;
      const dy = (y + 0.5 - cy) / r;
      if (dx * dx + dy * dy > 1) return undefined;
      const spot = fbm(x * 0.08, y * 0.08, 35, 3);
      return quantize(0.34 - dx * 0.2 - k * 0.2 + (spot > 0.55 ? -0.1 : 0) + (dx < -0.4 ? 0.1 : 0), SKIN, x, y);
    });
  }
  p.each(70, 108, 30, 20, (x, y) => (Math.abs(y - 118) < (x - 70) * 0.36 && x < 97 ? quantize(0.24 + ((x + y) % 5 === 0 ? 0.12 : 0), SKIN, x, y) : undefined));
  // Head: broad and flat.
  p.each(4, 4, 84, 48, (x, y) => {
    const dx = (x + 0.5 - 46) / 41;
    const dy = (y + 0.5 - 34) / (y < 34 ? 27 : 17);
    if (Math.pow(Math.abs(dx), 2.5) + Math.pow(Math.abs(dy), 2.2) > 1) return undefined;
    const spot = fbm(x * 0.09, y * 0.12, 36, 3);
    let l = 0.3 + (y - 6) * 0.0105 - Math.abs(dx) * 0.08;
    if (spot > 0.55 && y < 34) l -= 0.12;
    if (y < 9) l += 0.16;
    return quantize(l, SKIN, x, y);
  });
  // The mouth is as wide as the head; it always looks a little amused.
  for (let x = -34; x <= 34; x++) {
    const y = 38 - Math.round((x / 34) ** 2 * 5);
    p.rect(46 + x, y, 1, 2, C.S1).rect(46 + x, y + 2, 1, 1, C.OCHRE);
  }
  for (const nx of [38, 53]) p.rect(nx, 27, 2, 1, C.S1);
  for (const ex of [20, 71]) {
    p.ellipse(ex, 20, 5.4, 5, C.BR0);
    if (eyes) p.ellipse(ex, 20, 4.2, 3.9, C.PEACH).ellipse(ex - 1.3, 19.4, 2.1, 2.1, C.S1).rect(ex - 3, 17, 1, 1, C.WHITE);
    else p.ellipse(ex, 20, 4.2, 3.9, C.BR3).rect(ex - 4, 21, 8, 1, C.S1);
    p.rect(ex - 5, 14, 10, 2, C.BR2);
  }
}

/** Everything that does not move, and where things are. */
function becken(s: Size) {
  const { W, H } = s;
  const wl = Math.round(H * (s.portrait ? 0.45 : 0.47));
  const jx = Math.round(W * (s.portrait ? 0.4 : 0.36));
  const jy = wl - 9;
  const chim = Math.round(W * 0.8);
  const back = layer(W, H, (p) => {
    sky(p, wl, 21, { stars: 0.006, cloud: 0.3, low: 0.4 });
    hills(p, wl - 8, 30, 0.012, 25, 0.24);
    // The house in the distance, all dark but for one red lamp.
    const f = layerPix(FAC_W, FAC_H, (q) => facility(q, 0.13));
    for (let y = 0; y < FAC_H; y += 2)
      for (let x = 0; x < FAC_W; x += 2) {
        const c = f.get(x, y);
        if (c !== 255) p.set(chim - 86 + x / 2, wl - 66 + y / 2, c > 4 && c !== C.RED_D ? C.S3 : c);
      }
    const top = hills(p, wl - 1, 9, 0.03, 26, 0.12);
    for (let i = 0; i < 22; i++) {
      const x = W * 0.42 + hash2(i, 1, 70) * W * 0.6;
      if (Math.abs(x - chim) < 22) continue;
      fir(p, x, top(x) + 3, 8 + hash2(i, 2, 70) * 13, C.S1, i);
    }
    // Water: darker the deeper, greener near the lamp.
    p.each(0, wl, W, H - wl, (x, y) => {
      const d = (y - wl) / (H - wl);
      const beamL = clamp01(1 - Math.abs(x - (jx - 14) - (y - wl) * 0.35) / (12 + (y - wl) * 0.5)) * (1 - d) * 0.46;
      const l = 0.66 - d * 0.5 + beamL + (fbm(x * 0.02, y * 0.05, 28, 3) - 0.5) * 0.18;
      return quantize(l, WATER, x, y);
    });
    // Basin wall on the right with its number, an old pipe, a cube that took a dive.
    const bed = (x: number) => H - 12 - Math.round(fbm(x * 0.03, 4, 29, 3) * 12);
    p.each(W - 34, wl, 34, H - wl, (x, y) => (x < W - 34 + (y - wl) * 0.06 ? undefined : quantize(0.5 - ((y - wl) / (H - wl)) * 0.36 + (fbm(x * 0.1, y * 0.1, 30, 2) - 0.5) * 0.2 - ((y - wl) % 22 === 0 ? 0.12 : 0), WATER, x, y)));
    p.text('KB 4', W - 24, wl + 12, C.S6);
    const py = H - 34;
    p.ellipse(W - 40, py, 15, 15, C.S3).ellipse(W - 40, py, 12, 12, C.VOID).rect(W - 40, py - 15, 40, 30, C.S2).rect(W - 40, py - 15, 40, 1, C.S4).ellipse(W - 40, py, 15, 15, C.S3).ellipse(W - 40, py, 11, 11, C.VOID);
    for (let x = 0; x < W; x++) for (let y = bed(x); y < H; y++) p.set(x, y, quantize(0.2 - (y - bed(x)) * 0.01 + (y === bed(x) ? 0.14 : 0) + (hash2(x, y, 5) - 0.5) * 0.08, [0, 1, 11, 21, 12], x, y));
    const cq = Math.round(W * 0.56);
    p.each(cq, bed(cq) - 13, 18, 18, (x, y) => quantize(0.5 + (y < bed(cq) - 11 ? 0.2 : 0) - (x - cq) * 0.012, [0, 21, 3, 22, 6], x, y));
    p.rect(cq + 5, bed(cq) - 7, 2, 2, C.S1).rect(cq + 11, bed(cq) - 7, 2, 2, C.S1).rect(cq + 5, bed(cq) - 3, 8, 1, C.S1).rect(cq + 4, bed(cq) - 4, 1, 1, C.S1).rect(cq + 13, bed(cq) - 4, 1, 1, C.S1);
    // Jetty: posts all the way down, planks, a lamp, the sign.
    for (let x = 14; x < jx; x += 34) {
      p.each(x, jy + 4, 4, H - jy - 10, (px, y) => (y < wl ? (px === x ? C.BR4 : C.BR2) : quantize(0.36 - ((y - wl) / (H - wl)) * 0.3, [0, 11, 21, 12], px, y)));
    }
    p.each(0, jy, jx, 5, (x, y) => quantize((y === jy ? 0.86 : 0.5) + (hash2(Math.floor(x / 7), 2, 8) - 0.5) * 0.18 - (x % 7 === 0 ? 0.24 : 0), RAMP.wood, x, y));
    p.rect(jx - 6, jy - 48, 2, 48, C.S5).rect(jx - 6, jy - 48, 1, 48, C.S7).rect(jx - 9, jy - 54, 8, 7, C.S4).rect(jx - 8, jy - 52, 6, 4, C.PEACH).rect(jx - 10, jy - 55, 10, 2, C.S6);
    cone(p, jx - 5, jy - 47, 47, 30, [12, 13, 15, 16, 26], 0.42);
    const sx = Math.round(W * (s.portrait ? 0.04 : 0.07));
    p.rect(sx + 21, jy - 20, 2, 20, C.BR2).block(sx, jy - 46, 46, 27, C.S10, C.WHITE, C.S7);
    p.text('RIESENWELS', sx + 3, jy - 43, C.S2).text('2,47 M', sx + 12, jy - 36, C.S2);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) if (hash2(i, j, 90) > 0.2) p.rect(sx + 5 + i * 4, jy - 28 + j * 4 + (i % 2), 3, 1, C.RED_D);
    // Reeds on both sides.
    for (let i = 0; i < 30; i++) {
      const left = i < 10;
      const x = left ? jx + 4 + hash2(i, 1, 91) * 16 : W - 60 + hash2(i, 1, 91) * 58;
      const h = 14 + hash2(i, 2, 91) * 22;
      const lean = (hash2(i, 3, 91) - 0.5) * 8;
      p.line(x, wl + 2, x + lean, wl - h, i % 3 ? C.G1 : C.G2);
      if (i % 4 === 0) p.rect(x + lean - 1, wl - h - 1, 2, 6, C.BR2);
    }
    grass(p, 0, 12, () => jy + 1, C.G1, 5, 4);
  });
  return { back, wl, jx, jy, chim, deep: Math.round(lerp(wl, H, s.portrait ? 0.42 : 0.4)) };
}

/** Small waves along the surface; `gap` is where something big breaks it. */
function surface(g: G, W: number, wl: number, t: number, gap?: [number, number]): void {
  for (let x = 0; x < W; x += 2) {
    const v = Math.sin(x * 0.11 + t * 1.6) + Math.sin(x * 0.043 - t * 1.1);
    if (gap && x > gap[0] && x < gap[1]) continue;
    fill(g, v > 0.9 ? C.S9 : v > -0.4 ? C.S6 : C.S4, x, wl, 2, 1);
  }
}

export function teich(s: Size): Draw {
  const { W, H } = s;
  const { back, wl, jx, jy, chim, deep } = becken(s);
  const side = layer(FW, FH, wels);
  const up = [layer(UW, UH, (p) => welsUp(p, true)), layer(UW, UH, (p) => welsUp(p, false))];
  const hx = jx + (s.portrait ? 26 : 34);
  return (g, n) => {
    g.drawImage(back, 0, 0);
    // Red lamp on the chimney and its long reflection.
    const on = n.still || Math.sin(n.t * 2.2) > -0.35;
    fill(g, on ? C.RED : C.RED_D, chim, wl - 64, 2, 2);
    const pass = n.beat < 1 ? 0 : n.beat > 1 ? 1 : n.still ? 0.5 : clamp01((n.bt - 1.6) / 8.5);
    const fx = lerp(W + 30, -FW - 50, pass);
    const shaded = n.beat === 1 && chim > fx - 12 && chim < fx + FW * 0.9;
    for (let j = 0; j < 30; j++) {
      if (shaded && j > 1) break;
      if ((j + Math.floor(n.t * 6)) % 3 === 2) continue;
      const wv = Math.sin(j * 0.8 + n.t * 2.4) * (1 + j * 0.09);
      fill(g, j < 10 && on ? C.RED : C.RED_D, chim + wv - (j < 14 ? 1 : 0), wl + 2 + j, j < 14 ? 3 : 2, 1);
    }
    for (let j = 0; j < 22; j++) if ((j + Math.floor(n.t * 5)) % 3) fill(g, j < 9 ? C.AMBER : C.BR4, jx - 6 + Math.sin(j * 0.9 + n.t * 2) * (1 + j * 0.1), wl + 2 + j, j < 9 ? 3 : 2, 1);
    // Small fry.
    for (let i = 0; i < 9; i++) {
      const x = ((W * 0.5 + i * 7 + Math.sin(i * 2.1) * 9 + n.t * 7) % (W + 40)) - 20;
      fill(g, C.S6, x, deep + 34 + Math.sin(i * 1.7 + n.t) * 5, 3, 1);
      fill(g, C.S5, x - 1, deep + 34 + Math.sin(i * 1.7 + n.t) * 5, 1, 1);
    }
    if (n.beat === 1 && pass < 1) {
      swim(g, side, fx, deep - FH / 2 + Math.sin(n.t * 0.7) * 3, n.t, n.still);
      barbels(g, fx + 5, deep + 3 + Math.sin(n.t * 0.7) * 3, n.t, -1, 42);
      for (let i = 0; i < 4; i++) {
        const k = (n.t * 0.5 + i * 0.25) % 1;
        fill(g, C.S7, fx + 14 + i * 5 + Math.sin(k * 9) * 2, deep - 14 - k * (deep - wl - 16), 1 + (i % 2), 1 + (i % 2));
      }
    }
    // Surfacing next to the jetty.
    const rise = n.ease(3, 1.8, 0.3);
    if (rise > 0) {
      const y = Math.round(lerp(H + 10, wl - 27, rise) + (n.still ? 0 : Math.sin(n.t * 1.1) * 1.4));
      const blink = !n.still && n.beat >= 3 && ((n.t % 4.2) < 0.16 || (n.beat === 5 && n.bt > 0.8 && n.bt < 2.6));
      g.drawImage(up[blink ? 1 : 0], hx, y);
      barbels(g, hx + 12, y + 37, n.t, -1, 30, 0.6);
      barbels(g, hx + 80, y + 37, n.t + 1, 1, 34, 0.6);
      // Whatever is under the surface gets the water's colour over it.
      g.save();
      g.beginPath();
      g.rect(hx - 34, wl + 1, UW + 74, H - wl);
      g.clip();
      g.fillStyle = tint(g);
      g.fillRect(hx - 34, wl + 1, UW + 74, H - wl);
      g.restore();
      g.fillStyle = hex(C.S8);
      for (let r = 0; r < 3; r++) {
        const k = n.still ? r / 3 : (n.t * 0.35 + r / 3) % 1;
        const hw = 42 + k * 26;
        for (const d of [-1, 1]) g.fillRect(Math.round(hx + 46 + d * hw - 4), wl + 1 + r, 8 - Math.round(k * 5), 1);
      }
    }
    // Surface.
    surface(g, W, wl, n.t, rise > 0.9 ? [hx + 6, hx + 86] : undefined);
    const walk = n.beat > 0 || n.still ? 1 : clamp01(n.t / 4.6);
    const px = lerp(-12, jx - 22, walk);
    drawPlayer(g, px, jy + 2, walk < 1 ? 'E' : n.beat >= 3 ? 'E' : 'SE', walk < 1 ? 'walk' : 'idle', walk < 1 ? n.t * 8 : n.t * 2, 0.84);
  };
}

/** The same pond a little later: something tall and black is out for a slow ride. */
export function teichHut(s: Size): Draw {
  const { W, H } = s;
  const { back, wl, jx, chim, deep } = becken(s);
  const side = layer(FW, FH, wels);
  return (g, n) => {
    g.drawImage(back, 0, 0);
    const on = n.still || Math.sin(n.t * 2.2) > -0.35;
    fill(g, on ? C.RED : C.RED_D, chim, wl - 64, 2, 2);
    for (let j = 0; j < 30; j++) if ((j + Math.floor(n.t * 6)) % 3 !== 2) fill(g, j < 10 && on ? C.RED : C.RED_D, chim + Math.sin(j * 0.8 + n.t * 2.4) * (1 + j * 0.09) - (j < 14 ? 1 : 0), wl + 2 + j, j < 14 ? 3 : 2, 1);
    for (let j = 0; j < 22; j++) if ((j + Math.floor(n.t * 5)) % 3) fill(g, j < 9 ? C.AMBER : C.BR4, jx - 6 + Math.sin(j * 0.9 + n.t * 2) * (1 + j * 0.1), wl + 2 + j, j < 9 ? 3 : 2, 1);
    // From the right edge past the lamp; when the sign is mentioned the hat is right next to it.
    const goal = jx + (s.portrait ? 26 : 44);
    const x = n.still ? goal : n.beat < 1 ? lerp(W + 14, goal + W * 0.16, clamp01(n.bt / 8)) : lerp(goal + W * 0.16, goal, 1 - (1 - clamp01(n.bt / 5)) ** 2);
    // Deep enough for the fish, high enough for the hat.
    const y = Math.max(deep - 22, wl + 14) + (n.still ? 0 : Math.sin(n.t * 0.7) * 1.5);
    swim(g, side, x, y, n.t, n.still);
    barbels(g, x + 5, y + 40, n.t, -1, 42);
    const going = n.beat < 1 && !n.still;
    drawHat(g, 'wels', { tilt: 0, sway: going ? 0.16 : 0.02, fall: 0, grow: 1 + (y + 18 - wl) / 90 }, x + 24, y + 18, -1);
    g.save();
    g.beginPath();
    g.rect(0, wl + 1, W, H - wl);
    g.clip();
    g.fillStyle = tint(g);
    g.fillRect(x - 40, wl + 1, FW + 60, H - wl);
    g.restore();
    surface(g, W, wl, n.t);
    // A small wave on both sides of it, spreading behind.
    for (let i = 0; i < 9; i++) {
      const k = (i + (n.still ? 0 : (n.t * 1.6) % 1)) / 9;
      fill(g, i < 4 ? C.S10 : C.S8, x + 32 + k * 46, wl + 1 + (i % 3), Math.max(1, 6 - k * 5), 1);
      if (i < 4) fill(g, C.S9, x + 12 - i * 3, wl + 1 + (i % 2), 3, 1);
    }
  };
}

let tintPattern: CanvasPattern | null = null;
export function tint(g: G): CanvasPattern {
  if (!tintPattern) tintPattern = g.createPattern(layer(8, 8, (p) => p.each(0, 0, 8, 8, (x, y) => (bayer(x, y) < 0.42 ? C.G0 : undefined))), 'repeat')!;
  return tintPattern;
}

/** A painted layer as raw pixels (to be sampled again). */
function layerPix(w: number, h: number, paint: (p: Pix) => void): Pix {
  let out: Pix | null = null;
  layer(w, h, (p) => {
    paint(p);
    out = p;
  });
  return out!;
}
