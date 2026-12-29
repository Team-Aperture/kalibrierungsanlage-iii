/**
 * Art for chapter 3, place 5 – Raum 3, SPIELHALLE. Neon, a carpet that ought to be against
 * the law, cabinets with our own games in them, and at the end of the row one cabinet that
 * stands a little apart, with a chain around it.
 */

import { SP, type Box3 } from '../../../content/rooms/k3.layout';
import { fbm, hash2 } from '../../../core/rng';
import { cabinet, egg, eggBox, PIC, type Picture } from '../../archiv';
import { buildShell, lamp, lighting, sign, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, steel } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';

const { L, W, H } = SP;
const n = SP.neon;
const glow = [
  lamp((n.x0 + n.x1) / 2 - 50, 10, 88, 120, 1.5, 'red'),
  lamp((n.x0 + n.x1) / 2 + 50, 10, 88, 120, 1.5, 'cold'),
  ...SP.cabinets.map((c, i) => lamp(c.x0 + 13, SP.cabD + 16, 34, 52, 1.3, (['green', 'amber', 'cold', 'neutral', 'red'] as const)[i])),
  lamp(222, 138, 46, 90, 1.3, 'amber'),
  lamp(132, 118, 60, 90, 1.1, 'cold'),
  lamp(130, 170, 90, 200, 0.9, 'neutral', { wrap: 0.6 }),
  lamp(20, 138, 60, 90, 0.8, 'neutral'),
  lamp(262, 196, 54, 110, 1.3, 'amber', { wrap: 0.6 }),
  lamp(24, 70, 70, 80, 0.9, 'cold', { wrap: 0.6 }),
];
export const SP_LIGHTING: Record<string, LightingState> = {
  an: lighting('an', 0.28, [...glow, lamp(26, 44, 30, 44, 0.7, 'red')]),
  dunkel: lighting('dunkel', 0.24, [...glow, lamp(30, 48, 32, 66, 2.0, 'red')]),
};

/** The carpet: comets, squiggles and rings on black, as in every arcade there ever was. */
const floorShader: Shader = (f) => {
  f.mat = M.CLOTH_DARK;
  f.alb = 0.36 + (hash2(Math.floor(f.x), Math.floor(f.y), 3501) - 0.5) * 0.1;
  const s = 26;
  const i = Math.floor(f.x / s);
  const j = Math.floor(f.y / s);
  const k = Math.floor(hash2(i, j, 3502) * 5);
  const u = f.x - i * s - s / 2 + (hash2(i, j, 3503) - 0.5) * 8;
  const v = f.y - j * s - s / 2 + (hash2(i, j, 3504) - 0.5) * 8;
  const mats = [M.RED_FLAT, M.AMBER_FLAT, M.GREEN_FLAT, M.COLD];
  const mat = mats[Math.floor(hash2(i, j, 3505) * 4)];
  let on = false;
  if (k === 0) on = Math.abs(Math.hypot(u, v) - 5) < 1;
  else if (k === 1) on = Math.abs(v - Math.sin(u * 0.8) * 3) < 1 && Math.abs(u) < 8;
  else if (k === 2) on = Math.hypot(u, v) < 2.4 || (u < 0 && u > -10 && Math.abs(v - u * 0.4) < 0.8 + u * 0.05);
  else if (k === 3) on = Math.abs(u) + Math.abs(v) < 4 && Math.abs(u) + Math.abs(v) > 2.2;
  if (on) {
    f.mat = mat;
    f.alb = 0.62;
  }
  return true;
};

/** Letters of glass tube: the text four times as large as signs, drawn as light. */
const FONT: Record<string, string[]> = {
  N: ['#..#', '##.#', '#.##', '#..#', '#..#'], O: ['.##.', '#..#', '#..#', '#..#', '.##.'], C: ['.###', '#...', '#...', '#...', '.###'], H: ['#..#', '#..#', '####', '#..#', '#..#'],
  E: ['####', '#...', '###.', '#...', '####'], I: ['#', '#', '#', '#', '#'], R: ['###.', '#..#', '###.', '#.#.', '#..#'], U: ['#..#', '#..#', '#..#', '#..#', '.##.'], D: ['###.', '#..#', '#..#', '#..#', '###.'], ' ': ['..', '..', '..', '..', '..'],
};
const NEON = 'NOCH EINE RUNDE';
function neon(f: Frag, x: number, z: number): boolean {
  let u = Math.floor((x - n.x0) / 2.9);
  const v = Math.floor((n.z1 - z) / 3.4);
  if (u < 0 || v < 0 || v > 4) return false;
  for (let i = 0; i < NEON.length; i++) {
    const g = FONT[NEON[i]];
    const w = g[0].length;
    if (u < w) {
      if (g[v][u] !== '#') return false;
      f.mat = M.GLASS;
      f.emi = i < 4 ? C.CYAN : i < 9 ? C.AMBER : C.SALMON;
      return true;
    }
    u -= w + 1;
    if (u < 0) return false;
  }
  return false;
}

