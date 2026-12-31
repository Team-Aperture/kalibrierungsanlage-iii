/**
 * V-TGM ("sie") – the short, squat, deadpan host unit with the big red optic.
 *
 * Built from a tiny 3D model like R-3MI: a ray-cast cream/grey sphere carries the dark
 * visor ring and the red optic (shaded on the sphere surface, so it foreshortens correctly
 * in every facing), a red-fluid test tube sits on her LEFT-REAR with a red-banded hose
 * arching over the top, and short black segmented arms and chunky legs are z-buffered
 * strokes. All four facings come from the same model; nothing is mirrored.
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

/**
 * Character space: x = the character's right, y = up, z = forward. Screen space: x = right, y = up,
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
function contours(c: Canvas, minStep: number, ink: (col: number) => number, tone: (col: number) => number, always?: Set<number>): void {
  const src = c.px.slice();
  for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) {
    const k = j * c.w + i;
    if (src[k] === T) continue;
    for (const [di, dj] of NB4) {
      const x = i + di, y = j + dj;
      if (x < 0 || y < 0 || x >= c.w || y >= c.h) continue;
      const q = y * c.w + x;
      if (src[q] === T || c.id[q] === c.id[k] || (tone(src[q]) !== tone(src[k]) && !always?.has(c.id[q]))) continue;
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
// V-TGM model
// ---------------------------------------------------------------------------------------------

const W = 20, H = 24, AX = 10, AY = 23;
const ELEV = 0.42;

const SPHERE = [7, 8, 9, 10, 27, 27];
const HATCH = [6, 7, 8, 9, 10];
const BLACK = [1, 2, 3, 4, 5];
const RED = [17, 18, 19, 20];
const GREY = [3, 4, 5, 6, 7];
const INK = 1;
const VISOR = 2;

const ID_BODY = 1, ID_TUBE = 2, ID_ARM_R = 3, ID_ARM_L = 4, ID_LEG_R = 5, ID_LEG_L = 6, ID_HOSE = 7;
const toneOf = (v: number): number => (v <= 5 ? 0 : v <= 10 || v === 27 ? 1 : v >= 17 && v <= 20 ? 2 : 3);

const R = 6.5; // sphere radius
const CY = 9.5; // sphere centre height at rest
/** Her left-rear, a bit more left than rear (120° from forward toward her left). */
const TUBE_DIR: V3 = [-Math.sin((120 * Math.PI) / 180), 0, Math.cos((120 * Math.PI) / 180)];

interface Face {
  yaw: number; // turns the visor on the sphere
  lookU: number; // optic offset inside the visor ring
  lookV: number;
  lidTop: number; // upper lid edge in eye-plane units (1 = open)
  lidLow: number; // lower lid edge (-1 = none)
  lidTilt: number;
  arch: number; // curves both lids toward the centre line at the sides (almond squint)
  shut: boolean;
  pulse: number; // -1 dim, 0, 1 bright
  optic: number; // optic radius
  ring: number; // visor ring outer radius
}

interface Pose {
  bob: number;
  squash: number;
  pitch: number;
  roll: number;
  face: Face;
  footR: V3;
  footL: V3;
  handR: V3; // relative to the sphere centre (body space)
  handL: V3;
  hoseFlex: number;
}

function openFace(): Face {
  return { yaw: 0, lookU: 0, lookV: 0, lidTop: 1, lidLow: -1, lidTilt: 0, arch: 0, shut: false, pulse: 0, optic: 0.37, ring: 0.6 };
}

function basePose(): Pose {
  return {
    bob: 0, squash: 1, pitch: 0, roll: 0, face: openFace(),
    footR: [2.3, 0, 0.3], footL: [-2.3, 0, 0.3],
    handR: [R + 1.5, -3.6, 0.8], handL: [-R - 1.5, -3.6, 0.8],
    hoseFlex: 0,
  };
}

