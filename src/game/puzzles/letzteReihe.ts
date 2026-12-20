/**
 * KAPITEL 1 · PUZZLE "Die letzte Reihe" (pure logic, no rendering).
 *
 * Six wind-up mail penguins stand in a row on the dispatch rail. Their belly emblems
 * from left to right are A B C A C B (A bell, B cup, C feather). The player and
 * GUN1-BANDE (both heads together count as one side) take turns, the player first;
 * each turn takes one bird from either exposed end.
 *
 * The goal is a fair split: EACH side ends with one of every emblem – whatever the
 * other side chooses. So a plan is only good if it survives both of the partner's
 * possible replies. A player node needs at least one winning choice, a partner node
 * needs every choice to still end well.
 */

export type Emblem = 'A' | 'B' | 'C';
export type End = 'L' | 'R';

export const ROW: Emblem[] = ['A', 'B', 'C', 'A', 'C', 'B'];
export const EMBLEMS: Emblem[] = ['A', 'B', 'C'];

export interface Pos {
  /** Remaining birds as original slot indices, left to right. */
  row: number[];
  /** Slot indices taken by the player / the partner. */
  mine: number[];
  theirs: number[];
  /** Whose turn: 'P' player, 'Q' partner. */
  turn: 'P' | 'Q';
}

export function startPos(): Pos {
  return { row: ROW.map((_, i) => i), mine: [], theirs: [], turn: 'P' };
}

export const emblemOf = (slot: number): Emblem => ROW[slot];

export function take(p: Pos, end: End): Pos {
  if (p.row.length === 0) throw new Error('empty row');
  const slot = end === 'L' ? p.row[0] : p.row[p.row.length - 1];
  const row = end === 'L' ? p.row.slice(1) : p.row.slice(0, -1);
  return p.turn === 'P'
    ? { row, mine: [...p.mine, slot], theirs: p.theirs, turn: 'Q' }
    : { row, mine: p.mine, theirs: [...p.theirs, slot], turn: 'P' };
}

/** The bird an end would give. */
export function endSlot(p: Pos, end: End): number {
  return end === 'L' ? p.row[0] : p.row[p.row.length - 1];
}

function complete(hand: number[]): boolean {
  const e = hand.map(emblemOf);
  return e.length === 3 && EMBLEMS.every((x) => e.includes(x));
}

/** A hand that already holds two of one emblem can never become a set. */
function spoiled(hand: number[]): boolean {
  const e = hand.map(emblemOf);
  return EMBLEMS.some((x) => e.filter((y) => y === x).length > 1);
}

export function isFair(p: Pos): boolean {
  return p.row.length === 0 && complete(p.mine) && complete(p.theirs);
}

const memo = new Map<string, boolean>();
const key = (p: Pos) => `${p.row.join('')}|${p.mine.slice().sort().join('')}|${p.theirs.slice().sort().join('')}|${p.turn}`;

/** Can the player force a fair split from here, whatever the partner does? */
export function guaranteed(p: Pos): boolean {
  if (spoiled(p.mine) || spoiled(p.theirs)) return false;
  if (p.row.length === 0) return isFair(p);
  const k = key(p);
  const hit = memo.get(k);
  if (hit !== undefined) return hit;
  const ends: End[] = p.row.length === 1 ? ['L'] : ['L', 'R'];
  const results = ends.map((e) => guaranteed(take(p, e)));
  const v = p.turn === 'P' ? results.some(Boolean) : results.every(Boolean);
  memo.set(k, v);
  return v;
}

/** Player choices that keep the guarantee. */
export function winningEnds(p: Pos): End[] {
  if (p.turn !== 'P' || p.row.length === 0) return [];
  const ends: End[] = p.row.length === 1 ? ['L'] : ['L', 'R'];
  return ends.filter((e) => guaranteed(take(p, e)));
}

