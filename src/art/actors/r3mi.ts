/**
 * R-3MI ("er") – the tall, anxious, chatty host unit with the green optic.
 *
 * Built from a tiny 3D model (ray-cast ellipsoids/cylinders for the volumes, z-buffered
 * strokes for the thin limbs, antenna and hose, hand-drawn stamps for the optic and the
 * props). Every facing is rendered from the same model at its own yaw, so the backpack
 * canister always sits on his back and the hose always curls over his RIGHT shoulder.
 *
 * Self-contained (no imports): runs in the game and under `node --experimental-strip-types`.
 */

export interface ActorAnim {
  frames: number[];
  fps: number;
  loop: boolean;
}
export interface ActorFrames {
  w: number;
  h: number;
  ax: number;
  ay: number;
  frames: Uint8Array[];
  anims: Record<string, ActorAnim>;
  portraits?: Record<string, Uint8Array>;
}

// ---------------------------------------------------------------------------------------------
// Tiny 3D toolkit
// ---------------------------------------------------------------------------------------------

const T = 255;
type V3 = [number, number, number];
/** Column-major 3×3: [x axis, y axis, z axis] of a frame expressed in its parent. */
type M3 = number[];

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const unit = (a: V3): V3 => mul(a, 1 / (len(a) || 1));
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function mm(a: M3, b: M3): M3 {
  const r: M3 = new Array(9).fill(0);
  for (let c = 0; c < 3; c++) for (let row = 0; row < 3; row++) {
    let s = 0;
    for (let k = 0; k < 3; k++) s += a[k * 3 + row] * b[c * 3 + k];
    r[c * 3 + row] = s;
  }
  return r;
}
const mv = (m: M3, v: V3): V3 => [
  m[0] * v[0] + m[3] * v[1] + m[6] * v[2],
  m[1] * v[0] + m[4] * v[1] + m[7] * v[2],
  m[2] * v[0] + m[5] * v[1] + m[8] * v[2],
];
const rotX = (t: number): M3 => [1, 0, 0, 0, Math.cos(t), Math.sin(t), 0, -Math.sin(t), Math.cos(t)];
const rotY = (t: number): M3 => [Math.cos(t), 0, -Math.sin(t), 0, 1, 0, Math.sin(t), 0, Math.cos(t)];
const rotZ = (t: number): M3 => [Math.cos(t), Math.sin(t), 0, -Math.sin(t), Math.cos(t), 0, 0, 0, 1];
const ID: M3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];

/**
 * Character space: x = his right, y = up, z = forward. Screen space: x = right, y = up,
 * z = toward the camera. `yaw` 0 faces the camera; +45° = se, -45° = sw, 135° = ne, -135° = nw.
 */
function camera(yaw: number, elev: number): M3 {
  const ca = Math.cos(yaw), sa = Math.sin(yaw);
  const facing: M3 = [-ca, 0, sa, 0, 1, 0, sa, 0, ca];
  const ce = Math.cos(elev), se = Math.sin(elev);
  const tilt: M3 = [1, 0, 0, 0, ce, se, 0, -se, ce];
  return mm(tilt, facing);
}

/** Light direction in screen space: upper left, a little toward the camera. */
const LIGHT = unit([-0.55, 0.7, 0.45]);

interface Canvas {
  w: number;
  h: number;
  ox: number;
  oy: number;
  px: Uint8Array;
  z: Float32Array;
  id: Uint8Array;
}

function canvas(w: number, h: number, ox: number, oy: number): Canvas {
  return { w, h, ox, oy, px: new Uint8Array(w * h).fill(T), z: new Float32Array(w * h).fill(-1e9), id: new Uint8Array(w * h) };
}

const pixX = (c: Canvas, sx: number) => Math.floor(sx + c.ox);
const pixY = (c: Canvas, sy: number) => Math.floor(c.oy - sy);

function put(c: Canvas, i: number, j: number, z: number, col: number, id: number): void {
  if (i < 0 || j < 0 || i >= c.w || j >= c.h || col === T) return;
  const k = j * c.w + i;
  if (z < c.z[k]) return;
  c.z[k] = z;
  c.px[k] = col;
  c.id[k] = id;
}

/** Shader: unit-space hit point, screen normal, lambert term → palette index (T = no hit). */
type Shade = (p: V3, n: V3, lam: number, i: number, j: number) => number;

interface Prim {
  cyl: boolean;
  c: V3; // centre (screen space)
  m: M3; // orientation (screen space)
  r: V3; // radii
  clip: number; // 0 none, 1 keep local y >= 0, -1 keep local y <= 0
  id: number;
  shade: Shade;
}

function hitEll(o: V3, d: V3, clip: number): number {
  const a = dot(d, d), b = 2 * dot(o, d), cc = dot(o, o) - 1;
  const disc = b * b - 4 * a * cc;
  if (disc < 0) return Infinity;
  const t = (-b - Math.sqrt(disc)) / (2 * a);
  if (clip !== 0) {
    const y = o[1] + t * d[1];
    if (y * clip < 0) return Infinity;
  }
  return t;
}

