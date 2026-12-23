/**
 * RÄTSEL 5 „Nie zwei, nie keiner“: a hand-cranked shaft with a disc for each of the two dead
 * motors and one for the player. At every click exactly one disc has to lift the gate. Two at once jam, none lets it drop again. A
 * disc can be turned on the shaft, and on the big shaft also put on the other way round.
 */

export interface Disc {
  id: 'motorA' | 'motorB' | 'hand';
  /** Clicks at which the disc lifts, as it was made. */
  bumps: number[];
  /** Rusted onto the shaft. */
  fixed?: boolean;
}

export interface Seat {
  turn: number;
  flip: boolean;
}

export interface Shaft {
  /** Clicks per turn of the crank. */
  n: number;
  discs: Disc[];
  start: Seat[];
  canFlip: boolean;
}

export const SHAFTS: Shaft[] = [
  {
    n: 8,
    discs: [
      { id: 'motorA', bumps: [0, 1, 2, 5], fixed: true },
      { id: 'motorB', bumps: [3, 4, 6, 7] },
    ],
    start: [
      { turn: 0, flip: false },
      { turn: 3, flip: false },
    ],
    canFlip: false,
  },
  {
    n: 16,
    discs: [
      { id: 'motorA', bumps: [0, 2, 5, 9, 11, 14], fixed: true },
      { id: 'motorB', bumps: [1, 3, 6, 8, 13, 15] },
      { id: 'hand', bumps: [4, 7, 10, 12] },
    ],
    start: [
      { turn: 0, flip: false },
      { turn: 6, flip: true },
      { turn: 3, flip: true },
    ],
    canFlip: true,
  },
];

const mod = (x: number, n: number): number => ((x % n) + n) % n;

/** The clicks at which a disc lifts, the way it sits now. */
export const lifts = (s: Shaft, disc: number, seat: Seat): number[] => s.discs[disc].bumps.map((b) => mod((seat.flip ? -b : b) + seat.turn, s.n)).sort((a, b) => a - b);

/** For every click: which discs lift. */
export function clicks(s: Shaft, seats: readonly Seat[]): number[][] {
  const out: number[][] = Array.from({ length: s.n }, () => []);
  seats.forEach((seat, d) => lifts(s, d, seat).forEach((c) => out[c].push(d)));
  return out;
}

export const isSolved = (s: Shaft, seats: readonly Seat[]): boolean => clicks(s, seats).every((c) => c.length === 1);

export function turn(s: Shaft, seats: readonly Seat[], disc: number, by: 1 | -1): Seat[] {
  if (s.discs[disc].fixed) return seats.slice();
  return seats.map((x, i) => (i === disc ? { ...x, turn: mod(x.turn + by, s.n) } : x));
}

/** Takes a disc off and puts it back on the other way round. */
export function flip(s: Shaft, seats: readonly Seat[], disc: number): Seat[] {
  if (s.discs[disc].fixed || !s.canFlip) return seats.slice();
  return seats.map((x, i) => (i === disc ? { ...x, flip: !x.flip } : x));
}

export function solutions(s: Shaft): Seat[][] {
  const out: Seat[][] = [];
  const rec = (seats: Seat[]): void => {
    if (seats.length === s.discs.length) {
      if (isSolved(s, seats)) out.push(seats);
      return;
    }
    const d = s.discs[seats.length];
    for (const f of !d.fixed && s.canFlip ? [false, true] : [false]) for (let t = 0; t < (d.fixed ? 1 : s.n); t++) rec([...seats, { turn: t, flip: f }]);
  };
  rec([]);
  return out;
}

export function validSeats(s: Shaft, raw: unknown): raw is Seat[] {
  return (
    Array.isArray(raw) &&
    raw.length === s.discs.length &&
    raw.every((x: unknown, i) => {
      const o = x as Partial<Seat> | null;
      if (!o || !Number.isInteger(o.turn) || (o.turn as number) < 0 || (o.turn as number) >= s.n || typeof o.flip !== 'boolean') return false;
      if (s.discs[i].fixed && (o.turn !== s.start[i].turn || o.flip !== s.start[i].flip)) return false;
      return s.canFlip || !o.flip;
    })
  );
}
