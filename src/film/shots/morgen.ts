/** Dawn on the road below the facility: the first bus of the day, and a sign nobody has seen for months. */

import { C, RAMP } from '../../art/palette';

import { bayer, fbm, hash2, layer, quantize, type Pix } from '../raster';
import { beam, fill, fir, hills, mirrored } from '../scenery';
import type { Draw, Size } from '../film';
import { BH, bus, BW, wheel } from './bus';

const DAWN = [C.S1, C.S2, C.S3, C.S4, C.S6, C.BR4, C.OCHRE, C.PEACH];
const WORD = 'KALIBRIERUNGSANLAGE';

export function morgen(s: Size): Draw {
  const { W, H } = s;
  const road = s.portrait ? Math.round(H * 0.78) : s.safe - 18;
  const m = Math.round(W * (s.portrait ? 0.5 : 0.56));
  const k = W >= 300 ? 3 : 2;
  const sw = WORD.length * 4 * k - k;
  const sx = m - Math.round(sw / 2);
  const roof = Math.round(road * 0.5);
  const sy = roof - 14 - 5 * k;
  const back = layer(W, H, (p: Pix) => {
    p.each(0, 0, W, road, (x, y) => {
      const v = y / road;
      const cloud = Math.max(0, fbm(x * 0.012, y * 0.05, 92, 4) - 0.46);
      const warm = Math.max(0, 1 - Math.hypot((x - m) / (W * 0.8), (y - road * 0.86) / (road * 0.62)));
      if (v < 0.3 && cloud < 0.02 && hash2(x, y, 92) < 0.0018) return C.S9;
      return quantize(0.06 + v * v * 0.5 + warm * 0.34 + cloud * (0.35 + warm), DAWN, x, y);
    });
    hills(p, road - 34, 30, 0.012, 93, 0.34, { rim: 0.12 });
    // The house: long, dark, and a few windows awake.
    p.each(m - sw / 2 - 22, roof, sw + 44, road - roof, (x, y) => quantize(0.2 + (fbm(x * 0.07, y * 0.07, 94, 3) - 0.5) * 0.12 + (y < roof + 2 ? 0.22 : 0) - ((x - m) % 22 === 0 || (y - roof) % 17 === 0 ? 0.05 : 0), RAMP.steelDark, x, y));
    p.each(m - 26, roof - 9, 52, 9, (x, y) => quantize(0.18 + (y < roof - 7 ? 0.2 : 0), RAMP.steelDark, x, y));
    for (let r = 0; r < 3; r++) for (let i = 0; i < Math.floor((sw + 24) / 13); i++) if (hash2(i, r, 95) > 0.42) p.rect(m - sw / 2 - 10 + i * 13, roof + 12 + r * 17, 6, 7, hash2(r, i, 95) > 0.55 ? C.AMBER : C.S2);
    // Letters on their scaffold, and what their light does to the roof and the air.
    for (let x = sx + 3; x < sx + sw; x += 24) p.rect(x, sy - 2, 1, roof - sy + 2, C.S5).line(x, roof, x + 12, sy + 5 * k + 3, C.S4);
    p.rect(sx - 4, sy + 5 * k + 3, sw + 8, 2, C.S6);
    p.glow(m, sy + 6, sw * 0.62, 50, [C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE, C.AMBER], 0.7);
    p.each(m - sw / 2, roof + 1, sw, 16, (x, y) => (bayer(x, y) < 0.42 - (y - roof) * 0.03 ? C.BR3 : undefined));
    p.text(WORD, sx, sy, C.AMBER, k);
    for (let i = 0; i < WORD.length; i++) p.rect(sx + i * 4 * k + (k > 2 ? 1 : 0), sy + 1, 1, 1, C.WHITE);
    const top = hills(p, road - 6, 18, 0.016, 96, 0.17, { rim: 0.14 });
    for (let i = 0; i < 44; i++) {
      const x = hash2(i, 1, 97) * W;
      if (Math.abs(x - m) < sw * 0.44) continue;
      fir(p, x, top(x) + 3, 16 + hash2(i, 2, 97) * 26, hash2(i, 3, 97) > 0.5 ? C.S1 : C.S2, i);
    }
    // Wet road with the sign in it.
    p.each(0, road, W, H - road, (x, y) => {
      const d = y - road;
      if (d < 4) return d === 0 ? C.S6 : C.S3;
      return quantize(0.24 + (fbm(x * 0.03, y * 0.25, 98, 3) - 0.5) * 0.18 - d * 0.0012, RAMP.steelDark, x, y);
    });
    p.each(m - sw / 2, road + 8, sw, Math.min(46, H - road - 8), (x, y) => (Math.sin(y * 1.7 + fbm(x * 0.05, y, 99, 2) * 5) > 0.5 && bayer(x, y) < 0.34 ? C.BR3 : undefined));
    for (let x = 10; x < W; x += 62) p.rect(x, road + 27, 26, 2, C.S7);
  });
  const stop = layer(70, 74, (p) => {
    p.rect(10, 4, 2, 70, C.S6).ellipse(11, 10, 9, 9, C.G2).ellipse(11, 10, 7.6, 7.6, C.AMBER);
    mirrored(p, 'H', 8, 6, C.G2, 2);
    p.rect(1, 22, 22, 11, C.WHITE);
    mirrored(p, 'ENDE', 4, 25, C.S2);
    p.rect(34, 58, 34, 3, C.BR4).rect(34, 58, 34, 1, C.OCHRE).rect(37, 61, 2, 13, C.S5).rect(63, 61, 2, 13, C.S5);
  });
  const drive = layer(BW, BH, (p) => bus(p, { rider: false, turned: false }));
  const look = layer(BW, BH, (p) => bus(p, { rider: false, turned: true }));
  const wheels = [0, 1, 2, 3].map((i) => layer(18, 18, (p) => wheel(p, (i * Math.PI) / 8)));
  const lamp = beam(120, 26, [C.S3, C.BR4, C.OCHRE, C.AMBER, C.PEACH, C.WHITE], 0.95);
  const rest = Math.round(W * (s.portrait ? 0.62 : 0.4) - BW / 2);
  return (g, n) => {
    g.drawImage(back, 0, 0);
    // Seven small people on a roof who have no idea who is looking.
    const crowd = [-46, -30, -19, 4, 18, 33, 47];
    if (n.beat >= 1) crowd.forEach((d, i) => fill(g, C.VOID, m + d, roof - (i % 3 ? 6 : 8), i % 3 ? 3 : 2, i % 3 ? 6 : 8));
    // The bus is drawn driving to the right and shown mirrored: it comes from the right here.
    g.save();
    g.translate(W, 0);
    g.scale(-1, 1);
    const k0 = n.ease(0, 5.6, 0.6);
    const x = Math.round(-BW - 40 + (rest + BW + 40) * (1 - (1 - k0) * (1 - k0)));
    const y = road + 14 - 51;
    g.drawImage(stop, Math.min(rest + BW + 8, W - 30), road - 70);
    const flash = n.beat === 3 && !n.still && ((n.bt > 0.9 && n.bt < 1.7) || (n.bt > 2.5 && n.bt < 3.3));
    if (n.beat === 0 || flash) g.drawImage(lamp, x + BW - 6, y + 14);
    g.drawImage(n.beat >= 1 && n.beat < 3 ? look : drive, x, y + (k0 > 0 && k0 < 1 && Math.sin(n.t * 17) > 0.55 ? 1 : 0));
    const w = Math.floor((x / 5) % 4);
    g.drawImage(wheels[(w + 4) & 3], x + 27, y + 35);
    g.drawImage(wheels[(w + 4) & 3], x + 109, y + 35);
    if (n.beat >= 1 && n.beat < 3) fill(g, C.S2, x + 166, y + 38, 4, 6);
    g.restore();
  };
}


