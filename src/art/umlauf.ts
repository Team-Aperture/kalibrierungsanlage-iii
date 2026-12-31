/**
 * The Umlaufaufzug as a live view: two openings in a room's back wall behind which
 * cabins pass without ever stopping, up on the left and down on the right.
 *
 * It is not a sprite. For every pixel of an opening the line of sight is followed into
 * the shaft (in this projection it runs along (1, 1, 1)), and whatever it meets first is
 * drawn: the edge of a cabin floor, the floor itself, the cabin's side or its back. So the
 * cabins move in correct perspective, and somebody standing inside is hidden by the wall
 * exactly like everything else.
 */

import { LIFT } from '../content/rooms/k2.layout';
import { bayer, quantize } from './dither';
import type { Opening } from './kit';
import { C, PALETTE_U32, RAMP } from './palette';
import { darkPaint, hazard, steel } from './shaders';
import { sign } from './kit';
import { M } from './materials';
import type { Frag } from './surface';

export type Lane = 0 | 1;

export interface Rider {
  id: string;
  lane: Lane;
  /** Index of the cabin (floor number n sits at n · pitch, moving with the lane). */
  cabin: number;
  /** Draws the passenger with the feet on (x, y) of the given context. */
  draw: (g: CanvasRenderingContext2D, x: number, y: number, t: number) => void;
}

const { x0, w, gap, h, wall, depth, pitch, slab } = LIFT;
const laneX = (l: Lane): number => x0 + (l ? w + gap : 0);

/**
 * Where a passenger stands in a cabin, from the left end of its lane and from the wall's front. A little left of
 * the middle and towards the front: the cabin's middle lies behind the edge of the pillar, and whoever stood
 * right of it (HATZZ, on every ride) could not be seen at all. Six pixels on the screen: more would cut H1,
 * who stands on the left, at the other edge of the opening.
 */
const STAND = { x: (w - wall) / 2 - 3, y: -wall - depth / 2 + 3 };
/** The same place on the screen, for what the room draws over a passenger (a word called out of the cabin). */
export const riderX = (l: Lane): number => laneX(l) + STAND.x - STAND.y;

/** The two holes in the back wall (for the room shell). */
export function liftOpenings(): Opening[] {
  return ([0, 1] as Lane[]).map((l) => ({ wall: 'back', a0: laneX(l), a1: laneX(l) + w, z0: 0, z1: h, depth: wall, open: true, sill: true }));
}

/** Paints the lift's frame, its name and the floor onto the back wall. True where it painted. */
export function liftFrame(f: Frag, floor: string): boolean {
  const x = f.x;
  const z = f.z;
  const a = x0 - 5;
  const b = LIFT.x1 + 5;
  if (x < a || x > b || z > h + 22) return false;
  if (z < h + 4) {
    const pillar = x > x0 + w && x < x0 + w + gap;
    steel(f, 0.62, 701);
    if (x < a + 1 || x > b - 1 || z > h + 3) f.alb = 0.22;
    else if (pillar) {
      // A narrow enamel plate between the openings: up, down, no stop.
      if (z > 24 && z < 44 && x > x0 + w + 1 && x < x0 + w + gap - 1) {
        f.mat = M.PAPER;
        f.alb = 0.82;
        const u = x - (x0 + w + gap / 2);
        const up = z - 38;
        const dn = 30 - z;
        if ((up > -3 && up < 3 && Math.abs(u) < (3 - up) * 0.5) || (dn > -3 && dn < 3 && Math.abs(u) < (3 - dn) * 0.5)) {
          f.mat = M.RED_FLAT;
          f.alb = 0.7;
        }
      } else if (z < 10) hazard(f, 6, 702);
    } else if (z > 6 && Math.floor(z / 9) !== Math.floor((z - 1) / 9)) f.alb = 0.8;
    return true;
  }
  if (z > h + 6 && z < h + 20) {
    darkPaint(f, 0.3, 703);
    if (z < h + 7 || z > h + 19 || x < a + 1 || x > b - 1) {
      f.mat = M.HAZARD;
      f.alb = 0.6;
      return true;
    }
    if (sign(f, 'UMLAUFAUFZUG', x0 + 8, h + 18.5, 0.9)) return true;
    if (sign(f, floor, x0 + 32 - floor.length * 2, h + 12, 0.8, M.HAZARD)) return true;
    return true;
  }
  return false;
}

