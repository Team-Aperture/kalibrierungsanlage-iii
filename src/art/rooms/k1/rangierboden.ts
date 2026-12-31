/**
 * Art for chapter 1, place 5 – RANGIERBODEN. A loading floor with a powered 7 × 6
 * grid, waist-high barriers, charging contacts and the delivery lift. The hint desk
 * (three tiles long, one piece) is modelled in its four orientations around its
 * middle tile and moved as a whole; its filled heart and metal notch mark one end,
 * the outline heart the other.
 */

import { RB, gridCell, type Box3 } from '../../../content/rooms/k1.layout';
import { hash2 } from '../../../core/rng';
import { SPERRGUT } from '../../../game/puzzles/sperrgut';
import { barrier, buildShell, cardboard, concrete, crate, doorFrame, glass, heartField, lamp, lighting, panels, pipeShader, plates, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { bevel, darkPaint, hazard, seam, steel, stencil } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';

const { L, W, H } = RB;
const G = RB.grid;
const CELL = G.cell;

export const RB_LIGHTING: Record<string, LightingState> = {
  work: lighting('work', 0.34, [
    spot(152, 96, 108, [0, 0, -1], 170, 2.3, 'neutral', 0.9, 0.55),
    lamp(152, 96, 90, 200, 0.9, 'neutral'),
    lamp(184, 150, 50, 70, 0.6, 'neutral'),
    lamp(244, 30, 70, 110, 1.0, 'cold'),
    lamp(20, 96, 64, 100, 0.9, 'neutral'),
    lamp(200, 380, 120, 470, 0.5, 'cold', { wrap: 0.85 }),
  ]),
};

// ---------------------------------------------------------------------------
// Shell
// ---------------------------------------------------------------------------

const inGrid = (x: number, y: number) => x >= G.x0 && x < G.x0 + G.cols * CELL && y >= G.y0 && y < G.y0 + G.rows * CELL;

const floorShader: Shader = (f) => {
  const x = f.x;
  const y = f.y;
  concrete(f, 1301, 48);
  // Clearance markings around the powered floor.
  const gx0 = G.x0 - 3;
  const gy0 = G.y0 - 3;
  const gx1 = G.x0 + G.cols * CELL + 3;
  const gy1 = G.y0 + G.rows * CELL + 3;
  if (x > gx0 && x < gx1 && y > gy0 && y < gy1 && !inGrid(x, y)) {
    hazard(f, 6, 1302);
    return true;
  }
  if (inGrid(x, y)) {
    plates(f, CELL, 1303, 0.46);
    const cx = Math.floor((x - G.x0) / CELL);
    const cy = Math.floor((y - G.y0) / CELL);
    const px = x - G.x0 - cx * CELL;
    const py = y - G.y0 - cy * CELL;
    // Induction rings in each tile centre.
    const r = Math.hypot(px - CELL / 2, py - CELL / 2);
    if (Math.abs(r - 4.5) < 0.6) f.alb = 0.3;
    if (r < 1.2) {
      f.mat = M.GLASS;
      f.alb = 0.55;
    }
    if (hash2(cx, cy, 1304) > 0.8) f.alb -= 0.04;
    return true;
  }
  // Plan coordinates painted along the edges: 1…7 above, 1…6 to the left.
  for (let c = 1; c <= G.cols; c++) {
    const p = gridCell(c, 1);
    if (floorDigit(f, String(c), p.x - 1.5, G.y0 - 6)) return true;
  }
  for (let r = 1; r <= G.rows; r++) {
    const p = gridCell(1, r);
    if (floorDigit(f, String(r), G.x0 - 9, p.y + 2.5)) return true;
  }
  // The loop path behind the loading bay.
  if (y < 30 && y > 8 && x > 40) {
    if (Math.abs(y - 19) < 0.6 && hash2(Math.floor(x / 4), 0, 1305) > 0.4) {
      f.mat = M.PAPER;
      f.alb = 0.7;
    }
  }
  return true;
};

function floorDigit(f: Frag, ch: string, x0: number, y0: number): boolean {
  const lx = f.x - x0;
  const ly = y0 - f.y;
  if (lx < 0 || lx >= 3 || ly < 0 || ly >= 5) return false;
  if (!stencil({ ...f, tag: FACE.LEFT, u: lx, v: ly } as Frag, ch, 0, 5)) return false;
  f.mat = M.PAPER;
  f.alb = 0.75;
  return true;
}

const backShader: Shader = (f) => {
  const x = f.x;
  const z = f.z;
  const h = RB.hatch;
  if (x > h.x0 - 4 && x < h.x1 + 4 && z > h.z0 - 4 && z < h.z1 + 4) {
    hazard(f, 6, 1310);
    if (x < h.x0 - 3 || x > h.x1 + 3 || z < h.z0 - 3 || z > h.z1 + 3) f.alb = 0.2;
    return true;
  }
  if (sign(f, 'LADELUKE REGIE', h.x0 + 2, h.z1 + 12, 0.85)) return true;
  // Clear of the ceiling pipe: 5 in front of the wall at z 102, it covers the rows 93…101, where the text used to be.
  if (sign(f, 'RANGIERBODEN · ZUL. GESAMTGEWICHT 1 PULT', 16, 86, 0.85)) return true;
  panels(f, { seed: 1311, base: 0.46, dado: 26, rust: 0.18, top: H, w: 32 });
  return true;
};

const leftShader: Shader = (f) => {
  if (doorFrame(f, f.y, f.z, { a0: RB.gate.y0, a1: RB.gate.y1, h: RB.gate.h }, 'HALLE', W - RB.gate.y1 + 1)) return true;
  panels(f, { seed: 1312, base: 0.44, dado: 26, rust: 0.12, top: H, w: 24 });
  return true;
};

export function buildRangierBg(): Surface {
  const s = buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [
      { wall: 'left', a0: RB.gate.y0, a1: RB.gate.y1, z0: 0, z1: RB.gate.h, sill: true },
      { wall: 'back', a0: RB.hatch.x0, a1: RB.hatch.x1, z0: RB.hatch.z0, z1: RB.hatch.z1, depth: 10, open: true },
    ],
  });
  // Behind the hatch: a shaft towards the booth level, dim. A point 40 behind the wall is seen 40 further right
  // and 40 higher, so the backdrop stands that much to the left and lower: then it fills the view through the
  // opening (it used to hang beside the hatch, past the end of the wall, and left the opening empty).
  const back = 40;
  s.quad({ x: RB.hatch.x0 - back, y: -back, z: RB.hatch.z0 - back }, { x: RB.hatch.x1 - RB.hatch.x0, y: 0, z: 0 }, { x: 0, y: 0, z: RB.hatch.z1 - RB.hatch.z0 }, (f) => {
    darkPaint(f, 0.22, 1313);
    if (seam(f.v, 10, 1)) f.alb = 0.32;
    return true;
  }, FACE.LEFT);
  // Charging contacts where the desk stands at the start.
  const st = SPERRGUT.start;
  for (const c of [st.h, [(st.h[0] + st.d[0]) / 2, (st.h[1] + st.d[1]) / 2], st.d]) {
    const p = gridCell(c[0], c[1]);
    s.box(p.x - 5, p.y - 1, 0, p.x + 5, p.y + 1, 0.6, (f) => ((f.mat = M.COPPER), (f.alb = 0.75), true));
  }
  s.pipe('x', 0, L, 5, H - 10, 3.5, pipeShader(0.46, 1318));
  s.pipe('y', 0, W, 5, H - 16, 2.5, pipeShader(0.42, 1319));
  return s;
}

