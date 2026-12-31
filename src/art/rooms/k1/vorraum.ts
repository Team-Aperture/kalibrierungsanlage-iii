/**
 * Art for chapter 1, place 1 – VORRAUM hinter Schleuse 0-2. A short, tall threshold
 * room: the door to the catwalk on the left (it stays open now), a high window that
 * lays a band of light across the floor, the chapter title stencilled where the
 * light reaches the wall, a waiting corner that has been used for a long time, and
 * the first wet smile of the chapter.
 */

import { VR, type Box3 } from '../../../content/rooms/k1.layout';
import { fbm, hash2 } from '../../../core/rng';
import { faceTextPixel } from '../../font';
import { buildShell, concrete, crate, doorFrame, edgeGateBoxes, edgeGatePart, factoryCube, lamp, lighting, panels, pipeShader, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { bayer } from '../../dither';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, seam, steel } from '../../shaders';
import { FACE, type Shader, type Surface } from '../../surface';
import { gateLintel } from './musterhalle';

const { L, W, H } = VR;

export const VR_TITLE = 'KAPITEL 1 · NACH DIR';

export const LIGHTING: Record<string, LightingState> = {
  day: lighting('day', 0.3, [
    spot(80, -6, 74, [0.12, 0.62, -0.78], 230, 2.6, 'neutral', 0.95, 0.82),
    lamp(80, 20, 70, 70, 0.6, 'neutral'),
    lamp(14, 52, 58, 80, 0.9, 'cold'),
    lamp(VR.lampX, 6, 62, 100, 0.9, 'neutral'),
    lamp(200, 200, 90, 330, 0.45, 'cold', { wrap: 0.8 }),
  ]),
};

const floorShader: Shader = (f) => {
  concrete(f, 701, 48);
  // Steel threshold plates in front of both openings.
  if (f.x < 22 && f.y > VR.door.y0 - 4 && f.y < VR.door.y1 + 4) {
    steel(f, 0.52, 702);
    if (seam(f.y, 8, 0.8)) f.alb -= 0.12;
  }
  if (f.x > L - 22 && f.y > VR.gate.y0 && f.y < VR.gate.y1) {
    steel(f, 0.5, 703);
    if (seam(f.x, 8, 0.8)) f.alb -= 0.12;
  }
  // Scuffed path from door to gate; two pairs of small feet walked here a lot.
  const path = Math.abs(f.y - 52 - Math.sin(f.x * 0.04) * 4) < 9;
  if (path) f.alb += 0.04;
  if (path && hash2(Math.floor(f.x / 3), Math.floor(f.y / 3), 704) > 0.93) f.alb -= 0.12;
  return true;
};

const backShader: Shader = (f) => {
  const x = f.x;
  const z = f.z;
  const sk = VR.skylight;
  if (x > sk.x0 - 3 && x < sk.x1 + 3 && z > sk.z0 - 3 && z < sk.z1 + 3) {
    steel(f, 0.62, 711);
    if (z < sk.z0 - 2) f.alb = 0.3;
    return true;
  }
  panels(f, { seed: 712, base: 0.46, dado: 26, rust: 0.1, top: 78 });
  // Title band: painted letters, faint until the light reaches them (overlay).
  if (z > VR.title.vTop - 8 && z < VR.title.vTop + 2) {
    steel(f, 0.56, 713);
    if (Math.abs(z - (VR.title.vTop + 1.5)) < 0.5 || Math.abs(z - (VR.title.vTop - 7.5)) < 0.5) f.alb = 0.3;
    if (faceTextPixel(VR_TITLE, x, z, VR.title.u0, VR.title.vTop, 1)) {
      f.mat = M.PAPER;
      f.alb = 0.5;
    }
  }
  // Between the title band and the skylight's frame. Higher up it ran behind a pipe (3 in front of the wall, it
  // covers z 68…72) and, from x 49 on, under the skylight itself.
  if (sign(f, 'SCHLEUSE 0-2 · INNENSEITE', 8, 53, 0.85)) return true;
  // Wall lamp fixture.
  if (Math.abs(x - VR.lampX) < 7 && z > 60 && z < 65) {
    f.mat = z < 61.5 ? M.AMBER_FLAT : M.STEEL;
    f.alb = z < 61.5 ? 1 : 0.5;
    return true;
  }
  // Fire extinguisher bracket sign.
  if (x > 160 && x < 168 && z > 30 && z < 38) {
    f.mat = M.RED_PAINT;
    f.alb = 0.7;
    return true;
  }
  if (Math.abs(z - VR.pipes.z - 7) < 1) f.alb = 0.3;
  return true;
};

