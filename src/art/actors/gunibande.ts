/**
 * GUN1-BANDE – a guest maintenance unit: ONE squat enamel chassis with TWO independent
 * penguin heads. Modelled on two round plush penguins nestled together, cheeks touching,
 * one wing around the other.
 *
 * Identity marks (stable in every facing):
 *  - head L (screen-left in the front view, the unit's own right) wears a BRASS RING on its neck;
 *  - head R (screen-right in the front view) has a pale NOTCH chipped into its beak cover.
 * Facing away (ne/nw) the ring head is on screen-RIGHT and R peeks its notched beak out on the left.
 * At rest R's outer flipper folds around the pair (the hug reads from a distance).
 *
 * Built as small 2D layers: an analytically lit chassis, two head stamps (rendered in head-local
 * space, then sheared for leans and clipped into their shell sockets for retracts), padded flipper
 * strokes and amber feet, then a part-aware inner outline and a dark outer outline.
 *
 * Self-contained (no imports): runs in the game and under `node --experimental-strip-types`.
 */

export interface ActorAnim {
  frames: number[];
  fps: number;
  loop: boolean;
}
export interface ActorFrames {
  w: number;
  h: number;
  ax: number;
  ay: number;
  frames: Uint8Array[];
  anims: Record<string, ActorAnim>;
  portraits?: Record<string, Uint8Array>;
}

// ---------------------------------------------------------------------------------------------
// Palette roles
// ---------------------------------------------------------------------------------------------

const T = 255;
const OUT = 0; // silhouette outline
const INNER = 1; // part separation line
const PALE = 27; // faceplate / belly light
const PALE_MID = 10; // faceplate / belly shade (steel ramp, so relighting stays clean)
const PALE_LOW = 9;
const BLUSH = 20;
const AMB = 26; // brass / amber light
const OCH = 16; // ochre mid
const OCH_D = 15; // ochre shade
const EYE = 0;
const LED = 24;

const isPale = (v: number): boolean => v === PALE || v === PALE_MID || v === PALE_LOW || v === BLUSH;

const W = 28;
const H = 28;
const AX = 14;
const AY = 26;

type Facing = 'se' | 'sw' | 'ne' | 'nw';
type Who = 'L' | 'R';
type Eyes = 'open' | 'closed' | 'happy' | 'wide' | 'half';
type FlipState = 'side' | 'out' | 'wrap' | 'hug' | 'point' | 'raise';

interface HeadPose {
  dx: number;
  dy: number;
  lean: number; // shear at the top of the dome, + = screen right
  yaw: number; // face turn relative to the facing (front views), + = screen right
  eyes: Eyes;
  look: number; // eye shift in px
  beak: 'closed' | 'open';
  sink: number; // rows retracted into the shell
  blush: boolean;
  squash: number; // -1 squash, +1 stretch
}
interface FlipPose {
  s: FlipState;
  a: number; // flap / wiggle parameter
}
interface FootPose {
  dx: number; // step along the facing direction
  lift: number;
}
interface Pose {
  bdx: number; // chassis offset (everything above the feet)
  bdy: number;
  breathe: number; // 0/1 – chassis top rises one pixel
  tilt: number; // chassis wobble (shear, + = top to screen right)
  seam: number; // 0 closed, 1 normal, 2 wide
  L: HeadPose;
  R: HeadPose;
  fL: FlipPose; // flipper on the unit's L side (outer side of head L)
  fR: FlipPose;
  ftL: FootPose;
  ftR: FootPose;
}

const head0 = (): HeadPose => ({ dx: 0, dy: 0, lean: 0, yaw: 0, eyes: 'open', look: 0, beak: 'closed', sink: 0, blush: false, squash: 0 });
const pose0 = (): Pose => ({
  bdx: 0,
  bdy: 0,
  breathe: 0,
  tilt: 0,
  seam: 1,
  L: head0(),
  R: head0(),
  fL: { s: 'side', a: 0 },
  fR: { s: 'wrap', a: 0 },
  ftL: { dx: 0, lift: 0 },
  ftR: { dx: 0, lift: 0 },
});

// ---------------------------------------------------------------------------------------------
// Layered canvas: palette pixels + part ids for the inner outline
// ---------------------------------------------------------------------------------------------

interface Cv {
  w: number;
  h: number;
  px: Uint8Array;
  id: Uint8Array;
  edge: boolean[];
}

function canvas(w: number, h: number): Cv {
  const px = new Uint8Array(w * h);
  px.fill(T);
  return { w, h, px, id: new Uint8Array(w * h), edge: [false] };
}

function newPart(c: Cv, edge: boolean): number {
  c.edge.push(edge);
  return c.edge.length - 1;
}

function put(c: Cv, x: number, y: number, col: number, pid: number): void {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= c.w || y >= c.h) return;
  const i = y * c.w + x;
  c.px[i] = col;
  c.id[i] = pid;
}

function get(c: Cv, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= c.w || y >= c.h) return T;
  return c.px[y * c.w + x];
}

/** Inner separation (back part darkened where a later "edge" part touches it), rim light, outline. */
function finish(c: Cv, outline = true): Uint8Array {
  const { w, h, px, id, edge } = c;
  const out = px.slice();
  const sep = (j: number, a: number): boolean => id[j] > a && edge[id[j]] && px[j] !== T;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const a = id[i];
      const v = px[i];
      if (!a || v === T || v === OUT || isPale(v) || v === AMB || v === OCH || v === OCH_D) continue;
      if ((x + 1 < w && sep(i + 1, a)) || (x > 0 && sep(i - 1, a)) || (y + 1 < h && sep(i + w, a)) || (y > 0 && sep(i - w, a))) out[i] = INNER;
    }
  // Rim light: shell pixels on the upper-left silhouette catch the key light.
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const v = px[i];
      if (v === T || v < 1 || v > 3 || out[i] !== v) continue;
      if (x === 0 || px[i - 1] === T || y === 0 || px[i - w] === T) out[i] = v + 1;
    }
  if (!outline) return out;
  const res = out.slice();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (out[i] !== T) continue;
      if ((x + 1 < w && out[i + 1] !== T) || (x > 0 && out[i - 1] !== T) || (y + 1 < h && out[i + w] !== T) || (y > 0 && out[i - w] !== T)) res[i] = OUT;
    }
  return res;
}

