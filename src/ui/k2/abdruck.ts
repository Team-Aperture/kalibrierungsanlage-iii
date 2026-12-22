/**
 * FREIWILLIGES RÄTSEL „Der Abdruck“: which key made this imprint? Picking one presses it
 * into fresh clay next to the old imprint, so a wrong guess shows why it is wrong.
 */

import { C } from '../../art/palette';
import { answer, mirror, PRINTS, type Candidate, type KeyShape, type Ring } from '../../game/puzzles/k2/abdruck';
import { bevel, dither, frame, pixelPanel, px, rect, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { disc, helpOf, type BoardOpts } from './draw';

const W = 206;
const H = 182;
const CLAY_H = 62;

export interface AbdruckOpts extends BoardOpts {
  round: number;
  onChange: (round: number) => void;
  onWrong: () => void;
  onSolved: () => void;
}

const TITLE = ['ERSTER ABDRUCK', 'ZWEITER ABDRUCK', 'DRITTER ABDRUCK'];
const TOOTH = 5;

/** Is (u, v) metal? u runs from the ring to the tip, v to the right of it; the ring is centred on (0, 0). */
function metal(k: KeyShape, u: number, v: number): boolean {
  const r = Math.hypot(u, v);
  if (k.ring === 'rund' && r <= 11 && r > 5) return true;
  if (k.ring === 'eckig' && Math.max(Math.abs(u), Math.abs(v)) <= 10 && Math.max(Math.abs(u), Math.abs(v)) > 5) return true;
  if (k.ring === 'herz') {
    const heart = (s: number) => {
      const x = v / s;
      const y = (u + 1) / s;
      return (x * x + y * y - 1) ** 3 - x * x * (-y) ** 3 < 0;
    };
    if (heart(9.4) && !heart(4.4)) return true;
  }
  const len = 11 + k.teeth.length * TOOTH + 3;
  if (u >= 9 && u <= len && Math.abs(v) <= 2) return true;
  const i = Math.floor((u - 11) / TOOTH);
  const t = k.teeth[i];
  if (t && u >= 11 && (u - 11) % TOOTH < TOOTH - 1.2) {
    const s = v * k.side;
    if (s > 0 && s <= 2 + t * 3) return true;
  }
  return false;
}

/** Quarter turns: ring to tip points right, down, left, up. */
const DIRS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
] as const;

export function drawKey(b: Buf, k: KeyShape, cx: number, cy: number, turn: number, paint: (edge: boolean, u: number, v: number) => number): void {
  const [dx, dy] = DIRS[turn];
  const half = (11 + k.teeth.length * TOOTH + 3 - 11) / 2;
  for (let y = -30; y <= 30; y++)
    for (let x = -30; x <= 30; x++) {
      // Along the key, and to its right as seen from the ring.
      const u = x * dx + y * dy + half;
      const v = -x * dy + y * dx;
      if (!metal(k, u, v)) continue;
      const edge = !metal(k, u - 1, v) || !metal(k, u, v - 1) || !metal(k, u + 1, v) || !metal(k, u, v + 1);
      px(b, cx + x, cy + y, paint(edge, u, v));
    }
}

const clayPaint = (edge: boolean): number => (edge ? C.BR1 : C.BR2);
const RING_NAME: Record<Ring, string> = { rund: 'runder Ring', eckig: 'eckiger Ring', herz: 'Herz als Ring' };

