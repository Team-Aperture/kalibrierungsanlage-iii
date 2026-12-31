/**
 * The last bus: one passenger, one driver, a lot of rain. Drawn driving to the right and
 * shown mirrored, so that the stop is on the side where the doors are.
 */

import { C, RAMP } from '../../art/palette';
import { drawPlayer } from '../cast';
import { fbm, hash2, layer, quantize, type Pix } from '../raster';
import { beam, cone, fill, fir, hills, mirrored, rain, sky, splashes } from '../scenery';
import type { Draw, Size } from '../film';

export const BW = 172;
export const BH = 62;

export function bus(p: Pix, o: { rider: boolean; turned: boolean }): void {
  const body = (x: number, y: number) => {
    const l = 0.62 - (y - 4) * 0.004 + (y < 6 ? 0.2 : 0) + (fbm(x * 0.06, y * 0.2, 3, 2) - 0.5) * 0.08;
    return y > 33 && y < 41 ? (y === 34 ? C.RED : C.RED_D) : quantize(l, RAMP.steel, x, y);
  };
  p.each(2, 4, BW - 4, 46, (x, y) => {
    const front = BW - 3 - Math.max(0, 14 - y) * 0.7;
    if (x > front || (x < 4 && y < 7)) return undefined;
    return body(x, y);
  });
  p.rect(8, 2, 60, 3, C.S6).rect(8, 2, 60, 1, C.S8);
  p.rect(2, 48, BW - 5, 3, C.S2);
  // Lit inside: light walls, seat backs, a rail.
  const glassed = (x: number, w: number) => {
    p.rect(x, 11, w, 19, C.S1);
    p.each(x + 1, 12, w - 2, 17, (px, py) => quantize(0.9 - (py - 12) * 0.028, [13, 15, 16, 26, 20], px, py));
    p.rect(x + 1, 15, w - 2, 1, C.BR3);
    for (let sx = x + 4; sx < x + w - 5; sx += 11) p.rect(sx, 22, 6, 7, C.G1).rect(sx, 22, 6, 1, C.G2);
  };
  for (let i = 0; i < 5; i++) glassed(8 + i * 24, 22);
  glassed(128, 18);
  // Windscreen and driver.
  p.each(149, 10, 19, 21, (x, y) => (x > BW - 5 - Math.max(0, 14 - y) * 0.7 ? undefined : quantize(0.62 - (y - 10) * 0.02, [12, 13, 15, 16, 26], x, y)));
  const hx = o.turned ? 153 : 155;
  p.rect(hx - 1, 24, 9, 7, C.S4).rect(hx, 17, 6, 7, C.OCHRE).rect(hx - (o.turned ? 1 : 0), 15, 7 + (o.turned ? 0 : 1), 3, C.S2);
  if (o.turned) p.rect(hx + 1, 19, 1, 1, C.S1).rect(hx + 3, 19, 1, 1, C.S1).rect(hx + 1, 22, 3, 1, C.S3);
  p.rect(163, 25, 1, 6, C.S1);
  // The passenger: a hood at the third window.
  if (o.rider) {
    p.ellipse(68, 20, 5.5, 6, C.BR4).rect(62, 25, 12, 4, C.BR4).ellipse(69.5, 21, 3.2, 3.6, C.BR0).rect(64, 14, 6, 1, C.OCHRE);
  }
  // Destination: the display knows only one word tonight.
  p.rect(78, 1, 44, 9, C.S1);
  mirrored(p, '7 ANLAGE', 84, 3, C.AMBER);
  // Lamps.
  p.rect(BW - 6, 38, 4, 6, C.WHITE).rect(1, 36, 3, 6, C.RED).rect(BW - 5, 45, 3, 4, C.S3);
  for (const wx of [36, 118]) p.rect(wx - 11, 42, 22, 9, C.S1);
}

export function wheel(p: Pix, a: number): void {
  p.ellipse(9, 9, 9, 9, C.VOID).ellipse(9, 9, 8, 8, C.S2).ellipse(9, 9, 5, 5, C.S6).ellipse(9, 9, 2, 2, C.S3);
  for (let i = 0; i < 4; i++) p.rect(9 + Math.cos(a + (i * Math.PI) / 2) * 3.6 - 0.5, 9 + Math.sin(a + (i * Math.PI) / 2) * 3.6 - 0.5, 1, 1, C.S2);
}

