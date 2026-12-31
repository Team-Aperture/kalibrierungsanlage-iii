/**
 * Art for chapter 3, place 6 – Raum 4, KULISSE. A point-and-click adventure, built as a
 * stage set: a painted harbour at night, waves of plywood, a moon on two strings, and in
 * front of it the desk from which somebody used to give the verbs.
 */

import { KU, type Box3 } from '../../../content/rooms/k3.layout';
import { fbm, hash2 } from '../../../core/rng';
import { egg, eggBox } from '../../archiv';
import { buildShell, crate, lamp, lighting, planks, sign, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';

const { L, W, H } = KU;
const st = KU.stage;
const base = [
  spot(170, 150, 120, [0, -0.72, -0.69], 230, 1.7, 'neutral', 0.9, 0.55),
  spot(236, 150, 120, [0, -0.72, -0.69], 220, 1.3, 'cold', 0.92, 0.6),
  lamp(KU.lantern.x, KU.lantern.y, KU.lantern.z, 78, 2.0, 'amber'),
  lamp(124, 30, 46, 50, 1.5, 'amber'),
  lamp(144, 156, 48, 90, 1.2, 'amber'),
  lamp(20, 140, 60, 90, 0.8, 'neutral'),
  lamp(236, 190, 80, 130, 1.5, 'neutral', { wrap: 0.7 }),
  spot(40, 60, 124, [-0.55, -0.2, -0.8], 150, 1.6, 'red', 0.86, 0.5),
];
export const KU_LIGHTING: Record<string, LightingState> = { an: lighting('an', 0.3, base) };

const floorShader: Shader = (f) => {
  planks(f, 3701, 60, 0.36);
  f.alb = 0.3 + (fbm(f.x * 0.04, f.y * 0.3, 3702, 2) - 0.5) * 0.16;
  if (Math.floor(f.y) % 12 === 0) f.alb = 0.14;
  // Chalk marks: where everybody has to stand.
  for (const [x, y] of [[150, 112], [172, 116], [128, 116]] as const) {
    const u = f.x - x;
    const v = f.y - y;
    // Drawn along the planks and across them: seen from the camera that is an X. (An X drawn on the floor
    // itself comes out as one upright stroke.)
    if ((Math.abs(u) < 0.9 || Math.abs(v) < 0.9) && Math.abs(u) < 4 && Math.abs(v) < 4) {
      f.mat = M.PAPER;
      f.alb = 0.75;
    }
  }
  return true;
};

/** The painted backdrop: night, stars, far-off islands, a sea of brush strokes. */
const backdrop = (f: Frag): void => {
  const u = f.x - st.x0;
  const v = f.z;
  f.mat = M.COLD;
  const sky = 0.2 + (v - 40) * 0.0022 + (fbm(u * 0.03, v * 0.06, 3710, 3) - 0.5) * 0.16;
  f.alb = sky;
  if (v > 54) {
    if (hash2(Math.floor(u / 2), Math.floor(v / 2), 3711) > 0.985) {
      f.mat = M.PAPER;
      f.alb = 1;
    }
    return;
  }
  const island = 54 - Math.abs(u - 176) * 0.32 + fbm(u * 0.12, 2, 3712, 2) * 7;
  const island2 = 50 - Math.abs(u - 60) * 0.18 + fbm(u * 0.1, 5, 3713, 2) * 6;
  if (v > 40 && v < Math.max(island, island2)) {
    f.mat = M.STEEL_DARK;
    f.alb = 0.18;
    // Three lit windows on an island nobody ever gets to.
    if (Math.abs(v - 43) < 1 && [170, 175, 183].some((w) => Math.abs(u - w) < 1)) f.emi = C.AMBER;
    return;
  }
  if (v < 41) {
    const wave = Math.sin(u * 0.4 + Math.floor(v / 5) * 2.2) * 1.4;
    f.alb = 0.26 + (Math.floor((v + wave) / 2.5) % 2 ? 0.12 : 0);
    // The moon's road on the water.
    if (Math.abs(f.x - KU.moon.x) < 4 + (41 - v) * 0.3 && Math.floor(v + wave) % 5 < 2) {
      f.mat = M.PAPER;
      f.alb = 0.8;
    }
  }
};

const backShader: Shader = (f) => {
  if (f.x > st.x0 + 3 && f.z > 6 && f.z < 116) {
    backdrop(f);
    // Bottom batten and the seams of the canvas.
    if (Math.abs((f.x - st.x0) % 77) < 0.7) f.alb *= 0.6;
    return true;
  }
  darkPaint(f, 0.3, 3720);
  f.alb = 0.26 + (Math.floor(f.x / 9 + Math.floor(f.z / 5) * 0.5) + Math.floor(f.z / 5)) % 2 * 0.05;
  if (f.z > 116) f.alb = 0.14;
  return true;
};
const leftShader: Shader = (f) => {
  // Curtain on the stage side, brick on the other.
  if (f.y < st.y1 + 4) {
    f.mat = M.RED_PAINT;
    f.alb = 0.34 + Math.sin(f.y * 0.9) * 0.16;
    if (f.z < 9 || f.z > 110) {
      f.mat = M.COPPER;
      f.alb = 0.5;
    }
    return true;
  }
  if (sign(f, 'RUHE BITTE', 6, 86, 0.9)) return true;
  if (sign(f, 'AUFNAHME', 10, 78, 0.9, M.RED_FLAT)) return true;
  darkPaint(f, 0.3, 3730);
  const row = Math.floor(f.z / 6);
  if (f.z % 6 < 0.8 || (f.y + (row % 2) * 7) % 14 < 0.8) f.alb = 0.16;
  return true;
};

export function buildKulisseBg(): Surface {
  const d = KU.door;
  const s = buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [{ wall: 'left', a0: d.y0, a1: d.y1, z0: 0, z1: d.h, arch: true }],
  });
  // The stage.
  const deck: Shader = (f) => {
    planks(f, 3740, 40, 0.5);
    if (f.tag === FACE.TOP) f.alb = 0.44 + (fbm(f.x * 0.05, f.y * 0.4, 3741, 2) - 0.5) * 0.18 - (Math.floor(f.y) % 9 === 0 ? 0.2 : 0);
    else {
      f.mat = M.RED_PAINT;
      f.alb = 0.4 + Math.sin(f.u * 0.8) * 0.12;
      // Footlights.
      if (f.tag === FACE.LEFT && f.u % 26 > 11 && f.u % 26 < 16 && f.v > 4.4 && f.v < 7) f.emi = C.AMBER;
    }
    return true;
  };
  s.box(st.x0, 0, 0, st.x1, st.y1, st.z, deck);
  const t = KU.steps;
  s.box(t.x0, t.y0, 0, t.x1, t.y1 - 6, 5.4, (f) => (planks(f, 3742, 30, 0.6), bevel(f, 0.3), true));
  s.box(t.x0, t.y1 - 6, 0, t.x1, t.y1, 2.7, (f) => (planks(f, 3743, 30, 0.56), bevel(f, 0.3), true));
  // The moon, its strings, and the hook they hang from.
  const m = KU.moon;
  for (const dx of [-7, 7]) for (let z = m.z + 9; z < H; z += 1) s.point(m.x + dx, 5, z, M.PAPER, 0.5);
  s.quad({ x: m.x - m.r, y: 4, z: m.z - m.r }, { x: 2 * m.r, y: 0, z: 0 }, { x: 0, y: 0, z: 2 * m.r }, (f) => {
    const u = f.u - m.r;
    const v = f.v - m.r;
    const d = Math.hypot(u, v);
    if (d > m.r) return false;
    f.mat = M.PAPER;
    f.emi = d > m.r - 1.4 ? C.PEACH : C.WHITE;
    if (Math.hypot(u + 4, v - 3) < 2.6 || Math.hypot(u - 4, v + 4) < 3.2 || Math.hypot(u - 3, v - 6) < 1.6) f.emi = C.PEACH;
    // Someone has drawn a small face, in pencil.
    if ((Math.abs(v - 1) < 0.6 && (Math.abs(u + 3) < 0.7 || Math.abs(u - 2) < 0.7)) || (Math.abs(v + 3) < 0.6 && Math.abs(u) < 2)) f.emi = C.S6;
    return true;
  }, FACE.LEFT);
  return s;
}

