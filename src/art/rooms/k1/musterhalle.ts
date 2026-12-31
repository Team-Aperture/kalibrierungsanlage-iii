/**
 * Art for chapter 1, place 2 – MUSTERHALLE, the old demonstration floor. The first
 * time we see a test chamber from the staff entrance: pale chamber cladding, an old
 * painted test field, and high in the back wall the booth (Regie) behind thick glass,
 * its louvered shutter down. Beside it the single round window with the brass flag
 * and, on the floor, the dented visitor button with its two viewers.
 */

import { MH, RG, type Box3 } from '../../../content/rooms/k1.layout';
import { fbm, hash2, valueNoise } from '../../../core/rng';
import { bayer } from '../../dither';
import {
  buildShell,
  cladding,
  concrete,
  crate,
  doorFrame,
  edgeGateBoxes,
  edgeGatePart,
  factoryCube,
  floorLine,
  glass,
  heartField,
  lamp,
  lighting,
  maskShader,
  pipeShader,
  planks,
  sign,
  spot,
  surfaceFor,
  table,
  type BakeJob,
  type CubeMark,
} from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { bevel, darkPaint, seam, steel, stencil } from '../../shaders';
import { FACE, TAG, type Frag, type Shader, type Surface } from '../../surface';

const { L, W, H } = MH;
const BZ = MH.booth.z;
const BD = MH.booth.depth;
const WIN = MH.window;

const pendants = [
  { x: 140, y: 130 },
  { x: 232, y: 130 },
  { x: 140, y: 200 },
  { x: 232, y: 200 },
];

const base = (warm: boolean) => [
  // High windows: cold light falling in from the upper left. It is night (Kapitel 1 follows Kapitel 0 at once), so a lamp outside.
  spot(66, -4, 132, [0.2, 0.55, -0.81], 260, 1.25, 'cold', 0.94, 0.78),
  ...pendants.map((p) => lamp(p.x, p.y, 96, 120, warm ? 0.95 : 1.15, 'neutral')),
  lamp(10, 178, 40, 70, 0.9, 'amber'),
  // The meeting place by the radiator and the entrance.
  lamp(58, 200, 78, 150, 1.5, 'amber', { wrap: 0.4 }),
  lamp(262, 30, 70, 80, 0.6, 'neutral'),
  lamp(L - 20, 144, 60, 110, 0.55, 'cold'),
  // The painted cubes in the south-east corner: no pendant reaches them, and only their red marks showed.
  lamp(322, 252, 44, 64, 0.8, 'neutral'),
  lamp(200, 420, 120, 480, 0.42, 'cold', { wrap: 0.85 }),
];

export const LIGHTING: Record<string, LightingState> = {
  closed: lighting('closed', 0.34, base(false)),
  open: lighting('open', 0.34, [
    ...base(true),
    // Warm lamp light from the booth, through the opened window, a long band across the floor.
    spot(176, -54, 104, [0, 0.78, -0.62], 300, 2.2, 'amber', 0.96, 0.86),
    spot(176, -54, 104, [0, 0.9, -0.43], 340, 1.4, 'amber', 0.97, 0.9),
    lamp(176, -30, 90, 90, 1.0, 'amber'),
  ]),
};

// ---------------------------------------------------------------------------
// Shell
// ---------------------------------------------------------------------------

const demo = MH.demo;

const floorShader: Shader = (f) => {
  const x = f.x;
  const y = f.y;
  concrete(f, 801, 64);
  // The old demonstration floor: pale chamber tiles inside a worn hazard border.
  if (x > demo.x0 && x < demo.x1 && y > demo.y0 && y < demo.y1) {
    const inner = x > demo.x0 + 4 && x < demo.x1 - 4 && y > demo.y0 + 4 && y < demo.y1 - 4;
    if (!inner) {
      if (floorLine(f, 'hazard', true)) return true;
      return true;
    }
    f.mat = M.COLD;
    const tx = Math.floor((x - demo.x0 - 4) / 16);
    const ty = Math.floor((y - demo.y0 - 4) / 16);
    f.alb = 0.48 + (hash2(tx, ty, 802) - 0.5) * 0.08 + (fbm(x * 0.06, y * 0.06, 803, 2) - 0.5) * 0.1;
    const px = (((x - demo.x0 - 4) % 16) + 16) % 16;
    const py = (((y - demo.y0 - 4) % 16) + 16) % 16;
    if (px < 0.8 || py < 0.8) f.alb = 0.2;
    // A few tiles cracked or missing.
    if (hash2(tx, ty, 804) > 0.94) {
      darkPaint(f, 0.3, 805);
      return true;
    }
    // Painted target circle and "A" from a long-gone test.
    const cx = (demo.x0 + demo.x1) / 2;
    const cy = (demo.y0 + demo.y1) / 2;
    const r = Math.hypot(x - cx, (y - cy) * 1);
    if (Math.abs(r - 34) < 1.2 || Math.abs(r - 20) < 0.8) {
      if (fbm(x * 0.3, y * 0.3, 806, 2) < 0.66) {
        f.mat = M.HAZARD;
        f.alb = 0.78;
      }
    }
    return true;
  }
  // Waiting line in front of the visitor button.
  if (Math.abs(y - 52) < 1 && x > 236 && x < 300) floorLine(f, 'white', true);
  // West of the strip that the east gate's lintel and post cover on screen (seen from the camera they stand
  // in front of the floor at x 266…304 here).
  if (stencilFloor(f, 'BESUCHER', 200, 64)) return true;
  // Walking traces between the doors.
  if (hash2(Math.floor(x / 2), Math.floor(y / 2), 807) > 0.985) f.alb -= 0.1;
  return true;
};

