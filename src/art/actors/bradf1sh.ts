/**
 * B-RADF1SH – Verschlussprüfer, in person. KA-II only ever showed his portrait: a round
 * yellow fish with a tail fin, one large calm eye and a mouth like a drawn line. Here he
 * gets the rest: an enamelled diving-bell body, short legs in rubber boots, a leather
 * apron with a pocket full of tools, two fins for hands, and the Prüfhaken.
 *
 * se/sw show the face, ne/nw the back with the tail in the middle.
 */

import { each, hash, img, mirrorX, outline, over, put, T, type Img } from './pix';
import type { ActorAnim, ActorFrames } from './index';

const FW = 38;
const FH = 34;
const AX = 19;
const AY = 31;

type Mood = 'ruhig' | 'zu' | 'schmunzeln' | 'ernst' | 'offen';

interface Pose {
  /** Body offset (bob, kneel). */
  dy: number;
  dx: number;
  /** Roll of the body in radians. */
  roll: number;
  /** Feet: phase of the waddle, 0 = standing. */
  step: number;
  /** Fins: angle from straight down, outwards. */
  near: number;
  far: number;
  /** The Prüfhaken in the fin on the side he faces, or none. */
  hook: boolean;
  mood: Mood;
  /** Mouth opening in pixels. */
  mouth: number;
  back: boolean;
  /** Tail swing −1…1. */
  tail: number;
  kneel: boolean;
}

const YEL = [12, 13, 14, 15, 16, 16, 26, 26, 26, 26];
const yel = (v: number): number => YEL[Math.max(0, Math.min(YEL.length - 1, Math.floor(v * YEL.length)))];

function boot(a: Img, x: number, y: number): void {
  // Leg, then a rubber boot with a lighter rim.
  for (let j = -5; j < -2; j++) for (let i = -1; i <= 1; i++) put(a, x + i, y + j, i < 0 ? 15 : 14);
  for (let i = -2; i <= 2; i++) put(a, x + i, y - 2, 8);
  for (let i = -2; i <= 3; i++) put(a, x + i, y - 1, i < 0 ? 6 : 5);
  for (let i = -2; i <= 3; i++) put(a, x + i, y, 4);
}

function fin(a: Img, x: number, y: number, ang: number, side: 1 | -1, hook: boolean): void {
  const dx = Math.sin(ang) * side;
  const dy = Math.cos(ang);
  const part = img(a.w, a.h);
  if (hook) {
    // The Prüfhaken: a long steel rod, bent at the end.
    const gx = x + dx * 5;
    const gy = y + dy * 5;
    const hx = side * 0.42;
    const hy = -0.9;
    for (let t = -3; t < 9; t += 0.5) put(part, gx + hx * t, gy + hy * t, t < 0 ? 17 : t > 7 ? 10 : 9);
    const ex = gx + hx * 9;
    const ey = gy + hy * 9;
    put(part, ex + side, ey, 10);
    put(part, ex + side * 2, ey + 1, 10);
    put(part, ex + side * 2, ey + 2, 9);
  }
  each(part, (px, py) => {
    const rx = px - x;
    const ry = py - y;
    const t = rx * dx + ry * dy;
    const s = rx * -dy + ry * dx;
    if (t < -0.5 || t > 7) return T;
    const half = 1 + Math.sin(Math.min(1, t / 6) * Math.PI * 0.62) * 1.7;
    if (Math.abs(s) > half) return T;
    if (t > 5.6 && Math.abs(Math.floor(s + 10) % 2) === 1) return 15;
    return s * side > 0.6 ? 15 : t > 4 ? 16 : 26;
  });
  over(a, outline(part));
}