function hitCyl(o: V3, d: V3): [number, number] {
  let best = Infinity, cap = 0;
  const a = d[0] * d[0] + d[2] * d[2];
  if (a > 1e-9) {
    const b = 2 * (o[0] * d[0] + o[2] * d[2]);
    const cc = o[0] * o[0] + o[2] * o[2] - 1;
    const disc = b * b - 4 * a * cc;
    if (disc >= 0) {
      const t = (-b - Math.sqrt(disc)) / (2 * a);
      const y = o[1] + t * d[1];
      if (Math.abs(y) <= 1) best = t;
    }
  }
  if (Math.abs(d[1]) > 1e-9) for (const s of [1, -1]) {
    const t = (s - o[1]) / d[1];
    const x = o[0] + t * d[0], z = o[2] + t * d[2];
    if (x * x + z * z <= 1 && t < best) {
      best = t;
      cap = s;
    }
  }
  return [best, cap];
}

function drawPrims(c: Canvas, prims: Prim[]): void {
  for (const p of prims) {
    const R = Math.max(p.r[0], p.r[1], p.r[2]) + 1;
    const i0 = Math.max(0, pixX(c, p.c[0] - R)), i1 = Math.min(c.w - 1, pixX(c, p.c[0] + R));
    const j0 = Math.max(0, pixY(c, p.c[1] + R)), j1 = Math.min(c.h - 1, pixY(c, p.c[1] - R));
    const m = p.m, rx = p.r[0], ry = p.r[1], rz = p.r[2];
    // Ray direction (0,0,-1) and origin in unit primitive space; the origin is linear in (sx, sy).
    const dx = -m[2] / rx, dy = -m[5] / ry, dz = -m[8] / rz;
    const d: V3 = [dx, dy, dz];
    const ex = [m[0] / rx, m[3] / ry, m[6] / rz], ey = [m[1] / rx, m[4] / ry, m[7] / rz], ez = [m[2] / rx, m[5] / ry, m[8] / rz];
    const o: V3 = [0, 0, 0];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const sx = i + 0.5 - c.ox - p.c[0], sy = c.oy - j - 0.5 - p.c[1], sz = 1000 - p.c[2];
      o[0] = ex[0] * sx + ey[0] * sy + ez[0] * sz;
      o[1] = ex[1] * sx + ey[1] * sy + ez[1] * sz;
      o[2] = ex[2] * sx + ey[2] * sy + ez[2] * sz;
      let t: number, cap = 0;
      if (p.cyl) [t, cap] = hitCyl(o, d);
      else t = hitEll(o, d, p.clip);
      if (t === Infinity) continue;
      const z = 1000 - t;
      const k = j * c.w + i;
      if (z < c.z[k]) continue;
      const pl: V3 = [o[0] + t * dx, o[1] + t * dy, o[2] + t * dz];
      const nl: V3 = p.cyl ? (cap ? [0, cap / ry, 0] : [pl[0] / rx, 0, pl[2] / rz]) : [pl[0] / rx, pl[1] / ry, pl[2] / rz];
      const n = unit(mv(m, nl));
      const col = p.shade(pl, n, Math.max(0, dot(n, LIGHT)), i, j);
      if (col === T) continue;
      c.z[k] = z;
      c.px[k] = col;
      c.id[k] = p.id;
    }
  }
}

/** 1-px line (Bresenham) between screen points with interpolated depth. */
function line(c: Canvas, a: V3, b: V3, col: (t: number) => number, id: number): void {
  let x0 = pixX(c, a[0]), y0 = pixY(c, a[1]);
  const x1 = pixX(c, b[0]), y1 = pixY(c, b[1]);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  const n = Math.max(dx, -dy) || 1;
  let err = dx + dy, k = 0;
  for (;;) {
    const t = k / n;
    put(c, x0, y0, a[2] + (b[2] - a[2]) * t, col(t), id);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
    k++;
  }
}

/** Thick round-capped segment; `col(t, off)` gets the signed offset (negative = upper-left, lit). */
function capsule(c: Canvas, a: V3, b: V3, rad: number, col: (t: number, off: number) => number, id: number): void {
  const ax = a[0] + c.ox, ay = c.oy - a[1], bx = b[0] + c.ox, by = c.oy - b[1];
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1e-6;
  let nx = dy, ny = -dx;
  if (nx + ny < 0) { nx = -nx; ny = -ny; }
  const nl = Math.hypot(nx, ny) || 1;
  nx /= nl; ny /= nl;
  const i0 = Math.max(0, Math.floor(Math.min(ax, bx) - rad - 1)), i1 = Math.min(c.w - 1, Math.ceil(Math.max(ax, bx) + rad + 1));
  const j0 = Math.max(0, Math.floor(Math.min(ay, by) - rad - 1)), j1 = Math.min(c.h - 1, Math.ceil(Math.max(ay, by) + rad + 1));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const px = i + 0.5, py = j + 0.5;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l2));
    const qx = ax + dx * t - px, qy = ay + dy * t - py;
    const d = Math.hypot(qx, qy);
    if (d > rad) continue;
    const off = (px - ax) * nx + (py - ay) * ny;
    const z = a[2] + (b[2] - a[2]) * t + Math.sqrt(Math.max(0, rad * rad - d * d));
    put(c, i, j, z, col(t, off), id);
  }
}

/** Stamps a small pattern centred on pixel (ci, cj); '.' and ' ' leave the pixel alone. */
function stamp(c: Canvas, ci: number, cj: number, z: number, rows: string[], key: Record<string, number>, id: number, hx?: number, hy?: number): void {
  const ox = hx ?? Math.floor(rows[0].length / 2), oy = hy ?? Math.floor(rows.length / 2);
  for (let r = 0; r < rows.length; r++) for (let q = 0; q < rows[r].length; q++) {
    const ch = rows[r][q];
    if (ch === '.' || ch === ' ') continue;
    put(c, ci + q - ox, cj + r - oy, z, key[ch], id);
  }
}

