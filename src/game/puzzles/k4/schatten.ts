/**
 * KAPITEL 4 · RÄTSEL 6 „Schattenriss“ (pure logic). A lamp, a sheet, and everyday things held
 * in between. Close to the sheet a thing casts a shadow of its own size; one step towards the
 * lamp makes it twice as big, two steps three times. All shadows together are the picture.
 */

export interface Form {
  id: string;
  name: string;
  /** Rows, top to bottom; '#' casts a shadow. */
  zeilen: readonly string[];
}

/** Where a thing is held: how many steps from the sheet, and its shadow's left upper corner. */
export interface Griff {
  form: string;
  /** 1 = at the sheet, 2, 3 … towards the lamp. */
  k: number;
  x: number;
  y: number;
}

export interface Szene {
  id: string;
  name: string;
  w: number;
  h: number;
  formen: readonly Form[];
  /** How many steps there are between sheet and lamp. */
  stufen: number;
  /** The solution as it is staged; the picture is computed from it. */
  loesung: readonly Griff[];
}

export const form = (s: Szene, id: string): Form => s.formen.find((f) => f.id === id)!;
export const breit = (f: Form): number => f.zeilen[0].length;
export const hoch = (f: Form): number => f.zeilen.length;

/** The shadow as a grid of w × h cells, seen from behind (where the hands are). */
export function schatten(s: Szene, griffe: readonly Griff[]): Uint8Array {
  const out = new Uint8Array(s.w * s.h);
  for (const g of griffe) {
    const f = form(s, g.form);
    f.zeilen.forEach((z, j) =>
      [...z].forEach((c, i) => {
        if (c !== '#') return;
        for (let b = 0; b < g.k; b++)
          for (let a = 0; a < g.k; a++) {
            const x = g.x + i * g.k + a;
            const y = g.y + j * g.k + b;
            if (x >= 0 && y >= 0 && x < s.w && y < s.h) out[y * s.w + x] = 1;
          }
      }),
    );
  }
  return out;
}

/** Everybody in the hall sees the picture the other way round. */
export function vonVorn(s: Szene, b: Uint8Array): Uint8Array {
  const out = new Uint8Array(b.length);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) out[y * s.w + x] = b[y * s.w + s.w - 1 - x];
  return out;
}

export const ziel = (s: Szene): Uint8Array => schatten(s, s.loesung);

export interface Stand {
  /** Cells of the picture that are still light. */
  fehlt: number;
  /** Cells that are dark and should not be. */
  zuviel: number;
}

export function stand(s: Szene, griffe: readonly Griff[]): Stand {
  const z = ziel(s);
  const b = schatten(s, griffe);
  let fehlt = 0;
  let zuviel = 0;
  for (let i = 0; i < z.length; i++) {
    if (z[i] && !b[i]) fehlt++;
    if (!z[i] && b[i]) zuviel++;
  }
  return { fehlt, zuviel };
}

export const fertigBild = (s: Szene, griffe: readonly Griff[]): boolean => {
  const t = stand(s, griffe);
  return t.fehlt === 0 && t.zuviel === 0;
};

/** The shadow has to stay on the sheet completely. */
export const aufDemTuch = (s: Szene, g: Griff): boolean => {
  const f = form(s, g.form);
  return !!f && Number.isInteger(g.k) && g.k >= 1 && g.k <= s.stufen && Number.isInteger(g.x) && Number.isInteger(g.y) && g.x >= 0 && g.y >= 0 && g.x + breit(f) * g.k <= s.w && g.y + hoch(f) * g.k <= s.h;
};

export const gueltigeGriffe = (s: Szene, v: unknown): v is Griff[] =>
  Array.isArray(v) && v.every((g) => typeof g === 'object' && g !== null && s.formen.some((f) => f.id === (g as Griff).form) && aufDemTuch(s, g as Griff)) && new Set(v.map((g) => (g as Griff).form)).size === v.length;

