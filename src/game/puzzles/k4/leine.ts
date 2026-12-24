/**
 * KAPITEL 4 · RÄTSEL 7 „Die Leine“ (pure logic). Seven prints, and on every one of them hangs a
 * tiny print of the one before. Two of the seven show the same picture. Hang them up so that
 * each one shows its neighbour on the left.
 */

export type Bild = 'kammer' | 'sektor' | 'haltestelle' | 'regie' | 'fundbuero' | 'halle';
export interface Abzug {
  id: string;
  bild: Bild;
}

/** What the tiny print in each picture shows. It closes: the oldest one shows the latest evening. */
export const DAVOR: Record<Bild, Bild> = { sektor: 'kammer', haltestelle: 'sektor', regie: 'haltestelle', fundbuero: 'regie', halle: 'fundbuero', kammer: 'halle' };
export const BILDER = Object.keys(DAVOR) as Bild[];

export interface Leine {
  id: string;
  abzuege: readonly Abzug[];
}

/** Which print hangs on which peg. */
export type Klammern = Array<string | null>;

export const bild = (l: Leine, id: string): Bild => l.abzuege.find((a) => a.id === id)!.bild;
/** For every peg from the second on: does it show the one to its left? */
export const passt = (l: Leine, k: Klammern, i: number): boolean | null => {
  const a = k[i - 1];
  const b = k[i];
  return a && b ? DAVOR[bild(l, b)] === bild(l, a) : null;
};
export const haengt = (l: Leine, k: Klammern): boolean => k.every((x) => x !== null) && k.every((_, i) => i === 0 || passt(l, k, i) === true);
/** The two ends of the line show the same picture: it can be tied to a ring. */
export const ring = (l: Leine, k: Klammern): boolean => haengt(l, k) && bild(l, k[0]!) === bild(l, k[k.length - 1]!);

export const gueltigeKlammern = (l: Leine, v: unknown): v is Klammern => {
  if (!Array.isArray(v) || v.length !== l.abzuege.length) return false;
  const da = v.filter((x) => x !== null);
  return da.every((x) => l.abzuege.some((a) => a.id === x)) && new Set(da).size === da.length;
};

/** Hangs a print on a peg. Whatever hung there changes places with it. */
export function haenge(k: Klammern, id: string, platz: number): Klammern {
  const q = k.slice();
  const von = q.indexOf(id);
  const dort = q[platz];
  if (von >= 0) q[von] = dort;
  q[platz] = id;
  return q;
}

export const LEINEN: Leine[] = [
  { id: 'probe', abzuege: [{ id: 'b', bild: 'haltestelle' }, { id: 'c', bild: 'regie' }, { id: 'a', bild: 'sektor' }] },
  {
    id: 'alle',
    abzuege: [
      { id: 'd1', bild: 'fundbuero' },
      { id: 'k1', bild: 'kammer' },
      { id: 'z1', bild: 'haltestelle' },
      { id: 'h1', bild: 'halle' },
      { id: 's1', bild: 'sektor' },
      { id: 'k2', bild: 'kammer' },
      { id: 'r1', bild: 'regie' },
    ],
  },
];
export const leer = (l: Leine): Klammern => l.abzuege.map(() => null);
