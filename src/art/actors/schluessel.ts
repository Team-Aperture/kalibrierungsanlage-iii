/**
 * H1 and HATZZ – two test keys with one eye each, the stars of Kapitel 2 (after the
 * team's own design sheet): a worn steel ring with a glass eye in it, a red riveted
 * collar with two little jointed arms, a shaft with coloured bands and a bit at the end.
 * They hover. H1 is amber, always slightly tilted and has an eyebrow; HATZZ is mint,
 * upright, waving, and mostly laughing.
 *
 * The key is a small vector model (head centre = origin, shaft pointing down) sampled per
 * pixel, so it can lean, nod and spin without losing its shape.
 */

import { each, hash, img, mirrorX, outline, over, put, T, type Img } from './pix';
import type { ActorAnim, ActorFrames } from './index';

export type KeyId = 'h1' | 'hatzz';

const FW = 40;
const FH = 52;
const AX = 20;
const AY = 49;

interface Style {
  /** Eye colour: bright, mid, dark. */
  eye: [number, number, number];
  bands: Array<[number, number]>;
  tilt: number;
  seed: number;
}

const STYLE: Record<KeyId, Style> = {
  h1: { eye: [27, 26, 16], bands: [[14.2, 15.8]], tilt: 0.2, seed: 5 },
  hatzz: { eye: [27, 25, 24], bands: [[13.4, 14.6], [16, 17.2]], tilt: -0.06, seed: 9 },
};

export type Mood = 'neutral' | 'froh' | 'skeptisch' | 'erstaunt' | 'traurig' | 'schlaf' | 'zu';

interface Pose {
  /** Lean in radians (positive = clockwise). */
  tilt: number;
  /** Lift above the resting height in pixels. */
  lift: number;
  /** Arm angles in radians from straight down, outwards positive (left, right). */
  arms: [number, number];
  mood: Mood;
  back: boolean;
  /** Frame of the hover trail, or -1 for none. */
  trail: number;
  /** Horizontal shift. */
  dx?: number;
  look?: number;
}

const STEEL = [4, 5, 6, 7, 8, 9, 10, 10];
const steel = (v: number): number => STEEL[Math.max(0, Math.min(STEEL.length - 1, Math.floor(v * STEEL.length)))];

/** Eye pixels, 9 × 9 around the middle of the lens. b bright, m mid, d dark, w white, k pupil. */
const EYES: Record<KeyId, Record<Mood, string[]>> = {
  h1: {
    neutral: ['.........', '..mmmmm..', '.........', '...mmm...', '..mbbkm..', '..mbkkm..', '..mbbbm..', '...mmm...', '.........'],
    froh: ['...mmm...', '..m...m..', '.........', '...mmm...', '..mbkkm..', '..mbkkm..', '..mbbbm..', '...mmm...', '.........'],
    skeptisch: ['.........', '......mm.', '...mmm...', '..m......', '..mmmmm..', '..mbbkk..', '..mbbkm..', '...mmm...', '.........'],
    erstaunt: ['..mmmmm..', '.........', '...mmm...', '..mbbbm..', '..mbkkbm.', '..mbkkbm.', '..mbbbm..', '...mmm...', '.........'],
    traurig: ['.........', '..mm.....', '....mm...', '......m..', '...mmm...', '..mbkkm..', '..mbbbm..', '...mmm...', '.........'],
    schlaf: ['.........', '.........', '.........', '.........', '.........', '..wwwww..', '.........', '.........', '.........'],
    zu: ['.........', '..mmmmm..', '.........', '.........', '.........', '..mmmmm..', '.........', '.........', '.........'],
  },
  hatzz: {
    neutral: ['.........', '.........', '...mmm...', '..mbbbm..', '..mbkkm..', '..mbkkm..', '..mbbbm..', '...mmm...', '.........'],
    froh: ['.........', '.........', '...mmm...', '..mmmmm..', '.mm...mm.', '.m.....m.', '.........', '.........', '.........'],
    skeptisch: ['.........', '.........', '.........', '.........', '..mmmmm..', '..mbkkm..', '...mmm...', '.........', '.........'],
    erstaunt: ['.........', '..mmmmm..', '.mbbbbbm.', '.mbbkkbm.', '.mbbkkbm.', '.mbbbbbm.', '..mmmmm..', '.........', '.........'],
    traurig: ['.........', '.........', '.........', '.m.....m.', '.mm...mm.', '..mmmmm..', '...mmm...', '.....d...', '.....d...'],
    schlaf: ['.........', '.........', '.........', '.........', '.........', '..wwwww..', '.........', '.........', '.........'],
    zu: ['.........', '.........', '.........', '.........', '..mmmmm..', '.........', '.........', '.........', '.........'],
  },
};

