/**
 * RÄTSEL 6 „Schattenriss“: the sheet from behind, where the hands are. Every thing from the
 * shelf throws its shadow at once, the outline to be filled is drawn on the sheet, and a small
 * picture on the right shows what the hall sees. Below it: how far away the lamp is, because
 * that decides how big the shadow gets.
 */

import { C } from '../../art/palette';
import { quantize } from '../../film/raster';
import { aufDemTuch, breit, fertigBild, form, hoch, klemme, schatten, stand, SZENEN, vonVorn, ziel, type Griff } from '../../game/puzzles/k4/schatten';
import { check, dither, frame, line, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { disc, helpOf, zahl, type BoardOpts } from '../k2/draw';

export interface SchattenOpts extends BoardOpts {
  round: number;
  griffe: Griff[];
  onChange: (round: number, g: Griff[]) => void;
  onSolved: () => void;
}

const W = 206;
const TX = 2;
const TY = 10;
const TB = 132;
const TH = 102;
const RX = 142;
const RB = 62;
const SY = 117;
const SW = 22;
const SH = 21;
const H = SY + SH;

const FARBE: Record<string, number> = {
  trichter: C.G2, stab: C.OCHRE, knopf: C.SALMON, banane: C.AMBER, gehaeuse: C.S9, wuerfel: C.S10, paneel: C.G2, schraube: C.S8, grossknopf: C.RED, warnschild: C.PEACH, ablauf: C.CYAN,
};
/** „der Trichter“, and what it is called when somebody takes it. */
const WEN: Record<string, string> = {
  trichter: 'den Trichter', stab: 'das Lineal', knopf: 'den Knopf', banane: 'die Banane', gehaeuse: 'das Terminal-Gehäuse', wuerfel: 'den Kalibrierungswürfel', paneel: 'das Wandpaneel', schraube: 'die Schraube', grossknopf: 'den großen Knopf', warnschild: 'das Warnschild', ablauf: 'den Bodenablauf',
};
const MAL = ['', 'genauso groß', 'doppelt so groß', 'dreimal so groß'];

export function schattenPanel(o: SchattenOpts): PixelPanel {
  let round = o.round;
  let griffe = o.griffe.map((g) => ({ ...g }));
  let held: string | null = griffe.length ? griffe[griffe.length - 1].form : null;
  let done = false;
  let zug: { dx: number; dy: number; warAufTuch: boolean; letzte: { x: number; y: number } } | null = null;

  const sz = () => SZENEN[round];
  const cell = () => Math.floor(Math.min(TB / sz().w, TH / sz().h));
  /** Left upper corner of the grid on the sheet. */
  const ecke = () => ({ x: TX + Math.floor((TB - sz().w * cell()) / 2), y: TY + Math.floor((TH - sz().h * cell()) / 2) });
  const griff = (id: string | null) => griffe.find((g) => g.form === id);
  const regal = (i: number) => ({ x: Math.floor((W - sz().formen.length * SW) / 2) + i * SW, y: SY });

  // ------------------------------------------------------------------ picture

  function draw(b: Buf, _t: number, focus: string | null): void {
    const e = cell();
    const { x: x0, y: y0 } = ecke();
    const z = ziel(sz());
    const s = schatten(sz(), griffe);
    const { w, h } = sz();
    text(b, 'VON HINTEN: HIER STEHST DU', TX, 2, C.S8);
    // The sheet, lit from here.
    rect(b, TX - 1, TY - 1, TB + 2, TH + 2, C.BR1);
    for (let y = 0; y < TH; y++)
      for (let x = 0; x < TB; x++) px(b, TX + x, TY + y, quantize(1.14 - Math.hypot((x - TB / 2) / TB, (y - TH / 2) / TH) * 1.1, [C.OCHRE, C.AMBER, C.PEACH, C.WHITE], x, y));
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const [qx, qy] = [x0 + x * e, y0 + y * e];
        if (s[i] && z[i]) rect(b, qx, qy, e, e, C.BR0);
        else if (s[i]) {
          rect(b, qx, qy, e, e, C.RED_D);
          line(b, qx, qy, qx + e - 1, qy + e - 1, C.RED);
        } else if (z[i]) dither(b, qx, qy, e, e, C.AMBER, C.G2, 0.28);
      }
    // The outline that has to be filled, in green chalk.
    const drin = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && !!z[y * w + x];
    for (let y = 0; y <= h; y++)
      for (let x = 0; x <= w; x++) {
        const [qx, qy] = [x0 + x * e, y0 + y * e];
        if (drin(x, y) !== drin(x, y - 1) && x < w) rect(b, qx, qy, e + 1, 1, C.G1);
        if (drin(x, y) !== drin(x - 1, y) && y < h) rect(b, qx, qy, 1, e + 1, C.G1);
      }
    // What is being held right now.
    const g = griff(held);
    if (g && !done) {
      const f = form(sz(), g.form);
      const an = (i: number, j: number) => f.zeilen[j]?.[i] === '#';
      const q = e * g.k;
      for (let j = 0; j <= hoch(f); j++)
        for (let i = 0; i <= breit(f); i++) {
          const [qx, qy] = [x0 + g.x * e + i * q, y0 + g.y * e + j * q];
          if (an(i, j) !== an(i, j - 1) && i < breit(f)) rect(b, qx, qy, q + 1, 1, C.WHITE);
          if (an(i, j) !== an(i - 1, j) && j < hoch(f)) rect(b, qx, qy, 1, q + 1, C.WHITE);
        }
    }
    // Last help: where each thing goes.
    if (!done && help.stage() >= 3)
      sz().loesung.forEach((l, i) => {
        const f = form(sz(), l.form);
        const [qx, qy] = [x0 + l.x * e, y0 + l.y * e];
        const [bw, bh] = [breit(f) * l.k * e, hoch(f) * l.k * e];
        for (let k = 0; k <= bw; k += 1) if (k % 6 < 3) for (const y of [qy, qy + bh]) px(b, qx + k, y, C.CYAN);
        for (let k = 0; k <= bh; k += 1) if (k % 6 < 3) for (const x of [qx, qx + bw]) px(b, x, qy + k, C.CYAN);
        rect(b, qx - 2, qy - 2, 7, 9, C.G0);
        text(b, String(i + 1), qx, qy, C.CYAN);
      });

    // The picture as the hall sees it.
    text(b, 'VON VORN', RX, 2, done ? C.MINT : C.S10);
    if (done) check(b, RX + 36, 1, C.MINT);
    const v = vonVorn(sz(), s);
    const [vx, vy] = [RX + Math.floor((RB - w * 2) / 2), TY + Math.floor((42 - h * 2) / 2)];
    rect(b, RX, TY - 1, RB, 44, C.S3);
    rect(b, RX + 1, TY, RB - 2, 42, C.S1);
    for (let y = 0; y < 42; y++)
      for (let x = 0; x < RB - 2; x++) {
        const d = Math.hypot((x - 30) / 34, (y - 21) / 25);
        if (d < 1) px(b, RX + 1 + x, TY + y, quantize(1.2 - d * 0.9, [C.G2, C.MINT, C.PEACH, C.WHITE], x, y));
      }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (v[y * w + x]) rect(b, vx + x * 2, vy + y * 2, 2, 2, C.VOID);

    // From the side: sheet, thing, lamp. Half way is twice as big, two thirds are three times.
    const [sx, lx, my] = [RX + 5, RX + RB - 7, 84];
    rect(b, RX, 57, RB, 53, C.S1);
    rect(b, RX, 105, RB, 1, C.S4);
    rect(b, sx, 62, 2, 43, C.WHITE);
    for (let k = 2; k <= sz().stufen; k++) {
      const x = Math.round(lx - (lx - sx) / k);
      for (let y = 100; y < 105; y += 2) px(b, x, y, C.S7);
    }
    if (g) {
      const kl = 6;
      const x = g.k === 1 ? sx + 3 : Math.round(lx - (lx - sx) / g.k);
      const r = Math.min(20, kl * g.k);
      for (const d of [-1, 1]) line(b, lx, my, sx + 2, my + d * r, C.OCHRE, 2);
      rect(b, sx, my - r, 2, r * 2 + 1, C.VOID);
      rect(b, sx - 1, my - r, 1, r * 2 + 1, C.RED);
      rect(b, x - 1, my - kl, 3, kl * 2 + 1, FARBE[g.form]);
      line(b, x + 1, my + kl, x + 4, 104, C.S7);
      text(b, `×${g.k}`.replace('×', 'x'), x + 4, my - kl - 7 < 58 ? 58 : my - kl - 7, C.S10);
    }
    disc(b, lx, my, 5, C.AMBER);
    disc(b, lx, my, 3, C.WHITE);
    rect(b, lx - 1, my + 5, 2, 16, C.S6);
    text(b, 'TUCH', RX + 1, 57, C.S8);
    text(b, 'LAMPE', RX + RB - 20, 57, C.S8);

    // The shelf.
    rect(b, 0, SY - 2, W, 1, C.BR3);
    rect(b, 0, SY - 1, W, SH + 1, C.BR0);
    sz().formen.forEach((f, i) => {
      const p = regal(i);
      const da = griff(f.id);
      const nah = held === f.id;
      rect(b, p.x + 1, p.y, SW - 2, SH - 2, da ? C.BR1 : C.S2);
      frame(b, p.x + 1, p.y, SW - 2, SH - 2, nah ? C.WHITE : focus === `d.${f.id}` ? C.S10 : da ? C.AMBER : C.S5);
      const [fx, fy] = [p.x + Math.floor((SW - breit(f) * 2) / 2), p.y + Math.floor((SH - 3 - hoch(f) * 2) / 2)];
      f.zeilen.forEach((r, j) => [...r].forEach((c, k) => c === '#' && rect(b, fx + k * 2, fy + j * 2, 2, 2, da && !nah ? C.BR3 : FARBE[f.id])));
      const nr = sz().loesung.findIndex((l) => l.form === f.id);
      if (!done && help.stage() >= 3 && nr >= 0) {
        rect(b, p.x + SW - 7, p.y + SH - 10, 6, 8, C.G0);
        text(b, String(nr + 1), p.x + SW - 5, p.y + SH - 8, C.CYAN);
      }
    });
    if (!griffe.length && !done) textC(b, 'TIPP UNTEN AUF EIN DING', TX + TB / 2, TY + TH - 8, C.BR1);
  }

  // ------------------------------------------------------------------ moves

  function melde(): void {
    o.onChange(round, griffe.map((g) => ({ ...g })));
    if (!done && fertigBild(sz(), griffe)) finish();
    panel.update();
  }

  function setze(g: Griff): void {
    const q = klemme(sz(), g);
    if (!aufDemTuch(sz(), q)) return;
    griffe = [...griffe.filter((x) => x.form !== g.form), q];
    held = g.form;
  }

  function nimm(id: string): void {
    if (griff(id)) {
      held = id;
      o.sfx('blip', { volume: 0.4 });
      panel.update();
      return;
    }
    const f = form(sz(), id);
    setze({ form: id, k: 1, x: Math.floor((sz().w - breit(f)) / 2), y: Math.floor((sz().h - hoch(f)) / 2) });
    o.sfx('tink', { volume: 0.5 });
    melde();
  }

  function schiebe(dx: number, dy: number): void {
    const g = griff(held);
    if (!g || done) return;
    const q = klemme(sz(), { ...g, x: g.x + dx, y: g.y + dy });
    if (q.x === g.x && q.y === g.y) {
      o.sfx('bump', { volume: 0.25 });
      return;
    }
    setze(q);
    o.sfx('slat', { volume: 0.25 });
    melde();
  }

  function groesse(d: number): void {
    const g = griff(held);
    if (!g || done) return;
    const k = g.k + d;
    const f = form(sz(), g.form);
    if (k < 1 || k > sz().stufen || breit(f) * k > sz().w || hoch(f) * k > sz().h) return;
    // It grows around its middle.
    setze({ ...g, k, x: Math.round(g.x + (breit(f) * (g.k - k)) / 2), y: Math.round(g.y + (hoch(f) * (g.k - k)) / 2) });
    o.sfx(d > 0 ? 'bump' : 'click', { volume: 0.4, rate: d > 0 ? 1.3 : 0.9 });
    melde();
  }

  function weg(id: string | null): void {
    if (!id || done) return;
    griffe = griffe.filter((g) => g.form !== id);
    if (held === id) held = griffe.length ? griffe[griffe.length - 1].form : null;
    o.sfx('thud', { volume: 0.4 });
    melde();
  }

  function finish(): void {
    done = true;
    window.setTimeout(() => o.sfx('solved', { volume: 0.7 }), 300);
    window.setTimeout(
      () => {
        if (round === SZENEN.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        griffe = [];
        held = null;
        zug = null;
        done = false;
        o.onChange(round, []);
        panel.update();
      },
      o.reducedMotion ? 1500 : 2300,
    );
  }

  /** The cell under a point on the board; may lie outside the sheet. */
  const zelle = (x: number, y: number) => ({ x: (x - ecke().x) / cell(), y: (y - ecke().y) / cell() });
  const imTuch = (x: number, y: number) => x >= TX && y >= TY && x < TX + TB && y < TY + TH;

  function greife(x: number, y: number): boolean {
    if (done) return false;
    const i = sz().formen.findIndex((_, k) => x >= regal(k).x && x < regal(k).x + SW && y >= SY - 1);
    if (i >= 0) {
      const id = sz().formen[i].id;
      nimm(id);
      const f = form(sz(), id);
      const k = griff(id)!.k;
      zug = { dx: (breit(f) * k) / 2, dy: (hoch(f) * k) / 2, warAufTuch: false, letzte: { x, y } };
      return true;
    }
    if (!imTuch(x, y)) return false;
    const p = zelle(x, y);
    const trifft = (g: Griff, luft: number) => {
      const f = form(sz(), g.form);
      return p.x >= g.x - luft && p.y >= g.y - luft && p.x < g.x + breit(f) * g.k + luft && p.y < g.y + hoch(f) * g.k + luft;
    };
    const genau = (g: Griff) => form(sz(), g.form).zeilen[Math.floor((p.y - g.y) / g.k)]?.[Math.floor((p.x - g.x) / g.k)] === '#';
    const oben = [...griffe].reverse();
    // The one in the hand first, then whatever is right under the finger, then what is close.
    const jetzt = griff(held);
    const g = (jetzt && genau(jetzt) && jetzt) || oben.find(genau) || (jetzt && trifft(jetzt, 1) && jetzt) || oben.find((q) => trifft(q, 1));
    if (!g) return false;
    if (held !== g.form) {
      held = g.form;
      o.sfx('blip', { volume: 0.4 });
      panel.update();
    }
    zug = { dx: p.x - g.x, dy: p.y - g.y, warAufTuch: true, letzte: { x, y } };
    return true;
  }

  function ziehe(x: number, y: number): void {
    const g = griff(held);
    if (!zug || !g || done) return;
    zug.letzte = { x, y };
    if (y < SY - 4) zug.warAufTuch = true;
    if (!zug.warAufTuch) return;
    const p = zelle(x, y);
    const q = klemme(sz(), { ...g, x: Math.round(p.x - zug.dx), y: Math.round(p.y - zug.dy) });
    if (q.x === g.x && q.y === g.y) return;
    setze(q);
    o.onChange(round, griffe.map((k) => ({ ...k })));
    panel.update();
  }

  function lass(): void {
    const z = zug;
    zug = null;
    if (!z || done) return;
    // Dropped back onto the shelf.
    if (z.warAufTuch && z.letzte.y > SY + 2) weg(held);
    else if (z.warAufTuch) melde();
  }

  // ------------------------------------------------------------------ words

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [[['Ein Pfeil, wie an den Ausgängen von Kammer 04! Von vorn zeigt er nach rechts, von hier nach links.', 'Der schwarze Kern in seinem Rahmen, wie im letzten Sektor. Sogar das kleine Schild darunter ist da.', 'Der Kern reagiert: Er ist größer geworden, er wackelt, und er hat ein Ausrufezeichen.'][round], 'ok']];
    const t = stand(sz(), griffe);
    const out: Array<string | [string, 'ok' | 'err']> = [];
    const g = griff(held);
    if (g) out.push(`Du hältst ${WEN[g.form]}: Der Schatten ist ${MAL[g.k]}.`);
    else out.push('Unten liegen die Dinge. Tipp eins davon an.');
    if (griffe.length) out.push([`${t.fehlt ? `Es ${t.fehlt === 1 ? 'fehlt noch ein Kästchen' : `fehlen noch ${zahl(t.fehlt)} Kästchen`}` : 'Es fehlt nichts mehr'}${t.zuviel ? `, und ${t.zuviel === 1 ? 'eins ragt' : `${zahl(t.zuviel)} ragen`} über den Umriss hinaus (rot).` : '. Nichts ragt hinaus.'}`, t.zuviel ? 'err' : 'ok']);
    return out;
  }

  const helpText = (stage: number): string =>
    [
      [
        'Die Spitze vom Pfeil ist der Trichter, der Schaft ist das Lineal. Den Knopf brauchst du nicht.',
        'Beide Schatten müssen doppelt so groß sein, also jeweils einmal „Größer“.',
        'Ich habe dir die Plätze mit Nummern markiert. Dieselben Nummern stehen unten an den Dingen.',
      ],
      [
        'Du brauchst nur drei Dinge: das Terminal-Gehäuse, den Kalibrierungswürfel und das Wandpaneel. Das Gehäuse ist der Rahmen, der Würfel ist der Kern.',
        'Alle drei Schatten müssen doppelt so groß sein, also jeweils einmal „Größer“.',
        'Ich habe dir die Plätze mit Nummern markiert. Dieselben Nummern stehen unten an den Dingen.',
      ],
      [
        'Du brauchst fünf Dinge: Gehäuse, Würfel, Banane, Schraube und den großen Knopf. Schraube und Knopf sind zusammen das Ausrufezeichen, die Banane ist der Bogen.',
        'Gehäuse und Banane doppelt so groß, der Würfel dreimal so groß. Schraube und Knopf bleiben klein.',
        'Ich habe dir die Plätze mit Nummern markiert. Dieselben Nummern stehen unten an den Dingen.',
      ],
    ][round][stage - 1];

  const hits = (): Hit[] =>
    sz().formen.map((f, i) => ({
      id: `d.${f.id}`,
      x: regal(i).x,
      y: SY - 1,
      w: SW,
      h: SH + 1,
      label: `${f.name}${griff(f.id) ? `, liegt auf dem Tuch, Schatten ${MAL[griff(f.id)!.k]}` : ', liegt im Regal'}`,
      pressed: held === f.id,
      disabled: done,
      // A finger or a mouse has already taken it when it went down.
      onClick: (at) => (at ? undefined : nimm(f.id)),
    }));

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'schatten',
    tag: '◤ SCHATTENRISS',
    title: () => ['ÜBUNG: EIN PFEIL', 'DER SCHWARZE KERN', 'DER KERN REAGIERT'][round],
    aria: 'Mit Schatten ein Bild ausfüllen',
    w: W,
    h: H,
    goal: () => ['Füll den grünen Umriss mit Schatten aus, sodass ein Pfeil entsteht.', 'Füll den grünen Umriss mit Schatten aus: der schwarze Kern in seinem Rahmen.', 'Füll den grünen Umriss mit Schatten aus: Der Kern reagiert, mit Ausrufezeichen.'][round],
    steps: () => [
      'Tipp unten auf ein Ding. Sein Schatten erscheint sofort auf dem Tuch.',
      'Zieh den Schatten an seinen Platz, mit dem Finger, mit der Maus oder mit den Pfeilen.',
      'Näher an der Lampe wird der Schatten größer: doppelt so groß, dann dreimal so groß.',
      `Der Umriss muss ganz dunkel sein, und nichts darf hinausragen. ${round ? 'Du brauchst nicht alle Dinge.' : 'Ein Ding bleibt übrig.'}`,
      'Raten musst du nicht: Ecken, Löcher und Bögen im Umriss verraten, welches Ding dorthin gehört und wie groß sein Schatten sein muss.',
    ],
    draw,
    hits,
    readout,
    actions: () => {
      const g = griff(held);
      const f = g && form(sz(), g.form);
      const geht = (k: number) => !!g && !!f && k >= 1 && k <= sz().stufen && breit(f) * k <= sz().w && hoch(f) * k <= sz().h;
      return [
        // Two rows of three: like the cross of a controller, with the size on both sides.
        { id: 'klein', label: 'Kleiner', key: 'K', aria: 'Kleiner, näher ans Tuch', group: 'board' as const, disabled: !geht((g?.k ?? 0) - 1) || done, onClick: () => groesse(-1) },
        { id: 'hoch', label: '▲', aria: 'Nach oben', group: 'board' as const, disabled: !g || done, onClick: () => schiebe(0, -1) },
        { id: 'gross', label: 'Größer', key: 'G', aria: 'Größer, näher an die Lampe', group: 'board' as const, disabled: !geht((g?.k ?? 9) + 1) || done, onClick: () => groesse(1) },
        { id: 'links', label: '◀', aria: 'Nach links', group: 'board' as const, disabled: !g || done, onClick: () => schiebe(-1, 0) },
        { id: 'runter', label: '▼', aria: 'Nach unten', group: 'board' as const, disabled: !g || done, onClick: () => schiebe(0, 1) },
        { id: 'rechts', label: '▶', aria: 'Nach rechts', group: 'board' as const, disabled: !g || done, onClick: () => schiebe(1, 0) },
        { id: 'weg', label: 'Zurücklegen', disabled: !g || done, onClick: () => weg(held) },
        {
          id: 'alles',
          label: 'Alles zurücklegen',
          disabled: griffe.length < 2 || done,
          onClick: () => {
            griffe = [];
            held = null;
            o.sfx('thud', { volume: 0.5 });
            melde();
          },
        },
      ];
    },
    help,
    onArrow: (d) => schiebe(d === 'left' ? -1 : d === 'right' ? 1 : 0, d === 'up' ? -1 : d === 'down' ? 1 : 0),
    drag: { start: greife, move: ziehe, end: lass },
    keys: 'words',
    exact: true,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    finishing: () => done,
  });
  return panel;
}