const NB4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Darkens the farther side of a depth step between different parts of similar tone (internal contour). */
function contours(c: Canvas, minStep: number, ink: (col: number) => number, tone: (col: number) => number): void {
  const src = c.px.slice();
  for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) {
    const k = j * c.w + i;
    if (src[k] === T) continue;
    for (const [di, dj] of NB4) {
      const x = i + di, y = j + dj;
      if (x < 0 || y < 0 || x >= c.w || y >= c.h) continue;
      const q = y * c.w + x;
      if (src[q] === T || c.id[q] === c.id[k] || tone(src[q]) !== tone(src[k])) continue;
      if (c.z[q] - c.z[k] > minStep) {
        c.px[k] = ink(src[k]);
        break;
      }
    }
  }
}

/** Dark silhouette outline on the transparent pixels around the figure. */
function outline(c: Canvas, col: number): void {
  const src = c.px.slice();
  const w = c.w, h = c.h;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i;
    if (src[k] !== T) continue;
    if ((i > 0 && src[k - 1] !== T) || (i < w - 1 && src[k + 1] !== T) || (j > 0 && src[k - w] !== T) || (j < h - 1 && src[k + w] !== T)) c.px[k] = col;
  }
}

/** Two-bone IK: returns the middle joint for a limb from `a` toward `target`. */
function ik(a: V3, target: V3, l1: number, l2: number, pole: V3): [V3, V3] {
  const d = sub(target, a);
  const dist = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.01, len(d)));
  const dir = unit(d);
  const x = (l1 * l1 + dist * dist - l2 * l2) / (2 * dist);
  const h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  const p = unit(sub(pole, mul(dir, dot(pole, dir))));
  return [add(add(a, mul(dir, x)), mul(p, h)), add(a, mul(dir, dist))];
}

const ramp = (r: number[], v: number): number => r[Math.max(0, Math.min(r.length - 1, Math.floor(v * r.length)))];

// ---------------------------------------------------------------------------------------------
// R-3MI model
// ---------------------------------------------------------------------------------------------

const W = 20, H = 38, AX = 10, AY = 37;
const ELEV = 0.42;

// Materials (all on palette ramps so the engine can relight them).
const CREAM = [8, 9, 10, 27, 27];
const GREY = [3, 4, 5, 6, 7];
const GREEN = [22, 23, 24, 25];
const INK = 1;

/** Tone class for internal contours: 0 dark steel, 1 light enamel, 2 green, 3 other. */
const toneOf = (v: number): number => (v <= 8 ? 0 : v <= 10 || v === 27 ? 1 : v >= 21 && v <= 25 ? 2 : 3);

const ID_BODY = 1, ID_HEAD = 2, ID_ARM_R = 3, ID_ARM_L = 4, ID_LEG_R = 5, ID_LEG_L = 6, ID_PACK = 7, ID_PROP = 8, ID_ANT = 10;

type Prop = { kind: 'note'; stage: number } | { kind: 'penguin'; turn: number } | null;

interface Pose {
  bob: number;
  lean: number;
  sway: number;
  footR: V3;
  footL: V3;
  handR: V3;
  handL: V3;
  headYaw: number;
  headPitch: number;
  headRoll: number;
  eyeX: number; // pupil offset in screen px (-1, 0, 1)
  eyeY: number;
  eye: 'open' | 'half' | 'shut' | 'happy' | 'wide';
  antX: number; // antenna tip lag (character space)
  antY: number;
  prop: Prop;
}

function basePose(): Pose {
  return {
    bob: 0, lean: 0, sway: 0,
    footR: [1.4, 0, 0.2], footL: [-1.4, 0, 0.2],
    handR: [4.3, 10.8, 0.4], handL: [-4.3, 10.8, 0.4],
    headYaw: 0, headPitch: 0, headRoll: 0,
    eyeX: 0, eyeY: 0, eye: 'open',
    antX: 0, antY: 0, prop: null,
  };
}

const HIP_Y = 11.0, THIGH = 5.0, SHIN = 4.6;
/** Arm lengths; in the two poses people take photos of, he stretches as far as he can. */
let UPPER = 4.2, FORE = 4.0;
const WAIST_Y = 13.2, SHOULDER_Y = 19.6, SHOULDER_X = 3.8, NECK_Y = 21.4;

const FOOT_KEY: Record<string, number> = { a: 8, b: 6, c: 4 };
const FOOT: Record<string, string[]> = {
  se: ['ab.', 'bbc'],
  sw: ['.ab', 'cbb'],
  ne: ['.ab', 'bc.'],
  nw: ['ab.', '.bc'],
};
function facingKey(yaw: number): string {
  return Math.cos(yaw) > 0 ? (Math.sin(yaw) > 0 ? 'se' : 'sw') : Math.sin(yaw) > 0 ? 'ne' : 'nw';
}

