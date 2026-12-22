/** Pixel drawing helpers shared by the boards of Kapitel 2. */

import { actorFrames, type ActorKind } from '../../art/actors';
import { drawText, textWidth } from '../../art/font';
import { C } from '../../art/palette';
import type { SfxName } from '../../audio/audio';
import { px, rect, type Buf } from '../k1/panel';

export type Sfx = (n: SfxName, o?: { volume?: number; rate?: number }) => void;

/** What every board of this chapter gets handed. */
export interface BoardOpts {
  help: number;
  reducedMotion: boolean;
  sfx: Sfx;
  onHelp: (stage: number) => void;
  onClose: () => void;
}

export function disc(b: Buf, cx: number, cy: number, r: number, c: number | ((x: number, y: number, d: number) => number)): void {
  for (let y = Math.floor(-r); y <= r; y++)
    for (let x = Math.floor(-r); x <= r; x++) {
      const d = Math.hypot(x, y);
      if (d <= r + 0.2) px(b, cx + x, cy + y, typeof c === 'number' ? c : c(x, y, d));
    }
}

export function ring(b: Buf, cx: number, cy: number, r: number, c: number, w = 1, dash = 0, turn = 0): void {
  for (let y = Math.floor(-r - 1); y <= r + 1; y++)
    for (let x = Math.floor(-r - 1); x <= r + 1; x++) {
      const d = Math.hypot(x, y);
      if (d > r + 0.4 || d <= r - w + 0.4) continue;
      if (dash && Math.floor(((Math.atan2(y, x) + Math.PI + turn) / (Math.PI * 2)) * dash * 2) % 2) continue;
      px(b, cx + x, cy + y, c);
    }
}

/** The pixel font, `k` times as large. */
export function big(b: Buf, s: string, x: number, y: number, c: number, k = 2): void {
  const w = textWidth(s) + 1;
  const g = new Uint8Array(w * 7).fill(255);
  drawText(g, w, 7, s, 0, 0, c);
  for (let j = 0; j < 7; j++) for (let i = 0; i < w; i++) if (g[j * w + i] !== 255) rect(b, Math.round(x) + i * k, Math.round(y) + j * k, k, k, c);
}
export const bigC = (b: Buf, s: string, cx: number, y: number, c: number, k = 2): void => big(b, s, cx - Math.floor((textWidth(s) * k) / 2), y, c, k);

/** A portrait of the cast, cropped to its middle. `du` is the player's hood. */
export function face(b: Buf, who: ActorKind | 'du', mood: string, x: number, y: number, size = 26): void {
  if (who === 'du') {
    hood(b, x, y, size);
    return;
  }
  const a = actorFrames(who);
  const p = a.portraits?.[mood] ?? (a.portraits ? Object.values(a.portraits)[0] : undefined);
  if (!p) return;
  const o = Math.floor((32 - size) / 2);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) px(b, x + i, y + j, p[(j + o) * 32 + i + o]);
}

/** The test person: a hood with a warm rim and nobody's face in it. */
function hood(b: Buf, x: number, y: number, size: number): void {
  const m = size / 2;
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const dx = (i + 0.5 - m) / (size * 0.36);
      const dy = (j + 0.5 - size * 0.44) / (size * 0.38);
      const d = Math.hypot(dx, dy);
      const shoulder = j > size * 0.68 && Math.abs(i + 0.5 - m) < size * (0.2 + (j / size - 0.68) * 0.95);
      if (d < 0.58) px(b, x + i, y + j, C.S1);
      else if (d < 0.68) px(b, x + i, y + j, C.BR1);
      else if (d < 1) px(b, x + i, y + j, i + 0.5 < m - size * 0.12 && j < m ? C.BR4 : (i + j) % 7 === 0 ? C.BR2 : C.BR3);
      else if (d < 1.09) px(b, x + i, y + j, C.VOID);
      else if (shoulder) px(b, x + i, y + j, j < size * 0.74 ? C.BR3 : C.BR2);
    }
}

/** Two small keys as they float over a board: same ring, different eyes and bands. */
const KEY_A = ['..ooooo..', '.o.....o.', 'o.bbb...o', 'o...bee.o', 'o...eee.o', '.o.....o.', '..ooooo..', '....o....', '...www...', '....o....', '....oo...', '....oo...'];
const KEY_B = ['..ooooo..', '.o.....o.', 'o..eee..o', 'o.e...e.o', 'o.......o', '.o.....o.', '..ooooo..', '....o....', '...www...', '...www...', '...oo....', '...oo....'];
export const KEY_W = 9;
export const KEY_H = 12;
export function smallKey(b: Buf, who: 'h1' | 'hatzz', x: number, y: number, dim = false): void {
  const col = who === 'h1' ? C.AMBER : C.MINT;
  const map: Record<string, number> = { o: dim ? C.S6 : C.S9, e: dim ? C.S7 : col, b: dim ? C.S7 : C.WHITE, w: dim ? C.S6 : col };
  (who === 'h1' ? KEY_A : KEY_B).forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch === '.') {
        // The inside of the ring is dark, everything around it stays clear.
        if (j > 0 && j < 6 && i > 0 && i < 8 && !(j === 1 && (i === 0 || i === 8))) px(b, x + i, y + j, C.S1);
        return;
      }
      px(b, x + i, y + j, map[ch]);
    }),
  );
}

/** 0 → 1 with a soft end. */
export const ease = (k: number): number => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3;

/** "eins", "zwei" … for running text. */
export const zahl = (n: number, one = 'eine'): string => [`kein`, one, 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf'][n] ?? String(n);

/**
 * The three-stage help every board has; `text` gets the stage. `fresh` is for the next
 * round: hints belong to the board they were asked for, so nothing is given away.
 */
export function helpOf(o: BoardOpts, text: (stage: number) => string): { stage: () => number; text: (s: number) => string; reveal: () => void; fresh: () => void } {
  let help = o.help;
  return {
    stage: () => help,
    text,
    reveal: () => {
      help++;
      o.onHelp(help);
      o.sfx('beep');
    },
    fresh: () => {
      help = 0;
      o.onHelp(0);
    },
  };
}
