/**
 * Kapitel 4 · Z0TTL-77's Lageplan. Nothing to solve here: it shows how the rooms hang together,
 * which doors are open, where the player stands, and (below it) what the old photo still asks for.
 */

import { C } from '../../art/palette';
import type { RoomId } from '../../state/types';
import { dither, frame, line, pixelPanel, rect, text, textC, type Buf, type PixelPanel } from '../k1/panel';

export type PlanRaum = 'foyer' | 'rueckgang' | 'schilder' | 'sektor' | 'buehne' | 'kammer' | 'dunkelkammer';

export interface PlanOpts {
  /** The room the player is standing in. */
  hier: RoomId;
  /** Which doors can be used right now. */
  offen: Record<'hinten' | 'lager' | 'dunkel' | 'sektor' | 'buehne' | 'klappe' | 'vorhang', boolean>;
  /** What the photo asks for, in the order of the day. */
  liste: Array<{ text: string; done: boolean }>;
  /** The line that also stands at the top of the screen. */
  next: string | null;
  reducedMotion: boolean;
  onClose: () => void;
}

const W = 206;
const H = 118;

interface Kasten {
  id: PlanRaum;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Front rooms are painted, back rooms are bare timber. */
  vorn: boolean;
}

export const KAESTEN: Kasten[] = [
  { id: 'dunkelkammer', name: 'DUNKELKAMMER', x: 3, y: 13, w: 60, h: 17, vorn: false },
  { id: 'sektor', name: 'ALTER SEKTOR', x: 143, y: 13, w: 60, h: 17, vorn: false },
  { id: 'schilder', name: 'LAGER', x: 3, y: 44, w: 36, h: 19, vorn: false },
  { id: 'rueckgang', name: 'RÜCKGANG', x: 51, y: 44, w: 98, h: 19, vorn: false },
  { id: 'buehne', name: 'BÜHNE', x: 161, y: 44, w: 42, h: 19, vorn: false },
  { id: 'foyer', name: 'FOYER', x: 51, y: 80, w: 98, h: 19, vorn: true },
  { id: 'kammer', name: 'KAMMER 04', x: 161, y: 80, w: 42, h: 19, vorn: true },
];

/** The ways between the rooms: corner points, and the door that decides whether they are open. */
const WEGE: Array<{ tuer: keyof PlanOpts['offen']; pts: Array<[number, number]>; klappe?: boolean }> = [
  { tuer: 'dunkel', pts: [[33, 30], [33, 37], [61, 37], [61, 44]] },
  { tuer: 'sektor', pts: [[173, 30], [173, 37], [139, 37], [139, 44]] },
  { tuer: 'lager', pts: [[39, 53], [51, 53]] },
  { tuer: 'buehne', pts: [[149, 53], [161, 53]] },
  { tuer: 'hinten', pts: [[100, 63], [100, 80]] },
  { tuer: 'vorhang', pts: [[149, 89], [161, 89]] },
  { tuer: 'klappe', pts: [[182, 63], [182, 80]], klappe: true },
];

/** Which rooms can be reached at all with these doors, starting from the foyer. */
export function erreichbar(o: PlanOpts['offen']): Set<PlanRaum> {
  const da = new Set<PlanRaum>(['foyer']);
  if (o.hinten) da.add('rueckgang');
  if (da.has('rueckgang')) {
    if (o.lager) da.add('schilder');
    if (o.dunkel) da.add('dunkelkammer');
    if (o.sektor) da.add('sektor');
    if (o.buehne) da.add('buehne');
  }
  if ((da.has('buehne') && o.klappe) || o.vorhang) da.add('kammer');
  return da;
}

