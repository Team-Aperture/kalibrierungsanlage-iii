/**
 * The house cut open: the Umlaufaufzug in the middle, four floors, the attic with its two
 * big wheels and the pit below. The cabins really go round; a shot only decides which one
 * we ride in, how fast, and who else is on board.
 */

import { TIGHT } from '../../art/actors/hut';
import { C, RAMP } from '../../art/palette';
import { drawActor, drawFolded, drawPlayer } from '../cast';
import { bayer, fbm, hash2, layer, quantize, type Pix, type Ramp } from '../raster';
import { cone, fill, hazard, moon, sky, wallLamp, type G } from '../scenery';
import type { Now, Size } from '../film';

/** Floor to floor, and the clear height of a storey. */
export const PITCH = 116;
const ROOM = 94;
/** Clear width of one lane, the pillar between them, the shaft's outer walls. */
const LANE = 52;
const GAP = 10;
const WALL = 5;
const HALF = LANE + GAP / 2;
const R = (LANE + GAP) / 2;
const ATTIC = 116;
const SKY = 104;

export type Level = -1 | 0 | 1 | 2;

/** Height of a storey's floor (3 is the attic's). */
export const floorY = (n: number): number => SKY + ATTIC + (3 - n) * PITCH;
const TOP = floorY(3) + 4;
const BOTTOM = floorY(-1) + 34;
export const HOUSE_H = BOTTOM + R + 74;

const STRAIGHT = BOTTOM - TOP;
const TURN = Math.PI * R;
export const LOOP = 2 * STRAIGHT + 2 * TURN;
const CABINS = 12;
export const SPACING = LOOP / CABINS;

/** Position of a cabin's floor along the loop, relative to the middle of the shaft. */
export function along(s: number): { x: number; y: number } {
  let q = ((s % LOOP) + LOOP) % LOOP;
  if (q < STRAIGHT) return { x: -R, y: BOTTOM - q };
  q -= STRAIGHT;
  if (q < TURN) return { x: -R * Math.cos(q / R), y: TOP - R * Math.sin(q / R) };
  q -= TURN;
  if (q < STRAIGHT) return { x: R, y: TOP + q };
  q -= STRAIGHT;
  return { x: R * Math.cos(q / R), y: BOTTOM + R * Math.sin(q / R) };
}

/** Where on the loop a cabin stands level with a storey, going up (left) or down (right). */
export const at = (n: Level, lane: 'up' | 'down'): number => (lane === 'up' ? BOTTOM - floorY(n) : STRAIGHT + TURN + floorY(n) - TOP);

/** Which storey a cabin at `s` belongs to: the number somebody inside reads on the pillar. */
export function storey(s: number): Level {
  const { y } = along(s);
  return ([-1, 0, 1, 2] as Level[]).reduce((a, b) => (Math.abs(floorY(b) - y) < Math.abs(floorY(a) - y) ? b : a));
}

/** The cabin that comes level with ours on the other side when we are at `s` (see `Ride.riders`). */
export function opposite(s: number): number {
  const mine = along(s).y;
  let best = 0;
  let gap = Infinity;
  for (let i = 1; i < CABINS; i++) {
    const q = along(s - i * SPACING);
    if (q.x * along(s).x >= 0 || Math.abs(q.y - mine) >= gap) continue;
    gap = Math.abs(q.y - mine);
    best = i;
  }
  return best;
}

export interface HouseLook {
  /** The sign on the roof is on. */
  sign?: boolean;
  /** How many keys still hang on the rest plate in the workshop. */
  plate?: 0 | 1 | 2;
  /** The chandelier hangs straight, up under the ceiling, and is lit. */
  chandelier?: boolean;
  /** What the number stand in the lost-property office shows (the room's own rule; 'NR 47' at first). */
  queue?: string;
}

const WARM: Ramp = [C.S1, C.BR0, C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE, C.PEACH];
const WOOD: Ramp = [C.BR0, C.BR1, C.BR2, C.BR3, C.BR4, C.OCHRE];

// ---------------------------------------------------------------- the rooms

interface Side {
  p: Pix;
  /** x of the shaft's wall and the direction away from it. */
  o: number;
  k: 1 | -1;
  /** Ceiling and floor. */
  top: number;
  fl: number;
  /** Width of the room that is in the picture. */
  w: number;
}

/** Left edge of something `w` wide that begins `d` pixels away from the shaft. */
const bx = (s: Side, d: number, w: number): number => (s.k > 0 ? s.o + d : s.o - d - w);
const cx = (s: Side, d: number): number => s.o + s.k * d;

function shell(s: Side, base: number, seed: number, ramp: Ramp, o: { tile?: number; lamp?: number; glow?: Ramp; core?: number } = {}): void {
  const { p, top, fl, w } = s;
  const x0 = s.k > 0 ? s.o : s.o - w;
  const lx = o.lamp === undefined ? 0 : cx(s, o.lamp);
  p.each(x0, top, w, fl - top, (x, y) => {
    let v = base + (fbm(x * 0.05, y * 0.06, seed, 3) - 0.5) * 0.18 - ((fl - y) / ROOM) * 0.05;
    if (o.tile && ((x - s.o) % o.tile === 0 || (fl - y) % o.tile === 0)) v -= 0.06;
    if (o.lamp !== undefined) v += Math.max(0, 1 - Math.hypot((x - lx) / 74, (y - top - 10) / 84)) * 0.34;
    if (y - top < 5) v -= 0.12;
    if (fl - y < 4) v -= 0.1;
    return quantize(v, ramp, x, y);
  });
  // The floor's lit edge.
  p.each(x0, fl, w, 3, (x, y) => (y === fl ? (bayer(x, y) < 0.7 ? C.S7 : C.S6) : C.S3));
  if (o.lamp !== undefined) {
    wallLamp(p, lx, top + 8, true);
    cone(p, lx, top + 12, fl - top - 12, 46, o.glow ?? WARM, o.core ?? 0.42);
  }
}