const wall = (f: Frag, seed: number): void => {
  f.mat = M.STEEL_DARK;
  f.alb = 0.34 + (fbm(f.u * 0.05, f.v * 0.05, seed, 3) - 0.5) * 0.12;
  // A painted zig-zag band.
  const z = 26 + Math.abs(((f.u % 24) + 24) % 24 - 12) * 0.7;
  if (f.v > z && f.v < z + 3) {
    f.mat = M.RED_FLAT;
    f.alb = 0.5;
  } else if (f.v > z + 5 && f.v < z + 7) {
    f.mat = M.COLD;
    f.alb = 0.5;
  }
  if (f.v < 5) f.alb = 0.14;
};

const backShader: Shader = (f) => {
  if (neon(f, f.x, f.z)) return true;
  // The high score table, painted on: the same three letters, seven times.
  if (f.x > 40 && f.x < 76 && f.z > 34 && f.z < 98) {
    darkPaint(f, 0.1, 3510);
    if (f.x < 41.4 || f.x > 74.6 || f.z < 35.4 || f.z > 96.6) {
      f.mat = M.AMBER_FLAT;
      f.alb = 0.8;
      return true;
    }
    if (sign(f, 'REKORDE', 44.4, 94, 1, M.AMBER_FLAT)) return true;
    const rows = ['1 N3C', '2 N3C', '3 N3C', '4 N3C', '5 N3C', '6 HZZ', '7 N3C'];
    for (let i = 0; i < 7; i++) if (sign(f, rows[i], 47, 85 - i * 7, 1, i === 5 ? M.RED_FLAT : M.PAPER)) return true;
    return true;
  }
  wall(f, 3520);
  return true;
};
const leftShader: Shader = (f) => {
  const c = SP.changer;
  if (sign(f, 'WECHSEL', W - (c[1] + c[4]) / 2 - 14, 60, 0.9)) return true;
  wall(f, 3530);
  return true;
};

export function buildSpielBg(): Surface {
  const d = SP.door;
  return buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [{ wall: 'left', a0: d.y0, a1: d.y1, z0: 0, z1: d.h, arch: true }],
  });
}

const PICS: Picture[] = [PIC.kraehe, PIC.blitz, PIC.spring, PIC.wels, PIC.stapeln];
const SIDES = [M.GREEN_PAINT, M.HAZARD, M.COLD, M.STEEL, M.RED_PAINT];
const LAMPS = [C.G2, C.AMBER, C.CYAN, C.S7, C.RED];
export const cabBox = (i: number): Box3 => {
  const c = SP.cabinets[i];
  return [c.x0, 2, 0, c.x0 + SP.cabW, 2 + SP.cabD, SP.cabH];
};
export function buildCab(i: number): Surface {
  const b = cabBox(i);
  const s = surfaceFor([[b[0], b[1], 0, b[3], b[4], b[5] + 4]]);
  // Twenty-six units of marquee hold six letters. The games were christened regardless: KRÄHENFLUG, SPRINGINSFELD and
  // STAPELN are cut off after the sixth (every stump is still a word), BLITZ and WELS 2 fit, and WELS 2 knows it.
  const names = ['KRÄHEN', 'BLITZ', 'SPRING', 'WELS 2', 'STAPEL'];
  cabinet(s, b, { side: SIDES[i], stripe: i % 2 ? M.RED_FLAT : M.AMBER_FLAT, alb: 0.5, name: names[i], pic: PICS[i], lamp: LAMPS[i], seed: 3540 + i * 5 });
  return s;
}

