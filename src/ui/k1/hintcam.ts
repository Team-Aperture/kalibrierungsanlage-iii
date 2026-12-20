/**
 * THE PAYOFF: HINWEIS GEBEN. A small document camera on the desk with two stands.
 * The private preview shows the practice target and both partial views. The player
 * picks two DIFFERENT wrong birds: on R-3MI's stand the other bird with the right
 * headgear, on V-TGM's stand the other bird with the right belly. The target itself
 * is never allowed under the camera (a little privacy blind drops).
 */

import { bellyCloseup, headgearCloseup, penguinLarge, penguinSmall, type HeadPiece } from '../../art/actors/penguins';
import { C } from '../../art/palette';
import { BELLIES, HEAD_NAMES, judgeStand, decoys, type Head, type StandVerdict } from '../../game/puzzles/versuch';
import { dither, frame, rect, stamp, text, textC, type Buf, type Hit, pixelPanel, type PixelPanel } from './panel';
import { EMBLEM_NAME } from './reihe';

const W = 232;
const H = 112;
const LINE_X = (i: number) => 98 + i * 22;
const LINE_Y = 84;
const STAND_X = { r: 100, v: 166 };
const STAND_Y = 8;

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

const VERDICT_TEXT = (who: 'r' | 'v', v: StandVerdict, b: Head[], target: number): string => {
  const head = HEAD_NAMES[b[target]];
  const belly = EMBLEM_NAME[BELLIES[target]];
  if (v === 'ok') return who === 'r' ? `R-3MI-Stand: Bei dem stimmt ${head.art} ${head.nom}, aber nicht der Bauch. Gut.` : `V-TGM-Stand: Bei dem stimmt die ${belly}, aber nicht der Kopf. Gut.`;
  if (v === 'empty') return who === 'r' ? 'R-3MI-Stand: noch leer.' : 'V-TGM-Stand: noch leer.';
  if (v === 'same') return 'Zweimal derselbe Vogel zeigt nur eine Hälfte.';
  if (v === 'target') return 'Den gesuchten Vogel zu zeigen wäre kein Hinweis mehr.';
  if (v === 'unrelated') return who === 'r' ? `Links: „Der hat gar nichts mit dem Gesuchten gemeinsam. R-3MI soll sehen, dass ${head.art} ${head.nom} allein nicht reicht.“` : `Rechts: „Der teilt nichts mit dem Gesuchten. V-TGM soll sehen, dass die ${belly} allein nicht reicht.“`;
  return who === 'r' ? `Links: „Der hat den richtigen Bauch, nicht den richtigen Kopf. Das ist V-TGMs Hälfte. Hier gehört einer hin, bei dem ${head.art} ${head.nom} stimmt.“` : `Rechts: „Der hat die richtige Kopfbedeckung. Das ist R-3MIs Hälfte. Hier gehört einer hin, bei dem die ${belly} stimmt.“`;
};