/** Optic + visor ring shading in eye-plane coordinates (u right, v up, radians on the sphere). */
function eyeColor(f: Face, u: number, v: number, detail = false): number {
  const r = Math.hypot(u, v);
  if (detail && r >= f.ring && r < f.ring + 0.06) return 9;
  if (r >= f.ring) return -1;
  const ringEdge = f.ring - 0.09;
  if (r > ringEdge) return INK;
  const ou = u - f.lookU, ov = v - f.lookV;
  const orr = Math.hypot(ou, ov);
  if (orr >= f.optic) return VISOR;
  // Wide enough to stay one unbroken line on the tilted sphere: a broken lid looked like two eyes.
  if (f.shut) return Math.abs(ov + 0.02) < 0.11 && Math.abs(ou) < f.optic * 0.85 ? 17 : VISOR;
  if (v > f.lidTop + f.lidTilt * u - f.arch * u * u || v < f.lidLow + f.arch * u * u) return VISOR;
  if (Math.hypot(ou + f.optic * 0.42, ov - f.optic * 0.42) < f.optic * 0.24) return f.pulse < 0 ? 19 : 20;
  const k = orr / f.optic;
  if (detail) return k < 0.3 ? 19 : k < 0.42 ? 18 : k < 0.52 ? 17 : k < 0.84 ? 18 : 17;
  if (f.pulse > 0) return k < 0.55 ? 20 : k < 0.8 ? 19 : 18;
  if (f.pulse < 0) return k < 0.4 ? 18 : 17;
  return k < 0.35 ? 19 : k < 0.75 ? 18 : 17;
}

/** Builds the sphere shader for a face orientation (RB = body rotation in character space). */
function sphereShade(f: Face, RB: M3, seam: boolean, bias: number, detail = false): Shade {
  const axis = unit(mv(RB, mv(rotY(f.yaw + bias), [0, 0.08, 1])));
  const eu = unit(mv(RB, mv(rotY(f.yaw + bias), [1, 0, 0])));
  const ev = unit(mv(RB, [0, 1, 0]));
  const axisFlat = unit(mv(RB, [0, 0.12, 1]));
  return (q, _n, lam) => {
    const d = unit(mv(RB, q));
    const fwd = dot(d, axis);
    if (fwd > 0.45) {
      const u = dot(d, eu), v = dot(d, ev) - dot(axis, ev) * fwd;
      const e = eyeColor(f, u, v, detail);
      if (e >= 0) return e;
    }
    const base = 0.3 + lam * 0.85;
    // Service hatch on the back (so the back views read as backs).
    const back = -dot(d, axisFlat);
    if (back > 0.88) {
      const k = Math.max(0, Math.min(4, Math.floor(base * 5)));
      return HATCH[back > 0.955 ? Math.max(0, k - 1) : Math.max(0, k - 3)];
    }
    if (seam && Math.abs(q[1] + 0.04) < 0.065) return ramp(SPHERE, base - 0.2);
    return ramp(SPHERE, base);
  };
}

const FOOT_KEY: Record<string, number> = { a: 6, b: 4, c: 3, d: 2 };
const FOOT: Record<string, string[]> = {
  se: ['abb.', 'bbbc'],
  sw: ['.abb', 'cbbb'],
  ne: ['.abb', 'bbc.'],
  nw: ['abb.', '.bbc'],
};
function facingKey(yaw: number): string {
  return Math.cos(yaw) > 0 ? (Math.sin(yaw) > 0 ? 'se' : 'sw') : Math.sin(yaw) > 0 ? 'ne' : 'nw';
}