/** One arm: joint next to the collar, a leaf-shaped forearm with a red tip. */
function arm(a: Img, jx: number, jy: number, ang: number): void {
  const dx = Math.sin(ang);
  const dy = Math.cos(ang);
  const len = 7.4;
  const part = img(a.w, a.h);
  each(part, (x, y) => {
    const px = x - jx;
    const py = y - jy;
    const t = px * dx + py * dy;
    const s = px * -dy + py * dx;
    if (t < 0.4 || t > len) return T;
    const half = 1.75 * Math.sin(Math.min(1, (t + 0.6) / 3.2) * (Math.PI / 2)) * (t > 4.4 ? Math.max(0.25, (len + 0.5 - t) / 3.2) : 1);
    if (Math.abs(s) > half) return T;
    if (t > 4.9) return s < 0 ? 19 : 18;
    return s < -0.2 ? 10 : s < 0.8 ? 9 : 7;
  });
  over(a, outline(part));
  put(a, jx - 0.5, jy - 0.5, 10);
}

function drawKey(id: KeyId, p: Pose): Img {
  const st = STYLE[id];
  const a = img(FW, FH);
  const ang = p.tilt;
  const cos = Math.cos(ang);
  const sin = Math.sin(ang);
  // The key turns about its collar, so the head swings and the tip counters.
  const cx = AX + (p.dx ?? 0);
  const cy = AY - 23 - p.lift;
  const O = 9.4;
  const at = (u: number, v: number): [number, number] => [cx + u * cos - (v - O) * sin, cy + u * sin + (v - O) * cos];
  const [hx, hy] = at(0, 0);
  const R = 8.6;
  const r = 5.35;
  const lens = p.back ? 0 : (p.look ?? 0) * 0.7;

  // Shaft, bit, collar.
  const body = img(FW, FH);
  each(body, (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    const u = dx * cos + dy * sin;
    const v = -dx * sin + dy * cos + O;
    if (v > 7.6 && v < 12 && Math.abs(u) < 4.4) {
      if (Math.abs(Math.abs(u) - 2.7) < 0.6 && Math.abs(v - 10.4) < 0.7) return 10;
      return v < 9.9 ? 18 : 17;
    }
    if (v >= 12 && v < 23.6) {
      if (Math.abs(u) < 1.95) {
        if (st.bands.some(([b0, b1]) => v >= b0 && v < b1)) return u < -0.6 ? st.eye[0] : u < 1 ? st.eye[1] : st.eye[2];
        const rust = hash(Math.floor(v), Math.floor(u), st.seed) > 0.94;
        return rust ? 14 : u < -0.9 ? 10 : u < 0.2 ? 9 : u < 1.1 ? 7 : 5;
      }
      const reach = v > 17.6 && v < 19.4 ? 6 : v >= 19.4 && v < 20.6 ? 3.7 : v >= 20.6 && v < 22.6 ? 6 : 0;
      if (u >= 1.95 && u < reach) return v < 18.6 || (v > 20.6 && v < 21.6) ? 9 : 7;
    }
    return T;
  });
  over(a, outline(body));

  // Ring.
  const head = img(FW, FH);
  const squeeze = 0.97;
  each(head, (x, y) => {
    const dx = (x - hx) / squeeze;
    const dy = y - hy;
    const d = Math.hypot(dx, dy);
    if (d > R) return T;
    const la = Math.atan2(dy, dx);
    if (d > r) {
      // Lit from the upper left, with a chamfer on the inner and outer edge.
      const lit = -(Math.cos(la) * 0.62 + Math.sin(la) * 0.78);
      let v = 0.62 + lit * 0.3 + (d > R - 1.1 ? -0.14 : d < r + 1 ? (lit > 0 ? -0.2 : 0.14) : 0.06);
      const seg = Math.floor(((la - ang + Math.PI * 2) % (Math.PI * 2)) / 0.45);
      const h = hash(seg, Math.floor(d), st.seed);
      if (h > 0.9) return h > 0.95 ? 14 : 13;
      v += (hash(seg, 7, st.seed) - 0.5) * 0.1;
      // A crack near the top.
      const crack = Math.abs(((la - ang + Math.PI * 2.5) % (Math.PI * 2)) - 0.22);
      if (crack < 0.07) return 4;
      return steel(Math.min(0.99, Math.max(0.08, v)));
    }
    if (p.back) {
      // Back plate with a slotted screw.
      if (d < 1.9) return Math.abs(dx * 0.7 + dy * 0.7) < 0.6 ? 3 : 9;
      return d > r - 1 ? 4 : dx + dy < -2 ? 7 : 6;
    }
    if (d > r - 0.7) return 1;
    const gx = dx + 2.1;
    const gy = dy + 2.4;
    if (gx * gx + gy * gy < 0.9) return 9;
    return 0;
  });
  over(a, outline(head));
  if (!p.back) {
    const rows = EYES[id][p.mood];
    const map: Record<string, number> = { b: st.eye[0], m: st.eye[1], d: st.eye[2], w: 27, k: 0 };
    rows.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        const c = map[ch];
        if (c === undefined) return;
        const x = Math.floor(hx + lens) + i - 4;
        const y = Math.floor(hy) + j - 4;
        if (Math.hypot(x + 0.5 - hx, y + 0.5 - hy) < r - 0.4) put(a, x, y, c);
      }),
    );
  }

  // Arms on both sides of the collar.
  const [lx, ly] = at(-5.3, 10.4);
  const [rx, ry] = at(5.3, 10.4);
  arm(a, lx, ly, -p.arms[0] - ang);
  arm(a, rx, ry, p.arms[1] - ang);

  // Hover trail: pixels in the key's own colour under the tip.
  if (p.trail >= 0) {
    const [tx, ty] = at(0, 24.2);
    const dots: Array<[number, number, number]> = [
      [0, 1, 2],
      [1, 3, 1],
      [0, 5, 1],
    ];
    dots.forEach(([ox, oy, w], i) => {
      if ((p.trail + i) % 4 === 3) return;
      const yy = Math.round(ty) + oy + (p.trail % 2);
      if (yy > AY) return;
      for (let k = 0; k < w; k++) put(a, Math.round(tx) + ox + k - 1, yy, i === 2 ? st.eye[2] : st.eye[1]);
    });
  }
  return a;
}