function drawBrad(p: Pose): Img {
  const a = img(FW, FH);
  const cx = AX + p.dx;
  const cy = AY - 15 + p.dy + (p.kneel ? 3 : 0);
  const R = 10.3;

  // Tail fin behind (front views): a triangle with ribs, its tip at the body.
  const tail = (tx: number, ty: number, dir: number, len: number, high: number): Img => {
    const f = img(FW, FH);
    each(f, (x, y) => {
      const t = (x - tx) * dir;
      if (t < 0 || t > len) return T;
      const c = ty + p.tail * t * 0.3;
      const half = 2 + (t / len) * high;
      const s = (y - c) / half;
      if (Math.abs(s) > 1) return T;
      if (t > len - 1.6 && Math.abs(s) < 0.28) return T;
      const rib = Math.abs(((s * 3.2 + 8) % 1) - 0.5) < 0.17;
      return rib ? 14 : s < -0.35 ? 26 : s < 0.45 ? 16 : 15;
    });
    return outline(f);
  };
  if (!p.back) over(a, tail(cx - 8.4, cy + 0.5, -1, 8, 5.6));

  // Feet.
  const feet = img(FW, FH);
  const lift = (phase: number) => (p.step ? Math.max(0, Math.round(Math.sin(p.step + phase) * 2)) : 0);
  if (p.kneel) {
    boot(feet, cx - 5, AY);
    for (let i = 1; i < 8; i++) for (let j = 0; j < 3; j++) put(feet, cx + i, AY - j, j === 2 ? 15 : j === 1 ? 14 : 13);
    for (let j = 0; j < 4; j++) for (let i = 8; i < 11; i++) put(feet, cx + i, AY - j, j === 3 ? 8 : 5);
  } else {
    boot(feet, cx - 4, AY - lift(0));
    boot(feet, cx + 4, AY - lift(Math.PI));
  }
  over(a, outline(feet));

  // Far fin behind the body.
  fin(a, cx + 8.4, cy + 2.4, p.far, 1, p.hook);

  // Body.
  const cos = Math.cos(p.roll);
  const sin = Math.sin(p.roll);
  const body = img(FW, FH);
  each(body, (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    const u = dx * cos + dy * sin;
    const v = -dx * sin + dy * cos;
    const d = Math.hypot(u, v);
    // Dorsal fin: three spines.
    if (d > R - 0.5 && v < -6 && v > -13.6) {
      const w = u + 3 - (v + 13) * 0.35;
      if (w > 0 && w < 7.2 - (v + 13.6 < 2 ? (2 - (v + 13.6)) * 1.6 : 0)) return Math.floor(w) % 3 === 1 ? 14 : 16;
    }
    if (d > R) return T;
    const nx = u / R;
    const ny = v / R;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let l = 0.32 + 0.62 * Math.max(0, nx * -0.5 + ny * -0.62 + nz * 0.6);
    // Apron: a leather bib around the belly, with a strap over the shoulder.
    const apronTop = p.back ? 5 : 6 + Math.abs(u) * 0.05;
    if (v > apronTop) {
      const k = l * 0.8;
      if (v < apronTop + 1) return 15;
      if (!p.back) {
        // Pocket with a screwdriver and a folding rule sticking out.
        if (u > -3 && u < 3 && v > 8) return v < 8.8 ? 15 : 13;
      } else if (Math.abs(u) < 1.4 && v < 7.4) return 27;
      return k > 0.52 ? 14 : k > 0.34 ? 13 : 12;
    }
    // Tools sticking out of the apron pocket, up over the belly.
    if (!p.back && v > 4.2) {
      if (u > -6.4 && u < -5.4) return 18;
      if (u > -4.4 && u < -3.4 && v > 4.8) return 10;
    }
    if (Math.hypot(u + 4.4, v + 5.6) < 1.5) return 27;
    if (Math.hypot(u + 4, v + 5) < 2.7) return 20;
    // Plate seam and rivets.
    const seam = Math.abs(d - R * 0.86) < 0.5;
    if (seam && Math.floor((Math.atan2(v, u) + 7) * 4) % 3 === 0) l += 0.16;
    if (hash(Math.floor(u + 20), Math.floor(v + 20), 4) > 0.975) return 14;
    return yel(l + (hash(Math.floor(x), Math.floor(y), 2) - 0.5) * 0.05);
  });
  over(a, outline(body));
  const at = (u: number, v: number): [number, number] => [cx + u * cos - v * sin, cy + u * sin + v * cos];

  if (!p.back) {
    // The eye: a porthole with a brass rim, half closed most of the day.
    const [ex, ey] = at(2.6, -2.4);
    each(a, (x, y) => {
      const dx = x - ex;
      const dy = y - ey;
      const d = Math.hypot(dx, dy);
      if (d > 5.6) return T;
      if (d > 4.6) return 1;
      if (d > 3.7) return dx + dy < -1 ? 20 : 15;
      const lid = p.mood === 'zu' ? 9 : p.mood === 'offen' ? -3.2 : p.mood === 'ernst' ? -0.2 : -1.2;
      if (dy < lid) return dy > lid - 1 || p.mood === 'zu' ? (p.mood === 'zu' && Math.abs(dy) < 0.6 ? 12 : 14) : 16;
      if (Math.hypot(dx - 0.8, dy - 0.7) < 1.8) return dx < 0.4 && dy < 0.4 ? 27 : 0;
      return 27;
    });
    const [mx, my] = at(2.2, 4.3);
    for (let i = -3; i <= 3; i++) for (let j = 0; j <= p.mouth; j++) if (!j || Math.abs(i) < 3) put(a, mx + i, my + j - (p.mood === 'schmunzeln' && Math.abs(i) === 3 ? 1 : 0), j ? 17 : 1);
    fin(a, cx - 6.4, cy + 3.4, p.near, -1, false);
  } else {
    fin(a, cx - 8, cy + 2.6, p.near, -1, false);
    // Seen from behind the tail fans out towards the viewer, with a notch in the middle.
    const t = img(FW, FH);
    const swing = p.tail * 0.12;
    each(t, (x, y) => {
      const v = y - (cy - 3);
      const u = x - cx - v * swing;
      if (v < 0 || v > 12.4 - Math.abs(u) * -0.12) return T;
      const half = 1.2 + v * 0.46;
      if (Math.abs(u) > half) return T;
      if (v > 9.4 && Math.abs(u) < (v - 9.4) * 0.62) return T;
      const s = u / half;
      return Math.abs(((s * 2.6 + 8) % 1) - 0.5) < 0.16 ? 14 : s < -0.3 ? 26 : s < 0.5 ? 16 : 15;
    });
    over(a, outline(t));
  }
  return a;
}

