/** The bicycle from the side, and the inspector on it. Drawn facing right; `x`,`y` = ground between the wheels. */

import { NAME } from '../../content/k4/name';
import { C } from '../palette';
import { flaps } from './klappen';
import { each, img, mirrorX, outline, over, put, T, type Img } from './pix';
import { backLabel, line, R, sign } from './pruefer';

type P2 = readonly [number, number];
const WR = 9;

function wheel(a: Img, x: number, y: number, turn: number): void {
  each(a, (px, py) => {
    const dx = px - x;
    const dy = py - y;
    const d = Math.hypot(dx, dy);
    if (d > WR + 0.3) return T;
    if (d > WR - 1) return C.S1;
    if (d > WR - 2) return dx + dy < 0 ? C.S10 : C.S7;
    if (d < 1.4) return C.S9;
    // Spokes.
    const ang = Math.atan2(dy, dx) + turn;
    const k = (ang / (Math.PI * 2)) * 7;
    return Math.abs(k - Math.round(k)) * d < 0.34 ? C.S6 : T;
  });
}

const seg = (a: Img, p: P2, q: P2, c: number, w = 1) => line(a, p[0], p[1], q[0], q[1], c, w);

export interface Ride {
  /** Rotation of the wheels and of the pedals. */
  turn: number;
  pedal: number;
  word: string;
  flip: number[];
  /** Lean of the upper body, bob, tilt of the sign. */
  lean: number;
  bob: number;
  tilt: number;
  /** One foot on the ground, one hand up. */
  stand: boolean;
  wave: number;
  /** Nobody on it. */
  empty: boolean;
  light: boolean;
  /** Seen from behind the sign: no display. */
  hinten: boolean;
}
export const RIDE: Ride = { turn: 0, pedal: 0, word: NAME, flip: [], lean: 0, bob: 0, tilt: 0, stand: false, wave: 0, empty: false, light: true, hinten: false };

function limb(a: Img, p: P2, q: P2, l1: number, l2: number, bend: 1 | -1, c1: number, c2: number): P2 {
  // Two bones between p and q; returns the joint.
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const d = Math.min(l1 + l2 - 0.01, Math.hypot(dx, dy));
  const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - k * k)) * bend;
  const ux = dx / Math.hypot(dx, dy);
  const uy = dy / Math.hypot(dx, dy);
  const j: P2 = [p[0] + ux * k - uy * h, p[1] + uy * k + ux * h];
  for (const [u, v] of [[p, j], [j, q]] as const) {
    seg(a, u, v, c1);
    seg(a, [u[0] + 1, u[1]], [v[0] + 1, v[1]], c2);
  }
  return j;
}

