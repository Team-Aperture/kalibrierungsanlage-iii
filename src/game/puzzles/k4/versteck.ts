/**
 * KAPITEL 4 · RÄTSEL 1 „Links ist rechts“ (pure logic). Everybody hides behind a row of painted
 * flats and whispers one thing. Whoever has their nose against the flat looks towards the
 * player, so their left is the player's right. Whoever leans against it with their back looks
 * the same way as the player.
 */

export type Wer = 'r3mi' | 'vtgm' | 'gun' | 'zottl' | 'h1' | 'hatzz' | 'crow';
export type Seite = 'links' | 'rechts';
/** Which part of them touches the flat. */
export type Lehnt = 'nase' | 'ruecken';

export type Hinweis =
  /** Directly beside me, on my left / right. */
  | { von: Wer; art: 'neben'; wen: Wer; seite: Seite }
  /** Somewhere on my left / right. */
  | { von: Wer; art: 'seite'; wen: Wer; seite: Seite }
  /** Nobody is left on that side. */
  | { von: Wer; art: 'rand'; seite: Seite }
  /** Exactly so many on that side. */
  | { von: Wer; art: 'anzahl'; seite: Seite; n: number }
  /** Exactly so many between the two of us. */
  | { von: Wer; art: 'abstand'; wen: Wer; n: number }
  /** One of them on each side of me. */
  | { von: Wer; art: 'zwischen'; wen: readonly [Wer, Wer] };

export interface Reihe {
  id: string;
  wer: readonly Wer[];
  lehnt: Partial<Record<Wer, Lehnt>>;
  hinweise: readonly Hinweis[];
}

/** Who is behind which flat, from the player's left to the player's right. */
export type Plaetze = Array<Wer | null>;

/** +1 when this side of the speaker is the player's right, −1 when it is the player's left. */
export const richtung = (r: Reihe, von: Wer, seite: Seite): 1 | -1 => ((seite === 'rechts') === (r.lehnt[von] === 'ruecken') ? 1 : -1);

/** True / false once everybody it talks about has a place, null before. */
export function stimmt(r: Reihe, p: Plaetze, h: Hinweis): boolean | null {
  const at = (w: Wer) => p.indexOf(w);
  const ich = at(h.von);
  if (ich < 0) return null;
  if (h.art === 'rand') return richtung(r, h.von, h.seite) > 0 ? ich === p.length - 1 : ich === 0;
  if (h.art === 'anzahl') return (richtung(r, h.von, h.seite) > 0 ? p.length - 1 - ich : ich) === h.n;
  if (h.art === 'zwischen') {
    const [a, b] = [at(h.wen[0]), at(h.wen[1])];
    return a < 0 || b < 0 ? null : Math.abs(a - ich) === 1 && Math.abs(b - ich) === 1;
  }
  const du = at(h.wen);
  if (du < 0) return null;
  if (h.art === 'abstand') return Math.abs(du - ich) === h.n + 1;
  const d = (du - ich) * richtung(r, h.von, h.seite);
  return h.art === 'neben' ? d === 1 : d > 0;
}

export const geloest = (r: Reihe, p: Plaetze): boolean => p.every((w) => w !== null) && r.hinweise.every((h) => stimmt(r, p, h) === true);

/** A half-filled row, with nobody in two places. */
export function gueltig(r: Reihe, v: unknown): v is Plaetze {
  if (!Array.isArray(v) || v.length !== r.wer.length) return false;
  const da = v.filter((w) => w !== null);
  return da.every((w) => r.wer.includes(w as Wer)) && new Set(da).size === da.length;
}

/** Puts somebody behind a flat. Whoever was there swaps places with them. */
export function stelle(p: Plaetze, wer: Wer, platz: number): Plaetze {
  const q = p.slice();
  const von = q.indexOf(wer);
  const dort = q[platz];
  if (von >= 0) q[von] = dort;
  q[platz] = wer;
  return q;
}

/** Every row that fits, in the player's order (at most `max`). */
export function loesungen(r: Reihe, max = Infinity): Wer[][] {
  const out: Wer[][] = [];
  const p: Plaetze = r.wer.map(() => null);
  const go = (i: number): void => {
    if (out.length >= max) return;
    if (r.hinweise.some((h) => stimmt(r, p, h) === false)) return;
    if (i === p.length) {
      out.push(p.slice() as Wer[]);
      return;
    }
    for (const w of r.wer) {
      if (p.includes(w)) continue;
      p[i] = w;
      go(i + 1);
      p[i] = null;
    }
  };
  go(0);
  return out;
}

export const leer = (r: Reihe): Plaetze => r.wer.map(() => null);

// ---------------------------------------------------------------- the two rows

export const REIHEN: Reihe[] = [
  {
    id: 'probe',
    wer: ['r3mi', 'gun', 'hatzz'],
    lehnt: { hatzz: 'nase', gun: 'ruecken', r3mi: 'nase' },
    hinweise: [
      { von: 'hatzz', art: 'neben', wen: 'r3mi', seite: 'links' },
      { von: 'gun', art: 'rand', seite: 'rechts' },
    ],
  },
  {
    id: 'alle',
    wer: ['r3mi', 'vtgm', 'gun', 'zottl', 'h1', 'hatzz', 'crow'],
    lehnt: { r3mi: 'nase', gun: 'nase', zottl: 'nase', hatzz: 'nase', vtgm: 'ruecken', h1: 'ruecken', crow: 'ruecken' },
    hinweise: [
      { von: 'hatzz', art: 'seite', wen: 'h1', seite: 'rechts' },
      { von: 'r3mi', art: 'neben', wen: 'hatzz', seite: 'links' },
      { von: 'gun', art: 'anzahl', seite: 'links', n: 4 },
      { von: 'vtgm', art: 'abstand', wen: 'hatzz', n: 4 },
      { von: 'crow', art: 'neben', wen: 'gun', seite: 'links' },
      { von: 'h1', art: 'seite', wen: 'vtgm', seite: 'links' },
      { von: 'zottl', art: 'seite', wen: 'vtgm', seite: 'rechts' },
    ],
  },
];