// ---------------------------------------------------------------------------------------------
// Animations
// ---------------------------------------------------------------------------------------------

const REST = 0.75;
type Def = { poses: Array<Partial<Pose>>; fps: number; loop: boolean };

function defs(id: KeyId): Record<string, Def> {
  const calm: Mood = 'neutral';
  const glad: Mood = 'froh';
  const own: Mood = id === 'h1' ? calm : glad;
  const bob = [0, 1, 1, 2, 1, 1, 0, 0];
  return {
    idle: { fps: 6, loop: true, poses: [...bob, ...bob].map((l, i) => ({ lift: l, mood: i === 13 ? 'zu' : own, arms: [REST + (l > 1 ? 0.12 : 0), REST + (l > 1 ? 0.12 : 0)] as [number, number], trail: i })) },
    walk: { fps: 9, loop: true, poses: [0, 1, 2, 1].map((l, i) => ({ lift: l + 1, tilt: 0.26, mood: own, arms: [1.15 + (i % 2) * 0.15, 0.35], trail: i })) },
    talk: {
      fps: 7,
      loop: true,
      poses:
        id === 'h1'
          ? [[0, 0.75, 0.75], [1, 0.8, 1.2], [1, 0.8, 1.5], [0, 0.75, 1.3], [1, 0.75, 1], [0, 0.75, 0.8]].map(([l, x, y], i) => ({ lift: l, tilt: STYLE.h1.tilt + (i % 3 === 1 ? -0.07 : 0), mood: calm, arms: [x, y] as [number, number], trail: i }))
          : [[0, 1, 1], [2, 1.5, 1.7], [1, 1.9, 2.2], [2, 1.6, 2.4], [0, 1.1, 1.9], [1, 0.9, 1.3]].map(([l, x, y], i) => ({ lift: l, tilt: i % 2 ? 0.08 : -0.1, mood: glad, arms: [x, y] as [number, number], trail: i })),
    },
    // Both of them on different days.
    wave: { fps: 8, loop: true, poses: [2.3, 2.7, 3.0, 2.7].map((r, i) => ({ lift: i % 2, mood: glad, arms: [REST, r], trail: i })) },
    // H1 leans in and looks closely (the beam is drawn by the room).
    pruefen: { fps: 4, loop: true, poses: [0, 0, 1, 1].map((l, i) => ({ lift: l, tilt: 0.42, mood: 'skeptisch', arms: [0.95, 0.45], trail: i })) },
    nein: { fps: 9, loop: false, poses: [-0.22, 0.22, -0.22, 0.22, 0].map((t, i) => ({ lift: 0, tilt: STYLE[id].tilt + t, mood: 'skeptisch', trail: i })) },
    freude: { fps: 12, loop: false, poses: Array.from({ length: 13 }, (_, i) => ({ lift: 2 + Math.round(Math.sin((i / 12) * Math.PI) * 3), tilt: STYLE[id].tilt + (i / 12) * Math.PI * 2, mood: glad, arms: [2.4, 2.4] as [number, number], trail: i })) },
    schreck: { fps: 8, loop: false, poses: [4, 5, 5, 4, 2, 1, 0].map((l, i) => ({ lift: l, mood: 'erstaunt', arms: [2.1, 2.1], trail: i })) },
    traurig: { fps: 3, loop: true, poses: [0, 0, 1, 0].map((l, i) => ({ lift: l, tilt: STYLE[id].tilt + 0.1, mood: 'traurig', arms: [0.35, 0.35], trail: i })) },
    // Pushing something with both arms (buttons, levers, hearts).
    druecken: { fps: 8, loop: false, poses: [0, 0.2, 0.34, 0.34, 0.2, 0].map((t, i) => ({ lift: i > 1 && i < 4 ? 0 : 1, tilt: t, mood: i > 1 ? glad : own, arms: [0.6, 1.5], trail: i })) },
  };
}