const STAND: Pose = { dy: 0, dx: 0, roll: 0, step: 0, near: 0.5, far: 0.45, hook: false, mood: 'ruhig', mouth: 0, back: false, tail: 0, kneel: false };

const DEFS: Record<string, { fps: number; loop: boolean; poses: Array<Partial<Pose>> }> = {
  idle: {
    fps: 4,
    loop: true,
    poses: Array.from({ length: 16 }, (_, i) => ({ dy: i % 8 > 3 ? 1 : 0, tail: [0, 0.4, 0.8, 0.4, 0, -0.4, -0.8, -0.4][i % 8], mood: i === 11 ? ('zu' as const) : ('ruhig' as const) })),
  },
  walk: { fps: 9, loop: true, poses: Array.from({ length: 8 }, (_, i) => ({ step: 0.001 + (i / 8) * Math.PI * 2, roll: Math.sin((i / 8) * Math.PI * 2) * 0.09, dy: i % 4 === 1 ? -1 : 0, tail: Math.sin((i / 8) * Math.PI * 2), near: 0.6, far: 0.6 })) },
  talk: { fps: 6, loop: true, poses: [1, 0, 2, 1, 0, 1, 2, 0].map((m, i) => ({ mouth: m, near: i > 3 ? 1.1 : 0.6, tail: i % 4 < 2 ? 0.4 : -0.2, dy: i % 4 === 2 ? 1 : 0 })) },
  // Kneeling in front of a mechanism with the Prüfhaken.
  arbeit: { fps: 4, loop: true, poses: [1.2, 1.3, 1.5, 1.3, 1.2, 1.2, 1.35, 1.2].map((n, i) => ({ kneel: true, hook: true, far: n, mood: i === 5 ? ('zu' as const) : ('ernst' as const), tail: i % 2 ? 0.2 : 0 })) },
  hook: { fps: 4, loop: true, poses: [0, 0, 1, 1].map((d, i) => ({ hook: true, far: 1.1, dy: d, tail: i % 2 ? 0.4 : -0.2 })) },
  nicken: { fps: 7, loop: false, poses: [0, 1, 2, 2, 1, 0].map((d) => ({ dy: d, mood: d > 1 ? ('zu' as const) : ('schmunzeln' as const) })) },
  schulter: { fps: 7, loop: false, poses: [0.5, 1.4, 1.9, 1.9, 1.9, 1.2, 0.5].map((n, i) => ({ near: n, far: n, dy: i > 1 && i < 5 ? -1 : 0 })) },
  lachen: { fps: 8, loop: true, poses: [0, 1, 0, 1].map((d, i) => ({ dy: d, mood: 'schmunzeln' as const, mouth: 1 + (i % 2), tail: i % 2 ? 0.8 : -0.8, near: 0.8, far: 0.8 })) },
  staunen: { fps: 6, loop: false, poses: [0, -1, -2, -1, 0].map((d) => ({ dy: d, mood: 'offen' as const, mouth: 1, near: 1.2, far: 1.2 })) },
  winken: { fps: 7, loop: true, poses: [2.2, 2.6, 2.9, 2.6].map((n) => ({ far: n, mood: 'schmunzeln' as const })) },
};

