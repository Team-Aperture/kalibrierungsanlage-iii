/**
 * PUZZLE "Sperrgut" handling strip, docked along the bottom edge so the desk stays
 * visible in the room above. Left: the floor plan with the desk, the bolted barriers
 * (drawn as crossed boxes; the room calls them „Absperrbock“, and so do the texts here) and a
 * green outline of the desk where it has to end up. Right: the carrier's six keys;
 * each one draws its own before (grey) and after (white), turned the way the desk
 * really lies. Pointing at a key previews the move in the plan and, through
 * `onPreview`, as a ghost in the room. A blocked move says why.
 */

import { C } from '../../art/palette';
import { cells, helpfulMove, isDocked, middle, movesToDock, SPERRGUT, tryMove, type DeskState, type MoveId, type P } from '../../game/puzzles/sperrgut';
import { arrowHead, bevel, cross, dither, frame, heart, line, px, rect, text, type Buf, type Hit, type Legend, pixelPanel, type PixelPanel } from './panel';

const W = 246;
const H = 138;
const CELL = 18;
const GX = 6;
const GY = 18;
/** Mini squares in the key pictograms. */
const MC = 7;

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

const KX = 142;
const KW = 48;
const KH = 33;
const ROWS: Array<{ y: number; moves: [MoveId, MoveId] }> = [
  { y: 2, moves: ['toD', 'toH'] },
  { y: 48, moves: ['ccwH', 'cwH'] },
  { y: 94, moves: ['ccwD', 'cwD'] },
];
/** Key positions; of the two pushes, the one going left or up is always on the left. */
const keys = (s: DeskState) =>
  ROWS.flatMap((r, n) => {
    const first = s.h[0] + s.h[1] < s.d[0] + s.d[1] ? (['toH', 'toD'] as const) : (['toD', 'toH'] as const);
    return (n === 0 ? first : r.moves).map((m, i) => ({ m, x: KX + i * (KW + 4), y: r.y + 10 }));
  });
const isTurn = (m: MoveId) => m !== 'toH' && m !== 'toD';
const obstacle = (p: P) => SPERRGUT.obstacles.some((q) => q[0] === p[0] && q[1] === p[1]);
const outside = (p: P) => p[0] < 1 || p[1] < 1 || p[0] > SPERRGUT.w || p[1] > SPERRGUT.h;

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

