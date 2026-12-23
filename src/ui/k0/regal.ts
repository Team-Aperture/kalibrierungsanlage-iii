/**
 * RÄTSEL 1 „Zwei Vorschriften, ein Regal“: the shelf from the front. Yellow marks between
 * neighbours belong to regulation 12 (alphabet, to the right), blue ones to 13 (size, downwards).
 */

import { C } from '../../art/palette';
import { isSolved, links, SHELVES, solutions, swap, tooClose, type Link } from '../../game/puzzles/k0/regal';
import { TIN_LOOK } from '../../art/rooms/k0/zelle';
import { textWidth } from '../../art/font';
import { arrowHead, frame, pixelPanel, px, rect, text, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { bigC, helpOf, type BoardOpts } from '../k2/draw';
import { FARBE, urteil, zeichen } from './draw';

const W = 204;
const H = 160;
const LEFT = 17;
const TOP = 15;
const TITLE = ['R-1 · KLEINTEILE', 'R-2 · ALLES ANDERE'];
/** Paint of the four small tins. */
const KLEIN = [4, 2, 1, 3];

export interface RegalOpts extends BoardOpts {
  round: number;
  order: number[];
  onChange: (round: number, order: number[]) => void;
  onSolved: () => void;
}

export function regalPanel(o: RegalOpts): PixelPanel {
  let round = o.round;
  let order = o.order.slice();
  let sel: number | null = null;
  let done = false;
  let doneAt = 0;
  /** Where every tin is drawn right now, so that swapping can be seen. */
  let at: Array<{ x: number; y: number }> = [];

  const s = () => SHELVES[round];
  const cw = () => Math.floor((W - LEFT - 5) / s().cols);
  const ch = () => (round === 0 ? 70 : 47);
  const cell = (p: number) => ({ x: LEFT + (p % s().cols) * cw(), y: TOP + Math.floor(p / s().cols) * ch() });
  const size = (t: number) => {
    const k = s().tins[t].size;
    return round === 0 ? { w: 22 + k * 8, h: 18 + k * 9 } : { w: 15 + Math.round(k * 3.1), h: 10 + Math.round(k * 2.5) };
  };
  const look = (t: number) => TIN_LOOK[round === 0 ? KLEIN[t] : t].ramp;
  const PLANK = 9;

  function tin(b: Buf, t: number, cx: number, foot: number, chosen: boolean): void {
    const { w, h } = size(t);
    const [lo, mid, hi] = look(t);
    const x = Math.round(cx - w / 2);
    const y = Math.round(foot - h) - (chosen ? 3 : 0);
    rect(b, x - 1, y - 1, w + 2, h + 1, C.VOID);
    rect(b, x, y + 3, w, h - 3, mid);
    rect(b, x, y + 3, 2, h - 3, hi);
    rect(b, x + w - 2, y + 3, 2, h - 3, lo);
    // Lid.
    rect(b, x, y, w, 3, hi);
    rect(b, x, y + 3, w, 1, lo);
    // Paper label with the first letter, as large as the tin allows.
    const letter = s().tins[t].label.slice(0, s().tins[t].label === 'F3' ? 2 : 1);
    const k = h > 26 ? 3 : h > 15 ? 2 : 1;
    const lw = (letter.length * 4 - 1) * k + 4;
    const lh = 5 * k + 2;
    const ly = y + 4 + Math.floor((h - 4 - lh) / 2);
    rect(b, Math.round(cx - lw / 2), ly, lw, lh, C.WHITE);
    bigC(b, letter, cx, ly + 1, C.S1, k);
    if (chosen) frame(b, x - 2, y - 2, w + 4, h + 3, C.CYAN);
  }

  function draw(b: Buf, t: number, focus: string | null): void {
    const { cols, rows, tins } = s();
    // Wall and frame of the shelf.
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px(b, x, y, (x * 5 + y * 3) % 17 === 0 ? C.S3 : C.S2);
    const w = cols * cw();
    const h = rows * ch();
    rect(b, LEFT - 2, TOP - 1, w + 4, h + 1, C.BR1);
    rect(b, LEFT, TOP, w, h, C.BR0);
    for (let p = 0; p < tins.length; p++) {
      const c = cell(p);
      const chosen = sel === p;
      const target = sel !== null && !chosen;
      if (focus === `p.${p}` || chosen) rect(b, c.x + 1, c.y, cw() - 2, ch() - PLANK, chosen ? C.S5 : C.BR1);
      rect(b, c.x, c.y + ch() - PLANK, cw(), PLANK, C.BR3);
      rect(b, c.x, c.y + ch() - PLANK, cw(), 1, C.BR4);
      rect(b, c.x, c.y + ch() - 1, cw(), 1, C.BR1);
      if (target) frame(b, c.x + 1, c.y, cw() - 2, ch() - PLANK, C.S6);
    }
    // Which way the two orders run.
    const f = FARBE.gelb;
    zeichen(b, 'v12', LEFT, 3, f.hell);
    text(b, 'A', LEFT + 11, 4, f.hell);
    rect(b, LEFT + 17, 6, w - 30, 1, f.mitte);
    arrowHead(b, LEFT + w - 11, 6, 1, 0, f.hell, 3);
    text(b, 'Z', LEFT + w - 6, 4, f.hell);
    const n = FARBE.blau;
    zeichen(b, 'v13', 4, TOP, n.hell);
    rect(b, 6, TOP + 12, 3, 3, n.hell);
    rect(b, 7, TOP + 18, 1, h - 40, n.mitte);
    arrowHead(b, 7, TOP + h - 19, 0, 1, n.hell, 3);
    rect(b, 3, TOP + h - 14, 9, 11, n.hell);
    rect(b, 4, TOP + h - 12, 7, 1, n.dunkel);

    // Tins glide to their new places.
    if (at.length !== tins.length) at = order.map((_t, p) => ({ ...cell(p) })).map((_c, tin2) => ({ ...cell(order.indexOf(tin2)) }));
    order.forEach((tinId, p) => {
      const c = cell(p);
      const a = at[tinId];
      const k = o.reducedMotion ? 1 : 0.24;
      a.x += (c.x - a.x) * k;
      a.y += (c.y - a.y) * k;
      if (Math.abs(a.x - c.x) + Math.abs(a.y - c.y) < 0.6) Object.assign(a, c);
    });
    for (const p of order.map((_x, i) => i).sort((i, j) => Number(i === sel) - Number(j === sel))) {
      const tinId = order[p];
      const a = at[tinId];
      const hop = done && !o.reducedMotion ? Math.max(0, Math.sin((t - doneAt - p * 90) / 110)) * (t - doneAt - p * 90 < 345 && t - doneAt > p * 90 ? 4 : 0) : 0;
      tin(b, tinId, a.x + cw() / 2, a.y + ch() - PLANK - hop, sel === p);
      // Size in the corner, name on the edge of the shelf.
      const name = tins[tinId].label;
      text(b, name, Math.max(a.x + 13, a.x + cw() / 2 + 3 - textWidth(name) / 2), a.y + ch() - PLANK + 2, C.WHITE);
      const z = size(tinId);
      const zx = a.x + cw() / 2 + z.w / 2 + 3;
      text(b, String(tins[tinId].size), Math.min(zx, a.x + cw() - 5), a.y + ch() - PLANK - 7 - hop, n.hell);
    }
    // What each of the two regulations says about every pair of neighbours.
    for (const l of links(s(), order)) badge(b, l);
    if (tooClose(s(), order)) zisch(b, t);
    if (focus?.startsWith('p.')) {
      const c = cell(Number(focus.slice(2)));
      frame(b, c.x, c.y, cw(), ch(), C.WHITE);
    }
    if (done) frame(b, LEFT - 2, TOP - 1, w + 4, h + 1, C.MINT);
  }

  function badge(b: Buf, l: Link): void {
    const a = cell(l.a);
    if (l.rule === 'abc') {
      urteil(b, 'gelb', a.x + cw(), a.y + 9, l.ok);
      return;
    }
    // A bracket from this tin down to the one below.
    const x = a.x + 6;
    const y = a.y + ch() - PLANK + 4;
    rect(b, x, y - 12, 1, 24, FARBE.blau.mitte);
    urteil(b, 'blau', x, y, l.ok);
  }

  /** ENTKALKER and TEE have met again: both tins hiss, and neither name is covered. */
  function zisch(b: Buf, t: number): void {
    for (const tinId of s().apart!) {
      const c = cell(order.indexOf(tinId));
      const x = c.x + cw() / 2 - size(tinId).w / 2 - 8;
      const y = c.y + ch() - PLANK - 9 + (o.reducedMotion ? 0 : Math.round(Math.sin(t / 90 + tinId)));
      rect(b, x, y, 5, 9, C.RED);
      text(b, '!', x + 1, y + 2, C.WHITE);
    }
  }

  function hits(): Hit[] {
    return order.map((t, p) => {
      const c = cell(p);
      const tinOf = s().tins[t];
      return {
        id: `p.${p}`,
        x: c.x,
        y: c.y,
        w: cw(),
        h: ch(),
        label: `Reihe ${Math.floor(p / s().cols) + 1}, Platz ${(p % s().cols) + 1}: ${tinOf.label}, Größe ${tinOf.size}`,
        pressed: sel === p,
        disabled: done,
        onClick: () => tap(p),
      };
    });
  }

  function tap(p: number): void {
    if (done) return;
    if (sel === null) {
      sel = p;
      o.sfx('click', { volume: 0.5 });
    } else if (sel === p) {
      sel = null;
      o.sfx('click', { volume: 0.4, rate: 0.8 });
    } else {
      order = swap(order, sel, p);
      sel = null;
      o.sfx('tink', { volume: 0.5, rate: 0.7 });
      if (tooClose(s(), order)) o.sfx('hiss', { volume: 0.3 });
      o.onChange(round, order.slice());
      if (isSolved(s(), order)) finish();
    }
    panel.update();
  }

  function finish(): void {
    done = true;
    doneAt = performance.now();
    window.setTimeout(() => o.sfx('solved', { volume: 0.7 }), o.reducedMotion ? 0 : 350);
    window.setTimeout(
      () => {
        if (round === SHELVES.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        order = s().start.slice();
        at = [];
        done = false;
        o.onChange(round, order.slice());
        panel.update();
      },
      o.reducedMotion ? 700 : 1700,
    );
  }

  const label = (p: number) => s().tins[order[p]].label;
  const gross = (p: number) => s().tins[order[p]].size;

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [['Vorschrift 12: eingehalten. Alphabetischer geht es nicht.', 'ok'], ['Vorschrift 13: eingehalten. Da kippt nichts um.', 'ok']];
    const all = links(s(), order);
    const line = (rule: Link['rule'], name: string): [string, 'ok' | 'err'] => {
      const mine = all.filter((l) => l.rule === rule);
      const bad = mine.find((l) => !l.ok);
      if (!bad) return [`${name}: alles richtig.`, 'ok'];
      const good = mine.filter((l) => l.ok).length;
      const why =
        rule === 'abc'
          ? `${label(bad.a)} steht vor ${label(bad.b)}. Im Alphabet ist es umgekehrt.`
          : `${label(bad.a)} (${gross(bad.a)}) steht über ${label(bad.b)} (${gross(bad.b)}). Die größere Dose gehört nach unten.`;
      return [`${name}: ${good} von ${mine.length} richtig. ${why}`, 'err'];
    };
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (sel !== null) out.push(`${label(sel)} ist ausgewählt. Mit welcher Dose soll sie tauschen?`);
    out.push(line('abc', 'Vorschrift 12 (Alphabet)'), line('size', 'Vorschrift 13 (Größe)'));
    if (tooClose(s(), order)) out.push(['ENTKALKER und TEE stehen direkt beieinander. Die beiden zischen sich an.', 'err']);
    return out;
  }

  function helpText(stage: number): string {
    if (round === 0) {
      if (stage === 1) return 'Zwei Dosen stehen oben, zwei unten. Unter jeder Dose muss eine größere stehen. Die kleinste (1) gehört also auf jeden Fall nach oben.';
      if (stage === 2) return 'HAKEN (1) steht oben links. Oben rechts muss eine Dose hin, die im Alphabet nach HAKEN kommt und klein genug ist, dass unter ihr noch eine größere Platz hat.';
    } else {
      if (stage === 1) return 'Fang ganz oben an. Über der obersten Reihe steht nichts mehr. Also gehören dort die Dosen hin, unter denen noch zwei größere Platz haben. ENTKALKER (1) steht auf jeden Fall oben.';
      if (stage === 2) return 'TEE (2) dürfte nur unter ENTKALKER (1) stehen, und genau das ist verboten. Also stehen beide oben, mit einer Dose dazwischen. Links steht ENTKALKER, rechts TEE. Der Anfangsbuchstabe dazwischen muss also zwischen E und T liegen.';
    }
    const sol = solutions(s(), 1)[0];
    const p = order.findIndex((t, i) => t !== sol[i]);
    if (p < 0) return 'Alles steht richtig.';
    return `Reihe ${Math.floor(p / s().cols) + 1}, Platz ${(p % s().cols) + 1} (von links): Dort gehört ${s().tins[sol[p]].label} hin.`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'regal',
    tag: '◤ REGAL',
    title: () => TITLE[round],
    aria: 'Regal: Dosen so einräumen, dass beide Vorschriften stimmen',
    w: W,
    h: H,
    goal: () => (round === 0 ? 'Übung: Räum die vier Dosen so ein, dass beide Vorschriften gleichzeitig stimmen.' : 'Räum alle neun Dosen so ein, dass beide Vorschriften gleichzeitig stimmen.'),
    steps: () => [
      'Tipp auf eine Dose und dann auf eine zweite. Die beiden tauschen den Platz.',
      'Gelb ist Vorschrift 12: In jeder Reihe stehen die Dosen alphabetisch, von links nach rechts.',
      'Blau ist Vorschrift 13: In jeder Spalte steht Klein über Groß. Die Größe steht als Zahl neben der Dose.',
      ...(round === 0 ? [] : ['ENTKALKER und TEE dürfen nicht direkt neben- oder übereinander stehen. Sonst zischt es.']),
    ],
    legend: () => [
      { icon: (b) => urteil(b, 'gelb', 7, 6, true), w: 14, h: 12, text: 'Bei diesem Paar stimmt das Alphabet.' },
      { icon: (b) => urteil(b, 'blau', 7, 6, false), w: 14, h: 12, text: 'Bei diesem Paar stimmt die Größe noch nicht.' },
    ],
    draw,
    hits,
    readout,
    actions: () => [
      {
        id: 'reset',
        label: 'Wie am Anfang',
        disabled: done || order.every((t, i) => t === s().start[i]),
        onClick: () => {
          order = s().start.slice();
          sel = null;
          o.sfx('clank', { volume: 0.4 });
          o.onChange(round, order.slice());
          panel.update();
        },
      },
    ],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion,
    finishing: () => done,
  });
  return panel;
}
