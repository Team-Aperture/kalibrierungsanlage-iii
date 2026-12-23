/**
 * The tall top hats from the lost-property office. A „Zylinder“ is a hat, and it is also
 * the part of a lock that a key goes into, so H1 and HATZZ simply had to have one each.
 *
 * They are soft: a hat is a line (from the head to its lid) with a width around it. That
 * way the same few strokes of the brush can stand, lean, sway, topple over at the end,
 * grow out of the brim, or fold themselves up under the ceiling of a lift.
 */

import { stepped } from '../brand/fx';
import { PALETTE_U32 } from '../palette';
import { get, img, put, T, type Img } from './pix';

export type HatOwner = 'h1' | 'hatzz' | 'wels';
export type HatPoint = [number, number];

/** Whether H1 and HATZZ wear them. Films and sprites look here; the scene keeps it up to date. */
let worn = false;
export const hatsOn = (): boolean => worn;
export const wearHats = (on: boolean): void => void (worn = on);
export const hasHat = (kind: string): kind is HatOwner => kind === 'h1' || kind === 'hatzz';

/** Black felt from shade to light, the edge of the lid, and what is under the brim. */
const FELT = [2, 3, 3, 4, 5, 6, 7];
const LID = 8;
const UNDER = 4;
/** Bright, mid and dark colour of the ribbons, and where they sit (from the brim upwards). */
const RIBBON: Record<HatOwner, { col: [number, number, number]; at: Array<[number, number]> }> = {
  h1: { col: [27, 26, 16], at: [[2.4, 6]] },
  hatzz: { col: [27, 25, 24], at: [[2.2, 4.1], [5.4, 7.3]] },
  wels: { col: [19, 18, 17], at: [[2.4, 6]] },
};
/** Ribbons shine like the eyes above which they sit. */
const GLOW = new Set([27, 26, 16, 25, 24]);

/** Full length in pixels. */
export const HAT_LENGTH: Record<HatOwner, number> = { h1: 116, hatzz: 101, wels: 70 };
/** Length of a hat that is folded flat. */
const FLAT = 3;

export interface HatStyle {
  width?: number;
  /** Half the length of the brim. */
  brim?: number;
}

/**
 * Draws a hat along `line` (dense points from the head upwards). For every pixel the
 * nearest point of the line says how far up the hat it is and on which side.
 */
