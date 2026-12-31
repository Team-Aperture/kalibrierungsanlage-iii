/**
 * RÄTSEL 5 „Vier-Augen-Schloss“: a square of pins and the peepholes around it. Tapping a
 * peephole shows what the eye behind it really sees, so the rule explains itself.
 */

import { C } from '../../art/palette';
import { emptyPins, isOpen, LOCKS, seen, sight, solutions, trouble, type Pins, type Side } from '../../game/puzzles/k2/stifte';
import { bevel, check, cross, dither, frame, pixelPanel, px, rect, text, type Action, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { big, bigC, disc, helpOf, zahl, type BoardOpts } from './draw';

const W = 206;
const H = 206;
const EDGE = 29;

export interface StifteOpts extends BoardOpts {
  round: number;
  pins: Pins;
  notes: number[];
  onChange: (round: number, pins: Pins, notes: number[]) => void;
  onSolved: () => void;
}

const TITLE = ['ÜBUNG: DREI STIFTE', 'INNERER RING', 'ÄUSSERER RING'];
const EYE = ['...#####...', '.##.....##.', '#...ooo...#', '#...oeo...#', '#...ooo...#', '.##.....##.', '...#####...'];
const WHO: Record<Side, string> = { left: 'H1', right: 'HATZZ', top: 'Du', bottom: 'Du' };
const FROM: Record<Side, string> = { left: 'von links', right: 'von rechts', top: 'von oben', bottom: 'von unten' };
const COL: Record<Side, number> = { left: C.AMBER, right: C.MINT, top: C.SALMON, bottom: C.SALMON };

export function stiftePanel(o: StifteOpts): PixelPanel {
  let round = o.round;
  let pins = o.pins.slice();
  let notes = o.notes.slice();
  let sel = Math.max(0, pins.indexOf(0));
  let eye: { side: Side; k: number } | null = null;
  let pencil = false;
  let done = false;
  let undo: Array<{ pins: Pins; notes: number[] }> = [];

  const lock = () => LOCKS[round];
  const size = () => Math.floor((W - EDGE * 2) / lock().n);
  const x0 = () => Math.round((W - size() * lock().n) / 2);
  const y0 = () => Math.round((H - size() * lock().n) / 2);
  const cell = (i: number) => ({ x: x0() + (i % lock().n) * size(), y: y0() + Math.floor(i / lock().n) * size() });
  const spot = (side: Side, k: number) => {
    const s = size();
    const n = lock().n;
    if (side === 'left' || side === 'right') return { x: side === 'left' ? x0() - EDGE : x0() + s * n, y: y0() + k * s, w: EDGE, h: s };
    return { x: x0() + k * s, y: side === 'top' ? y0() - EDGE : y0() + s * n, w: s, h: EDGE };
  };
  const where = (side: Side, k: number) => (side === 'left' || side === 'right' ? `Reihe ${k + 1}` : `Spalte ${k + 1}`);

  function draw(b: Buf, _t: number, focus: string | null): void {
    const l = lock();
    const s = size();
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.2);
    // The round door around the square of pins.
    disc(b, W / 2, H / 2, W / 2 + 2, (_x, _y, d) => (d > W / 2 - 1 ? C.S5 : d > W / 2 - 4 ? C.S3 : 255));
    const bad = trouble(l, pins);
    const view = eye ? sight(l.n, eye.side, eye.k) : [];
    const lit = new Set<number>();
    if (eye) {
      let max = 0;
      for (const i of view)
        if (pins[i] > max) {
          max = pins[i];
          lit.add(i);
        }
    }
    rect(b, x0() - 2, y0() - 2, s * l.n + 4, s * l.n + 4, C.VOID);
    for (let i = 0; i < l.n * l.n; i++) {
      const c = cell(i);
      const inView = view.includes(i);
      bevel(b, c.x, c.y, s, s, inView ? C.S5 : C.S3, inView ? C.S7 : C.S4, C.S2, C.VOID);
      const v = pins[i];
      const twin = bad.twins.includes(i);
      if (v) {
        const dark = eye && inView && !lit.has(i);
        const on = eye && lit.has(i);
        const col = twin ? C.RED : on ? COL[eye!.side] : dark ? C.S4 : C.S9;
        // Number on the left, the pin itself on the right: as tall as its number.
        const step = Math.floor((s - 8) / l.n);
        const bx = c.x + s - 12;
        const by = c.y + s - 4;
        big(b, String(v), c.x + 4 + Math.round((s - 29) / 4), c.y + Math.round((s - 10) / 2), dark ? C.S6 : twin ? C.SALMON : C.WHITE);
        rect(b, bx - 1, by - v * step - 1, 9, v * step + 2, C.VOID);
        for (let k = 0; k < v; k++) {
          rect(b, bx, by - (k + 1) * step, 7, step - 1, col);
          rect(b, bx, by - (k + 1) * step, 1, step - 1, dark ? C.S5 : C.WHITE);
          rect(b, bx + 5, by - (k + 1) * step, 2, step - 1, dark ? C.S3 : twin ? C.RED_D : C.S7);
        }
      } else if (notes[i]) {
        for (let v2 = 1; v2 <= l.n; v2++) if (notes[i] & (1 << v2)) text(b, String(v2), c.x + 4 + ((v2 - 1) % 3) * Math.floor((s - 6) / 3), c.y + 5 + Math.floor((v2 - 1) / 3) * Math.floor((s - 6) / 2), C.CYAN);
      } else disc(b, c.x + s / 2 - 0.5, c.y + s / 2 - 0.5, 3, C.S1);
      if (sel === i && !eye) {
        frame(b, c.x, c.y, s, s, C.CYAN);
        frame(b, c.x + 1, c.y + 1, s - 2, s - 2, C.CYAN);
      }
    }
    for (const side of ['left', 'right', 'top', 'bottom'] as Side[])
      l.sees[side].forEach((n, k) => {
        const r = spot(side, k);
        const cx = Math.round(r.x + r.w / 2);
        const cy = Math.round(r.y + r.h / 2);
        if (!n) {
          // Blind: just a screw head.
          disc(b, cx, cy, 3, C.S4);
          px(b, cx - 1, cy, C.S2);
          px(b, cx + 1, cy, C.S2);
          px(b, cx, cy, C.S2);
          return;
        }
        const on = eye?.side === side && eye.k === k;
        bevel(b, cx - 13, cy - 13, 26, 26, on ? C.S6 : C.S2, on ? C.S8 : C.S4, C.S1, on ? COL[side] : C.S5);
        EYE.forEach((row, j) => [...row].forEach((ch, i) => ch !== '.' && px(b, cx - 6 + i, cy - 10 + j, ch === '#' ? C.S9 : ch === 'e' ? C.VOID : COL[side])));
        const line = sight(l.n, side, k).map((i) => pins[i]);
        const full = line.every(Boolean);
        bigC(b, String(n), cx + (full ? -5 : 0), cy + 1, C.WHITE);
        if (full) (seen(line) === n ? check : cross)(b, cx + 2, cy + 3);
      });
    // Whose side is whose.
    text(b, 'H1', 3, 3, C.AMBER);
    text(b, 'HATZZ', W - 22, 3, C.MINT);
    text(b, 'DU', 3, H - 8, C.SALMON);
    if (focus) {
      const f = hits().find((x) => x.id === focus);
      if (f) frame(b, f.x, f.y, f.w, f.h, C.WHITE);
    }
    if (done) frame(b, x0() - 2, y0() - 2, s * l.n + 4, s * l.n + 4, C.MINT);
  }

  function hits(): Hit[] {
    const l = lock();
    const s = size();
    const out: Hit[] = pins.map((v, i) => {
      const c = cell(i);
      return { id: `c.${i}`, x: c.x, y: c.y, w: s, h: s, label: `Reihe ${Math.floor(i / l.n) + 1}, Spalte ${(i % l.n) + 1}: ${v ? `Höhe ${v}` : 'leer'}`, pressed: sel === i && !eye, disabled: done, onClick: () => tap(i) };
    });
    for (const side of ['left', 'right', 'top', 'bottom'] as Side[])
      l.sees[side].forEach((n, k) => {
        if (!n) return;
        const r = spot(side, k);
        out.push({
          id: `e.${side}.${k}`,
          ...r,
          label: `Guckloch ${WHO[side]}, ${where(side, k)} ${FROM[side]}: sieht ${n}`,
          pressed: eye?.side === side && eye.k === k,
          disabled: done,
          onClick: () => {
            eye = eye?.side === side && eye.k === k ? null : { side, k };
            o.sfx('click', { volume: 0.5 });
            panel.update();
          },
        });
      });
    return out;
  }

  function tap(i: number): void {
    if (done) return;
    eye = null;
    sel = i;
    o.sfx('click', { volume: 0.4 });
    panel.update();
  }

  function set(v: number): void {
    if (done) return;
    eye = null;
    undo = [...undo.slice(-199), { pins: pins.slice(), notes: notes.slice() }];
    if (pencil && v) {
      if (pins[sel]) pins[sel] = 0;
      notes[sel] ^= 1 << v;
    } else {
      pins[sel] = pins[sel] === v ? 0 : v;
      if (!v) notes[sel] = 0;
    }
    o.sfx(pencil && v ? 'type' : 'tink', { volume: 0.5, rate: 0.7 + v * 0.1 });
    o.onChange(round, pins.slice(), notes.slice());
    if (isOpen(lock(), pins)) finish();
    panel.update();
  }

  function finish(): void {
    done = true;
    o.sfx('solved', { volume: 0.7 });
    window.setTimeout(
      () => {
        if (round === LOCKS.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        pins = emptyPins(lock());
        notes = emptyPins(lock());
        undo = [];
        sel = 0;
        done = false;
        o.onChange(round, pins.slice(), notes.slice());
        panel.update();
      },
      o.reducedMotion ? 500 : 1500,
    );
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const l = lock();
    if (done) return [['Alle Stifte stehen richtig. Es macht KLACK.', 'ok']];
    if (eye) {
      const n = l.sees[eye.side][eye.k];
      const line = sight(l.n, eye.side, eye.k).map((i) => pins[i]);
      const here = `${WHO[eye.side]} ${WHO[eye.side] === 'Du' ? 'guckst' : 'guckt'} hier ${FROM[eye.side]} durch ${where(eye.side, eye.k)} und ${WHO[eye.side] === 'Du' ? 'sollst' : 'soll'} ${n === 1 ? 'einen Stift' : `${zahl(n)} Stifte`} sehen.`;
      const s = seen(line);
      return [here, line.some(Boolean) ? `Gerade zu sehen: ${s === 1 ? 'einer' : zahl(s)}. Was dunkel ist, steckt hinter einem höheren Stift.` : 'Noch steht dort kein Stift.'];
    }
    const out: Array<string | [string, 'ok' | 'err']> = [];
    const bad = trouble(l, pins);
    if (bad.twins.length) out.push(['Zwei gleich hohe Stifte stehen in derselben Reihe oder Spalte (rot).', 'err']);
    for (const w of bad.wrong.slice(0, 2)) out.push([`${where(w.side, w.k)} ${FROM[w.side]}: Zu sehen ${w.sees === 1 ? 'ist einer' : `sind ${zahl(w.sees)}`}, es ${w.wants === 1 ? 'soll aber nur einer' : `sollen aber ${zahl(w.wants)}`} sein.`, 'err']);
    const left = pins.filter((v) => !v).length;
    if (!out.length) out.push(left ? `Noch ${zahl(left, 'ein')} ${left === 1 ? 'Loch ist' : 'Löcher sind'} leer. Gerade ausgewählt: Reihe ${Math.floor(sel / l.n) + 1}, Spalte ${(sel % l.n) + 1}.` : 'Fast!');
    if (pencil) out.push('Notizen sind an: Die Zahlen werden nur klein dazugeschrieben.');
    return out;
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Ein Stift verdeckt alles, was hinter ihm steht und niedriger ist. Steht 1, 3, 2, sieht man zwei Stifte: den ersten und den zweiten. Tipp auf ein Auge, dann siehst du genau das.';
    if (stage === 2)
      return [
        'Wer alle drei Stifte sieht, guckt auf eine Treppe: 1, 2, 3. Und wer nur einen sieht, hat den höchsten direkt vor der Nase.',
        'Fang bei den Einsen an. Du siehst in Spalte 1 von oben nur einen Stift, und HATZZ sieht in Reihe 3 von rechts auch nur einen. Direkt davor steht also jeweils die 4.',
        'Fang bei den Einsen an: In Spalte 3 steht oben die 5, in Reihe 3 steht rechts die 5. Danach die großen Zahlen: Wer viele Stifte sieht, braucht vorn niedrige. Eine 5 ganz vorn wäre dort das Ende der Aussicht.',
      ][round];
    const l = lock();
    const sol = solutions(l, 1)[0];
    const wrong = pins.findIndex((v, i) => v && v !== sol[i]);
    const i = wrong >= 0 ? wrong : pins.findIndex((v) => !v);
    if (i < 0) return 'Alles richtig!';
    return `${wrong >= 0 ? 'Ein Stift stimmt noch nicht: ' : ''}In Reihe ${Math.floor(i / l.n) + 1}, Spalte ${(i % l.n) + 1} gehört ein Stift der Höhe ${sol[i]}.`;
  }

  function actions(): Action[] {
    const n = lock().n;
    return [
      ...Array.from({ length: n }, (_, k) => ({ id: `n${k + 1}`, label: String(k + 1), key: String(k + 1), group: 'board' as const, aria: `Stift der Höhe ${k + 1} ${pencil ? 'notieren' : 'einsetzen'}`, disabled: done, onClick: () => set(k + 1) })),
      { id: 'n0', label: 'Leer', key: '0', group: 'board' as const, aria: 'Stift herausnehmen', disabled: done || (!pins[sel] && !notes[sel]), onClick: () => set(0) },
      {
        id: 'pencil',
        label: pencil ? 'Notizen: an' : 'Notizen: aus',
        key: 'N',
        disabled: done,
        onClick: () => {
          pencil = !pencil;
          o.sfx('click');
          panel.update();
        },
      },
      {
        id: 'undo',
        label: '↶ Rückgängig',
        key: 'U',
        disabled: done || !undo.length,
        onClick: () => {
          const u = undo.pop()!;
          pins = u.pins;
          notes = u.notes;
          o.sfx('click');
          o.onChange(round, pins.slice(), notes.slice());
          panel.update();
        },
      },
      {
        id: 'reset',
        label: 'Alles leeren',
        disabled: done || (pins.every((v) => !v) && notes.every((v) => !v)),
        onClick: () => {
          undo = [...undo.slice(-199), { pins: pins.slice(), notes: notes.slice() }];
          pins = emptyPins(lock());
          notes = emptyPins(lock());
          o.sfx('click');
          o.onChange(round, pins.slice(), notes.slice());
          panel.update();
        },
      },
    ];
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'stifte',
    tag: '◤ VIER-AUGEN-SCHLOSS',
    title: () => TITLE[round],
    aria: 'Vier-Augen-Schloss: Stifte so hoch stellen, dass jedes Guckloch die richtige Zahl sieht',
    w: W,
    h: H,
    goal: () => 'Stell die Stifte so, dass jedes Auge am Rand genau so viele Stifte sieht, wie daneben steht.',
    steps: () => [
      `In jeder Reihe und in jeder Spalte kommt jede Höhe von 1 bis ${lock().n} genau einmal vor.`,
      'Ein hoher Stift verdeckt alle niedrigeren dahinter. Die Zahl am Auge sagt, wie viele man von dort aus sehen soll.',
      'Such ein Loch aus und drück dann eine Zahl. Tipp auf ein Auge, um zu sehen, was es gerade sieht.',
    ],
    draw,
    hits,
    readout,
    actions,
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    finishing: () => done,
    // Moving with the arrow keys selects right away, so numbers can be typed at once.
    onFocus: (id) => {
      if (done || !id?.startsWith('c.') || !panel.el.querySelector('.kbd')) return;
      const i = +id.slice(2);
      if (i === sel && !eye) return;
      sel = i;
      eye = null;
      panel.update();
    },
  });
  // The last pin is saved at once, the open lock only a moment later. Whoever reloads in between
  // finds every pin in its place: the lock opens from there, and no pin has to be set again.
  if (isOpen(lock(), pins)) {
    finish();
    panel.update();
  }
  return panel;
}