/** Where a hat would sit: on top of the ring, leaning with it. */
function crown(name: string, p: Pose, k: number): [number, number, number] {
  // Somersaults happen underneath the hat: it goes up, waits, and is caught again.
  if (name === 'freude') return [0, -40 - Math.round(Math.sin(k * Math.PI) * 15), 0];
  return [(p.dx ?? 0) + 17 * Math.sin(p.tilt), -23 - p.lift - 17 * Math.cos(p.tilt), p.tilt];
}

function build(id: KeyId): ActorFrames {
  const frames: Uint8Array[] = [];
  const heads: Array<[number, number, number]> = [];
  const anims: Record<string, ActorAnim> = {};
  for (const [name, d] of Object.entries(defs(id))) {
    for (const f of ['se', 'sw', 'ne', 'nw'] as const) {
      const back = f === 'ne' || f === 'nw';
      const left = f === 'sw' || f === 'nw';
      const ids: number[] = [];
      for (const [i, p] of d.poses.entries()) {
        const pose: Pose = { tilt: STYLE[id].tilt, lift: 0, arms: [REST, REST], mood: 'neutral', trail: 0, look: 1, ...p, back };
        const pic = drawKey(id, pose);
        frames.push((left ? mirrorX(pic) : pic).p);
        const [x, y, tilt] = crown(name, pose, d.poses.length > 1 ? i / (d.poses.length - 1) : 0);
        heads.push(left ? [-x, y, -tilt] : [x, y, tilt]);
        ids.push(frames.length - 1);
      }
      anims[`${name}_${f}`] = { frames: ids, fps: d.fps, loop: d.loop };
    }
  }
  const portraits: Record<string, Uint8Array> = {};
  for (const m of ['neutral', 'froh', 'skeptisch', 'erstaunt', 'traurig', 'schlaf'] as Mood[]) portraits[m] = portrait(id, m);
  return { w: FW, h: FH, ax: AX, ay: AY, frames, heads, anims, portraits, glow: [...STYLE[id].eye], maxStep: 0 };
}