export function feltAlong(a: Img, who: HatOwner, line: HatPoint[], { width = 10, brim = 10.5 }: HatStyle = {}): void {
  const n = line.length;
  const len = new Float32Array(n);
  for (let i = 1; i < n; i++) len[i] = len[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
  const L = len[n - 1];
  const dirs = line.map((_, i): HatPoint => {
    const p = line[Math.max(0, i - 3)];
    const q = line[Math.min(n - 1, i + 3)];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  });
  const near = new Int16Array(a.w * a.h).fill(-1);
  const dist = new Float32Array(a.w * a.h).fill(1e9);
  const reach = Math.ceil(width / 2 + 2);
  // The part of the picture that gets any felt at all.
  let [x0, y0, x1, y1] = [line[0][0] - brim, line[0][1] - brim, line[0][0] + brim, line[0][1] + brim];
  for (let i = 0; i < n; i++) {
    const [cx, cy] = line[i];
    x0 = Math.min(x0, cx - reach);
    x1 = Math.max(x1, cx + reach);
    y0 = Math.min(y0, cy - reach);
    y1 = Math.max(y1, cy + reach);
    for (let y = Math.max(0, Math.floor(cy) - reach); y <= Math.min(a.h - 1, Math.floor(cy) + reach); y++)
      for (let x = Math.max(0, Math.floor(cx) - reach); x <= Math.min(a.w - 1, Math.floor(cx) + reach); x++) {
        const d = (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2;
        const k = y * a.w + x;
        if (d < dist[k]) {
          dist[k] = d;
          near[k] = i;
        }
      }
  }
  x0 = Math.max(0, Math.floor(x0) - 2);
  y0 = Math.max(0, Math.floor(y0) - 2);
  x1 = Math.min(a.w - 1, Math.ceil(x1) + 2);
  y1 = Math.min(a.h - 1, Math.ceil(y1) + 2);
  const { col, at } = RIBBON[who];
  const [bx, by] = dirs[0];
  const [ox, oy] = line[0];
  const own = img(a.w, a.h);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const i = near[y * a.w + x];
      if (i >= 0 && L > 0) {
        const [tx, ty] = dirs[i];
        const ex = x + 0.5 - line[i][0];
        const ey = y + 0.5 - line[i][1];
        const side = ex * -ty + ey * tx;
        // A little wider towards the lid, as it should be.
        const half = width / 2 + 1.2 * Math.max(0, (len[i] / L - 0.86) / 0.14) * (L > 30 ? 1 : 0);
        if (Math.abs(side) <= half && ((i > 0 && i < n - 1) || Math.abs(ex * tx + ey * ty) < 0.6)) {
          const t = side / half;
          const lit = 0.42 - (-ty * t * 0.62 + tx * t * 0.78) * 0.55;
          const s = len[i];
          own.p[y * a.w + x] = at.some(([p, q]) => s >= p && s < q) ? (lit > 0.8 ? col[0] : lit > 0.22 ? col[1] : col[2]) : s > L - 1.3 ? LID : FELT[Math.max(0, Math.min(6, Math.floor(lit * 7)))];
        }
      }
      // The brim, curled up a little at both ends.
      const dx = x + 0.5 - ox;
      const dy = y + 0.5 - oy;
      const v = dx * bx + dy * by;
      const u = dx * -by + dy * bx;
      if (Math.abs(u) >= brim) continue;
      const curl = (1.6 * Math.max(0, Math.abs(u) / brim - 0.55)) / 0.45;
      if (v > curl - 0.9 && v < curl + 1.5) own.p[y * a.w + x] = v > curl + 0.5 ? LID : UNDER;
    }
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const c = own.p[y * a.w + x];
      if (c !== T) put(a, x, y, c);
      else if (get(own, x - 1, y) !== T || get(own, x + 1, y) !== T || get(own, x, y - 1) !== T || get(own, x, y + 1) !== T) put(a, x, y, 0);
    }
}

/** A smooth line through a handful of points. */
export function through(p: HatPoint[], per = 24): HatPoint[] {
  const q: HatPoint[] = [[2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]], ...p, [2 * p[p.length - 1][0] - p[p.length - 2][0], 2 * p[p.length - 1][1] - p[p.length - 2][1]]];
  const out: HatPoint[] = [];
  for (let i = 1; i < q.length - 2; i++) {
    const [a, b, c, d] = [q[i - 1], q[i], q[i + 1], q[i + 2]];
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const f = (j: 0 | 1): number => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
}

export interface Stance {
  /** Lean of the head in radians. */
  tilt: number;
  /** How far the hat hangs back or swings out, in radians at the top. */
  sway: number;
  /** H1's is a little too long for itself: to which side the end topples (−1…1, 0 = upright). */
  fall: number;
  /** How much of it is there: 0 folded flat, 1 all of it (and a bit more in full swing). */
  grow: number;
}

const smooth = (v: number): number => {
  const k = Math.max(0, Math.min(1, v));
  return k * k * (3 - 2 * k);
};

/** Where a standing hat goes, from the head (0, 0) upwards. */
export function standingLine(who: HatOwner, { tilt, sway, fall, grow }: Stance): HatPoint[] {
  const L = Math.max(FLAT, HAT_LENGTH[who] * grow);
  const n = Math.max(6, Math.round(L * 1.5));
  const line: HatPoint[] = [[0, 0]];
  let x = 0;
  let y = 0;
  for (let i = 1; i <= n; i++) {
    const k = i / n;
    let ang = tilt * (1 - 0.25 * k) + sway * k ** 1.6;
    if (who === 'h1') ang += smooth((k - 0.58) / 0.42) * 2.8 * fall * smooth((grow - 0.55) / 0.45);
    else ang += 0.035 * Math.sin(k * 6) * Math.min(1, grow);
    x += (Math.sin(ang) * L) / n;
    y -= (Math.cos(ang) * L) / n;
    line.push([x, y]);
  }
  return line;
}

