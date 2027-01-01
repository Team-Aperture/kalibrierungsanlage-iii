/**
 * Room kit for chapter 1: the shared building blocks the eight workshop rooms are
 * made of. A room is a shell (floor, back wall, left wall, openings with their
 * reveals) plus props; everything is still rasterised into G-buffer surfaces and lit
 * per lighting state, exactly like the hand-built chapter-0 rooms. The kit only
 * removes the repetition, it does not flatten the look: shaders take seeds, wear and
 * room-specific callbacks so every room keeps its own surfaces.
 */

import type Phaser from 'phaser';
import { fbm, hash2, valueNoise } from '../core/rng';
import { bakeClock, bakeSurfaceInBands } from './bake';
import type { Hue, Light, LightingState, Occluder } from './light';
import { M } from './materials';
import { bevel, darkPaint, grime, hazard, rivets, rustStreaks, seam, stencil, steel } from './shaders';
import { FACE, Surface, TAG, type Frag, type Shader } from './surface';

export type Box3 = [number, number, number, number, number, number];

export const surfaceFor = (boxes: Box3[], pad = 2): Surface => Surface.forBoxes(boxes, pad);

// ---------------------------------------------------------------------------
// Lighting helpers
// ---------------------------------------------------------------------------

export function lamp(x: number, y: number, z: number, radius: number, intensity: number, hue: Hue = 'neutral', extra: Partial<Light> = {}): Light {
  return { x, y, z, radius, intensity, hue, wrap: 0.35, ...extra };
}

/** Spotlight pointing along (dx, dy, dz) (normalised here). */
export function spot(x: number, y: number, z: number, dir: [number, number, number], radius: number, intensity: number, hue: Hue, inner = 0.85, outer = 0.6): Light {
  const l = Math.hypot(...dir) || 1;
  return { x, y, z, radius, intensity, hue, wrap: 0.2, spot: { dx: dir[0] / l, dy: dir[1] / l, dz: dir[2] / l, inner, outer } };
}

export function lighting(id: string, ambient: number, lights: Light[], extra: Partial<LightingState> = {}): LightingState {
  return { id, ambient, lights, occluders: [] as Occluder[], tintGain: 0.7, ...extra };
}

// ---------------------------------------------------------------------------
// Material shaders
// ---------------------------------------------------------------------------

/** Worn concrete with expansion joints, oil stains and scuffing paths. */
export function concrete(f: Frag, seed = 1, joint = 48): void {
  f.mat = M.STEEL_DARK;
  const n = fbm(f.x * 0.05, f.y * 0.05, seed, 3);
  f.alb = 0.5 + (n - 0.5) * 0.18 + (hash2(Math.floor(f.x), Math.floor(f.y), seed) - 0.5) * 0.05;
  if (seam(f.x, joint, 0.8) || seam(f.y, joint, 0.8)) f.alb -= 0.16;
  const stain = valueNoise(f.x * 0.03 + 7, f.y * 0.03, seed + 3);
  if (stain > 0.74) f.alb -= (stain - 0.74) * 0.9;
}

/** Riveted steel floor plates with a checker tread. */
export function plates(f: Frag, size = 32, seed = 2, base = 0.5): void {
  steel(f, base, seed);
  const px = ((f.x % size) + size) % size;
  const py = ((f.y % size) + size) % size;
  if (px < 1 || py < 1) {
    f.alb = 0.24;
    return;
  }
  if (px > size - 1 || py > size - 1) f.alb += 0.12;
  const d = ((Math.floor(f.x / 3) + Math.floor(f.y / 3)) % 2) * 0.04;
  f.alb += d + (hash2(Math.floor(f.x / size), Math.floor(f.y / size), seed) - 0.5) * 0.07;
  if ((px > 2.5 && px < 3.5 && (py < 3.5 && py > 2.5)) || (px > size - 3.5 && px < size - 2.5 && py > size - 3.5 && py < size - 2.5)) f.alb += 0.25;
}