function stencilFloor(f: { x: number; y: number; mat: number; alb: number }, text: string, x0: number, y0: number): boolean {
  // Floor text reads along x, letters "stand" towards −y.
  const lx = f.x - x0;
  const ly = y0 - f.y;
  if (lx < 0 || ly < 0 || ly >= 10 || lx >= text.length * 8) return false;
  const gi = Math.floor(lx / 8);
  const gx = Math.floor((lx % 8) / 2);
  const gy = 4 - Math.floor(ly / 2);
  if (gx > 2) return false;
  const bits = GLYPH_CACHE(text[gi]);
  if (!bits[gy * 3 + gx]) return false;
  // Worn, but still a word: about one pixel in eight is gone (it used to be nearly one in three).
  if (valueNoise(f.x * 0.4, f.y * 0.4, 808) > 0.86) return false;
  f.mat = M.PAPER;
  f.alb = 0.7;
  return true;
}

import { glyphBits } from '../../font';
const GLYPH_CACHE = (ch: string) => glyphBits(ch);

/**
 * Where the wall text right of the visitor button begins: 67 wide, it has to end before the Hauspost door's
 * frame. The Regie paints the same wall from above and takes the place from here.
 */
export const WAIT_SIGN_X = 228;

/**
 * A door or wall label of this hall: a light plate with dark letters. kit's doorFrame letters the band above a
 * door in white and hands the pixels between the letters back to the wall, and white on this hall's pale cladding
 * cannot be read; white on a dark plate is no better where the light is dim, because the thin strokes get
 * dithered away. Dark strokes stay whole in any light. `vTop` is the letters' top row (a door: h + 11).
 */
function plateSign(f: Frag, label: string, u0: number, vTop: number): boolean {
  if (f.z <= vTop - 6.5 || f.z >= vTop + 1.5 || f.u <= u0 - 2.5 || f.u >= u0 + label.length * 4 + 1.5) return false;
  f.mat = M.PAPER;
  f.alb = 0.84;
  if (stencil(f, label, u0, vTop)) {
    f.mat = M.STEEL_DARK;
    f.alb = 0.08;
  }
  return true;
}

const backShader: Shader = (f) => {
  const x = f.x;
  const z = f.z;
  const d = MH.doors;
  if (plateSign(f, 'LACKNISCHE 77', d.lack.x0 - 8, d.lack.h + 11)) return true;
  if (doorFrame(f, x, z, { a0: d.lack.x0, a1: d.lack.x1, h: d.lack.h })) return true;
  if (plateSign(f, 'HAUSPOST', d.post.x0 - 1, d.post.h + 11)) return true;
  if (doorFrame(f, x, z, { a0: d.post.x0, a1: d.post.x1, h: d.post.h })) return true;
  // Window surround: a heavy steel frame.
  if (x > WIN.x0 - 6 && x < WIN.x1 + 6 && z > WIN.z0 - 6 && z < WIN.z1 + 6) {
    steel(f, 0.56, 811);
    if (x < WIN.x0 - 5 || x > WIN.x1 + 5 || z < WIN.z0 - 5 || z > WIN.z1 + 5) f.alb = 0.26;
    if (z < WIN.z0 - 3 && z > WIN.z0 - 5) f.alb = 0.7;
    return true;
  }
  if (x > WIN.x0 && x < WIN.x1 && z > WIN.z0 - 18 && z < WIN.z0 - 8) {
    steel(f, 0.5, 812);
    if (sign(f, 'REGIE · PRÜFSTAND A', WIN.x0 + 18, WIN.z0 - 9.5)) return true;
    return true;
  }
  // Round window ring.
  const rw = MH.round;
  const rr = Math.hypot(x - rw.x, z - rw.z);
  if (rr < rw.r + 4) {
    f.mat = M.COPPER;
    f.alb = rr > rw.r + 3 ? 0.3 : 0.6 + (rr > rw.r + 1.5 ? 0.2 : 0);
    return true;
  }
  if (plateSign(f, 'HINWEIS', rw.x - 13, rw.z - rw.r - 6)) return true;
  // High windows frame.
  const hw = MH.highWindows;
  if (x > hw.x0 - 3 && x < hw.x1 + 3 && z > hw.z0 - 3 && z < hw.z1 + 3) {
    steel(f, 0.6, 813);
    return true;
  }
  // Rail slot above the window (the postal rail enters the booth wall here).
  if (Math.abs(z - MH.rail.z) < 4 && x > MH.rail.x0 - 4 && x < MH.rail.x0 + 2) {
    darkPaint(f, 0.1, 814);
    return true;
  }
  // Cladding with a dark plinth.
  if (z < 20) {
    darkPaint(f, 0.38, 815);
    if (seam(f.u, 32, 1)) f.alb -= 0.1;
    if (z > 19) f.alb = 0.6;
    return true;
  }
  cladding(f, 32, 32, 816, 0.6);
  if (sign(f, 'MUSTERHALLE', 64, 52, 0.25, M.STEEL_DARK)) return true;
  if (sign(f, 'BITTE HIER WARTEN', WAIT_SIGN_X, 40, 0.3, M.STEEL_DARK)) return true;
  return true;
};