// ---------------------------------------------------------------------------------------------
// Portraits (32 × 32)
// ---------------------------------------------------------------------------------------------

/** Big eyes, 16 × 15. */
const BIG: Record<KeyId, Record<string, string[]>> = {
  h1: {
    neutral: ['................', '...mmmmmmmmm....', '...mmmmmmmmm....', '................', '................', '.....mmmmm......', '....mbbbbmm.....', '....mbbbkkm.....', '....mbbkkkm.....', '....mbbkkkm.....', '....mbbbbbm.....', '.....mmmmm......', '................', '................', '................'],
    froh: ['.....mmmmm......', '...mmm...mmm....', '...m.......m....', '................', '.....mmmmm......', '....mbbbbmm.....', '...mbbbbkkkm....', '...mbbbkkkkm....', '...mbbbkkkkm....', '...mbbbbkkbm....', '....mbbbbbm.....', '.....mmmmm......', '................', '................', '................'],
    skeptisch: ['................', '...........mm...', '........mmmmm...', '.....mmmmm......', '...mmmm.........', '...m............', '....mmmmmmm.....', '....mbbbkkm.....', '....mbbbkkm.....', '....mbbbbbm.....', '.....mmmmm......', '................', '................', '................', '................'],
    erstaunt: ['...mmmmmmmmm....', '................', '.....mmmmm......', '...mmbbbbbmm....', '...mbbbbbbbm....', '..mbbbbkkbbbm...', '..mbbbkkkkbbm...', '..mbbbkkkkbbm...', '..mbbbbkkbbbm...', '...mbbbbbbbm....', '...mmbbbbbmm....', '.....mmmmm......', '................', '................', '................'],
    traurig: ['................', '...mm...........', '...mmmmm........', '......mmmmm.....', '.........mmm....', '................', '.....mmmmm......', '....mbbbbbm.....', '....mbkkkbm.....', '....mbkkkbm.....', '.....mmmmm......', '................', '................', '................', '................'],
    schlaf: ['................', '................', '................', '................', '................', '................', '................', '................', '...wwwwwwwww....', '...wwwwwwwww....', '................', '................', '................', '................', '................'],
  },
  hatzz: {
    neutral: ['................', '................', '.....mmmmm......', '...mmbbbbbmm....', '...mbbbbbbbm....', '..mbbbbkkkbbm...', '..mbbbbkkkbbm...', '..mbbbbkkkbbm...', '..mbbbbbbbbbm...', '...mbbbbbbbm....', '...mmbbbbbmm....', '.....mmmmm......', '................', '................', '................'],
    froh: ['................', '................', '................', '.....mmmmm......', '...mmmmmmmmm....', '..mmm.....mmm...', '..mm.......mm...', '.mm.........mm..', '.mm.........mm..', '................', '................', '................', '................', '................', '................'],
    skeptisch: ['................', '................', '................', '................', '................', '..mmmmmmmmmmm...', '...mbbbkkkbm....', '...mbbbkkkbm....', '....mmmmmmm.....', '................', '................', '................', '................', '................', '................'],
    erstaunt: ['.....mmmmm......', '...mmbbbbbmm....', '..mbbbbbbbbbm...', '..mbbbbbbbbbm...', '.mbbbbkkkbbbbm..', '.mbbbkkbkkbbbm..', '.mbbbkbbbkbbbm..', '.mbbbkkbkkbbbm..', '.mbbbbkkkbbbbm..', '..mbbbbbbbbbm...', '..mbbbbbbbbbm...', '...mmbbbbbmm....', '.....mmmmm......', '................', '................'],
    traurig: ['................', '................', '................', '................', '.mm.........mm..', '.mm.........mm..', '..mm.......mm...', '..mmm.....mmm...', '...mmmmmmmmm....', '.....mmmmm......', '................', '..........dd....', '..........dd....', '................', '................'],
    schlaf: ['................', '................', '................', '................', '................', '................', '................', '................', '...wwwwwwwww....', '...wwwwwwwww....', '................', '................', '................', '................', '................'],
  },
};