// Eye stamps (3/4 view). s = socket, g/G/C = optic dark→bright, h = glint.
const EYE_KEY: Record<string, number> = { s: 2, k: 1, g: 23, G: 24, C: 25, h: 27, d: 22 };
function eyeRows(p: Pose): string[] {
  const x = p.eyeX;
  if (p.eye === 'shut') return ['.sss.', 'sssss', 'sgGgs', '.sss.'];
  if (p.eye === 'half') return ['.sss.', 'sssss', x < 0 ? 'sGCgs' : x > 0 ? 'sgCGs' : 'sgCGs', '.sss.'];
  if (p.eye === 'happy') return ['.sss.', 'sgGgs', 'sGssG'.replace(/G$/, 's'), '.sss.'].map((r, i) => (i === 2 ? 'sGsGs' : r));
  const rows = x < 0 ? ['.sss.', 'sCGss', 'sGgss', '.sss.'] : x > 0 ? ['.sss.', 'ssCGs', 'ssGgs', '.sss.'] : ['.sss.', 'sCGgs', 'sGGgs', '.sss.'];
  if (p.eye === 'wide') return ['.sss.', 'sCGgs', 'sGGgs', 'sgggs', '.sss.'];
  return rows;
}

function renderR3mi(p: Pose, yaw: number): Uint8Array {
  const c = canvas(W, H, AX + 0.5, AY - 1 + 0.5);
  const cam = camera(yaw, ELEV);
  const S = (q: V3): V3 => mv(cam, q);
  const prims: Prim[] = [];
  const frontVisible = Math.cos(yaw) > 0;

  // Lower body.
  const hipC: V3 = [0, HIP_Y + p.bob, 0];
  // Upper body pivots around the waist.
  const waist: V3 = [0, WAIST_Y + p.bob, 0];
  const RU = mm(rotX(p.lean), rotZ(p.sway));
  const U = (q: V3): V3 => add(waist, mv(RU, sub(q, [0, WAIST_Y, 0])));
  const neck = U([0, NECK_Y, 0]);
  const RH = mm(RU, mm(rotY(p.headYaw), mm(rotX(p.headPitch), rotZ(p.headRoll))));
  const Hd = (q: V3): V3 => add(neck, mv(RH, q));

  const ell = (cen: V3, r: V3, m: M3, id: number, shade: Shade, clip = 0) => prims.push({ cyl: false, c: S(cen), m: mm(cam, m), r, clip, id, shade });
  const cyl = (cen: V3, r: V3, m: M3, id: number, shade: Shade) => prims.push({ cyl: true, c: S(cen), m: mm(cam, m), r, clip: 0, id, shade });
  const greyShade: Shade = (_p, _n, lam) => ramp(GREY, 0.18 + lam * 0.9);
  const creamShade: Shade = (_p, _n, lam) => ramp(CREAM, 0.36 + lam * 0.85);

  // Pelvis + waist.
  ell([0, HIP_Y + 0.9 + p.bob, 0], [2.3, 1.3, 1.6], ID, ID_BODY, greyShade);
  ell(U([0, WAIST_Y + 0.6, 0]), [1.5, 1.3, 1.3], RU, ID_BODY, greyShade);

  // Torso: inverted egg (broad chest, tapering waist). Cream chest plate on the front.
  const torsoC = U([0, 17.6, 0]);
  const torsoShade: Shade = (q, _n, lam) => {
    if (q[2] > -0.05 && q[1] < 0.82 && q[1] > -0.8) return ramp(CREAM, 0.42 + lam * 0.85);
    return ramp(GREY, 0.22 + lam * 0.9);
  };
  ell(torsoC, [3.4, 2.4, 2.4], RU, ID_BODY, torsoShade, 1);
  ell(torsoC, [3.4, 3.4, 2.4], RU, ID_BODY, torsoShade, -1);

  // Backpack canister (green fluid) with grey caps.
  const packC = U([0, 17.4, -3.0]);
  cyl(packC, [1.45, 2.7, 1.25], RU, ID_PACK, (q, _n, lam) => {
    if (Math.abs(q[1]) > 0.72) return ramp(GREY, 0.25 + lam * 0.9);
    return ramp(GREEN, 0.15 + lam * 1.0);
  });

  // Neck.
  ell(U([0, NECK_Y, 0]), [0.85, 1.0, 0.85], RU, ID_BODY, greyShade);

  // Head: egg (taller top half), cream enamel.
  const headC = Hd([0, 4.4, 0.15]);
  ell(headC, [4.2, 4.6, 3.9], RH, ID_HEAD, creamShade, 1);
  ell(headC, [4.2, 3.5, 3.9], RH, ID_HEAD, creamShade, -1);

  // Shoulders.
  for (const s of [1, -1]) ell(U([s * SHOULDER_X, SHOULDER_Y, 0]), [0.95, 0.95, 0.95], RU, ID_BODY, greyShade);


  // Hands.
  const hands: [V3, V3, number, number][] = [[p.handR, U([SHOULDER_X, SHOULDER_Y, 0]), 1, ID_ARM_R], [p.handL, U([-SHOULDER_X, SHOULDER_Y, 0]), -1, ID_ARM_L]];
  for (const [hand, , , id] of hands) ell(hand, [0.85, 0.85, 0.85], ID, id, (_q, _n, lam) => ramp([5, 6, 7, 8, 9], 0.2 + lam * 0.9));

  // Antenna ball.
  const antBase = Hd([0, 4.4 + 4.5, 0.15]);
  const antTip = Hd([p.antX, 4.4 + 7.9 + p.antY, 0.15]);
  ell(antTip, [1.05, 1.05, 1.05], ID, ID_ANT, (_q, _n, lam) => ramp(GREEN, 0.3 + lam * 0.9));

  drawPrims(c, prims);

  // Antenna stem.
  line(c, S(antBase), S(antTip), () => 7, ID_ANT);

  // Legs.
  for (const [foot, side, id] of [[p.footR, 1, ID_LEG_R], [p.footL, -1, ID_LEG_L]] as [V3, number, number][]) {
    const hip = add(hipC, [side * 1.35, 0, 0]);
    const ankle = add(foot, [0, 1.2, 0]);
    const [knee] = ik(hip, ankle, THIGH, SHIN, [0, 0, 1]);
    const sf = S(foot);
    const other = foot === p.footR ? p.footL : p.footR;
    // Grounded feet sit on the baseline (a lone support foot always touches it); a lift is added on top so it always shows.
    let fj = Math.max(AY - 2, Math.min(pixY(c, S([foot[0], 0, foot[2]])[1]), AY - 1));
    if (foot[1] < 0.3 && other[1] >= 0.3) fj = AY - 1;
    fj -= Math.round(foot[1] * Math.cos(ELEV));
    const sh = S(hip), sk = S(knee);
    const sa: V3 = [sf[0], c.oy - (fj - 1) - 0.5, S(ankle)[2]];
    capsule(c, sa, sk, 0.95, (_t, off) => (off < 0 ? 6 : 5), id);
    if (frontVisible) capsule(c, sk, sh, 1.15, (t, off) => (t < 0.25 ? (off < 0 ? 7 : 6) : off < -0.3 ? 27 : 10), id);
    else capsule(c, sk, sh, 1.1, (_t, off) => (off < 0 ? 6 : 5), id);
    put(c, pixX(c, sk[0]), pixY(c, sk[1]), sk[2] + 1.2, 8, id);
    stamp(c, pixX(c, sf[0]), fj, sf[2] + 1.5, FOOT[facingKey(yaw)], FOOT_KEY, id, 1, 1);
  }

  // Arms.
  for (const [hand, sh, side, id] of hands) {
    const [elbow, h2] = ik(sh, hand, UPPER, FORE, [side * 0.7, -0.2, -1]);
    const ss = S(sh), se = S(elbow), sh2 = S(h2);
    line(c, ss, se, () => 7, id);
    line(c, se, sh2, () => 7, id);
    put(c, pixX(c, se[0]), pixY(c, se[1]), se[2] + 0.5, 8, id);
  }

  // Hose: canister top → over the right shoulder → into the right collar.
  const hosePts: V3[] = [U([0.6, 19.6, -2.6]), U([1.9, 20.9, -1.7]), U([3.1, 21.0, -0.2]), U([3.0, 20.2, 1.3]), U([1.9, 19.2, 2.2])];
  for (let k = 0; k < hosePts.length - 1; k++) line(c, S(hosePts[k]), S(hosePts[k + 1]), () => (k < 2 ? 24 : 23), ID_PACK);

  // Chest light (his left chest).
  const cl = S(U([-1.1, 18.4, 2.25]));
  if (frontVisible) put(c, pixX(c, cl[0]), pixY(c, cl[1]), cl[2] + 0.4, 25, ID_BODY);

  // Optic.
  // The optic sits a little toward the camera from dead-ahead (reads better in 3/4 view).
  const bias = Math.cos(yaw) > 0 ? 0.32 * Math.sign(Math.sin(yaw)) : 0;
  const eyeDir: V3 = [Math.sin(bias), -0.14, Math.cos(bias)];
  const eyeAt = Hd(add([0, 4.4, 0.15], [eyeDir[0] * 4.0, eyeDir[1] * 3.6, eyeDir[2] * 3.8]));
  const es = S(eyeAt);
  const eyeN = mv(cam, mv(RH, eyeDir));
  if (eyeN[2] > 0.25) stamp(c, pixX(c, es[0]), pixY(c, es[1]) + p.eyeY, es[2] + 2, eyeRows(p), EYE_KEY, ID_HEAD);

  // Props held in front of the chest.
  if (p.prop) {
    const sr = S(p.handR), sl = S(p.handL);
    const zf = Math.max(sr[2], sl[2]) + 0.4;
    if (p.prop.kind === 'note') {
      const st = p.prop.stage;
      const at = st >= 4 ? sr : mix(sr, sl, 0.5);
      stamp(c, pixX(c, at[0]), pixY(c, at[1]) - (st >= 4 ? 1 : 1), zf, NOTE[st], PROP_KEY, ID_PROP);
    } else {
      const at = mix(sr, sl, 0.5);
      stamp(c, pixX(c, at[0]), pixY(c, at[1]) - 1, zf, PENGUIN[p.prop.turn], PROP_KEY, ID_PROP);
    }
  }

  contours(c, 1.6, () => INK, toneOf);
  outline(c, INK);
  return c.px;
}