/**
 * The lift's two guide rails, on the right of the dock, up to the ceiling. Things of their own, not part of the
 * background: barriers, desk and player stand behind them and have to be drawn behind them.
 */
export const RAIL_BOXES: Box3[] = [RB.lift.y0 + 1, RB.lift.y1 - 4].map((y): Box3 => [RB.lift.x1 + 4, y, 0, RB.lift.x1 + 7, y + 3, H]);
export function buildRail(i: number): Surface {
  const [x0, y0, z0, x1, y1, z1] = RAIL_BOXES[i];
  const s = surfaceFor([RAIL_BOXES[i]]);
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    darkPaint(f, 0.5, 1314 + y0);
    if (f.z < 24 && f.tag !== FACE.TOP) hazard(f, 6, 1316);
    bevel(f, 0.25);
    return true;
  });
  return s;
}

// ---------------------------------------------------------------------------
// Barriers (plan obstacles), lift, hatch
// ---------------------------------------------------------------------------

export function barrierBox(cx: number, cy: number): Box3 {
  const p = gridCell(cx, cy);
  return [p.x - 6.5, p.y - 6.5, 0, p.x + 6.5, p.y + 6.5, 13];
}

export function buildBarrier(i: number): Surface {
  const [cx, cy] = SPERRGUT.obstacles[i];
  const b = barrierBox(cx, cy);
  const s = surfaceFor([b]);
  barrier(s, b, 1320 + i);
  return s;
}

