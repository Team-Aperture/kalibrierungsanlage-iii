/**
 * Bremsweg. The stage floor has been painted, twice, and it is not dry. Whoever sets off slides
 * in one direction until a wall, a piece of furniture or somebody else stops them, exactly as
 * the calibration cube of the very first facility did in its Kammer 03 (»Er rutscht in eine
 * Richtung, bis ihn eine Wand stoppt«). There the cube was alone and had only walls. Here
 * several slide, and each of them needs the others as brakes: a place counts only for the one
 * it belongs to, and only if they come to rest on it.
 *
 * Pure rules, no drawing. A position is the list of the cells the sliders stand on.
 */

export type Richtung = 'O' | 'R' | 'U' | 'L';
export const RICHTUNGEN: readonly Richtung[] = ['O', 'R', 'U', 'L'];
const SCHRITT: Record<Richtung, readonly [number, number]> = { O: [-1, 0], R: [0, 1], U: [1, 0], L: [0, -1] };

export interface Feld { r: number; c: number }
export interface Rutscher {
  /** Who it is: the board draws them from this. */
  id: string;
  start: Feld;
  /** Their place. `null`: has none and only helps the others to stop. */
  ziel: Feld | null;
}
export interface Boden {
  id: string;
  name: string;
  w: number;
  h: number;
  /** What stands there and does not move: `#` in the picture below. */
  fest: Feld[];
  rutscher: Rutscher[];
  /** The fewest moves it can be done in. A test counts them again. */
  kuerzeste: number;
}
export interface Zug { wer: number; wohin: Richtung }
/** Cell numbers, one for each slider, in the order of `Boden.rutscher`. */
export type Stand = number[];

const nr = (b: Boden, f: Feld): number => f.r * b.w + f.c;
export const feld = (b: Boden, n: number): Feld => ({ r: Math.floor(n / b.w), c: n % b.w });
export const istFest = (b: Boden, r: number, c: number): boolean => b.fest.some((f) => f.r === r && f.c === c);
export const anfang = (b: Boden): Stand => b.rutscher.map((x) => nr(b, x.start));

export interface Rutsch {
  stand: Stand;
  /** Every cell they passed, the last one is where they came to rest. Empty: they could not move at all. */
  weg: Feld[];
  /** What stopped them. */
  bremse: { art: 'rand' } | { art: 'fest'; feld: Feld } | { art: 'rutscher'; wer: number };
}

/** One push. Nobody stops halfway: that is the whole point. */
export function rutschen(b: Boden, stand: Stand, wer: number, wohin: Richtung): Rutsch {
  const [dr, dc] = SCHRITT[wohin];
  let { r, c } = feld(b, stand[wer]);
  const weg: Feld[] = [];
  let bremse: Rutsch['bremse'] = { art: 'rand' };
  for (;;) {
    const nr2 = r + dr;
    const nc = c + dc;
    if (nr2 < 0 || nc < 0 || nr2 >= b.h || nc >= b.w) { bremse = { art: 'rand' }; break; }
    if (istFest(b, nr2, nc)) { bremse = { art: 'fest', feld: { r: nr2, c: nc } }; break; }
    const anderer = stand.indexOf(nr2 * b.w + nc);
    if (anderer >= 0) { bremse = { art: 'rutscher', wer: anderer }; break; }
    r = nr2;
    c = nc;
    weg.push({ r, c });
  }
  const neu = stand.slice();
  neu[wer] = r * b.w + c;
  return { stand: neu, weg, bremse };
}

/** Is slider `i` at rest on their own place? */
export const amPlatz = (b: Boden, stand: Stand, i: number): boolean => {
  const z = b.rutscher[i].ziel;
  return !!z && stand[i] === nr(b, z);
};
/** Everybody who has a place stands on it. */
export const fertig = (b: Boden, stand: Stand): boolean => b.rutscher.every((x, i) => !x.ziel || amPlatz(b, stand, i));

/**
 * The floor for trying out many positions quickly: a position is one number (every slider's cell
 * is a digit in a number system with as many digits as the floor has cells), and whether one may
 * step from a cell in a direction has been looked up once.
 */
