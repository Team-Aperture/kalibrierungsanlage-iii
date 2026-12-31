/**
 * RÄTSEL 2 „Der Knick“: above the complaint as it was typed, with the strip that will
 * disappear; below the same page folded. The two folds can be dragged, tapped along with
 * the buttons, or moved with the arrow keys.
 */

import { C } from '../../art/palette';
import { BESCHWERDEN, clampFold, folded, isSolved, linesOk, solution, width } from '../../game/puzzles/k0/knick';
import { arrowHead, check, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { helpOf, type BoardOpts } from '../k2/draw';
import { boardTimers, zeichen } from './draw';

const W = 206;
const H = 138;
/** Every typed character takes this many pixels, like on a typewriter. */
const CW = 5;
const PAPER_Y = 14;

export interface KnickOpts extends BoardOpts {
  round: number;
  a: number;
  b: number;
  onChange: (round: number, a: number, b: number) => void;
  onSolved: () => void;
}

export function knickPanel(o: KnickOpts): PixelPanel {
  let round = o.round;
  let f: [number, number] = [o.a, o.b];
  /** The fold the keys and the buttons in the middle belong to. */
  let sel: 'a' | 'b' = 'a';
  let done = false;
  let closing = done ? 1 : 0;
  /** The beat after the last fold: its timers stop with the board (see boardTimers). */
  const uhr = boardTimers();

  const n = () => BESCHWERDEN[round];
  const ROW = () => (n().rows.length > 3 ? 9 : 11);
  const x0 = () => Math.floor((W - width(n()) * CW) / 2);
  const paperH = () => 20 + n().rows.length * ROW();
  const lowY = () => PAPER_Y + paperH() + 14;
  const paper = () => (n().farbe === 'gelb' ? { hell: C.AMBER, mitte: C.OCHRE, tief: C.BR4, ink: C.BR0, blass: C.BR2 } : { hell: C.S10, mitte: C.S9, tief: C.S7, ink: C.S2, blass: C.S5 });
  const colX = (c: number) => x0() + c * CW - 1;

  const typed = (b: Buf, s: string, x: number, y: number, c: number | ((i: number) => number)): void => {
    [...s].forEach((ch, i) => ch !== ' ' && text(b, ch, x + i * CW, y, typeof c === 'number' ? c : c(i)));
  };

  function draw(b: Buf, t: number, focus: string | null): void {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px(b, x, y, (x * 7 + y * 3) % 23 < 2 ? C.BR1 : C.BR0);
    const p = paper();
    const w = width(n()) * CW + 10;
    const x = x0() - 5;
    // The page as it was handed in.
    sheet(b, x, PAPER_Y, w, paperH());
    zeichen(b, 'brief', x + 4, PAPER_Y + 4, p.tief);
    text(b, `NR. ${n().nr} · ${n().von}`, x + 15, PAPER_Y + 5, p.tief);
    const [a, z] = f;
    // The strip that will vanish.
    for (let yy = PAPER_Y; yy < PAPER_Y + paperH(); yy++)
      for (let xx = colX(a); xx < colX(z); xx++) if ((xx + yy) % 4 === 0) px(b, xx, yy, p.tief);
      else if (b.d[yy * W + xx] === p.hell) px(b, xx, yy, p.mitte);
    for (let r = 0; r < n().rows.length; r++) typed(b, n().rows[r], x0(), PAPER_Y + 17 + r * ROW(), (i) => (i >= a && i < z ? p.blass : p.ink));
    for (const k of ['a', 'b'] as const) handle(b, k, t);

    // The same page with the strip folded behind.
    const cut = (z - a) * CW;
    const y0 = lowY();
    const shown = w - cut;
    const lx = Math.floor((W - shown) / 2);
    textC(b, 'GEKNICKT:', W / 2, y0 - 8, C.S8);
    sheet(b, lx, y0, shown, paperH() - 10);
    const ok = linesOk(n(), a, z);
    const crease = lx + 5 + a * CW - 1;
    rect(b, crease, y0, 1, paperH() - 10, p.tief);
    rect(b, crease + 1, y0, 1, paperH() - 10, C.WHITE);
    folded(n(), a, z).forEach((line, r) => {
      const y = y0 + 7 + r * ROW();
      typed(b, line, lx + 5, y, p.ink);
      if (ok[r]) check(b, lx + shown + 3, y - 1, C.MINT);
    });
    if (done) {
      const g = o.reducedMotion ? 1 : (closing = Math.min(1, closing + 0.05));
      frame(b, lx - 2, y0 - 2, shown + 4, paperH() - 6, C.MINT);
      rect(b, lx, y0 + paperH() - 6, Math.round(shown * g), 1, C.MINT);
    }
    if (focus?.startsWith('f.')) {
      const h2 = hits().find((q) => q.id === focus);
      if (h2) frame(b, h2.x, h2.y, h2.w, h2.h, C.WHITE);
    }
  }

  function sheet(b: Buf, x: number, y: number, w: number, h: number): void {
    const p = paper();
    rect(b, x + 2, y + 2, w, h, C.VOID);
    rect(b, x, y, w, h, p.hell);
    rect(b, x, y, w, 1, C.WHITE);
    rect(b, x, y + h - 1, w, 1, p.mitte);
    rect(b, x + w - 1, y, 1, h, p.mitte);
  }

  function handle(b: Buf, k: 'a' | 'b', t: number): void {
    const x = colX(k === 'a' ? f[0] : f[1]);
    const on = sel === k && !done;
    const c = on ? C.RED : C.RED_D;
    for (let y = PAPER_Y - 1; y < PAPER_Y + paperH() + 1; y++) if (on || y % 3) px(b, x, y, c);
    const lift = on && !o.reducedMotion ? Math.round((Math.sin(t / 260) + 1) / 2) : 0;
    const gx = grip(k);
    rect(b, gx - 5, 1 - lift + 1, 11, 9, C.VOID);
    rect(b, gx - 4, 1 - lift + 2, 9, 7, on ? C.RED : C.S5);
    textC(b, k === 'a' ? '1' : '2', gx + 1, 1 - lift + 3, C.WHITE);
    // The grip sits beside the fold when the two are close together.
    for (let q = 0; q <= Math.abs(gx - x); q++) px(b, Math.min(gx, x) + q, 11, c);
    rect(b, x, 11, 1, 3, c);
    arrowHead(b, x, PAPER_Y + paperH(), 0, -1, c, 3);
  }

  /** Grips never overlap, however close the folds are. */
  function grip(k: 'a' | 'b'): number {
    const xa = colX(f[0]);
    const xb = colX(f[1]);
    const gap = Math.max(0, 30 - (xb - xa));
    const a = Math.max(14, Math.min(W - 44, xa - Math.floor(gap / 2)));
    return k === 'a' ? a : Math.min(W - 14, Math.max(a + 30, xb));
  }

  function hits(): Hit[] {
    return (['a', 'b'] as const).map((k) => ({
      id: `f.${k}`,
      x: grip(k) - 13,
      y: 0,
      w: 27,
      h: 14,
      label: `${k === 'a' ? 'Falz 1, links' : 'Falz 2, rechts'}: nach Zeichen ${k === 'a' ? f[0] : f[1]}. Mit den Pfeiltasten verschieben.`,
      pressed: sel === k,
      disabled: done,
      onClick: () => {
        sel = k;
        o.sfx('click', { volume: 0.4 });
        panel.update();
      },
    }));
  }

  function put(k: 'a' | 'b', to: number, quiet = false): void {
    if (done) return;
    const next = k === 'a' ? clampFold(n(), to, f[1], 'a') : clampFold(n(), f[0], to, 'b');
    if (next[0] === f[0] && next[1] === f[1]) return;
    f = next;
    if (!quiet) o.sfx('type', { volume: 0.5 });
    o.onChange(round, f[0], f[1]);
    if (isSolved(n(), f[0], f[1])) finish();
    panel.update();
  }
  const nudge = (k: 'a' | 'b', by: number): void => {
    sel = k;
    put(k, (k === 'a' ? f[0] : f[1]) + by);
    panel.update();
  };

  function finish(): void {
    done = true;
    closing = 0;
    drag = null;
    o.sfx('paper', { volume: 0.7 });
    uhr.later(() => o.sfx('solved', { volume: 0.7 }), o.reducedMotion ? 0 : 500);
    uhr.later(
      () => {
        if (round === BESCHWERDEN.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        f = [...BESCHWERDEN[round].start];
        sel = 'a';
        done = false;
        o.onChange(round, f[0], f[1]);
        panel.update();
      },
      o.reducedMotion ? 2200 : 3200,
    );
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const read = n().reads.join(' / ');
    if (done) return [[`„${read}“`, 'ok']];
    const ok = linesOk(n(), f[0], f[1]);
    const good = ok.filter(Boolean).length;
    const out: Array<string | [string, 'ok' | 'err']> = [`Der Streifen dazwischen ist ${f[1] - f[0]} Zeichen breit. Ausgewählt ist Falz ${sel === 'a' ? '1 (links)' : '2 (rechts)'}.`];
    if (good) out.push([`${good} von ${ok.length} Zeilen ${good === 1 ? 'ergibt' : 'ergeben'} schon einen Sinn. Es müssen alle auf einmal sein.`, 'ok']);
    else out.push('Noch ergibt keine Zeile einen Sinn.');
    return out;
  }

  function helpText(stage: number): string {
    const [a, z] = solution(n());
    if (stage === 1)
      return [
        'Zwischen den beiden Falzen verschwindet in jeder Zeile derselbe Streifen. Such dir ein einziges Wort, das ohne ein paar Buchstaben etwas ganz anderes heißt. Hier gibt es vier davon, und sie stehen alle untereinander.',
        'Such dir zuerst eine Zeile aus. In der zweiten steckt ganz hinten ein kurzes Wort, das zu einer Lampe passt. Du musst nur alles davor loswerden, bis auf DAS.',
        'Diesmal ist der Zettel eine Auskunft: Wo ist etwas? Ganz vorn steht jedes Mal schon der Anfang des Satzes. Ganz hinten steht das Ende.',
      ][round];
    if (stage === 2)
      return [
        'Was bleibt von UNFREUNDLICH übrig, wenn vorn zwei Buchstaben fehlen? Und von UNPÜNKTLICH?',
        'Zeile 2 soll am Ende DAS LICHT heißen. Der erste Falz sitzt also kurz hinter DAS, der zweite direkt vor den letzten fünf Buchstaben.',
        'Zeile 1 soll am Ende DER SCHLÜSSEL heißen. Der erste Falz sitzt also kurz hinter DER, der zweite direkt vor SCHLÜSSEL.',
      ][round];
    const move = (name: string, from: number, to: number) => (from === to ? `${name} sitzt schon richtig.` : `Schieb ${name} noch ${Math.abs(to - from)} Zeichen nach ${to < from ? 'links' : 'rechts'}.`);
    return `${move('Falz 1', f[0], a)} ${move('Falz 2', f[1], z)}`;
  }

  // Dragging a fold directly on the page.
  let drag: 'a' | 'b' | null = null;
  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'knick',
    tag: '◤ BESCHWERDE',
    title: () => `NR. ${n().nr} VON 112`,
    aria: 'Beschwerde: zwei Falze so legen, dass ein neuer Text entsteht',
    w: W,
    h: H,
    goal: () => (round === 0 ? 'Übung: Knick den Zettel so, dass in allen vier Zeilen plötzlich etwas Nettes steht.' : 'Knick den Zettel so, dass aus allen drei Zeilen zusammen ein neuer Satz wird.'),
    steps: () => [
      'Zieh die roten Falze 1 und 2 über das Papier. Oder nimm die Knöpfe oder die Pfeiltasten.',
      'Alles zwischen den Falzen verschwindet beim Knicken, und zwar in jeder Zeile an derselben Stelle.',
      'Unten siehst du sofort, was übrig bleibt. Ein Haken heißt: Diese Zeile stimmt.',
    ],
    draw,
    hits,
    readout,
    actions: () => [
      { id: 'a.l', label: '◀ 1', aria: 'Falz 1 nach links', group: 'board' as const, disabled: done || f[0] <= 0, onClick: () => nudge('a', -1) },
      { id: 'a.r', label: '1 ▶', aria: 'Falz 1 nach rechts', group: 'board' as const, disabled: done || f[0] >= f[1] - 1, onClick: () => nudge('a', 1) },
      { id: 'b.l', label: '◀ 2', aria: 'Falz 2 nach links', group: 'board' as const, disabled: done || f[1] <= f[0] + 1, onClick: () => nudge('b', -1) },
      { id: 'b.r', label: '2 ▶', aria: 'Falz 2 nach rechts', group: 'board' as const, disabled: done || f[1] >= width(n()), onClick: () => nudge('b', 1) },
    ],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion,
    finishing: () => done,
    onArrow: (d) => {
      if (done) return;
      if (d === 'up' || d === 'down') {
        sel = sel === 'a' ? 'b' : 'a';
        o.sfx('click', { volume: 0.4 });
        panel.update();
      } else nudge(sel, d === 'left' ? -1 : 1);
    },
  });

  uhr.bind(panel);

  const canvas = panel.el.querySelector('canvas')!;
  canvas.style.touchAction = 'none';
  canvas.style.cursor = 'ew-resize';
  const column = (e: PointerEvent): number => {
    const r = canvas.getBoundingClientRect();
    return Math.round((((e.clientX - r.left) / r.width) * W - x0() + 1) / CW);
  };
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const y = ((e.clientY - r.top) / r.height) * H;
    if (done || y > lowY() - 6) return;
    e.preventDefault();
    const c = column(e);
    drag = Math.abs(c - f[0]) < Math.abs(c - f[1]) || (Math.abs(c - f[0]) === Math.abs(c - f[1]) && c < f[0]) ? 'a' : 'b';
    sel = drag;
    canvas.setPointerCapture(e.pointerId);
    put(drag, c);
    panel.update();
  });
  canvas.addEventListener('pointermove', (e) => drag && put(drag, column(e)));
  for (const end of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) canvas.addEventListener(end, () => (drag = null));
  // Saved in the beat between the last fold and its booking (a reload just then): the page reads right already. The
  // board goes on from there instead of showing a tick on every line and waiting for a fold that is already made.
  if (isSolved(n(), f[0], f[1])) {
    finish();
    panel.update();
  }
  return panel;
}