export const LIFT_FRAMES = 6;
export const LIFT_BOX: Box3 = [RB.lift.x0, RB.lift.y0, 0, RB.lift.x1, RB.lift.y1, 3];

/**
 * Z0TTL-77's chalk heart on the platform (the lift's look text names it): only a rim, one pixel wide, on the
 * field where the desk's full heart has to end up.
 */
const CHALK_HEART = gridCell(SPERRGUT.dock.h[0], SPERRGUT.dock.h[1]);
function chalkHeart(f: Frag): boolean {
  const inside = (dx: number, dy: number) => heartField(((f.x - CHALK_HEART.x + dx) / 6.5) * 1.25, (-(f.y - CHALK_HEART.y + dy) / 6.5) * 1.25 + 0.1) < 0;
  return inside(0, 0) && !(inside(1, 0) && inside(-1, 0) && inside(0, 1) && inside(0, -1));
}

/**
 * Lift platform at height fraction k/LIFT_FRAMES; `slip` shows the shipping slip on its
 * back, `photo` the Lacknische photograph waiting in a clip (taken before the desk came).
 */
export function buildLift(k: number, slip: boolean, photo = false): Surface {
  const lf = RB.lift;
  const z = (k / LIFT_FRAMES) * (lf.top - 6);
  const s = surfaceFor([[lf.x0, lf.y0, z, lf.x1, lf.y1, z + 3], [lf.x0, lf.y0 - 3, z, lf.x1, lf.y0, z + 16]]);
  s.box(lf.x0, lf.y0, z, lf.x1, lf.y1, z + 3, (f) => {
    plates(f, 16, 1330, 0.52);
    if (f.tag !== FACE.TOP) hazard(f, 6, 1331);
    else if (chalkHeart(f)) {
      f.mat = M.PAPER;
      f.alb = 0.88;
    }
    return true;
  });
  // Back panel (rear guard) with the slip.
  s.box(lf.x0, lf.y0 - 2, z + 3, lf.x1, lf.y0, z + 14, (f) => {
    darkPaint(f, 0.44, 1332);
    if (f.tag === FACE.LEFT && slip && f.u > 30 && f.u < 40 && f.v > 3 && f.v < 10) {
      f.mat = M.PAPER;
      f.alb = Math.floor(f.v) % 2 ? 0.88 : 0.6;
    }
    if (f.tag === FACE.LEFT && photo && f.u > 8 && f.u < 17 && f.v > 2 && f.v < 10) {
      // A little white-rimmed print: warm sweep, a dark blob (the penguins), a pale cube.
      const rim = f.u < 9.5 || f.u > 15.5 || f.v < 3.5 || f.v > 8.5;
      if (rim) {
        f.mat = M.PAPER;
        f.alb = 0.92;
      } else if (f.u < 12) {
        f.mat = M.CLOTH_DARK;
        f.alb = 0.3;
      } else {
        f.mat = f.v > 6 ? M.RED_FLAT : M.PAPER;
        f.alb = f.v > 6 ? 0.7 : 0.75;
      }
    }
    if (f.tag === FACE.LEFT && photo && f.u > 11 && f.u < 14 && f.v >= 10 && f.v < 11.5) {
      f.mat = M.COPPER;
      f.alb = 0.8;
    }
    bevel(f, 0.2);
    return true;
  });
  return s;
}

export const HATCH_BOX: Box3 = [RB.hatch.x0, -2, RB.hatch.z0, RB.hatch.x1, 1, RB.hatch.z1];
/** The hatch: closed roller shutter, or rolled up (view into the shaft). */
export function buildHatch(open: boolean): Surface {
  const h = RB.hatch;
  const s = surfaceFor([HATCH_BOX]);
  const z0 = open ? h.z1 - 4 : h.z0;
  s.box(h.x0, -1.5, z0, h.x1, 0.5, h.z1, (f) => {
    steel(f, 0.54, 1340);
    if (f.tag === FACE.LEFT && seam(f.v, 3, 0.8)) f.alb -= 0.15;
    return true;
  });
  return s;
}

