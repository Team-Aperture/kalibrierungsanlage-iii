/**
 * Art for chapter 1, place 6 – LACKNISCHE 77 (optional). Z0TTL-77's paint niche:
 * a paper sweep for product photos, a turntable stand, a tripod camera, marker
 * shelves, a drying rack and a lot of happy paint on the floor.
 */

import { LN, type Box3 } from '../../../content/rooms/k1.layout';
import { hash2 } from '../../../core/rng';
import { buildShell, cardboard, cladding, concrete, doorFrame, lamp, lighting, sign, smileField, spot, surfaceFor, heartField, factoryCube, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { bevel, darkPaint, seam, steel } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';

const { L, W, H } = LN;

export const LN_LIGHTING: Record<string, LightingState> = {
  work: lighting('work', 0.36, [
    spot(96, 76, 64, [-0.25, -0.55, -0.8], 150, 1.6, 'neutral', 0.9, 0.6),
    lamp(80, 30, 60, 90, 0.9, 'neutral'),
    lamp(18, 52, 56, 70, 0.7, 'cold'),
    lamp(130, 20, 50, 80, 0.6, 'amber'),
    lamp(150, 300, 110, 380, 0.45, 'cold', { wrap: 0.85 }),
  ]),
};

const SPLAT_COLS = [M.RED_PAINT, M.GREEN_PAINT, M.AMBER_FLAT, M.COLD];

const floorShader: Shader = (f) => {
  concrete(f, 1401, 32);
  // Paint splats: small blobs in Z0TTL's colours.
  const cx = Math.floor(f.x / 9);
  const cy = Math.floor(f.y / 9);
  const h = hash2(cx, cy, 1402);
  if (h > 0.84) {
    const ox = cx * 9 + 2 + hash2(cx, cy, 1403) * 5;
    const oy = cy * 9 + 2 + hash2(cx, cy, 1404) * 5;
    const r = 0.8 + hash2(cx, cy, 1405) * 1.6;
    if (Math.hypot(f.x - ox, f.y - oy) < r) {
      f.mat = SPLAT_COLS[Math.floor(h * 97) % SPLAT_COLS.length];
      f.alb = 0.7;
    }
  }
  // Chalk circle "77" in front of the stand.
  const d = Math.hypot(f.x - 80, f.y - 44);
  if (Math.abs(d - 17) < 0.55 && hash2(Math.floor(f.x), Math.floor(f.y), 1406) > 0.2) {
    f.mat = M.PAPER;
    f.alb = 0.7;
  }
  // The paper sweep continues onto the floor behind the stand.
  if (f.x > 56 && f.x < 112 && f.y < 26) {
    f.mat = M.PAPER;
    f.alb = 0.82 - f.y * 0.004;
  }
  return true;
};

const backShader: Shader = (f) => {
  const x = f.x;
  const z = f.z;
  // Paper sweep hanging from a roll.
  if (x > 56 && x < 112 && z < 66) {
    f.mat = M.PAPER;
    f.alb = 0.84 - hash2(Math.floor(x / 3), Math.floor(z / 7), 1410) * 0.03;
    if (z > 63) f.alb = 0.6;
    return true;
  }
  if (x > 54 && x < 114 && z >= 66 && z < 70) {
    f.mat = M.STEEL;
    f.alb = z > 68 ? 0.7 : 0.45;
    return true;
  }
  // Photo wall: pinned prints of cubes (left of the sweep, above the shelf).
  if (x > 8 && x < 50 && z > 56 && z < 74) {
    const px = Math.floor((x - 8) / 10);
    const pz = Math.floor((z - 56) / 9);
    const lx = x - 8 - px * 10;
    const lz = z - 56 - pz * 9;
    if (lx > 1 && lx < 9 && lz > 1 && lz < 8) {
      f.mat = M.PAPER;
      f.alb = 0.8;
      const u = (lx - 5) / 3.2;
      const v = (lz - 4.5) / 3;
      if ((px + pz) % 2 ? smileField(u, v) : heartField(u * 1.2, v * 1.2) < 0) {
        f.mat = (px + pz) % 2 ? M.STEEL_DARK : M.RED_PAINT;
        f.alb = (px + pz) % 2 ? 0.2 : 0.75;
      }
      if (lx > 4.5 && lx < 5.5 && lz > 6.8) {
        f.mat = M.RED_FLAT;
        f.alb = 0.8;
      }
      return true;
    }
  }
  if (sign(f, 'LACKNISCHE 77', 118, 74, 0.9)) return true;
  if (sign(f, 'BITTE LÄCHELN', 118, 64, 0.7)) return true;
  cladding(f, 24, 24, 1411, 0.6);
  // Overspray.
  if (z < 20 && hash2(Math.floor(x / 2), Math.floor(z / 2), 1412) > 0.93) {
    f.mat = SPLAT_COLS[Math.floor(x) % 4];
    f.alb = 0.6;
  }
  return true;
};

const leftShader: Shader = (f) => {
  if (doorFrame(f, f.y, f.z, { a0: LN.door.y0, a1: LN.door.y1, h: LN.door.h }, 'HALLE', W - LN.door.y1 + 1)) return true;
  // Swatch strip: test strokes in every colour.
  if (f.y > 72 && f.y < 104 && f.z > 34 && f.z < 46) {
    const k = Math.floor((f.y - 72) / 8);
    const lz = f.z - 34;
    const wave = 6 + Math.sin((f.y - 72) * 0.7) * 2.5;
    if (Math.abs(lz - wave) < 1.4) {
      f.mat = SPLAT_COLS[k % 4];
      f.alb = 0.78;
      return true;
    }
    f.mat = M.PAPER;
    f.alb = 0.76;
    return true;
  }
  cladding(f, 24, 24, 1413, 0.58);
  return true;
};

export function buildLackBg(): Surface {
  const s = buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [{ wall: 'left', a0: LN.door.y0, a1: LN.door.y1, z0: 0, z1: LN.door.h, sill: true }],
  });
  // Paper roll.
  s.pipe('x', 54, 114, 3, 69, 2.6, (f) => ((f.mat = M.PAPER), (f.alb = 0.78), true));
  return s;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export const STAND_BOX: Box3 = LN.stand;