const leftShader: Shader = (f) => {
  const y = f.y;
  const z = f.z;
  const d = VR.door;
  if (doorFrame(f, y, z, { a0: d.y0, a1: d.y1, h: d.h })) return true;
  // Display above the door ("OFFEN" overlay).
  if (y > d.y0 + 2 && y < d.y1 - 2 && z > d.h + 6 && z < d.h + 14) {
    f.mat = M.STEEL_DARK;
    f.alb = 0.12;
    if (z < d.h + 7 || z > d.h + 13) f.alb = 0.4;
    return true;
  }
  // Waiting list clipboard.
  const l = VR.list;
  if (y > l[1] && y < l[4] && z > l[2] && z < l[5]) {
    f.mat = M.WOOD;
    f.alb = 0.48;
    if (y > l[1] + 1 && y < l[4] - 1 && z > l[2] + 1 && z < l[5] - 3) {
      f.mat = M.PAPER;
      const row = Math.floor(z - l[2]);
      f.alb = row % 2 === 0 && hash2(row, Math.floor(y), 721) > 0.25 ? 0.5 : 0.86;
    }
    if (z > l[5] - 3) {
      f.mat = M.STEEL;
      f.alb = 0.72;
    }
    return true;
  }
  panels(f, { seed: 722, base: 0.45, dado: 26, rust: 0.12, top: 78, w: 24 });
  return true;
};

const beyondDoor: Shader = (f) => {
  // The catwalk on the other side: cold, a railing line, a hint of T-07's glow.
  darkPaint(f, 0.2, 731);
  f.mat = M.COLD;
  f.alb = 0.16 + Math.min(1, f.v / 48) * 0.08;
  if (Math.abs(f.v - 13) < 0.8) f.alb = 0.4;
  if (f.v < 13 && seam(f.u, 6, 0.8)) f.alb = 0.32;
  return true;
};

const skyShader: Shader = (f) => {
  f.mat = M.COLD;
  f.alb = 0.95;
  if (seam(f.u, 14, 1)) {
    f.mat = M.STEEL;
    f.alb = 0.3;
    return true;
  }
  // The lamp outside (it is night), self-lit: white with a soft dither towards light steel at the bottom.
  const t = f.v / 16 + (fbm(f.u * 0.1, f.v * 0.1, 741, 2) - 0.5) * 0.3;
  f.emi = bayer(f.px, f.py) < t ? C.WHITE : bayer(f.px, f.py) < t + 0.5 ? C.S10 : C.S9;
  return true;
};

export function buildBackground(): Surface {
  const s = buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [
      { wall: 'left', a0: VR.door.y0, a1: VR.door.y1, z0: 0, z1: VR.door.h, depth: 10, inner: beyondDoor, sill: true },
      { wall: 'back', a0: VR.skylight.x0, a1: VR.skylight.x1, z0: VR.skylight.z0, z1: VR.skylight.z1, depth: 6, inner: skyShader },
    ],
    extent: [[L, VR.gate.y0, -6, L + 24, VR.gate.y1, 0]],
  });
  // The passage continues beyond the gate frame.
  s.box(L, VR.gate.y0, -6, L + 24, VR.gate.y1, 0, (f) => (concrete(f, 705, 48), (f.alb *= 0.85), true), 1);
  // Pipes along the back wall.
  s.pipe('x', 0, L, 4, VR.pipes.z, 3, pipeShader(0.5, 751));
  s.pipe('x', 0, L, 3, VR.pipes.z + 7, 1.5, pipeShader(0.4, 752));
  s.pipe('y', 0, W, 4, VR.pipes.z - 2, 2, pipeShader(0.45, 753));
  // Door panel slid into the wall pocket (visible edge in the reveal).
  s.box(-10, VR.door.y1 - 1, 0, -2, VR.door.y1 + 0.5, VR.door.h, (f) => (steel(f, 0.6, 754), bevel(f, 0.2), true));
  return s;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export const GATE = edgeGateBoxes(L, VR.gate);

