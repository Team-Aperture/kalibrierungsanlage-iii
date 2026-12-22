/**
 * KAPITEL 1 · PUZZLE "Doppelblick" (pure logic, no rendering).
 *
 * Four catches hold the window shutter in its storage rack. The rack has six bays
 * (x = 1…6) and four depths (d = 0 front … 3 back). GUN1-BANDE looks into the rack
 * through two inspection hoods set at opposite angles:
 *
 *   the LEFT head sees a catch at (x, d) as a mark at  x + d
 *   the RIGHT head sees it at                          x + 3 − d
 *
 * Both views are accurate silhouettes, so the two lists of marks describe the bank,
 * but several layouts produce the same pair of lists. Two pieces of physical
 * evidence decide: a front mounting shoe is missing (nothing can sit there) and a
 * welded cable guide occupies a rear position (seen from the Rücksteg).
 *
 * The player places four temporary pull handles. The bank releases only when every
 * handle sits on a real catch. Success never depends on whether the evidence was
 * found in play: a player who deduces the true layout can pull it straight away.
 */

export interface Cell {
  x: number;
  d: number;
}

export const COLS = 6;
export const DEPTHS = 4;
/** Ticks on each sight line (marks 1…9). */
export const TICKS = COLS + DEPTHS - 1;

export interface DoppelDef {
  left: number[];
  right: number[];
  /** Missing front mounting shoe: no catch can be here. */
  frontShoe: Cell;
  /** Welded cable guide: occupies this position from behind. */
  rearGuide: Cell;
}

export const DOPPELBLICK: DoppelDef = {
  left: [2, 3, 6, 7],
  right: [3, 4, 5, 6],
  frontShoe: { x: 2, d: 0 },
  rearGuide: { x: 5, d: 2 },
};

/**
 * Two short rehearsals before the real rack, each solvable from what it shows: first a
 * single hook (where do the two beams cross?), then two hooks whose beams cross in four
 * places, so that the missing front shoe decides. `rearGuide` is off the rack here.
 */
export const PROBES: DoppelDef[] = [
  { left: [6], right: [5], frontShoe: { x: 0, d: 0 }, rearGuide: { x: 0, d: 0 } },
  { left: [2, 4], right: [3, 5], frontShoe: { x: 2, d: 0 }, rearGuide: { x: 0, d: 0 } },
];

export const leftMark = (c: Cell): number => c.x + c.d;
export const rightMark = (c: Cell): number => c.x + (DEPTHS - 1) - c.d;

export const cellIndex = (c: Cell): number => (c.x - 1) * DEPTHS + c.d;
export const cellAt = (i: number): Cell => ({ x: Math.floor(i / DEPTHS) + 1, d: i % DEPTHS });
export const sameCell = (a: Cell, b: Cell): boolean => a.x === b.x && a.d === b.d;

export function inRack(c: Cell): boolean {
  return Number.isInteger(c.x) && Number.isInteger(c.d) && c.x >= 1 && c.x <= COLS && c.d >= 0 && c.d < DEPTHS;
}

/** The two sight lines through a mark pair meet at most at one cell (or nowhere). */
export function meet(left: number, right: number): Cell | null {
  // x + d = left, x + 3 − d = right  →  d = (left − right + 3) / 2
  const twice = left - right + (DEPTHS - 1);
  if (twice % 2 !== 0) return null;
  const d = twice / 2;
  const c = { x: left - d, d };
  return inRack(c) ? c : null;
}

/** Every bay on the beam of one mark, from the hood at the back to the front. */
export function beam(side: 'left' | 'right', mark: number): Cell[] {
  const out: Cell[] = [];
  for (let d = DEPTHS - 1; d >= 0; d--) {
    const c = { x: side === 'left' ? mark - d : mark - (DEPTHS - 1) + d, d };
    if (inRack(c)) out.push(c);
  }
  return out;
}

/** The bays where a beam from the left crosses one from the right: only there can a hook be. */
export function crossings(def: DoppelDef = DOPPELBLICK): Cell[] {
  const out: Cell[] = [];
  for (const l of def.left)
    for (const r of def.right) {
      const c = meet(l, r);
      if (c) out.push(c);
    }
  return out;
}

/** Does a set of cells produce exactly the given views (distinct marks per view)? */
export function matchesViews(cells: Cell[], def: DoppelDef = DOPPELBLICK): boolean {
  if (cells.length !== def.left.length) return false;
  const l = cells.map(leftMark).sort((a, b) => a - b);
  const r = cells.map(rightMark).sort((a, b) => a - b);
  const wantL = def.left.slice().sort((a, b) => a - b);
  const wantR = def.right.slice().sort((a, b) => a - b);
  return l.every((v, i) => v === wantL[i]) && r.every((v, i) => v === wantR[i]);
}