// ---------------------------------------------------------------------------------------------
// Lighting (key light from the upper left, a little in front)
// ---------------------------------------------------------------------------------------------

const LX = -0.58;
const LY = -0.68;
const LZ = 0.45;

function lightAt(nx: number, ny: number): number {
  const r2 = Math.min(1, nx * nx + ny * ny);
  const nz = Math.sqrt(1 - r2);
  return nx * LX + ny * LY + nz * LZ;
}

function shellTone(d: number): number {
  if (d > 0.9) return 6;
  if (d > 0.64) return 4;
  if (d > 0.3) return 3;
  if (d > -0.12) return 2;
  return 1;
}


// ---------------------------------------------------------------------------------------------
// Facing helpers
// ---------------------------------------------------------------------------------------------

const isFront = (f: Facing): boolean => f === 'se' || f === 'sw';
/** Screen-x direction the unit is turned toward. */
const turnOf = (f: Facing): number => (f === 'se' || f === 'ne' ? 1 : -1);
/** Which head is nearer to the camera. */
const nearOf = (f: Facing): Who => (f === 'se' || f === 'ne' ? 'L' : 'R');
/** Screen side (-1 left, +1 right) of the unit's L side. */
const sideOfL = (f: Facing): number => (isFront(f) ? -1 : 1);

// ---------------------------------------------------------------------------------------------
// Head stamp (head-local, 13×10: dome at x 2..10, rows 0..7, neck row 8)
// ---------------------------------------------------------------------------------------------

const HW = 13;
const HH = 10;
const DOME_W = [5, 7, 9, 9, 9, 9, 7, 5];

function inDome(u: number, v: number): boolean {
  if (v < 0 || v > 7) return false;
  const wd = DOME_W[v];
  const a = (9 - wd) / 2;
  return u >= a && u < a + wd;
}

/** Faceplate (yaw 0): heart-shaped mask, the dark cap dipping between the eyes. */
function faceMask0(u: number, v: number): boolean {
  switch (v) {
    case 3:
      return u === 2 || u === 3 || u === 5 || u === 6;
    case 4:
    case 5:
      return u >= 1 && u <= 7;
    case 6:
      return u >= 2 && u <= 6;
    case 7:
      return u >= 3 && u <= 5;
    default:
      return false;
  }
}

interface HeadStamp {
  px: Uint8Array;
}

function headStamp(who: Who, back: boolean, yawAbs: number, hp: HeadPose, peek: number): HeadStamp {
  const px = new Uint8Array(HW * HH);
  px.fill(T);
  const set = (u: number, v: number, col: number): void => {
    const x = u + 2;
    if (x < 0 || x >= HW || v < 0 || v >= HH) return;
    px[v * HW + x] = col;
  };
  const at = (u: number, v: number): number => {
    const x = u + 2;
    if (x < 0 || x >= HW || v < 0 || v >= HH) return T;
    return px[v * HW + x];
  };
  // Dome shell.
  for (let v = 0; v < 8; v++)
    for (let u = 0; u < 9; u++) {
      if (!inDome(u, v)) continue;
      const nx = (u + 0.5 - 4.5) / 4.5;
      const ny = (v + 0.5 - 4.2) / 4.2;
      set(u, v, shellTone(lightAt(nx, ny)));
    }
  set(2, 1, 7); // cool glint
  // Neck / brass ring.
  if (who === 'L') {
    const ring = [OCH, AMB, AMB, AMB, OCH, OCH, OCH_D];
    for (let k = 0; k < 7; k++) set(1 + k, 8, ring[k]);
  } else {
    const neck = [3, 3, 2, 2, 1];
    for (let k = 0; k < 5; k++) set(2 + k, 8, neck[k]);
  }

  if (!back) {
    const yaw = Math.max(-2, Math.min(2, yawAbs));
    const face = (u: number, v: number): boolean => inDome(u, v) && faceMask0(u - yaw, v);
    for (let v = 3; v < 8; v++)
      for (let u = 0; u < 9; u++) {
        if (!face(u, v)) continue;
        const shadeEdge = (v >= 5 && !face(u + 1, v)) || (v >= 6 && !face(u, v + 1)) || v === 7;
        set(u, v, shadeEdge ? PALE_MID : PALE);
      }
    // Eyes: tiny optics, offset toward the other head.
    const base = who === 'L' ? [3, 6] : [2, 5];
    const eyes = base.map((e) => e + yaw + hp.look);
    const away = who === 'L' ? -1 : 1;
    eyes.forEach((u) => {
      if (u <= 0 || u >= 8 || !face(u, 4)) return;
      switch (hp.eyes) {
        case 'open':
          set(u, 4, EYE);
          break;
        case 'wide':
          set(u, 4, EYE);
          if (face(u, 3)) set(u, 3, EYE);
          break;
        case 'half':
          set(u, 4, EYE);
          set(u, 3, 2);
          break;
        case 'closed':
          set(u, 4, 8);
          if (face(u + away, 4) && at(u + away, 4) === PALE) set(u + away, 4, PALE_LOW);
          break;
        case 'happy':
          set(u, 4, INNER);
          if (face(u + away, 4) && at(u + away, 4) === PALE) set(u + away, 4, INNER);
          break;
      }
    });
    // Beak (sensor cover).
    let b: number;
    let bw: number;
    if (yaw >= 2) {
      b = 7;
      bw = 3;
    } else if (yaw <= -2) {
      b = -1;
      bw = 3;
    } else {
      b = (who === 'L' ? 4 : 3) + yaw;
      bw = 2;
    }
    if (who === 'R' && bw === 2) {
      // R's cover is a touch wider so the chip sits enclosed in amber
      if (yaw < 0) b -= 1;
      bw = 3;
    }
    const under = yaw <= -2 ? [b + 1, b + 2] : bw === 3 && who === 'R' && Math.abs(yaw) < 2 ? [b, b + 1, b + 2] : [b, b + 1];
    for (let k = 0; k < bw; k++) set(b + k, 5, k === 0 ? AMB : OCH);
    if (who === 'R') set(b + 1, 5, PALE); // the notch
    const last = under.length - 1;
    if (hp.beak === 'open') {
      for (const u of under) set(u, 6, INNER);
      set(under[0], 7, OCH);
      set(under[1], 7, OCH_D);
    } else {
      under.forEach((u, k) => set(u, 6, k === last ? OCH_D : OCH));
    }
    if (hp.blush) {
      const inner = who === 'L' ? eyes[1] + 1 : eyes[0] - 1;
      if (inner > 0 && inner < 8 && at(inner, 5) === PALE) set(inner, 5, BLUSH);
    }
  } else if (peek !== 0) {
    // Seen from behind: a sliver of cheek and the beak tip peek out at the outer edge.
    const e = peek < 0 ? 0 : 8;
    const o = peek;
    const dv = hp.beak === 'open' ? 1 : 0;
    set(e, 4, PALE_MID);
    set(e, 5, PALE_MID);
    set(e + o, 5 + dv, AMB);
    set(e + o, 6 + dv, OCH_D);
    set(e + 2 * o, 5 + dv, who === 'R' ? PALE : OCH);
  }
  return { px };
}

