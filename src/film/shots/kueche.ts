/** Home: the kitchen at night, the radio that should not be able to play, the old button. */

import { C, RAMP } from '../../art/palette';
import { bayer, fbm, hash2, hex, layer, Pix, quantize } from '../raster';
import { clamp01, cone, fill, sky, type G } from '../scenery';
import type { Draw, Size } from '../film';

/** When the pulses of the call sound (seconds after the radio starts), see `sfx('radio')`. */
export const RADIO_PULSES = [0.6, 1.1, 2.1, 2.6, 2.85, 4.1];
const pulse = (t: number): number => {
  let a = 0;
  for (const p of RADIO_PULSES) if (t >= p && t < p + 0.42) a = Math.max(a, 1 - (t - p) / 0.42);
  return a;
};

const WARM = [1, 11, 12, 13, 14, 15, 16, 26] as const;

/** The radio in its small size, 46×28. `on`: 0 dark, 1 playing. */
function smallRadio(p: Pix, x: number, y: number, on: boolean): void {
  p.block(x, y, 46, 26, C.BR2, C.BR4, C.BR1);
  p.rect(x + 1, y, 44, 1, C.OCHRE);
  p.each(x + 4, y + 5, 20, 16, (px, py) => ((px + py) % 2 ? C.BR1 : C.BR0));
  p.rect(x + 27, y + 5, 15, 7, on ? C.AMBER : C.S2);
  p.rect(x + 28, y + 6, 1, 5, on ? C.RED : C.S5);
  p.rect(x + 28, y + 16, 5, 5, C.S7).rect(x + 37, y + 16, 5, 5, C.S7).rect(x + 30, y + 16, 1, 2, C.S2).rect(x + 39, y + 18, 1, 2, C.S2);
  p.rect(x + 3, y + 26, 4, 2, C.BR0).rect(x + 39, y + 26, 4, 2, C.BR0);
}

function cup(p: Pix, x: number, y: number, c: number, band: number): void {
  p.rect(x, y - 8, 8, 8, c).rect(x, y - 8, 8, 1, C.WHITE).rect(x, y - 5, 8, 2, band).rect(x + 7, y - 8, 1, 8, C.S8);
  p.rect(x + 8, y - 7, 2, 1, c).rect(x + 9, y - 6, 1, 3, c).rect(x + 8, y - 3, 2, 1, c);
}

/** The ochre coat with its small lamp, on a hook. */
function coat(p: Pix, x: number, y: number): void {
  p.rect(x - 1, y - 4, 3, 4, C.S7);
  for (let j = 0; j < 46; j++) {
    const hw = j < 5 ? 3 + j * 1.3 : 9 + Math.sin(j * 0.09) * 1.5 + j * 0.06;
    p.each(x - hw, y + j, hw * 2, 1, (px, py) => quantize(0.72 - (px - x + hw) * 0.022 + (fbm(px * 0.3, py * 0.08, 4, 2) - 0.5) * 0.3, RAMP.rust, px, py));
  }
  p.ellipse(x, y + 5, 5, 5, C.BR1);
  p.line(x, y + 12, x, y + 45, C.BR1).line(x - 7, y + 9, x + 5, y + 24, C.S7);
  p.rect(x - 4, y + 14, 2, 2, C.S5);
}

interface KitchenState {
  radio: boolean;
  gone: boolean;
}