export const DUNKEL_BOX: Box3 = SP.dunkel;
/** DUNKELPROTOKOLL. No colours, no lamp, a chain, and the screen is not quite off. */
export function buildDunkel(open: boolean): Surface {
  const b = SP.dunkel;
  const s = surfaceFor([[b[0] - 1, b[1], 0, b[3] + 1, b[4] + 1, b[5] + 2]]);
  cabinet(s, b, { side: M.STEEL_DARK, alb: 0.24, name: 'DUNKEL', pic: open ? PIC.auge : null, lamp: open ? C.RED : C.S4, seed: 3560 });
  if (!open) {
    // Chain and padlock across the front.
    const chain = (x: number, y: number, z: number) => s.point(x, y, z, M.STEEL, 0.9);
    for (let i = 0; i <= 60; i++) {
      const t = i / 60;
      if (i % 4 === 3) continue;
      chain(b[0] + t * 26, b[4] + 0.6, 40 - Math.sin(t * Math.PI) * 9);
      chain(b[0] + t * 26, b[4] + 0.6, 12 + Math.sin(t * Math.PI) * 9);
    }
    const cx = (b[0] + b[3]) / 2;
    s.box(cx - 3.5, b[4], 21, cx + 3.5, b[4] + 1.4, 28, (f) => {
      f.mat = M.HAZARD;
      f.alb = 0.8;
      if (f.tag === FACE.LEFT && Math.hypot(f.u - 3.5, f.v - 4) < 1.2) f.alb = 0.05;
      return true;
    });
    // The note is as wide as the word needs: six letters are twenty-three units.
    s.box(b[0] + 0.5, b[4] - 3, 28, b[3] - 0.5, b[4] - 2.4, 36.5, (f) => {
      f.mat = M.PAPER;
      f.alb = 0.9;
      // The corner is dark, and the one word on this note has to be readable: the paper catches what light there is.
      if (f.tag === FACE.LEFT) f.emi = sign(f, 'DEFEKT', 1.5, 6.2, 0.1, M.STEEL_DARK) ? C.VOID : C.S9;
      return true;
    });
  }
  return s;
}

export const CHANGER_BOX: Box3 = SP.changer;
export function buildChanger(): Surface {
  const b = SP.changer;
  const s = surfaceFor([b]);
  s.box(...b, (f) => {
    steel(f, 0.5, 3570);
    if (f.tag === FACE.RIGHT) {
      const u = f.u;
      const v = f.v;
      if (u > 3 && u < 21 && v > 28 && v < 42) {
        f.mat = M.GLASS;
        f.emi = v < 29.4 || v > 40.6 ? C.AMBER : C.BR2;
        if (u > 8 && u < 16 && Math.abs(v - 35) < 4 && (Math.abs(u - 12) < 1 || Math.abs(v - 35) < 1)) f.emi = C.AMBER;
      } else if (u > 7 && u < 17 && v > 18 && v < 19.4) f.alb = 0.05;
      else if (u > 5 && u < 19 && v > 5 && v < 13) f.alb = 0.1;
    }
    bevel(f, 0.3);
    return true;
  });
  return s;
}

export const HOCKEY_BOX: Box3 = SP.hockey;
/** Air hockey. The puck has been in the air since the last blackout. */
export function buildHockey(): Surface {
  const [x0, y0, , x1, y1, z1] = SP.hockey;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 8]]);
  for (const x of [x0 + 6, x1 - 16]) s.box(x, y0 + 6, 0, x + 10, y1 - 6, z1 - 5, (f) => (darkPaint(f, 0.3, 3580), bevel(f, 0.2), true));
  s.box(x0, y0, z1 - 5, x1, y1, z1, (f) => {
    f.mat = M.COLD;
    f.alb = 0.5;
    if (f.tag === FACE.TOP) {
      const u = f.u;
      const v = f.v;
      const w = x1 - x0;
      const h = y1 - y0;
      if (u > 3 && u < w - 3 && v > 3 && v < h - 3) {
        f.mat = M.PAPER;
        f.alb = 0.8;
        if (Math.floor(u) % 5 === 2 && Math.floor(v) % 5 === 2) f.alb = 0.4;
        if (Math.abs(u - w / 2) < 0.8 || Math.abs(Math.hypot(u - w / 2, v - h / 2) - 7) < 0.8) f.mat = M.RED_FLAT;
        if ((u < 5 || u > w - 5) && Math.abs(v - h / 2) < 7) f.alb = 0.1;
      }
    }
    bevel(f, 0.25);
    return true;
  });
  const puck = (x: number, y: number, z: number, m: number, r: number) => s.cylV(x, y, r, z, z + 1.6, (f) => ((f.mat = m), (f.alb = f.tag === TAG.CYL_SIDE ? 0.5 : 0.95), true));
  puck(x0 + 14, y0 + 14, z1, M.RED_FLAT, 3.4);
  puck(x1 - 15, y1 - 15, z1, M.GREEN_FLAT, 3.4);
  puck(x0 + 42, y0 + 16, z1 + 4, M.AMBER_FLAT, 2.6);
  return s;
}

