/**
 * RÄTSEL 2 „Der Knick“: a complaint typed on a form. Two folds make a strip of the page
 * disappear, the same strip in every line, and what is left reads as something else.
 */

export interface Beschwerde {
  nr: number;
  /** Which device has handed it in, and on which paper: yellow for the player's first visit, blue for the second. */
  von: string;
  farbe: 'gelb' | 'blau';
  /** Typed lines, all of the same width. */
  rows: string[];
  /** What each line says once it is folded in the right place (single blanks). */
  reads: string[];
  /** Where the two folds are to begin with: the strip [a, b) is hidden. */
  start: [number, number];
}

const pad = (rows: string[]): string[] => {
  const w = Math.max(...rows.map((r) => r.length));
  return rows.map((r) => r.padEnd(w));
};

export const BESCHWERDEN: Beschwerde[] = [
  {
    nr: 1,
    von: 'TÜR, KAMMER 1',
    farbe: 'gelb',
    rows: pad(['DIE TESTPERSON IST UNFREUNDLICH', '                   UNPÜNKTLICH', '                   UNORDENTLICH', '               UND UNAUSSTEHLICH']),
    reads: ['DIE TESTPERSON IST FREUNDLICH', 'PÜNKTLICH', 'ORDENTLICH', 'UND AUSSTEHLICH'],
    start: [11, 16],
  },
  {
    nr: 64,
    von: 'LAMPE ÜBER DER LEITER',
    farbe: 'blau',
    rows: pad(['ICH FINDE  DAS  NICHT KLASSE', 'DAS WAR  DEINE  MELDEPFLICHT', 'FÜR SO ETWAS BRÜLL ICH DICH AN']),
    reads: ['ICH LASSE', 'DAS LICHT', 'FÜR DICH AN'],
    start: [9, 16],
  },
  {
    nr: 112,
    von: 'SPIND 3',
    farbe: 'blau',
    rows: pad(['DER VIERZEHNTE  SCHRAUBENSCHLÜSSEL', 'DER STÄNDIG DURCHS HAUS FLIEGT', 'IN  ZUKUNFT BLEIBT ER IN DER KISTE']),
    reads: ['DER SCHLÜSSEL', 'DER LIEGT', 'IN DER KISTE'],
    start: [11, 19],
  },
];

export const width = (n: Beschwerde): number => n.rows[0].length;

/** The lines as they read with the strip [a, b) folded away. */
export const folded = (n: Beschwerde, a: number, b: number): string[] => n.rows.map((r) => r.slice(0, a) + r.slice(b));

const tidy = (s: string): string => s.replace(/ +/g, ' ').trim();

/** Which lines already read the way they were meant to. */
export const linesOk = (n: Beschwerde, a: number, b: number): boolean[] => folded(n, a, b).map((r, i) => tidy(r) === n.reads[i]);

export const isSolved = (n: Beschwerde, a: number, b: number): boolean => a < b && linesOk(n, a, b).every(Boolean);

/** The one strip that works. */
export function solution(n: Beschwerde): [number, number] {
  for (let a = 0; a < width(n); a++) for (let b = a + 1; b <= width(n); b++) if (isSolved(n, a, b)) return [a, b];
  throw new Error(`Beschwerde ${n.nr} cannot be folded`);
}

/** The folds stay on the page and never cross; at least one column disappears. */
export function clampFold(n: Beschwerde, a: number, b: number, moved: 'a' | 'b'): [number, number] {
  const w = width(n);
  if (moved === 'a') return [Math.max(0, Math.min(b - 1, a)), b];
  return [a, Math.max(a + 1, Math.min(w, b))];
}

export const validFold = (n: Beschwerde, a: unknown, b: unknown): boolean => Number.isInteger(a) && Number.isInteger(b) && (a as number) >= 0 && (a as number) < (b as number) && (b as number) <= width(n);
