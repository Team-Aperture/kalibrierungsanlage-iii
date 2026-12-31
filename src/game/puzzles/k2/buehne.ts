/**
 * KAPITEL 2 · RÄTSEL 6 „Lastenbühne nach oben“ (pure logic).
 *
 * Everybody wants to get to the roof, the freight platform carries two, and somebody has to
 * turn the crank. Every rule is a habit of somebody we know. A trip is legal when the riders
 * can go and nobody is left below or above in company they should not be in.
 */

export type Who = 'du' | 'vtgm' | 'r3mi' | 'h1' | 'hatzz' | 'zottl' | 'gun';
export const CAST: Who[] = ['du', 'vtgm', 'r3mi', 'h1', 'hatzz', 'zottl', 'gun'];
export const SEATS = 2;
/** Who can turn the crank. It is on the platform, so one of them always rides along. */
export const CRANKS: Who[] = ['du', 'vtgm'];

export type HabitId = 'hatzz' | 'glanz' | 'ja' | 'deko';

/** "a (together with b) only when one of `with` is there" – below, above and on the platform. */
export interface Habit {
  id: HabitId;
  a: Who;
  b?: Who;
  with: Who[];
}

export const HABITS: Habit[] = [
  // HATZZ presses everything that is red unless H1 or you are watching.
  { id: 'hatzz', a: 'hatzz', with: ['h1', 'du'] },
  // GUN1-BANDE collects shiny things, and H1 shines. Only you can talk them out of it.
  { id: 'glanz', a: 'gun', b: 'h1', with: ['du'] },
  // R-3MI says yes to everything, and HATZZ has ideas.
  { id: 'ja', a: 'r3mi', b: 'hatzz', with: ['vtgm'] },
  // Z0TTL-77 and GUN1-BANDE decorate whatever holds still unless V-TGM is there.
  { id: 'deko', a: 'zottl', b: 'gun', with: ['vtgm'] },
];

export interface Round {
  id: string;
  cast: Who[];
  habits: HabitId[];
}

export const ROUNDS: Round[] = [
  { id: 'probe', cast: ['du', 'vtgm', 'h1', 'hatzz', 'gun'], habits: ['hatzz', 'glanz'] },
  { id: 'alle', cast: CAST, habits: ['hatzz', 'glanz', 'ja', 'deko'] },
];

export interface Deck {
  /** Who is already up. */
  up: Who[];
  /** The platform is up. */
  top: boolean;
}

export type Trip = Who[];
export type Place = 'unten' | 'oben' | 'buehne';

export type Break = { rule: 'seats' | 'nobody' | 'absent' | 'crank' } | { rule: 'habit'; habit: Habit; place: Place };

export const START: Deck = { up: [], top: false };

export function apply(r: Round, d: Deck, t: Trip): Deck {
  const up = d.top ? d.up.filter((w) => !t.includes(w)) : [...d.up, ...t];
  return { up: r.cast.filter((w) => up.includes(w)), top: !d.top };
}

export const below = (r: Round, d: Deck): Who[] => r.cast.filter((w) => !d.up.includes(w));

/** The habit a group would break, if any. */
export function quarrel(r: Round, group: readonly Who[]): Habit | null {
  return HABITS.find((h) => r.habits.includes(h.id) && group.includes(h.a) && (!h.b || group.includes(h.b)) && !h.with.some((w) => group.includes(w))) ?? null;
}

/** The first rule a trip would break, or null when it is fine. */
export function breaks(r: Round, d: Deck, t: Trip): Break | null {
  if (!t.length) return { rule: 'nobody' };
  if (t.length > SEATS) return { rule: 'seats' };
  if (t.some((w) => !r.cast.includes(w) || d.up.includes(w) !== d.top)) return { rule: 'absent' };
  if (!t.some((w) => CRANKS.includes(w))) return { rule: 'crank' };
  const next = apply(r, d, t);
  const places: Array<[Place, Who[]]> = [
    ['buehne', t],
    ['unten', below(r, next)],
    ['oben', next.up],
  ];
  for (const [place, group] of places) {
    const habit = quarrel(r, group);
    if (habit) return { rule: 'habit', habit, place };
  }
  return null;
}

export const isDone = (r: Round, d: Deck): boolean => d.up.length === r.cast.length;

export function replay(r: Round, history: readonly Trip[]): Deck | null {
  let d = START;
  for (const t of history) {
    if (breaks(r, d, t)) return null;
    d = apply(r, d, t);
  }
  return d;
}

/** The limit is far more than anybody rides: a list that was merely long used to be thrown away after a reload. */
export function validTrips(r: Round, v: unknown): v is Trip[] {
  return Array.isArray(v) && v.length <= 5000 && v.every((t) => Array.isArray(t) && t.every((w) => typeof w === 'string')) && replay(r, v as Trip[]) !== null;
}

export function trips(r: Round, d: Deck): Trip[] {
  const here = r.cast.filter((w) => d.up.includes(w) === d.top);
  const out: Trip[] = [];
  here.forEach((a, i) => {
    if (!breaks(r, d, [a])) out.push([a]);
    for (const b of here.slice(i + 1)) if (!breaks(r, d, [a, b])) out.push([a, b]);
  });
  return out;
}

const key = (d: Deck): string => `${d.up.join()}|${d.top}`;

/** Shortest list of trips to get everybody up, or null. */
export function solve(r: Round, from: Deck = START): Trip[] | null {
  const prev = new Map<string, { d: Deck; t: Trip } | null>([[key(from), null]]);
  let frontier = [from];
  while (frontier.length) {
    const next: Deck[] = [];
    for (const d of frontier) {
      if (isDone(r, d)) {
        const out: Trip[] = [];
        for (let e = prev.get(key(d)); e; e = prev.get(key(e.d))) out.unshift(e.t);
        return out;
      }
      for (const t of trips(r, d)) {
        const q = apply(r, d, t);
        if (prev.has(key(q))) continue;
        prev.set(key(q), { d, t });
        next.push(q);
      }
    }
    frontier = next;
  }
  return null;
}