export function hintcamPanel(o: HintOpts): PixelPanel {
  let r = o.r;
  let v = o.v;
  let help = o.help;
  let active: 'r' | 'v' = r === null ? 'r' : 'v';
  let blind = 0;
  let sent = false;
  const b = o.build;
  const t = o.target;

  const verdict = (who: 'r' | 'v') => judgeStand(b, t, who, who === 'r' ? r : v, who === 'r' ? v : r);

  function drawStand(buf: Buf, who: 'r' | 'v', focus: string | null): void {
    const now = performance.now();
    const x = STAND_X[who];
    const bird = who === 'r' ? r : v;
    const vd = verdict(who);
    rect(buf, x, STAND_Y + 46, 58, 4, C.S6);
    rect(buf, x + 4, STAND_Y + 50, 50, 2, C.S3);
    dither(buf, x, STAND_Y, 58, 46, C.S2, C.S3, 0.3);
    if (bird !== null) {
      const p = penguinLarge(BELLIES[bird], b[bird] as HeadPiece);
      stamp(buf, p.data, x + 15, STAND_Y + 10, p.w, p.h);
    }
    if (blind && who === active && now < blind) {
      for (let j = 0; j < 44; j += 3) rect(buf, x + 1, STAND_Y + 1 + j, 56, 2, C.S8);
      textC(buf, 'PRIVAT', x + 29, STAND_Y + 20, C.S1);
    }
    const col = vd === 'ok' ? C.MINT : vd === 'empty' ? (who === active ? C.AMBER : C.S5) : C.RED;
    frame(buf, x - 1, STAND_Y - 1, 60, 54, col);
    if (focus === `stand.${who}`) frame(buf, x - 2, STAND_Y - 2, 62, 56, C.WHITE);
    text(buf, who === 'r' ? 'R-3MI' : 'V-TGM', x + 2, STAND_Y + 1, C.S9);
  }

  function draw(buf: Buf, _t: number, focus: string | null): void {
    dither(buf, 0, 0, W, H, C.S1, C.S2, 0.15);
    // Private preview.
    rect(buf, 2, 2, 88, 108, C.S2);
    frame(buf, 2, 2, 88, 108, C.S4);
    text(buf, 'VORSCHAU', 6, 5, C.S7);
    text(buf, 'PRIVAT', 6, 11, C.RED);
    const tp = penguinLarge(BELLIES[t], b[t] as HeadPiece);
    stamp(buf, tp.data, 32, 10, tp.w, tp.h);
    text(buf, 'GESUCHT', 30, 46, C.AMBER);
    const hg = headgearCloseup(b[t] as HeadPiece);
    const bc = bellyCloseup(BELLIES[t]);
    stamp(buf, hg.data, 8, 58, hg.w, hg.h);
    stamp(buf, bc.data, 52, 58, bc.w, bc.h);
    text(buf, 'R-3MI', 8, 80, C.S8);
    text(buf, 'SIEHT', 8, 86, C.S7);
    text(buf, 'V-TGM', 52, 80, C.S8);
    text(buf, 'SIEHT', 52, 86, C.S7);
    // Document camera stands.
    drawStand(buf, 'r', focus);
    drawStand(buf, 'v', focus);
    // Lineup.
    rect(buf, 94, LINE_Y + 14, 136, 2, C.BR1);
    for (let i = 0; i < 6; i++) {
      const p = penguinSmall(BELLIES[i], b[i] as HeadPiece, 4, 'se');
      const used = r === i || v === i;
      stamp(buf, p.data, LINE_X(i) + 4, LINE_Y, p.w, p.h);
      if (i === t) text(buf, '*', LINE_X(i) + 7, LINE_Y + 17, C.AMBER);
      if (used) frame(buf, LINE_X(i) + 1, LINE_Y - 3, 16, 18, r === i ? C.CYAN : C.PEACH);
      if (focus === `bird.${i}`) frame(buf, LINE_X(i), LINE_Y - 4, 18, 20, C.WHITE);
    }
    if (sent) frame(buf, 0, 0, W, H, C.MINT);
  }

  function hits(): Hit[] {
    const out: Hit[] = [];
    for (const who of ['r', 'v'] as const)
      out.push({
        id: `stand.${who}`,
        x: STAND_X[who] - 1,
        y: STAND_Y - 1,
        w: 60,
        h: 54,
        label: `Stand ${who === 'r' ? 'für R-3MI (Kopfbedeckung)' : 'für V-TGM (Bauch)'}: ${(who === 'r' ? r : v) === null ? 'leer' : 'belegt, antippen zum Räumen'}${active === who ? ', ausgewählt' : ''}`,
        pressed: active === who,
        disabled: sent,
        onClick: () => tapStand(who),
      });
    for (let i = 0; i < 6; i++)
      out.push({
        id: `bird.${i}`,
        x: LINE_X(i),
        y: LINE_Y - 4,
        w: 18,
        h: 22,
        label: `Vogel ${i + 1}: ${HEAD_NAMES[b[i]].nom}, ${EMBLEM_NAME[BELLIES[i]]}${i === t ? ' (der gesuchte)' : ''}. Auf den ${active === 'r' ? 'R-3MI' : 'V-TGM'}-Stand stellen.`,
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
      note = 'Z0TTL-77 lässt ein kleines Rollo herunter: „Den nicht. Sonst ist es kein Hinweis mehr.“';
      panel.update();
      window.setTimeout(() => panel.update(), 1450);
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

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (sent) return [['HINWEIS GESENDET.', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = ['Zeig zwei verschiedene falsche Vögel: je einen, bei dem nur eine Hälfte stimmt.'];
    for (const who of ['r', 'v'] as const) {
      const vd = verdict(who);
      if (vd === 'empty') continue;
      out.push([VERDICT_TEXT(who, vd, b, t), vd === 'ok' ? 'ok' : 'err']);
    }
    if (note) out.push([note, 'err']);
    return out;
  }

  function actions() {
    const ok = verdict('r') === 'ok' && verdict('v') === 'ok';
    return [
      {
        id: 'send',
        label: 'Hinweis senden',
        key: 'Enter',
        primary: true,
        disabled: !ok || sent,
        onClick: () => {
          if (r === null || v === null) return;
          sent = true;
          panel.update();
          window.setTimeout(() => o.onSend(r!, v!), o.reducedMotion ? 200 : 700);
        },
      },
      {
        id: 'clear',
        label: 'Stände räumen',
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
    if (stage === 1) return 'Ein guter Hinweis verrät die Antwort nicht. Er zeigt, warum eine Hälfte allein nicht reicht: zwei Beispiele, die jeweils nur in einer Sache stimmen.';
    if (stage === 2) return `Für R-3MI: ein anderer Vogel mit ${head.art === 'die' ? 'der' : 'dem'} ${head.nom}, aber anderem Bauch. Für V-TGM: ein anderer Vogel mit der ${belly}, aber anderer Kopfbedeckung.`;
    const d = decoys(b, t);
    return d ? `R-3MI-Stand: Vogel ${d.r + 1}. V-TGM-Stand: Vogel ${d.v + 1}.` : 'Für diesen Vogel gibt es kein passendes Paar.';
  }

  const panel = pixelPanel({
    id: 'hintcam',
    tag: '◤ HINWEIS GEBEN',
    title: 'DOKUMENTENKAMERA',
    aria: 'Hinweis geben: zwei Beispiele unter die Kamera stellen',
    w: W,
    h: H,
    rules: ['Stell zwei verschiedene falsche Vögel unter die Kamera.', 'Auf den R-3MI-Stand einen mit der richtigen Kopfbedeckung, auf den V-TGM-Stand einen mit dem richtigen Bauch.', 'Hilfe holen ist für dich. Der Hinweis ist für die beiden unten.'],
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
    reducedMotion: o.reducedMotion,
    animated: () => blind > performance.now(),
  });
  return panel;
}
