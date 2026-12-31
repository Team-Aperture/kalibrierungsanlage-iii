/**
 * Art for chapter 4, place 5 – KAMMER 04 of the very first facility. It was a page in a
 * browser, so that is what one walks around in here: headline, buttons, a scroll bar, and a
 * margin in which one can read how all of it was made.
 */

import { KM, type Box3 } from '../../../content/rooms/k4.layout';
import { fbm, hash2 } from '../../../core/rng';
import { Pix, quantize } from '../../../film/raster';
import { anfang, liest, WAENDE } from '../../../game/puzzles/k4/zweiseiten';
import { faceTextPixel } from '../../font';
import { text5, wandX, wandY, width5, type Gefaelle } from '../../fotos/schrift';
import { buildShell, lamp, lighting, spot, surfaceFor, type BakeJob } from '../../kit';
import type { LightingState } from '../../light';
import { M } from '../../materials';
import { C } from '../../palette';
import { FELD, rasterbild } from './rasterbild';
import { FACE, type Shader, type Surface } from '../../surface';
import { leuchte, textkasten, wandtext } from './teile';

const { L, W, H } = KM;
export const KM_LIGHTING: Record<string, LightingState> = {
  an: lighting('an', 0.8, [spot(138, 100, 200, [0, 0, -1], 320, 0.8, 'neutral', 0.7, 0.3), lamp(83, 14, 58, 60, 0.7, 'green')]),
  premiere: lighting('premiere', 0.45, [lamp(122, 30, 54, 170, 1.5, 'cold'), lamp(83, 14, 58, 90, 1.4, 'green')]),
};
const rahmen = (p: Pix, x: number, y: number, w: number, h: number, linie: number, fuell: number): void => {
  p.rect(x + 1, y, w - 2, h, linie).rect(x, y + 1, w, h - 2, linie).rect(x + 1, y + 1, w - 2, h - 2, fuell);
};

/**
 * The whole back wall as a flat picture; the stage shows the same one from behind. `wand`: how the wall it is
 * painted for shears a picture, so that the writing on it can be set against that (see `Gefaelle`).
 */
const seite = (wand: Gefaelle): Pix => {
  const p = new Pix(L, H, C.VOID);
  p.each(0, 0, L, H, (x, y) => quantize(0.62 - Math.hypot((x - 122) / 190, (y - 70) / 90) * 0.5, [C.VOID, C.S1, C.S2], x, y));
  p.rect(4, 3, L - 8, 1, C.S4).rect(4, 3, 1, H, C.S4).rect(L - 5, 3, 1, H, C.S4).rect(5, 40, L - 10, 1, C.S4);
  // What the page asks of its visitors.
  ['Drehen Sie', 'die Spiegel,', 'senden Sie', 'den Strahl', 'und beob-', 'achten Sie.'].forEach((t, i) => text5(p, t, 13, 49 + i * 10, i > 3 ? C.WHITE : C.S9, wand));
  // The field: six by five cells, as on the page, with the strokes of its four mirrors.
  const { x0, x1, z0, z1 } = KM.feld;
  rahmen(p, x0 - 3, H - z1 - 3, x1 - x0 + 6, z1 - z0 + 6, C.G2, C.G0);
  p.rect(x0, H - z1, x1 - x0, z1 - z0, C.VOID);
  const feld = rasterbild({ spiegel: true, strahl: false });
  p.each(x0, H - z1, FELD.w, FELD.h, (x, y) => feld.get(x - x0, y - (H - z1)));
  text5(p, 'Sektor D', x0 + 2, H - z1 + 48, C.S8, wand);
  // Where the beam may go. In alphabetical order, because nobody gives anything away here.
  [['A', 'Anfang'], ['B', 'Bündelung'], ['C', 'Korrektur'], ['D', 'Dämpfung'], ['E', 'Echo']].forEach(([k, t], i) => {
    const y = 48 + i * 13;
    rahmen(p, 162, y, 62, 11, C.S4, C.S2);
    rahmen(p, 162, y, 11, 11, C.MINT, C.G1);
    text5(p, k, 166, y + 2, C.WHITE, wand);
    text5(p, t, 178, y + 2, C.S9, wand);
  });
  text5(p, 'Strahlsystem bereit.', x0 - 2, 114, C.MINT, wand);
  // The hole through which the beam is sent is the starting field of the grid. Nothing beside it: the page had nothing there.
  return p;
};
const RUECKWAND = wandY(0, 0, H);
export const wandbild: Pix = seite(RUECKWAND);
/** For the stage: there the page is seen from behind, mirrored, on a wall of the same kind. */
export const wandbildHinten: Pix = seite((x) => RUECKWAND(L - 1 - x));
const backShader: Shader = (f) => leuchte(f, wandbild.get(Math.floor(f.x), Math.floor(H - f.z)));

