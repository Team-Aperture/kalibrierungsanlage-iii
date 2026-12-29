/**
 * Kammer 04 from both sides at the same time. On the left (or above) is the page as everybody
 * knows it, on the right (or below) is what somebody at the chalk cross sees: the people behind
 * it. Whatever happens in one picture happens in the other. At the click both of them stop, and
 * what is left are the two sides of one photo.
 */

import { FEET, nurKopf, still, type Pose } from '../../art/actors/pruefer';
import { cv } from '../../art/fotos/hilfe';
import * as K from '../../art/fotos/kammer';
import { C } from '../../art/palette';
import { drawActor } from '../cast';
import type { Draw, Now, Size } from '../film';
import { layer, Pix, veilRect } from '../raster';
import { clamp01, fill, lerp, type G } from '../scenery';

const FW = 192;
const FH = 128;

/** What is left of a colour when somebody has switched off the light. */
const AUS: Record<number, number> = {
  [C.WHITE]: C.S7, [C.S10]: C.S6, [C.S9]: C.S5, [C.S8]: C.S4, [C.S7]: C.S4, [C.S6]: C.S3, [C.S5]: C.S3, [C.S4]: C.S2, [C.S3]: C.S2, [C.S2]: C.S1, [C.S1]: C.S1, [C.VOID]: C.VOID,
  [C.PEACH]: C.BR3, [C.AMBER]: C.BR3, [C.OCHRE]: C.BR2, [C.BR4]: C.BR1, [C.BR3]: C.BR1, [C.BR2]: C.BR0, [C.BR1]: C.BR0, [C.BR0]: C.VOID,
  [C.RED]: C.RED_D, [C.RED_D]: C.BR0, [C.SALMON]: C.RED_D, [C.MINT]: C.G1, [C.CYAN]: C.G2, [C.G2]: C.G0, [C.G1]: C.G0, [C.G0]: C.S1,
};
const dunkel = (p: Pix): Pix => {
  for (let i = 0; i < p.d.length; i++) p.d[i] = AUS[p.d[i]] ?? p.d[i];
  return p;
};
const bild = (paint: (p: Pix) => void, aus = false): HTMLCanvasElement => layer(FW, FH, (p) => { paint(p); if (aus) dunkel(p); });

// ---------------------------------------------------------------- the beam, bend by bend

const [M1, M2, M3] = K.SPIEGEL;
/** Where the light goes while only the first `n` mirrors have been turned. */
const WEGE: (readonly (readonly [number, number])[])[] = [
  [[K.LOCH.x, K.LOCH.y], [183, K.LOCH.y]],
  [[K.LOCH.x, K.LOCH.y], [M1.x, M1.y], [M1.x, 46]],
  [[K.LOCH.x, K.LOCH.y], [M1.x, M1.y], [M2.x, M2.y], [183, M2.y]],
  [[K.LOCH.x, K.LOCH.y], [M1.x, M1.y], [M2.x, M2.y], [M3.x, M3.y], [M3.x, 96]],
  K.WEG,
];
/** The page: dark, five times with its beam, and with the core at rest and reacting. */
function seiten(): Pix[] {
  const seite = (n: number, aus = false, kern: 0 | 1 | 2 = 0): Pix => {
    const p = new Pix(FW, FH);
    K.seite(p, {});
    if (!aus) K.malStrahl(p, WEGE[n]);
    K.SPIEGEL.forEach((m, i) => {
      if (i < n) return K.spiegel(p, m, m.up);
      // Not turned yet: it lies along the light and lets it pass.
      const quer = i % 2 === 0;
      p.rect(m.x - (quer ? 3 : 0), m.y - (quer ? 0 : 3), quer ? 7 : 1, quer ? 1 : 7, C.S9);
    });
    if (kern) K.kern(p, kern);
    K.loch(p, K.LOCH.x, K.LOCH.y, !aus);
    return aus ? dunkel(p) : p;
  };
  return [seite(0, true), seite(0), seite(1), seite(2), seite(3), seite(4), seite(4, false, 1), seite(4, false, 2)];
}