/** Ebene 2, left: a wing nobody has opened since the handover. */
function closedWing(s: Side): void {
  shell(s, 0.13, 61, RAMP.steelDark, { tile: 18 });
  const { p, fl, top } = s;
  // Furniture under dust sheets.
  const sheet = (d: number, w: number, h: number, seed: number) =>
    p.each(bx(s, d, w), fl - h, w, h, (x, y) => {
      const u = (x - bx(s, d, w)) / w;
      const edge = h * (0.16 + Math.abs(u - 0.5) * 0.3 + fbm(x * 0.2, 1, seed, 2) * 0.1);
      if (y - (fl - h) < edge * 0.5) return undefined;
      return quantize(0.34 + (fbm(x * 0.16, y * 0.03, seed, 2) - 0.5) * 0.5 - (y - fl + h) * 0.002, RAMP.steelDark, x, y);
    });
  sheet(12, 34, 30, 5);
  sheet(58, 26, 48, 6);
  sheet(104, 40, 26, 7);
  const dx = bx(s, 88, 14);
  p.block(dx - 1, fl - 44, 26, 44, C.S2, C.S4, C.VOID).rect(dx + 2, fl - 40, 20, 40, C.S1);
  p.line(dx - 3, fl - 30, dx + 27, fl - 18, C.BR2).line(dx - 3, fl - 29, dx + 27, fl - 17, C.BR1).line(dx - 3, fl - 16, dx + 27, fl - 30, C.BR2);
  p.rect(bx(s, 20, 30), top + 12, 30, 9, C.S2).text('FLÜGEL C', bx(s, 20, 30) - 0, top + 14, C.S5);
}

/** Ebene 1, left: the Regie, as it was left a moment ago. */
function regie(s: Side): void {
  shell(s, 0.2, 62, RAMP.steel, { tile: 24, lamp: 60 });
  const { p, fl, top } = s;
  // Slats with a warm hall behind them.
  const wx = bx(s, 76, 62);
  p.rect(wx - 2, top + 18, 66, 40, C.S6).rect(wx, top + 20, 62, 36, C.S1);
  p.each(wx, top + 20, 62, 36, (x, y) => (y % 5 < 2 ? C.S4 : quantize(0.75 - (y - top - 20) * 0.012, WARM, x, y)));
  // Desk with its monitors, button and bell.
  const dx = bx(s, 22, 50);
  p.block(dx, fl - 24, 50, 24, C.S4, C.S7, C.S2).rect(dx + 2, fl - 26, 46, 3, C.S7).rect(dx + 2, fl - 26, 46, 1, C.S9);
  for (let i = 0; i < 2; i++) p.block(dx + 4 + i * 18, fl - 42, 16, 14, C.S2, C.S5, C.S1).rect(dx + 6 + i * 18, fl - 40, 12, 9, i ? C.G0 : C.S1).rect(dx + 7 + i * 18, fl - 38, 8, 1, i ? C.MINT : C.CYAN).rect(dx + 7 + i * 18, fl - 35, 5, 1, i ? C.G2 : C.S6);
  p.rect(dx + 41, fl - 28, 5, 2, C.RED).rect(dx + 42, fl - 30, 3, 2, C.SALMON);
  // A cup of cocoa that is still warm.
  p.rect(dx + 34, fl - 30, 4, 4, C.WHITE).rect(dx + 38, fl - 29, 1, 2, C.WHITE).rect(dx + 35, fl - 31, 2, 1, C.BR3);
  p.rect(bx(s, 8, 9), fl - 14, 9, 3, C.RED_D).rect(bx(s, 11, 3), fl - 11, 3, 11, C.S5).rect(bx(s, 8, 2), fl - 26, 2, 13, C.RED_D);
}

/** Ebene 0, left: the test hall with the big cube. */
function hall(s: Side): void {
  shell(s, 0.24, 63, RAMP.steel, { tile: 16, lamp: 34, core: 0.5 });
  const { p, fl, top } = s;
  const x = bx(s, 62, 40);
  p.block(x, fl - 40, 40, 40, C.S7, C.S10, C.S4);
  p.rect(x + 3, fl - 37, 34, 34, C.S8);
  p.rect(x + 11, fl - 27, 4, 4, C.S1).rect(x + 25, fl - 27, 4, 4, C.S1).rect(x + 12, fl - 16, 16, 2, C.S1).rect(x + 10, fl - 18, 2, 2, C.S1).rect(x + 28, fl - 18, 2, 2, C.S1);
  hazard(p, bx(s, 110, 60), fl - 5, 60, 5, 0.8);
  // The bench R-3MI and V-TGM share when they are at home.
  const b = bx(s, 14, 36);
  p.rect(b, fl - 10, 36, 3, C.BR3).rect(b, fl - 10, 36, 1, C.OCHRE).rect(b + 3, fl - 7, 2, 7, C.S5).rect(b + 31, fl - 7, 2, 7, C.S5);
  p.rect(bx(s, 24, 50), top + 20, 50, 11, C.S2).text('KAMMER 02', bx(s, 24, 50) + 7, top + 23, C.S9);
}

