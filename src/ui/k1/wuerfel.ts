/**
 * OPTIONAL PUZZLE "Sachbeschädigung mit Herz": the photo stand in Lacknische 77.
 * The decorated cube is drawn in 3D (front, top, right) with every decal turned the
 * way it really sits, plus large previews of what the camera sees in front and on
 * top. Tip toward / away, turn the plinth left / right; undo and reset.
 */

import { C } from '../../art/palette';
import { apply, faceAt, isGoal, pictureTurns, replay, smileRotation, solve, type FaceName, type MoveId, type Orientation } from '../../game/puzzles/wuerfel';
import { bevel, dither, frame, line, px, rect, text, textC, type Buf, pixelPanel, type PixelPanel } from './panel';

const W = 208;
const H = 96;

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

function preview(b: Buf, o: Orientation, pos: 'front' | 'top', x: number, y: number, label: string, good: boolean): void {
  const f = faceAt(o, pos);
  bevel(b, x - 2, y - 2, 31, 31, C.S6, C.S8, C.S4, good ? C.MINT : C.S1);
  const t = turnsFor(o, f);
  for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) rect(b, x + i * 3, y + j * 3, 3, 3, decalAt(f, t, i, j) ? DECAL_C[f] : pos === 'top' ? C.S8 : C.S7);
  textC(b, label, x + 13, y + 31, good ? C.MINT : C.S8);
}

export function wuerfelPanel(o: CubeOpts): PixelPanel {
  let history = o.history.slice();
  let help = o.help;
  let snapped = false;
  const cur = () => replay(history);

  function draw(b: Buf): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.15);
    // Backdrop and turntable.
    rect(b, 6, 6, 92, 84, C.S3);
    dither(b, 6, 6, 92, 84, C.S3, C.S4, 0.3);
    rect(b, 18, 72, 68, 6, C.BR1);
    rect(b, 22, 78, 60, 3, C.BR0);
    const ori = cur();
    drawCube(b, ori, 34, 34, 30);
    // Orientation cue: the camera sits in front.
    text(b, 'KAMERA', 38, 84, C.S7);
    line(b, 49, 82, 49, 80, C.S7);
    preview(b, ori, 'front', 112, 14, 'VORN', faceAt(ori, 'front') === 'smile');
    preview(b, ori, 'top', 160, 14, 'OBEN', faceAt(ori, 'top') === 'heart');
    if (isGoal(ori)) {
      frame(b, 106, 8, 96, 46, C.MINT);
      textC(b, 'BILD STEHT', 154, 62, C.MINT);
    } else textC(b, `ZUEGE ${history.length}`, 154, 62, C.S7);
    if (snapped) {
      rect(b, 0, 0, W, H, C.WHITE);
    }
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
      { id: 'tipToward', label: 'Kippen: zur Kamera', aria: 'Zur Kamera kippen', group: 'board' as const, onClick: () => doMove('tipToward') },
      { id: 'tipAway', label: 'Kippen: weg', aria: 'Von der Kamera weg kippen', group: 'board' as const, onClick: () => doMove('tipAway') },
      { id: 'yawLeft', label: 'Teller: links', aria: 'Teller nach links drehen', group: 'board' as const, onClick: () => doMove('yawLeft') },
      { id: 'yawRight', label: 'Teller: rechts', aria: 'Teller nach rechts drehen', group: 'board' as const, onClick: () => doMove('yawRight') },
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
          snapped = !o.reducedMotion;
          panel.update();
          window.setTimeout(() => o.onShutter(), o.reducedMotion ? 50 : 160);
        },
      },
    ];
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const ori = cur();
    const out: Array<string | [string, 'ok' | 'err']> = [`VORN: ${NAME[faceAt(ori, 'front')]} · OBEN: ${NAME[faceAt(ori, 'top')]}`];
    out.push(isGoal(ori) ? ['Lächeln vorn, Herz oben. Die Kamera ist zufrieden.', 'ok'] : `RECHTS: ${NAME[faceAt(ori, 'right')]}`);
    return out;
  }

  const MOVE_TEXT: Record<MoveId, string> = { tipToward: 'zur Kamera kippen', tipAway: 'von der Kamera weg kippen', yawLeft: 'den Teller nach links drehen', yawRight: 'den Teller nach rechts drehen' };

  function helpText(stage: number): string {
    if (stage === 1) return 'Kippen bewegt Oben, Vorn, Unten und Hinten; der Teller bewegt Vorn, Rechts, Hinten und Links. Oben bleibt beim Drehen oben.';
    if (stage === 2) return 'Bring zuerst das Herz nach oben, ohne dass es dabei weg wandert. Dann darf sich nur noch der Teller drehen. Wenn das Lächeln dann quer liegt, ist der Weg ein anderer.';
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
    rules: ['Die Kamera will das Lächeln vorn und ein Herz oben, im selben Bild.', 'Kippen und den Teller drehen, in Vierteldrehungen.'],
    draw,
    hits: () => [],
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
  });
  return panel;
}

export { apply };
