/**
 * OPTIONAL PUZZLE "Sachbeschädigung mit Herz": the photo stand in Lacknische 77.
 * The decorated cube is drawn in 3D (front, top, right) with every decal turned the
 * way it really sits. Four arrows around it move it the way they point; beside it hangs
 * the picture it is supposed to become, with a check list for front and top.
 */

import { C } from '../../art/palette';
import { apply, faceAt, isGoal, pictureTurns, replay, smileRotation, solve, START, type FaceName, type MoveId, type Orientation } from '../../game/puzzles/wuerfel';
import { arrowHead, bevel, check, cross, dither, frame, line, px, rect, text, textC, type Buf, type Hit, pixelPanel, type PixelPanel } from './panel';

const W = 206;
const H = 128;

/** 9 × 9 decals. */
const DECAL: Record<FaceName, string[]> = {
  bolt: ['.........', '...###...', '..#####..', '.##...##.', '.##...##.', '.##...##.', '..#####..', '...###...', '.........'],
  label: ['.........', '#########', '#.......#', '#.##.##.#', '#.......#', '#.####..#', '#.......#', '#########', '.........'],
  heart: ['.........', '.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  smile: ['......#.#', '.....#.#.', '.........', '..#...#..', '..#...#..', '.........', '.#.....#.', '..#####..', '.........'],
  stripe: ['##.......', '.##......', '..##.....', '...##....', '....##...', '.....##..', '......##.', '.......##', '........#'],
  star: ['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..##.##..', '.##...##.', '.#.....#.'],
};
const DECAL_C: Record<FaceName, number> = { bolt: C.S3, label: C.S10, heart: C.RED, smile: C.S1, stripe: C.OCHRE, star: C.AMBER };
const NAME: Record<FaceName, string> = { bolt: 'Bolzen', label: 'Typenschild', heart: 'Herz', smile: 'Lächeln', stripe: 'Streifen', star: 'Stern' };

/** Decal pixel (i, j) after `turns` clockwise quarter turns. */
function decalAt(face: FaceName, turns: number, i: number, j: number): boolean {
  let x = i;
  let y = j;
  for (let k = 0; k < ((turns % 4) + 4) % 4; k++) {
    // Inverse of a clockwise turn: sample from the counter-clockwise position.
    const nx = y;
    const ny = 8 - x;
    x = nx;
    y = ny;
  }
  return DECAL[face][y][x] === '#';
}

const turnsFor = (o: Orientation, f: FaceName) => (pictureTurns(o, f) + (f === 'smile' ? smileRotation() : 0)) % 4;

export interface CubeOpts {
  history: MoveId[];
  help: number;
  reducedMotion: boolean;
  /** „Bildschirmflackern“: without it the shutter does not flash the board white. */
  flicker: boolean;
  sfx: (n: 'click' | 'clank' | 'beep' | 'solved') => void;
  onChange: (history: MoveId[]) => void;
  onHelp: (stage: number) => void;
  onShutter: () => void;
  onClose: () => void;
}

/** Draws a decal on a parallelogram face: origin + a·u + b·v, a, b ∈ [0, 1]. */
function face(b: Buf, ox: number, oy: number, ux: number, uy: number, vx: number, vy: number, base: number, edge: number, decal: FaceName, turns: number): void {
  const n = Math.ceil(Math.max(Math.hypot(ux, uy), Math.hypot(vx, vy))) * 2;
  for (let q = 0; q < n; q++)
    for (let p = 0; p < n; p++) {
      const a = (p + 0.5) / n;
      const c = (q + 0.5) / n;
      const i = Math.floor(a * 9);
      const j = Math.floor(c * 9);
      const on = i >= 0 && i < 9 && j >= 0 && j < 9 && decalAt(decal, turns, i, j);
      px(b, ox + a * ux + c * vx, oy + a * uy + c * vy, on ? DECAL_C[decal] : base);
    }
  line(b, ox, oy, ox + ux, oy + uy, edge);
  line(b, ox, oy, ox + vx, oy + vy, edge);
  line(b, ox + ux, oy + uy, ox + ux + vx, oy + uy + vy, edge);
  line(b, ox + vx, oy + vy, ox + ux + vx, oy + uy + vy, edge);
}

/** The cube in a three-quarter camera view; exported for the photograph. */
export function drawCube(b: Buf, o: Orientation, x: number, y: number, s = 30): void {
  const d = Math.round(s * 0.42);
  const front = faceAt(o, 'front');
  const top = faceAt(o, 'top');
  const right = faceAt(o, 'right');
  // Top: rows run from the back edge (picture top) toward the camera.
  face(b, x + d, y - d, s, 0, -d, d, C.S8, C.S2, top, turnsFor(o, top));
  face(b, x, y, s, 0, 0, s, C.S7, C.S2, front, turnsFor(o, front));
  face(b, x + s, y, d, -d, 0, s, C.S5, C.S2, right, turnsFor(o, right));
}

/** The arrow pads around the cube; each points the way the visible faces travel. */
const PADS: Array<{ m: MoveId; x: number; y: number; w: number; h: number; dx: number; dy: number }> = [
  { m: 'tipAway', x: 50, y: 3, w: 32, h: 20, dx: 0, dy: -1 },
  { m: 'tipToward', x: 50, y: 105, w: 32, h: 20, dx: 0, dy: 1 },
  { m: 'yawRight', x: 5, y: 50, w: 22, h: 32, dx: -1, dy: 0 },
  { m: 'yawLeft', x: 105, y: 50, w: 22, h: 32, dx: 1, dy: 0 },
];
const MOVE_TEXT: Record<MoveId, string> = { tipToward: 'nach vorn kippen (Pfeil nach unten)', tipAway: 'nach hinten kippen (Pfeil nach oben)', yawLeft: 'nach rechts drehen (Pfeil nach rechts)', yawRight: 'nach links drehen (Pfeil nach links)' };
const GOAL = replay(solve(START));

export function wuerfelPanel(o: CubeOpts): PixelPanel {
  let history = o.history.slice();
  let help = o.help;
  let snapped = false;
  const cur = () => replay(history);
  // Timers that call back into the game. The board can be torn down under them (leaving to the main menu
  // closes every window at once): none of them may then fire into a world that is gone.
  const pending: number[] = [];
  const later = (fn: () => void, ms: number) => void pending.push(window.setTimeout(fn, ms));

  let pointed: MoveId | null = null;

  function draw(b: Buf, _t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.15);
    // Backdrop and turntable.
    rect(b, 2, 0, 128, H, C.S2);
    dither(b, 2, 0, 128, H, C.S2, C.S3, 0.35);
    for (let j = -7; j <= 7; j++) {
      const w = Math.round(40 * Math.sqrt(1 - (j / 7.5) ** 2));
      rect(b, 66 - w, 90 + j, w * 2, 1, j > 4 ? C.BR0 : C.BR2);
    }
    const ori = cur();
    drawCube(b, ori, 38, 48, 40);
    for (const p of PADS) {
      const f = focus === `m.${p.m}`;
      bevel(b, p.x, p.y, p.w, p.h, C.S5, C.S7, C.S3, f ? C.AMBER : C.VOID);
      const mx = p.x + Math.floor(p.w / 2);
      const my = p.y + Math.floor(p.h / 2);
      arrowHead(b, mx + p.dx * 5, my + p.dy * 5, p.dx, p.dy, f ? C.AMBER : C.WHITE, 7);
      rect(b, mx - (p.dx > 0 ? 6 : p.dx < 0 ? -2 : 1), my - (p.dy > 0 ? 6 : p.dy < 0 ? -2 : 1), p.dx ? 5 : 3, p.dy ? 5 : 3, f ? C.AMBER : C.WHITE);
    }
    // The picture the camera wants, pinned up beside it.
    rect(b, 137, 5, 66, 68, C.VOID);
    rect(b, 135, 3, 66, 68, C.WHITE);
    dither(b, 139, 7, 58, 50, C.S9, C.S10, 0.4);
    rect(b, 139, 46, 58, 11, C.S8);
    drawCube(b, GOAL, 153, 25, 24);
    textC(b, 'SO SOLL ES SEIN', 168, 61, C.S2);
    const rows: Array<[string, boolean]> = [
      ['VORN: LÄCHELN', faceAt(ori, 'front') === 'smile'],
      ['OBEN: HERZ', faceAt(ori, 'top') === 'heart'],
    ];
    rows.forEach(([label, ok], i) => {
      const y = 80 + i * 17;
      rect(b, 135, y, 68, 14, C.S1);
      frame(b, 135, y, 68, 14, ok ? C.MINT : C.S5);
      text(b, label, 139, y + 5, ok ? C.MINT : C.WHITE);
      (ok ? check : cross)(b, 193, y + 4, ok ? C.MINT : C.S7);
    });
    if (isGoal(ori)) frame(b, 2, 0, 128, H, C.MINT);
    if (snapped) rect(b, 0, 0, W, H, C.WHITE);
  }

  function hits(): Hit[] {
    return PADS.map((p) => ({ id: `m.${p.m}`, x: p.x, y: p.y, w: p.w, h: p.h, label: `Würfel ${MOVE_TEXT[p.m]}`, onClick: () => doMove(p.m) }));
  }

  const doMove = (m: MoveId) => {
    history = [...history, m];
    o.sfx(m.startsWith('tip') ? 'clank' : 'click');
    o.onChange(history);
    panel.update();
  };

  function actions() {
    const goal = isGoal(cur());
    return [
      {
        id: 'undo',
        label: '↶ Rückgängig',
        key: 'U',
        disabled: !history.length,
        onClick: () => {
          history = history.slice(0, -1);
          o.sfx('click');
          o.onChange(history);
          panel.update();
        },
      },
      {
        id: 'reset',
        label: 'Zurücksetzen',
        disabled: !history.length,
        onClick: () => {
          history = [];
          o.sfx('click');
          o.onChange(history);
          panel.update();
        },
      },
      {
        id: 'shutter',
        label: 'Auslösen',
        primary: true,
        disabled: !goal,
        onClick: () => {
          if (!isGoal(cur())) return;
          // A flash asks both settings, like the one in the room that follows.
          snapped = !o.reducedMotion && o.flicker;
          panel.update();
          later(() => o.onShutter(), o.reducedMotion ? 50 : 160);
        },
      },
    ];
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const ori = cur();
    if (isGoal(ori)) return [['Lächeln vorn, Herz oben. Das ist das Bild! Jetzt auslösen.', 'ok']];
    const out = [`Jetzt vorn: ${NAME[faceAt(ori, 'front')]}. Oben: ${NAME[faceAt(ori, 'top')]}. Rechts: ${NAME[faceAt(ori, 'right')]}.`];
    if (pointed) {
      const next = apply(ori, pointed);
      out.push(`Danach vorn: ${NAME[faceAt(next, 'front')]}. Oben: ${NAME[faceAt(next, 'top')]}.`);
    } else out.push('Der Würfel bewegt sich in die Richtung, in die der Pfeil zeigt.');
    return out;
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Beim Drehen (links, rechts) bleibt oben immer oben. Beim Kippen (hoch, runter) bleiben die linke und die rechte Seite, wo sie sind.';
    if (stage === 2) return 'Kümmere dich zuerst um das Herz: Dreh es nach vorn, dann kipp es nach oben. Danach darfst du nur noch drehen, bis das Lächeln vorn ist.';
    const path = solve(cur());
    return path.length ? `Kürzester Weg von hier: ${path.map((m) => MOVE_TEXT[m]).join(', dann ')}.` : 'Das Bild steht. Auslösen!';
  }

  const panel = pixelPanel({
    id: 'wuerfel',
    tag: '◤ FOTOSTAND',
    title: 'LACKNISCHE 77',
    aria: 'Fotostand: Lächeln nach vorn, Herz nach oben',
    w: W,
    h: H,
    goal: () => 'Dreh den Würfel so, wie er auf dem Zettel zu sehen ist: Lächeln vorn, Herz oben.',
    steps: () => ['Die Pfeile kippen und drehen den Würfel jeweils eine Seite weiter.', 'Rechts siehst du, was schon stimmt. Beides muss gleichzeitig stimmen.', 'Dann drück auf „Auslösen“.'],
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
    onFocus: (id) => {
      pointed = id?.startsWith('m.') ? (id.slice(2) as MoveId) : null;
      panel.update();
    },
  });
  const destroy = panel.destroy;
  panel.destroy = () => {
    pending.forEach((t) => window.clearTimeout(t));
    destroy();
  };
  return panel;
}

export { apply };
