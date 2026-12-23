/**
 * The player's left hand as it holds on to the Laufzettel: palm down, four fingers on the form,
 * the thumb beneath it, and the sleeve of the ochre coat. In two layers, because the paper goes
 * in between.
 */

import { bayer } from '../../art/dither';
import { C } from '../../art/palette';
import { px, type Buf } from '../k1/panel';

const INK: Record<string, number> = { k: C.BR0, d: C.BR2, n: C.BR3, b: C.BR4, o: C.OCHRE, p: C.PEACH, 3: C.S3, 4: C.S4, 5: C.S5, 7: C.S7, 9: C.S9 };

/** Back of the hand and fingers. */
const OBEN = {
  x: 17,
  y: 66,
  rows: [
    '.......................................kkkk',
    '....................................kkkppppk',
    '.................................kkkpppbppppk',
    '...............................kkppppoobppppk',
    '.............................kkppppboooopppk',
    '...........................kkpppoobboobbbbk..kkkkkk',
    '........................kkkpppooooobbbbkkkkkkppppppk',
    '.....................kkkpppoppoooobbbkkkkppppppbppppk',
    '..................kkkpppooooppoobbbkkkppppppooobppppk',
    '...............kkkpppoooooooppbbbkkppppppoooooooppppk',
    '............kkkpppoooooooooobbbbopppppoobboooobbbbkk',
    '..........kkpppooooooooooooooooooppoooooobbbbbbkkk',
    '.......kkkpppooooooooooooooooooopppooooobbbbbkkk.kkkkkk',
    '....kkkpppoooooooooooooooooooooopppoobbbbbkkkkkkkppppppk',
    '..kkpppoooooooooooooooooooooooopppbbbbbkkkkkpppppppbppppk',
    'kkppooooooooooooooooooooooooooobbbbbkkkppppppppoooobppppk',
    'ppooooooooooooooooooooooooooooooookbppppppobooooooooppppk',
    'ooooooooooooooooooooooooooooooooooopppooooobooooobbbbbbk',
    'oooooooooooooooooooooooooooooooooooooooooooobbbbbbbbkkk',
    'oooooooooooooooooooooooooooooooooppooooobbbbbbbbbkkk',
    'oooooooooooooooooooooooooooooooooppobbbbbbbbkkkkkkkkk',
    'ooooooooooooooooooooooooooooooooobbbbbbbkkkkkkkppppppk',
    '.oooooooooooooooooooooooooooooooobbobkkkkpppppppobppppk',
    '.ooooooooooooooooooooooooooooooooobbppppppppoooooobppppk',
    '.oooooooooooooooooooooooooooooooooopppppoooboooooooppppk',
    '.oooooooooooooooooooooooooooooooooopppoooooboobbbbbbbbk',
    '.oooooooooooooooooooooooobooobobobppppooooobbbbbbbbkkk',
    '..oooooooooooooooooobooobobobobobopppbbbbbbbbbbkkk',
    '..obobobobobobobobbbobbbbbbbbbbbbbbbbbbbbbbkkkk',
    '..bbbobobbbbbbbbbbbbbbbbbbbbbbbbbbbbbkkkkk',
    '..bbbbbbbbbbbbbbbbbbbbbbbbbkkkkkkkkkk',
    '...bbbbbbbbbbkkkkkkkkkkkkkk',
    '...kkkkkkkkkk',
  ],
};

/** Sleeve, knitted cuff and thumb. */
const UNTEN = {
  x: 0,
  y: 80,
  rows: [
    'kkkkkkkkkkkk3333333',
    'bbbbbbbbbbbkk9999',
    'bbbbbbbbbbbbk9999',
    'bbbbbbbbbbbnk7777',
    'nnnnnnnnnnnnk7555',
    'nnnnnnnnnndnk5777',
    'nnnnnnnnnnndkk777',
    'ndnnnnnnnndnnk555',
    'ndnnnnnnndnnnk5777',
    'ndnnnnnnndnnnk7777',
    'dnnnnnnnndnnnk7555',
    'dnnnnnnndnnnnkk777',
    'dnnnnnnndnnnnnk777',
    'nnnnnnnddnnnnnk5555',
    'nnnnnnndnnnnnnk7777',
    'nnnnnnndnnnnnnk3777',
    'nnnnnndnnnnnndkk444',
    'nnnnnndnnnndddddk4444........................bbkkkkkkkk',
    'nnnnnndndddddddk4444..........bbbbbbbbbbbbbbbbbbbbbbbbk',
    'nnnnnddddddddddk4333....kbbbbbbbbbbbbbbbbbbboooooooooook',
    'nndddddddddddddk3........kkbbbbbooooooooooooooooooopppook',
    'ddddddddddddddkkk..........kkkbbbboooooooooooooooopppppbk',
    'dddddddddddkkk................kkbbbbboooooooooooooopppbbk',
    'ddddddddkkk.....................kkbbbbbbbbbbbbbbbbbbbbbk',
    'dddddkkk..........................kkkbbbbbbbbbbbbbbbbkk',
    'ddkkk................................kkkkkkkkkkkkkkkk',
    'kkk',
  ],
};

/** The middle of the back of the hand: the place where a stamp can go wrong. */
export const HANDRUECKEN = { x: 31, y: 86 };

/** Every pixel of a layer, moved by `dx`. */
const jedes = (e: typeof OBEN, dx: number, f: (x: number, y: number, c: number) => void): void => e.rows.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && f(e.x + i + dx, e.y + j, INK[ch])));

/** Everything that lies behind the paper. */
export const handUnten = (b: Buf, dx: number): void => jedes(UNTEN, dx, (x, y, c) => px(b, x, y, c));

/** Everything on top of it, with a little shadow on the paper `p`. */
export function handOben(b: Buf, dx: number, p: { x: number; y: number; w: number; h: number }): void {
  jedes(OBEN, dx, (x, y) => {
    if (x + 1 >= p.x && x + 1 < p.x + p.w - 1 && y + 2 < p.y + p.h - 1) px(b, x + 1, y + 2, C.S10);
  });
  jedes(OBEN, dx, (x, y, c) => px(b, x, y, c));
}

/** The arm belongs to somebody who is not in the picture, so everything fades out on the left. */
export function ausblenden(b: Buf): void {
  for (let y = 0; y < b.h; y++) for (let x = 0; x < 9; x++) if (bayer(x, y) > (x + 0.5) / 9) b.d[y * b.w + x] = 255;
}
