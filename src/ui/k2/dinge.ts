/** The seven lost things of the Lichthof chandelier as small pictures; index = weight − 1. */

import { C } from '../../art/palette';
import { px, rect, text, type Buf } from '../k1/panel';
import { disc } from './draw';

export const DINGE = ['Glühbirne', 'Regenschirm', 'Gießkanne', 'Gummistiefel', 'Teekessel', 'Taucherhelm', 'Bowlingkugel'];
/** With article, as object of a sentence. */
export const DING_DEN = ['die Glühbirne', 'den Regenschirm', 'die Gießkanne', 'den Gummistiefel', 'den Teekessel', 'den Taucherhelm', 'die Bowlingkugel'];
/** With article, at the beginning of a sentence. */
export const DING_DER = ['Die Glühbirne', 'Der Regenschirm', 'Die Gießkanne', 'Der Gummistiefel', 'Der Teekessel', 'Der Taucherhelm', 'Die Bowlingkugel'];

type Art = { rows: string[]; map: Record<string, number> };

const ART: Array<Art | null> = [
  {
    rows: ['.....######.....', '...##++++++##...', '..#+++++wwww+#..', '..#++++++++ww#..', '.#++++++++++w+#.', '.#++++a++a++++#.', '.#++++aaaa++++#.', '..#++++aa++++#..', '..#++++aa++++#..', '...#+++aa+++#...', '....#++aa++#....', '.....gggggg.....', '.....dddddd.....', '.....gggggg.....', '......dddd......', '.......gg.......'],
    map: { '#': C.OCHRE, '+': C.AMBER, w: C.WHITE, a: C.BR2, g: C.S8, d: C.S5 },
  },
  {
    rows: ['.......#........', '....#######.....', '..##rrrRrrr##...', '.#rrrrRrRrrrr#..', '.#rrrRrrrRrrr#..', '#rrrRrrrrrRrrr#.', '#rrRrrrrrrrRrr#.', '##.##..b..##.##.', '.......b........', '.......b........', '.......b........', '.......b........', '.......b........', '.......b..b.....', '.......b..b.....', '........bb......'],
    map: { '#': C.RED_D, r: C.RED, R: C.SALMON, b: C.OCHRE },
  },
  {
    rows: ['................', '.....bbbbbb.....', '....b......b....', '...b........b.##', '...b........b###', '..gggggggggggg#.', '..gGGGGGGGGGGg#.', '##gGwGGGGGGGGg..', '#.gGwGGGGGGGGg..', '#.gGwGGGGGGGGg..', '#.gGGGGGGGGGGg..', '##gGGGGGGGGGGg..', '..gGGGGGGGGGGg..', '..gggggggggggg..', '................', '................'],
    map: { '#': C.G1, b: C.G1, g: C.G1, G: C.G2, w: C.MINT },
  },
  {
    rows: ['...#######......', '...#wYYYY#......', '...#######......', '...#YYYYY#......', '...#wYYYY#......', '...#wYYYY#......', '...#wYYYY#......', '...#YYYYY#......', '...#YYYYYY##....', '...#YYYYYYYY##..', '...#YYYYYYYYYY#.', '...#YYYYYYYYYY#.', '...############.', '...dddddddddddd.', '...dd.ddd.dddd..', '................'],
    map: { '#': C.BR4, Y: C.OCHRE, w: C.AMBER, d: C.BR2 },
  },
  {
    rows: ['......####......', '....##....##....', '...#........#...', '...#...kk...#...', '...#.ssssss.#...', '....sSSSSSSs....', '.#.sSSSSSSSSs...', '.##sSwSSSSSSSs..', '..#sSwSSSSSSSs..', '..ssSwSSSSSSSs..', '...sSSSSSSSSSs..', '...sSSSSSSSSSs..', '....ssssssssss..', '....dddddddddd..', '................', '................'],
    map: { '#': C.S6, k: C.RED, s: C.S6, S: C.S8, w: C.WHITE, d: C.S5 },
  },
  {
    rows: ['.....######.....', '...##oooooo##...', '..#oowooooooo#..', '.#oow#####oooo#.', '.#oo##ccc##ooo#.', '.#o##cwcccc##o#.', '##o#cwcccccc#o##', '#oo#cccccccc#oo#', '##o#cccccccc#o##', '.#o##cccccc##o#.', '.#oo##cccc##oo#.', '..#oo######oo#..', '...##########...', '..#oooooooooo#..', '..#oooooooooo#..', '..############..'],
    map: { '#': C.BR3, o: C.OCHRE, w: C.AMBER, c: C.S3 },
  },
  null,
];

/** Draws a thing centred on (cx, cy), about 16 pixels large. */
export function ding(b: Buf, i: number, cx: number, cy: number, dim = false): void {
  const x0 = Math.round(cx) - 8;
  const y0 = Math.round(cy) - 8;
  const a = ART[i];
  if (!a) {
    disc(b, x0 + 8, y0 + 8, 7.6, (x, y, d) => (dim ? C.S4 : d > 6.8 ? C.S2 : x + y < -7 ? C.S9 : x + y < -4 ? C.S6 : x + y > 6 ? C.S3 : C.S5));
    if (!dim) for (const [x, y] of [[9, 5], [12, 6], [10, 9]]) rect(b, x0 + x, y0 + y, 2, 2, C.VOID);
    return;
  }
  a.rows.forEach((row, j) => [...row].forEach((ch, k) => ch !== '.' && a.map[ch] !== undefined && px(b, x0 + k, y0 + j, dim ? C.S4 : a.map[ch])));
}

/** The paper tag with the weight that hangs on every thing. */
export function schild(b: Buf, n: number, x: number, y: number): void {
  rect(b, x, y, 9, 9, C.VOID);
  rect(b, x + 1, y + 1, 7, 7, C.WHITE);
  text(b, String(n), x + 3, y + 2, C.S1);
}