function kitchen(s: Size, st: KitchenState): HTMLCanvasElement {
  const { W, H } = s;
  const cy = Math.round(H * (s.portrait ? 0.68 : 0.66));
  const wx = Math.round(W * 0.06);
  const lampX = Math.round(W * 0.42);
  return layer(W, H, (p) => {
    const lit = (x: number, y: number) => {
      const d = Math.hypot((x - lampX) / (W * 0.55), (y - cy * 0.55) / (H * 0.62));
      return clamp01(1 - d) ** 1.3;
    };
    // Papered wall, tiles above the counter.
    p.each(0, 0, W, H, (x, y) => {
      const l = lit(x, y);
      if (y > cy - 30 && y < cy) {
        const seam = x % 10 === 0 || (y - cy + 30) % 10 === 0;
        return quantize(0.2 + l * 0.52 - (seam ? 0.12 : 0), RAMP.steel, x, y);
      }
      const stripe = Math.floor(x / 9) % 2 ? 0.05 : 0;
      const motif = (x % 18 === 4 || x % 18 === 5) && (y + (Math.floor(x / 18) % 2) * 9) % 18 < 2 ? 0.08 : 0;
      return l > bayer(x, y) * 0.75 ? quantize(0.2 + l * 0.42 + stripe + motif, WARM, x, y) : quantize(0.18 + l * 0.3 + stripe * 0.6, RAMP.steelDark, x, y);
    });
    // Window: rain, a few lights far away, and one dark hill.
    const ww = s.portrait ? 74 : 92;
    const wh = 74;
    const wy = 26;
    p.rect(wx - 3, wy - 3, ww + 6, wh + 6, C.BR3).rect(wx - 3, wy - 3, ww + 6, 1, C.OCHRE);
    const out = new Pix(ww, wh);
    sky(out, wh, 12, { stars: 0, cloud: 0.4, low: 0.4, high: 0.16 });
    for (let x = 0; x < ww; x++) {
      const t = 46 - Math.round(Math.exp(-(((x - ww * 0.68) / 16) ** 2)) * 13 + fbm(x * 0.06, 1, 8, 2) * 5);
      for (let y = t; y < wh; y++) out.set(x, y, y === t ? C.S2 : C.S1);
    }
    out.rect(ww * 0.68 - 5, 28, 11, 6, C.S1).rect(ww * 0.68 + 3, 21, 2, 9, C.S1);
    for (let i = 0; i < 26; i++) out.set(Math.round(hash2(i, 1, 9) * ww), 52 + Math.round(hash2(i, 2, 9) * 18), hash2(i, 3, 9) > 0.6 ? C.AMBER : C.BR4);
    for (let y = 0; y < wh; y++) for (let x = 0; x < ww; x++) p.set(wx + x, wy + y, out.get(x, y));
    p.rect(wx + ww / 2 - 1, wy, 3, wh, C.BR3).rect(wx, wy + 30, ww, 3, C.BR3).rect(wx - 6, wy + wh + 3, ww + 12, 4, C.BR4).rect(wx - 6, wy + wh + 6, ww + 12, 1, C.BR1);
    // Curtain and a stubborn little cactus.
    for (const side of [0, 1]) {
      for (let x = 0; x < 13; x++)
        for (let y = 0; y < wh + 6; y++) {
          const X = side ? wx + ww + 1 - x : wx - 2 + x;
          p.set(X, wy - 4 + y, quantize(0.46 + Math.sin(x * 1.3) * 0.16 - y * 0.0015, RAMP.red, X, y) === C.RED ? C.RED_D : quantize(0.3 + Math.sin(x * 1.3) * 0.14, [0, 11, 12, 17], X, y));
        }
    }
    const kx = wx + ww * 0.32;
    p.rect(kx, wy + wh - 4, 9, 7, C.BR4).rect(kx, wy + wh - 4, 9, 1, C.OCHRE).rect(kx + 2, wy + wh - 14, 5, 10, C.G2).rect(kx + 3, wy + wh - 14, 1, 10, C.MINT).rect(kx + 7, wy + wh - 11, 3, 2, C.G2).rect(kx + 9, wy + wh - 14, 1, 4, C.G2);
    // Shelf with the radio, its cord and the empty socket.
    const rx = Math.round(W * (s.portrait ? 0.4 : 0.38));
    const sy = Math.round(cy * 0.6);
    p.rect(rx - 10, sy, 78, 4, C.BR4).rect(rx - 10, sy, 78, 1, C.OCHRE).rect(rx - 10, sy + 4, 78, 1, C.BR0).rect(rx - 5, sy + 4, 3, 7, C.BR2).rect(rx + 60, sy + 4, 3, 7, C.BR2);
    smallRadio(p, rx, sy - 28, st.radio);
    cup(p, rx + 51, sy, C.S10, C.G2);
    const plug = rx + 48;
    p.line(rx + 44, sy - 6, plug, sy + 2, C.S1);
    for (let j = 0; j < 20; j++) p.set(plug + Math.round(Math.sin(j * 0.35) * 1.4), sy + 2 + j, C.S1);
    p.rect(plug - 2, sy + 22, 5, 5, C.S2).rect(plug - 1, sy + 27, 1, 3, C.S9).rect(plug + 1, sy + 27, 1, 3, C.S9);
    p.block(plug + 12, cy - 24, 11, 11, C.S10, C.WHITE, C.S7).ellipse(plug + 17.5, cy - 18.5, 3.6, 3.6, C.S8).rect(plug + 16, cy - 19, 1, 2, C.S1).rect(plug + 19, cy - 19, 1, 2, C.S1);
    // Fridge with the calendar, the note and two magnets.
    const fx = Math.round(W * (s.portrait ? 0.7 : 0.68));
    const fw = s.portrait ? 44 : 54;
    const fy = Math.round(cy * 0.36);
    p.each(fx, fy, fw, H - fy, (x, y) => quantize(0.5 + lit(x, y) * 0.42 - (x - fx) * 0.006, RAMP.steel, x, y));
    p.rect(fx, fy, fw, 1, C.WHITE).rect(fx + fw - 2, fy, 2, H - fy, C.S5).rect(fx, fy + 40, fw, 2, C.S4).rect(fx + 4, fy + 24, 2, 12, C.S5).rect(fx + 4, fy + 48, 2, 20, C.S5);
    p.rect(fx + 12, fy + 6, 26, 26, C.WHITE).rect(fx + 12, fy + 6, 26, 8, C.RED_D).text('NOV', fx + 20, fy + 8, C.WHITE);
    for (let i = 0; i < 20; i++) p.rect(fx + 14 + (i % 7) * 3.4, fy + 17 + Math.floor(i / 7) * 5, 2, 2, i === 9 ? C.RED : C.S8);
    if (!st.gone) {
      p.rect(fx + 14, fy + 48, 22, 17, C.PEACH).rect(fx + 14, fy + 64, 22, 1, C.OCHRE);
      for (let j = 0; j < 3; j++) p.rect(fx + 17, fy + 52 + j * 4, 9 + ((j * 5) % 8), 1, C.S5);
    }
    p.rect(fx + 23, fy + 46, 4, 4, C.RED).rect(fx + 36, fy + 72, 5, 5, C.MINT).rect(fx + 37, fy + 73, 1, 1, C.S1).rect(fx + 39, fy + 73, 1, 1, C.S1);
    // Door frame and coat hook.
    const dx = fx + fw + (s.portrait ? 6 : 14);
    if (W - dx > 26) {
      p.rect(dx + 4, cy * 0.4, 22, 3, C.BR3).rect(dx + 4, cy * 0.4, 22, 1, C.OCHRE);
      if (!st.gone) coat(p, dx + 15, Math.round(cy * 0.4) + 4);
      else p.rect(dx + 14, cy * 0.4 + 2, 2, 5, C.S7);
    }
    // Counter, sink, tap.
    p.each(0, cy, W, 7, (x, y) => (x >= fx - 2 ? undefined : quantize(0.5 + lit(x, y) * 0.5 - (y - cy) * 0.04, RAMP.wood, x, y)));
    p.each(0, cy + 7, fx - 2, H - cy - 7, (x, y) => {
      const d = x % 46;
      const edge = d === 0 || d === 1 || y < cy + 9;
      const knob = d > 38 && d < 42 && y > cy + 16 && y < cy + 20;
      return knob ? C.S8 : quantize(0.3 + lit(x, y) * 0.22 - (edge ? 0.16 : 0) - (y - cy) * 0.0022, RAMP.steel, x, y);
    });
    const tap = wx + ww + (s.portrait ? 4 : 12);
    p.rect(tap, cy - 20, 3, 20, C.S8).rect(tap, cy - 21, 13, 3, C.S9).rect(tap + 10, cy - 19, 3, 5, C.S8);
    // Dish rack.
    const rack = Math.round(W * 0.09);
    p.rect(rack, cy - 5, 38, 1, C.S8);
    for (let i = 0; i < 7; i++) p.rect(rack + 2 + i * 5, cy - 9, 1, 9, C.S7);
    p.ellipse(rack + 12, cy - 9, 8, 8, C.S9).ellipse(rack + 12, cy - 9, 5, 5, C.S10).ellipse(rack + 22, cy - 8, 7, 7, C.S8).ellipse(rack + 22, cy - 8, 4, 4, C.S9);
    if (st.gone) {
      cup(p, rx + 8, cy, C.S10, C.RED_D);
      p.each(rx + 22, cy - 3, 20, 5, (x, y) => ((x + y) % 5 === 0 ? C.RED_D : C.S10));
    }
    // The lamp over the table.
    p.rect(lampX, 0, 1, 14, C.S1).rect(lampX - 9, 14, 19, 5, C.S2).rect(lampX - 12, 18, 25, 3, C.S3).rect(lampX - 7, 21, 15, 2, C.PEACH);
    cone(p, lampX + 0.5, 23, cy - 20, 60, [13, 15, 16, 26, 20], 0.5);
  });
}

