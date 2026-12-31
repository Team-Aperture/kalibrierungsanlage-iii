/** Small sprites shared by the boards of Kapitel 3: letters of the rows are palette colours. */

import { C } from '../../art/palette';
import { px, rect, type Buf } from '../k1/panel';

export type Ink = Record<string, number>;
/** The colours most sprites are drawn with. */
export const INK: Ink = {
  k: C.VOID, K: C.S2, s: C.S4, S: C.S6, w: C.S8, W: C.WHITE, b: C.BR1, B: C.BR3, o: C.OCHRE, a: C.AMBER, p: C.PEACH,
  r: C.RED_D, R: C.RED, l: C.SALMON, g: C.G0, G: C.G1, m: C.G2, M: C.MINT, c: C.CYAN,
};

export function sprite(b: Buf, rows: readonly string[], x: number, y: number, o: { k?: number; ink?: Ink; flip?: boolean; all?: number } = {}): void {
  const k = o.k ?? 1;
  const ink = o.ink ?? INK;
  const w = rows[0].length;
  rows.forEach((row, j) => {
    for (let i = 0; i < w; i++) {
      const ch = row[o.flip ? w - 1 - i : i];
      if (ch === '.' || ch === ' ') continue;
      const c = o.all ?? ink[ch];
      if (c === undefined) continue;
      if (k === 1) px(b, x + i, y + j, c);
      else rect(b, Math.round(x) + i * k, Math.round(y) + j * k, k, k, c);
    }
  });
}
export const spriteC = (b: Buf, rows: readonly string[], cx: number, cy: number, o: Parameters<typeof sprite>[4] = {}): void =>
  sprite(b, rows, Math.round(cx - (rows[0].length * (o.k ?? 1)) / 2), Math.round(cy - (rows.length * (o.k ?? 1)) / 2), o);

/**
 * Keeps what a help text said for one position. The panel asks for every open help text again with each
 * update, also after a step that was refused: a text that needs a search is worked out once and then kept.
 */
export function once(key: () => string, text: () => string): () => string {
  let at: string | null = null;
  let was = '';
  return () => {
    const k = key();
    if (k !== at) {
      at = k;
      was = text();
    }
    return was;
  };
}

/** N3-CR0W, eleven pixels high, and the test person in the hood. */
export const CROW = ['...KKK...', '..KKKKK..', '..KKmKKaa', '..KKKKKo.', '...KKK...', '..sKKKs..', '.ssKKKss.', '.sKKKKKs.', '.sKrKrKs.', '..KrKrK..', '...o.o...'];
export const HOOD = ['...BBB...', '..BBBBB..', '.BBkkkBB.', '.BkkkkkB.', '.BBkkkBB.', '..BBBBB..', '.oBBBBBo.', '.oBBaBBo.', '..BBBBB..', '..bb.bb..', '..bb.bb..'];