export function sperrgutPanel(o: SperrOpts): PixelPanel {
  let st: DeskState = { h: [...o.state.h] as unknown as P, d: [...o.state.d] as unknown as P };
  let moves = o.moves;
  let help = o.help;
  let preview: MoveId | null = null;
  /** The last move that did not work, shown with its reason until the next one. */
  let blocked: MoveId | null = null;
  let done = isDocked(st);
  const history: DeskState[] = [];
  // Timers that call back into the game. The board can be torn down under them (leaving to the main menu
  // closes every window at once): none of them may then fire into a world that is gone.
  const pending: number[] = [];
  const later = (fn: () => void, ms: number) => void pending.push(window.setTimeout(fn, ms));

  function box(s: DeskState): { x: number; y: number; w: number; h: number } {
    const cs = cells(s);
    const x0 = Math.min(...cs.map((c) => c[0]));
    const y0 = Math.min(...cs.map((c) => c[1]));
    const x1 = Math.max(...cs.map((c) => c[0]));
    const y1 = Math.max(...cs.map((c) => c[1]));
    return { x: cx(x0) + 1, y: cy(y0) + 1, w: (x1 - x0 + 1) * CELL - 2, h: (y1 - y0 + 1) * CELL - 2 };
  }

  function hearts(b: Buf, s: DeskState, c: number): void {
    heart(b, cx(s.h[0]) + 6, cy(s.h[1]) + 6, c, true);
    heart(b, cx(s.d[0]) + 6, cy(s.d[1]) + 6, c, false);
  }

  function drawDesk(b: Buf, s: DeskState): void {
    const r = box(s);
    bevel(b, r.x, r.y, r.w, r.h, C.S9, C.WHITE, C.S7, C.VOID);
    // Drawer fronts in the middle: it reads as a desk, not as a bar.
    const m = middle(s);
    const flat = s.h[1] === s.d[1];
    for (const k of [-3, 3]) rect(b, cx(m[0]) + (flat ? 9 + k * 1.4 - 2 : 5), cy(m[1]) + (flat ? 5 : 9 + k * 1.4 - 2), flat ? 5 : 8, flat ? 8 : 5, C.S8);
    hearts(b, s, C.RED);
  }

  function drawGhost(b: Buf, s: DeskState, c: number): void {
    const r = box(s);
    for (let j = 0; j < r.h; j++) for (let i = 0; i < r.w; i++) if ((i + j) % 4 === 0) px(b, r.x + i, r.y + j, c);
    frame(b, r.x, r.y, r.w, r.h, c);
    hearts(b, s, c);
  }

  /** The key's own little before-and-after picture. */
  function pictogram(b: Buf, m: MoveId, x: number, y: number, ok: boolean): void {
    const r = tryMove(st, m);
    const all = isTurn(m) ? r.sweep : [...cells(st), ...cells(r.next)];
    const x0 = Math.min(...all.map((p) => p[0]));
    const y0 = Math.min(...all.map((p) => p[1]));
    const w = (Math.max(...all.map((p) => p[0])) - x0 + 1) * MC;
    const hh = (Math.max(...all.map((p) => p[1])) - y0 + 1) * MC;
    const ox = Math.round(x + (KW - w) / 2);
    const oy = Math.round(y + (KH - hh) / 2);
    const X = (p: P) => ox + (p[0] - x0) * MC;
    const Y = (p: P) => oy + (p[1] - y0) * MC;
    const bar = (s: DeskState, fill: number, edge: number) => {
      const cs = cells(s);
      const bx = Math.min(...cs.map(X));
      const by = Math.min(...cs.map(Y));
      const flat = s.h[1] === s.d[1];
      rect(b, bx + 1, by + 1, (flat ? 3 * MC : MC) - 2, (flat ? MC : 3 * MC) - 2, fill);
      frame(b, bx, by, flat ? 3 * MC : MC, flat ? MC : 3 * MC, edge);
    };
    const dim = ok ? C.S5 : C.S3;
    const hi = ok ? C.WHITE : C.S6;
    const arrow = ok ? C.AMBER : C.S6;
    if (!isTurn(m)) {
      bar(st, ok ? C.S9 : C.S4, ok ? C.WHITE : C.S6);
      const head = m === 'toH' ? r.next.h : r.next.d;
      const from = m === 'toH' ? st.h : st.d;
      const ux = Math.sign(head[0] - from[0]);
      const uy = Math.sign(head[1] - from[1]);
      arrowHead(b, X(head) + 3 + ux * 5, Y(head) + 3 + uy * 5, ux, uy, arrow, 5);
    } else {
      bar(st, C.S4, dim);
      bar(r.next, ok ? C.S9 : C.S4, hi);
      const aroundH = m === 'cwH' || m === 'ccwH';
      const pv = aroundH ? st.h : st.d;
      const far = aroundH ? st.d : st.h;
      const nf = aroundH ? r.next.d : r.next.h;
      // Arc of the swinging end from its old to its new square.
      const px0 = X(pv) + 3;
      const py0 = Y(pv) + 3;
      const a0 = Math.atan2(far[1] - pv[1], far[0] - pv[0]);
      const dir = m === 'cwH' || m === 'cwD' ? 1 : -1;
      for (let k = 0.24; k <= 0.8; k += 0.02) {
        const a = a0 + (dir * k * Math.PI) / 2;
        for (const rr of [11.5, 12.3]) px(b, px0 + Math.cos(a) * rr, py0 + Math.sin(a) * rr, arrow);
      }
      // The arc ends moving sideways if the new end lies above or below the pivot, else up or down.
      const ax = Math.sign(nf[0] - far[0]);
      const ay = Math.sign(nf[1] - far[1]);
      if (nf[0] === pv[0]) arrowHead(b, px0 + ax, py0 + Math.sign(nf[1] - pv[1]) * 12, ax, 0, arrow, 4);
      else arrowHead(b, px0 + Math.sign(nf[0] - pv[0]) * 12, py0 + ay, 0, ay, arrow, 4);
    }
    // The two ends keep their hearts: filled dot and ring.
    for (const [s, full] of [
      [isTurn(m) ? r.next.h : st.h, true],
      [isTurn(m) ? r.next.d : st.d, false],
    ] as Array<[P, boolean]>) {
      const c = ok ? C.RED : C.RED_D;
      rect(b, X(s) + 2, Y(s) + 2, 3, 3, c);
      if (!full) px(b, X(s) + 3, Y(s) + 3, ok ? C.WHITE : C.S4);
    }
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.15);
    // Floor.
    text(b, 'BODENPLAN', GX, 4, C.S9);
    rect(b, GX - 2, GY - 2, SPERRGUT.w * CELL + 4, SPERRGUT.h * CELL + 4, C.OCHRE);
    for (let y = 1; y <= SPERRGUT.h; y++) for (let x = 1; x <= SPERRGUT.w; x++) rect(b, cx(x), cy(y), CELL, CELL, (x + y) % 2 ? C.S3 : C.S4);
    // The lift with the desk as it should stand there.
    const k = box(SPERRGUT.dock);
    rect(b, k.x - 1, k.y - 1, k.w + 2, k.h + 2, C.G1);
    drawGhost(b, SPERRGUT.dock, C.MINT);
    text(b, 'LIFT', k.x + 1, k.y + k.h + 3, C.MINT);
    text(b, 'ZIEL', k.x + k.w - 16, k.y + k.h + 3, C.MINT);
    for (const ob of SPERRGUT.obstacles) crate(b, cx(ob[0]) + 1, cy(ob[1]) + 1);
    drawDesk(b, st);
    // The move under the finger, or the one that just failed.
    const m = done ? null : (preview ?? (focus?.startsWith('k.') ? (focus.slice(2) as MoveId) : null) ?? blocked);
    if (m) {
      const r = tryMove(st, m);
      if (isTurn(m)) {
        const X = cx(Math.min(...r.sweep.map((p) => p[0])));
        const Y = cy(Math.min(...r.sweep.map((p) => p[1])));
        const c = r.ok ? C.AMBER : C.RED;
        for (const o2 of [0, 1]) {
          line(b, X + o2, Y + o2, X + 3 * CELL - 1 - o2, Y + o2, c);
          line(b, X + o2, Y + 3 * CELL - 1 - o2, X + 3 * CELL - 1 - o2, Y + 3 * CELL - 1 - o2, c);
          line(b, X + o2, Y + o2, X + o2, Y + 3 * CELL - 1 - o2, c);
          line(b, X + 3 * CELL - 1 - o2, Y + o2, X + 3 * CELL - 1 - o2, Y + 3 * CELL - 1 - o2, c);
        }
      }
      if (r.ok) drawGhost(b, r.next, C.WHITE);
      for (const p of r.sweep) {
        if (!obstacle(p) && !outside(p)) continue;
        const X = Math.max(0, Math.min(W - 12, cx(p[0]) + 3));
        const Y = Math.max(0, Math.min(H - 12, cy(p[1]) + 3));
        for (let q = 0; q < 3; q++) {
          line(b, X + q, Y, X + 9 + q, Y + 11, C.RED);
          line(b, X + 9 + q, Y, X + q, Y + 11, C.RED);
        }
      }
    }
    // Keys.
    text(b, 'SCHIEBEN', KX, ROWS[0].y + 2, C.WHITE);
    ROWS.slice(1).forEach((r, i) => {
      text(b, 'DREHEN,', KX, r.y + 2, C.WHITE);
      heart(b, KX + 31, r.y + 1, C.RED, i === 0);
      text(b, 'BLEIBT STEHEN', KX + 41, r.y + 2, C.WHITE);
    });
    for (const key of keys(st)) {
      const ok = tryMove(st, key.m).ok && !done;
      const f = focus === `k.${key.m}`;
      bevel(b, key.x, key.y, KW, KH, ok ? C.S3 : C.S1, ok ? C.S7 : C.S3, ok ? C.S2 : C.S1, f ? C.AMBER : ok ? C.S8 : C.S3);
      if (f) frame(b, key.x - 1, key.y - 1, KW + 2, KH + 2, C.AMBER);
      pictogram(b, key.m, key.x, key.y, ok);
      if (!ok && !done) cross(b, key.x + KW - 10, key.y + 3, C.RED_D);
    }
  }

  function crate(b: Buf, x: number, y: number): void {
    const n = CELL - 2;
    bevel(b, x, y, n, n, C.BR2, C.BR4, C.BR1, C.VOID);
    line(b, x + 2, y + 2, x + n - 3, y + n - 3, C.BR4);
    line(b, x + n - 3, y + 2, x + 2, y + n - 3, C.BR4);
  }

  function hits(): Hit[] {
    return keys(st).map((k) => {
      const r = tryMove(st, k.m);
      return {
        id: `k.${k.m}`,
        x: k.x,
        y: k.y - 6,
        w: KW,
        h: KH + 7,
        label: `${MOVE_LABEL[k.m]}${r.ok ? '' : ' (geht gerade nicht)'}`,
        disabled: done,
        onClick: () => doMove(k.m),
      };
    });
  }

  function doMove(m: MoveId): void {
    if (done) return;
    const r = tryMove(st, m);
    if (!r.ok) {
      blocked = m;
      o.sfx('deny');
      panel.update();
      return;
    }
    history.push(st);
    st = r.next;
    moves++;
    blocked = null;
    o.sfx(isTurn(m) ? 'clank' : 'whir');
    o.onMove(st, m, moves);
    o.onPreview(null);
    if (isDocked(st)) {
      done = true;
      panel.update();
      later(() => o.onDocked(), o.reducedMotion ? 300 : 900);
      return;
    }
    panel.update();
    const next = preview ? tryMove(st, preview) : null;
    o.onPreview(next?.ok ? next.next : null);
  }

  /** Why a move is blocked, in one sentence. */
  function reason(m: MoveId): string {
    const bad = tryMove(st, m).sweep.filter((p) => obstacle(p) || outside(p));
    const wall = bad.every(outside);
    const what = wall ? 'Hier ist der Boden zu Ende' : bad.filter(obstacle).length > 1 ? 'Da stehen Absperrböcke im Weg' : 'Da steht ein Absperrbock im Weg';
    return isTurn(m) ? `Drehen geht hier nicht: Das ganze rot umrandete Feld müsste frei sein. ${what}.` : `Schieben geht hier nicht. ${what}.`;
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [['Das Pult steht auf dem Lift. Volles Herz rechts, leeres Herz links.', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [`ZÜGE: ${moves}`];
    const turned = st.h[0] === SPERRGUT.dock.d[0] && st.h[1] === SPERRGUT.dock.d[1] && st.d[0] === SPERRGUT.dock.h[0] && st.d[1] === SPERRGUT.dock.h[1];
    if (blocked) out.push([reason(blocked), 'err']);
    else if (turned) out.push(['Das Pult liegt auf dem Lift, aber falsch herum. Das volle Herz muss nach rechts.', 'err']);
    else out.push(moves ? 'Wohin als Nächstes?' : 'Jede Taste zeigt, was sie tut: grau ist vorher, weiß ist nachher.');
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
          blocked = null;
          moves++;
          o.sfx('click');
          o.onMove(st, 'toH', moves);
          panel.update();
        },
      },
    ];
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Such dir zuerst eine Stelle, an der drei mal drei Felder ohne Absperrbock sind. Nur dort kann das Pult gedreht werden. Dorthin kommst du mit Schieben.';
    if (stage === 2) {
      const n = movesToDock(st);
      return `Manchmal muss das Pult erst vom Lift weg, um Platz zum Drehen zu haben. Achte dabei auf das volle Herz: Am Ende muss es rechts sein. ${n === null ? '' : n === 1 ? 'Von hier aus ist es noch ein Zug.' : `Von hier aus sind es noch ${n} Züge.`}`;
    }
    const m = helpfulMove(st);
    return m ? `Nächster sinnvoller Zug: ${MOVE_LABEL[m]}.` : 'Das Pult steht schon richtig.';
  }

  const legend = (): Legend[] => [
    { icon: (b) => heart(b, 4, 3, C.RED, true), h: 11, text: 'Ende mit vollem Herz' },
    { icon: (b) => heart(b, 4, 3, C.RED, false), h: 11, text: 'Ende mit leerem Herz' },
  ];

  const panel = pixelPanel({
    id: 'sperrgut',
    tag: '◤ SPERRGUT',
    title: 'RANGIERBODEN',
    aria: 'Sperrgut: das Pult auf den Lift rangieren',
    w: W,
    h: H,
    dock: true,
    goal: () => 'Bring das Pult auf den Lift, genau auf den grünen Umriss. Das volle Herz muss rechts sein.',
    steps: () => ['Schieben: ein Feld weiter, immer nur der Länge nach.', 'Drehen: Ein Ende bleibt stehen, das andere schwenkt herum. Dafür müssen drei mal drei Felder frei sein.', 'Du kannst nichts kaputt machen. Jeder Zug geht auch wieder zurück.'],
    legend,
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
          if (m) later(() => panel.focusHit(`k.${m}`), 50);
        }
      },
    },
    onClose: () => {
      o.onPreview(null);
      o.onClose();
    },
    finishing: () => done,
    reducedMotion: o.reducedMotion,
    onFocus: (id) => {
      preview = id && id.startsWith('k.') ? (id.slice(2) as MoveId) : null;
      if (blocked && preview && preview !== blocked) {
        blocked = null;
        panel.update();
      }
      const r = preview ? tryMove(st, preview) : null;
      o.onPreview(r && r.ok && !done ? r.next : null);
    },
  });
  const destroy = panel.destroy;
  panel.destroy = () => {
    pending.forEach((t) => window.clearTimeout(t));
    destroy();
  };
  return panel;
}