/** The margin: how it is made. */
const QUELLTEXT: Array<Array<[string, number]>> = [
  [['<seite>', C.MINT]],
  [['  <h1>', C.MINT], ['Kammer 04', C.WHITE], ['</h1>', C.MINT]],
  [['  <h2>', C.MINT], ['Strahlumleitung', C.WHITE], ['</h2>', C.MINT]],
  [['  <!-- Vorsicht, Stufe -->', C.G2]],
  [['  <taste>', C.MINT], ['Strahl senden', C.SALMON], ['</taste>', C.MINT]],
  [['  <loch>', C.MINT], ['?', C.AMBER], ['</loch>', C.MINT]],
  [['  <!-- da schaut', C.G2]],
  [['  jemand durch -->', C.G2]],
  [['  <p>', C.MINT], ['Bitte leise.', C.S10], ['</p>', C.MINT]],
  [['</seite>', C.MINT]],
];
const rand: Pix = (() => {
  const p = new Pix(W, H, C.VOID);
  // This one hangs on the left wall, which runs up to the right.
  const wand = wandX(0, W, H);
  p.rect(0, 0, 13, H, C.S1).rect(13, 0, 1, H, C.S3);
  QUELLTEXT.forEach((zeile, i) => {
    const y = 8 + i * 11;
    wandtext(p, String(i + 1), i < 9 ? 7 : 3, y + 1, C.S6, 1, wand);
    let x = 20;
    for (const [t, c] of zeile) x = text5(p, t, x, y, c, wand);
  });
  return p;
})();
const leftShader: Shader = (f) => {
  const d = KM.foyer;
  if (f.y > d.y0 - 3 && f.y < d.y1 + 3 && f.z < d.h + 3) return leuchte(f, f.z > d.h + 2 || f.y < d.y0 - 2 || f.y > d.y1 + 2 ? C.G2 : C.MINT);
  return leuchte(f, rand.get(Math.floor(f.u), Math.floor(H - f.z)));
};

const boden: Pix = (() => {
  const p = new Pix(L, W, C.VOID);
  p.each(0, 0, L, W, (x, y) => {
    if (x % 22 === 6 && y % 22 === 6) return C.S5;
    return quantize(0.66 - Math.hypot((x - 130) / 210, (y - 80) / 170) * 0.42 + (fbm(x * 0.03, y * 0.03, 4501, 2) - 0.5) * 0.08, [C.VOID, C.S1, C.S2, C.S3], x, y);
  });
  // Links lie flat on the ground, underlined, as they always have.
  const link = (t: string, x: number, y: number, c: number): void => {
    const q = new Pix(width5(t) + 2, 10);
    text5(q, t, 0, 0, c);
    q.d.forEach((v, k) => v !== 255 && p.rect(x + (k % q.w) * 2, y + Math.floor(k / q.w) * 2, 2, 2, v));
    p.rect(x, y + 17, (q.w - 2) * 2, 2, c);
  };
  link('Hinweis anfordern', 60, 178, C.G2);
  link('Zum Anfang', 128, 62, C.G1);
  return p;
})();
const floorShader: Shader = (f) => {
  const c = boden.get(Math.floor(f.x), Math.floor(f.y));
  f.mat = M.STEEL_FLAT;
  f.alb = 0.3;
  f.emi = c;
  return true;
};
/** Behind the flap: battens, a strip of light, and somebody's foot. */
const hinten: Shader = (f) => {
  f.mat = M.WOOD;
  f.emi = f.v < 3 ? C.BR3 : Math.abs(f.u - 9) < 1.4 || Math.abs(f.v - 30) < 1.4 ? C.OCHRE : hash2(Math.floor(f.u), Math.floor(f.v / 3), 4502) > 0.6 ? C.BR1 : C.BR0;
  return true;
};
/** Behind the gate: the foyer, green and gold. */
const foyer: Shader = (f) => {
  f.mat = M.COLD;
  f.emi = f.v < 12 ? ((Math.floor(f.u / 5) + Math.floor(f.v / 4)) % 2 ? C.S8 : C.S5) : f.v < 24 ? C.BR2 : f.v < 25.6 ? C.OCHRE : (Math.floor(f.u) % 8 === 3 && Math.floor(f.v) % 7 === 2 ? C.OCHRE : C.G1);
  if (Math.abs(f.u - 27) < 4 && f.v > 8 && f.v < 40) f.emi = f.v > 30 ? C.PEACH : C.AMBER;
  return true;
};
const kasten = (() => {
  const w = L + 10;
  const p = new Pix(w, KM.kasten.h, C.VOID);
  // The front of the box under the room's edge: see `textkasten` for where it stands.
  const wand = wandY(W + 7, -8, -4);
  text5(p, 'Bitte sehen Sie nicht direkt in den Teststrahl.', 14, 8, C.S9, wand);
  text5(p, 'Er sieht zurück.', 14, 22, C.WHITE, wand);
  return p;
})();

