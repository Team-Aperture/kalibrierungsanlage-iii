/**
 * Z0TTL-77 – the small, nimble marking robot of Kapitel 1.
 *
 * A round, slightly tilted enamel face (white 27, shaded with light steel 10/9 so the
 * engine's ramp stepping keeps it on the steel ramp) with two short diagonal eye
 * strokes, a big crooked smile low on the face and three curved strokes entering from
 * the upper right. Below it a compact steel body on ONE quiet wheel, and a spring-loaded
 * marker arm on the unit's own RIGHT side that holds a fat amber marker up like a little
 * flag. The red flip cap clicks back on – always one frame too late.
 *
 * The model is built from layered parts (wheel, body, head, arm + marker), each with its
 * own dark outline, composited back to front per facing. The arm sits on the unit's
 * right: screen left and in front for se, screen left and behind for sw, screen right
 * and in front for ne, screen right and behind for nw. The face (hair strokes on the
 * unit's left) is only visible in se/sw; ne/nw show the enamel back plate.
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
// Raster helpers
// ---------------------------------------------------------------------------------------------

const T = 255;
// One column more on each side: the raised marker no longer touches the edge of the picture.
const FW = 25;
const FH = 22;
const AX = 12;
const AY = 20;

interface Img {
  w: number;
  h: number;
  p: Uint8Array;
}

const img = (w: number, h: number): Img => ({ w, h, p: new Uint8Array(w * h).fill(T) });

function put(a: Img, x: number, y: number, c: number): void {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= a.w || y >= a.h) return;
  a.p[y * a.w + x] = c;
}

function get(a: Img, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= a.w || y >= a.h) return T;
  return a.p[y * a.w + x];
}

/** Adds a 4-neighbour outline around everything drawn so far. */
function outline(a: Img, col = 1): Img {
  const o = new Uint8Array(a.p);
  for (let y = 0; y < a.h; y++) {
    for (let x = 0; x < a.w; x++) {
      if (a.p[y * a.w + x] !== T) continue;
      if (get(a, x - 1, y) !== T || get(a, x + 1, y) !== T || get(a, x, y - 1) !== T || get(a, x, y + 1) !== T) o[y * a.w + x] = col;
    }
  }
  a.p = o;
  return a;
}

function over(dst: Img, src: Img, dx = 0, dy = 0): void {
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < src.w; x++) {
      const c = src.p[y * src.w + x];
      if (c !== T) put(dst, x + dx, y + dy, c);
    }
  }
}

/** Bresenham line through integer points, calling `f` for every pixel with its index. */
function walk(x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number, i: number) => void): void {
  let x = Math.round(x0);
  let y = Math.round(y0);
  const X = Math.round(x1);
  const Y = Math.round(y1);
  const dx = Math.abs(X - x);
  const dy = -Math.abs(Y - y);
  const sx = x < X ? 1 : -1;
  const sy = y < Y ? 1 : -1;
  let err = dx + dy;
  let i = 0;
  for (;;) {
    f(x, y, i++);
    if (x === X && y === Y) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

/** Stamps an ASCII picture; `map` turns characters into palette indices (missing = skip). */
function stamp(a: Img, rows: string[], x0: number, y0: number, map: Record<string, number>): void {
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      const c = map[r[x]];
      if (c !== undefined) put(a, x0 + x, y0 + y, c);
    }
  });
}

// ---------------------------------------------------------------------------------------------
// Model
// ---------------------------------------------------------------------------------------------

type Facing = 'se' | 'sw' | 'ne' | 'nw';
const FACINGS: Facing[] = ['se', 'sw', 'ne', 'nw'];
const front = (f: Facing) => f === 'se' || f === 'sw';
/** Facing direction on screen, horizontally. */
const fwdX = (f: Facing) => (f === 'se' || f === 'ne' ? 1 : -1);

/**
 * The arm hangs on the unit's right side: on screen left for se/sw, right for ne/nw.
 * Arm coordinates are authored for the left side; `mirror` flips them about the anchor.
 * `dx` nudges them clear of the head, whose turn differs per facing.
 */
const ARM_SIDE: Record<Facing, { mirror: boolean; dx: number; inFront: boolean }> = {
  se: { mirror: false, dx: 0, inFront: true },
  sw: { mirror: false, dx: -1, inFront: false },
  ne: { mirror: true, dx: -1, inFront: true },
  nw: { mirror: true, dx: 0, inFront: false },
};

