/**
 * PUZZLE "Doppelblick" close-up: the shutter rack seen from above, back row at the top.
 * GUN1-BANDE's two heads look diagonally through it, LINKS from the top left (ring
 * lamps, amber), RECHTS from the top right (notched lamps, cyan). Every hook they see
 * is one beam; a hook sits where an amber beam crosses a cyan one, and every beam
 * carries exactly one hook.
 *
 * Two short rehearsals teach that rule (one hook; two hooks with a missing holder),
 * then the real rack with four handles. Every change there is saved; nothing reshuffles.
 */

import { C } from '../../art/palette';
import { beam, cellAt, cellIndex, COLS, crossings, DEPTHS, DOPPELBLICK, leftMark, nextHelp, PROBES, pull, rightMark, sameCell, type Attempt, type Cell, type DoppelDef } from '../../game/puzzles/doppelblick';
import { bevel, check, cross, dither, frame, line, px, rect, text, textC, type Buf, type Hit, type Legend, pixelPanel, type PixelPanel } from './panel';

const CELL = 24;
const OX = 17;
const OY = 32;
const W = OX * 2 + COLS * CELL;
const H = OY + DEPTHS * CELL + 20;

type Eye = 'left' | 'right';
const COL: Record<Eye, number> = { left: C.AMBER, right: C.CYAN };
const NAME: Record<Eye, string> = { left: 'LINKS', right: 'RECHTS' };
const BEAM: Record<Eye, string> = { left: 'gelben', right: 'blauen' };

const cx = (x: number) => OX + (x - 1) * CELL + CELL / 2;
const cy = (d: number) => OY + (DEPTHS - 1 - d) * CELL + CELL / 2;

/** Centre of the lamp a beam starts from: one step outside the rack, clamped into the margin. */
function lampAt(eye: Eye, mark: number): { x: number; y: number } {
  const first = beam(eye, mark)[0];
  const dir = eye === 'left' ? -1 : 1;
  return { x: Math.max(6, Math.min(W - 7, cx(first.x + dir))), y: cy(first.d + 1) + (first.d === DEPTHS - 1 ? 1 : 0) };
}

export interface DoppelOpts {
  handles: number[];
  rehearsed: boolean;
  help: number;
  pulls: number;
  evidence: { front: boolean; rear: boolean };
  reducedMotion: boolean;
  /** „Bildschirmflackern“: without it wrong handles stay red instead of blinking. */
  flicker: boolean;
  sfx: (n: 'click' | 'deny' | 'clank' | 'solved' | 'beep' | 'ratchet') => void;
  onChange: (handles: number[], rehearsed: boolean, pulls: number) => void;
  onHelp: (stage: number) => void;
  onSolved: () => void;
  onClose: () => void;
}

const ROW = ['vordere Reihe', 'zweite Reihe', 'dritte Reihe', 'hintere Reihe'];
const cellName = (c: Cell) => `Fach ${c.x}, ${ROW[c.d]}`;

/** Lamp at the start of a beam: a ring for LINKS, a notched square for RECHTS. */
export function drawLamp(b: Buf, eye: Eye, x: number, y: number, n: number): void {
  const col = n > 1 ? C.RED : COL[eye];
  for (let j = -5; j <= 5; j++)
    for (let i = -5; i <= 5; i++) {
      const inside = eye === 'left' ? Math.hypot(i, j) <= 5.3 : Math.abs(i) <= 5 && Math.abs(j) <= 5 && !(j < -1 && Math.abs(i) < -j - 1);
      if (!inside) continue;
      const rim = eye === 'left' ? Math.hypot(i, j) > 3.9 : Math.abs(i) === 5 || j === 5 || (j < 0 && Math.abs(i) <= -j) || (j === -5 && Math.abs(i) >= 4);
      px(b, x + i, y + j, rim ? col : n === 1 ? col : C.S1);
    }
  if (n === 1) check(b, x - 3, y - 2, C.VOID);
  if (n > 1) text(b, `${Math.min(n, 9)}`, x - 1, y - 1, C.WHITE);
}