/** Ebene −1, left: the boiler that keeps all of it warm. */
function boiler(s: Side): void {
  shell(s, 0.17, 64, RAMP.steelDark, { tile: 20 });
  const { p, fl, top } = s;
  const x = bx(s, 20, 56);
  p.each(x, fl - 62, 56, 62, (px, y) => {
    const u = (px + 0.5 - x - 28) / 28;
    const v = y - fl + 62;
    if (v < 14 && Math.hypot(u, (v - 14) / 14) > 1) return undefined;
    return quantize(0.5 - Math.abs(u + 0.25) * 0.34 - (v % 16 === 0 ? 0.14 : 0) + (fbm(px * 0.1, y * 0.1, 65, 2) - 0.5) * 0.14, [C.S1, C.S2, C.BR0, C.BR1, C.BR2, C.BR3], px, y);
  });
  // The fire door: a round smile of embers.
  p.ellipse(x + 28, fl - 22, 13, 13, C.S2).ellipse(x + 28, fl - 22, 11, 11, C.BR3).ellipse(x + 28, fl - 22, 9, 9, C.OCHRE).ellipse(x + 28, fl - 20, 7, 6, C.PEACH);
  for (let i = -2; i <= 2; i++) p.rect(x + 28 + i * 4, fl - 31, 1, 18, C.S2);
  p.glow(x + 28, fl - 22, 58, 44, WARM, 0.75, (c) => c < 6 || c === C.BR0 || c === C.BR1);
  p.ellipse(x + 28, fl - 48, 6, 6, C.S9).ellipse(x + 28, fl - 48, 5, 5, C.WHITE).line(x + 28, fl - 48, x + 31, fl - 51, C.RED);
  // Pipes to everywhere.
  p.rect(x + 24, top, 8, fl - 62 - top + 2, C.BR2).rect(x + 24, top, 2, fl - 62 - top + 2, C.BR4);
  p.rect(s.k > 0 ? x + 30 : 0, top + 9, s.k > 0 ? p.w : x + 26, 6, C.BR2).rect(s.k > 0 ? x + 30 : 0, top + 9, s.k > 0 ? p.w : x + 26, 1, C.BR4);
  for (let i = 0; i < 5; i++) p.rect(bx(s, 88 + i * 24, 5), top + 7, 5, 10, C.S5);
  p.block(bx(s, 86, 30), fl - 14, 30, 14, C.S2, C.S4, C.S1).ellipse(bx(s, 86, 30) + 10, fl - 14, 8, 4, C.S1).ellipse(bx(s, 86, 30) + 20, fl - 15, 8, 5, C.S1);
}

/** Ebene 2, right: the Lichthof under the moon, with something large that hangs askew. */
function court(s: Side, look: HouseLook): void {
  const { p, fl, top } = s;
  const lit = !!look.chandelier;
  shell(s, lit ? 0.34 : 0.19, 66, RAMP.steelDark, { tile: 0 });
  // Tall windows.
  for (let i = 0; i < 4; i++) {
    const x = bx(s, 74 + i * 34, 24);
    p.each(x - 2, top + 6, 28, 72, (px, y) => {
      const u = px - x;
      const v = y - top - 6;
      const arch = v < 12 ? Math.hypot((u - 12) / 13, (v - 13) / 13) : 0;
      if (arch > 1.06) return undefined;
      const rim = u < 0 || u > 23 || v > 69 || arch > 0.92;
      if (rim) return C.S5;
      if (u % 8 === 7 || v % 14 === 13) return C.S4;
      return quantize(0.86 - v * 0.004 - fbm(px * 0.06, y * 0.05, 67, 3) * 0.24, [C.S4, C.S6, C.S8, C.S9, C.S10, C.WHITE], px, y);
    });
    // The light they throw on the floor.
    p.each(x - 46, top + 30, 74, fl - top - 30, (px, y) => {
      const t = (y - top - 30) / (fl - top - 30);
      const c = x + 12 - t * 34;
      const d = Math.abs(px - c) / (12 + t * 4);
      return d < 1 && (1 - d) * 0.34 > bayer(px, y) ? (lit ? C.S8 : C.S7) : undefined;
    });
  }
  // Chequered floor edge and a plant that copes.
  for (let x = 0; x < s.w; x += 8) p.rect(bx(s, x, 8), fl, 8, 2, (x / 8) & 1 ? C.S9 : C.S4);
  const px = bx(s, 6, 14);
  p.rect(px, fl - 9, 14, 9, C.BR3).rect(px, fl - 9, 14, 1, C.BR4);
  for (let i = 0; i < 26; i++) p.rect(px + 1 + hash2(i, 1, 68) * 12 + (hash2(i, 2, 68) - 0.5) * 10, fl - 11 - hash2(i, 3, 68) * 24, 2, 2, hash2(i, 4, 68) > 0.6 ? C.G2 : C.G1);
  // The chandelier.
  const mx = cx(s, 42);
  const tilt = lit ? 0 : 0.42;
  const my = lit ? top + 14 : top + 34;
  p.rect(mx, top, 1, my - top, C.S7);
  const bar = (x: number, y: number, half: number, a: number) => {
    p.line(x - half * Math.cos(a), y - half * Math.sin(a), x + half * Math.cos(a), y + half * Math.sin(a), C.OCHRE);
    p.line(x - half * Math.cos(a), y + 1 - half * Math.sin(a), x + half * Math.cos(a), y + 1 + half * Math.sin(a), C.BR3);
    return [
      { x: x - half * Math.cos(a), y: y - half * Math.sin(a) },
      { x: x + half * Math.cos(a), y: y + half * Math.sin(a) },
    ];
  };
  const drop = (q: { x: number; y: number }, len: number, c: number, r: number) => {
    p.rect(q.x, q.y, 1, len, C.S6);
    p.ellipse(q.x + 0.5, q.y + len + r - 1, r, r, c);
    if (lit) p.glow(q.x, q.y + len + r, 22, 18, WARM, 0.9, (v) => v < 7);
    p.ellipse(q.x + 0.5, q.y + len + r - 1, r, r, lit ? C.PEACH : c);
  };
  const [l, r] = bar(mx, my, 22, tilt);
  p.rect(l.x, l.y, 1, 10, C.S6).rect(r.x, r.y, 1, 8, C.S6);
  const [a, b] = bar(l.x, l.y + 10, 10, -tilt * 0.6);
  const [c, d] = bar(r.x, r.y + 8, 9, tilt * 0.8);
  drop(a, 4, C.S5, 3);
  drop(b, 7, C.BR3, 3);
  drop(c, 5, C.G2, 3);
  drop(d, 3, C.S6, 4);
}