/** Moves a shadow back onto the sheet after it was made bigger. */
export function klemme(s: Szene, g: Griff): Griff {
  const f = form(s, g.form);
  return { ...g, x: Math.max(0, Math.min(s.w - breit(f) * g.k, g.x)), y: Math.max(0, Math.min(s.h - hoch(f) * g.k, g.y)) };
}

// ---------------------------------------------------------------- the things and the three pictures

/**
 * What lies in the box behind Kammer 04. The picture to be thrown is the one thing the last
 * sector of that chamber really showed: the black receiver in its frame, the core. So it is
 * made of what the chambers before it left behind: the housing of the old terminal, the big
 * button and the warning sign from 01, the screw that was missing in 02, the cube from 03.
 * And a banana, because the page only ever said that the core reacts, never how.
 */
const F: Record<string, Form> = {
  trichter: { id: 'trichter', name: 'Trichter', zeilen: ['..#', '.##', '###', '.##', '..#'] },
  stab: { id: 'stab', name: 'Lineal', zeilen: ['#####'] },
  knopf: { id: 'knopf', name: 'Knopf', zeilen: ['##', '##'] },
  gehaeuse: { id: 'gehaeuse', name: 'Terminal-Gehäuse', zeilen: ['######', '#....#', '#....#', '#....#', '#....#', '######'] },
  wuerfel: { id: 'wuerfel', name: 'Kalibrierungswürfel', zeilen: ['##', '##'] },
  paneel: { id: 'paneel', name: 'Wandpaneel', zeilen: ['###'] },
  schraube: { id: 'schraube', name: 'Schraube', zeilen: ['####', '.##.', '.##.', '.##.'] },
  grossknopf: { id: 'grossknopf', name: 'Großer Knopf', zeilen: ['.##.', '####', '####', '.##.'] },
  banane: { id: 'banane', name: 'Banane', zeilen: ['##.', '.##', '..#', '..#', '..#', '..#', '.##', '##.'] },
  warnschild: { id: 'warnschild', name: 'Warnschild', zeilen: ['..#..', '.###.', '#####'] },
  ablauf: { id: 'ablauf', name: 'Bodenablauf', zeilen: ['.##.', '#..#', '#..#', '.##.'] },
};

export const SZENEN: Szene[] = [
  {
    id: 'strahl',
    name: 'DER STRAHL',
    w: 18,
    h: 12,
    stufen: 3,
    formen: [F.stab, F.trichter, F.knopf],
    loesung: [
      { form: 'trichter', k: 2, x: 1, y: 1 },
      { form: 'stab', k: 2, x: 7, y: 5 },
    ],
  },
  {
    id: 'kern',
    name: 'DER SCHWARZE KERN',
    w: 26,
    h: 18,
    stufen: 3,
    formen: [F.banane, F.gehaeuse, F.grossknopf, F.wuerfel, F.warnschild, F.paneel],
    loesung: [
      { form: 'gehaeuse', k: 2, x: 7, y: 2 },
      { form: 'wuerfel', k: 2, x: 11, y: 6 },
      { form: 'paneel', k: 2, x: 7, y: 15 },
    ],
  },
  {
    id: 'reagiert',
    name: 'DER KERN REAGIERT',
    w: 26,
    h: 20,
    stufen: 3,
    formen: [F.paneel, F.schraube, F.wuerfel, F.ablauf, F.banane, F.gehaeuse, F.stab, F.grossknopf, F.warnschild],
    loesung: [
      { form: 'gehaeuse', k: 2, x: 7, y: 4 },
      { form: 'wuerfel', k: 3, x: 10, y: 7 },
      { form: 'banane', k: 2, x: 20, y: 2 },
      { form: 'schraube', k: 1, x: 1, y: 5 },
      { form: 'grossknopf', k: 1, x: 1, y: 10 },
    ],
  },
];
