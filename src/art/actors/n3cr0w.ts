/**
 * N3-CR0W – Archivar of the games archive in Flügel C. A mechanical crow in black lacquer
 * with an ochre beak and one phosphor-green eye per side, a long coat of sheet-metal
 * feathers with a red lining, trim and buttons made from old controllers, and an indoor
 * aerial for a staff with a cartridge hanging from it. In his breast pocket: a small book.
 *
 * se/sw show the face, ne/nw the back.
 */

import { each, hash, img, outline, over, put, T, type Img } from './pix';

/** Mirrored about his feet (not about the middle of the picture), so that he does not jump sideways when he turns. */
function turned(a: Img): Img {
  const o = img(a.w, a.h);
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) put(o, 2 * AX - x, y, a.p[y * a.w + x]);
  return o;
}
import { C } from '../palette';
import type { ActorAnim, ActorFrames } from './index';

// Four rows above his head for the aerial when the staff goes up; the feet one column right of the old place,
// so that the staff still fits when the picture is mirrored about them.
const FW = 54;
const FH = 60;
const AX = 25;
const AY = 56;

type Mood = 'ruhig' | 'zu' | 'trocken' | 'ernst' | 'freude' | 'staunen';

interface Pose {
  dx: number;
  /** Body bob. */
  dy: number;
  /** Lean of the upper body, forwards positive (bow). */
  bow: number;
  /** Head: turn up (−) or down (+), pushed forward. */
  nod: number;
  peck: number;
  /** Beak opening in pixels. */
  beak: number;
  mood: Mood;
  /** Phase of the walk, 0 = standing. */
  step: number;
  /** Near wing: angle from straight down, away from the body. */
  near: number;
  /** Lift of the staff. */
  staff: number;
  /** No staff: both wings forward, at the controls. */
  play: boolean;
  /** 0 none, 1 the open book in the near wing. */
  book: boolean;
  /** Coat flares (raised arms, turning). */
  flare: number;
  back: boolean;
}