interface HeadPlace {
  x: number; // frame x of dome column u=0
  y: number; // frame y of dome row 0 (rest position)
}

function blitHead(c: Cv, st: HeadStamp, hp: HeadPose, at: HeadPlace, extraDx: number, clipY: number, pid: number): void {
  const ox = at.x - 2 + hp.dx + extraDx;
  const oy = at.y + hp.dy + hp.sink;
  // Row mapping for squash and stretch.
  let rows: Array<[number, number]> = [];
  for (let v = 0; v < HH; v++) rows.push([v, v]);
  if (hp.squash > 0) rows = [[0, -1], [1, 0], [2, 1], [2, 2], ...rows.slice(3)];
  else if (hp.squash < 0) rows = [[0, 1], [1, 2], [2, 3], ...rows.slice(4)];
  for (const [sv, dv] of rows) {
    const shift = Math.round((hp.lean * Math.max(0, 7 - sv)) / 7);
    for (let lx = 0; lx < HW; lx++) {
      const col = st.px[sv * HW + lx];
      if (col === T) continue;
      const fy = oy + dv;
      if (fy >= clipY) continue;
      put(c, ox + lx + shift, fy, col, pid);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Chassis
// ---------------------------------------------------------------------------------------------

interface Layout {
  front: boolean;
  turn: number;
  cx: number;
  top: number;
  bot: number;
  headX: Record<Who, number>;
  headY: Record<Who, number>;
}

function layout(f: Facing, p: Pose): Layout {
  const front = isFront(f);
  const near = nearOf(f);
  const leftWho: Who = front ? 'L' : 'R';
  const rightWho: Who = front ? 'R' : 'L';
  const headX = { L: 0, R: 0 } as Record<Who, number>;
  headX[leftWho] = 4 + p.bdx;
  headX[rightWho] = 15 + p.bdx;
  const headY = { L: 0, R: 0 } as Record<Who, number>;
  headY.L = (near === 'L' ? 6 : 5) + p.bdy - p.breathe;
  headY.R = (near === 'R' ? 6 : 5) + p.bdy - p.breathe;
  return { front, turn: turnOf(f), cx: 14 + p.bdx, top: 13 + p.bdy - p.breathe, bot: 24, headX, headY };
}

function drawBody(c: Cv, p: Pose, lay: Layout): number {
  const id = newPart(c, true);
  const { front, turn, cx, top, bot } = lay;
  const ry = (bot + 1 - top) / 2;
  const cy = top + ry;
  const rx = 10.1 + p.breathe * 0.3;
  const shear = (y: number): number => Math.round((p.tilt * (bot - y)) / (bot - top + 1));
  const humps = [lay.headX.L + 4.5, lay.headX.R + 4.5];
  const bcx = cx + turn * 1.6;
  const bcy = cy + 1.3;
  const pw = (q: number): number => {
    const a = Math.abs(q);
    return a * a * Math.sqrt(a);
  };
  for (let y = top - 3; y <= bot; y++)
    for (let x = Math.max(0, Math.floor(cx - rx - 3)); x < Math.min(W, Math.ceil(cx + rx + 3)); x++) {
      const X = x + 0.5 - shear(y);
      const nx = (X - cx) / rx;
      const ny = (y + 0.5 - cy) / ry;
      let inside = pw(nx) + pw(ny) <= 1;
      if (!inside)
        for (const hc of humps) {
          const hx = (X - hc) / 4.4;
          const hy = (y + 0.5 - (top + 0.8)) / 2.2;
          if (hx * hx + hy * hy <= 1) inside = true;
        }
      if (!inside) continue;
      // two joined shell volumes (one per penguin), blended with the whole chassis
      const hc = X < cx ? cx - 5.2 : cx + 5.2;
      const hn = (X - hc) / 6.0;
      let col = shellTone(0.45 * lightAt(nx * 0.95, ny) + 0.55 * lightAt(Math.max(-1, Math.min(1, hn)), ny));
      if (front) {
        const bx = (X - bcx) / 6.6;
        const by = (y + 0.5 - bcy) / 4.6;
        if (bx * bx + by * by <= 1) {
          const db = lightAt(bx, by);
          col = db > 0.12 ? PALE : db > -0.4 ? PALE_MID : PALE_LOW;
        }
      }
      put(c, x, y, col, id);
    }
  // Seam between the two shells.
  const sx = Math.round(cx - 0.5 + (front ? turn * 0.5 : -turn * 0.5));
  const seamLen = front ? 4 : 8;
  for (let k = 0; k < seamLen; k++) {
    const y = top + k;
    const x = sx + shear(y);
    const here = get(c, x, y);
    if (here === T || isPale(here) || isPale(get(c, x, y + 1))) break;
    if (p.seam === 0) put(c, x, y, INNER, id);
    else {
      put(c, x, y, k === 0 ? PALE : PALE_MID, id);
      if (p.seam >= 2) put(c, x - 1, y, k === 0 ? PALE : PALE_MID, id);
    }
  }
  if (!front) {
    // status light on R's shell and a stubby tail
    const lx = Math.round(cx - 5 - turn * 0.5);
    put(c, lx + shear(top + 4), top + 4, LED, id);
    const tx = Math.round(cx - 0.5 - turn * 1.5);
    put(c, tx - 1, bot, 2, id);
    put(c, tx, bot, 3, id);
    put(c, tx + 1, bot, 2, id);
    put(c, tx, bot + 1, 2, id);
  }
  return id;
}

/** The collar lip in front of a head's neck (the socket the head retracts into). */
function drawLip(c: Cv, lay: Layout, who: Who): void {
  const pid = newPart(c, false);
  const x0 = lay.headX[who] + 1;
  const y = lay.headY[who] + 9;
  const tones = [5, 5, 4, 4, 3, 3, 2];
  for (let k = 0; k < 7; k++) put(c, x0 + k, y, tones[k], pid);
}

// ---------------------------------------------------------------------------------------------
// Flippers and feet
// ---------------------------------------------------------------------------------------------

function stroke(c: Cv, pts: number[][], r0: number, r1: number, pid: number): void {
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = seg[seg.length - 1] || 1;
  let minX = 99;
  let maxX = -99;
  let minY = 99;
  let maxY = -99;
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const R = Math.max(r0, r1) + 1;
  for (let y = Math.floor(minY - R); y <= Math.ceil(maxY + R); y++)
    for (let x = Math.floor(minX - R); x <= Math.ceil(maxX + R); x++) {
      const qx = x + 0.5;
      const qy = y + 0.5;
      let best = 1e9;
      let bs = 0;
      let bx = 0;
      let by = 0;
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1];
        const [ex, ey] = pts[i];
        const vx = ex - ax;
        const vy = ey - ay;
        const l2 = vx * vx + vy * vy || 1;
        const t = Math.max(0, Math.min(1, ((qx - ax) * vx + (qy - ay) * vy) / l2));
        const px = ax + vx * t;
        const py = ay + vy * t;
        const ddx = qx - px;
        const ddy = qy - py;
        const d = Math.sqrt(ddx * ddx + ddy * ddy);
        if (d < best) {
          best = d;
          bs = seg[i - 1] + t * Math.sqrt(l2);
          bx = qx - px;
          by = qy - py;
        }
      }
      const r = r0 + (r1 - r0) * (bs / total);
      if (best > r) continue;
      const d = lightAt(bx / r, by / r);
      put(c, x, y, shellTone(d + 0.04), pid);
    }
}

function flipperPts(s: FlipState, a: number, side: number, far: boolean): { pts: number[][]; r0: number; r1: number } {
  // Defined for the screen-left side; mirrored about x = 14 for the right side.
  let pts: number[][];
  let r0 = 1.6;
  let r1 = 1.0;
  switch (s) {
    case 'out':
      pts = [
        [5.6, 15.4],
        [3.6, 17.6 + a * 0.6],
        [2.5, 19.2 + a * 1.4],
      ];
      r0 = 1.5;
      r1 = 0.95;
      break;
    case 'raise':
      pts = [
        [5.6, 15.2],
        [3.4, 13.0 + a * 0.5],
        [2.2, 11.0 + a],
      ];
      r0 = 1.5;
      r1 = 0.95;
      break;
    case 'point':
      pts = [
        [5.4, 15.4],
        [2.8, 15.0 + a * 0.5],
        [1.2, 14.6 + a],
      ];
      r0 = 1.5;
      r1 = 1.0;
      break;
    case 'side':
    default:
      pts = [
        [5.6, 15.2],
        [4.0, 18.4 + a * 0.5],
        [3.2, 21.0 + a * 0.5],
      ];
      break;
  }
  const inset = far ? 0.8 : 0;
  pts = pts.map(([x, y]) => [x + inset, y]);
  if (side > 0) pts = pts.map(([x, y]) => [28 - x, y]);
  return { pts, r0, r1 };
}

function drawSideFlipper(c: Cv, f: Facing, fp: FlipPose, side: number, lay: Layout, tilt: number): void {
  const pid = newPart(c, true);
  const far = isFront(f) ? side === lay.turn : side === -lay.turn;
  const { pts, r0, r1 } = flipperPts(fp.s, fp.a, side, far);
  const dx = lay.cx - 14 + tilt * 0.6;
  const dy = lay.top - 13;
  stroke(
    c,
    pts.map(([x, y]) => [x + dx, y + dy]),
    r0,
    r1,
    pid,
  );
}

/** R's outer flipper wrapped around the pair (front views). */
function drawWrap(c: Cv, fp: FlipPose, lay: Layout, tilt: number): void {
  const pid = newPart(c, true);
  const dx = lay.cx - 14 + tilt * 0.4;
  const dy = lay.top - 13;
  const pts =
    fp.s === 'hug'
      ? [
          [22.6, 15.6],
          [20.6, 18.0],
          [15.5, 18.8],
          [11.0, 18.0],
          [8.2, 16.6 + fp.a],
        ]
      : [
          [22.6, 15.4],
          [20.8, 18.2],
          [16.0, 19.3],
          [11.6, 18.7],
          [9.6, 17.4 + fp.a],
        ];
  stroke(
    c,
    pts.map(([x, y]) => [x + dx, y + dy]),
    1.45,
    1.0,
    pid,
  );
}

/** Back view: the wrapped flipper's shoulder, turning forward around the chassis. */
function drawWrapStub(c: Cv, side: number, lay: Layout): void {
  const pid = newPart(c, false);
  const dx = lay.cx - 14;
  const dy = lay.top - 13;
  let pts = [
    [4.6, 15.4],
    [5.0, 17.6],
  ];
  if (side > 0) pts = pts.map(([x, y]) => [28 - x, y]);
  stroke(
    c,
    pts.map(([x, y]) => [x + dx, y + dy]),
    1.6,
    1.4,
    pid,
  );
}

function drawFoot(c: Cv, fc: number, turn: number, ft: FootPose, front: boolean): void {
  const pid = newPart(c, true);
  const x = Math.round(fc + ft.dx * turn);
  const yb = AY - ft.lift;
  if (front) {
    const top = turn > 0 ? [x - 1, x, x + 1] : [x - 1, x, x + 1];
    put(c, top[0], yb - 1, AMB, pid);
    put(c, top[1], yb - 1, AMB, pid);
    put(c, top[2], yb - 1, OCH, pid);
    const x0 = turn > 0 ? x - 2 : x - 3;
    const row = turn > 0 ? [OCH, AMB, OCH, AMB, OCH, OCH_D] : [OCH, AMB, OCH, AMB, OCH, OCH_D];
    for (let k = 0; k < 6; k++) put(c, x0 + k, yb, row[k], pid);
  } else {
    // heels seen from behind, toes hinted on the facing side
    put(c, x - 1, yb - 1, OCH, pid);
    put(c, x, yb - 1, OCH, pid);
    put(c, x + 1, yb - 1, OCH_D, pid);
    const x0 = turn > 0 ? x - 1 : x - 2;
    const row = [AMB, OCH, OCH, OCH_D];
    for (let k = 0; k < 4; k++) put(c, x0 + k, yb, row[k], pid);
  }
}

// ---------------------------------------------------------------------------------------------
// Frame renderer
// ---------------------------------------------------------------------------------------------

function render(f: Facing, p: Pose): Uint8Array {
  const c = canvas(W, H);
  const lay = layout(f, p);
  const { front, turn } = lay;
  const sL = sideOfL(f);
  const sR = -sL;
  const footX = (side: number): number => 14 + side * 5 - 0.5;

  drawBody(c, p, lay);
  drawFoot(c, footX(sL), turn, p.ftL, front);
  drawFoot(c, footX(sR), turn, p.ftR, front);

  // Side flippers (behind the heads).
  const sideStates: FlipState[] = ['side', 'out', 'raise'];
  if (sideStates.includes(p.fL.s)) drawSideFlipper(c, f, p.fL, sL, lay, p.tilt);
  if (sideStates.includes(p.fR.s)) drawSideFlipper(c, f, p.fR, sR, lay, p.tilt);
  if (!front) {
    if (p.fR.s === 'wrap' || p.fR.s === 'hug') drawWrapStub(c, sR, lay);
  }

  // Heads: far first.
  const near = nearOf(f);
  const order: Who[] = near === 'L' ? ['R', 'L'] : ['L', 'R'];
  for (const who of order) {
    const hp = who === 'L' ? p.L : p.R;
    const yawAbs = front ? turn + hp.yaw : 0;
    let peek = 0;
    if (!front) {
      if (who === 'R') peek = -1;
      else if (f === 'ne') peek = 1;
    }
    const st = headStamp(who, !front, yawAbs, hp, peek);
    const lipY = lay.headY[who] + 9;
    const sunk = hp.sink >= 8;
    if (sunk) {
      // socket opening behind the sinking head
      const pid0 = newPart(c, false);
      const x0 = lay.headX[who] + 1;
      for (let k = 0; k < 7; k++) put(c, x0 + k, lipY - 1, OUT, pid0);
      for (let k = 1; k < 6; k++) put(c, x0 + k, lipY - 2, INNER, pid0);
    }
    const pid = newPart(c, true);
    blitHead(c, st, hp, { x: lay.headX[who], y: lay.headY[who] }, p.tilt, lipY, pid);
    drawLip(c, lay, who);
  }

  // Front flippers.
  if (front) {
    if (p.fR.s === 'wrap' || p.fR.s === 'hug') drawWrap(c, p.fR, lay, p.tilt);
    if (p.fR.s === 'point') drawSideFlipper(c, f, p.fR, sR, lay, p.tilt);
    if (p.fL.s === 'point') drawSideFlipper(c, f, p.fL, sL, lay, p.tilt);
  }
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// Animations
// ---------------------------------------------------------------------------------------------

type PoseFn = (k: number, f: Facing) => Pose;

function idlePose(k: number, f: Facing): Pose {
  const p = pose0();
  p.breathe = [0, 0, 0, 1, 1, 1, 0, 0][k];
  p.L.eyes = k === 2 ? 'closed' : 'open';
  p.R.eyes = k === 6 ? 'closed' : 'open';
  if (!isFront(f)) p.R.eyes = 'open';
  p.fR.a = p.breathe ? -0.4 : 0;
  return p;
}

function walkPose(k: number, f: Facing): Pose {
  const p = pose0();
  const sL = sideOfL(f);
  // weight side per frame: -1 = unit L side, +1 = unit R side, 0 = centre
  const weight = [-1, -1, 0, 1, 1, 0][k];
  const sway = weight * (sL < 0 ? -1 : 1); // screen-x sway toward the weighted side
  // rock the chassis over the planted foot (a waddle, not a slide)
  p.bdx = 0;
  p.bdy = k === 1 || k === 4 ? -1 : 0;
  p.tilt = sway;
  p.L.lean = sway;
  p.R.lean = sway;
  p.fL = { s: 'out', a: k === 4 ? -1 : k === 1 ? 1 : 0 };
  p.fR = { s: 'out', a: k === 1 ? -1 : k === 4 ? 1 : 0 };
  // feet: lifted foot moves forward
  const ftL: FootPose[] = [
    { dx: 1, lift: 0 },
    { dx: 1, lift: 0 },
    { dx: 0, lift: 0 },
    { dx: 0, lift: 0 },
    { dx: 0.5, lift: 1 },
    { dx: 1, lift: 0 },
  ];
  const ftR: FootPose[] = [
    { dx: 0, lift: 0 },
    { dx: 0.5, lift: 1 },
    { dx: 1, lift: 0 },
    { dx: 1, lift: 0 },
    { dx: 1, lift: 0 },
    { dx: 0, lift: 0 },
  ];
  p.ftL = ftL[k];
  p.ftR = ftR[k];
  return p;
}

function talkPose(who: Who): PoseFn {
  return (k: number, f: Facing) => {
    const p = idlePose(0, f);
    const hp = who === 'L' ? p.L : p.R;
    const bob = [0, -1, 0, -1][k];
    hp.dy = bob;
    hp.beak = k === 1 || k === 3 ? 'open' : 'closed';
    hp.lean = k === 3 ? (who === 'L' ? 1 : -1) * (isFront(f) ? 1 : -1) : 0;
    return p;
  };
}

function glancePose(k: number, f: Facing): Pose {
  const p = pose0();
  const t = turnOf(f);
  if (k === 1 || k === 2) {
    // L looks to screen right (toward R), R looks to screen left (toward L)
    p.L.yaw = 2 - t;
    p.R.yaw = -2 - t;
    if (k === 2) {
      // a little lean in: the shared answer is decided
      p.L.lean = 1;
      p.R.lean = -1;
    }
  }
  return p;
}

function popPose(k: number, f: Facing): Pose {
  const p = pose0();
  p.fR = { s: 'side', a: 0 };
  p.seam = 0;
  const sinks = [7, 5, 3, 0, 0, 0];
  p.R.sink = sinks[k];
  if (k === 3) {
    p.R.squash = 1;
    p.R.dy = -1;
    p.R.eyes = 'wide';
    p.fR = { s: 'raise', a: 0 };
  }
  if (k === 4) {
    p.R.squash = -1;
    p.fR = { s: 'wrap', a: -1 };
    p.seam = 1;
  }
  if (k === 5) {
    p.fR = { s: 'wrap', a: 0 };
    p.seam = 1;
  }
  // L looks around alone, then over to R
  const t = turnOf(f);
  if (k === 0) p.L.look = 0;
  if (k === 1) p.L.look = -1;
  if (k === 2) p.L.yaw = 2 - t;
  if (k === 3) {
    p.L.yaw = 2 - t;
    p.L.eyes = 'wide';
  }
  if (k === 4) p.L.yaw = 1 - t;
  return p;
}

function tugPose(k: number, f: Facing): Pose {
  const p = pose0();
  p.fL = { s: 'out', a: 0 };
  p.fR = { s: 'out', a: 0 };
  const apart = [1, 2, 1, 2, 1, 2][k];
  const sway = [0, -1, 0, 1, 0, 0][k]; // screen-x: who is winning this beat
  p.tilt = sway;
  p.L.lean = -apart;
  p.R.lean = apart;
  p.seam = apart >= 2 ? 2 : 1;
  const t = turnOf(f);
  // each head looks where it wants to go (L to screen-left, R to screen-right)
  p.L.yaw = -1 - t;
  p.R.yaw = 1 - t;
  if (k === 1) {
    p.ftL = { dx: -t, lift: 1 };
    p.fL = { s: 'raise', a: 0 };
  }
  if (k === 3) {
    p.ftR = { dx: t, lift: 1 };
    p.fR = { s: 'raise', a: 0 };
  }
  if (k === 5) {
    // both strain at once: nobody moves
    p.fL = { s: 'raise', a: 1 };
    p.fR = { s: 'raise', a: 1 };
    p.L.eyes = 'closed';
    p.R.eyes = 'closed';
    p.bdy = 1;
  }
  return p;
}

function cuddlePose(k: number, f: Facing): Pose {
  const p = pose0();
  const t = turnOf(f);
  p.fR = { s: 'side', a: 0 };
  if (k === 1) p.fR = { s: 'raise', a: 0 };
  if (k === 2) p.fR = { s: 'wrap', a: -1 };
  if (k >= 3) p.fR = { s: 'hug', a: 0 };
  const lean = [0, 1, 1, 1, 1, 1][k];
  const shift = [0, 0, 1, 1, 1, 1][k];
  p.L.lean = lean;
  p.R.lean = -lean;
  p.L.dx = shift;
  p.R.dx = -shift;
  p.seam = k >= 3 ? 0 : 1;
  // they glance at each other on the way in, then settle facing out together
  p.L.yaw = k >= 1 && k <= 2 ? 1 - t : -t * 0;
  p.R.yaw = k >= 1 && k <= 2 ? -1 - t : 0;
  if (k === 4) {
    // the cheek bump: both squeeze down into their collars for a beat
    p.L.squash = -1;
    p.R.squash = -1;
    p.L.lean = 2;
  }
  if (k >= 4) {
    p.L.eyes = 'happy';
    p.R.eyes = 'happy';
    p.L.blush = true;
    p.R.blush = true;
  }
  if (k === 3) p.breathe = 1;
  return p;
}

function pointPose(k: number, f: Facing): Pose {
  const p = pose0();
  const t = turnOf(f);
  if (t > 0) p.fR = { s: k === 0 ? 'raise' : 'point', a: k === 2 ? -1 : 0 };
  else p.fL = { s: k === 0 ? 'raise' : 'point', a: k === 2 ? -1 : 0 };
  p.L.yaw = k >= 1 ? 1 : 0;
  p.R.yaw = k >= 1 ? 1 : 0;
  if (t < 0) {
    p.L.yaw = k >= 1 ? -1 : 0;
    p.R.yaw = k >= 1 ? -1 : 0;
  }
  p.L.eyes = k === 2 ? 'wide' : 'open';
  return p;
}

function photoPose(k: number, f: Facing): Pose {
  const p = pose0();
  const t = turnOf(f);
  if (k === 0) {
    p.L.lean = 2;
    p.L.dx = 1;
    p.L.yaw = -t;
    p.L.eyes = 'wide';
    p.fR = { s: 'side', a: 0 };
  } else if (k === 1) {
    p.L.lean = 2;
    p.L.dx = 1;
    p.R.lean = 2;
    p.R.dx = 1;
    p.R.dy = 2;
    p.R.eyes = 'wide';
    p.R.yaw = -2 - t;
    p.fR = { s: 'raise', a: 0 };
  } else {
    p.L.lean = 1;
    p.L.dx = 1;
    p.R.lean = -1;
    p.R.dx = -1;
    p.L.yaw = -t;
    p.R.yaw = -t;
    p.seam = 0;
    p.fR = { s: 'hug', a: 0 };
    p.L.blush = true;
    p.R.blush = true;
  }
  return p;
}

// ---------------------------------------------------------------------------------------------
// Portraits (32×32)
// ---------------------------------------------------------------------------------------------

type PEyeKind = 'round' | 'tall' | 'lid' | 'happy' | 'side';
interface PEye {
  x: number;
  y: number;
  kind: PEyeKind;
  glint: number; // -1 catch light left, +1 right
}
interface PHead {
  who: Who;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  fx: number; // faceplate centre offset (turn + inward lean)
  eyes: PEye[];
  beak: 'closed' | 'open' | 'smirk' | 'grin';
  bx: number; // beak centre column
  by: number; // beak top row
  blush: number[][]; // blush pixels
}

function bigTone(d: number): number {
  if (d > 0.93) return 7;
  if (d > 0.84) return 6;
  if (d > 0.62) return 4;
  if (d > 0.3) return 3;
  if (d > -0.08) return 2;
  return 1;
}

function drawPHead(c: Cv, h: PHead, pid: number): void {
  const { cx, cy, rx, ry } = h;
  const fcx = cx + h.fx;
  const inHead = (x: number, y: number): boolean => {
    const nx = (x + 0.5 - cx) / rx;
    const ny = (y + 0.5 - cy) / ry;
    return nx * nx + ny * ny <= 1;
  };
  const inFace = (x: number, y: number): boolean => {
    if (!inHead(x, y)) return false;
    const u = (x + 0.5 - fcx) / rx;
    const v = (y + 0.5 - cy) / ry;
    if (v < -0.4) return false;
    const lobe = (s: number): boolean => ((u - s * 0.34) / 0.37) ** 2 + ((v + 0.02) / 0.44) ** 2 <= 1;
    const low = (u / 0.8) ** 2 + ((v - 0.44) / 0.6) ** 2 <= 1;
    return lobe(-1) || lobe(1) || low;
  };
  for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++)
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      if (!inHead(x, y)) continue;
      const nx = (x + 0.5 - cx) / rx;
      const ny = (y + 0.5 - cy) / ry;
      let col = bigTone(lightAt(nx, ny));
      if (inFace(x, y)) {
        const d = lightAt(nx * 0.85, ny * 0.85);
        col = d > -0.15 ? PALE : PALE_MID;
        if (!inFace(x + 1, y) || !inFace(x, y + 1)) col = PALE_MID;
        if (!inFace(x + 1, y + 1) && d < 0.25) col = PALE_MID;
      }
      put(c, x, y, col, pid);
    }
  for (const e of h.eyes) {
    const { x, y } = e;
    switch (e.kind) {
      case 'round':
      case 'side':
        put(c, x, y, EYE, pid);
        put(c, x + 1, y, EYE, pid);
        put(c, x, y + 1, EYE, pid);
        put(c, x + 1, y + 1, EYE, pid);
        put(c, e.glint < 0 ? x : x + 1, y, PALE, pid);
        break;
      case 'tall':
        for (let k = -1; k <= 1; k++) {
          put(c, x, y + k, EYE, pid);
          put(c, x + 1, y + k, EYE, pid);
        }
        put(c, e.glint < 0 ? x : x + 1, y - 1, PALE, pid);
        break;
      case 'lid':
        // half-closed: a flat enamel lid over the optic
        put(c, x - 1, y, 2, pid);
        put(c, x, y, 2, pid);
        put(c, x + 1, y, 2, pid);
        put(c, x + 2, y, 3, pid);
        put(c, x, y + 1, EYE, pid);
        put(c, x + 1, y + 1, EYE, pid);
        break;
      case 'happy':
        put(c, x - 1, y + 1, INNER, pid);
        put(c, x, y, INNER, pid);
        put(c, x + 1, y, INNER, pid);
        put(c, x + 2, y + 1, INNER, pid);
        break;
    }
  }
  // Beak.
  const { bx, by } = h;
  const topRow = [AMB, AMB, AMB, OCH, OCH_D];
  const sk = h.beak === 'smirk' ? 1 : 0;
  for (let k = 0; k < 5; k++) put(c, bx - 2 + k, by, topRow[k], pid);
  if (h.beak === 'closed' || h.beak === 'smirk') {
    put(c, bx - 1 + sk, by + 1, OCH, pid);
    put(c, bx + sk, by + 1, OCH, pid);
    put(c, bx + 1 + sk, by + 1, OCH_D, pid);
    if (sk) put(c, bx - 1, by + 1, PALE_MID, pid);
  } else {
    for (let k = -2; k <= 2; k++) put(c, bx + k, by + 1, k === 2 ? OCH_D : INNER, pid);
    if (h.beak === 'grin') {
      put(c, bx - 2, by + 1, OCH, pid);
      put(c, bx + 2, by + 1, OCH_D, pid);
    }
    put(c, bx - 1, by + 2, OCH, pid);
    put(c, bx, by + 2, OCH, pid);
    put(c, bx + 1, by + 2, OCH_D, pid);
  }
  if (h.who === 'R') {
    // the notch: a pale chip bitten out of the cover's upper edge
    put(c, bx + 1, by, PALE, pid);
    put(c, bx + 1, by - 1, PALE, pid);
    if (h.beak === 'closed' || h.beak === 'smirk') put(c, bx + 1 + sk, by + 1, PALE_MID, pid);
  }
  for (const [x, y] of h.blush) put(c, x, y, BLUSH, pid);
}

