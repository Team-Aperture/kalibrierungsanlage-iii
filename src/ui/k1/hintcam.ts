/**
 * THE PAYOFF: HINWEIS GEBEN. The wanted bird stands in the middle, unseen by the two
 * testers. Beside it are two places under the document camera: one for R-3MI (a wrong
 * bird with the same headpiece) and one for V-TGM (a wrong bird with the same belly).
 * Two small check lists per place compare the bird on it with the wanted one, live. The
 * wanted bird itself is never allowed under the camera (a little privacy blind drops).
 */

import { penguinLarge, type HeadPiece } from '../../art/actors/penguins';
import { C } from '../../art/palette';
import { BELLIES, HEAD_NAMES, judgeStand, decoys, type Head } from '../../game/puzzles/versuch';
import { arrowHead, check, cross, dither, frame, rect, stamp, text, textC, type Buf, type Hit, pixelPanel, type PixelPanel } from './panel';
import { EMBLEM_NAME } from './reihe';

const W = 206;
const H = 140;
const COL_X = { r: 2, t: 70, v: 138 };
const COL_W = 66;
const COL_H = 88;
const LINE_X = (i: number) => 5 + i * 34;
const LINE_Y = 99;

export interface HintOpts {
  build: Head[];
  target: number;
  r: number | null;
  v: number | null;
  help: number;
  reducedMotion: boolean;
  sfx: (n: 'click' | 'deny' | 'beep' | 'whir' | 'paper') => void;
  onChange: (r: number | null, v: number | null) => void;
  onHelp: (stage: number) => void;
  onSend: (r: number, v: number) => void;
  onClose: () => void;
}