const PROP_KEY: Record<string, number> = { k: 1, W: 27, A: 10, t: 8, b: 5, B: 7, a: 26 };
// Paper note: open, reading, folded in half, folded again, tiny in one hand, tucked away.
const NOTE: string[][] = [
  ['.kkkk.', 'kWWWWk', 'kWttWk', 'kWWtAk', '.kkkk.'],
  ['.kkkk.', 'kWWWWk', 'kWttWk', 'kWWtAk', '.kkkk.'],
  ['.kkk.', 'kWWAk', 'kWtAk', 'kWWAk', '.kkk.'],
  ['.kk.', 'kWAk', 'kAAk', '.kk.'],
  ['.kk.', 'kWAk', '.kk.'],
  ['.k.', 'kWk', '.k.'],
];
// Penguin toy turned over in the hands: front, side, back, other side.
const PENGUIN: string[][] = [
  ['.kkkk.', 'kbBBbk', 'kWaaWk', 'kbWWbk', 'kbWWbk', '.akka.'],
  ['.kkk..', 'kbBbk.', 'kbbWak', 'kbWWk.', 'kbWWk.', '.kak..'],
  ['.kkkk.', 'kbBBbk', 'kbbbbk', 'kbbbbk', 'kbbbbk', '.akka.'],
  ['..kkk.', '.kbBbk', 'kaWbbk', '.kWWbk', '.kWWbk', '..kak.'],
];