function drawRing(c: Cv, x0: number, x1: number, y: number): void {
  const pid = newPart(c, false);
  for (let x = x0; x <= x1; x++) {
    const t = (x - x0) / Math.max(1, x1 - x0);
    put(c, x, y, t < 0.15 ? OCH : t < 0.55 ? AMB : t < 0.85 ? OCH : OCH_D, pid);
    put(c, x, y + 1, t < 0.5 ? OCH : t < 0.85 ? OCH_D : 14, pid);
  }
  put(c, x0 + 3, y, PALE, pid); // brass glint
}

function portraitBody(c: Cv, bellyX: number): void {
  const pid = newPart(c, true);
  for (let y = 21; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const nx = (x + 0.5 - 16) / 18;
      const ny = (y + 0.5 - 34) / 12;
      if (nx * nx + ny * ny > 1) continue;
      let col = bigTone(lightAt(nx, ny) - 0.05);
      const bx = (x + 0.5 - bellyX) / 9.5;
      const by = (y + 0.5 - 35) / 7.5;
      if (bx * bx + by * by <= 1) col = lightAt(bx, by) > 0.25 ? PALE : PALE_MID;
      put(c, x, y, col, pid);
    }
}

function portraitFlipper(c: Cv, pts: number[][], r0: number, r1: number): void {
  const pid = newPart(c, true);
  stroke(c, pts, r0, r1, pid);
}

