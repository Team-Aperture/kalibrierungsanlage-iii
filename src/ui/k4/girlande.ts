/**
 * Voluntary: „Die Girlande“. Pennants that say one word from the front and another one from
 * behind. The letters are picked from a little heap; both sides are always shown.
 */

import { C } from '../../art/palette';
import { passtWort, rueck, seitenverkehrt, WIMPEL } from '../../game/puzzles/k4/girlande';
import { check, dither, frame, line, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { big, helpOf, type BoardOpts } from '../k2/draw';

export interface GirlandeOpts extends BoardOpts {
  round: number;
  onChange: (round: number) => void;
  onSolved: () => void;
}

const W = 206;
const H = 150;
const PW = 23;
const PH = 27;
const VY = 14;
const HY = 63;
const SY = 104;
const FARBEN = [C.RED, C.AMBER, C.G2, C.CYAN, C.SALMON];

export function girlandePanel(o: GirlandeOpts): PixelPanel {
  let round = Math.min(o.round, WIMPEL.length - 1);
  /** For every pennant the place in the heap its letter came from. */
  let da: Array<number | null> = [];
  let done = false;
  /** Timers of this board. They end with it, however it is closed. */
  const timers: number[] = [];
  const spaeter = (fn: () => void, ms: number): void => void timers.push(window.setTimeout(fn, ms));
  const w = () => WIMPEL[round];
  const frisch = (): void => {
    da = [...w().wort].map(() => null);
  };
  frisch();

  const px0 = () => Math.floor((W - w().wort.length * PW) / 2);
  const wort = () => da.map((i) => (i === null ? '_' : w().vorrat[i])).join('');
  const sx0 = () => Math.floor((W - w().vorrat.length * 20) / 2);

  function wimpel(b: Buf, x: number, y: number, c: string, farbe: number, hinten: boolean, focus: boolean): void {
    for (let j = 0; j < PH; j++) {
      const ein = Math.max(0, Math.round((j - 14) * 0.78));
      for (let i = ein; i < PW - 2 - ein; i++) {
        const rand = i === ein || i === PW - 3 - ein || j === 0;
        px(b, x + i, y + j, rand ? C.VOID : hinten ? ((i + j) % 5 === 0 ? C.S9 : C.PEACH) : farbe);
      }
    }
    if (c !== '_') big(b, c, x + 8, y + 4, hinten ? C.BR1 : farbe === C.RED || farbe === C.G2 ? C.WHITE : C.VOID, 2);
    if (focus) frame(b, x - 1, y - 1, PW, 17, C.WHITE);
  }

  function reihe(b: Buf, y: number, hinten: boolean, focus: string | null): void {
    line(b, 0, y - 5, px0(), y, C.S9);
    line(b, px0(), y, W - px0(), y, C.S9);
    line(b, W - px0(), y, W, y - 5, C.S9);
    const n = w().wort.length;
    for (let i = 0; i < n; i++) {
      const p = hinten ? n - 1 - i : i;
      const c = da[p] === null ? '_' : w().vorrat[da[p]!];
      wimpel(b, px0() + i * PW + 1, y, c, FARBEN[(p + round) % FARBEN.length], hinten, focus === `${hinten ? 'h' : 'v'}.${p}`);
    }
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    dither(b, 0, 0, W, 46, C.S2, C.S3, 0.4);
    dither(b, 0, 46, W, 50, C.BR0, C.BR1, 0.5);
    rect(b, 0, 46, W, 1, C.BR3);
    rect(b, 0, 95, W, 1, C.VOID);
    text(b, 'VON VORN', 3, 2, done ? C.MINT : C.S10);
    text(b, 'VON HINTEN', 3, 50, done ? C.MINT : C.OCHRE);
    if (done) {
      check(b, 38, 1, C.MINT);
      check(b, 46, 49, C.MINT);
    }
    reihe(b, VY, false, focus);
    reihe(b, HY, true, focus);
    dither(b, 0, 96, W, H - 96, C.VOID, C.S1, 0.5);
    [...w().vorrat].forEach((c, i) => {
      const x = sx0() + i * 20;
      const weg = da.includes(i);
      rect(b, x + 1, SY, 18, 18, C.VOID);
      if (weg) {
        frame(b, x + 1, SY, 18, 18, C.S3);
        return;
      }
      rect(b, x + 2, SY + 1, 16, 16, C.PEACH);
      rect(b, x + 2, SY + 15, 16, 2, C.OCHRE);
      big(b, c, x + 7, SY + 4, C.VOID, 2);
      if (focus === `s.${i}`) frame(b, x + 1, SY, 18, 18, C.WHITE);
    });
    // How far the garland has got.
    WIMPEL.forEach((q, i) => {
      const x = 8 + i * 32;
      const fertig = i < round || (i === round && done);
      textC(b, fertig ? q.wort : i === round ? '...' : '-', x + 15, H - 14, fertig ? C.MINT : i === round ? C.AMBER : C.S5);
      rect(b, x + 3, H - 6, 25, 1, fertig ? C.MINT : i === round ? C.AMBER : C.S4);
    });
  }

  function pruefe(): void {
    if (da.includes(null)) return;
    if (!passtWort(w(), wort())) {
      o.sfx('deny', { volume: 0.45 });
      return;
    }
    done = true;
    o.sfx('solved', { volume: 0.6 });
    spaeter(
      () => {
        if (round === WIMPEL.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        done = false;
        help.fresh();
        frisch();
        o.onChange(round);
        panel.update();
      },
      o.reducedMotion ? 1400 : 1900,
    );
  }

  function nimm(i: number): void {
    const frei = da.indexOf(null);
    if (frei < 0 || da.includes(i)) return;
    da[frei] = i;
    o.sfx('klack', { volume: 0.5 });
    pruefe();
    panel.update();
  }

  function zurueck(p: number): void {
    if (da[p] === null) return;
    da[p] = null;
    o.sfx('click', { volume: 0.5 });
    panel.update();
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [[w().wort === rueck(w().wort) ? `Vorn ${w().wort} und hinten auch ${w().wort}. Immer eben.` : `Vorn ${w().wort}, hinten ${rueck(w().wort)}. Passt!`, 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [`Von vorn: ${w().vorn}`, `Von hinten: ${w().hinten}`];
    if (!da.includes(null)) out.push([seitenverkehrt(w(), wort()) ? `${wort()} ist das Wort für hinten. Häng es andersherum auf.` : `${wort()} passt nicht zum Hinweis für vorn.`, 'err']);
    return out;
  }

  const hits = (): Hit[] => [
    ...[...w().wort].flatMap((_, p) =>
      (['v', 'h'] as const).map(
        (s): Hit => ({
          id: `${s}.${p}`,
          x: px0() + (s === 'v' ? p : w().wort.length - 1 - p) * PW,
          y: s === 'v' ? VY - 1 : HY - 1,
          w: PW,
          h: PH,
          label: `${s === 'v' ? 'Von vorn' : 'Von hinten'}, Wimpel ${p + 1}: ${da[p] === null ? 'leer' : w().vorrat[da[p]!]}`,
          disabled: done || da[p] === null,
          onClick: () => zurueck(p),
        }),
      ),
    ),
    ...[...w().vorrat].flatMap((c, i): Hit[] => (da.includes(i) ? [] : [{ id: `s.${i}`, x: sx0() + i * 20, y: SY - 1, w: 20, h: 20, label: `Buchstabe ${c}`, disabled: done || !da.includes(null), onClick: () => nimm(i) }])),
  ];

  const help = helpOf(o, (stage) => [`Das Wort vorn fängt mit ${w().wort[0]} an.`, `Vorn hört es mit ${w().wort[w().wort.length - 1]} auf. Von hinten ist das der erste Buchstabe.`, `Vorn: ${w().wort}. Hinten: ${rueck(w().wort)}.`][stage - 1]);
  const panel = pixelPanel({
    id: 'girlande',
    tag: '◤ DIE GIRLANDE',
    title: () => `WORT ${round + 1} VON ${WIMPEL.length}`,
    aria: 'Wörter finden, die von hinten etwas anderes bedeuten',
    w: W,
    h: H,
    goal: () => 'Finde ein Wort, das von vorn und von hinten passt.',
    steps: () => ['Tipp unten auf die Buchstaben. Sie kommen der Reihe nach auf die Wimpel.', 'Oben steht das Wort von vorn, darunter dasselbe von hinten.', 'Tipp auf einen Wimpel, um seinen Buchstaben wieder herunterzunehmen.'],
    draw,
    hits,
    readout,
    actions: () => [
      {
        id: 'leeren',
        label: 'Alle abnehmen',
        disabled: done || da.every((x) => x === null),
        onClick: () => {
          frisch();
          o.sfx('thud', { volume: 0.4 });
          panel.update();
        },
      },
    ],
    help,
    exact: true,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    finishing: () => done,
  });
  // However the board goes away (its own button, Esc, or the main menu closing everything): nothing of it runs on.
  const destroy = panel.destroy;
  panel.destroy = () => {
    timers.forEach((t) => window.clearTimeout(t));
    destroy();
  };
  return panel;
}