/** A finished picture; (ax, ay) is the point that sits on the head. */
export interface HatPic extends Img {
  ax: number;
  ay: number;
}

export const HAT_W = 176;
export const HAT_H = 132;
const HAT_AX = HAT_W / 2;
const HAT_AY = HAT_H - 8;

const pics = new Map<string, HatPic>();

/** A standing hat, in steps fine enough for the eye and coarse enough to be kept. */
export function standingHat(who: HatOwner, s: Stance): HatPic {
  const q = { tilt: Math.round(s.tilt * 20) / 20, sway: Math.round(s.sway * 25) / 25, fall: Math.round(s.fall * 8) / 8, grow: Math.round(s.grow * 40) / 40 };
  const key = hatKey(who, q);
  let pic = pics.get(key);
  if (pic) return pic;
  if (pics.size > 260) pics.clear();
  pic = Object.assign(img(HAT_W, HAT_H), { ax: HAT_AX, ay: HAT_AY });
  feltAlong(
    pic,
    who,
    standingLine(who, q).map(([x, y]): HatPoint => [x + HAT_AX, y + HAT_AY]),
  );
  pics.set(key, pic);
  return pic;
}

const hatKey = (who: HatOwner, s: Stance): string => `${who}:${s.tilt.toFixed(2)}:${s.sway.toFixed(2)}:${s.fall.toFixed(3)}:${s.grow.toFixed(3)}`;
/** The rounded stance a hat is drawn in; two equal keys are the same picture. */
export const stanceKey = (who: HatOwner, s: Stance): string =>
  hatKey(who, { tilt: Math.round(s.tilt * 20) / 20, sway: Math.round(s.sway * 25) / 25, fall: Math.round(s.fall * 8) / 8, grow: Math.round(s.grow * 40) / 40 });

/** The felt in the light of the room; ribbons shine by themselves. */
export const hatColour = (c: number, steps: number): number => (steps === 0 || GLOW.has(c) ? c : stepped(c, steps));

// ---------------------------------------------------------------- in the lift

/** A cabin that is too low for even one of them, seen from the front; the middle of its floor is (0, 0). */
export interface Cabin {
  /** Height of the ceiling, and how far left and right the walls are. */
  ceiling: number;
  wall: number;
  /** Top of the hood of whoever stands in the middle. */
  hood: number;
}

/** The real one in the rooms, and the one in the films. */
export const TIGHT = { lift: { ceiling: 61, wall: 18, hood: 29 }, film: { ceiling: 67, wall: 22, hood: 30 } } as const satisfies Record<string, Cabin>;
/** Room around a cabin in the picture of a folded hat. */
export const CABIN_PAD = 14;

/**
 * A hat on a head at (hx, hy) in the cabin. H1's goes up, along the ceiling and down again
 * on the other side; HATZZ's bends over and comes to rest on the player's hood.
 */
export function foldedPic(who: 'h1' | 'hatzz', hx: number, hy: number, c: Cabin): Img {
  const top = -c.ceiling;
  const end = c.wall - 6;
  const line: HatPoint[] =
    who === 'hatzz'
      ? [[hx, hy], [hx, hy - 6.8], [hx - 3.2, hy - 11.4], [Math.max(3.4, hx - 8.4), hy - 11.8], [Math.max(1, hx - 12.6), hy - 7.6], [0.4, Math.min(hy + 1.4, -c.hood - 8)], [0.4, -c.hood]]
      : [[hx, hy], [hx + 0.5, hy - 9.4], [hx + 2, Math.min(hy - 14, top + 13.4)], [hx + 7.2, top + 9.6], [(hx + end) / 2 + 2, top + 9.2], [end - 4, top + 9.6], [end, top + 13], [end + 0.3, top + 19]];
  const h = c.ceiling + CABIN_PAD;
  const pic = img(c.wall * 2 + CABIN_PAD * 2, h);
  feltAlong(
    pic,
    who,
    through(line).map(([u, v]): HatPoint => [u + c.wall + CABIN_PAD, v + h]),
    { width: 8.6, brim: 9 },
  );
  return pic;
}