/** A pixel-perfect polyline through dense samples; `col(k)` colours the k-th pixel (for bands). */
function curve(c: Canvas, pts: V3[], col: (k: number) => number, id: number): void {
  const px: [number, number, number][] = [];
  for (let s = 0; s < pts.length - 1; s++) for (let k = 0; k < 8; k++) {
    const p = mix(pts[s], pts[s + 1], k / 8);
    const i = pixX(c, p[0]), j = pixY(c, p[1]);
    const last = px[px.length - 1];
    if (!last || last[0] !== i || last[1] !== j) px.push([i, j, p[2]]);
  }
  const e = pts[pts.length - 1];
  px.push([pixX(c, e[0]), pixY(c, e[1]), e[2]]);
  // Drop L-corners so the line stays 1 px thin.
  const out: [number, number, number][] = [];
  for (let k = 0; k < px.length; k++) {
    const a = out[out.length - 1], b = px[k + 1];
    if (a && b && Math.abs(a[0] - b[0]) === 1 && Math.abs(a[1] - b[1]) === 1) continue;
    if (a && a[0] === px[k][0] && a[1] === px[k][1]) continue;
    out.push(px[k]);
  }
  out.forEach(([i, j, z], k) => put(c, i, j, z, col(k), id));
}

/** Catmull-Rom through control points (dense). */
function spline(cp: V3[], n: number): V3[] {
  const out: V3[] = [];
  for (let s = 0; s < cp.length - 1; s++) {
    const p0 = cp[Math.max(0, s - 1)], p1 = cp[s], p2 = cp[s + 1], p3 = cp[Math.min(cp.length - 1, s + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (a: number, b: number, cc: number, d: number) => 0.5 * (2 * b + (-a + cc) * t + (2 * a - 5 * b + 4 * cc - d) * t2 + (-a + 3 * b - 3 * cc + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1]), f(p0[2], p1[2], p2[2], p3[2])]);
    }
  }
  out.push(cp[cp.length - 1]);
  return out;
}