/** Head left edge (frame x) per facing: the head turns a pixel toward the facing side. */
const HEAD_X: Record<Facing, number> = { se: 6, sw: 5, ne: 6, nw: 5 };
const HEAD_Y = 4;

// Face templates, 12 × 10. '.' enamel, '#' ink stroke. Hair strokes stay on the rim.
const FACE: Record<string, string[]> = {
  se: [
    '   .....#   ',
    ' ......#..# ',
    ' ......#.#. ',
    '...#.#...#.#',
    '..#.#.....#.',
    '..........#.',
    '..#.........',
    ' ..#.....#. ',
    ' ...#####.. ',
    '   ......   ',
  ],
  se_tilt: [
    '   .....#   ',
    ' ......#..# ',
    ' ...#..#.#. ',
    '...#.#...#.#',
    '....#.....#.',
    '..#.......#.',
    '..#.........',
    ' ..#.....#. ',
    ' ...#####.. ',
    '   ......   ',
  ],
  se_open: [
    '   .....#   ',
    ' ......#..# ',
    ' ......#.#. ',
    '...#.#...#.#',
    '..#.#.....#.',
    '..........#.',
    '..#.........',
    ' ..#######. ',
    ' ...#####.. ',
    '   ......   ',
  ],
  sw: [
    '   .....#   ',
    ' ......#..# ',
    ' ......#.#. ',
    '..#.#....#.#',
    '.#.#......#.',
    '..........#.',
    '.#..........',
    ' .#.....#.. ',
    ' ..#####... ',
    '   ......   ',
  ],
  sw_tilt: [
    '   .....#   ',
    ' ......#..# ',
    ' ..#...#.#. ',
    '..#.#....#.#',
    '...#......#.',
    '.#........#.',
    '.#..........',
    ' .#.....#.. ',
    ' ..#####... ',
    '   ......   ',
  ],
  sw_open: [
    '   .....#   ',
    ' ......#..# ',
    ' ......#.#. ',
    '..#.#....#.#',
    '.#.#......#.',
    '..........#.',
    '.#..........',
    ' .#######.. ',
    ' ..#####... ',
    '   ......   ',
  ],
  // Back plate: enamel with the steel mount where the neck attaches.
  ne: [
    '   ......   ',
    ' .......... ',
    ' .......... ',
    '............',
    '............',
    '............',
    '............',
    ' ...sSSs... ',
    ' ...smmd... ',
    '   ......   ',
  ],
  nw: [
    '   ......   ',
    ' .......... ',
    ' .......... ',
    '............',
    '............',
    '............',
    '............',
    ' ....sSSs.. ',
    ' ....smmd.. ',
    '   ......   ',
  ],
};

type FaceVariant = 'base' | 'tilt' | 'open';

function drawHead(f: Facing, v: FaceVariant, x0: number, y0: number): Img {
  const a = img(FW, FH);
  const key = front(f) ? (v === 'base' ? f : `${f}_${v}`) : f;
  const rows = FACE[key];
  const cx = 5.5;
  const cy = 4.5;
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      const ch = r[x];
      if (ch === ' ') continue;
      let c: number;
      if (ch === '#') c = 0;
      else if (ch === 's') c = 7;
      else if (ch === 'S') c = 9;
      else if (ch === 'm') c = 6;
      else if (ch === 'd') c = 5;
      else {
        // Key light from the upper left: shaded crescent lower right, a deeper rim.
        const d = (x - cx) * 0.75 + (y - cy) * 0.66;
        c = d > 5.0 ? 9 : d > 3.6 ? 10 : 27;
      }
      put(a, x0 + x, y0 + y, c);
    }
  });
  return outline(a);
}

/** The body: a compact rounded steel housing with a bright collar lip. */
function drawBody(f: Facing, x0: number, y0: number): Img {
  const a = img(FW, FH);
  const rows = front(f)
    ? [' LSSSssmm ', 'LSssssmmmd', 'Ssmmmmmdde', ' mmmddeeD ']
    : [' LSSSssmm ', 'LSssssmmmd', 'Ssmkkkmdde', ' mmmddeeD '];
  stamp(a, rows, x0, y0, { L: 10, S: 9, s: 8, m: 7, d: 6, e: 5, D: 4, k: 5 });
  // A small status lamp on the front plate, the only cyan the unit carries.
  if (front(f)) put(a, x0 + (f === 'se' ? 7 : 2), y0 + 2, 25);
  return outline(a);
}