export function buildKammerBg(): Surface {
  const s = buildShell({
    L, W, H, floor: floorShader, back: backShader, left: leftShader,
    openings: [
      { wall: 'back', a0: KM.klappe.x0, a1: KM.klappe.x1, z0: 0, z1: KM.klappe.h, inner: hinten, depth: 6 },
      { wall: 'left', a0: KM.foyer.y0, a1: KM.foyer.y1, z0: 0, z1: KM.foyer.h, inner: foyer, depth: 6 },
    ],
    extent: [[-8, 0, -KM.kasten.h - 6, L + 4, W + 10, 0]],
  });
  textkasten(s, L, W, KM.kasten.h, kasten, C.S6);
  // The frame of the flap, in the colour of a link that has been visited.
  const k = KM.klappe;
  for (const [x0, x1, z0, z1] of [[k.x0 - 2, k.x0, 0, k.h + 2], [k.x1, k.x1 + 2, 0, k.h + 2], [k.x0, k.x1, k.h, k.h + 2]] as const) s.box(x0, 0, z0, x1, 1, z1, (f) => leuchte(f, C.S6));
  return s;
}

type Knopf = 'senden' | 'zurueck' | 'route';
export const KNOPF: Record<Knopf, { box: Box3; text: string; kurz: string; fuell: number; hell: number; tinte: number }> = {
  senden: { box: KM.senden as unknown as Box3, text: 'STRAHL SENDEN', kurz: 'SENDEN', fuell: C.RED_D, hell: C.SALMON, tinte: C.WHITE },
  zurueck: { box: KM.zurueck as unknown as Box3, text: 'ZURÜCKSETZEN', kurz: 'ZURÜCK', fuell: C.S4, hell: C.S9, tinte: C.WHITE },
  route: { box: KM.route as unknown as Box3, text: 'ROUTE: A', kurz: 'ROUTE', fuell: C.G1, hell: C.MINT, tinte: C.MINT },
};
/** Buttons are furniture in here. One can sit on them; H1 would rather one did not. */
export function buildKnopf(k: Knopf, gedrueckt: boolean): Surface {
  const { box, text, kurz, fuell, hell, tinte } = KNOPF[k];
  const [x0, y0, , x1, y1, z] = box;
  const s = surfaceFor([box]);
  const h = gedrueckt ? 3 : z;
  const p = new Pix(x1 - x0, y1 - y0, fuell);
  p.text(kurz, Math.round((p.w - kurz.length * 8 + 2) / 2), Math.round((p.h - 10) / 2), tinte, 2);
  s.box(x0, y0, 0, x1, y1, h, (f) => {
    const r = f.u < 1.4 || f.v < 1.4 || f.u > f.w - 1.4 || f.v > f.h - 1.4;
    if (f.tag === FACE.TOP) return leuchte(f, r ? hell : p.get(Math.floor(f.u), Math.floor(f.v)));
    if (f.tag === FACE.LEFT && !gedrueckt && faceTextPixel(text, f.u, f.v, (f.w - text.length * 4 + 1) / 2, 7, 1)) return leuchte(f, tinte === C.MINT ? C.MINT : C.WHITE);
    return leuchte(f, f.tag === FACE.RIGHT ? (f.v > h - 1.4 ? hell : C.VOID) : f.v > h - 1.4 ? hell : f.v < 1 ? C.VOID : fuell);
  });
  return s;
}