function renderVtgm(p: Pose, yaw: number): Uint8Array {
  const c = canvas(W, H, AX + 0.5, AY - 1 + 0.5);
  const cam = camera(yaw, ELEV);
  const S = (q: V3): V3 => mv(cam, q);
  const prims: Prim[] = [];
  const ell = (cen: V3, r: V3, m: M3, id: number, shade: Shade, clip = 0) => prims.push({ cyl: false, c: S(cen), m: mm(cam, m), r, clip, id, shade });
  const cyl = (cen: V3, r: V3, m: M3, id: number, shade: Shade) => prims.push({ cyl: true, c: S(cen), m: mm(cam, m), r, clip: 0, id, shade });

  const sy = R * p.squash, sxz = R * (1 + (1 - p.squash) * 0.6);
  const C: V3 = [0, CY + p.bob - (R - sy), 0];
  const RB = mm(rotX(p.pitch), rotZ(p.roll));
  const B = (q: V3): V3 => add(C, mv(RB, q));

  // The sphere. The visor sits a little toward the camera from dead-ahead so the ring stays whole in 3/4 view.
  const bias = Math.cos(yaw) > 0 ? 0.36 * Math.sign(Math.sin(yaw)) : 0;
  ell(C, [sxz, sy, sxz], RB, ID_BODY, sphereShade(p.face, RB, true, bias));

  // Test tube on her left-rear, leaning outward a little.
  const tilt = 0.38;
  const tubeAxis = unit(add([0, Math.cos(tilt), 0], mul(TUBE_DIR, Math.sin(tilt))));
  const tubeC = B(add(mul(TUBE_DIR, R * 0.62), [0, R * 0.8, 0]));
  const tz = unit([TUBE_DIR[2], 0, -TUBE_DIR[0]]);
  const tx = unit([tubeAxis[1] * tz[2] - tubeAxis[2] * tz[1], tubeAxis[2] * tz[0] - tubeAxis[0] * tz[2], tubeAxis[0] * tz[1] - tubeAxis[1] * tz[0]]);
  const TM = mm(RB, [...tx, ...tubeAxis, ...tz]);
  cyl(tubeC, [1.3, 3.4, 1.3], TM, ID_TUBE, (q, _n, lam) => {
    if (q[1] > 0.78) return ramp(GREY, 0.25 + lam * 0.9);
    return ramp(RED, 0.2 + lam * 0.95);
  });

  // Hands (claws).
  for (const [h, id] of [[p.handR, ID_ARM_R], [p.handL, ID_ARM_L]] as [V3, number][]) ell(B(h), [0.85, 0.85, 0.85], RB, id, (_q, _n, lam) => ramp([3, 4, 5, 6, 7], 0.2 + lam * 0.9));

  drawPrims(c, prims);

  // Chunky legs.
  const fk = facingKey(yaw);
  for (const [foot, side, id] of [[p.footR, 1, ID_LEG_R], [p.footL, -1, ID_LEG_L]] as [V3, number, number][]) {
    const hip = B([side * 2.3, -R * 0.62, 0.2]);
    const sf = S(foot);
    const other = foot === p.footR ? p.footL : p.footR;
    // Grounded feet sit on the baseline (a lone support foot always touches it); a lift is added on top so it always shows.
    let fj = Math.max(AY - 2, Math.min(pixY(c, S([foot[0], 0, foot[2]])[1]), AY - 1));
    if (foot[1] < 0.3 && other[1] >= 0.3) fj = AY - 1;
    fj -= Math.round(foot[1] * Math.cos(ELEV));
    const ankle: V3 = [sf[0], c.oy - (fj - 1) - 0.5, S(add(foot, [0, 1.0, 0]))[2]];
    capsule(c, S(hip), ankle, 1.25, (_t, off) => (off < -0.4 ? 5 : off < 0.5 ? 4 : 3), id);
    stamp(c, pixX(c, sf[0]), fj, sf[2] + 1.6, FOOT[fk], FOOT_KEY, id, 2, 1);
  }

  // Segmented arms with red ribbing.
  for (const [h, side, id] of [[p.handR, 1, ID_ARM_R], [p.handL, -1, ID_ARM_L]] as [V3, number, number][]) {
    const sh = B([side * R * 0.97, -0.8, 0.4]);
    const [el, hd] = ik(sh, B(h), 2.6, 2.5, mv(RB, [side, 0.2, -0.6]));
    const rib = (L: number) => (t: number, off: number) => (Math.floor(t * L * 1.1 + 0.4) % 3 === 2 ? (off < 0 ? 18 : 17) : off < 0 ? 5 : 3);
    capsule(c, S(sh), S(el), 0.8, rib(2.6), id);
    capsule(c, S(el), S(hd), 0.8, rib(2.5), id);
  }

  // Red-banded hose: from the tube's cap, arching over the top, into her right-front shoulder.
  const capTop = add(tubeC, mv(RB, mul(tubeAxis, 3.5)));
  // It lies low over the crown (a soft cable, never a handle) and plugs in on her right side.
  const end = B(mul(unit([0.86, 0.36, 0.36]), R * 0.98));
  const cp: V3[] = [capTop, B([-2.2, R + 1.0 + p.hoseFlex, -2.2]), B([1.4, R + 0.8 + p.hoseFlex * 0.6, -0.6]), B([R * 0.8, R * 0.66, 0.9]), end];
  curve(c, spline(cp, 6).map(S), (k) => (k % 3 === 2 ? 18 : 4), ID_HOSE);

  contours(c, 1.2, () => INK, toneOf, ARMS);
  outline(c, INK);
  return c.px;
}

const ARMS = new Set([ID_ARM_R, ID_ARM_L]);

// ---------------------------------------------------------------------------------------------
// Animations
// ---------------------------------------------------------------------------------------------

const FACING: Record<string, number> = { se: Math.PI / 4, sw: -Math.PI / 4, ne: (3 * Math.PI) / 4, nw: (-3 * Math.PI) / 4 };

function idle(f: number): Pose {
  const p = basePose();
  // Slow blink: open, open, open, half, shut, half (3 fps).
  if (f === 3 || f === 5) p.face.lidTop = 0.02;
  if (f === 4) p.face.shut = true;
  return p;
}