function portrait(id: KeyId, mood: Mood): Uint8Array {
  const st = STYLE[id];
  const a = img(32, 32);
  const cx = 16;
  const cy = 14;
  const R = 13.6;
  const r = 9;
  const body = img(32, 32);
  each(body, (x, y) => {
    if (y > 26 && y < 30.5 && Math.abs(x - cx) < 6.4) {
      if (Math.abs(Math.abs(x - cx) - 4) < 0.9 && Math.abs(y - 28.4) < 1) return 10;
      return y < 27.6 ? 19 : y < 29 ? 18 : 17;
    }
    if (y >= 30.5 && Math.abs(x - cx) < 3) return x < cx - 1 ? 10 : x < cx + 1 ? 8 : 6;
    return T;
  });
  over(a, outline(body));
  const head = img(32, 32);
  each(head, (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    const d = Math.hypot(dx, dy);
    if (d > R) return T;
    const la = Math.atan2(dy, dx);
    if (d > r) {
      const lit = -(Math.cos(la) * 0.62 + Math.sin(la) * 0.78);
      let v = 0.62 + lit * 0.3 + (d > R - 1.4 ? -0.12 : d < r + 1.3 ? (lit > 0 ? -0.22 : 0.16) : 0.05);
      const seg = Math.floor((la + Math.PI) / 0.28);
      const h = hash(seg, Math.floor(d * 0.8), st.seed + 3);
      if (h > 0.9) return h > 0.95 ? 14 : 13;
      v += (hash(seg, 5, st.seed) - 0.5) * 0.12;
      if (Math.abs(la + 1.25 + (d - r) * 0.05) < 0.05) return 4;
      return steel(Math.min(0.99, Math.max(0.08, v)));
    }
    if (d > r - 0.9) return 1;
    // Reflection on the glass.
    if (Math.hypot(dx + 4.4, dy + 4.6) < 1.3) return 10;
    if (Math.hypot(dx + 6, dy + 2.2) < 0.8) return 8;
    return dy > 4 && hash(Math.floor(x), Math.floor(y), 3) > 0.8 ? 1 : 0;
  });
  over(a, outline(head));
  const map: Record<string, number> = { b: st.eye[0], m: st.eye[1], d: st.eye[2], w: 27, k: 0 };
  BIG[id][mood].forEach((row, j) =>
    [...row].forEach((ch, i) => {
      const c = map[ch];
      if (c !== undefined && Math.hypot(i - 7, j - 6.5) < r) put(a, cx - 7 + i, cy - 7 + j, c);
    }),
  );
  return a.p;
}

const cache: Partial<Record<KeyId, ActorFrames>> = {};
export const buildH1 = (): ActorFrames => (cache.h1 ??= build('h1'));
export const buildHatzz = (): ActorFrames => (cache.hatzz ??= build('hatzz'));