export const RB_CRATES: Box3[] = [
  [232, 152, 0, 256, 176, 20],
  [240, 156, 20, 254, 170, 30],
  [30, 150, 0, 46, 166, 12],
];
export function buildRbCrates(part: 0 | 1 = 0): Surface {
  if (part === 1) {
    const s = surfaceFor([RB_CRATES[2]]);
    cardboard(s, RB_CRATES[2], 1352);
    return s;
  }
  const s = surfaceFor([RB_CRATES[0], RB_CRATES[1]]);
  crate(s, RB_CRATES[0], 1350, 'RÜCKLÄUFER');
  cardboard(s, RB_CRATES[1], 1351);
  return s;
}

// ---------------------------------------------------------------------------
// The desk
// ---------------------------------------------------------------------------

export type DeskDir = 'E' | 'W' | 'S' | 'N';

/** Direction from D to H in world terms. */
export function deskDir(h: readonly number[], d: readonly number[]): DeskDir {
  if (h[0] > d[0]) return 'E';
  if (h[0] < d[0]) return 'W';
  return h[1] > d[1] ? 'S' : 'N';
}

const DESK_H = 18;
const DESK_HALF_W = 6.5;

/** Box of a desk whose middle tile centre is at (0, 0). */
export function deskLocalBox(dir: DeskDir): Box3 {
  const along = 23;
  if (dir === 'E' || dir === 'W') return [-along, -DESK_HALF_W, 0, along, DESK_HALF_W, DESK_H + 8];
  return [-DESK_HALF_W, -along, 0, DESK_HALF_W, along, DESK_H + 8];
}

/** World point the desk sprites are modelled (and lit) at: the middle of the powered floor. */
export const DESK_C = { x: G.x0 + (G.cols * CELL) / 2, y: G.y0 + (G.rows * CELL) / 2 };

/**
 * Builds the desk with its middle tile at DESK_C. `dir` points from the D end to the
 * H end. Filled heart, notch and microphone on H; outline heart and bell towards D.
 * In game the texture is shifted by the projected offset from DESK_C.
 */
/**
 * The hint desk. `clip` adds the little picture clip on the operator's edge (only once
 * the desk stands in the Regie): empty, or holding the Lacknische photo. `plate` adds the
 * test's nameplate there (after the live test).
 */