export const TAVERN_BOX: Box3 = KU.tavern;
/** ZUR FLAUTE: a front of plywood, propped up from behind. */
export function buildTavern(): Surface {
  const [x0, y0, z0, x1, y1, z1] = KU.tavern;
  const s = surfaceFor([[x0 - 6, y0 - 4, z0, x1 + 10, y1 + 6, z1 + 6]]);
  const w = x1 - x0;
  s.box(x0, y1 - 3, z0, x1, y1, z1 - 8, (f) => {
    planks(f, 3750, 50, 0.46);
    if (f.tag !== FACE.LEFT) return true;
    const u = f.u;
    const v = f.v;
    // Half-timbering, a door, two windows, a crooked sign.
    if (Math.floor(v) % 6 === 0) f.alb -= 0.14;
    if (u > 4 && u < 20 && v < 32) {
      f.mat = M.GREEN_PAINT;
      f.alb = u < 5.4 || u > 18.6 || v > 30.6 ? 0.2 : 0.55;
      if (Math.hypot(u - 16, v - 15) < 1.2) {
        f.mat = M.COPPER;
        f.alb = 1;
      }
    } else if ((u > 26 && u < 46 && v > 12 && v < 30) || (u > 8 && u < 20 && v > 44 && v < 58) || (u > 30 && u < 42 && v > 44 && v < 58)) {
      f.mat = M.GLASS;
      f.alb = 0.5;
      const g = Math.floor(u) % 6 === 2 || Math.floor(v) % 7 === 3;
      f.emi = g ? C.BR2 : v < 30 && Math.abs(u - 36) < 3 && v < 24 ? C.BR3 : C.AMBER;
    }
    if (v > 34 && v < 42 && u > 3 && u < w - 3) {
      f.mat = M.WOOD;
      f.alb = 0.2;
      // The board keeps its own dark colour, or the lantern paints it as amber as the letters. The letters
      // start two units under its upper edge: they step up to their right and need that room.
      f.emi = C.BR1;
      if (sign(f, 'ZUR FLAUTE', 6, 39, 1, M.AMBER_FLAT)) f.emi = C.AMBER;
    }
    return true;
  });
  // Roof, cut from one sheet, with a chimney that is painted smoke.
  for (let i = 0; i < 10; i++) s.box(x0 - 4 + i * 1.8, y1 - 2, z1 - 8 + i * 1.6, x1 + 4 - i * 1.8, y1 + 2 - i * 0.2, z1 - 6.2 + i * 1.6, (f) => ((f.mat = M.RED_PAINT), (f.alb = 0.4 + (Math.floor(f.u / 4 + i * 0.5) % 2) * 0.12), true));
  // Prop behind it.
  s.box(x1, y0, z0, x1 + 3, y1 - 3, z0 + 40, (f) => (f.v > 40 - f.u * 3 ? false : (planks(f, 3751, 20, 0.3), true)));
  return s;
}