// ---------------------------------------------------------------------------------------------
// Portrait (32 × 32)
// ---------------------------------------------------------------------------------------------

function portrait(mood: Mood): Uint8Array {
  const a = img(32, 32);
  const cx = 18;
  const cy = 16;
  const R = 13;
  const fin = img(32, 32);
  each(fin, (x, y) => {
    const t = cx - 11.5 - x;
    if (t < 0 || t > 7) return T;
    const half = 2.6 + t * 1.25;
    const s = (y - cy) / half;
    if (Math.abs(s) > 1) return T;
    return Math.abs(((s * 3.2 + 8) % 1) - 0.5) < 0.14 ? 14 : s < -0.3 ? 26 : s < 0.4 ? 16 : 15;
  });
  over(a, outline(fin));
  const body = img(32, 32);
  each(body, (x, y) => {
    const u = x - cx;
    const v = y - cy;
    const d = Math.hypot(u, v);
    if (d > R && v < -8 && v > -16) {
      const w = u + 6 - (v + 16) * 0.3;
      if (w > 0 && w < 11) return Math.floor(w) % 4 === 1 ? 14 : 16;
    }
    if (d > R) return T;
    const nx = u / R;
    const ny = v / R;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let l = 0.34 + 0.62 * Math.max(0, nx * -0.5 + ny * -0.62 + nz * 0.6);
    if (v > 9.6 + Math.abs(u) * 0.08) return v < 10.6 ? 15 : l > 0.5 ? 14 : 13;
    if (Math.abs(d - R * 0.87) < 0.45 && Math.floor((Math.atan2(v, u) + 7) * 5) % 4 === 0) return 14;
    if (Math.hypot(u + 7, v + 6.4) < 1.6) return 27;
    if (Math.hypot(u + 6.4, v + 5.8) < 2.9) return 20;
    if (hash(Math.floor(x), Math.floor(y), 6) > 0.975) l -= 0.2;
    return yel(l);
  });
  over(a, outline(body));
  const ex = cx + 2.5;
  const ey = cy - 3;
  each(a, (x, y) => {
    const dx = x - ex;
    const dy = y - ey;
    const d = Math.hypot(dx, dy);
    if (d > 7.6) return T;
    if (d > 6.7) return 1;
    if (d > 5.4) return dx + dy < -2 ? 20 : dx + dy < 3 ? 15 : 13;
    const lid = mood === 'zu' ? 9 : mood === 'offen' ? -5 : mood === 'ernst' ? 0 : -1.6;
    if (dy < lid) {
      if (mood === 'zu') return Math.abs(dy - 1) < 0.6 ? 12 : 16;
      return dy > lid - 1 ? 13 : 16;
    }
    if (Math.hypot(dx - 0.8, dy - 0.9) < 2.7) return Math.hypot(dx + 0.4, dy + 0.3) < 1 ? 27 : 0;
    return d > 4.6 ? 10 : 27;
  });
  // The mouth: a drawn line. That is as far as it goes.
  const my = cy + 7;
  for (let i = -5; i <= 5; i++) {
    const up = mood === 'schmunzeln' ? (Math.abs(i) > 4 ? -2 : Math.abs(i) > 2 ? -1 : 0) : 0;
    put(a, cx + 1 + i, my + up, 1);
    if (mood === 'offen' && Math.abs(i) < 4) {
      put(a, cx + 1 + i, my + 1, 11);
      put(a, cx + 1 + i, my + 2, 1);
    }
  }
  return a.p;
}

let cached: ActorFrames | undefined;
export function buildBrad(): ActorFrames {
  if (cached) return cached;
  const frames: Uint8Array[] = [];
  const anims: Record<string, ActorAnim> = {};
  for (const [name, d] of Object.entries(DEFS)) {
    for (const f of ['se', 'sw', 'ne', 'nw'] as const) {
      const back = f === 'ne' || f === 'nw';
      const ids: number[] = [];
      for (const p of d.poses) {
        const pic = drawBrad({ ...STAND, ...p, back });
        frames.push((f === 'sw' || f === 'nw' ? mirrorX(pic) : pic).p);
        ids.push(frames.length - 1);
      }
      anims[`${name}_${f}`] = { frames: ids, fps: d.fps, loop: d.loop };
    }
  }
  const portraits: Record<string, Uint8Array> = {};
  for (const m of ['ruhig', 'zu', 'schmunzeln', 'ernst', 'offen'] as Mood[]) portraits[m] = portrait(m);
  cached = { w: FW, h: FH, ax: AX, ay: AY, frames, anims, portraits, maxStep: 0 };
  return cached;
}
