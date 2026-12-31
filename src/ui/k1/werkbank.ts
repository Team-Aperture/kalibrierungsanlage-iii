/**
 * PUZZLE "Dein erster Versuch": the workbench. Six mail penguins, sorted into three boxes
 * by belly emblem; the player fits the six headpieces (two of each). Under every bird
 * stands what its head takes. A rehearsal draws each bird once: R-3MI's half (headgear)
 * and V-TGM's half (belly) light up the birds they could mean, and either one is left or
 * two are. From the first rehearsal on the boxes show whether their two birds differ.
 */

import { headpieceIcon, penguinLarge, type HeadPiece } from '../../art/actors/penguins';
import { C } from '../../art/palette';
import { ambiguousPair, BELLIES, complete, fairArrangements, fits, HEAD_NAMES, HEADS, identify, legal, type Build, type Head } from '../../game/puzzles/versuch';
import { bevel, check, cross, dither, frame, rect, stamp, text, textC, type Buf, type Hit, pixelPanel, type PixelPanel } from './panel';
import { EMBLEM_NAME, emblemLarge } from './reihe';

const W = 206;
const H = 130;
/** The two birds of each belly, left and right in their box. */
const BOXES: Array<[number, number]> = [
  [0, 3],
  [1, 5],
  [2, 4],
];
const ORDER = BOXES.flat();
const BOX_X = (g: number) => 2 + g * 68;
const BOX_W = 66;
const BOX_H = 84;
const boxOf = (i: number) => BOXES.findIndex((p) => p.includes(i));
const twin = (i: number) => BOXES[boxOf(i)].find((k) => k !== i)!;
const BIRD_X = (i: number) => BOX_X(boxOf(i)) + (BOXES[boxOf(i)][0] === i ? 3 : 35);
const BIRD_Y = 17;
const TRAY_Y = 90;
const STEP_MS = 420;

const isLeft = (i: number) => BOXES[boxOf(i)][0] === i;
const birdNom = (i: number) => `der ${isLeft(i) ? 'linke' : 'rechte'} Vogel mit der ${EMBLEM_NAME[BELLIES[i]]}`;
const birdAcc = (i: number) => `den ${isLeft(i) ? 'linken' : 'rechten'} Vogel mit der ${EMBLEM_NAME[BELLIES[i]]}`;
const oneAcc = (h: Head) => `${HEAD_NAMES[h].art === 'die' ? 'eine' : 'einen'} ${HEAD_NAMES[h].nom}`;
const cap = (t: string) => t[0].toUpperCase() + t.slice(1);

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

function icon2(b: Buf, h: HeadPiece, x: number, y: number): void {
  const ic = headpieceIcon(h);
  for (let j = 0; j < ic.h; j++) for (let i = 0; i < ic.w; i++) if (ic.data[j * ic.w + i] !== 255) rect(b, x + i * 2, y + j * 2, 2, 2, ic.data[j * ic.w + i]);
}