export const BOAT_BOX: Box3 = [KU.boat[0], KU.boat[1], KU.boat[2], KU.boat[3], KU.boat[4], 20];
export function buildBoat(): Surface {
  const [x0, y0, z0, x1, y1] = KU.boat;
  const s = surfaceFor([[x0 - 4, y0, z0, x1 + 4, y1 + 2, 74]]);
  const cy = (y0 + y1) / 2;
  for (let i = 0; i < 10; i++) {
    const g = 7 - i * 0.7;
    s.box(x0 + g, y0 + g * 0.6, z0 + i, x1 - g, y1 - g * 0.6, z0 + i + 1, (f) => {
      planks(f, 3760, 60, i === 9 ? 0.75 : 0.44);
      if (i > 5 && i < 8) {
        f.mat = M.RED_PAINT;
        f.alb = 0.55;
      }
      if (f.tag === FACE.TOP && i === 9 && f.u > 3 && f.u < x1 - x0 - 5 && f.v > 3 && f.v < 17) f.alb = 0.16;
      return true;
    });
  }
  // Mast with a sail that has been mended with a floppy-disk label.
  s.box(x0 + 26, cy - 1, z0 + 10, x0 + 28, cy + 1, 72, (f) => (planks(f, 3761, 60, 0.6), true));
  s.quad({ x: x0 + 29, y: cy, z: 30 }, { x: 24, y: 0, z: 0 }, { x: 0, y: 0, z: 40 }, (f) => {
    if (f.u > 23 - f.v * 0.52 + Math.sin(f.v * 0.2) * 1.6) return false;
    f.mat = M.PAPER;
    f.alb = 0.72 + (Math.floor(f.v / 8) % 2) * 0.12;
    if (f.u > 4 && f.u < 11 && f.v > 6 && f.v < 13) {
      f.mat = M.COLD;
      f.alb = f.v > 10 ? 0.9 : 0.4;
    }
    return true;
  }, FACE.LEFT);
  return s;
}