/** Middle of a seat in the Fundbüro, measured from the shaft (four of them, one is different). */
export const SEAT = (i: number): number => 70 + i * 11;

/** Ebene 1, right: the Fundbüro. */
function lost(s: Side, look: HouseLook = {}): void {
  shell(s, 0.26, 69, RAMP.steel, { tile: 22, lamp: 36, core: 0.5 });
  const { p, fl, top } = s;
  // Counter with a bell.
  const cxx = bx(s, 14, 44);
  p.block(cxx, fl - 22, 44, 22, C.BR2, C.OCHRE, C.BR0).rect(cxx - 1, fl - 24, 46, 3, C.BR4).rect(cxx - 1, fl - 24, 46, 1, C.OCHRE);
  p.text('FUND', cxx + 14, fl - 15, C.BR0);
  p.rect(cxx + 36, fl - 27, 5, 3, C.AMBER).rect(cxx + 38, fl - 28, 1, 1, C.WHITE);
  // Lockers.
  const lx = bx(s, 68, 36);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) p.block(lx + i * 12, fl - 60 + j * 15, 12, 15, C.G1, C.G2, C.G0).rect(lx + i * 12 + 8, fl - 53 + j * 15, 1, 3, C.S9).rect(lx + i * 12 + 3, fl - 56 + j * 15, 5, 3, C.S1);
  // Shelf of everything that ever got left behind.
  const hx = bx(s, 112, 76);
  for (let j = 0; j < 4; j++) {
    const y = fl - 6 - j * 19;
    p.rect(hx, y, 76, 2, C.S6).rect(hx, y, 76, 1, C.S8);
    for (let i = 0; i < 9; i++) {
      const h = 5 + Math.floor(hash2(i, j, 71) * 9);
      const w = 4 + Math.floor(hash2(j, i, 72) * 4);
      p.block(hx + 2 + i * 8, y - h, w, h, [C.RED_D, C.BR3, C.G2, C.S7, C.OCHRE, C.S5][Math.floor(hash2(i, j, 73) * 6)], C.S9, C.S2);
    }
  }
  p.rect(hx, top + 20, 2, fl - top - 20, C.S5).rect(hx + 74, top + 20, 2, fl - top - 20, C.S5);
  // Four seats for those who wait. The third one comes from another row.
  for (let i = 0; i < 4; i++) {
    const x = cx(s, SEAT(i)) - 5;
    const [c, hi, lo] = i === 2 ? [C.OCHRE, C.AMBER, C.BR3] : [C.S7, C.S9, C.S4];
    p.block(x, fl - 21, 9, 9, c, hi, lo).rect(x, fl - 12, 9, 3, hi).rect(x, fl - 10, 9, 1, lo).rect(x + 4, fl - 9, 1, 9, C.S5);
  }
  p.rect(cx(s, SEAT(0)) - 4, fl - 8, SEAT(3) - SEAT(0) + 7, 1, C.S5);
  // The queue: a stand with a number.
  const nummer = look.queue ?? 'NR 47';
  p.rect(bx(s, 34, 26), top + 22, 26, 11, C.S1).text(nummer, bx(s, 34, 26) + (nummer.length < 5 ? 5 : 4), top + 25, C.RED);
}

/** Ebene 0, right: the track where it all began. */
function track(s: Side): void {
  shell(s, 0.24, 74, RAMP.steel, { tile: 26, lamp: 52, core: 0.46 });
  const { p, fl, top } = s;
  const gate = (d: number) => {
    const x = bx(s, d, 34);
    p.rect(x, fl - 44, 3, 44, C.S7).rect(x + 31, fl - 44, 3, 44, C.S5);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) p.rect(x + i * 4, fl - 48 + j * 4, 4, 4, (i + j) & 1 ? C.WHITE : C.S1);
  };
  gate(18);
  gate(86);
  for (let i = 0; i < 9; i++) p.rect(bx(s, 8 + i * 20, 3), fl - 9, 3, 9, i & 1 ? C.RED : C.WHITE).rect(bx(s, 7 + i * 20, 5), fl - 2, 5, 2, C.S2);
  const x = bx(s, 26, 58);
  p.block(x, top + 14, 58, 18, C.BR2, C.BR4, C.BR0).rect(x + 3, top + 17, 24, 12, C.WHITE).rect(x + 5, top + 20, 18, 1, C.S6).rect(x + 5, top + 23, 14, 1, C.S6).rect(x + 31, top + 17, 22, 12, C.PEACH).rect(x + 33, top + 21, 14, 1, C.BR3).rect(x + 33, top + 24, 9, 1, C.BR3);
}