type P2 = readonly [number, number];
/** Fills a polygon: one row of pixels at a time, and there only between the places where its edges cross the row. */
function poly(a: Img, pts: P2[], col: (x: number, y: number) => number): void {
  const cuts: number[] = [];
  for (let py = 0; py < a.h; py++) {
    const y = py + 0.5;
    cuts.length = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const p = pts[i];
      const q = pts[j];
      if (p[1] > y !== q[1] > y) cuts.push(((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + p[0]);
    }
    cuts.sort((p, q) => p - q);
    for (let k = 0; k + 1 < cuts.length; k += 2)
      for (let px = Math.max(0, Math.floor(cuts[k] - 0.5)); px < a.w && px + 0.5 < cuts[k + 1]; px++) {
        if (px + 0.5 < cuts[k]) continue;
        const c = col(px + 0.5, y);
        if (c !== T) a.p[py * a.w + px] = c;
      }
  }
}
function stroke(a: Img, x0: number, y0: number, x1: number, y1: number, c: number): void {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
  for (let i = 0; i <= n; i++) put(a, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
}

const COAT = [C.S1, C.S2, C.S2, C.S3, C.S4, C.S6];
const coat = (v: number): number => COAT[Math.max(0, Math.min(5, Math.floor(v * 6)))];

/** One wing with three long feathers for fingers. */
function wing(a: Img, x: number, y: number, ang: number, side: 1 | -1, len: number, lit: number): [number, number] {
  const dx = Math.sin(ang) * side;
  const dy = Math.cos(ang);
  const w = img(a.w, a.h);
  each(w, (px, py) => {
    const rx = px - x;
    const ry = py - y;
    const t = rx * dx + ry * dy;
    const s = (rx * -dy + ry * dx) * side;
    if (t < -1 || t > len) return T;
    const half = t < len * 0.62 ? 2.1 + t * 0.09 : 3 - ((t - len * 0.62) / (len * 0.38)) * 1.2;
    if (Math.abs(s) > half) return T;
    // Fingers.
    if (t > len * 0.7 && Math.abs(((s + half) / (half * 2)) * 3 - Math.round(((s + half) / (half * 2)) * 3)) < 0.16) return C.VOID;
    if (Math.abs(t - len * 0.62) < 0.6) return C.S8;
    return coat(lit + (s > 0.8 ? 0.22 : 0) - t * 0.012);
  });
  over(a, outline(w, C.VOID));
  return [x + dx * len, y + dy * len];
}

function drawStaff(a: Img, x: number, top: number, bottom: number, swing: number): void {
  const s = img(a.w, a.h);
  for (let y = top + 9; y <= bottom; y++) {
    put(s, x, y, y % 11 === 4 ? C.S9 : C.S7);
    put(s, x + 1, y, C.S5);
  }
  // The aerial: two telescopic rods and a loop.
  stroke(s, x, top + 9, x - 5, top, C.S9);
  stroke(s, x + 1, top + 9, x + 7, top + 1, C.S8);
  put(s, x - 5, top, C.WHITE);
  put(s, x + 7, top + 1, C.WHITE);
  for (let i = -2; i <= 3; i++) for (let j = 0; j < 4; j++) put(s, x + i, top + 9 + j, j === 0 ? C.S8 : i === 3 ? C.BR1 : C.BR3);
  put(s, x - 1, top + 11, C.AMBER);
  over(a, outline(s, C.VOID));
  // The talisman: a cartridge on a piece of string.
  const cx = Math.round(x + 3 + swing);
  const cy = top + 19;
  stroke(a, x + 2, top + 13, cx + 2, cy, C.S6);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 5; i++) put(a, cx + i, cy + j, i === 0 || i === 4 || j === 0 || j === 5 ? C.S5 : j < 4 ? C.MINT : C.S7);
  put(a, cx + 2, cy + 2, C.G1);
}

function drawCrow(p: Pose): Img {
  const a = img(FW, FH);
  const bx = AX + p.dx;
  const by = AY + p.dy;
  const lean = (h: number) => p.bow * (h / 30) * 9;
  const drop = p.bow * 5;

  // Feet: bird's legs.
  const legs = img(FW, FH);
  const lift = (phase: number) => (p.step ? Math.max(0, Math.round(Math.sin(p.step + phase) * 3)) : 0);
  for (const [lx, l] of [[-4, lift(0)], [3, lift(Math.PI)]] as const) {
    for (let j = 2; j < 9; j++) put(legs, bx + lx, AY - j - l, C.BR4);
    for (let i = p.back ? -2 : -1; i <= (p.back ? 2 : 3); i++) put(legs, bx + lx + i, AY - 1 - l, C.OCHRE);
    put(legs, bx + lx + (p.back ? 0 : 3), AY - l, C.BR4);
    put(legs, bx + lx - 1, AY - l, C.BR3);
    put(legs, bx + lx + 1, AY - l, C.BR3);
  }
  over(a, outline(legs, C.VOID));

  const sx = bx + lean(26);
  const sy = by - 31 + drop;
  const staffX = Math.round(bx + 17 + p.bow * 3);
  const staffTop = AY - 47 - p.staff;
  const staffBottom = AY - p.staff;
  if (!p.play) drawStaff(a, staffX, staffTop, staffBottom, p.step ? Math.sin(p.step) * 1.2 : 0);

  // The coat: narrow at the waist, wide at the hem, the hem in feathers.
  const body = img(FW, FH);
  const hem = by - 5;
  const f = p.flare;
  const L: P2[] = [];
  const teeth = 6;
  const x0 = bx - 10 - f;
  const x1 = bx + 10 + f;
  L.push([sx - 6.5, sy + 1], [sx + 6.5, sy + 1], [bx + 6 + lean(14), by - 18 + drop * 0.5], [x1, hem - 2]);
  for (let i = 0; i < teeth; i++) {
    const u = x1 - ((i + 0.5) / teeth) * (x1 - x0);
    L.push([u, hem + 3 + (i % 2)], [x1 - ((i + 1) / teeth) * (x1 - x0), hem - 2]);
  }
  L.push([bx - 6 + lean(14), by - 18 + drop * 0.5]);
  poly(body, L, (x, y) => {
    const h = (y - sy) / (hem - sy);
    const u = (x - (sx + (bx - sx) * h)) / (6 + h * 5);
    if (p.back) {
      // Two long tails, a seam, and the cross of a controller stitched between the shoulders.
      if (h > 0.55 && Math.abs(u) < (h - 0.55) * 0.5) return C.RED_D;
      if (Math.abs(u) < 0.07) return C.VOID;
    } else {
      // Open at the front: red lining, a dark waistcoat with four buttons.
      const open = 0.1 + Math.max(0, h - 0.18) * 0.62;
      const mid = 0.3;
      if (Math.abs(u - mid) < open) {
        const e = Math.abs(u - mid) / open;
        if (e > 0.62) return u < mid ? C.RED : C.RED_D;
        if (h > 0.66) return C.VOID;
        return e < 0.2 && Math.floor(h * 22) % 3 === 0 ? [C.S10, C.MINT, C.S10, C.SALMON][Math.floor(h * 7) % 4] : C.S3;
      }
    }
    // Rows of sheet-metal feathers.
    const row = Math.floor((y - sy) / 4);
    const along = ((x + (row % 2) * 2) % 4) / 4;
    const edge = (y - sy) % 4 > 2.6 + Math.abs(along - 0.5) * 1.6;
    return edge ? C.VOID : coat(0.5 - u * 0.42 + (((y - sy) % 4) < 1 ? 0.14 : 0) + (hash(Math.floor(x), row, 3) - 0.5) * 0.14);
  });
  over(a, outline(body, C.VOID));

  // Far wing: at the staff, or on the buttons.
  if (p.play) wing(a, sx + 6, sy + 4, 1.05, 1, 10, 0.36);
  else {
    const hx = staffX - 1;
    const hy = AY - 21 - p.staff;
    const ang = Math.atan2(hx - (sx + 5), hy - (sy + 4));
    wing(a, sx + 5, sy + 4, ang, 1, Math.max(7, Math.hypot(hx - sx - 5, hy - sy - 4)), 0.36);
    for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) put(a, hx + i, hy + j, j === -1 ? C.S5 : (i + j) % 2 ? C.S3 : C.S2);
  }

  // Shoulder cape: two rows of scallops with a bone-white edge.
  const cape = img(FW, FH);
  each(cape, (x, y) => {
    const v = y - (sy - 1);
    if (v < 0 || v > 9) return T;
    const half = 5 + v * 0.62;
    const u = x - sx - p.bow * (4 - v * 0.3);
    if (Math.abs(u) > half) return T;
    const sc = Math.abs((((u + 40) % 4) / 4) - 0.5) * 2;
    if (v > 8.6 - sc * 2.2) return T;
    if (v > 7.4 - sc * 2.2) return C.S8;
    return coat(0.66 - (u / half) * 0.36 - v * 0.02 - (Math.abs(v - 4.4 + sc) < 0.6 ? 0.4 : 0));
  });
  over(a, outline(cape, C.VOID));
  if (p.back) {
    // D-pad on the back.
    for (let i = -2; i <= 2; i++) {
      put(a, sx + i, sy + 12, C.S9);
      put(a, sx, sy + 12 + i, C.S9);
    }
    put(a, sx, sy + 12, C.S6);
  } else {
    // Clasp: the cross of a controller, and the two buttons that belong to it.
    const kx = sx + 2 + p.bow * 3;
    const ky = sy + 3;
    for (let i = -1; i <= 1; i++) {
      put(a, kx + i, ky, C.S10);
      put(a, kx, ky + i, C.S10);
    }
    put(a, kx + 3, ky, C.RED);
    // The book in the breast pocket.
    if (!p.book) {
      const qx = Math.round(sx - 3 + p.bow * 2);
      const qy = Math.round(sy + 9);
      for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) put(a, qx + i, qy + j, j === 0 ? C.WHITE : i === 0 ? C.BR2 : C.OCHRE);
      put(a, qx + 2, qy + 2, C.BR1);
      for (let i = -1; i < 5; i++) put(a, qx + i, qy + 4, C.S7);
    }
  }

  // Head.
  const hx = sx + 1.5 + p.peck + p.bow * 6;
  const hy = sy - 7 + p.nod + p.bow * 3;
  const head = img(FW, FH);
  // Neck with a bone collar.
  poly(head, [[sx - 3.5, sy + 1], [sx + 4.5 + p.bow * 3, sy + 1], [hx + 3, hy + 3], [hx - 3, hy + 3]], () => C.S2);
  // Crest: three feathers to the back.
  for (const [ex, ey, w] of [[-9, -6, 2.4], [-9.5, -1.5, 2.4], [-6, -9.5, 2.2]] as const)
    poly(head, [[hx - 2, hy - 3.6], [hx - 3, hy + w], [hx + ex, hy + ey + p.nod * -0.4]], () => (ey < -5 ? C.S4 : C.S2));
  // Beak: upper and lower half.
  const o = p.beak;
  const len = p.back ? 7 : 12.5;
  const y0 = hy + 0.4;
  if (o) poly(head, [[hx + 4, y0 + 1], [hx + len - 2, y0 + 2 + o * 0.4], [hx + 4, y0 + 3 + o]], () => C.RED_D);
  poly(head, [[hx + 4, y0 + 1 + o * 0.8], [hx + len - 2.5, y0 + 2.4 + o * 1.4], [hx + 4, y0 + 4 + o]], () => C.BR3);
  poly(head, [[hx + 3, y0 - 3], [hx + len * 0.66, y0 - 1.6], [hx + len, y0 + 2.6], [hx + len - 3, y0 + 1.7], [hx + 3, y0 + 1.7]], (_x, y) => (y < y0 - 1 ? C.AMBER : y < y0 + 0.8 ? C.OCHRE : C.BR4));
  each(head, (x, y) => {
    const u = (x - hx) / 6.4;
    const v = (y - hy) / 5.8;
    const d = Math.hypot(u, v);
    if (d > 1) return T;
    if (d > 0.7 && u < -0.05 && v < -0.05) return C.S6;
    if (Math.hypot(u + 0.32, v + 0.42) < 0.2) return C.S8;
    return coat(0.46 - u * 0.2 - v * 0.24);
  });
  over(a, outline(head, C.VOID));
  // Collar.
  for (let i = -4; i <= 5; i++) {
    const up = i === -4 || i === 5 ? 2 : i === -3 || i === 4 ? 1 : 0;
    for (let j = 0; j <= up; j++) put(a, sx + i + p.bow * 3, sy - j, j === up ? C.S10 : C.S8);
  }
  if (!p.back) {
    // The eye: a small green screen in a brass ring.
    const ex = hx + 2.4;
    const ey = hy - 1.2;
    each(a, (x, y) => {
      const dx = x - ex;
      const dy = y - ey;
      const d = Math.hypot(dx, dy);
      if (d > 3.1) return T;
      if (d > 2.3) return dx + dy < 0 ? C.S9 : C.S6;
      if (p.mood === 'zu') return Math.abs(dy) < 0.6 ? C.VOID : C.S3;
      if (p.mood === 'freude') return Math.abs(Math.hypot(dx, dy - 1.4) - 1.9) < 0.6 && dy < 0.8 ? C.MINT : C.G0;
      if (p.mood === 'trocken' && dy < -0.3) return C.S3;
      if (p.mood === 'ernst' && dy < -0.9 + dx * 0.3) return C.S3;
      if (d < (p.mood === 'staunen' ? 0.6 : 0.9)) return C.VOID;
      return dx < 0 && dy < 0 ? C.WHITE : C.MINT;
    });
  }

  // Near wing, over everything, with or without the book.
  if (p.play) wing(a, sx - 4, sy + 5, 1.15, 1, 12, 0.6);
  else if (p.book) {
    const [wx, wy] = wing(a, sx - 5, sy + 4, 1.0, 1, 10, 0.6);
    const b = img(FW, FH);
    for (let j = 0; j < 7; j++)
      for (let i = -5; i <= 5; i++) {
        const y = wy - 6 + j + Math.abs(i) * -0.25;
        put(b, wx + i, y, j === 6 ? C.OCHRE : i === 0 ? C.S7 : j > 0 && j < 5 && Math.abs(i) < 5 && j % 2 ? C.S8 : C.WHITE);
      }
    over(a, outline(b, C.VOID));
  } else wing(a, sx - 6, sy + 4, p.near, -1, 14, 0.6);
  return a;
}

