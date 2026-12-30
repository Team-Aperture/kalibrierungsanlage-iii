/**
 * KAPITEL 4 · RÄTSEL 6 „Probestrahl“ (pure logic). Kammer 04 of KA-I, seen from behind: a grid,
 * a beam that comes in at an edge and runs straight, little mirrors that send it round a corner,
 * walls that swallow it, and one black receiver. The beam obeys the rules of the old page, word
 * for word. Only the question is a new one. There the mirrors were turned until the beam arrived;
 * here they are in the wall already and nobody can see them, so one finds them: send a beam in,
 * watch where it comes out.
 */

export type Seite = 'L' | 'O' | 'R' | 'U';
export type Art = '/' | '\\';
export interface Zelle {
  r: number;
  c: number;
}
export interface Spiegel extends Zelle {
  art: Art;
}
/** Where a beam goes in: a row on the left or right, a column at the top or bottom. */
export interface Rand {
  seite: Seite;
  i: number;
}
export type Ergebnis = { art: 'raus'; rand: Rand } | { art: 'wand' } | { art: 'kern' };

export interface Raster {
  id: string;
  name: string;
  w: number;
  h: number;
  /** In the wall, and not to be seen from here. */
  spiegel: readonly Spiegel[];
  /** Walls: they swallow the beam, and everybody can see them. */
  waende: readonly Zelle[];
  /** The black receiver. */
  kern?: Zelle;
  /** Where the page lets the beam in, and its three exits: only painted on, the beam runs across them. */
  start?: Zelle;
  ausgaenge?: readonly Zelle[];
}

const an = (z: Zelle, r: number, c: number): boolean => z.r === r && z.c === c;
export const istWand = (g: Raster, r: number, c: number): boolean => g.waende.some((z) => an(z, r, c));
export const istKern = (g: Raster, r: number, c: number): boolean => !!g.kern && an(g.kern, r, c);
/** A cell in which a mirror could sit. */
export const frei = (g: Raster, r: number, c: number): boolean =>
  r >= 0 && c >= 0 && r < g.h && c < g.w && !istWand(g, r, c) && !istKern(g, r, c) && !(g.start && an(g.start, r, c)) && !(g.ausgaenge ?? []).some((z) => an(z, r, c));

/** Every place a beam can be sent in from: left side from the top, top from the left, right side, bottom. */
export function raender(g: Raster): Rand[] {
  const out: Rand[] = [];
  for (let i = 0; i < g.h; i++) out.push({ seite: 'L', i });
  for (let i = 0; i < g.w; i++) out.push({ seite: 'O', i });
  for (let i = 0; i < g.h; i++) out.push({ seite: 'R', i });
  for (let i = 0; i < g.w; i++) out.push({ seite: 'U', i });
  return out;
}
export const randNr = (g: Raster, v: Rand): number => raender(g).findIndex((q) => q.seite === v.seite && q.i === v.i);

type Richtung = 'rechts' | 'links' | 'hoch' | 'runter';
const SCHRITT: Record<Richtung, readonly [number, number]> = { rechts: [0, 1], links: [0, -1], hoch: [-1, 0], runter: [1, 0] };
/** As on the old page: „/“ sends a beam that runs to the right upwards, „\“ sends it down. */
const SCHRAEG: Record<Richtung, Richtung> = { rechts: 'hoch', links: 'runter', hoch: 'rechts', runter: 'links' };
const GEGEN: Record<Richtung, Richtung> = { rechts: 'runter', links: 'hoch', hoch: 'links', runter: 'rechts' };

/** A plan is one character for every cell, row by row: „.“, „/“ or „\“. */
export const leer = (g: Raster): string => '.'.repeat(g.w * g.h);
export const wahr = (g: Raster): string => {
  const p = [...leer(g)];
  for (const m of g.spiegel) p[m.r * g.w + m.c] = m.art;
  return p.join('');
};
export const anzahl = (plan: string): number => [...plan].filter((x) => x !== '.').length;
export const gueltigerPlan = (g: Raster, v: unknown): v is string =>
  typeof v === 'string' && v.length === g.w * g.h && [...v].every((x, i) => x === '.' || ((x === '/' || x === '\\') && frei(g, Math.floor(i / g.w), i % g.w)));
export const gueltigeProben = (g: Raster, v: unknown): v is number[] =>
  Array.isArray(v) && v.every((n) => Number.isInteger(n) && n >= 0 && n < (g.w + g.h) * 2) && new Set(v).size === v.length;

/** The next mark of a cell when it is tapped: nothing, „/“, „\“, nothing. */
export function weiter(g: Raster, plan: string, r: number, c: number): string {
  if (!frei(g, r, c)) return plan;
  const i = r * g.w + c;
  const neu = plan[i] === '.' ? '/' : plan[i] === '/' ? '\\' : '.';
  return plan.slice(0, i) + neu + plan.slice(i + 1);
}

