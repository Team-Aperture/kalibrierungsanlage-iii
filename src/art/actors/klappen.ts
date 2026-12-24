/**
 * A split-flap display with six places, like the boards in old railway stations. Two narrow
 * letter sets: 3×5 for the figure in the room, 3×7 for the portrait and the films.
 */

import { C } from '../palette';
import { put, type Img } from './pix';

const F5: Record<string, string> = {
  A: '010 101 111 101 101', B: '110 101 110 101 110', C: '011 100 100 100 011', D: '110 101 101 101 110', E: '111 100 110 100 111',
  F: '111 100 110 100 100', G: '011 100 101 101 011', H: '101 101 111 101 101', I: '111 010 010 010 111', J: '001 001 001 101 010',
  K: '101 101 110 101 101', L: '100 100 100 100 111', M: '101 111 111 101 101', N: '110 101 101 101 101', O: '010 101 101 101 010',
  P: '110 101 110 100 100', Q: '010 101 101 110 011', R: '110 101 110 101 101', S: '011 100 010 001 110', T: '111 010 010 010 010',
  U: '101 101 101 101 111', V: '101 101 101 101 010', W: '101 101 111 111 101', X: '101 101 010 101 101', Y: '101 101 010 010 010',
  Z: '111 001 010 100 111', 'Ä': '101 010 101 111 101', 'Ö': '101 010 101 101 010', 'Ü': '101 000 101 101 011',
  '0': '111 101 101 101 111', '1': '010 110 010 010 111', '2': '110 001 010 100 111', '3': '110 001 010 001 110', '4': '101 101 111 001 001', '5': '111 100 111 001 111', '6': '111 100 111 101 111', '7': '111 001 010 010 010', '8': '111 101 111 101 111', '9': '111 101 111 001 111',
  '-': '000 000 110 000 000', '.': '000 000 000 000 010', '!': '010 010 010 000 010', '?': '110 001 010 000 010', ' ': '000 000 000 000 000',
};
const F7: Record<string, string> = {
  A: '010 101 101 111 101 101 101', B: '110 101 101 110 101 101 110', C: '011 100 100 100 100 100 011', D: '110 101 101 101 101 101 110',
  E: '111 100 100 110 100 100 111', F: '111 100 100 110 100 100 100', G: '011 100 100 101 101 101 011', H: '101 101 101 111 101 101 101',
  I: '111 010 010 010 010 010 111', J: '001 001 001 001 001 101 010', K: '101 101 101 110 101 101 101', L: '100 100 100 100 100 100 111',
  M: '1001 1111 1111 1001 1001 1001 1001', N: '1001 1101 1101 1011 1011 1001 1001', O: '010 101 101 101 101 101 010', P: '110 101 101 110 100 100 100',
  Q: '010 101 101 101 101 110 011', R: '110 101 101 110 101 101 101', S: '011 100 100 010 001 001 110', T: '111 010 010 010 010 010 010',
  U: '101 101 101 101 101 101 111', V: '101 101 101 101 101 101 010', W: '1001 1001 1001 1001 1111 1111 1001', X: '101 101 101 010 101 101 101',
  Y: '101 101 101 010 010 010 010', Z: '111 001 001 010 100 100 111', 'Ä': '101 000 010 101 111 101 101', 'Ö': '101 000 010 101 101 101 010',
  'Ü': '101 000 101 101 101 101 011', '0': '010 101 101 101 101 101 010', '1': '010 110 010 010 010 010 111', '2': '110 001 001 010 100 100 111', '3': '110 001 001 010 001 001 110', '4': '101 101 101 111 001 001 001', '5': '111 100 100 110 001 001 110', '6': '011 100 100 110 101 101 010', '7': '111 001 001 010 010 010 010', '8': '010 101 101 010 101 101 010', '9': '010 101 101 011 001 001 110',
  '-': '000 000 000 111 000 000 000', '.': '000 000 000 000 000 000 010', '!': '010 010 010 010 010 000 010', '?': '110 001 001 010 010 000 010',
  ' ': '000 000 000 000 000 000 000',
};
const cache = new Map<string, boolean[][]>();
export function glyph(c: string, tall: boolean): boolean[][] {
  const key = c + (tall ? 7 : 5);
  let g = cache.get(key);
  if (!g) {
    const s = (tall ? F7 : F5)[c];
    if (!s) throw new Error(`No flap for „${c}“`);
    g = s.split(' ').map((r) => [...r].map((x) => x === '1'));
    cache.set(key, g);
  }
  return g;
}
/** Exactly six positions: longer words are cut off, shorter ones are centred. */
export function six(w: string): string {
  if (w.length >= 6) return w.slice(0, 6);
  const l = Math.floor((6 - w.length) / 2);
  return ' '.repeat(l) + w + ' '.repeat(6 - w.length - l);
}