export function abdruckPanel(o: AbdruckOpts): PixelPanel {
  let round = o.round;
  let tried: number | null = null;
  let done = false;

  const print = () => PRINTS[round];
  const box = (i: number) => {
    const cols = print().keys.length === 4 ? 2 : 3;
    const w = Math.floor((W - 4) / cols);
    const h = 58;
    return { x: 2 + (i % cols) * w, y: CLAY_H + 2 + Math.floor(i / cols) * h, w: w - 2, h: h - 2 };
  };

  function clay(b: Buf, x: number, y: number, w: number, h: number): void {
    rect(b, x, y, w, h, C.VOID);
    dither(b, x + 1, y + 1, w - 2, h - 2, C.SALMON, C.OCHRE, 0.45);
    rect(b, x + 1, y + 1, w - 2, 1, C.PEACH);
    rect(b, x + 1, y + h - 2, w - 2, 1, C.BR3);
  }

  function key(b: Buf, k: Candidate, i: number, hot: boolean): void {
    const r = box(i);
    bevel(b, r.x, r.y, r.w, r.h, hot ? C.S4 : C.S3, hot ? C.S6 : C.S4, C.S2, C.VOID);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    drawKey(b, k, cx + 1, cy + 1, k.turn, () => C.S1);
    drawKey(b, k, cx, cy, k.turn, (edge, u, v) => (edge ? C.S6 : (u + v) % 9 < 2 ? C.WHITE : C.S9));
    // Struck number: this side faces up on every key.
    disc(b, r.x + 7, r.y + 7, 5, C.OCHRE);
    textC(b, String(i + 1), r.x + 8, r.y + 5, C.BR0);
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.BR0, C.S1, 0.55);
    clay(b, 2, 2, 100, CLAY_H - 4);
    drawKey(b, print().imprint, 52, 34, 0, clayPaint);
    textC(b, 'DER ALTE ABDRUCK', 52, 6, C.BR1);
    clay(b, 104, 2, 100, CLAY_H - 4);
    if (tried === null) textC(b, 'HIER PROBIEREN', 154, 30, C.BR3);
    else {
      drawKey(b, mirror(print().keys[tried]), 154, 34, 0, clayPaint);
      textC(b, `SCHLÜSSEL ${tried + 1}`, 154, 6, C.BR1);
      frame(b, 104, 2, 100, CLAY_H - 4, done ? C.MINT : C.RED);
    }
    print().keys.forEach((k, i) => key(b, k, i, focus === `k.${i}`));
    if (tried !== null) {
      const r = box(tried);
      frame(b, r.x, r.y, r.w, r.h, done ? C.MINT : C.RED);
    }
    if (focus?.startsWith('k.')) {
      const r = box(+focus.slice(2));
      frame(b, r.x, r.y, r.w, r.h, C.WHITE);
    }
  }

  function hits(): Hit[] {
    return print().keys.map((k, i) => {
      const r = box(i);
      return { id: `k.${i}`, ...r, label: `Schlüssel ${i + 1}: ${RING_NAME[k.ring]}, Zähne vom Ring zur Spitze ${k.teeth.join(' ')}, sie zeigen vom Ring aus nach ${k.side === 1 ? 'rechts' : 'links'}`, disabled: done, onClick: () => press(i) };
    });
  }

  function press(i: number): void {
    if (done) return;
    tried = i;
    if (i !== answer(print())) {
      o.sfx('thud', { volume: 0.5 });
      o.onWrong();
      panel.update();
      return;
    }
    done = true;
    o.sfx('solved', { volume: 0.7 });
    panel.update();
    window.setTimeout(
      () => {
        if (round === PRINTS.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        tried = null;
        done = false;
        o.onChange(round);
        panel.update();
      },
      o.reducedMotion ? 500 : 1500,
    );
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [['Die beiden Abdrücke sind gleich. Das ist er!', 'ok']];
    if (tried === null) return ['Welcher Schlüssel hat den alten Abdruck gemacht? Tipp auf einen, dann drückst du ihn daneben in den Gips.'];
    const k = print().keys[tried];
    const p = print().imprint;
    const why =
      k.ring !== p.ring
        ? 'Schon der Ring sieht anders aus.'
        : k.teeth.join() !== p.teeth.join()
          ? 'Die Zähne kommen in einer anderen Reihenfolge.'
          : 'Die Zähne stimmen, aber sie zeigen auf die falsche Seite.';
    return [[`Schlüssel ${tried + 1} macht einen anderen Abdruck. ${why}`, 'err'], 'Vergleich die beiden Abdrücke oben und such weiter.'];
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Drück deine linke Hand in Schnee: Der Abdruck sieht aus wie eine rechte. Genauso ist es hier. Ein Schlüssel, der genau aussieht wie der Abdruck, ist also gerade der falsche.';
    if (stage === 2) return 'Fahr mit dem Finger immer vom Ring zur Spitze. Zeigen die Zähne im Abdruck dabei nach rechts, müssen sie am Schlüssel nach links zeigen. Wie der Schlüssel auf dem Tisch liegt, ist egal.';
    return `Es ist Schlüssel ${answer(print()) + 1}.`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'abdruck',
    tag: '◤ SCHLÜSSELKUNDE',
    title: () => TITLE[round],
    aria: 'Schlüsselkunde: den Schlüssel finden, der den Abdruck gemacht hat',
    w: W,
    h: H,
    goal: () => 'Finde den Schlüssel, der den alten Abdruck gemacht hat.',
    steps: () => ['Oben links ist ein alter Abdruck im Gips. Unten liegen Schlüssel, alle mit der Nummer nach oben.', 'Beim Abdrücken wird der Schlüssel umgedreht. Links und rechts sind im Abdruck also vertauscht.', 'Tipp auf einen Schlüssel, um ihn auszuprobieren. Raten kostet nichts.'],
    draw,
    hits,
    readout,
    actions: () => [],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    finishing: () => done,
  });
  return panel;
}