export const LEISTE_BOX: Box3 = [KM.leiste[0], KM.leiste[1], 0, KM.leiste[3], KM.leiste[4], KM.leiste[5]];
export function buildLeiste(): Surface {
  const s = surfaceFor([LEISTE_BOX]);
  const [x0, y0, , x1, y1, z] = LEISTE_BOX;
  s.box(x0, y0, 0, x1, y1, z, (f) => leuchte(f, f.tag !== FACE.TOP ? C.S3 : f.u < 1 || f.u > f.w - 1 || f.v < 1 || f.v > f.h - 1 ? C.S5 : f.v < 8 || f.v > f.h - 8 ? (Math.abs(f.u - 5) < (f.v < 8 ? f.v - 2 : f.h - 2 - f.v) * 0.8 && Math.abs(f.u - 5) < 3 ? C.S9 : C.S4) : C.S2));
  return s;
}
export const daumenBox = (unten: boolean): Box3 => {
  const y = unten ? KM.daumen.unten : KM.daumen.oben;
  return [KM.leiste[0] - 1, y, 0, KM.leiste[3] + 1, y + KM.daumen.l, KM.daumen.h];
};
export function buildDaumen(unten: boolean): Surface {
  const b = daumenBox(unten);
  const s = surfaceFor([b]);
  s.box(b[0], b[1], 2, b[3], b[4], b[5], (f) => {
    const griff = f.tag === FACE.TOP ? Math.abs(f.v - f.h / 2) : 99;
    return leuchte(f, f.tag === FACE.TOP ? (f.u < 1 || f.v < 1 || f.u > f.w - 1 || f.v > f.h - 1 ? C.S10 : griff < 5 && Math.floor(griff) % 3 === 0 && f.u > 3 && f.u < f.w - 3 ? C.S4 : C.S8) : f.tag === FACE.LEFT ? C.S6 : C.S5);
  });
  return s;
}

/** The pointer: as large as a person, on two very thin threads. */
const ZEIGER = ['#..........', '##.........', '#o#........', '#oo#.......', '#ooo#......', '#oooo#.....', '#ooooo#....', '#oooooo#...', '#ooooooo#..', '#oooooooo#.', '#oooooo####', '#ooo#oo#...', '#oo##oo#...', '#o#..#oo#..', '##...#oo#..', '#.....##...'];
export const ZEIGER_BOX: Box3 = [KM.zeiger.x - 12, KM.zeiger.y - 2, KM.zeiger.z - 4, KM.zeiger.x + 14, KM.zeiger.y + 2, 78];
export function buildZeiger(hoch: number): Surface {
  const s = surfaceFor([ZEIGER_BOX]);
  const { x, y, z } = KM.zeiger;
  const k = 2;
  const h = ZEIGER.length * k;
  s.box(x - 11, y - 1, z + hoch, x + 11, y + 1, z + hoch + h, (f) => {
    if (f.tag !== FACE.LEFT) return false;
    const c = ZEIGER[Math.floor((f.h - f.v) / k)]?.[Math.floor(f.u / k)];
    return c === '#' ? leuchte(f, C.VOID) : c === 'o' ? leuchte(f, Math.floor(f.u / k) < 2 ? C.WHITE : C.S10) : false;
  });
  // A light edge, or it would disappear on a page this dark.
  s.box(x - 11, y - 2, z + hoch - 1, x + 13, y - 1, z + hoch + h + 1, (f) => {
    if (f.tag !== FACE.LEFT) return false;
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [2, 1], [1, 2], [2, 2]]) {
      const c = ZEIGER[Math.floor((f.h - f.v - b) / k)]?.[Math.floor((f.u - a) / k)];
      if (c === '#' || c === 'o') return leuchte(f, C.S6);
    }
    return false;
  });
  return s;
}

/** The boards of the headline, as they hang at the moment. */
export const TAFEL = { bw: 11, bh: 14, reihe: [108, 93] as const };
export const titelBox = (b: { x0: number; x1: number; z0: number; z1: number }): Box3 => [b.x0, 0, b.z0, b.x1 + 1, 2, b.z1 + 1];
export function buildTitel(richtig: boolean): Surface {
  const w = WAENDE[2];
  const hang = richtig ? w.vorn.flatMap((r) => [...r]).map((_, i) => i) : anfang(w);
  const zeilen = liest(w, hang).vorn;
  const box = titelBox(KM.titel);
  const s = surfaceFor([box]);
  zeilen.forEach((t, r) => {
    const b = t.length * TAFEL.bw;
    // On whole dots: a board that begins between two of them would have its columns decided by rounding.
    const x0 = Math.floor((KM.titel.x0 + KM.titel.x1) / 2 - b / 2);
    [...t].forEach((c, i) => {
      const p = new Pix(TAFEL.bw, TAFEL.bh, r === 0 ? C.S3 : C.G0);
      p.rect(0, 0, TAFEL.bw, 1, r === 0 ? C.S6 : C.G2).rect(0, 0, 1, TAFEL.bh, r === 0 ? C.S5 : C.G1).rect(TAFEL.bw - 1, 0, 1, TAFEL.bh, C.VOID).rect(0, TAFEL.bh - 1, TAFEL.bw, 1, C.VOID);
      // The board hangs on the wall and is sheared with it; its letter is set against that and stands upright.
      if (c !== ' ') wandtext(p, c, 2, 2, r === 0 ? C.WHITE : C.MINT, 2, wandY(1, x0 + i * TAFEL.bw, TAFEL.reihe[r] + TAFEL.bh));
      s.box(x0 + i * TAFEL.bw, 0, TAFEL.reihe[r], x0 + (i + 1) * TAFEL.bw, 1, TAFEL.reihe[r] + TAFEL.bh, (f) => leuchte(f, f.tag === FACE.LEFT ? p.get(Math.floor(f.u), Math.floor(f.h - f.v)) : C.S4));
    });
  });
  return s;
}
/** Before the boards came: nails, and the pale places where something has always hung. */
export function buildTitelLeer(): Surface {
  const box = titelBox(KM.titel);
  const s = surfaceFor([box]);
  [9, 15].forEach((n, r) => {
    const x0 = Math.floor((KM.titel.x0 + KM.titel.x1) / 2 - (n * TAFEL.bw) / 2);
    for (let i = 0; i < n; i++) s.box(x0 + i * TAFEL.bw + 5, 0, TAFEL.reihe[r] + 10, x0 + i * TAFEL.bw + 6, 1, TAFEL.reihe[r] + 11, (f) => leuchte(f, C.S8));
  });
  return s;
}