export const WAVES_BOX: Box3 = KU.waves;
/** Three rows of plywood waves on rails. A crank moves them; it squeaks like a gull. */
export function buildWaves(phase = 0): Surface {
  const [x0, y0, z0, x1, y1] = KU.waves;
  const s = surfaceFor([[x0 - 4, y0, z0, x1 + 4, y1, 24]]);
  for (let r = 0; r < 3; r++) {
    const y = y0 + 1 + r * 4.6;
    s.quad({ x: x0, y, z: z0 }, { x: x1 - x0, y: 0, z: 0 }, { x: 0, y: 0, z: 14 }, (f) => {
      const a = (f.u + r * 6 + phase * (r % 2 ? -4 : 4)) / 14;
      const k = a - Math.floor(a);
      const top = 11 - r * 2 - Math.abs(k - 0.35) * 8 + (k > 0.35 ? 0 : 1);
      if (f.v > top) return false;
      f.mat = M.COLD;
      f.alb = f.v > top - 1.6 ? 0.98 : 0.5 - r * 0.08;
      return true;
    }, FACE.LEFT);
  }
  return s;
}

export const LANTERN_BOX: Box3 = [KU.lantern.x - 5, KU.lantern.y - 5, st.z, KU.lantern.x + 5, KU.lantern.y + 5, 58];
export function buildLantern(): Surface {
  const { x, y, z } = KU.lantern;
  const s = surfaceFor([[x - 6, y - 6, st.z, x + 6, y + 6, 62]]);
  s.box(x - 1.4, y - 1.4, st.z, x + 1.4, y + 1.4, z - 2, (f) => (planks(f, 3770, 60, 0.4), true));
  s.box(x - 4, y - 4, z - 2, x + 4, y + 4, z - 0.6, (f) => (darkPaint(f, 0.4, 1), true));
  s.box(x - 3, y - 3, z - 0.6, x + 3, y + 3, z + 7, (f) => {
    f.mat = M.GLASS;
    f.emi = f.u < 0.8 || f.u > 5.2 ? C.BR2 : f.v < 2 ? C.OCHRE : f.v < 5 ? C.WHITE : C.AMBER;
    return true;
  });
  s.box(x - 4, y - 4, z + 7, x + 4, y + 4, z + 9, (f) => (darkPaint(f, 0.4, 2), true));
  return s;
}

export const KDESK_BOX: Box3 = KU.desk;
/** The director's desk: nine brass plates with nine verbs, and an old monitor. */
export function buildKDesk(): Surface {
  const [x0, y0, , x1, y1, z1] = KU.desk;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 14]]);
  s.box(x0, y0, z1 - 3, x1, y1, z1, (f) => {
    planks(f, 3780, 44, 0.56);
    if (f.tag === FACE.TOP && f.u > 2 && f.u < 24 && f.v > 6 && f.v < 20) {
      const i = Math.floor((f.u - 2) / 7.4);
      const j = Math.floor((f.v - 6) / 4.7);
      const u = (f.u - 2) % 7.4;
      const v = (f.v - 6) % 4.7;
      if (u < 6.6 && v < 3.8) {
        f.mat = M.COPPER;
        f.alb = Math.abs(v - 1.8) < 0.6 && u > 1 && u < 2 + hash2(i, j, 3781) * 4 ? 0.2 : 0.85;
      }
    }
    bevel(f, 0.25);
    return true;
  });
  for (const x of [x0 + 1, x1 - 13]) s.box(x, y0 + 2, 0, x + 12, y1 - 2, z1 - 3, (f) => (planks(f, 3782, 20, 0.4), bevel(f, 0.2), true));
  s.box(x0 + 26, y0 + 2, z1, x1 - 2, y0 + 14, z1 + 12, (f) => {
    darkPaint(f, 0.5, 3783);
    if (f.tag === FACE.LEFT && f.u > 1.4 && f.u < 14.6 && f.v > 2 && f.v < 10.6) f.emi = f.v < 5 ? (Math.floor(f.u) % 4 ? C.CYAN : C.VOID) : Math.hypot(f.u - 11, f.v - 8) < 1.4 ? C.WHITE : C.S4;
    bevel(f, 0.3);
    return true;
  });
  return s;
}

