/**
 * What the boards of Kapitel 0 have in common: three colours, and a sign for each side that
 * is involved, so nothing on a board is told apart by its colour alone.
 */

import { C } from '../../art/palette';
import { glyph, px, rect, type Buf } from '../k1/panel';

export type Farbe = 'gelb' | 'blau' | 'gruen';

export const FARBE: Record<Farbe, { hell: number; mitte: number; dunkel: number }> = {
  gelb: { hell: C.AMBER, mitte: C.OCHRE, dunkel: C.BR3 },
  blau: { hell: C.S10, mitte: C.S8, dunkel: C.S6 },
  gruen: { hell: C.MINT, mitte: C.G2, dunkel: C.G1 },
};

/** Who or what somebody is, in 7 × 7: two regulations, two motors, a gripper and the player. */
const ZEICHEN = {
  v12: ['.......', '.#..##.', '##....#', '.#...#.', '.#..#..', '.#..###', '.......'],
  v13: ['.......', '.#..##.', '##....#', '.#...#.', '.#....#', '.#..##.', '.......'],
  a: ['..###..', '.#...#.', '#.....#', '#.....#', '#######', '#.....#', '#.....#'],
  b: ['######.', '#.....#', '#.....#', '######.', '#.....#', '#.....#', '######.'],
  hand: ['.#.#.#.', '.#.#.#.', '.#.#.#.', '#######', '#######', '.#####.', '..###..'],
  du: ['..###..', '..###..', '..###..', '.......', '.#####.', '#######', '#######'],
  greifer: ['...#...', '...#...', '.#####.', '##...##', '#.....#', '#.....#', '.#...#.'],
  brief: ['#######', '##...##', '#.#.#.#', '#..#..#', '#.....#', '#######', '.......'],
} as const;
export type Zeichen = keyof typeof ZEICHEN;

export const zeichen = (b: Buf, z: Zeichen, x: number, y: number, c: number): void => glyph(b, [...ZEICHEN[z]], x, y, c);

/** Small badge: tick or cross on a tag in the colour of the rule that is asking. */
export function urteil(b: Buf, farbe: Farbe, cx: number, cy: number, ok: boolean): void {
  const s = FARBE[farbe];
  const x = Math.round(cx) - 5;
  const y = Math.round(cy) - 5;
  rect(b, x, y, 11, 10, C.VOID);
  rect(b, x + 1, y + 1, 9, 8, ok ? C.G0 : C.BR0);
  rect(b, x + 1, y, 9, 1, s.mitte);
  rect(b, x + 1, y + 9, 9, 1, s.mitte);
  rect(b, x, y + 1, 1, 8, s.mitte);
  rect(b, x + 10, y + 1, 1, 8, s.mitte);
  if (ok) glyph(b, ['......#', '.....##', '#...##.', '##.##..', '.###...', '..#....'], x + 2, y + 2, C.MINT);
  else glyph(b, ['##...##', '.##.##.', '..###..', '..###..', '.##.##.', '##...##'], x + 2, y + 2, C.SALMON);
}

/**
 * Timers that end with their board. Esc and „Schließen“ wait while a board finishes, but the main menu tears it
 * down at once (closeAll): whatever was still due then (a sound, the next round, booking the solution) must not
 * happen to a board that is gone. `bind` hangs the clean-up onto the panel's own destroy.
 */
export function boardTimers(): { later: (fn: () => void, ms: number) => void; bind: (panel: { destroy: () => void }) => void } {
  const ids: number[] = [];
  return {
    later: (fn, ms) => void ids.push(window.setTimeout(fn, ms)),
    bind: (panel) => {
      const destroy = panel.destroy;
      panel.destroy = () => {
        ids.forEach((id) => window.clearTimeout(id));
        destroy();
      };
    },
  };
}

/** A rubber stamp mark, slightly crooked: a frame with a tick in it. */
export function stempelAbdruck(b: Buf, cx: number, cy: number, c: number, schief = 0): void {
  const rows = ['.#########.', '#.........#', '#.......#.#', '#......##.#', '#.#...##..#', '#.##.##...#', '#..###....#', '#...#.....#', '#.........#', '.#########.'];
  rows.forEach((r, y) => [...r].forEach((ch, x) => ch === '#' && px(b, Math.round(cx) - 5 + x, Math.round(cy) - 5 + y + Math.round(((x - 5) * schief) / 5), c)));
}