const leftShader: Shader = (f) => {
  const y = f.y;
  const z = f.z;
  const d = MH.doors;
  if (plateSign(f, 'SCHRÄGMAGAZIN', W - d.mag.y1 - 4, d.mag.h + 11)) return true;
  if (doorFrame(f, y, z, { a0: d.mag.y0, a1: d.mag.y1, h: d.mag.h })) return true;
  if (plateSign(f, 'SCHLEUSE 0-2', W - d.vor.y1 - 2, d.vor.h + 11)) return true;
  if (doorFrame(f, y, z, { a0: d.vor.y0, a1: d.vor.y1, h: d.vor.h })) return true;
  // Latch door: flush, no handle on this side.
  if (y > d.latch.y0 - 2 && y < d.latch.y1 + 2 && z < d.latch.h + 2) {
    steel(f, 0.5, 821);
    if (y < d.latch.y0 - 1 || y > d.latch.y1 + 1 || z > d.latch.h + 1) f.alb = 0.22;
    return true;
  }
  // Starts where it did, and is as long as its thirteen letters (the old plate ended one letter short: NUR VON INNE).
  if (plateSign(f, 'NUR VON INNEN', W - d.latch.y1 - 22, d.latch.h + 10.5)) return true;
  // The coat hook, comically high, and its label at a sensible height.
  const hk = MH.hook;
  if (Math.abs(y - hk.y) < 2 && Math.abs(z - hk.z) < 2.5) {
    f.mat = M.COPPER;
    f.alb = z > hk.z ? 0.8 : 0.5;
    return true;
  }
  // As long as its word (the old plate was 32 wide for 35 and cut the first and the last letter).
  if (plateSign(f, 'GARDEROBE', W - hk.y - 18, 50.5)) return true;
  if (z < 20) {
    darkPaint(f, 0.36, 824);
    if (seam(f.u, 32, 1)) f.alb -= 0.1;
    if (z > 19) f.alb = 0.6;
    return true;
  }
  cladding(f, 32, 32, 825, 0.58);
  return true;
};

const stairsInner: Shader = (f) => {
  // Hauspost: steps going up into the dark.
  darkPaint(f, 0.22, 831);
  const step = Math.floor(f.v / 6);
  if (f.v % 6 < 1) f.alb = 0.4 - step * 0.03;
  f.alb *= 1 - f.v / 80;
  return true;
};

const lackInner: Shader = (f) => {
  darkPaint(f, 0.2, 832);
  // A glimpse of the paint shelf and a dab of colour.
  if (f.v > 20 && f.v < 22) f.alb = 0.4;
  if (f.v > 22 && f.v < 28 && hash2(Math.floor(f.u / 3), 1, 833) > 0.5) {
    f.mat = hash2(Math.floor(f.u / 3), 2, 834) > 0.5 ? M.RED_PAINT : M.HAZARD;
    f.alb = 0.5;
  }
  return true;
};

const skyInner: Shader = (f) => {
  f.mat = M.COLD;
  f.alb = 0.9;
  if (seam(f.u, 18, 1.2)) {
    f.mat = M.STEEL;
    f.alb = 0.3;
    return true;
  }
  const t = f.v / 20;
  f.emi = bayer(f.px, f.py) < t ? C.WHITE : C.S10;
  return true;
};

/** The booth interior seen through the window (static part). */
function boothInterior(s: Surface): void {
  const x0 = MH.booth.x0;
  const x1 = 284;
  // Booth floor.
  s.box(x0, -BD, BZ - 4, x1, 0, BZ, (f) => (steel(f, 0.42, 841), seam(f.u, 16, 1) && (f.alb -= 0.1), true), 1);
  // Booth back wall (kept low enough never to show above the hall's own wall).
  s.quad({ x: x0, y: -BD, z: BZ }, { x: x1 - x0, y: 0, z: 0 }, { x: 0, y: 0, z: 58 }, (f) => (panelsBooth(f), true), FACE.LEFT);
  // Left side wall of the booth (seen through the window's left edge).
  s.quad({ x: x0, y: 0, z: BZ }, { x: 0, y: -BD, z: 0 }, { x: 0, y: 0, z: 58 }, (f) => (panelsBooth(f), (f.alb *= 0.8), true), FACE.RIGHT);
  // The empty mounting rail where the desk belongs.
  const dx0 = RG.desk.x0 + RG.dx;
  const dx1 = RG.desk.x1 + RG.dx;
  s.box(dx0 - 2, -26, BZ, dx1 + 2, -22, BZ + 1.2, (f) => (steel(f, 0.7, 842), bevel(f, 0.2), true));
  s.box(dx0 - 2, -14, BZ, dx1 + 2, -10, BZ + 1.2, (f) => (steel(f, 0.7, 843), bevel(f, 0.2), true));
  // The six-place display sill along the glass.
  const dp = RG.display;
  s.box(dp.x0 + RG.dx, -8, BZ, dp.x1 + RG.dx, -2, BZ + dp.z, (f) => {
    darkPaint(f, 0.4, 844);
    if (f.tag === FACE.TOP) {
      const slot = (((f.x - dp.x0 - RG.dx) % 16) + 16) % 16;
      if (slot > 6 && slot < 10) f.alb = 0.2;
    }
    bevel(f, 0.2);
    return true;
  });
  // Brass flag housing behind the round window.
  const rw = MH.round;
  s.box(rw.x - 12, -14, BZ, rw.x + 12, -10, rw.z + 14, (f) => (darkPaint(f, 0.3, 845), true));
}