export function planPanel(o: PlanOpts): PixelPanel {
  const da = erreichbar(o.offen);

  function weg(b: Buf, pts: Array<[number, number]>, offen: boolean, klappe: boolean): void {
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      line(b, x0, y0, x1, y1, offen ? C.MINT : C.S6, klappe ? 2 : 0);
      if (offen && x0 === x1) line(b, x0 + 1, y0, x1 + 1, y1, C.G1, klappe ? 2 : 0);
      if (offen && y0 === y1) line(b, x0, y0 + 1, x1, y1 + 1, C.G1, klappe ? 2 : 0);
    }
    if (offen) return;
    // A closed door: a short bar across the middle of the way.
    const m = Math.floor((pts.length - 1) / 2);
    const [x0, y0] = pts[m];
    const [x1, y1] = pts[m + 1];
    const mx = Math.round((x0 + x1) / 2);
    const my = Math.round((y0 + y1) / 2);
    if (x0 === x1) rect(b, mx - 3, my, 7, 2, C.RED_D);
    else rect(b, mx, my - 3, 2, 7, C.RED_D);
  }

  function kasten(b: Buf, k: Kasten, t: number): void {
    const zu = !da.has(k.id);
    const hier = o.hier === k.id;
    if (k.vorn) dither(b, k.x, k.y, k.w, k.h, zu ? C.S2 : C.G0, zu ? C.S3 : C.G1, 0.4);
    else dither(b, k.x, k.y, k.w, k.h, zu ? C.S2 : C.BR1, zu ? C.S3 : C.BR2, 0.45);
    frame(b, k.x, k.y, k.w, k.h, zu ? C.S5 : k.vorn ? C.MINT : C.OCHRE);
    textC(b, k.name, k.x + k.w / 2, k.y + (hier ? 3 : Math.floor((k.h - 5) / 2)), zu ? C.S7 : C.WHITE);
    if (!hier) return;
    const an = o.reducedMotion || Math.floor(t / 420) % 2 === 0;
    frame(b, k.x - 1, k.y - 1, k.w + 2, k.h + 2, an ? C.AMBER : C.WHITE);
    const cx = Math.round(k.x + k.w / 2);
    const y = k.y + k.h - 8;
    textC(b, 'DU', cx, y, C.AMBER);
    // A small arrow head on either side, pointing at the word.
    for (let i = 0; i < 3; i++) {
      rect(b, cx - 9 + i, y + i, 1, 5 - 2 * i, C.AMBER);
      rect(b, cx + 7 - i, y + i, 1, 5 - 2 * i, C.AMBER);
    }
  }

  function draw(b: Buf, t: number): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.3);
    // Behind is up, in front is down; the painted flats are the line between the two.
    dither(b, 0, 70, W, H - 70, C.VOID, C.S1, 0.5);
    for (let x = 44; x < 150; x += 6) rect(b, x, 71, 4, 2, C.BR3);
    text(b, 'KULISSEN', 3, 69, C.BR3);
    textC(b, 'HINTEN', W / 2, 3, C.OCHRE);
    textC(b, 'VORN', W / 2, H - 8, C.MINT);
    // The way in from outside.
    line(b, 60, 99, 60, 108, C.MINT);
    line(b, 61, 99, 61, 108, C.G1);
    text(b, 'EINGANG', 66, 104, C.S9);
    for (const w of WEGE) weg(b, w.pts, o.offen[w.tuer], !!w.klappe);
    for (const k of KAESTEN) kasten(b, k, t);
    text(b, 'KLAPPE', 155, 69, o.offen.klappe ? C.S9 : C.S6);
  }

  const panel = pixelPanel({
    id: 'plan',
    tag: 'LAGEPLAN',
    title: 'GEMALT VON Z0TTL-77',
    aria: 'Lageplan: wie die Räume zusammenhängen, welche Türen offen sind und wo du stehst.',
    w: W,
    h: H,
    goal: () => 'Kammer 04 soll heute Abend wieder laufen. Dafür muss hinter ihrer Wand alles so stehen wie auf dem alten Foto.',
    steps: () => [
      'Oben ist hinten, unten ist vorn. Dazwischen stehen die gemalten Kulissen.',
      'Eine grüne Linie ist eine offene Tür. Eine graue mit rotem Riegel ist noch zu.',
      'Gelb umrandet ist der Raum, in dem du gerade stehst.',
    ],
    draw: (b, t) => draw(b, t),
    hits: () => [],
    readout: () => (o.next ? [`Als Nächstes: ${o.next}`] : ['Im Augenblick fehlt nichts. Sieh dich ruhig um.']),
    book: () => ({ title: 'Stückliste laut Foto', lines: o.liste.map((l) => ({ text: l.text, done: l.done })) }),
    actions: () => [],
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion,
    exact: true,
  });
  return panel;
}
