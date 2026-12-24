/** The last photo of the evening, and the first one on which he does not hide. It belongs in an empty frame. */

import { drawActor, drawPlayer } from '../../film/cast';
import { bayer, fbm, hash2, layer, quantize, type Pix } from '../../film/raster';
import { BLENDEN } from '../../content/rooms/k4.layout';
import { C } from '../palette';
import { blendeRueck, BLENDEN_NAME } from '../rooms/k4/teile';
import { FH as H, FW as W, pruefer, type G } from './hilfe';

const BODEN = 82;

function halle(p: Pix): void {
  // The back wall, warm from two standard lamps.
  const warm = (x: number, y: number) => Math.max(0, 1 - Math.hypot((x - 30) / 66, (y - 40) / 60)) + Math.max(0, 1 - Math.hypot((x - 162) / 66, (y - 40) / 60));
  p.each(0, 0, W, BODEN, (x, y) => quantize(0.2 + warm(x, y) * 0.34 + (fbm(x * 0.2, y * 0.2, 61, 2) - 0.5) * 0.12, [C.VOID, C.S1, C.BR0, C.BR1, C.BR2, C.BR3], x, y));
  // The carpet, straight towards the camera.
  p.each(0, BODEN, W, H - BODEN, (x, y) => {
    const v = (y - BODEN) / (H - BODEN);
    const halb = 62 + v * 46;
    const d = Math.abs(x - 96) / halb;
    const l = 0.42 + warm(x, 70) * 0.2 - v * 0.12 + (fbm(x * 0.3, y * 0.3, 62, 2) - 0.5) * 0.2;
    if (d < 0.9) return quantize(l, [C.BR0, C.RED_D, C.RED_D, C.RED], x, y);
    if (d < 1) return quantize(l, [C.BR3, C.OCHRE, C.AMBER], x, y);
    const k = (x - 96) / (16 + v * 12) + 40;
    return k % 1 < 0.06 ? C.VOID : quantize(l - 0.06 + (hash2(Math.floor(k), 2, 63) - 0.5) * 0.12, [C.BR0, C.BR1, C.BR2, C.BR3], x, y);
  });
  // Five of the seven flats, turned round: everybody may read what they are.
  BLENDEN.slice(1, 6).forEach((b, i) => {
    const x0 = 1 + i * 38;
    const bild = blendeRueck(b);
    p.rect(x0 - 1, BODEN - 60, 36, 62, C.VOID);
    p.each(x0, BODEN - 59, 34, 60, (x, y) => bild.get(x - x0, y - BODEN + 61));
    const s = BLENDEN_NAME[b];
    p.text(s, Math.max(x0 + 4, Math.round(x0 + 17 - s.length * 2)), BODEN - 52, C.BR0);
  });
}

/** From here the garland reads the wrong way round. By now everybody can pronounce it. */
function girlande(p: Pix): void {
  const s = 'HERZLICH WILLKOMMEN';
  const vorn = layer(W, 26, (q) => {
    [...s].forEach((c, i) => {
      const x = 6 + i * 9.6;
      const y = 3 + Math.sin((i / (s.length - 1)) * Math.PI * 2 + Math.PI / 2) * -2 + 3;
      if (c === ' ') return;
      const f = [C.RED, C.G2, C.OCHRE][i % 3];
      for (let j = 0; j < 11; j++) q.rect(x + j * 0.32, y + j, Math.max(1, 8 - j * 0.64), 1, f);
      q.text(c, x + 2, y + 1, C.WHITE);
    });
  });
  const g = vorn.getContext('2d')!.getImageData(0, 0, W, 26).data;
  const farben = [C.RED, C.G2, C.OCHRE, C.WHITE];
  p.each(0, 0, W, 26, (x, y) => {
    const k = (y * W + (W - 1 - x)) * 4;
    if (!g[k + 3]) return undefined;
    const c = g[k] > 230 && g[k + 1] > 230 ? 3 : g[k] > 200 && g[k + 1] < 90 ? 0 : g[k + 1] > g[k] ? 1 : 2;
    return [C.RED_D, C.G1, C.BR4, C.S10][farben.indexOf(farben[c])];
  });
}

function staender(p: Pix, x: number, y: number): void {
  p.rect(x - 1, y - 46, 4, 47, C.VOID).rect(x, y - 45, 2, 45, C.BR4).rect(x, y - 45, 1, 45, C.OCHRE);
  p.line(x - 6, y, x, y - 5, C.BR3).line(x + 7, y, x + 1, y - 5, C.BR2).rect(x - 7, y - 40, 16, 1, C.BR4).rect(x - 7, y - 42, 1, 2, C.BR4).rect(x + 8, y - 42, 1, 2, C.BR4);
  // Hat, coat, posture.
  p.rect(x - 7, y - 47, 16, 2, C.VOID).rect(x - 4, y - 53, 10, 6, C.VOID).rect(x - 3, y - 52, 8, 5, C.S2).rect(x - 3, y - 48, 8, 1, C.RED_D);
  p.rect(x - 6, y - 38, 14, 4, C.VOID).rect(x - 5, y - 37, 12, 25, C.VOID).rect(x - 5, y - 37, 12, 3, C.G2).rect(x - 4, y - 34, 10, 21, C.G1);
  p.rect(x - 4, y - 34, 2, 21, C.G2).rect(x + 4, y - 34, 2, 21, C.G0).rect(x + 1, y - 36, 1, 23, C.G0).rect(x - 1, y - 37, 4, 2, C.S9);
  for (let j = 0; j < 3; j++) p.rect(x + 2, y - 31 + j * 6, 1, 1, C.AMBER);
}

/** Copies a drawing with only some of its dots: somebody who could not stand still. */
function verwackelt(g: G, male: (q: G) => void, dx: number, anteil: number): void {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const q = c.getContext('2d', { willReadFrequently: true })!;
  male(q);
  const im = q.getImageData(0, 0, W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bayer(x, y) >= anteil) im.data[(y * W + x) * 4 + 3] = 0;
  q.putImageData(im, 0, 0);
  g.drawImage(c, dx, 0);
}

export function gruppe(g: G): void {
  g.drawImage(layer(W, H, (p) => {
    halle(p);
    girlande(p);
    staender(p, 13, 112);
  }), 0, 0);
  drawActor(g, 'crow', 'verbeugen_se', 0, 38, 104, 0, true);
  drawPlayer(g, 160, 108, 'S', 'idle', 0, 1.15);
  pruefer(g, {}, 97, 108, 'FREUDE');
  drawActor(g, 'h1', 'freude_se', 0, 66, 101, 0, true);
  drawActor(g, 'hatzz', 'freude_sw', 0.2, 130, 99, 0, true);
  drawActor(g, 'vtgm', 'look_se', 0, 52, 121);
  // Twelve seconds. In the twelfth one he moved.
  const er = (q: G) => drawActor(q, 'r3mi', 'wave_se', 0.2, 77, 122);
  verwackelt(g, er, -9, 0.2);
  verwackelt(g, er, -6, 0.36);
  verwackelt(g, er, -3, 0.55);
  er(g);
  drawActor(g, 'gun', 'cuddle_sw', 0, 112, 122);
  drawActor(g, 'zottl', 'cap_sw', 0.3, 142, 121);
}