/** Old test-chamber cladding: big pale panels (cold ramp), dark seams, soft grime. */
export function cladding(f: Frag, panelW = 32, panelH = 32, seed = 3, base = 0.62): void {
  f.mat = M.COLD;
  const pu = ((f.u % panelW) + panelW) % panelW;
  const pv = ((f.v % panelH) + panelH) % panelH;
  f.alb = base + (fbm(f.u * 0.04, f.v * 0.04, seed, 2) - 0.5) * 0.1 + (hash2(Math.floor(f.u / panelW), Math.floor(f.v / panelH), seed) - 0.5) * 0.06;
  if (pu < 1 || pv < 1) f.alb = 0.18;
  else if (pu < 2 || pv < 2) f.alb -= 0.1;
  else if (pu > panelW - 1 || pv > panelH - 1) f.alb += 0.08;
  grime(f, 18, seed + 9);
}

/** Dark steel wall panels with a dado rail and rust where water ran. */
export function panels(f: Frag, opts: { w?: number; seed?: number; base?: number; dado?: number; rust?: number; top?: number } = {}): void {
  const w = opts.w ?? 32;
  const seed = opts.seed ?? 4;
  steel(f, opts.base ?? 0.48, seed);
  const pu = ((f.u % w) + w) % w;
  if (pu < 1) f.alb = 0.2;
  else if (pu < 2) f.alb += 0.1;
  rivets(f, Math.round(f.u / w) * w + 2.5, 6, 2);
  const dado = opts.dado ?? 30;
  if (Math.abs(f.v - dado) < 1.5) f.alb = f.v > dado ? 0.66 : 0.26;
  if (f.v < dado) {
    darkPaint(f, 0.36, seed + 1);
    if (seam(f.u, w, 1)) f.alb -= 0.12;
  }
  rustStreaks(f, opts.top ?? 200, opts.rust ?? 0.12, seed + 2);
  grime(f, 12, seed + 3);
}

/** A painted floor line (hazard edge or white guidance stripe) – returns true if painted. */
export function floorLine(f: Frag, kind: 'hazard' | 'white' | 'amber', inside: boolean): boolean {
  if (!inside) return false;
  const worn = fbm(f.x * 0.25, f.y * 0.25, 77, 2) > 0.72;
  if (worn) return false;
  if (kind === 'hazard') hazard(f, 6, 78);
  else if (kind === 'white') {
    f.mat = M.PAPER;
    f.alb = 0.82;
  } else {
    f.mat = M.HAZARD;
    f.alb = 0.86;
  }
  return true;
}

/** Wooden plank face (crates, benches). */
export function planks(f: Frag, seed = 5, plank = 6, base = 0.55): void {
  f.mat = M.WOOD;
  const along = f.tag === FACE.TOP ? f.v : f.v;
  const k = Math.floor(along / plank);
  f.alb = base + (hash2(k, 3, seed) - 0.5) * 0.14 + (fbm(f.u * 0.3, k * 7.3, seed, 2) - 0.5) * 0.12;
  if (((along % plank) + plank) % plank < 0.8) f.alb -= 0.2;
}

/** Glass (cold, with a diagonal sheen); `wired` adds a wire grid. */
export function glass(f: Frag, wired = false, base = 0.25): void {
  f.mat = M.COLD;
  f.alb = base;
  const sheen = ((f.u + f.v * 1.2) % 22 + 22) % 22;
  if (sheen < 2) f.alb += 0.35;
  else if (sheen < 3.2) f.alb += 0.15;
  if (wired && (seam(f.u, 4, 0.6) || seam(f.v, 4, 0.6))) f.alb = 0.4;
}

/** Stencil helper with a fallback colour. Returns true when painted. */
export function sign(f: Frag, text: string, u0: number, vTop: number, alb = 0.92, mat: number = M.PAPER): boolean {
  if (!stencil(f, text, u0, vTop)) return false;
  f.mat = mat;
  f.alb = alb;
  return true;
}