export const SCOUNTER_BOX: Box3 = SP.counter;
export function buildSCounter(): Surface {
  const [x0, y0, , x1, y1, z1] = SP.counter;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 12]]);
  s.box(x0, y0, 0, x1, y1, z1, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = 0.4;
    if (f.tag === FACE.TOP) {
      f.mat = M.GLASS;
      f.alb = 0.5;
      if (hash2(Math.floor(f.u / 4), Math.floor(f.v / 4), 3590) > 0.5) {
        f.mat = [M.AMBER_FLAT, M.GREEN_FLAT, M.RED_FLAT][Math.floor(hash2(Math.floor(f.u / 4), Math.floor(f.v / 4), 3591) * 3)];
        f.alb = 0.6;
      }
    } else if (f.v > z1 - 3 || Math.floor(f.u / 5) % 2 === 0) f.alb = 0.58;
    bevel(f, 0.25);
    return true;
  });
  // A till, a bell.
  s.box(x0 + 3, y0 + 6, z1, x1 - 3, y0 + 18, z1 + 9, (f) => (darkPaint(f, 0.5, 3592), f.tag === FACE.LEFT && f.v > 5 && f.u > 2 && f.u < 10 && (f.emi = f.v < 8 ? C.G2 : C.VOID), bevel(f, 0.3), true));
  s.cylV(x0 + 9, y1 - 12, 2.6, z1, z1 + 2.4, (f) => ((f.mat = M.COPPER), (f.alb = 1), true));
  return s;
}

export const PRIZE_BOX: Box3 = SP.prizes;
/** The shelf of prizes: seven soft catfish, one teapot, and one crow that is not for sale. */
export function buildPrizes(): Surface {
  const [x0, y0, , x1, y1, z1] = SP.prizes;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 14]]);
  s.box(x0, y0, 0, x1, y1, z1, (f) => {
    darkPaint(f, 0.4, 3600);
    if (f.tag === FACE.LEFT && f.u > 2 && f.u < x1 - x0 - 2) {
      const row = Math.floor(f.v / 13);
      const v = f.v - row * 13;
      if (v < 1.6) f.alb = 0.7;
      else {
        f.alb = 0.1;
        const u = f.u - 9;
        const d = Math.hypot(u, (v - 6) * 1.3);
        if (d < 5) {
          f.mat = [M.STEEL, M.HAZARD, M.GREEN_PAINT][row % 3];
          f.alb = 0.6;
          if (Math.abs(Math.abs(u) - 2) < 0.7 && Math.abs(v - 7) < 0.7) f.alb = 0.02;
        }
      }
    }
    bevel(f, 0.25);
    return true;
  });
  for (let i = 0; i < 5; i++) {
    const y = y0 + 9 + i * 14;
    const m = [M.STEEL, M.STEEL, M.STEEL_DARK, M.STEEL, M.COPPER][i];
    s.cylV((x0 + x1) / 2, y, 4.4, z1, z1 + 5, (f) => ((f.mat = m), (f.alb = 0.5), true));
    s.cylV((x0 + x1) / 2, y, 3.2, z1 + 5, z1 + 8.4, (f) => ((f.mat = m), (f.alb = 0.75), true));
    s.point((x0 + x1) / 2 + 1, y + 3.4, z1 + 6.6, M.PAPER, 1, C.WHITE);
    s.point((x0 + x1) / 2 - 1.6, y + 3.4, z1 + 6.6, M.PAPER, 1, C.WHITE);
  }
  return s;
}

