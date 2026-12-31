/**
 * RÄTSEL 5 „Zwei Seiten“: the same wall twice, from the front and from behind. Every board has a
 * letter on each side; whatever is touched lights up in both pictures, so that it is always
 * clear which back belongs to which front.
 */

import { C } from '../../art/palette';
import { bretter, fertig, hintenRichtig, liest, plaetze, tausche, vornRichtig, WAENDE, type Hang } from '../../game/puzzles/k4/zweiseiten';
import { check, dither, frame, pixelPanel, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { big, helpOf, type BoardOpts } from '../k2/draw';

export interface ZweiOpts extends BoardOpts {
  round: number;
  hang: Hang;
  /** Shows the old photo; the last round needs what is written on it. */
  foto?: () => void;
  onChange: (round: number, h: Hang) => void;
  onSolved: () => void;
}

const W = 206;
const TH = 19;
const H = 128;

/** What the back has to say in the end, right under the boards. The middle round keeps its sentence to itself. */
const ZIEL = ['HINTEN SOLL STEHEN: HALLO', 'HINTEN: EIN SATZ AUS DREI WÖRTERN', 'SOLL: NOCH EINE RUNDE MIT DIR ?'];

export function zweiPanel(o: ZweiOpts): PixelPanel {
  let round = o.round;
  let hang = o.hang.slice();
  let sel: number | null = null;
  let done = false;
  let note: string | [string, 'ok' | 'err'] | null = null;
  /** Timers of this board. They end with it, however it is closed. */
  const timers: number[] = [];
  const spaeter = (fn: () => void, ms: number): void => void timers.push(window.setTimeout(fn, ms));

  const w = () => WAENDE[round];
  const zeilen = () => w().vorn.length;
  /**
   * How wide a board is, in dots: as wide as the longest row of the round allows (17, 15 and 13), so that
   * a finger finds each one on a narrow phone. The fifteen letters of the big wall leave room for 13 only.
   */
  const tw = (): number => Math.min(17, Math.floor((W - 2) / Math.max(...w().vorn.map((r) => r.length))));
  /** The middle column of a board. */
  const mitte = (): number => (tw() - 1) >> 1;

  interface Platz {
    i: number;
    x: number;
    y: number;
    reihe: number;
  }
  /** Where every place is drawn, on the front or (mirrored) on the back. */
  function orte(hinten: boolean): Platz[] {
    const out: Platz[] = [];
    let at = 0;
    const hoehe = zeilen() * (TH + 2) - 2;
    const y0 = (hinten ? 63 : 0) + 11 + Math.floor((2 * (TH + 2) - 2 - hoehe) / 2);
    w().vorn.forEach((r, reihe) => {
      const n = r.length;
      const x0 = Math.floor((W - n * tw()) / 2);
      for (let k = 0; k < n; k++) out.push({ i: at + k, x: x0 + (hinten ? n - 1 - k : k) * tw(), y: y0 + reihe * (TH + 2), reihe });
      at += n;
    });
    return out;
  }

  /** Two boards that belong in each other's place, for the last help. */
  function tipp(): [number, number] | null {
    const b = bretter(w());
    const falsch = (i: number, k: number) => b[k].vorn !== b[i].vorn || b[k].hinten !== b[i].hinten;
    const i = hang.findIndex((k, q) => falsch(q, k));
    if (i < 0) return null;
    const passend = hang.map((k, q) => ({ k, q })).filter(({ k, q }) => q !== i && !falsch(i, k) && falsch(q, k));
    // Rather one that puts both boards right at once.
    const beide = passend.find(({ q }) => !falsch(q, hang[i]));
    return [i, (beide ?? passend[0]).q];
  }

  function tafel(b: Buf, p: Platz, hinten: boolean, focus: string | null): void {
    const brett = bretter(w())[hang[p.i]];
    const soll = bretter(w())[p.i];
    const c = hinten ? brett.hinten : brett.vorn;
    const falsch = !hinten && brett.vorn !== soll.vorn;
    const bg = hinten ? C.PEACH : falsch ? C.RED_D : p.reihe ? C.G0 : C.S3;
    const TW = tw();
    rect(b, p.x, p.y, TW, TH, C.VOID);
    rect(b, p.x, p.y, TW - 1, TH - 1, bg);
    rect(b, p.x, p.y, TW - 1, 1, hinten ? C.WHITE : falsch ? C.RED : p.reihe ? C.G2 : C.S6);
    // From behind, a green foot says: this letter is where it belongs. (Not in the round whose sentence is to be found.)
    if (hinten) rect(b, p.x, p.y + TH - 2, TW - 1, 1, round !== 1 && brett.hinten === soll.hinten ? C.G2 : C.OCHRE);
    rect(b, p.x + mitte(), p.y + 2, 1, 1, hinten ? C.RED : C.S9);
    if (c !== ' ') big(b, c, p.x + mitte() - 3, p.y + 6, hinten ? (p.reihe ? C.RED_D : C.VOID) : falsch ? C.WHITE : p.reihe ? C.MINT : C.WHITE, 2);
    const zeig = focus === `v.${p.i}` || focus === `h.${p.i}`;
    if (sel === p.i) {
      frame(b, p.x - 1, p.y - 1, TW + 1, TH + 1, C.WHITE);
      frame(b, p.x, p.y, TW - 1, TH - 1, C.AMBER);
    } else if (zeig) frame(b, p.x - 1, p.y - 1, TW + 1, TH + 1, C.WHITE);
    // Whatever has the same letter on the front can swap with the chosen board without the front changing.
    else if (sel !== null && !done && bretter(w())[hang[sel]].vorn === brett.vorn) frame(b, p.x - 1, p.y - 1, TW + 1, TH + 1, C.MINT);
    if (!done && help.stage() >= 3 && tipp()?.includes(p.i)) {
      frame(b, p.x - 1, p.y - 1, TW + 1, TH + 1, C.CYAN);
      rect(b, p.x + mitte() - 2, p.y - 2, 4, 2, C.CYAN);
    }
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    // The page from the front, the timber from behind.
    dither(b, 0, 0, W, 61, C.S1, C.S2, 0.35);
    dither(b, 0, 63, W, H - 63, C.BR0, C.BR1, 0.5);
    for (let r = 0; r < zeilen(); r++) {
      const y = orte(true).find((p) => p.reihe === r)!.y;
      rect(b, 0, y + 6, W, 5, C.BR2);
      rect(b, 0, y + 6, W, 1, C.BR3);
      rect(b, 0, y + 11, W, 1, C.VOID);
    }
    rect(b, 0, 61, W, 2, C.VOID);
    text(b, 'VON VORN', 3, 3, vornRichtig(w(), hang) ? C.MINT : C.SALMON);
    if (vornRichtig(w(), hang)) check(b, 38, 2, C.MINT);
    text(b, 'VON HINTEN', 3, 66, done ? C.MINT : C.OCHRE);
    if (done) check(b, 46, 65, C.MINT);
    text(b, 'ALLES LÄUFT ANDERSHERUM', W - 3 - 91, 66, C.BR3);
    textC(b, ZIEL[round], W / 2, H - 9, done ? C.MINT : C.PEACH);
    // Front and back of the same board belong together.
    const an = sel ?? (focus && /^[vh]\./.test(focus) ? Number(focus.slice(2)) : null);
    if (an !== null && !done) {
      const p = orte(false).find((q) => q.i === an)!;
      const q = orte(true).find((r) => r.i === an)!;
      const [x0, y0, x1, y1] = [p.x + mitte(), p.y + TH, q.x + mitte(), q.y - 1];
      for (let y = y0; y <= y1; y++) if (y % 3 < 2) rect(b, Math.round(x0 + ((x1 - x0) * (y - y0)) / Math.max(1, y1 - y0)), y, 1, 1, sel === an ? C.AMBER : C.S8);
    }
    for (const p of orte(false)) tafel(b, p, false, focus);
    for (const p of orte(true)) tafel(b, p, true, focus);
  }

  function finish(): void {
    done = true;
    spaeter(() => o.sfx('solved', { volume: 0.7 }), 350);
    spaeter(
      () => {
        if (round === WAENDE.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        hang = anfangsHang();
        done = false;
        note = null;
        o.onChange(round, hang);
        panel.update();
      },
      o.reducedMotion ? 2000 : 2800,
    );
  }

  const anfangsHang = (): Hang => {
    const h = Array.from({ length: plaetze(w()) }, (_, i) => i);
    for (const [a, b] of w().tausch) [h[a], h[b]] = [h[b], h[a]];
    return h;
  };

  function tippe(i: number): void {
    note = null;
    if (sel === null) {
      sel = i;
      o.sfx('blip', { volume: 0.5 });
    } else if (sel === i) {
      sel = null;
      o.sfx('click', { volume: 0.4 });
    } else {
      const b = bretter(w());
      const gleich = b[hang[sel]].vorn === b[hang[i]].vorn;
      // Some boards exist twice, back and all: changing those two changes nothing at all.
      const dasselbe = gleich && b[hang[sel]].hinten === b[hang[i]].hinten;
      const vorher = vornRichtig(w(), hang);
      hang = tausche(hang, sel, i);
      sel = null;
      o.sfx('klack', { volume: 0.6 });
      o.onChange(round, hang);
      if (fertig(w(), hang)) finish();
      else if (!vornRichtig(w(), hang) && vorher) note = ['Jetzt stimmt es vorn nicht mehr. Die roten Buchstaben sind am falschen Platz.', 'err'];
      else if (dasselbe) note = 'Diese beiden Tafeln sind vorn und hinten gleich. Es hat sich nichts geändert.';
      else if (gleich && vornRichtig(w(), hang)) note = ['Vorn sieht man keinen Unterschied. Hinten schon!', 'ok'];
    }
    panel.update();
  }

  const zeige = (c: string) => (c === ' ' ? 'nichts' : c === '?' ? 'ein Fragezeichen' : /\d/.test(c) ? `eine ${c}` : `ein ${c}`);

  const hits = (): Hit[] =>
    [false, true].flatMap((hinten) =>
      orte(hinten).map((p): Hit => {
        const b = bretter(w())[hang[p.i]];
        return {
          id: `${hinten ? 'h' : 'v'}.${p.i}`,
          x: p.x,
          y: p.y,
          w: tw(),
          h: TH + 1,
          label: `${hinten ? 'Von hinten' : 'Von vorn'}, Reihe ${p.reihe + 1}: vorn ${zeige(b.vorn)}, hinten ${zeige(b.hinten)}`,
          pressed: sel === p.i,
          disabled: done,
          onClick: () => tippe(p.i),
        };
      }),
    );

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const l = liest(w(), hang);
    const vorn = l.vorn.join(' / ');
    const hinten = l.hinten.join(' / ');
    if (done) return [[`Vorn: ${vorn}.`, 'ok'], [`Hinten: ${hinten}${/\?$/.test(hinten) ? '' : '.'}`, 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (note) out.push(note);
    if (sel !== null) {
      const b = bretter(w())[hang[sel]];
      const n = hang.filter((k, i) => i !== sel && bretter(w())[k].vorn === b.vorn).length;
      out.push(
        `Diese Tafel hat vorn ${zeige(b.vorn)} und hinten ${zeige(b.hinten)}. ${n ? `Grün umrandet ${n === 1 ? 'ist die Tafel, die' : 'sind die Tafeln, die'} vorn dasselbe ${n === 1 ? 'zeigt' : 'zeigen'}: Damit kannst du tauschen, ohne dass sich vorn etwas ändert.` : 'Vorn gibt es dieses Zeichen nur einmal. Sie muss also bleiben, wo sie ist.'}`,
      );
    }
    out.push([`${vornRichtig(w(), hang) ? '✓' : '✗'} Vorn steht: ${vorn}`, vornRichtig(w(), hang) ? 'ok' : 'err']);
    // The back can be right while the front is not: then it gets its tick, and the front line says what is left.
    const hintenOk = l.hinten.every((r, i) => r === w().hinten[i]);
    out.push([`${hintenOk ? '✓' : '✗'} Hinten steht: ${hinten}${round === 2 ? ` (${hintenRichtig(w(), hang)} von ${plaetze(w())} richtig)` : ''}`, hintenOk ? 'ok' : 'err']);
    return out;
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Such zwei Tafeln, auf denen vorn derselbe Buchstabe steht. Wenn die beiden tauschen, sieht man vorn keinen Unterschied. Hinten schon.';
    if (stage === 3) return tipp() ? 'Ich habe dir zwei Tafeln markiert, vorn und hinten. Tausch die beiden.' : 'Es stimmt schon alles.';
    return [
      'Hinten soll HALLO stehen. Das erste L und das A sind vertauscht. Vorn steht auf beiden ein T.',
      'Hinten wird es ein Satz mit drei Wörtern. Er fängt mit DU an und hört mit MIR auf.',
      'Hinten muss genau das stehen, was auf dem Foto zu lesen ist: NOCH EINE, und darunter RUNDE MIT DIR ?',
    ][round];
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'zwei',
    tag: '◤ ZWEI SEITEN',
    title: () => ['EIN KLEINES SCHILD ZUM ÜBEN', 'DIE AUFSCHRIFT VOM KNOPF', 'DIE GROSSE ÜBERSCHRIFT'][round],
    aria: 'Tafeln tauschen, bis beide Seiten stimmen',
    w: W,
    h: H,
    goal: () =>
      [
        'Vorn soll MITTE stehen und hinten HALLO. Vorn stimmt es schon.',
        'Vorn stimmt es schon: STRAHL SENDEN. Hinten steht auch ein Satz aus drei Wörtern. Bring ihn in Ordnung.',
        'Vorn stimmt es schon. Hinten soll stehen, was auf dem alten Foto steht: NOCH EINE RUNDE MIT DIR ?',
      ][round],
    steps: () => [
      'Jede Tafel hat zwei Seiten: vorn einen Buchstaben und hinten einen anderen.',
      'Oben siehst du die Wand von vorn, unten dieselben Tafeln von hinten. Dort läuft alles andersherum. Eine gestrichelte Linie zeigt dir, was zusammengehört.',
      'Tipp zwei Tafeln an, dann tauschen sie die Plätze. Tausch nur Tafeln, auf denen vorn dasselbe steht: Dann ändert sich vorn nichts, hinten aber schon.',
      ...(round === 1 ? [] : ['Hat eine Tafel hinten einen grünen Fuß, steht ihr Buchstabe dort schon richtig.']),
    ],
    draw,
    hits,
    readout,
    actions: () => [
      ...(round === 2 && o.foto ? [{ id: 'foto', label: 'Foto ansehen', disabled: done, onClick: o.foto }] : []),
      {
        id: 'reset',
        label: 'Von vorn',
        disabled: done,
        onClick: () => {
          hang = anfangsHang();
          sel = null;
          note = null;
          o.sfx('click');
          o.onChange(round, hang);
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
  // Closed or reloaded in the beat after the last swap: the wall is right already, so it goes on from there.
  if (fertig(w(), hang)) {
    finish();
    panel.update();
  }
  return panel;
}