/** Edge trim around a face (dark rim, light inner bevel). */
export function rim(f: Frag, w = 1, dark = 0.18): boolean {
  if (f.u < w || f.v < w || f.u > f.w - w || f.v > f.h - w) {
    f.alb = dark;
    return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Shell: floor + back wall + left wall with openings
// ---------------------------------------------------------------------------

export interface Opening {
  wall: 'back' | 'left';
  /** Along the wall: x for the back wall, y for the left wall. */
  a0: number;
  a1: number;
  z0: number;
  z1: number;
  /** Reveal depth (wall thickness). */
  depth?: number;
  /** What is seen through the opening. Default: a dim corridor. */
  inner?: Shader;
  /** See-through: nothing is drawn behind (the caller models the space beyond). */
  open?: boolean;
  /** Round opening (portholes): a0…a1 is the diameter. */
  round?: boolean;
  /** Rectangular opening with a semicircular top. */
  arch?: boolean;
  /** Draws a threshold strip on the floor in front. */
  sill?: boolean;
}

export interface ShellSpec {
  L: number;
  W: number;
  H: number;
  floor: Shader;
  back: Shader;
  left: Shader;
  openings?: Opening[];
  /** Extra world boxes the surface must contain (spaces beyond openings). */
  extent?: Box3[];
  thick?: number;
  /** Floor level (pits use a negative value). */
  z0?: number;
}

function inOpening(o: Opening, a: number, z: number): boolean {
  if (o.round) {
    const c = (o.a0 + o.a1) / 2;
    const r = (o.a1 - o.a0) / 2;
    const cz = (o.z0 + o.z1) / 2;
    return Math.hypot(a - c, z - cz) < r;
  }
  if (!(a > o.a0 && a < o.a1 && z > o.z0 && z < o.z1)) return false;
  if (!o.arch) return true;
  const r = (o.a1 - o.a0) / 2;
  return z <= o.z1 - r || Math.hypot(a - o.a0 - r, z - (o.z1 - r)) < r;
}

const corridor: Shader = (f) => {
  darkPaint(f, 0.16, 901);
  f.alb *= 0.6 + Math.min(1, f.v / 40) * 0.4;
  return true;
};

const revealShader: Shader = (f) => {
  darkPaint(f, 0.34, 902);
  bevel(f, 0.2);
  return true;
};

export function buildShell(spec: ShellSpec): Surface {
  const { L, W, H } = spec;
  const T = spec.thick ?? 8;
  const z0 = spec.z0 ?? 0;
  const ops = spec.openings ?? [];
  const s = surfaceFor([[-T - 2, -T - 2, z0 - 8, L + 2, W + 2, H + 2], ...(spec.extent ?? [])]);
  const back = ops.filter((o) => o.wall === 'back');
  const left = ops.filter((o) => o.wall === 'left');
  s.box(0, 0, z0 - 6, L, W, z0, spec.floor, 1);
  s.box(-T, 0, z0 - 6, L, W, z0, (f) => (darkPaint(f, 0.22, 903), true), 6);
  // Back wall (+y face at y = 0): u = x, v = z.
  s.box(0, -T, z0, L, 0, H, (f) => {
    for (const o of back) if (inOpening(o, f.x, f.z)) return false;
    return spec.back(f);
  }, 2);
  // Left wall (+x face at x = 0): u = W − y, v = z.
  s.box(-T, 0, z0, 0, W, H, (f) => {
    for (const o of left) if (inOpening(o, f.y, f.z)) return false;
    return spec.left(f);
  }, 4);
  // Wall tops and the corner post.
  const top: Shader = (f) => (darkPaint(f, 0.3, 904), bevel(f, 0.3), true);
  s.box(-T, 0, z0, 0, W, H, top, 1);
  s.box(0, -T, z0, L, 0, H, top, 1);
  s.box(-T, -T, z0, 0, 0, H, (f) => (darkPaint(f, 0.3, 905), true), 1);
  // Openings: reveals and what lies beyond.
  for (const o of ops) {
    const d = o.depth ?? T;
    if (o.round) {
      if (!o.open) {
        const c = (o.a0 + o.a1) / 2;
        const r = (o.a1 - o.a0) / 2;
        const cz = (o.z0 + o.z1) / 2;
        if (o.wall === 'back') s.quad({ x: c - r, y: -d, z: cz - r }, { x: 2 * r, y: 0, z: 0 }, { x: 0, y: 0, z: 2 * r }, o.inner ?? corridor, FACE.LEFT);
        else s.quad({ x: -d, y: c + r, z: cz - r }, { x: 0, y: -2 * r, z: 0 }, { x: 0, y: 0, z: 2 * r }, o.inner ?? corridor, FACE.RIGHT);
      }
      continue;
    }
    const w = o.a1 - o.a0;
    const rise = o.arch ? w / 2 : 0;
    const h = o.z1 - o.z0 - rise;
    // The curved part of an arch's reveal, as far as it faces us.
    for (let k = 0; k < (o.arch ? 6 : 0); k++) {
      const at = (i: number): [number, number] => [o.a0 + rise * (1 - Math.cos((i * Math.PI) / 24)), o.z1 - rise + rise * Math.sin((i * Math.PI) / 24)];
      const [p, q] = at(k);
      const [p2, q2] = at(k + 1);
      if (o.wall === 'back') s.quad({ x: p, y: 0, z: q }, { x: 0, y: -d, z: 0 }, { x: p2 - p, y: 0, z: q2 - q }, revealShader, FACE.RIGHT);
      else s.quad({ x: 0, y: p, z: q }, { x: -d, y: 0, z: 0 }, { x: 0, y: p2 - p, z: q2 - q }, revealShader, FACE.LEFT);
    }
    const full = h + rise;
    if (o.wall === 'back') {
      // Visible jamb faces +x at x = a0; floor of the reveal; backdrop.
      s.quad({ x: o.a0, y: 0, z: o.z0 }, { x: 0, y: -d, z: 0 }, { x: 0, y: 0, z: h }, revealShader, FACE.RIGHT);
      if (o.z0 <= z0 + 0.01) s.box(o.a0, -d, z0 - 1, o.a1, 0, z0, (f) => (steel(f, 0.4, 906), seam(f.u, 8, 1) && (f.alb -= 0.1), true), 1);
      else s.box(o.a0, -d, o.z0 - 1, o.a1, 0, o.z0, revealShader, 1);
      if (!o.open) s.quad({ x: o.a0, y: -d, z: o.z0 }, { x: w, y: 0, z: 0 }, { x: 0, y: 0, z: full }, o.inner ?? corridor, FACE.LEFT);
      if (o.sill) s.box(o.a0, 0, z0, o.a1, 3, z0 + 0.4, (f) => (hazard(f, 6, 907), true), 1);
    } else {
      s.quad({ x: 0, y: o.a0, z: o.z0 }, { x: -d, y: 0, z: 0 }, { x: 0, y: 0, z: h }, revealShader, FACE.LEFT);
      if (o.z0 <= z0 + 0.01) s.box(-d, o.a0, z0 - 1, 0, o.a1, z0, (f) => (steel(f, 0.4, 908), seam(f.v, 8, 1) && (f.alb -= 0.1), true), 1);
      else s.box(-d, o.a0, o.z0 - 1, 0, o.a1, o.z0, revealShader, 1);
      if (!o.open) s.quad({ x: -d, y: o.a1, z: o.z0 }, { x: 0, y: -w, z: 0 }, { x: 0, y: 0, z: full }, o.inner ?? corridor, FACE.RIGHT);
      if (o.sill) s.box(0, o.a0, z0, 3, o.a1, z0 + 0.4, (f) => (hazard(f, 6, 909), true), 1);
    }
  }
  return s;
}

/** Hazard / label frame painted around an opening on a wall face (call from wall shaders). */
export function doorFrame(f: Frag, a: number, z: number, o: { a0: number; a1: number; h: number }, label?: string, labelU?: number): boolean {
  const pad = 3;
  if (a > o.a0 - pad && a < o.a1 + pad && z < o.h + pad) {
    hazard(f, 6, 911);
    if (Math.abs(a - (o.a0 - pad)) < 0.6 || Math.abs(a - (o.a1 + pad)) < 0.6 || Math.abs(z - o.h - pad) < 0.6) f.alb = 0.18;
    return true;
  }
  if (label && z > o.h + pad + 2 && z < o.h + pad + 10) {
    if (z > o.h + pad + 2.5 && z < o.h + pad + 9.5) {
      steel(f, 0.6, 912);
      if (sign(f, label, labelU ?? o.a0, o.h + pad + 8)) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------------------
// Masking: geometry drawn only to hide what is behind it, then cut away
// ---------------------------------------------------------------------------

const MASK = 63;
/** Shader for occluders that should hide pixels behind them and then vanish. */
export const maskShader: Shader = (f) => {
  f.mat = MASK;
  f.alb = 0;
  return true;
};

/** Removes mask pixels (call after building, before baking). */
export function clearMask(s: Surface): void {
  for (let i = 0; i < s.mat.length; i++) if (s.mat[i] === MASK) s.mat[i] = 0;
}

// ---------------------------------------------------------------------------
// Generic props
// ---------------------------------------------------------------------------

/** Wooden shipping crate with framed edges and an optional stencil. */
export function crate(s: Surface, b: Box3, seed = 21, label?: string): void {
  const [x0, y0, z0, x1, y1, z1] = b;
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    planks(f, seed, 6, 0.52);
    const edge = f.u < 2 || f.v < 2 || f.u > f.w - 2 || f.v > f.h - 2;
    if (edge) {
      f.mat = M.WOOD;
      f.alb = 0.4;
      if (f.u < 0.8 || f.v < 0.8) f.alb = 0.25;
    }
    if (f.tag !== FACE.TOP && !edge && Math.abs(f.u - f.v * (f.w / f.h)) < 1.2) f.alb = 0.4;
    if (label && f.tag === FACE.LEFT && stencil(f, label, 4, f.h - 4)) {
      f.mat = M.STEEL_DARK;
      f.alb = 0.2;
    }
    bevel(f, 0.15);
    return true;
  });
}

/** Cardboard box with tape. */
export function cardboard(s: Surface, b: Box3, seed = 22): void {
  const [x0, y0, z0, x1, y1, z1] = b;
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    f.mat = M.WOOD;
    f.alb = 0.66 + (fbm(f.u * 0.2, f.v * 0.2, seed, 2) - 0.5) * 0.1;
    if (f.tag === FACE.TOP) {
      if (Math.abs(f.v - f.h / 2) < 1.2) f.alb = 0.8;
      if (Math.abs(f.v - f.h / 2) < 0.4) f.alb = 0.4;
    } else if (f.v > f.h - 3 && Math.abs(f.u - f.w / 2) < 2) f.alb = 0.8;
    bevel(f, 0.12);
    return true;
  });
}

export type CubeMark = 'smile' | 'heart' | 'number' | 'none' | 'smileWet';

/**
 * Original KA factory cube: rolled sheet metal with broad diagonal seams, a riveted
 * stencil plate, rubber feet; faces can carry hand-drawn marks.
 */
export function factoryCube(s: Surface, b: Box3, marks: { top?: CubeMark; left?: CubeMark; right?: CubeMark }, seed = 31, num = '07'): void {
  const [x0, y0, z0, x1, y1, z1] = b;
  const e = 1.5;
  // Rubber feet.
  for (const [fx, fy] of [
    [x0 + 1, y0 + 1],
    [x1 - 3, y0 + 1],
    [x0 + 1, y1 - 3],
    [x1 - 3, y1 - 3],
  ]) s.box(fx, fy, z0, fx + 2, fy + 2, z0 + 1, (f) => ((f.mat = M.RUBBER), (f.alb = 0.2), true));
  s.box(x0, y0, z0 + 1, x1, y1, z1, (f) => {
    steel(f, 0.6, seed);
    const edge = f.u < e || f.v < e || f.u > f.w - e || f.v > f.h - e;
    if (edge) {
      f.alb = 0.42;
      if (f.u > f.w - 0.8 || f.v > f.h - 0.8) f.alb = 0.75;
    } else if (Math.abs(((f.u + f.v) % 9) - 0) < 0.7) f.alb -= 0.12;
    const mark = f.tag === FACE.TOP ? marks.top : f.tag === FACE.LEFT ? marks.left : marks.right;
    if (!edge && mark && mark !== 'none') {
      const cu = f.w / 2;
      const cv = f.h / 2;
      const u = (f.u - cu) / (f.w / 2 - e);
      const v = (f.v - cv) / (f.h / 2 - e);
      if (mark === 'number') {
        if (Math.abs(u) < 0.62 && Math.abs(v) < 0.42) {
          f.mat = M.STEEL;
          f.alb = 0.7;
          if (Math.abs(u) > 0.5 && Math.abs(v) > 0.28) f.alb = 0.9;
          if (stencil(f, num, cu - 3.5, cv + 2.5)) f.alb = 0.2;
        }
      } else if (mark === 'heart') {
        const hv = f.tag === FACE.TOP ? -v : v;
        const d = heartField(u * 1.25, hv * 1.25 + 0.1);
        if (d < 0) {
          f.mat = M.RED_PAINT;
          f.alb = 0.78;
        }
      } else if (mark === 'smile' || mark === 'smileWet') {
        if (smileField(u, v)) {
          f.mat = M.STEEL_DARK;
          f.alb = mark === 'smileWet' ? 0.05 : 0.12;
        } else if (mark === 'smileWet' && smileField(u, v + 0.12) && v < 0) {
          f.mat = M.STEEL_DARK;
          f.alb = 0.2;
        }
      }
    }
    return true;
  });
}

/** Signed heart field in [-1, 1]² (negative inside). v points up. */
export function heartField(u: number, v: number): number {
  const x = u;
  const y = v + 0.25;
  const a = x * x + y * y - 0.42;
  return a * a * a - x * x * y * y * y;
}

/**
 * Z0TTL-77's smile (face-local −1…1, v up): two short diagonal eye strokes, a big
 * asymmetric curved smile low on the face, three curved strokes from the upper right.
 */
export function smileField(u: number, v: number): boolean {
  // Eyes: short diagonals.
  for (const ex of [-0.35, 0.18]) {
    const du = u - ex;
    const dv = v - 0.22;
    if (Math.abs(du) < 0.12 && Math.abs(dv) < 0.16 && Math.abs(du - dv * 0.6) < 0.06) return true;
  }
  // Smile: arc, lower-left heavier.
  const cx = -0.05;
  const cy = 0.05;
  const r = Math.hypot((u - cx) / 1.05, v - cy);
  const ang = Math.atan2(v - cy, u - cx);
  if (ang < -0.35 && ang > -2.9 && Math.abs(r - 0.62) < (ang < -1.6 ? 0.07 : 0.05)) return true;
  // Hair strokes from the upper right.
  for (let k = 0; k < 3; k++) {
    const r2 = Math.hypot(u - 1.1, v - 1.1);
    const a2 = Math.atan2(v - 1.1, u - 1.1);
    const rr = 0.5 + k * 0.17;
    if (Math.abs(r2 - rr) < 0.035 && a2 < -1.75 && a2 > -2.65 + k * 0.12) return true;
  }
  return false;
}

/** Simple table: top slab and four legs. */
export function table(s: Surface, b: Box3, top: Shader, legs?: Shader): void {
  const [x0, y0, z0, x1, y1, z1] = b;
  const leg = legs ?? ((f: Frag) => (darkPaint(f, 0.36, 41), bevel(f, 0.2), true));
  for (const [lx, ly] of [
    [x0 + 1, y0 + 1],
    [x1 - 3, y0 + 1],
    [x0 + 1, y1 - 3],
    [x1 - 3, y1 - 3],
  ]) s.box(lx, ly, z0, lx + 2, ly + 2, z1 - 2, leg);
  s.box(x0, y0, z1 - 2, x1, y1, z1, top);
}

/** Wall-mounted lamp strip (emissive when lit by its own light). */
export function wallLampPixel(f: Frag, on: boolean): void {
  f.mat = on ? M.AMBER_FLAT : M.STEEL;
  f.alb = on ? 1 : 0.4;
}

/** Waist-high barrier block with hazard stripes (Rangierboden). */
export function barrier(s: Surface, b: Box3, seed = 51): void {
  const [x0, y0, z0, x1, y1, z1] = b;
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    if (f.tag === FACE.TOP) {
      steel(f, 0.55, seed);
      if (f.u < 1 || f.v < 1 || f.u > f.w - 1 || f.v > f.h - 1) f.alb = 0.7;
      return true;
    }
    if (f.v > f.h - 4) hazard(f, 6, seed + 1);
    else {
      darkPaint(f, 0.42, seed + 2);
      if (f.v < 1.2) f.alb = 0.2;
    }
    bevel(f, 0.2);
    return true;
  });
}