/** The wheel, 5 × 6 in 3/4 view. The hub shows on the side facing the camera. */
function drawWheel(f: Facing, phase: number, cx: number, top: number): Img {
  const a = img(FW, FH);
  const rows = [' ### ', '#####', '#####', '#####', '#####', ' ### '];
  const hubLeft = f === 'se' || f === 'nw';
  rows.forEach((r, y) => {
    for (let x = 0; x < 5; x++) {
      if (r[x] !== '#') continue;
      let c = 3;
      if (x + y <= 2) c = 5;
      else if (x + y >= 7) c = 2;
      const tread = hubLeft ? x === 4 : x === 0;
      if (tread && y > 0 && y < 5) c = (y + phase) % 3 === 0 ? 5 : 2;
      put(a, cx - 2 + x, top + y, c);
    }
  });
  const hx = cx + (hubLeft ? -1 : 0);
  const hy = top + 2;
  put(a, hx, hy, 10);
  put(a, hx + 1, hy, 9);
  put(a, hx, hy + 1, 9);
  put(a, hx + 1, hy + 1, 7);
  // One hub bolt that turns with the wheel (3 positions per turn, so 6 frames loop).
  const bolt = [
    [0, 0],
    [1, 0],
    [1, 1],
  ][((phase % 3) + 3) % 3];
  put(a, hx + bolt[0], hy + bolt[1], 5);
  return outline(a);
}

// Marker directions: 0 up, 1 up-right, 2 right, 3 down-right, 4 down, 5 down-left, 6 left, 7 up-left.
const DIRS: Array<[number, number]> = [
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
];

type CapState = 'on' | 'open' | 'swing' | 'none';
/** Amber barrel length in cells (the cap adds two more, the bare tip one). */
const ML = 4;

interface ArmPose {
  /** Polyline from the shoulder to the hand, left-side coordinates relative to the anchor. */
  pts: Array<[number, number]>;
  dir: number;
  cap: CapState;
  /** Only the cap is held (the marker has been whisked out of sight). */
  capOnly?: boolean;
  /** A tiny white tick next to the cap: the click. */
  click?: boolean;
}

/**
 * Draws the spring arm and the marker. Coordinates are anchor-relative for the left side;
 * when mirrored they flip about the anchor column. Pair shading is decided on screen,
 * so the lit pixel is always the upper/left one.
 */
function drawArm(pose: ArmPose, side: { mirror: boolean; dx: number }, ox: number, oy: number): Img {
  const a = img(FW, FH);
  const sx = (u: number) => AX + (side.mirror ? -(u + side.dx) : u + side.dx) + ox;
  const sy = (y: number) => y + oy;
  // Spring arm: alternating bright and dark coils.
  const pts = pose.pts;
  let k = 0;
  for (let i = 0; i + 1 < pts.length; i++) {
    walk(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], (u, y, j) => {
      if (i > 0 && j === 0) return;
      put(a, sx(u), sy(y), k++ % 2 === 0 ? 9 : 7);
    });
  }
  const [hu, hy] = pts[pts.length - 1];
  const [du, dv] = DIRS[pose.dir];
  // Perpendicular partner of every marker cell (to the right, or below for horizontals).
  const pu = dv === 0 ? 0 : 1;
  const pv = dv === 0 ? 1 : 0;
  const pair = (u: number, y: number, lit: number, shade: number, single = false) => {
    const x1 = sx(u);
    const y1 = sy(y);
    if (single) {
      put(a, x1, y1, lit);
      return;
    }
    const x2 = sx(u + pu);
    const y2 = sy(y + pv);
    const firstLit = y1 !== y2 ? y1 < y2 : x1 < x2;
    put(a, x1, y1, firstLit ? lit : shade);
    put(a, x2, y2, firstLit ? shade : lit);
  };
  // Clamp at the hand.
  pair(hu, hy, 8, 7);
  if (pose.capOnly) {
    pair(hu + du, hy + dv, 18, 17);
    pair(hu + 2 * du, hy + 2 * dv, 18, 17, true);
  } else {
    for (let t = 1; t <= ML; t++) pair(hu + du * t, hy + dv * t, 26, 16);
    if (pose.cap === 'on') {
      pair(hu + du * (ML + 1), hy + dv * (ML + 1), 18, 17);
      pair(hu + du * (ML + 2), hy + dv * (ML + 2), 18, 17, true);
    } else {
      // Bare felt tip.
      pair(hu + du * (ML + 1), hy + dv * (ML + 1), 17, 17, true);
      // Flip cap on its hinge. On a raised marker it hangs off the outer side of the tip
      // (away from the face); on a working marker it is flipped back against the clamp.
      const vertical = du === 0;
      if (pose.cap === 'open') {
        if (vertical) {
          put(a, sx(hu - 2), sy(hy + dv * ML), 18);
          put(a, sx(hu - 2), sy(hy + dv * (ML - 1)), 17);
        } else {
          pair(hu - du, hy + 1, 18, 17);
        }
      } else if (pose.cap === 'swing') {
        // Halfway back over the top, still not on.
        put(a, sx(hu - 1), sy(hy + dv * (ML + 2)), 18);
        put(a, sx(hu - 2), sy(hy + dv * (ML + 1)), 17);
      }
    }
  }
  outline(a);
  if (pose.click) {
    // The late click: a short white dash off the cap's outer side, drawn after the outline.
    const ty = hy + dv * (ML + 2);
    put(a, sx(hu - 2), sy(ty), 27);
    put(a, sx(hu - 3), sy(ty), 27);
  }
  return a;
}

