/**
 * Art for chapter 1, place 7 – HAUSPOST. The internal mail room: an overhead rail
 * along the back wall, pigeonholes (one of them addressed to the player), a sorting
 * table with six tray positions for "Die letzte Reihe", a dead rail spur and the
 * stairs door up to the Regie.
 */

import { HP, type Box3 } from '../../../content/rooms/k1.layout';
import { hash2 } from '../../../core/rng';
import { buildShell, cardboard, doorFrame, lamp, lighting, panels, pipeShader, plates, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { bevel, darkPaint, seam, steel } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';

const { L, W, H } = HP;

export const HP_LIGHTING: Record<string, LightingState> = {
  work: lighting('work', 0.34, [
    spot(104, 72, 88, [0, 0, -1], 150, 2.0, 'neutral', 0.9, 0.55),
    lamp(104, 72, 70, 170, 0.7, 'neutral'),
    lamp(20, 108, 60, 80, 0.8, 'amber'),
    lamp(189, 20, 56, 80, 0.8, 'cold'),
    lamp(200, 360, 120, 440, 0.45, 'cold', { wrap: 0.85 }),
  ]),
};

const floorShader: Shader = (f) => {
  plates(f, 24, 1501, 0.42);
  // Worn walking line from the door to the table and on to the Regie door.
  const onPath = (Math.abs(f.y - 64) < 6 && f.x < 76) || (Math.abs(f.x - 189) < 6 && f.y < 70) || (f.x > 136 && f.x < 195 && Math.abs(f.y - 64) < 6);
  if (onPath) f.alb += 0.05;
  // Six numbered tray marks under the table edge.
  for (let i = 0; i < 6; i++) {
    const x = 77 + i * 10;
    if (f.y > 86 && f.y < 89 && Math.abs(f.x - x) < 3) {
      f.mat = M.PAPER;
      f.alb = 0.7;
    }
  }
  return true;
};

const backShader: Shader = (f) => {
  const x = f.x;
  const z = f.z;
  if (doorFrame(f, x, z, { a0: HP.regie.x0, a1: HP.regie.x1, h: HP.regie.h }, 'REGIE', HP.regie.x0 + 1)) return true;
  // Wall slot where the rail enters.
  if (x > 4 && x < 24 && z > 24 && z < 40) {
    f.mat = M.STEEL_DARK;
    f.alb = x < 6 || x > 22 || z < 26 || z > 38 ? 0.5 : 0.08;
    return true;
  }
  if (sign(f, 'HAUSPOST', 30, 84, 0.9)) return true;
  if (sign(f, 'EINWURF', 2, 48, 0.7)) return true;
  // Notice board: route chart.
  if (x > 120 && x < 168 && z > 44 && z < 70) {
    f.mat = M.WOOD;
    f.alb = 0.5;
    if (x > 122 && x < 166 && z > 46 && z < 68) {
      f.mat = M.PAPER;
      f.alb = 0.78;
      const lx = x - 122;
      const lz = z - 46;
      // A little route map: hall in the middle, rooms around it.
      if ((Math.abs(lz - 11) < 0.5 && lx > 4 && lx < 40) || (Math.abs(lx - 22) < 0.5 && lz > 3 && lz < 19)) {
        f.mat = M.RED_FLAT;
        f.alb = 0.75;
      }
      for (const [px, pz] of [[4, 11], [40, 11], [22, 3], [22, 19]]) {
        if (Math.abs(lx - px) < 2 && Math.abs(lz - pz) < 1.6) {
          f.mat = M.STEEL_DARK;
          f.alb = 0.25;
        }
      }
    }
    return true;
  }
  panels(f, { seed: 1502, base: 0.5, dado: 24, rust: 0.08, top: H, w: 28 });
  return true;
};

const leftShader: Shader = (f) => {
  if (doorFrame(f, f.y, f.z, { a0: HP.door.y0, a1: HP.door.y1, h: HP.door.h }, 'HALLE', W - HP.door.y1 + 1)) return true;
  if (f.y > 112 && f.y < 128 && f.z > 34 && f.z < 44 && sign(f, 'STILLGELEGT', 2, 42, 0.8)) return true;
  panels(f, { seed: 1503, base: 0.48, dado: 24, rust: 0.12, top: H, w: 24 });
  return true;
};

export function buildPostBg(): Surface {
  const s = buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [
      { wall: 'left', a0: HP.door.y0, a1: HP.door.y1, z0: 0, z1: HP.door.h, sill: true },
      { wall: 'back', a0: HP.regie.x0, a1: HP.regie.x1, z0: 0, z1: HP.regie.h, sill: true },
    ],
  });
  // Overhead rail along the back wall with brackets.
  const r = HP.rail;
  s.pipe('x', 4, r.x1, r.y, r.z, 1.9, pipeShader(0.72, 1504));
  for (let x = 30; x < r.x1; x += 34) {
    s.box(x - 1, 0, r.z + 1, x + 1, r.y, r.z + 3, (f) => (steel(f, 0.5, 1505), true));
  }
  // Dead spur on the left wall with a buffer stop.
  const d = HP.dead;
  s.pipe('x', 0, 28, d.y, d.z, 1.4, pipeShader(0.4, 1506));
  s.box(28, d.y - 3, d.z - 3, 31, d.y + 3, d.z + 3, (f) => {
    darkPaint(f, 0.5, 1507);
    if (f.tag !== FACE.TOP) {
      f.mat = M.HAZARD;
      f.alb = Math.floor((f.u + f.v) / 2) % 2 ? 0.8 : 0.2;
    }
    return true;
  });
  // Stairs going up behind the Regie door.
  const g = HP.regie;
  for (let i = 0; i < 6; i++) {
    s.box(g.x0, -10 - i * 6, 0, g.x1, -4 - i * 6, 6 + i * 6, (f) => (darkPaint(f, 0.3 + i * 0.02, 1508), f.tag === FACE.TOP && f.v < 1 && (f.alb = 0.5), true));
  }
  return s;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export const PIGEON_BOX: Box3 = HP.pigeon;
