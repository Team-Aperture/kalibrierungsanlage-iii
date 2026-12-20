/**
 * PUZZLE "Doppelblick" close-up: the shutter rack seen from the front, with the two
 * sight strips of GUN1-BANDE's heads above it. The left head (brass ring, amber)
 * looks in from the front left, the right head (beak notch, cyan) from the front
 * right; a catch further back shifts in opposite directions in the two views.
 *
 * Stage 1 is a free rehearsal with one demonstration probe; stage 2 the real job
 * with four temporary pull handles. Every change is saved; nothing reshuffles.
 */

import { C } from '../../art/palette';
import { cellAt, cellIndex, COLS, DEPTHS, DOPPELBLICK, leftMark, nextHelp, pull, rightMark, TICKS, type Attempt, type Cell } from '../../game/puzzles/doppelblick';
import { bevel, dither, frame, line, px, rect, text, textC, type Buf, type Hit, pixelPanel, type PixelPanel } from './panel';

const W = 264;
const H = 120;
const CW = 16;
const RH = 14;
const OX = 76;
/** Centre y of the front row (d = 0). */
const OYB = 95;
const YL = 32;
const YR = 15;

const cx = (x: number) => OX + (x - 0.5) * CW;
const cy = (d: number) => OYB - d * RH;
/** Screen x where the left / right sight line of mark m crosses height y. */
const leftAt = (m: number, y: number) => OX + (m - (OYB - y) / RH - 0.5) * CW;
const rightAt = (m: number, y: number) => OX + (m - 3 + (OYB - y) / RH - 0.5) * CW;

export interface DoppelOpts {
  handles: number[];
  rehearsed: boolean;
  help: number;
  pulls: number;
  evidence: { front: boolean; rear: boolean };
  reducedMotion: boolean;
  sfx: (n: 'click' | 'deny' | 'clank' | 'solved' | 'beep' | 'ratchet') => void;
  onChange: (handles: number[], rehearsed: boolean, pulls: number) => void;
  onHelp: (stage: number) => void;
  onSolved: () => void;
  onClose: () => void;
}

const DEPTH_NAME = ['vorn', 'zweite Reihe', 'dritte Reihe', 'hinten'];
const cellName = (c: Cell) => `Fach ${c.x}, ${DEPTH_NAME[c.d]}`;