function panelsBooth(f: Parameters<Shader>[0]): void {
  darkPaint(f, 0.4, 846);
  if (seam(f.u, 24, 1)) f.alb -= 0.1;
  if (Math.abs(f.v - 22) < 0.8) f.alb = 0.55;
}

export function buildBackground(): Surface {
  const s = buildShell({
    L,
    W,
    H,
    floor: floorShader,
    back: backShader,
    left: leftShader,
    openings: [
      { wall: 'back', a0: MH.doors.lack.x0, a1: MH.doors.lack.x1, z0: 0, z1: MH.doors.lack.h, inner: lackInner, sill: true },
      { wall: 'back', a0: MH.doors.post.x0, a1: MH.doors.post.x1, z0: 0, z1: MH.doors.post.h, inner: stairsInner, sill: true },
      { wall: 'back', a0: WIN.x0, a1: WIN.x1, z0: WIN.z0, z1: WIN.z1, depth: 6, open: true },
      { wall: 'back', a0: MH.round.x - MH.round.r, a1: MH.round.x + MH.round.r, z0: MH.round.z - MH.round.r, z1: MH.round.z + MH.round.r, round: true, open: true },
      { wall: 'back', a0: MH.highWindows.x0, a1: MH.highWindows.x1, z0: MH.highWindows.z0, z1: MH.highWindows.z1, depth: 6, inner: skyInner },
      { wall: 'left', a0: MH.doors.mag.y0, a1: MH.doors.mag.y1, z0: 0, z1: MH.doors.mag.h, sill: true },
      { wall: 'left', a0: MH.doors.vor.y0, a1: MH.doors.vor.y1, z0: 0, z1: MH.doors.vor.h, sill: true },
    ],
    extent: [
      [MH.booth.x0, -BD - 2, BZ - 4, 290, 0, BZ + 60],
      [L, MH.gate.y0, -6, L + 28, MH.gate.y1, 0],
    ],
    thick: 8,
  });
  boothInterior(s);
  // Glass pane in the window: only sheen lines and mullions are drawn.
  s.quad({ x: WIN.x0, y: -3, z: WIN.z0 }, { x: WIN.x1 - WIN.x0, y: 0, z: 0 }, { x: 0, y: 0, z: WIN.z1 - WIN.z0 }, (f) => {
    if (seam(f.u, 28, 1.4)) {
      steel(f, 0.5, 851);
      return true;
    }
    const sh = ((f.u * 0.8 + f.v) % 40 + 40) % 40;
    if (sh < 1.2 || (sh > 3 && sh < 3.8)) {
      glass(f, false, 0.6);
      return true;
    }
    return false;
  }, FACE.LEFT, 0.5);
  // The passage beyond the east gate.
  s.box(L, MH.gate.y0, -6, L + 28, MH.gate.y1, 0, (f) => (concrete(f, 852, 48), (f.alb *= 0.8), true), 1);
  // Pipes and the postal rail.
  s.pipe('x', 0, L, 5, H - 10, 4, pipeShader(0.48, 853));
  s.pipe('y', 0, W, 5, H - 16, 3, pipeShader(0.44, 854));
  s.pipe('x', MH.rail.x0, MH.rail.x1, 7, MH.rail.z, 1.4, pipeShader(0.75, 855));
  for (let x = MH.rail.x0 + 8; x < MH.rail.x1; x += 22) s.box(x, 0, MH.rail.z, x + 2, 7, MH.rail.z + 1.5, (f) => (steel(f, 0.5, 856), true));
  // Cable tray along the left wall.
  s.box(0, 0, 100, 6, W, 102, (f) => (darkPaint(f, 0.4, 857), bevel(f, 0.2), true));
  return s;
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

export const SHUTTER_FRAMES = 6;
export const SHUTTER_BOX: Box3 = [WIN.x0 - 2, -2, WIN.z0, WIN.x1 + 2, 1.5, WIN.z1];

/** Louvered shutter; k = 0 closed … SHUTTER_FRAMES fully raised. */
export function buildShutter(k: number): Surface {
  const s = surfaceFor([SHUTTER_BOX]);
  const n = 8;
  const hh = (WIN.z1 - WIN.z0) / n;
  // Raised slats stack at the top; the rest hang closed.
  const raised = Math.round((k / SHUTTER_FRAMES) * n);
  for (let i = 0; i < n; i++) {
    const up = i >= n - raised;
    const z0 = up ? WIN.z1 - (n - i) * 2.2 : WIN.z0 + i * hh;
    const z1 = up ? z0 + 2 : z0 + hh - 0.6;
    s.box(WIN.x0, -1.5, z0, WIN.x1, up ? 1.5 : -0.5, z1, (f) => {
      steel(f, 0.58, 861 + i);
      if (f.tag === FACE.LEFT) {
        if (f.v > f.h - 1) f.alb += 0.2;
        if (f.v < 1) f.alb -= 0.15;
        if (!up && i === 3 && stencil(f, 'BLENDE 1', (WIN.x1 - WIN.x0) / 2 - 16, f.h - 0.5)) f.alb = 0.25;
      }
      return true;
    });
  }
  // Guide rails.
  for (const gx of [WIN.x0 - 2, WIN.x1]) s.box(gx, -2, WIN.z0, gx + 2, 1.5, WIN.z1, (f) => (darkPaint(f, 0.4, 869), bevel(f, 0.2), true));
  return s;
}

export const BUTTON_BOX: Box3 = MH.button;

/**
 * The sign on the front of the button's pedestal (which stands in box `b`): wider than the pedestal, because the
 * word HILFE is (19 against 12). The Regie shows the same button from above and hangs the same sign on it.
 */
export const buttonSignBox = (b: Box3): Box3 => [b[0] - 4, b[4] - 1, b[2] + 8, b[3] + 4, b[4] - 0.2, b[2] + 17];
export function buttonSign(s: Surface, b: Box3): void {
  const [x0, y0, z0, x1, y1, z1] = buttonSignBox(b);
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    f.mat = M.PAPER;
    f.alb = 0.86;
    if (f.tag === FACE.LEFT) {
      if (f.u < 1 || f.v < 1 || f.u > f.w - 1 || f.v > f.h - 1) f.alb = 0.5;
      else if (stencil(f, 'HILFE', (f.w - 19) / 2, f.h - 2)) {
        f.mat = M.STEEL_DARK;
        f.alb = 0.1;
      }
    }
    return true;
  });
}

