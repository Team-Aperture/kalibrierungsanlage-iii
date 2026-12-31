/**
 * The external inspector: a round white enamel sign on two short legs. Where others have a face
 * he has a split-flap display with six places. It says what he thinks, which is not always what
 * he says. He wears a green cycling jacket with a reflective stripe, a satchel, one trouser clip
 * (no trousers) and carries a mirror on a telescopic rod, because the interesting side of a
 * thing is usually its back.
 *
 * se/sw show the sign, ne/nw its back. The letters are not part of the frames: `display` says
 * where the flaps hang, and whoever draws him puts the word there.
 */

import { NAME } from '../../content/k4/name';
import { C } from '../palette';
import type { ActorAnim, ActorFrames } from './index';
import { flaps } from './klappen';
import { each, img, outline, over, put, T, type Img } from './pix';

// Wide enough for the mirror on its stick at full stretch, in every facing.
const FW = 68;
const FH = 52;
const AX = 34;
const AY = 49;
export const R = 13.9;

export interface Pose {
  dx: number;
  dy: number;
  /** The sign leans to one side (−1…1) or nods (px). */
  tilt: number;
  nod: number;
  /** Phase of the walk, 0 = standing. */
  step: number;
  /** Near arm (left in se) and far arm (right in se): angle from straight down, outwards. */
  near: number;
  far: number;
  /** The mirror: in the far hand, how far the rod is pulled out, and its angle. */
  mirror: boolean;
  rod: number;
  rodA: number;
  back: boolean;
  /** A round sticker in his near hand. */
  sticker: boolean;
}

type P2 = readonly [number, number];
export function line(a: Img, x0: number, y0: number, x1: number, y1: number, c: number, w = 1): void {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = y0 + ((y1 - y0) * i) / n;
    for (let k = 0; k < w; k++) put(a, x + (Math.abs(x1 - x0) < Math.abs(y1 - y0) ? k : 0), y + (Math.abs(x1 - x0) < Math.abs(y1 - y0) ? 0 : k), c);
  }
}

/** Enamel: flat and white, with a narrow shade along the lower right edge. */
const enamel = (nx: number, ny: number, d: number): number => {
  const v = (nx * 0.62 + ny * 0.78) / Math.max(d, 0.001);
  if (d > 0.93) return v > 0.5 ? C.S7 : v > -0.3 ? C.S8 : C.S9;
  if (d > 0.84 - Math.max(0, v - 0.55) * 0.14 && v > 0.42) return C.S10;
  return C.WHITE;
};

/** The sign itself; the thick edge shows on the side he turns away from. */
export function sign(cx: number, cy: number, r: number, back: boolean, w = FW, h = FH): Img {
  const a = img(w, h);
  each(a, (x, y) => (Math.hypot((x - cx + 1.9) / (r * 0.98), (y - cy) / r) <= 1 ? (y - cy > r * 0.3 ? C.S5 : C.S6) : T));
  each(a, (x, y) => {
    const nx = (x - cx) / (r * 0.98);
    const ny = (y - cy) / r;
    const d = Math.hypot(nx, ny);
    if (d > 1) return T;
    if (back) return d > 0.9 ? C.S6 : nx * 0.55 + ny * 0.7 > 0.45 ? C.S7 : nx * 0.55 + ny * 0.7 < -0.5 ? C.S9 : C.S8;
    return enamel(nx, ny, d);
  });
  return outline(a, C.VOID);
}

const jacket = (v: number): number => (v < 0.2 ? C.G0 : v < 0.62 ? C.G1 : C.G2);

function arm(a: Img, x: number, y: number, ang: number, side: 1 | -1, lit: number): P2 {
  const len = 7;
  const dx = Math.sin(ang) * side;
  const dy = Math.cos(ang);
  const w = img(a.w, a.h);
  each(w, (px, py) => {
    const t = (px - x) * dx + (py - y) * dy;
    const s = Math.abs((px - x) * -dy + (py - y) * dx);
    if (t < -0.6 || t > len || s > 1.35) return T;
    return t > len - 1.2 ? C.S9 : jacket(lit);
  });
  const hx = x + dx * (len + 1);
  const hy = y + dy * (len + 1);
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (Math.abs(i) + Math.abs(j) < 2) put(w, hx + i, hy + j, i + j < 0 ? C.S10 : C.S8);
  over(a, outline(w, C.VOID));
  return [hx, hy];
}