export const KCHAIRS_BOX: Box3 = KU.chairs;
/** Six folding seats for the audience. A paper crown hangs over one backrest. */
export function buildKChairs(): Surface {
  const [x0, y0, , x1, y1] = KU.chairs;
  const s = surfaceFor([[x0, y0, 0, x1, y1, 26]]);
  for (let r = 0; r < 2; r++)
    for (let i = 0; i < 3; i++) {
      const x = x0 + 3 + i * 25;
      const y = y0 + 2 + r * 15;
      const red: Shader = (f) => ((f.mat = M.RED_PAINT), (f.alb = 0.5 + (f.tag === FACE.TOP ? 0.14 : 0)), bevel(f, 0.25), true);
      s.box(x, y + 9, 0, x + 19, y + 11, 20, red);
      s.box(x + 1, y, 6, x + 18, y + 9, 9, red);
      for (const dx of [0, 18]) s.box(x + dx, y, 0, x + dx + 1.6, y + 9, 12, (f) => (planks(f, 3790, 20, 0.4), true));
      // The crown hangs over a backrest: on the seat it was hidden behind that same backrest.
      if (r === 0 && i === 1) s.cylV(x + 9, y + 10, 3.4, 20, 24, (f) => (f.tag !== TAG.CYL_SIDE ? false : f.v > 2 && Math.floor(f.u * 0.8) % 2 ? false : ((f.mat = M.AMBER_FLAT), (f.alb = 0.9), true)));
    }
  return s;
}

export const KPROPS_BOX: Box3 = KU.props;
/** The props box: rubber chicken? No. A rubber herring. */
export function buildKProps(): Surface {
  const [x0, y0, , x1, y1, z1] = KU.props;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 14]]);
  crate(s, [x0, y0, 0, x1, y1, 15], 3800);
  // The label in light paint, between the frame planks: this corner only gets what is left of the stage light,
  // and the dark stencil that crates usually carry cannot be seen in it.
  s.quad({ x: x0, y: y1, z: 0 }, { x: x1 - x0, y: 0, z: 0 }, { x: 0, y: 0, z: 15 }, (f) => sign(f, 'REQUISITE', 3, 10, 0.95), FACE.LEFT, 0.01);
  s.cylV(x0 + 8, y0 + 9, 3, 15, 24, (f) => ((f.mat = M.GREEN_PAINT), (f.alb = 0.6), true));
  s.box(x0 + 14, y0 + 7, 15, x0 + 25, y0 + 10, 19, (f) => {
    const u = f.u - 5;
    if (f.tag === FACE.LEFT && Math.abs(f.v - 2) > 2.2 - Math.abs(u) * 0.24 + (f.u > 9 ? 1.6 : 0)) return false;
    f.mat = M.COLD;
    f.alb = 0.9;
    return true;
  });
  s.box(x0 + 27, y0 + 5, 15, x0 + 29, y0 + 7, 32, (f) => (planks(f, 3801, 20, 0.6), true));

  return s;
}

export const KEGG_BOX = eggBox(KU.egg);
export function buildKEgg(): Surface {
  const s = surfaceFor([KEGG_BOX]);
  egg(s, KU.egg.x, KU.egg.y, KU.egg.z, M.COLD, M.AMBER_FLAT);
  return s;
}

export const KUK = { bg: 'ku.bg', tavern: 'ku.tavern', boat: 'ku.boat', waves: 'ku.waves0', waves1: 'ku.waves1', lantern: 'ku.lantern', desk: 'ku.desk', chairs: 'ku.chairs', props: 'ku.props', egg: 'ku.egg' } as const;
const parts: [string, () => Surface, Box3][] = [
  [KUK.tavern, buildTavern, TAVERN_BOX],
  [KUK.boat, buildBoat, BOAT_BOX],
  [KUK.waves, () => buildWaves(0), WAVES_BOX],
  [KUK.lantern, buildLantern, LANTERN_BOX],
  [KUK.desk, buildKDesk, KDESK_BOX],
  [KUK.chairs, buildKChairs, KCHAIRS_BOX],
  [KUK.props, buildKProps, KPROPS_BOX],
  [KUK.egg, buildKEgg, KEGG_BOX],
];
export const kulisseJobs = (): BakeJob[] => [{ key: KUK.bg, build: buildKulisseBg }, { key: KUK.waves1, build: () => buildWaves(1) }, ...parts.map(([key, build]) => ({ key, build }))];
export const PREVIEW = {
  lighting: KU_LIGHTING,
  items: () => [{ key: KUK.bg, build: buildKulisseBg, bg: true }, ...parts.map(([key, build, box]) => ({ key, build, box: box as number[] }))],
};