// ---------------------------------------------------------------------------------------------
// Portraits (32×32 head close-ups, turned a little toward the dialogue text on the right)
// ---------------------------------------------------------------------------------------------

interface Face {
  roll: number;
  pitch: number;
  yaw: number;
  optic: number; // optic radius in eye-plane units
  core: number; // brightest optic index
  lookU: number; // pupil offset (eye-plane units)
  lookV: number;
  lidTop: number; // upper lid edge (v above it is covered); 1 = no lid
  lidTilt: number; // upper lid slope (+ = outer side higher)
  lidArch: number; // curves the lids into a relaxed squint
  lidLow: number; // lower lid edge (v below it is covered); -1 = none
  smile: number; // > 0: lower lid pushes up into a happy crescent
  antBend: number;
  sweat: boolean;
}

const FACES: Record<string, Face> = {
  neutral: { roll: 0, pitch: 0, yaw: 0, optic: 0.28, core: 25, lookU: 0, lookV: 0, lidTop: 1, lidTilt: 0, lidArch: 0, lidLow: -1, smile: 0, antBend: 0, sweat: false },
  nervous: { roll: 0.06, pitch: -0.04, yaw: -0.1, optic: 0.18, core: 25, lookU: -0.12, lookV: 0.02, lidTop: 0.2, lidTilt: 0.32, lidArch: 0, lidLow: -1, smile: 0, antBend: -1.6, sweat: true },
  happy: { roll: -0.12, pitch: -0.06, yaw: 0.04, optic: 0.24, core: 25, lookU: 0, lookV: 0, lidTop: 1, lidTilt: 0, lidArch: 0, lidLow: -1, smile: 1, antBend: 1.2, sweat: false },
  soft: { roll: 0.1, pitch: 0.1, yaw: 0, optic: 0.27, core: 24, lookU: 0.02, lookV: -0.03, lidTop: 0.13, lidTilt: -0.1, lidArch: 1.1, lidLow: -0.2, smile: 0, antBend: 0.5, sweat: false },
};

function renderPortraitR3mi(f: Face): Uint8Array {
  const c = canvas(32, 32, 16, 33);
  const cam = camera(0.42, 0.12);
  const S = (q: V3): V3 => mv(cam, q);
  const prims: Prim[] = [];
  const ell = (cen: V3, r: V3, m: M3, id: number, shade: Shade, clip = 0) => prims.push({ cyl: false, c: S(cen), m: mm(cam, m), r, clip, id, shade });
  const greyShade: Shade = (_p, _n, lam) => ramp(GREY, 0.18 + lam * 0.9);

  // Shoulders and the top of the chest plate.
  ell([0, 0.6, -0.4], [10.4, 5.0, 6.0], ID, ID_BODY, (q, _n, lam) => (q[2] > 0.1 && q[1] < 0.75 ? ramp(CREAM, 0.42 + lam * 0.85) : ramp(GREY, 0.2 + lam * 0.9)));
  for (const s of [1, -1]) ell([s * 10.0, 3.4, 0], [2.4, 2.4, 2.4], ID, ID_BODY, greyShade);
  ell([0, 6.0, 0], [2.3, 2.2, 2.1], ID, ID_BODY, greyShade);

  // Head: an egg, turned a little toward the text.
  const RH = mm(rotY(f.yaw), mm(rotX(f.pitch), rotZ(f.roll)));
  const NECK: V3 = [0, 6.5, 0];
  const hc: V3 = add(NECK, mv(RH, [0, 8.0, 0.3]));
  const eyeAxis = unit(mv(RH, [Math.sin(0.22), -0.14, 1]));
  const eu = unit(mv(RH, [1, 0, 0]));
  const ev = unit(mv(RH, [0, 1, 0]));
  const headShade: Shade = (q, _n, lam) => {
    const d = unit(mv(RH, q));
    const fwd = dot(d, eyeAxis);
    if (fwd > 0.6) {
      const u = dot(d, eu) - dot(eyeAxis, eu) * fwd, v = dot(d, ev) - dot(eyeAxis, ev) * fwd;
      const r = Math.hypot(u, v);
      if (f.smile > 0) {
        // Happy: the optic squeezes into an upward arch.
        const arc = 0.17 - 1.9 * u * u;
        if (Math.abs(u) < 0.45 && v < arc + 0.07 && v > arc - 0.3) {
          const inner = Math.abs(u) < 0.39 && v < arc - 0.01 && v > arc - 0.21;
          if (!inner) return 1;
          return v > arc - 0.08 && u < 0.05 ? f.core : v > arc - 0.13 ? 24 : 23;
        }
      } else if (r < 0.43) {
        const lid = v > f.lidTop + f.lidTilt * u - f.lidArch * u * u || v < f.lidLow + 1.2 * f.lidArch * u * u;
        if (lid) return r > 0.38 ? 1 : 2;
        const ou = u - f.lookU, ovv = v - f.lookV;
        const orr = Math.hypot(ou, ovv);
        if (orr < f.optic) {
          if (Math.hypot(ou + f.optic * 0.42, ovv - f.optic * 0.42) < f.optic * 0.28) return 27;
          return orr < f.optic * 0.45 ? f.core : orr < f.optic * 0.8 ? 24 : 23;
        }
        return r > 0.38 ? 1 : 2;
      }
    }
    return ramp(CREAM, 0.36 + lam * 0.85);
  };
  ell(hc, [8.3, 9.9, 7.9], RH, ID_HEAD, headShade, 1);
  ell(hc, [8.3, 6.8, 7.9], RH, ID_HEAD, headShade, -1);

  // Hose over his right shoulder (screen left), into the collar.
  const hose: V3[] = [[4.8, 4.8, -5.2], [7.9, 6.2, -2.2], [9.4, 5.0, 1.2], [7.6, 2.4, 4.0], [4.4, 1.0, 5.6]];
  drawPrims(c, prims);
  for (let k = 0; k < hose.length - 1; k++) capsule(c, S(hose[k]), S(hose[k + 1]), 0.9, (_t, off) => (off < -0.2 ? 24 : 23), ID_PACK);

  // Antenna with its ball.
  const top = add(NECK, mv(RH, [0, 8.0 + 9.4, 0.3]));
  const tip = add(NECK, mv(RH, [f.antBend, 8.0 + 13.6, 0.3]));
  capsule(c, S(top), S(tip), 0.55, () => 7, ID_ANT);
  drawPrims(c, [{ cyl: false, c: S(tip), m: cam, r: [1.8, 1.8, 1.8], clip: 0, id: ID_ANT, shade: (_q, _n, lam) => ramp(GREEN, 0.35 + lam * 0.9) }]);

  // Coolant drop for the nervous face (on the lit side of the head).
  if (f.sweat) {
    const at = S(add(hc, mv(RH, [5.6, 4.6, 5.4])));
    stamp(c, pixX(c, at[0]), pixY(c, at[1]), 99, ['.k.', 'kCk', 'CGk', 'kGk', '.k.'], { k: 1, C: 27, G: 25 }, ID_PROP);
  }
  outline(c, INK);
  return c.px;
}

