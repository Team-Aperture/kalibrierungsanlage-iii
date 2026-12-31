/**
 * KAPITEL 3 · RÄTSEL 2 „Die ewige Gruft“ (pure logic). A dungeon crawler in which the hero
 * is a necromancer: whoever is beaten gets up again and is on your side.
 *
 * Every room holds one monster. A monster hurts by exactly the number of hearts it
 * announces, unless the helper at your side is the one it is afraid of: then the fight costs
 * nothing. Afterwards you may take the new one along or keep the helper you have; only one
 * fits through the doors at a time. You can only enter rooms next to one that is done, and
 * nobody is to be left lying: all of them have to be raised.
 */

export type Kind = 'schleim' | 'ruestung' | 'spinne' | 'fledermaus' | 'gespenst';
/** Each of them scares the next one, and the last one the first. */
export const RING: Kind[] = ['schleim', 'ruestung', 'spinne', 'fledermaus', 'gespenst'];
export const scares = (a: Kind, b: Kind): boolean => RING[(RING.indexOf(a) + 1) % RING.length] === b;
/** Who scares `k`. */
export const scaredOf = (k: Kind): Kind => RING[(RING.indexOf(k) + RING.length - 1) % RING.length];

export interface Room {
  x: number;
  y: number;
  kind: Kind;
  /** Hearts it takes. */
  hurt: number;
}

export interface Crypt {
  id: string;
  hearts: number;
  rooms: Room[];
  /** Doors between rooms (indices). */
  doors: Array<[number, number]>;
  /** The room behind the entrance. */
  first: number;
}

/** One fight: which room, and whether its monster comes along afterwards. */
export type Fight = [room: number, take: 0 | 1];

export interface Party {
  hearts: number;
  raised: number;
  helper: Kind | null;
}

export const startOf = (c: Crypt): Party => ({ hearts: c.hearts, raised: 0, helper: null });
export const isRaised = (p: Party, room: number): boolean => (p.raised & (1 << room)) !== 0;
export const allRaised = (c: Crypt, p: Party): boolean => p.raised === (1 << c.rooms.length) - 1;

/** Rooms that can be entered now. */
export function open(c: Crypt, p: Party): number[] {
  if (!p.raised) return [c.first];
  return c.rooms.flatMap((_, i) => (!isRaised(p, i) && c.doors.some(([a, b]) => (a === i && isRaised(p, b)) || (b === i && isRaised(p, a))) ? [i] : []));
}

export const cost = (c: Crypt, p: Party, room: number): number => (p.helper && scares(p.helper, c.rooms[room].kind) ? 0 : c.rooms[room].hurt);

/** Null when the room cannot be entered or the last heart would go. */
export function fight(c: Crypt, p: Party, [room, take]: Fight): Party | null {
  if (!open(c, p).includes(room)) return null;
  const hearts = p.hearts - cost(c, p, room);
  if (hearts < 1) return null;
  // Without a helper the first one simply comes along.
  return { hearts, raised: p.raised | (1 << room), helper: take || !p.helper ? c.rooms[room].kind : p.helper };
}

export function replay(c: Crypt, fights: readonly Fight[]): Party | null {
  let p: Party | null = startOf(c);
  for (const f of fights) {
    p = fight(c, p, f);
    if (!p) return null;
  }
  return p;
}

export function validFights(c: Crypt, v: unknown): v is Fight[] {
  return Array.isArray(v) && v.length <= c.rooms.length && v.every((f) => Array.isArray(f) && f.length === 2 && Number.isInteger(f[0]) && (f[1] === 0 || f[1] === 1)) && replay(c, v as Fight[]) !== null;
}

/** Any way to raise everybody from here, or null. */
export function solve(c: Crypt, from: Party = startOf(c)): Fight[] | null {
  const dead = new Set<string>();
  const go = (p: Party): Fight[] | null => {
    if (allRaised(c, p)) return [];
    const key = `${p.raised}|${p.helper}|${p.hearts}`;
    if (dead.has(key)) return null;
    for (const room of open(c, p))
      for (const take of [1, 0] as const) {
        const q = fight(c, p, [room, take]);
        const rest = q && go(q);
        if (rest) return [[room, take], ...rest];
      }
    dead.add(key);
    return null;
  };
  return go(from);
}

/** The most hearts that any way of raising everybody leaves over (-1 if there is none). */
export function mostHearts(c: Crypt, from: Party = startOf(c)): number {
  const known = new Map<string, number>();
  const go = (p: Party): number => {
    if (allRaised(c, p)) return p.hearts;
    const key = `${p.raised}|${p.helper}|${p.hearts}`;
    const k = known.get(key);
    if (k !== undefined) return k;
    let best = -1;
    for (const room of open(c, p))
      for (const take of [1, 0] as const) {
        const q = fight(c, p, [room, take]);
        if (q) best = Math.max(best, go(q));
      }
    known.set(key, best);
    return best;
  };
  return go(from);
}

// ---------------------------------------------------------------- the three crypts

export const CRYPTS: Crypt[] = [
{ id: 'vorraum', hearts: 4, first: 0, rooms: [
  { x: 1, y: 1, kind: 'spinne', hurt: 3 }, { x: 1, y: 0, kind: 'fledermaus', hurt: 3 }, { x: 0, y: 1, kind: 'gespenst', hurt: 2 }, { x: 2, y: 1, kind: 'schleim', hurt: 3 }], doors: [[0, 1], [0, 2], [0, 3]] },
{ id: 'gewoelbe', hearts: 4, first: 0, rooms: [
  { x: 1, y: 2, kind: 'gespenst', hurt: 1 }, { x: 2, y: 2, kind: 'spinne', hurt: 2 }, { x: 0, y: 2, kind: 'fledermaus', hurt: 2 }, { x: 1, y: 1, kind: 'ruestung', hurt: 2 },
  { x: 2, y: 1, kind: 'schleim', hurt: 2 }, { x: 3, y: 2, kind: 'spinne', hurt: 3 }, { x: 2, y: 0, kind: 'schleim', hurt: 3 }], doors: [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [3, 4], [4, 6]] },
{ id: 'tief', hearts: 8, first: 0, rooms: [
  { x: 1, y: 2, kind: 'spinne', hurt: 3 }, { x: 0, y: 2, kind: 'schleim', hurt: 2 }, { x: 2, y: 2, kind: 'fledermaus', hurt: 3 }, { x: 2, y: 1, kind: 'spinne', hurt: 2 }, { x: 1, y: 1, kind: 'ruestung', hurt: 3 },
  { x: 0, y: 1, kind: 'gespenst', hurt: 2 }, { x: 0, y: 0, kind: 'fledermaus', hurt: 1 }, { x: 1, y: 0, kind: 'spinne', hurt: 1 }, { x: 2, y: 0, kind: 'spinne', hurt: 3 }, { x: 3, y: 0, kind: 'ruestung', hurt: 3 }],
  doors: [[0, 1], [0, 2], [0, 4], [2, 3], [3, 8], [4, 5], [4, 7], [5, 6], [7, 8], [8, 9]] },
];