/** Turntable photo stand. */
export function buildStand(): Surface {
  const b = LN.stand;
  const cx = (b[0] + b[3]) / 2;
  const cy = (b[1] + b[4]) / 2;
  const s = surfaceFor([b]);
  s.cylV(cx, cy, 6, 0, 14, (f) => (darkPaint(f, 0.46, 1420), f.tag === TAG.CYL_SIDE && seam(f.v, 5, 0.8) && (f.alb = 0.3), true));
  s.cylV(cx, cy, 9.5, 14, 17, (f) => {
    f.mat = M.COLD;
    f.alb = f.tag === TAG.CYL_TOP ? 0.86 : 0.6;
    if (f.tag === TAG.CYL_TOP) {
      const r = Math.hypot(f.x - cx, f.y - cy);
      if (Math.abs(r - 7.5) < 0.5) f.alb = 0.66;
      if (Math.abs(f.x - cx - (f.y - cy)) < 0.6 && r > 7.6) {
        f.mat = M.RED_FLAT;
        f.alb = 0.8;
      }
    }
    return true;
  });
  return s;
}

export const CAMERA_BOX: Box3 = LN.camera;
/** Tripod camera aimed at the stand. */
export function buildCamera(): Surface {
  const b = LN.camera;
  const cx = (b[0] + b[3]) / 2;
  const cy = (b[1] + b[4]) / 2;
  const s = surfaceFor([b]);
  for (const [dx, dy] of [[0, -5], [-4, 3], [4, 3]]) {
    for (let t = 0; t <= 1; t += 0.04) s.point(cx + dx * (1 - t), cy + dy * (1 - t), 24 * t, M.STEEL, 0.55);
  }
  s.cylV(cx, cy, 0.9, 22, 26, (f) => ((f.mat = M.STEEL), (f.alb = 0.5), true));
  // Body (facing −y, towards the stand) and lens.
  s.box(cx - 3, cy - 3, 26, cx + 3, cy + 4, 31, (f) => {
    darkPaint(f, 0.3, 1421);
    if (f.tag === FACE.TOP && f.y > cy && f.x > cx - 1 && f.x < cx + 1.5) {
      f.mat = M.RED_FLAT;
      f.alb = 0.85;
    }
    bevel(f, 0.3);
    return true;
  });
  s.cylV(cx, cy - 4.5, 2.2, 26.5, 30.5, (f) => ((f.mat = M.GLASS), (f.alb = f.tag === TAG.CYL_TOP ? 0.6 : 0.3), true));
  s.box(cx - 2, cy - 1, 31, cx + 1, cy + 1, 33, (f) => (steel(f, 0.6, 1422), true));
  return s;
}

export const SHELF_BOX: Box3 = [8, 0, 0, 52, 10, 52];
/** Marker shelf: three boards full of markers, caps facing out. */
export function buildMarkerShelf(): Surface {
  const b = SHELF_BOX;
  const s = surfaceFor([b]);
  for (const x of [b[0], b[3] - 2]) s.box(x, b[1], 0, x + 2, b[4], b[5], (f) => (darkPaint(f, 0.42, 1430), bevel(f, 0.2), true));
  for (const z of [10, 24, 38, 50]) {
    s.box(b[0], b[1], z, b[3], b[4], z + 1.5, (f) => (steel(f, 0.55, 1431 + z), true));
  }
  for (const z of [11.5, 25.5, 39.5]) {
    for (let i = 0; i < 18; i++) {
      const x = b[0] + 3.5 + i * 2.2;
      const y = b[1] + 3 + hash2(i, z, 1432) * 4;
      const col = SPLAT_COLS[(i + Math.floor(z)) % 4];
      const lie = hash2(i, z, 1433) > 0.7;
      if (lie) s.box(x - 0.7, y - 2.5, z, x + 0.7, y + 2.5, z + 1.4, (f) => ((f.mat = col), (f.alb = 0.75), true));
      else s.cylV(x, y, 0.75, z, z + 6, (f) => ((f.mat = f.z > z + 4.5 ? col : M.COLD), (f.alb = f.z > z + 4.5 ? 0.78 : 0.7), true));
    }
  }
  return s;
}