function drawBeam(b: Buf, eye: Eye, mark: number, n: number, strong: boolean): void {
  const from = lampAt(eye, mark);
  const cells = beam(eye, mark);
  const last = cells[cells.length - 1];
  const s = eye === 'left' ? 1 : -1;
  const x1 = cx(last.x) + s * (CELL / 2 - 2);
  const y1 = cy(last.d) + CELL / 2 - 2;
  const col = n > 1 ? C.RED : COL[eye];
  // Runs exactly through the bay centres. Dashed for as long as no handle sits on it, also while
  // it is pointed at: that only makes it thicker.
  const len = Math.round(y1 - from.y);
  for (let k = 0; k <= len; k++) {
    if (n === 0 && k % 5 > 2) continue;
    const x = x1 - s * (len - k);
    const y = y1 - (len - k);
    if (x < 0 || x >= W) continue;
    px(b, x, y, col);
    px(b, x + 1, y, col);
    if (strong) px(b, x - 1, y, col);
  }
}

function drawHandle(b: Buf, x: number, y: number, body: number, edge: number): void {
  rect(b, x - 7, y - 7, 15, 6, C.VOID);
  rect(b, x - 3, y - 3, 7, 11, C.VOID);
  rect(b, x - 6, y - 6, 13, 4, body);
  rect(b, x - 2, y - 2, 5, 9, body);
  rect(b, x - 6, y - 6, 13, 1, edge);
}

