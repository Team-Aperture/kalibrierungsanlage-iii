/**
 * RÄTSEL 3 „Der Zollstock“: a folding ruler seen from the side. Every link lies one layer lower
 * than the one before, so that it is plain to see which way each of them runs. The case stands
 * behind it as a light band; everything that sticks out is red.
 */

import { C } from '../../art/palette';
import { anfang, breite, falten, lage, offen, passt, STOECKE, type Falten } from '../../game/puzzles/k4/zollstock';
import { dither, pixelPanel, px, rect, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { disc, helpOf, type BoardOpts } from '../k2/draw';

export interface ZollstockOpts extends BoardOpts {
  round: number;
  falten: Falten;
  onChange: (round: number, f: Falten) => void;
  onSolved: () => void;
}

const W = 206;
/** Height of one layer. */
const LAGE = 11;
const OBEN = 21;
const MAXN = 10;
const H = OBEN + MAXN * LAGE + 5;
const DREH = 240;

export function zollstockPanel(o: ZollstockOpts): PixelPanel {
  let round = o.round;
  let f: Falten = [...o.falten];
  let done = false;
  let doneAt = 0;
  /** The joint that is moving right now. */
  let dreht: { i: number; at: number } | null = null;
  /** Timers of this board. They end with it, however it is closed. */
  const timers: number[] = [];
  const spaeter = (fn: () => void, ms: number): void => void timers.push(window.setTimeout(fn, ms));

  const s = () => STOECKE[round];
  const zuBreit = () => breite(s(), f).w - s().etui;

  /** Where every link lies, in units; while a joint turns, everything behind it swings round. */
  function linien(): Array<{ a: number; b: number }> {
    const jetzt = lage(s(), f);
    if (!dreht) return jetzt;
    const q = Math.cos(Math.PI * Math.min(1, (performance.now() - dreht.at) / DREH));
    const alt = lage(s(), f.map((v, i) => (i === dreht!.i ? !v : v)));
    const drehpunkt = jetzt[dreht.i].b;
    return jetzt.map((l, i) => (i <= dreht!.i ? l : { a: drehpunkt + (alt[i].a - drehpunkt) * q, b: drehpunkt + (alt[i].b - drehpunkt) * q }));
  }

  /** Whole dots per unit: as large as the picture allows. */
  function mass(): number {
    const w = Math.max(breite(s(), f).w, dreht ? breite(s(), f.map((v, i) => (i === dreht!.i ? !v : v))).w : 0, s().etui + 3);
    return Math.max(2, Math.min(9, Math.floor((W - 14) / w)));
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    if (dreht && performance.now() - dreht.at >= DREH) dreht = null;
    dither(b, 0, 0, W, H, C.BR0, C.BR1, 0.35);
    for (let x = 0; x < W; x += 41) rect(b, x, 0, 1, H, C.VOID);
    const { von, w } = breite(s(), f);
    const m = mass();
    const mitte = von + w / 2;
    const px0 = (u: number) => Math.round(W / 2 + (u - mitte) * m);
    const n = s().glieder.length;
    const oben = OBEN + Math.floor(((MAXN - n) * LAGE) / 2);
    const e0 = Math.round(W / 2 - (s().etui * m) / 2);
    const e1 = Math.round(W / 2 + (s().etui * m) / 2);

    // The case: green cloth between two brass ends.
    const y1 = oben + n * LAGE + 2;
    dither(b, e0, oben - 5, e1 - e0, y1 - oben + 5, C.G0, C.G1, 0.5);
    for (const x of [e0 - 2, e1]) {
      rect(b, x, oben - 6, 2, y1 - oben + 8, C.OCHRE);
      rect(b, x, oben - 6, 1, y1 - oben + 8, C.AMBER);
    }
    rect(b, e0 - 2, y1, e1 - e0 + 4, 2, C.OCHRE);
    textC(b, `ETUI ${s().etui}`, W / 2, oben - 12, C.MINT);

    // How wide it is right now, on top.
    const zu = zuBreit() > 0;
    const a = px0(von);
    const z = px0(von + w);
    const my = oben - 19;
    rect(b, a, my + 2, z - a, 1, zu ? C.RED : C.MINT);
    for (const x of [a, z - 1]) rect(b, x, my, 1, 5, zu ? C.RED : C.MINT);
    const breit = `BREITE ${w}`;
    rect(b, Math.round(W / 2) - breit.length * 2 - 2, my, breit.length * 4 + 3, 5, C.BR0);
    textC(b, breit, W / 2, my, zu ? C.SALMON : C.MINT);

    linien().forEach((l, i) => {
      const y = oben + i * LAGE;
      const x0 = px0(Math.min(l.a, l.b));
      const x1 = px0(Math.max(l.a, l.b));
      const breit = Math.max(2, x1 - x0);
      rect(b, x0 - 1, y, breit + 2, LAGE - 2, C.VOID);
      for (let x = x0; x < x0 + breit; x++) {
        const raus = x < e0 || x >= e1;
        rect(b, x, y + 1, 1, LAGE - 4, raus ? C.RED : C.AMBER);
        px(b, x, y + 1, raus ? C.SALMON : C.WHITE);
        px(b, x, y + LAGE - 4, raus ? C.RED_D : C.OCHRE);
      }
      // A mark at every unit, as on a real one.
      for (let u = 1; u < s().glieder[i] && !dreht; u++) rect(b, x0 + u * m, y + LAGE - 6, 1, 2, x0 + u * m < e0 || x0 + u * m >= e1 ? C.RED_D : C.BR3);
      if (breit >= 9) {
        const t = String(s().glieder[i]);
        const cx = Math.round((x0 + x0 + breit) / 2);
        rect(b, cx - t.length * 2 - 1, y + 1, t.length * 4 + 1, 7, cx < e0 || cx >= e1 ? C.RED : C.AMBER);
        textC(b, t, cx, y + 2, C.VOID);
      }
    });
    // The joints between the layers.
    gelenke().forEach((g, i) => {
      const hell = focus === `g.${i}`;
      disc(b, g.x, g.y, 5, C.VOID);
      disc(b, g.x, g.y, 4, f[i] ? C.S9 : C.S5);
      if (hell) disc(b, g.x, g.y, 5.4, (_x, _y, d) => (d > 4.4 ? C.WHITE : 255));
      textC(b, String(i + 1), g.x + 1, g.y - 2, f[i] ? C.VOID : C.WHITE);
    });
    if (done && !o.reducedMotion) {
      const k = (performance.now() - doneAt) / 700;
      if (k < 1) for (let x = e0; x < e1; x++) if ((x - e0) / (e1 - e0) < k) rect(b, x, oben - 5, 1, 2, C.MINT);
    }
  }

  function gelenke(): Array<{ x: number; y: number }> {
    const { von, w } = breite(s(), f);
    const m = mass();
    const n = s().glieder.length;
    const oben = OBEN + Math.floor(((MAXN - n) * LAGE) / 2);
    return linien()
      .slice(0, -1)
      .map((l, i) => ({ x: Math.round(W / 2 + (l.b - (von + w / 2)) * m), y: oben + (i + 1) * LAGE - 1 }));
  }

  function falte(i: number): void {
    if (done) return;
    f[i] = !f[i];
    dreht = o.reducedMotion ? null : { i, at: performance.now() };
    o.sfx(f[i] ? 'klack' : 'ratchet', { volume: 0.5 });
    o.onChange(round, [...f]);
    if (passt(s(), f)) finish();
    panel.update();
  }

  function finish(): void {
    done = true;
    doneAt = performance.now();
    spaeter(() => o.sfx('solved', { volume: 0.7 }), 350);
    spaeter(
      () => {
        if (round === STOECKE.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        f = anfang(s());
        done = false;
        o.onChange(round, [...f]);
        panel.update();
      },
      o.reducedMotion ? 1100 : 1900,
    );
  }

  function helpText(stage: number): string {
    const g = s().glieder;
    const lang = Math.max(...g);
    const i = g.indexOf(lang);
    if (stage === 1) return `Das längste Glied ist ${lang} lang, das Etui ${s().etui} breit. Es füllt das Etui also fast allein aus. Alles andere muss sich nach ihm richten: Fang dort an und falte dich von da aus in beide Richtungen weiter.`;
    if (stage === 2) {
      const nachbarn = [i, i + 1].filter((q) => q >= 1 && q <= g.length - 1);
      return `Neben dem langen Glied ist kein Platz mehr. ${nachbarn.length > 1 ? `Die Gelenke ${nachbarn[0]} und ${nachbarn[1]}, links und rechts davon, müssen` : `Das Gelenk ${nachbarn[0]} daneben muss`} also zugeklappt sein. Kurze Glieder, die zusammen noch hineinpassen, dürfen dagegen ausgestreckt bleiben.`;
    }
    // The way that is closest to what lies there now.
    const ziel = falten(s()).sort((a, b) => a.filter((v, k) => v !== f[k]).length - b.filter((v, k) => v !== f[k]).length)[0];
    const k = ziel.findIndex((v, q) => v !== f[q]);
    return k < 0 ? 'Es passt schon.' : `Gelenk ${k + 1} muss ${ziel[k] ? 'zugeklappt' : 'ausgestreckt'} sein.`;
  }

  const hits = (): Hit[] =>
    gelenke().map((g, i): Hit => ({
      id: `g.${i}`,
      x: g.x - 7,
      y: g.y - 5,
      w: 14,
      h: 11,
      label: `Gelenk ${i + 1}: ${f[i] ? 'zugeklappt' : 'ausgestreckt'}`,
      pressed: f[i],
      disabled: done,
      onClick: () => falte(i),
    }));

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'zollstock',
    tag: '◤ ZOLLSTOCK',
    title: () => ['ERSATZ FÜR DEN ERSATZ', 'DER ERSATZ', 'DER RICHTIGE'][round],
    aria: 'Einen Zollstock so falten, dass er in sein Etui passt',
    w: W,
    h: H,
    goal: () => `Falte den Zollstock so zusammen, dass er in das Etui passt. Er darf höchstens ${s().etui} breit sein.`,
    steps: () => [
      'Du siehst ihn von der Seite: Jedes Glied liegt eine Lage tiefer als das davor. Die Zahl ist seine Länge.',
      'Mit den Nummern klappst du ein Gelenk um. Zugeklappt läuft das nächste Glied zurück, ausgestreckt läuft es weiter.',
      'Alles, was links oder rechts aus dem grünen Etui guckt, ist rot.',
      // On the last ruler one joint (the fourth) fits both ways for a while: there it takes a look ahead.
      round === 2
        ? 'Das längste Glied füllt das Etui fast allein aus. Von ihm aus ergibt sich fast jedes Gelenk. Nur an einer Stelle musst du ein paar Glieder vorausdenken.'
        : 'Probieren musst du nicht: Das längste Glied füllt das Etui fast allein aus. Von ihm aus ergibt sich ein Gelenk nach dem anderen.',
    ],
    legend: () => [
      { icon: (b) => (disc(b, 7, 6, 5, C.VOID), disc(b, 7, 6, 4, C.S9)), text: 'zugeklappt: Das nächste Glied läuft zurück.' },
      { icon: (b) => (disc(b, 7, 6, 5, C.VOID), disc(b, 7, 6, 4, C.S5)), text: 'ausgestreckt: Das nächste Glied läuft weiter.' },
    ],
    draw,
    hits,
    readout: () => {
      if (done) return [['Klack! Er passt in das Etui.', 'ok']];
      const zu = zuBreit();
      return [[`Breite ${breite(s(), f).w}, Etui ${s().etui}: noch ${zu} zu breit.`, 'err']];
    },
    actions: () => [
      ...f.map((v, i) => ({ id: `g${i}`, label: String(i + 1), aria: `Gelenk ${i + 1} ${v ? 'ausstrecken' : 'zuklappen'}`, group: 'board' as const, disabled: done, onClick: () => falte(i) })),
      {
        id: 'offen',
        label: 'Alles ausstrecken',
        disabled: done || f.every((v) => !v),
        onClick: () => {
          f = offen(s());
          dreht = null;
          o.sfx('ratchet', { volume: 0.5 });
          o.onChange(round, [...f]);
          panel.update();
        },
      },
      {
        id: 'reset',
        label: 'Von vorn',
        disabled: done || f.every((v, i) => v === s().start[i]),
        onClick: () => {
          f = anfang(s());
          dreht = null;
          o.sfx('ratchet', { volume: 0.5 });
          o.onChange(round, [...f]);
          panel.update();
        },
      },
    ],
    keys: 'letters',
    help,
    exact: true,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !!dreht || (done && !o.reducedMotion),
    finishing: () => done,
  });
  // However the board goes away (its own button, Esc, or the main menu closing everything): nothing of it runs on.
  const destroy = panel.destroy;
  panel.destroy = () => {
    timers.forEach((t) => window.clearTimeout(t));
    destroy();
  };
  // Closed or reloaded in the beat after the last joint was folded: it fits already, so it goes on from there.
  if (passt(s(), f)) {
    finish();
    panel.update();
  }
  return panel;
}