export function foldedHat(g: CanvasRenderingContext2D, who: 'h1' | 'hatzz', x: number, y: number, hx: number, hy: number, c: Cabin): void {
  hx = Math.round(hx);
  hy = Math.round(hy);
  const key = `cabin:${[who, hx, hy, c.ceiling, c.wall, c.hood].join()}`;
  const cv = canvases.get(key) ?? keep(key, canvasOf(foldedPic(who, hx, hy, c)));
  g.drawImage(cv, Math.round(x) - c.wall - CABIN_PAD, Math.round(y) - cv.height);
}

// ---------------------------------------------------------------- plain canvases

const canvases = new Map<string, HTMLCanvasElement>();
function keep(key: string, cv: HTMLCanvasElement): HTMLCanvasElement {
  if (canvases.size > 80) canvases.clear();
  canvases.set(key, cv);
  return cv;
}

export function canvasOf(a: Img, steps = 0): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = a.w;
  cv.height = a.h;
  const ctx = cv.getContext('2d')!;
  const pic = ctx.createImageData(a.w, a.h);
  const u = new Uint32Array(pic.data.buffer);
  for (let i = 0; i < u.length; i++) u[i] = a.p[i] === T ? 0 : PALETTE_U32[hatColour(a.p[i], steps)];
  ctx.putImageData(pic, 0, 0);
  return cv;
}

/** A standing hat with the head at (x, y), for the films. */
export function drawHat(g: CanvasRenderingContext2D, who: HatOwner, s: Stance, x: number, y: number, steps = 0): void {
  const key = `${stanceKey(who, s)}@${steps}`;
  const cv = canvases.get(key) ?? keep(key, canvasOf(standingHat(who, s), steps));
  g.drawImage(cv, Math.round(x) - HAT_AX, Math.round(y) - HAT_AY);
}

// ---------------------------------------------------------------- next to a conversation

/** Everything above a portrait, in portrait pixels: how far it reaches up and to the sides. */
export const POKE = { up: 100, side: 24 } as const;

/**
 * Portraits end at the top of the ring, and that is exactly where the trouble starts: the
 * hats stick out of the frame. `heads` are the tops of the heads in the 32 × 32 picture.
 */
export function portraitHats(heads: Array<{ who: 'h1' | 'hatzz'; x: number; y: number; scale: number; grow: number }>): HTMLCanvasElement {
  const key = `portrait:${heads.map((h) => `${h.who},${h.x},${h.y},${h.scale},${h.grow}`).join()}`;
  const known = canvases.get(key);
  // A canvas can only be in one place of the page, so every line gets its own copy.
  const pic = known ?? ((): HTMLCanvasElement => {
    const a = img(32 + POKE.side * 2, 32 + POKE.up);
    for (const h of heads) {
      const k = h.scale / 1.3;
      const line = standingLine(h.who, { tilt: h.who === 'h1' ? 0.1 : 0.03, sway: 0, fall: 1, grow: h.grow }).map(([x, y]): HatPoint => [x * k + h.x + POKE.side, y * k + h.y + POKE.up]);
      feltAlong(a, h.who, line, { width: 13.5 * h.scale, brim: 14.5 * h.scale });
    }
    return keep(key, canvasOf(a));
  })();
  const cv = document.createElement('canvas');
  cv.width = pic.width;
  cv.height = pic.height;
  cv.getContext('2d')!.drawImage(pic, 0, 0);
  return cv;
}