export function drawRide(w: number, h: number, x: number, y: number, r: Ride, mirrored = false): Img {
  const a = img(w, h);
  const X = mirrored ? w - 1 - x : x;
  const at = (dx: number, dy: number): P2 => [X + dx, y + dy];
  const rear = at(-14, -WR - 0.5);
  const front = at(14, -WR - 0.5);
  const bb = at(-1, -9);
  const seat = at(-6, -22);
  const headTop = at(8.6, -22);
  const headBot = at(9.8, -18);
  const grip = at(5, -27);
  const crank = 3.6;
  const foot = (ph: number): P2 => [bb[0] + Math.cos(r.pedal + ph) * crank, bb[1] + Math.sin(r.pedal + ph) * crank];
  const by = -r.bob;
  const hip = at(-5, -25 + by);
  const sh = at(-1.5 + r.lean * 4, -34 + by);

  // Far leg first.
  if (!r.empty) {
    const f = img(w, h);
    const q = foot(Math.PI);
    limb(f, hip, [q[0], q[1] - 2], 9, 9.4, -1, C.S5, C.S4);
    for (let i = -1; i <= 3; i++) put(f, q[0] + i, q[1] - 1, C.S3);
    over(a, outline(f, C.VOID));
  }

  const b = img(w, h);
  wheel(b, rear[0], rear[1], r.turn);
  wheel(b, front[0], front[1], r.turn + 0.4);
  // Mudguards, chain, frame, fork.
  for (const [cx, cy, from, to] of [[rear[0], rear[1], -2.9, -0.7], [front[0], front[1], -2.5, -0.5]] as const)
    for (let t = from; t <= to; t += 0.05) put(b, cx + Math.cos(t) * (WR + 1.6), cy + Math.sin(t) * (WR + 1.6), C.S8);
  seg(b, rear, [bb[0], bb[1] + 1], C.S6);
  seg(b, rear, bb, C.S9);
  seg(b, rear, [seat[0] + 1, seat[1] + 3], C.S9);
  seg(b, bb, seat, C.WHITE);
  seg(b, [bb[0] + 1, bb[1]], [seat[0] + 1, seat[1]], C.S9);
  seg(b, [seat[0] + 1, seat[1] + 3], headTop, C.WHITE);
  seg(b, [seat[0] + 1, seat[1] + 4], [headTop[0], headTop[1] + 1], C.S9);
  seg(b, bb, headBot, C.WHITE);
  seg(b, [bb[0], bb[1] + 1], [headBot[0], headBot[1] + 1], C.S9);
  seg(b, headTop, headBot, C.S10);
  seg(b, headBot, front, C.S9);
  seg(b, [headBot[0] + 1, headBot[1]], [front[0] + 1, front[1]], C.S7);
  // Handlebar, bell, brake.
  seg(b, headTop, [headTop[0] - 0.6, headTop[1] - 4], C.S8);
  seg(b, [headTop[0] - 0.6, headTop[1] - 4], [grip[0] + 1, grip[1]], C.S8);
  for (let i = -1; i <= 1; i++) put(b, grip[0] + i, grip[1], C.BR3);
  put(b, headTop[0], headTop[1] - 5, C.AMBER);
  put(b, headTop[0] + 1, headTop[1] - 5, C.OCHRE);
  // Saddle.
  for (let i = -4; i <= 3; i++) put(b, seat[0] + i, seat[1] - 1, C.BR3);
  for (let i = -4; i <= 0; i++) put(b, seat[0] + i, seat[1] - 2, C.BR4);
  // Rack with a green box, the red light at its end.
  seg(b, [seat[0] - 2, seat[1] + 2], [rear[0] - 7, seat[1] + 2], C.S8);
  seg(b, rear, [rear[0] - 3, seat[1] + 2], C.S7);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) put(b, rear[0] - 7 + i, seat[1] + 1 - j, j === 6 ? C.MINT : i === 8 ? C.G1 : j === 3 ? C.WHITE : C.G2);
  put(b, rear[0] - 9, seat[1] + 3, C.RED);
  put(b, rear[0] - 9, seat[1] + 4, C.RED_D);
  // Lamp.
  for (let j = -1; j <= 1; j++) for (let i = 0; i <= 2; i++) put(b, headBot[0] + 2 + i, headBot[1] - 1 + j, i === 2 ? (r.light ? C.AMBER : C.S9) : C.S7);
  over(a, outline(b, C.VOID));
  // Crank.
  const c = img(w, h);
  for (let t = 0; t < 7; t += 0.2) put(c, bb[0] + Math.cos(t) * 2, bb[1] + Math.sin(t) * 2, C.S8);
  seg(c, foot(0), foot(Math.PI), C.S10);
  over(a, c);

  let sx = 0;
  let sy = 0;
  if (!r.empty) {
    // Near leg, the clip above the shoe.
    const f = img(w, h);
    const q: P2 = r.stand ? at(-3, -1) : foot(0);
    limb(f, hip, [q[0], q[1] - 2], r.stand ? 12 : 9, r.stand ? 12.4 : 9.4, -1, C.S8, C.S6);
    for (let i = -1; i <= 2; i++) put(f, q[0] + i, q[1] - 4, i === 2 ? C.OCHRE : C.AMBER);
    for (let i = -1; i <= 3; i++) {
      put(f, q[0] + i, q[1] - 1, C.S4);
      put(f, q[0] + i, q[1], C.S9);
    }
    over(a, outline(f, C.VOID));
    // Body, bent forward a little.
    const o = img(w, h);
    each(o, (px, py) => {
      const v = (py - (sh[1] - 1)) / (hip[1] + 2 - (sh[1] - 1));
      if (v < 0 || v > 1) return T;
      const mx = sh[0] + (hip[0] + 0.5 - sh[0]) * v;
      const half = 4 + v * 1.1;
      const u = (px - mx) / half;
      if (Math.abs(u) > 1) return T;
      if (v > 0.46 && v < 0.66) return u > 0.5 ? C.S9 : C.WHITE;
      return u < -0.1 ? C.G2 : u < 0.72 ? C.G1 : C.G0;
    });
    // The strap across his back and the satchel behind him.
    seg(o, [sh[0] + 2, sh[1]], [hip[0] - 3, hip[1] - 1], C.BR4);
    over(a, outline(o, C.VOID));
    // Arm: on the handlebar, or up in the air.
    const m = img(w, h);
    const hand: P2 = r.wave ? [sh[0] + 9, sh[1] - 1 - r.wave * 2] : [grip[0], grip[1] - 1];
    limb(m, [sh[0] + 1, sh[1] + 2], hand, 5.6, 5.8, r.wave ? 1 : -1, C.G2, C.G1);
    for (let j = -1; j <= 0; j++) for (let i = -1; i <= 1; i++) put(m, hand[0] + i, hand[1] + j, C.S10);
    over(a, outline(m, C.VOID));
    // Neck and sign.
    for (let j = 0; j < 3; j++) for (let i = -1; i <= 1; i++) put(a, sh[0] + 1 + i, sh[1] - 1 - j, i < 0 ? C.S9 : i ? C.S6 : C.S8);
    sx = sh[0] + 1.5 + r.tilt * 1.2;
    sy = sh[1] - 1.1 - R;
    over(a, sign(sx, sy, R, r.hinten, w, h));
  }
  const out = mirrored ? mirrorX(a) : a;
  if (!r.empty && r.hinten) backLabel(out, mirrored ? w - 1 - Math.round(sx) : Math.round(sx), Math.round(sy));
  if (!r.empty && !r.hinten) {
    const cx = mirrored ? w - 1 - Math.round(sx) : Math.round(sx);
    flaps(out, cx - 11, Math.round(sy) - 2, r.word, false, r.flip, mirrored ? -r.tilt : r.tilt);
  }
  return out;
}
