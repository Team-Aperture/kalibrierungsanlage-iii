/**
 * PUZZLE "Sperrgut" handling strip, docked along the bottom edge so the desk stays
 * visible in the room above. Left: the floor plan of the powered loading floor.
 * Right: the carrier's six keys. Focusing a key previews the move (in the plan and,
 * through `onPreview`, as a ghost in the room); pressing it moves the desk.
 */

import { C } from '../../art/palette';
import { cells, helpfulMove, isDocked, movesToDock, SPERRGUT, tryMove, type DeskState, type MoveId, type P } from '../../game/puzzles/sperrgut';
import { bevel, dither, frame, line, px, rect, text, textC, type Buf, type Hit, pixelPanel, type PixelPanel } from './panel';

const W = 216;
const H = 92;
const CELL = 12;
const GX = 6;
const GY = 10;

const cx = (x: number) => GX + (x - 1) * CELL;
const cy = (y: number) => GY + (y - 1) * CELL;

export const MOVE_LABEL: Record<MoveId, string> = {
  toH: 'Zum vollen Herz schieben',
  toD: 'Zum leeren Herz schieben',
  cwH: 'Um das volle Herz rechts herum drehen',
  ccwH: 'Um das volle Herz links herum drehen',
  cwD: 'Um das leere Herz rechts herum drehen',
  ccwD: 'Um das leere Herz links herum drehen',
};

const KEYS: Array<{ m: MoveId; x: number; y: number; t: string }> = [
  { m: 'ccwH', x: 100, y: 20, t: 'DREH <' },
  { m: 'toH', x: 138, y: 20, t: 'SCHUB' },
  { m: 'cwH', x: 176, y: 20, t: 'DREH >' },
  { m: 'ccwD', x: 100, y: 58, t: 'DREH <' },
  { m: 'toD', x: 138, y: 58, t: 'SCHUB' },
  { m: 'cwD', x: 176, y: 58, t: 'DREH >' },
];
const KW = 36;
const KH = 20;

export interface SperrOpts {
  state: DeskState;
  moves: number;
  help: number;
  reducedMotion: boolean;
  sfx: (n: 'click' | 'deny' | 'clank' | 'beep' | 'whir') => void;
  onMove: (s: DeskState, m: MoveId, moves: number) => void;
  onPreview: (s: DeskState | null) => void;
  onHelp: (stage: number) => void;
  onDocked: () => void;
  onClose: () => void;
}

const HEART = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];

function heart(b: Buf, x: number, y: number, c: number, filled: boolean): void {
  HEART.forEach((row, j) =>
    [...row].forEach((ch, i) => {
      if (ch !== '#') return;
      const edge = j === 0 || i === 0 || i === 6 || HEART[j - 1]?.[i] !== '#' || row[i - 1] !== '#' || row[i + 1] !== '#' || HEART[j + 1]?.[i] !== '#';
      if (filled || edge) px(b, x + i, y + j, c);
    }),
  );
}