function portrait(kind: 'links' | 'rechts' | 'beide' | 'beide_froh'): Uint8Array {
  const c = canvas(32, 32);
  if (kind === 'links') {
    portraitBody(c, 17);
    // collar lip + brass ring under the chin
    const pid = newPart(c, true);
    drawPHead(
      c,
      {
        who: 'L',
        cx: 16,
        cy: 13,
        rx: 11.5,
        ry: 10.5,
        fx: 1.6,
        eyes: [
          { x: 11, y: 13, kind: 'tall', glint: 1 },
          { x: 19, y: 13, kind: 'tall', glint: 1 },
        ],
        beak: 'open',
        bx: 16,
        by: 16,
        blush: [],
      },
      pid,
    );
    drawRing(c, 10, 22, 23);
  } else if (kind === 'rechts') {
    portraitBody(c, 15);
    const pid = newPart(c, true);
    drawPHead(
      c,
      {
        who: 'R',
        cx: 16,
        cy: 13,
        rx: 11.5,
        ry: 10.5,
        fx: -1.6,
        eyes: [
          { x: 10, y: 13, kind: 'side', glint: -1 },
          { x: 18, y: 13, kind: 'lid', glint: -1 },
        ],
        beak: 'smirk',
        bx: 14,
        by: 17,
        blush: [],
      },
      pid,
    );
    // plain dark neck + collar lip
    const lip = newPart(c, false);
    for (let x = 10; x <= 22; x++) put(c, x, 24, x < 15 ? 5 : x < 19 ? 4 : 3, lip);
  } else {
    const joy = kind === 'beide_froh';
    portraitBody(c, 16);
    const up = joy ? -1 : 0;
    const pr = newPart(c, true);
    drawPHead(
      c,
      {
        who: 'R',
        cx: 23,
        cy: 13.5 + up,
        rx: 8.6,
        ry: 8,
        fx: -0.6,
        eyes: joy
          ? [
              { x: 19, y: 12 + up, kind: 'happy', glint: -1 },
              { x: 25, y: 12 + up, kind: 'happy', glint: -1 },
            ]
          : [
              { x: 19, y: 12 + up, kind: 'round', glint: -1 },
              { x: 25, y: 12 + up, kind: 'round', glint: -1 },
            ],
        beak: joy ? 'grin' : 'closed',
        bx: 22,
        by: 15 + up,
        blush: joy
          ? [
              [18, 15 + up],
              [19, 15 + up],
            ]
          : [[19, 15]],
      },
      pr,
    );
    const pl = newPart(c, true);
    drawPHead(
      c,
      {
        who: 'L',
        cx: 9,
        cy: 14.5 + up,
        rx: 8.6,
        ry: 8,
        fx: 1.2,
        eyes: joy
          ? [
              { x: 6, y: 13 + up, kind: 'happy', glint: 1 },
              { x: 12, y: 13 + up, kind: 'happy', glint: 1 },
            ]
          : [
              { x: 6, y: 13 + up, kind: 'round', glint: 1 },
              { x: 12, y: 13 + up, kind: 'round', glint: 1 },
            ],
        beak: joy ? 'grin' : 'closed',
        bx: 10,
        by: 16 + up,
        blush: joy
          ? [
              [14, 16 + up],
              [15, 16 + up],
            ]
          : [[15, 16]],
      },
      pl,
    );
    drawRing(c, 4, 14, 22 + (joy ? 0 : 0));
    // R's outer flipper around both of them
    portraitFlipper(
      c,
      [
        [33, 21.0],
        [28.5, 25.0],
        [20, 26.8],
        [10.5, 26.4],
        [6.0, 24.6],
        [4.2, 21.8 + (joy ? -1 : 0)],
      ],
      2.6,
      1.9,
    );
  }
  return finish(c);
}