/** Ebene −1, right: the workshop. */
function workshop(s: Side, look: HouseLook): void {
  shell(s, 0.22, 75, RAMP.steel, { tile: 24, lamp: 74, core: 0.55 });
  const { p, fl, top } = s;
  // The rest plate and whoever is still hanging on it.
  const x = bx(s, 54, 40);
  p.rect(x, top + 24, 40, 36, C.S9).rect(x + 1, top + 25, 38, 34, C.WHITE);
  const key = (ax: number, ay: number, ex: number, ey: number, c: number) => {
    p.line(ax, ay, ex, ey, C.S5).line(ax + 1, ay, ex + 1, ey, C.S7);
    p.ellipse(ax, ay, 7, 7, C.S5).ellipse(ax, ay, 5, 5, C.S1).rect(ax - 2, ay, 5, 1, c);
  };
  const n = look.plate ?? 2;
  if (n >= 1) key(x + 28, top + 48, x + 11, top + 29, C.WHITE);
  if (n >= 2) key(x + 12, top + 48, x + 29, top + 29, C.WHITE);
  if (n === 0) for (const q of [12, 28]) for (let i = 0; i < 20; i++) p.set(x + q + Math.cos(i / 3.2) * 7, top + 48 + Math.sin(i / 3.2) * 7, C.S8);
  p.rect(x + 11, top + 56, 18, 3, C.RED_D);
  // Tools and the bench.
  const tx = bx(s, 108, 40);
  p.rect(tx, top + 30, 40, 24, C.BR2).rect(tx, top + 30, 40, 1, C.BR4);
  for (let i = 0; i < 3; i++) p.rect(tx + 6 + i * 8, top + 34, 2, 15, C.S8).rect(tx + 4 + i * 8, top + 33, 6, 3, C.S8);
  p.rect(tx + 32, top + 34, 2, 15, C.RED).rect(tx + 32, top + 34, 5, 2, C.RED);
  const b = bx(s, 116, 58);
  p.rect(b, fl - 18, 58, 4, C.BR4).rect(b, fl - 18, 58, 1, C.OCHRE).rect(b + 3, fl - 14, 3, 14, C.BR1).rect(b + 52, fl - 14, 3, 14, C.BR1);
}

// ---------------------------------------------------------------- the whole house

