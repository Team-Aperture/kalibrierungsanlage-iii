/**
 * PUZZLE "Dein erster Versuch": the workbench. Six mail penguins stand on the stage;
 * the player fits the six headpieces (two caps, two funnels, two propellers). Each
 * bird's socket has a part that rules out one type. A rehearsal checks every possible
 * draw: R-3MI sees only the headgear, V-TGM only the belly; together they must always
 * find exactly one bird. A failed rehearsal puts a real ambiguous pair under the lights.
 */

import { headpieceIcon, penguinLarge, type HeadPiece } from '../../art/actors/penguins';
import { C } from '../../art/palette';
import { ambiguousPair, BELLIES, complete, EXCLUDED, fits, HEAD_NAMES, HEADS, isFair, legal, type Build, type Head } from '../../game/puzzles/versuch';
import { dither, frame, line, rect, stamp, text, textC, type Buf, type Hit, pixelPanel, type PixelPanel } from './panel';
import { EMBLEM_NAME } from './reihe';

const W = 232;
const H = 112;
const BX = (i: number) => 6 + i * 37;
const BY = 6;
const TRAY_Y = 78;
const TRAY_X = (h: Head) => 40 + (h - 1) * 56;

const PART: Record<Head, string> = { 1: 'ein Dorn', 2: 'ein Querbügel', 3: 'eine Antenne' };
const PART_SHORT: Record<Head, string> = { 1: 'DORN', 2: 'BUEGEL', 3: 'ANTENNE' };

export interface BenchOpts {
  slots: Build;
  rehearsals: number;
  help: number;
  reducedMotion: boolean;
  sfx: (n: 'click' | 'deny' | 'beep' | 'solved' | 'clank' | 'tink') => void;
  onChange: (slots: Build, rehearsals: number) => void;
  onHelp: (stage: number) => void;
  onFair: (slots: Head[]) => void;
  onClose: () => void;
}