function mirrorTool(a: Img, hx: number, hy: number, rod: number, ang: number): void {
  const m = img(a.w, a.h);
  const dx = Math.sin(ang);
  const dy = -Math.cos(ang);
  line(m, hx - dx * 3, hy - dy * 3, hx + dx * 1, hy + dy * 1, C.BR3);
  line(m, hx + dx * 1, hy + dy * 1, hx + dx * rod * 0.5, hy + dy * rod * 0.5, C.S9);
  line(m, hx + dx * rod * 0.5, hy + dy * rod * 0.5, hx + dx * rod, hy + dy * rod, C.S7);
  const mx = hx + dx * (rod + 3.4);
  const my = hy + dy * (rod + 3.4);
  each(m, (x, y) => {
    const u = x - mx;
    const v = y - my;
    const d = Math.hypot(u, v);
    if (d > 3.9) return T;
    if (d > 2.8) return u + v < 0 ? C.S10 : C.S7;
    return u - v < -1.2 ? C.WHITE : u - v < 0.4 ? C.CYAN : u - v < 1.8 ? C.MINT : C.CYAN;
  });
  over(a, outline(m, C.VOID));
}

interface Drawn {
  a: Img;
  /** Where the flaps go (centre of the display) and how the sign leans. */
  sx: number;
  sy: number;
}

function drawFigure(p: Pose): Drawn {
  const a = img(FW, FH);
  const bx = AX + p.dx;
  const by = AY + p.dy;

  // Legs, the trouser clip on the right one.
  const legs = img(FW, FH);
  const lift = (ph: number) => (p.step ? Math.max(0, Math.round(Math.sin(p.step + ph) * 2)) : 0);
  const swing = (ph: number) => (p.step ? Math.round(Math.cos(p.step + ph) * 1.4) : 0);
  for (const [lx, l, s, clip] of [[-3, lift(0), swing(0), false], [2, lift(Math.PI), swing(Math.PI), true]] as const) {
    for (let j = 2; j < 8; j++) {
      put(legs, bx + lx + (j < 5 ? s : 0), AY - j - l, C.S7);
      put(legs, bx + lx + 1 + (j < 5 ? s : 0), AY - j - l, C.S5);
    }
    if (clip) for (let i = -1; i <= 2; i++) put(legs, bx + lx + i + s, AY - 3 - l, i === 2 ? C.OCHRE : C.AMBER);
    for (let i = -1; i <= 3; i++) {
      put(legs, bx + lx + i + s, AY - 1 - l, i < 1 ? C.S4 : C.S3);
      put(legs, bx + lx + i + s, AY - l, C.S9);
    }
  }
  over(a, outline(legs, C.VOID));

  const top = by - 18;
  const hem = by - 6;
  // Far arm behind the body (with the mirror in it, the arm comes in front later).
  if (!p.mirror && !p.back) arm(a, bx + 4.6, top + 3.4, p.far, 1, 0.3);

  // Jacket.
  const body = img(FW, FH);
  each(body, (x, y) => {
    const v = (y - top) / (hem - top);
    if (v < 0 || v > 1) return T;
    const half = 4.6 + v * 1.5;
    const u = (x - bx) / half;
    if (Math.abs(u) > 1) return T;
    if (v > 0.5 && v < 0.68) return u > 0.55 ? C.S9 : C.WHITE;
    if (!p.back && Math.abs(x - bx - 1) < 0.5) return C.S7;
    return jacket(0.72 - u * 0.5 - (p.back ? 0.14 : 0));
  });
  // The satchel strap.
  const x0 = p.back ? bx - 4 : bx + 4;
  const x1 = p.back ? bx + 5 : bx - 5;
  for (let i = 0; i <= 14; i++) {
    const x = x0 + ((x1 - x0) * i) / 14;
    const y = top + 0.5 + ((hem - top - 3) * i) / 14;
    put(body, x, y, C.BR4);
  }
  over(a, outline(body, C.VOID));
  // The satchel on his hip.
  const bag = img(FW, FH);
  const qx = Math.round(p.back ? bx + 5 : bx - 10);
  const qy = Math.round(hem - 5);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) put(bag, qx + i, qy + j, j < 3 ? (i === 0 ? C.OCHRE : C.BR4) : i === 5 ? C.BR2 : C.BR3);
  put(bag, qx + 2, qy + 3, C.S10);
  put(bag, qx + 3, qy + 3, C.S10);
  over(a, outline(bag, C.VOID));

  // Neck.
  for (let j = 0; j < 3; j++) {
    put(a, bx - 1, top - j, C.S9);
    put(a, bx, top - j, C.S8);
    put(a, bx + 1, top - j, C.S6);
  }

  const cx = bx + p.tilt * 1.2 + (p.back ? -0.5 : 0.5);
  const cy = top - R - 0.1 + p.nod;
  if (p.back) {
    if (p.mirror) {
      const h = arm(a, bx - 5, top + 3.4, p.far, -1, 0.6);
      mirrorTool(a, h[0], h[1], p.rod, -p.rodA);
    } else arm(a, bx - 5, top + 3.4, p.near, -1, 0.6);
    arm(a, bx + 5, top + 3.4, p.near, 1, 0.3);
  }
  over(a, sign(cx, cy, R, p.back));
  if (p.back) {
    backLabel(a, cx, cy);
  } else {
    // A glint on the enamel.
    for (const [x, y] of [[-7, -7], [-6, -8], [-5, -9], [-8, -6]] as const) put(a, cx + x, cy + y, C.WHITE);
    const hand = arm(a, bx - 5.4, top + 3.4, p.near, -1, 0.7);
    if (p.sticker) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.hypot(i, j) < 2.5) put(a, hand[0] + i, hand[1] - 3 + j, Math.hypot(i, j) > 1.8 ? C.G2 : C.WHITE);
    if (p.mirror) {
      const g = arm(a, bx + 5, top + 3.4, p.far, 1, 0.4);
      mirrorTool(a, g[0], g[1], p.rod, p.rodA);
    }
  }
  return { a, sx: cx, sy: cy };
}