/** Where the cabins are is a matter of the building, not of the room: they never stop. */
let travelled = 30;

export class LiftView {
  readonly cv: HTMLCanvasElement;
  readonly ox: number;
  readonly oy: number;
  /** Pixels per second; rides hurry a little. */
  speed = 13;
  riders: Rider[] = [];
  private readonly g: CanvasRenderingContext2D;
  private readonly img: ImageData;
  private readonly u32: Uint32Array;
  private readonly mask: HTMLCanvasElement;
  /** Per visible pixel: index, lane, position on the plane where the cabins begin. */
  private readonly idx: Int32Array;
  private readonly lane: Uint8Array;
  private readonly fx: Float32Array;
  private readonly fz: Float32Array;

  constructor() {
    const W = LIFT.x1 - x0;
    this.ox = x0;
    this.oy = Math.floor(x0 / 2 - h);
    const H = Math.ceil(LIFT.x1 / 2) - this.oy + 1;
    this.cv = document.createElement('canvas');
    this.cv.width = W;
    this.cv.height = H;
    this.g = this.cv.getContext('2d')!;
    this.img = this.g.createImageData(W, H);
    this.u32 = new Uint32Array(this.img.data.buffer);
    const idx: number[] = [];
    const lane: number[] = [];
    const fx: number[] = [];
    const fz: number[] = [];
    for (let py = 0; py < H; py++)
      for (let px = 0; px < W; px++) {
        // The point of the wall's front plane (y = 0) under this pixel …
        const X = this.ox + px + 0.5;
        const Z = X / 2 - (this.oy + py + 0.5);
        for (const l of [0, 1] as Lane[]) {
          const u = X - laneX(l);
          if (u <= wall || u >= w || Z <= wall || Z >= h) continue;
          // … and the same line of sight where the wall ends and the shaft begins.
          idx.push(py * W + px);
          lane.push(l);
          fx.push(u - wall);
          fz.push(Z - wall);
        }
      }
    this.idx = Int32Array.from(idx);
    this.lane = Uint8Array.from(lane);
    this.fx = Float32Array.from(fx);
    this.fz = Float32Array.from(fz);
    this.mask = document.createElement('canvas');
    this.mask.width = W;
    this.mask.height = H;
    const mg = this.mask.getContext('2d')!;
    const mi = mg.createImageData(W, H);
    const mu = new Uint32Array(mi.data.buffer);
    for (const i of idx) mu[i] = 0xffffffff;
    mg.putImageData(mi, 0, 0);
  }

  /** Height of a cabin's floor right now. */
  floorOf(lane: Lane, cabin: number): number {
    return (lane ? -travelled : travelled) + cabin * pitch;
  }

  /** The cabin whose floor comes to z = 0 next (up: from below, down: from above). */
  next(lane: Lane): number {
    return lane ? Math.ceil(travelled / pitch) : -Math.ceil(travelled / pitch);
  }

  advance(dt: number): void {
    travelled += this.speed * dt;
  }

