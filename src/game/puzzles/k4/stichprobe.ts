/**
 * KAPITEL 4 · RÄTSEL 2 „Stichprobe“ (pure logic). Signs hang from the ceiling, some with their
 * front towards you, some with their back. A rule says what belongs together. Turn exactly
 * those signs that could break the rule: turning anything else is a disturbance.
 */

/** The front of a sign: gone wrong (red), maybe later (yellow), in use (green). */
export type Farbe = 'rot' | 'gelb' | 'gruen';
/** The back: what went wrong, for whom it is, or nothing at all. */
export type Hinten = 'grund' | 'name' | 'leer';
export const FARBEN: readonly Farbe[] = ['rot', 'gelb', 'gruen'];
export const RUECKEN: readonly Hinten[] = ['grund', 'name', 'leer'];

export interface Schild {
  farbe: Farbe;
  vorn: string;
  hinten: Hinten;
  text: string;
  /** The side that faces the player. */
  sicht: 'vorn' | 'hinten';
}

/** „jedes rote hat hinten einen Grund“ or „nur gelbe haben hinten einen Namen“. */
export type Regel = { art: 'jedes'; farbe: Farbe; hinten: Hinten } | { art: 'nur'; farbe: Farbe; hinten: Hinten };

export interface Pruefung {
  id: string;
  regeln: readonly Regel[];
  schilder: readonly Schild[];
}

export const erlaubt = (r: Regel, farbe: Farbe, hinten: Hinten): boolean => (r.art === 'jedes' ? farbe !== r.farbe || hinten === r.hinten : hinten !== r.hinten || farbe === r.farbe);

/** Could the side that cannot be seen break one of the rules? */
export function verdaechtig(p: Pruefung, i: number): boolean {
  const s = p.schilder[i];
  return s.sicht === 'vorn' ? RUECKEN.some((h) => p.regeln.some((r) => !erlaubt(r, s.farbe, h))) : FARBEN.some((f) => p.regeln.some((r) => !erlaubt(r, f, s.hinten)));
}

export const noetig = (p: Pruefung): number[] => p.schilder.flatMap((_, i) => (verdaechtig(p, i) ? [i] : []));

export interface Befund {
  /** Signs that are still hanging although they could break a rule. */
  fehlt: number;
  /** Signs that were turned for nothing. */
  zuviel: number;
}

export function befund(p: Pruefung, wahl: readonly number[]): Befund {
  const muss = noetig(p);
  return { fehlt: muss.filter((i) => !wahl.includes(i)).length, zuviel: wahl.filter((i) => !muss.includes(i)).length };
}

export const richtig = (p: Pruefung, wahl: readonly number[]): boolean => {
  const b = befund(p, wahl);
  return b.fehlt === 0 && b.zuviel === 0;
};

export const gueltigeWahl = (p: Pruefung, v: unknown): v is number[] => Array.isArray(v) && v.every((i) => Number.isInteger(i) && i >= 0 && i < p.schilder.length) && new Set(v).size === v.length;

// ---------------------------------------------------------------- the three checks

const vorn = (farbe: Farbe, text: string, hinten: Hinten, rueck = ''): Schild => ({ farbe, vorn: text, hinten, text: rueck, sicht: 'vorn' });
const hinten = (art: Hinten, rueck: string, farbe: Farbe, text: string): Schild => ({ farbe, vorn: text, hinten: art, text: rueck, sicht: 'hinten' });

export const PRUEFUNGEN: Pruefung[] = [
  {
    id: 'rot',
    regeln: [{ art: 'jedes', farbe: 'rot', hinten: 'grund' }],
    schilder: [
      vorn('gruen', 'BITTE KLOPFEN', 'leer'),
      vorn('rot', 'BITTE NICHT', 'grund', 'WAS DENN?'),
      hinten('leer', '', 'gruen', 'HIER ENTLANG'),
      hinten('grund', 'KEIN PLATZ MEHR', 'rot', 'AUSGA'),
    ],
  },
  {
    id: 'gelb',
    regeln: [{ art: 'nur', farbe: 'gelb', hinten: 'name' }],
    schilder: [
      vorn('gelb', 'NICHT DRÄNGELN', 'name', 'FÜR HATZZ'),
      // The hidden sides keep the rules of the other two checks as well: an empty back is a green sign's.
      hinten('leer', '', 'gruen', 'NEUES SCHILD'),
      vorn('rot', 'VORSICHT, SCHILD', 'grund', 'STOLPER- GEFAHR'),
      hinten('name', 'FÜR V-TGM', 'gelb', 'KEIN SPIEGEL'),
      hinten('grund', 'FALSCHE TÜR', 'rot', 'KÜCHE'),
      vorn('gruen', 'WINKEN ERLAUBT', 'leer'),
    ],
  },
  {
    id: 'beide',
    regeln: [
      { art: 'jedes', farbe: 'rot', hinten: 'grund' },
      { art: 'nur', farbe: 'gruen', hinten: 'leer' },
    ],
    schilder: [
      hinten('grund', 'WAR SCHON OFFEN', 'rot', 'ÖFFNEN!'),
      vorn('gelb', 'RADWEG ENDET', 'name', 'FÜR DEN HOF'),
      vorn('gruen', 'NOCH EINE STUFE', 'leer'),
      hinten('name', 'FÜR ALLE', 'gelb', 'GUTEN MORGEN'),
      vorn('rot', 'STILLES ÖRTLICH', 'grund', 'KEIN PLATZ MEHR'),
      hinten('leer', '', 'gruen', 'SCHÖN HIER'),
      hinten('grund', 'ZU EHRLICH', 'gelb', 'UMWEG, LOHNT SICH'),
      vorn('gruen', 'BANK, 3 PLÄTZE', 'leer'),
    ],
  },
];