/** The field with the beam on its way to the receiver, in the red of the old page (and without, for the moment it goes out). */
export const BILD_BOX: Box3 = [KM.feld.x0, 0, KM.feld.z0, KM.feld.x1, 1, KM.feld.z1];
export function buildBild(strahl: boolean): Surface {
  const bild = rasterbild({ spiegel: true, strahl });
  const s = surfaceFor([BILD_BOX]);
  s.box(KM.feld.x0, 0, KM.feld.z0, KM.feld.x1, 0.6, KM.feld.z1, (f) => {
    if (f.tag !== FACE.LEFT) return false;
    const y = Math.floor(f.h - f.v);
    // Below the grid the name of the sector stays as it is painted on the wall.
    if (y >= FELD.y0 + 5 * FELD.p) return false;
    return leuchte(f, bild.get(Math.floor(f.u), y));
  });
  return s;
}

export const KMK = {
  bg: 'km.bg', knopf: (k: Knopf, g = false) => `km.${k}${g ? '1' : ''}`, leiste: 'km.leiste', daumen: (u: boolean) => `km.daumen${u ? 1 : 0}`, zeiger: (h: number) => `km.zeiger${h}`,
  titel: (r: boolean) => `km.titel${r ? 1 : 0}`, leer: 'km.titelleer', bild: (strahl: boolean) => `km.bild${strahl ? 1 : 0}`,
} as const;
const KNOEPFE = Object.keys(KNOPF) as Knopf[];
const parts: [string, () => Surface, Box3][] = [
  ...KNOEPFE.map((k): [string, () => Surface, Box3] => [KMK.knopf(k), () => buildKnopf(k, false), KNOPF[k].box]),
  [KMK.leiste, buildLeiste, LEISTE_BOX],
  [KMK.daumen(false), () => buildDaumen(false), daumenBox(false)],
  [KMK.zeiger(0), () => buildZeiger(0), ZEIGER_BOX],
];
export const kammerJobs = (): BakeJob[] => [
  { key: KMK.bg, build: buildKammerBg },
  ...parts.map(([key, build]) => ({ key, build })),
  ...KNOEPFE.map((k) => ({ key: KMK.knopf(k, true), build: () => buildKnopf(k, true) })),
  { key: KMK.daumen(true), build: () => buildDaumen(true) },
  { key: KMK.zeiger(2), build: () => buildZeiger(2) },
  { key: KMK.titel(false), build: () => buildTitel(false) },
  { key: KMK.titel(true), build: () => buildTitel(true) },
  { key: KMK.leer, build: buildTitelLeer },
  ...[false, true].map((an) => ({ key: KMK.bild(an), build: () => buildBild(an) })),
];
export const PREVIEW = {
  lighting: KM_LIGHTING,
  items: (light?: string) => [
    { key: KMK.bg, build: buildKammerBg, bg: true },
    { key: KMK.titel(true), build: () => buildTitel(light !== 'premiere' ? false : true), bg: true },
    ...(light === 'premiere' ? [{ key: KMK.bild(true), build: () => buildBild(true), bg: true }] : []),
    ...parts.map(([key, build, box]) => ({ key, build, box: box as number[] })),
  ],
};