/** Somebody at the counter, seen from behind: only an outline against the light. */
function person(p: Pix, x: number, y: number, H: number): void {
  const shape = (px: number, py: number): boolean => {
    const u = px - x;
    const v = py - y;
    if ((u / 9.5) ** 2 + ((v - 11) / 11) ** 2 < 1) return true;
    if (Math.abs(u) < 4.5 && v > 18 && v < 28) return true;
    const sh = v < 25 ? 0 : 25 * Math.sqrt(clamp01((v - 25) / 15));
    return v >= 25 && Math.abs(u) < Math.min(25, sh) + clamp01((v - 40) / 30) * 2;
  };
  p.each(x - 32, y, 64, H - y, (px, py) => {
    if (!shape(px, py)) return undefined;
    const rim = !shape(px + 2, py - 2) || !shape(px + 1, py - 1);
    return rim ? (bayer(px, py) < 0.7 ? C.BR3 : C.BR2) : py < y + 26 ? C.S1 : quantize(0.12 + (fbm(px * 0.2, py * 0.1, 3, 2) - 0.5) * 0.1, RAMP.steelDark, px, py);
  });
}

function drops(g: G, x: number, y: number, w: number, h: number, t: number): void {
  for (let i = 0; i < 26; i++) {
    const sp = 6 + hash2(i, 1, 31) * 26;
    const px = Math.floor(hash2(i, 2, 31) * w);
    const py = (hash2(i, 3, 31) * h + t * sp) % h;
    const wob = Math.floor(Math.sin(py * 0.3 + i) * 1.2);
    fill(g, C.S8, x + Math.max(0, Math.min(w - 1, px + wob)), y + py, 1, 2);
    if (sp > 20) fill(g, C.S5, x + Math.max(0, Math.min(w - 1, px + wob)), y + py - 4, 1, 3);
  }
}