/** Pigeonholes on the left wall, 4 rows × 5 columns; one addressed "AN: ▒▒-III". */
export function buildPigeonholes(): Surface {
  const b = HP.pigeon;
  const s = surfaceFor([b]);
  const rows = 4;
  const cols = 5;
  const cw = (b[4] - b[1]) / cols;
  const rh = (b[5] - b[2]) / rows;
  s.box(b[0], b[1], b[2], b[3], b[4], b[5], (f) => {
    f.mat = M.WOOD;
    f.alb = 0.52;
    if (f.tag === FACE.RIGHT) {
      const c = Math.floor((b[4] - f.y) / cw);
      const r = Math.floor((f.z - b[2]) / rh);
      const lu = (b[4] - f.y) - c * cw;
      const lv = f.z - b[2] - r * rh;
      if (lu > 1 && lu < cw - 1 && lv > 1 && lv < rh - 2.5) {
        f.mat = M.WOOD;
        f.alb = 0.14;
        // Letters in some cubbies.
        if (hash2(c, r, 1510) > 0.45 && lv < 4 && lu > 2 && lu < cw - 2) {
          f.mat = M.PAPER;
          f.alb = 0.7;
        }
      }
      if (lv >= rh - 2.5 && lv < rh - 0.5 && lu > 2 && lu < cw - 2) {
        f.mat = M.PAPER;
        f.alb = r === 2 && c === 2 ? 0.95 : 0.6;
        if (r === 2 && c === 2 && Math.floor(lu) % 2 === 0) f.alb = 0.4;
      }
    }
    bevel(f, 0.2);
    return true;
  });
  return s;
}

export const TABLE_BOX: Box3 = HP.table;
/** The sorting table: six tray positions in a row, numbered, plus a side ledger. */
export function buildSortTable(): Surface {
  const b = HP.table;
  const s = surfaceFor([b]);
  for (const [x, y] of [[b[0] + 2, b[1] + 2], [b[3] - 4, b[1] + 2], [b[0] + 2, b[4] - 4], [b[3] - 4, b[4] - 4]]) {
    s.box(x, y, 0, x + 2, y + 2, b[5] - 2, (f) => (steel(f, 0.45, 1520), true));
  }
  s.box(b[0], b[1], b[5] - 2, b[3], b[4], b[5], (f) => {
    f.mat = M.WOOD;
    f.alb = 0.56;
    if (f.tag === FACE.TOP) {
      const i = Math.floor((f.x - b[0] - 2) / 10);
      const lx = f.x - b[0] - 2 - i * 10;
      const ly = f.y - b[1];
      if (i >= 0 && i < 6 && lx > 0.8 && lx < 9.2 && ly > 6 && ly < 18) {
        f.mat = M.STEEL;
        f.alb = Math.abs(lx - 5) > 3.4 || ly < 7 || ly > 17 ? 0.55 : 0.34;
      }
      if (i >= 0 && i < 6 && ly > 19 && ly < 22.5 && lx > 3.5 && lx < 6.5) {
        f.mat = M.PAPER;
        f.alb = 0.8;
      }
    } else if (f.v > 0.8) f.alb = 0.42;
    return true;
  });
  return s;
}

