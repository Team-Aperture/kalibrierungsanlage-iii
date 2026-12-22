/**
 * RÄTSEL 4 „Zwei Schlösser, eine Kiste“: Früh and Nacht never meet, and between their shifts
 * T-01 clears away everything private that is not locked. Each has a padlock only they can
 * open, but anybody can snap an open one shut. How do presents get across?
 */

export type Who = 'F' | 'N';
/** Where a padlock is: with its owner, open on the table, or shut on the box. */
export type Lock = 'hand' | 'tisch' | 'zu';
export type Ding = 'schoko' | 'muetze';
export type Ort = Who | 'kiste';

export interface Lage {
  /** Shifts that are over. */
  shift: number;
  lock: Record<Who, Lock>;
  ding: Record<Ding, Ort>;
}

export type Act = 'schliess' | 'oeffne' | 'leg' | 'nimm' | 'fremd' | 'schoko' | 'muetze' | 'ende';
export const ACTS: Act[] = ['schliess', 'oeffne', 'leg', 'nimm', 'fremd', 'schoko', 'muetze', 'ende'];

export interface Vorgang {
  id: string;
  things: Ding[];
  /** At most this many shifts; Früh always begins. */
  shifts: number;
}

export const VORGAENGE: Vorgang[] = [
  { id: '40-A', things: ['schoko'], shifts: 4 },
  { id: '40-B', things: ['schoko', 'muetze'], shifts: 4 },
];

export const DING_VON: Record<Ding, Who> = { schoko: 'F', muetze: 'N' };
export const other = (w: Who): Who => (w === 'F' ? 'N' : 'F');
export const onDuty = (l: Lage): Who => (l.shift % 2 ? 'N' : 'F');

export const anfang = (): Lage => ({ shift: 0, lock: { F: 'hand', N: 'hand' }, ding: { schoko: 'F', muetze: 'N' } });

export const locked = (l: Lage): boolean => l.lock.F === 'zu' || l.lock.N === 'zu';
export const inBox = (l: Lage): Ding[] => (['schoko', 'muetze'] as const).filter((d) => l.ding[d] === 'kiste');
export const arrived = (v: Vorgang, l: Lage): boolean => v.things.every((d) => l.ding[d] === other(DING_VON[d]));

/** Why something cannot be done right now (null = it can). */
export type Nein = 'zu' | 'ungesichert' | 'vorbei' | 'geht nicht';

export function refuse(v: Vorgang, l: Lage, act: Act): Nein | null {
  if (l.shift >= v.shifts) return 'vorbei';
  const me = onDuty(l);
  const mine = l.lock[me];
  switch (act) {
    case 'schliess':
      return mine === 'zu' ? 'geht nicht' : null;
    case 'oeffne':
      return mine === 'zu' ? null : 'geht nicht';
    case 'leg':
      return mine === 'hand' ? null : 'geht nicht';
    case 'nimm':
      return mine === 'tisch' ? null : 'geht nicht';
    case 'fremd':
      return l.lock[other(me)] === 'tisch' ? null : 'geht nicht';
    case 'schoko':
    case 'muetze':
      if (!v.things.includes(act) || l.ding[act] === other(me)) return 'geht nicht';
      return locked(l) ? 'zu' : null;
    case 'ende':
      return inBox(l).length && !locked(l) ? 'ungesichert' : null;
  }
}

/** One thing somebody does during their shift, or going home. */
export function step(v: Vorgang, l: Lage, act: Act): Lage | null {
  if (refuse(v, l, act)) return null;
  const me = onDuty(l);
  const n: Lage = { shift: l.shift, lock: { ...l.lock }, ding: { ...l.ding } };
  if (act === 'schliess') n.lock[me] = 'zu';
  else if (act === 'oeffne' || act === 'nimm') n.lock[me] = 'hand';
  else if (act === 'leg') n.lock[me] = 'tisch';
  else if (act === 'fremd') n.lock[other(me)] = 'zu';
  else if (act === 'ende') n.shift++;
  else n.ding[act] = n.ding[act] === 'kiste' ? me : 'kiste';
  return n;
}

export function replay(v: Vorgang, acts: readonly Act[]): Lage | null {
  let l: Lage | null = anfang();
  for (const a of acts) {
    if (arrived(v, l)) return null;
    l = step(v, l, a);
    if (!l) return null;
  }
  return l;
}

export const isSolved = (v: Vorgang, acts: readonly Act[]): boolean => {
  const l = replay(v, acts);
  return !!l && arrived(v, l);
};

export const validActs = (v: Vorgang, raw: unknown): raw is Act[] => Array.isArray(raw) && raw.length < 200 && raw.every((a) => ACTS.includes(a as Act)) && !!replay(v, raw as Act[]);

/** The actions of the current shift only. */
export function today(acts: readonly Act[]): Act[] {
  const i = acts.lastIndexOf('ende');
  return acts.slice(i + 1);
}

const key = (l: Lage) => [l.shift, l.lock.F, l.lock.N, l.ding.schoko, l.ding.muetze].join();

/** Fewest actions from here to the goal, or null if the remaining shifts are not enough. */
export function plan(v: Vorgang, from: Lage): Act[] | null {
  const seen = new Set([key(from)]);
  let layer: Array<{ l: Lage; h: Act[] }> = [{ l: from, h: [] }];
  while (layer.length) {
    const next: typeof layer = [];
    for (const { l, h } of layer) {
      if (arrived(v, l)) return h;
      for (const a of ACTS) {
        const n = step(v, l, a);
        if (!n || seen.has(key(n))) continue;
        seen.add(key(n));
        next.push({ l: n, h: [...h, a] });
      }
    }
    layer = next;
  }
  return null;
}