// ---------------------------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------------------------

let cache: ActorFrames | null = null;

export function buildGunibande(): ActorFrames {
  if (cache) return cache;
  const frames: Uint8Array[] = [];
  const index = new Map<number, number[]>();
  const add = (px: Uint8Array): number => {
    let hsh = 2166136261;
    for (let i = 0; i < px.length; i++) hsh = Math.imul(hsh ^ px[i], 16777619);
    const bucket = index.get(hsh) ?? [];
    for (const k of bucket) {
      const q = frames[k];
      let same = true;
      for (let i = 0; i < px.length && same; i++) same = q[i] === px[i];
      if (same) return k;
    }
    frames.push(px);
    bucket.push(frames.length - 1);
    index.set(hsh, bucket);
    return frames.length - 1;
  };
  const anims: Record<string, ActorAnim> = {};
  const all: Facing[] = ['se', 'sw', 'ne', 'nw'];
  const front: Facing[] = ['se', 'sw'];
  const defs: Array<[string, PoseFn, number, number, boolean, Facing[]]> = [
    ['idle', idlePose, 8, 6, true, all],
    ['walk', walkPose, 6, 9, true, all],
    ['talkL', talkPose('L'), 4, 8, true, all],
    ['talkR', talkPose('R'), 4, 8, true, all],
    ['glance', glancePose, 4, 5, false, front],
    ['pop', popPose, 6, 10, false, front],
    ['tug', tugPose, 6, 8, true, front],
    ['cuddle', cuddlePose, 6, 7, false, front],
    ['point', pointPose, 3, 8, false, front],
    ['photo', photoPose, 3, 5, false, ['se']],
  ];
  const memo = new Map<string, number>();
  for (const [name, fn, n, fps, loop, facings] of defs)
    for (const f of facings) {
      const list: number[] = [];
      for (let k = 0; k < n; k++) {
        const pose = fn(k, f);
        const key = f + JSON.stringify(pose);
        let fi = memo.get(key);
        if (fi === undefined) {
          fi = add(render(f, pose));
          memo.set(key, fi);
        }
        list.push(fi);
      }
      anims[`${name}_${f}`] = { frames: list, fps, loop };
    }
  const portraits: Record<string, Uint8Array> = {
    links: portrait('links'),
    rechts: portrait('rechts'),
    beide: portrait('beide'),
    beide_froh: portrait('beide_froh'),
  };
  cache = { w: W, h: H, ax: AX, ay: AY, frames, anims, portraits };
  return cache;
}

