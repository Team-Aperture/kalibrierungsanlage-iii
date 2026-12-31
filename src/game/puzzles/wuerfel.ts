/**
 * KAPITEL 1 · OPTIONAL PUZZLE "Sachbeschädigung mit Herz" (pure logic).
 *
 * A decorated factory cube sits on the old staff photo stand in Lacknische 77. The
 * camera wants the smile on the front and a heart on top in the same picture. The
 * player tips the whole cube toward or away from the camera (pitch) and turns the
 * plinth in quarter turns (yaw). All six faces stay attached.
 *
 * Orientation = which face is where, plus each face's "image up" direction so the
 * decorations can be drawn the right way round. Faces are tracked as unit vectors in
 * camera space: x = camera right, y = away from the camera, z = up.
 */

export type FaceName = 'bolt' | 'label' | 'heart' | 'smile' | 'stripe' | 'star';
export type MoveId = 'tipToward' | 'tipAway' | 'yawLeft' | 'yawRight';
export const MOVES: MoveId[] = ['tipToward', 'tipAway', 'yawLeft', 'yawRight'];

type V = readonly [number, number, number];

export interface FaceState {
  /** Outward normal of the face. */
  n: V;
  /** Direction of the face picture's "up". */
  up: V;
}

export type Orientation = Record<FaceName, FaceState>;

/** Positions the camera cares about. */
const TOP: V = [0, 0, 1];
const FRONT: V = [0, -1, 0];
const RIGHT: V = [1, 0, 0];
const BACK: V = [0, 1, 0];
const LEFT: V = [-1, 0, 0];
const BOTTOM: V = [0, 0, -1];

export const START: Orientation = {
  bolt: { n: TOP, up: BACK },
  label: { n: FRONT, up: TOP },
  heart: { n: RIGHT, up: TOP },
  smile: { n: BACK, up: TOP },
  stripe: { n: LEFT, up: TOP },
  star: { n: BOTTOM, up: FRONT },
};

/**
 * The smile is painted rotated on its face so that it stands upright in the one pose
 * the photo needs (heart on top, smile at the front). With the heart bordering the
 * smile's left edge, that pose turns the smile a quarter turn; the decal is drawn
 * pre-rotated to compensate (see `smileRotation`).
 */

function rotX(v: V, s: 1 | -1): V {
  // Rotation about the camera-right axis. s = 1 tips the top toward the camera.
  const [x, y, z] = v;
  return s === 1 ? [x, -z, y] : [x, z, -y];
}

function rotZ(v: V, s: 1 | -1): V {
  // Rotation about the vertical axis. s = 1 brings the left face to the front.
  const [x, y, z] = v;
  return s === 1 ? [-y, x, z] : [y, -x, z];
}

export function apply(o: Orientation, m: MoveId): Orientation {
  const f = (v: V): V =>
    m === 'tipToward' ? rotX(v, 1) : m === 'tipAway' ? rotX(v, -1) : m === 'yawLeft' ? rotZ(v, 1) : rotZ(v, -1);
  const out = {} as Orientation;
  for (const k of Object.keys(o) as FaceName[]) out[k] = { n: f(o[k].n), up: f(o[k].up) };
  return out;
}

const eq = (a: V, b: V) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

export function faceAt(o: Orientation, pos: 'top' | 'front' | 'right' | 'back' | 'left' | 'bottom'): FaceName {
  const want = { top: TOP, front: FRONT, right: RIGHT, back: BACK, left: LEFT, bottom: BOTTOM }[pos];
  return (Object.keys(o) as FaceName[]).find((k) => eq(o[k].n, want))!;
}

export function isGoal(o: Orientation): boolean {
  return faceAt(o, 'top') === 'heart' && faceAt(o, 'front') === 'smile';
}

/** A compact key: which face is top / front (determines the whole orientation). */
export function orientKey(o: Orientation): string {
  return `${faceAt(o, 'top')}/${faceAt(o, 'front')}`;
}

/** All reachable orientations (breadth-first from START). */
export function allOrientations(): Map<string, Orientation> {
  const seen = new Map<string, Orientation>([[orientKey(START), START]]);
  const q = [START];
  while (q.length) {
    const o = q.shift()!;
    for (const m of MOVES) {
      const n = apply(o, m);
      const k = orientKey(n);
      if (!seen.has(k)) {
        seen.set(k, n);
        q.push(n);
      }
    }
  }
  return seen;
}

/** Shortest move sequence to the goal from an orientation. */
export function solve(from: Orientation): MoveId[] {
  if (isGoal(from)) return [];
  const prev = new Map<string, { k: string; m: MoveId }>();
  const start = orientKey(from);
  const q: Orientation[] = [from];
  const seen = new Set([start]);
  while (q.length) {
    const o = q.shift()!;
    for (const m of MOVES) {
      const n = apply(o, m);
      const k = orientKey(n);
      if (seen.has(k)) continue;
      seen.add(k);
      prev.set(k, { k: orientKey(o), m });
      if (isGoal(n)) {
        const path: MoveId[] = [];
        let cur = k;
        while (cur !== start) {
          const p = prev.get(cur)!;
          path.unshift(p.m);
          cur = p.k;
        }
        return path;
      }
      q.push(n);
    }
  }
  return [];
}

/** Replays a move history from START (the saved form of the cube). */
export function replay(history: MoveId[]): Orientation {
  return history.reduce(apply, START);
}

export function validHistory(v: unknown): v is MoveId[] {
  // Far more than anybody turns: a list that was merely long used to be thrown away after a reload.
  return Array.isArray(v) && v.length <= 5000 && v.every((m) => MOVES.includes(m as MoveId));
}

/**
 * Quarter turns (clockwise, as seen looking at the face) between the face picture's
 * up direction and the screen's up for the faces the camera shows. Used to draw the
 * decorations. For the front face "screen up" is +z; for the top it is "away".
 */
export function pictureTurns(o: Orientation, face: FaceName): number {
  const s = o[face];
  const screenUp: V = eq(s.n, TOP) ? BACK : eq(s.n, BOTTOM) ? FRONT : TOP;
  // Right-hand vector on the face as seen from outside.
  const right: V = cross(screenUp, s.n);
  const dirs: V[] = [screenUp, right, neg(screenUp), neg(right)];
  const i = dirs.findIndex((d) => eq(d, s.up));
  return i < 0 ? 0 : i;
}

function cross(a: V, b: V): V {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function neg(a: V): V {
  return [-a[0], -a[1], -a[2]];
}

/** How far the smile decal must be pre-rotated so it is upright in the goal pose. */
export function smileRotation(): number {
  const goal = replay(solve(START));
  return (4 - pictureTurns(goal, 'smile')) % 4;
}