// ---------------------------------------------------------------------------------------------
// Poses
// ---------------------------------------------------------------------------------------------

interface Pose {
  f: Facing;
  /** Vertical offset of body, head and arm (+ = down, suspension compressing). */
  bob: number;
  /** Extra horizontal offset of the head toward the screen (+ = right). */
  lean: number;
  /** Extra vertical offset of the head. */
  headDy: number;
  /** Horizontal offset of the body over the wheel. */
  bodyDx: number;
  face: FaceVariant;
  wheel: number;
  arm: ArmPose;
}

/** Rest: the marker raised beside the head like a little flag, cap on. */
const REST = (dy = 0, du = 0): ArmPose => ({
  pts: [
    [-5, 15],
    [-6, 14],
    [-7 + du, 13],
    [-7 + du, 9 + dy],
  ],
  dir: 0,
  cap: 'on',
});

function render(p: Pose): Uint8Array {
  const out = img(FW, FH);
  const side = ARM_SIDE[p.f];
  const wheel = drawWheel(p.f, p.wheel, AX, AY - 5);
  const body = drawBody(p.f, AX - 5 + p.bodyDx, 13 + p.bob);
  const head = drawHead(p.f, p.face, HEAD_X[p.f] + p.lean, HEAD_Y + p.bob + p.headDy);
  const arm = drawArm(p.arm, side, p.bodyDx, p.bob);
  if (!side.inFront) over(out, arm);
  over(out, wheel);
  over(out, body);
  over(out, head);
  if (side.inFront) over(out, arm);
  return out.p;
}

// ---------------------------------------------------------------------------------------------
// Animations
// ---------------------------------------------------------------------------------------------

/** Arm offset (left-side coordinates) that keeps the raised marker with a leaning head. */
const armDu = (f: Facing, lean: number) => (ARM_SIDE[f].mirror ? -lean : lean);

function idlePoses(f: Facing): Pose[] {
  // The wheel settles a hair back and forth, the face tilts a touch and comes back.
  const bob = [0, 0, 1, 1, 0, 0];
  const wheel = [0, 0, 1, 1, 1, 0];
  const face: FaceVariant[] = ['base', 'base', 'base', 'tilt', 'tilt', 'base'];
  const hand = [0, 0, 0, 1, 0, 0];
  return bob.map((b, i) => ({ f, bob: b, lean: 0, headDy: 0, bodyDx: 0, face: face[i], wheel: wheel[i], arm: REST(hand[i]) }));
}

function rollPoses(f: Facing): Pose[] {
  const d = fwdX(f);
  const bob = [0, 0, 1, 0, 0, 1];
  // Leaning into the roll; the raised marker trails the head by a pixel now and then.
  const trail = [0, 0, 1, 1, 0, 0];
  return bob.map((b, i) => ({
    f,
    bob: b,
    lean: d,
    headDy: 0,
    bodyDx: 0,
    face: 'base' as FaceVariant,
    wheel: i,
    arm: REST(trail[i], armDu(f, d) - armDu(f, d) * trail[i]),
  }));
}