/** The visitor button on its pedestal: dented, with the sign HILFE on its front. */
export function buildButton(pressed: boolean): Surface {
  const [x0, y0, , x1, y1, z1] = MH.button;
  const s = surfaceFor([MH.button, buttonSignBox(MH.button)]);
  s.box(x0 + 1, y0 + 1, 0, x1 - 1, y1 - 1, z1 - 6, (f) => (darkPaint(f, 0.44, 871), bevel(f, 0.2), true));
  buttonSign(s, MH.button);
  // Housing.
  s.box(x0, y0, z1 - 6, x1, y1, z1 - 2, (f) => (steel(f, 0.62, 873), bevel(f, 0.25), true));
  // Big round button, dented.
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  s.cylV(cx, cy, 4.5, z1 - 2, pressed ? z1 - 1.2 : z1, (f) => {
    f.mat = M.RED_PAINT;
    f.alb = f.tag === TAG.CYL_TOP ? 0.8 : 0.5;
    if (f.tag === TAG.CYL_TOP && Math.hypot(f.u + 1.2, f.v - 0.8) < 1.4) f.alb = 0.45;
    return true;
  });
  return s;
}

/** The two private viewers: tall for R-3MI, low for V-TGM. */
export function buildViewer(high: boolean): Surface {
  const b = high ? MH.viewerHigh : MH.viewerLow;
  const [x0, y0, , x1, y1, z1] = b;
  const s = surfaceFor([b]);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  s.cylV(cx, cy, 1.6, 0, z1 - 6, (f) => (steel(f, 0.6, 881), true));
  s.box(cx - 3, cy - 3, 0, cx + 3, cy + 3, 1.5, (f) => (darkPaint(f, 0.4, 882), bevel(f, 0.2), true));
  s.box(x0, y0 + 2, z1 - 7, x1, y1, z1, (f) => {
    darkPaint(f, 0.42, 883);
    if (f.tag === FACE.LEFT && f.u > 2 && f.u < f.w - 2 && f.v > 2 && f.v < f.h - 2) {
      f.mat = M.GLASS;
      f.alb = 0.35;
    }
    bevel(f, 0.25);
    return true;
  });
  // Rubber eye cup facing the visitor.
  s.box(cx - 2, y1, z1 - 5, cx + 2, y1 + 2, z1 - 2, (f) => ((f.mat = M.RUBBER), (f.alb = 0.2), true));
  return s;
}

export type BoothState = 'empty' | 'desk' | 'birds';
export const BOOTH_BOX: Box3 = [MH.booth.x0, -BD, BZ, 284, -1, BZ + 50];

