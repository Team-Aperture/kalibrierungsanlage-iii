/**
 * KAPITEL 4 · RÄTSEL 3 „Der Zollstock“ (pure logic). A folding ruler with links of different
 * lengths. Every joint is either open (the next link runs on) or folded (it runs back). The
 * whole thing has to disappear in its case.
 */

export interface Stock {
  id: string;
  glieder: readonly number[];
  /** Inner width of the case. */
  etui: number;
  /** How it lies there at the beginning. */
  start: readonly boolean[];
}

/** One entry per joint: true = folded back. */
export type Falten = boolean[];

/** Where every link begins and ends, measured from the first joint. */
export function lage(s: Stock, f: readonly boolean[]): Array<{ a: number; b: number }> {
  let x = 0;
  let dir = 1;
  return s.glieder.map((g, i) => {
    if (i > 0 && f[i - 1]) dir = -dir;
    const a = x;
    x += dir * g;
    return { a, b: x };
  });
}

export function breite(s: Stock, f: readonly boolean[]): { von: number; bis: number; w: number } {
  let von = 0;
  let bis = 0;
  for (const l of lage(s, f)) {
    von = Math.min(von, l.b);
    bis = Math.max(bis, l.b);
  }
  return { von, bis, w: bis - von };
}

export const passt = (s: Stock, f: readonly boolean[]): boolean => breite(s, f).w <= s.etui;
export const offen = (s: Stock): Falten => s.glieder.slice(1).map(() => false);
export const gueltigeFalten = (s: Stock, v: unknown): v is Falten => Array.isArray(v) && v.length === s.glieder.length - 1 && v.every((x) => typeof x === 'boolean');

/** Every way to fold it that fits. */
export function falten(s: Stock): Falten[] {
  const n = s.glieder.length - 1;
  const out: Falten[] = [];
  for (let m = 0; m < 1 << n; m++) {
    const f = Array.from({ length: n }, (_, i) => (m & (1 << i)) !== 0);
    if (passt(s, f)) out.push(f);
  }
  return out;
}

/** The way HATZZ has left it. */
export const anfang = (s: Stock): Falten => [...s.start];

export const STOECKE: Stock[] = [
  { id: 'probe', glieder: [5, 4, 6, 3, 8], etui: 9, start: [false, true, true, true] },
  { id: 'taschen', glieder: [5, 3, 6, 4, 9, 3, 5, 4], etui: 10, start: [true, false, true, true, true, false, true] },
  { id: 'pruefer', glieder: [10, 3, 13, 8, 5, 6, 8, 4, 10, 7], etui: 14, start: [true, true, false, true, true, true, false, true, true] },
];