const STAND: Pose = { dx: 0, dy: 0, bow: 0, nod: 0, peck: 0, beak: 0, mood: 'ruhig', step: 0, near: 0.16, staff: 0, play: false, book: false, flare: 0, back: false };

const wave = (n: number, i: number): number => Math.sin((i / n) * Math.PI * 2);
const DEFS: Record<string, { fps: number; loop: boolean; poses: Array<Partial<Pose>> }> = {
  // He stands still like somebody who has practised it. Now and then the head jerks: a crow after all.
  idle: { fps: 4, loop: true, poses: Array.from({ length: 20 }, (_, i) => ({ dy: i % 10 > 5 ? 1 : 0, mood: i === 7 ? ('zu' as const) : ('ruhig' as const), peck: i === 13 || i === 14 ? 1 : 0, nod: i === 14 ? 1 : 0 })) },
  walk: { fps: 9, loop: true, poses: Array.from({ length: 8 }, (_, i) => ({ step: 0.001 + (i / 8) * Math.PI * 2, dy: i % 4 === 1 ? -1 : 0, peck: i % 4 < 2 ? 1 : 0, near: 0.2 + wave(8, i) * 0.16, flare: i % 4 === 1 ? 1 : 0 })) },
  talk: { fps: 7, loop: true, poses: [1, 2, 0, 1, 2, 1, 0, 0].map((b, i) => ({ beak: b, nod: i === 3 ? 1 : 0, near: i > 3 ? 0.62 : 0.3 })) },
  lesen: { fps: 4, loop: true, poses: Array.from({ length: 12 }, (_, i) => ({ book: true, nod: 1, mood: i === 9 ? ('zu' as const) : ('trocken' as const), dy: i % 6 > 3 ? 1 : 0 })) },
  vorlesen: { fps: 6, loop: true, poses: [1, 0, 2, 1, 0, 1, 0, 0].map((b, i) => ({ book: true, nod: i % 4 === 0 ? 1 : 0, beak: b, mood: 'trocken' as const })) },
  // The staff goes up, the coat flies, nothing happens.
  beschwoeren: { fps: 7, loop: false, poses: [0, 2, 4, 6, 7, 7, 6, 7, 7].map((s, i) => ({ staff: s, near: 0.4 + Math.min(1, i / 3) * 1.6, flare: Math.min(3, i), beak: i > 3 ? 2 : 0, nod: -1, mood: 'staunen' as const })) },
  verbeugen: { fps: 8, loop: false, poses: [0.2, 0.5, 0.8, 1, 1, 1, 0.6, 0.2].map((b) => ({ bow: b, mood: 'zu' as const, near: 0.4 + b * 0.8 })) },
  schulter: { fps: 7, loop: false, poses: [0.3, 0.9, 1.4, 1.5, 1.5, 0.8, 0.2].map((n, i) => ({ near: n, dy: i > 1 && i < 5 ? -1 : 0, mood: 'trocken' as const, nod: i > 1 && i < 5 ? 1 : 0 })) },
  nicken: { fps: 7, loop: false, poses: [0, 1, 2, 2, 1, 0].map((n) => ({ nod: n, mood: n > 1 ? ('zu' as const) : ('ruhig' as const) })) },
  spielen: { fps: 6, loop: true, poses: [0, 1, 0, 0, 1, 1, 0, 1].map((d, i) => ({ play: true, dy: d, peck: 1 + (i % 3 === 0 ? 1 : 0), nod: 1, mood: i % 4 === 3 ? ('staunen' as const) : ('ernst' as const) })) },
  jubel: { fps: 7, loop: true, poses: [0, -2, -3, -1].map((d, i) => ({ dy: d, near: 2.3 + (i % 2) * 0.4, staff: 3 + i, flare: 2, beak: 1 + (i % 2), mood: 'freude' as const })) },
  staunen: { fps: 6, loop: false, poses: [0, -1, -1, 0].map((d) => ({ dy: d, mood: 'staunen' as const, beak: 1, peck: -1 })) },
  still: { fps: 3, loop: true, poses: [0, 0, 1, 1].map((d) => ({ dy: d, nod: 2, mood: 'zu' as const })) },
  // On the floor with everybody else, once, late in the evening.
  sitz_idle: { fps: 3, loop: true, poses: [0, 0, 0, 1, 1, 1].map((d, i) => ({ nod: d, mood: i === 4 ? ('zu' as const) : ('ruhig' as const) })) },
  sitz_talk: { fps: 7, loop: true, poses: [1, 2, 0, 1, 2, 1, 0, 0].map((b, i) => ({ beak: b, nod: i === 3 ? 1 : 0 })) },
};

