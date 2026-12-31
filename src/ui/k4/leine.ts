/**
 * RÄTSEL 7 „Die Leine“: prints to be hung in the right order, each one next to the one that is
 * hanging inside it as a tiny photo. The tiny photo can be made bigger (it only turns into
 * coloured blocks), or all the others can be made just as small. Then they can be compared.
 */

import { C } from '../../art/palette';
import { alt, ganz, HAENGT, mini, punkte } from '../../art/fotos';
import { bild, DAVOR, haenge, haengt, leer, LEINEN, passt, type Bild, type Klammern } from '../../game/puzzles/k4/leine';
import { check, cross, dither, frame, line, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { ease, helpOf, zahl, type BoardOpts } from '../k2/draw';

export interface LeineOpts extends BoardOpts {
  round: number;
  klammern: Klammern;
  onChange: (round: number, k: Klammern) => void;
  onSolved: () => void;
}

const W = 206;
const FB = 192;
const FHH = 128;
const DW = 27;
const DH = 18;
const RAST = 29;
const LY = 8;
const TY = 43;
const GX = 7;
const GY = 66;
const H = GY + FHH + 2;

export const FOTONAME: Record<Bild, string> = {
  kammer: 'Kammer 04 von hinten',
  sektor: 'Der Wartungssektor',
  haltestelle: 'Die Bushaltestelle',
  regie: 'Die Regie',
  fundbuero: 'Das Fundbüro',
  halle: 'Gestern Abend beim Fernseher',
};
/** The second print of Kammer 04 is the one from today. */
const NEU = 'k2';

export function leinePanel(o: LeineOpts): PixelPanel {
  let round = o.round;
  let k: Klammern = o.klammern.slice();
  let sel: string | null = null;
  let gross = false;
  let klein = false;
  let done = false;
  let note: [string, 'ok' | 'err'] | null = null;
  let alleRichtig = false;
  let ringAt = 0;
  let zug: { id: string; x: number; y: number; x0: number; y0: number; los: boolean } | null = null;
  /** Timers of this board. They end with it, however it is closed. */
  const timers: number[] = [];
  const spaeter = (fn: () => void, ms: number): void => void timers.push(window.setTimeout(fn, ms));

  const l = () => LEINEN[round];
  const n = () => l().abzuege.length;
  const px0 = () => Math.floor((W - n() * RAST - (n() < 5 ? (n() - 1) * 9 : 0)) / 2);
  const schritt = () => RAST + (n() < 5 ? 9 : 0);
  const klammer = (i: number) => ({ x: px0() + i * schritt(), y: LY });
  const tisch = (i: number) => ({ x: px0() + i * schritt(), y: TY });
  const aufDemTisch = () => l().abzuege.filter((a) => !k.includes(a.id)).map((a) => a.id);
  const name = (id: string) => `${FOTONAME[bild(l(), id)]}${round === 1 && bild(l(), id) === 'kammer' ? (id === NEU ? ' (neu)' : ' (alt)') : ''}`;

  // ------------------------------------------------------------------ picture

  function daumen(b: Buf, id: string, x: number, y: number, rand: number): void {
    const q = bild(l(), id);
    rect(b, x - 1, y - 1, DW + 4, DH + 4, C.VOID);
    rect(b, x, y, DW + 2, DH + 2, rand);
    if (klein) {
      const m = mini(q);
      for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) rect(b, x + 1 + i * 3, y + 1 + j * 3, 3, 3, m[j * 9 + i]);
    } else {
      const m = punkte(q, DW);
      m.forEach((c, i) => px(b, x + 1 + (i % DW), y + 1 + Math.floor(i / DW), c));
    }
    // The old print has round corners.
    if (q === 'kammer' && id !== NEU) for (const [cx, cy] of [[0, 0], [DW + 1, 0], [0, DH + 1], [DW + 1, DH + 1]]) px(b, x + cx, y + cy, C.S6);
  }

  function klemmchen(b: Buf, x: number): void {
    rect(b, x + 12, LY - 6, 5, 8, C.VOID);
    rect(b, x + 13, LY - 6, 3, 7, C.OCHRE);
    rect(b, x + 13, LY - 4, 3, 1, C.S9);
  }

  function grossesBild(b: Buf): void {
    rect(b, GX - 2, GY - 2, FB + 4, FHH + 4, C.VOID);
    rect(b, GX - 1, GY - 1, FB + 2, FHH + 2, C.WHITE);
    if (!sel) {
      dither(b, GX, GY, FB, FHH, C.BR0, C.VOID, 0.5);
      textC(b, 'TIPP OBEN AUF EIN FOTO,', W / 2, GY + 54, C.SALMON);
      textC(b, 'DANN SIEHST DU ES HIER GROSS', W / 2, GY + 63, C.SALMON);
      return;
    }
    const q = bild(l(), sel);
    if (gross) {
      const m = mini(DAVOR[q]);
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 9; i++) {
          const x = Math.round((i * FB) / 9);
          const y = Math.round((j * FHH) / 6);
          rect(b, GX + x, GY + y, Math.round(((i + 1) * FB) / 9) - x, Math.round(((j + 1) * FHH) / 6) - y, m[j * 9 + i]);
        }
      return;
    }
    const m = ganz(q);
    for (let y = 0; y < FHH; y++) for (let x = 0; x < FB; x++) px(b, GX + x, GY + y, m[y * FB + x]);
    if (round === 1 && q === 'kammer' && sel !== NEU) alt().forEach((c, i) => c >= 0 && px(b, GX + (i % FB), GY + Math.floor(i / FB), c));
    // Four corners around the tiny photo, so that nobody has to hunt for it.
    const p = HAENGT[q];
    const [x0, y0, x1, y1] = [GX + p.x - 5, GY + p.y - 6, GX + p.x + 13, GY + p.y + 10];
    for (const [cx, cy, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]] as const)
      for (let i = 0; i < 5; i++) {
        px(b, cx + i * sx, cy, C.AMBER);
        px(b, cx, cy + i * sy, C.AMBER);
      }
  }

  function ringBild(b: Buf): void {
    const t = o.reducedMotion ? 1 : ease(Math.min(1, (performance.now() - ringAt) / 1700));
    const [cx, cy, rx, ry] = [W / 2, 98, 74, 62];
    dither(b, 0, 0, W, H, C.BR0, C.VOID, 0.5);
    const ort = (u: number): [number, number] => {
      const a = -Math.PI / 2 + u * Math.PI * 2;
      const [gx, gy] = [px0() + u * (n() - 1) * schritt() + RAST / 2, LY + 10];
      return [gx + (cx + Math.cos(a) * rx - gx) * t, gy + (cy + Math.sin(a) * ry - gy) * t];
    };
    for (let i = 0; i < 90; i++) {
      const [ax, ay] = ort(i / 90);
      const [bx, by] = ort((i + 1) / 90);
      line(b, ax, ay - 10, bx, by - 10, C.S9);
    }
    k.forEach((id, i) => {
      if (!id) return;
      const [x, y] = ort(i / (n() - 1));
      daumen(b, id, Math.round(x - RAST / 2), Math.round(y - 10), C.WHITE);
      rect(b, Math.round(x) - 1, Math.round(y) - 14, 3, 6, C.OCHRE);
    });
    if (t >= 1) textC(b, 'KEIN ANFANG UND KEIN ENDE', W / 2, 186, C.AMBER);
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    if (ringAt) {
      ringBild(b);
      return;
    }
    // Red light, a cord from wall to wall.
    dither(b, 0, 0, W, GY - 4, C.BR0, C.RED_D, 0.09);
    dither(b, 0, GY - 4, W, H - GY + 4, C.VOID, C.BR0, 0.4);
    line(b, 0, LY - 4, W / 2, LY - 2, C.S9);
    line(b, W / 2, LY - 2, W, LY - 4, C.S9);
    const zeige = round === 0 || help.stage() >= 3 || done;
    for (let i = 0; i < n(); i++) {
      const p = klammer(i);
      const id = k[i];
      if (id && zug?.los && zug.id === id) rect(b, p.x, p.y, DW + 2, DH + 2, C.BR1);
      else if (id) daumen(b, id, p.x, p.y, sel === id ? C.AMBER : C.WHITE);
      else {
        dither(b, p.x, p.y, DW + 2, DH + 2, C.BR0, C.BR1, 0.5);
        frame(b, p.x, p.y, DW + 2, DH + 2, sel ? C.OCHRE : C.BR2);
        textC(b, String(i + 1), p.x + 14, p.y + 7, sel ? C.AMBER : C.BR3);
      }
      klemmchen(b, p.x);
      if (focus === `p.${i}` || (id && sel === id)) frame(b, p.x - 1, p.y - 1, DW + 4, DH + 4, sel === id && id ? C.AMBER : C.WHITE);
      const w = passt(l(), k, i);
      if (zeige && w !== null) {
        const x = p.x - Math.floor((schritt() - RAST) / 2);
        rect(b, x - 5, LY + 21, 10, 8, C.VOID);
        (w ? check : cross)(b, x - 3, LY + 22, w ? C.MINT : C.SALMON);
      }
    }
    rect(b, px0() - 2, TY - 9, aufDemTisch().length ? 55 : 47, 8, C.BR0);
    text(b, aufDemTisch().length ? 'AUF DEM TISCH' : 'ALLE HÄNGEN', px0(), TY - 8, C.SALMON);
    l().abzuege.forEach((a, i) => {
      const p = tisch(i);
      rect(b, p.x, p.y + 1, DW + 2, DH + 2, C.VOID);
      if (k.includes(a.id) || (zug?.los && zug.id === a.id)) {
        rect(b, p.x, p.y + 1, DW + 2, DH + 1, C.BR0);
        return;
      }
      daumen(b, a.id, p.x, p.y, sel === a.id ? C.AMBER : C.S10);
      if (focus === `t.${a.id}` || sel === a.id) frame(b, p.x - 1, p.y - 1, DW + 4, DH + 4, sel === a.id ? C.AMBER : C.WHITE);
    });
    grossesBild(b);
    if (zug?.los) daumen(b, zug.id, Math.round(zug.x - 14), Math.round(zug.y - 10), C.AMBER);
  }

  // ------------------------------------------------------------------ moves

  function melde(): void {
    alleRichtig = false;
    note = null;
    o.onChange(round, k.slice());
    if (round === 0 && haengt(l(), k)) finish();
    panel.update();
  }

  function schau(id: string): void {
    note = null;
    sel = id;
    o.sfx('paper', { volume: 0.35 });
    panel.update();
  }

  function haengeAuf(id: string, i: number): void {
    if (done) return;
    k = haenge(k, id, i);
    sel = id;
    o.sfx('klack', { volume: 0.5 });
    melde();
  }

  function abnehmen(id: string): void {
    k = k.map((x) => (x === id ? null : x));
    o.sfx('thud', { volume: 0.35 });
    melde();
  }

  function finish(): void {
    done = true;
    spaeter(() => o.sfx('solved', { volume: 0.7 }), 300);
    spaeter(
      () => {
        round = 1;
        help.fresh();
        k = leer(l());
        sel = null;
        gross = false;
        klein = false;
        done = false;
        note = null;
        o.onChange(round, k.slice());
        panel.update();
      },
      o.reducedMotion ? 2000 : 2800,
    );
  }

  function pruefe(): void {
    const paare = k.map((_, i) => passt(l(), k, i)).filter((x) => x !== null);
    const gut = paare.filter(Boolean).length;
    if (haengt(l(), k)) {
      alleRichtig = true;
      note = ['Alle sechs Nachbarn passen. Und das erste und das letzte Foto zeigen dasselbe!', 'ok'];
      o.sfx('tink', { volume: 0.6 });
    } else {
      // None at all gets a sentence of its own: „kein“ does not fit into the one for two to five.
      note = [gut === 0 ? 'Von den sechs Nachbarn passt noch kein einziger.' : `${gut === 1 ? 'Ein Nachbar passt' : `${zahl(gut)[0].toUpperCase()}${zahl(gut).slice(1)} von sechs Nachbarn passen`}. Der Rest stimmt noch nicht.`, 'err'];
      o.sfx('deny', { volume: 0.45 });
    }
    panel.update();
  }

  function knoten(): void {
    done = true;
    ringAt = performance.now();
    o.sfx('lift', { volume: 0.4 });
    spaeter(() => o.sfx('solved', { volume: 0.7 }), o.reducedMotion ? 300 : 1700);
    spaeter(o.onSolved, o.reducedMotion ? 2000 : 3400);
    panel.update();
  }

  const stelle = (x: number, y: number): { klammer?: number; tisch?: string } => {
    for (let i = 0; i < n(); i++) {
      const p = klammer(i);
      if (x >= p.x - 1 && x < p.x + RAST + 1 && y < LY + DH + 6) return { klammer: i };
      const q = tisch(i);
      if (x >= q.x - 1 && x < q.x + RAST + 1 && y >= TY - 8 && y < TY + DH + 4) return { tisch: l().abzuege[i].id };
    }
    return {};
  };

  // ------------------------------------------------------------------ words

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (ringAt) return [['Die beiden Enden der Leine gehören zusammen. Die Leine ist jetzt ein Ring.', 'ok']];
    if (done) return [['Genau! Jedes Foto zeigt sein Nachbarfoto links davon.', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (note) out.push(note);
    if (!sel) return [...out, 'Tipp ein Foto an, um es groß zu sehen. Auf jedem hängt irgendwo ein winziges anderes Foto.'];
    if (gross) out.push(`${name(sel)}: Das winzige Foto darauf ist jetzt größer. Schärfer wird es nicht, es besteht nur aus Farbklötzen.`);
    else out.push(`${name(sel)}. Zwischen den vier gelben Ecken hängt das winzige Foto.`);
    if (klein) out.push('Alle Fotos oben sind jetzt so klein wie das winzige. Welches sieht genauso aus?');
    else if (!k.includes(sel)) out.push('Tipp auf eine freie Klammer, um es aufzuhängen.');
    return out;
  }

  const helpText = (stage: number): string =>
    [
      [
        'Schau dir die Bushaltestelle an: Das winzige Foto darauf ist fast ganz dunkel. Welches der drei Fotos ist fast ganz dunkel?',
        'Auf dem Foto von der Regie hängt ein gelb-rotes Bild: der Bus und das Wartehäuschen. Also hängt die Haltestelle links neben der Regie.',
        'Von links nach rechts: der Wartungssektor, die Bushaltestelle, die Regie.',
      ],
      [
        'Größer machen hilft nur halb: Es bleiben Klötze. Aber du kannst auch alle anderen Fotos so klein machen. Dann sehen gleiche Bilder gleich aus.',
        'Fang mit dem Fundbüro an: links gelb, rechts grün, oben ein rotes Schild. Auf einem anderen Foto hängt genau so ein winziges Bild. Das gehört rechts daneben.',
        'Unter der Leine siehst du jetzt Haken und Kreuze: Ein Haken heißt, das Foto passt zu seinem linken Nachbarn. Ganz links hängt Kammer 04, ganz rechts auch.',
      ],
    ][round][stage - 1];

  const hits = (): Hit[] => {
    if (ringAt) return [];
    const out: Hit[] = [];
    for (let i = 0; i < n(); i++) {
      const id = k[i];
      out.push({
        id: `p.${i}`,
        x: klammer(i).x - 1,
        y: 0,
        w: schritt(),
        h: LY + DH + 5,
        label: `Klammer ${i + 1}: ${id ? name(id) : 'frei'}`,
        pressed: !!id && sel === id,
        disabled: done,
        onClick: (at) => {
          if (id) {
            if (!at) schau(id);
          } else if (sel) haengeAuf(sel, i);
          else {
            note = ['Tipp zuerst auf ein Foto auf dem Tisch.', 'err'];
            panel.update();
          }
        },
      });
    }
    l().abzuege.forEach((a, i) => {
      if (k.includes(a.id)) return;
      out.push({ id: `t.${a.id}`, x: tisch(i).x - 1, y: TY - 2, w: schritt(), h: DH + 6, label: `Auf dem Tisch: ${name(a.id)}`, pressed: sel === a.id, disabled: done, onClick: (at) => (at ? undefined : schau(a.id)) });
    });
    return out;
  };

  const tausche = (d: number): void => {
    const i = sel ? k.indexOf(sel) : -1;
    if (i < 0 || i + d < 0 || i + d >= n()) return;
    haengeAuf(sel!, i + d);
  };

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'leine',
    tag: '◤ DIE LEINE',
    title: () => ['ÜBUNG MIT DREI FOTOS', 'SIEBEN FOTOS'][round],
    aria: 'Fotos in der richtigen Reihenfolge aufhängen',
    w: W,
    h: H,
    goal: () => ['Häng die drei Fotos so auf, dass jedes sein Nachbarfoto links davon zeigt.', 'Häng alle sieben Fotos so auf, dass jedes sein Nachbarfoto links davon zeigt.'][round],
    steps: () => [
      'Auf jedem Foto hängt irgendwo ein winziges anderes Foto. Tipp eins an, dann siehst du es groß.',
      'Das Foto, das winzig darauf zu sehen ist, gehört links daneben auf die Leine.',
      'Zum Vergleichen kannst du das winzige Foto größer oder alle anderen kleiner machen.',
      round ? 'Wenn alle hängen, fragst du: „Stimmt die Reihe?“' : 'Ein Haken unter der Leine heißt: Die beiden Nachbarn passen.',
    ],
    draw,
    hits,
    readout,
    actions: () => {
      const i = sel ? k.indexOf(sel) : -1;
      const alle = k.every((x) => x !== null);
      return [
        {
          id: 'gross',
          label: gross ? 'Wieder das ganze Foto' : 'Das winzige Foto größer',
          group: 'board' as const,
          disabled: !sel || done,
          onClick: () => {
            gross = !gross;
            o.sfx('ratchet', { volume: 0.5, rate: gross ? 1.2 : 0.9 });
            panel.update();
          },
        },
        {
          id: 'klein',
          label: klein ? 'Alle wieder normal' : 'Alle anderen kleiner',
          group: 'board' as const,
          disabled: done,
          onClick: () => {
            klein = !klein;
            o.sfx('ratchet', { volume: 0.5, rate: klein ? 0.8 : 1 });
            panel.update();
          },
        },
        ...(round === 1 ? [alleRichtig ? { id: 'knoten', label: 'Zum Ring knoten', primary: true, disabled: done, onClick: knoten } : { id: 'pruefen', label: 'Stimmt die Reihe?', primary: true, disabled: !alle || done, onClick: pruefe }] : []),
        { id: 'links', label: '◀ Tauschen', aria: 'Mit dem linken Nachbarn tauschen', disabled: i < 1 || done, onClick: () => tausche(-1) },
        { id: 'rechts', label: 'Tauschen ▶', aria: 'Mit dem rechten Nachbarn tauschen', disabled: i < 0 || i >= n() - 1 || done, onClick: () => tausche(1) },
        { id: 'ab', label: 'Abnehmen', disabled: i < 0 || done, onClick: () => abnehmen(sel!) },
      ];
    },
    help,
    keys: 'saetze',
    exact: true,
    drag: {
      start: (x, y) => {
        if (done) return false;
        const s = stelle(x, y);
        const id = s.klammer !== undefined ? k[s.klammer] : s.tisch && !k.includes(s.tisch) ? s.tisch : null;
        if (!id) return false;
        if (sel !== id) schau(id);
        zug = { id, x, y, x0: x, y0: y, los: false };
        return true;
      },
      move: (x, y) => {
        if (!zug) return;
        zug.x = x;
        zug.y = y;
        if (Math.hypot(x - zug.x0, y - zug.y0) > 5) zug.los = true;
        if (zug.los) panel.redraw();
      },
      end: () => {
        const z = zug;
        zug = null;
        if (!z?.los || done) return;
        const s = stelle(z.x, z.y);
        if (s.klammer !== undefined && k[s.klammer] !== z.id) haengeAuf(z.id, s.klammer);
        else if (s.klammer === undefined && z.y >= TY - 8 && k.includes(z.id)) abnehmen(z.id);
        else panel.redraw();
      },
    },
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !!ringAt && !o.reducedMotion && performance.now() - ringAt < 1900,
    finishing: () => done,
  });
  // However the board goes away (its own button, Esc, or the main menu closing everything): nothing of it runs on.
  const destroy = panel.destroy;
  panel.destroy = () => {
    timers.forEach((t) => window.clearTimeout(t));
    destroy();
  };
  // Closed or reloaded in the beat after the last print of the practice was hung: it hangs right already, so on to the seven.
  if (round === 0 && haengt(l(), k)) {
    finish();
    panel.update();
  }
  return panel;
}
