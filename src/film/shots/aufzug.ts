/** Behind the Regie: two openings in the wall, cabins going by, no door, no button, no stop. */

import { C, RAMP } from '../../art/palette';
import { drawPlayer } from '../cast';
import { layer, quantize, type Pix } from '../raster';
import { cone, fill, hazard, wall, wallLamp } from '../scenery';
import type { Draw, Size } from '../film';
import { CH, CW, paintCabin } from './haus';

const OW = 50;
const OH = 88;
const GAP = 12;
const PITCH = 100;
const SPEED = 23;

export function aufzug(s: Size): Draw {
  const { W, H } = s;
  const fl = s.portrait ? Math.round(H * 0.72) : s.safe - 12;
  const m = Math.round(W * (s.portrait ? 0.6 : 0.58));
  const xs = [m - GAP / 2 - OW, m + GAP / 2];
  const lamp = { x: m, y: fl - OH - 42 };
  const back = layer(W, H, (p: Pix) => {
    wall(p, 0, 0, W, fl, 0.42, 91, { pw: 46, ph: 34, light: (x, y) => 0.42 + Math.max(0, 1 - Math.hypot((x - lamp.x) / 190, (y - lamp.y) / 170)) * 0.95 });
    // Floor.
    p.each(0, fl, W, H - fl, (x, y) => {
      const d = Math.max(0, 1 - Math.hypot((x - m) / 170, (y - fl) / 60));
      const tile = (x + (y - fl) * (x < m ? 1 : -1)) % 34 === 0 || (y - fl) % 13 === 0;
      return quantize(0.16 + d * 0.36 - (tile ? 0.07 : 0) - (y - fl) * 0.002, RAMP.steelDark, x, y);
    });
    p.rect(0, fl, W, 1, C.S7).rect(0, fl - 5, W, 5, C.S4).rect(0, fl - 5, W, 1, C.S6);
    // The way back to the Regie: a warm doorway.
    const dx = Math.max(8, m - 172);
    p.rect(dx - 3, fl - 66, 40, 66, C.S5).rect(dx - 3, fl - 66, 40, 1, C.S8);
    p.each(dx, fl - 63, 34, 63, (x, y) => quantize(0.42 + (y - fl + 63) * 0.004, [C.BR0, C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE], x, y));
    p.rect(dx + 6, fl - 24, 26, 3, C.S7).rect(dx + 8, fl - 21, 24, 21, C.S4).rect(dx + 12, fl - 34, 12, 9, C.S2).rect(dx + 14, fl - 32, 8, 5, C.G1);
    p.rect(dx + 2, fl - 80, 30, 10, C.S1).text('REGIE', dx + 7, fl - 77, C.AMBER);
    // Frame of the lift and its name.
    const a = xs[0] - 7;
    const b = xs[1] + OW + 7;
    p.block(a, fl - OH - 6, b - a, OH + 6, C.S6, C.S9, C.S3);
    hazard(p, a, fl - 4, b - a, 4, 0.9);
    // Enamel arrows between the openings.
    p.rect(m - 4, fl - 60, 8, 22, C.WHITE);
    for (let i = 0; i < 4; i++) p.rect(m - i, fl - 57 + i, i * 2, 1, C.RED).rect(m - i, fl - 42 - i, i * 2, 1, C.RED);
    // Good advice, and better advice.
    const nx = s.portrait ? 8 : b + 12;
    const ny = s.portrait ? fl - 146 : fl - 76;
    p.rect(nx, ny, 46, 28, C.WHITE).rect(nx, ny, 46, 1, C.S10).rect(nx + 1, ny + 27, 46, 2, C.S2);
    p.text('BITTE', nx + 4, ny + 4, C.S2).text('ZÜGIG', nx + 4, ny + 11, C.S2).text('EINSTEIGEN', nx + 4, ny + 18, C.S2);
    p.rect(nx + 5, ny + 34, 42, 17, C.PEACH).rect(nx + 24, ny + 32, 4, 4, C.RED_D);
    p.text('NICHT', nx + 9, ny + 37, C.BR0).text('GRÜBELN', nx + 9, ny + 44, C.BR0);
    wallLamp(p, lamp.x, lamp.y, true);
    cone(p, lamp.x, lamp.y + 6, H - lamp.y - 20, 120, RAMP.steel, 0.32);
    wallLamp(p, lamp.x, lamp.y, true);
    p.rect(a - 4, fl - OH - 28, b - a + 8, 19, C.S1).rect(a - 3, fl - OH - 27, b - a + 6, 17, C.S2).rect(a - 3, fl - OH - 27, b - a + 6, 1, C.OCHRE).rect(a - 3, fl - OH - 11, b - a + 6, 1, C.OCHRE);
    p.text('UMLAUFAUFZUG', m - 47, fl - OH - 24, C.WHITE, 2);
    // A plant that waits for the lift as well.
    p.rect(a - 26, fl - 12, 14, 12, C.BR3).rect(a - 27, fl - 13, 16, 2, C.BR4);
    for (let i = 0; i < 9; i++) p.line(a - 19, fl - 13, a - 19 + (i - 4) * 4, fl - 26 - (4 - Math.abs(i - 4)) * 4, i & 1 ? C.G2 : C.G1);
  });
  const shaft = layer(OW, OH, (p) => p.each(0, 0, OW, OH, (x, y) => quantize(0.1 + (x < 3 || x > OW - 4 ? 0.1 : 0) - (y % 22 === 0 ? 0.04 : 0), RAMP.steelDark, x, y)));
  const cab = layer(CW, CH + 7, paintCabin);
  const walk0 = Math.round(xs[0] - 58);
  const walk1 = xs[0] + OW / 2;
  let inside: number | null = null;
  return (g, n) => {
    const t = n.still ? 0 : n.t;
    if (n.beat < 2) inside = null;
    const k = n.ease(2, 1.7, 1.6);
    // The first cabin that stands level with the floor once the player is at the opening.
    if (n.beat >= 2 && inside === null && k >= 1 && !n.still && (t * SPEED) % PITCH < 2) inside = t;
    g.drawImage(back, 0, 0);
    xs.forEach((x, lane) => {
      g.save();
      g.beginPath();
      g.rect(x, fl - OH, OW, OH);
      g.clip();
      g.drawImage(shaft, x, fl - OH);
      const off = (t * SPEED) % PITCH;
      for (let i = -1; i <= 2; i++) {
        const y = lane ? fl + off - i * PITCH : fl - off + i * PITCH;
        const Y = Math.round(y);
        g.drawImage(cab, x + (OW - CW) / 2, Y - CH);
        if (lane === 0 && inside !== null && i === 0) {
          const up = (t - inside) * SPEED;
          if (up < PITCH * 1.4) drawPlayer(g, x + OW / 2, fl - Math.round(up), 'S', 'idle', n.t * 2, 0.96);
        }
      }
      g.restore();
    });
    fill(g, C.S9, xs[0] - 1, fl - OH - 1, OW * 2 + GAP + 2, 1);
    if (n.still && n.beat >= 2) drawPlayer(g, walk1, fl, 'S', 'idle', 0, 0.96);
    else if (inside === null) {
      const x = walk0 + (walk1 - walk0) * k;
      const going = k > 0 && k < 1;
      drawPlayer(g, x, fl + 7 - Math.round(k * 6), k >= 1 ? 'N' : n.beat === 0 || going ? 'E' : 'NE', going ? 'walk' : 'idle', going ? x / 3.4 : n.t * 2, 0.98);
    }
  };
}
