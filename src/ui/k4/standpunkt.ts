/**
 * RÄTSEL 4 „Standpunkt“ and its last round on the stage: on a sketch two things stand exactly
 * in front of two others. On the floor plan a string through both of them runs over the place
 * where the camera was. Next to the sketch the board always shows what it would look like from
 * the tile with the tripod on it, so nobody has to take the geometry on trust.
 */

import { C } from '../../art/palette';
import { deckt, ding, frei, gleich, gueltigeSchnur, imSpiegel, orte, peilung, schnurWeg, SCHNUERE, spiegelbild, type Deckung, type Ding, type DingArt, type Punkt, type Raum, type Schnur } from '../../game/puzzles/k4/standpunkt';
import { check, dither, frame, line, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { helpOf, ring, type BoardOpts } from '../k2/draw';

export interface StandpunktOpts extends BoardOpts {
  raeume: readonly Raum[];
  round: number;
  schnuere: Schnur[];
  ort: Punkt | null;
  /** The last round on the stage, with the mirror. */
  kreuz?: boolean;
  onChange: (round: number, schnuere: Schnur[], ort: Punkt | null) => void;
  onSolved: () => void;
}

const K = 17;
/** The plan is at most this wide and this high, with the back wall on top. */
const PW = 206;
const PH = 6 + 9 * K + 1;
/** The two pictures, and how far under its title each of them starts. */
const BW = 101;
const BH = 50;
const BY = 7;
/** Where everything is: both pictures side by side over the plan, or, on a phone held sideways, one above the other next to it. */
interface Lage { w: number; h: number; plan: number; wand: number; bilder: [[number, number], [number, number]] }
const HOCH: Lage = { w: PW, h: BY + BH + 2 + PH, plan: 0, wand: BY + BH + 2, bilder: [[1, 0], [PW - 1 - BW, 0]] };
const QUER: Lage = { w: BW + 6 + PW, h: 8 + PH, plan: BW + 6, wand: 8, bilder: [[1, 0], [1, BY + BH + 9]] };

/** Name, and the same name after „neben“ or „vor“. */
export const DINGE: Record<DingArt, [string, string, string]> = {
  kiste: ['Kiste', 'die Kiste', 'der Kiste'],
  lampe: ['Lampe', 'die Lampe', 'der Lampe'],
  eimer: ['Eimer', 'der Eimer', 'dem Eimer'],
  leiter: ['Leiter', 'die Leiter', 'der Leiter'],
  fass: ['Fass', 'das Fass', 'dem Fass'],
  pult: ['Pult', 'das Pult', 'dem Pult'],
  schild: ['Schild', 'das Schild', 'dem Schild'],
  pflanze: ['Pflanze', 'die Pflanze', 'der Pflanze'],
  rohr: ['Rohr', 'das Rohr', 'dem Rohr'],
  noten: ['Notenständer', 'der Notenständer', 'dem Notenständer'],
  staender: ['Garderobenständer', 'der Garderobenständer', 'dem Garderobenständer'],
  turm: ['Kistenturm', 'der Kistenturm', 'dem Kistenturm'],
  kurbeln: ['Kurbelkasten', 'der Kurbelkasten', 'dem Kurbelkasten'],
  leise: ['Schild', 'das Schild', 'dem Schild'],
};

type Teil = [x0: number, y0: number, x1: number, y1: number, c: number];
/** Every thing as a few boxes: width and height in floor tiles, seen from the front. */
const FORM: Record<DingArt, { w: number; h: number; t: Teil[] }> = {
  kiste: { w: 1, h: 0.85, t: [[-0.48, 0, 0.48, 0.85, C.BR3], [-0.48, 0.4, 0.48, 0.48, C.BR1], [-0.4, 0.1, -0.3, 0.75, C.OCHRE]] },
  lampe: { w: 0.8, h: 2.3, t: [[-0.28, 0, 0.28, 0.12, C.S6], [-0.06, 0, 0.06, 1.8, C.S8], [-0.4, 1.65, 0.4, 2.3, C.S7], [-0.3, 1.75, 0.3, 2.05, C.WHITE]] },
  eimer: { w: 0.7, h: 0.62, t: [[-0.32, 0.1, 0.32, 0.62, C.S6], [-0.26, 0, 0.26, 0.3, C.S6], [-0.36, 0.5, 0.36, 0.62, C.S10]] },
  leiter: { w: 1, h: 2.5, t: [[-0.45, 0, -0.32, 1.6, C.S9], [-0.36, 1.4, -0.24, 2.5, C.S9], [0.32, 0, 0.45, 1.6, C.S9], [0.24, 1.4, 0.36, 2.5, C.S9], [-0.36, 0.45, 0.36, 0.6, C.S10], [-0.36, 0.95, 0.36, 1.1, C.S10], [-0.32, 1.45, 0.32, 1.6, C.S10], [-0.28, 1.95, 0.28, 2.1, C.S10], [-0.34, 2.38, 0.34, 2.5, C.S10]] },
  fass: { w: 0.9, h: 1, t: [[-0.42, 0, 0.42, 1, C.S7], [-0.45, 0.24, 0.45, 0.34, C.S9], [-0.45, 0.68, 0.45, 0.78, C.S9], [-0.42, 0.92, 0.42, 1, C.S9], [-0.14, 0.42, 0.14, 0.6, C.AMBER]] },
  pult: { w: 1, h: 1.15, t: [[-0.16, 0, 0.16, 0.5, C.S5], [-0.48, 0.4, 0.48, 1.15, C.S7], [-0.36, 0.55, 0.36, 1.02, C.G0], [-0.26, 0.82, 0.1, 0.92, C.MINT], [-0.26, 0.64, 0.24, 0.72, C.CYAN]] },
  schild: { w: 1, h: 2.4, t: [[-0.07, 0, 0.07, 1.7, C.S6], [-0.5, 1.6, 0.5, 2.4, C.OCHRE], [-0.36, 2.06, 0.36, 2.2, C.VOID], [-0.3, 1.8, 0.3, 1.92, C.VOID]] },
  pflanze: { w: 1, h: 1.7, t: [[-0.3, 0, 0.3, 0.5, C.BR3], [-0.12, 0.5, 0.12, 1.5, C.G2], [-0.5, 0.75, -0.05, 1.05, C.G2], [0.05, 0.9, 0.5, 1.2, C.G2], [-0.42, 1.2, 0, 1.5, C.MINT], [0.02, 1.35, 0.36, 1.7, C.MINT]] },
  rohr: { w: 0.8, h: 2.7, t: [[-0.18, 0, 0.18, 2.7, C.S7], [-0.28, 0, 0.28, 0.14, C.S9], [-0.28, 1.9, 0.28, 2.04, C.S9], [-0.38, 1, 0.38, 1.16, C.RED], [-0.08, 0.7, 0.08, 1.46, C.RED]] },
  noten: { w: 0.9, h: 1.3, t: [[-0.05, 0, 0.05, 0.8, C.S6], [-0.26, 0, 0.26, 0.09, C.S6], [-0.42, 0.7, 0.42, 1.3, C.WHITE], [-0.3, 1.06, 0.3, 1.14, C.S6], [-0.3, 0.86, 0.02, 0.94, C.RED]] },
  staender: { w: 1, h: 2.5, t: [[-0.28, 0, 0.28, 0.1, C.OCHRE], [-0.06, 0, 0.06, 2.4, C.OCHRE], [-0.44, 1.95, 0.44, 2.08, C.OCHRE], [0.08, 0.7, 0.44, 1.98, C.G2], [-0.22, 2.28, 0.22, 2.5, C.S3]] },
  turm: { w: 1.3, h: 2.15, t: [[-0.6, 0, 0.6, 0.62, C.S6], [-0.2, 0.26, 0.2, 0.42, C.S9], [-0.5, 0.62, 0.5, 1.1, C.S4], [-0.36, 0.7, 0.2, 1, C.S2], [-0.52, 1.1, 0.52, 1.5, C.BR3], [-0.32, 1.52, 0.32, 2.15, C.S8], [-0.18, 1.72, 0.18, 1.94, C.WHITE]] },
  kurbeln: { w: 1, h: 1.2, t: [[-0.46, 0, 0.46, 1.2, C.S5], [-0.3, 0.82, 0, 0.94, C.AMBER], [0.06, 0.52, 0.34, 0.64, C.AMBER], [-0.32, 0.22, -0.04, 0.34, C.AMBER]] },
  leise: { w: 1.3, h: 1.7, t: [[-0.08, 0, 0.08, 1, C.BR2], [-0.62, 0.9, 0.62, 1.7, C.OCHRE], [-0.46, 1.38, 0.46, 1.5, C.VOID], [-0.34, 1.1, 0.34, 1.22, C.VOID]] },
};

/** A thing with a dark outline, standing on `yb`; `u` dots are one tile. Nothing leaves the clip. */
function zeichne(b: Buf, art: DingArt, cx: number, yb: number, u: number, clip: [number, number, number, number], rand: number = C.S3): void {
  const kasten = (t: Teil, m: number, c: number): void => {
    const x0 = Math.round(cx + t[0] * u) - m;
    const x1 = Math.max(x0 + 1 + 2 * m, Math.round(cx + t[2] * u) + m);
    const y1 = Math.round(yb - t[1] * u) + m;
    const y0 = Math.min(y1 - 1 - 2 * m, Math.round(yb - t[3] * u) - m);
    for (let y = Math.max(y0, clip[1]); y < Math.min(y1, clip[3]); y++) for (let x = Math.max(x0, clip[0]); x < Math.min(x1, clip[2]); x++) px(b, x, y, c);
  };
  for (const t of FORM[art].t) kasten(t, 1, rand);
  for (const t of FORM[art].t) kasten(t, 0, t[4]);
}

/** How the camera sees each room: focal length in dots, where the middle is, height of the eye. */
const LINSE: Record<string, { f: number; cx: number; auge: number }> = {
  probe: { f: 34, cx: 50, auge: 0.95 },
  sektor: { f: 42, cx: 50, auge: 1.05 },
  kammer: { f: 52, cx: 41, auge: 0.8 },
};
const HORIZONT = 22;
const FARBEN = [C.AMBER, C.CYAN, C.SALMON];

export function standpunktPanel(o: StandpunktOpts): PixelPanel {
  let round = o.round;
  let schnuere = [...o.schnuere];
  let ort = o.ort;
  let wahl: DingArt | null = null;
  let mitSpiegel = false;
  let note: [string, 'ok' | 'err'] | null = null;
  let done = false;
  let doneAt = 0;
  /** Timers of this board. They end with it, however it is closed. */
  const timers: number[] = [];
  const spaeter = (fn: () => void, ms: number): void => void timers.push(window.setTimeout(fn, ms));

  let lage = HOCH;

  const r = () => o.raeume[round];
  const px0 = () => lage.plan + Math.floor((PW - r().w * K) / 2);
  const py0 = () => lage.wand + 6;
  const mitte = (p: Punkt) => ({ x: px0() + p.x * K + 8, y: py0() + p.y * K + 8 });
  const zweitesBild = () => (lage === QUER ? 'Links unten' : 'Rechts oben');

  // ------------------------------------------------------------------ the pictures

  function bild(b: Buf, [x0, yt]: [number, number], von: Punkt | null, titel: string, farbe: number): void {
    text(b, titel, x0 + 1, yt + 1, farbe);
    const y0 = yt + BY;
    const clip: [number, number, number, number] = [x0, y0, x0 + BW, y0 + BH];
    if (!von) {
      dither(b, x0, y0, BW, BH, C.S2, C.S1, 0.5);
      frame(b, x0, y0, BW, BH, C.S5);
      textC(b, lage === QUER ? 'TIPP RECHTS AUF' : 'TIPP UNTEN AUF', x0 + BW / 2, y0 + 18, C.S8);
      textC(b, 'EIN FREIES FELD', x0 + BW / 2, y0 + 26, C.S8);
      return;
    }
    const l = LINSE[r().id];
    const boden = (weit: number) => Math.round(y0 + HORIZONT + (l.auge * l.f) / weit);
    const wand = von.y + 0.5;
    rect(b, x0, y0, BW, BH, C.WHITE);
    const yw = boden(wand);
    // Pencil: the edge of the back wall, and a few floorboards running away from the camera.
    for (let y = yw; y < y0 + BH; y++) for (let x = x0; x < x0 + BW; x++) if ((x + y) % 2 === 0 && y > yw) px(b, x, y, C.S10);
    for (let y = yw + 2; y < y0 + BH; y++) {
      // One board is one tile wide; the lines meet at the horizon.
      const u = (y - y0 - HORIZONT) / l.auge;
      for (let k = -14; k <= 14; k++) {
        const x = Math.round(x0 + l.cx + (Math.ceil(von.x) - von.x + k) * u);
        if (x > x0 && x < x0 + BW - 1 && y % 2 === 0) px(b, x, y, C.S8);
      }
    }
    rect(b, x0, yw, BW, 1, C.S7);
    // The mirror on the wall, and in it only what is not in the picture itself.
    const s = r().spiegel;
    if (s) {
      const sx = (x: number) => Math.round(x0 + l.cx + ((x - von.x) * l.f) / wand);
      const u = l.f / wand;
      const oben = Math.round(yw - 2.9 * u);
      const unten = Math.round(yw - 0.35 * u);
      const [m0, m1] = [Math.max(clip[0], sx(s.x0)), Math.min(clip[2], sx(s.x1))];
      if (m1 > m0) {
        rect(b, m0 - 1, oben - 1, m1 - m0 + 2, unten - oben + 2, C.S6);
        rect(b, m0, oben, m1 - m0, unten - oben, C.S3);
        for (let y = oben; y < unten; y++) for (let x = m0; x < m1; x++) if ((x + y) % 7 === 0) px(b, x, y, C.S4);
        for (const d of r().dinge) {
          if (!d.nurSpiegel || !imSpiegel(r(), von, d)) continue;
          const q = spiegelbild(d);
          // A little larger than it should be: otherwise nobody would recognise it.
          zeichne(b, d.id, x0 + l.cx + ((q.x - von.x) * l.f) / (von.y - q.y), unten, 6.2, [m0, oben, m1, unten], C.S1);
        }
      }
    }
    // Far things first.
    for (const d of [...r().dinge].sort((p, q) => p.y - q.y)) {
      const weit = von.y - d.y;
      if (d.nurSpiegel || weit < 0.5) continue;
      zeichne(b, d.id, x0 + l.cx + ((d.x - von.x) * l.f) / weit, boden(weit), l.f / weit, clip);
    }
    frame(b, x0, y0, BW, BH, farbe);
    rect(b, x0 + 1, y0 + BH - 1, BW - 2, 1, C.S7);
  }

  // ------------------------------------------------------------------ the plan

  function plan(b: Buf, focus: string | null): void {
    const { w, h, spiegel } = r();
    const x0 = px0();
    const wy = lage.wand;
    rect(b, lage.plan, wy - 1, PW, PH + 1, C.VOID);
    // The back wall with the mirror on it.
    rect(b, x0 - 1, wy, w * K + 2, 5, C.S5);
    rect(b, x0 - 1, wy, w * K + 2, 1, C.S7);
    if (spiegel) {
      const m0 = Math.round(x0 + (spiegel.x0 + 0.5) * K);
      const m1 = Math.round(x0 + (spiegel.x1 + 0.5) * K);
      rect(b, m0, wy, m1 - m0, 6, C.MINT);
      rect(b, m0, wy + 2, m1 - m0, 2, C.CYAN);
      for (const x of [m0, m1 - 1]) rect(b, x, wy, 1, 6, C.WHITE);
      if (mitSpiegel || focus === 'spiegel') frame(b, m0 - 1, wy - 1, m1 - m0 + 2, 8, C.WHITE);
    }
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const qx = x0 + x * K;
        const qy = py0() + y * K;
        dither(b, qx, qy, K - 1, K - 1, C.S2, (x + y) % 2 ? C.S3 : C.S2, 0.7);
        if (frei(r(), { x, y })) px(b, qx + 8, qy + 8, C.S5);
      }
    // What the tripod sees.
    if (ort && !done) {
      const l = LINSE[r().id];
      const m = mitte(ort);
      for (const rand of [-l.cx, BW - l.cx]) {
        const weit = (ort.y + 0.5) * K;
        line(b, m.x, m.y - 4, m.x + (rand / l.f) * weit, m.y - weit, C.S6, 2);
      }
    }
    schnuere.forEach((s, i) => {
      const weg = schnurWeg(r(), s);
      if (!weg) return;
      const q = weg.map(mitte);
      for (let k = 1; k < q.length; k++) {
        line(b, q[k - 1].x + 1, q[k - 1].y + 1, q[k].x + 1, q[k].y + 1, C.VOID);
        line(b, q[k - 1].x, q[k - 1].y, q[k].x, q[k].y, FARBEN[i]);
      }
    });
    for (const d of r().dinge) {
      const qx = x0 + d.x * K;
      const qy = py0() + d.y * K;
      const f = FORM[d.id];
      const an = wahl === d.id;
      rect(b, qx, qy, K - 1, K - 1, an ? C.BR3 : C.S4);
      frame(b, qx, qy, K - 1, K - 1, an ? C.WHITE : focus === `t.${d.x}.${d.y}` ? C.WHITE : C.S6);
      const u = Math.min(12.5 / f.h, 13 / f.w);
      zeichne(b, d.id, qx + 8, qy + K - 3 - Math.max(0, Math.floor((12.5 - f.h * u) / 2)), u, [qx + 1, qy + 1, qx + K - 2, qy + K - 2], C.VOID);
    }
    if (focus?.startsWith('t.')) {
      const [, x, y] = focus.split('.').map(Number);
      if (frei(r(), { x, y })) frame(b, x0 + x * K, py0() + y * K, K - 1, K - 1, C.S8);
    }
    if (ort) {
      const m = mitte(ort);
      // A camera on three legs, looking at the back wall.
      for (const dx of [-4, 0, 4]) line(b, m.x, m.y + 1, m.x + dx, m.y + 7, C.S9);
      rect(b, m.x - 5, m.y - 4, 11, 7, C.VOID);
      rect(b, m.x - 4, m.y - 3, 9, 5, done ? C.MINT : C.WHITE);
      rect(b, m.x - 1, m.y - 6, 3, 3, C.S9);
      px(b, m.x + 3, m.y - 2, C.RED);
    }
    if (!done && help.stage() >= 3) {
      const m = mitte(orte(r())[0]);
      if (Math.floor(performance.now() / 420) % 2 || o.reducedMotion) ring(b, m.x, m.y, 8, C.MINT);
    }
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    const [links, rechts] = lage.bilder;
    bild(b, links, r().ort, o.kreuz ? 'NACH DEM FOTO' : 'SEINE SKIZZE', C.AMBER);
    bild(b, rechts, ort, ort && done ? 'GENAU GLEICH' : 'VON HIER AUS', done ? C.MINT : ort ? C.S10 : C.S8);
    plan(b, focus);
    if (done) {
      check(b, rechts[0] + BW - 9, rechts[1], C.MINT);
      // The shutter.
      const k = (performance.now() - doneAt) / 260;
      if (k < 1 && !o.reducedMotion) {
        const h = Math.round((BH / 2) * Math.sin(k * Math.PI));
        rect(b, rechts[0], rechts[1] + BY, BW, h, C.VOID);
        rect(b, rechts[0], rechts[1] + BY + BH - h, BW, h, C.VOID);
      }
    }
  }

  // ------------------------------------------------------------------ strings and feedback

  const gleichePaar = (s: Schnur, d: Deckung) => (s.a === d.vorn && s.b === d.hinten) || (s.b === d.vorn && s.a === d.hinten);
  /** Does this string belong to something that can be seen on the sketch? */
  const passtZurSkizze = (s: Schnur) => r().deckung.some((d) => gleichePaar(s, d) && !!d.spiegel === !!s.spiegel);

  function schnurText(s: Schnur, i: number): [string, 'ok' | 'err'] {
    const wo = `${['Gelbe', 'Blaue', 'Rote'][i]} Schnur: ${DINGE[s.a][0]} und ${DINGE[s.b][0]}${s.spiegel ? ', über den Spiegel' : ''}.`;
    if (passtZurSkizze(s)) return [`✓ ${wo} Auf dem Bild stehen sie genau hintereinander.`, 'ok'];
    if (r().deckung.some((d) => d.spiegel && gleichePaar(s, d))) return [`✗ ${wo} Den ${DINGE[ding(r(), s.a).nurSpiegel ? s.a : s.b][0]} sieht man aber nur im Spiegel!`, 'err'];
    return [`✗ ${wo} Auf dem Bild stehen sie nicht hintereinander.`, 'err'];
  }

  /** What is wrong with the picture from here, in one sentence. */
  function unterschied(): string {
    const p = ort!;
    const d = r().deckung.find((q) => !deckt(r(), p, q))!;
    const vorn = ding(r(), d.vorn);
    const hinten = ding(r(), d.hinten);
    if (d.spiegel && !imSpiegel(r(), p, hinten)) return `Von hier aus sieht man ${DINGE[d.hinten][1].replace(/^der /, 'den ')} nicht im Spiegel.`;
    const ziel: Punkt = d.spiegel ? spiegelbild(hinten) : hinten;
    if (vorn.y >= p.y || ziel.y >= p.y) return `Von hier aus ist ${DINGE[vorn.y >= p.y ? d.vorn : d.hinten][1]} gar nicht auf dem Bild.`;
    const a = peilung(p, vorn);
    const b = peilung(p, ziel);
    const neben = d.spiegel ? `dem Spiegelbild vom ${DINGE[d.hinten][0]}` : DINGE[d.hinten][2];
    return `Von hier aus steht ${DINGE[d.vorn][1]} ${a.winkel < b.winkel ? 'links' : 'rechts'} neben ${neben} und nicht genau davor.`;
  }

  function spanne(a: DingArt, b: DingArt, spiegel: boolean): void {
    const s: Schnur = spiegel ? { a, b, spiegel: true } : { a, b };
    const schon = schnuere.findIndex((q) => ((q.a === a && q.b === b) || (q.a === b && q.b === a)) && !!q.spiegel === spiegel);
    if (schon >= 0) {
      schnuere.splice(schon, 1);
      note = ['Diese Schnur ist wieder abgenommen.', 'ok'];
      o.sfx('click', { volume: 0.5 });
    } else if (!gueltigeSchnur(r(), s)) {
      note = ['Diese Schnur würde neben dem Spiegel auf die Wand treffen. Zwischen den beiden geht es nicht über den Spiegel.', 'err'];
      o.sfx('bump', { volume: 0.4 });
    } else {
      if (schnuere.length >= SCHNUERE) schnuere.shift();
      schnuere.push(s);
      note = null;
      o.sfx('ratchet', { volume: 0.5 });
    }
    o.onChange(round, [...schnuere], ort);
  }

  function dingTipp(d: Ding): void {
    if (wahl === null) {
      wahl = d.id;
      note = null;
      o.sfx('blip', { volume: 0.5 });
    } else if (wahl === d.id) {
      wahl = null;
      mitSpiegel = false;
      o.sfx('click', { volume: 0.4 });
    } else {
      spanne(wahl, d.id, mitSpiegel);
      wahl = null;
      mitSpiegel = false;
    }
    panel.update();
  }

  function feldTipp(p: Punkt): void {
    wahl = null;
    mitSpiegel = false;
    note = null;
    ort = ort && ort.x === p.x && ort.y === p.y ? null : p;
    o.sfx('thud', { volume: 0.4 });
    o.onChange(round, [...schnuere], ort);
    panel.update();
  }

  function pruefe(): void {
    if (!ort) return;
    if (!gleich(r(), ort)) {
      note = [`Noch nicht. ${unterschied()}`, 'err'];
      o.sfx('deny', { volume: 0.5 });
      panel.update();
      return;
    }
    done = true;
    doneAt = performance.now();
    note = null;
    o.sfx('foto', { volume: 0.7 });
    spaeter(() => o.sfx('solved', { volume: 0.7 }), 450);
    spaeter(
      () => {
        if (round === o.raeume.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        schnuere = [];
        ort = null;
        done = false;
        o.onChange(round, [], null);
        panel.update();
      },
      o.reducedMotion ? 1500 : 2300,
    );
    panel.update();
  }

  const hits = (): Hit[] => {
    const out: Hit[] = [];
    const { w, h, spiegel } = r();
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const d = r().dinge.find((q) => q.x === x && q.y === y);
        out.push({
          id: `t.${x}.${y}`,
          x: px0() + x * K,
          y: py0() + y * K,
          w: K,
          h: K,
          label: d ? `${DINGE[d.id][0]}${d.nurSpiegel ? ' (auf dem Bild nur im Spiegel)' : ''}, Reihe ${y + 1}, Feld ${x + 1}` : `Freies Feld, Reihe ${y + 1} von der Wand, Feld ${x + 1} von links${ort?.x === x && ort.y === y ? ', hier steht die Kamera' : ''}`,
          pressed: d ? wahl === d.id : undefined,
          disabled: done,
          onClick: () => (d ? dingTipp(d) : feldTipp({ x, y })),
        });
      }
    if (spiegel) {
      const m0 = Math.round(px0() + (spiegel.x0 + 0.5) * K);
      out.push({
        id: 'spiegel',
        x: m0 - 3,
        y: lage.wand - 7,
        w: Math.round((spiegel.x1 - spiegel.x0) * K) + 6,
        h: 13,
        label: 'Spiegel an der Wand',
        pressed: mitSpiegel,
        disabled: done,
        onClick: () => {
          if (!wahl) note = ['Tipp zuerst auf ein Ding, dann auf den Spiegel und dann auf das zweite Ding.', 'err'];
          else {
            mitSpiegel = !mitSpiegel;
            note = null;
          }
          o.sfx('tink', { volume: 0.5 });
          panel.update();
        },
      });
    }
    return out;
  };

  function sagt(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [[round === 0 && !o.kreuz ? 'Klick! Beide Bilder sind gleich. Genau hier stand die Kamera.' : 'Klick! Genau hier stand die Kamera.', 'ok']];
    if (note) return [note];
    if (wahl) return [mitSpiegel ? `${DINGE[wahl][0]}, dann der Spiegel. Und welches Ding sieht man darin?` : `${DINGE[wahl][0]} ist ausgewählt. Tipp jetzt auf das Ding, das auf dem Bild genau davor oder dahinter steht.`];
    if (!schnuere.length && !ort) return ['Welche zwei Dinge stehen auf dem Bild links oben genau hintereinander?'];
    if (!ort) return ['Die Kamera stand irgendwo auf der Schnur. Mit einer zweiten Schnur weißt du genau, wo.'];
    return [`${zweitesBild()} siehst du, wie es von hier aus aussieht. Sind beide Bilder gleich?`];
  }

  function helpText(stage: number): string {
    if (stage === 3) return 'Ich habe dir das Feld markiert. Stell die Kamera darauf und vergleich die beiden Bilder.';
    const d = r().deckung[stage - 1];
    if (d.spiegel) return `Im Spiegel sieht man den ${DINGE[d.hinten][0]}, und ${DINGE[d.vorn][1]} steht genau davor. Also: ${DINGE[d.vorn][0]} antippen, dann den Spiegel, dann den ${DINGE[d.hinten][0]} vorn links auf dem Plan.`;
    const paar = `${DINGE[d.vorn][1][0].toUpperCase()}${DINGE[d.vorn][1].slice(1)} steht auf dem Bild genau vor ${DINGE[d.hinten][2]}.`;
    return stage === 1 ? `${paar} Tipp beide auf dem Plan an: Irgendwo auf dieser Schnur stand die Kamera.` : `${paar} Diese zweite Schnur kreuzt die erste nur an einer Stelle.`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: o.kreuz ? 'kreuz' : 'standpunkt',
    tag: '◤ STANDPUNKT',
    title: () => (o.kreuz ? 'WO STAND DIE KAMERA?' : ['ÜBUNG MIT KISTE UND EIMER', 'WO HAST DU GESTANDEN?'][round]),
    aria: 'Herausfinden, wo die Kamera stand',
    w: HOCH.w,
    h: HOCH.h,
    quer: { w: QUER.w, h: QUER.h, an: (quer) => void (lage = quer ? QUER : HOCH) },
    goal: () => (o.kreuz ? 'Finde das Feld, von dem aus die Bühne genau so aussieht wie auf dem alten Foto.' : 'Finde das Feld, von dem aus der Raum genau so aussieht wie auf der Skizze.'),
    steps: () => [
      'Such auf dem Bild links oben zwei Dinge, die genau hintereinander stehen: vorn das niedrige, dahinter das hohe.',
      `Tipp beide ${lage === QUER ? 'rechts daneben' : 'unten'} auf dem Plan an. Durch sie läuft jetzt eine Schnur, und irgendwo darauf stand die Kamera.`,
      ...(o.kreuz ? ['Der Spiegel: Tipp auf das Ding davor, dann auf den Spiegel, dann auf das Ding, das man darin sieht. Die Schnur prallt ab wie Licht.'] : []),
      `Wo sich zwei Schnüre kreuzen, stellst du die Kamera auf. ${zweitesBild()} siehst du, wie es von dort aussieht.`,
    ],
    draw,
    hits,
    readout: () => [...sagt(), ...(done ? [] : schnuere.map(schnurText))],
    actions: () => [
      { id: 'pruefen', label: 'Hier stand die Kamera', primary: true, disabled: !ort || done, onClick: pruefe },
      {
        id: 'ab',
        label: 'Schnüre abnehmen',
        disabled: !schnuere.length || done,
        onClick: () => {
          schnuere = [];
          wahl = null;
          mitSpiegel = false;
          note = null;
          o.sfx('click');
          o.onChange(round, [], ort);
          panel.update();
        },
      },
    ],
    help,
    exact: true,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => (!done && help.stage() >= 3 && !o.reducedMotion) || (done && !o.reducedMotion && performance.now() - doneAt < 500),
    finishing: () => done,
  });
  // However the board goes away (its own button, Esc, or the main menu closing everything): nothing of it runs on.
  const destroy = panel.destroy;
  panel.destroy = () => {
    timers.forEach((t) => window.clearTimeout(t));
    destroy();
  };
  return panel;
}