export function buildDesk(dir: DeskDir, z0 = 0, c: { x: number; y: number } = DESK_C, clip?: 'empty' | 'photo', plate = false): Surface {
  const cx = c.x;
  const cy = c.y;
  const lb = deskLocalBox(dir);
  const s = surfaceFor([[lb[0] + cx, lb[1] + cy, z0, lb[3] + cx, lb[4] + cy, z0 + lb[5]]]);
  const ax = dir === 'E' ? 1 : dir === 'W' ? -1 : 0;
  const ay = dir === 'S' ? 1 : dir === 'N' ? -1 : 0;
  const zt = z0 + DESK_H;
  const lx = (f: Frag) => f.x - cx;
  const ly = (f: Frag) => f.y - cy;
  // Wheels.
  for (const t of [-18, 18]) for (const side of [-1, 1]) {
    const wx = ax !== 0 ? t : side * (DESK_HALF_W - 1.5);
    const wy = ax !== 0 ? side * (DESK_HALF_W - 1.5) : t;
    s.cylV(cx + wx, cy + wy, 1.8, z0, z0 + 2.4, (f) => ((f.mat = M.RUBBER), (f.alb = 0.2), true));
  }
  // Body: pale enamel, a heart on each end.
  s.box(lb[0] + 1 + cx, lb[1] + 1 + cy, z0 + 2.4, lb[3] - 1 + cx, lb[4] - 1 + cy, zt - 2, (f) => {
    f.mat = M.COLD;
    f.alb = 0.8 - hash2(Math.floor(f.u), Math.floor(f.v), 1360) * 0.05;
    const endFace = ax !== 0 ? f.tag === FACE.RIGHT && Math.abs(lx(f)) > 21 : f.tag === FACE.LEFT && Math.abs(ly(f)) > 21;
    if (endFace) {
      const atH = ax !== 0 ? Math.sign(lx(f)) === ax : Math.sign(ly(f)) === ay;
      // The same heart on both ends: filled on H, on D only its rim, one pixel wide (it used to be a band around
      // the heart that came out as a solid blob, bigger than the filled one).
      const inside = (du: number, dv: number) => heartField(((f.u + du - f.w / 2) / (f.w / 2)) * 1.35, ((f.v + dv - f.h / 2) / (f.h / 2)) * 1.35) < 0;
      if (inside(0, 0) && (atH || !(inside(1, 0) && inside(-1, 0) && inside(0, 1) && inside(0, -1)))) {
        f.mat = M.RED_PAINT;
        f.alb = atH ? 0.85 : 0.72;
      }
      if (atH && f.v > f.h - 3 && Math.abs(f.u - f.w / 2) < 1.5) {
        f.mat = M.STEEL;
        f.alb = 0.1;
      }
    } else if (f.tag !== FACE.TOP) {
      if (f.v < 2) f.alb = 0.45;
      if (seam(f.u, 15.33, 0.8)) f.alb -= 0.18;
    }
    bevel(f, 0.2);
    return true;
  });
  // Top.
  s.box(lb[0] + cx, lb[1] + cy, zt - 2, lb[3] + cx, lb[4] + cy, zt, (f) => {
    steel(f, 0.66, 1361);
    if (f.tag === FACE.TOP) {
      const along = ax !== 0 ? lx(f) * ax : ly(f) * ay;
      const across = ax !== 0 ? ly(f) : lx(f);
      if (Math.abs(along + 4) < 6 && Math.abs(across) < 3.5) {
        f.mat = M.PAPER;
        f.alb = 0.78;
      }
      if (along > 21 && Math.abs(across) < 1.2) f.alb = 0.1;
    }
    bevel(f, 0.3);
    return true;
  });
  // Brass bell towards the D end; gooseneck microphone on the H end.
  const bx = cx - ax * 13;
  const by = cy - ay * 13;
  s.cylV(bx, by, 2.4, zt, zt + 2.6, (f) => ((f.mat = M.COPPER), (f.alb = f.tag === TAG.CYL_TOP ? 0.95 : 0.7), true));
  s.point(bx, by, zt + 3.4, M.COPPER, 1);
  const mx = cx + ax * 18;
  const my = cy + ay * 18;
  for (let t = 0; t < 7; t += 0.4) s.point(mx - ax * t * 0.4, my - ay * t * 0.4, zt + t, M.STEEL, 0.6);
  s.box(mx - ax * 3 - 1, my - ay * 3 - 1, zt + 6.5, mx - ax * 3 + 1, my - ay * 3 + 1, zt + 8, (f) => ((f.mat = M.RUBBER), (f.alb = 0.25), true));
  if (clip && ax !== 0) {
    // Picture clip on the far (operator) edge, between bell and plate area.
    const px = cx - ax * 5;
    const py = cy - (DESK_HALF_W - 1.4);
    s.box(px - 0.6, py - 0.6, zt, px + 0.6, py + 0.6, zt + 1.6, (f) => ((f.mat = M.STEEL), (f.alb = 0.3), true));
    if (clip === 'photo') {
      s.box(px - 3.2, py - 0.3, zt + 1.2, px + 3.2, py + 0.3, zt + 6.2, (f) => {
        const rim = f.u < 0.9 || f.u > f.w - 0.9 || f.v < 0.9 || f.v > f.h - 0.9;
        if (rim || f.tag === FACE.TOP) {
          f.mat = M.PAPER;
          f.alb = 0.9;
        } else if (f.u < f.w * 0.45) {
          f.mat = M.CLOTH_DARK;
          f.alb = 0.28;
        } else {
          f.mat = f.v < f.h / 2 ? M.PAPER : M.RED_FLAT;
          f.alb = 0.72;
        }
        return true;
      });
    }
    // The clip's brass jaws on top.
    s.box(px - 1, py - 0.5, zt + (clip === 'photo' ? 5.6 : 1.4), px + 1, py + 0.5, zt + (clip === 'photo' ? 6.8 : 2.6), (f) => ((f.mat = M.COPPER), (f.alb = 0.8), true));
  }
  if (plate && ax !== 0) {
    // The test's nameplate, set down at the operator's edge near the H end: a pale card with one dark line for
    // the name. (In the Regie the desk's other edge is hidden behind the display sill and its birds.)
    const nx = cx + ax * 16.5;
    const ny = cy - (DESK_HALF_W - 1.5);
    s.box(nx - 4.5, ny - 0.4, zt, nx + 4.5, ny + 0.4, zt + 3.5, (f) => {
      f.mat = M.PAPER;
      f.alb = 0.94;
      if (f.tag === FACE.LEFT && f.v > 1.2 && f.v < 2.3 && f.u > 1.5 && f.u < f.w - 1.5) {
        f.mat = M.STEEL_DARK;
        f.alb = 0.15;
      }
      return true;
    });
  }
  return s;
}