/** A partner reply that spoils the split (deterministic: left first), if one exists. */
export function spoilingReply(p: Pos): End | null {
  if (p.turn !== 'Q' || p.row.length === 0) return null;
  const ends: End[] = p.row.length === 1 ? ['L'] : ['L', 'R'];
  return ends.find((e) => !guaranteed(take(p, e))) ?? null;
}

export interface Step {
  by: 'P' | 'Q';
  end: End;
  slot: number;
}

/**
 * A complete deterministic counterexample from a position the player cannot
 * guarantee: the partner always picks a spoiling reply; the player picks the move
 * that keeps their own hand healthy longest (left first). Ends at the failed split.
 */
export function counterexample(p: Pos): { steps: Step[]; final: Pos } {
  const steps: Step[] = [];
  let cur = p;
  while (cur.row.length) {
    let end: End;
    if (cur.turn === 'Q') end = spoilingReply(cur) ?? 'L';
    else {
      const ends: End[] = cur.row.length === 1 ? ['L'] : ['L', 'R'];
      end = ends.find((e) => !spoiled(take(cur, e).mine)) ?? 'L';
    }
    steps.push({ by: cur.turn, end, slot: endSlot(cur, end) });
    cur = take(cur, end);
  }
  return { steps, final: cur };
}

/**
 * The forced tail after a guaranteed position: for each partner reply, the player's
 * winning answer, recursively. Equivalent branches (same emblems taken) are merged.
 */
export interface Tail {
  reply: End;
  replySlot: number;
  answer: End | null;
  answerSlot: number | null;
  next: Tail[];
}

export function forcedTail(p: Pos): Tail[] {
  if (p.row.length === 0 || p.turn !== 'Q') return [];
  const ends: End[] = p.row.length === 1 ? ['L'] : ['L', 'R'];
  const out: Tail[] = [];
  const seen = new Set<string>();
  for (const e of ends) {
    const after = take(p, e);
    const wins = winningEnds(after);
    const answer = after.row.length ? wins[0] ?? null : null;
    const sig = `${emblemOf(endSlot(p, e))}:${answer ? emblemOf(endSlot(after, answer)) : '-'}`;
    if (seen.has(sig) && ends.length > 1) continue;
    seen.add(sig);
    const next = answer ? forcedTail(take(after, answer)) : [];
    out.push({ reply: e, replySlot: endSlot(p, e), answer, answerSlot: answer ? endSlot(after, answer) : null, next });
  }
  return out;
}

/** Saved progress of the proof: the opening on the real rail and each tray's second move. */
export interface ReiheProgress {
  opening: End | null;
  /** Second player move on the tray where the partner replied from that end. */
  trayL: End | null;
  trayR: End | null;
}

export function trayPos(opening: End, reply: End): Pos {
  return take(take(startPos(), opening), reply);
}

export type TrayStatus = 'waiting' | 'proven' | 'refuted' | 'lost';

/**
 * Status of one tray: 'lost' if the opening already lets this reply spoil the
 * split, 'waiting' before the second move, then 'proven' or 'refuted'.
 */
export function trayStatus(opening: End, reply: End, second: End | null): TrayStatus {
  const pos = trayPos(opening, reply);
  if (!guaranteed(pos)) return second ? 'refuted' : 'lost';
  if (!second) return 'waiting';
  return guaranteed(take(pos, second)) ? 'proven' : 'refuted';
}

export function proofComplete(pr: ReiheProgress): boolean {
  if (!pr.opening) return false;
  return trayStatus(pr.opening, 'L', pr.trayL) === 'proven' && trayStatus(pr.opening, 'R', pr.trayR) === 'proven';
}

export function validProgress(v: unknown): v is ReiheProgress {
  if (typeof v !== 'object' || v === null) return false;
  const o = v as Record<string, unknown>;
  const ok = (x: unknown) => x === null || x === 'L' || x === 'R';
  return ok(o.opening) && ok(o.trayL) && ok(o.trayR) && (o.opening !== null || (o.trayL === null && o.trayR === null));
}