/** What is visible behind the glass: the desk (once delivered) and the six birds. */
export function buildBooth(st: BoothState): Surface {
  const s = surfaceFor([BOOTH_BOX, [MH.booth.x0, 0, BZ, 300, 1, H]]);
  // Mask: the wall in front, except through the window and the round window.
  s.quad({ x: MH.booth.x0 - 10, y: 0, z: BZ - 10 }, { x: 300 - MH.booth.x0, y: 0, z: 0 }, { x: 0, y: 0, z: H - BZ + 10 }, (f) => {
    if (f.x > WIN.x0 && f.x < WIN.x1 && f.z > WIN.z0 && f.z < WIN.z1) return false;
    if (Math.hypot(f.x - MH.round.x, f.z - MH.round.z) < MH.round.r) return false;
    return maskShader(f);
  }, FACE.LEFT, 2);
  if (st === 'empty') return s;
  const d = RG.desk;
  const x0 = d.x0 + RG.dx;
  const x1 = d.x1 + RG.dx;
  const y0 = d.y0 - RG.dy;
  const y1 = d.y1 - RG.dy;
  deskModel(s, x0, y0, x1, y1, BZ, 0.9);
  if (st === 'birds') {
    const dp = RG.display;
    for (let i = 0; i < 6; i++) {
      const bx = dp.x0 + RG.dx + 8 + i * 16;
      miniBird(s, bx, -5, BZ + dp.z, i);
    }
  }
  return s;
}

/** The operator desk as a simple model (hall view and Regie share proportions). */
export function deskModel(s: Surface, x0: number, y0: number, x1: number, y1: number, z0: number, wear: number): void {
  const zt = z0 + RG.desk.z;
  s.box(x0, y0, z0, x1, y1, zt - 2, (f) => {
    darkPaint(f, 0.48 * wear + 0.05, 891);
    if (f.tag === FACE.LEFT && f.v > 3 && f.v < f.h - 3 && seam(f.u, 16, 1)) f.alb -= 0.12;
    bevel(f, 0.2);
    return true;
  });
  s.box(x0 - 1, y0 - 1, zt - 2, x1 + 1, y1 + 1, zt, (f) => (steel(f, 0.66, 892), bevel(f, 0.3), true));
  // Brass bell.
  s.cylV(x0 + 8, (y0 + y1) / 2, 2.4, zt, zt + 2.6, (f) => ((f.mat = M.COPPER), (f.alb = f.tag === TAG.CYL_TOP ? 0.95 : 0.7), true));
  s.point(x0 + 8, (y0 + y1) / 2, zt + 3.4, M.COPPER, 1);
}

/** A tiny mail penguin (far view): black body, white belly, beak. */
export function miniBird(s: Surface, x: number, y: number, z: number, i: number): void {
  s.cylV(x, y, 2.2, z, z + 5, (f) => {
    f.mat = M.CLOTH_DARK;
    f.alb = 0.18;
    if (f.tag !== TAG.CYL_TOP && f.u > 1.5 && f.u < 5.5 && f.v < 4) {
      f.mat = M.PAPER;
      f.alb = 0.85;
    }
    return true;
  });
  s.point(x + 1.5, y + 1.5, z + 4, M.HAZARD, 0.9);
  if (i % 2 === 0) s.point(x, y, z + 6, M.RED_PAINT, 0.7);
}

export const FLAG_BOX: Box3 = [MH.round.x - 8, -9, MH.round.z - 14, MH.round.x + 8, -4, MH.round.z + 12];
/** How far behind the wall the flag hangs. Seen through the hole it appears that much further right and higher. */
const FLAG_DEPTH = 6;

/** The brass flag behind the round window: down, or up (raised by the visitor button). */
export function buildFlag(up: boolean, note: boolean): Surface {
  const rw = MH.round;
  const s = surfaceFor([FLAG_BOX, [rw.x - 14, 0, rw.z - 14, rw.x + 14, 1, rw.z + 14]]);
  s.quad({ x: rw.x - 14, y: 0, z: rw.z - 14 }, { x: 28, y: 0, z: 0 }, { x: 0, y: 0, z: 28 }, (f) => {
    if (Math.hypot(f.x - rw.x, f.z - rw.z) < rw.r) return false;
    return maskShader(f);
  }, FACE.LEFT, 2);
  // Only what shows inside the hole is drawn at all: nothing can peek out past the mask around it.
  const seen = (x: number, z: number) => Math.hypot(x + FLAG_DEPTH - rw.x, z + FLAG_DEPTH - rw.z) < rw.r - 0.4;
  // Pivot and arm. The pivot sits low and to the right, so that the plate lies in the lower left of the window
  // when it is down and in its upper middle when it is up (raised straight up it used to leave the window).
  const px = rw.x + 5;
  const pz = rw.z - 12;
  const ang = up ? Math.PI * 0.75 : Math.PI * 0.95;
  const ax = Math.cos(ang);
  const az = Math.sin(ang);
  for (let t = 0; t < 12; t += 0.5) if (seen(px + ax * t, pz + az * t)) s.point(px + ax * t, -FLAG_DEPTH, pz + az * t, M.COPPER, 0.65);
  // The flag plate.
  const fx = px + ax * 12;
  const fz = pz + az * 12;
  s.quad({ x: fx - 1, y: -FLAG_DEPTH, z: fz - 3 }, { x: -7, y: 0, z: 0 }, { x: 0, y: 0, z: 6 }, (f) => {
    if (!seen(f.x, f.z)) return false;
    f.mat = M.COPPER;
    f.alb = 0.85;
    if (f.u < 0.8 || f.v < 0.8) f.alb = 0.5;
    if (note && f.v > 1.5 && f.v < 4.5 && f.u > 1.5 && f.u < 5.5) {
      f.mat = M.PAPER;
      f.alb = 0.9;
    }
    return true;
  }, FACE.LEFT);
  return s;
}