export const SACKS_BOX: Box3 = [150, 104, 0, 180, 128, 16];
export function buildSacks(): Surface {
  const s = surfaceFor([SACKS_BOX]);
  for (const [x, y, r, h] of [[158, 114, 7, 14], [170, 118, 6, 11], [164, 124, 5, 9]]) {
    s.cylV(x, y, r, 0, h, (f) => {
      f.mat = M.CLOTH;
      f.alb = 0.5 + Math.sin(f.u * 0.9) * 0.06;
      if (f.tag === TAG.CYL_SIDE && f.v > h - 3) f.alb = 0.4;
      if (f.tag === TAG.CYL_SIDE && Math.abs(f.v - h * 0.5) < 1.2 && f.u % 18 < 6) {
        f.mat = M.RED_FLAT;
        f.alb = 0.7;
      }
      return true;
    });
  }
  return s;
}

export const CARTON_BOX: Box3 = [196, 96, 0, 216, 116, 14];
export function buildCartons(): Surface {
  const s = surfaceFor([CARTON_BOX, [200, 100, 14, 212, 112, 22]]);
  cardboard(s, CARTON_BOX, 1530);
  cardboard(s, [200, 100, 14, 212, 112, 22], 1531);
  return s;
}

/** Rail carriage (empty), hanging from the rail; the slung tray is a separate sprite. */
export const CARRIAGE_BOX: Box3 = [0, 0, 18, 10, 12, 30];
export function buildCarriage(): Surface {
  const s = surfaceFor([[-5, HP.rail.y - 6, HP.rail.z - 14, 5, HP.rail.y + 6, HP.rail.z + 2]]);
  const y = HP.rail.y;
  const z = HP.rail.z;
  s.box(-3, y - 1.5, z - 1, 3, y + 1.5, z + 2, (f) => (darkPaint(f, 0.4, 1540), bevel(f, 0.3), true));
  s.box(-0.6, y - 0.6, z - 10, 0.6, y + 0.6, z - 1, (f) => (steel(f, 0.6, 1541), true));
  s.box(-5, y - 5, z - 13, 5, y + 5, z - 10, (f) => {
    steel(f, 0.62, 1542);
    if (f.tag !== FACE.TOP && seam(f.u, 5, 0.6)) f.alb -= 0.15;
    return true;
  });
  return s;
}

export const HPK = {
  bg: 'hp.bg',
  pigeon: 'hp.pigeon',
  table: 'hp.table',
  sacks: 'hp.sacks',
  cartons: 'hp.cartons',
  carriage: 'hp.carriage',
} as const;

export function postJobs(): BakeJob[] {
  return [
    { key: HPK.bg, build: buildPostBg },
    { key: HPK.pigeon, build: buildPigeonholes },
    { key: HPK.table, build: buildSortTable },
    { key: HPK.sacks, build: buildSacks },
    { key: HPK.cartons, build: buildCartons },
    { key: HPK.carriage, build: buildCarriage },
  ];
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: HP_LIGHTING,
  items: () => [
    { key: HPK.bg, build: buildPostBg, bg: true },
    { key: HPK.pigeon, build: buildPigeonholes, box: B(PIGEON_BOX) },
    { key: HPK.table, build: buildSortTable, box: B(TABLE_BOX) },
    { key: HPK.sacks, build: buildSacks, box: B(SACKS_BOX) },
    { key: HPK.cartons, build: buildCartons, box: B([196, 96, 0, 216, 116, 22]) },
  ],
};

export type { Frag };