/** How far the upper half comes down when he sits, and where the waist is. */
const SINK = 10;
const WAIST = AY - 18;
/** The same bird on the floor: the upper half lower, the coat folded underneath and spread out. */
function sitDown(a: Img): Img {
  const o = img(a.w, a.h);
  for (let y = SINK; y < a.h; y++)
    for (let x = 0; x < a.w; x++) {
      if (y < WAIST + SINK) {
        o.p[y * a.w + x] = a.p[(y - SINK) * a.w + x];
        continue;
      }
      const t = (y - WAIST - SINK) / (AY - WAIST - SINK);
      const row = Math.min(a.h - 1, Math.round(WAIST + t * (AY - WAIST)));
      // The staff stays upright beside him; only the coat gets wider.
      const col = x > AX + 14 ? x : Math.max(0, Math.round(AX + (x - AX) / (1 + Math.min(1, t) * 0.38)));
      o.p[y * a.w + x] = a.p[row * a.w + col];
    }
  return o;
}

// ---------------------------------------------------------------------------------------------
// Portrait (32 × 32)
// ---------------------------------------------------------------------------------------------

function portrait(mood: Mood): Uint8Array {
  const a = img(32, 32);
  const up = mood === 'staunen' ? -1 : 0;
  // Coat, cape edge and collar at the bottom.
  const c = img(32, 32);
  poly(c, [[2, 32], [5, 25.5], [11, 23], [20, 23], [26, 26], [29, 32]], (x, y) => {
    const along = ((x + (y > 28 ? 2 : 0)) % 4) / 4;
    if ((y - 23) % 4 > 2.8 + Math.abs(along - 0.5) * 1.8) return C.VOID;
    return coat(0.62 - (x - 15) * 0.02 - (y - 23) * 0.02);
  });
  over(a, outline(c, C.VOID));
  for (let i = 0; i < 12; i++) {
    const h = i === 0 || i === 11 ? 3 : i === 1 || i === 10 ? 2 : 1;
    for (let j = 0; j <= h; j++) put(a, 9 + i, 25 - j, j === h ? C.S10 : C.S8);
  }
  for (let i = -1; i <= 1; i++) {
    put(a, 15 + i, 28, C.S10);
    put(a, 15, 28 + i, C.S10);
  }
  put(a, 19, 28, C.RED);
  // Head.
  const hx = 12.5;
  const hy = 13 + up;
  const h = img(32, 32);
  poly(h, [[hx - 5, hy + 4], [hx + 6, hy + 4], [hx + 5, 25], [hx - 3, 25]], (x) => (x < hx - 1 ? C.S4 : C.S2));
  for (const [ex, ey, w, col] of [[-12.5, 1, 4, C.S2], [-12, -7, 4, C.S3], [-7, -12.4, 3, C.S5]] as const)
    poly(h, [[hx - 2, hy - 7], [hx - 6, hy + w], [hx + ex, hy + ey + (mood === 'staunen' ? -2 : 0)]], () => col);
  const o = mood === 'staunen' ? 3 : mood === 'freude' ? 2 : 0;
  const y0 = hy + 1;
  if (o) poly(h, [[hx + 6, y0 + 2], [30 - 3, y0 + 4], [hx + 6, y0 + 5 + o]], () => C.RED_D);
  poly(h, [[hx + 6, y0 + 3 + o * 0.7], [30 - 4, y0 + 5 + o], [hx + 6, y0 + 7 + o]], () => C.BR3);
  poly(h, [[hx + 5, y0 - 5], [24, y0 - 3], [29, y0 + 1], [31, y0 + 6.5], [27, y0 + 3.8], [hx + 5, y0 + 3.8]], (x, y) => (y < y0 - 2.4 + (x - 17) * 0.24 ? C.AMBER : y < y0 + 1.6 ? C.OCHRE : C.BR4));
  each(h, (x, y) => {
    const u = (x - hx) / 9.6;
    const v = (y - hy) / 9;
    const d = Math.hypot(u, v);
    if (d > 1) return T;
    if (d > 0.82 && u < 0 && v < 0.1) return C.S6;
    if (Math.hypot(u + 0.4, v + 0.5) < 0.15) return C.S10;
    // Seams of the lacquered sheets.
    if (Math.abs(Math.hypot(u - 0.2, v + 0.1) - 0.72) < 0.04) return C.S1;
    return coat(0.5 - u * 0.2 - v * 0.26 + (hash(Math.floor(x), Math.floor(y), 5) - 0.5) * 0.08);
  });
  over(a, outline(h, C.VOID));
  put(a, 26, y0 - 0.5, C.BR2);
  // Eye.
  const ex = hx + 3;
  const ey = hy - 1.6;
  each(a, (x, y) => {
    const dx = x - ex;
    const dy = y - ey;
    const d = Math.hypot(dx, dy);
    if (d > 5.6) return T;
    if (d > 4.9) return C.VOID;
    if (d > 3.9) return dx + dy < -1 ? C.S10 : dx + dy < 2 ? C.S8 : C.S6;
    if (mood === 'zu') return Math.abs(dy - 0.4) < 0.6 ? C.VOID : C.S3;
    if (mood === 'freude') return Math.abs(Math.hypot(dx, dy - 2) - 2.9) < 0.75 && dy < 1.4 ? C.MINT : C.G0;
    const lid = mood === 'trocken' ? 0 : mood === 'ernst' ? -1.4 + dx * 0.45 : -9;
    if (dy < lid) return dy > lid - 1 ? C.S1 : C.S4;
    if (Math.hypot(dx - 0.6, dy - 0.3) < (mood === 'staunen' ? 0.9 : 1.6)) return C.VOID;
    if (Math.hypot(dx + 1.2, dy + 1.4) < 0.9) return C.WHITE;
    return Math.floor(y) % 2 ? C.MINT : C.G2;
  });
  return a.p;
}