export interface Lauf {
  ergebnis: Ergebnis;
  /** Every cell the beam runs through, in order. */
  weg: Zelle[];
}

/** Sends a beam through the grid as the plan says the mirrors stand. */
export function strahl(g: Raster, plan: string, von: Rand): Lauf {
  let r = von.seite === 'O' ? -1 : von.seite === 'U' ? g.h : von.i;
  let c = von.seite === 'L' ? -1 : von.seite === 'R' ? g.w : von.i;
  let d: Richtung = von.seite === 'L' ? 'rechts' : von.seite === 'R' ? 'links' : von.seite === 'O' ? 'runter' : 'hoch';
  const weg: Zelle[] = [];
  // No way through a grid of mirrors is longer than this; the old page counted to eighty as well.
  for (let n = 0; n < g.w * g.h * 4 + 4; n++) {
    r += SCHRITT[d][0];
    c += SCHRITT[d][1];
    if (r < 0) return { ergebnis: { art: 'raus', rand: { seite: 'O', i: c } }, weg };
    if (r >= g.h) return { ergebnis: { art: 'raus', rand: { seite: 'U', i: c } }, weg };
    if (c >= g.w) return { ergebnis: { art: 'raus', rand: { seite: 'R', i: r } }, weg };
    if (c < 0) return { ergebnis: { art: 'raus', rand: { seite: 'L', i: r } }, weg };
    if (istKern(g, r, c)) {
      weg.push({ r, c });
      return { ergebnis: { art: 'kern' }, weg };
    }
    if (istWand(g, r, c)) return { ergebnis: { art: 'wand' }, weg };
    weg.push({ r, c });
    const m = plan[r * g.w + c];
    if (m === '/') d = SCHRAEG[d];
    else if (m === '\\') d = GEGEN[d];
  }
  return { ergebnis: { art: 'wand' }, weg };
}

export const gleich = (a: Ergebnis, b: Ergebnis): boolean => a.art === b.art && (a.art !== 'raus' || (b.art === 'raus' && a.rand.seite === b.rand.seite && a.rand.i === b.rand.i));
/** What really happens when a beam is sent in there. */
export const probe = (g: Raster, von: Rand): Ergebnis => strahl(g, wahr(g), von).ergebnis;
/** Does the plan say the same as the wall did? */
export const erklaert = (g: Raster, plan: string, von: Rand): boolean => gleich(strahl(g, plan, von).ergebnis, probe(g, von));
export const geloest = (g: Raster, plan: string): boolean => plan === wahr(g);
/** A place from which a beam would show that the plan is wrong; none if it explains every beam there is. */
export const gegenprobe = (g: Raster, plan: string): Rand | null => raender(g).find((v) => !erklaert(g, plan, v)) ?? null;

// ---------------------------------------------------------------- the three walls

/**
 * The last one is Kammer 04 as the old photo shows it from the front: start on the left in the
 * middle, three exits on the right, the receiver. Its four mirrors sit where the photo has them.
 * How they are turned today is a different matter, and that is what has to be found out.
 * (None of this is a sector of the old game: those, and their answers, stay where they are.)
 */
export const RASTER: Raster[] = [
  {
    id: 'einer',
    name: 'ÜBUNG: EIN SPIEGEL',
    w: 4,
    h: 3,
    spiegel: [{ r: 1, c: 2, art: '/' }],
    waende: [],
  },
  {
    id: 'zwei',
    name: 'ZWEI SPIEGEL, EINE WAND',
    w: 5,
    h: 4,
    spiegel: [
      { r: 0, c: 1, art: '\\' },
      { r: 2, c: 3, art: '/' },
    ],
    waende: [{ r: 2, c: 1 }],
  },
  {
    id: 'kammer',
    name: 'KAMMER 04',
    w: 6,
    h: 5,
    spiegel: [
      { r: 2, c: 1, art: '/' },
      { r: 0, c: 1, art: '\\' },
      { r: 0, c: 4, art: '\\' },
      { r: 3, c: 4, art: '\\' },
    ],
    waende: [
      { r: 1, c: 2 },
      { r: 4, c: 3 },
    ],
    kern: { r: 3, c: 0 },
    start: { r: 2, c: 0 },
    ausgaenge: [
      { r: 0, c: 5 },
      { r: 2, c: 5 },
      { r: 4, c: 5 },
    ],
  },
];

/** How the four mirrors of Kammer 04 have to stand tonight, so that the beam reaches the receiver as on the photo. */
export const SOLL: readonly Spiegel[] = [
  { r: 2, c: 1, art: '/' },
  { r: 0, c: 1, art: '/' },
  { r: 0, c: 4, art: '\\' },
  { r: 3, c: 4, art: '/' },
];
