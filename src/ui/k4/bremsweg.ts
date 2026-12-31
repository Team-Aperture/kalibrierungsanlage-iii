/**
 * RÄTSEL 6 „Bremsweg“: the stage from above, freshly painted. Whoever is pushed slides until
 * something is in the way, as the cube of Kammer 03 did on the old page. One taps somebody and
 * then an arrow. Places carry the Greek letters the plates had there; the bucket stands on
 * Epsilon, which was the plate nobody was meant to stop on.
 */

import { C } from '../../art/palette';
import { amPlatz, anfang, BOEDEN, feld, fertig, istFest, loesen, rutschen, type Boden, type Richtung, type Stand, type Zug } from '../../game/puzzles/k4/bremsweg';
import { arrowHead, check, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { face, helpOf, zahl, type BoardOpts } from '../k2/draw';

export interface BremswegOpts extends BoardOpts {
  round: number;
  stand: number[];
  zuege: number;
  onChange: (round: number, stand: number[], zuege: number) => void;
  onSolved: () => void;
}

const W = 206;
const H = 126;
/** One cell and the gap next to it. */
const P = 21;
const Z = 20;
/** The part of the board the floor may use; the pad and the counters are to the right of it. */
const LINKS = 131;
const PAD = { x: 135, y: 16, z: 22, p: 23 };
/** The middle of a cell, between its two middle pixels. */
const M = (Z - 1) / 2;
function scheibe(b: Buf, x: number, y: number, r: number, farbe: (d: number) => number): void {
  for (let j = 0; j < Z; j++)
    for (let i = 0; i < Z; i++) {
      const d = Math.hypot(i - M, j - M);
      if (d <= r) px(b, x + i, y + j, farbe(d));
    }
}

type Wer = 'lampe' | 'r3mi' | 'vtgm' | 'crow' | 'gun';
const NAME: Record<Wer, string> = { lampe: 'die Lampe', r3mi: 'R-3MI', vtgm: 'V-TGM', crow: 'N3-CR0W', gun: 'GUN1-BANDE' };
const gross = (w: Wer): string => (w === 'lampe' ? 'Die Lampe' : NAME[w]);
const KURZ: Record<Wer, string> = { lampe: 'LAMPE', r3mi: 'R-3MI', vtgm: 'V-TGM', crow: 'CR0W', gun: 'GUN1' };
const LAUNE: Record<Exclude<Wer, 'lampe'>, [string, string]> = { r3mi: ['nervous', 'happy'], vtgm: ['deadpan', 'amused'], crow: ['trocken', 'freude'], gun: ['beide', 'beide'] };
const WORT: Record<Richtung, string> = { O: 'nach oben', R: 'nach rechts', U: 'nach unten', L: 'nach links' };
const PFEIL: Record<Richtung, string> = { O: '↑', R: '→', U: '↓', L: '←' };

/** The letters the plates of Kammer 03 had, as chalk: alpha, beta, gamma, delta, and epsilon for the bucket. */
const GRIECHISCH = [
  ['.##.#', '#..#.', '#..#.', '#..#.', '.##.#'],
  ['.##.', '#..#', '###.', '#..#', '###.', '#...'],
  ['#..#', '#..#', '.##.', '.#..', '.#..'],
  ['.###', '.#..', '.##.', '#..#', '#..#', '.##.'],
  ['.##', '#..', '.#.', '#..', '.##'],
];
function zeichen(b: Buf, n: number, x: number, y: number, c: number): void {
  GRIECHISCH[n].forEach((zeile, j) => [...zeile].forEach((z, i) => z === '#' && px(b, x + i, y + j, c)));
}

/** What stands on the floors and does not move, cell by cell (»row,column«). Everything else that is fixed is a crate. */
type Art = 'kiste' | 'eimer' | 'turm' | 'pruefer' | 'kurbeln' | 'staender' | 'lampe';
const MOEBEL: Record<string, Record<string, Art>> = {
  lampe: { '0,2': 'kurbeln', '2,1': 'eimer' },
  zwei: { '0,0': 'kurbeln', '3,4': 'eimer' },
  // The lamp stands where the two rounds before have put it, and the inspector watches from the tower.
  alle: { '0,0': 'lampe', '2,4': 'turm', '2,5': 'pruefer', '3,5': 'staender', '4,2': 'eimer' },
};
/** Where somebody comes to rest (»bleibt … stehen«) and what they bump into (»stößt gegen …«). */
const MOEBEL_AN: Record<Art, string> = { kiste: 'an der Kiste', eimer: 'am Eimer', turm: 'am Turm', pruefer: 'am Turm', kurbeln: 'am Kurbelkasten', staender: 'am Garderobenständer', lampe: 'an der Lampe' };
const MOEBEL_GEGEN: Record<Art, string> = { kiste: 'die Kiste', eimer: 'den Eimer', turm: 'den Turm', pruefer: 'den Turm', kurbeln: 'den Kurbelkasten', staender: 'den Garderobenständer', lampe: 'die Lampe' };
/** What the old page said when the cube was touched, in its order. The fourth stays. */
const BERUEHRT = [
  '„Aus Gründen der Testleistung bitten wir Sie, den Kalibrierungswürfel nicht unnötig zu berühren.“ So stand es in Kammer 03. Die Lampe fühlt sich nicht gemeint.',
  '„Diese Bitte wurde offenbar als Einladung missverstanden.“',
  '„Der Würfel ist kein Haustier.“ Die Lampe auch nicht.',
  '„Das System möchte betonen, dass wiederholtes Antippen keine wissenschaftlich anerkannte Methode ist.“',
];

export function bremswegPanel(o: BremswegOpts): PixelPanel {
  let round = o.round;
  let stand: Stand = o.stand.slice();
  let zuege = o.zuege;
  let gewaehlt: number | null = null;
  let verlauf: Array<{ stand: Stand; zuege: number }> = [];
  let done = false;
  /** Timers of this board. They end with it, however it is closed. */
  const timers: number[] = [];
  const spaeter = (fn: () => void, ms: number): void => void timers.push(window.setTimeout(fn, ms));
  let meldung: Array<string | [string, 'ok' | 'err']> = [];
  let beruehrt = 0;
  /** Somebody on the way: drawn between two cells while the clock runs. */
  let fahrt: { wer: number; von: number; nach: number; t0: number; dauer: number } | null = null;
  let tipp: { key: string; zuege: Zug[] | null } | null = null;

  const g = (): Boden => BOEDEN[round];
  const gx = () => 3 + Math.floor((LINKS - 4 - (g().w * P - 1)) / 2);
  const gy = () => 12 + Math.floor((H - 14 - (g().h * P - 1)) / 2);
  const zelle = (n: number) => { const f = feld(g(), n); return { x: gx() + f.c * P, y: gy() + f.r * P }; };
  const wer = (i: number): Wer => g().rutscher[i].id as Wer;
  const moebel = (r: number, c: number): Art => MOEBEL[g().id]?.[`${r},${c}`] ?? 'kiste';
  const amZiel = (): number => g().rutscher.filter((x, i) => x.ziel && amPlatz(g(), stand, i)).length;
  const plaetze = (): number => g().rutscher.filter((x) => x.ziel).length;

  // ------------------------------------------------------------------ picture

  function lampe(b: Buf, x: number, y: number): void {
    // A lamp on its wooden crate, from above: the crate, the shade, the light.
    rect(b, x + 2, y + 2, Z - 4, Z - 4, C.BR1);
    rect(b, x + 3, y + 3, Z - 6, Z - 6, C.BR3);
    for (let i = 3; i < Z - 3; i += 4) rect(b, x + i, y + 3, 1, Z - 6, C.BR2);
    scheibe(b, x, y, 5.8, (d) => (d > 4.7 ? C.BR0 : d > 2.9 ? C.AMBER : C.WHITE));
  }

  function figur(b: Buf, i: number, x: number, y: number): void {
    const w = wer(i);
    const da = amPlatz(g(), stand, i) && !fahrt;
    rect(b, x, y, Z, Z, da ? C.G0 : C.S2);
    if (w === 'lampe') lampe(b, x, y);
    else face(b, w, LAUNE[w][da ? 1 : 0], x + 1, y + 1, Z - 2);
    frame(b, x, y, Z, Z, gewaehlt === i && !done ? C.WHITE : da ? C.MINT : C.S6);
    if (gewaehlt === i && !done) frame(b, x - 1, y - 1, Z + 2, Z + 2, C.WHITE);
    // Whose place is whose: the same letter on both.
    if (g().rutscher[i].ziel) {
      rect(b, x + Z - 8, y + Z - 9, 8, 9, C.VOID);
      zeichen(b, i, x + Z - 7, y + Z - 8, da ? C.MINT : C.AMBER);
    }
    if (da) check(b, x + 1, y + 1, C.MINT);
  }

  function festes(b: Buf, r: number, c: number, x: number, y: number): void {
    const art = moebel(r, c);
    rect(b, x, y, Z, Z, C.VOID);
    if (art === 'eimer') {
      scheibe(b, x, y, 8.2, (d) => (d > 6.8 ? C.S8 : d > 5.6 ? C.S5 : C.S1));
      zeichen(b, 4, x + 9, y + 8, C.S7);
      return;
    }
    if (art === 'lampe') {
      lampe(b, x, y);
      return;
    }
    if (art === 'kurbeln') {
      // The wooden box with the four yellow cranks.
      rect(b, x + 1, y + 3, Z - 2, Z - 6, C.BR1);
      rect(b, x + 2, y + 4, Z - 4, Z - 8, C.BR3);
      for (let i = 0; i < 4; i++) {
        rect(b, x + 3 + i * 4, y + 8, 2, 4, C.AMBER);
        px(b, x + 3 + i * 4 + (i % 2 ? 2 : -1), y + 8, C.OCHRE);
      }
      return;
    }
    if (art === 'staender') {
      // The coat stand from above: mostly hat.
      scheibe(b, x, y, 8.4, (d) => (d > 7.2 ? C.S4 : d > 4.2 ? C.S6 : d > 3.2 ? C.S3 : C.S7));
      return;
    }
    if (art === 'turm' || art === 'pruefer') {
      rect(b, x + 1, y + 1, Z - 2, Z - 2, C.S5);
      rect(b, x + 2, y + 2, Z - 4, Z - 4, C.S3);
      rect(b, x + 3, y + 3, Z - 6, 2, C.S6);
      if (art === 'pruefer') {
        // Somebody sits up there and takes notes: a round white head, six flaps.
        scheibe(b, x, y, 6.8, (d) => (d > 5.7 ? C.S7 : C.WHITE));
        rect(b, x + 5, y + 8, 10, 4, C.G0);
        for (let i = 0; i < 4; i++) rect(b, x + 6 + i * 2, y + 9, 1, 2, C.MINT);
      }
      return;
    }
    rect(b, x + 1, y + 1, Z - 2, Z - 2, C.BR1);
    rect(b, x + 2, y + 2, Z - 4, Z - 4, C.BR2);
    rect(b, x + 2, y + 9, Z - 4, 2, C.BR0);
    rect(b, x + 9, y + 2, 2, Z - 4, C.BR0);
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    const q = g();
    text(b, 'DIE BÜHNE VON OBEN, FRISCH GESTRICHEN', 2, 2, C.S8);
    const x0 = gx();
    const y0 = gy();
    // The wall behind: the sheet is up there.
    rect(b, x0 - 2, y0 - 3, q.w * P + 3, 2, C.S6);
    rect(b, x0 - 2, y0 - 2, 1, q.h * P + 3, C.S5);
    rect(b, x0 + q.w * P, y0 - 2, 1, q.h * P + 3, C.S5);
    rect(b, x0 - 2, y0 + q.h * P, q.w * P + 3, 1, C.S5);
    for (let r = 0; r < q.h; r++)
      for (let c = 0; c < q.w; c++) {
        const x = x0 + c * P;
        const y = y0 + r * P;
        if (istFest(q, r, c)) {
          festes(b, r, c, x, y);
          continue;
        }
        // Wet paint: a floor with a shine on it.
        rect(b, x, y, Z, Z, C.S2);
        rect(b, x + 1, y + 1, Z - 2, 1, C.S3);
        px(b, x + 3, y + 3, C.S4);
      }
    // The places, in chalk.
    q.rutscher.forEach((x, i) => {
      if (!x.ziel) return;
      const p = { x: x0 + x.ziel.c * P, y: y0 + x.ziel.r * P };
      const da = amPlatz(q, stand, i);
      const farbe = da ? C.MINT : C.AMBER;
      for (let k = 2; k < Z - 2; k += 2) {
        px(b, p.x + k, p.y + 1, farbe);
        px(b, p.x + k, p.y + Z - 2, farbe);
        px(b, p.x + 1, p.y + k, farbe);
        px(b, p.x + Z - 2, p.y + k, farbe);
      }
      zeichen(b, i, p.x + 7, p.y + 6, farbe);
    });
    const jetzt = performance.now();
    if (fahrt && jetzt - fahrt.t0 >= fahrt.dauer) fahrt = null;
    stand.forEach((n, i) => {
      if (fahrt?.wer === i) return;
      const p = zelle(n);
      figur(b, i, p.x, p.y);
    });
    if (fahrt) {
      const k = Math.min(1, (jetzt - fahrt.t0) / fahrt.dauer);
      const e = 1 - (1 - k) ** 2;
      const a = zelle(fahrt.von);
      const z = zelle(fahrt.nach);
      figur(b, fahrt.wer, Math.round(a.x + (z.x - a.x) * e), Math.round(a.y + (z.y - a.y) * e));
    }
    // A place somebody else is standing on would be hidden: its frame and its letter go on top of them.
    q.rutscher.forEach((x, i) => {
      if (!x.ziel) return;
      const n = x.ziel.r * q.w + x.ziel.c;
      const auf = stand.findIndex((s, k) => s === n && k !== i);
      if (auf < 0 || fahrt?.wer === auf) return;
      const p = zelle(n);
      for (let k = 2; k < Z - 2; k += 2) {
        px(b, p.x + k, p.y + 1, C.AMBER);
        px(b, p.x + k, p.y + Z - 2, C.AMBER);
        px(b, p.x + 1, p.y + k, C.AMBER);
        px(b, p.x + Z - 2, p.y + k, C.AMBER);
      }
      rect(b, p.x + 1, p.y + 1, 7, 8, C.VOID);
      zeichen(b, i, p.x + 2, p.y + 2, C.AMBER);
    });
    // The pad: four arrows round the one who is chosen.
    for (const [id, dx, dy] of [['O', 1, 0], ['L', 0, 1], ['R', 2, 1], ['U', 1, 2]] as const) {
      const x = PAD.x + dx * PAD.p;
      const y = PAD.y + dy * PAD.p;
      // Lit: somebody is chosen and has room to slide that way.
      const an = gewaehlt !== null && !done && rutschen(q, stand, gewaehlt, id).weg.length > 0;
      rect(b, x, y, PAD.z, PAD.z, an ? C.BR0 : C.S1);
      frame(b, x, y, PAD.z, PAD.z, focus === `p.${id}` ? C.WHITE : an ? C.BR3 : C.S4);
      const cx = x + 11;
      const cy = y + 11;
      const f = an ? C.AMBER : C.S5;
      if (id === 'O') arrowHead(b, cx, cy - 4, 0, -1, f, 6);
      if (id === 'U') arrowHead(b, cx, cy + 4, 0, 1, f, 6);
      if (id === 'L') arrowHead(b, cx - 4, cy, -1, 0, f, 6);
      if (id === 'R') arrowHead(b, cx + 4, cy, 1, 0, f, 6);
    }
    // In the middle: who is chosen. Touching them is possible, and was never recommended.
    const mx = PAD.x + PAD.p;
    const my = PAD.y + PAD.p;
    rect(b, mx, my, PAD.z, PAD.z, C.S1);
    frame(b, mx, my, PAD.z, PAD.z, focus === 'p.x' ? C.WHITE : C.S4);
    if (gewaehlt !== null) {
      const w = wer(gewaehlt);
      if (w === 'lampe') lampe(b, mx + 1, my + 1);
      else face(b, w, LAUNE[w][0], mx + 1, my + 1, PAD.z - 2);
    } else rect(b, mx + 8, my + 8, 6, 6, C.S5);
    textC(b, gewaehlt === null ? 'WEN?' : KURZ[wer(gewaehlt)], PAD.x + PAD.p + 11, PAD.y + 3 * PAD.p + 3, gewaehlt === null ? C.S7 : C.WHITE);
    // Counters.
    text(b, 'AM PLATZ', LINKS + 6, H - 24, C.S8);
    text(b, `${amZiel()}/${plaetze()}`, W - 22, H - 24, amZiel() === plaetze() ? C.MINT : C.AMBER);
    text(b, 'ZÜGE', LINKS + 6, H - 13, C.S8);
    text(b, String(zuege), W - 22, H - 13, C.WHITE);
    if (done) check(b, LINKS - 10, 1, C.MINT);
  }

  // ------------------------------------------------------------------ moves

  function melde(): void {
    o.onChange(round, stand.slice(), zuege);
    tipp = null;
    if (fertig(g(), stand)) finish();
    else panel.update();
  }

  function waehle(i: number): void {
    if (done) return;
    gewaehlt = i;
    meldung = [`${gross(wer(i))} ist dran. Wohin?`];
    o.sfx('blip', { volume: 0.35 });
    panel.update();
  }

  function schiebe(wohin: Richtung): void {
    if (done) return;
    if (gewaehlt === null) {
      meldung = [['Tipp zuerst an, wer rutschen soll.', 'err']];
      panel.update();
      return;
    }
    const i = gewaehlt;
    const w = wer(i);
    const z = rutschen(g(), stand, i, wohin);
    const an = z.bremse.art === 'rand' ? 'an der Wand' : z.bremse.art === 'fest' ? MOEBEL_AN[moebel(z.bremse.feld.r, z.bremse.feld.c)] : `an ${wer(z.bremse.wer) === 'lampe' ? 'der Lampe' : NAME[wer(z.bremse.wer)]}`;
    const gegen = z.bremse.art === 'rand' ? 'die Wand' : z.bremse.art === 'fest' ? MOEBEL_GEGEN[moebel(z.bremse.feld.r, z.bremse.feld.c)] : NAME[wer(z.bremse.wer)];
    if (!z.weg.length) {
      // The old page's words for a push that goes nowhere.
      meldung = [[`${gross(w)} stößt sofort gegen ${gegen}. Das System nennt das „kurze Reise mit klarer Grenze“.`, 'err']];
      o.sfx('bump', { volume: 0.4 });
      panel.update();
      return;
    }
    verlauf.push({ stand: stand.slice(), zuege });
    const von = stand[i];
    stand = z.stand;
    zuege++;
    if (!o.reducedMotion) fahrt = { wer: i, von, nach: stand[i], t0: performance.now(), dauer: Math.min(360, 90 + z.weg.length * 60) };
    o.sfx('blip', { volume: 0.4 });
    spaeter(() => o.sfx(z.bremse.art === 'rutscher' ? 'tink' : 'thud', { volume: 0.4 }), o.reducedMotion ? 0 : Math.min(360, 90 + z.weg.length * 60));
    const ziel = g().rutscher[i].ziel;
    const drueber = !!ziel && z.weg.slice(0, -1).some((f) => f.r === ziel.r && f.c === ziel.c);
    meldung = [`${gross(w)} rutscht ${WORT[wohin]} bis zum Stillstand ${an}.`];
    if (amPlatz(g(), stand, i)) meldung.push([`${gross(w)} steht am Platz und behauptet, das sei komplett geplant gewesen.`, 'ok']);
    else if (drueber) meldung.push([`${gross(w)} ist über den eigenen Platz hinweggerutscht. Ein Platz zählt nur, wenn man darauf zum Stillstand kommt.`, 'err']);
    else meldung.push('Kein Platz erreicht. Der Boden gibt sich unbeeindruckt.');
    melde();
  }

  function finish(): void {
    done = true;
    gewaehlt = null;
    const letzte = round === BOEDEN.length - 1;
    meldung = [
      [
        letzte
          ? 'Alle vier stehen, wo sie auf dem alten Foto stehen. Bremsen hatte niemand. Es stand nur immer jemand im Weg.'
          : round === 0
            ? 'Die Lampe steht. So war es in Kammer 03: „Der Würfel hatte keine Bremsen, aber immerhin eine Richtung.“'
            : 'Beide stehen. Die Lampe hat an R-3MI gebremst und R-3MI an der Wand. Wände sind heute knapp.',
        'ok',
      ],
    ];
    panel.update();
    spaeter(() => o.sfx('solved', { volume: 0.7 }), 300);
    spaeter(
      () => {
        if (letzte) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        stand = anfang(g());
        zuege = 0;
        verlauf = [];
        gewaehlt = null;
        meldung = [];
        done = false;
        tipp = null;
        o.onChange(round, stand.slice(), 0);
        panel.update();
      },
      o.reducedMotion ? 1800 : 2800,
    );
  }

  // ------------------------------------------------------------------ words

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (meldung.length) return meldung;
    const erste = g().rutscher.length === 1 ? 'Tipp die Lampe an und dann auf einen Pfeil.' : 'Tipp jemanden an und dann auf einen Pfeil.';
    // The first sentence is the one Kammer 03 opened with.
    return round === 0
      ? ['„Würfel-System bereit. Für die Testleistung bitte davon absehen, den Würfel unnötig zu berühren.“', `Heute ist der Würfel eine Lampe auf einer Kiste. ${erste}`]
      : [`Der Boden ist noch nass. ${erste}`];
  }

  /** The way from here to the end, looked up once for each position. */
  function weiter(): Zug[] | null {
    const key = stand.join(',');
    if (tipp?.key !== key) tipp = { key, zuege: loesen(g(), stand) };
    return tipp.zuege;
  }
  const sag = (z: Zug): string => `${gross(wer(z.wer))} ${WORT[z.wohin]}`;
  const helpText = (stage: number): string => {
    if (stage <= 1)
      return [
        'Der alte Hinweis gilt noch: „Planen Sie also nicht das nächste Feld, sondern den nächsten Haltepunkt.“ Neben dem Platz der Lampe steht etwas. Lass sie von der anderen Seite dagegenrutschen.',
        'Neben dem Platz der Lampe ist nichts, woran sie bremsen könnte. Dort gehört also zuerst R-3MI hin. Danach erst die Lampe.',
        'Frag dich bei jedem Platz: Was muss daneben stehen, damit man genau dort zum Stillstand kommt? Bring zuerst die Bremse hin und dann den, der bremsen soll.',
      ][round];
    const z = weiter();
    if (!z) return 'Von dieser Stellung aus kenne ich keinen Weg. Drück „Von vorn“, dann sage ich dir die ersten Züge.';
    if (!z.length) return 'Es stehen schon alle.';
    if (stage === 2) return `Der nächste Zug von hier aus: ${sag(z[0])}. Danach sind es noch ${zahl(z.length - 1, 'einer')}.`;
    return `Von hier aus sind es ${z.length === 1 ? 'ein Zug' : `${zahl(z.length)} Züge`}: ${z.map(sag).join(', ')}.`;
  };
  const help = helpOf(o, helpText);

  function hits(): Hit[] {
    const out: Hit[] = [];
    stand.forEach((n, i) => {
      const p = zelle(n);
      const da = amPlatz(g(), stand, i);
      out.push({ id: `s.${i}`, x: p.x, y: p.y, w: Z, h: Z, label: `${gross(wer(i))}${da ? ', am Platz' : ''}${gewaehlt === i ? ', ausgewählt' : ''}`, disabled: done, pressed: gewaehlt === i, onClick: () => waehle(i) });
    });
    for (const [id, dx, dy] of [['O', 1, 0], ['L', 0, 1], ['R', 2, 1], ['U', 1, 2]] as const)
      out.push({ id: `p.${id}`, x: PAD.x + dx * PAD.p, y: PAD.y + dy * PAD.p, w: PAD.z, h: PAD.z, label: `${WORT[id]} ${PFEIL[id]}`, disabled: done || gewaehlt === null, onClick: () => schiebe(id) });
    out.push({
      id: 'p.x',
      x: PAD.x + PAD.p,
      y: PAD.y + PAD.p,
      w: PAD.z,
      h: PAD.z,
      label: 'Berühren',
      disabled: done || gewaehlt === null,
      onClick: () => {
        if (gewaehlt === null) return;
        beruehrt++;
        const w = wer(gewaehlt);
        meldung = [
          w === 'lampe'
            ? BERUEHRT[Math.min(beruehrt, BERUEHRT.length) - 1]
            : `Du tippst ${NAME[w]} an. Das zählt nicht als Zug. ${w === 'r3mi' ? 'R-3MI zuckt zusammen und rutscht dabei genau null Felder.' : w === 'vtgm' ? 'V-TGM sieht dich an. Lange.' : w === 'crow' ? 'N3-CR0W nickt. Gelassenheit ist auch eine Bremse.' : 'Links kichert. Rechts hält sich an Links fest.'}`,
        ];
        o.sfx('tink', { volume: 0.3 });
        panel.update();
      },
    });
    return out;
  }

  // A reload in the short beat after the last push of a floor: it is done already, so on to the next.
  if (fertig(g(), stand)) {
    if (round < BOEDEN.length - 1) {
      round++;
      stand = anfang(g());
      zuege = 0;
      o.onChange(round, stand.slice(), 0);
    } else spaeter(finish, 0);
  }

  const panel = pixelPanel({
    id: 'bremsweg',
    tag: '◤ BREMSWEG',
    title: () => g().name,
    aria: 'Alle über den frisch gestrichenen Boden auf ihre Plätze rutschen lassen',
    w: W,
    h: H,
    goal: () =>
      [
        'Bring die Lampe auf ihren Platz. Sie rutscht, bis sie etwas aufhält.',
        'Bring die Lampe und R-3MI auf ihre Plätze. Wer rutscht, braucht eine Bremse.',
        'Bring alle vier auf ihre Plätze, so wie sie auf dem alten Foto stehen.',
      ][round],
    steps: () => [
      'Tipp an, wer rutschen soll, und dann auf einen Pfeil. Mit der Tastatur gehen auch die Pfeiltasten.',
      'Wer losfährt, rutscht in dieser Richtung weiter, bis eine Wand, ein Möbel oder jemand anderes im Weg ist.',
      'Ein Platz zählt nur für das gleiche Zeichen, und nur, wenn man genau darauf zum Stillstand kommt.',
      'Verrennen kann man sich nicht: Von jeder Stellung aus geht es noch. „Zug zurück“ nimmt den letzten Zug zurück.',
      round === 0
        ? 'So stand es in Kammer 03: „Er rutscht in eine Richtung, bis ihn eine Wand stoppt.“ Auf Epsilon steht heute ein Eimer.'
        : round === 1
          ? 'Neu ist nur: Auch wer selbst rutscht, kann für andere die Bremse sein.'
          : `Fertig ist es, wenn alle vier gleichzeitig auf ihrem Platz stehen. Es geht in ${zahl(g().kuerzeste)} Zügen, aber mehr sind auch erlaubt.`,
    ],
    draw,
    hits,
    readout,
    actions: () => [
      {
        id: 'zurueck',
        label: 'Zug zurück',
        key: 'Z',
        disabled: done || !verlauf.length,
        onClick: () => {
          const v = verlauf.pop();
          if (!v) return;
          stand = v.stand;
          zuege = v.zuege;
          fahrt = null;
          meldung = ['Ein Zug zurück.'];
          o.sfx('thud', { volume: 0.4 });
          melde();
        },
      },
      {
        id: 'vorn',
        label: 'Von vorn',
        disabled: done || (!zuege && !verlauf.length),
        onClick: () => {
          verlauf.push({ stand: stand.slice(), zuege });
          stand = anfang(g());
          zuege = 0;
          gewaehlt = null;
          fahrt = null;
          meldung = ['Alle zurückgesetzt. Die Anlage tut so, als wäre das nie passiert.'];
          o.sfx('thud', { volume: 0.5 });
          melde();
        },
      },
    ],
    help,
    exact: true,
    onArrow: (k) => schiebe(({ up: 'O', down: 'U', left: 'L', right: 'R' } as const)[k]),
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !!fahrt,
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