export function busfahrt(s: Size): Draw {
  const { W, H } = s;
  const road = s.portrait ? Math.round(H * 0.72) : s.safe - 40;
  const far = layer(W + 200, H, (p) => {
    sky(p, road, 7, { stars: 0, cloud: 0.7, low: 0.42, high: 0.12 });
    hills(p, road - 26, 40, 0.012, 5, 0.24);
    for (let i = 0; i < 34; i++) {
      const x = hash2(i, 1, 60) * (W + 200);
      const y = road - 34 + hash2(i, 2, 60) * 22;
      p.rect(x, y, hash2(i, 3, 60) > 0.7 ? 2 : 1, 1, hash2(i, 4, 60) > 0.4 ? C.BR4 : C.AMBER);
    }
  });
  const MW = W + 320;
  const mid = layer(MW, 90, (p) => {
    const top = hills(p, 72, 12, 0.02, 15, 0.14);
    for (let i = 0; i < 60; i++) {
      const x = hash2(i, 5, 61) * MW;
      fir(p, x, top(x) + 4, 18 + hash2(i, 6, 61) * 34, hash2(i, 7, 61) > 0.5 ? C.S1 : C.S2, i);
    }
  });
  const ground = layer(W, H - road, (p) => {
    p.each(0, 0, W, H - road, (x, y) => (y < 4 ? (y === 0 ? C.S5 : C.S3) : quantize(0.26 + (fbm(x * 0.03, y * 0.25, 9, 3) - 0.5) * 0.18 - y * 0.0012, RAMP.steelDark, x, y)));
  });
  const lamp = layer(120, 104, (p) => {
    p.rect(88, 10, 2, 94, C.S4).rect(88, 10, 1, 94, C.S6).rect(60, 9, 29, 2, C.S5).rect(54, 9, 10, 3, C.S6).rect(55, 12, 8, 2, C.PEACH);
    cone(p, 59, 14, 88, 40, [13, 15, 16, 26, 20], 0.55);
  });
  const imgs = {
    drive: layer(BW, BH, (p) => bus(p, { rider: true, turned: false })),
    talk: layer(BW, BH, (p) => bus(p, { rider: true, turned: true })),
    out: layer(BW, BH, (p) => bus(p, { rider: false, turned: false })),
  };
  const wheels = [0, 1, 2, 3].map((i) => layer(18, 18, (p) => wheel(p, (i * Math.PI) / 8)));
  const stop = layer(150, 96, (p) => {
    // Shelter with a bench and one tired tube, the round stop sign, a signpost.
    p.rect(6, 20, 78, 4, C.S7).rect(6, 20, 78, 1, C.S9).rect(8, 24, 3, 66, C.S5).rect(79, 24, 3, 66, C.S5);
    p.each(11, 26, 68, 48, (x, y) => ((x + y * 2) % 7 === 0 ? C.S6 : (x + y) % 2 ? C.S3 : undefined));
    p.rect(26, 25, 36, 2, C.WHITE);
    cone(p, 44, 27, 62, 34, [3, 5, 7, 9, 10], 0.5);
    p.rect(16, 72, 56, 3, C.BR3).rect(16, 72, 56, 1, C.OCHRE).rect(22, 75, 2, 14, C.S5).rect(64, 75, 2, 14, C.S5);
    p.rect(100, 26, 2, 64, C.S6).ellipse(101, 20, 10, 10, C.G2).ellipse(101, 20, 8.6, 8.6, C.AMBER).text('H', 98, 16, C.G2, 2);
    p.rect(90, 34, 23, 12, C.WHITE);
    mirrored(p, 'ENDE', 93, 38, C.S2);
    p.rect(126, 44, 2, 46, C.BR2).rect(116, 44, 32, 10, C.BR4).rect(116, 44, 32, 1, C.OCHRE);
    mirrored(p, 'ANLAGE', 120, 47, C.BR0);
  });
  const light = beam(110, 24, [3, 13, 15, 16, 26, 20], 0.8);
  const v0 = 92;
  // Upright the picture is narrow: the bus stops further left, so that the stop sign and ENDE are in it.
  const mitte = W * (s.portrait ? 0.38 : 0.46);
  const bx = Math.round(mitte - BW / 2);
  const by = road + 14 - 51;
  let braked = -1;
  return (g, n) => {
    g.save();
    g.translate(W, 0);
    g.scale(-1, 1);
    if (n.beat === 0) braked = -1;
    else if (braked < 0) braked = n.t - n.bt;
    const D = 2.6;
    const k = n.still ? 1 : braked < 0 ? 0 : Math.min(1, (n.t - braked) / D);
    const driven = n.still ? 0 : (braked < 0 ? n.t : braked) * v0 + (k > 0 ? v0 * D * (k - k ** 3 + k ** 4 / 2) : 0);
    const rest = n.still ? 0 : braked < 0 ? 9999 : braked * v0 + (v0 * D) / 2 - driven;
    g.drawImage(far, -Math.round((driven * 0.07) % 200), 0);
    const mo = Math.round((driven * 0.34) % MW);
    g.drawImage(mid, -mo, road - 86);
    if (MW - mo < W) g.drawImage(mid, MW - mo, road - 86);
    g.drawImage(ground, 0, road);
    // Street lamps and their streaks on the wet asphalt.
    const gap = 210;
    const first = Math.floor((driven - 120) / gap);
    for (let i = first; i <= first + Math.ceil(W / gap) + 1; i++) {
      const x = Math.round(i * gap + 60 - driven);
      if (n.beat > 0 && rest < 400 && x + driven > (braked * v0 + (v0 * D) / 2) + W * 0.2) continue;
      g.drawImage(lamp, x, road - 100);
      for (let j = 0; j < 20; j += 2) fill(g, j < 8 ? C.OCHRE : C.BR3, x + 58 + Math.round(Math.sin(j + n.t * 5) * 1.4), road + 16 + j, 2 + (j % 4 === 0 ? 1 : 0), 1);
    }
    for (let i = 0; i < 8; i++) {
      const x = ((((i * 62 - driven) % 496) + 496) % 496) - 40;
      fill(g, C.S6, x, road + 26, 26, 2);
    }
    const sx = Math.round(mitte + 46 + rest);
    if (sx < W + 10) g.drawImage(stop, sx, road - 88);
    const away = n.beat < 3 || n.still ? 0 : Math.max(0, n.bt - 1) ** 2 * 26;
    const out = n.beat >= 3;
    // Hidden behind the bus until it leaves.
    if (out) drawPlayer(g, sx + 26, road + 4, n.still || n.bt > 3.4 ? 'E' : 'S', 'idle', n.t * 2, 0.98);
    const X = bx + Math.round(away);
    const moving = k < 1 || away > 0;
    const bob = moving && Math.sin(n.t * 17) > 0.55 ? 1 : 0;
    const img = out ? imgs.out : n.beat >= 1 && k >= 1 ? imgs.talk : imgs.drive;
    if (!(out && n.still)) {
      g.drawImage(light, X + BW - 4, by + 18 + bob);
      g.drawImage(img, X, by + bob);
      const wi = Math.floor(((driven + away) / 5) % 4);
      g.drawImage(wheels[wi], X + 27, by + 35);
      g.drawImage(wheels[wi], X + 109, by + 35);
      for (let j = 0; j < 12; j += 2) fill(g, C.RED_D, X - 1 + (j % 4 ? 1 : 0), road + 16 + j, 3, 1);
      for (let i = 0; i < 5; i++) for (let j = 0; j < 14; j += 3) fill(g, j < 6 ? C.OCHRE : C.BR3, X + 12 + i * 24 + ((j * 5 + i) % 6), road + 17 + j, 9 - j / 2, 1);
    }
    if (!n.still) {
      rain(g, W, 0, road + 20, n.t, Math.round(W * 0.42), { slant: k < 1 ? -0.55 : -0.2, c: C.S6 });
      rain(g, W, 0, H, n.t * 1.25 + 7, Math.round(W * 0.14), { slant: k < 1 ? -0.55 : -0.2, c: C.S8, len: 6 });
      splashes(g, 0, W, road + 6, Math.min(H, road + 60), n.t, 34, C.S7);
    }
    g.restore();
  };
}
