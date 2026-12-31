/** Down the maintenance shaft: the chambers from behind, one lamp, then none. */

import { C, RAMP } from '../../art/palette';
import { drawPlayer } from '../cast';
import { stepped } from '../../art/brand/fx';
import { fbm, hash2, layer, quantize, veilRect, type Pix } from '../raster';
import { clamp01, cone, fill, grass, hazard, lerp, mirrored, moon, sky, wallLamp } from '../scenery';
import type { Draw, Size } from '../film';

const SHAFT = 58;

export function schacht(s: Size): Draw {
  const { W, H } = s;
  const top = Math.round(H * (s.portrait ? 0.5 : 0.52));
  const depth = Math.round(H * (s.portrait ? 1.35 : 1.85));
  const T = top + depth + (s.portrait ? 90 : 80);
  const cx = Math.round(W / 2);
  const l = cx - SHAFT / 2;
  const r = cx + SHAFT / 2;
  const floor = top + depth;
  const paint = (p: Pix) => {
    sky(p, top, 41, { stars: 0.006, cloud: 0.35, low: 0.42 });
    moon(p, Math.round(W * 0.8), Math.round(top * 0.3), 8);
    // The back of the house on the left.
    p.each(0, top - 86, Math.round(W * 0.3), 86, (x, y) => quantize(0.2 + (x % 18 === 0 || y % 9 === 0 ? -0.06 : 0) + (x > W * 0.3 - 4 ? 0.12 : 0), RAMP.steelDark, x, y));
    p.rect(0, top - 88, W * 0.3 + 3, 3, C.S5);
    for (let j = 0; j < 3; j++) p.rect(0, top - 70 + j * 11, W * 0.3, 5, C.S4).rect(0, top - 70 + j * 11, W * 0.3, 1, C.S6);
    // Earth: turf, clay, gravel, then the facility's own concrete.
    p.each(0, top, W, T - top, (x, y) => {
      const d = y - top;
      const wob = (fbm(x * 0.03, 1, 42, 3) - 0.5) * 16;
      if (d < 2) return C.G1;
      if (d < 26 + wob) return quantize(0.42 + (fbm(x * 0.12, y * 0.12, 43, 3) - 0.5) * 0.5, [0, 11, 12, 13], x, y);
      if (d < 44 + wob) return hash2(Math.floor(x / 3), Math.floor(y / 3), 44) > 0.72 ? C.S5 : quantize(0.36 + (fbm(x * 0.1, y * 0.1, 45, 2) - 0.5) * 0.4, [0, 1, 11, 12], x, y);
      return quantize(0.22 + (fbm(x * 0.05, y * 0.05, 46, 3) - 0.5) * 0.16 - (d % 34 === 0 ? 0.08 : 0), RAMP.steelDark, x, y);
    });
    grass(p, 0, W, () => top, C.G2, 47, 5, 0.6);
    // Rooms on both sides, seen from behind their walls.
    const rw = Math.round(Math.min(118, (W - SHAFT) / 2 - 12));
    const room = (x: number, y: number, h: number, kind: number, name: string) => {
      p.rect(x - 3, y - 3, rw + 6, h + 6, C.S5).rect(x - 3, y - 3, rw + 6, 1, C.S7);
      p.each(x, y, rw, h, (px, py) => {
        const tile = (px - x) % 16 === 0 || (py - y) % 16 === 0;
        return quantize(0.2 - (tile ? 0.07 : 0) + (py > y + h - 8 ? 0.08 : 0), RAMP.steelDark, px, py);
      });
      mirrored(p, name, x + 8, y + 7, C.S7, 1);
      const fy = y + h - 8;
      if (kind === 0) {
        p.block(x + rw - 34, fy - 16, 16, 16, C.S6, C.S8, C.S3).rect(x + rw - 30, fy - 11, 2, 2, C.S2).rect(x + rw - 24, fy - 11, 2, 2, C.S2).rect(x + rw - 30, fy - 6, 8, 1, C.S2);
        p.rect(x + 16, fy - 2, 26, 2, C.RED_D).rect(x + 50, y + 8, 1, 14, C.S5);
        p.rect(x + rw - 15, fy - 36, 13, 36, C.S3).rect(x + rw - 15, fy - 36, 13, 1, C.S6);
      } else if (kind === 1) {
        p.block(x + 14, y + 16, 44, 22, C.S3, C.S5, C.S1).rect(x + 17, y + 19, 38, 16, C.G0).rect(x + 20, y + 23, 18, 1, C.G1).rect(x + 20, y + 27, 26, 1, C.G1);
        p.block(x + 22, fy - 12, 28, 12, C.S4, C.S6, C.S2).rect(x + 26, fy - 10, 5, 3, C.BR3).rect(x + 34, fy - 10, 5, 3, C.G1);
        p.rect(x + rw - 26, fy - 26, 18, 26, C.S3).rect(x + rw - 26, fy - 26, 18, 1, C.S5);
        for (let i = 0; i < 4; i++) p.rect(x + rw - 23 + i * 4, fy - 21, 2, 12, i % 2 ? C.BR2 : C.S5);
      } else {
        for (let i = 0; i < 5; i++) p.rect(x + 8 + i * 20, y + 18, 3, h - 26, C.S4).rect(x + 8 + i * 20, y + 18, 1, h - 26, C.S6);
        p.rect(x + 4, y + 26, rw - 8, 5, C.BR2).rect(x + 4, y + 26, rw - 8, 1, C.BR4);
      }
    };
    const gap = depth / 3.1;
    const lx = l - 14 - rw;
    const rx = r + 14;
    room(lx, top + 58, 58, 0, 'KAMMER 04');
    room(rx, top + 58 + gap * 0.62, 62, 1, 'SEKTOR 08');
    room(lx, top + 58 + gap * 1.24, 54, 2, 'LAGER');
    room(rx, top + 58 + gap * 1.86, 52, 0, 'KAMMER 11');
    // The shaft itself.
    p.each(l, top, SHAFT, depth, (x, y) => {
      const e = Math.min(x - l, r - 1 - x);
      const ring = (y - top) % 40;
      return quantize(0.3 + (e < 4 ? 0.18 : e < 7 ? -0.12 : 0) - (ring < 1 ? 0.14 : ring < 3 ? -0.06 : 0) + (fbm(x * 0.12, y * 0.03, 48, 3) - 0.5) * 0.2, RAMP.steelDark, x, y);
    });
    // Pipes and a bundle of cables, with old round lamps that stopped caring.
    p.rect(l + 7, top + 4, 6, depth - 4, C.BR2).rect(l + 7, top + 4, 2, depth - 4, C.BR4).rect(r - 14, top + 4, 4, depth, C.S5).rect(r - 14, top + 4, 1, depth, C.S7);
    for (let y = top; y < floor; y++) for (let i = 0; i < 3; i++) p.set(r - 9 + i * 2 + Math.round(Math.sin(y * 0.05 + i) * 0.8), y, i === 1 ? C.RED_D : C.S1);
    for (let y = top + 34; y < floor; y += 52) p.rect(l + 5, y, 10, 4, C.S6).rect(r - 16, y, 12, 3, C.S6);
    for (let i = 1; i <= 10; i++) p.text(String(i), cx - 13 - (i > 9 ? 3 : 0), Math.round(top + (depth * i) / 11) - 2, C.S9);
    // Ladder.
    p.rect(cx - 8, top - 8, 2, depth + 4, C.S8).rect(cx + 6, top - 8, 2, depth + 4, C.S6);
    for (let y = top - 4; y < floor - 4; y += 7) p.rect(cx - 6, y, 12, 1, C.S9).rect(cx - 6, y + 1, 12, 1, C.S3);
    // Collar of the hatch.
    hazard(p, l - 6, top - 5, 8, 5);
    hazard(p, r - 2, top - 5, 8, 5);
    // Landing: a low room, one caged lamp, a door that leads to the cell.
    const bw = Math.min(W - 24, 210);
    p.rect(cx - bw / 2 - 3, floor - 50, bw + 6, 78, C.S5);
    p.each(cx - bw / 2, floor - 47, bw, 72, (x, y) => quantize(y > floor ? 0.36 - (y - floor) * 0.006 : 0.3 + (fbm(x * 0.06, y * 0.06, 49, 3) - 0.5) * 0.16 - ((x - cx + 400) % 40 === 0 ? 0.1 : 0), RAMP.steel, x, y));
    p.rect(cx - 8, floor - 47, 2, 47, C.S8).rect(cx + 6, floor - 47, 2, 47, C.S6);
    for (let y = floor - 45; y < floor - 2; y += 7) p.rect(cx - 6, y, 12, 1, C.S9);
    p.block(cx + bw / 2 - 52, floor - 40, 30, 40, C.S4, C.S7, C.S2).rect(cx + bw / 2 - 48, floor - 36, 22, 5, C.S1).text('03', cx + bw / 2 - 41, floor - 36, C.AMBER);
    p.rect(cx - bw / 2 + 14, floor - 14, 24, 14, C.BR2).rect(cx - bw / 2 + 14, floor - 14, 24, 1, C.BR4).text('F', cx - bw / 2 + 24, floor - 10, C.AMBER);
  };
  const lampAt = { x: cx + 34, y: floor - 34 };
  const lit = layer(W, T, (p) => {
    paint(p);
    wallLamp(p, lampAt.x, lampAt.y, true);
    p.glow(lampAt.x, lampAt.y, 104, 78, [12, 13, 15, 16, 26], 0.82);
    wallLamp(p, lampAt.x, lampAt.y, true);
    cone(p, cx, top, Math.round(depth * 0.4), 30, [3, 5, 7, 9, 10], 0.5);
  });
  const dark = layer(W, T, (p) => {
    paint(p);
    for (let i = 0; i < p.d.length; i++) p.d[i] = stepped(p.d[i], -4);
    wallLamp(p, lampAt.x, lampAt.y, false);
  });
  // The lid, open and shut.
  const lid = layer(SHAFT + 8, 8, (p) => p.block(0, 0, SHAFT + 8, 7, C.S6, C.S9, C.S2).rect(10, 2, 12, 2, C.S3));
  return (g, n) => {
    const fall = n.ease(3, 0.35, 2.2);
    // The lamp stutters before it dies. Without „Bildschirmflackern“ it simply goes out.
    const out = n.beat >= 4 && (n.still || n.bt > (n.blitz ? 1.1 : 0.35));
    const flick = n.blitz && n.beat === 4 && !n.still && n.bt > 0.35 && n.bt <= 1.1 && Math.floor(n.bt * 16) % 3 !== 0;
    const k = n.ease(1, 5.2) * 0.42 + n.ease(2, 6.4) * 0.38 + n.ease(3, 2.6) * 0.2;
    const y = lerp(top - 4, floor, k);
    const cam = Math.round(clamp01((y - H * 0.42) / (T - H)) * (T - H));
    g.drawImage(out || flick ? dark : lit, 0, -cam);
    if (fall > 0 && !out && !flick) veilRect(g, l, top - cam, SHAFT, Math.round(depth * 0.55), C.VOID, 0.55 * fall);
    // Lid on its hinge at the left edge.
    if (fall < 1) {
      const a = (1 - fall) * 1.72;
      for (let i = 0; i < SHAFT + 6; i++) {
        const X = l - 4 + Math.cos(a) * i;
        const Y = top - 5 - Math.sin(a) * i - cam;
        fill(g, i % 9 === 0 ? C.S4 : C.S7, X, Y - 1, 2, 4);
        fill(g, C.S9, X, Y - 1, 2, 1);
      }
    } else g.drawImage(lid, l - 4, top - 9 - cam);
    const climbing = k > 0 && k < 1 && !n.still;
    const before = k <= 0;
    if (before) drawPlayer(g, l - 20, top + 1 - cam, n.t > 2.4 || n.still ? 'E' : 'SE', 'idle', n.t * 2, 0.7);
    else drawPlayer(g, cx, y - cam, k >= 1 ? 'SE' : 'N', climbing ? 'walk' : 'idle', climbing ? y / 3.5 : n.t * 2, out || flick ? 0.42 : lerp(0.56, 0.98, k));
    if (out) fill(g, C.AMBER, cx, floor - 19 - cam, 1, 1);
  };
}