export function hintcamPanel(o: HintOpts): PixelPanel {
  let r = o.r;
  let v = o.v;
  let help = o.help;
  let active: 'r' | 'v' = r === null ? 'r' : 'v';
  let blind = 0;
  let sent = false;
  // Timers that call back into the game. The board can be torn down under them (leaving to the main menu
  // closes every window at once): none of them may then fire into a world that is gone.
  const pending: number[] = [];
  const later = (fn: () => void, ms: number) => void pending.push(window.setTimeout(fn, ms));
  const b = o.build;
  const t = o.target;

  const verdict = (who: 'r' | 'v') => judgeStand(b, t, who, who === 'r' ? r : v, who === 'r' ? v : r);

  const at = (who: 'r' | 'v') => (who === 'r' ? r : v);
  const sameHead = (i: number) => b[i] === b[t];
  const sameBelly = (i: number) => BELLIES[i] === BELLIES[t];

  function drawBird(buf: Buf, i: number, x: number, y: number): void {
    const p = penguinLarge(BELLIES[i], b[i] as HeadPiece);
    stamp(buf, p.data, x, y, p.w, p.h);
  }

  function drawStand(buf: Buf, who: 'r' | 'v', focus: string | null): void {
    const x = COL_X[who];
    const bird = at(who);
    const vd = verdict(who);
    dither(buf, x, 2, COL_W, COL_H, C.S2, C.S3, 0.3);
    textC(buf, who === 'r' ? 'FÜR R-3MI' : 'FÜR V-TGM', x + COL_W / 2, 6, who === active ? C.AMBER : C.WHITE);
    rect(buf, x + 10, 50, COL_W - 20, 3, C.S6);
    rect(buf, x + 14, 53, COL_W - 28, 2, C.S1);
    if (bird !== null) drawBird(buf, bird, x + 19, 15);
    else {
      textC(buf, '?', x + COL_W / 2, 32, C.S7);
      frame(buf, x + 19, 16, 28, 33, who === active ? C.AMBER : C.S5);
    }
    if (blind > performance.now() && who === active) {
      for (let j = 0; j < 36; j += 3) rect(buf, x + 10, 14 + j, COL_W - 20, 2, C.S8);
      textC(buf, 'PRIVAT', x + COL_W / 2, 30, C.VOID);
    }
    // What the example has to share with the wanted bird, and what not.
    const rows: Array<[string, boolean | null]> = [
      [`KOPF ${who === 'r' ? 'GLEICH' : 'ANDERS'}`, bird === null ? null : sameHead(bird) === (who === 'r')],
      [`BAUCH ${who === 'r' ? 'ANDERS' : 'GLEICH'}`, bird === null ? null : sameBelly(bird) === (who === 'v')],
    ];
    rows.forEach(([label, ok], k) => {
      const y = 59 + k * 14;
      rect(buf, x + 2, y, COL_W - 4, 12, C.S1);
      text(buf, label, x + 4, y + 4, ok === null ? C.S9 : ok ? C.MINT : C.SALMON);
      if (ok !== null) (ok ? check : cross)(buf, x + COL_W - 10, y + 3);
    });
    const col = vd === 'ok' ? C.MINT : vd === 'empty' ? (who === active ? C.AMBER : C.S5) : C.RED;
    frame(buf, x, 2, COL_W, COL_H, col);
    if (focus === `stand.${who}`) frame(buf, x - 1, 1, COL_W + 2, COL_H + 2, C.WHITE);
  }

  function draw(buf: Buf, _t: number, focus: string | null): void {
    dither(buf, 0, 0, W, H, C.S1, C.S2, 0.15);
    drawStand(buf, 'r', focus);
    drawStand(buf, 'v', focus);
    // The wanted bird, only visible up here.
    const x = COL_X.t;
    rect(buf, x, 2, COL_W, COL_H, C.BR0);
    frame(buf, x, 2, COL_W, COL_H, C.OCHRE);
    textC(buf, 'GESUCHT', x + COL_W / 2, 6, C.AMBER);
    rect(buf, x + 10, 50, COL_W - 20, 3, C.BR3);
    drawBird(buf, t, x + 19, 15);
    textC(buf, HEAD_NAMES[b[t]].nom.toUpperCase(), x + COL_W / 2, 63, C.WHITE);
    textC(buf, EMBLEM_NAME[BELLIES[t]].toUpperCase(), x + COL_W / 2, 77, C.WHITE);
    // The six birds to choose from.
    rect(buf, 2, LINE_Y + 36, W - 4, 3, C.BR2);
    for (let i = 0; i < 6; i++) {
      const bx = LINE_X(i);
      const used = r === i || v === i;
      if (used) {
        frame(buf, bx, LINE_Y + 2, 28, 33, C.S5);
        textC(buf, r === i ? 'R-3MI' : 'V-TGM', bx + 14, LINE_Y + 17, C.S8);
      } else drawBird(buf, i, bx, LINE_Y + 2);
      if (i === t) {
        frame(buf, bx - 1, LINE_Y, 30, 36, C.OCHRE);
        arrowHead(buf, bx + 14, LINE_Y - 2, 0, 1, C.AMBER, 4);
      }
      if (focus === `bird.${i}`) frame(buf, bx - 2, LINE_Y - 1, 32, 38, C.WHITE);
    }
    if (sent) frame(buf, 0, 0, W, H, C.MINT);
  }

  function hits(): Hit[] {
    const out: Hit[] = [];
    for (const who of ['r', 'v'] as const)
      out.push({
        id: `stand.${who}`,
        x: COL_X[who],
        y: 2,
        w: COL_W,
        h: COL_H,
        label: `Platz ${who === 'r' ? 'für R-3MI: gleiches Kopfteil, anderer Bauch' : 'für V-TGM: anderes Kopfteil, gleicher Bauch'}. ${at(who) === null ? 'Leer' : `Vogel ${at(who)! + 1}, antippen zum Wegnehmen`}${active === who ? ', ausgewählt' : ''}`,
        pressed: active === who,
        disabled: sent,
        onClick: () => tapStand(who),
      });
    for (let i = 0; i < 6; i++)
      out.push({
        id: `bird.${i}`,
        x: LINE_X(i) - 2,
        y: LINE_Y - 4,
        w: 32,
        h: 42,
        label: `Vogel ${i + 1}: ${HEAD_NAMES[b[i]].nom}, ${EMBLEM_NAME[BELLIES[i]]}${i === t ? ' (der gesuchte)' : ''}. Auf den Platz für ${active === 'r' ? 'R-3MI' : 'V-TGM'} stellen.`,
        disabled: sent,
        onClick: () => placeBird(i),
      });
    return out;
  }

  function tapStand(who: 'r' | 'v'): void {
    if (active === who && (who === 'r' ? r : v) !== null) {
      if (who === 'r') r = null;
      else v = null;
      o.onChange(r, v);
    }
    active = who;
    o.sfx('click');
    panel.update();
  }

  function placeBird(i: number): void {
    if (i === t) {
      blind = performance.now() + 1400;
      o.sfx('paper');
      note = 'Z0TTL-77 zieht ein kleines Rollo herunter: „Den nicht! Das wäre ja schon die Lösung.“';
      panel.update();
      later(() => panel.update(), 1450);
      return;
    }
    note = null;
    if (active === 'r') {
      r = i;
      if (v === i) v = null;
      if (v === null) active = 'v';
    } else {
      v = i;
      if (r === i) r = null;
      if (r === null) active = 'r';
    }
    o.sfx('whir');
    o.onChange(r, v);
    panel.update();
  }

  let note: string | null = null;

  function comment(who: 'r' | 'v'): string | [string, 'ok' | 'err'] {
    const name = who === 'r' ? 'R-3MI' : 'V-TGM';
    const headOne = `${HEAD_NAMES[b[t]].art === 'die' ? 'eine' : 'einen'} ${HEAD_NAMES[b[t]].nom}`;
    const belly = EMBLEM_NAME[BELLIES[t]];
    const vd = verdict(who);
    if (vd === 'ok') return [`Für ${name}: passt. ${who === 'r' ? 'Gleiches Kopfteil, anderer Bauch.' : 'Gleicher Bauch, anderes Kopfteil.'}`, 'ok'];
    if (vd === 'unrelated') return [`Für ${name}: An dem Vogel stimmt gar nichts. Daraus können die beiden nichts lernen.`, 'err'];
    if (vd === 'swapped') return [`Für ${name}: Der gehört auf den anderen Platz. ${who === 'r' ? 'Bei ihm stimmt der Bauch, nicht das Kopfteil.' : 'Bei ihm stimmt das Kopfteil, nicht der Bauch.'}`, 'err'];
    return who === 'r' ? `Für R-3MI: Welcher andere Vogel trägt auch ${headOne}?` : `Für V-TGM: Welcher andere Vogel hat auch eine ${belly} auf dem Bauch?`;
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (sent) return [['Hinweis gesendet.', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (note) out.push([note, 'err']);
    if (r !== null || active === 'r') out.push(comment('r'));
    if (v !== null || active === 'v') out.push(comment('v'));
    if (verdict('r') === 'ok' && verdict('v') === 'ok') out.push(['Beide Beispiele stimmen zur Hälfte. Genau so. Schick sie los!', 'ok']);
    return out;
  }

  function actions() {
    const ok = verdict('r') === 'ok' && verdict('v') === 'ok';
    return [
      {
        id: 'send',
        label: 'Hinweis senden',
        primary: true,
        disabled: !ok || sent,
        onClick: () => {
          if (r === null || v === null) return;
          sent = true;
          panel.update();
          later(() => o.onSend(r!, v!), o.reducedMotion ? 200 : 700);
        },
      },
      {
        id: 'clear',
        label: 'Beide wegnehmen',
        disabled: (r === null && v === null) || sent,
        onClick: () => {
          r = null;
          v = null;
          active = 'r';
          o.sfx('click');
          o.onChange(r, v);
          panel.update();
        },
      },
    ];
  }

  function helpText(stage: number): string {
    const head = HEAD_NAMES[b[t]];
    const belly = EMBLEM_NAME[BELLIES[t]];
    if (stage === 1) return 'Du willst nicht die Antwort zeigen, sondern warum einer allein sie nicht wissen kann. Dafür brauchst du zwei Vögel, die dem gesuchten jeweils nur in einer Sache gleichen.';
    if (stage === 2) return `Auf R-3MIs Platz gehört der zweite Vogel mit ${head.art === 'die' ? 'der' : 'dem'} ${head.nom}, auf V-TGMs Platz der zweite Vogel mit der ${belly}.`;
    const d = decoys(b, t);
    return d ? `Von links gezählt: Vogel ${d.r + 1} für R-3MI, Vogel ${d.v + 1} für V-TGM.` : 'Für diesen Vogel gibt es kein passendes Paar.';
  }

  const panel = pixelPanel({
    id: 'hintcam',
    tag: '◤ HINWEIS GEBEN',
    title: 'DOKUMENTENKAMERA',
    aria: 'Hinweis geben: zwei Beispiele unter die Kamera stellen',
    w: W,
    h: H,
    goal: () => 'Hilf R-3MI und V-TGM, ohne die Lösung zu verraten. Zeig ihnen zwei Vögel, die nur zur Hälfte stimmen.',
    steps: () => [
      'In der Mitte steht der gesuchte Vogel. Den siehst nur du.',
      'Für R-3MI: ein anderer Vogel mit demselben Kopfteil. Für V-TGM: ein anderer Vogel mit demselben Bauch.',
      'Wähl oben einen Platz und tippe dann unten auf einen Vogel.',
    ],
    draw,
    hits,
    readout,
    actions,
    help: {
      stage: () => help,
      text: helpText,
      reveal: () => {
        help++;
        o.onHelp(help);
        o.sfx('beep');
      },
    },
    onClose: o.onClose,
    finishing: () => sent,
    reducedMotion: o.reducedMotion,
    animated: () => blind > performance.now(),
  });
  const destroy = panel.destroy;
  panel.destroy = () => {
    pending.forEach((t) => window.clearTimeout(t));
    destroy();
  };
  return panel;
}