function paintHouse(p: Pix, W: number, look: HouseLook): void {
  const m = Math.round(W / 2);
  const roof = SKY;
  sky(p, roof + 40, 77, { stars: 0.006, cloud: 0.4, low: 0.4 });
  moon(p, Math.round(m + Math.min(W * 0.36, 150)), 30, 8);
  // Solid house, then everything is cut out of it.
  p.each(0, roof + 2, W, HOUSE_H - roof - 2, (x, y) => quantize(0.16 + (fbm(x * 0.05, y * 0.05, 78, 3) - 0.5) * 0.14 - ((y + (Math.floor(x / 30) % 2) * 8) % 16 === 0 || x % 30 === 0 ? 0.05 : 0), RAMP.steelDark, x, y));
  p.rect(0, roof, W, 3, C.S6).rect(0, roof, W, 1, C.S8);
  for (const x of [m - 128, m + 116]) p.block(x, roof - 13, 12, 13, C.S3, C.S6, C.S1);
  // The sign on the roof, on its scaffold.
  const word = 'KALIBRIERUNGSANLAGE';
  const k = W >= 300 ? 3 : 2;
  const sw = word.length * 4 * k - k;
  const sx = m - Math.round(sw / 2);
  const sy = roof - 20 - 5 * k;
  for (let x = sx + 4; x < sx + sw; x += 26) p.rect(x, sy - 2, 1, roof - sy + 2, C.S5).line(x, roof - 2, x + 13, sy + 5 * k + 4, C.S4);
  p.rect(sx - 4, sy + 5 * k + 4, sw + 8, 2, C.S5);
  if (look.sign) {
    p.text(word, sx, sy, C.AMBER, k);
    p.glow(m, sy + 6, sw * 0.62, 46, [C.S1, C.BR0, C.BR1, C.BR2, C.BR3, C.BR4], 0.62, (c) => c <= C.S6);
    p.text(word, sx, sy, C.AMBER, k);
    for (let i = 0; i < word.length; i++) p.rect(sx + i * 4 * k + 1, sy + 1, 1, 1, C.WHITE);
  } else p.text(word, sx + 1, sy + 1, C.S1, k).text(word, sx, sy, C.S4, k);

  // Attic: rafters, boxes, dust.
  const af = floorY(3);
  p.each(0, roof + 6, W, af - roof - 6, (x, y) => {
    const v = 0.12 + (fbm(x * 0.06, y * 0.03, 79, 3) - 0.5) * 0.14 + Math.max(0, 1 - Math.hypot((x - m) / 120, (y - af + 40) / 70)) * 0.12;
    return quantize(v - (y % 13 === 0 ? 0.05 : 0), [C.VOID, C.S1, C.BR0, C.BR1, C.BR2], x, y);
  });
  for (let x = (m % 58) - 58; x < W + 58; x += 58) {
    for (let i = 0; i < 4; i++) p.line(x + i, af, x + 34 + i, roof + 6, i === 0 ? C.BR3 : C.BR1).line(x + 58 + i, af, x + 24 + i, roof + 6, i === 0 ? C.BR3 : C.BR1);
  }
  p.rect(0, af, W, 2, C.BR4).rect(0, af + 2, W, 3, C.BR1);
  const box = (d: number, w: number, h: number, t: string) => {
    const x = m + d;
    p.block(x, af - h, w, h, C.BR3, C.BR4, C.BR1).rect(x + w / 2 - 1, af - h, 2, 5, C.PEACH);
    if (t) p.text(t, x + 3, af - h + 7, C.BR0);
  };
  box(74, 40, 20, 'ADVENT');
  box(120, 24, 14, '');
  p.block(m + 82, af - 34, 24, 14, C.BR3, C.BR4, C.BR1);
  box(-116, 44, 22, 'PLAN B');
  box(-164, 34, 17, 'STÜHLE');

  // Storeys.
  const lw = m - HALF - WALL;
  const rw = W - (m + HALF + WALL);
  const left = (n: Level): Side => ({ p, o: lw, k: -1, top: floorY(n) - ROOM, fl: floorY(n), w: lw });
  const right = (n: Level): Side => ({ p, o: m + HALF + WALL, k: 1, top: floorY(n) - ROOM, fl: floorY(n), w: rw });
  closedWing(left(2));
  regie(left(1));
  hall(left(0));
  boiler(left(-1));
  court(right(2), look);
  lost(right(1), look);
  track(right(0));
  workshop(right(-1), look);
  // What runs through the ceilings.
  for (let n = -1; n <= 2; n++) {
    const y = floorY(n) + 5;
    for (const [x0, w] of [
      [0, lw],
      [m + HALF + WALL, rw],
    ] as const) {
      p.rect(x0, y + 3, w, 3, C.BR2).rect(x0, y + 3, w, 1, C.BR3).rect(x0, y + 9, w, 1, n & 1 ? C.RED_D : C.S5).rect(x0, y + 11, w, 1, C.S5);
      for (let x = x0 + 9; x < x0 + w; x += 27) p.rect(x, y + 1, 2, 12, C.S6);
    }
  }

  // The shaft.
  const st = roof + 12;
  p.each(m - HALF, st, HALF * 2, HOUSE_H - 18 - st, (x, y) => {
    const d = Math.abs(x + 0.5 - m);
    let v = 0.14 + (fbm(x * 0.05, y * 0.05, 80, 3) - 0.5) * 0.12;
    if (y > af && y < BOTTOM + 6) {
      if (d < GAP / 2) v = 0.44 - Math.abs(x + 0.5 - m) * 0.03;
      if (d > HALF - 3) v += 0.12;
    }
    return quantize(v, RAMP.steelDark, x, y);
  });
  for (let n = -1; n <= 3; n++) {
    const y = floorY(n);
    // Wall between shaft and rooms, open where one steps in and out.
    const h = n === 3 ? 0 : PITCH - 78;
    for (const x of [m - HALF - WALL, m + HALF]) {
      if (h) p.block(x, y - PITCH + 4, WALL, h - 4, C.S5, C.S7, C.S3);
      p.block(x - 1, y, WALL + 2, 8, C.S6, C.S9, C.S3);
      hazard(p, x - 1, y, WALL + 2, 3, 0.8);
    }
    if (n === 3) continue;
    // The number of the storey on the pillar.
    p.rect(m - 6, y - 46, 12, 15, C.S1).rect(m - 5, y - 45, 10, 13, C.WHITE);
    p.text(String(n), m - (n < 0 ? 4 : 1), y - 41, C.RED);
  }
  for (const x of [m - HALF - WALL, m + HALF]) p.block(x, floorY(-1) + 8, WALL, BOTTOM + R + 26 - floorY(-1), C.S4, C.S6, C.S2);
  // The pit: puddle and a round window with a view of the cooling pond.
  const py = BOTTOM + R + 22;
  p.each(m - HALF, py, HALF * 2, 12, (x, y) => (y === py ? C.S6 : quantize(0.3 + fbm(x * 0.1, y * 0.4, 81, 2) * 0.2 - (y - py) * 0.02, [C.VOID, C.S1, C.G0, C.S3, C.S4], x, y)));
}

/** The porthole in the pit, in house coordinates relative to the middle. */
const PORT = { x: 112, y: BOTTOM + 14, r: 26 };

function paintPort(p: Pix): void {
  const { r } = PORT;
  p.ellipse(r + 4, r + 4, r + 4, r + 4, C.S6).ellipse(r + 4, r + 4, r + 2, r + 2, C.S8).ellipse(r + 5, r + 5, r + 1, r + 1, C.S3).ellipse(r + 4, r + 4, r, r, C.G0);
  p.each(0, 0, r * 2 + 8, r * 2 + 8, (x, y) => {
    const d = Math.hypot(x + 0.5 - r - 4, y + 0.5 - r - 4);
    if (d >= r) return undefined;
    return quantize(0.62 - (y / (r * 2)) * 0.42 + (fbm(x * 0.08, y * 0.05, 82, 2) - 0.5) * 0.2, [C.VOID, C.S1, C.G0, C.G0, C.G1, C.S6], x, y);
  });
  for (let i = 0; i < 8; i++) p.rect(r + 3 + Math.cos((i * Math.PI) / 4) * (r + 2.4), r + 3 + Math.sin((i * Math.PI) / 4) * (r + 2.4), 2, 2, C.S10);
}

/** One calm eye, one long moustache, a great deal of fish. */
function paintWels(p: Pix): void {
  p.each(0, 0, 118, 46, (x, y) => {
    const u = (x - 46) / (x < 46 ? 46 : 72);
    const h = 21 * Math.sqrt(Math.max(0, 1 - u * u));
    const d = (y + 0.5 - 23) / h;
    if (!h || Math.abs(d) > 1) return undefined;
    return quantize(0.42 - d * 0.32 + (fbm(x * 0.12, y * 0.12, 83, 3) - 0.5) * 0.4, [C.S1, C.S2, C.BR0, C.S4, C.BR2, C.S6], x, y);
  });
  p.ellipse(24, 17, 4.5, 4.5, C.S1).ellipse(24, 17, 3.2, 3.2, C.AMBER).rect(23, 15, 2, 4, C.VOID).rect(22, 15, 1, 1, C.WHITE);
  p.line(3, 27, 20, 29, C.S1).line(20, 29, 26, 27, C.S1);
  p.line(6, 24, 0, 40, C.BR3).line(12, 30, 9, 45, C.BR3);
}