function talkPoses(f: Facing): Pose[] {
  const face: FaceVariant[] = ['base', 'open', 'base', 'open'];
  const headDy = [0, -1, 0, 0];
  const hand = [0, -1, -1, 0];
  return face.map((v, i) => ({ f, bob: 0, lean: 0, headDy: headDy[i], bodyDx: 0, face: v, wheel: 0, arm: REST(hand[i]) }));
}

function pushPoses(f: Facing): Pose[] {
  const d = fwdX(f);
  // Braced and crouched, head forward; the wheel churns with a heavy stall in the loop.
  const bob = [1, 1, 0, 1];
  const reach = [0, 1, 1, 0];
  const wheel = [0, 1, 1, 2];
  return bob.map((b, i) => {
    const r = reach[i];
    let pts: Array<[number, number]>;
    if (f === 'se') {
      // Arm in front of the body, across to the load on the right, marker standing up.
      pts = [[-5, 15], [0, 16 + r], [8, 15]];
    } else if (f === 'sw') {
      pts = [[-5, 15], [-6, 15 - r], [-7 - r, 14]];
    } else if (f === 'ne') {
      pts = [[-5, 15], [-7, 14 + r], [-8, 12]];
    } else {
      // nw: the arm runs behind the body; the hand shows on the far side.
      pts = [[-5, 15], [2, 14 + r], [8, 12]];
    }
    // Leaning further would bury the raised marker behind the head (or under it).
    const lean = f === 'sw' ? 2 * d : d;
    return { f, bob: b, lean, headDy: 1 - b, bodyDx: d, face: 'tilt' as FaceVariant, wheel: wheel[i], arm: { pts, dir: 0, cap: 'on' as CapState } };
  });
}

function drawPoses(f: 'se' | 'sw'): Pose[] {
  const d = fwdX(f);
  // The marker goes down to something low in front and draws a short curved stroke.
  const se: Array<[number, number, number]> = [
    [-1, 14, 3],
    [0, 15, 3],
    [1, 16, 3],
    [2, 15, 3],
    [1, 14, 3],
    [0, 13, 3],
  ];
  const sw: Array<[number, number, number]> = [
    [-6, 13, 5],
    [-6, 14, 5],
    [-7, 15, 5],
    [-7, 14, 5],
    [-6, 13, 5],
    [-5, 12, 5],
  ];
  const path = f === 'se' ? se : sw;
  const bob = [0, 1, 1, 1, 1, 0];
  return path.map(([u, y, dir], i) => ({
    f,
    bob: bob[i],
    lean: d,
    headDy: i >= 1 && i <= 4 ? 1 : 0,
    bodyDx: 0,
    face: (i >= 2 && i <= 3 ? 'tilt' : 'base') as FaceVariant,
    wheel: 0,
    arm: { pts: [[-5, 15], [u, y]], dir, cap: 'open' as CapState },
  }));
}

function capPoses(f: 'se' | 'sw'): Pose[] {
  // Back up to the flag position. Frame 2 is where the click should be – it lands on frame 3.
  const at = (cap: CapState, dy: number, click = false): ArmPose => ({ ...REST(dy), cap, click });
  return [
    { f, bob: 0, lean: 0, headDy: 0, bodyDx: 0, face: 'base', wheel: 0, arm: at('open', 4) },
    { f, bob: 0, lean: 0, headDy: 0, bodyDx: 0, face: 'base', wheel: 0, arm: at('open', 0) },
    { f, bob: 0, lean: 0, headDy: 0, bodyDx: 0, face: 'tilt', wheel: 0, arm: at('swing', 0) },
    { f, bob: 1, lean: 0, headDy: 0, bodyDx: 0, face: 'base', wheel: 0, arm: at('on', 1, true) },
  ];
}

function offerPoses(f: 'se' | 'sw'): Pose[] {
  const d = fwdX(f);
  // Lowers the marker, then holds out just the cap, very politely, as if it were the whole thing.
  const hand: Array<[number, number]> = f === 'se' ? [[-8, 12], [-9, 13], [-10, 13]] : [[-8, 12], [-8, 13], [-9, 13]];
  return hand.map(([u, y], i) => ({
    f,
    bob: i === 2 ? 1 : 0,
    lean: i === 0 ? 0 : d,
    headDy: i === 2 ? 1 : 0,
    bodyDx: 0,
    face: (i === 2 ? 'tilt' : 'base') as FaceVariant,
    wheel: 0,
    arm: { pts: [[-5, 15], [-6, 14], [u, y]], dir: 0, cap: 'on' as CapState, capOnly: i > 0 },
  }));
}