/** Whether every letter of a word is on the flaps. */
export const showable = (w: string): boolean => [...six(w)].every((c) => F5[c] !== undefined && F7[c] !== undefined);
/** What comes past while a flap is turning. */
const REEL = 'ABCDEFGHIKLMNOPRSTUWZ';

/** Six flaps on their way from one word to the next, the left ones first. */
export class Reel {
  private left = [0, 0, 0, 0, 0, 0];
  private t = 0;
  private shown: string;
  private goal: string;

  constructor(word: string) {
    this.shown = this.goal = six(word);
  }

  /** Returns true if there is anything to turn. */
  turn(word: string, instant = false): boolean {
    const goal = six(word);
    if (goal === this.goal) return false;
    this.goal = goal;
    this.left = [0, 1, 2, 3, 4, 5].map((i) => (instant || this.shown[i] === goal[i] ? 0 : 0.16 + i * 0.055));
    if (instant) this.shown = goal;
    return true;
  }

  tick(dt: number): void {
    this.t += dt;
    this.left = this.left.map((l) => Math.max(0, l - dt));
    this.shown = [...this.goal].map((c, i) => (this.left[i] > 0 ? REEL[(Math.floor(this.t * 20) * 7 + i * 5) % REEL.length] : c)).join('');
  }

  get still(): boolean {
    return this.left.every((l) => l === 0);
  }
  get text(): string {
    return this.shown;
  }
  get word(): string {
    return this.goal;
  }
  /** The places showing half a letter right now. */
  get turning(): number[] {
    return this.left.flatMap((l, i) => (l > 0 && (Math.floor(this.t * 40) + i) % 2 === 0 ? [i] : []));
  }
}

/** Six flaps. `turning` flaps show half of a letter. The large set (portrait) has more room between them. */
export function flaps(a: Img, x0: number, y0: number, word: string, tall: boolean, flip: number[], tilt = 0): void {
  const s = six(word);
  const rows = tall ? 7 : 5;
  const pitch = tall ? 5 : 4;
  const w = tall ? 28 : 23;
  const half = Math.floor(rows / 2);
  const off = (x: number) => Math.round(tilt * (Math.max(0, Math.min(5, Math.floor(x / pitch))) / 5 - 0.5) * 3);
  // Housing: a line above and below, open at the sides like a window in the enamel.
  for (let x = -1; x <= w; x++) {
    const o = off(x);
    for (let y = -2; y <= rows + 1; y++) {
      const side = x === -1 || x === w;
      if (side && (y === -2 || y === rows + 1)) continue;
      put(a, x0 + x, y0 + y + o, y === -2 ? C.S6 : y === rows + 1 ? C.S9 : C.WHITE);
    }
  }
  for (let i = 0; i < 6; i++) {
    const g = glyph(s[i], tall);
    const turning = flip.includes(i);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < Math.max(3, g[y].length); x++) {
        const o = off(i * pitch + x);
        if (turning) put(a, x0 + i * pitch + x, y0 + y + o, y === half ? C.S6 : y < half ? (g[y][x] ? C.G2 : C.WHITE) : C.S10);
        else if (g[y][x]) put(a, x0 + i * pitch + x, y0 + y + o, C.G2);
      }
    // Between two flaps: only the ends of the joint, so that no letter grows into the next.
    if (i < 5)
      for (let k = 3; k < pitch; k++) {
        const o = off(i * pitch + k);
        put(a, x0 + i * pitch + k, y0 - 1 + o, C.S10);
        put(a, x0 + i * pitch + k, y0 + rows + o, C.S10);
      }
  }
}