function walk(f: number): Pose {
  const p = basePose();
  // Two-footed hop: squash, launch, air, peak, fall, land.
  const bob = [-0.9, 0.5, 1.6, 2.0, 1.2, 0.1][f];
  const lift = [0, 0, 1.1, 1.4, 0.6, 0][f];
  p.bob = bob;
  p.squash = [0.92, 1.04, 1.02, 1.0, 1.0, 0.98][f];
  p.pitch = [0.02, 0.1, 0.06, 0, -0.04, -0.06][f];
  p.footR = [2.3, lift, 0.3];
  p.footL = [-2.3, lift, 0.3];
  const arm = [-0.6, -0.2, 1.0, 1.3, 0.6, -0.3][f];
  p.handR = [R + 1.5 + arm * 0.3, -3.6 + arm, 0.8];
  p.handL = [-R - 1.5 - arm * 0.3, -3.6 + arm, 0.8];
  p.hoseFlex = [-0.6, 0.2, 0.5, 0.2, -0.2, -0.5][f];
  return p;
}

function talk(f: number): Pose {
  const p = basePose();
  p.face.pulse = [0, 1, 0, -1][f];
  if (f === 1) p.handR = [R + 1.2, -2.2, 1.6];
  if (f === 3) p.handL = [-R - 1.2, -2.2, 1.6];
  return p;
}

function fold(f: number): Pose {
  const p = basePose();
  // Her right arm reaches up and forward, then folds something shut.
  p.handR = ([[R + 0.4, 0.6, 3.4], [R * 0.55, R + 0.6, R * 0.45], [R * 0.4, 2.4, R + 1.3], [R * 0.55, -1.2, R + 0.9]] as V3[])[f];
  p.pitch = [0.02, -0.05, 0.12, 0.06][f];
  p.bob = [0, 0.3, -0.3, 0][f];
  if (f === 2) p.face.lidTop = 0.12;
  return p;
}

function look(f: number): Pose {
  const p = basePose();
  const u = [-0.17, -0.17, 0.17, 0][f];
  p.face.lookU = u;
  p.face.yaw = u * 0.6;
  return p;
}

function nod(f: number): Pose {
  const p = basePose();
  p.pitch = [0.22, 0.38, 0.1][f];
  p.bob = [-0.2, -0.5, 0][f];
  p.hoseFlex = [-0.2, -0.4, 0][f];
  return p;
}

// ---------------------------------------------------------------------------------------------
// Portraits (32×32 close-ups, turned a little toward the dialogue text on the right)
// ---------------------------------------------------------------------------------------------

function face(o: Partial<Face>): Face {
  return { ...openFace(), optic: 0.33, ring: 0.54, ...o };
}

const MOODS: Record<string, { face: Face; roll: number; pitch: number }> = {
  neutral: { face: face({}), roll: 0, pitch: 0 },
  // Deadpan: a flat, half-lowered lid. The look.
  deadpan: { face: face({ lidTop: 0.07 }), roll: 0, pitch: 0 },
  // Soft: relaxed, a little smaller and lower, the sphere tipped.
  soft: { face: face({ optic: 0.31, lidTop: 0.15, lidLow: -0.2, arch: 1.4, lookV: -0.02 }), roll: 0.1, pitch: 0.06 },
  // Amused: deadpan, except the lower lid rises by a hair.
  amused: { face: face({ lidTop: 0.07, lidLow: -0.24, lookU: 0.02 }), roll: -0.04, pitch: 0 },
};

