/** The pit under the lift, up close: a round window, somebody behind it, and a flap marked FUTTER. */

import { drawHat } from '../../art/actors/hut';
import { C } from '../../art/palette';
import type { Draw, Size } from '../film';
import { bayer, fbm, layer, quantize } from '../raster';
import { clamp01, fill, lerp, wallLamp } from '../scenery';
import { CH, CW, du, fahrgast, huete, paintCabin } from './haus';
import { barbels, FH, FW, swim, tint, wels } from './teich';

/** The hat flies in beat 3 (seconds), and opens up in beat 6. */
const THROW = { beat: 3, at: 0.35, dur: 1.0 };
const OPEN = { beat: 6, at: 2.3, dur: 1.35 };

export function bullauge(s: Size): Draw {
  const { W, H } = s;
  const low = s.portrait ? H : s.safe;
  const r = Math.round(Math.min(s.portrait ? W * 0.36 : low * 0.36, 66));
  const px = Math.round(W * (s.portrait ? 0.56 : 0.62));
  // Upright the window sits a third of the way down, so that the picture is not half empty below the floor.
  const py = s.portrait ? Math.round(H * 0.36) : r + 12;
  // The flap sits right under the window, the cabin's floor a little lower.
  const flap = { x: px - 15, y: py + r + 15, w: 30, h: 15 };
  const floor = Math.min(low - 6, flap.y + flap.h + 14);
  const cx = Math.round(s.portrait ? W * 0.2 : px - r - 74);
  const back = layer(W, H, (p) => {
    p.each(0, 0, W, H, (x, y) => {
      const lamp = Math.max(0, 1 - Math.hypot((x - px) / (r * 2.4), (y - py) / (r * 1.9)));
      const slab = x % 46 === 0 || (y - py) % 38 === 0 ? -0.1 : 0;
      return quantize(0.16 + lamp * 0.24 + slab + (fbm(x * 0.05, y * 0.05, 88, 3) - 0.5) * 0.16, [C.VOID, C.S1, C.S2, C.S3, C.S4, C.S5], x, y);
    });
    // Pipes along the wall, a lamp, the water mark of a hundred years.
    p.block(0, py + r + 4, W, 4, C.S5, C.S7, C.S2);
    for (let x = 12; x < W; x += 58) p.rect(x, py + r + 2, 5, 8, C.S6).rect(x, py + r + 2, 5, 1, C.S8);
    p.each(0, floor + 3, W, H - floor, (x, y) => quantize(0.3 - (y - floor) * 0.006 + (fbm(x * 0.08, y * 0.3, 89, 2) - 0.5) * 0.24, [C.VOID, C.S1, C.G0, C.S3, C.S4], x, y));
    p.rect(0, floor + 3, W, 1, C.S6);
    if (!s.portrait) wallLamp(p, px + r + 34, py - 18, true);
    // The window's frame.
    p.ellipse(px, py, r + 7, r + 7, C.S1).ellipse(px, py, r + 6, r + 6, C.S6).ellipse(px, py, r + 4, r + 4, C.S8).ellipse(px + 1, py + 1, r + 3, r + 3, C.S4).ellipse(px, py, r, r, C.G0);
    for (let i = 0; i < 12; i++) p.rect(px - 1 + Math.cos((i * Math.PI) / 6) * (r + 3.4), py - 1 + Math.sin((i * Math.PI) / 6) * (r + 3.4), 2, 2, C.S10);
    // Sign and flap.
    p.block(flap.x - 2, flap.y - 9, 34, 9, C.AMBER, C.PEACH, C.BR3);
    p.text('FUTTER', flap.x + 3, flap.y - 7, C.S1);
    p.block(flap.x, flap.y + 1, flap.w, flap.h, C.S4, C.S7, C.S2).rect(flap.x + 3, flap.y + 4, flap.w - 6, flap.h - 6, C.VOID);
  });
  const water = layer(r * 2, r * 2, (p) =>
    p.each(0, 0, r * 2, r * 2, (x, y) => {
      if (Math.hypot(x + 0.5 - r, y + 0.5 - r) >= r) return undefined;
      const beam = Math.max(0, 0.22 - Math.abs(((x + y * 0.4) % 38) - 19) / 60) * (1 - y / (r * 2));
      return quantize(0.66 - (y / (r * 2)) * 0.5 + beam + (fbm(x * 0.05, y * 0.04, 90, 2) - 0.5) * 0.18, [C.VOID, C.S1, C.G0, C.G0, C.G1, C.S6], x, y);
    }),
  );
  const fish = layer(FW, FH, wels);
  const cab = layer(CW, CH + 7, paintCabin);
  const lid = layer(flap.w - 4, flap.h - 4, (p) => {
    p.block(0, 0, flap.w - 4, flap.h - 4, C.S6, C.S9, C.S3).rect(flap.w / 2 - 7, flap.h - 8, 10, 2, C.S1).rect(flap.w / 2 - 7, flap.h - 9, 10, 1, C.S10);
  });
  const vis = { x: Math.max(px - 8, px - r + 26), y: py + Math.round(r * 0.14) };
  return (g, n) => {
    g.drawImage(back, 0, 0);
    // ---- behind the glass
    const thrown = n.beat > THROW.beat || (n.beat === THROW.beat && (n.still || n.bt > THROW.at));
    const fly = n.beat > THROW.beat || n.still ? 1 : clamp01((n.bt - THROW.at) / THROW.dur);
    const open = n.beat > OPEN.beat ? 1 : n.beat < OPEN.beat ? 0 : n.still ? 1 : clamp01((n.bt - OPEN.at) / OPEN.dur);
    // The hat rises from the flap and finds a head all by itself.
    const drift = n.beat > OPEN.beat ? 1 : n.beat < THROW.beat ? 0 : n.still ? 1 : n.beat === OPEN.beat ? clamp01(0.55 + n.bt * 0.25) : clamp01(n.beat === THROW.beat ? (n.bt - 1.5) * 0.12 : 0.34 + (n.beat - THROW.beat - 1) * 0.1 + Math.min(0.1, n.bt * 0.02));
    // In the last moment the fish swims on, quite pleased with itself.
    const leave = n.beat < 8 || n.still ? 0 : clamp01((n.bt - 1.2) / 6.5) ** 1.5;
    const come = n.beat > 0 || n.still ? 1 : 1 - (1 - clamp01(n.bt / 3.2)) ** 2;
    const sway = n.still ? 0 : Math.sin(n.t * 0.8) * 3;
    const hx = vis.x + (1 - come) * (r * 1.6) - leave * (r + 60) + sway;
    const hy = vis.y + (n.still ? 0 : Math.sin(n.t * 1.1) * 1.6);
    g.save();
    g.beginPath();
    g.arc(px, py, r - 0.5, 0, Math.PI * 2);
    g.clip();
    g.drawImage(water, px - r, py - r);
    swim(g, fish, hx - 24, hy - 18, n.t, n.still);
    barbels(g, hx - 19, hy + 21, n.t, -1, 30);
    if (thrown && fly >= 1) {
      const from = { x: px + 4, y: py + r + 4 };
      const kx = lerp(from.x, hx, drift * drift);
      const ky = lerp(from.y, hy - (1 - drift) * 14, Math.sin(drift * Math.PI * 0.5));
      const loose = 1 - clamp01((drift - 0.8) / 0.2);
      const grow = Math.floor(open * 12) / 12;
      // The window is not as high as the hat. That does not bother the hat.
      drawHat(g, 'wels', { tilt: n.still ? 0 : Math.sin(n.t * 1.7) * 0.5 * loose, sway: leave > 0 ? 0.42 : Math.sin(n.t * 0.9) * 0.05, fall: 0, grow }, kx, ky, 0);
    }
    for (let i = 0; i < 7; i++) {
      const k = (n.t * 0.22 + i / 7) % 1;
      const wild = thrown && n.beat <= THROW.beat + 1 ? 1 : 0;
      fill(g, i % 3 ? C.S7 : C.S9, (wild ? px + 2 + (i - 3) * 3 : hx - 26 + (i % 3) * 5) + Math.sin(k * 9 + i) * 2, lerp(wild ? py + r : hy + 14, py - r, k), 1 + (i % 2), 1 + (i % 2));
    }
    g.globalAlpha = 0.5;
    g.fillStyle = tint(g);
    g.fillRect(px - r, py - r, r * 2, r * 2);
    g.globalAlpha = 1;
    g.restore();
    // Reflections on the glass.
    for (let i = 0; i < 16; i++) fill(g, C.S10, px - r * 0.72 + i * 0.9, py - r * 0.42 - i * 1.1, 2, 1);
    for (let i = 0; i < 7; i++) fill(g, C.S9, px - r * 0.76 + i * 0.9, py - r * 0.2 - i * 1.1, 1, 1);
    // ---- the flap: up while something goes through
    const up = !n.still && n.beat === THROW.beat && n.bt > THROW.at + 0.45 && n.bt < THROW.at + 1.6;
    if (up) g.drawImage(lid, 0, 0, flap.w - 4, 3, flap.x + 2, flap.y - 1, flap.w - 4, 3);
    else g.drawImage(lid, flap.x + 2, flap.y + 3);
    // ---- the cabin and who is in it
    const by = n.still ? 0 : Math.round(Math.sin(n.t * 0.5) * 1.4);
    const fx = cx;
    const fy = floor + by;
    fill(g, C.S6, fx - CW / 2 + 6, 0, 1, fy - CH);
    fill(g, C.S6, fx + CW / 2 - 7, 0, 1, fy - CH);
    g.drawImage(cab, fx - CW / 2, fy - CH);
    fahrgast('h1', 'idle_se', -13, [1, 4, 8])(g, fx, fy, n);
    fahrgast('hatzz', n.beat === THROW.beat && !n.still ? 'wave_se' : 'idle_se', 13, [0, 5, 7])(g, fx, fy, n);
    du('E')(g, fx, fy, n);
    huete([1, 4, 8], [0, 5, 7])(g, fx, fy, n);
    // The third hat: in HATZZ's hands, then in the air, turning like a plate.
    if (!thrown) drawHat(g, 'wels', { tilt: 0.1, sway: 0, fall: 0, grow: 0 }, fx + 24, fy - 24);
    else if (fly < 1) {
      const x = lerp(fx + 24, flap.x + flap.w / 2, fly);
      const y = lerp(fy - 24, flap.y + 9, fly) - Math.sin(fly * Math.PI) * 26;
      drawHat(g, 'wels', { tilt: Math.sin(fly * 14) * 0.7, sway: 0, fall: 0, grow: 0 }, x, y);
    }
    // Wet floor.
    for (let x = 0; x < W; x += 3) if (bayer(x, 1) < 0.3 + Math.sin(x * 0.1 + n.t) * 0.2) fill(g, C.S6, x, floor + 5 + ((x * 7) % 5), 2, 1);
  };
}