/** Hangs where the last opening is, above and below. */
function paintNotice(p: Pix): void {
  p.rect(0, 0, 56, 18, C.S1).rect(1, 1, 54, 16, C.AMBER).rect(1, 16, 54, 1, C.OCHRE);
  p.text('WEITERFAHRT', 6, 3, C.S1).text('UNGEFÄHRLICH', 4, 10, C.S1);
}

/** A cabin: floor at y = 72. */
export const CW = 46;
export const CH = 72;
export function paintCabin(p: Pix): void {
  p.each(1, 3, CW - 2, CH - 3, (x, y) => {
    const glow = Math.max(0, 1 - Math.hypot((x - CW / 2) / 24, (y - 8) / 62));
    // Wood above the handrail, painted sheet metal below: brown coats stay visible.
    if (y > 49) return quantize(0.42 + glow * 0.5 - (x % 11 === 1 ? 0.16 : 0) - (y - 49) * 0.006, [C.S2, C.S3, C.S4, C.S6, C.S7, C.S8], x, y);
    let v = 0.16 + glow * 0.62;
    if (x % 7 === 0) v -= 0.12;
    return quantize(v, WOOD, x, y);
  });
  p.rect(0, 0, CW, 4, C.S5).rect(0, 0, CW, 1, C.S8).rect(0, 3, 2, CH, C.S4).rect(CW - 2, 3, 2, CH, C.S3);
  p.rect(CW / 2 - 4, 4, 8, 2, C.S7).rect(CW / 2 - 3, 6, 6, 2, C.PEACH).rect(CW / 2 - 2, 8, 4, 1, C.AMBER);
  p.rect(3, 48, CW - 6, 2, C.OCHRE).rect(3, 48, CW - 6, 1, C.AMBER);
  p.rect(5, 22, 11, 8, C.WHITE).rect(7, 24, 2, 4, C.RED).rect(11, 24, 2, 1, C.S3).rect(11, 26, 3, 1, C.S3);
  p.rect(0, CH, CW, 7, C.S4).rect(0, CH, CW, 1, C.S10).rect(0, CH + 6, CW, 1, C.S1);
  p.each(0, CH + 2, CW, 3, (x, y) => ((x + y) % 8 < 4 ? C.OCHRE : C.S1));
}

export interface Ride {
  /** Position of our cabin on the loop (its floor), as a function of the shot's clock. */
  s: (n: Now) => number;
  /** Everybody in the lift. `cabin` counts from ours (0), against the direction of travel. */
  riders: Array<{ cabin: number; draw: (g: G, x: number, y: number, n: Now) => void }>;
  look?: HouseLook;
  /** People standing around on the storeys, drawn before the cabins. */
  extras?: (g: G, n: Now, m: number, y: (level: number) => number) => void;
  /** Somebody who has just left the cabin, drawn after it. */
  over?: (g: G, n: Now, m: number, y: (level: number) => number) => void;
  /** Keeps the camera from following below this storey's floor. */
  floor?: Level;
}