export function kueche(s: Size, after: boolean): Draw {
  const { W, H } = s;
  const cy = Math.round(H * (s.portrait ? 0.68 : 0.66));
  const off = kitchen(s, { radio: false, gone: false });
  const on = after ? null : kitchen(s, { radio: true, gone: false });
  const gone = after ? kitchen(s, { radio: false, gone: true }) : null;
  const who = layer(W, H, (p) => person(p, Math.round(W * (s.portrait ? 0.24 : 0.27)), cy - 46, H));
  const ww = s.portrait ? 74 : 92;
  const rx = Math.round(W * (s.portrait ? 0.4 : 0.38));
  const sy = Math.round(cy * 0.6);
  return (g, n) => {
    const left = after && n.beat >= 2 && (n.still || n.bt > 1.4);
    const playing = !after && n.beat >= 2;
    g.drawImage(left && gone ? gone : playing && on ? on : off, 0, 0);
    drops(g, Math.round(W * 0.06), 26, ww, 74, n.t);
    if (playing) {
      const a = 0.5 + 0.5 * Math.sin(n.t * 9);
      g.fillStyle = hex(a > 0.4 ? C.PEACH : C.AMBER);
      g.fillRect(rx + 29, sy - 22, 12, 5);
      for (let i = 1; i <= 3; i++) {
        const k = (n.t * 0.9 + i / 3) % 1;
        const r = 6 + k * 22;
        g.fillStyle = hex(k < 0.5 ? C.AMBER : C.BR4);
        for (let q = -5; q <= 5; q++) {
          const an = -Math.PI / 2 + q * 0.13;
          g.fillRect(Math.round(rx + 23 + Math.cos(an) * r), Math.round(sy - 26 + Math.sin(an) * r), 1, 1);
        }
      }
    }
    if (!left) g.drawImage(who, 0, n.still ? 0 : Math.round(Math.sin(n.t * 1.5) * 0.6));
  };
}

