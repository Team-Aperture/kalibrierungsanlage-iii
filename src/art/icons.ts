/** Hand-authored 16×16 inventory icons (palette indices via character maps). */

import { PALETTE_U32 } from './palette';

const MAPS: Record<string, { rows: string[]; colors: Record<string, number> }> = {
  ausweis: {
    rows: [
      '................',
      '................',
      '.......kk.......',
      '.kkkkkkkkkkkkkk.',
      '.kggggggggggggk.',
      '.kwwwwwwwwwwwwk.',
      '.kwsssswwwwwwwk.',
      '.kwshhswmmmmmwk.',
      '.kwshhswwwwwwwk.',
      '.kwsssswmmmmwwk.',
      '.kwhhhhwwwwwwwk.',
      '.kwhhhhwmmmwkkk.',
      '.kwwwwwwwwwwksk.',
      '.kkkkkkkkkkkkk..',
      '................',
      '................',
    ],
    colors: { k: 1, g: 22, w: 10, s: 8, h: 13, m: 7 },
  },
  sicherung: {
    rows: [
      '................',
      '................',
      '................',
      '................',
      '................',
      '.kkkkkkkkkkkkkk.',
      'kbbkwwwwwwwwkbbk',
      'kbbkwmmwwmmwkbbk',
      'kaakwmwwwwmwkaak',
      'kaakwmmwwmmwkaak',
      'kbbkwmwwwwmwkbbk',
      'kbbkwmwwmmwwkbbk',
      '.kkkkkkkkkkkkkk.',
      '................',
      '................',
      '................',
    ],
    colors: { a: 15, b: 26, k: 1, w: 10, m: 7 },
  },
  kurbel: {
    rows: [
      '.........kkk....',
      '.......kkhhgkk..',
      '......khhggggGk.',
      '......khgkkkgGk.',
      '......kggkwkgGk.',
      '......kggkkkgGk.',
      '..kkkkkkgggGGGk.',
      '.kwwwwwwkkGGkk..',
      '.ksssssswwkk....',
      '.kssk.kkssk.....',
      '.kssk...kk......',
      '.kbbk...........',
      '.kbbk...........',
      '.kbbk...........',
      '.kbbk...........',
      '..kk............',
    ],
    colors: { k: 1, w: 10, s: 7, b: 17, h: 24, g: 23, G: 22 },
  },
  kappe: {
    rows: [
      '................',
      '................',
      '................',
      '.......kk.......',
      '......kaak......',
      '.....kabbak.....',
      '.....kabbak.....',
      '.....kabbak.....',
      '.....kabbak.....',
      '....kkabbakk....',
      '....kwwwwwwk....',
      '....kwmmmmwk....',
      '.....kkkkkk.....',
      '.......rr.......',
      '................',
      '................',
    ],
    colors: { k: 1, a: 19, b: 18, w: 10, m: 7, r: 26 },
  },
  // Round tin seal with a tick.
  siegel: {
    rows: [
      '................',
      '.....kkkkkk.....',
      '...kkwwwwwwkk...',
      '..kwwsssssswwk..',
      '..kwssssssgssk..',
      '.kwsssssssggssk.',
      '.kwssssssggsssk.',
      '.kwsgsssggssssk.',
      '.kwsggsggsssssk.',
      '.kwssgggssssssk.',
      '..kssssgsssssk..',
      '..kssssssssssk..',
      '...kkssssssrk...',
      '....rkkkkkkrr...',
      '....rr....rr....',
      '.....r....r.....',
    ],
    colors: { k: 1, w: 10, s: 8, g: 23, r: 26 },
  },
  // Four small lenses on a cloth.
  linsen: {
    rows: [
      '................',
      '...kkk....kkk...',
      '..kwcck..kwcck..',
      '..kcccck.kcccck.',
      '..kccck..kccck..',
      '...kkk....kkk...',
      '..vvvvvvvvvvvv..',
      '.vvkkkvvvvkkkvv.',
      '.vkwcckvvkwcckv.',
      '.vkccckvvkccckv.',
      '.vkccckvvkccckv.',
      '.vvkkkvvvvkkkvv.',
      '..vvvvvvvvvvvv..',
      '...vvv.vvv.vv...',
      '................',
      '................',
    ],
    colors: { k: 1, w: 10, c: 12, v: 25 },
  },
  // A key without teeth.
  rohling: {
    rows: [
      '................',
      '................',
      '...kkkk.........',
      '..kwsssk........',
      '.kwskkssk.......',
      '.kskkkksk.......',
      '.kskkkksk.......',
      '.ksskkssk.......',
      '..kssssskk......',
      '...kkkksssk.....',
      '.......ksssk....',
      '........ksssk...',
      '.........ksssk..',
      '..........ksssk.',
      '...........kkk..',
      '................',
    ],
    colors: { k: 1, w: 10, s: 17 },
  },
  tasse: {
    rows: [
      '................',
      '......w...w.....',
      '.....w...w......',
      '......w...w.....',
      '................',
      '..kkkkkkkkkk....',
      '.kggggggggggk...',
      '.kwwwwwwwwwwkkk.',
      '.kwwwwwwwwwwk.wk',
      '.kwwwgggwwwwk.wk',
      '.kwwwgwwwwwwk.wk',
      '.kwwwwwgwwwwkkk.',
      '.kwwwgggwwwsk...',
      '..kwwwwwwwsk....',
      '...kkkkkkkk.....',
      '................',
    ],
    colors: { k: 1, w: 10, s: 8, g: 22 },
  },
  spindschluessel: {
    rows: [
      '................',
      '..kkkk..........',
      '.kbbbbk.........',
      'kbbkkbbk........',
      'kbk..kbk........',
      'kbbkkbbkkkkkkkk.',
      '.kbbbbbbbbbbbbbk',
      '..kkkbkkkkbkkbk.',
      '....kpk..kbkkbk.',
      '...kpppk..k..k..',
      '..kpppppk.......',
      '..kpgggpk.......',
      '..kpppppk.......',
      '..kpgppgk.......',
      '..kpppppk.......',
      '..kkkkkkk.......',
    ],
    colors: { k: 1, b: 26, p: 20, g: 7 },
  },
  marken: {
    rows: [
      '................',
      '......kkkkk.....',
      '....kkbbbbbkk...',
      '...kbbaaaaabbk..',
      '..kbaakkkaaaabk.',
      '..kbakkwkkaaabk.',
      '..kbakkkkkkaabk.',
      '..kbaakkkkkaabk.',
      '..kbaaakkkkkabk.',
      '..kbaaaakaakabk.',
      '...kbbaaaaabbkk.',
      '...kkkbbbbbkkbk.',
      '...kbbkkkkkbbak.',
      '....kkbbbbbaak..',
      '......kkkkkkk...',
      '................',
    ],
    colors: { k: 1, b: 26, a: 15, w: 10 },
  },
};

export function iconCanvas(id: string): HTMLCanvasElement {
  const def = MAPS[id];
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 16;
  if (!def) return cv;
  const ctx = cv.getContext('2d')!;
  const img = ctx.createImageData(16, 16);
  const u32 = new Uint32Array(img.data.buffer);
  def.rows.forEach((row, y) => {
    for (let x = 0; x < 16; x++) {
      const c = def.colors[row[x]];
      if (c !== undefined) u32[y * 16 + x] = PALETTE_U32[c];
    }
  });
  ctx.putImageData(img, 0, 0);
  return cv;
}