/** Free-standing gate frame on a room's right edge: three props (two posts, lintel). */
export function edgeGateBoxes(L: number, g: { y0: number; y1: number; h: number }): { postA: Box3; postB: Box3; lintel: Box3 } {
  return {
    postA: [L - 6, g.y0 - 5, 0, L, g.y0, g.h + 8],
    postB: [L - 6, g.y1, 0, L, g.y1 + 5, g.h + 8],
    lintel: [L - 6, g.y0, g.h, L, g.y1, g.h + 8],
  };
}

export function edgeGatePart(b: Box3, label?: string, seed = 61): Surface {
  const s = surfaceFor([b]);
  const [x0, y0, z0, x1, y1, z1] = b;
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    darkPaint(f, 0.42, seed);
    // The long side carries the name, whichever wall the gate stands in.
    if ((f.tag === FACE.LEFT || (f.tag === FACE.RIGHT && label)) && f.w > 10) {
      if (f.v < 2 || f.v > f.h - 1.5) f.alb = 0.26;
      else if (label && sign(f, label, Math.max(2, (f.w - label.length * 4) / 2), f.h - 1.5)) return true;
      else hazard(f, 6, seed + 1);
    } else if (f.tag === FACE.LEFT || f.tag === FACE.RIGHT) {
      if (f.v < 14 && f.tag === FACE.RIGHT) hazard(f, 6, seed + 2);
    }
    bevel(f, 0.25);
    return true;
  });
  return s;
}