export const RADIATOR_BOX: Box3 = MH.radiator;

/** Warm machinery by the left wall, two cups left on top to keep warm. */
export function buildRadiator(): Surface {
  const [x0, y0, z0, x1, y1, z1] = MH.radiator;
  const s = surfaceFor([MH.radiator, [x0, y0, z1, x1, y1, z1 + 5]]);
  s.box(x0, y0, z0, x1, y1, z1, (f) => {
    darkPaint(f, 0.5, 895);
    if (f.tag === FACE.RIGHT && f.v > 4 && f.v < f.h - 4 && seam(f.u, 3, 1.2)) f.alb = 0.26;
    if (f.tag === FACE.RIGHT && f.v > f.h - 3) {
      f.mat = M.COPPER;
      f.alb = 0.55;
    }
    bevel(f, 0.25);
    return true;
  });
  const cup = (cx: number, cy: number, red: boolean) =>
    s.cylV(cx, cy, 1.8, z1, z1 + 3.5, (f) => {
      f.mat = red ? M.RED_PAINT : M.PAPER;
      f.alb = f.tag === TAG.CYL_TOP ? 0.3 : 0.75;
      if (f.tag === TAG.CYL_TOP && Math.hypot(f.u, f.v) < 1.2) {
        f.mat = M.WOOD;
        f.alb = 0.3;
      }
      return true;
    });
  cup(x0 + 6, y0 + 8, false);
  cup(x0 + 7, y0 + 20, true);
  return s;
}

export const CRATES_BOX: Box3 = MH.crates;
export function buildCrates(): Surface {
  const s = surfaceFor([MH.crates]);
  crate(s, MH.crates, 897, 'ANLIEFERUNG');
  return s;
}

export const BENCH_BOX: Box3 = MH.bench;
export function buildBench(): Surface {
  const s = surfaceFor([MH.bench]);
  table(s, MH.bench, (f) => (planks(f, 898, 4, 0.5), bevel(f, 0.2), true));
  return s;
}

/** Hall cubes; positions depend on the story (nudged together after the second wing). */
export const CUBE_SPOTS = {
  smile: [36, 150, 0, 52, 166, 16] as Box3,
  heart: [300, 226, 0, 316, 242, 16] as Box3,
  smileNear: [318, 228, 0, 334, 244, 16] as Box3,
} as const;

export function buildHallCube(b: Box3, marks: { top?: CubeMark; left?: CubeMark; right?: CubeMark }, seed: number, num: string, halfHeart = false): Surface {
  const s = surfaceFor([b]);
  factoryCube(s, b, marks, seed, num);
  if (halfHeart) {
    // „Ein Herz, halb gemalt. Die Linie hört mitten im Bogen auf“: the rim of the very heart the finished cube
    // carries, one pixel wide, without the top of its right arc.
    const [x0, , z0, x1, y1, z1] = b;
    const e = 1.5;
    s.quad({ x: x0, y: y1, z: z0 + 1 }, { x: x1 - x0, y: 0, z: 0 }, { x: 0, y: 0, z: z1 - z0 - 1 }, (f) => {
      const at = (du: number, dv: number) => {
        const u = (f.u + du - f.w / 2) / (f.w / 2 - e);
        const v = (f.v + dv - f.h / 2) / (f.h / 2 - e);
        return { u, v, in: heartField(u * 1.25, v * 1.25 + 0.1) < 0 };
      };
      const here = at(0, 0);
      if (!here.in || (here.u > 0.2 && here.v > 0)) return false;
      if (at(1, 0).in && at(-1, 0).in && at(0, 1).in && at(0, -1).in) return false;
      f.mat = M.RED_PAINT;
      f.alb = 0.78;
      return true;
    }, FACE.LEFT, 0.5);
  }
  return s;
}

/**
 * A gate lintel with the name of where it leads. kit's edgeGatePart only letters a LEFT face wider than 10, and a
 * lintel's long face is its RIGHT one, so no gate ever said anything. The word is laid over that face here, on a
 * dark plate (the hazard stripes would swallow it).
 */
export function gateLintel(b: Box3, label: string, seed: number): Surface {
  const s = edgeGatePart(b, undefined, seed);
  const [, y0, z0, x1, y1, z1] = b;
  const w = y1 - y0;
  const u0 = Math.max(2, (w - label.length * 4 + 1) / 2);
  s.quad({ x: x1, y: y1, z: z0 }, { x: 0, y: -w, z: 0 }, { x: 0, y: 0, z: z1 - z0 }, (f) => {
    if (f.u < u0 - 2.5 || f.u > u0 + label.length * 4 + 1.5 || f.v < 0.8 || f.v > f.h - 0.4) return false;
    if (sign(f, label, u0, f.h - 1.5)) return true;
    f.mat = M.STEEL_DARK;
    f.alb = 0.14;
    return true;
  }, FACE.RIGHT, 0.5);
  return s;
}

