/**
 * RÄTSEL 4 „Der Leuchter“: a mobile made of lost things. Every hook shows its distance from
 * the middle, every thing its weight; the bars tilt the way they really would.
 */

import { C } from '../../art/palette';
import { barOf, hang, isLevel, isSolved, MOBILES, pull, solutions, weightOf, type Bar, type Hanging, type Hook } from '../../game/puzzles/k2/leuchter';
import { bevel, dither, frame, line, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { ding, DING_DEN, DING_DER, DINGE, schild } from './dinge';
import { helpOf, ring, type BoardOpts } from './draw';

const W = 206;
const H = 153;
const U = 15;
const MID = W / 2;
const TRAY_Y = 121;
const CELL = 29;
/** The bars swing a thing at most this far up or down from where it hangs when all is level. */
const SWING = 12;

export interface LeuchterOpts extends BoardOpts {
  round: number;
  hang: Hanging;
  onChange: (round: number, hang: Hanging) => void;
  onSolved: () => void;
}

/** Where every bar and every place hangs when all is level. */
interface Geo {
  bars: Record<string, { x: number; y: number; name: string }>;
  slots: Array<{ x: number; y: number; name: string }>;
}
const GEO: Geo[] = [
  {
    bars: { T: { x: MID, y: 16, name: 'A' }, A: { x: MID - 4 * U, y: 46, name: 'B' } },
    slots: [
      { x: MID + 3 * U, y: 62, name: 'an Balken A nach rechts' },
      { x: MID - 6 * U, y: 84, name: 'an Balken B nach links' },
      { x: MID - 3 * U, y: 84, name: 'an Balken B nach rechts' },
    ],
  },
  {
    bars: { T: { x: MID, y: 14, name: 'A' }, B: { x: MID - 3 * U, y: 38, name: 'B' }, C: { x: MID - 2 * U, y: 62, name: 'C' }, A: { x: MID + 4 * U, y: 38, name: 'D' } },
    slots: [
      { x: MID + U, y: 97, name: 'an Balken D ganz nach links' },
      { x: MID + 2 * U, y: 67, name: 'an Balken D links nach innen' },
      { x: MID + 6 * U, y: 67, name: 'an Balken D nach rechts' },
      { x: MID - 6 * U, y: 67, name: 'an Balken B nach links' },
      { x: MID, y: 67, name: 'an Balken B nach rechts außen' },
      { x: MID - 4 * U, y: 97, name: 'an Balken C nach links' },
      { x: MID - U, y: 97, name: 'an Balken C nach rechts' },
    ],
  },
];
const TITLE = ['PROBEHÄNGEN', 'DER GROSSE LEUCHTER'];
const BAR_ORDER = [
  ['T', 'A'],
  ['T', 'B', 'C', 'A'],
];

export function leuchterPanel(o: LeuchterOpts): PixelPanel {
  let round = o.round;
  let h = o.hang.slice();
  let sel: number | null = null;
  let done = false;
  let tilt: Record<string, number> = {};
  /** Where every hook hangs in the picture right now. */
  const spots: Array<{ x: number; y: number }> = [];

  const m = () => MOBILES[round];
  const geo = () => GEO[round];
  /** Things are stored by index, pictures by weight. */
  const pic = (thing: number) => m().things[thing] - 1;

  const want = (id: string): number => {
    const p = pull(m(), h, id);
    return Math.max(-1.7, Math.min(1.7, (p.right - p.left) * 0.16));
  };

  function draw(b: Buf, t: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.25);
    // Moonlight from the tall windows.
    for (let y = 0; y < TRAY_Y - 4; y++) for (let x = 0; x < W; x++) if ((x + y * 0.6) % 74 < 26 && (x * 3 + y * 5) % 7 < 2) px(b, x, y, C.S3);
    for (const id of BAR_ORDER[round]) {
      const w = want(id);
      const c = tilt[id] ?? w;
      tilt[id] = o.reducedMotion || Math.abs(w - c) < 0.02 ? w : c + (w - c) * 0.14;
    }
    // The tray with what is left. It comes first: a thing that hangs very low hangs in front of its edge, tag and all.
    bevel(b, 1, TRAY_Y - 3, W - 2, H - TRAY_Y + 2, C.S3, C.S5, C.S2, C.VOID);
    m().things.forEach((w, i) => {
      const c = tray(i);
      const used = h.includes(i);
      if (used) {
        ding(b, w - 1, c.x + CELL / 2, c.y + 13, true);
        return;
      }
      if (sel === i) rect(b, c.x + 1, c.y, CELL - 2, CELL - 1, C.S5);
      ding(b, w - 1, c.x + CELL / 2 - 1, c.y + 12);
      schild(b, w, c.x + CELL - 11, c.y + 18);
      if (sel === i) frame(b, c.x + 1, c.y, CELL - 2, CELL - 1, C.CYAN);
    });
    line(b, MID, 0, MID, geo().bars.T.y, C.S7);
    bar(b, m().bars[0], geo().bars.T.x, geo().bars.T.y, t);
    if (focus) {
      // A hook is framed where it hangs now, not where it would hang if every bar were level.
      const at = focus.startsWith('s.') ? spots[+focus.slice(2)] : undefined;
      const f = hits().find((x) => x.id === focus);
      if (at) frame(b, at.x - (CELL - 1) / 2, at.y - (CELL - 1) / 2, CELL, CELL, C.WHITE);
      else if (f) frame(b, f.x, f.y, f.w, f.h, C.WHITE);
    }
    if (done) frame(b, 0, 0, W, TRAY_Y - 5, C.MINT);
  }

  function bar(b: Buf, br: Bar, x: number, y: number, t: number): void {
    const k = tilt[br.id] ?? 0;
    const lo = Math.min(...br.hooks.map((q) => q.at));
    const hi = Math.max(...br.hooks.map((q) => q.at));
    const ok = isLevel(m(), h, br.id);
    const col = ok ? C.AMBER : C.BR4;
    for (let i = lo * U - 3; i <= hi * U + 3; i++) {
      const yy = Math.round(y + (i / U) * k);
      px(b, x + i, yy - 1, ok ? C.WHITE : C.OCHRE);
      px(b, x + i, yy, col);
      px(b, x + i, yy + 1, C.BR2);
    }
    for (let q = lo; q <= hi; q++) if (q) rect(b, x + q * U, Math.round(y + q * k) - 3, 1, 2, C.S6);
    for (const q of br.hooks) {
      const hx = x + q.at * U;
      const hy = Math.round(y + q.at * k);
      if (q.bar) {
        const c = geo().bars[q.bar];
        const len = c.y - geo().bars[br.id].y;
        line(b, hx, hy + 2, hx, hy + len, C.S7);
        dist(b, q, hx, hy);
        bar(b, barOf(m(), q.bar), hx, hy + len, t);
        continue;
      }
      const s = q.slot!;
      const g = geo().slots[s];
      const cy = hy + (g.y - geo().bars[br.id].y);
      spots[s] = { x: hx, y: cy };
      line(b, hx, hy + 2, hx, cy - 8, C.S7);
      const thing = h[s];
      if (thing >= 0) {
        ding(b, pic(thing), hx, cy);
        schild(b, m().things[thing], hx + 4, cy + 3);
        if (sel === thing) ring(b, hx, cy, 13, C.CYAN);
      } else {
        const pulse = sel !== null && !o.reducedMotion ? Math.round((Math.sin(t / 200) + 1) / 2) : 0;
        ring(b, hx, cy, 7 + pulse, sel !== null ? C.CYAN : C.S7, 1, 8);
        px(b, hx, cy, C.S7);
      }
      dist(b, q, hx, hy);
    }
    // The pivot carries the bar's letter.
    const n = geo().bars[br.id].name;
    rect(b, x - 4, y - 4, 9, 9, C.VOID);
    rect(b, x - 3, y - 3, 7, 7, ok ? C.MINT : C.S9);
    text(b, n, x - 1, y - 2, C.S1);
  }

  /** The distance of a hook from the middle, written above the bar. */
  function dist(b: Buf, q: Hook, x: number, y: number): void {
    rect(b, x - 2, y - 9, 5, 7, C.S1);
    textC(b, String(Math.abs(q.at)), x, y - 8, C.PEACH);
  }

  const tray = (i: number) => {
    const w = m().things.length * CELL;
    return { x: Math.round((W - w) / 2) + i * CELL, y: TRAY_Y };
  };

  function hits(): Hit[] {
    const slots = geo().slots;
    const out: Hit[] = slots.map((g, s) => {
      // The cell around the level place, lengthened as far as the thing can swing: a tap on its lower half must
      // not go past it. Only into free space, though. Towards a hook right above or below, both cells stay as
      // they are (targets that cover each other would bring up the cursor pad on a phone), and so does the tray.
      const next = (dy: number): boolean => slots.some((q, i) => i !== s && Math.abs(q.x - g.x) < CELL && Math.sign(q.y - g.y) === dy);
      const top = g.y - CELL / 2 - (next(-1) ? 0 : SWING);
      const bottom = Math.min(TRAY_Y - 1, g.y + CELL / 2 + (next(1) ? 0 : SWING));
      return {
        id: `s.${s}`,
        x: g.x - CELL / 2,
        y: top,
        w: CELL,
        h: bottom - top,
        label: `Haken ${g.name}: ${h[s] >= 0 ? `${DINGE[pic(h[s])]}, Gewicht ${m().things[h[s]]}` : 'leer'}`,
        disabled: done,
        onClick: () => tapSlot(s),
      };
    });
    m().things.forEach((w, i) => {
      const c = tray(i);
      out.push({ id: `t.${i}`, x: c.x, y: c.y, w: CELL, h: CELL + 1, label: `${DINGE[w - 1]}, Gewicht ${w}${h.includes(i) ? ', hängt schon' : ''}`, pressed: sel === i, disabled: done, onClick: () => tapThing(i) });
    });
    return out;
  }

  function change(): void {
    o.onChange(round, h.slice());
    if (isSolved(m(), h)) finish();
    panel.update();
  }

  function tapSlot(s: number): void {
    if (done) return;
    if (sel !== null) {
      if (h[s] === sel) {
        // The thing was chosen where it hangs: the second tap takes it down, as the first step says.
        h = h.slice();
        h[s] = -1;
        sel = null;
        o.sfx('click', { volume: 0.5 });
        change();
        return;
      }
      h = hang(h, s, sel);
      sel = null;
      o.sfx('tink', { volume: 0.5, rate: 0.8 });
      change();
      return;
    }
    if (h[s] >= 0) sel = h[s];
    o.sfx('click', { volume: 0.5 });
    panel.update();
  }

  function tapThing(i: number): void {
    if (done) return;
    const s = h.indexOf(i);
    if (s >= 0) {
      // Take it down again.
      h = h.slice();
      h[s] = -1;
      sel = i;
      o.sfx('click', { volume: 0.5 });
      change();
      return;
    }
    // Swap: the chosen thing hangs somewhere and the player wants this one there instead.
    if (sel !== null && h.includes(sel)) {
      h = h.slice();
      h[h.indexOf(sel)] = i;
      sel = null;
      o.sfx('tink', { volume: 0.5, rate: 0.8 });
      change();
      return;
    }
    sel = sel === i ? null : i;
    o.sfx('click', { volume: 0.5 });
    panel.update();
  }

  function finish(): void {
    done = true;
    sel = null;
    window.setTimeout(() => o.sfx('solved', { volume: 0.7 }), o.reducedMotion ? 0 : 500);
    window.setTimeout(
      () => {
        if (round === MOBILES.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        h = Array(m().slots).fill(-1);
        tilt = {};
        done = false;
        o.onChange(round, h.slice());
        panel.update();
      },
      o.reducedMotion ? 500 : 1700,
    );
  }

  /** „3×4 + 2×1 = 14“ */
  function sum(br: Bar, side: -1 | 1): string {
    const hooks = br.hooks.filter((q) => Math.sign(q.at) === side);
    const parts = hooks.map((q) => `${Math.abs(q.at)}×${weightOf(m(), h, q)}`);
    const total = hooks.reduce((a, q) => a + Math.abs(q.at) * weightOf(m(), h, q), 0);
    return parts.length > 1 ? `${parts.join(' + ')} = ${total}` : `${parts[0]} = ${total}`;
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [['Alles hängt gerade!', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (sel !== null) out.push(`${DINGE[pic(sel)]} (${m().things[sel]}): Tipp auf den Haken, an den ${pic(sel) === 0 || pic(sel) === 2 || pic(sel) === 6 ? 'sie' : 'er'} soll.`);
    for (const id of BAR_ORDER[round]) {
      const br = barOf(m(), id);
      const p = pull(m(), h, id);
      const name = `Balken ${geo().bars[id].name}`;
      if (!p.left && !p.right) continue;
      const s = `${name}: links ${sum(br, -1)}, rechts ${sum(br, 1)}.`;
      out.push(p.full && p.left === p.right ? [`${s} Gerade!`, 'ok'] : s);
    }
    if (!out.length) out.push('Alle Haken sind leer. Tipp unten auf ein Ding und dann auf einen Haken.');
    return out;
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Gewicht mal Abstand muss links und rechts gleich viel ergeben. Ein Regenschirm (2) am Haken 3 zieht also genauso stark wie ein Taucherhelm (6) am Haken 1. Hängt an einem Haken ein ganzer Balken, zählt alles zusammen, was daran hängt.';
    if (stage === 2)
      return round === 0
        ? 'Fang ganz oben an: Alle drei Dinge wiegen zusammen 7. Balken A braucht 4 × links = 3 × rechts. Das geht nur, wenn links zusammen 3 hängt und rechts 4.'
        : 'Fang ganz oben an: Alle sieben Dinge wiegen zusammen 28. Balken A braucht 3 × links = 4 × rechts. Also hängt links zusammen 16 und rechts zusammen 12.';
    const sol = solutions(m(), 1)[0];
    const wrong = h.findIndex((x, s) => x >= 0 && x !== sol[s]);
    const s = h.findIndex((x, i) => x !== sol[i]);
    if (s < 0) return 'Alles hängt richtig.';
    const put = `Häng ${DING_DEN[pic(sol[s])]} (${m().things[sol[s]]}) ${geo().slots[s].name}.`;
    return wrong >= 0 ? `${DING_DER[pic(h[wrong])]} hängt noch am falschen Haken. ${put}` : put;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'leuchter',
    tag: '◤ LEUCHTER',
    title: () => TITLE[round],
    aria: 'Leuchter: Dinge so aufhängen, dass alle Balken gerade hängen',
    w: W,
    h: H,
    goal: () => (round === 0 ? 'Häng die drei Dinge so auf, dass beide Balken gerade hängen.' : 'Häng alle sieben Dinge so auf, dass alle vier Balken gerade hängen.'),
    steps: () => ['Tipp auf ein Ding und dann auf einen Haken. Tippst du ein hängendes Ding zweimal an, kommt es wieder herunter.', 'Auf dem Schild steht das Gewicht, über dem Haken der Abstand zur Mitte.', 'Ein Balken hängt gerade, wenn links und rechts Gewicht mal Abstand gleich viel ergibt.', 'Ein Balken, der an einem Haken hängt, zählt dort mit allem, was er trägt.'],
    draw,
    hits,
    readout,
    actions: () => [
      {
        id: 'reset',
        label: 'Alles abhängen',
        disabled: done || h.every((x) => x < 0),
        onClick: () => {
          h = Array(m().slots).fill(-1);
          sel = null;
          o.sfx('clank', { volume: 0.4 });
          change();
        },
      },
    ],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion,
    finishing: () => done,
  });
  // The last thing is saved the moment it hangs, the finished chandelier only a moment later. Whoever
  // reloads in between finds everything level: the board goes on from there, and nothing has to be rehung.
  if (isSolved(m(), h)) {
    finish();
    panel.update();
  }
  return panel;
}