/** Z0TTL-77 is below the picture and holds up what comes next. */
const TAFELN = ['PSST!', 'LICHT!', 'KURBELN!', 'SATZ!', 'KERN!', 'REAGIEREN!', 'NICHT WACKELN!'];
const tafel = (t: string): HTMLCanvasElement =>
  layer(t.length * 4 + 9, 48, (p) => {
    const w = p.w;
    p.rect(w / 2 - 2, 12, 4, 36, C.VOID).rect(w / 2 - 1, 12, 2, 36, C.BR4).rect(w / 2 - 1, 12, 1, 36, C.OCHRE);
    p.rect(0, 0, w, 13, C.VOID).rect(1, 1, w - 2, 11, C.WHITE).rect(1, 11, w - 2, 1, C.S9).text(t, 5, 4, C.RED_D);
    // Fresh paint, as always.
    p.rect(9, 9, 1, 2, C.RED_D).rect(w - 11, 9, 1, 3, C.RED_D);
  });

const inspektor = (pose: Partial<Pose>, aus: boolean): HTMLCanvasElement => {
  const f = still(pose);
  if (aus) for (let i = 0; i < f.p.length; i++) f.p[i] = AUS[f.p[i]] ?? f.p[i];
  return cv(f.p, f.w, f.h);
};

/** A print: white border, wider at the bottom. */
const RAND = 5;
const UNTEN = 13;
const PW = FW + RAND * 2;
const PH = FH + RAND + UNTEN;