let cached: ActorFrames | undefined;
export function buildCrow(): ActorFrames {
  if (cached) return cached;
  const frames: Uint8Array[] = [];
  const anims: Record<string, ActorAnim> = {};
  for (const [name, d] of Object.entries(DEFS)) {
    const seated = name.startsWith('sitz');
    const view = (back: boolean): Img[] =>
      d.poses.map((p) => {
        const up = drawCrow({ ...STAND, ...p, back });
        return seated ? sitDown(up) : up;
      });
    // Each side is drawn once; looking the other way is the same picture, mirrored.
    const front = view(false);
    const rear = seated ? [] : view(true);
    for (const f of ['se', 'sw', 'ne', 'nw'] as const) {
      const back = f === 'ne' || f === 'nw';
      if (seated && back) continue;
      const ids: number[] = [];
      for (const pic of back ? rear : front) {
        frames.push((f === 'sw' || f === 'nw' ? turned(pic) : pic).p);
        ids.push(frames.length - 1);
      }
      anims[`${name}_${f}`] = { frames: ids, fps: d.fps, loop: d.loop };
    }
  }
  const portraits: Record<string, Uint8Array> = {};
  for (const m of ['ruhig', 'zu', 'trocken', 'ernst', 'freude', 'staunen'] as Mood[]) portraits[m] = portrait(m);
  cached = { w: FW, h: FH, ax: AX, ay: AY, frames, anims, portraits, glow: [C.MINT], maxStep: 1 };
  return cached;
}