export const GATE = edgeGateBoxes(L, MH.gate);

export const MHK = {
  bg: 'mh.bg',
  shutter: (k: number) => `mh.shutter.${k}`,
  button: (p: boolean) => `mh.button.${p ? 'down' : 'up'}`,
  viewer: (hi: boolean) => `mh.viewer.${hi ? 'hi' : 'lo'}`,
  booth: (st: BoothState) => `mh.booth.${st}`,
  flag: (up: boolean, note: boolean) => `mh.flag.${up ? 'up' : 'down'}${note ? '.note' : ''}`,
  radiator: 'mh.radiator',
  crates: 'mh.crates',
  bench: 'mh.bench',
  cube: (id: string) => `mh.cube.${id}`,
  postA: 'mh.gate.a',
  postB: 'mh.gate.b',
  lintel: 'mh.gate.l',
} as const;

export const HALL_CUBES: Record<string, { box: Box3; marks: { top?: CubeMark; left?: CubeMark; right?: CubeMark }; seed: number; num: string; halfHeart?: boolean }> = {
  smile: { box: CUBE_SPOTS.smile, marks: { right: 'smile', left: 'number', top: 'none' }, seed: 901, num: '12' },
  heartHalf: { box: CUBE_SPOTS.heart, marks: { left: 'none', right: 'number', top: 'none' }, seed: 902, num: '31', halfHeart: true },
  heart: { box: CUBE_SPOTS.heart, marks: { left: 'heart', right: 'number', top: 'none' }, seed: 902, num: '31' },
  smileNear: { box: CUBE_SPOTS.smileNear, marks: { left: 'smile', right: 'heart', top: 'none' }, seed: 903, num: '12' },
};

export function jobs(): BakeJob[] {
  const j: BakeJob[] = [
    { key: MHK.bg, build: buildBackground },
    { key: MHK.button(false), build: () => buildButton(false) },
    { key: MHK.button(true), build: () => buildButton(true) },
    { key: MHK.viewer(true), build: () => buildViewer(true) },
    { key: MHK.viewer(false), build: () => buildViewer(false) },
    { key: MHK.radiator, build: buildRadiator },
    { key: MHK.crates, build: buildCrates },
    { key: MHK.bench, build: buildBench },
    { key: MHK.postA, build: () => edgeGatePart(GATE.postA, undefined, 911) },
    { key: MHK.postB, build: () => edgeGatePart(GATE.postB, undefined, 912) },
    { key: MHK.lintel, build: () => gateLintel(GATE.lintel, 'RANGIERBODEN', 913) },
  ];
  for (let k = 0; k <= SHUTTER_FRAMES; k++) j.push({ key: MHK.shutter(k), build: () => buildShutter(k) });
  for (const st of ['empty', 'desk', 'birds'] as BoothState[]) j.push({ key: MHK.booth(st), build: () => buildBooth(st) });
  for (const up of [false, true]) for (const note of [false, true]) j.push({ key: MHK.flag(up, note), build: () => buildFlag(up, note) });
  for (const [id, c] of Object.entries(HALL_CUBES)) j.push({ key: MHK.cube(id), build: () => buildHallCube(c.box, c.marks, c.seed, c.num, c.halfHeart) });
  return j;
}

const B = (b: Box3) => b as number[];
export const PREVIEW = {
  lighting: LIGHTING,
  items: (light: string) => [
    { key: MHK.bg, build: buildBackground, bg: true },
    { key: 'booth', build: () => buildBooth(light === 'open' ? 'birds' : 'empty'), box: B(BOOTH_BOX) },
    { key: 'shutter', build: () => buildShutter(light === 'open' ? SHUTTER_FRAMES : 0), box: B(SHUTTER_BOX) },
    { key: 'flag', build: () => buildFlag(light === 'open', false), box: B(FLAG_BOX) },
    { key: 'button', build: () => buildButton(false), box: B(MH.button) },
    { key: 'vh', build: () => buildViewer(true), box: B(MH.viewerHigh) },
    { key: 'vl', build: () => buildViewer(false), box: B(MH.viewerLow) },
    { key: 'rad', build: buildRadiator, box: B([2, 160, 0, 14, 196, 35]) },
    { key: 'crates', build: buildCrates, box: B(MH.crates) },
    { key: 'bench', build: buildBench, box: B(MH.bench) },
    { key: 'cube1', build: () => buildHallCube(HALL_CUBES.smile.box, HALL_CUBES.smile.marks, 901, '12'), box: B(CUBE_SPOTS.smile) },
    { key: 'cube2', build: () => buildHallCube(HALL_CUBES.heart.box, HALL_CUBES.heart.marks, 902, '31'), box: B(CUBE_SPOTS.heart) },
    { key: 'ga', build: () => edgeGatePart(GATE.postA), box: B(GATE.postA) },
    { key: 'gb', build: () => edgeGatePart(GATE.postB), box: B(GATE.postB) },
    { key: 'gl', build: () => gateLintel(GATE.lintel, 'RANGIERBODEN', 913), box: B(GATE.lintel) },
  ],
};