// ---------------------------------------------------------------------------------------------
// Animations
// ---------------------------------------------------------------------------------------------

const FACING: Record<string, number> = { se: Math.PI / 4, sw: -Math.PI / 4, ne: (3 * Math.PI) / 4, nw: (-3 * Math.PI) / 4 };

function idle(f: number): Pose {
  const p = basePose();
  const seq: [number, Pose['eye']][] = [[0, 'open'], [0, 'open'], [-1, 'open'], [-1, 'open'], [1, 'open'], [1, 'open'], [0, 'shut'], [0, 'open']];
  p.eyeX = seq[f][0];
  p.eye = seq[f][1];
  p.antX = [0, 0.4, 0, -0.4, 0, 0.4, 0, 0][f];
  p.bob = f === 3 || f === 4 ? -0.4 : 0;
  // Fidgeting fingers.
  p.handR = add(p.handR, [0, f % 4 === 1 ? 0.6 : 0, f % 4 === 1 ? 0.5 : 0]);
  p.handL = add(p.handL, [0, f % 4 === 3 ? 0.6 : 0, f % 4 === 3 ? 0.5 : 0]);
  return p;
}

function walk(f: number): Pose {
  const p = basePose();
  const ph = Math.PI / 2 + (f / 6) * Math.PI * 2;
  const A = 2.0;
  p.footR = [1.35, Math.max(0, Math.cos(ph)) * 1.6, A * Math.sin(ph)];
  p.footL = [-1.35, Math.max(0, -Math.cos(ph)) * 1.6, -A * Math.sin(ph)];
  p.bob = 0.6 - 1.4 * Math.abs(Math.sin(ph));
  p.handR = [3.7, 10.9, -1.6 * Math.sin(ph) + 0.3];
  p.handL = [-3.7, 10.9, 1.6 * Math.sin(ph) + 0.3];
  p.antY = -0.9 * Math.cos(2 * ph);
  p.antX = 0.4 * Math.sin(ph);
  p.lean = 0.06;
  return p;
}

function talk(f: number): Pose {
  const p = basePose();
  const g: [V3, V3][] = [
    [[2.6, 15.6, 3.2], [-3.8, 10.8, 0.6]],
    [[4.6, 16.0, 2.0], [-4.6, 16.0, 2.0]],
    [[3.8, 10.8, 0.6], [-2.6, 15.6, 3.2]],
    [[1.6, 15.0, 3.0], [-1.6, 14.4, 3.0]],
  ];
  p.handR = g[f][0];
  p.handL = g[f][1];
  p.headPitch = [0.08, -0.05, 0.08, 0][f];
  p.headRoll = [0.06, 0, -0.06, 0][f];
  p.bob = f === 1 ? 0.4 : 0;
  p.antX = [0.5, 0, -0.5, 0][f];
  p.eye = f === 1 ? 'wide' : 'open';
  return p;
}

function wave(f: number, fc: string): Pose {
  const p = basePose();
  // Waves with the camera-side hand (his right in se, his left in sw) so the gesture never hides behind the head.
  const h = [[5.4, 23.6, 1.4], [4.4, 25.0, 1.8], [3.2, 24.4, 2.2], [4.4, 25.0, 1.8]][f] as V3;
  if (fc === 'se') p.handR = h;
  else p.handL = [-h[0], h[1], h[2]];
  p.headRoll = fc === 'se' ? -0.1 : 0.1;
  p.eye = f === 0 || f === 2 ? 'happy' : 'open';
  p.antX = [0.6, 0, -0.6, 0][f];
  p.bob = f % 2 ? 0.4 : 0;
  return p;
}