/** Screen offset of a desk sprite whose middle tile centre is at (x, y), z. */
export function deskOffset(x: number, y: number, z = 0): { dx: number; dy: number } {
  const wx = x - DESK_C.x;
  const wy = y - DESK_C.y;
  return { dx: wx - wy, dy: (wx + wy) / 2 - z };
}

/** Ghost of the folding safety frame (3 × 3) used for pivots, as a flat floor decal. */
export function frameGlass(f: Frag): void {
  glass(f, true, 0.4);
}

export const RBK = {
  bg: 'rb.bg',
  barrier: (i: number) => `rb.barrier.${i}`,
  lift: (k: number, slip: boolean, photo = false) => `rb.lift.${k}${slip ? '.slip' : ''}${photo ? '.photo' : ''}`,
  hatch: (o: boolean) => `rb.hatch.${o ? 'open' : 'shut'}`,
  rail: (i: number) => `rb.rail.${i}`,
  crates: 'rb.crates',
  carton: 'rb.carton',
  desk: (d: DeskDir) => `rb.desk.${d}`,
  deskUp: (d: DeskDir) => `rb.desk.${d}.lift`,
} as const;

export function rangierJobs(): BakeJob[] {
  const j: BakeJob[] = [
    { key: RBK.bg, build: buildRangierBg },
    { key: RBK.hatch(false), build: () => buildHatch(false) },
    { key: RBK.hatch(true), build: () => buildHatch(true) },
    { key: RBK.crates, build: () => buildRbCrates(0) },
    { key: RBK.carton, build: () => buildRbCrates(1) },
  ];
  RAIL_BOXES.forEach((_b, i) => j.push({ key: RBK.rail(i), build: () => buildRail(i) }));
  SPERRGUT.obstacles.forEach((_o, i) => j.push({ key: RBK.barrier(i), build: () => buildBarrier(i) }));
  for (let k = 0; k <= LIFT_FRAMES; k++) for (const slip of [false, true]) j.push({ key: RBK.lift(k, slip), build: () => buildLift(k, slip) });
  j.push({ key: RBK.lift(0, false, true), build: () => buildLift(0, false, true) });
  for (const d of ['E', 'W', 'S', 'N'] as DeskDir[]) j.push({ key: RBK.desk(d), build: () => buildDesk(d) });
  return j;
}

const B = (b: Box3) => b as number[];
const shift = (b: Box3, x: number, y: number): number[] => [b[0] + x, b[1] + y, b[2], b[3] + x, b[4] + y, b[5]];
export const PREVIEW = {
  lighting: RB_LIGHTING,
  items: () => {
    const items: Array<{ key: string; build: () => Surface; box?: number[]; bg?: boolean }> = [
      { key: RBK.bg, build: buildRangierBg, bg: true },
      { key: 'lift', build: () => buildLift(0, false), box: B(LIFT_BOX) },
      { key: 'hatch', build: () => buildHatch(false), box: B(HATCH_BOX) },
      { key: 'crates', build: () => buildRbCrates(0), box: B([232, 152, 0, 256, 176, 30]) },
      { key: 'carton', build: () => buildRbCrates(1), box: B(RB_CRATES[2]) },
      { key: 'desk', build: () => buildDesk(deskDir([5, 3], [3, 3])), box: shift(deskLocalBox('E'), DESK_C.x, DESK_C.y) },
    ];
    RAIL_BOXES.forEach((b, i) => items.push({ key: `rail${i}`, build: () => buildRail(i), box: B(b) }));
    SPERRGUT.obstacles.forEach((o, i) => items.push({ key: `bar${i}`, build: () => buildBarrier(i), box: B(barrierBox(o[0], o[1])) }));
    return items;
  },
};