export function premiere(s: Size): Draw {
  const { W, H, portrait } = s;
  // Two windows of the same size; on a narrow screen they lose a little on both sides.
  const lw = portrait ? Math.min(FW, W - 8) : Math.min(FW, Math.floor((W - 18) / 2));
  const lh = portrait ? Math.min(FH, Math.floor((s.safe - 10) / 2)) : Math.min(FH, s.safe - 16);
  const ox = Math.floor((FW - lw) / 2);
  const oy = Math.floor((FH - lh) / 2);
  const frei = s.safe - (portrait ? lh * 2 : lh);
  const top = portrait ? Math.max(3, Math.floor(frei / 3)) : Math.max(12, Math.floor(frei / 2));
  const A = portrait ? { x: Math.floor((W - lw) / 2), y: top } : { x: Math.floor(W / 2) - lw - 3, y: top };
  const B = portrait ? { x: A.x, y: s.safe - top - lh } : { x: Math.floor(W / 2) + 3, y: top };

  const px = seiten();
  // On the front his head is the logo of the page. It has always been a little rounder than one expects.
  const logo = [true, false].map((aus) => {
    const k = nurKopf('LOGO');
    if (aus) for (let i = 0; i < k.p.length; i++) k.p[i] = AUS[k.p[i]] ?? k.p[i];
    return cv(k.p, k.w, k.h);
  });
  const vorn = px.map((p, i) => {
    const c = p.canvas();
    c.getContext('2d')!.drawImage(logo[i ? 1 : 0], 21 - 20, 17 - 20);
    return c;
  });
  const wand = px.map((p, i) =>
    bild((q) => {
      q.rect(0, 0, FW, FH, C.S1);
      K.rueckseite(q, p);
      K.bretter(q);
      K.lochHinten(q, i > 0);
    }, i === 0),
  );
  const davor = [true, false].map((aus) =>
    bild((q) => {
      K.latten(q);
      K.dielen(q);
      K.turm(q);
      K.leiter(q);
      K.leise(q);
      K.wandspiegel(q);
      K.eimer(q);
      K.kabel(q);
    }, aus),
  );
  const pult = [true, false].map((aus) => bild((q) => { K.notenstaender(q); K.mikrofon(q); }, aus));
  const lampe = [true, false].map((aus) => bild((q) => K.taschenlampe(q, !aus), aus));
  // Every handle in seven positions, from lying to turned.
  const griff = [true, false].map((aus) => Array.from({ length: 7 }, (_, f) => layer(18, 18, (q) => { K.kurbel(q, { x: FW - 1 - 8, y: 8 }, 0.38 - (1 - f / 6) * 2.2); if (aus) dunkel(q); })));
  const { mirror: _m, ...ruhig } = K.OBEN.pose;
  const ihn = { aus: inspektor({ ...ruhig, far: 0.3 }, true), an: inspektor({ ...ruhig, far: 0.3 }, false), hoch: inspektor(K.OBEN.pose, false) };
  const tafeln = TAFELN.map(tafel);
  const text = layer(FW, FH, (p) => K.satz(p, 99));
  const warten = bild((p) => K.bereit(p), false);
  const aermel = layer(FW, FH, (p) => K.aermel(p));
  const schild = (t: string) => layer(t.length * 4 + 7, 9, (p) => p.rect(0, 0, p.w, 9, C.VOID).rect(0, 0, p.w, 1, C.S5).text(t, 4, 2, C.S10));
  const namen = [schild('VORN'), schild('HINTEN')];
  const blatt = (img: HTMLCanvasElement): HTMLCanvasElement => {
    const c = layer(PW, PH, (p) => p.rect(0, 0, PW, PH, C.WHITE).rect(0, PH - 1, PW, 1, C.S9).rect(PW - 1, 0, 1, PH, C.S9).rect(RAND - 1, RAND - 1, FW + 2, 1, C.S9).rect(RAND - 1, RAND - 1, 1, FH + 2, C.S9));
    c.getContext('2d')!.drawImage(img, RAND, RAND);
    return c;
  };

  const flaeche = () => {
    const c = document.createElement('canvas');
    c.width = FW;
    c.height = FH;
    return c;
  };
  const va = flaeche();
  const vb = flaeche();
  const ga = va.getContext('2d')!;
  const gb = vb.getContext('2d')!;
  let fotos: [HTMLCanvasElement, HTMLCanvasElement] | null = null;

  /** 0 dark, 1 the beam, 2–5 its bends, 6 the core at rest, 7 reacting. */
  const stufe = (n: Now): number => {
    if (n.beat === 0) return 0;
    if (n.beat === 1) return n.still || n.bt > 1.1 ? 1 : 0;
    if (n.beat === 2) return n.still ? 5 : 1 + Math.min(4, Math.max(0, Math.floor((n.bt - 0.9) / 1.25)));
    if (n.beat === 3) return 5;
    if (n.beat === 4) return n.still || n.bt > 1 ? 6 : 5;
    return n.beat === 5 && !n.still && n.bt < 0.8 ? 6 : 7;
  };

  function maleVorn(n: Now, k: number): void {
    ga.drawImage(vorn[k], 0, 0);
    if (n.beat < 3) {
      if (k) ga.drawImage(warten, 0, 0);
    } else {
      // The page writes along while V-TGM speaks, one line after the other.
      const w = n.beat > 3 || n.still ? FW * 2 : Math.floor(((n.bt - 1) * 46) / 5) * 5;
      if (w > 0) ga.drawImage(text, 0, 100, Math.min(w, FW), 13, 0, 100, Math.min(w, FW), 13);
      if (w > 158) ga.drawImage(text, 0, 113, Math.min(w - 158, FW), 12, 0, 113, Math.min(w - 158, FW), 12);
    }
    // Two visitors, of whom one sees only the tops. The hats are on their laps.
    const auf = n.beat === 5 && !n.still && n.bt > 0.8 ? Math.max(0, Math.sin(Math.min(1, (n.bt - 0.8) / 0.5) * Math.PI)) : 0;
    const wippe = (q: number) => (n.still || n.beat > 5 ? 0 : Math.round(Math.sin(n.t * 1.7 + q) * 0.8));
    const st = k ? 0 : -2;
    drawActor(ga, 'h1', 'idle_nw', 0, 141, 155 + wippe(0) - auf * 3, st, true);
    drawActor(ga, 'hatzz', 'idle_nw', 0, 172, 154 + wippe(2) - auf * 11, st, true);
  }

  function maleHinten(n: Now, k: number): void {
    const an = k > 0 ? 1 : 0;
    const st = an ? 0 : -2;
    gb.drawImage(wand[k], 0, 0);
    gb.drawImage(davor[an], 0, 0);
    K.SPIEGEL.forEach((m, i) => {
      // Four handles, one after the other, and nobody near them: the wires go to the box at the side.
      const f = n.beat < 2 ? 0 : n.beat > 2 || n.still ? 6 : Math.round(clamp01((n.bt - 1.6 - i * 1.25) / 0.5) * 6);
      gb.drawImage(griff[an][f], FW - 1 - m.x - 8, m.y - 8);
    });
    const oben = n.beat >= 6 ? ihn.hoch : an ? ihn.an : ihn.aus;
    gb.drawImage(oben, K.OBEN.x - FEET.x, K.OBEN.y - FEET.y);
    // R-3MI has never been so still. In the dark one can see it.
    const zittert = n.beat === 0 && !n.still && Math.sin(n.t * 9) > 0.55 ? 1 : 0;
    drawActor(gb, 'r3mi', 'lampe_sw', 0.6, 134, 93, st);
    gb.drawImage(lampe[an], 0, zittert);
    gb.drawImage(pult[an], 0, 0);
    const redet = n.beat === 3 && !n.still && n.bt > 0.9 && n.bt < 7.4;
    drawActor(gb, 'vtgm', redet ? 'talk_se' : 'idle_se', redet ? n.t : 0, 29, 124, st);
    // The next card comes up from below and goes down again.
    if (n.beat < TAFELN.length) {
      const weg = n.beat === 6 ? 1.7 : 3.2;
      const h = n.still ? (n.beat === 6 ? 0 : 1) : clamp01(n.bt / 0.25) * clamp01((weg - n.bt) / 0.25);
      const t = tafeln[n.beat];
      if (h > 0) gb.drawImage(t, 99 - Math.floor(t.width / 2), FH - Math.round(h * 26));
    }
    if (n.beat >= 6) {
      const a = n.still ? 1 : clamp01((n.bt - (n.beat > 6 ? -9 : 1.1)) / 0.45);
      gb.drawImage(aermel, Math.round((1 - a) * 26), Math.round((1 - a) * 20));
    }
  }

  const rahmen = (g: G, p: { x: number; y: number }): void => {
    fill(g, C.S4, p.x - 2, p.y - 2, lw + 4, lh + 4);
    fill(g, C.VOID, p.x - 1, p.y - 1, lw + 2, lh + 2);
  };

  return (g, n) => {
    fill(g, C.VOID, 0, 0, W, H);
    if (n.beat < 7) {
      const k = stufe(n);
      maleVorn(n, k);
      maleHinten(n, k);
      for (const [p, c, name] of [[A, va, namen[0]], [B, vb, namen[1]]] as const) {
        rahmen(g, p);
        g.drawImage(c, ox, oy, lw, lh, p.x, p.y, lw, lh);
        g.drawImage(name, p.x + 4, p.y - 6);
      }
      // One click, both cameras.
      if (n.beat === 6 && n.blitz) {
        const a = clamp01(1 - (n.bt - 2) / 0.7);
        if (n.bt > 2 && a > 0) for (const p of [A, B]) veilRect(g, p.x, p.y, lw, lh, C.WHITE, a * 0.94);
      }
      return;
    }
    if (!fotos) {
      const ende: Now = { ...n, beat: 6, bt: 9, still: true };
      maleVorn(ende, 7);
      maleHinten(ende, 7);
      fotos = [blatt(va), blatt(vb)];
    }
    const mx = Math.floor(W / 2);
    const my = Math.floor(s.safe / 2);
    // The two halves move towards each other and turn out to be one sheet of paper.
    const zu = n.still ? 0 : clamp01((n.bt - 0.7) / 1.3);
    const e = zu * zu * (3 - 2 * zu);
    const ort = (p: { x: number; y: number }) => ({ x: lerp(p.x + lw / 2, mx, e), y: lerp(p.y + lh / 2, my, e) });
    if (zu < 1) {
      for (const [img, p] of [[fotos[1], ort(B)], [fotos[0], ort(A)]] as const) {
        g.save();
        g.beginPath();
        // Until they meet, neither covers the other.
        if (!portrait && lw < FW) g.rect(img === fotos[0] ? 0 : mx - e * PW, 0, img === fotos[0] ? mx + e * PW : W, H);
        else g.rect(0, 0, W, H);
        g.clip();
        g.drawImage(img, Math.round(p.x - PW / 2), Math.round(p.y - (FH / 2 + RAND)));
        g.restore();
      }
      return;
    }
    // And then it turns round, again and again: front, back, front.
    const q = (n.bt - 3.2) / 2.4;
    const r = q < 0 ? 0 : (Math.floor(q) + clamp01((q % 1) / 0.16)) * Math.PI;
    const breit = Math.max(1, Math.round(Math.abs(Math.cos(r)) * PW));
    g.imageSmoothingEnabled = false;
    g.drawImage(Math.cos(r) >= 0 ? fotos[0] : fotos[1], mx - Math.floor(breit / 2), my - Math.floor(PH / 2), breit, PH);
  };
}