export const RACK_BOX: Box3 = [118, 0, 0, 152, 8, 40];
/** Drying rack with painted test sheets (smiles of increasing confidence). */
export function buildDryRack(): Surface {
  const b = RACK_BOX;
  const s = surfaceFor([b]);
  for (const x of [b[0], b[3] - 1.5]) s.box(x, 1, 0, x + 1.5, 7, 40, (f) => (steel(f, 0.5, 1440), true));
  s.box(b[0], 3, 38, b[3], 5, 39.5, (f) => (steel(f, 0.55, 1441), true));
  for (let i = 0; i < 4; i++) {
    const x0 = b[0] + 2 + i * 8;
    s.quad({ x: x0, y: 5.5, z: 18 }, { x: 7, y: 0, z: 0 }, { x: 0, y: 0, z: 19 }, (f) => {
      f.mat = M.PAPER;
      f.alb = 0.8;
      const u = (f.u - 3.5) / 3;
      const v = (f.v - 11) / 4;
      if (smileField(u * (1.4 - i * 0.12), v)) {
        f.mat = M.STEEL_DARK;
        f.alb = 0.2;
      }
      if (f.v > 17.5 && Math.abs(f.u - 3.5) < 0.6) {
        f.mat = M.STEEL;
        f.alb = 0.5;
      }
      return true;
    }, FACE.LEFT);
  }
  return s;
}

export const CANS_BOX: Box3 = LN.cans;
export function buildCans(): Surface {
  const b = LN.cans;
  const s = surfaceFor([b, [26, 90, 0, 40, 104, 10]]);
  const cans: Array<[number, number, number, number]> = [
    [12, 88, 0, 0],
    [19, 89, 0, 1],
    [15, 95, 0, 2],
    [21, 96, 0, 3],
    [16, 91, 7, 1],
  ];
  for (const [x, y, z, c] of cans) {
    s.cylV(x, y, 3, z, z + 7, (f) => {
      f.mat = f.z > z + 5.5 || f.tag === TAG.CYL_TOP ? SPLAT_COLS[c] : M.STEEL;
      f.alb = f.tag === TAG.CYL_TOP ? 0.8 : 0.6;
      if (f.tag === TAG.CYL_SIDE && f.z > z + 2 && f.z < z + 4.5) {
        f.mat = M.PAPER;
        f.alb = 0.78;
      }
      return true;
    });
  }
  cardboard(s, [26, 90, 0, 40, 104, 10], 1450);
  return s;
}

/** A finished (dry) cube that waits on the stand. */
export { STAND_BOX as PHOTO_BOX };

/** The decorated cube on the turntable (start pose / photo pose). */
export const PHOTO_CUBE: Box3 = [74, 38, 18, 86, 50, 30];
export function buildPhotoCube(solved: boolean): Surface {
  const s = surfaceFor([PHOTO_CUBE]);
  factoryCube(s, PHOTO_CUBE, solved ? { top: 'heart', left: 'smile', right: 'none' } : { top: 'none', left: 'number', right: 'heart' }, 977, '77');
  return s;
}

export const LNK = {
  cube: (solved: boolean) => `ln.cube.${solved ? 'pose' : 'start'}`,
  bg: 'ln.bg',
  stand: 'ln.stand',
  camera: 'ln.camera',
  shelf: 'ln.shelf',
  rack: 'ln.rack',
  cans: 'ln.cans',
} as const;

export function lackJobs(): BakeJob[] {
  return [
    { key: LNK.bg, build: buildLackBg },
    { key: LNK.stand, build: buildStand },
    { key: LNK.camera, build: buildCamera },
    { key: LNK.shelf, build: buildMarkerShelf },
    { key: LNK.rack, build: buildDryRack },
    { key: LNK.cans, build: buildCans },
    { key: LNK.cube(false), build: () => buildPhotoCube(false) },
    { key: LNK.cube(true), build: () => buildPhotoCube(true) },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: LN_LIGHTING,
  items: () => [
    { key: LNK.bg, build: buildLackBg, bg: true },
    { key: LNK.stand, build: buildStand, box: B(STAND_BOX) },
    { key: LNK.camera, build: buildCamera, box: B(CAMERA_BOX) },
    { key: LNK.shelf, build: buildMarkerShelf, box: B(SHELF_BOX) },
    { key: LNK.rack, build: buildDryRack, box: B(RACK_BOX) },
    { key: LNK.cans, build: buildCans, box: B([8, 84, 0, 40, 104, 14]) },
  ],
};

export type { Frag };