/** The works of the display, four screws, and a label that says what every back says. */
export function backLabel(a: Img, cx: number, cy: number): void {
  const k = img(a.w, a.h);
  for (let j = -5; j <= 5; j++) for (let i = -9; i <= 9; i++) put(k, cx + i, cy + j, j === -5 ? C.S7 : j === 5 || i === 9 ? C.S4 : C.S6);
  for (let j = -4; j <= 4; j++) for (let i = -7; i <= 7; i++) put(k, cx + i, cy + j, C.WHITE);
  over(a, k);
  const t = ['1000000000000', '1000000000000', '1100001000100', '1010001010100', '1010001010100', '1100100101001'];
  t.forEach((r, y) => [...r].forEach((c, x) => c === '1' && put(a, cx - 6 + x, cy - 3 + y, C.G1)));
  for (const [sx, sy] of [[-7, -8], [7, -8], [-7, 8], [7, 8]] as const) put(a, cx + sx, cy + sy, C.S4);
}

const STAND: Pose = { dx: 0, dy: 0, tilt: 0, nod: 0, step: 0, near: 0.18, far: 0.5, mirror: true, rod: 10, rodA: 0.42, back: false, sticker: false };

/** Mirrored about his feet, so that he does not jump sideways when he turns round. */
function turned(a: Img): Img {
  const o = img(a.w, a.h);
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) put(o, 2 * AX - x, y, a.p[y * a.w + x]);
  return o;
}

/** Where his feet are in a still. */
export const FEET = { x: AX, y: AY };
/** One picture of him with the letters in place, for photos and films. */
export function still(p: Partial<Pose>, word: string = NAME, mirrored = false, flip: number[] = []): Img {
  const f = frame({ ...STAND, ...p }, mirrored);
  const a: Img = { w: FW, h: FH, p: f.p.slice() };
  if (f.display) flaps(a, AX + f.display[0] - 11, AY + f.display[1] - 2, word, false, flip, f.display[2]);
  return a;
}
/** Only his head, pretending to be something else (41 × 41, centred). */
export function nurKopf(word: string, r = 13.4, tilt = 0): Img {
  const a = sign(20.5, 20.5, r, false, 41, 41);
  flaps(a, 9, 18, word, false, [], tilt);
  return a;
}

interface Frame {
  p: Uint8Array;
  display: [number, number, number] | null;
}
function frame(p: Pose, mirrored: boolean): Frame {
  const d = drawFigure(p);
  const a = mirrored ? turned(d.a) : d.a;
  const sx = Math.round(d.sx);
  const sy = Math.round(d.sy);
  const cx = mirrored ? 2 * AX - sx : sx;
  if (!p.back) return { p: a.p, display: [cx - AX, sy - AY, mirrored ? -p.tilt : p.tilt] };
  // The label on his back is mirrored with him, but not its letters.
  if (mirrored) for (let j = -4; j <= 4; j++) for (let i = -7; i <= 7; i++) a.p[(sy + j) * FW + cx + i] = d.a.p[(sy + j) * FW + sx + i];
  return { p: a.p, display: null };
}