/** The radio, close: dial on zero, a green eye that follows the call, and the plug. */
export function radio(s: Size): Draw {
  const { W, H } = s;
  const bw = Math.min(236, W - 40);
  const bh = 116;
  const x0 = Math.round((W - bw) / 2);
  const y0 = Math.round((s.safe - bh) * (s.portrait ? 0.36 : 0.3));
  const base = y0 + bh;
  const eye = { x: x0 + bw - 32, y: y0 + 72 };
  const spkW = Math.round(bw * 0.44);
  const bg = layer(W, H, (p) => {
    p.each(0, 0, W, H, (x, y) => {
      const l = clamp01(1 - Math.hypot((x - W * 0.55) / (W * 0.62), (y - y0 - 40) / (H * 0.7)));
      const stripe = Math.floor(x / 22) % 2 ? 0.05 : 0;
      return l * 0.8 > bayer(x, y) ? quantize(0.12 + l * 0.3 + stripe, WARM, x, y) : quantize(0.14 + l * 0.22, RAMP.steelDark, x, y);
    });
    // Shelf board.
    p.each(0, base, W, H - base, (x, y) => quantize((y < base + 3 ? 0.82 : y < base + 22 ? 0.62 : 0.2) + (fbm(x * 0.02, y * 0.5, 6, 3) - 0.5) * 0.3, RAMP.wood, x, y));
    // Case with rounded corners, veneer and a carrying handle.
    const r = 10;
    p.each(x0, y0, bw, bh, (x, y) => {
      const cx = Math.max(x0 + r - x, x - (x0 + bw - 1 - r), 0);
      const cyy = Math.max(y0 + r - y, 0);
      if (Math.hypot(cx, cyy) > r) return undefined;
      const e = Math.min(x - x0, x0 + bw - 1 - x, y - y0);
      const grain = (fbm(x * 0.025, y * 0.4, 12, 3) - 0.5) * 0.3;
      return quantize((e < 2 ? 0.86 : e < 6 ? 0.42 : 0.58) + grain - (y - y0) * 0.0016, RAMP.wood, x, y);
    });
    // Loudspeaker cloth.
    p.each(x0 + 12, y0 + 14, spkW, bh - 30, (x, y) => {
      const e = x < x0 + 14 || y < y0 + 16;
      return e ? C.BR0 : (x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? C.BR3 : quantize(0.34 + (fbm(x * 0.06, y * 0.06, 2, 2) - 0.5) * 0.3, [11, 12, 13, 14], x, y);
    });
    // Feet and shadow.
    p.rect(x0 + 14, base, 18, 3, C.BR0).rect(x0 + bw - 32, base, 18, 3, C.BR0);
    p.each(x0 - 4, base + 3, bw + 8, 4, (x, y) => (bayer(x, y) < 0.6 ? C.BR0 : undefined));
    // Knobs.
    for (const kx of [x0 + spkW + 34, x0 + spkW + 62]) {
      p.ellipse(kx, y0 + 76, 11, 11, C.BR0).ellipse(kx, y0 + 75, 9.5, 9.5, C.S8).ellipse(kx, y0 + 75, 6.5, 6.5, C.S9).rect(kx - 1, y0 + 66, 2, 7, C.S2);
    }
    // The cord runs behind the case and comes forward again; the plug has been here since summer.
    const px = x0 + bw * 0.62;
    p.line(x0 + bw - 2, base - 12, x0 + bw + 10, base + 2, C.S1).line(x0 + bw - 2, base - 11, x0 + bw + 10, base + 3, C.S1);
    let lx = x0 + bw + 10;
    let ly = base + 3;
    for (let i = 1; i <= 40; i++) {
      const k = i / 40;
      const nx = x0 + bw + 10 + (px + 20 - x0 - bw - 10) * k;
      const ny = base + 3 + Math.sin(k * Math.PI) * 9 + k * 9;
      p.line(lx, ly, nx, ny, C.S1).line(lx, ly + 1, nx, ny + 1, C.S2);
      lx = nx;
      ly = ny;
    }
    p.block(px, base + 6, 21, 13, C.S3, C.S5, C.S1);
    p.rect(px - 11, base + 8, 11, 3, C.S9).rect(px - 11, base + 14, 11, 3, C.S9).rect(px - 11, base + 8, 11, 1, C.WHITE).rect(px - 11, base + 14, 11, 1, C.WHITE);
    // A spider has moved in between the prongs.
    for (let i = 0; i < 5; i++) p.set(px - 9 + i * 2, base + 12 + (i % 2), C.S8);
    p.line(px - 10, base + 11, px - 3, base + 13, C.S7).line(px - 10, base + 13, px - 3, base + 11, C.S7);
    p.rect(px - 7, base + 12, 2, 1, C.S1);
  });
  // Dial glass: painted live, because it glows with the call.
  const dx = x0 + spkW + 22;
  const dw = bw - spkW - 34;
  const dial = (lit: number) =>
    layer(dw, 34, (p) => {
      p.each(0, 0, dw, 34, (x, y) => quantize((lit ? 0.5 + lit * 0.36 : 0.05) - Math.abs(y - 17) * 0.012 - Math.abs(x - dw / 2) * 0.0022, lit ? [13, 15, 16, 26, 20] : [1, 2, 3, 4], x, y));
      p.rect(0, 0, dw, 1, C.S1).rect(0, 0, 1, 34, C.S1).rect(0, 33, dw, 1, C.BR1).rect(dw - 1, 0, 1, 34, C.BR1);
      for (let i = 0; i <= 24; i++) p.rect(10 + (i * (dw - 20)) / 24, 12, 1, i % 3 ? 3 : 6, C.BR0);
      for (let i = 0; i <= 8; i++) p.text(String(i), 9 + (i * (dw - 20)) / 8, 23, C.BR0);
      p.text('KANAL', 18, 4, C.BR0);
    });
  const dials = [dial(0.45), dial(1)];
  return (g, n) => {
    g.drawImage(bg, 0, 0);
    const k = n.still ? 0.8 : pulse(n.beat >= 1 ? n.t - (startOf(n) ?? 0) : -1);
    g.drawImage(dials[k > 0.35 ? 1 : 0], dx, y0 + 16);
    // The needle stands on 0, where no station is.
    fill(g, C.RED, dx + 9, y0 + 18, 3, 19);
    fill(g, C.SALMON, dx + 9, y0 + 18, 1, 19);
    // Magic eye: a green ring that closes with every pulse.
    for (let y = -11; y <= 11; y++)
      for (let x = -11; x <= 11; x++) {
        const d = Math.hypot(x, y);
        if (d > 11) continue;
        const a = Math.abs(Math.atan2(x, y));
        const open = 1.1 - k * 1.05;
        const c = d > 9.5 ? C.BR0 : d < 3.2 ? C.S1 : a < open ? C.G1 : bayer(x + 20, y + 20) < 0.5 + k * 0.5 ? (k > 0.3 ? C.CYAN : C.MINT) : C.G2;
        fill(g, c, eye.x + x, eye.y + y, 1, 1);
      }
    // The cloth trembles a little.
    if (k > 0.2) {
      g.fillStyle = hex(C.OCHRE);
      for (let i = 0; i < 40; i++) {
        const hx = Math.floor(hash2(i, Math.floor(n.t * 14), 3) * (spkW - 8));
        const hy = Math.floor(hash2(i, Math.floor(n.t * 14), 4) * (bh - 38));
        g.fillRect(x0 + 16 + hx, y0 + 18 + hy, 1, 1);
      }
    }
  };
}

/** Shot time at which beat 1 (the call) began; kept from frame to frame. */
let callAt = -1;
function startOf(n: { t: number; bt: number; beat: number }): number {
  if (n.beat === 1) callAt = n.t - n.bt;
  return callAt;
}

/** Back then: the HINWEIS button, pressed rather often, and an answer every time. */
export function knopf(s: Size): Draw {
  const { W, H } = s;
  const cw = Math.min(230, W - 44);
  const ch = Math.min(82, Math.round(s.safe * 0.5));
  const x0 = Math.round((W - cw) / 2);
  // Upright, screen and button stand in the upper middle instead of at the very top.
  const y0 = s.portrait ? Math.round((s.safe - ch - 66) * 0.4) : Math.round(s.safe * 0.08);
  const by = y0 + ch + 34;
  const bg = layer(W, H, (p) => {
    p.each(0, 0, W, H, (x, y) => quantize(0.24 + (fbm(x * 0.03, y * 0.05, 5, 3) - 0.5) * 0.12 + clamp01(1 - Math.hypot((x - W / 2) / 150, (y - y0 - ch / 2) / 100)) * 0.18, RAMP.steelDark, x, y));
    p.block(x0 - 10, y0 - 8, cw + 20, ch + 16, C.S4, C.S6, C.S2);
    p.rect(x0 - 2, y0 - 2, cw + 4, ch + 4, C.S1);
    p.each(x0, y0, cw, ch, (x, y) => quantize(0.2 + clamp01(1 - Math.hypot((x - W / 2) / (cw * 0.7), (y - y0 - ch / 2) / ch)) * 0.25 - (y % 2) * 0.08, [21, 21, 22, 22], x, y));
    for (const [sx, sy] of [[x0 - 7, y0 - 5], [x0 + cw + 5, y0 - 5], [x0 - 7, y0 + ch + 4], [x0 + cw + 5, y0 + ch + 4]]) p.rect(sx, sy, 2, 2, C.S8);
    // Console plate with the button's socket.
    p.each(0, y0 + ch + 14, W, H - y0 - ch - 14, (x, y) => quantize(0.36 + (fbm(x * 0.06, y * 0.06, 9, 3) - 0.5) * 0.14 - (y - y0 - ch - 14) * 0.0024 + (y < y0 + ch + 16 ? 0.24 : 0), RAMP.steel, x, y));
    p.each(W / 2 - 58, by - 14, 116, 40, (x, y) => (x < W / 2 - 56 || x >= W / 2 + 56 || y < by - 12 || y >= by + 24 ? (((x + y) % 8) + 8) % 8 < 4 ? C.OCHRE : C.S1 : C.S2));
  });
  const btn = (down: boolean) =>
    layer(100, 32, (p) => {
      const o = down ? 5 : 0;
      p.rect(0, 5, 100, 27, C.BR1);
      p.each(0, o, 100, 24, (x, y) => quantize((y < o + 2 ? 0.95 : 0.62) - (x - 50) * 0.0016 - (down ? 0.14 : 0), RAMP.hazard, x, y));
      p.text('HINWEIS', 23, o + 7, C.BR0, 2);
    });
  const up = btn(false);
  const down = btn(true);
  const rows = Math.floor((ch - 10) / 10);
  return (g, n) => {
    g.drawImage(bg, 0, 0);
    const period = 1.15;
    const press = n.still ? rows : Math.floor((n.t + 0.4) / period);
    const inP = n.still ? 1 : ((n.t + 0.4) % period) / period;
    g.drawImage(inP < 0.22 ? down : up, Math.round(W / 2 - 50), by - 6);
    // One line of light on the screen for every press, always answered.
    const first = Math.max(0, press - rows + 1);
    for (let i = first; i <= press; i++) {
      const y = y0 + 6 + (i - first) * 10;
      const full = i < press ? 1 : clamp01((inP - 0.3) * 2.2);
      let x = x0 + 18;
      fill(g, C.MINT, x0 + 7, y + 1, 4, 3);
      for (let k = 0; k < 9; k++) {
        const wd = 5 + Math.floor(hash2(i, k, 19) * 17);
        if (x + wd > x0 + cw - 10 || (k + 1) / 9 > full) break;
        fill(g, i === press ? C.CYAN : C.G2, x, y + 1, wd, 3);
        x += wd + 4;
      }
    }
  };
}
