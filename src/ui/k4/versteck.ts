/**
 * RÄTSEL 1 „Links ist rechts“: seven painted flats, somebody behind each of them, and a
 * whisper from everybody. Above every flat the row is seen from the ceiling, so that it is
 * plain to see who has their nose against the wood and who leans on it.
 */

import { blendeBild, BW } from '../../art/rooms/k4/teile';
import { C } from '../../art/palette';
import { BLENDEN, type Blende } from '../../content/rooms/k4.layout';
import { geloest, leer, loesungen, REIHEN, stelle, stimmt, type Lehnt, type Plaetze, type Wer } from '../../game/puzzles/k4/versteck';
import { arrowHead, bevel, check, dither, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { ease, face, helpOf, type BoardOpts } from '../k2/draw';

export interface VersteckOpts extends BoardOpts {
  round: number;
  plaetze: Plaetze;
  onChange: (round: number, p: Plaetze) => void;
  onSolved: () => void;
}

const W = 206;
/** One flat: cropped a little on both sides, so that seven of them fit. */
const FW = 28;
const FH = 64;
const FY = 16;
const LEUTE = FY + FH + 13;
const KH = 53;
const H = LEUTE + KH + 1;

/** Which flats are used in which round. */
const KULISSEN: readonly (readonly Blende[])[] = [['palme', 'tuer', 'loewe'], BLENDEN];
const NOMEN: Record<Blende, string> = { saeule: 'Säule', palme: 'Palme', fenster: 'Fenster', tuer: 'Doppeltür', kamin: 'Kamin', loewe: 'Löwe', saeule2: 'zweite Säule' };

export const NAMEN: Record<Wer, string> = { r3mi: 'R-3MI', vtgm: 'V-TGM', gun: 'GUN1-BANDE', zottl: 'Z0TTL-77', h1: 'H1', hatzz: 'HATZZ', crow: 'N3-CR0W' };
const KURZ: Record<Wer, string> = { r3mi: 'R-3MI', vtgm: 'V-TGM', gun: 'GUN1', zottl: 'Z0TTL', h1: 'H1', hatzz: 'HATZZ', crow: 'CR0W' };
const LAUNE: Record<Wer, [string, string]> = { r3mi: ['nervous', 'happy'], vtgm: ['deadpan', 'amused'], gun: ['beide', 'beide'], zottl: ['neutral', 'grin'], h1: ['skeptisch', 'froh'], hatzz: ['erstaunt', 'froh'], crow: ['trocken', 'freude'] };
/** The colour of the head as seen from the ceiling. */
const HAUBE: Record<Wer, number> = { r3mi: C.S9, vtgm: C.S10, gun: C.S4, zottl: C.OCHRE, h1: C.AMBER, hatzz: C.MINT, crow: C.S5 };

/** What they whisper. The rule behind every sentence is in `puzzles/k4/versteck.ts`. */
/**
 * Every sentence says its clue in full, and the joke after it never touches left or right. (Nobody calls
 * the two penguins by their names here: „Links“ and „Rechts“ would be one clue too many.) V-TGM whispers
 * in English, as always; the German follows, because the clue has to be readable.
 */
export const FLUESTERN: Array<Partial<Record<Wer, string>>> = [
  {
    hatzz: '„R-3MI steht DIREKT links von mir! Seine Antenne KITZELT!“',
    gun: '„Rechts von uns steht niemand mehr. Von dort zieht es nämlich.“',
    r3mi: '„Hier ist NIEMAND! Schreib das bitte genau so auf!“',
  },
  {
    vtgm: '“Four stand between HATZZ and me. Not enough.” Zwischen HATZZ und mir stehen genau vier. Das sind zu wenige.',
    h1: '„V-TGM steht irgendwo links von mir. Ich erkenne es daran, dass von dort überhaupt nichts kommt.“',
    gun: '„Links von uns stehen GENAU vier! Wir haben zweimal gezählt, jeder einmal!“',
    crow: '„Direkt links von mir steht GUN1-BANDE. Einer der beiden muss gleich niesen. Ich bleibe gelassen.“',
    r3mi: '„HATZZ steht direkt links von mir! Und KLAPPERT vor Aufregung!“',
    hatzz: '„H1 steht irgendwo RECHTS von mir! Ich hab GEWUNKEN, aber durch Holz sieht man so schlecht!“',
    zottl: '„V-TGM steht irgendwo rechts von mir. Und ich steh auf einem Pinsel, aber das gehört nicht hierher.“',
  },
];
const ORDNUNG = ['erste', 'zweite', 'dritte', 'vierte', 'fünfte', 'sechste', 'siebte'];

/** Somebody behind a flat, seen from above: a round head and a nose. The wood is at the bottom. */
function vonOben(b: Buf, cx: number, y: number, wer: Wer, lehnt: Lehnt, hell = true): void {
  const cy = y + (lehnt === 'nase' ? 5 : 7);
  for (let j = -4; j <= 4; j++)
    for (let i = -4; i <= 4; i++) {
      const d = Math.hypot(i, j);
      if (d > 4.3) continue;
      px(b, cx + i, cy + j, d > 3.4 ? C.VOID : i + j < -2 ? C.WHITE : hell ? HAUBE[wer] : C.S6);
    }
  const s = lehnt === 'nase' ? 1 : -1;
  rect(b, cx - 1, cy + s * 5, 3, 1, C.SALMON);
  px(b, cx, cy + s * 6, C.SALMON);
  // Shoulders, a little behind the nose.
  rect(b, cx - 6, cy - s, 2, 2, C.S5);
  rect(b, cx + 5, cy - s, 2, 2, C.S5);
}

export function versteckPanel(o: VersteckOpts): PixelPanel {
  let round = o.round;
  let p = o.plaetze.slice();
  let sel: Wer | null = null;
  let done = false;
  let doneAt = 0;
  /** Timers of this board. They end with it, however it is closed. */
  const timers: number[] = [];
  const spaeter = (fn: () => void, ms: number): void => void timers.push(window.setTimeout(fn, ms));

  const reihe = () => REIHEN[round];
  const n = () => reihe().wer.length;
  const x0 = () => Math.floor((W - (n() * (FW + 1) - 1)) / 2);
  const fx = (i: number) => x0() + i * (FW + 1);
  const lehnt = (w: Wer): Lehnt => reihe().lehnt[w]!;

  function kulisse(b: Buf, i: number, focus: string | null): void {
    const bild = blendeBild(KULISSEN[round][i]);
    const x = fx(i);
    const cut = (BW - FW) >> 1;
    for (let j = 0; j < FH; j++) for (let k = 0; k < FW; k++) px(b, x + k, FY + j, bild.d[j * bild.w + k + cut]);
    frame(b, x, FY, FW, FH, C.VOID);
    rect(b, x, FY, FW, 1, C.BR3);
    const w = p[i];
    if (focus === `k.${i}` || (sel && !done)) frame(b, x, FY, FW, FH, focus === `k.${i}` ? C.WHITE : C.AMBER);
    if (w) {
      vonOben(b, x + FW / 2, 1, w, lehnt(w));
      if (done) return;
      // The name tag, on a thread.
      rect(b, x + 13, FY + 30, 1, 5, C.S9);
      rect(b, x, FY + 35, FW, 29, C.VOID);
      rect(b, x + 1, FY + 36, FW - 2, 27, sel === w ? C.BR3 : C.S2);
      face(b, w, LAUNE[w][0], x + 1, FY + 37, 26);
      frame(b, x, FY + 35, FW, 29, sel === w ? C.WHITE : C.S8);
    } else {
      rect(b, x + 13, FY + 44, 1, 5, C.S9);
      bevel(b, x + 7, FY + 49, 14, 12, C.BR3, C.OCHRE, C.BR1, C.VOID);
      textC(b, '?', x + 14, FY + 52, C.WHITE);
    }
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    dither(b, 0, 0, W, FY, C.VOID, C.S1, 0.5);
    dither(b, 0, FY, W, FH + 12, C.S1, C.S2, 0.35);
    // Red carpet along the flats.
    rect(b, 0, FY + FH, W, 11, C.RED_D);
    rect(b, 0, FY + FH, W, 1, C.VOID);
    rect(b, 0, FY + FH + 2, W, 1, C.AMBER);
    rect(b, 0, FY + FH + 9, W, 1, C.AMBER);
    text(b, 'DEIN LINKS', 9, FY + FH + 4, C.PEACH);
    arrowHead(b, 3, FY + FH + 6, -1, 0, C.PEACH, 3);
    text(b, 'DEIN RECHTS', W - 9 - 43, FY + FH + 4, C.PEACH);
    arrowHead(b, W - 4, FY + FH + 6, 1, 0, C.PEACH, 3);
    textC(b, 'HIER STEHST DU', W / 2, FY + FH + 4, C.SALMON);
    for (let i = 0; i < n(); i++) kulisse(b, i, focus);

    if (done) {
      // Everybody comes up at once.
      const k = o.reducedMotion ? 1 : ease((performance.now() - doneAt) / 420);
      for (let i = 0; i < n(); i++) {
        const w = p[i]!;
        const y = FY + 40 - Math.round(38 * k);
        rect(b, fx(i), y - 1, FW, 28, C.S2);
        face(b, w, LAUNE[w][1], fx(i) + 1, y, 26);
        frame(b, fx(i), y - 1, FW, 28, C.MINT);
      }
    }

    // The cards: who is it, and how do they stand?
    reihe().wer.forEach((w, i) => {
      const x = fx(i);
      const y = LEUTE;
      const weg = p.includes(w);
      dither(b, x, y, FW, KH, weg ? C.VOID : C.S2, C.S1, weg ? 0.6 : 0.3);
      if (!weg) face(b, w, LAUNE[w][0], x + 1, y + 1, 26);
      else check(b, x + 11, y + 10, C.S6);
      textC(b, KURZ[w], x + FW / 2, y + 28, sel === w ? C.WHITE : weg ? C.S6 : C.S9);
      // How they stand, and (the one thing that is easy to get wrong) which way „left“ goes for them.
      const nase = lehnt(w) === 'nase';
      textC(b, nase ? 'NASE' : 'RÜCKEN', x + 14, y + 35, weg ? C.S5 : nase ? C.SALMON : C.S8);
      rect(b, x + 3, y + 42, FW - 6, 1, weg ? C.BR2 : C.OCHRE);
      const pfeil = weg ? C.S5 : C.AMBER;
      text(b, 'LINKS', x + (nase ? 2 : 7), y + 45, pfeil);
      arrowHead(b, nase ? x + 25 : x + 2, y + 47, nase ? 1 : -1, 0, pfeil, 3);
      frame(b, x, y, FW, KH, sel === w ? C.WHITE : focus === `w.${w}` ? C.S9 : C.S4);
      if (sel === w) frame(b, x - 1, y - 1, FW + 2, KH + 2, C.AMBER);
    });
  }

  function setze(q: Plaetze): void {
    p = q;
    o.onChange(round, p);
    if (geloest(reihe(), p)) finish();
  }

  function kulisseTipp(i: number): void {
    if (done) return;
    if (sel) {
      setze(stelle(p, sel, i));
      o.sfx('klack', { volume: 0.6 });
      sel = null;
    } else if (p[i]) {
      sel = p[i];
      o.sfx('blip', { volume: 0.5 });
    } else o.sfx('bump', { volume: 0.3 });
    panel.update();
  }

  function finish(): void {
    done = true;
    doneAt = performance.now();
    sel = null;
    spaeter(() => o.sfx('solved', { volume: 0.7 }), 300);
    spaeter(
      () => {
        if (round === REIHEN.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        p = leer(reihe());
        done = false;
        o.onChange(round, p);
        panel.update();
      },
      o.reducedMotion ? 1300 : 2200,
    );
  }

  // The gap next to each of them belongs to it: that way it is wide enough for a finger on a phone.
  const hits = (): Hit[] => [
    ...reihe().wer.map((_, i): Hit => ({
      id: `k.${i}`,
      x: fx(i),
      y: FY - 15,
      w: FW + 1,
      h: FH + 15,
      label: `${ORDNUNG[i]} Kulisse von links, ${NOMEN[KULISSEN[round][i]]}: ${p[i] ? NAMEN[p[i]!] : 'noch kein Name'}`,
      disabled: done,
      onClick: () => kulisseTipp(i),
    })),
    ...reihe().wer.map((w, i): Hit => ({
      id: `w.${w}`,
      x: fx(i),
      y: LEUTE,
      w: FW + 1,
      h: KH,
      label: `${NAMEN[w]}, ${lehnt(w) === 'nase' ? 'mit der Nase an der Kulisse' : 'mit dem Rücken an der Kulisse'}${p.includes(w) ? `, steht hinter der ${ORDNUNG[p.indexOf(w)]}n` : ''}`,
      pressed: sel === w,
      disabled: done,
      onClick: () => {
        sel = sel === w ? null : w;
        o.sfx('blip', { volume: 0.5 });
        panel.update();
      },
    })),
  ];

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [[round ? 'Alle sieben gefunden! Jeder Satz stimmt.' : 'Gefunden, alle drei! So haben sie heute früh geübt.', 'ok']];
    return [sel ? `${NAMEN[sel]} ist ausgewählt. Tipp jetzt auf die Kulisse, hinter der ${sel === 'gun' ? 'sie stehen' : `${NAMEN[sel]} steht`}.` : 'Tipp auf ein Gesicht und dann auf eine Kulisse.'];
  }

  /** The whispers, with a tick as soon as they can be checked. */
  function gefluestert(): Array<string | [string, 'ok' | 'err']> {
    const out: Array<string | [string, 'ok' | 'err']> = [];
    for (const w of reihe().wer) {
      const satz = FLUESTERN[round][w];
      if (!satz) continue;
      const h = reihe().hinweise.find((q) => q.von === w);
      const ok = h ? stimmt(reihe(), p, h) : null;
      const zeile = `${ok === true ? '✓ ' : ok === false ? '✗ ' : ''}${NAMEN[w]}: ${satz}`;
      out.push(ok === null ? zeile : [zeile, ok ? 'ok' : 'err']);
    }
    return out;
  }

  function helpText(stage: number): string {
    const loes = loesungen(reihe(), 1)[0];
    if (stage === 3) {
      const i = loes.findIndex((w, k) => p[k] !== w);
      return i < 0 ? 'Es stimmt schon alles.' : `Hinter der ${ORDNUNG[i]}n Kulisse von links (${NOMEN[KULISSEN[round][i]]}) steht ${NAMEN[loes[i]]}.`;
    }
    if (round === 0) return stage === 1 ? 'Stell dir vor, HATZZ guckt durch das Holz: genau in dein Gesicht. Wenn dir jemand gegenübersteht, ist sein Links dein Rechts.' : 'GUN1-BANDE lehnt mit dem Rücken an der Kulisse und guckt in dieselbe Richtung wie du. „Rechts ist niemand mehr“ heißt also: ganz rechts außen.';
    return stage === 1
      ? 'Fang bei GUN1-BANDE an, denn dieser Satz braucht niemand anderen: genau vier Leute auf einer Seite. Die Nase ist an der Kulisse, also sind die vier von dir aus gesehen rechts.'
      : 'Zwischen V-TGM und HATZZ stehen vier. Bei sieben Plätzen gibt es dafür nur zwei Möglichkeiten. Und R-3MI steht von dir aus gesehen direkt links von HATZZ.';
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'versteck',
    tag: '◤ VERSTECKSPIEL',
    title: () => (round ? 'WER STECKT WO?' : 'DIE ÜBUNG VON HEUTE FRÜH'),
    aria: 'Herausfinden, wer hinter welcher Kulisse steht',
    w: W,
    h: H,
    goal: () => (round ? 'Finde heraus, wer hinter welcher Kulisse steht. Am Ende muss jeder geflüsterte Satz stimmen.' : 'Drei haben das Verstecken heute früh schon geübt. Wer stand hinter welcher Kulisse?'),
    steps: () =>
      round
        ? [
            'Links und rechts meint jeder von sich aus. Der gelbe Pfeil unter dem Gesicht zeigt, wohin „links“ für diese Person geht.',
            'Nase an der Kulisse heißt: guckt zu dir, also ist sein Links dein Rechts. Rücken an der Kulisse heißt: guckt wie du.',
            'Tipp auf ein Gesicht, dann auf eine Kulisse. Ist sie besetzt, tauschen die beiden.',
            'Ein Haken vor einem Satz heißt: Er stimmt so. Ein Kreuz heißt: So kann es nicht sein.',
          ]
        : [
            'Jeder flüstert dir einen Satz zu. Links und rechts meint dabei jeder von sich aus!',
            'Wer mit der Nase an der Kulisse steht, guckt zu dir: Sein Links ist dein Rechts. Wer mit dem Rücken daran lehnt, guckt wie du.',
            'Damit du nicht jedes Mal umdenken musst: Der gelbe Pfeil unter dem Gesicht zeigt, wohin „links“ für diese Person geht.',
            'Tipp auf ein Gesicht, dann auf eine Kulisse. Ist sie besetzt, tauschen die beiden.',
          ],
    legend: () => [
      { icon: (b) => (vonOben(b, 8, 1, 'hatzz', 'nase'), rect(b, 1, 13, 14, 1, C.OCHRE)), h: 15, text: 'Nase an der Kulisse, von oben gesehen. Unten stehst du.' },
      { icon: (b) => (vonOben(b, 8, 1, 'gun', 'ruecken'), rect(b, 1, 13, 14, 1, C.OCHRE)), h: 15, text: 'Rücken an der Kulisse' },
      { icon: (b) => (rect(b, 2, 6, 9, 2, C.AMBER), arrowHead(b, 14, 7, 1, 0, C.AMBER, 3)), h: 15, text: 'Dahin geht „links“ für diese Person.' },
    ],
    draw,
    hits,
    readout,
    notes: gefluestert,
    actions: () => [
      {
        id: 'weg',
        label: 'Namen abnehmen',
        disabled: !sel || !p.includes(sel) || done,
        onClick: () => {
          const i = p.indexOf(sel!);
          sel = null;
          o.sfx('click');
          setze(p.map((w, k) => (k === i ? null : w)));
          panel.update();
        },
      },
      {
        id: 'reset',
        label: 'Von vorn',
        disabled: p.every((w) => !w) || done,
        onClick: () => {
          sel = null;
          o.sfx('click');
          setze(leer(reihe()));
          panel.update();
        },
      },
    ],
    help,
    exact: true,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => done && !o.reducedMotion,
    finishing: () => done,
  });
  // However the board goes away (its own button, Esc, or the main menu closing everything): nothing of it runs on.
  const destroy = panel.destroy;
  panel.destroy = () => {
    timers.forEach((t) => window.clearTimeout(t));
    destroy();
  };
  // Closed or reloaded in the beat after the last name tag was hung: everybody is found already, so it goes on from there.
  if (geloest(reihe(), p)) {
    finish();
    panel.update();
  }
  return panel;
}