export function doppelblickPanel(o: DoppelOpts): PixelPanel {
  let handles = o.handles.slice();
  let rehearsed = o.rehearsed;
  let help = o.help;
  let pulls = o.pulls;
  let probe: Cell = { x: 3, d: 0 };
  let probeMoved = false;
  let pinned = false;
  let attempt: Attempt | null = null;
  let solved = false;
  let flash = 0;
  const history: number[][] = [];

  const cells = () => handles.map(cellAt);
  const save = () => o.onChange(handles.slice(), rehearsed, pulls);

  function drawStrip(b: Buf, y: number, at: (m: number, y: number) => number, marks: number[], col: number, colD: number, label: string, mine: number[]): void {
    const x0 = at(1, y) - CW / 2;
    const x1 = at(TICKS, y) + CW / 2;
    rect(b, x0 - 1, y - 5, x1 - x0 + 2, 11, colD);
    dither(b, x0, y - 4, x1 - x0, 9, C.S8, C.S9, 0.35);
    for (let m = 1; m <= TICKS; m++) {
      const x = at(m, y);
      px(b, x, y + 4, C.S6);
      if (marks.includes(m)) rect(b, x - 4, y - 3, 8, 7, C.S1);
    }
    // The player's proposal, projected: a small arrow per handle under the strip.
    const seen = new Map<number, number>();
    for (const m of mine) seen.set(m, (seen.get(m) ?? 0) + 1);
    for (const [m, n] of seen) {
      const x = at(m, y);
      const ok = marks.includes(m) && n === 1;
      const c = ok ? C.MINT : C.RED;
      rect(b, x - 1, y + 6, 3, 2, c);
      px(b, x, y + 8, c);
      if (n > 1) text(b, `${n}`, x + 3, y + 5, C.RED);
    }
    text(b, label, x0 - 1, y - 12, col);
  }

  function sight(b: Buf, c: Cell, strong: boolean): void {
    const lm = leftMark(c);
    const rm = rightMark(c);
    const sx = cx(c.x);
    const sy = cy(c.d);
    line(b, sx, sy, leftAt(lm, YL), YL + 5, strong ? C.AMBER : C.OCHRE, strong ? 0 : 2);
    line(b, sx, sy, rightAt(rm, YR), YR + 5, strong ? C.CYAN : C.G2, strong ? 0 : 2);
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.18);
    const inProbe = !rehearsed;
    const mine = inProbe ? [probe] : cells();
    drawStrip(b, YR, rightAt, DOPPELBLICK.right, C.CYAN, C.G1, 'RECHTS (KERBE) SIEHT', inProbe ? [rightMark(probe)] : mine.map(rightMark));
    drawStrip(b, YL, leftAt, DOPPELBLICK.left, C.AMBER, C.BR1, 'LINKS (RING) SIEHT', inProbe ? [leftMark(probe)] : mine.map(leftMark));
    if (inProbe) {
      // In the rehearsal the strips show only the probe's own silhouette.
    }
    // Rack frame.
    rect(b, OX - 3, cy(DEPTHS - 1) - RH / 2 - 3, COLS * CW + 6, DEPTHS * RH + 6, C.BR1);
    frame(b, OX - 3, cy(DEPTHS - 1) - RH / 2 - 3, COLS * CW + 6, DEPTHS * RH + 6, C.AMBER);
    for (let x = 1; x <= COLS; x++) {
      for (let d = 0; d < DEPTHS; d++) {
        const X = OX + (x - 1) * CW;
        const Y = cy(d) - RH / 2;
        const shade = d === 0 ? C.S5 : d === 1 ? C.S4 : d === 2 ? C.S3 : C.S2;
        bevel(b, X + 1, Y + 1, CW - 2, RH - 2, shade, shade + 1, shade - 1, C.S1);
        const isShoe = x === DOPPELBLICK.frontShoe.x && d === DOPPELBLICK.frontShoe.d;
        const isGuide = x === DOPPELBLICK.rearGuide.x && d === DOPPELBLICK.rearGuide.d;
        if (isShoe) {
          // Missing mounting shoe: an empty socket with two bare bolt holes.
          rect(b, X + 4, Y + 4, CW - 8, RH - 8, C.VOID);
          px(b, X + 3, Y + 3, C.S7);
          px(b, X + CW - 4, Y + 3, C.S7);
        } else {
          rect(b, X + 5, Y + RH - 5, CW - 10, 2, C.S7);
        }
        if (isGuide && o.evidence.rear) {
          line(b, X + 3, Y + 3, X + CW - 4, Y + RH - 4, C.WHITE);
          line(b, X + CW - 4, Y + 3, X + 3, Y + RH - 4, C.WHITE);
        }
        if (focus === `c${cellIndex({ x, d })}`) frame(b, X, Y, CW, RH, C.AMBER);
      }
      textC(b, `${x}`, cx(x), OYB + RH / 2 + 3, C.S8);
    }
    text(b, 'VORN', OX + COLS * CW + 6, OYB - 2, C.S7);
    text(b, 'HINTEN', OX + COLS * CW + 6, cy(DEPTHS - 1) - 2, C.S7);
    // Sight lines: the probe, the focused cell, every handle (dim).
    if (inProbe) {
      sight(b, probe, true);
      const X = cx(probe.x);
      const Y = cy(probe.d);
      rect(b, X - 3, Y - 3, 6, 6, C.WHITE);
      frame(b, X - 3, Y - 3, 6, 6, pinned ? C.MINT : C.S1);
    } else {
      for (const c of mine) sight(b, c, false);
      const f = focus?.startsWith('c') ? cellAt(Number(focus.slice(1))) : null;
      if (f) sight(b, f, true);
      mine.forEach((c, i) => {
        const X = cx(c.x);
        const Y = cy(c.d);
        const res = attempt?.handles[i];
        const bad = res && res.kind !== 'catch';
        const blink = bad && (o.reducedMotion || Math.floor((performance.now() - flash) / 180) % 2 === 0);
        // Pull handle: a red T.
        rect(b, X - 3, Y - 3, 7, 2, blink ? C.WHITE : solved ? C.MINT : C.RED);
        rect(b, X - 1, Y - 1, 3, 5, blink ? C.WHITE : solved ? C.MINT : C.RED_D);
        if (res?.kind === 'empty') frame(b, X - 6, Y - 5, 13, 11, C.RED);
        if (res?.kind === 'noShoe') frame(b, X - 7, Y - 6, 15, 13, C.SALMON);
        if (res?.kind === 'guide') rect(b, X - 7, Y + 4, 15, 2, C.SALMON);
      });
    }
  }

  function hits(): Hit[] {
    const list: Hit[] = [];
    for (let d = DEPTHS - 1; d >= 0; d--) {
      for (let x = 1; x <= COLS; x++) {
        const c = { x, d };
        const i = cellIndex(c);
        const has = handles.includes(i);
        const probeHere = !rehearsed && probe.x === x && probe.d === d;
        list.push({
          id: `c${i}`,
          x: OX + (x - 1) * CW,
          y: cy(d) - RH / 2,
          w: CW,
          h: RH,
          label: rehearsed
            ? `${cellName(c)}${has ? ', Griff gesetzt' : ''}. Links sähe Marke ${leftMark(c)}, rechts Marke ${rightMark(c)}.`
            : `${cellName(c)}${probeHere ? ', Sonde hier' : ''}. Sonde hierher setzen.`,
          pressed: rehearsed ? has : probeHere,
          disabled: solved,
          onClick: () => tapCell(c),
        });
      }
    }
    return list;
  }

  function tapCell(c: Cell): void {
    if (solved) return;
    if (!rehearsed) {
      if (probe.x === c.x && probe.d === c.d) pinned = !pinned;
      else {
        probe = c;
        probeMoved = true;
        pinned = true;
      }
      o.sfx('click');
      panel.update();
      return;
    }
    const i = cellIndex(c);
    history.push(handles.slice());
    attempt = null;
    if (handles.includes(i)) handles = handles.filter((h) => h !== i);
    else if (handles.length < DOPPELBLICK.left.length) handles = [...handles, i];
    else {
      history.pop();
      o.sfx('deny');
      return;
    }
    o.sfx('click');
    save();
    panel.update();
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (!rehearsed) {
      return [
        'PROBE: EINE SONDE',
        `LINKS: MARKE ${leftMark(probe)} · RECHTS: MARKE ${rightMark(probe)}`,
        probeMoved ? 'Weiter hinten wandern die Marken auseinander.' : 'Tippe auf ein anderes Fach.',
      ];
    }
    if (solved) return [['ALLE VIER HAKEN GEGRIFFEN.', 'ok'], ['DIE BANK LÖST AUS.', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [`GRIFFE: ${handles.length}/4 · ZÜGE: ${pulls}`];
    if (attempt && !attempt.ok) {
      attempt.handles.forEach((r) => {
        if (r.kind === 'empty') out.push([`${cellName(r.cell)}: Griff zieht ins Leere.`, 'err']);
        if (r.kind === 'noShoe') out.push([`${cellName(r.cell)}: kein Montageschuh, nichts zu greifen.`, 'err']);
        if (r.kind === 'guide') out.push([`${cellName(r.cell)}: hinten blockiert etwas Verschweißtes.`, 'err']);
      });
      if (attempt.handles.every((r) => r.kind === 'catch')) out.push(['Die Griffe sitzen, aber es fehlen Haken.', 'err']);
    }
    const ev: string[] = [];
    ev.push('vorn Fach 2: Schuh fehlt');
    if (o.evidence.rear) ev.push('Fach 5, dritte Reihe: von hinten verschweißt (Kreidekreuz)');
    out.push(`BEFUND: ${ev.join(' · ')}`);
    return out;
  }

  function actions() {
    if (!rehearsed) {
      return [
        { id: 'deeper', label: 'Sonde tiefer', onClick: () => moveProbe(1), disabled: probe.d >= DEPTHS - 1 },
        { id: 'shallower', label: 'Sonde flacher', onClick: () => moveProbe(-1), disabled: probe.d <= 0 },
        {
          id: 'done',
          label: 'Sonde einfahren',
          primary: true,
          disabled: !probeMoved,
          onClick: () => {
            rehearsed = true;
            o.sfx('beep');
            save();
            panel.update();
          },
        },
      ];
    }
    return [
      { id: 'pull', label: 'Bank ziehen', key: 'Enter', primary: true, disabled: handles.length !== 4 || solved, onClick: doPull },
      { id: 'undo', label: '↶ Rückgängig', key: 'U', disabled: !history.length || solved, onClick: undo },
      { id: 'clear', label: 'Alle Griffe ab', disabled: !handles.length || solved, onClick: clear },
    ];
  }

  function moveProbe(dd: number): void {
    probe = { x: probe.x, d: Math.max(0, Math.min(DEPTHS - 1, probe.d + dd)) };
    probeMoved = true;
    o.sfx('click');
    panel.update();
  }

  function undo(): void {
    const prev = history.pop();
    if (!prev) return;
    handles = prev;
    attempt = null;
    o.sfx('click');
    save();
    panel.update();
  }

  function clear(): void {
    history.push(handles.slice());
    handles = [];
    attempt = null;
    o.sfx('click');
    save();
    panel.update();
  }

  function doPull(): void {
    if (handles.length !== 4 || solved) return;
    pulls++;
    attempt = pull(cells());
    flash = performance.now();
    save();
    if (attempt.ok) {
      solved = true;
      o.sfx('ratchet');
      window.setTimeout(() => o.sfx('solved'), 400);
      panel.update();
      window.setTimeout(() => o.onSolved(), 1600);
    } else {
      o.sfx('clank');
      panel.update();
    }
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Jeder Kopf sieht schräg ins Regal, von seiner Seite. Ein Haken weiter hinten wandert für LINKS nach rechts und für RECHTS nach links. Jeder echte Haken macht in jeder Ansicht genau eine Marke.';
    if (stage === 2) {
      const parts = ['Mehrere Verteilungen erklären beide Ansichten.'];
      parts.push('Vorn in Fach 2 fehlt der Montageschuh: dort kann kein Haken sitzen.');
      parts.push(o.evidence.rear ? 'Und Fach 5, dritte Reihe, ist von hinten verschweißt. Mit beiden Befunden bleibt genau eine Verteilung.' : 'Von hinten, vom Rücksteg aus, sieht man vielleicht noch etwas, das von vorn verborgen ist.');
      return parts.join(' ');
    }
    const h = nextHelp(cells(), { front: true, rear: o.evidence.rear });
    if (h.move.remove) return `Der Griff in ${cellName(h.move.remove)} trifft keinen Haken. Nimm ihn ab.`;
    if (h.move.add) return `Ein sicherer Platz: ${cellName(h.move.add)}.`;
    return 'Alle vier Griffe sitzen richtig. Zieh die Bank.';
  }

  const panel = pixelPanel({
    id: 'doppelblick',
    tag: '◤ DOPPELBLICK',
    title: 'DAS SCHRÄGMAGAZIN',
    aria: 'Doppelblick: vier Haken im Regal finden',
    w: W,
    h: H,
    rules: rehearsed
      ? ['Setze vier Ziehgriffe auf die Fächer, in denen die Haken sitzen.', 'Oben siehst du, welche Marken deine Griffe in beiden Ansichten erzeugen würden.', 'Fokus oder Zeiger auf einem Fach zeigt seine zwei Sichtlinien.']
      : ['Probe: Setz die Sonde in verschiedene Tiefen.', 'Beobachte, wohin ihre Marke in den beiden Ansichten wandert.'],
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
    animated: () => !!attempt && !attempt.ok && !o.reducedMotion,
    onFocus: () => undefined,
  });
  return panel;
}