  /** One frame. `lit` is the brightness of the cabins (0…1). */
  render(t: number, lit = 1): HTMLCanvasElement {
    const { idx, lane, fx, fz, u32 } = this;
    u32.fill(0);
    const wood = RAMP.wood;
    for (let k = 0; k < idx.length; k++) {
      const u = fx[k];
      const z = fz[k];
      const base = lane[k] ? -travelled : travelled;
      const dz = (((z - base) % pitch) + pitch) % pitch;
      const px = idx[k] % this.cv.width;
      const py = (idx[k] / this.cv.width) | 0;
      let c: number;
      if (dz > pitch - slab) {
        // Front edge of the next cabin's floor.
        const e = dz - (pitch - slab);
        if (e > slab - 1.3) c = C.S10;
        else if (e > slab - 2.4) c = C.S4;
        else if (e < 1) c = C.S2;
        else c = (Math.floor(u + e) >> 2) & 1 ? C.OCHRE : C.S1;
      } else {
        const side = u;
        const floor = dz;
        const d = Math.min(side, floor, depth);
        const cu = u - d;
        const cz = dz - d;
        const hz = cz / (pitch - slab);
        if (d === floor && floor <= depth && floor < side) {
          // Cabin floor: ribbed steel, a coir mat in the middle.
          const mat = d > 5 && d < 16 && cu > 4 && cu < w - 10;
          c = mat ? quantize(0.3 * lit + 0.1, [C.BR0, C.BR1, C.BR2], px, py) : quantize((0.42 + (d % 4 < 1 ? 0.14 : 0)) * lit, RAMP.steel, px, py);
        } else if (d === side) {
          // Side wall, in the shade of the lamp.
          c = quantize((0.24 + hz * 0.2 - (Math.floor(d) % 6 === 0 ? 0.1 : 0)) * lit, wood, px, py);
        } else {
          // Back wall: boards, a brass handrail, an enamel plate, the lamp's glow from above.
          const mid = (w - wall) / 2 - 2;
          const glow = Math.max(0, 1 - Math.hypot((cu - mid) * 0.8, (cz - 58) * 0.62) / 30);
          let v = 0.26 + glow * 0.62;
          if (Math.floor(cu) % 5 === 0) v -= 0.12;
          if (cz > 17 && cz < 19.4) c = cz > 18.2 ? C.AMBER : C.OCHRE;
          else if (cu > mid - 5 && cu < mid + 5 && cz > 30 && cz < 37) c = cz > 32 && cz < 35 && Math.abs(cu - mid) < 3.4 && Math.floor(cu) % 2 ? C.RED_D : bayer(px, py) < 0.2 + glow ? C.WHITE : C.S10;
          else if (cz < 17) c = quantize((0.36 + glow * 0.5 - (Math.floor(cu) % 9 === 0 ? 0.14 : 0)) * lit, RAMP.steel, px, py);
          else c = quantize(v * lit, wood, px, py);
        }
      }
      u32[idx[k]] = PALETTE_U32[c];
    }
    this.g.globalCompositeOperation = 'copy';
    this.g.putImageData(this.img, 0, 0);
    this.g.globalCompositeOperation = 'source-over';
    let drew = false;
    for (const r of this.riders) {
      const z = this.floorOf(r.lane, r.cabin);
      if (z < -pitch || z > h + 8) continue;
      const X = laneX(r.lane) + STAND.x;
      const Y = STAND.y;
      // An arm must not reach past the pillar into the other shaft: every cabin has a side wall, and nobody is
      // seen outside their own opening.
      this.g.save();
      this.g.beginPath();
      this.g.rect(laneX(r.lane) - this.ox, 0, w, this.cv.height);
      this.g.clip();
      r.draw(this.g, X - Y - this.ox, (X + Y) / 2 - z - this.oy, t);
      this.g.restore();
      drew = true;
    }
    if (drew) {
      this.g.globalCompositeOperation = 'destination-in';
      this.g.drawImage(this.mask, 0, 0);
      this.g.globalCompositeOperation = 'source-over';
    }
    return this.cv;
  }

  add(r: Rider): void {
    this.remove(r.id);
    this.riders.push(r);
  }

  remove(id: string): void {
    this.riders = this.riders.filter((r) => r.id !== id);
  }
}