export function werkbankPanel(o: BenchOpts): PixelPanel {
  let slots: Build = o.slots.slice();
  let rehearsals = o.rehearsals;
  let help = o.help;
  let held: Head | null = null;
  let note: [string, 'ok' | 'err'] | null = null;
  let fair = false;
  /** Rehearsal: birds drawn so far (in ORDER); the last one is under the light. */
  let drawn = 0;
  let running = false;
  let failed: number | null = null;
  let timer = 0;
  // Timers that call back into the game. The board can be torn down under them (leaving to the main menu
  // closes every window at once): none of them may then fire into a world that is gone.
  const pending: number[] = [];
  const later = (fn: () => void, ms: number) => void pending.push(window.setTimeout(fn, ms));

  const left = (h: Head) => 2 - slots.filter((x) => x === h).length - (held === h ? 1 : 0);

  function draw(b: Buf, _t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.15);
    const target = running || failed !== null ? ORDER[drawn - 1] : undefined;
    const both = target !== undefined && complete(slots) ? identify(slots as Head[], target) : [];
    BOXES.forEach((pair, g) => {
      const x = BOX_X(g);
      const [p, q] = pair;
      const known = rehearsals > 0 && slots[p] !== 0 && slots[q] !== 0;
      const same = slots[p] === slots[q];
      rect(b, x, 2, BOX_W, BOX_H, C.S2);
      frame(b, x, 2, BOX_W, BOX_H, known ? (same ? C.RED : C.MINT) : C.S5);
      emblemLarge(b, BELLIES[p], x + 4, 3);
      text(b, EMBLEM_NAME[BELLIES[p]].toUpperCase(), x + 24, 8, C.WHITE);
      if (known) (same ? cross : check)(b, x + BOX_W - 11, 7);
      rect(b, x + 2, BIRD_Y + 36, BOX_W - 4, 3, C.BR2);
      rect(b, x + 2, BIRD_Y + 39, BOX_W - 4, 1, C.BR0);
    });
    for (let i = 0; i < 6; i++) {
      const x = BIRD_X(i);
      const lit = both.includes(i);
      if (lit) dither(b, x - 1, BIRD_Y, 30, 36, C.S3, failed !== null ? C.RED : C.AMBER, 0.45);
      const bird = penguinLarge(BELLIES[i], slots[i] as HeadPiece);
      stamp(b, bird.data, x, BIRD_Y + 2, bird.w, bird.h);
      const ok = !!held && fits(i, held);
      if (ok) frame(b, x - 1, BIRD_Y, 30, 37, C.AMBER);
      if (focus === `slot.${i}`) frame(b, x - 2, BIRD_Y - 1, 32, 39, C.WHITE);
      if (lit) frame(b, x - 1, BIRD_Y, 30, 37, failed !== null ? C.RED : C.AMBER);
      // Birds that were found in this rehearsal keep a tick.
      const k = ORDER.indexOf(i);
      if ((running || fair) && k < (fair ? 6 : drawn - 1)) check(b, x + 21, BIRD_Y + 29);
      // What this head takes.
      textC(b, 'PASST:', x + 14, BIRD_Y + 43, C.S8);
      HEADS.filter((h) => fits(i, h)).forEach((h, n) => {
        const ic = headpieceIcon(h);
        stamp(b, ic.data, x - 1 + n * 15, BIRD_Y + 51, ic.w, ic.h);
        if (held === h) rect(b, x + 1 + n * 15, BIRD_Y + 65, 12, 1, C.AMBER);
      });
    }
    // Tray: one large sample per type and how many are left.
    for (const h of HEADS) {
      const x = BOX_X(h - 1);
      const n = left(h);
      const on = held === h;
      bevel(b, x, TRAY_Y, BOX_W, 38, on ? C.S5 : C.S3, on ? C.S7 : C.S5, C.S1, focus === `tray.${h}` ? C.WHITE : on ? C.AMBER : C.S5);
      if (n > 0 || on) icon2(b, h, x + 4, TRAY_Y + 2);
      else icon2(b, 0, x + 4, TRAY_Y + 2);
      text(b, on ? 'HAND' : `${n}X`, x + 42, TRAY_Y + 12, on ? C.AMBER : n ? C.WHITE : C.S6);
      textC(b, HEAD_NAMES[h].nom.toUpperCase(), x + BOX_W / 2, TRAY_Y + 29, on ? C.AMBER : n ? C.WHITE : C.S7);
    }
    if (fair) frame(b, 0, 0, W, H, C.MINT);
  }

  function hits(): Hit[] {
    const out: Hit[] = [];
    for (const i of ORDER) {
      const h = slots[i];
      const takes = HEADS.filter((x) => fits(i, x)).map((x) => HEAD_NAMES[x].nom);
      out.push({
        id: `slot.${i}`,
        x: BIRD_X(i) - 2,
        y: BIRD_Y - 2,
        w: 32,
        h: 68,
        label: `${cap(birdNom(i))}, ${h ? `trägt ${oneAcc(h as Head)}` : 'ohne Kopfteil'}. Passt: ${takes.join(' oder ')}.${held ? ` ${HEAD_NAMES[held].nom} aufsetzen.` : h ? ' Abnehmen.' : ''}`,
        disabled: fair || running,
        onClick: () => tapSlot(i),
      });
    }
    for (const h of HEADS)
      out.push({
        id: `tray.${h}`,
        x: BOX_X(h - 1),
        y: TRAY_Y,
        w: BOX_W,
        h: 38,
        label: `${HEAD_NAMES[h].nom}: noch ${left(h)} in der Ablage${held === h ? ', in der Hand (zurücklegen)' : ''}`,
        pressed: held === h,
        disabled: fair || running,
        onClick: () => tapTray(h),
      });
    return out;
  }

  function save(): void {
    failed = null;
    drawn = 0;
    o.onChange(slots.slice(), rehearsals);
    panel.update();
  }

  function tapTray(h: Head): void {
    if (held === h) {
      held = null;
      note = null;
      o.sfx('click');
    } else if (left(h) > 0) {
      held = h;
      note = null;
      failed = null;
      o.sfx('tink');
    } else {
      note = [`Davon ist nichts mehr in der Ablage. Tippe auf einen Vogel, der ${oneAcc(h)} trägt, um ${h === 1 ? 'sie' : 'ihn'} wieder abzunehmen.`, 'err'];
      o.sfx('deny');
    }
    panel.update();
  }

  function tapSlot(i: number): void {
    const cur = slots[i];
    if (held) {
      if (!fits(i, held)) {
        const takes = HEADS.filter((x) => fits(i, x)).map((x) => HEAD_NAMES[x].nom);
        note = [`${HEAD_NAMES[held].nom} passt da nicht drauf. Auf ${birdAcc(i)} passt nur ${takes.join(' oder ')}.`, 'err'];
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
      return;
    }
    note = ['Nimm zuerst unten ein Kopfteil aus der Ablage.', 'err'];
    o.sfx('deny');
    panel.update();
  }

  function rehearse(): void {
    if (!complete(slots) || !legal(slots) || running) return;
    rehearsals++;
    note = null;
    failed = null;
    drawn = 0;
    running = true;
    o.onChange(slots.slice(), rehearsals);
    step();
  }

  /** Draws the next bird: one candidate left is fine, two end the rehearsal. */
  function step(): void {
    window.clearTimeout(timer);
    if (panel.el.isConnected === false) return;
    if (drawn >= 6) {
      running = false;
      fair = true;
      note = ['Alle sechs gefunden! R-3MI und V-TGM erkennen zusammen jeden Vogel. Der Test ist fair.', 'ok'];
      o.sfx('solved');
      panel.update();
      later(() => o.onFair(slots as Head[]), o.reducedMotion ? 900 : 1700);
      return;
    }
    const i = ORDER[drawn];
    drawn++;
    if (identify(slots as Head[], i).length > 1) {
      running = false;
      failed = i;
      const pair = ambiguousPair(slots);
      note = [`Gezogen wird ${birdNom(i)}. R-3MI sieht ${oneAcc(slots[i] as Head)}, V-TGM sieht eine ${EMBLEM_NAME[BELLIES[i]]}. Das trifft auf beide Vögel in diesem Kasten zu${pair ? ', also können sie nur raten' : ''}.`, 'err'];
      o.sfx('deny');
      panel.update();
      return;
    }
    o.sfx('beep');
    panel.update();
    timer = window.setTimeout(step, o.reducedMotion ? 60 : STEP_MS);
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (running) {
      const i = ORDER[Math.max(0, drawn - 1)];
      return [`PROBELAUF ${drawn}/6`, `R-3MI: ${HEAD_NAMES[slots[i] as Head].nom}. V-TGM: ${EMBLEM_NAME[BELLIES[i]]}. Nur ein Vogel hat beides.`];
    }
    const placed = slots.filter((x) => x).length;
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (note) out.push(note);
    if (fair) return out;
    if (held) out.push(`In der Hand: ${HEAD_NAMES[held].nom}. Tippe auf einen gelb umrandeten Vogel.`);
    else if (!note) out.push(placed === 6 ? 'Alle sechs tragen etwas. Mach den Probelauf!' : placed ? `Noch ${6 - placed} ohne Kopfteil.` : 'Nimm unten ein Kopfteil aus der Ablage.');
    return out;
  }

  function actions() {
    return [
      { id: 'rehearse', label: 'Probelauf', primary: true, disabled: !complete(slots) || fair || running, onClick: rehearse },
      {
        id: 'clear',
        label: 'Alles abnehmen',
        disabled: (!slots.some((x) => x) && !held) || fair || running,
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
    if (stage === 1) return 'Überleg dir, wann die beiden ratlos wären: wenn zwei Vögel oben dasselbe tragen und unten dasselbe Zeichen haben. Dann hilft auch Zusammenlegen nicht.';
    if (stage === 2) return 'Die zwei Vögel in einem Kasten haben denselben Bauch. Also müssen sie verschiedene Kopfteile tragen. Mach einen Kasten fertig und schau dann, was für die anderen übrig bleibt: Jedes Teil gibt es nur zweimal.';
    // The fair build closest to what is already on the birds; the next piece that differs.
    const best = fairArrangements().sort((x, y) => match(y) - match(x))[0];
    const i = ORDER.find((k) => slots[k] !== best[k]);
    if (i === undefined) return 'So passt alles. Mach den Probelauf.';
    return `Setz ${oneAcc(best[i])} auf ${birdAcc(i)}${slots[i] ? ` (jetzt trägt er ${oneAcc(slots[i] as Head)})` : ''}. ${cap(birdNom(twin(i)))} bekommt dann ${oneAcc(best[twin(i)])}.`;
  }
  const match = (f: Head[]) => f.filter((h, i) => h === slots[i]).length;

  const panel = pixelPanel({
    id: 'werkbank',
    tag: '◤ DEIN ERSTER VERSUCH',
    title: 'WERKBANK',
    aria: 'Werkbank: einen fairen Test bauen',
    w: W,
    h: H,
    goal: () => 'Setz jedem Vogel ein Kopfteil auf, und zwar so, dass R-3MI und V-TGM zusammen jeden Vogel sicher erkennen.',
    steps: () => [
      'Später wird heimlich ein Vogel gezogen. R-3MI sieht nur sein Kopfteil, V-TGM nur das Zeichen auf seinem Bauch.',
      'Nimm unten ein Kopfteil und tippe auf einen Vogel. Unter jedem Vogel steht, was bei ihm passt.',
      'Der Probelauf zieht jeden Vogel einmal und zeigt dir, ob die beiden ihn finden.',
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
    onClose: () => {
      window.clearTimeout(timer);
      o.onClose();
    },
    finishing: () => fair,
    reducedMotion: o.reducedMotion,
  });
  const destroy = panel.destroy;
  panel.destroy = () => {
    window.clearTimeout(timer);
    pending.forEach((t) => window.clearTimeout(t));
    destroy();
  };
  return panel;
}