function peekPoses(f: 'se' | 'sw'): Pose[] {
  const d = fwdX(f);
  // Leans in from the side, face tilted like the drawing on the cube.
  return [0, 1, 2].map((i) => {
    const lean = d * (i + 1);
    return {
      f,
      bob: i === 0 ? 0 : 1,
      lean,
      headDy: i === 2 ? 1 : 0,
      bodyDx: i === 2 ? d : 0,
      face: (i === 0 ? 'base' : 'tilt') as FaceVariant,
      wheel: 0,
      arm: REST(i === 2 ? 1 : 0, lean - (i === 2 ? d : 0)),
    };
  });
}

// ---------------------------------------------------------------------------------------------
// Portraits (32 × 32)
// ---------------------------------------------------------------------------------------------

// Feature overlays on the 24 × 22 portrait disc. '#' ink, 'r' red marker ink (a fresh
// doodle), 'k' mouth interior.
const PORTRAIT_FACE: Record<string, string[]> = {
  neutral: [
    '                        ',
    '               ##   ##  ',
    '              ##   ##   ',
    '              #   ##  ##',
    '             ##   #  ## ',
    '                 ##  #  ',
    '       #    #    #  ##  ',
    '      ##   ##       #   ',
    '     ##   ##            ',
    '    ##   ##             ',
    '    #    #              ',
    '                        ',
    '                        ',
    '    #                   ',
    '    ##                  ',
    '     ##            ##   ',
    '      ##         ###    ',
    '       ###     ###      ',
    '         #######        ',
    '                        ',
    '                        ',
    '                        ',
  ],
  grin: [
    '                        ',
    '               ##   ##  ',
    '              ##   ##   ',
    '              #   ##  ##',
    '             ##   #  ## ',
    '                 ##  #  ',
    '        #    #   #  ##  ',
    '       ##   ##      #   ',
    '      ##   ##           ',
    '     ##   ##            ',
    '                        ',
    '                        ',
    '   ##                   ',
    '   ###              ##  ',
    '    ####          ###   ',
    '     #kkk#     ####     ',
    '      #kkkkkkkkkk#      ',
    '       ##kkrrkkk#       ',
    '         ########       ',
    '                        ',
    '                        ',
    '                        ',
  ],
  sorry: [
    '                        ',
    '               ##   ##  ',
    '              ##   ##   ',
    '              #   ##  ##',
    '             ##   #  ## ',
    '                 ##  #  ',
    '                 #  ##  ',
    '     ##    ##       #   ',
    '      ##    ##          ',
    '       #     #          ',
    '                        ',
    '                        ',
    '  r r                   ',
    '  rrr                   ',
    '   r                    ',
    '          #   #   #     ',
    '         # # # # # #    ',
    '        #   #   #       ',
    '                        ',
    '                        ',
    '                        ',
    '                        ',
  ],
  soft: [
    '                        ',
    '               ##   ##  ',
    '              ##   ##   ',
    '              #   ##  ##',
    '             ##   #  ## ',
    '                 ##  #  ',
    '                 #  ##  ',
    '      ##    ##      #   ',
    '     #  #  #  #         ',
    '                        ',
    '                        ',
    '                        ',
    '                        ',
    '      #                 ',
    '       #          #     ',
    '        ##      ##      ',
    '          ######        ',
    '                        ',
    '                        ',
    '                        ',
    '                        ',
    '                        ',
  ],
};