/** All layouts consistent with the views and the chosen exclusions (enumeration). */
export function layouts(def: DoppelDef = DOPPELBLICK, opts: { front?: boolean; rear?: boolean } = {}): Cell[][] {
  const all: Cell[] = [];
  for (let x = 1; x <= COLS; x++) for (let d = 0; d < DEPTHS; d++) all.push({ x, d });
  const out: Cell[][] = [];
  const k = def.left.length;
  const pick: Cell[] = [];
  const rec = (start: number) => {
    if (pick.length === k) {
      if (!matchesViews(pick, def)) return;
      if (opts.front && pick.some((c) => sameCell(c, def.frontShoe))) return;
      if (opts.rear && pick.some((c) => sameCell(c, def.rearGuide))) return;
      out.push(pick.slice());
      return;
    }
    for (let i = start; i < all.length; i++) {
      pick.push(all[i]);
      rec(i + 1);
      pick.pop();
    }
  };
  rec(0);
  return out;
}

/** The physical truth: the single layout that fits both views and both obstructions. */
export function trueLayout(def: DoppelDef = DOPPELBLICK): Cell[] {
  const l = layouts(def, { front: true, rear: true });
  if (l.length !== 1) throw new Error(`Doppelblick: expected one layout, found ${l.length}`);
  return l[0];
}

export type HandleResult =
  | { kind: 'catch'; cell: Cell }
  /** Nothing there: the handle pulls air. Shows where its sight lines cross. */
  | { kind: 'empty'; cell: Cell }
  /** The front mounting shoe is missing: the handle has nothing to grip. */
  | { kind: 'noShoe'; cell: Cell }
  /** The welded cable guide blocks the handle from behind. */
  | { kind: 'guide'; cell: Cell };

export interface Attempt {
  ok: boolean;
  handles: HandleResult[];
  /** Marks the current handles would produce, per view, and which do not match. */
  left: { marks: number[]; missing: number[]; extra: number[] };
  right: { marks: number[]; missing: number[]; extra: number[] };
}

function diff(have: number[], want: number[]): { missing: number[]; extra: number[] } {
  const h = have.slice();
  const missing: number[] = [];
  for (const w of want) {
    const i = h.indexOf(w);
    if (i >= 0) h.splice(i, 1);
    else missing.push(w);
  }
  return { missing, extra: h };
}

/** Pulls the bank with handles at `cells`: per-handle physical outcome plus view comparison. */
export function pull(cells: Cell[], def: DoppelDef = DOPPELBLICK): Attempt {
  const truth = trueLayout(def);
  const handles: HandleResult[] = cells.map((cell) => {
    if (sameCell(cell, def.rearGuide)) return { kind: 'guide', cell };
    if (sameCell(cell, def.frontShoe)) return { kind: 'noShoe', cell };
    if (truth.some((t) => sameCell(t, cell))) return { kind: 'catch', cell };
    return { kind: 'empty', cell };
  });
  const lm = cells.map(leftMark);
  const rm = cells.map(rightMark);
  const ok = cells.length === truth.length && handles.every((h) => h.kind === 'catch') && new Set(cells.map(cellIndex)).size === cells.length;
  return { ok, handles, left: { marks: lm, ...diff(lm, def.left) }, right: { marks: rm, ...diff(rm, def.right) } };
}

/** Validates a saved handle list (cell indices, distinct, at most four). */
export function validHandles(v: unknown, def: DoppelDef = DOPPELBLICK): v is number[] {
  return (
    Array.isArray(v) &&
    v.length <= def.left.length &&
    v.every((i) => Number.isInteger(i) && i >= 0 && i < COLS * DEPTHS) &&
    new Set(v).size === v.length
  );
}

/**
 * Contextual help, three stages, from the current handles:
 * 1. observation (what the two views mean), 2. reasoning (which candidates the
 * evidence rules out), 3. a useful next move (one handle to place or remove).
 */
export function nextHelp(handles: Cell[], evidence: { front: boolean; rear: boolean }, def: DoppelDef = DOPPELBLICK): { stage3: string; move: { add?: Cell; remove?: Cell } } {
  const truth = trueLayout(def);
  const wrong = handles.find((h) => !truth.some((t) => sameCell(t, h)));
  if (wrong) return { stage3: 'remove', move: { remove: wrong } };
  // Prefer a catch the evidence makes certain: the ones every remaining layout shares.
  const remaining = layouts(def, evidence);
  const shared = truth.filter((t) => remaining.every((l) => l.some((c) => sameCell(c, t))));
  const add = shared.find((t) => !handles.some((h) => sameCell(h, t))) ?? truth.find((t) => !handles.some((h) => sameCell(h, t)));
  return { stage3: add ? 'add' : 'pull', move: add ? { add } : {} };
}