const W = Math.PI * 2;
const DEFS: Record<string, { fps: number; loop: boolean; poses: Array<Partial<Pose>> }> = {
  idle: { fps: 1.6, loop: true, poses: [{}, { rodA: 0.4 }, { rodA: 0.36, near: 0.14 }, { rodA: 0.4 }] },
  walk: { fps: 9, loop: true, poses: [0, 1, 2, 3, 4, 5].map((i) => ({ step: 0.001 + (i / 6) * W, dy: i % 3 === 1 ? -1 : 0, tilt: Math.sin((i / 6) * W) * 0.5, near: 0.2 + Math.sin((i / 6) * W) * 0.35, rodA: 0.42 + Math.sin((i / 6) * W) * 0.05 })) },
  talk: { fps: 5, loop: true, poses: [{ near: 0.7 }, { near: 1.0, nod: 1 }, { near: 0.8, tilt: 0.3 }, { near: 0.5, nod: 1 }, { near: 0.9, tilt: -0.3 }] },
  nicken: { fps: 6, loop: false, poses: [{}, { nod: 1 }, { nod: 2 }, { nod: 1 }, {}, { nod: 1 }, { nod: 2 }, {}] },
  /** Out with the rod: what does it look like from behind? */
  spiegel: { fps: 6, loop: false, poses: [{ rod: 11, rodA: 0.5 }, { rod: 13, rodA: 0.7, far: 0.8 }, { rod: 15, rodA: 0.95, far: 1.0, tilt: 0.4 }, { rod: 15, rodA: 1.05, far: 1.05, tilt: 0.5 }, { rod: 15, rodA: 0.98, far: 1.05, tilt: 0.5 }, { rod: 15, rodA: 1.05, far: 1.05, tilt: 0.5 }, { rod: 15, rodA: 0.98, far: 1.05, tilt: 0.5 }, { rod: 13, rodA: 0.7, far: 0.8 }, { rod: 11, rodA: 0.5 }] },
  /** A sticker is taken out, held up, and put on with care. */
  kleben: { fps: 6, loop: false, poses: [{ near: 0.5 }, { near: 1.2, sticker: true }, { near: 1.9, sticker: true }, { near: 2.1, sticker: true, tilt: -0.4 }, { near: 2.1, sticker: true, tilt: -0.4 }, { near: 1.6, sticker: true, nod: 1 }, { near: 1.3, sticker: true, nod: 1 }, { near: 1.3 }, { near: 0.8 }, { near: 0.3 }] },
  winken: { fps: 6, loop: true, poses: [{ near: 2.4 }, { near: 2.7, tilt: -0.3 }, { near: 2.4 }, { near: 2.1, tilt: 0.2 }] },
  /** Something behind this sign is thinking, and the flaps are not fast enough. */
  denken: { fps: 3, loop: true, poses: [{ tilt: 0.7, near: 0.1 }, { tilt: 0.7, near: 0.1, nod: 1 }, { tilt: 0.7, near: 0.1 }, { tilt: 0.6, near: 0.1 }] },
};

/** The sign from close up: the whole face is what it says. `flip` flaps are still turning. */
export function prueferPortrait(word: string, flip: number[] = []): Uint8Array {
  const a = img(32, 32);
  const cy = 15.4;
  // Collar.
  each(a, (x, y) => {
    const half = 11 + (y - 28) * 2.6;
    return y < 28 || Math.abs(x - 16) > half ? T : jacket(0.7 - ((x - 16) / half) * 0.5);
  });
  outline(a, C.VOID);
  const s = img(32, 32);
  each(s, (x, y) => (Math.hypot((x - 15.2) / 16, (y - cy) / 16) <= 1 ? C.S6 : T));
  each(s, (x, y) => {
    const nx = (x - 16.2) / 16.4;
    const ny = (y - cy) / 16;
    const d = Math.hypot(nx, ny);
    return d > 1 ? T : enamel(nx, ny, d);
  });
  over(a, outline(s, C.VOID));
  flaps(a, 2, Math.round(cy) - 4, word, true, flip, 0);
  return a.p;
}

let cached: ActorFrames | undefined;
export function buildPruefer(): ActorFrames {
  if (cached) return cached;
  const frames: Uint8Array[] = [];
  const display: NonNullable<ActorFrames['display']> = [];
  const anims: Record<string, ActorAnim> = {};
  for (const [name, d] of Object.entries(DEFS)) {
    for (const f of ['se', 'sw', 'ne', 'nw'] as const) {
      const ids: number[] = [];
      for (const p of d.poses) {
        const pic = frame({ ...STAND, ...p, back: f === 'ne' || f === 'nw' }, f === 'sw' || f === 'nw');
        frames.push(pic.p);
        display.push(pic.display);
        ids.push(frames.length - 1);
      }
      anims[`${name}_${f}`] = { frames: ids, fps: d.fps, loop: d.loop };
    }
  }
  cached = { w: FW, h: FH, ax: AX, ay: AY, frames, anims, display, portraits: { [NAME]: prueferPortrait(NAME) }, maxStep: 0 };
  return cached;
}