function note(f: number): Pose {
  const p = basePose();
  const hold: [V3, V3][] = [
    [[2.4, 16.6, 3.4], [-2.4, 16.6, 3.4]],
    [[2.4, 16.6, 3.4], [-2.4, 16.6, 3.4]],
    [[1.9, 16.8, 3.5], [-1.9, 16.8, 3.5]],
    [[1.4, 16.8, 3.6], [-1.4, 16.6, 3.4]],
    [[1.0, 15.6, 3.2], [-2.8, 12.4, 1.6]],
    [[2.6, 11.6, 1.8], [-3.9, 10.6, 0.4]],
  ];
  p.handR = hold[f][0];
  p.handL = hold[f][1];
  p.headPitch = f < 4 ? 0.22 : 0.05;
  p.eyeY = f < 4 ? 1 : 0;
  p.eyeX = f === 1 ? 1 : 0;
  p.prop = { kind: 'note', stage: f };
  return p;
}

function press(f: number): Pose {
  const p = basePose();
  const hr: V3[] = [[3.4, 15.4, 3.4], [1.8, 17.6, 6.6], [1.6, 17.4, 7.2], [3.0, 14.4, 2.6], [4.3, 10.8, 0.4]];
  p.handR = hr[f];
  p.lean = [0.02, 0.06, 0.12, 0, 0][f];
  p.bob = [0, 0, -0.5, 1.2, 0][f];
  p.antY = [0, 0, 0.4, -1.0, 0.8][f];
  p.antX = [0, 0, 0.3, 0, -0.4][f];
  p.eye = f === 3 || f === 4 ? 'happy' : 'open';
  if (f === 3) { p.footR = add(p.footR, [0, 0.9, 0]); p.footL = add(p.footL, [0, 0.9, 0]); }
  return p;
}

function hold(f: number): Pose {
  const p = basePose();
  p.handR = [2.4, 16.4 + (f === 1 ? 0.5 : 0), 3.4];
  p.handL = [-2.4, 16.4 + (f === 3 ? 0.5 : 0), 3.4];
  p.headPitch = 0.2;
  p.eyeY = 1;
  p.headRoll = [0.05, 0, -0.05, 0][f];
  p.prop = { kind: 'penguin', turn: f };
  return p;
}

/** Kapitel 4: caught in the middle of a step, one foot in a bucket. He has been told to stand still. */
function starr(f: number): Pose {
  const p = basePose();
  p.handR = [10.6, 24.6 + (f ? 0.4 : 0), 1.2];
  p.handL = [-10.4, 22.4 - (f ? 0.4 : 0), 0.6];
  p.footR = [1.6, 0.4, 0.8];
  p.footL = [-7.2, 8.8, 1.2];
  p.sway = -0.1;
  p.headRoll = 0.12;
  p.eye = 'wide';
  p.antX = f ? 1.2 : 1.6;
  p.antY = -0.4;
  p.bob = 0.4;
  return p;
}

/** Kapitel 4: holds a torch in front of him with both hands (whoever draws the scene adds the torch). */
function lampe(f: number): Pose {
  const p = basePose();
  p.handR = [4.6, 20.4, 8.4];
  p.handL = [-1.0, 19.4, 8.0];
  p.eye = f === 1 ? 'half' : 'wide';
  p.headRoll = -0.06;
  p.antX = 0.8;
  p.antY = 0.6;
  p.bob = 0.4;
  return p;
}

// ---------------------------------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------------------------------

let cache: ActorFrames | null = null;

export function buildR3mi(): ActorFrames {
  if (cache) return cache;
  const frames: Uint8Array[] = [];
  const seen = new Map<string, number>();
  const anims: Record<string, ActorAnim> = {};
  const addFrame = (px: Uint8Array): number => {
    const key = String.fromCharCode(...px);
    const hit = seen.get(key);
    if (hit !== undefined) return hit;
    frames.push(px);
    seen.set(key, frames.length - 1);
    return frames.length - 1;
  };
  const def = (name: string, n: number, fps: number, loop: boolean, facings: string[], pose: (f: number, fc: string) => Pose) => {
    for (const fc of facings) {
      const list: number[] = [];
      for (let f = 0; f < n; f++) list.push(addFrame(renderR3mi(pose(f, fc), FACING[fc])));
      anims[`${name}_${fc}`] = { frames: list, fps, loop };
    }
  };
  const ALL = ['se', 'sw', 'ne', 'nw'], FRONT = ['se', 'sw'];
  def('idle', 8, 6, true, ALL, idle);
  def('walk', 6, 10, true, ALL, walk);
  def('talk', 4, 6, true, ALL, talk);
  def('wave', 4, 8, true, FRONT, wave);
  def('note', 6, 6, false, FRONT, note);
  def('press', 5, 8, false, ALL, press);
  def('hold', 4, 4, true, FRONT, hold);
  [UPPER, FORE] = [5.2, 5.0];
  def('starr', 2, 2, true, ALL, starr);
  def('lampe', 4, 2, true, ALL, lampe);
  [UPPER, FORE] = [4.2, 4.0];
  const portraits: Record<string, Uint8Array> = {};
  for (const m of Object.keys(FACES)) portraits[m] = renderPortraitR3mi(FACES[m]);
  cache = { w: W, h: H, ax: AX, ay: AY, frames, anims, portraits };
  return cache;
}