function kern(b: Boden): { n: number; k: number; pot: number[]; raum: number; schritt: number[]; darf: Uint8Array; ziel: number[] } {
  const n = b.w * b.h;
  const k = b.rutscher.length;
  const frei = new Uint8Array(n);
  for (let i = 0; i < n; i++) frei[i] = istFest(b, Math.floor(i / b.w), i % b.w) ? 0 : 1;
  const darf = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / b.w);
    const c = i % b.w;
    darf[i * 4] = r > 0 && frei[i - b.w] ? 1 : 0;
    darf[i * 4 + 1] = c < b.w - 1 && frei[i + 1] ? 1 : 0;
    darf[i * 4 + 2] = r < b.h - 1 && frei[i + b.w] ? 1 : 0;
    darf[i * 4 + 3] = c > 0 && frei[i - 1] ? 1 : 0;
  }
  const pot: number[] = [];
  for (let i = 0; i < k; i++) pot.push(n ** i);
  const raum = n ** k;
  if (raum > 1 << 22) throw new Error(`Boden ${b.id}: zu groß zum Durchprobieren`);
  return { n, k, pot, raum, schritt: [-b.w, 1, b.w, -1], darf, ziel: b.rutscher.map((x) => (x.ziel ? nr(b, x.ziel) : -1)) };
}
const packen = (pot: number[], stand: Stand): number => stand.reduce((a, p, i) => a + p * pot[i], 0);

/**
 * Tries everything in order of length. `nach(von, zu, zug)` hears of every push that changes
 * something; `neu(zu)` of every position seen for the first time, and may end the search.
 */
function durchsuchen(b: Boden, von: Stand, grenze: number, neu: (zu: number, vonher: number, zug: number, amZiel: boolean) => boolean, nach?: (von: number, zu: number) => void): void {
  const { n, k, pot, raum, schritt, darf, ziel } = kern(b);
  const gesehen = new Uint8Array(raum);
  const reihe = new Int32Array(Math.min(raum, grenze) + 1);
  const pos = new Int32Array(k);
  const start = packen(pot, von);
  gesehen[start] = 1;
  let kopf = 0;
  let ende = 0;
  reihe[ende++] = start;
  while (kopf < ende) {
    const key = reihe[kopf++];
    let rest = key;
    for (let i = 0; i < k; i++) {
      pos[i] = rest % n;
      rest = (rest - pos[i]) / n;
    }
    for (let wer = 0; wer < k; wer++) {
      const p0 = pos[wer];
      for (let d = 0; d < 4; d++) {
        let p = p0;
        for (;;) {
          if (!darf[p * 4 + d]) break;
          const q = p + schritt[d];
          let besetzt = false;
          for (let j = 0; j < k; j++) if (j !== wer && pos[j] === q) besetzt = true;
          if (besetzt) break;
          p = q;
        }
        if (p === p0) continue;
        const zu = key + (p - p0) * pot[wer];
        nach?.(key, zu);
        if (gesehen[zu]) continue;
        gesehen[zu] = 1;
        let da = true;
        for (let j = 0; j < k; j++) if (ziel[j] >= 0 && ziel[j] !== (j === wer ? p : pos[j])) da = false;
        if (neu(zu, key, wer * 4 + d, da)) return;
        if (ende >= reihe.length) return;
        reihe[ende++] = zu;
      }
    }
  }
}

/**
 * The shortest way from a position to the end, by trying everything in order of length.
 * `null`: there is none, or it is further away than `grenze` positions. Used for the help,
 * for the tests and to make sure nobody can get stuck.
 */
export function loesen(b: Boden, von: Stand, grenze = 1 << 22): Zug[] | null {
  if (fertig(b, von)) return [];
  const { pot, raum } = kern(b);
  const vorher = new Int32Array(raum).fill(-1);
  const zug = new Uint8Array(raum);
  const start = packen(pot, von);
  let gefunden = -1;
  durchsuchen(b, von, grenze, (zu, vonher, z, amZiel) => {
    vorher[zu] = vonher;
    zug[zu] = z;
    if (amZiel) gefunden = zu;
    return amZiel;
  });
  if (gefunden < 0) return null;
  const zuege: Zug[] = [];
  for (let x = gefunden; x !== start; x = vorher[x]) zuege.unshift({ wer: zug[x] >> 2, wohin: RICHTUNGEN[zug[x] & 3] });
  return zuege;
}

/**
 * Every position that can be reached from the start, and how many of them are dead ends
 * (positions from which the end cannot be reached any more). The floors of the game have none:
 * a test counts.
 */