export function werkbankPanel(o: BenchOpts): PixelPanel {
  let slots: Build = o.slots.slice();
  let rehearsals = o.rehearsals;
  let help = o.help;
  let held: Head | null = null;
  let pair: [number, number] | null = null;
  let note: [string, 'ok' | 'err'] | null = null;
  let fair = false;

  const left = (h: Head) => 2 - slots.filter((x) => x === h).length - (held === h ? 1 : 0);

  function draw(b: Buf, t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.15);
    // Stage plank.
    rect(b, 2, BY + 40, W - 4, 4, C.BR1);
    rect(b, 2, BY + 44, W - 4, 1, C.BR0);
    for (let i = 0; i < 6; i++) {
      const lit = pair && (pair[0] === i || pair[1] === i);
      if (lit) {
        // Spotlight cone under the lights.
        for (let j = 0; j < 44; j++) for (let k = -j / 3 - 6; k <= j / 3 + 6; k++) if ((j + Math.floor(k)) % 2 === 0) b.d[(BY + j - 4) * W + Math.round(BX(i) + 15 + k)] = C.PEACH;
      }
      const p = penguinLarge(BELLIES[i], slots[i] as HeadPiece);
      stamp(b, p.data, BX(i) + 1, BY + 6, p.w, p.h);
      if (focus === `slot.${i}`) frame(b, BX(i) - 1, BY, 33, 46, C.AMBER);
      // The socket part that rules out one type.
      const ex = EXCLUDED[i];
      const ic = headpieceIcon(ex);
      stamp(b, ic.data, BX(i) + 8, BY + 48, ic.w, ic.h);
      line(b, BX(i) + 7, BY + 59, BX(i) + 24, BY + 48, C.RED);
      line(b, BX(i) + 8, BY + 59, BX(i) + 25, BY + 48, C.RED);
      textC(b, PART_SHORT[ex], BX(i) + 16, BY + 62, C.S7);
    }
    // Tray.
    rect(b, 30, TRAY_Y, 172, 26, C.S3);
    frame(b, 30, TRAY_Y, 172, 26, C.S5);
    for (const h of HEADS) {
      const x = TRAY_X(h);
      const n = left(h);
      for (let k = 0; k < 2; k++) {
        const ic = headpieceIcon(k < n ? h : 0);
        stamp(b, ic.data, x + k * 18, TRAY_Y + 3, ic.w, ic.h);
      }
      text(b, HEAD_NAMES[h].nom.toUpperCase().replace('Ü', 'UE'), x, TRAY_Y + 17, held === h ? C.AMBER : C.S8);
      if (held === h) frame(b, x - 3, TRAY_Y + 1, 40, 24, C.AMBER);
      if (focus === `tray.${h}`) frame(b, x - 4, TRAY_Y, 42, 26, C.WHITE);
    }
    if (held && !o.reducedMotion && Math.floor(t / 300) % 2 === 0) text(b, 'IN DER HAND', 4, TRAY_Y + 30 > H - 6 ? H - 7 : TRAY_Y + 30, C.AMBER);
    if (fair) {
      frame(b, 1, 1, W - 2, H - 2, C.MINT);
    }
  }

  function hits(): Hit[] {
    const out: Hit[] = [];
    for (let i = 0; i < 6; i++) {
      const h = slots[i];
      out.push({
        id: `slot.${i}`,
        x: BX(i) - 1,
        y: BY,
        w: 33,
        h: 66,
        label: `Vogel ${i + 1}, Bauch ${EMBLEM_NAME[BELLIES[i]]}, ${h ? `trägt ${HEAD_NAMES[h as Head].nom}` : 'ohne Kopfbedeckung'}. Im Sockel ${PART[EXCLUDED[i]]}: kein ${HEAD_NAMES[EXCLUDED[i]].nom}.${held ? ` ${HEAD_NAMES[held].nom} aufsetzen.` : h ? ' Abnehmen.' : ''}`,
        disabled: fair,
        onClick: () => tapSlot(i),
      });
    }
    for (const h of HEADS)
      out.push({
        id: `tray.${h}`,
        x: TRAY_X(h) - 4,
        y: TRAY_Y,
        w: 42,
        h: 26,
        label: `${HEAD_NAMES[h].nom}: ${left(h)} in der Ablage${held === h ? ', in der Hand (zurücklegen)' : ''}`,
        pressed: held === h,
        disabled: fair,
        onClick: () => tapTray(h),
      });
    return out;
  }

  function save(): void {
    pair = null;
    o.onChange(slots.slice(), rehearsals);
    panel.update();
  }

  function tapTray(h: Head): void {
    if (held === h) {
      held = null;
      note = null;
      o.sfx('click');
    } else if (left(h) + (held === h ? 1 : 0) > 0) {
      held = h;
      note = null;
      o.sfx('tink');
    } else {
      note = [`Keine ${HEAD_NAMES[h].nom} mehr in der Ablage. Nimm eine von einem Vogel ab.`, 'err'];
      o.sfx('deny');
    }
    panel.update();
  }

  function tapSlot(i: number): void {
    const cur = slots[i];
    if (held) {
      if (!fits(i, held)) {
        note = [`Vogel ${i + 1} hat im Sockel ${PART[EXCLUDED[i]]}. Da passt kein ${HEAD_NAMES[held].nom}.`, 'err'];
        o.sfx('deny');
        panel.update();
        return;
      }
      const next = slots.slice();
      next[i] = held;
      // Whatever sat there goes back into the hand (swap) – never a dead end.
      held = cur ? (cur as Head) : null;
      slots = next;
      note = null;
      o.sfx('clank');
      save();
      return;
    }
    if (cur) {
      held = cur as Head;
      const next = slots.slice();
      next[i] = 0;
      slots = next;
      note = null;
      o.sfx('click');
      save();
    }
  }

  function rehearse(): void {
    if (!complete(slots) || !legal(slots)) return;
    rehearsals++;
    if (isFair(slots)) {
      fair = true;
      note = ['Probelauf: Für jeden möglichen Vogel finden die beiden zusammen genau einen. Der Test ist fair.', 'ok'];
      o.sfx('solved');
      o.onChange(slots.slice(), rehearsals);
      panel.update();
      window.setTimeout(() => o.onFair(slots as Head[]), o.reducedMotion ? 300 : 1300);
      return;
    }
    pair = ambiguousPair(slots);
    if (pair) {
      const [a, c] = pair;
      const hn = HEAD_NAMES[slots[a] as Head];
      note = [`Probelauf: Vogel ${a + 1} und Vogel ${c + 1} tragen beide ${hn.art} ${hn.nom} und haben beide ${BELLIES[a] === 'A' ? 'eine Glocke' : BELLIES[a] === 'B' ? 'eine Tasse' : 'eine Feder'}. Wird einer von ihnen gezogen, sehen R-3MI und V-TGM für beide dasselbe.`, 'err'];
    }
    o.sfx('deny');
    o.onChange(slots.slice(), rehearsals);
    panel.update();
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const out: Array<string | [string, 'ok' | 'err']> = [];
    const placed = slots.filter((x) => x).length;
    out.push(`KOPFTEILE: ${placed}/6 · PROBELÄUFE: ${rehearsals}`);
    if (held) out.push(`In der Hand: ${HEAD_NAMES[held].nom}. Tippe auf einen Vogel.`);
    if (note) out.push(note);
    return out;
  }

  function actions() {
    return [
      { id: 'rehearse', label: 'Probelauf', key: 'Enter', primary: true, disabled: !complete(slots) || fair, onClick: rehearse },
      {
        id: 'clear',
        label: 'Alles abnehmen',
        disabled: (!slots.some((x) => x) && !held) || fair,
        onClick: () => {
          slots = [0, 0, 0, 0, 0, 0];
          held = null;
          note = null;
          o.sfx('click');
          save();
        },
      },
    ];
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'R-3MI sieht nur die Kopfbedeckung, V-TGM nur das Bauchzeichen. Jedes Bauchzeichen gibt es zweimal, jede Kopfbedeckung auch. Zusammen müssen sie für jeden Vogel genau einen finden.';
    if (stage === 2) return 'Zwei Vögel mit gleichem Bauch dürfen nie dasselbe tragen. Fang bei den Federn an: Vogel 3 und Vogel 5 haben beide eine Feder, und die Sockel lassen dort nur bestimmte Teile zu.';
    // A concrete next fitting towards a fair build (derived, never a stored answer).
    for (let i = 0; i < 6; i++) {
      const twin = BELLIES.findIndex((e, j) => j !== i && e === BELLIES[i]);
      if (slots[i] && slots[twin] === slots[i]) return `Vogel ${i + 1} und Vogel ${twin + 1} tragen dasselbe und haben denselben Bauch. Gib einem von beiden etwas anderes.`;
    }
    return 'Prüfe jedes Paar mit gleichem Bauch: Glocke 1 und 4, Tasse 2 und 6, Feder 3 und 5. Jedes Paar braucht zwei verschiedene Kopfteile, und jedes Teil gibt es genau zweimal.';
  }

  const panel = pixelPanel({
    id: 'werkbank',
    tag: '◤ DEIN ERSTER VERSUCH',
    title: 'WERKBANK',
    aria: 'Werkbank: einen fairen Test bauen',
    w: W,
    h: H,
    rules: ['Setze jedem Vogel eine Kopfbedeckung auf.', 'R-3MI sieht nur den Kopf, V-TGM nur den Bauch. Zusammen müssen sie jeden Vogel eindeutig finden.', 'Der Sockel jedes Vogels verbietet eine Sorte.'],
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
    animated: () => !!held && !o.reducedMotion,
  });
  return panel;
}
