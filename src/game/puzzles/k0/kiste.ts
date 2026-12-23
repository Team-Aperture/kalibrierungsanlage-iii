/**
 * RÄTSEL 4 „Zug um Zug“: the player and the facility swap a badge for a key, and neither goes
 * first. They take turns at one box, and after every turn an inspection carries off whatever is
 * not locked away. Each has a padlock only they can open, but anybody can snap an open one shut.
 * How do both things get across?
 */

/** D is the player („Du“), A the facility („Anlage“) with its gripper. */
export type Who = 'D' | 'A';
/** Where a padlock is: with its owner, open on the table, or shut on the box. */
export type Lock = 'hand' | 'tisch' | 'zu';
export type Ding = 'ausweis' | 'schluessel';
export type Ort = Who | 'kiste';

export interface Lage {
  /** Turns that are over. */
  turn: number;
  lock: Record<Who, Lock>;
  ding: Record<Ding, Ort>;
}

export type Act = 'schliess' | 'oeffne' | 'leg' | 'nimm' | 'fremd' | 'ausweis' | 'schluessel' | 'ende';
export const ACTS: Act[] = ['schliess', 'oeffne', 'leg', 'nimm', 'fremd', 'ausweis', 'schluessel', 'ende'];

export interface Vorgang {
  id: string;
  things: Ding[];
  /** At most this many turns; the player always begins. */
  turns: number;
}

export const VORGAENGE: Vorgang[] = [
  { id: 'PROBE', things: ['ausweis'], turns: 4 },
  { id: 'RÜCKGABE', things: ['ausweis', 'schluessel'], turns: 4 },
];

export const DING_VON: Record<Ding, Who> = { ausweis: 'D', schluessel: 'A' };
export const other = (w: Who): Who => (w === 'D' ? 'A' : 'D');
export const amZug = (l: Lage): Who => (l.turn % 2 ? 'A' : 'D');

export const anfang = (): Lage => ({ turn: 0, lock: { D: 'hand', A: 'hand' }, ding: { ausweis: 'D', schluessel: 'A' } });

export const locked = (l: Lage): boolean => l.lock.D === 'zu' || l.lock.A === 'zu';
export const inBox = (l: Lage): Ding[] => (['ausweis', 'schluessel'] as const).filter((d) => l.ding[d] === 'kiste');
export const arrived = (v: Vorgang, l: Lage): boolean => v.things.every((d) => l.ding[d] === other(DING_VON[d]));

/** Why something cannot be done right now (null = it can). */
export type Nein = 'zu' | 'ungesichert' | 'vorbei' | 'geht nicht';

export function refuse(v: Vorgang, l: Lage, act: Act): Nein | null {
  if (l.turn >= v.turns) return 'vorbei';
  const me = amZug(l);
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
    case 'ausweis':
    case 'schluessel':
      if (!v.things.includes(act) || l.ding[act] === other(me)) return 'geht nicht';
      return locked(l) ? 'zu' : null;
    case 'ende':
      return inBox(l).length && !locked(l) ? 'ungesichert' : null;
  }
}

/** One thing somebody does during their turn, or ending it. */
export function step(v: Vorgang, l: Lage, act: Act): Lage | null {
  if (refuse(v, l, act)) return null;
  const me = amZug(l);
  const n: Lage = { turn: l.turn, lock: { ...l.lock }, ding: { ...l.ding } };
  if (act === 'schliess') n.lock[me] = 'zu';
  else if (act === 'oeffne' || act === 'nimm') n.lock[me] = 'hand';
  else if (act === 'leg') n.lock[me] = 'tisch';
  else if (act === 'fremd') n.lock[other(me)] = 'zu';
  else if (act === 'ende') n.turn++;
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

const key = (l: Lage) => [l.turn, l.lock.D, l.lock.A, l.ding.ausweis, l.ding.schluessel].join();

/** Fewest actions from here to the goal, or null if the remaining turns are not enough. */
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