export function sackgassen(b: Boden): { staende: number; sackgassen: number } {
  const { pot, raum } = kern(b);
  const start = packen(pot, anfang(b));
  // Every position that can be reached, and from each the positions one push away.
  const nummer = new Int32Array(raum).fill(-1);
  nummer[start] = 0;
  const ziele: number[] = fertig(b, anfang(b)) ? [0] : [];
  let anzahl = 1;
  const von: number[] = [];
  const zu: number[] = [];
  durchsuchen(
    b,
    anfang(b),
    1 << 22,
    (neu, _vonher, _zug, amZiel) => {
      nummer[neu] = anzahl++;
      if (amZiel) ziele.push(nummer[neu]);
      return false;
    },
    (a, z) => {
      von.push(a);
      zu.push(z);
    },
  );
  // Backwards from the ends, push by push.
  const eingang = new Int32Array(anzahl + 1);
  for (const z of zu) eingang[nummer[z] + 1]++;
  for (let i = 0; i < anzahl; i++) eingang[i + 1] += eingang[i];
  const platz = eingang.slice(0, anzahl);
  const zurueck = new Int32Array(zu.length);
  for (let i = 0; i < zu.length; i++) zurueck[platz[nummer[zu[i]]]++] = nummer[von[i]];
  const gut = new Uint8Array(anzahl);
  const stapel: number[] = [];
  for (const z of ziele) {
    gut[z] = 1;
    stapel.push(z);
  }
  while (stapel.length) {
    const x = stapel.pop()!;
    for (let i = eingang[x]; i < eingang[x + 1]; i++) {
      const q = zurueck[i];
      if (!gut[q]) {
        gut[q] = 1;
        stapel.push(q);
      }
    }
  }
  let n = 0;
  for (let i = 0; i < anzahl; i++) if (!gut[i]) n++;
  return { staende: anzahl, sackgassen: n };
}

/** A saved position is usable: one cell per slider, on the floor, free, and no two on the same. */
export function gueltigerStand(b: Boden, raw: unknown): raw is Stand {
  if (!Array.isArray(raw) || raw.length !== b.rutscher.length) return false;
  const seen = new Set<number>();
  for (const n of raw) {
    if (!Number.isInteger(n) || n < 0 || n >= b.w * b.h) return false;
    const f = feld(b, n);
    if (istFest(b, f.r, f.c) || seen.has(n)) return false;
    seen.add(n);
  }
  return true;
}

/**
 * Reads a floor from a small picture: `#` stands there, capitals are sliders, the same letter in small is their place.
 * `unter`: places that lie where somebody else starts, and so cannot be written into the picture.
 */
export function boden(id: string, name: string, bild: string[], wer: Record<string, string>, kuerzeste: number, unter: Record<string, readonly [number, number]> = {}): Boden {
  const h = bild.length;
  const w = bild[0].length;
  const fest: Feld[] = [];
  const start: Record<string, Feld> = {};
  const ziel: Record<string, Feld> = {};
  bild.forEach((zeile, r) => {
    if (zeile.length !== w) throw new Error(`${id}: row ${r} has the wrong length`);
    [...zeile].forEach((z, c) => {
      if (z === '#') fest.push({ r, c });
      else if (z >= 'A' && z <= 'Z') start[z] = { r, c };
      else if (z >= 'a' && z <= 'z') ziel[z.toUpperCase()] = { r, c };
      else if (z !== '.') throw new Error(`${id}: unknown sign ${z}`);
    });
  });
  for (const [z, [r, c]] of Object.entries(unter)) ziel[z] = { r, c };
  const rutscher = Object.keys(wer).map((z): Rutscher => {
    if (!start[z]) throw new Error(`${id}: ${z} has no start`);
    return { id: wer[z], start: start[z], ziel: ziel[z] ?? null };
  });
  return { id, name, w, h, fest, rutscher, kuerzeste };
}

/**
 * The three floors. In the pictures row 0 is the back wall with the sheet. From every position
 * that can be reached the end can still be reached (a test counts all of them), so nobody can
 * get stuck, and no floor needs more moves than `kuerzeste`.
 */
export const BOEDEN: Boden[] = [
  // Alone, with nothing but walls: as the cube was.
  boden('lampe', 'ÜBUNG: DIE LAMPE ALLEIN', [
    '..#..',
    '.l...',
    '.#..#',
    'L....',
  ], { L: 'lampe' }, 3),
  // The first brake that is not a wall.
  boden('zwei', 'ÜBUNG: ZU ZWEIT', [
    '##...',
    '...lr',
    'R..L.',
    '....#',
  ], { L: 'lampe', R: 'r3mi' }, 5),
  // Everybody, as on the old photo.
  boden('alle', 'ALLE AUF IHRE PLÄTZE', [
    '#g....',
    '.R.V..',
    '.cC.##',
    '.G...#',
    'v.#...',
  ], { G: 'gun', R: 'r3mi', V: 'vtgm', C: 'crow' }, 9, { R: [2, 2] }),
];