export function doppelblickPanel(o: DoppelOpts): PixelPanel {
  let rehearsed = o.rehearsed;
  /** 0 and 1 are the rehearsals, 2 is the real rack. */
  let stage = rehearsed ? 2 : 0;
  let handles = rehearsed ? o.handles.slice() : [];
  let help = o.help;
  let pulls = o.pulls;
  /** The welded guide: known from the Rücksteg, or from a pull that jammed on it. */
  let guideKnown = o.evidence.rear;
  let attempt: Attempt | null = null;
  let note: [string, 'ok' | 'err'] | null = null;
  let probeDone = false;
  let solved = false;
  let flash = 0;
  const history: number[][] = [];
  // Timers that call back into the game. The board can be torn down under them (leaving to the main menu
  // closes every window at once): none of them may then fire into a world that is gone.
  const pending: number[] = [];
  const later = (fn: () => void, ms: number) => void pending.push(window.setTimeout(fn, ms));

  const def = (): DoppelDef => (stage < 2 ? PROBES[stage] : DOPPELBLICK);
  const count = () => def().left.length;
  const cells = () => handles.map(cellAt);
  const save = () => stage === 2 && o.onChange(handles.slice(), rehearsed, pulls);
  const on = (eye: Eye, mark: number) => cells().filter((c) => (eye === 'left' ? leftMark(c) : rightMark(c)) === mark).length;
  const marks = (eye: Eye) => (eye === 'left' ? def().left : def().right);
  const EYES: Eye[] = ['left', 'right'];
  const allFit = () => handles.length === count() && EYES.every((e) => marks(e).every((m) => on(e, m) === 1));
  const isShoe = (c: Cell) => sameCell(c, def().frontShoe);
  const isGuide = (c: Cell) => stage === 2 && guideKnown && sameCell(c, DOPPELBLICK.rearGuide);

  function draw(b: Buf, _t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.18);
    text(b, 'LINKS', 2, 2, C.AMBER);
    textC(b, 'HINTEN', W / 2, 2, C.S8);
    text(b, 'RECHTS', W - 25, 2, C.CYAN);
    // Rack.
    rect(b, OX - 3, OY - 3, COLS * CELL + 6, DEPTHS * CELL + 6, C.BR1);
    frame(b, OX - 3, OY - 3, COLS * CELL + 6, DEPTHS * CELL + 6, C.BR3);
    for (let d = 0; d < DEPTHS; d++)
      for (let x = 1; x <= COLS; x++) {
        const c = { x, d };
        const X = cx(x) - CELL / 2;
        const Y = cy(d) - CELL / 2;
        if (isShoe(c)) {
          // The holder is missing: a bare hole with two empty bolt holes.
          rect(b, X + 1, Y + 1, CELL - 2, CELL - 2, C.S1);
          rect(b, X + 5, Y + 5, CELL - 10, CELL - 10, C.VOID);
          for (const bx of [X + 3, X + CELL - 4]) px(b, bx, Y + 3, C.S8);
          continue;
        }
        bevel(b, X + 1, Y + 1, CELL - 2, CELL - 2, C.S4, C.S5, C.S3, C.S2);
      }
    for (let x = 1; x <= COLS; x++) textC(b, `${x}`, cx(x) + 1, OY + DEPTHS * CELL + 5, C.S9);
    textC(b, 'VORN', W / 2, H - 7, C.S8);
    // Beams, the ones through the pointed-at bay last and strongest.
    const f = focus?.startsWith('c') ? cellAt(Number(focus.slice(1))) : null;
    for (const pass of [false, true])
      for (const e of EYES)
        for (const m of marks(e)) {
          const strong = !!f && !solved && (e === 'left' ? leftMark(f) : rightMark(f)) === m;
          if (strong === pass) drawBeam(b, e, m, on(e, m), strong);
        }
    for (const e of EYES)
      for (const m of marks(e)) {
        const l = lampAt(e, m);
        drawLamp(b, e, l.x, l.y, on(e, m));
      }
    // Crossings: the only bays where a hook can be.
    for (const c of crossings(def())) {
      if (isShoe(c) || isGuide(c) || handles.includes(cellIndex(c))) continue;
      const X = cx(c.x);
      const Y = cy(c.d);
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (Math.abs(i) + Math.abs(j) <= 3) px(b, X + i, Y + j, Math.abs(i) + Math.abs(j) === 3 ? C.S1 : C.WHITE);
    }
    if (isShoe(def().frontShoe) && def().frontShoe.x > 0) blockedMark(b, def().frontShoe);
    if (stage === 2 && guideKnown) blockedMark(b, DOPPELBLICK.rearGuide);
    // Handles.
    cells().forEach((c, i) => {
      const res = attempt?.handles[i];
      const bad = !!res && res.kind !== 'catch';
      const good = solved || probeDone || res?.kind === 'catch';
      const blink = bad && !o.reducedMotion && o.flicker && performance.now() - flash < 1600 && Math.floor((performance.now() - flash) / 180) % 2 === 0;
      drawHandle(b, cx(c.x), cy(c.d), blink ? C.WHITE : good ? C.MINT : C.RED, good ? C.WHITE : C.PEACH);
      if (bad) cross(b, cx(c.x) + 5, cy(c.d) + 3, C.WHITE);
    });
    if (f) frame(b, cx(f.x) - CELL / 2, cy(f.d) - CELL / 2, CELL, CELL, C.WHITE);
  }

  /** A chalk cross over the whole bay: no hook can sit here. */
  function blockedMark(b: Buf, c: Cell): void {
    const X = cx(c.x) - 7;
    const Y = cy(c.d) - 7;
    for (let k = 0; k < 2; k++) {
      line(b, X + k, Y, X + 13 + k, Y + 13, C.PEACH);
      line(b, X + 13 + k, Y, X + k, Y + 13, C.PEACH);
    }
  }

  function hits(): Hit[] {
    const list: Hit[] = [];
    const lit = (e: Eye, m: number) => marks(e).includes(m);
    for (let d = DEPTHS - 1; d >= 0; d--)
      for (let x = 1; x <= COLS; x++) {
        const c = { x, d };
        const i = cellIndex(c);
        const l = lit('left', leftMark(c));
        const r = lit('right', rightMark(c));
        const what = isShoe(c)
          ? 'Hier fehlt der Halter, kein Haken möglich'
          : isGuide(c)
            ? 'von hinten verschweißt, kein Haken möglich'
            : l && r
              ? 'Kreuzung eines gelben und eines blauen Strahls'
              : l
                ? 'nur auf einem gelben Strahl'
                : r
                  ? 'nur auf einem blauen Strahl'
                  : 'auf keinem Strahl';
        list.push({
          id: `c${i}`,
          x: cx(x) - CELL / 2,
          y: cy(d) - CELL / 2,
          w: CELL,
          h: CELL,
          label: `${cellName(c)}: ${what}${handles.includes(i) ? ', Griff gesetzt' : ''}`,
          pressed: handles.includes(i),
          disabled: solved || probeDone,
          onClick: () => tapCell(c),
        });
      }
    return list;
  }

  /** Why a bay cannot hold a hook, in words; null if it can. */
  function objection(c: Cell): string | null {
    if (isShoe(c)) return `${cellName(c)}: Hier fehlt der Halter. An dieser Stelle kann kein Haken sitzen.`;
    if (isGuide(c)) return `${cellName(c)}: Von hinten verschweißt. An dieser Stelle kann kein Haken sitzen.`;
    const l = marks('left').includes(leftMark(c));
    const r = marks('right').includes(rightMark(c));
    if (l && r) return null;
    if (l) return 'Hier geht nur ein gelber Strahl durch. Säße hier ein Haken, müsste RECHTS ihn auch sehen.';
    if (r) return 'Hier geht nur ein blauer Strahl durch. Säße hier ein Haken, müsste LINKS ihn auch sehen.';
    return 'Hier geht gar kein Strahl durch. Hier sieht keiner von beiden einen Haken.';
  }

  function tapCell(c: Cell): void {
    if (solved || probeDone) return;
    const i = cellIndex(c);
    if (handles.includes(i)) {
      history.push(handles.slice());
      handles = handles.filter((k) => k !== i);
      attempt = null;
      note = null;
      o.sfx('click');
      save();
      panel.update();
      return;
    }
    const no = objection(c);
    if (no || handles.length >= count()) {
      note = [no ?? `${count() === 2 ? 'Beide' : `Alle ${count()}`} Griffe sind schon gesetzt. Tippe auf einen Griff, um ihn wieder abzunehmen.`, 'err'];
      o.sfx('deny');
      panel.update();
      return;
    }
    history.push(handles.slice());
    handles = [...handles, i];
    attempt = null;
    note = null;
    o.sfx('click');
    if (stage < 2 && allFit()) {
      probeDone = true;
      o.sfx('beep');
      note =
        stage === 0
          ? ['Genau. Nur an dieser Stelle kreuzen sich beide Strahlen, also sitzt der Haken hier.', 'ok']
          : ['Genau. Vier Kreuzungen, aber nur diese zwei passen: auf jedem Strahl ein Haken, und keiner dort, wo der Halter fehlt.', 'ok'];
    }
    save();
    panel.update();
  }

  /** Beams with two handles, named: the most common mix-up. */
  function crowded(): string | null {
    for (const e of EYES) for (const m of marks(e)) if (on(e, m) > 1) return `Auf einem ${BEAM[e]} Strahl liegen zwei Griffe. ${NAME[e]} sieht dort aber nur einen Haken.`;
    return null;
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (solved) return [['Alle vier Haken gegriffen. Der Rollladen löst aus!', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (stage < 2) {
      out.push(`PROBE ${stage + 1} VON 2`);
      if (note) out.push(note);
      else if (crowded()) out.push([crowded()!, 'err']);
      else if (stage === 0) out.push('LINKS sieht einen Haken: gelber Strahl. RECHTS sieht denselben Haken: blauer Strahl. Wo sitzt er?');
      else out.push(handles.length ? 'Noch ein Griff.' : 'Jetzt sind es zwei Haken. Vorn in Fach 2 fehlt der Halter (Kreuz).');
      return out;
    }
    const fit = EYES.reduce((n, e) => n + marks(e).filter((m) => on(e, m) === 1).length, 0);
    out.push(`GRIFFE: ${handles.length}/4 · STRAHLEN: ${fit}/8`);
    if (note) out.push(note);
    if (attempt && !attempt.ok) {
      attempt.handles.forEach((r) => {
        if (r.kind === 'empty') out.push([`${cellName(r.cell)}: kein Haken. Der Griff zieht ins Leere.`, 'err']);
        if (r.kind === 'guide') out.push([`${cellName(r.cell)}: klemmt. Dahinter ist etwas verschweißt, hier sitzt kein Haken.`, 'err']);
      });
      const good = attempt.handles.filter((r) => r.kind === 'catch').length;
      if (good) out.push(`Die grünen Griffe (${good}) sitzen richtig.`);
      return out;
    }
    if (note) return out;
    const two = crowded();
    if (two) out.push([two, 'err']);
    else if (allFit()) out.push(['Auf jedem Strahl liegt genau ein Griff. Jetzt zieh!', 'ok']);
    else if (!handles.length) out.push('Tippe auf eine Kreuzung, um dort einen Griff zu setzen.');
    else out.push(`Noch ${count() - handles.length === 1 ? 'ein Griff' : `${count() - handles.length} Griffe`}.`);
    return out;
  }

  function actions() {
    if (stage < 2) {
      return [
        { id: 'next', label: stage === 0 ? 'Weiter' : 'Zum echten Regal', primary: true, disabled: !probeDone, onClick: nextStage },
        { id: 'skip', label: 'Proben überspringen', onClick: () => begin() },
      ];
    }
    return [
      { id: 'pull', label: 'Griffe ziehen', primary: true, disabled: handles.length !== 4 || solved, onClick: doPull },
      { id: 'undo', label: '↶ Rückgängig', key: 'U', disabled: !history.length || solved, onClick: undo },
      { id: 'clear', label: 'Alle Griffe ab', disabled: !handles.length || solved, onClick: clear },
    ];
  }

  function begin(): void {
    stage = 2;
    rehearsed = true;
    handles = [];
    history.length = 0;
    probeDone = false;
    note = null;
    attempt = null;
    o.sfx('ratchet');
    save();
    panel.update();
  }

  function nextStage(): void {
    if (stage === 1) return begin();
    stage = 1;
    handles = [];
    history.length = 0;
    probeDone = false;
    note = null;
    o.sfx('click');
    panel.update();
  }

  function undo(): void {
    const prev = history.pop();
    if (!prev) return;
    handles = prev;
    attempt = null;
    note = null;
    o.sfx('click');
    save();
    panel.update();
  }

  function clear(): void {
    history.push(handles.slice());
    handles = [];
    attempt = null;
    note = null;
    o.sfx('click');
    save();
    panel.update();
  }

  function doPull(): void {
    if (handles.length !== 4 || solved) return;
    pulls++;
    note = null;
    attempt = pull(cells());
    if (attempt.handles.some((r) => r.kind === 'guide')) guideKnown = true;
    flash = performance.now();
    save();
    if (attempt.ok) {
      solved = true;
      o.sfx('ratchet');
      later(() => o.sfx('solved'), 400);
      panel.update();
      later(() => o.onSolved(), 1600);
    } else {
      o.sfx('clank');
      panel.update();
    }
  }

  function helpText(n: number): string {
    if (n === 1) return 'Such dir einen Strahl aus und geh ihn entlang. Auf ihm liegen zwei Kreuzungen, und genau eine davon ist ein Haken. Sobald ein Griff sitzt, sind sein gelber und sein blauer Strahl vergeben: Die anderen Kreuzungen auf diesen beiden Strahlen scheiden aus.';
    if (n === 2)
      return `Fang bei den Stellen an, an denen sicher kein Haken sitzt. Vorn in Fach 2 fehlt der Halter. Also muss der Haken auf diesem gelben Strahl an der anderen Kreuzung sitzen. ${
        guideKnown ? 'Dasselbe gilt für das verschweißte Fach 5: Auch dort bleibt auf dem Strahl nur die andere Kreuzung.' : 'Für die zweite Hälfte fehlt dir noch ein Befund: Sieh dir das Regal vom Rücksteg aus von hinten an, durch die schmale Tür links.'
      }`;
    const h = nextHelp(cells(), { front: true, rear: guideKnown });
    if (h.move.remove) return `Der Griff bei ${cellName(h.move.remove)} trifft keinen Haken. Nimm ihn ab.`;
    if (h.move.add) return `Hier sitzt sicher ein Haken: ${cellName(h.move.add)}.`;
    return 'Alle vier Griffe sitzen richtig. Jetzt zieh.';
  }

  const legend = (): Legend[] => {
    const out: Legend[] = [
      { icon: (b) => drawLamp(b, 'left', 7, 5, 0), h: 11, text: 'Das sieht LINKS: ein gelber Strahl je Haken' },
      { icon: (b) => drawLamp(b, 'right', 7, 5, 0), h: 11, text: 'Das sieht RECHTS: ein blauer Strahl je Haken' },
      { icon: (b) => drawLamp(b, 'left', 7, 5, 1), h: 11, text: 'Genau ein Griff auf dem Strahl: passt' },
      { icon: (b) => drawLamp(b, 'left', 7, 5, 2), h: 11, text: 'Zwei Griffe auf dem Strahl: einer zu viel' },
    ];
    return stage === 0 ? out.slice(0, 2) : out;
  };

  // Older saves may hold handles in bays that cannot carry a hook: start without them.
  if (rehearsed) handles = handles.filter((i) => !objection(cellAt(i)));

  const panel = pixelPanel({
    id: 'doppelblick',
    tag: '◤ DOPPELBLICK',
    title: 'DAS SCHRÄGMAGAZIN',
    aria: 'Doppelblick: vier Haken im Regal finden',
    w: W,
    h: H,
    goal: () => (stage === 0 ? 'Finde heraus, in welchem Fach der Haken sitzt.' : stage === 1 ? 'Finde beide Haken.' : 'An vier Haken hängt der große Rollladen. Setz auf jeden Haken einen Griff, dann zieh.'),
    steps: () =>
      stage === 0
        ? ['Du schaust von oben aufs Regal. LINKS und RECHTS schauen schräg hinein.', 'Jeder von beiden weiß nur: Irgendwo auf meinem Strahl ist der Haken.', 'Der Haken sitzt da, wo sich die Strahlen kreuzen. Tippe auf das Fach.']
        : stage === 1
          ? ['Haken sitzen nur auf Kreuzungen (weiße Punkte).', 'Auf jedem Strahl liegt genau ein Haken. Nicht keiner, nicht zwei.', 'Wo ein Kreuz ist, kann kein Haken sitzen.']
          : ['Haken sitzen nur auf Kreuzungen (weiße Punkte).', 'Auf jedem der acht Strahlen liegt genau ein Haken.', guideKnown ? 'Die zwei Kreuze scheiden aus: Dort kann kein Haken sitzen.' : 'Das Kreuz scheidet aus: Dort fehlt der Halter. Von der Rückseite des Regals sieht man vielleicht noch mehr.'],
    legend,
    draw,
    hits,
    readout,
    actions,
    help: {
      stage: () => (stage === 2 ? help : 0),
      text: helpText,
      reveal: () => {
        if (stage < 2) {
          note = [stage === 0 ? 'Folge dem gelben Strahl, bis er auf den blauen trifft. Dort liegt ein weißer Punkt.' : 'Der gelbe Strahl ganz links hat zwei Kreuzungen. An einer davon fehlt der Halter. Also bleibt die andere.', 'ok'];
          o.sfx('beep');
          panel.update();
          return;
        }
        help++;
        o.onHelp(help);
        o.sfx('beep');
      },
    },
    onClose: o.onClose,
    finishing: () => solved,
    reducedMotion: o.reducedMotion,
    animated: () => !!attempt && !attempt.ok && !o.reducedMotion && o.flicker && performance.now() - flash < 1700,
  });
  const destroy = panel.destroy;
  panel.destroy = () => {
    pending.forEach((t) => window.clearTimeout(t));
    destroy();
  };
  return panel;
}