/** A run of pipe with brackets every `step`, along x or y. */
export function pipeShader(base: number, seed: number): Shader {
  return (f) => {
    steel(f, base, seed);
    if (f.tag === TAG.PIPE && seam(f.u, 24, 1.2)) f.alb += 0.14;
    return true;
  };
}

// ---------------------------------------------------------------------------
// Baking
// ---------------------------------------------------------------------------

export interface BakeJob {
  key: string;
  build: () => Surface;
  /** Lighting states to bake (default: all of the room's). */
  lights?: readonly string[];
  /**
   * Work the build needs done first and that can be done in pieces (the photos on a washing line, each of them a
   * painting of its own): the page gets a turn between two of them. The build must come out the same without it.
   */
  prepare?: ReadonlyArray<() => void>;
}

const BUFFERS = ['mat', 'alb', 'emi', 'depth', 'pos', 'nrm', 'owner'] as const;

/**
 * Lets go of a baked surface's G-buffer: 37 bytes for every pixel, 282 MB over the whole game, and once the pictures
 * are baked all that is asked of a surface is where it lies and how big it is. Whoever does want the buffer once
 * more (a screen mapped onto one of its faces when the room is set up) gets it built again, exactly as it was.
 */
function shelve(surf: Surface, again: () => Surface): void {
  const back = (): void => {
    const fresh = again();
    for (const k of BUFFERS) Object.defineProperty(surf, k, { value: fresh[k], writable: true, enumerable: true, configurable: true });
  };
  for (const k of BUFFERS)
    Object.defineProperty(surf, k, {
      enumerable: true,
      configurable: true,
      get: () => {
        back();
        return surf[k];
      },
    });
}

/** Runs bake jobs, yielding to the browser between steps; returns the surfaces. */
export async function runJobs(
  scene: Phaser.Scene,
  jobs: BakeJob[],
  states: Record<string, LightingState>,
  progress: (p: number) => void,
): Promise<Map<string, Surface>> {
  const surfaces = new Map<string, Surface>();
  const ids = Object.keys(states);
  let done = 0;
  // The page gets its turn by the clock, inside a job as well: one job is a surface built and then lit once for
  // every lighting state, and for a large background each of those alone used to hold the picture.
  const turn = bakeClock();
  for (const job of jobs) {
    for (const step of job.prepare ?? []) {
      step();
      await turn();
    }
    const make = (): Surface => {
      const s = job.build();
      clearMask(s);
      return s;
    };
    const surf = make();
    surfaces.set(job.key, surf);
    await turn();
    for (const light of job.lights ?? ids) await bakeSurfaceInBands(scene, `${job.key}@${light}`, surf, states[light], turn);
    shelve(surf, make);
    done++;
    progress(done / jobs.length);
  }
  return surfaces;
}
