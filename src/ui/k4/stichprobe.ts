/**
 * RÄTSEL 2 „Stichprobe“: signs hang on two rails, and of each one only one side can be seen.
 * A tag under every sign says which side that is, and what is on it, so that nothing depends
 * on telling colours apart. The player marks the signs and turns them all at once.
 */

import { C } from '../../art/palette';
import { befund, erlaubt, FARBEN, noetig, PRUEFUNGEN, RUECKEN, type Farbe, type Hinten, type Regel, type Schild } from '../../game/puzzles/k4/stichprobe';
import { check, dither, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { ease, helpOf, type BoardOpts } from '../k2/draw';

export interface StichprobeOpts extends BoardOpts {
  round: number;
  wahl: number[];
  onChange: (round: number, wahl: number[]) => void;
  onSolved: () => void;
}

const W = 206;
const SW = 48;
/** Cords, the plate and the tag below it. */
const SH = 52;
const H = 2 * SH + 14;

const FARBE: Record<Farbe, { name: string; adj: string; pl: string; bg: number; hi: number; lo: number; ink: number }> = {
  rot: { name: 'ROT', adj: 'rot', pl: 'rote', bg: C.RED, hi: C.SALMON, lo: C.RED_D, ink: C.WHITE },
  gelb: { name: 'GELB', adj: 'gelb', pl: 'gelbe', bg: C.AMBER, hi: C.WHITE, lo: C.OCHRE, ink: C.VOID },
  gruen: { name: 'GRÜN', adj: 'grün', pl: 'grüne', bg: C.G2, hi: C.MINT, lo: C.G1, ink: C.WHITE },
};
const RUECK: Record<Hinten, { name: string; ein: string; kein: string }> = {
  grund: { name: 'GRUND', ein: 'ein Grund', kein: 'kein Grund' },
  name: { name: 'NAME', ein: 'ein Name', kein: 'kein Name' },
  leer: { name: 'LEER', ein: 'gar nichts', kein: 'etwas' },
};

/** The rules, as the inspector says them. */
const REGEL = (r: Regel): string => {
  const was = r.hinten === 'grund' ? 'einen Grund' : r.hinten === 'name' ? 'einen Namen' : 'nichts';
  if (r.art === 'jedes') return `Jedes ${FARBE[r.farbe].name}E Schild hat hinten ${was} stehen.`;
  return `Nur ${FARBE[r.farbe].name}E Schilder dürfen hinten ${r.hinten === 'leer' ? 'leer sein' : `${was} haben`}.`;
};

/** Words into lines of at most `n` characters. */
function zeilen(s: string, n = 10): string[] {
  const out: string[] = [];
  for (const w of s.split(' ')) {
    const last = out[out.length - 1];
    if (last && last.length + 1 + w.length <= n) out[out.length - 1] = `${last} ${w}`;
    else out.push(w);
  }
  return out;
}

const PLATTE = 28;
/** One side of a sign with its cords and its tag. */
function seite(s: Schild, vorn: boolean): Buf {
  const b: Buf = { w: SW, h: SH, d: new Uint8Array(SW * SH).fill(255) };
  for (const x of [9, SW - 10]) for (let y = 0; y < 8; y++) px(b, x, y, y % 3 === 2 ? C.BR2 : C.OCHRE);
  const y0 = 7;
  const lines = zeilen(vorn ? s.vorn : s.text);
  if (vorn) {
    const f = FARBE[s.farbe];
    // Red signs have their corners cut off, yellow ones are rounded, green ones are square.
    const cut = s.farbe === 'rot' ? 4 : s.farbe === 'gelb' ? 1 : 0;
    for (let j = 0; j < PLATTE; j++)
      for (let i = 0; i < SW; i++) {
        const e = Math.min(i, SW - 1 - i) + Math.min(j, PLATTE - 1 - j);
        if (e < cut) continue;
        const rim = i === 0 || j === 0 || i === SW - 1 || j === PLATTE - 1 || e === cut;
        const inner = !rim && (i === 2 || j === 2 || i === SW - 3 || j === PLATTE - 3) && e > cut + 3;
        px(b, i, y0 + j, rim ? C.VOID : j === 1 ? f.hi : j === PLATTE - 2 ? f.lo : inner ? f.ink : f.bg);
      }
    lines.forEach((l, k) => textC(b, l, SW / 2, y0 + PLATTE / 2 - lines.length * 3.5 + k * 7 + 1, f.ink));
  } else {
    for (let j = 0; j < PLATTE; j++)
      for (let i = 0; i < SW; i++) {
        const rim = i === 0 || j === 0 || i === SW - 1 || j === PLATTE - 1;
        px(b, i, y0 + j, rim ? C.VOID : j % 9 === 8 ? C.BR0 : (i * 7 + j * 3) % 23 === 0 ? C.BR1 : j % 9 === 0 ? C.BR3 : C.BR2);
      }
    for (const [i, j] of [[3, 3], [SW - 4, 3], [3, PLATTE - 4], [SW - 4, PLATTE - 4]]) px(b, i, y0 + j, C.S9);
    if (s.hinten !== 'leer') {
      const papier = s.hinten === 'grund' ? C.WHITE : C.PEACH;
      const h = Math.max(1, lines.length) * 7 + 3;
      const y = y0 + Math.round((PLATTE - h) / 2);
      rect(b, 2, y, SW - 4, h, C.VOID);
      rect(b, 2, y, SW - 4, h - 1, papier);
      if (s.hinten === 'name') for (const x of [2, SW - 3]) rect(b, x, y, 1, 1, C.BR2);
      lines.forEach((l, k) => textC(b, l, SW / 2, y + 2 + k * 7, C.VOID));
    }
  }
  // The tag: which side one is looking at, and what there is to see on it. Nothing is abbreviated.
  rect(b, 0, y0 + PLATTE + 1, SW, 16, C.VOID);
  rect(b, 0, y0 + PLATTE + 1, SW, 15, vorn ? C.S3 : C.BR1);
  textC(b, vorn ? 'VON VORN' : 'VON HINTEN', SW / 2, y0 + PLATTE + 3, vorn ? C.S9 : C.OCHRE);
  textC(b, vorn ? FARBE[s.farbe].name : s.hinten === 'leer' ? 'LEER' : `EIN ${RUECK[s.hinten].name}`, SW / 2, y0 + PLATTE + 10, vorn ? FARBE[s.farbe].hi : C.PEACH);
  return b;
}

const DREHEN = ['..###...', '.#...#.#', '#.....##', '#....###', '#.......', '.#....#.', '..####..'];

export function stichprobePanel(o: StichprobeOpts): PixelPanel {
  let round = o.round;
  let wahl = new Set(o.wahl);
  let note: string | null = null;
  /** Everything has been turned; the backs can be read until the player goes on. */
  let done = false;
  let doneAt = 0;
  /** Timers of this board. They end with it, however it is closed. */
  const timers: number[] = [];
  const spaeter = (fn: () => void, ms: number): void => void timers.push(window.setTimeout(fn, ms));

  const p = () => PRUEFUNGEN[round];
  const letzte = () => round === PRUEFUNGEN.length - 1;
  const cols = () => (p().schilder.length <= 4 ? 4 : p().schilder.length <= 6 ? 3 : 4);
  const rows = () => Math.ceil(p().schilder.length / cols());
  const pos = (i: number) => {
    const n = cols();
    const gap = n === 4 ? 3 : 14;
    const x0 = Math.floor((W - (n * SW + (n - 1) * gap)) / 2);
    const y0 = rows() === 1 ? Math.floor((H - SH) / 2) - 2 : 3;
    return { x: x0 + (i % n) * (SW + gap), y: y0 + Math.floor(i / n) * (SH + 5) };
  };

  function schild(b: Buf, i: number, focus: string | null): void {
    const s = p().schilder[i];
    const { x, y } = pos(i);
    const zuerst = s.sicht === 'vorn';
    const k = !done ? 0 : o.reducedMotion ? 1 : ease((performance.now() - doneAt - i * 70) / 420);
    const bild = seite(s, k < 0.5 ? zuerst : !zuerst);
    const quetsch = Math.max(0.04, Math.abs(1 - 2 * k));
    const w = Math.max(2, Math.round(SW * quetsch));
    for (let j = 0; j < SH; j++)
      for (let q = 0; q < w; q++) {
        const c = bild.d[j * SW + Math.min(SW - 1, Math.floor((q + 0.5) / quetsch))];
        if (c !== 255) px(b, x + Math.round((SW - w) / 2) + q, y + j, c);
      }
    if (done) {
      if (k >= 1 && noetig(p()).includes(i)) check(b, x + SW - 9, y - 1, C.MINT);
      return;
    }
    text(b, String(i + 1), x + 1, y, C.S8);
    const an = wahl.has(i);
    if (an) {
      DREHEN.forEach((row, j) => [...row].forEach((ch, q) => ch === '#' && px(b, x + 20 + q, y - 1 + j, C.AMBER)));
      frame(b, x - 1, y + 6, SW + 2, SH - 6, C.AMBER);
      frame(b, x, y + 7, SW, SH - 8, C.WHITE);
    } else if (focus === `s.${i}`) frame(b, x - 1, y + 6, SW + 2, SH - 6, C.WHITE);
  }

  function draw(b: Buf, _t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.4);
    // Broad daylight through a high window, and the rails.
    for (let j = 0; j < H; j++) for (let i = 0; i < 26; i++) if ((i + j) % 3 === 0) px(b, 60 + i + j, j, C.S3);
    for (let r = 0; r < rows(); r++) {
      const y = pos(r * cols()).y;
      rect(b, 0, y - 3, W, 1, C.S7);
      rect(b, 0, y - 2, W, 1, C.S5);
      rect(b, 0, y - 1, W, 1, C.VOID);
    }
    p().schilder.forEach((_, i) => schild(b, i, focus));
  }

  /** Why the other side of this sign does not matter. */
  function egal(s: Schild): string {
    const teile = p().regeln.map((r) => {
      if (s.sicht === 'vorn') return r.art === 'jedes' ? `über ${FARBE[s.farbe].pl} Schilder sagt die ${p().regeln.length > 1 ? 'erste ' : ''}Regel nichts` : `${FARBE[s.farbe].pl} dürfen hinten ${r.hinten === 'leer' ? 'leer sein' : `einen ${r.hinten === 'name' ? 'Namen' : 'Grund'} haben`}, müssen aber nicht`;
      return r.art === 'jedes' ? `hinten steht ja schon ${RUECK[r.hinten].ein}` : `hinten ${r.hinten === 'leer' ? 'ist es nicht leer' : `steht ${RUECK[r.hinten].kein}`}, also ist die Farbe egal`;
    });
    const satz = teile.join(', und ');
    return satz[0].toUpperCase() + satz.slice(1);
  }
  /** What could be wrong with the other side. */
  function schlimm(s: Schild): string {
    if (s.sicht === 'vorn') {
      const h = RUECKEN.find((q) => p().regeln.some((r) => !erlaubt(r, s.farbe, q)))!;
      const r = p().regeln.find((q) => !erlaubt(q, s.farbe, h))!;
      return r.art === 'jedes' ? `Es ist ${FARBE[s.farbe].adj}. Stünde hinten ${RUECK[r.hinten].kein}, wäre die Regel gebrochen.` : `Es ist ${FARBE[s.farbe].adj}. ${r.hinten === 'leer' ? 'Wäre es hinten leer' : `Stünde hinten ${RUECK[r.hinten].ein}`}, wäre die Regel gebrochen.`;
    }
    const f = FARBEN.find((q) => p().regeln.some((r) => !erlaubt(r, q, s.hinten)))!;
    return `${s.hinten === 'leer' ? 'Hinten ist es leer' : `Hinten steht ${RUECK[s.hinten].ein}`}. Wäre es vorn ${FARBE[f].adj}, wäre die Regel gebrochen.`;
  }

  function pruefe(): void {
    const list = [...wahl].sort((a, b) => a - b);
    const { fehlt, zuviel } = befund(p(), list);
    if (!fehlt && !zuviel) {
      note = null;
      done = true;
      doneAt = performance.now();
      o.sfx('whir', { volume: 0.4 });
      spaeter(() => o.sfx('solved', { volume: 0.7 }), 500);
      spaeter(() => panel.update(), 900);
      // Whoever closes the board now has solved this check all the same.
      if (!letzte()) o.onChange(round + 1, []);
      panel.update();
      return;
    }
    o.sfx('deny', { volume: 0.5 });
    const muss = noetig(p());
    if (zuviel) {
      const i = list.find((q) => !muss.includes(q))!;
      note = `Schild ${i + 1} kann hängen bleiben: ${egal(p().schilder[i])}.${zuviel > 1 ? ` Und es ist nicht das einzige, das du umsonst umdrehen würdest (${zuviel}).` : ''}`;
    } else if (round === 0) {
      const i = muss.find((q) => !wahl.has(q))!;
      note = `Fast! Schild ${i + 1} fehlt noch. ${schlimm(p().schilder[i])}`;
    } else note = `Was du ausgewählt hast, stimmt. ${fehlt === 1 ? 'Ein Schild fehlt aber noch, das die Regel brechen könnte.' : `Es fehlen aber noch ${fehlt} Schilder, die eine Regel brechen könnten.`}`;
    panel.update();
  }

  function weiter(): void {
    if (letzte()) {
      o.onSolved();
      return;
    }
    round++;
    wahl = new Set();
    done = false;
    note = null;
    help.fresh();
    o.sfx('paper', { volume: 0.5 });
    panel.update();
  }

  const hits = (): Hit[] =>
    p().schilder.map((s, i): Hit => {
      const { x, y } = pos(i);
      const zeigt = done ? (s.sicht === 'vorn' ? 'hinten' : 'vorn') : s.sicht;
      return {
        id: `s.${i}`,
        x: x - 1,
        y: y - 2,
        w: SW + 2,
        h: SH + 2,
        label: `Schild ${i + 1}, ${zeigt === 'vorn' ? `vorn ${FARBE[s.farbe].adj}, „${s.vorn}“` : s.hinten === 'leer' ? 'hinten leer' : `hinten ${RUECK[s.hinten].ein}: „${s.text}“`}`,
        pressed: wahl.has(i),
        disabled: done,
        onClick: () => {
          if (wahl.has(i)) wahl.delete(i);
          else wahl.add(i);
          note = null;
          o.sfx('click', { volume: 0.6 });
          o.onChange(round, [...wahl]);
          panel.update();
        },
      };
    });

  function helpText(stage: number): string {
    const muss = noetig(p());
    if (stage === 3) {
      const zu = [...wahl].find((i) => !muss.includes(i));
      if (zu !== undefined) return `Schild ${zu + 1} kann hängen bleiben: ${egal(p().schilder[zu])}.`;
      const i = muss.find((q) => !wahl.has(q));
      return i === undefined ? 'Die Auswahl stimmt. Du musst nur noch umdrehen.' : `Schild ${i + 1} musst du umdrehen. ${schlimm(p().schilder[i])}`;
    }
    if (stage === 1) return 'Frag bei jedem Schild: Was ist das Schlimmste, was auf der anderen Seite stehen könnte? Ist die Regel dann gebrochen? Nur wenn ja, muss es umgedreht werden.';
    return [
      'Über grüne und gelbe Schilder sagt die Regel gar nichts. Und wenn hinten schon ein Grund steht, darf es vorn jede Farbe haben. Aber was ist mit einem Schild, das hinten leer ist?',
      '„Nur die gelben“ heißt: Ein rotes oder grünes Schild darf hinten keinen Namen haben. Ein gelbes darf einen haben, muss aber nicht.',
      'Nimm dir die Regeln nacheinander vor. Die erste kann ein rotes Schild brechen, und jedes, auf dem hinten kein Grund steht. Die zweite kann jedes brechen, das nicht grün ist, und jedes, das hinten leer ist.',
    ][round];
  }

  const help = helpOf(o, helpText);
  const schliessen = () => (done && letzte() ? o.onSolved() : o.onClose());
  const panel = pixelPanel({
    id: 'stichprobe',
    tag: '◤ STICHPROBE',
    title: () => ['VIER SCHILDER', 'SECHS SCHILDER', 'ZWEI REGELN'][round],
    aria: 'Die richtigen Schilder umdrehen',
    w: W,
    h: H,
    goal: () => (round === 2 ? 'Stimmen beide Regeln? Dreh nur die Schilder um, die eine davon brechen könnten.' : 'Stimmt die Regel? Dreh nur die Schilder um, die sie brechen könnten.'),
    steps: () => [
      'Jedes Schild hat vorn eine Farbe. Hinten steht ein Grund, ein Name oder gar nichts.',
      'Du siehst immer nur eine Seite. Tipp alle Schilder an, bei denen die andere Seite die Regel brechen könnte.',
      'Ist es egal, was auf der anderen Seite steht, bleibt das Schild hängen.',
    ],
    draw,
    hits,
    notes: () => (p().regeln.length > 1 ? p().regeln.map((r, i) => `${i + 1}. REGEL: ${REGEL(r)}`) : [`REGEL: ${REGEL(p().regeln[0])}`]),
    readout: () => {
      if (done) return [[p().regeln.length > 1 ? 'Beide Regeln stimmen! Und es wurde kein Schild umsonst gestört.' : 'Die Regel stimmt! Und es wurde kein Schild umsonst gestört.', 'ok']];
      if (note) return [[note, 'err']];
      return [wahl.size === 0 ? 'Welche Schilder müssen umgedreht werden? Noch ist keines ausgewählt.' : `${wahl.size === 1 ? 'Ein Schild ist' : `${wahl.size} Schilder sind`} ausgewählt: ${[...wahl].sort((a, b) => a - b).map((i) => i + 1).join(', ')}.`];
    },
    actions: () =>
      done
        ? [{ id: 'weiter', label: letzte() ? 'Fertig' : 'Weiter', primary: true, onClick: weiter }]
        : [
            { id: 'pruefen', label: 'Diese umdrehen', primary: true, disabled: wahl.size === 0, onClick: pruefe },
            {
              id: 'reset',
              label: 'Alle abwählen',
              disabled: wahl.size === 0,
              onClick: () => {
                wahl.clear();
                note = null;
                o.sfx('click');
                o.onChange(round, []);
                panel.update();
              },
            },
          ],
    help,
    exact: true,
    onClose: schliessen,
    reducedMotion: o.reducedMotion,
    animated: () => done && !o.reducedMotion && performance.now() - doneAt < 1400,
  });
  // However the board goes away (its own button, Esc, or the main menu closing everything): nothing of it runs on.
  const destroy = panel.destroy;
  panel.destroy = () => {
    timers.forEach((t) => window.clearTimeout(t));
    destroy();
  };
  return panel;
}