function renderPortraitVtgm(m: { face: Face; roll: number; pitch: number }): Uint8Array {
  const c = canvas(32, 32, 16, 18.5);
  const cam = camera(0.42, 0.14);
  const S = (q: V3): V3 => mv(cam, q);
  const RP = 11.0;
  const k = RP / R;
  const RB = mm(rotX(m.pitch), rotZ(m.roll));
  const B = (q: V3): V3 => mv(RB, q);
  const prims: Prim[] = [];

  // Legs peeking out below.
  for (const side of [1, -1]) prims.push({ cyl: true, c: S([side * 4.4, -11.4, 0.6]), m: cam, r: [2.0, 3.2, 2.0], clip: 0, id: side > 0 ? ID_LEG_R : ID_LEG_L, shade: (_q, _n, lam) => ramp(BLACK, 0.25 + lam * 0.9) });
  prims.push({ cyl: false, c: [0, 0, 0], m: mm(cam, RB), r: [RP, RP, RP], clip: 0, id: ID_BODY, shade: sphereShade(m.face, RB, true, 0.3, true) });

  // Test tube behind her left shoulder.
  const tilt = 0.38;
  const tubeAxis = unit(add([0, Math.cos(tilt), 0], mul(TUBE_DIR, Math.sin(tilt))));
  const tubeC = B(add(mul(TUBE_DIR, RP * 0.62), [0, RP * 0.8, 0]));
  const tz = unit([TUBE_DIR[2], 0, -TUBE_DIR[0]]);
  const tx = unit([tubeAxis[1] * tz[2] - tubeAxis[2] * tz[1], tubeAxis[2] * tz[0] - tubeAxis[0] * tz[2], tubeAxis[0] * tz[1] - tubeAxis[1] * tz[0]]);
  prims.push({ cyl: true, c: S(tubeC), m: mm(cam, mm(RB, [...tx, ...tubeAxis, ...tz])), r: [1.3 * k, 3.4 * k, 1.3 * k], clip: 0, id: ID_TUBE, shade: (q, _n, lam) => {
    if (q[1] > 0.78) return ramp(GREY, 0.25 + lam * 0.9);
    if (Math.abs(q[1] - 0.2) < 0.08) return 17;
    return ramp(RED, 0.2 + lam * 0.95);
  } });
  drawPrims(c, prims);

  // Red-banded hose, low over the crown, into her right side.
  const capTop = add(tubeC, mv(RB, mul(tubeAxis, 3.5 * k)));
  const cp: V3[] = [capTop, B([-2.2 * k, RP + 1.0 * k, -2.2 * k]), B([1.4 * k, RP + 0.8 * k, -0.6 * k]), B([RP * 0.8, RP * 0.66, 0.9 * k]), B(mul(unit([0.86, 0.36, 0.36]), RP * 0.98))];
  const pts = spline(cp, 10).map(S);
  let run = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const band = Math.floor(run / 1.7) % 3 === 2;
    capsule(c, a, b, 0.85, (_t, off) => (band ? (off < 0 ? 18 : 17) : off < 0 ? 5 : 4), ID_HOSE);
    run += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  contours(c, 1.2, () => INK, toneOf);
  outline(c, INK);
  return c.px;
}


// ---------------------------------------------------------------------------------------------
// Assembly
// ---------------------------------------------------------------------------------------------

let cache: ActorFrames | null = null;

export function buildVtgm(): ActorFrames {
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
      for (let f = 0; f < n; f++) list.push(addFrame(renderVtgm(pose(f, fc), FACING[fc])));
      anims[`${name}_${fc}`] = { frames: list, fps, loop };
    }
  };
  const ALL = ['se', 'sw', 'ne', 'nw'], FRONT = ['se', 'sw'];
  def('idle', 6, 3, true, ALL, idle);
  def('walk', 6, 10, true, ALL, walk);
  def('talk', 4, 6, true, ALL, talk);
  def('fold', 4, 6, false, FRONT, fold);
  def('look', 4, 4, false, FRONT, look);
  def('nod', 3, 6, false, FRONT, nod);
  const portraits: Record<string, Uint8Array> = {};
  for (const m of Object.keys(MOODS)) portraits[m] = renderPortraitVtgm(MOODS[m]);
  cache = { w: W, h: H, ax: AX, ay: AY, frames, anims, portraits };
  return cache;
}