function portrait(mood: string): Uint8Array {
  const a = img(32, 32);
  // Shoulders of the body at the bottom.
  const body = img(32, 32);
  for (let y = 25; y < 32; y++) {
    const half = 9 + Math.min(3, (y - 25) * 1.2);
    for (let x = Math.round(16 - half); x <= Math.round(16 + half); x++) {
      const t = (x - (16 - half)) / (2 * half);
      let c = t < 0.2 ? 8 : t < 0.55 ? 7 : t < 0.85 ? 6 : 5;
      if (y === 25) c = t < 0.4 ? 9 : t < 0.8 ? 8 : 7;
      put(body, x, y, c);
    }
  }
  put(body, 22, 28, 25);
  outline(body);
  over(a, body);

  // The raised marker arm at the left edge (unit's right), cap on, coil arm below.
  const arm = img(32, 32);
  for (let y = 15; y <= 29; y++) put(arm, 3, y, y % 2 === 0 ? 9 : 7);
  for (let x = 4; x <= 7; x++) put(arm, x, 29, x % 2 === 0 ? 9 : 7);
  put(arm, 2, 14, 8);
  put(arm, 3, 14, 8);
  put(arm, 4, 14, 7);
  for (let y = 7; y <= 13; y++) {
    put(arm, 2, y, 26);
    put(arm, 3, y, 26);
    put(arm, 4, y, 16);
  }
  put(arm, 2, 13, 15);
  put(arm, 3, 13, 16);
  put(arm, 4, 13, 15);
  if (mood === 'sorry') {
    // Cap off, felt tip still wet; the cap hangs from its hinge.
    put(arm, 3, 6, 17);
    put(arm, 2, 6, 17);
    put(arm, 3, 5, 18);
    put(arm, 5, 7, 18);
    put(arm, 6, 7, 17);
    put(arm, 5, 8, 18);
    put(arm, 6, 8, 17);
  } else {
    for (let y = 3; y <= 6; y++) {
      put(arm, 2, y, 18);
      put(arm, 3, y, 18);
      put(arm, 4, y, 17);
    }
    put(arm, 3, 2, 18);
    put(arm, 2, 4, 19);
  }
  outline(arm);

  // The face disc: an ellipse 24 × 22, rotated a little clockwise.
  const face = img(32, 32);
  const cx = 18.5;
  const cy = 13.5;
  const rot = 0.2;
  const ca = Math.cos(rot);
  const sa = Math.sin(rot);
  const ox = 7;
  const oy = 3;
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const u = dx * ca + dy * sa;
      const v = -dx * sa + dy * ca;
      const r = (u / 12) * (u / 12) + (v / 11) * (v / 11);
      if (r > 1) continue;
      const lit = (dx * 0.72 + dy * 0.7) / 11.5;
      let c = 27;
      if (lit > 0.45 && r > 0.55) c = 10;
      if (lit > 0.62 && r > 0.8) c = 9;
      if (lit < -0.55 && r > 0.82) c = 27;
      put(face, x, y, c);
    }
  }
  // Features are clipped to the disc, so the hair strokes start exactly at the rim.
  const marks: Record<string, number> = { '#': 0, r: 18, k: 0 };
  PORTRAIT_FACE[mood].forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      const c = marks[r[x]];
      if (c !== undefined && get(face, ox + x, oy + y) !== T) put(face, ox + x, oy + y, c);
    }
  });
  outline(face);
  over(a, face);
  over(a, arm);
  if (mood === 'soft') {
    // A tiny fresh heart doodled on its own shoulder plate.
    for (const [x, y] of [[11, 27], [13, 27], [11, 28], [12, 28], [13, 28], [12, 29]]) put(a, x, y, 18);
  }
  return a.p;
}

// ---------------------------------------------------------------------------------------------
// Builder
// ---------------------------------------------------------------------------------------------

let cached: ActorFrames | null = null;

export function buildZottl(): ActorFrames {
  if (cached) return cached;
  const frames: Uint8Array[] = [];
  const anims: Record<string, ActorAnim> = {};
  const add = (name: string, poses: Pose[], fps: number, loop: boolean) => {
    const ids: number[] = [];
    for (const p of poses) {
      ids.push(frames.length);
      frames.push(render(p));
    }
    anims[name] = { frames: ids, fps, loop };
  };
  for (const f of FACINGS) add(`idle_${f}`, idlePoses(f), 5, true);
  for (const f of FACINGS) add(`roll_${f}`, rollPoses(f), 10, true);
  for (const f of ['se', 'sw'] as const) add(`draw_${f}`, drawPoses(f), 8, false);
  for (const f of ['se', 'sw'] as const) add(`cap_${f}`, capPoses(f), 8, false);
  for (const f of ['se', 'sw'] as const) add(`offer_${f}`, offerPoses(f), 6, false);
  for (const f of ['se', 'sw'] as const) add(`peek_${f}`, peekPoses(f), 6, false);
  for (const f of FACINGS) add(`push_${f}`, pushPoses(f), 8, true);
  for (const f of FACINGS) add(`talk_${f}`, talkPoses(f), 6, true);
  const portraits: Record<string, Uint8Array> = {};
  for (const m of ['neutral', 'grin', 'sorry', 'soft']) portraits[m] = portrait(m);
  cached = { w: FW, h: FH, ax: AX, ay: AY, frames, anims, portraits };
  return cached;
}