export const CLAW_BOX: Box3 = SP.claw;
export function buildClaw(): Surface {
  const [x0, y0, , x1, y1, z1] = SP.claw;
  const s = surfaceFor([[x0, y0, 0, x1, y1, z1 + 2]]);
  const w = x1 - x0;
  s.box(x0, y0, 0, x1, y1, 18, (f) => {
    f.mat = M.COLD;
    f.alb = 0.5;
    if (f.tag === FACE.LEFT && f.u > 4 && f.u < 14 && f.v > 3 && f.v < 12) f.alb = 0.05;
    bevel(f, 0.25);
    return true;
  });
  // The glass box: back walls first, then a heap of plush, then only the edges of the front.
  s.box(x0, y0, 18, x1, y0 + 1, z1 - 8, (f) => (darkPaint(f, 0.3, 3610), true));
  for (let i = 0; i < 16; i++) {
    const x = x0 + 4 + hash2(i, 1, 3611) * (w - 9);
    const y = y0 + 5 + hash2(i, 2, 3611) * (y1 - y0 - 11);
    s.cylV(x, y, 3, 18, 21 + hash2(i, 3, 3611) * 5, (f) => ((f.mat = [M.RED_FLAT, M.AMBER_FLAT, M.GREEN_FLAT, M.STEEL, M.PAPER][i % 5]), (f.alb = f.tag === TAG.CYL_SIDE ? 0.5 : 0.8), true));
  }
  s.box(x0 + 14, y0 + 13, 42, x0 + 15, y0 + 14, 52, (f) => (steel(f, 1, 1), true));
  s.box(x0 + 11, y0 + 11, 38, x0 + 18, y0 + 16, 42, (f) => (steel(f, 0.8, 1), f.v < 2 && f.u % 3 < 1.4 ? false : true));
  s.box(x0, y0, 18, x1, y1, z1 - 8, (f) => {
    if (f.tag === FACE.TOP) return false;
    if (f.u < 1.4 || f.u > f.w - 1.4 || f.v < 1.2) return steel(f, 0.7, 3612), true;
    // Two streaks of reflection.
    if (Math.abs(f.u + f.v * 0.8 - 30) < 0.8 || Math.abs(f.u + f.v * 0.8 - 34) < 0.5) {
      f.mat = M.GLASS;
      f.alb = 1;
      return true;
    }
    return false;
  });
  s.box(x0, y0, z1 - 8, x1, y1, z1, (f) => {
    f.mat = M.COLD;
    f.alb = 0.6;
    if (f.tag === FACE.LEFT && f.v > 0.5 && f.v < 7.9) {
      f.mat = M.STEEL_DARK;
      f.emi = C.VOID;
      if (sign(f, 'GREIFER', 2.5, 5.9, 1, M.PAPER)) f.emi = C.SALMON;
    }
    return true;
  });
  return s;
}

export const SEGG_BOX = eggBox(SP.egg);
export function buildSEgg(): Surface {
  const s = surfaceFor([SEGG_BOX]);
  egg(s, SP.egg.x, SP.egg.y, SP.egg.z, M.RED_FLAT, M.COLD);
  return s;
}

export const SPK = { bg: 'sp.bg', cab: (i: number) => `sp.cab${i}`, dunkel0: 'sp.dunkel0', dunkel1: 'sp.dunkel1', changer: 'sp.changer', hockey: 'sp.hockey', counter: 'sp.counter', prizes: 'sp.prizes', claw: 'sp.claw', egg: 'sp.egg' } as const;
const parts: [string, () => Surface, Box3][] = [
  ...SP.cabinets.map((_, i) => [SPK.cab(i), () => buildCab(i), cabBox(i)] as [string, () => Surface, Box3]),
  [SPK.dunkel0, () => buildDunkel(false), DUNKEL_BOX],
  [SPK.changer, buildChanger, CHANGER_BOX],
  [SPK.hockey, buildHockey, HOCKEY_BOX],
  [SPK.counter, buildSCounter, SCOUNTER_BOX],
  [SPK.prizes, buildPrizes, PRIZE_BOX],
  [SPK.claw, buildClaw, CLAW_BOX],
  [SPK.egg, buildSEgg, SEGG_BOX],
];
export const spielJobs = (): BakeJob[] => [{ key: SPK.bg, build: buildSpielBg }, { key: SPK.dunkel1, build: () => buildDunkel(true) }, ...parts.map(([key, build]) => ({ key, build }))];
export const PREVIEW = {
  lighting: SP_LIGHTING,
  items: () => [{ key: SPK.bg, build: buildSpielBg, bg: true }, ...parts.map(([key, build, box]) => ({ key, build, box: box as number[] }))],
};