/** Paints the house once and returns the moving picture. */
export function haus(size: Size, ride: Ride): (g: G, n: Now) => void {
  const { W, H } = size;
  const m = Math.round(W / 2);
  const img = layer(W, HOUSE_H, (p) => paintHouse(p, W, ride.look ?? {}));
  const cab = layer(CW, CH + 7, paintCabin);
  const notice = layer(56, 18, paintNotice);
  const port = layer(PORT.r * 2 + 8, PORT.r * 2 + 8, paintPort);
  const wels = layer(120, 48, paintWels);
  const wheels = [0, 1, 2, 3].map((i) =>
    layer(R * 2 + 4, R * 2 + 4, (p) => {
      const c = R + 2;
      p.ellipse(c, c, R + 1, R + 1, C.S5).ellipse(c, c, R - 1, R - 1, C.S7).ellipse(c, c, R - 5, R - 5, C.S3);
      p.each(0, 0, p.w, p.h, (x, y) => (Math.hypot(x + 0.5 - c, y + 0.5 - c) < R - 5 ? C.S1 : undefined));
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3 + (i * Math.PI) / 12;
        for (let w = -1; w <= 1; w++) p.line(c + w, c, c + w + Math.cos(a) * (R - 4), c + Math.sin(a) * (R - 4), w === 0 ? C.S7 : C.S4);
      }
      p.ellipse(c, c, 6, 6, C.S6).ellipse(c, c, 3, 3, C.RED_D);
    }),
  );
  return (g, n) => {
    const s0 = ride.s(n);
    const me = along(s0);
    const aim = me.y - (size.portrait ? H * 0.56 : size.safe * 0.66);
    const low = ride.floor === undefined ? HOUSE_H - 14 : floorY(ride.floor) + (size.portrait ? H * 0.4 : H - size.safe + 24);
    const cam = Math.round(Math.max(0, Math.min(Math.max(0, low - H), aim)));
    g.drawImage(img, 0, -cam);
    const y = (level: number) => floorY(level) - cam;
    // The closed wing: something very small, far back, six seconds long.
    const wing = [0.1, 0.55, 1.0, 2.0, 2.45, 3.4].some((a) => n.t % 7.5 >= a && n.t % 7.5 < a + 0.2);
    if (wing && !n.still) {
      const lx = Math.max(6, m - HALF - WALL - 92);
      fill(g, C.CYAN, lx, y(2) - 30, 1, 1);
      fill(g, C.S6, lx - 1, y(2) - 30, 1, 1);
      fill(g, C.S6, lx + 1, y(2) - 30, 1, 1);
    }
    // Porthole with a neighbour.
    if (BOTTOM - cam < H + 20) {
      const X = m + Math.min(PORT.x, W / 2 - PORT.r - 6);
      const Y = PORT.y - cam;
      g.drawImage(port, X - PORT.r - 4, Y - PORT.r - 4);
      g.save();
      g.beginPath();
      g.arc(X, Y, PORT.r - 0.5, 0, Math.PI * 2);
      g.clip();
      const swim = n.still ? 0.42 : ((n.t * 0.055 + 0.2) % 1.25);
      g.drawImage(wels, Math.round(X + 40 - swim * 150), Math.round(Y - 24 + Math.sin(n.t * 0.9) * 2));
      g.restore();
      fill(g, C.S9, X - 14, Y - 17, 5, 1);
      fill(g, C.S9, X - 17, Y - 14, 1, 4);
    }
    // Chains and wheels.
    const turn = Math.floor((((s0 / R) * 6) / Math.PI) * 2) & 3;
    for (const wy of [TOP - CH, BOTTOM + 8]) if (wy - cam > -60 && wy - cam < H + 60) g.drawImage(wheels[turn], m - R - 2, Math.round(wy - cam - R - 2));
    const off = ((Math.round(s0) % 6) + 6) % 6;
    for (const [dir, x] of [
      [-1, m - R],
      [1, m + R - 1],
    ] as const)
      for (let q = TOP - CH + (dir > 0 ? off : 6 - off); q < BOTTOM + 8; q += 6) if (q > cam - 6 && q < cam + H) fill(g, C.S6, x, q - cam, 1, 3);
    // The two notices hang on the wall behind the shaft: cabins and riders pass in front of them.
    for (const q of [floorY(2) - PITCH + 24, floorY(-1) + 18]) g.drawImage(notice, m - 28, q - cam);
    ride.extras?.(g, n, m, y);
    for (let i = 0; i < CABINS; i++) {
      const q = along(s0 - i * SPACING);
      const X = m + Math.round(q.x);
      const Y = Math.round(q.y - cam);
      if (Y < -20 || Y > H + CH + 10) continue;
      g.drawImage(cab, X - CW / 2, Y - CH);
      // Two cabins are never quite empty.
      if (i === 5) {
        fill(g, C.S9, X - 8, Y - 13, 15, 13);
        fill(g, C.S7, X + 5, Y - 13, 2, 13);
        fill(g, C.S1, X - 5, Y - 9, 2, 2);
        fill(g, C.S1, X + 1, Y - 9, 2, 2);
        fill(g, C.S1, X - 4, Y - 4, 6, 1);
      } else if (i === 9) {
        fill(g, C.RED_D, X + 12, Y - 24, 3, 20);
        fill(g, C.BR3, X + 13, Y - 4, 1, 4);
        fill(g, C.OCHRE, X + 13, Y - 27, 1, 3);
      }
      for (const r of ride.riders) if (r.cabin === i) r.draw(g, X, Y, n);
    }
    ride.over?.(g, n, m, y);
  };
}

/**
 * A lift knows one speed. The stops say where it should be when a beat ends; whoever taps
 * through the captions makes it hurry, but it never jumps and never goes back.
 */
export function glide(stops: number[], seconds: number[]): (n: Now) => number {
  let s: number | null = null;
  let last = 0;
  return (n) => {
    const i = Math.min(n.beat, stops.length - 2);
    const from = stops[i];
    const to = stops[i + 1];
    if (n.still) return (from + to) / 2;
    const k = n.bt / (seconds[i] ?? 6);
    const goal = from + (to - from) * (k < 1 ? k : 1 + (1 - Math.exp(1 - k)) * 0.25);
    if (s === null || n.t < last) s = goal;
    const dt = Math.min(0.1, n.t - last);
    last = n.t;
    s = Math.max(s, Math.min(goal, s + 260 * dt));
    return s;
  };
}

/** The usual passengers. */
export const du = (facing: 'E' | 'W' | 'SE' | 'SW' | 'S' = 'SE', dx = 0) => (g: G, x: number, y: number, n: Now) => drawPlayer(g, x + dx, y, facing, 'idle', n.t * 2, 0.92);
export const fahrgast = (kind: Parameters<typeof drawActor>[1], anim: string, dx: number, talkIn: number[] = []) => (g: G, x: number, y: number, n: Now) =>
  drawActor(g, kind, talkIn.includes(n.beat) && !n.still ? anim.replace(/^[a-z]+/, 'talk') : anim, n.t, x + dx, y, 0, true);

/** Their hats, if they wear any: folded under the ceiling, the end of HATZZ's on the player's hood. */
export const huete = (h1Talks: number[], hatzzTalks: number[]) => (g: G, x: number, y: number, n: Now): void => {
  drawFolded(g, 'hatzz', hatzzTalks.includes(n.beat) && !n.still ? 'talk_sw' : 'idle_sw', n.t, x, y, 13, TIGHT.film);
  drawFolded(g, 'h1', h1Talks.includes(n.beat) && !n.still ? 'talk_se' : 'idle_se', n.t, x, y, -13, TIGHT.film);
};

export { HALF, WALL };