export function buildCrates(): Surface {
  const s = surfaceFor(VR.crates);
  crate(s, VR.crates[0], 761, 'KA-07');
  crate(s, VR.crates[1], 762);
  return s;
}

export function buildCube(wet: boolean): Surface {
  const s = surfaceFor([VR.cube]);
  factoryCube(s, VR.cube, { left: wet ? 'smileWet' : 'smile', right: 'number', top: 'none' }, 771, '07');
  return s;
}

export function buildCorner(): Surface {
  const s = surfaceFor([VR.stool, VR.thermos]);
  const [x0, y0, , x1, y1, z1] = VR.stool;
  for (const [lx, ly] of [
    [x0 + 1, y0 + 1],
    [x1 - 2, y0 + 1],
    [x0 + 1, y1 - 2],
    [x1 - 2, y1 - 2],
  ]) s.box(lx, ly, 0, lx + 1, ly + 1, z1 - 1.5, (f) => (steel(f, 0.5, 781), true));
  s.box(x0, y0, z1 - 1.5, x1, y1, z1, (f) => (darkPaint(f, 0.5, 782), bevel(f, 0.25), true));
  const t = VR.thermos;
  s.cylV((t[0] + t[3]) / 2, (t[1] + t[4]) / 2, 2, t[2], t[5], (f) => {
    f.mat = M.RED_PAINT;
    f.alb = 0.6;
    if (f.v > 5) {
      f.mat = M.STEEL;
      f.alb = 0.7;
    }
    return true;
  });
  return s;
}

export const GATE_PARTS = {
  postA: () => edgeGatePart(GATE.postA, undefined, 791),
  postB: () => edgeGatePart(GATE.postB, undefined, 792),
  // HALLE, because MUSTERHALLE (43 wide) does not fit a lintel of 36.
  lintel: () => gateLintel(GATE.lintel, 'HALLE', 793),
};

export const VRK = {
  bg: 'vr.bg',
  crates: 'vr.crates',
  cube: (wet: boolean) => `vr.cube.${wet ? 'wet' : 'dry'}`,
  corner: 'vr.corner',
  postA: 'vr.gate.a',
  postB: 'vr.gate.b',
  lintel: 'vr.gate.l',
  title: 'vr.title',
  display: 'vr.display',
} as const;

export function jobs(): BakeJob[] {
  return [
    { key: VRK.bg, build: buildBackground },
    { key: VRK.crates, build: buildCrates },
    { key: VRK.cube(true), build: () => buildCube(true) },
    { key: VRK.cube(false), build: () => buildCube(false) },
    { key: VRK.corner, build: buildCorner },
    { key: VRK.postA, build: GATE_PARTS.postA },
    { key: VRK.postB, build: GATE_PARTS.postB },
    { key: VRK.lintel, build: GATE_PARTS.lintel },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: LIGHTING,
  items: () => [
    { key: VRK.bg, build: buildBackground, bg: true },
    { key: VRK.crates, build: buildCrates, box: B([112, 6, 0, 136, 28, 32]) },
    { key: VRK.cube(true), build: () => buildCube(true), box: B(VR.cube) },
    { key: VRK.corner, build: buildCorner, box: B([14, 76, 0, 24, 86, 19]) },
    { key: VRK.postA, build: GATE_PARTS.postA, box: B(GATE.postA) },
    { key: VRK.postB, build: GATE_PARTS.postB, box: B(GATE.postB) },
    { key: VRK.lintel, build: GATE_PARTS.lintel, box: B(GATE.lintel) },
  ],
};

export { FACE };
