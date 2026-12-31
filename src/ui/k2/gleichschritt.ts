/**
 * RÄTSEL 2 „Im Gleichschritt“: one set of arrows moves both keys, HATZZ mirrored. The four
 * big buttons show what each of them will do; a key at a wall waits while the other one
 * floats on.
 */

import { C } from '../../art/palette';
import { COURSES, isDone, mirrored, move, padPressed, replay, solve, width, type Dir, type Lane } from '../../game/puzzles/k2/gleichschritt';
import { arrowHead, bevel, check, dither, frame, line, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { ease, helpOf, KEY_H, KEY_W, ring, smallKey, type BoardOpts } from './draw';

const W = 206;
const FIELD = 90;
const TOP = 14;
const BTN_Y = TOP + FIELD + 8;
const BTN_H = 32;
const H = BTN_Y + BTN_H + 3;
const X_A = 4;
const X_B = W - 4 - FIELD;
const MOVE_MS = 130;

export interface GleichschrittOpts extends BoardOpts {
  round: number;
  steps: Dir[];
  onChange: (round: number, steps: Dir[]) => void;
  onSolved: () => void;
}

const TITLE = ['ZUM WARMLAUFEN', 'BAHN 1', 'BAHN 2 · MIT KLAPPE'];
const NAME: Record<Dir, string> = { up: 'hoch', down: 'runter', left: 'links', right: 'rechts' };
const VEC: Record<Dir, [number, number]> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const KEYS: Record<Dir, string> = { left: 'A', up: 'W', down: 'S', right: 'D' };
const ORDER: Dir[] = ['left', 'up', 'down', 'right'];

export function gleichschrittPanel(o: GleichschrittOpts): PixelPanel {
  let round = o.round;
  let steps = o.steps.slice();
  let done = false;
  let held: { a: boolean; b: boolean; d: Dir } | null = null;
  let anim: { from: { a: number; b: number }; t0: number } | null = null;

  const course = () => COURSES[round];
  const pair = () => replay(course(), steps);

  const geo = (l: Lane, x0: number) => {
    const w = width(l);
    const h = l.rows.length;
    const c = Math.floor(FIELD / Math.max(w, h));
    return { w, h, c, x: x0 + Math.floor((FIELD - w * c) / 2), y: TOP + Math.floor((FIELD - h * c) / 2) };
  };

  function lane(b: Buf, l: Lane, x0: number, who: 'h1' | 'hatzz', open: boolean, t: number): void {
    const g = geo(l, x0);
    const col = who === 'h1' ? C.AMBER : C.MINT;
    rect(b, g.x - 3, g.y - 3, g.w * g.c + 6, g.h * g.c + 6, C.VOID);
    frame(b, g.x - 2, g.y - 2, g.w * g.c + 4, g.h * g.c + 4, C.S6);
    l.rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        const X = g.x + x * g.c;
        const Y = g.y + y * g.c;
        const mx = X + g.c / 2;
        const my = Y + g.c / 2;
        if (ch === '#') {
          bevel(b, X, Y, g.c, g.c, C.S7, C.S9, C.S5, C.S2);
          dither(b, X + 2, Y + Math.floor(g.c * 0.55), g.c - 4, Math.floor(g.c * 0.3), C.S7, C.S6, 0.5);
          return;
        }
        dither(b, X, Y, g.c, g.c, C.S3, C.S4, 0.16);
        rect(b, X, Y, g.c, 1, C.S2);
        rect(b, X, Y, 1, g.c, C.S2);
        if (ch === 'K') {
          const pulse = o.reducedMotion ? 0 : Math.round((Math.sin(t / 320) + 1) / 2);
          ring(b, mx, my, Math.min(8, g.c / 2 - 2) + pulse, col, 1);
          rect(b, mx - 2, my - 4, 4, 4, C.VOID);
          rect(b, mx - 1, my - 1, 2, 6, C.VOID);
          rect(b, mx - 2, my + 3, 4, 2, C.VOID);
        } else if (ch === 'a') {
          ring(b, mx, my, g.c / 2 - 2, C.OCHRE, 2);
          rect(b, mx - 2, my - 2, 4, 4, open ? C.WHITE : C.BR4);
        } else if (ch === 'A') {
          if (open) frame(b, X + 1, Y + 1, g.c - 2, g.c - 2, C.BR4);
          else {
            for (let j = 1; j < g.c - 1; j++) for (let i = 1; i < g.c - 1; i++) px(b, X + i, Y + j, (i + j) % 6 < 3 ? C.OCHRE : C.BR1);
            frame(b, X, Y, g.c, g.c, C.S1);
          }
        }
      }),
    );
  }

  function draw(b: Buf, t: number, focus: string | null): void {
    const c = course();
    const now = performance.now();
    if (anim && now - anim.t0 > MOVE_MS) anim = null;
    const p = pair();
    const open = padPressed(c, p);
    dither(b, 0, 0, W, H, C.S1, C.S2, 0.2);
    lane(b, c.h1, X_A, 'h1', open, t);
    lane(b, c.hatzz, X_B, 'hatzz', open, t);
    text(b, 'H1', X_A + 2, 4, C.AMBER);
    textC(b, 'HATZZ', X_B + FIELD - 12, 4, C.MINT);
    // The mirror between the two.
    for (let y = TOP; y < TOP + FIELD; y += 5) rect(b, W / 2 - 1, y, 2, 3, C.S7);
    textC(b, `SCHRITTE ${steps.length}`, W / 2, 4, C.S7);
    const k = anim ? ease((now - anim.t0) / MOVE_MS) : 1;
    const put = (l: Lane, x0: number, i: number, from: number, who: 'h1' | 'hatzz', wait: boolean) => {
      const g = geo(l, x0);
      const pos = (q: number) => ({ x: g.x + (q % g.w) * g.c, y: g.y + Math.floor(q / g.w) * g.c });
      const to = pos(i);
      const fr = pos(from);
      let x = fr.x + (to.x - fr.x) * k;
      let y = fr.y + (to.y - fr.y) * k;
      const d = held ? VEC[who === 'h1' ? held.d : mirrored(held.d)] : null;
      if (wait && anim && d) {
        // A little knock against the wall.
        x += d[0] * Math.sin(k * Math.PI) * 3;
        y += d[1] * Math.sin(k * Math.PI) * 3;
      }
      const bob = o.reducedMotion || anim ? 0 : Math.round(Math.sin(t / 380 + (who === 'h1' ? 0 : 1.6)));
      const X = Math.round(x + (g.c - KEY_W) / 2);
      const Y = Math.round(y + (g.c - KEY_H) / 2);
      rect(b, X + 2, Math.min(Y + KEY_H + 1, g.y + g.h * g.c - 1), 5, 1, C.S1);
      smallKey(b, who, X, Y + bob);
      if (wait && d) {
        // Waits here: two short bars on the side of the wall.
        const wx = Math.round(x + g.c / 2 + d[0] * (g.c / 2 - 1));
        const wy = Math.round(y + g.c / 2 + d[1] * (g.c / 2 - 1));
        if (d[0]) rect(b, wx - (d[0] > 0 ? 1 : 0), wy - 4, 2, 9, C.RED);
        else rect(b, wx - 4, wy - (d[1] > 0 ? 1 : 0), 9, 2, C.RED);
      }
    };
    put(c.h1, X_A, p.a, anim ? anim.from.a : p.a, 'h1', !!held?.a);
    put(c.hatzz, X_B, p.b, anim ? anim.from.b : p.b, 'hatzz', !!held?.b);
    if (done) {
      frame(b, X_A - 2, TOP - 2, FIELD + 4, FIELD + 4, C.MINT);
      frame(b, X_B - 2, TOP - 2, FIELD + 4, FIELD + 4, C.MINT);
      check(b, W / 2 - 3, TOP + 40);
    }
    // One button, two arrows: what H1 does and what HATZZ does.
    ORDER.forEach((d, i) => {
      const r = btn(i);
      const f = focus === `d.${d}`;
      bevel(b, r.x, r.y, r.w, r.h, C.S5, C.S7, C.S3, f ? C.WHITE : C.VOID);
      line(b, r.x + r.w / 2, r.y + 5, r.x + r.w / 2, r.y + r.h - 6, C.S3);
      (['h1', 'hatzz'] as const).forEach((who, s) => {
        const [dx, dy] = VEC[who === 'h1' ? d : mirrored(d)];
        const col = who === 'h1' ? C.AMBER : C.MINT;
        const mx = r.x + Math.round(r.w * (s ? 0.75 : 0.25));
        const my = r.y + r.h / 2;
        arrowHead(b, mx + dx * 5, my + dy * 6, dx, dy, col, 6);
        if (dx) rect(b, mx - (dx > 0 ? 5 : 0), my - 1, 5, 3, col);
        else rect(b, mx - 1, my - (dy > 0 ? 6 : 0), 3, 6, col);
      });
    });
  }

  const btn = (i: number) => ({ x: 3 + i * 51, y: BTN_Y, w: 47, h: BTN_H });

  function hits(): Hit[] {
    return ORDER.map((d, i) => {
      const r = btn(i);
      return { id: `d.${d}`, x: r.x, y: r.y, w: r.w, h: r.h, label: `H1 ${NAME[d]}, HATZZ ${NAME[mirrored(d)]}`, disabled: done, onClick: () => go(d) };
    });
  }

  function go(d: Dir): void {
    if (done) return;
    const from = pair();
    const s = move(course(), from, d);
    if (s.heldA && s.heldB) {
      held = { a: true, b: true, d };
      o.sfx('thud', { volume: 0.25 });
      panel.update();
      return;
    }
    steps = [...steps, d];
    held = s.heldA || s.heldB ? { a: s.heldA, b: s.heldB, d } : null;
    anim = o.reducedMotion ? null : { from, t0: performance.now() };
    o.sfx(held ? 'thud' : 'click', { volume: held ? 0.3 : 0.45 });
    o.onChange(round, steps);
    if (isDone(course(), s.pair)) finish();
    panel.update();
  }

  function finish(): void {
    done = true;
    held = null;
    window.setTimeout(() => o.sfx('solved', { volume: 0.7 }), o.reducedMotion ? 0 : MOVE_MS);
    window.setTimeout(
      () => {
        if (round === COURSES.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        steps = [];
        done = false;
        o.onChange(round, []);
        panel.update();
      },
      o.reducedMotion ? 500 : 1300,
    );
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const c = course();
    const p = pair();
    if (done) return [['Beide schweben genau über ihrem Schlüsselloch. Gestempelt!', 'ok']];
    const homeA = isHome(c.h1, p.a);
    const homeB = isHome(c.hatzz, p.b);
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (homeA !== homeB) out.push(`${homeA ? 'H1' : 'HATZZ'} schwebt schon über dem Schlüsselloch, ${homeA ? 'HATZZ' : 'H1'} noch nicht. Es zählt nur, wenn beide gleichzeitig da sind.`);
    if (held?.a && held.b) out.push('Da stehen beide an einer Wand. Es passiert nichts.');
    else if (held) out.push(`${held.a ? 'H1' : 'HATZZ'} steht an einer Wand und wartet, ${held.a ? 'HATZZ' : 'H1'} ist weitergeschwebt. Jetzt stehen die beiden anders zueinander.`);
    if (padPressed(c, p)) out.push('Jemand schwebt über der runden Platte: Die gestreifte Klappe ist offen.');
    if (!out.length) out.push(steps.length ? 'Beide sind geschwebt, HATZZ spiegelverkehrt.' : 'Die zwei Pfeile auf jeder Taste zeigen, wohin H1 (links) und HATZZ (rechts) schweben.');
    return out;
  }

  const isHome = (l: Lane, i: number) => l.rows[Math.floor(i / width(l))][i % width(l)] === 'K';

  function helpText(stage: number): string {
    if (stage === 1) return 'Solange beide frei schweben, kommt keiner dem anderen näher: Sie machen ja immer dasselbe. Erst eine Wand ändert etwas. Dort wartet der eine, und der andere holt auf.';
    if (stage === 2)
      return round === 2
        ? 'Die runde Platte hilft nur, solange jemand darüber schwebt. H1 muss also genau in dem Moment auf der Platte sein, in dem HATZZ vor der gestreiften Klappe steht.'
        : 'Zähl nach, wie viele Schritte jedem bis zu seinem Schlüsselloch fehlen, bei HATZZ spiegelverkehrt. Der Unterschied sagt dir, wie oft einer von beiden an einer Wand warten muss.';
    const way = solve(course(), pair());
    if (!way) {
      for (let k = steps.length - 1; k >= 0; k--) if (solve(course(), replay(course(), steps.slice(0, k)))) return `Von hier kommt ihr nicht mehr hin. Nimm ${steps.length - k === 1 ? 'einen Schritt' : `${steps.length - k} Schritte`} zurück.`;
      return 'Fang noch einmal von vorn an.';
    }
    if (!way.length) return 'Geschafft!';
    const next = way.slice(0, 4).map((d) => NAME[d]);
    return `Von hier ${way.length === 1 ? 'ist es noch ein Schritt' : `sind es noch ${way.length} Schritte`}. Als Nächstes (für H1): ${next.join(', ')}${way.length > 4 ? ' …' : '.'}`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'gleichschritt',
    tag: '◤ PRÜFSTRECKE',
    title: () => TITLE[round],
    aria: 'Prüfstrecke: H1 und HATZZ gleichzeitig über ihre Schlüssellöcher bringen',
    w: W,
    h: H,
    goal: () => 'Bring H1 und HATZZ gleichzeitig über ihre Schlüssellöcher.',
    steps: () => [
      'Jede Taste bewegt beide: H1 so, wie du drückst, und HATZZ spiegelverkehrt. Hoch und runter ist für beide gleich.',
      'Wer an eine Wand kommt, wartet dort. Der andere schwebt trotzdem weiter.',
      ...(round === 2 ? ['Schwebt jemand über der runden Platte, ist die gestreifte Klappe offen.'] : []),
      'Auf der Tastatur gehen die Pfeiltasten.',
    ],
    legend: () => [
      { icon: (b) => (ring(b, 8, 8, 7, C.AMBER), rect(b, 6, 4, 4, 4, C.S7), rect(b, 7, 7, 2, 5, C.S7)), w: 17, h: 17, text: 'Schlüsselloch: Hier will der Schlüssel hin.' },
      ...(round === 2
        ? [
            { icon: (b: Buf) => (ring(b, 8, 8, 7, C.OCHRE, 2), rect(b, 6, 6, 4, 4, C.BR4)), w: 17, h: 17, text: 'Runde Platte: öffnet die Klappe, solange jemand darüber schwebt.' },
            {
              icon: (b: Buf) => {
                for (let j = 0; j < 15; j++) for (let i = 0; i < 15; i++) px(b, 1 + i, 1 + j, (i + j) % 6 < 3 ? C.OCHRE : C.BR1);
              },
              w: 17,
              h: 17,
              text: 'Gestreifte Klappe: zu, solange die Platte leer ist.',
            },
          ]
        : []),
    ],
    draw,
    hits,
    readout,
    actions: () => [
      {
        id: 'undo',
        label: '↶ Rückgängig',
        key: 'U',
        disabled: !steps.length || done,
        onClick: () => {
          steps = steps.slice(0, -1);
          held = null;
          anim = null;
          o.sfx('click');
          o.onChange(round, steps);
          panel.update();
        },
      },
      {
        id: 'reset',
        label: 'Von vorn',
        disabled: !steps.length || done,
        onClick: () => {
          steps = [];
          held = null;
          anim = null;
          o.sfx('click');
          o.onChange(round, steps);
          panel.update();
        },
      },
    ],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => anim !== null || !o.reducedMotion,
    finishing: () => done,
    onArrow: go,
  });
  // Letter keys W A S D work as well.
  panel.el.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const d = ORDER.find((x) => e.code === `Key${KEYS[x]}`);
    if (d) go(d);
  });
  // The last step is saved at once, the stamp only a moment later. Whoever reloads in between
  // finds both over their keyholes: the course is finished from there, not walked again.
  if (isDone(course(), pair())) {
    finish();
    panel.update();
  }
  return panel;
}

