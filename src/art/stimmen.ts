/**
 * Portraits for the voices of Kapitel 0 that have no body: the terminal T-01, whose face is
 * whatever its screen can manage, and the notes of the early and the night shift.
 */

import { C, PALETTE_U32 } from './palette';

const N = 32;
type Px = Uint8Array;

const rect = (p: Px, x: number, y: number, w: number, h: number, c: number): void => {
  for (let j = Math.max(0, y); j < Math.min(N, y + h); j++) for (let i = Math.max(0, x); i < Math.min(N, x + w); i++) p[j * N + i] = c;
};
const map = (p: Px, x: number, y: number, rows: string[], colors: Record<string, number>): void =>
  rows.forEach((row, j) => [...row].forEach((ch, i) => colors[ch] !== undefined && rect(p, x + i, y + j, 1, 1, colors[ch])));

export type T01Mood = 'neutral' | 'streng' | 'denkt' | 'frage' | 'haken' | 'froh' | 'still' | 'formular' | 'uhr' | 'leer';

/** Pictures of 20 × 13 dots; `#` is lit, `+` glows faintly. */
const FACES: Record<T01Mood, string[]> = {
  neutral: ['', '', '....##........##....', '....##........##....', '....##........##....', '....##........##....', '', '', '', '......########......', '', ''],
  streng: ['', '...###........###...', '.....##......##.....', '....##........##....', '....##........##....', '....##........##....', '', '', '......########......', '.....##......##.....', '', ''],
  denkt: ['', '', '....##........##....', '....##........##....', '', '', '', '', '....##...##...##....', '....##...##...##....', '', ''],
  frage: ['.......#####........', '......##...##.......', '...........##.......', '..........##........', '........###.........', '........##..........', '........##..........', '', '........##..........', '........##..........', '', ''],
  haken: ['', '................##..', '...............##...', '..............##....', '....##.......##.....', '.....##.....##......', '......##...##.......', '.......##.##........', '........###.........', '.........#..........', '', ''],
  froh: ['', '....##........##....', '...#..#......#..#...', '...#..#......#..#...', '', '', '.....#........#.....', '.....##......##.....', '......########......', '........####........', '', ''],
  still: ['', '', '', '', '...####......####...', '', '', '', '........####........', '', '', ''],
  formular: ['....###########.....', '....#.........##....', '....#..#####...#....', '....#..........#....', '....#..######..#....', '....#..........#....', '....#..####....#....', '....#..........#....', '....#.......##.#....', '....#......##..#....', '....############....', ''],
  uhr: ['.......######.......', '.....##......##.....', '....#....#.....#....', '...#.....#......#...', '...#.....#......#...', '...#.....####...#...', '...#............#...', '....#..........#....', '.....##......##.....', '.......######.......', '', ''],
  leer: ['', '', '', '', '', '...##...............', '...##...............', '', '', '', '', ''],
};

function t01(mood: T01Mood): Px {
  const p = new Uint8Array(N * N).fill(C.S1);
  // Housing with a light edge, screen, keyboard lip.
  rect(p, 1, 2, 30, 25, C.S6);
  rect(p, 1, 2, 30, 1, C.S8);
  rect(p, 1, 2, 1, 25, C.S7);
  rect(p, 30, 3, 1, 24, C.S4);
  rect(p, 3, 4, 26, 18, C.S2);
  rect(p, 4, 5, 24, 16, C.G0);
  for (let y = 6; y < 21; y += 2) for (let x = 4; x < 28; x++) if ((x + y) % 4 !== 1) rect(p, x, y, 1, 1, C.G1);
  rect(p, 4, 5, 24, 1, C.G1);
  const face = FACES[mood] ?? FACES.neutral;
  face.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch !== '#') return;
      rect(p, 6 + i, 7 + j, 1, 1, mood === 'still' ? C.G2 : C.MINT);
    }),
  );
  rect(p, 5, 23, 9, 2, C.S3);
  rect(p, 25, 23, 2, 2, mood === 'streng' ? C.RED : mood === 'still' ? C.G2 : C.MINT);
  rect(p, 0, 27, 32, 5, C.S3);
  rect(p, 0, 27, 32, 1, C.S5);
  for (let k = 0; k < 10; k++) rect(p, 2 + k * 3, 29, 2, 1, C.S7);
  return p;
}

function sheet(p: Px, paper: number, line: number, edge: number): void {
  p.fill(C.BR1);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x * 7 + y * 3) % 11 === 0) p[y * N + x] = C.BR0;
  rect(p, 5, 5, 24, 25, C.BR0);
  rect(p, 4, 4, 24, 25, paper);
  rect(p, 4, 28, 24, 1, edge);
  rect(p, 27, 4, 1, 25, edge);
  // A strip of tape.
  rect(p, 11, 1, 10, 5, C.S9);
  rect(p, 11, 1, 10, 1, C.S10);
  for (const [y, w] of [[21, 17], [24, 12]] as const) rect(p, 7, y, w, 1, line);
}

function frueh(): Px {
  const p = new Uint8Array(N * N);
  sheet(p, C.AMBER, C.BR3, C.OCHRE);
  map(p, 9, 7, [
    '......#......',
    '.#....#....#.',
    '..#.......#..',
    '.....###.....',
    '....#...#....',
    '##..#...#..##',
    '....#...#....',
    '.....###.....',
    '..#.......#..',
    '.#....#....#.',
    '......#......',
  ], { '#': C.BR1 });
  rect(p, 14, 11, 3, 3, C.WHITE);
  return p;
}

function nacht(): Px {
  const p = new Uint8Array(N * N);
  sheet(p, C.S10, C.S6, C.S8);
  map(p, 8, 7, [
    '....###......',
    '..###......#.',
    '.###......###',
    '.##........#.',
    '###..........',
    '###.....#....',
    '###..........',
    '.###.....#...',
    '.#####..##...',
    '...######....',
    '.............',
  ], { '#': C.S3 });
  return p;
}

const cache = new Map<string, HTMLCanvasElement>();

/** 32×32 portrait of a voice without a body, or null if it has one (or none). */
export function stimmePortrait(who: string | undefined, mood = 'neutral'): HTMLCanvasElement | null {
  if (who !== 't01' && who !== 'frueh' && who !== 'nacht') return null;
  const key = who === 't01' ? `t01.${mood}` : who;
  let cv = cache.get(key);
  if (!cv) {
    const p = who === 't01' ? t01(mood as T01Mood) : who === 'frueh' ? frueh() : nacht();
    cv = document.createElement('canvas');
    cv.width = cv.height = N;
    const g = cv.getContext('2d')!;
    const img = g.createImageData(N, N);
    const u32 = new Uint32Array(img.data.buffer);
    p.forEach((c, i) => (u32[i] = PALETTE_U32[c]));
    g.putImageData(img, 0, 0);
    cache.set(key, cv);
  }
  return cv;
}

/** Raw pixels, for previews and tests. */
export const STIMMEN = { t01, frueh, nacht, moods: Object.keys(FACES) as T01Mood[] };