export function sperrgutPanel(o: SperrOpts): PixelPanel {
  let st: DeskState = { h: [...o.state.h] as unknown as P, d: [...o.state.d] as unknown as P };
  let moves = o.moves;
  let help = o.help;
  let preview: MoveId | null = null;
  let blockedFlash: P | null = null;
  let done = isDocked(st);
  const history: DeskState[] = [];

  function drawDesk(b: Buf, s: DeskState, ghost: boolean): void {
    const cs = cells(s);
    const x0 = Math.min(...cs.map((c) => c[0]));
    const y0 = Math.min(...cs.map((c) => c[1]));
    const x1 = Math.max(...cs.map((c) => c[0]));
    const y1 = Math.max(...cs.map((c) => c[1]));
    const X = cx(x0) + 1;
    const Y = cy(y0) + 1;
    const w = (x1 - x0 + 1) * CELL - 2;
    const hh = (y1 - y0 + 1) * CELL - 2;
    if (ghost) {
      for (let j = 0; j < hh; j++) for (let i = 0; i < w; i++) if ((i + j) % 2 === 0) px(b, X + i, Y + j, C.WHITE);
      frame(b, X, Y, w, hh, C.WHITE);
      return;
    }
    bevel(b, X, Y, w, hh, C.S9, C.S10, C.S7, C.S2);
    const hx = cx(s.h[0]) + 3;
    const hy = cy(s.h[1]) + 3;
    const dx = cx(s.d[0]) + 3;
    const dy = cy(s.d[1]) + 3;
    heart(b, hx, hy, C.RED, true);
    heart(b, dx, dy, C.RED, false);
    // The notch at the H end.
    const ux = Math.sign(s.h[0] - s.d[0]);
    const uy = Math.sign(s.h[1] - s.d[1]);
    rect(b, cx(s.h[0]) + 5 + ux * 5, cy(s.h[1]) + 5 + uy * 5, 2, 2, C.S3);
  }

  function draw(b: Buf, t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.15);
    // Floor.
    rect(b, GX - 2, GY - 2, SPERRGUT.w * CELL + 4, SPERRGUT.h * CELL + 4, C.OCHRE);
    for (let y = 1; y <= SPERRGUT.h; y++)
      for (let x = 1; x <= SPERRGUT.w; x++) {
        rect(b, cx(x), cy(y), CELL, CELL, (x + y) % 2 ? C.S3 : C.S4);
        px(b, cx(x) + 5, cy(y) + 5, C.S5);
        px(b, cx(x) + 6, cy(y) + 6, C.S5);
      }
    // Dock: dashed outline and its heart.
    const dk = cells(SPERRGUT.dock);
    const dx0 = cx(Math.min(...dk.map((c) => c[0])));
    const dy0 = cy(Math.min(...dk.map((c) => c[1])));
    const dw = (Math.max(...dk.map((c) => c[0])) - Math.min(...dk.map((c) => c[0])) + 1) * CELL;
    const dh = (Math.max(...dk.map((c) => c[1])) - Math.min(...dk.map((c) => c[1])) + 1) * CELL;
    line(b, dx0, dy0, dx0 + dw - 1, dy0, C.MINT, 2);
    line(b, dx0, dy0 + dh - 1, dx0 + dw - 1, dy0 + dh - 1, C.MINT, 2);
    line(b, dx0, dy0, dx0, dy0 + dh - 1, C.MINT, 2);
    line(b, dx0 + dw - 1, dy0, dx0 + dw - 1, dy0 + dh - 1, C.MINT, 2);
    text(b, 'LIFT', dx0 + 2, dy0 + dh + 2, C.MINT);
    heart(b, cx(SPERRGUT.dock.h[0]) + 3, cy(SPERRGUT.dock.h[1]) + 3, C.G1, false);
    // Barriers.
    for (const ob of SPERRGUT.obstacles) {
      bevel(b, cx(ob[0]) + 1, cy(ob[1]) + 1, CELL - 2, CELL - 2, C.BR1, C.BR2, C.BR0, C.VOID);
      line(b, cx(ob[0]) + 2, cy(ob[1]) + 2, cx(ob[0]) + CELL - 3, cy(ob[1]) + CELL - 3, C.BR3);
      line(b, cx(ob[0]) + CELL - 3, cy(ob[1]) + 2, cx(ob[0]) + 2, cy(ob[1]) + CELL - 3, C.BR3);
    }
    // Preview of the focused key.
    const m = preview ?? (focus && focus.startsWith('k.') ? (focus.slice(2) as MoveId) : null);
    drawDesk(b, st, false);
    if (m && !done) {
      const r = tryMove(st, m);
      const turn = m !== 'toH' && m !== 'toD';
      if (turn) {
        const xs = r.sweep.map((p) => p[0]);
        const ys = r.sweep.map((p) => p[1]);
        const X = cx(Math.min(...xs));
        const Y = cy(Math.min(...ys));
        for (const p of r.sweep) if (p[0] >= 1 && p[1] >= 1 && p[0] <= SPERRGUT.w && p[1] <= SPERRGUT.h) dither(b, cx(p[0]) + 1, cy(p[1]) + 1, CELL - 2, CELL - 2, C.VOID, C.AMBER, 0.12);
        line(b, X, Y, X + 3 * CELL - 1, Y, C.AMBER, 2);
        line(b, X, Y + 3 * CELL - 1, X + 3 * CELL - 1, Y + 3 * CELL - 1, C.AMBER, 2);
        line(b, X, Y, X, Y + 3 * CELL - 1, C.AMBER, 2);
        line(b, X + 3 * CELL - 1, Y, X + 3 * CELL - 1, Y + 3 * CELL - 1, C.AMBER, 2);
      }
      if (r.ok) drawDesk(b, r.next, true);
      else if (r.blocked) {
        const p = r.blocked;
        const X = Math.max(GX - 2, Math.min(GX + SPERRGUT.w * CELL - 10, cx(p[0]) + 1));
        const Y = Math.max(GY - 2, Math.min(GY + SPERRGUT.h * CELL - 10, cy(p[1]) + 1));
        line(b, X, Y, X + 9, Y + 9, C.RED);
        line(b, X + 9, Y, X, Y + 9, C.RED);
        line(b, X + 1, Y, X + 10, Y + 9, C.RED);
        line(b, X + 10, Y, X + 1, Y + 9, C.RED);
      }
    }
    if (blockedFlash && (o.reducedMotion || Math.floor(t / 150) % 2 === 0)) frame(b, cx(blockedFlash[0]), cy(blockedFlash[1]), CELL, CELL, C.RED);
    // Keys.
    heart(b, 100, 9, C.RED, true);
    text(b, 'VOLLES HERZ', 110, 10, C.S8);
    heart(b, 100, 47, C.RED, false);
    text(b, 'LEERES HERZ', 110, 48, C.S8);
    for (const k of KEYS) {
      const r = tryMove(st, k.m);
      const f = focus === `k.${k.m}`;
      const ok = r.ok && !done;
      bevel(b, k.x, k.y, KW, KH, ok ? C.S6 : C.S3, ok ? C.S8 : C.S4, ok ? C.S4 : C.S2, f ? C.AMBER : C.VOID);
      textC(b, k.t, k.x + KW / 2, k.y + 8, ok ? C.WHITE : C.S5);
      if (!ok) rect(b, k.x + 3, k.y + KH - 4, KW - 6, 1, C.RED_D);
    }
  }

  function hits(): Hit[] {
    return KEYS.map((k) => {
      const r = tryMove(st, k.m);
      return {
        id: `k.${k.m}`,
        x: k.x,
        y: k.y,
        w: KW,
        h: KH,
        label: `${MOVE_LABEL[k.m]}${r.ok ? '' : ' (blockiert)'}`,
        disabled: done,
        onClick: () => doMove(k.m),
      };
    });
  }

  function doMove(m: MoveId): void {
    if (done) return;
    const r = tryMove(st, m);
    if (!r.ok) {
      blockedFlash = r.blocked;
      o.sfx('deny');
      panel.update();
      window.setTimeout(() => {
        blockedFlash = null;
        panel.update();
      }, 700);
      return;
    }
    history.push(st);
    st = r.next;
    moves++;
    blockedFlash = null;
    o.sfx(m === 'toH' || m === 'toD' ? 'whir' : 'clank');
    o.onMove(st, m, moves);
    o.onPreview(null);
    if (isDocked(st)) {
      done = true;
      panel.update();
      window.setTimeout(() => o.onDocked(), o.reducedMotion ? 300 : 900);
      return;
    }
    panel.update();
    o.onPreview(preview ? tryMove(st, preview).next : null);
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [['DAS PULT STEHT AUF DEM LIFT.', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [`ZÜGE: ${moves}`];
    if (blockedFlash) out.push(['Der Sicherheitsrahmen stößt an.', 'err']);
    return out;
  }

  function actions() {
    return [
      {
        id: 'undo',
        label: '↶ Rückgängig',
        key: 'U',
        disabled: !history.length || done,
        onClick: () => {
          const prev = history.pop();
          if (!prev) return;
          st = prev;
          moves++;
          o.sfx('click');
          o.onMove(st, 'toH', moves);
          panel.update();
        },
      },
    ];
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Schieben geht nur der Länge nach. Beim Drehen bleibt ein Ende stehen, das andere schwenkt herum; der Klapprahmen braucht dafür das ganze 3×3-Feld frei, auch die äußere Ecke.';
    if (stage === 2) {
      const n = movesToDock(st);
      return `Am Lift muss das volle Herz rechts stehen. ${n === null ? '' : `Von hier aus geht es in ${n} Zügen.`} Manchmal muss das Pult erst vom Ziel weg, um Platz zum Drehen zu haben.`;
    }
    const m = helpfulMove(st);
    return m ? `Nächster sinnvoller Zug: ${MOVE_LABEL[m]}.` : 'Das Pult steht schon richtig.';
  }

  const panel = pixelPanel({
    id: 'sperrgut',
    tag: '◤ SPERRGUT',
    title: 'RANGIERBODEN',
    aria: 'Sperrgut: das Pult auf den Lift rangieren',
    w: W,
    h: H,
    dock: true,
    rules: ['Bring das Pult auf den Lift, volles Herz nach rechts.', 'Ein Fokus auf einer Taste zeigt den Zug vorab, auch unten im Raum.'],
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
        if (help >= 3) {
          const m = helpfulMove(st);
          if (m) window.setTimeout(() => panel.focusHit(`k.${m}`), 50);
        }
      },
    },
    onClose: () => {
      o.onPreview(null);
      o.onClose();
    },
    reducedMotion: o.reducedMotion,
    animated: () => !!blockedFlash && !o.reducedMotion,
    onFocus: (id) => {
      preview = id && id.startsWith('k.') ? (id.slice(2) as MoveId) : null;
      const r = preview ? tryMove(st, preview) : null;
      o.onPreview(r && r.ok && !done ? r.next : null);
      panel.update();
    },
  });
  return panel;
}
